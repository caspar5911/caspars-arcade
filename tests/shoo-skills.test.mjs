import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { BUFFET, BUFFETS, createChaos, FIRST_KINDS, KINDS, sizeAt } from '../games/shoo/public/chaos.mjs';
import {
  CEILING, createPose, distanceAt, FLOOR, GRAVITY, hitRadius, obstaclePose, PIGEON_X, SLIPPER_RADIUS, TICK,
} from '../games/shoo/public/engine.mjs';
import {
  BOTS, createBot, createRacer, flap, flying, knock, raceCourse, raceOver, RACE_VERSION,
  revive, SAFE_TIME, sharedLuck, startRacer, stepBot, stepRacer,
} from '../games/shoo/public/race.mjs';

const tickOf = time => Math.round(time / TICK);
const xAt = tick => distanceAt(tick * TICK) + PIGEON_X;
const tickAt = x => {
  let lo = 0;
  let hi = 12000;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (xAt(mid) < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
};

function flight(seed, mode, kinds, look, count = 3) {
  const course = raceCourse(seed, mode, { powers: true });
  const racers = BOTS.slice(0, count).map((config, i) => createBot(course, config, i, sharedLuck(seed, i)));
  const chaos = createChaos(course, racers, null, { kinds });
  racers.forEach(startRacer);
  for (let tick = 1; !raceOver(racers, tick); tick++) {
    for (const racer of racers) stepBot(racer, () => chaos.pilot(racer));
    chaos.step();
    look(chaos, racers);
  }
  for (const racer of racers) if (racer.finished !== null) {
    assert.equal(racer.finished - flying(racer), racer.crashes * 120);
  }
}

test('the first three kinds fly the same races as before, and there are ten in wire order', () => {
  assert.equal(RACE_VERSION, 15);
  assert.equal(BUFFET, BUFFETS.giant);
  assert.deepEqual(FIRST_KINDS, ['uncle', 'crow', 'ghost']);
  assert.deepEqual(KINDS, [...FIRST_KINDS, 'rice', 'mynah', 'blackout', 'chope', 'buffet', 'monsoon', 'otter']);
  for (const [seed, mode, expected] of [
    [1, 'pure', '6f29267bd50b441b3f57e12e1195b82003e9f239e5f4626d1fb91396e5bbc1bf'],
    [7, 'score', '8c5c618276fce551401e0de359311b35775553f999a82d30c43571f1aa059e80'],
    [24, 'pure', 'd58e990da6aed123962f506cd13f47d6d9794d865ab0ee5265fcc46083402f55'],
  ]) {
    const hash = createHash('sha256');
    flight(seed, mode, FIRST_KINDS, (chaos, racers) => {
      hash.update(JSON.stringify([
        racers.map(({ run, crashes, asleep, finished }) =>
          [run.time, run.y, run.vy, run.phase, run.score, run.shieldUntilTick, crashes, asleep, finished]),
        chaos.events.map(({ type, kind, by, to }) => [type, kind, racers.indexOf(by), racers.indexOf(to)]),
      ]));
    });
    assert.equal(hash.digest('hex'), expected, `seed ${seed}`);
  }
});

function place(racer, tick, y = racer.run.y) {
  const { run, course } = racer;
  Object.assign(run, { time: tick * TICK, distance: xAt(tick) - PIGEON_X, y });
  let i = 0;
  while (course.gateAt(course.seed, i).x + 140 < xAt(tick)) i++;
  run.gateIndex = i;
}

function pick(chaos, racer) {
  const box = chaos.view(racer).box;
  place(racer, tickAt(box.x), box.y);
  chaos.step();
}

function solo(kind, firstSeed = 1, { hold = false, gate = 9, targets = 1, buffet } = {}) {
  for (let seed = firstSeed; ; seed++) {
    const course = raceCourse(seed, 'pure', { powers: true });
    const by = createRacer(course, 'by');
    const others = Array.from({ length: targets }, (_, i) => createRacer(course, `target ${i}`));
    const chaos = createChaos(course, [by, ...others], null, { kinds: KINDS, hold, buffet });
    if (chaos.view(by).box.kind !== kind) continue;
    [by, ...others].forEach(startRacer);
    for (const other of others) {
      const spot = course.gateAt(seed, gate);
      place(other, tickAt(spot.x), spot.gapY);
    }
    return { seed, course, chaos, by, to: others[0], others };
  }
}

test('Extra Rice revives in place on the crash tick and only one serving can be carried', () => {
  const { chaos, by, course } = solo('rice', 1, { hold: true });
  pick(chaos, by);
  chaos.fire();
  chaos.step();
  assert.equal(chaos.view(by).rice, true);
  assert.deepEqual(chaos.events.map(({ type, kind, to }) => [type, kind, to === by]), [['launch', 'rice', true]]);
  const control = createRacer(course);
  Object.assign(control.run, { time: by.run.time + TICK, distance: xAt(tickOf(by.run.time) + 1) - PIGEON_X,
    gateIndex: by.run.gateIndex });
  revive(control);
  by.ticks = flying(by);
  by.run.y = FLOOR - hitRadius(by.run);
  by.run.vy = 500;
  stepRacer(by);
  assert.equal(by.run.cause, 'floor');
  assert.equal(by.crashes, 1);
  chaos.step();
  assert.equal(chaos.view(by).rice, false);
  assert.equal(by.crashes, 0);
  assert.equal(by.ticks, flying(by));
  for (const key of ['phase', 'y', 'vy', 'shieldUntilTick', 'cause']) assert.equal(by.run[key], control.run[key], key);
  assert.equal(by.previousY, by.run.y);
  assert.deepEqual(chaos.events.map(({ type, kind, to }) => [type, kind, to === by]), [['rice', 'rice', true]]);

  for (let seed = 1; ; seed++) {
    const fixture = solo('rice', seed, { hold: true });
    const { chaos, by } = fixture;
    seed = fixture.seed;
    pick(chaos, by);
    chaos.fire();
    chaos.step();
    if (chaos.view(by).box.kind !== 'rice') continue;
    pick(chaos, by);
    chaos.fire();
    chaos.step();
    assert.equal(chaos.held, 'rice');
    assert.deepEqual(chaos.events.map(({ type }) => type), ['nobody']);
    break;
  }
});

test('Otter Gang adds exactly two repeatable, non-Otter skills to the hand', () => {
  function expand(seed) {
    const { chaos, by } = solo('otter', seed, { hold: true });
    pick(chaos, by);
    chaos.fire();
    chaos.step();
    const kinds = chaos.events.filter(({ type }) => type === 'held').map(({ kind }) => kind);
    assert.equal(chaos.events[0].kind, 'otter');
    assert.equal(chaos.events[0].to, by);
    assert.equal(kinds.length, 2);
    assert.ok(kinds.every(kind => KINDS.includes(kind) && kind !== 'otter'));
    assert.deepEqual([chaos.held, chaos.next], kinds);
    const second = chaos.next;
    pick(chaos, by);
    assert.equal(chaos.held, second, 'the next physical box used the first bonus');
    assert.equal(chaos.next, chaos.events[0].kind, 'the newly collected box went to the end');
    return kinds;
  }
  for (let seed = 1; seed <= 25; seed += 3) assert.deepEqual(expand(seed), expand(seed));
});

test('timed attacks warn in flying time, end before gate 45 and settle at the end', () => {
  for (const [kind, length] of [['mynah', 3], ['blackout', 2], ['buffet', 5], ['monsoon', 4]]) {
    const { chaos, course, by, to, others } = solo(kind, 1, { targets: 3 });
    const at = tickOf(to.run.time);
    to.run.shieldUntilTick = at + 150;
    pick(chaos, by);
    assert.deepEqual(chaos.events.map(({ type, to }) => [type, to]), others.map(to => ['launch', to]));
    const initial = chaos.view(to);
    const { from, until } = initial.timed;
    assert.ok(tickOf(from) >= at + 150 && tickOf(from) <= at + 720);
    assert.equal(tickOf(until) - tickOf(from), length * 120);
    assert.ok(xAt(tickOf(until)) < course.gateAt(course.seed, 44).x);
    if (kind === 'mynah' || kind === 'blackout') {
      assert.ok(course.slippers.every(({ arrives }) => arrives < tickOf(from) || arrives > tickOf(until) + 36));
    }
    if (kind === 'blackout' || kind === 'buffet') {
      assert.deepEqual(initial[kind === 'blackout' ? 'dark' : 'heavy'], { from, until, ...kind === 'buffet' ? { big: BUFFET.big } : {} });
    }

    const start = tickOf(from);
    place(to, start, 320);
    chaos.step();
    if (kind === 'buffet') {
      assert.equal(to.heavy, BUFFET);
      const plain = createRacer(course);
      Object.assign(plain.run, { ...to.run, pickups: [], slippers: [], collected: new Set() });
      flap(to);
      flap(plain);
      assert.equal(to.run.vy, plain.run.vy * BUFFET.flap);
      const before = to.run.vy;
      stepRacer(to);
      assert.ok(Math.abs(to.run.vy - before - (1 + BUFFET.fall) * GRAVITY * TICK) < 1e-10);
      assert.equal(to.run.weight, 0);
    }
    if (kind === 'mynah') {
      assert.deepEqual(chaos.view(to).fakes.offsets, [0, 0]);
      place(to, start + 30, 320);
      chaos.step();
      const mid = chaos.view(to).fakes.offsets;
      assert.ok(mid.some(offset => offset !== null && Math.abs(offset) === 19));
      place(to, start + 60, 320);
      chaos.step();
      const full = chaos.view(to).fakes.offsets;
      full.forEach((offset, i) => { if (offset !== null && mid[i] !== null) assert.equal(offset, mid[i] * 2); });
      place(to, start + 61, CEILING + hitRadius(to.run));
      chaos.step();
      for (const offset of chaos.view(to).fakes.offsets) if (offset !== null) assert.ok(offset >= 0);
    }
    place(to, tickOf(until), 320);
    chaos.step();
    assert.equal(chaos.events.find(event => event.to === to)?.type, 'dodge');
    assert.equal(chaos.view(to).timed, null);
    assert.ok(!to.heavy);
  }
});

test('a buffet makes the hit zone as big as the pigeon looks, whatever they ate, and only for its time', () => {
  const feast = (weight = 0) => {
    const all = solo('buffet', 1, { buffet: BUFFETS.giant });
    pick(all.chaos, all.by);
    const { heavy } = all.chaos.view(all.to);
    const { from, until } = heavy;
    Object.assign(all.to.run, { weight, slippers: [] });
    return { ...all, from: tickOf(from), until: tickOf(until), heavy };
  };
  for (const weight of [0, 5]) {
    const { chaos, to, from, until, heavy } = feast(weight);
    const reach = hitRadius({ weight }) * BUFFETS.giant.big;
    place(to, from, 320);
    chaos.step();
    assert.equal(to.size, 1);
    place(to, from + 60, FLOOR - reach - 1);
    chaos.step();
    assert.equal(to.size, 2);
    assert.equal(sizeAt(chaos.view(to).heavy, (from + 60) * TICK), 2);
    assert.equal(to.run.phase, 'playing');
    place(to, from + 61, CEILING + 1);
    chaos.step();
    assert.equal(to.run.y, CEILING + reach);
    // (at its edge a slipper hits, a little further it doesn't)
    const slip = off => { to.run.slippers = [{ x: 0, y: 320 + off, arrives: to.run.time, vx: 0, vy: 0 }]; };
    place(to, from + 62, 320);
    slip(reach + SLIPPER_RADIUS + 1);
    chaos.step();
    assert.equal(to.run.phase, 'playing');
    to.run.shield = 1;
    slip(reach + SLIPPER_RADIUS - 1);
    chaos.step();
    assert.deepEqual([to.run.phase, to.run.shield, to.run.slippers.length], ['playing', 0, 0], 'a helmet saves you');
    to.run.shieldUntilTick = 0;
    place(to, from + 63, FLOOR - reach + 1);
    chaos.step();
    assert.deepEqual([to.run.phase, to.run.cause, chaos.events[0].type], ['dead', 'floor', 'hit']);
    assert.equal(chaos.view(to).fell, 2);
    assert.equal(to.size, 1);
    assert.deepEqual([sizeAt(heavy, heavy.until), sizeAt(null, 3)], [1, 1]);
    assert.ok(until > from);
  }
});

test('a warning waits for crash safety, while an active attack reports hit or saved', () => {
  const { chaos, by, to } = solo('buffet');
  pick(chaos, by);
  const warned = chaos.view(to).timed;
  place(to, tickOf(warned.from) - 1);
  knock(to, 'tray');
  chaos.step();
  const delayed = chaos.view(to).timed;
  assert.ok(delayed.from >= warned.from - TICK + SAFE_TIME - 1e-9);
  assert.equal(chaos.events.length, 0);
  for (let i = 0; i < 120; i++) stepRacer(to);
  assert.equal(to.run.phase, 'playing');
  chaos.step();
  place(to, tickOf(delayed.from) + 1);
  knock(to, 'tray');
  chaos.step();
  assert.equal(chaos.view(to).timed, null);
  assert.equal(chaos.events[0].type, 'hit');
  assert.ok(!to.heavy);

  for (let seed = 1; ; seed++) {
    const { seed: found, chaos, by, to } = solo('rice', seed, { gate: 5 });
    seed = found;
    if (chaos.view(to).box.kind !== 'buffet') continue;
    const first = chaos.view(by).box;
    place(by, tickAt(first.x) - 30, first.y);
    pick(chaos, by);
    assert.equal(chaos.view(by).rice, true);
    pick(chaos, to);
    const { from } = chaos.view(by).timed;
    place(by, tickOf(from));
    knock(by, 'tray');
    chaos.step();
    assert.deepEqual(chaos.events.map(({ type }) => type), ['rice', 'saved']);
    assert.equal(by.crashes, 0);
    assert.equal(chaos.view(by).timed, null);
    break;
  }
});

const pose = createPose();
function touches(course, gate, tick, y, radius) {
  for (const object of [gate.top, gate.bottom]) {
    if (!object) continue;
    const { x, parts } = obstaclePose(object, tick * TICK, pose);
    for (const part of parts) {
      const px = xAt(tick) - gate.x - x;
      const dx = Math.max(0, part.x - px, px - part.x - part.w);
      const dy = Math.max(0, part.y - y, y - part.y - part.h);
      if (dx * dx + dy * dy <= radius * radius) return true;
    }
  }
  return false;
}

test('Chope always leaves a level route through both neighbours and has a full warning', () => {
  const sides = new Set();
  let launched = 0;
  for (let seed = 1; launched < 70; seed++) {
    const { seed: found, course, by, to, chaos } = solo('chope', seed, { gate: 7 + seed % 30 });
    seed = found;
    to.run.weight = seed % 6;
    const warning = tickOf(to.run.time);
    pick(chaos, by);
    const tower = chaos.view(to).chope;
    if (!tower) continue;
    launched++;
    sides.add(tower.side);
    let i = 0;
    while (course.gateAt(seed, i + 1).x < tower.x) i++;
    const gates = [course.gateAt(seed, i), course.gateAt(seed, i + 1)];
    const radius = hitRadius(to.run);
    assert.ok(tickAt(tower.x - tower.width / 2 - radius) - warning >= 216);
    const top = Math.max(...gates.map(gate => gate.top?.edge ?? CEILING), tower.side === 'top' ? tower.edge : CEILING);
    const bottom = Math.min(...gates.map(gate => gate.bottom?.edge ?? FLOOR), tower.side === 'bottom' ? tower.edge : FLOOR);
    assert.ok(bottom - top - 2 * (radius + 6) >= 20);
    const lane = (top + bottom) / 2;
    const before = tickAt(gates[0].x - 140);
    const after = tickAt(gates[1].x + 140);
    for (let at = before; at < after; at++) {
      assert.ok(gates.every(gate => !touches(course, gate, at, lane, radius + 6)), `seed ${seed}, tick ${at}`);
    }
    const enters = tickAt(tower.x - tower.width / 2 - radius);
    const leaves = tickAt(tower.x + tower.width / 2 + radius);
    if (launched % 2) {
      for (let at = enters; at < leaves; at++) {
        place(to, at, lane);
        chaos.step();
        assert.ok(!chaos.events.some(({ type }) => type === 'hit' || type === 'dodge'));
      }
      place(to, leaves + 1, lane);
      chaos.step();
      assert.equal(chaos.events[0].type, 'dodge');
      assert.ok(chaos.view(to).chope);
    } else {
      place(to, tickAt(tower.x), tower.edge);
      chaos.step();
      assert.equal(chaos.events[0].type, 'hit');
      assert.equal(to.run.cause, 'chope');
    }
  }
  assert.equal(sides.size, 2);
});

test('Monsoon gives every gate its full nominal gap while rising and falling outside the hazard', () => {
  let checked = 0;
  for (let seed = 1; checked < 24; seed++) {
    const { seed: found, course, by, to, chaos } = solo('monsoon', seed, { gate: 5 + seed % 32 });
    seed = found;
    pick(chaos, by);
    const timed = chaos.view(to).timed;
    if (!timed) continue;
    checked++;
    const from = tickOf(timed.from);
    const until = tickOf(timed.until);
    place(to, from - 48, FLOOR - 5);
    chaos.step();
    const rising = chaos.view(to).water;
    assert.equal(tickOf(rising.from), from - 96);
    assert.equal(to.run.phase, 'playing');
    place(to, from, CEILING + 100);
    chaos.step();
    const { y } = chaos.view(to).water;
    assert.ok(rising.y >= y && y <= FLOOR);
    for (let i = 0; i < 45; i++) {
      const gate = course.gateAt(seed, i);
      for (let at = from; at < until; at++) {
        if (Math.abs(xAt(at) - gate.x) > 140) continue;
        const overlap = [gate.top, gate.bottom].some(object => {
          if (!object) return false;
          const { x, width } = obstaclePose(object, at * TICK, pose);
          return xAt(at) >= gate.x + x - hitRadius(to.run) && xAt(at) <= gate.x + x + width + hitRadius(to.run);
        });
        if (overlap) assert.ok(y >= Math.min(FLOOR, gate.gapY + gate.gapSize / 2 + 8));
      }
    }
    if (y < FLOOR && checked % 2 === 0) {
      place(to, from + 1, y - hitRadius(to.run) + 1);
      chaos.step();
      assert.equal(to.run.cause, 'flood');
      assert.equal(chaos.events[0].type, 'hit');
      assert.equal(chaos.view(to).water, null);
    } else {
      place(to, until + 48, FLOOR - 5);
      chaos.step();
      assert.ok(chaos.view(to).water.y >= y);
      assert.equal(to.run.phase, 'playing');
    }
  }
});

test('everyone draws their own power-ups, also a player and the computer pigeon with the opposite number', () => {
  let same = 0;
  let all = 0;
  const seen = {};
  for (let seed = 1; seed <= 200; seed++) {
    const course = raceCourse(seed, 'pure', { powers: true });
    const racers = [-1, 1].map((id, i) => Object.assign(createBot(course, BOTS[i], i, sharedLuck(seed, i)), { id }));
    const chaos = createChaos(course, racers, { me: racers[1], send() {}, late: () => false }, { kinds: KINDS });
    const [one, two] = racers.map(racer => chaos.view(racer).box.kind);
    all++;
    if (one === two) same++;
    for (const kind of [one, two]) seen[kind] = (seen[kind] ?? 0) + 1;
  }
  assert.ok(same / all < .2, `${same} of ${all} alike`);
  for (const kind of KINDS) assert.ok(seen[kind] > 20 && seen[kind] < 65, `${kind} ${seen[kind]} of 400`);
});

test('an attack that went off but reached nobody comes back to the hand, once', () => {
  for (let seed = 1; ; seed++) {
    const course = raceCourse(seed, 'pure', { powers: true });
    const [me, foe] = [1, 2].map((id, i) => Object.assign(createBot(course, BOTS[i], i, sharedLuck(seed, i)), { id, remote: id === 2 }));
    const chaos = createChaos(course, [me, foe], { me, send() {}, late: () => false }, { hold: true, kinds: KINDS });
    const { kind } = chaos.view(me).box;
    if (['ghost', 'rice', 'otter'].includes(kind)) continue;
    startRacer(me);
    pick(chaos, me);
    chaos.fire();
    chaos.step();
    assert.equal(chaos.held, null);
    chaos.hear({ l: [[1, 0, kind, [2], 500]], h: [] });
    chaos.step();
    for (let i = 0; i < 2; i++) {
      chaos.hear({ l: [[1, 0, 'none', [], 0]], h: [] });
      chaos.step();
    }
    assert.deepEqual([chaos.held, chaos.next], [kind, null]);
    break;
  }
});
