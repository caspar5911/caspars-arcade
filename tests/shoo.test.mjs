import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import {
  autopilot, nextHeistMultiplier, CEILING, CLOSE_POINTS, createPose, createReplay, createRun, difficulty, distanceAt, ENGINE_VERSION, FLAP_VY, FLOOR, FOOD_POINTS,
  gapAt, GATE_REACH, GRAVITY, HEIST_GRAB_BONUS, HEIST_GRAB_HALF_WIDTH, HEIST_SNATCH_REACH, hitRadius, isRush, MAX_FALL, MAX_GAP_Y, MAX_SPEED, MIN_GAP, MIN_GAP_Y, MOTION_START, nextSeed, obstacleEdge, obstaclePose, obstacleX, replay,
  EDGE_CLEARANCE, HEIGHT, LARGE_SHIFT, LOOKAHEAD, obstacle, obstacleAt, PAIRED_SHIFT_MAX, PAIRED_SHIFT_MIN, PILOT_TICKS, SINGLE_SHIFT_MAX, PIGEON_X, RADIUS, RESTART_DELAY, RUSH_SPEED, rushCountdown, rushRemaining, SLIPPER_FLIGHT, SLIPPER_GRAVITY, SLIPPER_RADIUS, spacingAt, speedAt, START_Y, step, stepReplay, tap, TICK, WIDTH,
} from '../games/shoo/public/engine.mjs';
import { BOTS, createBot, createRacer, flap, PRACTICE_BOTS, raceCourse, startRacer, stepBot, stepRacer, sharedLuck } from '../games/shoo/public/race.mjs';
import { createChaos, KINDS } from '../games/shoo/public/chaos.mjs';
import { dailyGhost, rememberGhost } from '../games/shoo/public/ghost.mjs';
import { activeMissions, completeMissions, loadProgress, missionProgress, unlocked } from '../games/shoo/public/missions.mjs';
import { createRenderer } from '../games/shoo/public/render.mjs';
import { AWAY, createDemo, HIT, LESSON } from '../games/shoo/public/tutorial.mjs';
import * as leaderboard from '../games/shoo/public/leaderboard.mjs';

// A flight that eats twice and returns a tray.
const DEMO = {
  seed: 9,
  taps: [0, 63, 126, 189, 252, 315, 378, 441, 533, 547, 628, 659, 686, 707, 773, 803, 837, 875, 964, 984],
};

// (the test link's look needs a real page: here the game runs without it)
registerHooks({ resolve: (specifier, context, nextResolve) =>
  nextResolve(specifier === './stall.mjs' ? 'data:text/javascript,export const createStall=()=>null; export const ICONS={};'
    : specifier === './volume.mjs' ? 'data:text/javascript,export const addVolume=()=>null;' : specifier, context) });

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

// (More than a minute of work: all 60 on GitHub, where nothing is published before they pass; a sample elsewhere.)
const LONG_FLIGHTS = process.env.CI ? 60 : 8;
test(`autopilot survives 120 seconds on ${LONG_FLIGHTS} seeds using the live simulation`, () => {
  for (let seed = 0; seed < LONG_FLIGHTS; seed++) fly(createRun(seed), 120);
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

test('distance, crumbs and fries combos score once per pickup and reset on a miss', () => {
  const run = createRun(4);
  tap(run);
  for (const [index, type, points, multiplier] of [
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
      assert.equal(run.combo, 0);
      assert.equal(run.pickups.filter(item => item.type === 'comboBroken').length, 1);
    }
    const item = obstacleAt(run.seed, index).items.find(item => item.type === type);
    run.gateIndex = index;
    run.distance = item.x - PIGEON_X - 2 * speedAt(0) * TICK;
    run.y = item.y;
    run.vy = 0;
    const before = run.itemPoints;
    step(run);
    const pickup = { ...item, multiplier, points };
    if (type === 'crumb') pickup.crumbChain = 1;
    assert.deepEqual(run.pickups, [pickup]);
    assert.equal(Math.max(1, Math.min(3, run.combo)), multiplier);
    assert.equal(run.bestCombo, Math.min(4, Math.max(0, index - 2)));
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
  run.combo = 2;
  step(run);
  assert.deepEqual(run.pickups, [{ ...safe, multiplier: 3, points: 90 }]);
  assert.equal(run.bestCombo, 3);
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
        assert.equal(pickup.multiplier, 1);
        pops++;
      }
    }
    assert.equal(run.phase, phase);
    assert.equal(run.nearMisses, expected);
    assert.equal(run.itemPoints, expected * CLOSE_POINTS);
    assert.equal(pops, expected);
  }
});

function recordedRun() {
  // Engine 9 scored 312. Engine 10 doubles the second close call to 16, adding 8.
  return { ...DEMO, drops: [], score: 320 };
}

test('replays keep the recorded tray return score and validate taps', () => {
  const { seed, taps, drops, score } = recordedRun();
  assert.equal(replay(seed, taps, drops), score);
  assert.equal(replay(seed, taps), score);
  assert.equal(replay(seed, [5, 3]), null, 'out of order');
  assert.equal(replay(seed, [1.5]), null, 'not whole ticks');
  assert.equal(replay(-1, []), null, 'bad seed');
  assert.equal(typeof replay(seed, []), 'number', 'no taps: falls and scores');
});

test('v2 leaderboard sends a persistent device and keeps endless and Daily replays separate', async t => {
  mockStorage(t);
  const server = 'https://arcade.example';
  const base = server + '/ai/arcade/shoo/';
  const run = { ...recordedRun(), ticket: 'server-ticket' };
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

test('the daily ghost keeps the better flight and matches the recorded tray return', t => {
  mockStorage(t);
  const day = '2026-12-20';
  const flight = recordedRun();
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
  assert.equal(ghost.run.trayReturns, 1);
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
  assert.deepEqual(completeMissions(progress, { bestCombo: 3, heists: 0 }, { survivedRush: true }), ['Kopi cup', 'Crumbs']);
  assert.deepEqual(activeMissions(progress).map(mission => mission.id), [3, 4, 5]);
  assert.deepEqual(unlocked(loadProgress(), 'hat'), ['default', 'kopi']);
  localStorage.setItem('shoo-progress', JSON.stringify({ completed: [4], selected: { hat: 'flower' } }));
  assert.equal(loadProgress().selected.hat, 'flower', 'the original Flower unlock still counts');
  localStorage.removeItem('shoo-progress');
});

test('every unfinished mission counts on every run, and the heist mission is featured first', t => {
  mockStorage(t);
  const progress = loadProgress();
  assert.deepEqual(activeMissions(progress).map(mission => mission.id), [3, 0, 1]);
  const run = { nearMisses: 0, bestCombo: 1, heists: 2, trayReturns: 3, score: 520 };
  const stats = { survivedRush: false, daily: true };
  assert.deepEqual(completeMissions(progress, run, stats), ['Brown', 'Flower', 'Sparkles', 'Chef hat']);
  assert.deepEqual(activeMissions(progress).map(mission => mission.id), [0, 1, 2]);
  localStorage.removeItem('shoo-progress');
});

test('results describe the closest unfinished active mission', () => {
  const run = { nearMisses: 2, bestCombo: 1, heists: 1, score: 440 };
  const stats = { survivedRush: false, daily: false };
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
    createRadialGradient: () => ({ addColorStop() {} }),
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
  return { canvas, labels, context };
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
    setAttribute() {}, querySelector: () => ({ append() {} }), querySelectorAll: () => [],
    replaceChildren() {}, append() {}, before() {}, after() {}, getBoundingClientRect: () => ({ top: 0, bottom: 20 }),
  });
  const nodes = new Map([['board', canvas], ['belly', Object.assign(element(), { parentElement: element() })]]);
  const getElementById = name => {
    if (!nodes.has(name)) nodes.set(name, element());
    return nodes.get(name);
  };
  Object.assign(getElementById('rivalPreview'), { width: 528, height: 160, getContext: () => canvas.getContext('2d') });
  getElementById('more').hidden = true;
  getElementById('score').previousSibling = { data: '' };
  getElementById('racePlace').children = [element(), element()];
  getElementById('play').parentElement = element();
  const events = new EventTarget();
  const { createElement } = document;
  document.createElement = name => Object.assign(createElement(name) ?? {}, { style: {}, dataset: {}, append() {}, before() {}, after() {}, replaceChildren() {}, addEventListener() {}, setAttribute() {} });
  Object.assign(document, { getElementById, addEventListener: events.addEventListener.bind(events), documentElement: element(), body: element() });
  return { getElementById, events };
}

test('a flight eats twice and returns a tray with deterministic timing', () => {
  const flight = createReplay(DEMO.seed, DEMO.taps);
  const events = [];
  while (stepReplay(flight)) {
    for (const item of flight.run.pickups) {
      if (item.type === 'heist' || item.type === 'trayReturn') {
        events.push([flight.tick, item.type, flight.run.weight]);
      }
    }
  }
  assert.deepEqual(events, [[530, 'heist', 1], [665, 'heist', 2], [1004, 'trayReturn', 1]]);
});

test('the slipper lesson: one stays in the red and is hit, the other gets out and stays out', () => {
  const fly = taps => {
    const flight = createReplay(LESSON.seed, taps);
    const heights = [];
    let aim;
    while (flight.tick < LESSON.end && stepReplay(flight)) {
      const { run } = flight;
      const shoe = run.slippers.find(({ number }) => number === 1);
      if (shoe && run.time <= shoe.arrives) {
        aim ??= run.y;
        heights.push(aim - run.y - hitRadius(run) - SLIPPER_RADIUS);
      }
    }
    return { flight, heights };
  };
  const hit = fly(HIT).flight;
  assert.equal(hit.run.cause, 'slipper');
  const scenes = LESSON.scenes.filter(({ taps }) => taps === HIT);
  assert.ok(Math.abs(hit.tick - scenes[1].tick) <= 2, 'the words change as it is hit');
  const { flight, heights } = fly(AWAY);
  assert.equal(flight.run.phase, 'playing');
  const out = heights.findIndex(clear => clear > 0);
  assert.ok(out > 0 && out < 50, 'out quickly');
  assert.ok(heights.slice(out).every(clear => clear > 0), 'and never back in');
});

test('the tutorial loops, pauses and steps through captioned stills without storage', t => {
  const { canvas } = mockRenderer(t);
  document.addEventListener = () => {};
  let frame, showDemo;
  mockGlobals(t, {
    ResizeObserver: class {
      constructor(callback) { showDemo = callback; }
      observe() {}
    },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    cancelAnimationFrame: () => { frame = undefined; },
    localStorage: { setItem: () => assert.fail('demo saved data') },
  });
  const toggle = Object.assign(new EventTarget(), { setAttribute() {} });
  const caption = {}, finger = { dataset: {} }, spot = { style: {} };
  const demo = createDemo(canvas, caption, toggle, finger, spot);
  showDemo();
  frame(0);
  assert.equal(caption.textContent, 'Tap to fly up');
  assert.equal(finger.dataset.down, 'false');
  frame(400);
  assert.equal(finger.dataset.down, 'true', 'the finger is down as the pigeon flaps');
  const seen = [caption.textContent];
  let ringed = '';
  for (let now = 500; seen.length <= LESSON.scenes.length; now += 50) {
    frame(now);
    if (!spot.hidden) ringed = caption.textContent;
    if (caption.textContent !== seen.at(-1)) seen.push(caption.textContent);
  }
  assert.deepEqual(seen, [...LESSON.scenes, LESSON.scenes[0]].map(item => item.caption), 'all of it, and again');
  assert.equal(ringed, 'Uncle throws a slipper!');
  toggle.dispatchEvent(new Event('click'));
  assert.equal(frame, undefined);
  toggle.dispatchEvent(new Event('click'));
  assert.equal(typeof frame, 'function');
  demo.setReducedMotion(true);
  for (const { caption: label } of [...LESSON.scenes, LESSON.scenes[0]]) {
    assert.equal(caption.textContent, label);
    assert.equal(frame, undefined);
    toggle.dispatchEvent(new Event('click'));
  }
});

test('the hit zone is solid while the pigeon would be hit, and an outline once it is clear', t => {
  const { canvas, context } = mockRenderer(t);
  const renderer = createRenderer(canvas);
  renderer.resize();
  renderer.setReducedMotion(true);
  const zones = [];
  const { roundRect } = context;
  context.roundRect = (x, y, w, h, r) => { if (h === 2 * SLIPPER_RADIUS && r === SLIPPER_RADIUS) zones.push({ y: y + h / 2, solid: null }); return roundRect?.(x, y, w, h, r); };
  const { fill } = context;
  context.fill = (...args) => { const zone = zones.at(-1); if (zone) zone.solid ??= context.globalAlpha; return fill?.(...args); };
  const run = createRun();
  Object.assign(run, { phase: 'playing', time: 1 });
  run.slippers.push({ x: 40, y: 300, born: .8, arrives: 1.5, vx: 200, vy: -275 - 550 * TICK, number: 1 });
  const at = y => { zones.length = 0; run.y = y; renderer.draw(run, 0, y, 1); return zones; };
  const reach = hitRadius(run) + SLIPPER_RADIUS;
  const [{ y }] = at(300);
  assert.ok(Math.abs(y - 300) < 3, 'where the slipper will be when it reaches the pigeon');
  assert.ok(at(y + reach - 1)[0].solid > .5);
  assert.ok(at(y + reach + 1)[0].solid < .4);
  run.phase = 'dead';
  Object.assign(run, { cause: 'floor', deadFor: .1 });
  assert.equal(at(y).length, 0);
});

test('reward captions share one slot, with two starts per second and slipper warnings on top', t => {
  const { canvas, labels, context } = mockRenderer(t);
  const renderer = createRenderer(canvas);
  renderer.resize();
  renderer.setReducedMotion(true);
  const run = createRun();
  run.phase = 'playing';
  const draw = time => {
    run.time = time;
    labels.clear();
    renderer.draw(run, 0, START_Y, time);
  };
  const emit = (type, time, pickup) => renderer.emit(type, PIGEON_X, START_Y, time, pickup);
  emit('crumb', 0);
  emit('comboBroken', 0);
  emit('rushSurvived', 0);
  emit('escape', 0, 45);
  draw(.1);
  assert.ok(labels.has('ESCAPED +45'));
  for (const label of ['RUSH SURVIVED! +25', '+5', 'COMBO BROKEN']) assert.equal(labels.has(label), false);

  emit('close', .2, { multiplier: 1 });
  draw(.2);
  assert.ok(labels.has('ESCAPED +45'), 'a smaller reward cannot replace an active escape');
  emit('escape', .3, 30);
  draw(.4);
  assert.ok(labels.has('ESCAPED +30'), 'the newer reward wins a tie');
  assert.equal(labels.has('ESCAPED +45'), false);
  emit('milestone', .5, 'Power!');
  draw(.6);
  assert.equal(labels.has('Power!'), false);
  emit('trayReturn', 1.26);
  draw(1.27);
  assert.ok(labels.has('+40'));

  run.thrower = { x: 235, release: 1.65 };
  emit('lesson', 1.29, 'Helmets save you once');
  draw(1.3);
  assert.equal(labels.has('+40'), false);
  assert.ok(labels.has('Helmets save you once'));
  assert.equal([...labels.keys()].at(-1), '!');
  emit('milestone', 1.35, 'Steady lah!');
  run.slippers.push({ x: 240, y: 275, born: 1.4, arrives: 1.6, vx: -150, vy: 0 });
  draw(1.55);
  assert.equal(labels.has('Steady lah!'), false);
  run.thrower = null;
  run.slippers.length = 0;
  draw(1.66);
  assert.equal(labels.has('Steady lah!'), false, 'suppressed rewards do not return after a warning');

  Object.assign(run, { phase: 'dead', cause: 'floor', deadFor: .65 });
  assert.equal(renderer.hasActiveEffects(run), true);
  run.deadFor = 1.3;
  assert.equal(renderer.hasActiveEffects(run), false);
});

test('visible tray lips glow only with enough weight and until returned', t => {
  const { canvas, context } = mockRenderer(t);
  const renderer = createRenderer(canvas);
  renderer.resize();
  const run = createRun(37);
  run.phase = 'playing';
  while (obstacleAt(run.seed, run.gateIndex).bottom?.kind !== 'tray') run.gateIndex++;
  const index = run.gateIndex;
  run.distance = obstacleAt(run.seed, index).x - WIDTH / 2;
  const alphas = [];
  context.stroke = () => {
    if (context.strokeStyle === '#ffe3a1' && context.lineWidth === 2) alphas.push(context.globalAlpha);
  };
  const draw = (weight, time) => {
    alphas.length = 0;
    run.weight = weight;
    renderer.draw(run, run.distance, START_Y, time);
    return alphas[0];
  };
  assert.equal(draw(.5, 0), undefined);
  const high = draw(1, 0);
  assert.ok(high > draw(1, .6));
  assert.equal(draw(1, 1.2), high);
  renderer.setReducedMotion(true);
  const steady = draw(1, 0);
  assert.ok(steady > 0);
  assert.equal(draw(1, .6), steady);
  run.collected.add(`tray-${index}`);
  assert.equal(draw(1, 0), undefined);
  run.collected.clear();
  run.gateIndex++;
  assert.equal(draw(1, 0), undefined, 'a returned stand does not light up again when its key expires');
});

test('Shoo HUD tracks Today rivals, the daily gate record, and the current chase', async t => {
  const { canvas, labels, context } = mockRenderer(t);
  const { getElementById: get, events } = mockAppDocument(canvas);
  const tapsCard = (...matches) => {
    events.closest = selector => matches.some(match => selector.split(', ').includes(match)) ? events : null;
    events.dispatchEvent(Object.assign(new Event('pointerdown'), { isPrimary: true, button: 0 }));
  };
  const feathers = [];
  context.ellipse = (x, y, rx, ry) => {
    if (x === 0 && y === 0 && rx === 8 && ry === 3) feathers.push(context.globalAlpha);
  };
  mockStorage(t);
  localStorage.setItem('shoo-muted', 'true');
  let clock = 0;
  let frame;
  mockGlobals(t, {
    location: { search: '' }, navigator: { onLine: true },
    matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    cancelAnimationFrame: () => { frame = undefined; },
    fetch: async () => { throw new TypeError('offline'); },
  });
  t.mock.method(performance, 'now', () => clock);
  t.mock.method(globalThis, 'setInterval', () => 0);
  t.mock.method(globalThis, 'clearInterval', () => {});
  t.mock.method(globalThis, 'setTimeout', () => 0);
  t.mock.method(globalThis, 'clearTimeout', () => {});

  const engineURL = new URL('../games/shoo/public/engine.mjs', import.meta.url);
  const engineStub = 'data:text/javascript,' + encodeURIComponent(`
    export * from '${engineURL}';
    export const state = {};
    export function step(run) { Object.assign(run, state); }
  `);
  const lbURL = new URL('../games/shoo/public/leaderboard.mjs', import.meta.url);
  const lbStub = 'data:text/javascript,' + encodeURIComponent(`
    export * from '${lbURL}';
    export const fixture = { day: '2026-12-21', calls: 0 };
    export const singaporeDay = () => fixture.day;
    export const available = () => true;
    export const ticket = async mode => ({ mode, day: fixture.day, seed: 37, ticket: 'fixture' });
    export const top = async () => {
      fixture.calls++;
      return { day: fixture.day, week: [], all: [], daily: [
        { place: 1, name: 'Ace', score: 30 },
        { place: 2, name: '<Kopi>', score: 10 },
        { place: 3, name: 'Mine', score: 3, you: true },
      ] };
    };
  `);
  const soundStub = 'data:text/javascript,export const cues=[]; export const play=cue=>cues.push(cue); export const unlock=()=>{}; export const setMuted=()=>{}; export const setMusic=()=>{}; export const setMood=()=>{}; export const setSong=()=>{};';
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL?.endsWith('/app.mjs?calm-hud')) {
        if (specifier === './sound.mjs') return nextResolve(soundStub, context);
        if (specifier === './engine.mjs') return nextResolve(engineStub, context);
        if (specifier === './leaderboard.mjs') return nextResolve(lbStub, context);
      }
      return nextResolve(specifier, context);
    },
  });
  t.after(() => hooks.deregister());
  const { cues } = await import(soundStub);
  const { state } = await import(engineStub);
  const { fixture } = await import(lbStub);
  let shoes = [];
  get('wantedShoes').replaceChildren = (...icons) => { shoes = icons; };
  await import('../games/shoo/public/app.mjs?calm-hud');
  await new Promise(resolve => setImmediate(resolve));
  const advance = patch => {
    Object.assign(state, patch);
    labels.clear();
    clock += TICK * 1000 + .001;
    frame(clock);
  };
  const start = () => {
    get('play').dispatchEvent(new Event('click'));
    advance({});
  };
  const finish = gateIndex => {
    advance({ phase: 'dead', cause: 'floor', gateIndex, deadFor: RESTART_DELAY });
    assert.equal(get('result').hidden, false);
    state.phase = 'playing';
  };

  start();
  assert.equal(get('target').textContent, 'Next: <Kopi> 10');
  advance({ score: 11, time: .02 });
  assert.equal(get('target').textContent, 'Next: Ace 30');
  assert.ok(labels.has('Passed <Kopi>!'));
  navigator.onLine = false;
  advance({});
  assert.equal(get('target').textContent, '');
  navigator.onLine = true;
  advance({ wanted: 2, wantedDuration: 2, heat: 2, throwsLeft: 3 });
  assert.equal(shoes.length, 3);
  assert.equal(shoes.filter(shoe => shoe.className === 'spent').length, 0);
  advance({ score: 31, throws: 2, throwsLeft: 1,
    slippers: [{ x: PIGEON_X, y: START_Y, born: 0, arrives: 1, vy: 0, number: 2 }] });
  assert.equal(get('target').textContent, 'Top of today!');
  assert.equal(labels.has('Passed Ace!'), false);
  assert.equal(shoes.filter(shoe => shoe.className === 'spent').length, 1);
  advance({ time: 1, slippers: [] });
  assert.equal(shoes.filter(shoe => shoe.className === 'spent').length, 2);
  advance({ time: 2, wanted: 0, heat: 0 });
  assert.equal(get('target').textContent, '');
  assert.equal(shoes.length, 0);
  assert.equal(fixture.calls, 1);

  advance({ distance: 50, y: 250, score: 8 });
  finish(4);
  assert.equal(get('resultTarget').textContent, 'Just 2 behind <Kopi>!');
  assert.equal(get('more').open, false);
  assert.deepEqual(JSON.parse(localStorage.getItem('shoo-last-death')),
    { day: fixture.day, seed: 37, distance: 50, y: 250 });
  assert.equal(get('resultGate').textContent, 'Gate 5');
  assert.equal(get('resultGateBest').textContent, 'your furthest today!');
  assert.deepEqual(JSON.parse(localStorage.getItem('shoo-best-gate')), { day: fixture.day, gate: 5 });
  get('more').open = true;
  tapsCard('.card', 'details', 'button');
  assert.equal(get('overlay').hidden, false);
  tapsCard('.card', 'details');
  assert.equal(get('overlay').hidden, false);
  tapsCard('.card');
  assert.equal(get('overlay').hidden, true);
  advance({ distance: 49, time: TICK });
  advance({});
  assert.ok(feathers.length > 0, 'the previous crash is marked on screen');
  assert.equal(cues.filter(cue => cue === 'feather').length, 0);
  advance({ distance: 51, time: 2 * TICK });
  advance({ distance: 52, time: 3 * TICK });
  assert.equal(cues.filter(cue => cue === 'feather').length, 1);
  finish(2);
  assert.equal(get('more').open, false);
  assert.equal(get('resultGate').textContent, 'Gate 3');
  assert.equal(get('resultGateBest').textContent, 'your best today: gate 5');
  fixture.day = '2026-12-22';
  localStorage.setItem('shoo-course', JSON.stringify({ day: fixture.day, seed: 37 }));
  start();
  assert.equal(localStorage.getItem('shoo-last-death'), null);
  finish(1);
  assert.equal(JSON.parse(localStorage.getItem('shoo-last-death')).day, fixture.day);
  assert.equal(get('resultGate').textContent, 'Gate 2');
  assert.equal(get('resultGateBest').textContent, 'your furthest today!');
  assert.deepEqual(JSON.parse(localStorage.getItem('shoo-best-gate')), { day: fixture.day, gate: 2 });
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
  // (another theme, another tune: from its beginning, and only once)
  const before = scheduled.length;
  sound.setSong('christmas');
  assert.equal(timers.size, 1);
  advance(7.2);
  assert.ok(scheduled.length > before && scheduled.slice(before).every(source => Math.abs(source.at - 7.38) < 1e-10));
  const started = scheduled.length;
  sound.setSong('christmas');
  assert.equal(scheduled.length, started);
  sound.setSong();
  assert.equal(timers.size, 1);
  advance(7.35);
  assert.ok(scheduled.length > started && Math.abs(scheduled.at(-1).at - 7.48) < 1e-10);
  browser.dispatchEvent(new Event('pagehide'));
  allStopped();
});

test('Daily shows best and ghost celebrations on the result card, validates once, and reports its own rank', async t => {
  const soundURL = 'data:text/javascript,export const cues=[]; export const play=cue=>cues.push(cue); export const unlock=()=>{}; export const setMuted=()=>{}; export const setMusic=()=>{}; export const setMood=()=>{}; export const setSong=()=>{};';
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
      localStorage.setItem('shoo-settings', JSON.stringify({ ghost: true })); // (the ghost is off by default)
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
        fetch: async (url, options) => {
          const mode = url.endsWith('/daily') ? 'daily' : 'endless';
          if (url.endsWith('/ticket')) dailyTickets++; // (Play flies today's course on Endless tickets)
          const emptyBoard = { week: [], all: [], daily: [], day, week_from: day };
          let body = { engine: ENGINE_VERSION, seed: 37, ticket: 'fixture', mode, day };
          if (url.endsWith('arcade-config.json')) body = { server: 'https://shoo.test' };
          if (url.endsWith('/top')) body = emptyBoard;
          if (url.endsWith('/score')) {
            assert.deepEqual(JSON.parse(options.body).drops, []);
            body = { ...emptyBoard, saved: true, name: 'Shoo', rank: { week: 15, daily: 4 } };
          }
          return { ok: true, json: async () => body };
        },
      });
      await import(`../games/shoo/public/app.mjs?daily-check=${finalScore}-${expectedScore}`);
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
        if (getElementById('overlay').hidden) {
          assert.equal(getElementById('resultStats').textContent, undefined);
          assert.equal(cues.includes('best'), false);
        }
      }
      assert.equal(getElementById('resultScore').textContent, String(expectedScore));
      assert.equal(ghostShown, false);
      assert.equal(bestShown, false);
      assert.equal(getElementById('resultBadge').hidden, !expectedCues);
      assert.equal(getElementById('resultStats').textContent.includes('Ghost beaten!'), !!expectedCues);
      assert.equal(cues.filter(cue => cue === 'best').length, expectedCues);
      assert.equal(labels.has('GHOST BEATEN!') || labels.has('NEW BEST!'), false);
      assert.equal(frame, undefined);
      assert.equal(replays.length, 2, 'results reuse the validated pending score');
      const html = readFileSync(new URL('../games/shoo/public/index.html', import.meta.url), 'utf8');
      assert.match(html, /id="resultBadge" hidden>NEW BEST!<\/p>/);
      assert.doesNotMatch(html, /id="(?:dropButton|moveDrop|dropLesson|dropPlacement|watchHow)"|>DROP<\//);
      const pending = JSON.parse(localStorage.getItem(`shoo-pending-v${ENGINE_VERSION}-endless`));
      assert.deepEqual(pending.drops, []);
      getElementById('pigeonTag').value = 'Shoo';
      getElementById('save').dispatchEvent(new Event('submit'));
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(getElementById('saveNote').textContent, "✓ Saved. You're #4 today.");
    });
  }
});

test('once you have a name, a new best of the day saves itself; a lower score does not, and nobody is asked twice', async t => {
  const quiet = 'data:text/javascript,export const play=()=>{}; export const unlock=()=>{}; export const setMuted=()=>{}; export const setMusic=()=>{}; export const setMood=()=>{}; export const setSong=()=>{};';
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL?.includes('/app.mjs?autosave=')) {
        if (specifier === './sound.mjs') return nextResolve(quiet, context);
        if (specifier === './leaderboard.mjs') return nextResolve(specifier + new URL(context.parentURL).search, context);
      }
      return nextResolve(specifier, context);
    },
  });
  t.after(() => hooks.deregister());
  const day = leaderboard.singaporeDay();
  const taps = [0, 52, 92, 176]; // (46 points)
  for (const [what, name, savedToday, sent, form, note] of [
    ['a new best', 'Mei', 20, true, true, "✓ Saved. You're #4 today."],
    ['a lower score', 'Mei', 100, false, true, 'Your best today: 100'],
    ['no name yet', '', 0, false, false, undefined],
  ]) await t.test(what, async t => {
    const { canvas } = mockRenderer(t);
    mockStorage(t);
    const setTimer = globalThis.setTimeout;
    t.mock.method(globalThis, 'setTimeout', (callback, ms) => setTimer(callback, ms).unref());
    if (name) localStorage.setItem('shoo-name', name);
    localStorage.setItem('shoo-saved-today', JSON.stringify({ day, score: savedToday }));
    localStorage.setItem(`shoo-pending-v${ENGINE_VERSION}-endless`, JSON.stringify(
      { mode: 'endless', ticket: 'one', seed: 37, day, taps, drops: [], score: 46, engine: ENGINE_VERSION, device: 'a'.repeat(32) }));
    localStorage.setItem('shoo-device', 'a'.repeat(32));
    const { getElementById } = mockAppDocument(canvas);
    const scores = [];
    mockGlobals(t, {
      location: { search: '?race=1' }, matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
      ResizeObserver: class { observe() {} }, requestAnimationFrame: () => 1, cancelAnimationFrame() {},
      fetch: async (url, options) => {
        const board = { week: [], all: [], daily: [], day, week_from: day };
        let body = { engine: ENGINE_VERSION, seed: 37, ticket: 'next', mode: 'endless', day };
        if (url.endsWith('arcade-config.json')) body = { server: 'https://shoo.test' };
        if (url.endsWith('/top')) body = board;
        if (url.endsWith('/score')) {
          scores.push(JSON.parse(options.body));
          body = { ...board, saved: true, name, rank: { week: 9, daily: 4 } };
        }
        return { ok: true, json: async () => body };
      },
    });
    await import(`../games/shoo/public/app.mjs?autosave=${encodeURIComponent(what)}`);
    for (let i = 0; i < 50 && getElementById('save').hidden === undefined; i++) await new Promise(resolve => setImmediate(resolve));
    for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(scores.map(({ score, name }) => [score, name]), sent ? [[46, name]] : []);
    assert.equal(getElementById('save').hidden, form);
    if (note) assert.equal(getElementById('saveNote').textContent, note);
    assert.equal(JSON.parse(localStorage.getItem('shoo-saved-today')).score, sent ? 46 : savedToday);
    assert.equal(localStorage.getItem(`shoo-pending-v${ENGINE_VERSION}-endless`) === null, Boolean(name));
  });
});

test('the live score celebrates at 500, skips 100, and expires after 550 ms', async t => {
  const engineURL = new URL('../games/shoo/public/engine.mjs', import.meta.url);
  const scriptedEngine = 'data:text/javascript,' + encodeURIComponent(`
    export * from '${engineURL}';
    import { TICK } from '${engineURL}';
    export function step(run) {
      run.time += TICK;
      const tick = Math.round(run.time / TICK);
      if (tick === 1) run.score = 100;
      if (tick === 2) run.score = 499;
      if (tick === 3) run.score = 500;
    }
  `);
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL?.endsWith('/app.mjs?milestones') && specifier === './engine.mjs') {
        return nextResolve(scriptedEngine, context);
      }
      return nextResolve(specifier, context);
    },
  });
  t.after(() => hooks.deregister());
  const { canvas, labels } = mockRenderer(t);
  const { getElementById: get } = mockAppDocument(canvas);
  mockStorage(t);
  localStorage.setItem('shoo-muted', 'true');
  let frame;
  let clock = 0;
  mockGlobals(t, {
    location: { search: '?seed=9' },
    matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    fetch: async () => { throw new TypeError('offline'); },
  });
  t.mock.method(performance, 'now', () => clock);
  t.mock.method(globalThis, 'setTimeout', () => 0);
  t.mock.method(globalThis, 'clearTimeout', () => {});
  t.mock.method(globalThis, 'setInterval', () => 1);
  t.mock.method(globalThis, 'clearInterval', () => {});
  await import('../games/shoo/public/app.mjs?milestones');
  get('play').dispatchEvent(new Event('click'));
  const advance = () => {
    labels.clear();
    frame(clock);
    clock += TICK * 1000 + .001;
  };
  advance();
  for (const score of [100, 499]) {
    advance();
    assert.equal(get('score').textContent, score);
    assert.equal(labels.has('Steady lah!'), false);
  }
  advance();
  assert.equal(get('score').textContent, 500);
  advance();
  assert.ok(labels.has('Steady lah!'));
  for (let i = 0; i < 64; i++) advance();
  assert.ok(labels.has('Steady lah!'));
  advance();
  assert.equal(labels.has('Steady lah!'), false);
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
  assert.equal(get('tabs').hidden, false, 'Race is there for everyone');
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


test('only slipper near-misses slow the live frame accumulator, subject to Reduce motion', async t => {
  const engineURL = new URL('../games/shoo/public/engine.mjs', import.meta.url);
  const countedEngine = 'data:text/javascript,' + encodeURIComponent(`
    export * from '${engineURL}';
    import { step as original, hitRadius, SLIPPER_RADIUS, PIGEON_X } from '${engineURL}';
    export let slipper = false;
    export function useSlipper(value) { slipper = value; flightTicks = 0; }
    export let flightTicks = 0;
    export function step(run) {
      if (run.phase === 'playing') {
        flightTicks++;
        if (run.time === 0) run.closePending = 1;
      }
      original(run);
      if (slipper && flightTicks === 1 && run.phase === 'playing') {
        run.slippers.push({ x: run.distance + PIGEON_X, y: run.y + hitRadius(run) + SLIPPER_RADIUS + 8,
          number: 1, born: 0, arrives: run.time, vx: 0, vy: 0 });
      }
    }
  `);
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL?.includes('/app.mjs?slow-motion=') && specifier === './engine.mjs') {
        return nextResolve(countedEngine, context);
      }
      return nextResolve(specifier, context);
    },
  });
  t.after(() => hooks.deregister());
  const engine = await import(countedEngine);
  for (const [slipper, reduced] of [[false, false], [true, false], [true, true]]) {
    await t.test(`${slipper ? 'Slipper' : 'Close call'}, Reduce motion ${reduced ? 'on' : 'off'}`, async t => {
      const { canvas } = mockRenderer(t);
      const { getElementById: get } = mockAppDocument(canvas);
      mockStorage(t);
      localStorage.setItem('shoo-muted', 'true');
      localStorage.setItem('shoo-settings', JSON.stringify({ reduceMotion: reduced }));
      let frame;
      let clock = 0;
      mockGlobals(t, {
        location: { search: '?seed=9' },
        matchMedia: () => Object.assign(new EventTarget(), { matches: false }),
        ResizeObserver: class { observe() {} },
        requestAnimationFrame: callback => { frame = callback; return 1; },
        fetch: async () => { throw new TypeError('offline'); },
      });
      t.mock.method(performance, 'now', () => clock);
      t.mock.method(globalThis, 'setTimeout', () => 0);
      t.mock.method(globalThis, 'clearTimeout', () => {});
      t.mock.method(globalThis, 'setInterval', () => 1);
      t.mock.method(globalThis, 'clearInterval', () => {});
      engine.useSlipper(slipper);
      await import(`../games/shoo/public/app.mjs?slow-motion=${slipper}-${reduced}`);
      get('play').dispatchEvent(new Event('click'));
      frame(clock);
      frame(clock += 9);
      assert.equal(get('score').textContent, CLOSE_POINTS);
      const afterClose = engine.flightTicks;
      for (let i = 0; i < 5; i++) frame(clock += 20);
      assert.equal(engine.flightTicks - afterClose, slipper && !reduced ? 4 : 12);
      for (let i = 0; i < 13; i++) frame(clock += 20);
      const afterRecovery = engine.flightTicks;
      for (let i = 0; i < 5; i++) frame(clock += 20);
      assert.equal(engine.flightTicks - afterRecovery, 12, 'the clock returns to full speed');
    });
  }
});

test('friend challenges are private, dated targets that take priority over Today rivals', async t => {
  const engineURL = new URL('../games/shoo/public/engine.mjs', import.meta.url);
  const engineStub = 'data:text/javascript,' + encodeURIComponent(`
    export * from '${engineURL}';
    import { step as original } from '${engineURL}';
    export const fixture = { patch: {} };
    export function step(run) { original(run); Object.assign(run, fixture.patch); }
  `);
  const lbURL = new URL('../games/shoo/public/leaderboard.mjs', import.meta.url);
  const lbStub = 'data:text/javascript,' + encodeURIComponent(`
    export * from '${lbURL}';
    export const singaporeDay = () => '2026-12-21';
    export const available = () => true;
    export const ticket = async mode => ({ mode, day: singaporeDay(), seed: 37, ticket: 'fixture' });
    export const top = async () => ({ day: singaporeDay(), week: [], all: [],
      daily: [{ place: 1, name: 'Rival', score: 100 }] });
  `);
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL?.includes('/app.mjs?friend=')) {
        if (specifier === './engine.mjs') return nextResolve(engineStub, context);
        if (specifier === './leaderboard.mjs') return nextResolve(lbStub, context);
      }
      return nextResolve(specifier, context);
    },
  });
  t.after(() => hooks.deregister());
  const { fixture } = await import(engineStub);
  const session = new Map();
  let turn = 0;
  // An earlier, better flight on today's course.
  const kept = createReplay(37, []);
  for (let i = 0; i < 2400; i++) {
    if (i % PILOT_TICKS === 0 && autopilot(kept.run)) kept.taps.push(i);
    stepReplay(kept);
  }
  while (stepReplay(kept)) { /* Then it falls. */ }
  assert.ok(kept.run.score > 26 && kept.run.gateIndex > 2);

  for (const [hash, message, best] of [
    ['#c=20261221.25.3', 'A friend scored 25 (gate 3) today. Beat it!'],
    ['', 'A friend scored 25 (gate 3) today. Beat it!'],
    ['#c=20261220.25.3', "That challenge was yesterday's course. Set a new score today!"],
    ['#c=20261221.1e2.-3', ''],
    ['#c=20260230.25.3', ''],
    ['#c=20261221.100000000.3', ''],
    ['#c=20261221.25.4', 'A friend scored 25 (gate 4) today. Beat it!', true],
  ]) {
    await t.test((hash || 'session reload') + (best ? ' sends the best flight of today' : ''), async t => {
      const { canvas, labels } = mockRenderer(t);
      const { getElementById: get } = mockAppDocument(canvas);
      mockStorage(t);
      localStorage.setItem('shoo-muted', 'true');
      localStorage.setItem('shoo-name', 'PrivateName');
      localStorage.setItem('shoo-device', 'PrivateDevice');
      if (best) localStorage.setItem('shoo-daily-ghost', JSON.stringify({ engine: ENGINE_VERSION, day: '2026-12-21', seed: 37, taps: kept.taps }));
      const path = '/games/shoo/?probe=private';
      const page = new URL('https://arcade.test' + path + hash);
      const replaced = [];
      let copied;
      let frame;
      let clock = 0;
      mockGlobals(t, {
        location: page,
        history: { replaceState: (_, __, path) => replaced.push(path) },
        sessionStorage: { getItem: key => session.get(key), setItem: (key, value) => session.set(key, value),
          removeItem: key => session.delete(key) },
        navigator: { onLine: true, clipboard: { writeText: async text => { copied = text; } } },
        matchMedia: () => Object.assign(new EventTarget(), { matches: false }),
        ResizeObserver: class { observe() {} },
        requestAnimationFrame: callback => { frame = callback; return 1; },
        fetch: async () => { throw new TypeError('offline'); },
      });
      t.mock.method(performance, 'now', () => clock);
      t.mock.method(globalThis, 'setInterval', () => 0);
      t.mock.method(globalThis, 'clearInterval', () => {});
      t.mock.method(globalThis, 'setTimeout', () => 0);
      t.mock.method(globalThis, 'clearTimeout', () => {});
      await import(`../games/shoo/public/app.mjs?friend=${encodeURIComponent(hash)}&time=${turn++}`);
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(get('friendNote').textContent ?? '', message);
      assert.deepEqual(replaced, hash ? [path] : []);
      if (!hash.startsWith('#c=20261221.25.')) return;

      fixture.patch = {};
      get('play').dispatchEvent(new Event('click'));
      assert.equal(get('target').textContent, 'Friend: 25');
      frame(clock);
      fixture.patch = { score: 25 };
      frame(clock += 9);
      assert.equal(get('target').textContent, 'Friend: 25');
      fixture.patch = { score: 26, gateIndex: 2, heists: 3 };
      frame(clock += 9);
      assert.equal(get('target').textContent, 'Next: Rival 100');
      assert.ok(labels.has('Challenge beaten!'));
      fixture.patch = { ...fixture.patch, phase: 'dead', cause: 'slipper', deadFor: RESTART_DELAY };
      frame(clock += 9);
      assert.equal(get('resultTarget').textContent, "You beat your friend's 25! Send it back");
      assert.equal(get('share').hidden, false);
      get('share').dispatchEvent(new Event('click'));
      await Promise.resolve();
      assert.equal(get('shareNote').textContent, 'Copied!');
      if (best) {
        const { score, gateIndex, heists } = kept.run;
        const points = new Intl.NumberFormat('en-US').format(score);
        assert.equal(get('share').textContent, `Challenge a friend: beat my ${points}`);
        assert.ok(copied.startsWith(`🐦 Shoo! ${points} · Gate ${gateIndex + 1}\nStole ${heists} meal`));
        assert.ok(copied.endsWith(`\nhttps://arcade.test/games/shoo/#c=20261221.${score}.${gateIndex + 1}`));
      } else assert.equal(copied, '🐦 Shoo! 26 · Gate 3\nStole 3 meals. Taken out by a slipper.\nCan you beat me?\nhttps://arcade.test/games/shoo/#c=20261221.26.3');
      fixture.patch = {};
    });
  }
});

test('Race sits beside Endless: it runs on its own clock, never pauses, and leaves the solo records alone', async t => {
  const { canvas, context } = mockRenderer(t);
  context.createLinearGradient = context.createRadialGradient = () => ({ addColorStop() {} });
  const { getElementById: get, events } = mockAppDocument(canvas);
  mockStorage(t);
  localStorage.setItem('shoo-muted', 'true');
  let clock = 1000;
  let frame;
  mockGlobals(t, {
    location: { search: '?seed=9' },
    matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    cancelAnimationFrame: () => { frame = undefined; },
    fetch: async () => { throw new TypeError('offline'); },
  });
  t.mock.method(performance, 'now', () => clock);
  t.mock.method(globalThis, 'setInterval', () => 0);
  t.mock.method(globalThis, 'clearInterval', () => {});
  t.mock.method(globalThis, 'setTimeout', () => 0);
  t.mock.method(globalThis, 'clearTimeout', () => {});
  let rows = [];
  get('raceList').replaceChildren = (...items) => { rows = items; };
  get('raceResult').hidden = true; // (as in the page)
  await import('../games/shoo/public/app.mjs?race-mode');
  const click = name => get(name).dispatchEvent(new Event('click'));
  const run = ms => {
    for (const end = clock + ms; clock < end;) {
      clock += 100;
      const next = frame;
      frame = undefined;
      next?.(clock);
    }
  };
  events.closest = () => null;
  const saved = key => localStorage.getItem(key);
  assert.equal(get('tabs').hidden, false);
  click('tabRace');
  assert.equal(get('raceMenu').hidden, false);
  assert.equal(get('rivalLook').hidden, false);
  events.dispatchEvent(Object.assign(new Event('pointerdown'), { isPrimary: true, button: 0 }));
  assert.equal(get('overlay').hidden, false, 'a tap beside the race menu starts nothing');
  assert.match(get('raceModeNote').textContent, /^First home wins/, 'one Race, nothing to choose');
  click('raceSolo');
  run(3500);
  assert.match(get('target').textContent, /^\d(st|nd|rd|th) of 4$/);
  click('back');
  click('raceSolo');
  run(200);
  assert.equal(get('raceCount').textContent, '3');
  run(3000);
  assert.equal(get('raceCount').textContent, 'GO!');
  assert.match(get('target').textContent, /^\d(st|nd|rd|th) of 4$/);
  assert.equal(get('pause').hidden, true);
  window.dispatchEvent(Object.assign(new Event('keydown'), { code: 'Escape' }));
  assert.equal(typeof frame, 'function', 'Escape does not stop a race');
  run(90000); // (no taps at all: crash after crash, and still a result)
  assert.equal(get('raceResult').hidden, false);
  assert.equal(rows.length, 4);
  assert.equal(frame, undefined, 'the race is over');
  for (const key of ['shoo-best', 'shoo-flights', 'shoo-best-gate', 'shoo-last-death', 'shoo-progress']) {
    assert.equal(saved(key), null, key);
  }

  assert.equal(get('raceMenu').hidden, true);
  click('tabEndless');
  assert.equal(get('raceResult').hidden, true);
  assert.equal(saved('shoo-flights'), null, 'a tab only shows its start screen');
  click('play');
  assert.equal(Number(saved('shoo-flights')), 1);
  run(100);
  assert.equal(get('pause').hidden, false, 'Endless can pause again');
  run(4000);
  assert.equal(get('result').hidden, false, 'and a crash ends the flight');
  assert.ok(Number(get('best').textContent) > 0, 'with a solo best');
});

test('a race flown to the line counts once towards My pigeon, and one nobody flew does not', async t => {
  const { canvas, context } = mockRenderer(t);
  context.createLinearGradient = context.createRadialGradient = () => ({ addColorStop() {} });
  const { getElementById: get, events } = mockAppDocument(canvas);
  mockStorage(t);
  localStorage.setItem('shoo-muted', 'true');
  let clock = 1000;
  let frame;
  mockGlobals(t, {
    location: { search: '?seed=9&race=1' },
    matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    cancelAnimationFrame: () => { frame = undefined; },
    fetch: async () => { throw new TypeError('offline'); },
  });
  t.mock.method(performance, 'now', () => clock);
  for (const name of ['setInterval', 'setTimeout']) t.mock.method(globalThis, name, () => 0);
  for (const name of ['clearInterval', 'clearTimeout']) t.mock.method(globalThis, name, () => {});
  get('raceResult').hidden = true;
  await import('../games/shoo/public/app.mjs?race-goals');
  const click = name => get(name).dispatchEvent(new Event('click'));
  const next = time => {
    clock = time;
    const now = frame;
    frame = undefined;
    now?.(clock);
  };
  const totals = () => {
    const kept = JSON.parse(localStorage.getItem('shoo-pigeon') ?? 'null');
    return kept && { ...kept.data.parts[kept.me], days: kept.data.days.length, best: kept.data.best.score };
  };
  events.closest = () => null;
  click('tabRace');
  click('raceSolo');
  for (let i = 0; i < 1200; i++) next(clock + 100);
  assert.equal(get('raceResult').hidden, false);
  assert.deepEqual(totals(), { days: 0, best: 0 }, 'nobody was flying');
  // Now with a pilot: it flies a copy of the whole race, and every flap of its own is a tap here.
  t.mock.method(Math, 'random', () => .5); // (so the bots, and what they send, are the same in both)
  click('raceAgain');
  const start = clock;
  for (let i = 0; i < 40; i++) next(clock + 50);
  const course = raceCourse(9, 'pure', { powers: true, kopi: true, wind: true });
  const twin = createRacer(course);
  const bots = BOTS.slice(0, PRACTICE_BOTS).map((config, n) => createBot(course, config, n, sharedLuck(course.seed, n)));
  const chaos = createChaos(course, [twin, ...bots], null, { hold: true, kinds: KINDS });
  [twin, ...bots].forEach(startRacer);
  let countdown = 0;
  while (get('raceCount').textContent !== 'GO!' && countdown++ < 5000) next(clock + 1);
  const go = clock;
  for (let i = 0; twin.finished === null && i < 20000; i++) {
    if (i % PILOT_TICKS === 0 && twin.run.phase === 'playing' && chaos.pilot(twin)) {
      flap(twin);
      events.dispatchEvent(Object.assign(new Event('pointerdown'), { isPrimary: true, button: 0 }));
    }
    stepRacer(twin);
    for (const bot of bots) stepBot(bot, () => chaos.pilot(bot));
    chaos.step();
    next(go + (i + 1) * TICK * 1000 + .5);
  }
  assert.ok(go > start && twin.finished !== null);
  for (let i = 0; i < 400; i++) next(clock + 100);
  const { races, wins, gates, flights, days, best } = totals();
  assert.deepEqual({ races, gates, flights, days, best }, { races: 1, gates: 50, flights: 0, days: 1, best: 0 });
  assert.equal(wins, Number(/won/.test(get('raceTitle').textContent)));
  click('tabRace');
  click('back');
  assert.equal(totals().races, 1, 'leaving the result adds nothing');
});

test('a party race: joined with a code, flown with a friend and two computer pigeons, decided by the server', async t => {
  const { canvas, context } = mockRenderer(t);
  context.createLinearGradient = context.createRadialGradient = () => ({ addColorStop() {} });
  const { getElementById: get, events } = mockAppDocument(canvas);
  mockStorage(t);
  localStorage.setItem('shoo-muted', 'true');
  let clock = 1000;
  let frame;
  const beats = [];
  const sent = [];
  let line;
  mockGlobals(t, {
    location: { search: '?race=1', hash: '#party=abc23', pathname: '/games/shoo/' },
    history: { state: null, replaceState() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    cancelAnimationFrame: () => { frame = undefined; },
    WebSocket: class {
      constructor() { line = this; this.readyState = 1; this.bufferedAmount = 0; }
      send(text) { sent.push(JSON.parse(text)); }
      close() {}
    },
    fetch: async url => String(url).endsWith('arcade-config.json') ? Response.json({ server: 'https://arcade.test' }) :
      String(url).endsWith('/room/join') ? Response.json({ code: 'ABC23', token: 'secret', you: 2 }) : Response.json({}, { status: 503 }),
  });
  t.mock.method(performance, 'now', () => clock);
  t.mock.method(globalThis, 'setInterval', callback => { beats.push(callback); return beats.length; });
  t.mock.method(globalThis, 'clearInterval', () => {});
  t.mock.method(globalThis, 'setTimeout', () => 0);
  t.mock.method(globalThis, 'clearTimeout', () => {});
  let rows = [];
  get('raceList').replaceChildren = (...items) => { rows = items; };
  get('raceResult').hidden = true;
  get('partyName').value = '';
  get('partyCode').value = '';
  await import('../games/shoo/public/app.mjs?party-race');
  const settle = async () => { for (let i = 0; i < 40; i++) await new Promise(resolve => setImmediate(resolve)); };
  const run = ms => {
    for (const end = clock + ms; clock < end;) {
      clock += 50;
      const next = frame;
      frame = undefined;
      next?.(clock);
    }
  };
  const say = message => line.onmessage({ data: JSON.stringify(message) });
  const of = kind => sent.filter(({ t: type }) => type === kind);
  assert.equal(get('partyEntry').hidden, false, 'a friend’s link opens the party form');
  // (how solid the others are drawn)
  assert.equal(get('rivalLook').hidden, false);
  assert.equal(get('rivalShownValue').textContent, '40%');
  get('rivalShown').value = '0';
  get('rivalShown').dispatchEvent(new Event('input'));
  assert.equal(get('rivalShownValue').textContent, 'Hidden');
  assert.equal(localStorage.getItem('shoo-race-others'), '0');
  assert.equal(get('partyCode').value, 'ABC23');
  get('partyName').value = 'Mei';
  get('partyEntry').dispatchEvent(new Event('submit', { cancelable: true }));
  await settle();
  line.onopen();
  assert.equal(get('partyRoom').hidden, false);
  const players = [{ id: 1, name: 'Bo', here: true, busy: false }, { id: 2, name: 'Mei', here: true, busy: false }];
  say({ t: 'state', rev: 1, code: 'ABC23', host: 1, ai: 2, players, race: null });
  assert.match(get('partyNote').textContent, /Waiting for Bo to start/);
  assert.equal(get('partyGo').hidden, true);
  // (the chat and the slider fold away, one open at a time)
  const open = () => [get('partyEmotes').dataset.open, get('rivalLook').dataset.open];
  const tap = name => get(name).dispatchEvent(new Event('click'));
  tap('partyChat');
  assert.deepEqual(open(), ['true', 'false']);
  tap('partyLook');
  assert.deepEqual(open(), ['false', 'true']);
  tap('partyLook');
  assert.deepEqual(open(), ['false', 'false']);
  say({ t: 'pong', c: clock, s: clock + 50000 });

  const racer = (id, status = 'flying', k = 0, f = 0, score = 0, place = 1, bonus = 0) => ({ id, name: ['', 'Bo', 'Mei'][id] ?? `AI ${-id}`, status, k, f, score, place, bonus });
  const race = { id: 1, mode: 'pure', seed: 9, at: clock + 50000 + 4000, over: false, cutoff: 18000, hz: 10, racers: [1, 2, -1, -2].map(id => racer(id)) };
  say({ t: 'state', rev: 2, code: 'ABC23', host: 1, ai: 2, players, race });
  assert.equal(get('overlay').hidden, true, 'off we go');
  run(3950);
  assert.equal(of('pos').length, 0);
  run(5050);
  assert.match(get('target').textContent, /of 4$/);
  assert.ok(of('pos').length >= 40 && of('pos').length <= 60, String(of('pos').length));
  assert.deepEqual(Object.keys(of('pos')[0]), ['t', 'r', 'k', 'f', 'y', 'vy', 'w', 'stun', 'score']);
  assert.ok(of('aipos').length >= 4 && of('aipos').every(({ r, p }) => r === 1 && p.length === 2));
  say({ t: 'snap', r: 1, p: [[1, 580, 580, 300, 0, 0, 0, 20]] });
  run(100);

  // Bo finishes first; the time that's left is the server's; then it's over
  say({ t: 'state', rev: 3, code: 'ABC23', host: 1, ai: 2, players, race: { ...race, cutoff: 1200,
    racers: [racer(1, 'finished', 6400, 6400, 900), racer(2), racer(-1), racer(-2)] } });
  run(6000);
  assert.equal(get('raceTitle').textContent, 'Time’s up!');
  const quiet = of('pos').length;
  run(1000);
  assert.equal(of('pos').at(-1).k <= 1200 + 12, true);
  assert.ok(of('pos').length - quiet <= 10);
  assert.equal(rows.length, 4);
  say({ t: 'state', rev: 4, code: 'ABC23', host: 2, ai: 2, players, race: { ...race, over: true, cutoff: 1200,
    racers: [racer(1, 'finished', 6400, 6400, 900, 1), racer(-2, 'time', 1200, 1200, 80, 2), racer(2, 'time', 1200, 800, 50, 3), racer(-1, 'time', 1200, 700, 40, 4)] } });
  run(200);
  assert.equal(frame, undefined, 'the race is over');
  assert.equal(get('partyGo').hidden, false, 'the lead has passed to this phone');
  assert.equal(get('partyGo').textContent, 'Race again');
  assert.equal(localStorage.getItem('shoo-flights'), null);
  for (const key of ['shoo-best', 'shoo-best-gate', 'shoo-last-death']) assert.equal(localStorage.getItem(key), null, key);

  // (the card says what the server says, also about this phone and the computer's pigeons)
  assert.equal(get('raceTitle').textContent, 'Time’s up!');

  // (one Race: nothing to choose)
  say({ t: 'state', rev: 4, code: 'ABC23', host: 2, ai: 2, mode: 'pure', players, race: null });
  assert.equal(get('partyMode').hidden, true);
  assert.match(get('partyModeNote').textContent, /^First home wins/);

  // back in the lobby: the next race starts, the line drops, and it's another race by the time it's back
  const mid = { ...race, id: 5, seed: 12, at: clock + 54000 };
  say({ t: 'state', rev: 5, code: 'ABC23', host: 1, ai: 0, players, race: { ...mid, racers: [racer(1), racer(2)] } });
  run(6000);
  assert.equal(get('overlay').hidden, true);
  say({ t: 'state', rev: 9, code: 'ABC23', host: 1, ai: 0, players, race: { ...mid, id: 6, racers: [racer(1)] } });
  assert.equal(get('overlay').hidden, false, 'the old race is over for this phone too');
  assert.equal(get('partyRoom').hidden, false);
  const told = of('pos').length;
  run(1000);
  assert.equal(of('pos').length, told);

  // the back button, and a server that hasn't heard yet: not pulled in again
  say({ t: 'state', rev: 10, code: 'ABC23', host: 1, ai: 0, players, race: { ...mid, id: 7, at: clock + 54000, racers: [racer(1), racer(2)] } });
  assert.equal(get('overlay').hidden, true);
  get('back').dispatchEvent(new Event('click', { cancelable: true }));
  say({ t: 'state', rev: 11, code: 'ABC23', host: 1, ai: 0, players, race: { ...mid, id: 7, at: clock + 54000, racers: [racer(1), racer(2)] } });
  assert.equal(get('overlay').hidden, false);
  assert.deepEqual(of('quit').at(-1), { t: 'quit', r: 7 });

  // flying solo: the next race goes without this phone
  get('tabEndless').dispatchEvent(new Event('click'));
  get('play').dispatchEvent(new Event('click'));
  run(200);
  assert.equal(of('busy').at(-1).b, true);
  say({ t: 'state', rev: 5, code: 'ABC23', host: 2, ai: 2, players, race: { ...race, id: 8, at: clock + 54000 } });
  assert.deepEqual(of('quit').at(-1), { t: 'quit', r: 8 });
  assert.equal(get('raceTrack').hidden, true);

  // and a friend's link doesn't cut that flight off either
  location.hash = '#party=XYZ99';
  window.dispatchEvent(new Event('hashchange'));
  assert.equal(get('overlay').hidden, true);
  assert.equal(get('tabRace').dataset.invited, 'true');
  run(6000); // (it crashes)
  assert.equal(get('result').hidden, false);
  say({ t: 'state', rev: 13, code: 'ABC23', host: 2, ai: 0, players, race: { ...race, id: 9, at: clock + 54000, racers: [racer(1), racer(2)] } });
  assert.equal(get('overlay').hidden, true, 'this party’s race starts, with the invitation still waiting');
  run(5000);
  assert.equal(of('pos').at(-1).r, 9);
  get('back').dispatchEvent(new Event('click', { cancelable: true }));
  assert.equal(get('partyRoom').hidden, false);
  say({ t: 'state', rev: 14, code: 'ABC23', host: 2, ai: 2, players, race: null });
  for (let i = 0; i < 3; i++) get('partyAiMore').dispatchEvent(new Event('click'));
  assert.deepEqual(of('ai').map(({ n }) => n), [3, 4, 5], 'quick taps add up');
  assert.equal(get('partyAiCount').textContent, '5');
  get('tabRace').dispatchEvent(new Event('click'));
  assert.equal(get('partyEntry').hidden, false);
  assert.equal(get('partyCode').value, 'XYZ99');
});

test('with the tabs, the back button stops the flight or race and returns to the start screen, not the arcade', async t => {
  const { canvas, context } = mockRenderer(t);
  context.createLinearGradient = context.createRadialGradient = () => ({ addColorStop() {} });
  const { getElementById: get, events } = mockAppDocument(canvas);
  mockStorage(t);
  localStorage.setItem('shoo-muted', 'true');
  let clock = 1000;
  let frame;
  mockGlobals(t, {
    location: { search: '?seed=9' },
    matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    cancelAnimationFrame: () => { frame = undefined; },
    fetch: async () => { throw new TypeError('offline'); },
  });
  t.mock.method(performance, 'now', () => clock);
  t.mock.method(globalThis, 'setInterval', () => 0);
  t.mock.method(globalThis, 'clearInterval', () => {});
  t.mock.method(globalThis, 'setTimeout', () => 0);
  t.mock.method(globalThis, 'clearTimeout', () => {});
  await import('../games/shoo/public/app.mjs?back-button');
  events.closest = () => null;
  const click = name => get(name).dispatchEvent(new Event('click'));
  const run = ms => {
    for (const end = clock + ms; clock < end;) {
      clock += 50;
      const next = frame;
      frame = undefined;
      next?.(clock);
    }
  };
  const home = (why, tab) => {
    const press = new Event('click', { cancelable: true });
    get('back').dispatchEvent(press);
    assert.equal(press.defaultPrevented, true, why); // (the arcade link isn't followed)
    assert.equal(get('overlay').hidden, false, why);
    assert.equal(get('title').hidden, false, why);
    assert.equal(get('result').hidden, true, why);
    assert.equal(get('raceResult').hidden, true, why);
    assert.equal(get('raceTrack').hidden, true, why);
    assert.equal(get('raceCount').hidden, true, why);
    assert.equal(get('pause').hidden, true, why);
    assert.equal(get('flightNote').hidden, true, why);
    assert.equal('home' in get('hud').dataset, true, why);
    assert.equal(get('overlay').dataset.tab, tab, why);
    assert.equal(get('raceMenu').hidden, tab !== 'race', why);
    run(5000); // (nothing carries on behind the start screen)
    assert.equal(get('score').textContent, 0, why);
    assert.equal(get('overlay').hidden, false, why);
    assert.equal(get('result').hidden, true, why);
  };
  click('raceSolo');
  assert.equal('home' in get('hud').dataset, false);
  run(1000);
  home('during the 3-2-1', 'race');
  click('raceSolo');
  run(6000);
  home('mid-race', 'race');
  click('raceSolo');
  run(95000);
  assert.equal(get('raceResult').hidden, false);
  click('raceAgain');
  run(200);
  assert.equal(get('overlay').hidden, true);
  home('from a second race', 'race');
  click('tabEndless');
  click('play');
  run(200);
  assert.equal(get('overlay').hidden, true);
  home('mid-flight', 'endless');
  click('play');
  run(200);
  click('pause');
  home('while paused', 'endless');
  click('play');
  run(4000);
  assert.equal(get('result').hidden, false);
  home('from the result card', 'endless');
  click('play');
  run(200);
  assert.equal(get('pause').hidden, false, 'and Endless still starts');
});
