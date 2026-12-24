import test from 'node:test';
import assert from 'node:assert/strict';
import { TICK } from '../games/shoo/public/engine.mjs';
import { BOTS, createBot, flying, knock, MODES, raceCourse, raceOver, sharedLuck, startRacer, stepBot } from '../games/shoo/public/race.mjs';
import { createRival, countRival } from '../games/shoo/public/rivals.mjs';
import { createChaos, KINDS } from '../games/shoo/public/chaos.mjs';
import { STUN, partyRace } from './shoo-chaos-flights.mjs';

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
    assert.ok(chased && crow.lands * TICK - me.run.time > .98, 'the whole warning');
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
