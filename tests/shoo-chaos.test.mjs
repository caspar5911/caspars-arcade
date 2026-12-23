import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOOR, hitRadius, PIGEON_X, TICK } from '../games/shoo/public/engine.mjs';
import { BOTS, createBot, FINISH_GATE, flying, MODES, POWER_GATES, raceCourse, raceOver, sharedLuck, startRacer, stepBot, STUN_TIME } from '../games/shoo/public/race.mjs';
import { createChaos } from '../games/shoo/public/chaos.mjs';

const STUN = STUN_TIME / TICK;

function race(seed, count, mode, look) {
  const course = raceCourse(seed, mode, { powers: true });
  const racers = BOTS.slice(0, count).map((config, i) => createBot(course, config, i, sharedLuck(seed, i)));
  const chaos = createChaos(course, racers);
  racers.forEach(startRacer);
  for (let ticks = 1; !raceOver(racers, ticks); ticks++) {
    for (const racer of racers) stepBot(racer, () => chaos.pilot(racer));
    chaos.step();
    look(chaos, racers, course);
  }
  return racers;
}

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
    const uncles = new Map();
    const pending = new Map();
    const downUntil = new Map();
    const racers = race(seed, count, mode, (chaos, all, course) => {
      const lastGate = course.gateAt(seed, 44).x - PIGEON_X;
      for (const { type, kind, by, to } of chaos.events) {
        seen[`${type} ${kind}`] = (seen[`${type} ${kind}`] ?? 0) + 1;
        if (type === 'launch' && kind !== 'ghost') {
          assert.notEqual(by, to, 'never at yourself');
          assert.ok(!pending.get(to), 'one attack at a time');
          assert.ok(to.run.time >= (downUntil.get(to) ?? 0) - TICK / 2, 'safe after a knockout');
          if (kind === 'crow') assert.ok(to.run.distance > by.run.distance - 1, 'ahead or level');
          pending.set(to, kind);
          if (kind === 'uncle') {
            const big = to.slippers.findIndex(({ size }) => size);
            for (const other of [to.slippers[big - 1], to.slippers[big + 1]]) if (other && !other.size) assert.ok(Math.abs(other.arrives - to.slippers[big].arrives) * TICK >= 1.5, 'room between it and the course’s own');
          }
        } else if (type !== 'launch') {
          assert.equal(pending.get(to), kind);
          pending.delete(to);
          assert.ok(to.run.distance < lastGate, 'nothing lands after gate 45');
          assert.equal(to.run.phase, type === 'hit' ? 'dead' : 'playing');
        }
        if (type === 'launch' && kind === 'uncle') uncles.set(by, (uncles.get(by) ?? new Set()).add(Math.round(by.run.distance)));
      }
      for (const racer of all) {
        if (racer.run.phase === 'dead') {
          pending.delete(racer); // (called off)
          downUntil.set(racer, racer.run.time + 3);
        } else if (chaos.view(racer).ghostUntil > racer.run.time) {
          assert.ok(racer.run.y < FLOOR - hitRadius(racer.run), 'a ghost does not sit on the floor');
        }
      }
    });
    for (const turns of uncles.values()) assert.ok(turns.size <= Math.ceil(POWER_GATES.length / count), 'Uncle goes round');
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
