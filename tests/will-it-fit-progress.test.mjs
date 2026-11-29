import assert from 'node:assert/strict';
import test from 'node:test';
import * as E from '../games/will-it-fit/public/engine.mjs';
import * as C from '../games/will-it-fit/public/campaign.mjs';
import { dailyDeparture } from '../games/will-it-fit/public/daily.mjs';
import {
  MAX_PROGRESS_BYTES, exportBackup, importBackup, mergeProgress, normalizeProgress, restoreActive,
} from '../games/will-it-fit/public/progress.mjs';

const trip = C.TRIPS[0];
const first = trip.solution[0];
const active = {
  mode: 'campaign', index: 0, id: trip.id,
  moves: 3, hints: 1, placements: { [first.id]: { x: first.x, y: first.y, rotation: first.rotation } },
};

test('migrates a version 2 save and recalculates trusted engine state and star ratings', () => {
  const record = { moves: trip.par + 10, hints: 0, seconds: 24, stars: 3 };
  const raw = { version: 2, completed: { [trip.id]: record }, trip: 0, active, muted: true };
  const progress = normalizeProgress(raw);
  assert.equal(progress.version, 2);
  assert.equal(progress.muted, true);
  assert.deepEqual(progress.completed[trip.id], { ...record, stars: 1 });
  const game = restoreActive(progress.active);
  assert.equal(game.puzzle.id, trip.id);
  assert.deepEqual(game.placements, active.placements);
  assert.equal(game.moves, 3);
  assert.equal(game.hints, 1);
  assert.deepEqual(game.history, []);
  assert.equal(E.canPlace(game, first.id, first.x, first.y, first.rotation), true);
});

test('recreates original and daily bags and rejects puzzle, counter and placement mismatches', () => {
  for (const [mode, puzzle, date, index] of [
    ['legacy', E.LEVELS[1], undefined, 1],
    ['daily', E.dailyPuzzle('2026-11-29'), '2026-11-29', 24],
    ['daily2', C.dailyTrip('2026-11-29'), '2026-11-29', 29],
    ['daily3', dailyDeparture('2026-11-29'), '2026-11-29', 29],
  ]) {
    const bag = { ...active, mode, date, index, id: puzzle.id, placements: {} };
    assert.equal(restoreActive(bag).puzzle.id, puzzle.id);
  }
  for (const invalid of [
    { ...active, id: C.TRIPS[1].id },
    { ...active, index: 30 },
    { ...active, moves: 0 },
    { ...active, hints: -1 },
    { ...active, placements: { ...active.placements, stray: { x: 0, y: 0, rotation: 0 } } },
    { ...active, placements: { [first.id]: { x: -50, y: 0, rotation: 0 } } },
    { ...active, placements: { [first.id]: { x: first.x, y: first.y, rotation: 7 } } },
    { ...active, placements: { [first.id]: { x: first.x, y: first.y } } },
  ]) {
    assert.equal(restoreActive(invalid), null);
    assert.equal(normalizeProgress({ active: invalid }).active, null);
  }
});

test('new daily bags and all generations of daily records survive backup and merge', () => {
  const date = '2026-11-29';
  const puzzle = dailyDeparture(date);
  const game = E.createGame(puzzle);
  const move = puzzle.solution[0];
  assert.ok(E.place(game, move.id, move.x, move.y, move.rotation));
  const bag = { mode: 'daily3', index: 4, date, id: puzzle.id, placements: game.placements, moves: 1, hints: 0 };
  const record = { moves: puzzle.par, hints: 0, seconds: 30, stars: 3 };
  const local = normalizeProgress({ active: bag, completed: { [puzzle.id]: record } });
  const restored = importBackup(exportBackup(local)).progress;
  assert.deepEqual(restored.active, bag);
  assert.deepEqual(restoreActive(restored.active).placements, game.placements);
  const old = normalizeProgress({ completed: {
    ['daily-' + date]: record, ['daily2-' + date]: record,
  } });
  const merged = mergeProgress(local, old).progress;
  assert.deepEqual(Object.keys(merged.completed), ['daily-' + date, 'daily2-' + date, puzzle.id].sort());
  assert.equal(merged.active.id, puzzle.id);
  assert.equal(restoreActive({ ...bag, date: '2026-02-30' }), null);
  assert.equal(restoreActive({ ...bag, id: 'daily2-' + date }), null);
});

test('drops malformed completion fields, unknown puzzle identifiers and prototype names', () => {
  const raw = JSON.parse('{"completed":{"__proto__":{"polluted":true},"constructor":{"moves":1,"hints":0}}}');
  raw.completed[trip.id] = { moves: trip.par, hints: 0, seconds: NaN, password: 'private' };
  raw.completed['daily2-2026-02-30'] = { moves: 3, hints: 1 };
  raw.completed['daily-2026-11-29'] = { moves: 12, hints: 1 };
  raw.completed[C.TRIPS[1].id] = { moves: Infinity, hints: 1 };
  raw.token = 'private';
  const clean = normalizeProgress(raw);
  assert.deepEqual(Object.keys(clean.completed), ['daily-2026-11-29', trip.id].sort());
  assert.equal(clean.completed[trip.id].seconds, 0);
  assert.equal(clean.completed[trip.id].stars, 3);
  assert.ok(!JSON.stringify(clean).includes('private'));
  assert.equal({}.polluted, undefined);
});

test('creates a date-stamped backup and validates it without changing any saved state', () => {
  const value = { active, token: 'private', password: 'secret' };
  const savedAt = '2026-11-29T04:35:00.000Z';
  const text = exportBackup(value, new Date(savedAt));
  const raw = JSON.parse(text);
  assert.deepEqual(Object.keys(raw), ['format', 'version', 'savedAt', 'progress']);
  assert.equal(raw.version, 1);
  assert.ok(!text.includes('private') && !text.includes('secret'));
  assert.deepEqual(importBackup(text), { savedAt, progress: normalizeProgress(value) });
  assert.throws(() => importBackup(JSON.stringify({ ...raw, token: 'secret' })), /backup/i);
  assert.throws(() => importBackup(JSON.stringify({ ...raw, savedAt: 'later' })), /backup/i);
  assert.throws(() => importBackup(JSON.stringify({ ...raw, progress: { ...raw.progress, active: { ...active, moves: -1 } } })), /backup/i);
  assert.throws(() => importBackup(' '.repeat(MAX_PROGRESS_BYTES + 2048) + text), /large/i);
});

test('merges inferred best completion results and requires explicit choice for differing partial bags', () => {
  const other = C.TRIPS[1];
  const alternate = { mode: 'campaign', index: 1, id: other.id, placements: {}, moves: 2, hints: 1 };
  const local = { completed: { [trip.id]: { moves: trip.par + 5, hints: 1, stars: 3 } }, active };
  const cloud = { completed: {
    [trip.id]: { moves: trip.par, hints: 0, stars: 1 },
    [other.id]: { moves: other.par, hints: 0, stars: 1 },
  }, active: alternate };
  const merged = mergeProgress(local, cloud);
  assert.equal(merged.conflict.local.active.id, trip.id);
  assert.equal(merged.conflict.cloud.active.id, other.id);
  assert.equal(merged.progress.completed[trip.id].stars, 3);
  assert.equal(merged.progress.completed[other.id].stars, 3);
  assert.equal(mergeProgress(local, cloud, { activeChoice: 'cloud' }).progress.active.id, other.id);
  assert.equal(mergeProgress(local, { ...cloud, active: { ...alternate, moves: 0, hints: 0 } }).conflict, null);
  assert.equal(mergeProgress(local, { ...cloud, active }).conflict, null);
});
