// 🧪 Races on the test link: Kopi Boost on your own, and one Race with food worth coins.
import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.location = { search: '?race=1' }; // (as on the test link: before anything is loaded)
const { BOOST_TICKS, BOTS, createBot, createRacer, FINISH_GATE, flownTo, flying, ONE_RACE, POWER_GATES, raceCourse, raceOver, sharedLuck, shown, startRacer, stepAgain, stepBot, stepRacer } =
  await import('../games/shoo/public/race.mjs');
const { createChaos, KINDS } = await import('../games/shoo/public/chaos.mjs');
const { FLOOR, hitRadius, PIGEON_X, TICK } = await import('../games/shoo/public/engine.mjs');
const solo = { powers: true, kopi: true };

test('the cups: the same for everyone, high, low and in the open air, never inside anything', () => {
  let all = 0;
  const spots = { low: 0, high: 0, air: 0 };
  for (let seed = 1; seed <= 200; seed++) {
    const course = raceCourse(seed, 'pure', solo);
    assert.ok(course.cups.length <= 4);
    all += course.cups.length;
    for (const { index, spot, x, y } of course.cups) {
      spots[spot]++;
      assert.ok(y >= 135 && y < FLOOR - 40);
      const gates = [course.gateAt(seed, index), course.gateAt(seed, index + 1)];
      for (const gate of gates) for (const [object, side] of [[gate.top, 1], [gate.bottom, -1]]) {
        if (!object || x < gate.x + object.x - 15 || x > gate.x + object.x + object.width + 15) continue;
        assert.ok((y - object.edge) * side > 29.9, `${spot} at gate ${index + 1} of ${seed}`);
      }
      if (spot === 'air') assert.ok(x > gates[0].x + 45 && x < gates[1].x - 45);
      else assert.ok(!POWER_GATES.includes(index + 1) && !gates[0].items.length);
    }
  }
  for (const spot in spots) assert.ok(spots[spot] > 150, `${spot}: ${spots[spot]}`);
  assert.ok(all > 700, `${all} in 200 races`);
  const again = raceCourse(7, 'pure', solo).cups;
  for (let seed = 300; seed < 310; seed++) raceCourse(seed, 'pure', solo); // (out of the cache)
  assert.deepEqual(raceCourse(7, 'pure', solo).cups, again);
});

test('a party on an older server has no kopi, and its course is not mixed up with the other', () => {
  const [party, own] = [raceCourse(9, 'pure', { powers: true }), raceCourse(9, 'pure', solo)];
  assert.equal(party.cups, null);
  assert.ok(own.cups.length);
  const racer = createRacer(party);
  assert.equal(racer.sips, undefined);
  assert.equal(stepAgain(racer), false);
});

test('one Race: food on the way, but none in the last gates', () => {
  assert.equal(ONE_RACE, true);
  const course = raceCourse(5, 'pure', { powers: true });
  const food = i => course.gateAt(5, i).items.filter(({ type }) => type !== 'shield').length;
  assert.ok(Array.from({ length: 40 }, (_, i) => food(i)).reduce((a, b) => a + b) > 40);
  for (let i = FINISH_GATE - 3; i < FINISH_GATE; i++) assert.equal(food(i), 0);
});

/** Someone who has just had a kopi, held in the air in the middle of a course. */
function boosted(seed = 3) {
  const course = raceCourse(seed, 'pure', solo);
  const racer = createRacer(course);
  startRacer(racer);
  racer.boost = BOOST_TICKS;
  return racer;
}
const hold = racer => Object.assign(racer.run, { y: 300, vy: 0, slippers: [], shieldUntilTick: 1e9, shield: true });

test('a kopi is 60 more flying ticks in 240: half a second', () => {
  const racer = boosted();
  let ticks = 0;
  for (let i = 0; i < 300; i++) {
    hold(racer);
    racer.run.gateIndex = 0;
    racer.cup = racer.course.cups.length; // (no other one on the way)
    const before = racer.run.distance;
    stepRacer(racer);
    hold(racer);
    if (stepAgain(racer)) ticks++;
    assert.ok(racer.run.distance > before);
  }
  assert.equal(ticks, BOOST_TICKS / 4);
  assert.equal(racer.gained, ticks);
  assert.equal(racer.boost, 0);
  assert.equal(racer.lead, 0);
});

test('a crash spills it', () => {
  const racer = boosted();
  for (let i = 0; i < 2000 && racer.run.phase === 'playing'; i++) { stepRacer(racer); stepAgain(racer); }
  assert.equal(racer.run.phase, 'dead');
  assert.deepEqual([racer.boost, racer.lead], [0, 0]);
  const { gained } = racer;
  for (let i = 0; i < 60; i++) { stepRacer(racer); assert.equal(stepAgain(racer), false); }
  assert.equal(racer.gained, gained);
});

test('it is drunk where it hangs, once', () => {
  const course = raceCourse(3, 'pure', solo);
  const racer = createRacer(course);
  startRacer(racer);
  const [cup] = course.cups;
  let flown = 0;
  while (flownTo(course, flown) < cup.x - PIGEON_X - 60) flown++;
  for (let i = 0; i < 90; i++) {
    Object.assign(racer.run, { time: (course.startTick + flown + i) * TICK, distance: flownTo(course, flown + i), gateIndex: cup.index, y: cup.y, vy: 0, slippers: [] });
    const [before, dx] = [racer.sips, Math.abs(racer.run.distance + PIGEON_X - cup.x)];
    stepRacer(racer);
    if (racer.sips > before) assert.ok(dx < hitRadius(racer.run) + 28);
  }
  assert.equal(racer.sips, 1);
  assert.equal(racer.cup, 1);
});

for (const seed of [3, 12, 31]) {
  test(`whole races add up, and are drawn without a jump (${seed})`, () => {
    const course = raceCourse(seed, 'pure', solo);
    const racers = BOTS.slice(0, 4).map((bot, i) => createBot(course, bot, i, sharedLuck(seed, i)));
    const chaos = createChaos(course, racers, null, { kinds: KINDS });
    racers.forEach(startRacer);
    const last = racers.map(() => null);
    for (let tick = 1; !raceOver(racers, tick); tick++) {
      for (const racer of racers) stepBot(racer, () => chaos.pilot(racer));
      chaos.step();
      racers.forEach((racer, i) => {
        const [from, to] = [shown(racer, 0), shown(racer, 1)];
        if (racer.run.phase === 'playing' && racer.finished === null && racer.trail.length > 3) {
          const moved = to.distance - from.distance;
          assert.ok(moved >= 0 && moved < 6, `${moved}`);
          if (last[i]) assert.ok(Math.abs(from.distance - last[i].distance) < .01, `${from.distance - last[i].distance} at ${racer.run.gateIndex}`);
          last[i] = to;
        } else last[i] = null;
        if (racer.finished !== null) assert.ok(racer.finished <= tick);
      });
    }
    assert.ok(racers.some(({ sips }) => sips > 0));
    for (const racer of racers.filter(({ finished }) => finished !== null)) {
      assert.equal((racer.finished - flying(racer) + racer.gained) % 120, 0); // (whole crashes, less what was won)
      assert.ok(racer.gained <= racer.sips * BOOST_TICKS / 4);
    }
  });
}
