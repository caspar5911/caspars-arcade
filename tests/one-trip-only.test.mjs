import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HZ, ITEMS, TRIPS, createRun, crushIndex, currentOffer, handWeight, multiplierFor,
  scoreDelivery, shareText, step, warningFor,
} from '../games/one-trip-only/public/engine.mjs';

function advance(state, count, input = {}) {
  for (let i = 0; i < count; i++) state = step(state, input);
  return state;
}

function bot(state) {
  const { hands, tilt } = state;
  const action = currentOffer(state) && state.phase === 'loading'
    ? (handWeight(hands.left) <= handWeight(hands.right) ? 'left' : 'right')
    : warningFor(state)?.ready ? 'dash' : undefined;
  return { action, lean: Math.abs(tilt) > 0.11 ? -Math.sign(tilt) : 0 };
}

function runBot(seed) {
  let state = createRun(seed);
  let ticks = 0;
  const limit = 90 * HZ;
  const rounds = [];
  while (state.phase !== 'results' && ticks < limit) {
    const next = step(state, bot(state));
    if (next.reason === 'delivered' && state.phase === 'walking') rounds.push(next.lastPoints);
    state = next;
    ticks++;
  }
  return { state, ticks, rounds };
}

test('same seed and inputs replay deterministically without modifying prior snapshots', () => {
  let first = createRun(1234);
  let second = createRun(1234);
  assert.notDeepEqual(first.queue, createRun(9876).queue);
  const initial = structuredClone(first);
  const snapshot = first;
  for (let ticks = 0; ticks < 90 * HZ && first.phase !== 'results'; ticks++) {
    const input = bot(first);
    first = step(first, input);
    second = step(second, input);
    assert.deepEqual(first, second);
  }
  assert.deepEqual(snapshot, initial);
});

test('skipping is worth zero, multiplier locks at GO, and the door scores intact groceries', () => {
  let state = createRun(65);
  state = step(state, { action: 'left' });
  state = advance(state, HZ / 2);
  state = step(state, { action: 'right' });
  state = advance(state, HZ / 2);
  state = step(state, { action: 'skip' });
  assert.equal(state.cursor, 3);
  state = step(state, { action: 'go' });
  assert.equal(state.multiplier, multiplierFor(2));
  assert.equal(state.score, 0);
  assert.equal(scoreDelivery(state.hands, state.multiplier), 36);
  while (state.phase === 'walking') state = step(state, bot(state));
  assert.equal(state.phase, 'between');
  assert.equal(state.lastPoints, 36);
  assert.equal(state.score, 36);
  assert.equal(state.delivered, 2);
  assert.match(shareText(state), /36 pts.*Carried 2 items in ONE trip.*Pride: intact/);
});

test('a warned kerb crushes eggs under a heavy item and preserves the departure multiplier', () => {
  const run = createRun(1);
  const hands = { left: ['eggs', 'rice'], right: ['rice'] };
  assert.equal(crushIndex(hands.left), 0);
  assert.equal(crushIndex(['rice', 'eggs']), -1);
  let state = step({ ...run, hands }, { action: 'go' });
  const kerb = state.hazards[0];
  state = advance(state, kerb.tick - 66);
  assert.equal(warningFor(state)?.id, 'kerb');
  state = advance(state, 66);
  assert.deepEqual(state.hands.left, ['rice']);
  assert.deepEqual(state.losses, { eggs: 6 });
  assert.equal(state.multiplier, 1.3);
  assert.equal(scoreDelivery(state.hands, state.multiplier), 55);
});

test('an unbalanced load drops the top item first and fails once its bags are empty', () => {
  const run = createRun(99);
  let state = step({ ...run, hands: { left: ['rice', 'watermelon'], right: [] } }, { action: 'go' });
  let firstLoss;
  for (let i = 0; i < 9 * HZ && state.phase !== 'results'; i++) {
    state = step(state);
    if (!firstLoss && state.losses.watermelon) firstLoss = state;
  }
  assert.deepEqual(firstLoss?.hands.left, ['rice']);
  assert.equal(firstLoss?.phase, 'walking');
  assert.equal(state.phase, 'results');
  assert.equal(state.reason, 'dropped');
  assert.equal(state.score, 0);
  assert.equal(step(createRun(), { action: 'go' }).reason, 'empty');
});

test('missing the lift window and stopping to chat can run out the clock', () => {
  let state = createRun(1);
  state = step({ ...state, hands: { left: ['rice'], right: ['rice'] } }, { action: 'go' });
  let triedEarly = false;
  for (let i = 0; i < 16 * HZ && state.phase === 'walking'; i++) {
    const sign = Math.sign(state.tilt);
    const warning = warningFor(state);
    const action = warning?.id === 'lift' ? 'dash' : undefined;
    if (action && !warning.ready) triedEarly = true;
    const lean = warning?.id === 'auntie' && state.tilt < 0.6 ? 1 : Math.abs(state.tilt) > 0.14 ? -sign : 0;
    state = step(state, { action, lean });
  }
  assert.equal(triedEarly, true);
  assert.equal(state.dash, 'early');
  assert.equal(state.phase, 'results');
  assert.equal(state.reason, 'timeout');
  assert.equal(state.score, 0);
  assert.ok(state.hands.left.length + state.hands.right.length > 0);
});

test('each trip offers more and heavier items and raises wobble pressure', () => {
  let run = createRun(27);
  let previousItems = 0;
  let previousWeight = 0;
  let previousTilt = 0;
  for (const trip of TRIPS) {
    assert.equal(run.queue.length, trip.items);
    const weight = run.queue.reduce((sum, id) => sum + ITEMS[id].kg, 0);
    assert.ok(run.queue.length > previousItems);
    assert.ok(weight > previousWeight);
    const state = step({ ...run, hands: { left: ['watermelon'], right: [] } }, { action: 'go' });
    const { tilt } = step(state);
    assert.ok(Math.abs(tilt) > previousTilt);
    previousTilt = Math.abs(tilt);
    previousItems = run.queue.length;
    previousWeight = weight;
    if (run.trip < TRIPS.length - 1) {
      let delivery = step({ ...run, hands: { left: ['rice'], right: ['rice'] } }, { action: 'go' });
      while (delivery.phase === 'walking') delivery = step(delivery, bot(delivery));
      assert.equal(delivery.phase, 'between');
      run = advance(delivery, 1.25 * HZ);
    }
  }
});

test('a scripted player can finish all three trips and score within the target run length', () => {
  for (const seed of [1, 14, 997]) {
    const { state, ticks, rounds } = runBot(seed);
    assert.equal(state.phase, 'results');
    assert.equal(state.reason, 'delivered');
    assert.equal(rounds.length, 3);
    assert.ok(rounds.every(points => points > 0));
    assert.equal(state.score, rounds.reduce((a, b) => a + b, 0));
    assert.ok(ticks >= 60 * HZ && ticks <= 90 * HZ);
  }
});
