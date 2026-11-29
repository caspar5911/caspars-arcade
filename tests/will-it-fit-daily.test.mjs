import assert from 'node:assert/strict';
import test from 'node:test';
import { DAILY_CATALOG, dailyDeparture, singaporeDay } from '../games/will-it-fit/public/daily.mjs';
import { ITEMS, TRIPS, dailyTrip } from '../games/will-it-fit/public/campaign.mjs';
import { createGame, dailyPuzzle, hint, isComplete, place } from '../games/will-it-fit/public/engine.mjs';

const letters = 'SCBHTWKMR';
const dayMillis = 86400000;
function rotated(cells, rotation) {
  let next = cells.map(cell => [...cell]);
  for (let turn = 0; turn < rotation; turn++) next = next.map(([x, y]) => [-y, x]);
  const minX = Math.min(...next.map(([x]) => x));
  const minY = Math.min(...next.map(([, y]) => y));
  return next.map(([x, y]) => [x - minX, y - minY]);
}
function witnessGrid(puzzle) {
  const grid = Array.from({ length: puzzle.rows }, () => Array(puzzle.cols).fill('.'));
  for (const [x, y] of puzzle.blocked) {
    assert.equal(grid[y][x], '.');
    grid[y][x] = '#';
  }
  for (const move of puzzle.solution) {
    const piece = puzzle.pieces.find(item => item.id === move.id);
    assert.ok(piece);
    for (const [dx, dy] of rotated(piece.cells, move.rotation)) {
      const x = move.x + dx;
      const y = move.y + dy;
      assert.ok(x >= 0 && y >= 0 && x < puzzle.cols && y < puzzle.rows);
      assert.equal(grid[y][x], '.', `${puzzle.id}: overlap`);
      grid[y][x] = letters[piece.art];
    }
  }
  return grid.map(row => row.join(''));
}
function rotateGrid(grid) { return Array.from({ length: grid[0].length }, (_, x) => grid.map(row => row[x]).reverse().join('')); }
function canonical(grid) {
  const variants = [];
  for (let i = 0; i < 4; i++) {
    variants.push(grid.join('/'), grid.map(row => [...row].reverse().join('')).join('/'));
    grid = rotateGrid(grid);
  }
  return variants.sort()[0];
}

test('the independent daily catalog has 28 proven compact bags with small pockets and breathing room', () => {
  assert.equal(DAILY_CATALOG.length, 28);
  assert.equal(new Set(DAILY_CATALOG.map(puzzle => puzzle.title)).size, 28);
  assert.equal(new Set(DAILY_CATALOG.map(puzzle => puzzle.id)).size, 28);
  const kinds = new Set();
  const chapters = new Set();
  for (const puzzle of DAILY_CATALOG) {
    assert.ok(puzzle.pieces.length >= 4 && puzzle.pieces.length <= 7);
    assert.ok(puzzle.cols >= 5 && puzzle.cols <= 7 && puzzle.rows >= 4 && puzzle.rows <= 6);
    assert.ok(puzzle.blocked.length >= 1 && puzzle.blocked.length <= 3);
    assert.equal(puzzle.par, puzzle.pieces.length);
    chapters.add(puzzle.chapter);
    for (const piece of puzzle.pieces) {
      assert.deepEqual(piece.cells, ITEMS[piece.art].cells);
      assert.equal(piece.artRotation, 0);
      kinds.add(piece.kind);
    }
    const grid = witnessGrid(puzzle);
    assert.equal(grid.join('').split('.').length - 1, 2, 'a little room for experimentation');
    const game = createGame(puzzle);
    for (const expected of puzzle.solution) {
      assert.deepEqual(hint(game), expected);
      assert.ok(place(game, expected.id, expected.x, expected.y, expected.rotation));
    }
    assert.ok(isComplete(game));
  }
  assert.deepEqual([...chapters].sort(), ['alpine', 'city', 'coast']);
  assert.equal(kinds.size, ITEMS.length);
});

test('daily layouts are distinct from one another and campaign witnesses under rotations and reflections', () => {
  const campaign = new Set(TRIPS.map(puzzle => canonical(witnessGrid(puzzle))));
  const seen = new Set();
  for (const puzzle of DAILY_CATALOG) {
    const key = canonical(witnessGrid(puzzle));
    assert.ok(!campaign.has(key), `${puzzle.id} must not be a transformed campaign bag`);
    assert.ok(!seen.has(key), `${puzzle.id} must have its own arrangement`);
    seen.add(key);
  }
});

test('daily3 selection visits every catalog bag before repeating and remains stable for historical links', () => {
  const selected = new Set();
  const start = Date.parse('2026-11-29T00:00:00Z');
  for (let day = 0; day < 28; day++) {
    const date = new Date(start + day * dayMillis).toISOString().slice(0, 10);
    const puzzle = dailyDeparture(date);
    assert.equal(puzzle.id, `daily3-${date}`);
    assert.deepEqual(puzzle, dailyDeparture(date));
    selected.add(puzzle.title);
  }
  assert.equal(selected.size, 28);
  assert.equal(dailyDeparture('2026-12-27').title, dailyDeparture('2026-11-29').title);
  assert.equal(dailyDeparture('2026-11-01').title, dailyDeparture('2026-11-29').title);
  assert.equal(dailyTrip('2026-11-29').id, 'daily2-2026-11-29');
  assert.equal(dailyPuzzle('2026-11-29').id, 'daily-2026-11-29');
});

test('Singapore daily dates change at local midnight and reject invalid calendar input', () => {
  assert.equal(singaporeDay(new Date('2026-11-29T15:59:59.999Z')), '2026-11-29');
  assert.equal(singaporeDay(new Date('2026-11-29T16:00:00Z')), '2026-11-30');
  assert.deepEqual(dailyDeparture('2026-11-29T16:00:00Z'), dailyDeparture('2026-11-30'));
  assert.deepEqual(dailyDeparture(Date.parse('2026-11-29T16:00:00Z')), dailyDeparture('2026-11-30'));
  assert.equal(singaporeDay('2024-02-29'), '2024-02-29');
  for (const invalid of ['2026-02-29', '2026-02-30', '2026-13-01', '2026-11-00', 'not a date', new Date(NaN), Infinity, null, true, {}]) {
    assert.throws(() => dailyDeparture(invalid), TypeError);
  }
});

test('the catalog and returned daily geometry are deeply immutable', () => {
  const puzzle = dailyDeparture('2026-11-29');
  const before = JSON.stringify(puzzle);
  assert.ok(Object.isFrozen(DAILY_CATALOG));
  assert.ok(Object.isFrozen(puzzle));
  assert.throws(() => puzzle.pieces[0].cells[0][0] = 99, TypeError);
  assert.throws(() => puzzle.solution[0].rotation = 99, TypeError);
  assert.throws(() => puzzle.blocked.push([99, 99]), TypeError);
  assert.throws(() => DAILY_CATALOG.pop(), TypeError);
  assert.equal(JSON.stringify(dailyDeparture('2026-11-29')), before);
});
