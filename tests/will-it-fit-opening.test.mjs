import assert from 'node:assert/strict';
import test from 'node:test';
import { TRIPS } from '../games/will-it-fit/public/campaign.mjs';
import * as E from '../games/will-it-fit/public/engine.mjs';
import { openingStep } from '../games/will-it-fit/public/opening.mjs';

test('the first bag teaches camera, paperback and keys with one pick/place instruction each', () => {
  const game = E.createGame(TRIPS[0]);
  for (const [index, kind] of ['camera', 'book', 'keys'].entries()) {
    const before = JSON.stringify(game);
    const step = openingStep(game);
    assert.equal(step.phase, 'pick');
    assert.equal(step.piece.kind, kind);
    assert.equal(step.packed, index);
    assert.equal(step.total, 3);
    assert.equal(step.title, `Tap the ${step.piece.name.toLowerCase()}.`);
    assert.equal(JSON.stringify(game), before);
    const selected = openingStep(game, { id: step.piece.id });
    assert.equal(selected.phase, 'place');
    assert.equal(selected.title, 'Tap the green space.');
    assert.deepEqual(selected.solution, step.solution);
    assert.equal(JSON.stringify(game), before);
    const { id, x, y, rotation } = step.solution;
    assert.ok(E.place(game, id, x, y, rotation));
  }
  const before = JSON.stringify(game);
  assert.deepEqual(openingStep(game), { phase: 'complete', title: 'Zip the bag.', body: 'Everything is inside.', packed: 3, total: 3 });
  assert.ok(E.isComplete(game));
  assert.equal(game.hints, 0);
  assert.equal(game.moves, 3);
  assert.equal(JSON.stringify(game), before);
});

test('a different solvable partial bag gets a valid continuation without moving its packed camera', () => {
  const game = E.createGame(TRIPS[0]);
  const camera = game.puzzle.pieces.find(piece => piece.kind === 'camera');
  assert.ok(E.place(game, camera.id, 0, 0, 0));
  const firstPlacement = { ...game.placements[camera.id] };
  while (!E.isComplete(game)) {
    const before = JSON.stringify(game);
    const step = openingStep(game);
    assert.notEqual(step.phase, 'reset');
    assert.equal(JSON.stringify(game), before);
    const { id, x, y, rotation } = step.solution;
    assert.ok(E.place(game, id, x, y, rotation));
  }
  assert.deepEqual(game.placements[camera.id], firstPlacement);
  assert.equal(game.hints, 0);
});

test('a legal impossible partial bag offers a fresh start without spending a hint or changing state', () => {
  const game = E.createGame(TRIPS[0]);
  const book = game.puzzle.pieces.find(piece => piece.kind === 'book');
  assert.ok(E.place(game, book.id, 1, 0, 0));
  const before = JSON.stringify(game);
  const step = openingStep(game);
  assert.equal(step.phase, 'reset');
  assert.equal(step.packed, 1);
  assert.equal(step.total, 3);
  assert.equal(game.hints, 0);
  assert.equal(JSON.stringify(game), before);
});

test('the guided opening never takes over other trips or old/daily bags', () => {
  assert.equal(openingStep(E.createGame(TRIPS[1])), null);
  assert.equal(openingStep(E.createGame(E.LEVELS[0])), null);
  assert.equal(openingStep(E.createGame(E.dailyPuzzle('2026-11-29'))), null);
  assert.equal(openingStep(null), null);
});
