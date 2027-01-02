// Turns the hours in pool.ts into the sign's wording and the /hours.json document.
import type { Exception, Period, Times, Weekday } from '../data/pool';

// Mon first, so a weekend stays together on the sign.
const week: readonly Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const dayNames = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export type Row = { days: string; time: string; closed: boolean };

export function clock(time: string): string {
  const [hour, minute] = time.split(':').map(Number) as [number, number];
  if (minute === 0 && hour === 12) return 'Noon';
  const minutes = minute ? `:${String(minute).padStart(2, '0')}` : '';
  return `${hour % 12 || 12}${minutes}${hour < 12 ? 'am' : 'pm'}`;
}

// Read from the string, so the build machine's time zone cannot shift the day.
function dateWords(date: string): string {
  const [, month, day] = date.split('-').map(Number) as [number, number, number];
  return `${months[month - 1]} ${day}`;
}

export const dateRange = (first: string, last: string): string => `${dateWords(first)} – ${dateWords(last)}`;

export const signDates = ({ first, last, lastNotSet }: Period): string =>
  lastNotSet ? `Starting ${dateWords(first)}` : dateRange(first, last);

const timeWords = (times: Times): string => (times ? `${clock(times.open)} – ${clock(times.close)}` : 'Closed');

const isWeekday = (date: string): boolean => ![0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay());

// Open days first, then this period's exceptions, then closed days.
export function signRows(period: Period, exceptions: readonly Exception[]): Row[] {
  const groups: { from: Weekday; to: Weekday; time: string }[] = [];
  for (const day of week) {
    const time = timeWords(period.days[day]);
    const previous = groups.at(-1);
    if (previous?.time === time) previous.to = day;
    else groups.push({ from: day, to: day, time });
  }

  const own = exceptions.filter((e) => e.date >= period.first && e.date <= period.last);
  const otherWeekdays = own.some((e) => e.hours && isWeekday(e.date));

  const rows = groups.map(({ from, to, time }): Row => {
    const length = week.indexOf(to) - week.indexOf(from) + 1;
    let days = dayNames[from];
    if (length === 7) days = 'Every day';
    else if (from === 'mon' && to === 'fri' && time === 'Closed') days = otherWeekdays ? 'Other weekdays' : 'Weekdays';
    else if (length > 1) days = `${dayNames[from]} ${length === 2 ? '&' : '–'} ${dayNames[to]}`;
    return { days, time, closed: time === 'Closed' };
  });

  return [
    ...rows.filter((row) => !row.closed),
    ...own.map((e) => ({ days: e.note, time: timeWords(e.hours), closed: !e.hours })),
    ...rows.filter((row) => row.closed),
  ];
}

// Another system reads this shape: change it only with a new version number.
export function hoursJson(status: string, periods: readonly Period[], exceptions: readonly Exception[]) {
  return {
    version: 1,
    tentative: status === 'tentative',
    periods: periods.map(({ label, first, last, days }) => ({
      label,
      first,
      last,
      days: Object.fromEntries(
        (['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const).map((day) => [day, days[day]]),
      ),
    })),
    exceptions: exceptions.map(({ date, hours, note }) => ({
      date,
      open: hours?.open ?? null,
      close: hours?.close ?? null,
      note,
    })),
  };
}
