import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, ITEMS, TRIPS, dailyTrip, nextTripIndex, rating } from '../games/will-it-fit/public/campaign.mjs';
import { canPlace, cellsFor, createGame, hint, isComplete, place } from '../games/will-it-fit/public/engine.mjs';

const footprints = [
  ['shoe', [[0, 0], [0, 1], [0, 2], [1, 2]]],
  ['camera', [[0, 0], [1, 0], [0, 1], [1, 1]]],
  ['book', [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]],
  ['headphones', [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]]],
  ['shirt', [[0, 0], [1, 0], [2, 0], [1, 1]]],
  ['bottle', [[0, 0], [0, 1], [0, 2]]],
  ['keys', [[0, 0], [0, 1], [1, 1]]],
  ['mug', [[0, 0], [0, 1], [1, 1]]],
  ['brush', [[0, 0], [0, 1], [0, 2]]],
];

function verifyTrip(puzzle) {
  assert.equal(puzzle.par, puzzle.pieces.length);
  assert.ok(CHAPTERS.some(chapter => chapter.id === puzzle.chapter));
  assert.ok(puzzle.cols <= 7 && puzzle.rows <= 7);
  assert.ok(puzzle.story.length > 0);
  const covered = new Set(puzzle.blocked.map(cell => cell.join(',')));
  for (const piece of puzzle.pieces) {
    const [kind, cells] = footprints[piece.art];
    assert.equal(piece.kind, kind);
    assert.ok(Number.isInteger(piece.artRotation) && piece.artRotation >= 0 && piece.artRotation < 4);
    assert.deepEqual(piece.cells, cellsFor({ cells }, piece.artRotation));
    const move = puzzle.solution.find(move => move.id === piece.id);
    const absoluteRotation = (piece.artRotation + move.rotation) % 4;
    for (const [dx, dy] of cellsFor({ cells }, absoluteRotation)) {
      const x = move.x + dx;
      const y = move.y + dy;
      const key = `${x},${y}`;
      assert.ok(x >= 0 && x < puzzle.cols && y >= 0 && y < puzzle.rows, `${puzzle.id} bounds`);
      assert.ok(!covered.has(key), `${puzzle.id} overlap at ${key}`);
      covered.add(key);
    }
  }
  const game = createGame(puzzle);
  for (const move of puzzle.solution) {
    assert.deepEqual(hint(game), move, `${puzzle.id} hint for ${move.id}`);
    assert.ok(place(game, move.id, move.x, move.y, move.rotation), `${puzzle.id} places ${move.id}`);
  }
  assert.ok(isComplete(game), puzzle.id);
  assert.equal(game.moves, puzzle.par);
  return puzzle.cols * puzzle.rows - covered.size;
}

test('all thirty passport trips use the same readable atlas footprints and have proven packings', () => {
  assert.deepEqual(CHAPTERS.map(chapter => chapter.id), ['coast', 'city', 'alpine']);
  assert.deepEqual(CHAPTERS.map(chapter => TRIPS.filter(trip => trip.chapter === chapter.id).length), [10, 10, 10]);
  assert.deepEqual(ITEMS.map(({ kind, art, cells }) => [art, kind, cells]), footprints.map(([kind, cells], art) => [art, kind, cells]));
  assert.equal(new Set(TRIPS.map(puzzle => puzzle.id)).size, 30);
  for (const [index, puzzle] of TRIPS.entries()) {
    assert.equal(puzzle.id, `trip-${index + 1}`);
    const slack = verifyTrip(puzzle);
    if (index < 3) {
      assert.ok(puzzle.pieces.length >= 3 && puzzle.pieces.length <= 4);
      assert.ok(slack > 0);
    } else {
      assert.ok(puzzle.pieces.length >= 5 && puzzle.pieces.length <= 8);
      assert.equal(slack, 0);
    }
  }
});

test('Beach Bus fits its camera, paperback and keys upright with two squares to spare', () => {
  const puzzle = TRIPS[0];
  assert.equal(puzzle.cols, 5);
  assert.equal(puzzle.rows, 3);
  assert.equal(puzzle.blocked.length, 0);
  assert.deepEqual(puzzle.pieces.map(piece => piece.kind).sort(), ['book', 'camera', 'keys']);
  assert.equal(puzzle.pieces.reduce((area, piece) => area + piece.cells.length, 0), 13);
  const game = createGame(puzzle);
  for (const { id, x, y } of puzzle.solution) assert.ok(place(game, id, x, y));
  assert.ok(isComplete(game));
});

test('the second trip teaches rotation with a bottle that fits only sideways', () => {
  const puzzle = TRIPS[1];
  const bottle = puzzle.pieces.find(piece => piece.kind === 'bottle');
  const game = createGame(puzzle);
  for (let y = 0; y < puzzle.rows; y++) {
    for (let x = 0; x < puzzle.cols; x++) {
      assert.equal(canPlace(game, bottle.id, x, y, 0), false);
    }
  }
  const { x, y, rotation } = puzzle.solution.find(move => move.id === bottle.id);
  assert.ok(canPlace(game, bottle.id, x, y, rotation));
});

test('daily trips stay stable across clients and roll over at Singapore midnight', () => {
  const first = dailyTrip('2026-11-28');
  assert.equal(first.id, 'daily2-2026-11-28');
  assert.deepEqual(dailyTrip(new Date('2026-11-28T15:59:59Z')), first);
  assert.deepEqual(dailyTrip('2026-11-28T16:00:00Z'), dailyTrip('2026-11-29'));
  assert.throws(() => dailyTrip('2026-02-30'), TypeError);
  assert.throws(() => dailyTrip(new Date('invalid')), TypeError);
  const boards = new Set();
  for (let day = 1; day <= 30; day++) {
    const puzzle = dailyTrip(`2026-11-${String(day).padStart(2, '0')}`);
    assert.equal(verifyTrip(puzzle), 0);
    boards.add(JSON.stringify([puzzle.cols, puzzle.rows, puzzle.blocked, puzzle.pieces, puzzle.solution]));
  }
  assert.ok(boards.size >= 20, 'daily bags vary over a month');
});

test('packing efficiently without a hint earns three stars', () => {
  const puzzle = TRIPS[0];
  const { par } = puzzle;
  assert.equal(rating(puzzle, par, 0), 3);
  assert.equal(rating(puzzle, par + 1, 0), 2);
  assert.equal(rating(puzzle, par, 1), 2);
  assert.equal(rating(puzzle, par + 2, 1), 2);
  assert.equal(rating(puzzle, par + 3, 0), 1);
  assert.equal(rating(puzzle, par, 2), 1);
});

test('the passport resumes at the first unresolved trip and recognizes a full stamp collection', () => {
  assert.equal(nextTripIndex(), 0);
  assert.equal(nextTripIndex(new Set(['trip-1', 'trip-3'])), 1);
  assert.equal(nextTripIndex({ 'trip-1': { stars: 3 }, 'trip-2': 1, 'trip-3': false }), 2);
  assert.equal(nextTripIndex(new Set(TRIPS.map(puzzle => puzzle.id))), -1);
});
