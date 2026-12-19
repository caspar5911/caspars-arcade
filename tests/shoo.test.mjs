import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autopilot, CEILING, createRun, difficulty, FLAP_VY, FLOOR, gapAt, nextSeed,
  obstacleAt, PIGEON_X, RADIUS, RESTART_DELAY, spacingAt, speedAt, START_Y, step, tap, TICK,
} from '../games/shoo/public/engine.mjs';

test('gate generation is seeded, cached and independent of request order', () => {
  const seed = 8675309;
  const indices = [16, 1, 31, 5, 0, 17];
  const outOfOrder = indices.map(i => obstacleAt(seed, i));
  assert.equal(obstacleAt(seed, 16), outOfOrder[0]);
  for (let i = 0; i < 17; i++) obstacleAt(i, 0); // Evict the seed.
  const sequential = Array.from({ length: 32 }, (_, i) => obstacleAt(seed, i));
  assert.deepEqual(indices.map(i => sequential[i]), outOfOrder);
  assert.notDeepEqual(obstacleAt(seed + 1, 16), sequential[16]);
});

test('opening gates are centred and every gate met during the first ten seconds is easy', () => {
  for (let seed = 0; seed < 30; seed++) {
    let previous = obstacleAt(seed, 0);
    for (let i = 0; ; i++) {
      const gate = obstacleAt(seed, i);
      const leadingEdge = Math.min(gate.top?.x ?? Infinity, gate.bottom?.x ?? Infinity);
      if (gate.x + leadingEdge - RADIUS > PIGEON_X + 10 * speedAt(0)) break;
      assert.ok(gate.gapSize >= 215);
      assert.ok(Math.abs(gate.gapY - previous.gapY) <= 70);
      if (i < 3) {
        assert.equal(gate.gapY, START_Y);
        assert.ok(gate.items.length >= 3 && gate.items.every(item => item.type === 'crumb'));
      }
      previous = gate;
    }
  }
});

test('difficulty ramps after ten seconds and caps at seventy', () => {
  assert.equal(difficulty(9.99), 0);
  assert.equal(difficulty(10), 0);
  assert.equal(difficulty(40), .5);
  assert.equal(difficulty(70), 1);
  assert.equal(difficulty(1000), 1);
  for (const [metric, times, values] of [
    [speedAt, [0, 40, 70, 1000], [150, 187.5, 225, 225]],
    [gapAt, [0, 40, 70, 1000], [225, 195, 165, 165]],
    [spacingAt, [0, 40, 70, 1000], [270, 242.5, 215, 215]],
  ]) assert.deepEqual(times.map(metric), values);
});

function fly(seed, seconds, delayed) {
  const run = createRun(seed);
  let pending = -1;
  let rng = seed;
  tap(run);
  for (let i = 0; i < seconds / TICK; i++) {
    if (pending < 0 && autopilot(run)) {
      rng = nextSeed(rng);
      pending = delayed ? Math.floor(rng / 2 ** 32 * (.06 / TICK)) : 0;
    }
    if (pending === 0) tap(run);
    if (pending >= 0) pending--;
    step(run);
    assert.equal(run.phase, 'playing', `seed ${seed} hit ${run.cause} at ${run.time.toFixed(3)} s`);
  }
}

test('autopilot survives 120 seconds on 60 seeds using the live simulation', () => {
  for (let seed = 0; seed < 60; seed++) fly(seed, 120, false);
});

test('seeded tap delays of up to 60 ms survive 90 seconds on 30 seeds', () => {
  for (let seed = 0; seed < 30; seed++) fly(seed, 90, true);
});

test('distance, crumbs and fries score, with every item counted once', () => {
  const run = createRun(4);
  tap(run);
  for (const [gateIndex, type, points] of [[0, 'crumb', 5], [3, 'fries', 15]]) {
    const item = obstacleAt(run.seed, gateIndex).items.find(item => item.type === type);
    run.gateIndex = gateIndex;
    run.distance = item.x - PIGEON_X - 2 * speedAt(0) * TICK;
    run.y = item.y;
    run.vy = 0;
    step(run);
    assert.deepEqual(run.pickups, [item]);
    assert.equal(run.score, Math.floor(run.distance / 30) + (type === 'crumb' ? 5 : 20));
    const afterPickup = run.itemPoints;
    step(run);
    assert.equal(run.itemPoints, afterPickup);
    assert.equal(run.pickups.length, 0);
    assert.equal(afterPickup, type === 'crumb' ? points : 5 + points);
  }
});

test('ceiling clamps, floor is fatal, and fan and aunty report their causes', () => {
  const run = createRun();
  tap(run);
  run.y = CEILING + RADIUS + 1;
  step(run);
  assert.equal(run.phase, 'playing');
  assert.equal(run.y, CEILING + RADIUS);
  assert.equal(run.vy, 0);
  run.y = FLOOR - RADIUS - 1;
  run.vy = 300;
  step(run);
  assert.equal(run.phase, 'dead');
  assert.equal(run.cause, 'floor');

  for (const [side, kind, partIndex, cause] of [['top', 'fan', 1, 'fan'], ['bottom', 'aunty', 1, 'broom']]) {
    const collision = createRun(42);
    tap(collision);
    let index = 0;
    while (obstacleAt(collision.seed, index)[side]?.kind !== kind) index++;
    const gate = obstacleAt(collision.seed, index);
    const object = gate[side];
    const part = object.parts[partIndex];
    collision.gateIndex = index;
    collision.distance = gate.x + object.x + part.x + part.w / 2 - PIGEON_X;
    collision.y = part.y + part.h / 2;
    collision.vy = 0;
    step(collision);
    assert.equal(collision.phase, 'dead');
    assert.equal(collision.cause, cause);
  }
});

test('ready stays put and one tap restarts immediately after the lockout', () => {
  const run = createRun(17);
  step(run);
  assert.equal(run.phase, 'ready');
  assert.equal(run.distance, 0);
  assert.equal(run.y, START_Y);
  assert.equal(tap(run), true);
  assert.equal(run.vy, FLAP_VY);
  run.phase = 'dead';
  run.cause = 'floor';
  run.distance = 500;
  run.deadFor = .34;
  assert.equal(tap(run), false);
  assert.equal(run.phase, 'dead');
  run.deadFor = .35;
  assert.equal(run.deadFor, RESTART_DELAY);
  assert.equal(tap(run), true);
  assert.equal(run.seed, nextSeed(17));
  assert.equal(run.phase, 'playing');
  assert.equal(run.vy, FLAP_VY);
  assert.equal(run.y, START_Y);
  assert.equal(run.distance, 0);
  assert.equal(run.cause, null);
  assert.equal(run.deadFor, 0);
});
