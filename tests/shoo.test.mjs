import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autopilot, CEILING, createRun, difficulty, FLAP_VY, FLOOR, gapAt, nextSeed,
  EDGE_CLEARANCE, LARGE_SHIFT, LOOKAHEAD, obstacle, obstacleAt, PAIRED_SHIFT_MAX, PAIRED_SHIFT_MIN, SINGLE_SHIFT_MAX, PIGEON_X, RADIUS, RESTART_DELAY, spacingAt, speedAt, START_Y, step, tap, TICK,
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
      assert.ok(Math.abs(gate.gapY - previous.gapY) <= PAIRED_SHIFT_MIN);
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

const leftEdge = gate => gate.x + Math.min(gate.top?.x ?? Infinity, gate.bottom?.x ?? Infinity);
const rightEdge = gate => gate.x + Math.max(gate.top ? gate.top.x + gate.top.width : -Infinity,
  gate.bottom ? gate.bottom.x + gate.bottom.width : -Infinity);

test('large shifts leave 80 units of clear air across 18,000 generated gates', () => {
  for (let seed = 0; seed < 60; seed++) {
    let previous = obstacleAt(seed, 0);
    for (let index = 1; index < 300; index++) {
      const gate = obstacleAt(seed, index);
      const shift = Math.abs(gate.gapY - previous.gapY);
      const limit = gate.top && gate.bottom
        ? PAIRED_SHIFT_MIN + (PAIRED_SHIFT_MAX - PAIRED_SHIFT_MIN) * difficulty(gate.time)
        : SINGLE_SHIFT_MAX;
      assert.ok(shift <= limit + 1e-8, `seed ${seed}, gate ${index}: shift ${shift}`);
      if (shift > LARGE_SHIFT) {
        assert.ok(leftEdge(gate) - rightEdge(previous) >= EDGE_CLEARANCE - 1e-8,
          `seed ${seed}, gate ${index}: clear air ${leftEdge(gate) - rightEdge(previous)}`);
      }
      previous = gate;
    }
  }
});

test('the first three crumbs lie on the half-second tapping arc', () => {
  const run = createRun(0);
  const crumbs = obstacleAt(0, 0).items.slice(0, 3);
  for (let tick = 0; tick <= 156; tick++) {
    if (tick % 60 === 0) tap(run);
    const cue = [60, 108, 156].indexOf(tick);
    if (cue !== -1) {
      assert.equal(crumbs[cue].type, 'crumb');
      assert.ok(Math.abs(crumbs[cue].x - PIGEON_X - run.distance) < 1e-8);
      assert.equal(crumbs[cue].y, run.y);
    }
    step(run);
  }
  assert.ok(run.collected.has(crumbs[2].x));
});

function fly(run, seconds, { delayed = false, gateAt = obstacleAt, inspect = () => {} } = {}) {
  let pending = -1;
  let rng = (run.seed ^ 0x85ebca6b) >>> 0;
  tap(run);
  for (let i = 0; i < seconds / TICK; i++) {
    const visible = (seed, index) => {
      const gate = gateAt(seed, index);
      return leftEdge(gate) <= run.distance + PIGEON_X + LOOKAHEAD ? gate : undefined;
    };
    if (pending < 0 && i % 6 === 0 && autopilot(run, visible, delayed ? 3 : 0)) {
      rng = nextSeed(rng);
      pending = delayed ? Math.floor(rng / 2 ** 32 * 8) : 0;
    }
    inspect(run, i, pending === 0);
    if (pending === 0) tap(run);
    if (pending >= 0) pending--;
    step(run, gateAt);
    assert.equal(run.phase, 'playing', `seed ${run.seed} hit ${run.cause} at ${run.time.toFixed(3)} s, gate ${run.gateIndex}`);
  }
}

test('autopilot survives 120 seconds on 60 seeds using the live simulation', () => {
  for (let seed = 0; seed < 60; seed++) fly(createRun(seed), 120);
});

test('a visible-range bot deciding every 50 ms survives 90 seconds on 30 seeds with independent tap delays', () => {
  for (let seed = 0; seed < 30; seed++) fly(createRun(seed), 90, { delayed: true });
});

test('the bot survives alternating maximum shifts at both gap clamp extremes', () => {
  const gapSize = gapAt(70);
  const topClamp = CEILING + gapSize / 2 + 53;
  const bottomClamp = FLOOR - gapSize / 2 - 22;
  for (const [extreme, direction] of [[topClamp, 1], [bottomClamp, -1]]) {
    for (const delayed of [false, true]) {
      // Exercise the exact minimum with immediate inputs and generation spacing with delay.
      const clearance = EDGE_CLEARANCE + (delayed ? .6 * PAIRED_SHIFT_MAX : 0);
      const gateAt = (_, index) => {
        const gapY = extreme + (index % 2) * direction * PAIRED_SHIFT_MAX;
        return {
          x: PIGEON_X + 320 + index * (160 + clearance), gapY, gapSize, items: [],
          top: obstacle('fan', -80, 90, gapY - gapSize / 2, true),
          bottom: obstacle('tray', -10, 90, gapY + gapSize / 2, false),
        };
      };
      const run = createRun(3);
      run.time = 70;
      run.y = gateAt(0, 0).gapY + 10;
      fly(run, 24, { delayed, gateAt });
    }
  }
});

test('the critical tap has a continuous 100 ms survival window on 200 late gates', () => {
  // Sweep whole ticks within 80 ms, holding the surrounding taps at their recorded times.
  const sweep = Math.floor(.08 / TICK);
  let checked = 0;
  for (let seed = 0; seed < 6 && checked < 200; seed++) {
    const flight = [];
    fly(createRun(seed), 120, {
      inspect(run, tick, flap) {
        flight[tick] = { state: { ...run }, flap, x: run.distance + PIGEON_X };
      },
    });
    for (let index = 0; checked < 200; index++) {
      const gate = obstacleAt(seed, index);
      if (gate.time < 70) continue;
      const approach = flight.findIndex(frame => frame.x >= leftEdge(gate) - RADIUS);
      const exit = flight.findIndex(frame => frame.x > rightEdge(gate) + RADIUS);
      if (exit === -1) break;
      // The last tap before entry governs the approach to the leading obstacle.
      let critical = approach;
      while (!flight[critical].flap) critical--;
      const start = critical - sweep;
      let span = 0;
      let longest = 0;
      for (let offset = -sweep; offset <= sweep; offset++) {
        const replay = { ...flight[start].state, collected: new Set(), pickups: [] };
        for (let tick = start; tick < Math.max(exit + 1, critical + sweep + 1); tick++) {
          if ((flight[tick].flap && tick !== critical) || tick === critical + offset) tap(replay);
          step(replay);
          if (replay.phase === 'dead') break;
        }
        span = replay.phase === 'playing' ? span + 1 : 0;
        longest = Math.max(span, longest);
      }
      assert.ok((longest - 1) * TICK >= .1,
        `seed ${seed}, gate ${index}: ${((longest - 1) * TICK * 1000).toFixed(1)} ms`);
      checked++;
    }
  }
  assert.equal(checked, 200);
});

test('distance, crumbs and consecutive fries score once per pickup and reset on a miss', () => {
  const run = createRun(4);
  tap(run);
  for (const [index, type, points, streak] of [
    [0, 'crumb', 5, 1], [3, 'fries', 15, 1], [4, 'fries', 30, 2], [5, 'fries', 45, 3],
    [6, 'fries', 45, 3], [8, 'fries', 15, 1],
  ]) {
    if (index === 8) {
      const missed = obstacleAt(run.seed, 7);
      run.gateIndex = 7;
      run.distance = missed.x + 100 - PIGEON_X;
      run.y = missed.gapY;
      run.vy = 0;
      step(run);
      assert.equal(run.streak, 1);
    }
    const item = obstacleAt(run.seed, index).items.find(item => item.type === type);
    run.gateIndex = index;
    run.distance = item.x - PIGEON_X - 2 * speedAt(0) * TICK;
    run.y = item.y;
    run.vy = 0;
    const before = run.itemPoints;
    step(run);
    assert.deepEqual(run.pickups, [{ ...item, multiplier: streak, points }]);
    assert.equal(run.streak, streak);
    assert.equal(run.score, Math.floor(run.distance / 30) + before + points);
    step(run);
    assert.equal(run.itemPoints, before + points);
    assert.equal(run.pickups.length, 0);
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

  for (const [side, kind, partIndex, cause] of [['top', 'fan', 1, 'fan'], ['bottom', 'aunty', 2, 'broom']]) {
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
