import test from 'node:test';
import assert from 'node:assert/strict';
import { journeySummary } from '../games/will-it-fit/public/journey.mjs';
import { TRIPS } from '../games/will-it-fit/public/campaign.mjs';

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
