import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOOR, hitRadius, PIGEON_X, TICK } from '../games/shoo/public/engine.mjs';
import { BOTS, createBot, FINISH_GATE, flying, MODES, POWER_GATES, raceCourse, raceOver, sharedLuck, startRacer, stepBot, STUN_TIME } from '../games/shoo/public/race.mjs';
import { createRival, countRival, hearRival, newsOf } from '../games/shoo/public/rivals.mjs';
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

/** A party race on so many phones, each with only its own pigeon, over lines with the given delays (in ticks). The server
 *  here decides like shoo_rooms.py, only simpler: whoever is safe or has something coming isn't attacked. */
function partyRace(seed, delays, { mode = 'pure', deaf = () => false, look = () => {} } = {}) {
  const course = raceCourse(seed, mode, { powers: true });
  const post = []; // { at, to, message }
  let tick = 0;
  const later = (delay, act) => post.push({ at: tick + delay, act });
  const people = delays.map((_, i) => ({ id: i + 1, safe: 0, coming: null, boxes: new Map(), sent: new Map(), pos: null }));
  const heard = []; // everything the server said and was told
  const tell = (what, news, only) => phones.forEach(phone => {
    if (!only || phone.id === only) later(delays[phone.id - 1], () => phone.chaos.hear({ l: [], h: [], [what]: [news] }));
  });
  const ghost = (one, n) => {
    one.safe = tick + 360;
    one.boxes.set(n, [one.id, n, 'ghost', []]);
    tell('l', one.boxes.get(n));
  };
  function server(one, message) {
    const { n } = message;
    heard.push({ id: one.id, tick, ...message });
    if (message.t === 'struck') {
      assert.deepEqual(one.coming, [message.by, n], 'about the attack that was on its way');
      one.coming = null;
      const by = people[message.by - 1];
      if (message.how === 'off') {
        by.sent.set(n, by.sent.get(n) - 1);
        if (!by.sent.get(n)) ghost(by, n);
      } else if (message.how !== 'gone') tell('h', [one.id, n, message.how], by.id);
      return;
    }
    if (one.boxes.has(n)) return tell('l', one.boxes.get(n), one.id);
    if (message.s === 'ghost') return ghost(one, n);
    const lost = ({ pos }) => pos.k - pos.f + pos.stun;
    let open = people.filter(other => other !== one && !other.coming && tick >= other.safe && other.pos);
    if (message.s === 'crow') open = open.filter(other => lost(other) <= lost(one)).sort((a, b) => lost(b) - lost(a)).slice(0, 1);
    if (!open.length) return ghost(one, n);
    for (const other of open) other.coming = [one.id, n];
    one.sent.set(n, open.length);
    one.boxes.set(n, [one.id, n, message.s, open.map(({ id }) => id)]);
    tell('l', one.boxes.get(n));
  }
  const phones = people.map(({ id }, i) => {
    const me = Object.assign(createBot(course, BOTS[i], i, sharedLuck(seed, i)), { id });
    const rivals = people.filter(other => other.id !== id).map(other => createRival(course, { id: other.id, name: `P${other.id}` }, 'ai'));
    const chaos = createChaos(course, [me, ...rivals].sort((a, b) => a.id - b.id), {
      me, late: () => deaf(id), send: message => { later(delays[i], () => server(people[i], message)); },
    });
    startRacer(me);
    return { id, me, rivals, chaos };
  });
  for (tick = 1; tick < 12000 && phones.some(({ me }) => me.finished === null); tick++) {
    for (const { act } of post.filter(({ at }) => at === tick)) act();
    for (let i = post.length - 1; i >= 0; i--) if (post[i].at <= tick) post.splice(i, 1);
    for (const phone of phones) {
      const { me, chaos, rivals, id } = phone;
      stepBot(me, () => chaos.pilot(me));
      if (tick % 12 === 0) for (const rival of rivals) countRival(rival, tick); // (as the app does)
      chaos.step();
      look(phone, tick);
      if (tick % 12 || me.finished !== null) continue;
      const { k, f, y, vy, w, stun, score } = newsOf(me);
      const safe = chaos.safeFor();
      later(delays[id - 1], () => {
        const one = people[id - 1];
        one.pos = { k, f, stun };
        if (safe) one.safe = Math.max(one.safe, tick + safe);
        for (const other of phones) if (other !== phone) {
          later(delays[other.id - 1], () => hearRival(other.rivals.find(rival => rival.id === id), [id, k, f, y, vy, w, stun, score], tick));
        }
      });
    }
  }
  return { phones, heard };
}

test('with friends, on slow and uneven lines: the whole warning, one attack at a time, and everyone agrees how it went', () => {
  const seen = {};
  for (let seed = 1; seed <= 6; seed++) {
    const launched = new Map(); // by who is attacked: when they were warned
    const reports = [];
    const { phones, heard } = partyRace(seed, [4, 30, 60, 12], { mode: MODES[seed % 2], look({ me, chaos }) {
      for (const { type, kind, by, to } of chaos.events) {
        seen[`${type} ${kind}`] = (seen[`${type} ${kind}`] ?? 0) + 1;
        if (type === 'ask' || kind === 'ghost') assert.equal(by, me);
        else if (to === me && type === 'launch') {
          assert.ok(!launched.has(me));
          assert.notEqual(by, me);
          launched.set(me, me.run.time);
        } else if (to === me) {
          const warning = me.run.time - launched.get(me);
          assert.ok(warning > (kind === 'uncle' ? 1.69 : 1.79) && warning < 5.01, `${kind} ${warning}`);
          launched.delete(me);
          reports.push([by.id, me.id, type].join());
        } else if (type !== 'launch') seen.told = (seen.told ?? 0) + 1;
      }
      if (me.run.phase === 'dead') launched.delete(me);
    } });
    for (const { me } of phones) assert.equal(me.finished - flying(me), me.crashes * STUN);
    const answers = heard.filter(({ t, how }) => t === 'struck' && how !== 'off' && how !== 'gone').map(({ by, id, how }) => [by, id, how].join());
    assert.deepEqual(answers.sort(), reports.sort());
    // (nobody has the same box as Uncle's as somebody else)
    const uncles = heard.filter(({ s, t }) => t === 'skill' && s === 'uncle').map(({ id, n }) => [n, id].join());
    assert.equal(new Set(uncles).size, new Set(uncles.map(one => one[0])).size);
  }
  for (const what of ['ask uncle', 'ask crow', 'launch ghost', 'launch uncle', 'launch crow', 'hit uncle', 'dodge uncle', 'hit crow', 'dodge crow', 'told']) assert.ok(seen[what] > 0, what);
});

test('a phone that is behind or out of sight is not attacked, and whoever tried becomes a ghost instead', () => {
  let ghosts = 0;
  const { phones, heard } = partyRace(3, [6, 6], { deaf: id => id === 2, look({ me, chaos }) {
    for (const { type, kind } of chaos.events) {
      if (me.id === 2) assert.ok(!(type === 'launch' && kind !== 'ghost' && chaos.events[0].by !== me));
      else if (type === 'launch' && kind === 'ghost') ghosts++;
    }
  } });
  const off = heard.filter(({ how }) => how === 'off').length;
  assert.ok(off > 0 && ghosts >= off);
  assert.equal(phones.length, 2);
});

test('an unanswered power-up is asked for again for a while, then forgotten; a late answer does nothing', () => {
  const course = raceCourse(1, 'pure', { powers: true });
  const me = Object.assign(createBot(course, { name: 'Me', lapse: 0 }, 0, () => .5), { id: 1 });
  const rival = createRival(course, { id: 2, name: 'Bo' }, 'ai');
  const sent = [];
  const chaos = createChaos(course, [me, rival], { me, late: () => false, send: message => sent.push(message) });
  startRacer(me);
  const events = [];
  const go = ticks => { for (let i = 0; i < ticks; i++) { stepBot(me); countRival(rival, me.ticks); chaos.step(); events.push(...chaos.events); } };
  while (!sent.length) go(1);
  const [{ s, n }] = sent;
  assert.notEqual(s, 'ghost');
  go(600);
  assert.deepEqual(sent.map(message => message.n), [n, n, n, n]);
  chaos.hear({ l: [[1, n, 'ghost', []]], h: [] });
  chaos.hear({ l: [[1, n, s, [2]], [7, 0, 'uncle', [1]]], h: [[9, 0, 'hit']] }); // (and someone unknown)
  go(1);
  assert.deepEqual(events.map(({ type }) => type), ['ask']);
});
