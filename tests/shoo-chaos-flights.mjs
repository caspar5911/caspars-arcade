// Races with power-ups, flown by the tests: in one phone, or by friends on slow lines. (The tests are in three files: they run side by side.)
import assert from 'node:assert/strict';
import { TICK } from '../games/shoo/public/engine.mjs';
import { BOTS, createBot, raceCourse, raceOver, sharedLuck, startRacer, stepBot, STUN_TIME } from '../games/shoo/public/race.mjs';
import { createRival, countRival, hearRival, newsOf } from '../games/shoo/public/rivals.mjs';
import { createChaos, FIRST_KINDS } from '../games/shoo/public/chaos.mjs';

export const STUN = STUN_TIME / TICK;

export function race(seed, count, mode, look) {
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

/** A party race on so many phones, each with only its own pigeon, over lines with the given delays (in ticks). The server
 *  here decides like shoo_rooms.py, only simpler. */
export function partyRace(seed, delays, { mode = 'pure', deaf = () => false, look = () => {}, ai = 0, hold = false, kinds = FIRST_KINDS, kopi = false, wind = false } = {}) {
  const course = raceCourse(seed, mode, { powers: true, kopi, wind });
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
      const { k, f, y, vy, w, stun, score, g, b, u } = newsOf(me);
      later(delays[id - 1], () => {
        const one = people[id - 1];
        one.pos = { k, f, stun };
        for (const other of phones) if (other !== phone) {
          later(delays[other.id - 1], () => hearRival(other.rivals.find(rival => rival.id === id), [id, k, f, y, vy, w, stun, score, ...kopi ? [g, b] : [], ...wind ? [u] : []], tick));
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
