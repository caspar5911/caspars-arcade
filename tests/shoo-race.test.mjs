import test from 'node:test';
import assert from 'node:assert/strict';
import { autopilot, createRun, distanceAt, FLOOR, hitRadius, launch, obstacleAt, PIGEON_X, PILOT_TICKS, step, tap, TICK } from '../games/shoo/public/engine.mjs';
import {
  BOTS, createBot, createRacer, FINISH_GATE, flap, GRACE_TIME, progress, raceCourse, raceOver, SAFE_TIME,
  PRACTICE_BOTS, sharedLuck, standings, standingsNow, START_GATES, startRacer, stepBot, stepRacer, STUN_TIME,
} from '../games/shoo/public/race.mjs';
import { countRival, createRival, hearRival, newsOf } from '../games/shoo/public/rivals.mjs';

function lcg(seed) {
  return () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
}

const pilot = (racer, i) => { if (racer.run.phase === 'playing' && i % PILOT_TICKS === 0 && autopilot(racer.run, racer.course.gateAt)) flap(racer); };

test('a race flight is the solo flight, tick for tick, but for the slippers', () => {
  for (const seed of [1, 9, 37, 2026]) {
    const racer = createRacer(raceCourse(seed));
    racer.thrown = Infinity;
    startRacer(racer);
    const solo = createRun(seed);
    launch(solo);
    tap(solo);
    for (let tick = 0; tick < 30 / TICK && solo.phase === 'playing' && !solo.heat; tick++) {
      if (tick % PILOT_TICKS === 0 && autopilot(solo)) { tap(solo); flap(racer); }
      step(solo);
      stepRacer(racer);
      for (const key of ['y', 'vy', 'distance', 'score', 'weight', 'shield', 'combo', 'gateIndex', 'phase']) {
        assert.equal(racer.run[key], solo[key], `${key} at tick ${tick}, seed ${seed}`);
      }
    }
    assert.ok(racer.run.time > 20);
  }
});

test('everyone meets the same slippers at the same places, also after falling behind', () => {
  for (const mode of ['score', 'pure']) {
    const course = raceCourse(9, mode);
    assert.deepEqual(course.slippers, raceCourse(9, mode === 'pure' ? 'score' : 'pure').slippers);
    const met = [0, 1].map(late => {
      const racer = createRacer(course);
      startRacer(racer);
      const seen = [];
      for (let i = 0; racer.finished === null; i++) {
        // (the second one lies stunned for a while at the start, and again later)
        if (late && (i === 200 || i === 3000)) Object.assign(racer.run, { phase: 'dead', cause: 'floor', deadFor: 0 });
        else racer.run.shieldUntilTick = Infinity;
        pilot(racer, i);
        stepRacer(racer);
        for (const shoe of racer.run.slippers) {
          if (Math.abs(shoe.arrives - racer.run.time) < TICK / 2) {
            assert.ok(Math.abs(shoe.x - racer.run.distance - PIGEON_X) < 1.5, 'it is where the pigeon is');
            seen.push([shoe.number, Math.round(racer.run.distance), Math.round(shoe.y)]);
          }
        }
      }
      return seen;
    });
    assert.deepEqual(met[1], met[0]);
    assert.deepEqual(met[0].map(([, , y]) => y), course.slippers.map(({ y }) => Math.round(y)));
  }
});

test('a slipper comes every few seconds, never at the start, and one can hit everyone who is there', () => {
  const plans = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    const { slippers } = raceCourse(seed);
    plans.add(slippers.map(({ arrives }) => arrives).join());
    assert.ok(slippers.length >= 7 && slippers[0].arrives * TICK >= 5, `seed ${seed}`);
    slippers.forEach(({ arrives }, i) => {
      const gap = i ? (arrives - slippers[i - 1].arrives) * TICK : 5;
      assert.ok(gap >= 3 && gap < 10, `${gap} s, seed ${seed}`);
    });
  }
  assert.ok(plans.size > 290, 'different in every race');
  const course = raceCourse(9, 'pure');
  const [{ arrives, y }] = course.slippers;
  const racers = [0, 5, -5, 60].map(off => ({ off, racer: createRacer(course) }));
  for (const { racer } of racers) startRacer(racer);
  for (let i = 0; i < arrives; i++) {
    for (const { racer, off } of racers) {
      racer.run.shieldUntilTick = i < arrives - 1 ? Infinity : 0;
      if (i === arrives - 1) Object.assign(racer.run, { y: y + off, vy: 0 });
      stepRacer(racer);
    }
  }
  assert.deepEqual(racers.map(({ racer }) => racer.run.cause), ['slipper', 'slipper', 'slipper', null]);
});

test('stealing brings points and weight in a race, but no chase', () => {
  const racer = createRacer(raceCourse(9));
  racer.thrown = Infinity;
  startRacer(racer);
  let paid = 0;
  for (let i = 0; racer.finished === null; i++) {
    racer.run.shieldUntilTick = Infinity;
    if (racer.run.phase === 'playing' && i % PILOT_TICKS === 0 && autopilot(racer.run, racer.course.gateAt, 0, { avoidFood: false })) flap(racer);
    stepRacer(racer);
    for (const { type, points } of racer.run.pickups) {
      if (type === 'heist') paid += points;
      assert.notEqual(type, 'escapeBonus');
    }
    assert.deepEqual([racer.run.heat, racer.run.wanted, racer.run.nextThrow, racer.run.slippers.length], [0, 0, null, 0]);
  }
  assert.ok(racer.run.heists > 0 && paid > 0);
});

test('a pure race has no food at all, only the helmets', () => {
  let helmets = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const course = raceCourse(seed, 'pure');
    for (let i = 0; i < FINISH_GATE; i++) {
      const [gate, solo] = [course.gateAt(seed, i), obstacleAt(seed, i)];
      assert.ok(gate.items.every(({ type }) => type === 'shield'));
      helmets += gate.items.length;
      assert.deepEqual({ ...gate, items: null }, { ...solo, items: null }, 'the obstacles are the same');
    }
  }
  assert.ok(helmets > 0);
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

test('a race can begin at a later gate: a clear run-up, points from 0, 50 gates, and the last three without food', () => {
  const food = gate => gate.items.filter(({ type }) => type !== 'shield').length;
  for (const from of START_GATES) for (const seed of [3, 9, 2026]) {
    const course = raceCourse(seed, 'score', { from, sprint: true });
    const racer = createRacer(course);
    const { run } = racer;
    assert.equal(progress(racer), 0);
    assert.equal(run.time, course.startTick * TICK);
    for (let i = run.gateIndex; i < from - 1; i++) assert.ok(!course.gateAt(seed, i).top && !course.gateAt(seed, i).bottom && !food(course.gateAt(seed, i)));
    assert.equal(course.gateAt(seed, from - 1), obstacleAt(seed, from - 1));
    assert.ok(obstacleAt(seed, from - 1).x - run.distance - PIGEON_X > (from === 1 ? 100 : 470));
    const last = [1, 2, 3, 4].map(n => food(course.gateAt(seed, from - 1 + FINISH_GATE - n)));
    assert.deepEqual(last.slice(0, 3), [0, 0, 0]);
    assert.ok(last[3] > 0);
    assert.ok(course.slippers.length >= 6 && course.slippers[0].arrives >= course.startTick + 5 / TICK);
    const rival = createRival(course, { id: 2, name: 'Bo' }, 'blue');
    startRacer(racer);
    for (let i = 0; racer.finished === null; i++) {
      run.shieldUntilTick = Infinity;
      pilot(racer, i);
      stepRacer(racer);
      if (i === 0) assert.ok(run.score <= 1);
      if (i % 600 === 0 && racer.finished === null) {
        const { k, f, y, vy, w, stun, score } = newsOf(racer);
        assert.equal(k, f);
        hearRival(rival, [2, k, f, y, vy, w, stun, score], k);
        countRival(rival, k);
        assert.ok(Math.abs(rival.run.distance - run.distance) < 1e-6, 'a friend who is level is shown level');
        assert.equal(rival.run.gateIndex, run.gateIndex);
      }
    }
    assert.equal(run.gateIndex, from - 1 + FINISH_GATE);
    assert.equal(progress(racer), 1);
    assert.ok(racer.finished > 4950 && racer.finished < 6920);
  }
  assert.equal(raceCourse(9).gateAt(9, FINISH_GATE - 1), obstacleAt(9, FINISH_GATE - 1), 'as before without them');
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

const placed = table => table.map(({ racer, place, bonus }) => [racer.name, place, bonus]);

test('a pure race: time, then distance; points decide nothing, and level pigeons share a place', () => {
  const racer = (name, finished, distance, score) => ({ name, finished, run: { distance, score } });
  const list = [racer('far', null, 900, 1), racer('late', 6000, 0, 999), racer('level', 5000, 0, 10),
    racer('level-rich', 5000, 0, 20), racer('near', null, 100, 999), racer('far-rich', null, 900, 5)];
  assert.deepEqual(placed(standings(list, 'pure')), [
    ['level', 1, 0], ['level-rich', 1, 0], ['late', 3, 0], ['far', 4, 0], ['far-rich', 4, 0], ['near', 6, 0]]);
});

test('race and score: points and a bonus for finishing close behind the first (the server counts the same)', () => {
  const race = (...flights) => placed(standings(flights.map(([crashes, score], i) =>
    ({ name: `P${i}`, finished: crashes === null ? null : 6400 + 120 * crashes, run: { distance: 9000 + i, score } })), 'score'));
  // (these are the cases in the server's test_shoo_rooms.py)
  assert.deepEqual(race([0, 70], [0, 90], [0, 90]), [['P1', 1, 1000], ['P2', 1, 1000], ['P0', 3, 1000]]);
  assert.deepEqual(race([0, 1500], [1, 1601], [2, 1699]), [['P1', 1, 900], ['P0', 2, 1000], ['P2', 3, 800]]);
  assert.deepEqual(race([2, 1700], [0, 1500]), [['P1', 1, 1000], ['P0', 2, 800]]);
  assert.deepEqual(race([0, 100], [9, 100], [10, 1200], [12, 1150]), [['P2', 1, 0], ['P3', 2, 0], ['P0', 3, 1000], ['P1', 4, 100]]);
  assert.deepEqual(race([null, 5000], [0, 50], [null, 10]), [['P1', 1, 1000], ['P2', 2, 0], ['P0', 3, 0]]);
});

test('the places shown during a race lead straight to the result', () => {
  for (const seed of [3, 11, 42]) {
    const course = raceCourse(seed);
    const racers = BOTS.slice(0, 5).map((config, i) => createBot(course, config, i, sharedLuck(seed, i)));
    racers.forEach(startRacer);
    assert.deepEqual(standingsNow(racers, 'score', 0).map(({ place, bonus }) => [place, bonus]), racers.map(() => [1, 1000]));
    let ticks = 0;
    while (!raceOver(racers, ticks)) { racers.forEach(stepBot); ticks++; }
    assert.ok(racers.every(({ finished }) => finished !== null));
    assert.deepEqual(placed(standingsNow(racers, 'score', ticks)), placed(standings(racers, 'score')));
  }
  const [out, home] = [{ name: 'out', out: true, finished: null, course: { startTick: 0 }, run: { time: 9, score: 900 } }, { name: 'home', finished: null, course: { startTick: 0 }, run: { time: 5, score: 1 } }];
  assert.deepEqual(placed(standingsNow([out, home], 'score', 1200)), [['home', 1, 1000], ['out', 2, 0]]);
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
