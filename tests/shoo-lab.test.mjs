import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autopilot, CEILING, createPose, createRun, distanceAt, ENGINE_VERSION, FLAP_VY, FLOOR, hitRadius,
  LOOKAHEAD, obstacle, obstacleAt, obstaclePose, obstacleX, PIGEON_X, PILOT_TICKS, RADIUS,
  replay, step, tap, TICK,
} from '../games/shoo-lab/public/engine.mjs';

test('shield gates are deterministic even after cache eviction and out-of-order reads', () => {
  assert.equal(ENGINE_VERSION, 6);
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
        run.slippers[0] = { x: PIGEON_X + distanceAt(run.time + TICK), y: run.y, vx: 0, vy: 0, born: run.time + TICK };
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
  const seed = 30;
  const run = createRun(seed);
  const taps = [];
  fly(run, 17.25, tick => taps.push(tick));
  assert.equal(run.shield, 1);
  while (run.phase === 'playing') step(run);
  assert.equal(run.shieldSaves, 1);
  assert.equal(replay(seed, taps, []), run.score);
  assert.equal(replay(seed, taps, []), run.score);
});
