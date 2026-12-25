// 🌀 Fan Wind.
import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.location = { search: '?race=1' }; // (as on the test link: before anything is loaded)
const { BOTS, createBot, createRacer, flap, flying, knock, POWER_GATES, raceCourse, raceOver, revive, sharedLuck, shown, startRacer, stepAgain, stepBot, stepRacer, WIND_GATES, windY } =
  await import('../games/shoo/public/race.mjs');
const { createChaos, KINDS } = await import('../games/shoo/public/chaos.mjs');
const { hitRadius, obstacleEdge, obstacleX, PIGEON_X } = await import('../games/shoo/public/engine.mjs');
const solo = { powers: true, kopi: true, wind: true };

test('the winds: the same for everyone, away from power-ups and kopi, never through anything', () => {
  let all = 0;
  const sides = { low: 0, high: 0 };
  const radius = hitRadius({ weight: 5 });
  for (let seed = 1; seed <= 200; seed++) {
    const { winds, cups, gateAt } = raceCourse(seed, 'pure', solo);
    assert.ok(winds.length <= 3);
    all += winds.length;
    winds.forEach((wind, n) => {
      sides[wind.side]++;
      assert.ok(wind.from < wind.to && (!n || wind.from > winds[n - 1].to));
      for (let i = wind.index; i < wind.index + WIND_GATES; i++) {
        assert.ok(!POWER_GATES.includes(i + 1), `power-up at gate ${i + 1} of ${seed}`);
        assert.ok(cups.every(({ index, spot }) => i !== index && (spot !== 'air' || i !== index + 1)), `kopi at gate ${i + 1} of ${seed}`);
      }
      // (the middle half of it, for the fattest pigeon, whenever it comes: a little way into its edge is up to you)
      for (let i = wind.index - 1; i <= wind.index + WIND_GATES; i++) {
        const gate = gateAt(seed, i);
        for (const [object, side] of [[gate.top, 1], [gate.bottom, -1]]) if (object) for (let time = 20; time < 23; time += .1) {
          const left = gate.x + obstacleX(object, time);
          for (let x = Math.max(wind.from, left - radius); x <= Math.min(wind.to, left + object.width + radius); x += 6) {
            const room = (windY(wind, x) - obstacleEdge(object, time)) * side;
            if (i >= wind.index && i < wind.index + WIND_GATES) assert.ok(room > radius + 19, `${room} at gate ${i + 1} of ${seed}`);
          }
        }
      }
    });
  }
  for (const side in sides) assert.ok(sides[side] > 100, `${side}: ${sides[side]}`);
  assert.ok(all > 550, `${all} in 200 races`);
  const again = raceCourse(7, 'pure', solo).winds;
  for (let seed = 300; seed < 310; seed++) raceCourse(seed, 'pure', solo); // (out of the cache)
  assert.deepEqual(raceCourse(7, 'pure', solo).winds, again);
});

test('a party on an older server has none', () => {
  const course = raceCourse(9, 'pure', { powers: true, kopi: true });
  assert.equal(course.winds, null);
  assert.equal(createRacer(course).wind, undefined);
});

test('it gathers speed in the wind, loses it outside, and a crash ends it', () => {
  const course = raceCourse(3, 'pure', solo);
  const [wind] = course.winds;
  const racer = createRacer(course);
  startRacer(racer);
  racer.cup = course.cups.length;
  const step = off => { // (held in place: at the start of it)
    const x = wind.from + 40;
    Object.assign(racer.run, { distance: x - PIGEON_X, y: windY(wind, x) + off, vy: 0, slippers: [], shield: true, shieldUntilTick: 1e9 });
    stepRacer(racer);
    return racer.wind;
  };
  assert.ok(step(0) > 0 && racer.wind < .1);
  for (let i = 0; i < 60; i++) step(0);
  assert.equal(racer.wind, 1);
  assert.equal(racer.rate, 1.5);
  assert.ok(step(60) < 1);
  for (let i = 0; i < 30; i++) step(60);
  assert.ok(racer.wind > .4 && racer.wind < .7);
  for (let i = 0; i < 60; i++) step(60);
  assert.equal(racer.wind, 0);
  assert.equal(racer.rate, 1);
  for (let i = 0; i < 60; i++) step(0);
  knock(racer, 'crow');
  revive(racer);
  assert.equal(racer.wind, 0);
});

test('faster only forwards: falling and flapping are as ever, with kopi, wind or both', () => {
  const fly = (boost, wind, heavy) => { // (in the run-up, where there's nothing in the way; 48 ticks of the race)
    const racer = createRacer(raceCourse(3, 'pure', solo));
    startRacer(racer);
    racer.heavy = heavy;
    const heights = [];
    const from = racer.run.distance;
    for (let tick = 0; tick < 48; tick++) {
      Object.assign(racer, { boost, wind });
      if (tick === 30) flap(racer);
      stepRacer(racer);
      while (stepAgain(racer));
      heights.push(shown(racer, 1).y);
    }
    assert.equal(racer.run.phase, 'playing');
    return { heights, far: racer.run.distance - from };
  };
  for (const heavy of [undefined, { fall: .3, flap: .9 }]) {
    const plain = fly(0, 0, heavy);
    for (const [boost, wind, rate] of [[99, 0, 1.25], [0, 1, 1.5], [99, 1, 1.75]]) {
      const { heights, far } = fly(boost, wind, heavy);
      heights.forEach((y, i) => assert.ok(Math.abs(y - plain.heights[i]) < 6, `${y - plain.heights[i]} at ${i}, ${rate}`));
      assert.ok(Math.abs(far / plain.far - rate) < .06, `${far / plain.far} for ${rate}`);
    }
  }
});

for (const seed of [3, 12, 31]) {
  test(`whole races add up, and are drawn without a jump (${seed})`, () => {
    const course = raceCourse(seed, 'pure', solo);
    const racers = BOTS.slice(0, 4).map((bot, i) => createBot(course, bot, i, sharedLuck(seed, i)));
    const chaos = createChaos(course, racers, null, { kinds: KINDS });
    racers.forEach(startRacer);
    const last = racers.map(() => null);
    let blown = 0;
    for (let tick = 1; !raceOver(racers, tick); tick++) {
      for (const racer of racers) stepBot(racer, () => chaos.pilot(racer));
      chaos.step();
      racers.forEach((racer, i) => {
        const [from, to] = [shown(racer, 0), shown(racer, 1)];
        if (racer.wind === 1) blown++;
        if (racer.run.phase === 'playing' && racer.finished === null && racer.trail.length > 3) {
          const moved = to.distance - from.distance;
          assert.ok(moved >= 0 && moved < 6, `${moved}`);
          if (last[i]) assert.ok(Math.abs(from.distance - last[i].distance) < .01, `${from.distance - last[i].distance} at ${racer.run.gateIndex}`);
          last[i] = to;
        } else last[i] = null;
      });
    }
    assert.ok(blown > 200);
    for (const racer of racers.filter(({ finished }) => finished !== null)) {
      assert.equal((racer.finished - flying(racer) + racer.gained) % 120, 0); // (whole crashes, less what was won)
    }
  });
}
