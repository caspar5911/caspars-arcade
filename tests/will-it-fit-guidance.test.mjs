import assert from 'node:assert/strict';
import test from 'node:test';
import { TRIPS, dailyTrip } from '../games/will-it-fit/public/campaign.mjs';
import { createGame, place } from '../games/will-it-fit/public/engine.mjs';
import { completionMessage, contextGuidance, initialView, introductionFor, placementFeedback } from '../games/will-it-fit/public/guidance.mjs';

test('the five-trip teaching arc introduces one idea per trip without changing puzzle data', () => {
  const before = JSON.stringify(TRIPS);
  assert.deepEqual(TRIPS.slice(0, 5).map(puzzle => introductionFor(puzzle).step), [1, 2, 3, 4, 5]);
  assert.match(introductionFor(TRIPS[1]).body, /sideways/);
  assert.match(introductionFor(TRIPS[2]).body, /pockets/);
  assert.match(introductionFor(TRIPS[3]).body, /Undo/);
  assert.match(introductionFor(TRIPS[4]).body, /stitched/);
  assert.equal(introductionFor(TRIPS[5]), null);
  assert.equal(introductionFor(dailyTrip('2026-11-29')), null);
  assert.equal(introductionFor(TRIPS[0], { 'trip-1': { stars: 1 } }), null);
  assert.equal(JSON.stringify(TRIPS), before);
});

test('guidance follows selection, packing and readiness without revealing solver coordinates', () => {
  const game = createGame(TRIPS[0]);
  const camera = game.puzzle.pieces.find(piece => piece.kind === 'camera');
  assert.match(contextGuidance(game).body, /camera/);
  assert.match(contextGuidance(game, { id: camera.id }).body, /stitched outline/);
  const move = game.puzzle.solution.find(item => item.id === camera.id);
  assert.equal(place(game, move.id, move.x, move.y, move.rotation), true);
  assert.match(contextGuidance(game).title, /good start/);
  assert.match(contextGuidance(game, { id: camera.id }).body, /already packed/);
  for (const next of game.puzzle.solution.filter(item => item.id !== camera.id)) place(game, next.id, next.x, next.y, next.rotation);
  assert.match(contextGuidance(game).body, /Zip it up/);
  assert.equal(contextGuidance(game, null, { 'trip-1': { stars: 1 } }), null);
  const bottleGame = createGame(TRIPS[1]);
  const bottle = bottleGame.puzzle.pieces.find(piece => piece.kind === 'bottle');
  assert.match(contextGuidance(bottleGame, { id: bottle.id }).body, /press R/);
  assert.equal(contextGuidance(bottleGame, { id: bottle.id, rotation: 1 }).title, 'Sideways fits.');
  assert.equal(contextGuidance(bottleGame, { id: bottle.id, rotation: 3 }).title, 'Sideways fits.');
  assert.match(contextGuidance(bottleGame, { id: bottle.id, rotation: 2 }).body, /press R/);
  assert.equal(contextGuidance(createGame(TRIPS[7])), null);
});

test('normal visits use the simple welcome screen while explicit links open their puzzle', () => {
  assert.equal(initialView(), 'home');
  assert.equal(initialView({}, { signedIn: true }), 'home');
  assert.equal(initialView({}, { signedIn: true, explicitPuzzle: true }), 'play');
  assert.equal(initialView({ completed: {}, active: null, trip: 0, level: 0 }), 'home');
  const first = { mode: 'campaign', id: 'trip-1', index: 0, placements: { c: { x: 0, y: 0 } }, moves: 1 };
  assert.equal(initialView({ active: first }), 'home');
  assert.equal(initialView({ active: { ...first, id: 'trip-2', index: 1 } }), 'home');
  assert.equal(initialView({ active: { ...first, mode: 'legacy' } }), 'home');
  assert.equal(initialView({ active: { ...first, mode: 'daily2' } }), 'home');
  assert.equal(initialView({ completed: { 'trip-1': { stars: 1 } }, active: first }), 'home');
  assert.equal(initialView({ trip: 4 }), 'home');
  assert.equal(initialView({ completed: { 'trip-1': {} } }, { explicitPuzzle: true }), 'play');
});

test('placement feedback identifies bounds, pockets and named overlaps without changing the bag', () => {
  const game = createGame({
    id: 'feedback', title: 'Feedback', cols: 4, rows: 3, blocked: [[3, 0]],
    pieces: [
      { id: 'a', name: 'Brush', kind: 'brush', color: '#aaa', cells: [[0, 0], [1, 0]] },
      { id: 'b', name: 'Paperback', kind: 'book', color: '#bbb', cells: [[0, 0]] },
    ],
    solution: [{ id: 'a', x: 0, y: 0, rotation: 0 }, { id: 'b', x: 0, y: 1, rotation: 0 }],
  });
  assert.ok(place(game, 'b', 0, 1));
  assert.ok(place(game, 'a', 0, 0));
  const before = JSON.stringify(game);
  assert.match(placementFeedback(game, 'a', 0, { x: 3, y: 0 }), /inside the suitcase/);
  assert.match(placementFeedback(game, 'a', 0, { x: -1, y: 0 }), /inside the suitcase/);
  assert.match(placementFeedback(game, 'a', 0, { x: 2, y: 0 }), /wheel pocket/);
  assert.match(placementFeedback(game, 'a', 0, { x: 0, y: 1 }), /overlaps paperback/);
  assert.match(placementFeedback(game, 'a', 0, { x: 0, y: 0 }), /fits here/);
  assert.match(placementFeedback(game, 'a', 1, { x: 2, y: 0 }), /fits here/);
  assert.match(placementFeedback(game, 'a', 1, { x: 2, y: 2 }), /inside the suitcase/);
  assert.match(placementFeedback(game, 'a', 0, null), /inside the suitcase/);
  assert.equal(JSON.stringify(game), before);
});

test('completion celebrates the same achievement at every rating and keeps mastery separate', () => {
  const options = { firstCompletion: true };
  const one = completionMessage(TRIPS[0], { ...options, stars: 1 });
  const three = completionMessage(TRIPS[0], { ...options, stars: 3 });
  assert.equal(one.title, three.title);
  assert.equal(one.body, three.body);
  assert.match(one.mastery, /Optional/);
  assert.match(three.mastery, /earned/);
  assert.equal(one.title, 'Everything fits!');
  assert.equal(one.body, 'All the items are inside the bag.');
  for (const options of [{}, { firstCompletion: true }, { chapterComplete: true }, { allComplete: true }, { isDaily: true }]) {
    assert.equal(completionMessage(TRIPS[4], options).title, 'Everything fits!');
    assert.equal(completionMessage(TRIPS[4], options).body, 'All the items are inside the bag.');
  }
  for (const puzzle of TRIPS.slice(0, 5)) {
    assert.doesNotMatch(JSON.stringify(introductionFor(puzzle)), /journey|travel|passport|stamp|destination/i);
  }
});
