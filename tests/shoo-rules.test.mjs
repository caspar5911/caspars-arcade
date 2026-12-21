import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  autopilot, CEILING, CLOSE_POINTS, createPose, createReplay, createRun, launch, distanceAt, ENGINE_VERSION, FLAP_VY, FLOOR, GATE_REACH, GRAVITY, hitRadius,
  LOOKAHEAD, nextDishWithin, obstacle, obstacleAt, obstaclePose, obstacleX, PIGEON_X, PILOT_TICKS, RADIUS,
  replay, step, stepReplay, tap, TICK, TRAY_RETURN_POINTS, TRAY_RETURN_REACH,
} from '../games/shoo/public/engine.mjs';
import { slipperThreat, SLIPPER_WARNING_TIME } from '../games/shoo/public/render.mjs';

test('all three opening crumbs and the full first gate are safe at 63–67 tick cadences on 2,000 seeds', t => {
  for (let interval = 63; interval <= 67; interval++) {
    let collected = 0;
    let cleared = 0;
    for (let seed = 0; seed < 2000; seed++) {
      const run = createRun(seed);
      const gate = obstacleAt(seed, 0);
      const clearX = gate.x + Math.max(gate.top.x + gate.top.width, gate.bottom.x + gate.bottom.width) + RADIUS;
      for (let tick = 0; run.phase !== 'dead' && PIGEON_X + run.distance <= clearX; tick++) {
        if (tick % interval === 0) tap(run);
        step(run);
      }
      if (gate.items.slice(0, 3).every(item => run.collected.has(item.x))) collected++;
      if (run.phase === 'playing' && PIGEON_X + run.distance > clearX) cleared++;
    }
    t.diagnostic(`${interval} ticks: ${collected}/2000 collected all three, ${cleared}/2000 cleared gate one`);
    assert.equal(collected, 2000, `opening crumbs at ${interval} ticks`);
    assert.equal(cleared, 2000, `gate one at ${interval} ticks`);
  }
});

test('the HUD checks upcoming uncollected dishes at their column crossing', () => {
  const run = createRun(37);
  run.time = 4;
  run.gateIndex = 1;
  const gate = (time, type, props = {}) => {
    const x = PIGEON_X + distanceAt(time);
    return { x, time, items: [{ x, type, ...props }] };
  };
  const gates = [gate(4, 'wing'), gate(3.5, 'satay'), gate(4.25, 'fries'), gate(4.5, 'noodles', { key: 'dish' })];
  const gateAt = (seed, i) => {
    assert.equal(seed, 37);
    assert.ok(i >= 1 && i <= 3, `read outside the lookahead at gate ${i}`);
    return gates[i];
  };
  const snapshot = structuredClone(run);
  assert.equal(nextDishWithin(run, .49, gateAt), false);
  assert.equal(nextDishWithin(run, .5, gateAt), true);
  assert.deepEqual(run, snapshot);
  run.collected.add('dish');
  assert.equal(nextDishWithin(run, 100, gateAt), false);

  const offsetX = PIGEON_X + distanceAt(4.25);
  gates[3] = gate(4.5, 'wing', { x: offsetX });
  assert.equal(nextDishWithin(run, .24, gateAt), false);
  assert.equal(nextDishWithin(run, .26, gateAt), true);
  run.collected.add(offsetX);
  assert.equal(nextDishWithin(run, .5, gateAt), false);

  assert.equal(nextDishWithin(createRun(37), 3, obstacleAt), false);
  assert.equal(nextDishWithin(createRun(37), 5), true);
});

test('engine 7 preserves engine 6 obstacles and items across 50 seeds', () => {
  // Snapshot of complete gates from engine 6 at 845dabbf, in seed and gate order.
  const layouts = createHash('sha256');
  for (let seed = 0; seed < 50; seed++) {
    const gates = Array.from({ length: 120 }, (_, i) => obstacleAt(seed, i));
    layouts.update(JSON.stringify(gates));
  }
  assert.equal(layouts.digest('hex'), '0d53c997f73162e7d10f93eb017738a00bd67276cd717382e5b3bfef11c8d4e0');
});

test('shield gates are deterministic even after cache eviction and out-of-order reads', () => {
  assert.equal(ENGINE_VERSION, 10);
  const seed = 8675309;
  const snapshots = Array.from({ length: 180 }, (_, i) => obstacleAt(seed, i));
  assert.ok(snapshots.some(gate => gate.items.some(item => item.type === 'shield')));
  for (let i = 0; i < 17; i++) obstacleAt(i, 0);
  for (let i = snapshots.length - 1; i >= 0; i--) assert.deepEqual(obstacleAt(seed, i), snapshots[i]);
});

test('200 seeds leave 30–40 seconds between shield gates and keep each pickup clear', t => {
  const radius = hitRadius({ weight: 5 });
  const pose = createPose();
  let min = Infinity;
  let max = 0;
  let total = 0;
  let intervals = 0;
  for (let seed = 0; seed < 200; seed++) {
    let previous;
    let lastIndex = -2;
    for (let i = 0; ; i++) {
      const gate = obstacleAt(seed, i);
      if (gate.time > 180) break;
      const shields = gate.items.filter(item => item.type === 'shield');
      if (!shields.length) continue;
      assert.equal(shields.length, 1);
      const [shield] = shields;
      assert.ok(shield.x - radius - 7 >= PIGEON_X + distanceAt(15));
      assert.ok(i - lastIndex > 1);
      if (previous) {
        const spacing = gate.time - previous.time;
        assert.ok(spacing >= 30 && spacing <= 40, `seed ${seed}, gate ${i}: ${spacing} s`);
        min = Math.min(min, spacing);
        max = Math.max(max, spacing);
        total += spacing;
        intervals++;
      } else {
        assert.ok(gate.time <= 21);
      }
      for (const index of [i - 1, i, i + 1]) {
        const nearby = obstacleAt(seed, index);
        for (const object of [nearby.top, nearby.bottom]) {
          if (!object) continue;
          const actual = obstaclePose(object, gate.time, pose);
          for (const part of actual.parts) {
            const localX = shield.x - nearby.x - actual.x;
            const dx = Math.max(0, part.x - localX, localX - part.x - part.w);
            const dy = Math.max(0, part.y - shield.y, shield.y - part.y - part.h);
            assert.ok(Math.hypot(dx, dy) > radius, `seed ${seed}, gate ${i}: pickup clearance`);
          }
        }
      }
      previous = gate;
      lastIndex = i;
    }
    assert.ok(previous && previous.time >= 140, `seed ${seed} has a shield in the last 40 s`);
  }
  t.diagnostic(`${intervals} intervals, ${min.toFixed(2)}–${max.toFixed(2)} s, mean ${(total / intervals).toFixed(2)} s`);
});

const emptyGate = { x: 1000, items: [] };
const noObstacles = () => emptyGate;
const fanGate = { x: PIGEON_X + 100, top: obstacle('fan', -120, 240, 220, true), items: [] };

for (const cause of ['fan', 'slipper', 'floor']) {
  test(`a shield saves exactly once from a ${cause} hit and expires after 120 ticks`, () => {
    const run = createRun();
    tap(run);
    run.shield = 1;
    const gateAt = (_, index) => cause === 'fan' && index === 0 ? fanGate : emptyGate;
    const collide = () => {
      run.y = cause === 'fan' ? 215 : cause === 'floor' ? FLOOR - RADIUS : 300;
      run.vy = 0;
      if (cause === 'slipper') {
        const arrives = run.time + TICK;
        run.slippers[0] = { x: PIGEON_X + distanceAt(arrives), y: run.y, vx: 0, vy: 0, born: arrives, arrives };
      }
      step(run, gateAt);
    };
    collide();
    assert.equal(run.phase, 'playing');
    assert.equal(run.cause, null);
    assert.equal(run.shield, 0);
    assert.equal(run.shieldSaves, 1);
    assert.equal(run.vy, cause === 'fan' ? -.4 * FLAP_VY : .8 * FLAP_VY); // (down, away from a hanging fan)
    assert.equal(run.shieldUntilTick, 121);
    assert.deepEqual(run.pickups.map(item => item.type), ['shieldSaved']);
    if (cause === 'floor') assert.ok(run.y < FLOOR - RADIUS);
    if (cause === 'slipper') assert.equal(run.slippers.length, 0);
    for (let tick = 2; tick < 121; tick++) {
      collide();
      assert.equal(run.phase, 'playing', `tick ${tick}`);
      assert.ok(!run.pickups.some(item => item.type === 'shieldSaved'));
    }
    if (cause === 'slipper') assert.equal(run.slippers.length, 1);
    collide();
    assert.equal(run.time, 121 * TICK);
    assert.equal(run.phase, 'dead');
    assert.equal(run.cause, cause);
    assert.equal(run.shieldSaves, 1);
  });
}

test('the ceiling still stops the pigeon during invulnerability', () => {
  const run = createRun();
  tap(run);
  run.y = FLOOR - RADIUS;
  run.vy = 0;
  run.shield = 1;
  step(run, noObstacles);
  run.y = CEILING + RADIUS;
  step(run, noObstacles);
  assert.equal(run.y, CEILING + RADIUS);
  assert.equal(run.vy, 0);
  assert.equal(run.phase, 'playing');
});

test('a second helmet gives 25 points and preserves the held shield', () => {
  const run = createRun();
  const items = [
    { x: PIGEON_X, y: run.y, type: 'shield', key: 'first' },
    { x: PIGEON_X + 50, y: run.y, type: 'shield', key: 'second' },
  ];
  const gateAt = (_, index) => index === 0 ? { x: PIGEON_X, items } : emptyGate;
  tap(run);
  run.vy = 0;
  step(run, gateAt);
  assert.equal(run.shield, 1);
  assert.deepEqual(run.pickups.map(item => item.type), ['shield']);
  assert.equal(run.itemPoints, 0);
  run.distance = 50;
  step(run, gateAt);
  assert.equal(run.shield, 1);
  assert.deepEqual(run.pickups.map(item => item.type), ['shield', 'shieldBonus']);
  assert.equal(run.itemPoints, 25);
  assert.equal(run.score, 26);
  step(run, gateAt);
  assert.equal(run.itemPoints, 25);
  assert.equal(run.pickups.length, 0);
});

function stepAtHeight(run, y, gateAt = noObstacles, vy = 0) {
  run.y = y - vy * TICK;
  run.vy = vy - GRAVITY * (1 + .05 * run.weight) * TICK;
  step(run, gateAt);
}

test('close calls and fries share a capped multiplier and either protects the combo at a gate', () => {
  const run = createRun(9);
  launch(run);
  const gates = [200, 550, 900, 1250, 1600, 1950, 2300].map(x => ({ x, items: [] }));
  for (const gate of [gates[0], gates[2], gates[3], gates[4]]) {
    gate.top = obstacle('lamp', -15, 50, 220, true);
  }
  const fries = { type: 'fries', x: gates[1].x, y: 325, key: 'test-fries' };
  gates[1].items.push(fries);
  const gateAt = (_, index) => gates[index];
  const move = (x, y) => {
    run.distance = x - PIGEON_X - (distanceAt(run.time + TICK) - distanceAt(run.time));
    stepAtHeight(run, y, gateAt);
  };
  const skim = (index, multiplier) => {
    const { x } = gates[index];
    move(x, 220 + hitRadius(run) + 8);
    assert.equal(run.pickups.length, 0);
    move(x + 100, 325);
    assert.deepEqual(run.pickups.map(({ type, points, multiplier }) => [type, points, multiplier]),
      [['close', CLOSE_POINTS * multiplier, multiplier]]);
    move(x + GATE_REACH + 1, 325);
    assert.equal(run.gateIndex, index + 1);
    assert.equal(run.pickups.length, 0, 'a close call protects the combo at this gate');
  };

  skim(0, 1);
  move(fries.x, fries.y);
  assert.deepEqual(run.pickups, [{ ...fries, points: 30, multiplier: 2 }]);
  move(gates[1].x + GATE_REACH + 1, 325);
  assert.equal(run.combo, 2, 'fries also protect the combo');
  skim(2, 3);
  skim(3, 3);
  assert.equal(run.combo, 4);
  assert.equal(run.bestCombo, 4);
  assert.equal(run.nearMisses, 3);
  move(gates[4].x + GATE_REACH + 1, 325);
  assert.deepEqual(run.pickups.map(({ type }) => type), ['comboBroken']);
  assert.equal(run.combo, 0);
  assert.equal(run.bestCombo, 4);
});

test('the second close call scores 16 points', () => {
  const run = createRun(9);
  launch(run);
  run.closePending = 3;
  stepAtHeight(run, 325);
  assert.deepEqual(run.pickups.map(({ points, multiplier }) => [points, multiplier]), [[8, 1], [16, 2]]);
  assert.equal(run.nearMisses, 2);
  assert.equal(run.bestCombo, 2);
});

function steal(run) {
  const x = PIGEON_X + distanceAt(run.time + TICK);
  const item = { x, y: 380, type: 'wing', key: run.heists };
  stepAtHeight(run, 350, (_, i) => i === run.gateIndex ? { x, items: [item] } : emptyGate);
  assert.ok(run.pickups.some(item => item.type === 'heist'));
}

function assertNear(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `expected ${expected}, got ${actual}`);
}

for (const [heat, count, spacing, duration] of [[1, 2, 1.8, 4], [2, 3, 1.8, 5.5], [3, 4, 1.4, 6.1]]) {
  test(`heat ${heat} resets the chase to ${count} throws spaced ${spacing} seconds apart`, () => {
    const run = createRun();
    tap(run);
    for (let i = 1; i <= heat; i++) {
      steal(run);
      assert.equal(run.heat, i);
      assert.equal(run.wanted, run.wantedDuration);
      if (i === heat) break;
      for (let tick = 0; tick < 48; tick++) stepAtHeight(run, 250);
      assert.ok(run.thrower, 'the next steal interrupts a wind-up');
      assert.equal(run.throws, 0);
    }
    const stolenAt = run.time;
    assertNear(run.wantedDuration, duration);
    const windups = [];
    const throws = [];
    const rewards = [];
    for (let tick = 0; tick < 8 / TICK; tick++) {
      const thrower = run.thrower;
      const scheduled = run.nextThrow;
      const launching = scheduled !== null && Math.abs(run.time + TICK - scheduled) < TICK / 2;
      stepAtHeight(run, launching ? 350 : 250);
      if (run.thrower !== thrower) windups.push(run.time);
      if (run.throws > throws.length) {
        assertNear(run.time, scheduled);
        assert.ok(run.wanted > 0);
        throws.push(run.time);
      }
      rewards.push(...run.pickups.map(item => item.type));
    }
    assert.equal(run.phase, 'playing');
    assert.equal(run.wanted, 0);
    assert.equal(run.nextThrow, null);
    assert.equal(run.slippers.length, 0);
    assert.equal(throws.length, count);
    assert.equal(windups.length, count);
    assertNear(throws[0] - stolenAt, .8);
    for (let i = 0; i < count; i++) {
      assertNear(throws[i] - windups[i], .6);
      if (i > 0) assertNear(throws[i] - throws[i - 1], spacing);
    }
    assert.equal(rewards.filter(type => type === 'trickShot').length, count);
    assert.deepEqual(rewards.filter(type => type.startsWith('escape')), ['escapeBonus', 'escape']);
  });
}

test('slippers aim at the current height, cross in 1.1 s, and miss 40 units above or below', () => {
  for (const offset of [0, -40, 40]) {
    const run = createRun();
    tap(run);
    // Launch before Rush and cross during it to exercise the change in scroll speed.
    run.time = 24;
    run.distance = distanceAt(run.time);
    steal(run);
    for (let tick = 0; tick < Math.round(.8 / TICK); tick++) stepAtHeight(run, 350, noObstacles, -300);
    assert.equal(run.throws, 1);
    const [shoe] = run.slippers;
    const thrownAt = run.time;
    assertNear(shoe.x - (run.distance + PIGEON_X), -85);
    assert.equal(shoe.y, FLOOR - 14);
    assert.equal(SLIPPER_WARNING_TIME, 1.1);
    assertNear(slipperThreat(shoe, thrownAt).time, 1.1);
    assertNear(slipperThreat(shoe, thrownAt).y, 350);
    for (let tick = 1; tick <= Math.round(1.1 / TICK); tick++) {
      assert.ok(shoe.x < run.distance + PIGEON_X);
      stepAtHeight(run, 350 + offset);
    }
    assertNear(run.time - thrownAt, 1.1);
    assertNear(shoe.x, run.distance + PIGEON_X);
    assertNear(shoe.y, 350);
    assert.equal(run.cause, offset === 0 ? 'slipper' : null);
    if (offset) {
      for (let tick = 0; tick < 60; tick++) stepAtHeight(run, 350 + offset);
      assert.equal(run.cause, null);
    }
  }
});

test('a charged pigeon skimming within 45 px returns a tray once and flies one unit lighter', () => {
  assert.equal(TRAY_RETURN_REACH, 45);
  assert.equal(TRAY_RETURN_POINTS, 40);
  const run = createRun();
  launch(run);
  run.weight = 2;
  const x = PIGEON_X + distanceAt(TICK);
  const bottom = obstacle('tray', 0, 70, 420, false);
  const gateAt = (_, i) => i === 0 ? { x, bottom, items: [] } : emptyGate;
  stepAtHeight(run, bottom.edge - hitRadius(run) - TRAY_RETURN_REACH, gateAt);
  assert.deepEqual(run.pickups, [{ type: 'trayReturn', x, y: bottom.edge, points: 40 }]);
  assert.equal(run.weight, 1);
  assert.equal(run.score, 40);
  assert.equal(run.trayReturns, 1);
  stepAtHeight(run, bottom.edge - hitRadius(run) - 20, gateAt);
  assert.deepEqual(run.pickups, []);
  assert.equal(run.weight, 1);
  assert.equal(run.score, 40);
  assert.equal(run.trayReturns, 1);
});

test('empty bellies, high passes, passes outside the stand, and collisions cannot return a tray', () => {
  for (const [weight, clearance, offset, cause] of [[.5, 20, 0, null], [1, 46, 0, null], [1, 20, 1, null], [1, -.1, 0, 'tray']]) {
    const run = createRun();
    launch(run);
    run.weight = weight;
    const x = PIGEON_X + distanceAt(TICK);
    const bottom = obstacle('tray', offset, 70, 420, false);
    stepAtHeight(run, bottom.edge - hitRadius(run) - clearance,
      (_, i) => i === 0 ? { x, bottom, items: [] } : emptyGate);
    assert.equal(run.cause, cause);
    assert.equal(run.weight, weight);
    assert.equal(run.itemPoints, 0);
    assert.equal(run.trayReturns, 0);
    assert.deepEqual(run.pickups, []);
  }
});

test('the same skim can steal food from a tray and return it', () => {
  const run = createRun();
  launch(run);
  const x = PIGEON_X + distanceAt(TICK);
  const bottom = obstacle('tray', -30, 60, 420, false);
  const wing = { x, type: 'wing', y: bottom.edge, key: 'heist-0' };
  stepAtHeight(run, bottom.edge - hitRadius(run) - 20,
    (_, i) => i === 0 ? { x, bottom, items: [wing] } : emptyGate);
  assert.deepEqual(run.pickups.map(item => item.type), ['heist', 'trayReturn']);
  assert.equal(run.heists, 1);
  assert.equal(run.trayReturns, 1);
  assert.equal(run.weight, 0);
});

test('engine 10 rejects every nonempty drop stream and malformed drop fields', () => {
  assert.equal(ENGINE_VERSION, 10);
  for (const drops of [[0], [611], [5, 3], [1.5], [-1], [Infinity], null, '']) {
    assert.equal(createReplay(1, [], drops), null);
  }
  assert.ok(createReplay(1, [], []));
});

test('a recorded steal and slipper throw replay deterministically with taps alone', () => {
  const seed = 1;
  const taps = [0, 72, 138, 198, 264, 330, 396, 426, 516, 528, 582, 660, 690];
  const flight = createReplay(seed, taps, []);
  while (stepReplay(flight)) { /* Play the recorded inputs through the chase. */ }
  assert.equal(flight.run.heists, 1);
  assert.equal(flight.run.throws, 1);
  assert.equal(flight.run.trayReturns, 0);
  assert.equal(flight.run.phase, 'dead');
  // The engine 8 drop missed and the taps do not reach a tray, so the score stays 125.
  assert.equal(flight.run.score, 125);
  assert.equal(replay(seed, taps), flight.run.score);
});

// Use the same visibility and decision interval as the live game's traversal test.
const leftEdge = (gate, time = 0) => gate.x + Math.min(
  gate.top ? obstacleX(gate.top, time) : Infinity, gate.bottom ? obstacleX(gate.bottom, time) : Infinity);

function fly(run, seconds, inspect = () => {}) {
  tap(run);
  for (let i = 0; i < seconds / TICK; i++) {
    const visible = (seed, index) => {
      const gate = obstacleAt(seed, index);
      return leftEdge(gate, run.time) <= run.distance + PIGEON_X + LOOKAHEAD ? gate : undefined;
    };
    if (i % PILOT_TICKS === 0 && autopilot(run, visible, 0, { avoidFood: true })) {
      inspect(i);
      tap(run);
    }
    step(run);
    assert.equal(run.phase, 'playing', `seed ${run.seed} hit ${run.cause} at ${run.time.toFixed(3)} s, gate ${run.gateIndex}`);
  }
}

test('autopilot traverses the opening and 60 seconds on 12 seeds without needing a save', () => {
  for (let seed = 0; seed < 12; seed++) {
    const run = createRun(seed);
    fly(run, 60);
    assert.equal(run.shieldSaves, 0);
  }
});

test('a recorded flight that collects and spends a shield replays to the same score twice', () => {
  const seed = 285;
  const run = createRun(seed);
  const taps = [0]; // (the opening flap: engine 8 replays launch without one)
  fly(run, 17.75, tick => taps.push(tick));
  assert.equal(run.shield, 1);
  while (run.phase === 'playing') step(run);
  assert.equal(run.shieldSaves, 1);
  assert.equal(replay(seed, taps, []), run.score);
  assert.equal(replay(seed, taps, []), run.score);
});

test('the replay launches without a flap: the first tap is the first flap, and tap 0 matches the old start', () => {
  const run = createRun(5);
  assert.equal(launch(run), true);
  assert.equal(run.phase, 'playing');
  assert.equal(run.vy, 0);
  step(run);
  assert.ok(run.vy > 0, 'the pigeon glides down until the player taps');
  const flight = createReplay(5, []);
  assert.equal(flight.run.vy, 0);
  const flapped = createRun(5);
  tap(flapped);
  const replayed = createReplay(5, [0]);
  stepReplay(replayed);
  step(flapped);
  assert.equal(replayed.run.y, flapped.y);
  assert.equal(replayed.run.vy, flapped.vy);
});
