import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOOR, hitRadius, PIGEON_X, TICK } from '../games/shoo/public/engine.mjs';
import { FINISH_GATE, flying, MODES, POWER_GATES, raceCourse } from '../games/shoo/public/race.mjs';
import { STUN, race } from './shoo-chaos-flights.mjs';

test('power-ups change nothing on a course but the gaps they wait in, which hold nothing else', () => {
  for (const mode of MODES) {
    const [plain, course] = [raceCourse(7, mode), raceCourse(7, mode, { powers: true })];
    assert.deepEqual(course.slippers, plain.slippers);
    for (let i = 0; i < FINISH_GATE; i++) {
      const gate = plain.gateAt(7, i);
      assert.deepEqual({ ...course.gateAt(7, i) }, { ...gate, items: POWER_GATES.includes(i + 1) ? [] : gate.items });
    }
  }
});

for (const mode of MODES) test(`${mode}: races with power-ups keep their promises`, () => {
  const seen = {};
  for (let seed = 1; seed <= 14; seed++) {
    const count = seed % 2 ? 4 : 2;
    const pending = new Map();
    const down = new Map();
    const racers = race(seed, count, mode, (chaos, all, course) => {
      const lastGate = course.gateAt(seed, 47).x - PIGEON_X;
      for (const { type, kind, by, to } of chaos.events) {
        seen[`${type} ${kind}`] = (seen[`${type} ${kind}`] ?? 0) + 1;
        if (type === 'launch' && kind !== 'ghost') {
          assert.notEqual(by, to, 'never at yourself');
          assert.ok(!pending.get(to), 'one attack at a time');
          pending.set(to, kind);
          if (kind === 'uncle') {
            const big = to.slippers.findIndex(({ size }) => size);
            for (const other of [to.slippers[big - 1], to.slippers[big + 1]]) if (other && !other.size) assert.ok(Math.abs(other.arrives - to.slippers[big].arrives) * TICK >= 1, 'room between it and the course’s own');
          }
        } else if (type !== 'launch') {
          assert.equal(pending.get(to), kind);
          pending.delete(to);
          assert.ok(to.run.distance < lastGate, 'nothing lands after gate 48');
          assert.equal(to.run.phase, type === 'hit' ? 'dead' : 'playing');
        }
      }
      for (const racer of all) {
        if (racer.crashes > (down.get(racer) ?? 0)) {
          pending.delete(racer); // (called off)
          down.set(racer, racer.crashes);
        }
        if (racer.run.phase !== 'dead' && chaos.view(racer).ghostUntil > racer.run.time) {
          assert.ok(racer.run.y < FLOOR - hitRadius(racer.run), 'a ghost does not sit on the floor');
        }
      }
    });
    for (const racer of racers) if (racer.finished !== null) {
      assert.equal(racer.finished - flying(racer), racer.crashes * STUN, 'a knockout costs what a crash does');
    }
  }
  for (const what of ['hit uncle', 'dodge uncle', 'through uncle', 'hit crow', 'dodge crow', 'launch ghost']) assert.ok(seen[what] > 0, what);
});

test('a helmet saves you from an attack, as it does from anything else', () => {
  const seen = {};
  for (let seed = 1; seed <= 6; seed++) race(seed, 4, 'pure', (chaos, racers) => {
    for (const { type, kind, to } of chaos.events) {
      seen[`${type} ${kind}`] = true;
      if (type === 'saved') assert.equal(to.run.phase, 'playing');
    }
    for (const { run } of racers) if (run.phase === 'playing') run.shield = 1; // (everyone always has one)
  });
  assert.ok(seen['saved uncle'] && seen['saved crow']);
  assert.ok(!seen['hit uncle'] && !seen['hit crow']);
});
