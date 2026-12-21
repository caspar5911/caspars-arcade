import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import {
  autopilot, canPrankUncle, nextHeistMultiplier, CEILING, CLOSE_POINTS, createPose, createReplay, createRun, difficulty, distanceAt, drop, ENGINE_VERSION, FLAP_VY, FLOOR, FOOD_POINTS,
  gapAt, GATE_REACH, GRAVITY, HEIST_GRAB_BONUS, HEIST_GRAB_HALF_WIDTH, HEIST_SNATCH_REACH, hitRadius, isRush, MAX_FALL, MAX_GAP_Y, MAX_SPEED, MIN_GAP, MIN_GAP_Y, MOTION_START, nextSeed, obstacleEdge, obstaclePose, obstacleX, replay,
  EDGE_CLEARANCE, HEIGHT, LARGE_SHIFT, LOOKAHEAD, obstacle, obstacleAt, PAIRED_SHIFT_MAX, PAIRED_SHIFT_MIN, PILOT_TICKS, SINGLE_SHIFT_MAX, PIGEON_X, RADIUS, RESTART_DELAY, RUSH_SPEED, rushCountdown, rushRemaining, SLIPPER_FLIGHT, SLIPPER_GRAVITY, SLIPPER_RADIUS, spacingAt, speedAt, START_Y, step, stepReplay, tap, TICK, WIDTH,
} from '../games/shoo/public/engine.mjs';
import { dailyGhost, rememberGhost } from '../games/shoo/public/ghost.mjs';
import { activeMissions, completeMissions, loadProgress, missionProgress, unlocked } from '../games/shoo/public/missions.mjs';
import { createRenderer } from '../games/shoo/public/render.mjs';
import { createDemo, DEMO, dropLesson } from '../games/shoo/public/tutorial.mjs';
import * as leaderboard from '../games/shoo/public/leaderboard.mjs';

function mockStorage(t) {
  const data = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
}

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
  const centres = [new Set(), new Set(), new Set()];
  for (let seed = 0; seed < 30; seed++) {
    let previous = obstacleAt(seed, 0);
    for (let i = 0; ; i++) {
      const gate = obstacleAt(seed, i);
      const leadingEdge = Math.min(gate.top?.x ?? Infinity, gate.bottom?.x ?? Infinity);
      if (gate.x + leadingEdge - RADIUS > PIGEON_X + 10 * speedAt(0)) break;
      assert.ok(gate.gapSize >= 205);
      assert.ok(Math.abs(gate.gapY - previous.gapY) <= PAIRED_SHIFT_MIN);
      if (i < 3) {
        assert.ok(Math.abs(gate.gapY - START_Y) <= 30);
        centres[i].add(gate.gapY);
        const crumbs = gate.items.filter(item => item.type === 'crumb');
        assert.ok(crumbs.length >= 5);
        assert.equal(crumbs.at(-1).y, gate.gapY);
        assert.equal(crumbs.at(-3).y, gate.gapY - 36);
      }
      previous = gate;
    }
  }
  assert.ok(centres.every(values => values.size > 1));
});

test('difficulty ramps after ten seconds and caps at forty', () => {
  assert.equal(difficulty(9.99), 0);
  assert.equal(difficulty(10), 0);
  assert.equal(difficulty(25), .5);
  assert.equal(difficulty(40), 1);
  assert.equal(difficulty(1000), 1);
  for (const [metric, times, values] of [
    [speedAt, [0, 25, 40, 1000], [185, 230 * 1.15, 275, 275]],
    [gapAt, [0, 25, 40, 1000], [205, 180, 155, 155]],
    [spacingAt, [0, 25, 40, 1000], [250, 220, 190, 190]],
  ]) assert.deepEqual(times.map(metric), values);
});

const leftEdge = (gate, time = 0) => gate.x + Math.min(
  gate.top ? obstacleX(gate.top, time) : Infinity, gate.bottom ? obstacleX(gate.bottom, time) : Infinity);
const rightEdge = (gate, time = 0) => gate.x + Math.max(
  gate.top ? obstacleX(gate.top, time) + gate.top.width : -Infinity,
  gate.bottom ? obstacleX(gate.bottom, time) + gate.bottom.width : -Infinity);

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

test('the first three crumbs keep their cue positions on the 65-tick tapping arc', () => {
  const run = createRun(0);
  const crumbs = obstacleAt(0, 0).items.slice(0, 3);
  for (let tick = 0; tick <= 156; tick++) {
    if (tick % 65 === 0) tap(run);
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

test('fries retain engine 6 spacing from dishes across 18,000 gates', () => {
  const clearance = 2 * hitRadius({ weight: 5 }) + HEIST_GRAB_BONUS + 7;
  for (let seed = 0; seed < 60; seed++) {
    for (let index = 0; index < 300; index++) {
      const gate = obstacleAt(seed, index);
      const nearby = [gate, obstacleAt(seed, index + 1)];
      if (index > 0) nearby.push(obstacleAt(seed, index - 1));
      const food = nearby.flatMap(other => other.items).filter(item => Object.hasOwn(FOOD_POINTS, item.type));
      for (const fries of gate.items.filter(item => item.type === 'fries')) {
        for (const heist of food) {
          assert.ok(Math.hypot(fries.x - heist.x, fries.y - heist.y) > clearance, `seed ${seed}, gate ${index}`);
        }
      }
    }
  }
});

const carefulFlight = (run, visible, leadTicks) => autopilot(run, visible, leadTicks, { avoidFood: true });

function fly(run, seconds, {
  delayed = false, gateAt = obstacleAt, inspect = () => {}, pilot = carefulFlight, allowCrash = false,
} = {}) {
  let pending = -1;
  let rng = (run.seed ^ 0x85ebca6b) >>> 0;
  tap(run);
  for (let i = 0; i < seconds / TICK; i++) {
    const visible = (seed, index) => {
      const gate = gateAt(seed, index);
      return leftEdge(gate, run.time) <= run.distance + PIGEON_X + LOOKAHEAD ? gate : undefined;
    };
    if (pending < 0 && i % PILOT_TICKS === 0 && pilot(run, visible, delayed ? 3 : 0)) {
      rng = nextSeed(rng);
      pending = delayed ? Math.floor(rng / 2 ** 32 * 8) : 0;
    }
    inspect(run, i, pending === 0);
    if (pending === 0) tap(run);
    if (pending >= 0) pending--;
    step(run, gateAt);
    if (allowCrash && run.phase === 'dead') break;
    assert.equal(run.phase, 'playing', `seed ${run.seed} delayed ${delayed} hit ${run.cause} at ${run.time.toFixed(3)} s, gate ${run.gateIndex}`);
  }
}

test('autopilot survives 120 seconds on 60 seeds using the live simulation', () => {
  for (let seed = 0; seed < 60; seed++) fly(createRun(seed), 120);
});

function swoop(run, gate, wing) {
  const radius = hitRadius(run);
  const gravity = GRAVITY * (1 + .05 * run.weight);
  const flapVy = FLAP_VY * (1 - .03 * run.weight);
  const targetY = wing.y - radius - 2 * HEIST_GRAB_BONUS / 3;
  const retreatY = wing.y - 2 * radius;
  const ticks = [];
  for (let tick = 1; ; tick++) {
    const dx = run.distance + PIGEON_X + distanceAt(run.time + tick * TICK) - distanceAt(run.time) - wing.x;
    if (dx > gate.bottom.width / 2 + radius) break;
    ticks.push(Math.abs(dx) <= HEIST_GRAB_HALF_WIDTH);
  }
  let bestCost = Infinity;
  let tapNow = false;
  // Compare up to two taps, including waiting until the next decision. Replan from the
  // actual position each time, testing immediate, typical and maximum tap delays.
  for (let first = 0; first <= ticks.length; first += PILOT_TICKS) {
    for (let second = first + PILOT_TICKS; second <= ticks.length + PILOT_TICKS; second += PILOT_TICKS) {
      let cost = 0;
      for (const delay of [0, 3, 7]) {
        let y = run.y;
        let vy = run.vy;
        let aim = Infinity;
        for (let tick = 0; tick < ticks.length; tick++) {
          if (tick === first + delay || tick === second + delay) vy = flapVy;
          vy = Math.min(MAX_FALL, vy + gravity * TICK);
          y += vy * TICK;
          if (ticks[tick]) aim = Math.min(aim, Math.abs(y - targetY));
          cost += Math.max(0, y - retreatY) ** 2 * 10;
          if (gate.top) cost += Math.max(0, gate.top.edge + radius + 10 - y) ** 2;
        }
        if (Number.isFinite(aim)) cost += aim ** 2 * 10;
      }
      if (cost < bestCost) {
        bestCost = cost;
        tapNow = first === 0;
      }
    }
  }
  return tapNow;
}

test('a delayed heist bot steals the opening wing and survives the first slipper on at least 70% of attempts', t => {
  const attempts = 30;
  let successes = 0;
  for (let seed = 0; seed < attempts; seed++) {
    const run = createRun(seed);
    let firstSlipper;
    fly(run, 7, {
      delayed: true, allowCrash: true,
      inspect(run) {
        firstSlipper ??= run.slippers[0];
      },
      pilot(run, visible, leadTicks) {
        const gate = visible(run.seed, 2);
        const wing = gate?.items.find(item => item.type === 'wing');
        const distance = wing ? wing.x - (run.distance + PIGEON_X) : Infinity;
        if (run.heists || distance > 135 || distance < -HEIST_GRAB_HALF_WIDTH) {
          return carefulFlight(run, visible, leadTicks);
        }
        return swoop(run, gate, wing);
      },
    });
    const escaped = firstSlipper && (!run.slippers.includes(firstSlipper) ||
      firstSlipper.x > run.distance + PIGEON_X + hitRadius(run) + SLIPPER_RADIUS);
    if (run.phase === 'playing' && run.heists === 1 && escaped) successes++;
  }
  t.diagnostic(`${successes}/${attempts} successful heists (${(successes / attempts * 100).toFixed(1)}%)`);
  assert.ok(successes / attempts >= .7);
});

test('a visible-range bot deciding every 50 ms survives 90 seconds on 30 seeds with independent tap delays', () => {
  for (let seed = 0; seed < 30; seed++) {
    let rushes = 0;
    let wasRush = false;
    const run = createRun(seed);
    fly(run, 90, { delayed: true, inspect(run) {
      if (run.rush && !wasRush) rushes++;
      wasRush = run.rush;
    } });
    assert.equal(rushes, 3);
    assert.equal(run.heists, 0, `baseline bot stole food on seed ${seed}`);
  }
});

test('all three set pieces are traversable at 250-unit visibility and lead to a breather', () => {
  assert.equal(LOOKAHEAD, 250);
  const seen = new Set();
  for (let seed = 0; seed < 3; seed++) {
    const run = createRun(seed);
    fly(run, 80, { delayed: true });
    for (let i = 0; i <= run.gateIndex; i++) {
      const gate = obstacleAt(seed, i);
      if (!gate.pattern || gate.pattern === 'breather' || gate.patternStep !== 0) continue;
      seen.add(gate.pattern);
      assert.ok(gate.time > 15);
      for (let offset = 0; offset < gate.patternLength; offset++) {
        const part = obstacleAt(seed, i + offset);
        assert.equal(part.pattern, gate.pattern);
        assert.ok(part.bottom.edge - part.top.edge >= MIN_GAP);
        if (gate.pattern === 'fan alley') {
          assert.equal(gate.patternLength, 3);
          assert.equal(part.top.kind, 'fan');
          assert.equal(part.gapY, gate.gapY);
        } else if (gate.pattern === 'broom brigade') {
          assert.ok([2, 3].includes(gate.patternLength));
          assert.equal(part.bottom.kind, 'aunty');
          assert.equal(part.gapY, gate.gapY + (offset % 2 ? 34 : 0));
        } else {
          assert.equal(gate.patternLength, 3);
          assert.equal(part.top.kind, 'lamp');
          assert.equal(part.gapY, gate.gapY + 34 * offset);
        }
      }
      const breather = obstacleAt(seed, i + gate.patternLength);
      assert.equal(breather.pattern, 'breather');
      assert.ok(breather.gapSize > gate.gapSize);
    }
  }
  assert.deepEqual(seen, new Set(['fan alley', 'broom brigade', 'lamp staircase']));
});

test('full set pieces fit within the gate bounds and first-step approach across 256 seeds', () => {
  const seen = new Set();
  for (let seed = 0; seed < 256; seed++) {
    for (let i = 1; i < 150; i++) {
      const start = obstacleAt(seed, i);
      if (!start.pattern || start.pattern === 'breather' || start.patternStep !== 0) continue;
      seen.add(start.pattern);
      const previous = obstacleAt(seed, i - 1);
      const approach = PAIRED_SHIFT_MIN + (PAIRED_SHIFT_MAX - PAIRED_SHIFT_MIN) * difficulty(start.time);
      assert.ok(Math.abs(start.gapY - previous.gapY) <= approach + 1e-9);
      for (let step = 0; step < start.patternLength; step++) {
        const gate = obstacleAt(seed, i + step);
        const offset = start.pattern === 'lamp staircase' ? step * 34 : start.pattern === 'broom brigade' ? step % 2 * 34 : 0;
        assert.equal(gate.pattern, start.pattern);
        assert.ok(Math.abs(gate.gapY - start.gapY - offset) < 1e-9, `seed ${seed}, gate ${i}, step ${step}`);
        assert.ok(gate.gapY >= Math.max(MIN_GAP_Y, CEILING + gate.gapSize / 2 + 53));
        assert.ok(gate.gapY <= Math.min(MAX_GAP_Y, FLOOR - gate.gapSize / 2 - 22));
      }
    }
  }
  assert.equal(seen.size, 3);
});

test('the bot survives alternating maximum shifts at both gap clamp extremes', () => {
  const gapSize = gapAt(40);
  const topClamp = Math.max(MIN_GAP_Y, CEILING + gapSize / 2 + 53);
  const bottomClamp = Math.min(MAX_GAP_Y, FLOOR - gapSize / 2 - 22);
  for (const [extreme, direction] of [[topClamp, 1], [bottomClamp, -1]]) {
    for (const delayed of [false, true]) {
      // Preserve the original minimum travel time at peak rush speed and use generation spacing with delay.
      const clearance = delayed ? (EDGE_CLEARANCE + 1.05 * PAIRED_SHIFT_MAX) * RUSH_SPEED :
        EDGE_CLEARANCE * MAX_SPEED * RUSH_SPEED / 225;
      const gateAt = (_, index) => {
        const gapY = extreme + (index % 2) * direction * PAIRED_SHIFT_MAX;
        return {
          x: PIGEON_X + 320 + index * (160 + clearance), gapY, gapSize, items: [],
          top: obstacle('fan', -80, 90, gapY - gapSize / 2, true),
          bottom: obstacle('tray', -10, 90, gapY + gapSize / 2, false),
        };
      };
      const run = createRun(3);
      run.time = 40;
      run.y = gateAt(0, 0).gapY + 10;
      fly(run, 24, { delayed, gateAt });
    }
  }
});

test('the critical tap has a continuous 90 ms survival window on 200 late gates', () => {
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
      if (gate.time < 40) continue;
      const approach = flight.findIndex(frame => frame.x >= leftEdge(gate, frame.state.time) - RADIUS);
      const exit = flight.findIndex(frame => frame.x > rightEdge(gate, frame.state.time) + RADIUS);
      if (exit === -1) break;
      // The last tap before entry governs the approach to the leading obstacle.
      let critical = approach;
      while (!flight[critical].flap) critical--;
      const start = critical - sweep;
      let span = 0;
      let longest = 0;
      for (let offset = -sweep; offset <= sweep; offset++) {
        const replay = { ...flight[start].state, collected: new Set(), pickups: [], slippers: [], blobs: [] };
        for (let tick = start; tick < Math.max(exit + 1, critical + sweep + 1); tick++) {
          if ((flight[tick].flap && tick !== critical) || tick === critical + offset) tap(replay);
          step(replay);
          if (replay.phase === 'dead') break;
        }
        span = replay.phase === 'playing' ? span + 1 : 0;
        longest = Math.max(span, longest);
      }
      assert.ok((longest - 1) * TICK >= .09,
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
    [0, 'crumb', 5, 1], [3, 'fries', 15, 1], [4, 'fries', 34, 2], [5, 'fries', 56, 3],
    [6, 'fries', 62, 3], [8, 'fries', 23, 1],
  ]) {
    if (index === 8) {
      const missed = obstacleAt(run.seed, 7);
      run.gateIndex = 7;
      run.distance = missed.x + GATE_REACH - PIGEON_X;
      run.y = missed.gapY;
      run.vy = 0;
      step(run);
      assert.equal(run.streak, 1);
      assert.equal(run.pickups.filter(item => item.type === 'streakBroken').length, 1);
    }
    const item = obstacleAt(run.seed, index).items.find(item => item.type === type);
    run.gateIndex = index;
    run.distance = item.x - PIGEON_X - 2 * speedAt(0) * TICK;
    run.y = item.y;
    run.vy = 0;
    const before = run.itemPoints;
    step(run);
    const pickup = { ...item, multiplier: streak, points };
    if (type === 'crumb') pickup.crumbChain = 1;
    assert.deepEqual(run.pickups, [pickup]);
    assert.equal(run.streak, streak);
    assert.equal(run.longestStreak, Math.min(4, Math.max(0, index - 2)));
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

test('rush boundaries, distance, bonus fries and the stacked multiplier agree', () => {
  for (const start of [25, 55, 85, 115]) {
    assert.equal(rushCountdown(start - 3 - TICK), 0);
    assert.equal(rushCountdown(start - 3), 3);
    assert.equal(rushCountdown(start - 2), 2);
    assert.equal(rushCountdown(start - 1), 1);
    assert.equal(rushCountdown(start), 0);
    assert.equal(rushRemaining(start - TICK), 0);
    assert.equal(rushRemaining(start), 5);
    assert.equal(rushRemaining(start + 4), 1);
    assert.equal(rushRemaining(start + 5), 0);
    assert.equal(isRush(start - TICK), false);
    assert.equal(isRush(start), true);
    assert.equal(isRush(start + 5 - TICK), true);
    assert.equal(isRush(start + 5), false);
    assert.ok(Math.abs((distanceAt(start + TICK) - distanceAt(start)) / TICK - speedAt(start + TICK / 2)) < 1e-6);
  }
  const run = createRun(7);
  let index = 0;
  while (!isRush(obstacleAt(run.seed, index).time)) index++;
  const gate = obstacleAt(run.seed, index);
  const fries = gate.items.filter(item => item.type === 'fries');
  assert.equal(fries.length, 2);
  const safe = fries.find(item => item.y === gate.gapY);
  assert.ok(safe);
  tap(run);
  run.time = gate.time;
  run.gateIndex = index;
  run.distance = safe.x - PIGEON_X - speedAt(run.time) * TICK;
  run.y = safe.y;
  run.vy = 0;
  run.consecutiveFries = 2;
  step(run);
  assert.deepEqual(run.pickups, [{ ...safe, multiplier: 3, points: 90 }]);
  assert.equal(run.longestStreak, 3);
});

test('the same moving geometry bounds the gap, drawing and collision', () => {
  const seen = new Set();
  const scratch = createPose();
  for (let index = 0; index < 200; index++) {
    const gate = obstacleAt(13, index);
    for (const object of [gate.top, gate.bottom]) {
      if (!object?.amplitude) continue;
      seen.add(object.kind);
      assert.ok(gate.time >= MOTION_START);
      assert.equal(obstacleX(object, MOTION_START - TICK), object.x);
      assert.equal(obstacleEdge(object, MOTION_START - TICK), object.edge);
      for (let sample = 0; sample < 16; sample++) {
        const time = gate.time + sample * .1;
        if (gate.top && gate.bottom) {
          assert.ok(obstacleEdge(gate.bottom, time) - obstacleEdge(gate.top, time) >= MIN_GAP);
        }
        const run = createRun(13);
        const pose = obstaclePose(object, time, scratch);
        const part = pose.parts[object.kind === 'aunty' ? 2 : 1];
        assert.equal(pose.x, obstacleX(object, time));
        tap(run);
        run.gateIndex = index;
        run.time = time - TICK;
        run.distance = gate.x + pose.x + part.x + part.w / 2 - PIGEON_X - speedAt(time) * TICK;
        run.y = part.y + part.h / 2;
        run.vy = -GRAVITY * TICK;
        step(run);
        assert.equal(run.cause, object.kind === 'aunty' ? 'broom' : object.kind);
      }
    }
  }
  assert.deepEqual(seen, new Set(['fan', 'lamp', 'sign', 'aunty']));
});

test('close passes score once per obstacle, and touches never award them', () => {
  assert.equal(CLOSE_POINTS, 8);
  const gate = { x: PIGEON_X + 30, top: obstacle('lamp', -15, 50, 220, true), items: [] };
  const gateAt = (_, index) => index ? { x: 1000, items: [] } : gate;
  for (const [clearance, expected, phase] of [[8, 1, 'playing'], [10.5, 0, 'playing'], [0, 0, 'dead']]) {
    const run = createRun();
    tap(run);
    run.y = 220 + RADIUS + clearance;
    let pops = 0;
    for (let i = 0; i < 115; i++) {
      run.vy = -GRAVITY * TICK;
      step(run, gateAt);
      for (const pickup of run.pickups) {
        assert.equal(pickup.type, 'close');
        assert.equal(pickup.points, CLOSE_POINTS);
        pops++;
      }
    }
    assert.equal(run.phase, phase);
    assert.equal(run.nearMisses, expected);
    assert.equal(run.itemPoints, expected * CLOSE_POINTS);
    assert.equal(pops, expected);
  }
});

function recordedRun(seed) {
  const run = createRun(seed);
  tap(run); // (replays launch without a flap since engine 8: the opening flap is tap 0)
  const taps = [0];
  const drops = [];
  for (let ticks = 0; run.phase === 'playing'; ticks++) {
    const present = drops.length === 0 && run.weight >= 1;
    if (present || (ticks < 120 * 40 && ticks % 7 === 0 && autopilot(run))) {
      tap(run);
      taps.push(ticks);
    }
    if (present && drop(run)) drops.push(ticks);
    step(run);
  }
  assert.equal(run.phase, 'dead');
  assert.ok(run.score > 0 && taps.length > 0);
  assert.equal(drops.length, 1);
  return { seed, taps, drops, score: run.score };
}

test('v7 replay applies same-tick taps before drops and validates both streams', () => {
  assert.equal(ENGINE_VERSION, 8);
  const { seed, taps, drops, score } = recordedRun(4242);
  assert.ok(taps.includes(drops[0]));
  assert.equal(replay(seed, taps, drops), score);
  assert.equal(replay(seed, taps, drops), score, 'twice the same');
  assert.notEqual(replay(seed, taps), score, 'omitting the present changes the run');
  for (const invalid of [[5, 3], [1.5], [-1], [Infinity], null]) {
    assert.equal(replay(seed, taps, invalid), null, 'invalid drops');
  }
  assert.equal(replay(4242, [5, 3]), null, 'out of order');
  assert.equal(replay(4242, [1.5]), null, 'not whole ticks');
  assert.equal(replay(-1, []), null, 'bad seed');
  assert.equal(typeof replay(4242, []), 'number', 'no taps: falls and scores');
});

test('v2 leaderboard sends a persistent device and keeps endless and Daily replays separate', async t => {
  mockStorage(t);
  const server = 'https://arcade.example';
  const base = server + '/ai/arcade/shoo/';
  const run = { ...recordedRun(4242), ticket: 'server-ticket' };
  const day = leaderboard.singaporeDay();
  const rank = { week: 15, all: null, daily: 4 };
  const boards = { week: [], all: [], daily: [{ place: 4, name: 'Shoo', score: run.score, you: true }] };
  const saved = { saved: true, name: 'Shoo', score: run.score, ...boards, rank };
  const top = { ...boards, day, week_from: day, cutoff: { week: 0, all: 0, daily: 0 } };
  let engine = 2;
  let dailyTickets = 0;
  let unavailable = false;
  let nameError = false;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url === '../../arcade-config.json') return Response.json({ server });
    assert.equal(options.method, 'POST');
    assert.equal(options.headers['content-type'], 'application/json');
    const body = JSON.parse(options.body);
    const device = localStorage.getItem('shoo-device');
    assert.match(device, /^[a-f0-9]{32}$/);
    switch (url) {
      case base + 'ticket':
        assert.deepEqual(body, { device });
        return Response.json({ mode: 'endless', ticket: run.ticket, seed: run.seed, engine });
      case base + 'daily':
        assert.deepEqual(body, { device });
        return Response.json({ mode: 'daily', day, ticket: 'daily-' + ++dailyTickets, seed: run.seed, engine });
      case base + 'score':
        assert.deepEqual(body, { ...run, ticket: body.mode === 'daily' ? 'daily-1' : run.ticket,
          mode: body.mode, name: 'Shoo', engine: ENGINE_VERSION, device });
        assert.equal(replay(body.seed, body.taps, body.drops), body.score);
        if (unavailable) return Response.json({ detail: 'Replay unavailable' }, { status: 503 });
        if (nameError) return Response.json({ detail: 'Choose another name' }, { status: 400 });
        return Response.json(saved);
      case base + 'top':
        assert.deepEqual(body, { name: 'Shoo', device });
        return Response.json(top);
      default:
        assert.fail(`Unexpected URL: ${url}`);
    }
  });
  assert.equal(await leaderboard.connect(), true);
  assert.equal(await leaderboard.ticket(), null);
  engine = ENGINE_VERSION;
  assert.deepEqual(await leaderboard.ticket(), { mode: 'endless', ticket: run.ticket, seed: run.seed, engine });
  const daily = await leaderboard.ticket('daily');
  const retry = await leaderboard.ticket('daily');
  assert.deepEqual(daily, { mode: 'daily', day, ticket: 'daily-1', seed: run.seed, engine });
  assert.equal(retry.seed, daily.seed);
  assert.notEqual(retry.ticket, daily.ticket);
  for (const entry of [{ ...run, mode: 'endless' }, { ...run, mode: 'daily', day, ticket: daily.ticket }]) {
    leaderboard.keepPending(entry);
    assert.equal(leaderboard.pending(entry.mode).ticket, entry.ticket);
    assert.deepEqual(await leaderboard.save({ ...entry, name: 'Shoo' }), saved);
  }
  leaderboard.clearPending({ mode: 'daily', ticket: daily.ticket });
  assert.equal(leaderboard.pending('daily'), null);
  assert.equal(leaderboard.pending('endless').ticket, run.ticket);
  leaderboard.keepPending({ ...run, mode: 'endless', ticket: 'equal-score' });
  assert.equal(leaderboard.pending('endless').ticket, run.ticket);
  leaderboard.clearPending({ mode: 'endless', ticket: run.ticket });
  assert.deepEqual(await leaderboard.top('Shoo'), top);
  unavailable = true;
  const entry = { ...run, mode: 'endless', name: 'Shoo' };
  await assert.rejects(leaderboard.save(entry), { message: 'Replay unavailable', offline: true });
  unavailable = false;
  nameError = true;
  await assert.rejects(leaderboard.save(entry), { message: 'Choose another name', offline: false });
  assert.equal(leaderboard.singaporeDay(Date.parse('2026-12-19T16:00:00Z')), '2026-12-20');
});

test('a forged pending score cannot block a valid run', t => {
  mockStorage(t);
  const seed = 37;
  const run = { mode: 'endless', ticket: 'valid', seed, taps: [], drops: [], score: replay(seed, []) };
  const key = `shoo-pending-v${ENGINE_VERSION}-endless`;
  const forged = { ...run, ticket: 'forged', score: run.score + 1000, device: leaderboard.device() };
  localStorage.setItem(key, JSON.stringify(forged));
  assert.equal(leaderboard.pending('endless'), null);
  assert.equal(localStorage.getItem(key), null);
  leaderboard.keepPending(forged);
  assert.equal(leaderboard.pending('endless'), null);
  localStorage.setItem(key, JSON.stringify(forged));
  leaderboard.keepPending(run);
  assert.equal(leaderboard.pending('endless').ticket, run.ticket);
  leaderboard.clearPending(run);
});

test('the daily ghost keeps the better flight and matches v7 replay with drops', t => {
  mockStorage(t);
  const day = '2026-12-20';
  const flight = recordedRun(4242);
  rememberGhost(day, flight);
  rememberGhost(day, { ...flight, score: 0, taps: [], drops: [] });
  assert.equal(dailyGhost(day, 11), null);
  assert.equal(dailyGhost('2026-12-21', flight.seed), null);
  const ghost = dailyGhost(day, flight.seed);
  assert.equal(ghost.run.score, 0);
  assert.equal(ghost.finalScore, flight.score);
  const live = createReplay(flight.seed, flight.taps, flight.drops);
  while (stepReplay(ghost)) assert.equal(stepReplay(live), true);
  assert.deepEqual(ghost.run, live.run);
  assert.equal(ghost.run.score, flight.score);
  assert.equal(ghost.run.presents, flight.drops.length);
  assert.equal(ghost.run.phase, 'dead');
});

test('daily ghosts rank by replay score and discard corrupt input', t => {
  mockStorage(t);
  const key = 'shoo-daily-ghost';
  const day = '2026-12-22';
  const seed = 37;
  const short = { engine: ENGINE_VERSION, day, seed, taps: [], drops: [] };
  const long = { ...short, taps: [0, 110, 175] };
  assert.ok(replay(seed, long.taps) > replay(seed, short.taps));
  rememberGhost(day, short);
  localStorage.setItem(key, JSON.stringify({ ...long, score: 0 }));
  assert.deepEqual(dailyGhost(day, seed).taps, long.taps);
  assert.equal(dailyGhost(day, seed).finalScore, replay(seed, long.taps));
  rememberGhost(day, long);
  localStorage.setItem(key, JSON.stringify({ ...short, score: 1000000 }));
  assert.deepEqual(dailyGhost(day, seed).taps, long.taps);
  localStorage.setItem(key, JSON.stringify({ ...long, drops: [9, 1], score: 1000000 }));
  assert.deepEqual(dailyGhost(day, seed).taps, long.taps);
  assert.equal(localStorage.getItem(key), null);
});

test('missions replace completed goals and only allow earned cosmetics from storage', t => {
  mockStorage(t);
  localStorage.setItem('shoo-progress', JSON.stringify({ completed: [-1, 0, 0, null, 999],
    selected: { colour: 'white', hat: 'chef', trail: 'sparkles' } }));
  const progress = loadProgress();
  assert.deepEqual(progress.completed, [0]);
  assert.deepEqual(progress.selected, { colour: 'white', hat: 'default', trail: 'default' });
  assert.deepEqual(activeMissions(progress).map(mission => mission.id), [3, 1, 2]);
  assert.deepEqual(completeMissions(progress, { longestStreak: 3, heists: 0 }, { survivedRush: true }), ['Kopi cup', 'Crumbs']);
  assert.deepEqual(activeMissions(progress).map(mission => mission.id), [3, 4, 5]);
  assert.deepEqual(unlocked(loadProgress(), 'hat'), ['default', 'kopi']);
  localStorage.removeItem('shoo-progress');
});

test('every unfinished mission counts on every run, and the heist mission is featured first', t => {
  mockStorage(t);
  const progress = loadProgress();
  assert.deepEqual(activeMissions(progress).map(mission => mission.id), [3, 0, 1]);
  const run = { nearMisses: 0, longestStreak: 1, heists: 2, score: 520 };
  const stats = { survivedRush: false, hitAunty: true, daily: true };
  assert.deepEqual(completeMissions(progress, run, stats), ['Brown', 'Flower', 'Sparkles', 'Chef hat']);
  assert.deepEqual(activeMissions(progress).map(mission => mission.id), [0, 1, 2]);
  localStorage.removeItem('shoo-progress');
});

test('results describe the closest unfinished active mission', () => {
  const run = { nearMisses: 2, longestStreak: 1, heists: 1, score: 440 };
  const stats = { survivedRush: false, hitAunty: false, daily: false };
  assert.equal(missionProgress({ completed: [] }, run, stats), '2/3 CLOSEs: unlock White pigeon');
  assert.equal(missionProgress({ completed: [0] }, run, stats), '1/2 heists: unlock Brown pigeon');
  assert.equal(missionProgress({ completed: [0, 1, 2, 3, 4, 5, 6, 7] }, run, stats), '');
});

const emptyGate = (_, i) => ({ x: 5000 + 300 * i, items: [] });

test('the opening wing sits on a low table and leaves a fair swoop (36+ units of grab slack)', () => {
  for (let seed = 0; seed < 30; seed++) {
    const demo = obstacleAt(seed, 2);
    assert.equal(demo.bottom.kind, 'table');
    assert.ok(demo.bottom.edge >= 460);
    const second = obstacleAt(seed, 3);
    assert.equal(second.bottom.kind, 'table');
    assert.ok(second.bottom.edge >= 460);
    const wing = demo.items.find(item => item.type === 'wing');
    const satay = second.items.find(item => item.type === 'satay');
    // Even the latest second pickup follows the earliest wing pickup within the heat window.
    assert.ok((satay.x - wing.x + 2 * HEIST_GRAB_HALF_WIDTH) / speedAt(0) < 4);
    for (let i = 0; i < 9; i++) {
      const gate = obstacleAt(seed, i);
      const food = gate.items.filter(item => ['wing', 'satay', 'noodles'].includes(item.type));
      if (gate.time < 10) assert.deepEqual(food.map(item => item.type), i === 2 ? ['wing'] : i === 3 ? ['satay'] : []);
      for (const item of food) assert.equal(item.y, gate.bottom.edge);
    }
  }
  const gate = obstacleAt(0, 2);
  const wing = gate.items.find(item => item.type === 'wing');
  assert.equal(HEIST_SNATCH_REACH, 58);
  for (const [clearance, staysAlive, steals, leftOfPlate = 0] of [
    [HEIST_SNATCH_REACH + 1, true, 0], [HEIST_SNATCH_REACH - 1, true, 1],
    [58, true, 1, 22], [58, true, 0, 23],
    [36, true, 1], [10, true, 1], [0, false, 0],
  ]) {
    const run = createRun(0);
    tap(run);
    run.gateIndex = 2;
    run.distance = wing.x - leftOfPlate - PIGEON_X - distanceAt(TICK);
    run.y = wing.y - RADIUS - clearance;
    run.vy = -GRAVITY * TICK;
    step(run);
    assert.equal(run.phase === 'playing', staysAlive);
    assert.equal(run.heists, steals);
    if (!staysAlive) continue;
    // Put the pigeon in the column again while the wing is still in reach.
    run.y = wing.y - hitRadius(run) - 20;
    run.vy = 0;
    step(run);
    assert.equal(run.phase, 'playing');
    assert.equal(run.heists, 1);
    step(run);
    assert.equal(run.heists, 1, 'food can only be collected once');
  }
});

test('heists refresh wanted, raise heat, multiply points and schedule deterministic slipper arcs', () => {
  function steal(count) {
    const run = createRun();
    tap(run);
    const y = 500;
    const kinds = ['wing', 'satay', 'noodles', 'wing'].slice(0, count);
    const items = kinds.map((type, i) => ({
      x: PIGEON_X + distanceAt((1 + i * 28) * TICK), y, type,
    }));
    const gateAt = (_, i) => i === 0 ? { x: 270, items } : emptyGate(0, i);
    const throws = [];
    const points = [];
    const heats = [];
    const steals = [];
    for (let i = 0; i < 8 / TICK; i++) {
      // Hold the flight path at a fixed height to isolate collection and throw timing.
      const launching = run.nextThrow !== null && Math.abs(run.time + TICK - run.nextThrow) < TICK / 2;
      run.y = i < 90 ? y - hitRadius(run) - 10 : launching ? (run.throws % 2 ? 475 : 350) : CEILING + hitRadius(run);
      run.vy = -GRAVITY * (1 + .05 * run.weight) * TICK;
      const before = run.throws;
      step(run, gateAt);
      if (run.throws > before) throws.push({ ...run.slippers.at(-1) });
      for (const pickup of run.pickups) {
        if (pickup.type !== 'heist') continue;
        points.push(pickup.points);
        heats.push(run.heat);
        steals.push(run.time);
        assert.ok(Math.abs(run.wanted - [0, 4, 5.5, 6.1][run.heat]) < 1e-9);
        assert.equal(run.wantedUntilTick, Math.round((run.time + run.wanted) / TICK));
      }
    }
    assert.equal(run.phase, 'playing');
    assert.equal(run.wanted, 0);
    assert.equal(run.heat, 0);
    return { throws, points, heats, steals, weight: run.weight };
  }
  for (const [count, throws, interval] of [[1, 2, 1.8], [2, 3, 1.8], [4, 4, 1.4]]) {
    const served = steal(count);
    assert.deepEqual(served, steal(count));
    assert.deepEqual(served.heats, [1, 2, 3, 3].slice(0, count));
    assert.deepEqual(served.points, [35, 113, 315, 184].slice(0, count));
    assert.equal(served.weight, count);
    assert.equal(served.throws.length, throws);
    for (const [i, shoe] of served.throws.entries()) {
      assert.ok(Math.abs(shoe.born - (served.steals.at(-1) + .8 + i * interval)) < 1e-9);
      assert.ok(Math.abs(shoe.arrives - shoe.born - 1.1) < 1e-9);
    }
  }
});

test('a slipper is lethal at its crossing and a timed flap dodges it', () => {
  for (const dodge of [false, true]) {
    const run = createRun();
    tap(run);
    Object.assign(run, { heat: 1, wantedUntilTick: 480, nextThrow: TICK, throwsLeft: 1,
      y: 350, vy: -GRAVITY * TICK });
    step(run, emptyGate);
    assert.equal(run.throws, 1);
    const [shoe] = run.slippers;
    const flightTicks = Math.round(SLIPPER_FLIGHT / TICK);
    for (let i = 1; i <= flightTicks; i++) {
      if (!dodge || i <= flightTicks - 10) {
        run.y = 350;
        run.vy = -GRAVITY * TICK;
      } else if (i === flightTicks - 9) {
        tap(run);
      }
      step(run, emptyGate);
      if (i === flightTicks - 1 && !dodge) {
        assert.ok(Math.hypot(shoe.x - run.distance - PIGEON_X, shoe.y - run.y) < RADIUS + SLIPPER_RADIUS);
      }
      if (i < flightTicks) assert.equal(run.phase, 'playing');
    }
    assert.ok(Math.abs(run.time - shoe.arrives) < 1e-9);
    assert.equal(run.cause, dodge ? null : 'slipper');
    if (dodge) assert.ok(shoe.y - run.y > RADIUS + SLIPPER_RADIUS);
  }
});

test('weight scales gravity, flap, and collision radius through the five-unit cap', () => {
  const run = createRun();
  run.weight = 5;
  tap(run);
  assert.equal(hitRadius(run), 16);
  assert.equal(run.vy, FLAP_VY * .85);
  const vy = run.vy;
  step(run, emptyGate);
  assert.equal(run.vy, vy + GRAVITY * 1.25 * TICK);
  run.y = FLOOR - 15;
  run.vy = 0;
  step(run, emptyGate);
  assert.equal(run.cause, 'floor');
  for (const [type, points, weight] of [['crumb', 5, 4.5], ['fries', 32, 5], ['wing', 74, 5]]) {
    const fed = createRun();
    fed.weight = 4.5;
    tap(fed);
    const gateAt = (_, index) => index ? emptyGate(0, index) :
      { x: 130, items: [{ type, x: 112, y: START_Y }] };
    step(fed, gateAt);
    assert.equal(fed.itemPoints, points);
    assert.equal(fed.weight, weight);
  }
});

test('presents require weight, spend one unit and score only on a head hit', () => {
  for (const target of ['uncle', 'aunty', undefined]) {
    const run = createRun();
    tap(run);
    run.weight = .5;
    assert.equal(drop(run), false);
    run.weight = 2;
    assert.equal(drop(run), true);
    assert.equal(run.weight, 1);
    assert.equal(run.presents, 1);
    const gate = { x: 130, items: [] };
    if (target === 'uncle') gate.uncle = { x: 140, y: FLOOR - 61 };
    if (target === 'aunty') gate.bottom = obstacle('aunty', -29, 68, 540, false);
    const gateAt = (_, i) => i ? emptyGate(0, i) : gate;
    let splat;
    for (let tick = 0; tick < 120 && !splat; tick++) {
      if (tick % 42 === 0) tap(run);
      step(run, gateAt);
      splat = run.pickups.find(event => event.type === 'splat');
      if (splat && target) assert.equal(splat.targetX, target === 'uncle' ? gate.uncle.x : gate.x);
    }
    assert.equal(run.phase, 'playing');
    assert.equal(run.blobs.length, 0);
    assert.equal(run.presentsLanded, target ? 1 : 0);
    assert.equal(splat.target, target);
    assert.equal(splat.points, target ? 60 : 0);
    assert.equal(run.itemPoints, splat.points);
  }
});

test('the next-steal multiplier and base dish points match the v6 rules', () => {
  assert.deepEqual(FOOD_POINTS, { wing: 35, satay: 45, noodles: 70 });
  assert.deepEqual([0, 1, 2, 3].map(heat => nextHeistMultiplier({ heat })), [1, 2, 3, 3]);
});

test('escape pays once on expiration and celebrates after the last slipper lands', () => {
  for (const heat of [1, 2, 3]) {
    const run = createRun();
    tap(run);
    Object.assign(run, { heat, wanted: TICK, wantedUntilTick: 1, vy: 0 });
    run.slippers.push({ x: 180, y: FLOOR - 1, vx: 0, vy: 0, born: -SLIPPER_FLIGHT, arrives: 0, number: 1 });
    step(run, emptyGate);
    assert.deepEqual(run.pickups.map(event => event.type), ['escapeBonus']);
    assert.equal(run.itemPoints, 15 * heat);
    step(run, emptyGate);
    assert.equal(run.pickups.length, 0);
    run.slippers[0].vy = 500;
    step(run, emptyGate);
    assert.ok(run.pickups.some(event => event.type === 'escape'));
    step(run, emptyGate);
    assert.equal(run.pickups.length, 0);
    assert.equal(run.itemPoints, 15 * heat);
  }
  const run = createRun();
  tap(run);
  Object.assign(run, { heat: 3, wantedUntilTick: 1, vy: 0 });
  run.slippers.push({ x: PIGEON_X, y: START_Y, vx: 185, vy: -SLIPPER_GRAVITY * TICK,
    born: TICK - SLIPPER_FLIGHT, arrives: TICK, number: 1 });
  step(run, emptyGate);
  assert.equal(run.cause, 'slipper');
  assert.equal(run.itemPoints, 0);
});

test('WANTED expires on the exact tick even when adding seconds would round up', () => {
  const run = createRun();
  tap(run);
  const gate = { x: 270, items: [{ x: 112, y: START_Y + 30, type: 'wing' }] };
  run.vy = 0;
  step(run, (_, i) => i ? emptyGate(0, i) : gate);
  assert.equal(run.heists, 1);
  assert.equal(run.wantedUntilTick, 481);

  run.time = 479 * TICK;
  step(run, emptyGate);
  assert.equal(run.wanted, TICK);
  assert.equal(run.heat, 1);
  assert.equal(run.throws, 1);
  step(run, emptyGate);
  assert.equal(run.time, 481 * TICK);
  assert.equal(run.wanted, 0);
  assert.equal(run.heat, 0);
  assert.deepEqual(run.pickups.map(event => event.type), ['escapeBonus']);
});

test('one present blocks one live slipper before it hits the pigeon', () => {
  const run = createRun();
  tap(run);
  run.weight = 1;
  run.vy = 0;
  assert.equal(drop(run), true);
  run.slippers.push({ x: PIGEON_X + 2, y: START_Y + 2, vx: 0, vy: 0, born: 0, number: 1 });
  step(run, emptyGate);
  assert.equal(run.phase, 'playing');
  assert.equal(run.slippers.length, 0);
  assert.equal(run.blobs.length, 0);
  assert.equal(run.presentsLanded, 0);
  assert.equal(run.itemPoints, 20);
  assert.deepEqual(run.pickups.map(event => event.type), ['splatBlock']);
  step(run, emptyGate);
  assert.equal(run.itemPoints, 20);
});

test('dodged slippers hit background props and every third throw can earn five points', () => {
  function land(number, x) {
    const run = createRun();
    tap(run);
    run.slippers.push({ x, y: FLOOR - 1, vx: 20, vy: 120, born: 0, number });
    step(run, emptyGate);
    assert.equal(run.slippers.length, 0);
    const hits = run.pickups.slice();
    step(run, emptyGate);
    assert.equal(run.pickups.length, 0);
    return { hits, points: run.itemPoints };
  }
  for (const number of [1, 2, 3]) {
    const result = land(number, 180);
    assert.deepEqual(land(number, 180), result);
    assert.equal(result.hits[0].type, 'trickShot');
    assert.equal(result.hits[0].target, number - 1);
    assert.equal(result.points, number === 3 ? 5 : 0);
  }
  assert.deepEqual(land(3, 80), { hits: [], points: 0 });
});

test('lunch rush pays once when the pigeon survives the last tick', () => {
  for (const survives of [true, false]) {
    const run = createRun();
    tap(run);
    Object.assign(run, { time: 30 - TICK, rush: true, y: survives ? START_Y : FLOOR, vy: 0 });
    step(run, emptyGate);
    assert.equal(run.itemPoints, survives ? 25 : 0);
    assert.deepEqual(run.pickups.map(event => event.type), survives ? ['rushSurvived'] : []);
    step(run, emptyGate);
    assert.equal(run.itemPoints, survives ? 25 : 0);
  }
});

test('the tutorial predicts the actual uncle hit with the current belly and position', () => {
  const run = createRun();
  tap(run);
  const uncle = { x: 140, y: FLOOR - 61 };
  assert.equal(canPrankUncle(run, uncle), false);
  run.weight = 1;
  assert.equal(canPrankUncle(run, uncle), true);
  assert.equal(canPrankUncle(run, { ...uncle, x: 250 }), false);
});

test('a gate plays its crumb jingle once, only after the complete trail', () => {
  const run = createRun();
  tap(run);
  const items = [{ x: 112, y: START_Y, type: 'crumb' }, { x: 150, y: START_Y, type: 'crumb' }];
  const gateAt = (_, i) => i ? emptyGate(0, i) : { x: 130, items };
  run.vy = 0;
  step(run, gateAt);
  assert.deepEqual(run.pickups.map(event => event.type), ['crumb']);
  assert.equal(run.pickups[0].crumbChain, 1);
  run.distance += 38;
  step(run, gateAt);
  assert.deepEqual(run.pickups.map(event => event.type), ['crumb', 'crumbJingle']);
  assert.equal(run.pickups[0].crumbChain, 2);
  step(run, gateAt);
  assert.equal(run.pickups.length, 0);
});

test('a later crumb restarts the melody even before the skipped crumb leaves reach', () => {
  const run = createRun();
  tap(run);
  const items = [
    { x: 112, y: START_Y, type: 'crumb' },
    { x: 144, y: START_Y - 30, type: 'crumb' },
    { x: 154, y: START_Y, type: 'crumb' },
    { x: 188, y: START_Y, type: 'crumb' },
  ];
  const gateAt = (_, i) => i ? emptyGate(0, i) : { x: 150, items };
  run.vy = 0;
  for (const [distance, x, note] of [[0, 112, 1], [43, 154, 1], [77, 188, 2]]) {
    run.distance = distance;
    step(run, gateAt);
    assert.deepEqual(run.pickups.map(event => [event.type, event.x, event.crumbChain]), [['crumb', x, note]]);
  }
});

function mockRenderer(t) {
  const labels = new Map();
  const context = new Proxy({
    createLinearGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({ setTransform() {} }),
    fillText: (label, x, y) => labels.set(label, { x, y }),
    measureText: label => ({ width: label.length * 12 }),
  }, { get: (target, name) => target[name] ?? (() => {}) });
  const canvas = { clientWidth: WIDTH, clientHeight: HEIGHT, getContext: () => context };
  const globals = {
    document: { createElement: () => ({ getContext: () => context }) },
    window: Object.assign(new EventTarget(), { devicePixelRatio: 1, closest: () => null }),
    DOMMatrix: class {},
  };
  mockGlobals(t, globals);
  return { canvas, labels };
}

function mockGlobals(t, globals) {
  for (const [name, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else delete globalThis[name];
    });
  }
}

function mockAppDocument(canvas) {
  const element = () => Object.assign(new EventTarget(), {
    dataset: {}, style: {
      setProperty(name, value) { this[name] = value; },
      removeProperty(name) { delete this[name]; },
    },
    focus() {}, classList: { toggle() {}, remove() {}, contains: () => false },
    setAttribute() {}, querySelector: () => ({}), querySelectorAll: () => [],
    replaceChildren() {}, append() {}, getBoundingClientRect: () => ({ top: 0, bottom: 20 }),
  });
  const nodes = new Map([['board', canvas], ['belly', Object.assign(element(), { parentElement: element() })]]);
  const getElementById = name => {
    if (!nodes.has(name)) nodes.set(name, element());
    return nodes.get(name);
  };
  const events = new EventTarget();
  Object.assign(document, { getElementById, addEventListener: events.addEventListener.bind(events), documentElement: element() });
  return { getElementById, events };
}

test('the flight lesson passes taps through and has no focusable or clickable controls', () => {
  const html = readFileSync(new URL('../games/shoo/public/index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../games/shoo/public/style.css', import.meta.url), 'utf8');
  const lesson = html.match(/<div id="dropLesson"[^>]*>[\s\S]*?<\/div>/)[0];
  assert.match(css, /^#dropLesson\s*\{[^}]*pointer-events:\s*none;/m);
  assert.doesNotMatch(css, /(?:#dropLesson|#dropCaption|#dropKeys)[^{]*\{[^}]*pointer-events:\s*auto/);
  assert.doesNotMatch(lesson, /<(?!\/?(?:div|span|small)\b)|\b(?:tabindex|contenteditable|on\w+)\s*=/i);
  const overlay = html.slice(html.indexOf('<section id="overlay"'));
  assert.match(overlay, /<div id="result" hidden>[^]*?<button id="watchHow"[^>]*hidden>Watch how to drop/);
  assert.match(overlay, /<details id="howto">[^]*?<button id="demoToggle"/);
});

test('Settings offer DROP placement in place of the old selects', () => {
  const html = readFileSync(new URL('../games/shoo/public/index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../games/shoo/public/style.css', import.meta.url), 'utf8');
  assert.match(html, /<details id="settings">[^]*?<button id="moveDrop"[^>]*>Move DROP button/);
  assert.doesNotMatch(html, /dropSide|dropHeight/);
  assert.match(html, /id="dropPlacement"[^>]*hidden[^]*?Drag the DROP button where your thumb likes it/);
  assert.match(css, /#dropButton \{[^}]*left: clamp\([^}]*top: clamp\([^}]*touch-action: none/);
  assert.match(css, /#dropPlacement button \{[^}]*min-height: 44px/);
});

test('DROP placement saves viewport fractions and restores defaults and legacy settings', async t => {
  const defaultCenter = { x: 42, y: 508 };
  const cases = [
    ['default', {}, defaultCenter],
    ['custom', { dropPos: { x: .75, y: .6 } }, { x: 270, y: 384 }],
    ['invalid string', { dropPos: { x: '0.5', y: .5 }, dropSide: 'right' }, defaultCenter],
    ['missing coordinate', { dropPos: { x: .5 } }, defaultCenter],
    ['invalid null', { dropPos: null, dropSide: 'right' }, defaultCenter],
    ['invalid nonfinite', '{"dropPos":{"x":1e999,"y":0.5}}', defaultCenter],
    ['bounded numeric', { dropPos: { x: 3, y: -2 } }, { x: 324, y: 138 }],
    ...['left', 'right'].flatMap(side => ['low', 'middle', 'high'].map((height, lift) => [
      side + ' ' + height, { dropSide: side, dropHeight: height },
      { x: side === 'left' ? 42 : 318, y: defaultCenter.y - 64 * lift },
    ])),
  ];
  for (const [label, stored, initialCenter] of cases) {
    await t.test(label, async t => {
      const { canvas } = mockRenderer(t);
      const { getElementById: get, events } = mockAppDocument(canvas);
      const button = get('dropButton');
      mockStorage(t);
      localStorage.setItem('shoo-settings', typeof stored === 'string' ? stored : JSON.stringify(stored));
      let frame;
      mockGlobals(t, {
        location: { search: '?seed=9' },
        matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
        ResizeObserver: class { observe() {} },
        requestAnimationFrame: callback => { frame = callback; return 1; },
        cancelAnimationFrame: () => { frame = undefined; },
      });
      get('hud').getBoundingClientRect = () => ({ bottom: 52 });
      get('dropPlacement').getBoundingClientRect = () => ({ bottom: canvas.clientHeight === HEIGHT ? 100 : 86 });
      // Stand in for CSS layout, including the legacy anchors and safe bounds.
      button.getBoundingClientRect = () => {
        const { clientWidth: w, clientHeight: h } = canvas;
        const leftEdge = Math.max(12, (w - Math.min(w, .5625 * h)) / 2 + 10) + 30;
        const lift = ['low', 'middle', 'high'].indexOf(button.dataset.legacyHeight ?? 'low');
        const low = h - Math.max(18, (h - Math.min(h, 1.7778 * w)) / 2 + 14) - 114;
        const x = button.style['--drop-x'] ? parseFloat(button.style['--drop-x']) * w / 100 :
          button.dataset.legacySide === 'right' ? w - leftEdge : leftEdge;
        const y = button.style['--saved-drop-y'] ? parseFloat(button.style['--saved-drop-y']) * h / 100 :
          low - lift * Math.min(.1 * h, .18 * w);
        const cx = Math.min(w - 36, Math.max(36, x));
        const cy = Math.min(h - 36, Math.max(38 + (parseFloat(button.style['--drop-hud-bottom']) || 0), y));
        return { left: cx - 30, right: cx + 30, top: cy - 30, bottom: cy + 30 };
      };
      const center = () => {
        const { left, top } = button.getBoundingClientRect();
        return { x: Math.round(left + 30), y: Math.round(top + 30) };
      };
      button.setPointerCapture = t.mock.fn();
      get('moveDrop').focus = t.mock.fn();
      get('dropDone').focus = t.mock.fn();
      const click = name => get(name).dispatchEvent(new Event('click'));
      const pointer = (type, clientX, clientY, pointerId = 2) => button.dispatchEvent(Object.assign(new Event(type), {
        isPrimary: true, button: 0, pointerId, clientX, clientY,
      }));
      const saved = () => JSON.parse(localStorage.getItem('shoo-settings'));

      await import(`../games/shoo/public/app.mjs?drop-placement=${label}`);
      click('moveDrop');
      assert.equal(get('overlay').inert, true);
      assert.equal(get('dropPlacement').hidden, false);
      assert.equal(button.hidden, false);
      assert.equal(get('dropDone').focus.mock.callCount(), 1);
      assert.deepEqual(center(), initialCenter);
      if (stored.dropSide && !Object.hasOwn(stored, 'dropPos')) {
        assert.deepEqual(saved().dropPos, { x: initialCenter.x / WIDTH, y: initialCenter.y / HEIGHT });
        assert.equal(Object.hasOwn(saved(), 'dropSide'), false);
        assert.equal(Object.hasOwn(saved(), 'dropHeight'), false);
      }

      if (label === 'custom') {
        const press = (target, type, fields) => target.dispatchEvent(Object.assign(new Event(type), fields));
        press(events, 'pointerdown', { isPrimary: true, button: 0, pointerType: 'touch' });
        press(events, 'pointerdown', { isPrimary: true, button: 2, pointerType: 'mouse' });
        for (const code of ['Space', 'ArrowUp', 'KeyS', 'ArrowDown']) press(window, 'keydown', { code });
        click('play');
        assert.equal(frame, undefined);
        assert.equal(localStorage.getItem('shoo-flights'), null);
        pointer('pointerdown', initialCenter.x + 10, initialCenter.y + 10);
        assert.equal(button.setPointerCapture.mock.calls[0].arguments[0], 2);
        pointer('pointermove', 900, -100, 3);
        assert.deepEqual(center(), initialCenter);
        pointer('pointermove', 900, -100);
        pointer('lostpointercapture', 900, -100);
        pointer('pointermove', 100, 400);
        assert.deepEqual(center(), { x: 324, y: 138 });
        assert.deepEqual(saved().dropPos, stored.dropPos);
        click('dropDone');
        assert.deepEqual(saved().dropPos, { x: .9, y: 138 / 640 });
        assert.equal(get('overlay').inert, false);
        assert.equal(button.hidden, true);
        assert.equal(get('moveDrop').focus.mock.callCount(), 1);
        click('moveDrop');
        canvas.clientWidth = 640;
        canvas.clientHeight = 360;
        window.dispatchEvent(new Event('resize'));
        assert.equal(button.style['--drop-hud-bottom'], '86px');
        assert.deepEqual(center(), { x: 576, y: 124 });
        assert.deepEqual(saved().dropPos, { x: .9, y: 138 / 640 });
        canvas.clientWidth = WIDTH;
        canvas.clientHeight = HEIGHT;
        window.dispatchEvent(new Event('resize'));
      }

      click('dropReset');
      assert.equal(get('dropPlacement').hidden, false);
      assert.deepEqual(center(), defaultCenter);
      click('dropDone');
      assert.equal(Object.hasOwn(saved(), 'dropPos'), false);
      assert.equal(get('dropPlacement').hidden, true);
    });
  }
});

test('only the first three visible belly lessons offer the demo at game over', async t => {
  for (const [offers, bottom, expected] of [[0, 121, false], [0, 110, true], [2, 110, true], [3, 110, false]]) {
    await t.test(`after ${offers} offers with lesson bottom at ${bottom}`, async t => {
      const { canvas } = mockRenderer(t);
      const { getElementById: get, events } = mockAppDocument(canvas);
      mockStorage(t);
      localStorage.setItem('shoo-drop-demo-offers', String(offers));
      get('dropLesson').getBoundingClientRect = () => ({ bottom });
      let frame;
      mockGlobals(t, {
        location: { search: '?countdown=0&seed=' + DEMO.seed },
        matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
        ResizeObserver: class { observe() {} },
        requestAnimationFrame: callback => { frame = callback; return 1; },
        cancelAnimationFrame: () => { frame = undefined; },
      });
      await import(`../games/shoo/public/app.mjs?lesson=${offers}-${bottom}`);
      const click = name => get(name).dispatchEvent(new Event('click'));
      click('play');
      frame(0);
      for (let tick = 0; tick < 533; tick++) {
        if (tick > 0 && DEMO.taps.includes(tick)) window.dispatchEvent(Object.assign(new Event('keydown'), { code: 'Space' }));
        frame((tick + 1) * (TICK * 1000 + .001));
      }
      assert.equal(get('dropLesson').dataset.kind, 'belly');
      assert.equal(get('overlay').hidden, true);
      assert.equal(get('watchHow').hidden, true);
      get('howto').open = false;
      click('watchHow');
      assert.equal(get('howto').open, false);
      // A tap through the caption must still flap to reach the next dish.
      events.closest = () => null;
      for (let tick = 533; tick < 665; tick++) {
        if (DEMO.taps.includes(tick)) {
          events.dispatchEvent(Object.assign(new Event('pointerdown'), { isPrimary: true, pointerType: 'touch', button: 0 }));
        }
        frame((tick + 1) * (TICK * 1000 + .001));
      }
      assert.equal(get('dropCount').textContent, 2);
      // Leave the pigeon to crash, then check the offer and keyboard focus.
      for (let tick = 666; tick < 830 && get('overlay').hidden; tick++) frame(tick * (TICK * 1000 + .001));
      assert.equal(get('overlay').hidden, false);
      assert.equal(get('watchHow').hidden, !expected);
      assert.equal(Number(localStorage.getItem('shoo-drop-demo-offers')), offers + Number(expected));
      if (expected) {
        const focus = get('demoToggle').focus = t.mock.fn();
        get('dropDemo').scrollIntoView = () => {};
        click('watchHow');
        assert.equal(get('howto').open, true);
        assert.equal(focus.mock.callCount(), 1);
        click('play');
        assert.equal(get('watchHow').hidden, true);
      }
    });
  }
});

test('the DROP tutorial eats, blocks a slipper, then hits Uncle in a real replay', () => {
  const replay = createReplay(DEMO.seed, DEMO.taps, DEMO.drops);
  const { run } = replay;
  const events = [];
  while (replay.tick < 946) {
    const weight = run.weight;
    // The engine advances the shoe in place before removing it on the block tick.
    const shoe = run.slippers[0];
    assert.ok(stepReplay(replay));
    assert.equal(run.phase, 'playing', 'crash at tick ' + replay.tick);
    assert.equal(run.shieldSaves, 0);
    if (DEMO.drops.includes(replay.tick - 1)) {
      assert.equal(run.weight, weight - 1);
      events.push(['drop', replay.tick - 1]);
    }
    const birdX = run.distance + PIGEON_X;
    const gap = shoe && Math.hypot(shoe.x - birdX, shoe.y - run.y) - hitRadius(run) - SLIPPER_RADIUS;
    if (shoe) assert.ok(gap > 0, 'apparent slipper hit at tick ' + replay.tick);
    for (const item of run.pickups) {
      if (item.type === 'heist') events.push(['eat', run.weight]);
      if (item.type === 'splatBlock') {
        assert.ok(gap >= 90, 'slipper clearance ' + gap);
        assert.ok(item.y - run.y - hitRadius(run) >= 90, 'block must be visibly below the pigeon');
        events.push(['block', replay.tick]);
      }
      if (item.type === 'splat') events.push([item.target, replay.tick, item.points]);
    }
    if (replay.tick === 533) assert.equal(dropLesson(run, {}, 0).kind, 'belly');
    if (replay.tick === DEMO.drops[0]) {
      assert.equal(dropLesson(run, {}, 1).kind, 'slipper');
      assert.equal(dropLesson(run, { blocked: true, landed: true }, 1).kind, 'belly');
    }
    if (replay.tick === DEMO.drops[1]) {
      const learned = { dropped: true, blocked: true };
      const target = dropLesson(run, learned, 1);
      assert.equal(target.kind, 'uncle');
      assert.equal(target.caption, 'Tap DROP to poop on Uncle!');
      assert.equal(dropLesson(run, { ...learned, landed: true }, 1), null);
    }
  }
  assert.deepEqual(events, [
    ['eat', 1], ['eat', 2], ['drop', 707], ['block', 731], ['drop', 855], ['uncle', 923, 50],
  ]);
});

test('DROP hints wait for three seconds, require a charge and only retire on success', () => {
  const run = createRun(0);
  tap(run);
  run.weight = 1;
  run.time = 3 - TICK;
  assert.equal(dropLesson(run, {}, 0), null);
  run.time = 3;
  assert.equal(dropLesson(run, {}, 0).kind, 'belly');
  assert.equal(dropLesson(run, {}, 4), null);
  assert.equal(dropLesson(run, { dropped: true }, 0), null);
  run.distance = obstacleAt(0, 0).x - PIGEON_X - 10;
  assert.equal(dropLesson(run, { dropped: true }, 0).kind, 'aunty');
  run.weight = .5;
  assert.equal(dropLesson(run, {}, 0), null);
});

test('prediction requires a safe hit by the new present and leaves the live flight intact', () => {
  const flight = createReplay(DEMO.seed, DEMO.taps);
  while (flight.tick < 698) assert.ok(stepReplay(flight));
  const { run } = flight;
  const before = structuredClone(run);
  const learned = { dropped: true, landed: true };
  assert.equal(dropLesson(run, learned, 0).kind, 'slipper');
  assert.deepEqual(run, before);
  assert.equal(dropLesson(run, learned, 0, false), null);
  assert.equal(dropLesson(run, { ...learned, blocked: true }, 0), null);
  // Lower the encounter to the tabletop, then change only the bird's velocity.
  run.y = 460;
  run.slippers[0].y += run.y - before.y;
  assert.equal(dropLesson(run, learned, 0).kind, 'slipper');
  run.vy = MAX_FALL;
  assert.equal(dropLesson(run, learned, 0), null);
  drop(run);
  step(run);
  step(run);
  assert.equal(run.cause, 'table');

  drop(before);
  for (let i = 0; i < 12; i++) step(before);
  assert.equal(dropLesson(before, learned, 0), null, 'the older blob will block it first');
  for (let i = 0; i < 5; i++) step(before);
  assert.ok(before.pickups.some(item => item.type === 'splatBlock'));
});

test('a live DROP freeze accepts only DROP and records exactly the replayed input', async t => {
  // Give each flight its own pending-score cache and real ticket/validation path.
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL?.includes('/app.mjs?freeze=') && specifier === './leaderboard.mjs') {
        return nextResolve(specifier + new URL(context.parentURL).search, context);
      }
      return nextResolve(specifier, context);
    },
  });
  t.after(() => hooks.deregister());
  for (const [kind, freeze, hit, action] of [
    ['slipper', 698, 715, 'KeyS'], ['uncle', 536, 576, 'button'],
    ['slipper', 698, 715, 'right-click'], ['uncle', 536, 576, 'ArrowDown'],
    ['no freeze', 707, null, 'completed lessons'],
  ]) {
    await t.test(kind + ' via ' + action, async t => {
      const { canvas, labels } = mockRenderer(t);
      const { getElementById: get, events } = mockAppDocument(canvas);
      events.closest = () => null;
      const button = get('dropButton');
      button.focus = () => { document.activeElement = button; };
      button.blur = () => { document.activeElement = null; };
      button.getBoundingClientRect = () => action === 'KeyS' ?
        { left: 288, top: 350, width: 60, height: 60 } : { left: 12, top: 478, width: 60, height: 60 };
      mockStorage(t);
      const slipper = kind === 'slipper';
      const flag = slipper ? 'shoo-drop-slipper-done' : 'shoo-drop-head-done';
      if (slipper) localStorage.setItem('shoo-drop-head-done', 'true');
      let frame, settle;
      const timeout = globalThis.setTimeout;
      t.mock.method(globalThis, 'setTimeout', (fn, ms) => {
        if (ms === 0) settle = fn;
        else return timeout(fn, ms).unref();
      });
      const day = leaderboard.singaporeDay();
      mockGlobals(t, {
        location: { search: '?countdown=0' },
        matchMedia: () => Object.assign(new EventTarget(), { matches: action === 'button' }),
        ResizeObserver: class { observe() {} },
        requestAnimationFrame: callback => { frame = callback; return 1; },
        cancelAnimationFrame: () => { frame = undefined; },
        fetch: async url => {
          const mode = url.endsWith('/daily') ? 'daily' : 'endless';
          let body = { engine: ENGINE_VERSION, seed: DEMO.seed, ticket: 'fixture', mode, day }; // (every ticket is today's course)
          if (url.endsWith('arcade-config.json')) body = { server: 'https://shoo.test' };
          if (url.endsWith('/top')) body = { week: [], all: [], daily: [], day, week_from: day };
          return { ok: true, json: async () => body };
        },
      });
      const daily = action === 'KeyS'; // (a ghost of today's best does not stop the lesson)
      if (daily) localStorage.setItem('shoo-daily-ghost', JSON.stringify({
        engine: ENGINE_VERSION, seed: DEMO.seed, day, taps: DEMO.taps, drops: DEMO.drops,
      }));
      if (action === 'completed lessons') {
        localStorage.setItem('shoo-drop-head-done', 'true');
        localStorage.setItem('shoo-drop-slipper-done', 'true');
      }
      await import(`../games/shoo/public/app.mjs?freeze=${action}`);
      await new Promise(resolve => setImmediate(resolve));
      const key = code => window.dispatchEvent(Object.assign(new Event('keydown'), { code }));
      const press = (target, button) => target.dispatchEvent(Object.assign(new Event('pointerdown'),
        { button, pointerType: 'mouse', isPrimary: true }));
      let now = 0;
      function advance(ms = TICK * 1000 + .001) {
        const callback = frame;
        frame = undefined;
        now += ms;
        callback(now);
      }
      get('play').dispatchEvent(new Event('click'));
      assert.equal(get('overlay').hidden, true);
      advance(0);
      // (The click on Play is the tap at tick 0.)
      const taps = DEMO.taps.filter(tick => tick < freeze);
      for (let tick = 0; tick < freeze; tick++) {
        if (tick > 0 && taps.includes(tick)) key('Space');
        // A long frame must stop at the first opportunity, even with ticks left.
        advance(tick === freeze - 1 ? 49 : undefined);
      }
      if (kind === 'no freeze') {
        assert.equal(typeof frame, 'function');
        assert.equal(get('dropLesson').dataset.kind, 'belly');
        return;
      }
      const caption = slipper ? 'Tap DROP to splat the slipper!' : 'Tap DROP to poop on Uncle!';
      assert.equal(frame, undefined);
      assert.equal(get('dropCaption').textContent, caption);
      assert.equal(button.hidden, false);
      assert.equal(document.activeElement, button);
      const score = get('score').textContent;
      press(events, 0);
      key('Space');
      key('ArrowUp');
      assert.equal(frame, undefined);
      document.hidden = true;
      events.dispatchEvent(new Event('visibilitychange'));
      key('KeyS');
      document.hidden = false;
      events.dispatchEvent(new Event('visibilitychange'));
      assert.equal(get('flightNote').hidden, true);
      assert.equal(get('dropCaption').textContent, caption);
      assert.equal(get('score').textContent, score);
      assert.equal(frame, undefined);
      if (action === 'button') press(get('dropButton'), 0);
      else if (action === 'right-click') press(events, 2);
      else key(action);
      assert.equal(get('dropLesson').hidden, true);
      assert.notEqual(document.activeElement, button);
      assert.equal(get('flightNote').hidden, true);
      assert.equal(localStorage.getItem('shoo-dropped-present'), 'true');
      advance(12000); // restart the frame clock, discarding the frozen wall time
      for (let tick = freeze + 1; tick < hit; tick++) {
        assert.equal(localStorage.getItem(flag), null);
        advance();
      }
      assert.equal(localStorage.getItem(flag), 'true');
      advance();
      if (slipper) assert.ok(labels.has('SPLAT! Blocked +20'));
      for (let i = 0; i < 200 && get('overlay').hidden; i++) advance();
      settle();
      const flight = JSON.parse(localStorage.getItem('shoo-pending-v' + ENGINE_VERSION + '-endless'));
      assert.deepEqual(flight.taps, taps);
      assert.deepEqual(flight.drops, [freeze]);
      assert.equal(flight.score, get('resultScore').textContent);
      assert.equal(replay(flight.seed, flight.taps, flight.drops), flight.score);
    });
  }
});

test('the tutorial loops, pauses and steps through captioned stills without storage', t => {
  const { canvas, labels } = mockRenderer(t);
  document.addEventListener = () => {};
  let frame;
  mockGlobals(t, {
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    cancelAnimationFrame: () => { frame = undefined; },
    localStorage: { setItem: () => assert.fail('demo saved data') },
  });
  const toggle = Object.assign(new EventTarget(), { setAttribute() {} });
  const caption = {};
  const demo = createDemo(canvas, caption, toggle);
  demo.restart();
  frame(0);
  frame(4200);
  assert.match(caption.textContent, /Slipper coming → DROP! · Belly 2/);
  frame(4599);
  assert.match(caption.textContent, /DROP → lighter · Belly 1/);
  assert.ok(!labels.has('SPLAT! Blocked +20'));
  const rings = [];
  canvas.getContext().arc = (x, y, radius) => {
    if (radius === 22 && y > 388 && y < 390) rings.push(x);
  };
  frame(4600);
  assert.match(caption.textContent, /SPLAT! Blocked/);
  assert.ok(labels.has('SPLAT! Blocked +20'));
  frame(5199);
  assert.match(caption.textContent, /SPLAT! Blocked/);
  assert.equal(rings.length, 2);
  const ringSpeed = (rings[0] - rings[1]) / .599;
  assert.ok(Math.abs(ringSpeed / speedAt(731 * TICK) - .35) < .02);
  frame(9100);
  assert.match(caption.textContent, /Hit Uncle/);
  frame(9300);
  assert.match(caption.textContent, /Eat/);
  toggle.dispatchEvent(new Event('click'));
  assert.equal(frame, undefined);
  toggle.dispatchEvent(new Event('click'));
  assert.equal(typeof frame, 'function');
  demo.setReducedMotion(true);
  for (const label of [/Eat/, /Slipper coming → DROP!/, /DROP → lighter/, /SPLAT! Blocked/, /DROP on Uncle/, /Hit Uncle/, /Eat/]) {
    assert.match(caption.textContent, label);
    assert.equal(frame, undefined);
    toggle.dispatchEvent(new Event('click'));
  }
});

test('simultaneous captions stack and dead runs draw until their effects expire', t => {
  const { canvas, labels } = mockRenderer(t);
  const renderer = createRenderer(canvas);
  renderer.resize();
  renderer.setReducedMotion(true);
  const run = createRun();
  Object.assign(run, { phase: 'dead', cause: 'floor', time: 1, deadFor: .65 });
  renderer.emit('escape', PIGEON_X, START_Y, run.time);
  renderer.emit('rushSurvived', PIGEON_X, START_Y, run.time);
  const draw = () => renderer.draw(run, 0, START_Y, run.time + run.deadFor);
  draw();
  const escape = labels.get('CANNOT CATCH ME!');
  const rush = labels.get('RUSH SURVIVED! +25');
  assert.equal(escape.x, rush.x);
  assert.ok(Math.abs(escape.y - rush.y) > 23);
  assert.equal(renderer.hasActiveEffects(run), true);

  labels.clear();
  run.deadFor = 1;
  assert.equal(renderer.hasActiveEffects(run), false);
  renderer.newBest(run.time);
  draw();
  assert.equal(labels.has('CANNOT CATCH ME!'), false);
  assert.equal(labels.has('RUSH SURVIVED! +25'), false);
  assert.equal(labels.has('NEW BEST!'), true);
  assert.equal(renderer.hasActiveEffects(run), true);

  labels.clear();
  run.deadFor = 1.11;
  draw();
  assert.equal(labels.has('NEW BEST!'), false);
  assert.equal(renderer.hasActiveEffects(run), false);
});

test('music cancels queued sources and resumes on the original bar grid', async t => {
  const scheduled = [];
  const timers = new Map();
  let timer = 0;
  const param = () => ({ setValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {},
    linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ connect: other => other, gain: param(), frequency: param(), Q: param() });
  const source = () => ({
    ...node(),
    start(at) { this.at = at; scheduled.push(this); },
    stop(at) { if (at === undefined) this.cancelled = true; },
  });
  let clock;
  class Audio extends EventTarget {
    constructor() {
      super();
      clock = this;
    }
    state = 'running';
    currentTime = 0;
    sampleRate = 100;
    createDynamicsCompressor() {
      return { ...node(), threshold: {}, knee: {}, ratio: {}, attack: {}, release: {} };
    }
    createBiquadFilter = node;
    createGain = node;
    createBuffer = () => ({ getChannelData: () => new Float32Array(20) });
    createOscillator = source;
    createBufferSource = source;
  }
  const page = Object.assign(new EventTarget(), { hidden: false });
  const browser = Object.assign(new EventTarget(), { AudioContext: Audio });
  mockGlobals(t, { document: page, window: browser,
    setInterval: callback => { timers.set(++timer, callback); return timer; },
    clearInterval: id => timers.delete(id),
  });
  const sound = await import('../games/shoo/public/sound.mjs?lifecycle');
  function advance(time) {
    clock.currentTime = time;
    for (const callback of timers.values()) callback();
  }
  function allStopped() {
    assert.equal(timers.size, 0);
    assert.ok(scheduled.length > 0 && scheduled.every(source => source.cancelled));
  }
  function advanceSilently(time) {
    const count = scheduled.length;
    advance(time);
    assert.equal(scheduled.length, count);
  }
  sound.unlock();
  assert.equal(timers.size, 1);
  assert.ok(scheduled.every(source => source.at === .05));
  advance(.01);
  sound.setMuted(true);
  allStopped();
  advanceSilently(.6);
  sound.setMuted(false);
  assert.equal(timers.size, 1);
  advance(2.3);
  assert.ok(Math.abs(scheduled.at(-1).at - 2.45) < 1e-10);
  page.hidden = true;
  page.dispatchEvent(new Event('visibilitychange'));
  allStopped();
  advanceSilently(2.6);
  sound.unlock();
  assert.equal(timers.size, 0);
  page.hidden = false;
  page.dispatchEvent(new Event('visibilitychange'));
  assert.equal(timers.size, 1);
  advance(4.7);
  assert.ok(Math.abs(scheduled.at(-1).at - 4.85) < 1e-10);
  sound.setMusic(false);
  allStopped();
  advanceSilently(5);
  browser.dispatchEvent(new Event('pageshow'));
  assert.equal(timers.size, 0);
  sound.setMusic(true);
  assert.equal(timers.size, 1);
  advance(7.1);
  assert.ok(Math.abs(scheduled.at(-1).at - 7.25) < 1e-10);
  browser.dispatchEvent(new Event('pagehide'));
  allStopped();
});

test('Daily coalesces the best cue, validates once after impact, and reports its own rank', async t => {
  const soundURL = 'data:text/javascript,export const cues=[]; export const play=cue=>cues.push(cue); export const unlock=()=>{}; export const setMuted=()=>{}; export const setMusic=()=>{}; export const setMood=()=>{};';
  const engineURL = new URL('../games/shoo/public/engine.mjs', import.meta.url);
  const countedEngine = 'data:text/javascript,' + encodeURIComponent(`
    export * from '${engineURL}';
    import { replay as original } from '${engineURL}';
    export const replays = [];
    export function replay(...inputs) { replays.push(inputs); return original(...inputs); }
  `);
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL?.includes('/app.mjs?daily-check=')) {
        if (specifier === './sound.mjs') return nextResolve(soundURL, context);
        if (specifier === './ghost.mjs' || specifier === './leaderboard.mjs') {
          return nextResolve(specifier + new URL(context.parentURL).search, context);
        }
      }
      if (context.parentURL?.includes('/leaderboard.mjs?daily-check=') && specifier === './ghost.mjs') {
        return nextResolve(specifier + new URL(context.parentURL).search, context);
      }
      if (context.parentURL?.includes('/ghost.mjs?daily-check=') && specifier === './engine.mjs') {
        return nextResolve(countedEngine, context);
      }
      return nextResolve(specifier, context);
    },
  });
  t.after(() => hooks.deregister());
  const { cues } = await import(soundURL);
  const { replays } = await import(countedEngine);
  const setTimer = globalThis.setTimeout;
  const deferred = [];
  t.mock.method(globalThis, 'setTimeout', (callback, ms) => {
    if (ms === 0) deferred.push(callback);
    else return setTimer(callback, ms).unref();
  });
  const day = leaderboard.singaporeDay();
  for (const [ghostTaps, finalScore, taps, expectedScore, expectedCues] of [
    [[0, 60], 19, [0, 110, 175], 16, 0],
    [[0, 60], 19, [0, 52, 92, 176], 46, 1],
    [[0, 48, 118, 184], 38, [0, 52, 92, 176], 46, 1],
  ]) {
    await t.test(`score ${expectedScore} against a ghost with ${finalScore}`, async t => {
      const { canvas, labels } = mockRenderer(t);
      mockStorage(t);
      assert.equal(replay(37, ghostTaps), finalScore);
      assert.equal(replay(37, taps), expectedScore);
      localStorage.setItem('shoo-daily-ghost', JSON.stringify({ engine: ENGINE_VERSION, day, seed: 37, taps: ghostTaps }));
      localStorage.setItem('shoo-best', String(finalScore));
      cues.length = 0;
      replays.length = 0;
      const { getElementById, events } = mockAppDocument(canvas);
      let frame;
      let dailyTickets = 0;
      mockGlobals(t, {
        location: { search: '' }, matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
        ResizeObserver: class { observe() {} },
        requestAnimationFrame: callback => { frame = callback; return 1; },
        cancelAnimationFrame: () => { frame = undefined; },
        fetch: async url => {
          const mode = url.endsWith('/daily') ? 'daily' : 'endless';
          if (url.endsWith('/ticket')) dailyTickets++; // (Play flies today's course on Endless tickets)
          const emptyBoard = { week: [], all: [], daily: [], day, week_from: day };
          let body = { engine: ENGINE_VERSION, seed: 37, ticket: 'fixture', mode, day };
          if (url.endsWith('arcade-config.json')) body = { server: 'https://shoo.test' };
          if (url.endsWith('/top')) body = emptyBoard;
          if (url.endsWith('/score')) body = { ...emptyBoard, saved: true, name: 'Shoo', rank: { week: 15, daily: 4 } };
          return { ok: true, json: async () => body };
        },
      });
      const { shareStats } = await import(`../games/shoo/public/app.mjs?daily-check=${finalScore}-${expectedScore}`);
      assert.equal(shareStats({ heists: 1, presents: 4, presentsLanded: 2, longestStreak: 0, nearMisses: 3 }),
        '🥷1 heists 💩2 ✨3 CLOSE');
      assert.match(shareStats({ heists: 1, presentsLanded: 2, longestStreak: 4, nearMisses: 3 }), /^🍟x3 /);
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(dailyTickets, 1); // (one ticket ahead for the next flight)
      getElementById('play').dispatchEvent(new Event('click'));
      assert.equal(getElementById('overlay').hidden, true);
      assert.equal(getElementById('localOnly').hidden, true);
      assert.equal(replays.length, 1, 'the stored ghost is checked once on start');
      document.hidden = true;
      events.dispatchEvent(new Event('visibilitychange'));
      document.hidden = false;
      events.dispatchEvent(new Event('visibilitychange'));
      assert.equal(frame, undefined);
      assert.equal(getElementById('flightNote').textContent, 'Tap to continue');
      let clock = 0, countdown;
      t.mock.method(performance, 'now', () => clock);
      t.mock.method(globalThis, 'setInterval', callback => { countdown = callback; return 1; });
      t.mock.method(globalThis, 'clearInterval', () => { countdown = undefined; });
      window.dispatchEvent(Object.assign(new Event('keydown'), { code: 'Space' }));
      for (const number of [3, 2, 1]) {
        assert.equal(getElementById('flightNote').textContent, 'Get ready… ' + number);
        assert.equal(frame, undefined);
        clock += 1000;
        countdown();
      }
      assert.equal(countdown, undefined);
      assert.equal(getElementById('flightNote').hidden, true);
      let ghostShown = false;
      let bestShown = false;
      let now = 0;
      function drawFrame() {
        const callback = frame;
        frame = undefined;
        labels.clear();
        callback(now);
        now += TICK * 1000 + .001;
        ghostShown ||= labels.has('GHOST BEATEN!');
        bestShown ||= labels.has('NEW BEST!');
      }
      drawFrame();
      let deathTick;
      let bestAfterReaction = false;
      for (let i = 0; i < 450 && frame; i++) {
        if (taps.includes(i)) {
          window.dispatchEvent(Object.assign(new Event('keydown'), { code: 'Space' }));
        }
        drawFrame();
        if (deathTick === undefined && cues.includes('crash')) {
          deathTick = i;
          assert.equal(replays.length, 1, 'impact and drawing precede validation');
          assert.equal(deferred.length, 1);
          deferred.shift()();
          assert.equal(replays.length, 2, 'the new ghost and pending score share a replay');
        }
        if (deathTick !== undefined && i - deathTick > 72 && labels.has('NEW BEST!')) bestAfterReaction = true;
        if (i === 177) {
          assert.equal(ghostShown, false);
          assert.equal(cues.includes('best'), false);
        }
      }
      assert.equal(getElementById('resultScore').textContent, expectedScore);
      assert.equal(ghostShown, !!expectedCues);
      assert.equal(bestShown, !!expectedCues);
      if (finalScore === 38) assert.equal(bestAfterReaction, true);
      assert.equal(cues.filter(cue => cue === 'best').length, expectedCues);
      assert.equal(labels.has('GHOST BEATEN!') || labels.has('NEW BEST!'), false);
      assert.equal(frame, undefined);
      assert.equal(replays.length, 2, 'results reuse the validated pending score');
      getElementById('name').value = 'Shoo';
      getElementById('save').dispatchEvent(new Event('submit'));
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(getElementById('saveNote').textContent, "You're #4 today.");
    });
  }
});

test('a flight starts at once, and the pause button stops it until another 3-2-1', async t => {
  // (Only this page's own events: earlier tests' apps still listen on the shared window.)
  const { canvas } = mockRenderer(t);
  const { getElementById: get, events } = mockAppDocument(canvas);
  mockStorage(t);
  localStorage.setItem('shoo-muted', 'true'); // (keeps the shared sound module's timers out of the fake clock)
  let frame;
  let clock = 0;
  let countdown;
  mockGlobals(t, {
    location: { search: '?seed=' + DEMO.seed },
    matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    cancelAnimationFrame: () => { frame = undefined; },
    // Offline: the shared leaderboard module may still hold an earlier test's server, and its retries would keep
    // the test process alive.
    fetch: async () => { throw new TypeError('offline'); },
  });
  t.mock.method(performance, 'now', () => clock);
  t.mock.method(globalThis, 'setInterval', callback => { countdown = callback; return 1; });
  t.mock.method(globalThis, 'clearInterval', () => { countdown = undefined; });
  t.mock.method(globalThis, 'setTimeout', () => 0); // (ticket retries and UI timers never outlive this test)
  t.mock.method(globalThis, 'clearTimeout', () => {});
  await import('../games/shoo/public/app.mjs?start-countdown');
  const click = name => get(name).dispatchEvent(new Event('click'));
  events.closest = () => null;
  const touch = () => events.dispatchEvent(Object.assign(new Event('pointerdown'), { isPrimary: true, pointerType: 'touch', button: 0 }));
  const count = () => {
    for (const number of [3, 2, 1]) {
      assert.equal(get('flightNote').textContent, 'Get ready… ' + number);
      if (frame) { const f = frame; frame = undefined; f(clock); } // (a frame queued before the count does nothing)
      assert.equal(frame, undefined, 'the world waits during the count');
      assert.equal(get('pause').hidden, true);
      touch(); // (taps during the count neither flap nor restart it)
      clock += 1000;
      countdown();
    }
    assert.equal(countdown, undefined);
    assert.equal(get('flightNote').hidden, true);
    assert.equal(typeof frame, 'function');
  };
  click('play');
  assert.equal(get('overlay').hidden, true);
  // A new flight starts at once (no 3-2-1), and its starting tap is the first flap.
  assert.equal(countdown, undefined);
  assert.equal(get('flightNote').hidden, true);
  assert.equal(typeof frame, 'function');
  let now = 0;
  for (let i = 0; i < 30; i++) { const f = frame; frame = undefined; f(now); now += TICK * 1000 + .001; }
  assert.equal(get('pause').hidden, false);
  const scoreBefore = get('score').textContent;
  click('pause');
  assert.equal(get('pause').hidden, true);
  assert.equal(frame, undefined);
  assert.equal(get('flightNote').textContent, 'Tap to continue');
  assert.equal(get('score').textContent, scoreBefore);
  touch();
  count();
  click('pause'); // (leave this app paused, so it cannot run on after the test)
  assert.equal(get('flightNote').textContent, 'Tap to continue');
});
