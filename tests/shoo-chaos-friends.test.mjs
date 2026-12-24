import test from 'node:test';
import assert from 'node:assert/strict';
import { flying, MODES } from '../games/shoo/public/race.mjs';
import { STUN, partyRace } from './shoo-chaos-flights.mjs';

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
          assert.ok(warning > (kind === 'uncle' ? 1.69 : .99) && warning < 6.01, `${kind} ${warning}`);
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
