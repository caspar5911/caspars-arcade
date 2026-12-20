import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FIRST_OFFER_TICKS, LENGTH, OFFER_TICKS, PARTS, RUN_TICKS, START_X, STEP,
  attach, chunkAt, createRun, groundAt, restart, step,
} from '../games/tiny-convoy/public/engine.mjs';

function drive(run, ticks, throttle = 1) {
  for (let i = 0; i < ticks; i++) step(run, throttle);
}

test('seed and fixed-tick inputs reproduce terrain, offers, and bodies at different render rates', () => {
  function replay(hz, seed) {
    const run = createRun(seed);
    let accumulator = 0;
    let ticks = 0;
    for (let frame = 0; frame < hz * 54; frame++) {
      accumulator += 1 / hz;
      while (accumulator + 1e-10 >= STEP) {
        accumulator -= STEP;
        step(run, ticks % 1500 < 1440 ? 1 : -1, ticks % 600 === 0);
        ticks++;
        if (run.wreck) restart(run);
        if (run.offer) assert.equal(attach(run, run.offer[0]), true);
      }
    }
    return run;
  }
  assert.deepEqual(replay(30, 79), replay(144, 79));
  assert.notDeepEqual(chunkAt(createRun(79), 2).heights, chunkAt(createRun(80), 2).heights);
});

test('the opening ramp launches before five seconds and offers arrive at 8 and 23 seconds', () => {
  const run = createRun(3);
  let launchTick;
  for (let i = 0; i < FIRST_OFFER_TICKS - 1; i++) {
    step(run, 1);
    assert.equal(run.wreck, false);
    if (run.event?.type === 'air') launchTick ??= run.tick;
  }
  assert.ok(launchTick && launchTick < 5 / STEP);
  assert.ok(run.stuntMetres >= 2);
  assert.equal(run.distance, run.courseMetres + run.stuntMetres);
  assert.equal(run.offer, null);
  step(run, 1);
  assert.equal(run.tick * STEP, 8);
  assert.equal(run.offer.length, 2);
  assert.notEqual(...run.offer);
  const frozen = { ...run.car };
  step(run, -1);
  assert.deepEqual(run.car, frozen);
  assert.equal(run.tick, FIRST_OFFER_TICKS);
  assert.equal(attach(run, 'bogus'), false);
  const first = run.offer[0];
  assert.equal(attach(run, first), true);
  assert.equal(attach(run, first), false);
  assert.ok(run.checkpoint > START_X);
  drive(run, OFFER_TICKS);
  assert.equal(run.tick * STEP, 23);
  assert.ok(run.car.x > 120);
  assert.ok(!run.offer.includes(first));
  const second = run.offer[1];
  assert.equal(attach(run, second), true);
  assert.deepEqual(run.parts, [first, second]);
});

test('each attachment changes the moving rig in the first half second', () => {
  for (const part of Object.keys(PARTS)) {
    const run = createRun(3);
    drive(run, FIRST_OFFER_TICKS);
    const baseline = structuredClone(run);
    baseline.offer = null;
    run.offer = [part];
    assert.equal(attach(run, part), true);
    let changed = false;
    for (let i = 0; i < 60; i++) {
      step(run, 1);
      step(baseline, 1);
      const { x, y, angle } = run.car;
      changed ||= Math.abs(x - baseline.car.x) > 0.12 ||
        Math.abs(y - baseline.car.y) > 0.08 || Math.abs(angle - baseline.car.angle) > 0.11;
    }
    assert.ok(changed, part);
  }
});

test('braking in flight can land a flip and bank bonus metres', () => {
  const run = createRun(3);
  drive(run, FIRST_OFFER_TICKS);
  run.offer = ['balloon'];
  attach(run, 'balloon');
  for (let i = 0; i < 240 && (run.car.x < 53 || !run.airTicks); i++) step(run, 1);
  assert.ok(run.car.x >= 53 && run.airTicks);
  const before = run.stuntMetres;
  drive(run, 48, -1);
  for (let i = 0; i < 120 && !run.event?.flips && !run.wreck; i++) step(run, 1);
  assert.equal(run.wreck, false);
  assert.equal(run.event?.flips, 1);
  assert.ok(run.event.bonus >= 10);
  assert.equal(run.stuntMetres, before + run.event.bonus);
  assert.equal(run.distance, run.courseMetres + run.stuntMetres);
});

test('chassis roof contact crashes, then the checkpoint restores a drivable stack', () => {
  const run = createRun(4);
  drive(run, FIRST_OFFER_TICKS);
  attach(run, run.offer[0]);
  restart(run);
  run.car.angle = -2;
  run.car.y = -0.71;
  step(run, 0);
  assert.equal(run.event.type, 'crash');
  assert.equal(run.event.reason, 'roof');
  const distance = run.distance;
  restart(run);
  assert.equal(run.car.x, run.checkpoint);
  assert.equal(run.distance, distance);
  assert.equal(run.parts.length, 1);
  drive(run, 120);
  assert.ok(run.car.x > run.checkpoint + 2);
});

test('a fast driver head strike ends the drive at a low ceiling', () => {
  const run = createRun(11);
  const x = 7 * LENGTH;
  const roof = chunkAt(run, 7);
  assert.equal(roof.kind, 'roof');
  Object.assign(run.car, { x: x + 17, y: roof.ceiling + 0.97, vy: -17, vx: 20 });
  step(run, 1);
  assert.equal(run.event.type, 'crash');
  assert.equal(run.event.reason, 'head');
});

test('the course has a real gap and a load-sensitive see-saw', () => {
  const run = createRun(1);
  assert.equal(groundAt(run, LENGTH + 16, {}), false);
  assert.equal(groundAt(run, 6 * LENGTH + 22, {}), false);
  assert.ok(Math.max(...chunkAt(run, 2).heights) - Math.min(...chunkAt(run, 2).heights) > 3);
  const bridge = chunkAt(run, 8);
  assert.equal(bridge.kind, 'seesaw');
  Object.assign(run.car, { x: 8 * LENGTH + 18, vx: 3 });
  drive(run, 30);
  assert.ok(Math.abs(bridge.angle) > 0.02);
  assert.equal(groundAt(run, 8 * LENGTH + 22, {}, false), false);
});

test('brake slows forward motion, reverse backs up, and a driving run finishes', () => {
  const run = createRun(79);
  drive(run, 155);
  assert.ok(run.car.vx > 4.5);
  drive(run, 195, -1);
  assert.ok(run.car.vx < -1);
  const long = createRun(79);
  let ticks = 0;
  while (!long.finished && ticks++ < RUN_TICKS * 2) {
    step(long, 1);
    if (long.offer) attach(long, long.offer[0]);
    if (long.wreck) restart(long);
  }
  assert.equal(long.tick, RUN_TICKS);
  assert.equal(long.finished, true);
  assert.ok(long.distance > 280);
});
