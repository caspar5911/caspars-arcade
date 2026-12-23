import test from 'node:test';
import assert from 'node:assert/strict';
import { autopilot, createRun, distanceAt, FLOOR, hitRadius, launch, obstacleAt, PIGEON_X, PILOT_TICKS, step, tap, TICK } from '../games/shoo/public/engine.mjs';
import {
  BOTS, compareRacers, createBot, createRacer, FINISH_GATE, flap, GRACE_TIME, progress, raceCourse, raceOver, SAFE_TIME,
  PRACTICE_BOTS, sharedLuck, standings, startRacer, stepBot, stepRacer, STUN_TIME,
} from '../games/shoo/public/race.mjs';

function lcg(seed) {
  return () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
}

test('a race flight is the solo flight, tick for tick, until the first crash', () => {
  for (const seed of [1, 9, 37, 2026]) {
    const racer = createRacer(raceCourse(seed));
    startRacer(racer);
    const solo = createRun(seed);
    launch(solo);
    tap(solo);
    for (let tick = 0; tick < 30 / TICK && solo.phase === 'playing'; tick++) {
      if (tick % PILOT_TICKS === 0 && autopilot(solo)) { tap(solo); flap(racer); }
      step(solo);
      stepRacer(racer);
      for (const key of ['y', 'vy', 'distance', 'score', 'weight', 'heat', 'shield', 'combo', 'gateIndex', 'phase']) {
        assert.equal(racer.run[key], solo[key], `${key} at tick ${tick}, seed ${seed}`);
      }
    }
    assert.ok(racer.run.time > 20);
  }
});

test('racers keep their own food: what one takes is still there for another', () => {
  const course = raceCourse(9);
  const [a, b] = [createRacer(course), createRacer(course)];
  startRacer(a);
  startRacer(b);
  for (let i = 0; i < 5 / TICK && a.run.collected.size === 0; i++) {
    if (a.run.phase === 'playing' && i % PILOT_TICKS === 0 && autopilot(a.run, course.gateAt)) flap(a);
    stepRacer(a);
  }
  assert.ok(a.run.collected.size > 0);
  assert.equal(b.run.collected.size, 0);
  assert.equal(course.gateAt(9, 0).items, obstacleAt(9, 0).items, 'the shared course is never changed');
});

test('a crash costs the stun, then the flight goes on from the same spot, safe for a moment', () => {
  const racer = createRacer(raceCourse(5));
  startRacer(racer);
  while (racer.run.phase === 'playing') stepRacer(racer); // (no taps: down it goes)
  assert.equal(racer.crashes, 1);
  const { distance, score } = racer.run;
  assert.equal(flap(racer), false, 'no flapping while stunned');
  let stunned = 0;
  while (racer.run.phase === 'dead') {
    stepRacer(racer);
    stunned++;
    assert.equal(racer.run.distance, distance);
  }
  assert.equal(stunned, Math.round(STUN_TIME / TICK));
  assert.equal(racer.run.score, score);
  assert.ok(racer.run.y < FLOOR - hitRadius(racer.run) - 50);
  // Nothing can hit it during the safe time, even falling onto the floor.
  for (let i = 0; i < Math.round(SAFE_TIME / TICK) - 1; i++) {
    stepRacer(racer);
    assert.equal(racer.run.phase, 'playing');
  }
  assert.ok(Math.abs(racer.run.distance - distanceAt(racer.run.time)) < 1e-6);
});

test('a crash ends the chase, so no slipper is waiting after it', () => {
  const racer = createRacer(raceCourse(5));
  startRacer(racer);
  for (let i = 0; i < 20; i++) stepRacer(racer);
  Object.assign(racer.run, {
    phase: 'dead', cause: 'slipper', heat: 2, wanted: 3, wantedUntilTick: 999, nextThrow: racer.run.time + .2, throwsLeft: 2,
    thrower: { x: 0, release: 1 }, slippers: [{ x: 1, y: 1, arrives: 1 }], combo: 4, weight: 3,
  });
  const points = racer.run.itemPoints;
  while (racer.run.phase === 'dead') stepRacer(racer);
  stepRacer(racer);
  const { run } = racer;
  assert.deepEqual([run.heat, run.wanted, run.nextThrow, run.slippers.length, run.thrower, run.combo], [0, 0, null, 0, null, 0]);
  assert.equal(run.weight, 3, 'the belly stays');
  assert.equal(run.itemPoints, points, 'and there is no escape bonus for crashing');
});

test('the finish line is just past gate 50, with nothing after it', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const course = raceCourse(seed);
    const last = course.gateAt(seed, FINISH_GATE - 1);
    assert.equal(last, obstacleAt(seed, FINISH_GATE - 1));
    for (const prop of [last.top, last.bottom]) if (prop) assert.ok(last.x + prop.x + prop.width + 12 < course.finishX);
    const after = course.gateAt(seed, FINISH_GATE);
    assert.ok(after.x > last.x && !after.top && !after.bottom && !after.items.length);
  }
  const racer = createRacer(raceCourse(3));
  startRacer(racer);
  let before = 0;
  while (racer.finished === null) {
    before = racer.run.distance;
    racer.run.shieldUntilTick = Infinity;
    stepRacer(racer);
  }
  assert.ok(before + PIGEON_X <= racer.course.finishX && racer.run.distance + PIGEON_X > racer.course.finishX);
  assert.equal(progress(racer), 1);
  const { finished } = racer;
  stepRacer(racer);
  assert.equal(racer.finished, finished);
  assert.equal(flap(racer), false);
});

test('places: time first, then distance, with score deciding level pigeons', () => {
  const racer = (name, finished, distance, score) => ({ name, finished, run: { distance, score } });
  const list = [racer('far', null, 900, 1), racer('late', 6000, 0, 999), racer('level-low', 5000, 0, 10),
    racer('level-high', 5000, 0, 20), racer('near', null, 100, 999), racer('far-rich', null, 900, 5), racer('twin', 5000, 0, 20)];
  assert.deepEqual(standings(list).map(({ racer: r, place }) => [r.name, place]), [
    ['level-high', 1], ['twin', 1], ['level-low', 3], ['late', 4], ['far-rich', 5], ['far', 6], ['near', 7]]);
  assert.equal(compareRacers(list[3], list[6]), 0);
});

test('the race ends when all are home, 15 s after the first, or at the limit', () => {
  const at = finished => ({ finished });
  assert.equal(raceOver([at(5000), at(5100)], 5100), true);
  assert.equal(raceOver([at(5000), at(null)], 5000 + GRACE_TIME / TICK - 1), false);
  assert.equal(raceOver([at(5000), at(null)], 5000 + GRACE_TIME / TICK), true);
  assert.equal(raceOver([at(null), at(null)], 149 / TICK), false);
  assert.equal(raceOver([at(null), at(null)], 150 / TICK), true);
});

test('the practice bots always get home, crashes and all', t => {
  let crashes = 0;
  for (let seed = 1; seed <= 8; seed++) {
    BOTS.slice(0, PRACTICE_BOTS).forEach((config, i) => {
      const bot = createBot(raceCourse(seed), config, i, lcg(seed * 31 + i));
      startRacer(bot);
      while (bot.finished === null && bot.ticks < 150 / TICK) stepBot(bot);
      assert.ok(bot.finished !== null, `${config.name} on seed ${seed} got to gate ${bot.run.gateIndex}`);
      crashes += bot.crashes;
      if (seed <= 4) t.diagnostic(`seed ${seed} ${config.name}: ${(bot.finished * TICK).toFixed(1)} s, ${bot.crashes} crashes, score ${bot.run.score}, belly ${bot.run.weight}`);
    });
  }
  assert.ok(crashes > 0);
});

test('the computer flies the same race on every phone, however unevenly that phone runs', () => {
  const course = raceCourse(77);
  const result = () => BOTS.map((config, i) => {
    const bot = createBot(course, config, i, sharedLuck(77, i));
    startRacer(bot);
    while (bot.finished === null) stepBot(bot);
    return [bot.finished, bot.crashes, bot.run.score, bot.run.y];
  });
  const first = result();
  assert.deepEqual(result(), first);
  assert.equal(BOTS.length, 10, 'as many as the server allows');
  assert.ok(new Set(first.map(String)).size > 5, 'each with its own luck');
  assert.ok(first.every(([ticks]) => ticks * TICK < 75), String(first.map(([ticks]) => (ticks * TICK).toFixed(0))));
});
