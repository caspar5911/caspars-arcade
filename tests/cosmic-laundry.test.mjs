import assert from 'node:assert/strict';
import test from 'node:test';
import { createRun, chooseUpgrade, step } from '../games/cosmic-laundry/public/engine.mjs';

const fireUp = { x: 0, y: -1 };

function playScript(options, interact = true) {
  const run = createRun(options);
  for (let i = 0; i < 1500 && !run.ended; i++) {
    const target = run.enemies.reduce((nearest, e) => !nearest || e.distance < nearest.distance ? e : nearest, null);
    const fire = target ? { x: target.x, y: target.y } : fireUp;
    step(run, {
      fire,
      drag: interact && i % 102 < 10 ? 3 : 0,
      flick: interact && i % 102 === 10 ? 1 : 0,
    });
    if (run.offer) chooseUpgrade(run, run.offer[0]);
  }
  return run;
}

test('seeded physics and upgrade draws replay identical inputs', () => {
  assert.deepEqual(playScript({ seed: 29 }), playScript({ seed: 29 }));
  assert.notEqual(playScript({ seed: 29 }).rng, playScript({ seed: 30 }).rng);
  assert.deepEqual(playScript({ auto: true }), playScript({ auto: true }, false));
});

test('the third parasite to reach the core ends the run', () => {
  const run = createRun();
  while (run.breaches < 2 && run.tick < 1100) step(run);
  assert.equal(run.breaches, 2);
  assert.equal(run.ended, null);
  while (!run.ended && run.tick < 1100) step(run);
  assert.equal(run.breaches, 3);
  assert.equal(run.score, 0);
  assert.equal(run.ended, 'overload');
  const tick = run.tick;
  step(run, { fire: fireUp });
  assert.equal(run.tick, tick);
  assert.equal(run.planets.length, 0);
});

test('an aimed shot scores, fire is throttled, and a scripted player reaches an upgrade', () => {
  const run = createRun();
  for (let i = 0; i < 20; i++) step(run, { fire: fireUp });
  assert.equal(run.shots, 1);
  assert.equal(run.score, 1);
  step(run, { fire: fireUp });
  assert.equal(run.shots, 2);

  const scripted = playScript({ seed: 381337 });
  assert.ok(scripted.score >= 12);
  assert.equal(scripted.ended, null);
  assert.ok(scripted.levels.some(level => level >= 1));

  const quiet = createRun();
  quiet.nextSpawn = Infinity;
  while (quiet.tick < 1200) step(quiet);
  assert.equal(new Set(quiet.offer).size, 3);
  const tick = quiet.tick;
  step(quiet, { fire: fireUp });
  assert.equal(quiet.tick, tick);
  assert.equal(chooseUpgrade(quiet, -1), false);
  const selected = quiet.offer[0];
  assert.equal(chooseUpgrade(quiet, selected), true);
  assert.equal(quiet.levels[selected], 1);
});

test('spin redirects a wall bank and a flick reverses the drum and flings the shot', () => {
  const still = createRun();
  const moving = createRun();
  still.nextSpawn = moving.nextSpawn = Infinity;
  for (let i = 0; i < 24; i++) {
    const fire = i === 0 ? fireUp : null;
    step(still, { fire });
    step(moving, { fire, drag: 3.2 });
  }
  assert.equal(moving.planets[0].bounces, 1);
  assert.ok(Math.abs(still.planets[0].vx) < 1e-10);
  assert.ok(moving.planets[0].vx > 1);
  const vx = moving.planets[0].vx;
  step(moving, { flick: 1 });
  assert.ok(moving.spin < 0);
  assert.ok(moving.planets[0].vx < vx);
  assert.equal(moving.events.some(event => event.type === 'flick'), true);
});

test('the boss appears at 90 seconds and its outer weak spot rewards a bank', () => {
  const run = createRun();
  run.nextSpawn = Infinity;
  while (run.tick < 90 * 60) {
    step(run);
    if (run.offer) chooseUpgrade(run, run.offer[0]);
  }
  const boss = run.enemies[0];
  assert.equal(boss.type, 'boss');
  step(run, { fire: fireUp });
  for (let i = 0; i < 35; i++) step(run);
  assert.equal(boss.hp, 9);

  // Fire just before the boss arrives so the shot banks into its outward face.
  const bank = createRun();
  bank.nextSpawn = bank.nextOffer = Infinity;
  bank.tick = 90 * 60 - 23;
  step(bank, { fire: fireUp });
  for (let i = 0; i < 30; i++) step(bank);
  assert.equal(bank.enemies[0].hp, 8);
});
