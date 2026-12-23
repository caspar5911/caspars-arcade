import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOOR, hitRadius, PIGEON_X, TICK } from '../games/shoo/public/engine.mjs';
import { BOTS, createBot, FINISH_GATE, flying, knock, MODES, POWER_GATES, raceCourse, raceOver, sharedLuck, startRacer, stepBot, STUN_TIME } from '../games/shoo/public/race.mjs';
import { createRival, countRival, hearRival, newsOf } from '../games/shoo/public/rivals.mjs';
import { createChaos, FIRST_KINDS, KINDS } from '../games/shoo/public/chaos.mjs';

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
    const pending = new Map();
    const down = new Map();
    const racers = race(seed, count, mode, (chaos, all, course) => {
      const lastGate = course.gateAt(seed, 44).x - PIGEON_X;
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
          assert.ok(to.run.distance < lastGate, 'nothing lands after gate 45');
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

/** A party race on so many phones, each with only its own pigeon, over lines with the given delays (in ticks). The server
 *  here decides like shoo_rooms.py, only simpler. */
function partyRace(seed, delays, { mode = 'pure', deaf = () => false, look = () => {}, ai = 0, hold = false, kinds = FIRST_KINDS } = {}) {
  const course = raceCourse(seed, mode, { powers: true });
  const post = []; // { at, to, message }
  let tick = 0;
  const later = (delay, act) => post.push({ at: tick + delay, act });
  const people = delays.map((_, i) => ({ id: i + 1, coming: null, boxes: new Map(), sent: new Map(), pos: null }));
  for (let i = 1; i <= ai; i++) people.push({ id: -i, coming: null, boxes: new Map(), sent: new Map(), pos: { k: 0, f: 0, stun: 0 } });
  const known = id => people.find(one => one.id === id);
  const AHEAD = 72;
  const heard = []; // everything the server said and was told
  const tell = (what, news, only) => phones.forEach(phone => {
    if (!only || phone.id === only) later(delays[phone.id - 1], () => phone.chaos.hear({ l: [], h: [], [what]: [news] }));
  });
  const ghost = (one, n) => {
    one.boxes.set(n, [one.id, n, 'ghost', [], tick + AHEAD]);
    tell('l', one.boxes.get(n));
  };
  const nobody = (one, n) => {
    if (!one.keep) return ghost(one, n);
    one.boxes.delete(n);
    tell('l', [one.id, n, 'none', [], 0], one.id);
  };
  function server(one, message) {
    const { n } = message;
    const from = one;
    if (message.a) one = known(message.a);
    heard.push({ id: one.id, tick, ...message });
    if (message.t === 'struck') {
      if (message.a) { // (the first word counts)
        if (one.coming?.join() !== [message.by, n].join()) return;
        tell('h', [one.id, n, message.how, message.by]);
      } else assert.deepEqual(one.coming, [message.by, n], 'about the attack that was on its way');
      one.coming = null;
      const by = known(message.by);
      if (message.how === 'off') {
        by.sent.set(n, by.sent.get(n) - 1);
        if (!by.sent.get(n)) nobody(by, n);
      } else if (message.how !== 'gone' && !message.a) tell('h', [one.id, n, message.how], by.id);
      return;
    }
    if (one.boxes.has(n)) return tell('l', one.boxes.get(n), from.id);
    if (n >= 5) assert.equal(one.boxes.get(n % 5)?.[2], 'otter', 'more only from otters');
    if (message.s === 'ghost') return ghost(one, n);
    if (message.s === 'rice' || message.s === 'otter') {
      one.boxes.set(n, [one.id, n, message.s, [], tick + AHEAD]);
      return tell('l', one.boxes.get(n));
    }
    const lost = ({ pos }) => pos.k - pos.f + pos.stun;
    let open = people.filter(other => other !== one && !other.coming && other.pos);
    if (message.s === 'crow') {
      const [ahead, behind] = [open.filter(other => lost(other) <= lost(one)), open.filter(other => lost(other) > lost(one))];
      open = [...ahead.sort((a, b) => lost(b) - lost(a)), ...behind.sort((a, b) => lost(a) - lost(b))].slice(0, 1);
    }
    one.keep = message.keep;
    if (!open.length) return nobody(one, n);
    for (const other of open) other.coming = [one.id, n];
    one.sent.set(n, open.length);
    one.boxes.set(n, [one.id, n, message.s, open.map(({ id }) => id), tick + AHEAD]);
    tell('l', one.boxes.get(n));
  }
  const phones = delays.map((_, i) => {
    const { id } = people[i];
    const me = Object.assign(createBot(course, BOTS[i], i, sharedLuck(seed, i)), { id });
    const rivals = people.filter(other => other.id > 0 && other.id !== id).map(other => createRival(course, { id: other.id, name: `P${other.id}` }, 'ai'));
    const bots = Array.from({ length: ai }, (_, n) => Object.assign(createBot(course, BOTS[n], n, sharedLuck(seed, 50 + n)), { id: -n - 1 }));
    const chaos = createChaos(course, [me, ...rivals, ...bots].sort((a, b) => a.id - b.id), {
      me, late: () => deaf(id), send: message => { later(delays[i], () => server(people[i], message)); },
    }, { hold, kinds });
    [me, ...bots].forEach(startRacer);
    return { id, me, rivals, bots, chaos };
  });
  for (tick = 1; tick < 12000 && phones.some(({ me, bots }) => [me, ...bots].some(({ finished }) => finished === null)); tick++) {
    for (const { act } of post.filter(({ at }) => at === tick)) act();
    for (let i = post.length - 1; i >= 0; i--) if (post[i].at <= tick) post.splice(i, 1);
    for (const phone of phones) {
      const { me, chaos, rivals, bots, id } = phone;
      for (const bot of [me, ...bots]) stepBot(bot, () => chaos.pilot(bot));
      if (tick % 12 === 0) for (const rival of rivals) countRival(rival, tick); // (as the app does)
      chaos.step();
      look(phone, tick);
      if (tick % 12 || me.finished !== null) continue;
      const { k, f, y, vy, w, stun, score } = newsOf(me);
      later(delays[id - 1], () => {
        const one = people[id - 1];
        one.pos = { k, f, stun };
        for (const other of phones) if (other !== phone) {
          later(delays[other.id - 1], () => hearRival(other.rivals.find(rival => rival.id === id), [id, k, f, y, vy, w, stun, score], tick));
        }
      });
    }
    // (the computer's pigeons are the same on every phone, all the way)
    const flights = phones.map(({ bots }) => bots.map(({ run, crashes, finished }) => [run.time, run.y, run.phase, run.shieldUntilTick, crashes, finished].join()).join(' '));
    assert.ok(flights.every(flight => flight === flights[0]), `the same at ${tick}`);
    if (tick % 120 === 0) for (const bot of phones[0].bots) {
      const { k, f, stun } = newsOf(bot);
      if (bot.finished === null) known(bot.id).pos = { k, f, stun };
      else known(bot.id).pos = null;
    }
  }
  return { phones, heard };
}

test('with friends, on slow and uneven lines: the whole warning, one attack at a time, and everyone agrees how it went', () => {
  const seen = {};
  for (let seed = 1; seed <= 6; seed++) {
    const launched = new Map(); // by who is attacked: when they were warned
    const down = new Map();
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
          assert.ok(warning > (kind === 'uncle' ? 1.69 : 1.79) && warning < 6.01, `${kind} ${warning}`);
          launched.delete(me);
          reports.push([by.id, me.id, type].join());
        } else if (type !== 'launch') seen.told = (seen.told ?? 0) + 1;
      }
      if (me.crashes > (down.get(me) ?? 0)) {
        launched.delete(me); // (called off)
        down.set(me, me.crashes);
      }
    } });
    for (const { me } of phones) assert.equal(me.finished - flying(me), me.crashes * STUN);
    const answers = heard.filter(({ t, how }) => t === 'struck' && how !== 'off' && how !== 'gone').map(({ by, id, how }) => [by, id, how].join());
    assert.deepEqual(answers.sort(), reports.sort());
  }
  for (const what of ['ask uncle', 'ask crow', 'launch ghost', 'launch uncle', 'launch crow', 'hit uncle', 'dodge uncle', 'hit crow', 'dodge crow', 'told']) assert.ok(seen[what] > 0, what);
});

test('the computer’s pigeons use power-ups and are attacked, the same on every phone', () => {
  const seen = {};
  for (let seed = 1; seed <= 8; seed++) {
    const { heard, phones } = partyRace(seed, seed % 4 ? [5, 40, 18] : [8], { mode: MODES[seed % 2], ai: 3, look({ me, chaos }) {
      for (const { type, kind, by, to } of chaos.events) {
        const who = racer => !racer ? '' : racer === me ? 'me' : racer.id < 0 ? 'bot' : 'friend';
        seen[`${type} ${kind} ${who(by)} ${who(to)}`] = true;
      }
    } });
    for (const { me, bots } of phones) for (const racer of [me, ...bots]) assert.equal(racer.finished - flying(racer), racer.crashes * STUN);
    assert.ok(heard.filter(({ a }) => a).length < 60 * phones.length, 'not everyone says everything');
  }
  for (const what of ['launch uncle bot me', 'launch crow bot me', 'hit uncle me bot', 'hit crow me bot', 'dodge crow me bot', 'hit crow bot bot', 'hit uncle bot bot']) assert.ok(seen[what], what);
});

test('with friends, fired when you like: what could not be used comes back to your hand', () => {
  const seen = {};
  for (let seed = 1; seed <= 6; seed++) partyRace(seed, [6, 25, 14], { hold: true, ai: 1, look({ me, chaos }, tick) {
    if (tick % 200 === 0 && chaos.held) chaos.fire();
    for (const { type, by, to, kind } of chaos.events) if (by === me) seen[type] = true;
      else if (type === 'launch' && to === me) seen.attacked = true;
  } });
  for (const what of ['held', 'ask', 'launch', 'nobody', 'attacked', 'hit']) assert.ok(seen[what], what);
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
  const course = raceCourse(2, 'pure', { powers: true });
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
  sent.length = 0;
  chaos.hear({ l: [[1, n, 'ghost', []]], h: [] });
  chaos.hear({ l: [[1, n, s, [2]], [7, 0, 'uncle', [1]]], h: [[9, 0, 'hit']] }); // (and someone unknown)
  go(1);
  assert.deepEqual(events.map(({ type }) => type), ['ask']);
});

test('an attack goes off at once, also at a ghost (right through) and at someone who is down (a whole warning later)', () => {
  const course = raceCourse(1, 'pure', { powers: true });
  const attack = prepare => {
    const me = Object.assign(createBot(course, { name: 'Me', lapse: 0 }, 0, () => .5), { id: 1 });
    const rival = createRival(course, { id: 2, name: 'Bo' }, 'ai');
    const chaos = createChaos(course, [me, rival], { me, late: () => false, send() {} });
    startRacer(me);
    const events = [];
    const go = ticks => { for (let i = 0; i < ticks; i++) { stepBot(me); chaos.step(); events.push(...chaos.events.map(event => ({ ...event }))); } };
    go(700);
    prepare(me, chaos, go);
    events.length = 0;
    chaos.hear({ l: [[2, 3, 'crow', [1], 0]], h: [] });
    go(1);
    assert.deepEqual(events.map(({ type, by }) => [type, by]), [['launch', rival]]);
    const { crow, chased } = chaos.view(me);
    assert.ok(chased && crow.lands * TICK - me.run.time > 1.78, 'the whole warning');
  };
  attack(() => {});
  attack((me, chaos, go) => { // (down: flying time stands still, so the warning begins after it)
    knock(me, 'tray');
    go(60);
    assert.equal(me.run.phase, 'dead');
  });
  attack(me => { me.run.shieldUntilTick = 1e9; }); // (nothing can hurt them)
});

test('what is in a box is luck, the same chances for everyone, wherever they are', () => {
  const got = [0, 1, 2, 3].map(() => ({ uncle: 0, crow: 0, ghost: 0 }));
  for (let seed = 1; seed <= 400; seed++) {
    const course = raceCourse(seed, 'pure', { powers: true });
    const racers = BOTS.slice(0, 4).map((config, i) => createBot(course, config, i));
    const chaos = createChaos(course, racers);
    racers.forEach((racer, i) => { got[i][chaos.view(racer).box.kind]++; });
  }
  for (const counts of got) for (const count of Object.values(counts)) assert.ok(count > 100 && count < 170, JSON.stringify(got));
});

test('a power-up stays in your hand until you fire it, or reach the next one; with nobody to hit you keep it', () => {
  const seen = {};
  for (let seed = 1; seed <= 10; seed++) {
    const course = raceCourse(seed, 'pure', { powers: true });
    const racers = BOTS.slice(0, 2).map((config, i) => createBot(course, config, i, sharedLuck(seed, i)));
    const [me, other] = racers;
    const chaos = createChaos(course, racers, null, { hold: true });
    racers.forEach(startRacer);
    let before = null;
    let since = 0;
    const [fires, late] = [seed % 3 > 0, seed % 3 === 1]; // (late: no room for an attack any more)
    for (let ticks = 1; !raceOver(racers, ticks); ticks++) {
      for (const racer of racers) stepBot(racer, () => chaos.pilot(racer));
      const fire = fires && chaos.held && ticks - since > 60 && (!late || me.run.gateIndex >= 45);
      if (fire) chaos.fire();
      const down = me.run.phase !== 'playing';
      chaos.step();
      const mine = chaos.events.filter(({ by, type }) => by === me && type === 'launch');
      const picked = chaos.events.some(({ type }) => type === 'held');
      if (picked) since = ticks;
      if (!fire && !picked) assert.equal(chaos.held, before, 'it stays');
      if (mine.length) {
        assert.ok(fire || picked && before, 'never by itself, but for the next box');
        assert.ok(mine.every(({ kind, to }) => kind === 'ghost' || kind === before && to === other));
        seen[fire ? 'fired' : 'pushed out'] = true;
      } else if (fire && !down && !picked && me.finished === null) {
        assert.equal(chaos.held, before, 'kept');
        assert.ok(chaos.events.some(({ type }) => type === 'nobody'));
        seen.kept = true;
      }
      before = chaos.held;
    }
  }
  assert.deepEqual(Object.keys(seen).sort(), ['fired', 'kept', 'pushed out']);
});

test('all ten power-ups with friends and computer pigeons: these fly the same race on every phone, and nothing stays open', () => {
  const seen = {};
  for (let seed = 1; seed <= 2; seed++) {
    const { phones } = partyRace(seed, [4, 30, 55], { mode: MODES[seed % 2], ai: 3, kinds: KINDS, hold: seed % 2 === 0, look({ me, chaos }, tick) {
      if (chaos.held && tick % 200 === 0) chaos.fire();
      for (const { type, kind, to } of chaos.events) if (to === me) seen[`${type} ${kind}`] = (seen[`${type} ${kind}`] ?? 0) + 1;
    } });
    for (const { me, bots } of phones) for (const racer of [me, ...bots]) {
      assert.ok(racer.finished !== null && !racer.heavy);
      assert.equal(racer.finished - flying(racer), racer.crashes * STUN, 'a crash costs a second, and nothing else costs time');
    }
  }
  for (const kind of KINDS) assert.ok(Object.keys(seen).some(key => key.endsWith(` ${kind}`)), `${kind} came up`);
});
