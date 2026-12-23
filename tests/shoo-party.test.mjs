import test from 'node:test';
import assert from 'node:assert/strict';
import { autopilot, distanceAt, PILOT_TICKS, TICK } from '../games/shoo/public/engine.mjs';
import { createBot, createRacer, raceCourse, standings, startRacer, stepBot, stepRacer } from '../games/shoo/public/race.mjs';
import { countRival, createRival, hearRival, newsOf, settleRival, STUN_TICKS, viewRival } from '../games/shoo/public/rivals.mjs';
import { CODE, createParty, EMOTES, PARTY_VERSION, tidyCode } from '../games/shoo/public/party.mjs';

const wire = (id, { k, f, y, vy, w, stun, score }) => [id, k, f, y, vy, w, stun, score];
function lcg(seed) {
  return () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
}

test('what a phone tells about its flight always adds up the way the server checks it', () => {
  for (const seed of [3, 164]) {
    const bot = createBot(raceCourse(seed), { name: 'Bo', lapse: .06 }, 0, lcg(seed));
    startRacer(bot);
    let last = { k: 0, f: 0, score: 0 };
    while (bot.finished === null) {
      stepBot(bot);
      const news = newsOf(bot);
      assert.equal(news.k, bot.ticks);
      assert.equal((news.k - news.f + news.stun) % STUN_TICKS, 0);
      assert.ok(news.stun >= 0 && news.stun <= STUN_TICKS && news.score >= last.score && news.w >= 0 && news.w <= 5);
      assert.ok(news.f >= last.f && news.f - last.f <= news.k - last.k);
      assert.equal(distanceAt(news.f * TICK), bot.run.distance);
      last = news;
    }
    assert.ok(bot.crashes > 0);
    assert.ok(last.f >= 5900 && last.f <= 6920, 'the finish the server accepts');
    assert.equal((last.k - last.f) % STUN_TICKS, 0);
  }
});

test('a rival is drawn level with you although the news is late, and moves smoothly', () => {
  const course = raceCourse(9);
  const bot = createRacer(course);
  startRacer(bot);
  const rival = createRival(course, { id: 2, name: 'Bo' }, 'blue');
  const line = [];
  let worst = 0;
  let jump = 0;
  let before;
  for (let tick = 1; tick <= 1800; tick++) {
    if (tick % PILOT_TICKS === 0 && autopilot(bot.run, course.gateAt)) bot.run.vy = -560;
    stepRacer(bot);
    if (bot.crashes) break;
    if (tick % 12 === 0) line.push([tick + 12, wire(2, newsOf(bot))]); // (100 ms on the way)
    while (line[0]?.[0] <= tick) hearRival(rival, line.shift()[1], tick);
    countRival(rival, tick);
    assert.equal(rival.run.distance, bot.run.distance);
    const view = viewRival(rival, tick);
    assert.ok(Math.abs(view.distance - bot.run.distance) < 1);
    worst = Math.max(worst, Math.abs(view.y - bot.run.y));
    if (before !== undefined) jump = Math.max(jump, Math.abs(view.y - before));
    before = view.y;
  }
  assert.ok(worst < 160, `height ${worst}`);
  assert.ok(jump < 30, `jump ${jump}`);
});

test('a crash, silence, old news and the end', () => {
  const course = raceCourse(9);
  const rival = createRival(course, { id: 2, name: 'Bo' }, 'blue');
  hearRival(rival, [2, 600, 600, 250, 100, 1, 0, 40], 610);
  hearRival(rival, [2, 480, 480, 400, 0, 0, 0, 30], 611);
  assert.equal(rival.news[1], 600, 'older news arriving late is ignored');
  hearRival(rival, [2, 660, 600, 300, 0, 1, 60, 40], 670);
  assert.equal(viewRival(rival, 670).crashed > 0, true);
  const waiting = distanceAt(600 * TICK);
  countRival(rival, 700);
  assert.equal(rival.run.distance, waiting, 'stunned pigeons stay where they are');
  countRival(rival, 730);
  assert.equal(rival.run.distance, distanceAt(610 * TICK), 'and go on once the stun is over');
  countRival(rival, 5000);
  assert.equal(rival.run.distance, distanceAt(720 * TICK), 'but not for ever without news');
  assert.equal(viewRival(rival, 5000).stale, true);
  const { y } = viewRival(rival, 5000);
  settleRival(rival, { status: 'finished', k: 6500, f: 6380, score: 900 }, 6510);
  const view = viewRival(rival, 6600);
  assert.equal(view.distance, course.length);
  assert.ok(Math.abs(view.y - y) < 1, 'a finisher stays where it was, and does not jump to the ceiling');
  hearRival(rival, [2, 6600, 6480, 100, 0, 0, 0, 950], 6610);
  assert.equal(rival.run.score, 900);
  const out = createRival(course, { id: 3, name: 'Siti' }, 'pink');
  settleRival(out, { status: 'out', k: 700, f: 700, score: 60 }, 900);
  assert.equal(viewRival(out, 900).stale, true);
  assert.deepEqual(standings([out, rival]).map(({ racer, place }) => [racer.name, place]), [['Bo', 1], ['Siti', 2]]);
});

test('codes and ready-made lines', () => {
  assert.equal(tidyCode(' ab-c2 3xyz '), 'ABC23');
  assert.ok(CODE.test('ABC23') && !CODE.test('ABC0O') && !CODE.test(''));
  assert.equal(EMOTES.length, 8, 'as many as the server knows');
  assert.match(PARTY_VERSION, /^\d+\.\d+$/);
});

/** A party on a pretend phone: its clock, its timer, its storage and the server's end of the line. */
function phone(t, { address = 'https://arcade.test' } = {}) {
  let clock = 5000;
  let beat;
  const kept = new Map();
  const sockets = [];
  const heard = [];
  const page = Object.assign(new EventTarget(), { hidden: false });
  class Line {
    constructor(url) { this.url = url; this.readyState = 0; this.bufferedAmount = 0; this.sent = []; sockets.push(this); }
    send(text) { this.sent.push(JSON.parse(text)); }
    close() { this.readyState = 3; }
    open() { this.readyState = 1; this.onopen(); }
    say(message) { this.onmessage({ data: JSON.stringify(message) }); }
    take(kind) { const got = this.sent.filter(({ t: type }) => type === kind); this.sent = this.sent.filter(({ t: type }) => type !== kind); return got; }
  }
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, writable: true, value: page });
  t.after(() => previous ? Object.defineProperty(globalThis, 'document', previous) : delete globalThis.document);
  t.mock.method(performance, 'now', () => clock);
  t.mock.method(globalThis, 'setInterval', callback => { beat = callback; return 1; });
  t.mock.method(globalThis, 'clearInterval', () => { beat = undefined; });
  const fetched = t.mock.method(globalThis, 'fetch', async () => Response.json({ code: 'ABC23', token: 'secret', you: 1 }));
  const on = Object.fromEntries(['state', 'snap', 'emote', 'error', 'closed', 'link'].map(kind => [kind, value => heard.push([kind, value])]));
  const storage = { getItem: key => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value), removeItem: key => kept.delete(key) };
  return {
    party: createParty({ address: async () => address, on, WebSocket: Line, storage }), sockets, kept, page, fetched,
    heard: kind => heard.filter(([other]) => other === kind).map(([, value]) => value),
    async pass(ms) {
      for (const end = clock + ms; clock < end;) { clock += 50; beat?.(); await null; await null; }
    },
    settle: async () => { for (let i = 0; i < 8; i++) await null; },
  };
}
const lobbyState = (race = null, extra = {}) => ({ t: 'state', rev: 1, code: 'ABC23', host: 1, players: [{ id: 1, name: 'Mei', here: true }], race, ...extra });

test('a party connects, says who it is without putting it in the address, and agrees on the time', async t => {
  const { party, sockets, heard, kept, pass, settle } = phone(t);
  await party.create('Mei');
  await settle();
  const [line] = sockets;
  assert.equal(line.url, 'wss://arcade.test/ai/arcade/shoo/room/ws');
  line.open();
  assert.deepEqual(line.take('hello'), [{ t: 'hello', code: 'ABC23', token: 'secret', v: PARTY_VERSION }]);
  assert.ok(kept.get('shoo-party').includes('ABC23'));
  assert.equal(party.start(), false, 'nothing goes out before the server has answered');
  line.say(lobbyState());
  assert.equal(party.live && party.leading, true);
  assert.equal(party.now(), null);
  // (the server's clock is 100 s ahead; one answer took 40 ms, a later one 900 ms: the quick one counts)
  const [first] = line.take('ping');
  await pass(50);
  line.say({ t: 'pong', c: first.c, s: first.c + 25 + 100000 });
  assert.equal(heard('state').length, 2, 'the state is told again once the clocks agree');
  await pass(250);
  const slow = line.take('ping')[0];
  await pass(900);
  line.say({ t: 'pong', c: slow.c, s: slow.c + 800 + 100000 });
  assert.equal(party.now() - performance.now(), 100000);
  assert.equal(party.local(party.now() + 500), performance.now() + 500);
});

test('a dropped or silent line comes back by itself, and an unconfirmed finish is sent again', async t => {
  const { party, sockets, heard, pass, settle } = phone(t);
  await party.join('abc23', 'Mei');
  await settle();
  sockets[0].open();
  const race = status => ({ id: 4, over: false, racers: [{ id: 1, status }] });
  sockets[0].say(lobbyState(race('flying')));
  party.busy(true);
  party.finish({ r: 4, k: 6400, f: 6400, score: 9 });
  assert.equal(sockets[0].take('finish').length, 1);
  sockets[0].onclose();
  assert.deepEqual(heard('link'), [true, false]);
  await pass(600);
  assert.equal(sockets.length, 2);
  sockets[1].open();
  assert.equal(sockets[1].take('hello')[0].token, 'secret');
  sockets[1].say(lobbyState(race('flying')));
  assert.deepEqual(sockets[1].take('busy'), [{ t: 'busy', b: true }]);
  await pass(1100);
  assert.deepEqual(sockets[1].take('finish')[0], { t: 'finish', r: 4, k: 6400, f: 6400, score: 9 });
  sockets[1].say(lobbyState(race('finished')));
  await pass(2200);
  assert.equal(sockets[1].take('finish').length, 0, 'the server has it');
  await pass(9000); // (not a word)
  assert.ok(sockets.length > 2);
  assert.equal(heard('closed').length, 0);
});

test('positions wait for nobody: skipped on a slow line, quiet while hidden, and back afterwards', async t => {
  const { party, sockets, page, pass, settle } = phone(t);
  await party.create('Mei');
  await settle();
  sockets[0].open();
  sockets[0].say(lobbyState());
  party.position({ r: 1, k: 12 });
  sockets[0].bufferedAmount = 5000;
  party.position({ r: 1, k: 24 });
  assert.deepEqual(sockets[0].take('pos').map(({ k }) => k), [12]);
  sockets[0].bufferedAmount = 0;
  page.hidden = true;
  sockets[0].sent = [];
  await pass(20000);
  assert.deepEqual(sockets[0].sent, [], 'so the others see "away"');
  page.hidden = false;
  page.dispatchEvent(new Event('visibilitychange'));
  assert.equal(sockets[0].take('ping').length, 1);
  await pass(4000); // (the line had died unnoticed)
  assert.equal(sockets.length, 2);
});

test('the end of a party is told once and forgotten; leaving is not news; a reload comes back', async t => {
  const { party, sockets, heard, kept, fetched, pass, settle } = phone(t);
  await party.create('Mei');
  await settle();
  sockets[0].open();
  sockets[0].say({ t: 'closed', status: 404, message: 'No party with that code.' });
  assert.deepEqual(heard('closed'), ['No party with that code.']);
  assert.equal(party.seat, null);
  assert.equal(kept.size, 0);
  await pass(10000);
  assert.equal(sockets.length, 1);
  assert.equal(party.resume(), false);
  kept.set('shoo-party', JSON.stringify({ code: 'ABC23', token: 'secret', you: 3 }));
  assert.equal(party.resume(), true);
  await settle();
  sockets[1].open();
  sockets[1].say({ t: 'closed', status: 429, message: 'Slow down a little!' });
  await pass(1000);
  assert.equal(sockets.length, 3, 'worth another try');
  party.leave();
  await settle();
  assert.equal(heard('closed').length, 1);
  assert.match(fetched.mock.calls.at(-1).arguments[0], /room\/leave$/);
  assert.equal(kept.size, 0);
  for (const nonsense of ['{', '{}', '{"code":"ABC23"}', 'null']) {
    kept.set('shoo-party', nonsense);
    assert.equal(party.resume(), false);
  }
});

test('joining tells the server’s reason, in words a player understands', async t => {
  const { party, fetched } = phone(t);
  fetched.mock.mockImplementation(async () => Response.json({ detail: 'No party with that code. Check it with your friend.' }, { status: 404 }));
  await assert.rejects(party.join('ABC23', 'Mei'), /No party with that code/);
  fetched.mock.mockImplementation(async () => Response.json({ detail: 'Not Found' }, { status: 404 }));
  await assert.rejects(party.create('Mei'), /Can’t reach the race server/, 'an older server without parties');
  fetched.mock.mockImplementation(async () => { throw new TypeError('offline'); });
  await assert.rejects(party.create('Mei'), /Check your internet/);
  assert.equal(party.seat, null);
});

test('a race given up while the line is down stays given up, and the server is told until it knows', async t => {
  const { party, sockets, kept, pass, settle } = phone(t);
  await party.create('Mei');
  await settle();
  sockets[0].open();
  const race = (id, status) => ({ id, over: false, racers: [{ id: 1, status }] });
  sockets[0].say(lobbyState(race(3, 'flying')));
  sockets[0].onclose();
  party.quit(3);
  await pass(600);
  sockets[1].open();
  sockets[1].say(lobbyState(race(3, 'flying')));
  assert.equal(party.declined(3), true);
  await pass(1500);
  assert.ok(sockets[1].take('quit').some(({ r }) => r === 3));
  sockets[1].say(lobbyState(race(3, 'out')));
  await pass(3000);
  assert.equal(sockets[1].take('quit').length, 0);
  sockets[1].say(lobbyState(race(4, 'flying')));
  assert.equal(party.declined(4), false, 'the next one is on offer again');
  sockets[1].onclose();
  party.quit(4);
  assert.deepEqual(JSON.parse(kept.get('shoo-party')).declined, [4]);
  assert.equal(party.resume(), true); // (a reload)
  await settle();
  sockets.at(-1).open();
  sockets.at(-1).say(lobbyState(race(4, 'flying')));
  assert.equal(party.declined(4), true);
  await pass(1100);
  assert.ok(sockets.at(-1).take('quit').some(({ r }) => r === 4));
});

test('a phone whose clock stood still finds the right time again', async t => {
  const { party, sockets, heard, page, pass, settle } = phone(t);
  await party.create('Mei');
  await settle();
  sockets[0].open();
  sockets[0].say(lobbyState());
  const answer = ahead => { for (const { c } of sockets[0].take('ping')) sockets[0].say({ t: 'pong', c, s: c + ahead }); };
  for (let i = 0; i < 30; i++) { await pass(250); answer(1000); }
  const steady = party.now() - performance.now();
  await pass(2500);
  answer(1008); // (a small wobble is no reason to jump)
  assert.equal(party.now() - performance.now(), steady);
  page.hidden = true;
  page.hidden = false; // (five seconds asleep, which its own clock doesn't know about)
  assert.equal(party.synced, true);
  page.dispatchEvent(new Event('visibilitychange'));
  assert.equal(party.synced, false, 'no joining a race by the old time');
  const told = heard('state').length;
  answer(6000);
  assert.equal(party.synced, true);
  assert.equal(heard('state').length, told + 1, 'and then the state is looked at again');
  assert.ok(Math.abs(party.now() - performance.now() - 6000) < 60);
});

test('changing your mind while joining gives the seat back', async t => {
  const { party, sockets, fetched, settle } = phone(t);
  let wanted = true;
  const joining = party.join('ABC23', 'Mei', () => wanted);
  wanted = false;
  assert.equal(await joining, null);
  await settle();
  assert.equal(party.seat, null);
  assert.equal(sockets.length, 0);
  assert.match(fetched.mock.calls.at(-1).arguments[0], /room\/leave$/);
});

test('a browser that forbids storage can still have a party', t => {
  const { party } = phone(t);
  assert.ok(party);
  const before = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
  t.after(() => before ? Object.defineProperty(globalThis, 'sessionStorage', before) : delete globalThis.sessionStorage);
  const other = createParty({ address: async () => null, on: {}, WebSocket: class {} });
  assert.equal(other.resume(), false);
});
