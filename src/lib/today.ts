// Turns the member site's /today.json into the lines the home page box shows.
export type Today = {
  color: string;
  headline: string;
  detail: string | null;
  hours: string[];
  changes: string[];
  weather: { warnings: string[]; now: string; next: string[]; credit: string } | null;
};

const colors = ['green', 'amber', 'grey', 'red'];

export function clockTime(time: string): string {
  const [, h, minute] = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time) ?? [];
  if (h === undefined) throw new Error('bad time');
  const hour = Number(h);
  return `${hour % 12 || 12}${minute === '00' ? '' : `:${minute}`} ${hour < 12 ? 'am' : 'pm'}`;
}

// Each check throws, so one wrong type rejects the whole answer.
function text(value: unknown): string {
  if (typeof value !== 'string' || !value) throw new Error('not text');
  return value;
}
const optional = (value: unknown): string | null => (value === null ? null : text(value));
function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error('not a list');
  return value;
}
function number(value: unknown): number {
  if (typeof value !== 'number') throw new Error('not a number');
  return value;
}

function conditions(w: any, rain: string): string {
  const parts = [`${number(w.temperature_f)}°F`, text(w.text)];
  if (w.rain_percent !== null) parts.push(`${number(w.rain_percent)}% ${rain}`);
  return parts.join(', ');
}

// The pool's date now, as the member site writes it.
export function poolDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
}

// null means "show nothing": the hours sign below is the fallback. An answer for another day than `day`
// is a stale copy, so it shows nothing too.
export function describeToday(data: any, day?: string): Today | null {
  try {
    if (day !== undefined && data.date !== day) return null;
    if (data.version !== 1 || !colors.includes(data.color) || typeof data.tentative !== 'boolean') return null;

    const hoursText = optional(data.hours_text);
    const usualText = optional(data.usual_text);
    const hours: string[] = [];
    if (hoursText) hours.push(`Today's hours: ${hoursText}`);
    if (usualText) hours.push(`Usual hours: ${usualText}`);
    if (hoursText && data.tentative) hours.push('Hours are tentative.');

    const w = data.weather;
    return {
      color: data.color,
      headline: text(data.headline),
      detail: optional(data.detail),
      hours,
      changes: list(data.changes).map(text),
      weather: w === null ? null : {
        warnings: list(w.warnings).map((warning: any) => text(warning.text)),
        now: conditions(w.now, 'chance of rain'),
        next: list(w.next).map((hour: any) => `${clockTime(text(hour.time))}: ${conditions(hour, 'rain')}`),
        credit: `Forecast: ${text(w.source)}`,
      },
    };
  } catch {
    return null;
  }
}
