import test from 'node:test';
import assert from 'node:assert/strict';
import { journeySummary, routePreview, souvenirs } from '../games/will-it-fit/public/journey.mjs';
import { TRIPS } from '../games/will-it-fit/public/campaign.mjs';

test('daily generations count one calendar stamp while the new departure keeps its own completion state', () => {
  const now = new Date('2026-11-29T12:00:00Z');
  const date = '2026-11-29';
  const record = { stars: 3 };
  const old = journeySummary({ completed: { ['daily2-' + date]: record } }, now);
  assert.equal(old.todayDone, true);
  assert.equal(old.departureDone, false);
  const all = journeySummary({ completed: {
    ['daily-' + date]: record, ['daily2-' + date]: record, ['daily3-' + date]: record,
  } }, now);
  assert.equal(all.departureDone, true);
  assert.equal(all.dailyCount, 1);
  assert.equal(all.streak, 1);
});

test('a journey earns destinations and milestones from real campaign records', () => {
  const completed = Object.fromEntries(TRIPS.slice(0, 10).map(trip => [trip.id, { stars: 3 }]));
  const result = journeySummary({ completed }, new Date('2026-11-29T04:00:00Z'));
  assert.equal(result.count, 10);
  assert.equal(result.stars, 30);
  assert.deepEqual(result.chapters.map(chapter => [chapter.done, chapter.unlocked]), [[10, true], [0, true], [0, false]]);
  assert.equal(result.milestones.find(item => item.id === 'coast').earned, true);
  assert.equal(result.milestones.find(item => item.id === 'all').earned, false);
});

test('daily streaks count distinct Singapore dates and allow today still to be packed', () => {
  const completed = {
    'daily2-2026-11-27': { stars: 2 }, 'daily2-2026-11-28': { stars: 3 },
    'daily-2026-11-28': { stars: 1 }, 'daily2-2026-12-01': { stars: 3 },
  };
  const before = journeySummary({ completed }, new Date('2026-11-29T15:59:59Z'));
  assert.equal(before.dailyCount, 2);
  assert.equal(before.streak, 2);
  assert.equal(before.todayDone, false);
  const after = journeySummary({ completed }, new Date('2026-11-29T16:00:00Z'));
  assert.equal(after.streak, 0);
});

test('route preview opens at the next departure with one completed stop for context', () => {
  const fresh = routePreview();
  assert.equal(fresh.length, 5);
  assert.deepEqual(fresh.map(stop => [stop.index, stop.current, stop.locked]), [
    [0, true, false], [1, false, true], [2, false, true], [3, false, true], [4, false, true],
  ]);
  const completed = Object.fromEntries(TRIPS.slice(0, 12).map(trip => [trip.id, { stars: 1 }]));
  const route = routePreview({ completed });
  assert.equal(route[0].index, 11);
  assert.equal(route[0].complete, true);
  assert.equal(route[1].id, 'trip-13');
  assert.equal(route[1].current, true);
  assert.equal(route[1].chapter, 'city');
  assert.equal(route[1].title, TRIPS[12].title);
});

test('route preview respects completion gaps and never runs past the final trip', () => {
  const gaps = routePreview({ completed: { 'trip-1': { stars: 3 }, 'trip-4': { stars: 1 } } });
  assert.equal(gaps.find(stop => stop.id === 'trip-2').current, true);
  assert.equal(gaps.find(stop => stop.id === 'trip-3').locked, true);
  assert.equal(gaps.find(stop => stop.id === 'trip-4').locked, false);
  const completed = Object.fromEntries(TRIPS.map(trip => [trip.id, { stars: 1 }]));
  const all = routePreview({ completed });
  assert.deepEqual(all.map(stop => stop.index), [25, 26, 27, 28, 29]);
  assert.ok(all.every(stop => stop.complete && !stop.current && !stop.locked));
  delete completed['trip-30'];
  assert.equal(routePreview({ completed }).at(-1).current, true);
});

test('souvenirs derive only from completed campaign trips without changing old saves', () => {
  const empty = souvenirs({ completed: { 'daily2-2026-11-29': { stars: 3 }, 'bag-1': { stars: 3 } } });
  assert.equal(empty.length, 4);
  assert.ok(empty.every(item => item.earned === false));
  const progress = { completed: Object.fromEntries(TRIPS.slice(0, 9).map(trip => [trip.id, { stars: 1 }])) };
  const before = structuredClone(progress);
  const partial = souvenirs(progress);
  assert.equal(partial[0].earned, true);
  assert.match(partial[0].detail, /Beach Bus/);
  assert.equal(partial.find(item => item.id === 'coast').earned, false);
  assert.deepEqual(progress, before);
  progress.completed['trip-10'] = { stars: 1 };
  const coast = souvenirs(progress);
  assert.equal(coast.find(item => item.id === 'coast').earned, true);
  assert.equal(coast.find(item => item.id === 'city').earned, false);
  const all = souvenirs({ completed: Object.fromEntries(TRIPS.map(trip => [trip.id, { stars: 1 }])) });
  assert.ok(all.every(item => item.earned));
});
