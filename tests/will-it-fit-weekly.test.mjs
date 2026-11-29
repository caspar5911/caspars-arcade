import test from 'node:test';
import assert from 'node:assert/strict';
import { weeklyItinerary, weeklyStamps } from '../games/will-it-fit/public/weekly.mjs';

const record = () => ({ moves: 5, hints: 0, seconds: 22, stars: 3 });
const completedDates = dates => Object.fromEntries(dates.map(date => ['daily3-' + date, record()]));

test('weekly itinerary offers this week’s elapsed days as catch-up and keeps future days closed', () => {
  const result = weeklyItinerary({}, new Date('2026-11-25T04:00:00Z'));
  assert.equal(result.weekId, '2026-11-23');
  assert.deepEqual(result.days.map(day => day.label), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  assert.deepEqual(result.days.map(day => day.available), [true, true, true, false, false, false, false]);
  assert.deepEqual(result.days.filter(day => day.today).map(day => day.date), ['2026-11-25']);
  assert.equal(result.count, 0);
  assert.equal(result.remaining, 5);
  assert.equal(result.earned, false);
  assert.ok(result.title && result.stamp);
});

test('weekly reward accepts any five distinct daily3 dates without requiring a streak', () => {
  const completed = completedDates(['2026-11-23', '2026-11-24', '2026-11-26', '2026-11-28', '2026-11-29']);
  const before = structuredClone(completed);
  const result = weeklyItinerary({ completed }, '2026-11-29');
  assert.equal(result.count, 5);
  assert.equal(result.remaining, 0);
  assert.equal(result.earned, true);
  assert.equal(result.days[2].complete, false);
  assert.equal(result.days[4].complete, false);
  assert.deepEqual(completed, before);
  completed['daily3-2026-11-25'] = record();
  completed['daily3-2026-11-27'] = record();
  const all = weeklyItinerary({ completed }, '2026-11-29');
  assert.equal(all.count, 7);
  assert.equal(all.remaining, 0);
});

test('old daily catalogs, duplicate date aliases and injected future records do not earn weekly credit', () => {
  const completed = {
    ...completedDates(['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29']),
    'daily-2026-11-23': record(), 'daily2-2026-11-23': record(),
    'daily3-2026-11-23-extra': record(), 'daily3-2026-11-2': record(),
  };
  const result = weeklyItinerary({ completed }, '2026-11-24');
  assert.equal(result.count, 2);
  assert.equal(result.earned, false);
  assert.ok(result.days.slice(2).every(day => !day.complete && !day.available));
  const legacyOnly = weeklyItinerary({ completed: {
    'daily-2026-11-23': record(), 'daily2-2026-11-24': record(),
    'daily3-2026-11-22': record(),
  } }, '2026-11-29');
  assert.equal(legacyOnly.count, 0);
});

test('Singapore midnight opens a new day and Monday starts a fresh week', () => {
  const sunday = weeklyItinerary({}, new Date('2026-11-29T15:59:59.999Z'));
  assert.equal(sunday.weekId, '2026-11-23');
  assert.equal(sunday.days.at(-1).today, true);
  const monday = weeklyItinerary({ completed: completedDates(['2026-11-29']) }, new Date('2026-11-29T16:00:00Z'));
  assert.equal(monday.weekId, '2026-11-30');
  assert.equal(monday.days[0].today, true);
  assert.equal(monday.count, 0);
  assert.deepEqual(monday.days.map(day => day.available), [true, false, false, false, false, false, false]);
  assert.equal(weeklyItinerary({}, '2026-11-25T23:00:00-08:00').days.find(day => day.today).date, '2026-11-26');
});

test('week date arithmetic crosses leap days, month boundaries and years', () => {
  const leap = weeklyItinerary({}, '2028-02-29');
  assert.equal(leap.weekId, '2028-02-28');
  assert.deepEqual(leap.days.map(day => day.date), ['2028-02-28', '2028-02-29', '2028-03-01', '2028-03-02', '2028-03-03', '2028-03-04', '2028-03-05']);
  const year = weeklyItinerary({}, '2027-01-01');
  assert.equal(year.weekId, '2026-12-28');
  assert.equal(year.days.at(-1).date, '2027-01-03');
  const yearMonday = weeklyItinerary({}, '2024-01-01');
  assert.equal(yearMonday.weekId, '2024-01-01');
});

test('malformed records and inputs cannot fabricate a weekly reward', () => {
  const invalid = [null, true, [], {}, { ...record(), moves: -1 }, { ...record(), hints: 0.5 },
    { ...record(), seconds: Infinity }, { ...record(), stars: 4 }];
  for (const value of invalid) {
    assert.equal(weeklyItinerary({ completed: { 'daily3-2026-11-23': value } }, '2026-11-23').count, 0);
  }
  const inherited = Object.create({ 'daily3-2026-11-23': record() });
  assert.equal(weeklyItinerary({ completed: inherited }, '2026-11-23').count, 0);
  assert.equal(weeklyItinerary({ completed: [] }, '2026-11-23').count, 0);
  assert.equal(weeklyItinerary(null, '2026-11-23').count, 0);
  for (const now of ['2026-02-30', 'not-a-date', new Date(NaN), null, {}]) {
    assert.throws(() => weeklyItinerary({}, now), TypeError);
  }
});

test('earned weekly stamps stay collected after Monday and sort newest first', () => {
  const completed = completedDates([
    '2026-11-16', '2026-11-17', '2026-11-18', '2026-11-20', '2026-11-22',
    '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28',
  ]);
  const before = structuredClone(completed);
  const stamps = weeklyStamps({ completed }, '2026-11-30');
  assert.deepEqual(stamps, [
    { weekId: '2026-11-23', count: 6, stamp: 'WEEKLY' },
    { weekId: '2026-11-16', count: 5, stamp: 'WEEKLY' },
  ]);
  assert.equal(weeklyItinerary({ completed }, '2026-11-30').earned, false);
  assert.deepEqual(weeklyStamps({ completed }, '2027-01-01'), stamps);
  assert.deepEqual(completed, before);
});

test('weekly collection rejects partial weeks, future completions and old catalogs', () => {
  const completed = {
    ...completedDates([
      '2026-11-16', '2026-11-17', '2026-11-18', '2026-11-20',
      '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27',
    ]),
    'daily2-2026-11-22': record(), 'daily-2026-11-19': record(),
    'daily3-2026-11-22-invalid': record(),
  };
  assert.deepEqual(weeklyStamps({ completed }, '2026-11-26'), []);
  assert.deepEqual(weeklyStamps({ completed }, '2026-11-27'), [
    { weekId: '2026-11-23', count: 5, stamp: 'WEEKLY' },
  ]);
  completed['daily3-2026-11-22'] = { ...record(), moves: -1 };
  completed['daily3-2026-02-30'] = record();
  completed['daily3-2026-2-28'] = record();
  assert.deepEqual(weeklyStamps({ completed }, '2026-11-27'), [
    { weekId: '2026-11-23', count: 5, stamp: 'WEEKLY' },
  ]);
  assert.deepEqual(weeklyStamps(null, '2026-11-27'), []);
  assert.deepEqual(weeklyStamps({ completed: [] }, '2026-11-27'), []);
});
