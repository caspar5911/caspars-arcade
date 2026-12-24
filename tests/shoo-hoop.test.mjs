import assert from 'node:assert/strict';
import test from 'node:test';

import { tap } from '../games/shoo/public/engine.mjs';
import { BAG, BUILT, createFlight, HOOP_REACH, HOOP_RING, stageCourse, startFlight, stepFlight } from '../games/shoo/public/stages.mjs';
import { createWardrobe } from '../games/shoo/public/wardrobe.mjs';
import { tryStage } from '../scripts/shoo-stage-pilot.mjs';

/** Past the hoop of a stage at these heights (from its middle, by how far it still is). */
function through(heightAt) {
  const course = stageCourse(5);
  const flight = createFlight(course);
  startFlight(flight);
  flight.run.distance = course.hoop.x - 145;
  let events = 0;
  for (let i = 0; i < 200; i++) {
    Object.assign(flight.run, { y: course.hoop.y + heightAt(course.hoop.x - flight.run.distance - 110), vy: 0, phase: 'playing' });
    stepFlight(flight);
    events += flight.events.filter(event => event === 'hoop' || event === 'missed').length;
  }
  assert.equal(events, 1); // (said once)
  return flight.hoop;
}

test('anywhere inside the ring counts, a little over its edge too, and well past it does not', () => {
  assert.ok(HOOP_REACH > HOOP_RING);
  for (const off of [0, 36, HOOP_RING, HOOP_REACH - 1]) for (const side of [-1, 1]) assert.equal(through(() => off * side), true, String(off * side));
  for (const off of [HOOP_REACH + 2, 80]) for (const side of [-1, 1]) assert.equal(through(() => off * side), false, String(off * side));
});

test('dropping or climbing through it counts, also when it is off right at the middle', () => {
  assert.equal(through(left => 60 - left * 3), true);
  assert.equal(through(left => -60 + left * 3), true);
  assert.equal(through(left => left > 20 ? 0 : 90), false); // (in front of it is not through it)
});

/** A stage flown by the pilot, with or without gold. */
function fly(course, taps, gold) {
  const flight = createFlight(course, undefined, { gold });
  const at = new Set(taps);
  startFlight(flight);
  let dings = 0;
  for (let i = 0; flight.run.phase === 'playing' && !flight.done; i++) {
    if (i && at.has(i)) tap(flight.run);
    stepFlight(flight);
    dings += flight.events.filter(event => event === 'coin').length;
  }
  assert.equal(dings, flight.caught.size);
  return flight;
}

test('every stage has gold after its hoop, a good flight brings a good bag home, and the flying is the same', () => {
  let bags = 0, full = 0, many = 0;
  for (let n = 1; n <= BUILT; n++) {
    const course = stageCourse(n);
    assert.ok(course.gold.length >= 10, `${n}: ${course.gold.length} coins`);
    assert.ok(course.gold.every(({ x }) => x > course.hoop.x));
    for (let seed = 1, had = 0; seed <= 40 && had < 2; seed++) {
      const { done, hoop, taps } = tryStage(course, 8, seed, { golden: true });
      if (!done || !hoop) continue;
      const rich = fly(course, taps, true), plain = fly(course, taps, false);
      assert.ok(rich.done && plain.done && plain.bag === 0 && rich.bag <= BAG);
      assert.deepEqual([rich.run.y, rich.run.score, rich.run.time], [plain.run.y, plain.run.score, plain.run.time]);
      had++; many++; bags += rich.bag; full += rich.bag === BAG;
    }
  }
  assert.ok(many > 250 && bags / many > 35, `${bags / many} coins a bag`);
  assert.ok(full / many > .3 && full / many < .95, `${full / many} full`);
});

test('only what is more than the best bag is paid, and golden stars from before are paid once', () => {
  const box = new Map();
  const storage = { getItem: key => box.get(key) ?? null, setItem: (key, value) => box.set(key, value) };
  let wardrobe = createWardrobe(storage);
  assert.equal(wardrobe.payStars([3, 7], BAG), 100);
  assert.equal(wardrobe.payStars([3, 7, 8], BAG), 0);
  assert.equal(wardrobe.bank(3, 50), 0);
  assert.equal(wardrobe.bank(9, 31), 31);
  wardrobe = createWardrobe(storage);
  assert.equal(wardrobe.payStars([3, 7, 9, 12], BAG), 0); // (a new star is paid by flying home, never by opening the page)
  assert.deepEqual([wardrobe.bank(9, 28), wardrobe.bank(9, 42), wardrobe.bank(9, 42), wardrobe.bank(10, 0)], [0, 11, 0, 0]);
  assert.equal(wardrobe.coins(), 142);
  assert.deepEqual([wardrobe.bag(9), wardrobe.bag(10), wardrobe.bag(11), wardrobe.bag(3)], [42, 0, 0, 50]);
  const saved = JSON.parse(box.get('shoo-pigeon'));
  box.set('shoo-pigeon', JSON.stringify({ ...saved, bags: { 9: 42, 0: 5, 201: 50, x: 1, 4: 99, 5: -1 } }));
  assert.deepEqual(createWardrobe(storage).kept.bags, { 9: 42 });
});
