// A bad edit to the hours in pool.ts, or a change to the /hours.json shape, fails here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pool } from '../src/data/pool.ts';
import { clock, dateRange, hoursJson, signDates, signRows } from '../src/lib/hours.ts';

const dayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function assertDate(date) {
  assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
  const parsed = new Date(`${date}T00:00:00Z`);
  assert.ok(!Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date), `${date} is not a real date`);
}

function assertTimes(times, where) {
  if (times === null) return;
  for (const time of [times.open, times.close]) assert.match(time, /^([01]\d|2[0-3]):[0-5]\d$/, where);
  assert.ok(times.close > times.open, `${where}: close must be after open`);
}

test('periods are real, ordered, non-overlapping date ranges with all seven days', () => {
  pool.periods.forEach((period, i) => {
    assertDate(period.first);
    assertDate(period.last);
    assert.ok(period.last >= period.first, `${period.label}: last is before first`);
    if (i > 0) assert.ok(period.first > pool.periods[i - 1].last, `${period.label}: out of order or overlapping`);
    assert.deepEqual(Object.keys(period.days).sort(), [...dayKeys].sort(), period.label);
    for (const day of dayKeys) assertTimes(period.days[day], `${period.label} ${day}`);
  });
});

test('exceptions are real dates, ordered, one per date, and inside a period', () => {
  pool.exceptions.forEach((exception, i) => {
    assertDate(exception.date);
    assertTimes(exception.hours, exception.date);
    assert.ok(exception.note, `${exception.date}: needs a note`);
    if (i > 0) assert.ok(exception.date > pool.exceptions[i - 1].date, `${exception.date}: out of order or repeated`);
    // The sign shows an exception under its period, so one outside every period would be lost.
    assert.ok(
      pool.periods.some((p) => exception.date >= p.first && exception.date <= p.last),
      `${exception.date}: not inside any period`,
    );
  });
});

const open = (from, to) => ({ open: from, close: to });
const closedWeek = { sun: null, mon: null, tue: null, wed: null, thu: null, fri: null, sat: null };

test('times and date ranges read as on the sign', () => {
  assert.deepEqual(
    ['00:00', '09:30', '11:00', '12:00', '12:30', '18:00'].map(clock),
    ['12am', '9:30am', '11am', 'Noon', '12:30pm', '6pm'],
  );
  assert.equal(dateRange('2027-05-29', '2027-06-08'), 'May 29 – June 8');
  assert.equal(signDates({ first: '2027-05-29', last: '2027-06-08' }), 'May 29 – June 8');
  // A closing day that isn't approved is not advertised.
  assert.equal(signDates({ first: '2027-06-09', last: '2027-09-06', lastNotSet: true }), 'Starting June 9');
});

test('rows group consecutive days, with exceptions before closed days', () => {
  const weekend = open('12:00', '18:00');
  const period = { label: 'P', first: '2027-05-29', last: '2027-06-08', days: { ...closedWeek, sat: weekend, sun: weekend } };
  const exceptions = [
    { date: '2027-05-31', hours: weekend, note: 'Holiday' },
    { date: '2027-07-04', hours: null, note: 'Outside the period' },
  ];
  assert.deepEqual(signRows(period, exceptions), [
    { days: 'Sat & Sun', time: 'Noon – 6pm', closed: false },
    { days: 'Holiday', time: 'Noon – 6pm', closed: false },
    { days: 'Other weekdays', time: 'Closed', closed: true },
  ]);
  assert.deepEqual(signRows(period, []).at(-1), { days: 'Weekdays', time: 'Closed', closed: true });
});

test('rows handle a run of days, a closed exception and a whole week', () => {
  const long = open('11:00', '20:00');
  const days = { ...closedWeek, tue: long, wed: long, thu: long, fri: long };
  const period = { label: 'P', first: '2027-06-09', last: '2027-09-06', days };
  assert.deepEqual(signRows(period, [{ date: '2027-07-05', hours: null, note: 'Holiday' }]), [
    { days: 'Tue – Fri', time: '11am – 8pm', closed: false },
    { days: 'Holiday', time: 'Closed', closed: true },
    { days: 'Mon', time: 'Closed', closed: true },
    { days: 'Sat & Sun', time: 'Closed', closed: true },
  ]);
  assert.deepEqual(signRows({ ...period, days: closedWeek }, []), [{ days: 'Every day', time: 'Closed', closed: true }]);
});

test('/hours.json has the agreed shape', () => {
  const days = { ...closedWeek, sat: open('12:00', '18:00') };
  const json = hoursJson(
    'tentative',
    [{ label: 'P', first: '2027-05-29', last: '2027-06-08', days }],
    [
      { date: '2027-05-31', hours: open('12:00', '18:00'), note: 'Open' },
      { date: '2027-06-01', hours: null, note: 'Shut' },
    ],
  );
  assert.deepEqual(json, {
    version: 1,
    tentative: true,
    periods: [{ label: 'P', first: '2027-05-29', last: '2027-06-08', days }],
    exceptions: [
      { date: '2027-05-31', open: '12:00', close: '18:00', note: 'Open' },
      { date: '2027-06-01', open: null, close: null, note: 'Shut' },
    ],
  });
  assert.deepEqual(Object.keys(json.periods[0].days), dayKeys);
  assert.equal(hoursJson('confirmed', [], []).tentative, false);
});
