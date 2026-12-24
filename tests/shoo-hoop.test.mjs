import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.location = { search: '?race=1' }; // (the kinder hoop is on the test link: before anything is loaded)
const { createFlight, HOOP_REACH, HOOP_RING, stageCourse, startFlight, stepFlight } = await import('../games/shoo/public/stages.mjs');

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
