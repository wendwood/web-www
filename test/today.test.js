// The home page box must show what the member site says, or nothing at all.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clockTime, describeToday, poolDay } from '../src/lib/today.ts';

const answer = {
  version: 1,
  date: '2027-06-12',
  state: 'open_changed',
  color: 'amber',
  headline: 'Open until 2 pm',
  detail: null,
  hours: [{ open: '11:00', close: '14:00' }],
  hours_text: '11 am – 2 pm',
  usual_text: '11 am – 8 pm',
  tentative: false,
  closure: null,
  changes: ['Closed from 2 pm for maintenance.'],
  weather: {
    as_of: '2027-06-12T17:45:00.000Z',
    source: 'National Weather Service',
    now: { temperature_f: 84, text: 'Partly Sunny', rain_percent: 20 },
    next: [{ time: '15:00', temperature_f: 85, text: 'Showers', rain_percent: 40 }],
    warnings: [{ event: 'Severe Thunderstorm Warning', text: 'Storms nearby.' }],
  },
};

test('a full answer becomes the lines of the box', () => {
  assert.deepEqual(describeToday(answer), {
    color: 'amber',
    headline: 'Open until 2 pm',
    detail: null,
    hours: ["Today's hours: 11 am – 2 pm", 'Usual hours: 11 am – 8 pm'],
    changes: ['Closed from 2 pm for maintenance.'],
    weather: {
      warnings: ['Storms nearby.'],
      now: '84°F, Partly Sunny, 20% chance of rain',
      next: ['3 pm: 85°F, Showers, 40% rain'],
      credit: 'Forecast: National Weather Service',
    },
  });
});

for (const [state, color] of [
  ['open', 'green'],
  ['open_changed', 'amber'],
  ['closed', 'grey'],
  ['opens_later', 'grey'],
  ['closed_closure', 'red'],
]) {
  test(`${state} is shown in ${color}`, () => {
    assert.equal(describeToday({ ...answer, state, color }).color, color);
  });
}

test('nulls and empty lists leave lines out', () => {
  const today = describeToday({ ...answer, detail: 'Back tomorrow.', hours_text: null, usual_text: null, changes: [], weather: null });
  assert.equal(today.detail, 'Back tomorrow.');
  assert.deepEqual([today.hours, today.changes, today.weather], [[], [], null]);

  const weather = { ...answer.weather, now: { temperature_f: 70, text: 'Sunny', rain_percent: null }, next: [], warnings: [] };
  const quiet = describeToday({ ...answer, weather }).weather;
  assert.deepEqual([quiet.now, quiet.next, quiet.warnings], ['70°F, Sunny', [], []]);
});

test('tentative hours say so', () => {
  assert.equal(describeToday({ ...answer, tentative: true }).hours.at(-1), 'Hours are tentative.');
});

test('times read as on a clock', () => {
  assert.deepEqual(
    ['00:00', '09:05', '11:00', '12:00', '15:00', '23:30'].map(clockTime),
    ['12 am', '9:05 am', '11 am', '12 pm', '3 pm', '11:30 pm'],
  );
  for (const bad of ['24:00', '3 pm', '']) assert.throws(() => clockTime(bad), bad);
});

test('another version is rejected', () => {
  for (const version of [2, '1', undefined]) assert.equal(describeToday({ ...answer, version }), null);
});

test('malformed answers are rejected without throwing', () => {
  const { headline, ...noHeadline } = answer;
  const bad = [
    null,
    undefined,
    'closed',
    [],
    {},
    noHeadline,
    { ...answer, headline: 5 },
    { ...answer, color: 'blue' },
    { ...answer, detail: {} },
    { ...answer, tentative: 'no' },
    { ...answer, changes: 'none' },
    { ...answer, changes: [null] },
    { ...answer, weather: {} },
    { ...answer, weather: { ...answer.weather, now: null } },
    { ...answer, weather: { ...answer.weather, warnings: [{}] } },
    { ...answer, weather: { ...answer.weather, next: [{ ...answer.weather.next[0], time: '3pm' }] } },
    { ...answer, weather: { ...answer.weather, now: { ...answer.weather.now, temperature_f: '84' } } },
  ];
  for (const data of bad) assert.equal(describeToday(data), null, JSON.stringify(data));
});

test('an answer for another day shows nothing', () => {
  assert.equal(describeToday(answer, '2027-06-13'), null);
  assert.notEqual(describeToday(answer, '2027-06-12'), null);
});

test("the pool's day is read on the pool's clock", () => {
  assert.equal(poolDay(new Date('2027-06-13T03:30:00Z')), '2027-06-12');
  assert.equal(poolDay(new Date('2027-01-01T05:00:00Z')), '2027-01-01');
});

test('tentative is said only beside hours', () => {
  assert.deepEqual(describeToday({ ...answer, tentative: true, usual_text: null }).hours, ["Today's hours: 11 am – 2 pm", 'Hours are tentative.']);
  assert.deepEqual(describeToday({ ...answer, tentative: true, hours_text: null, usual_text: null }).hours, []);
});
