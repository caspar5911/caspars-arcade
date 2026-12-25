// 🧪 Kopi Boost with friends, on the test link: everyone's news adds up, and the computer's pigeons are the same everywhere.
import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.location = { search: '?race=1' }; // (as on the test link: before anything is loaded)
const { BOOST_TICKS, BOTS, createBot, flying, raceCourse, sharedLuck, standingsNow, startRacer, stepAgain, stepBot } = await import('../games/shoo/public/race.mjs');
const { countRival, createRival, hearRival, newsOf, STUN_TICKS, viewRival } = await import('../games/shoo/public/rivals.mjs');
const { KINDS } = await import('../games/shoo/public/chaos.mjs');
const { autopilot } = await import('../games/shoo/public/engine.mjs');
const { partyRace } = await import('./shoo-chaos-flights.mjs');
const course = seed => raceCourse(seed, 'pure', { powers: true, kopi: true });
const wire = (id, { k, f, y, vy, w, stun, score, g, b }) => [id, k, f, y, vy, w, stun, score, g, b];

test('what a phone tells adds up the way the server checks it, with the extra ticks told apart', () => {
  let sips = 0;
  for (const seed of [3, 12, 40]) {
    const bot = createBot(course(seed), BOTS[1], 1, sharedLuck(seed, 1));
    startRacer(bot);
    let last = { k: 0, f: 0, g: 0 };
    while (bot.finished === null) {
      stepBot(bot, () => autopilot(bot.run, bot.way.gateAt));
      stepAgain(bot);
      const news = newsOf(bot);
      assert.equal((news.k + news.g - news.f + news.stun) % STUN_TICKS, 0);
      assert.ok(news.stun >= 0 && news.stun <= STUN_TICKS && news.b >= 0 && news.b <= BOOST_TICKS);
      const [dk, df, dg] = [news.k - last.k, news.f - last.f, news.g - last.g];
      assert.ok(dg >= 0 && df - dg >= 0 && df - dg <= dk && news.g <= BOOST_TICKS);
      if (bot.ticks % 12 === 0) {
        assert.ok(dg * 4 <= dk + 3, `${dg} in ${dk}`);
        last = news;
      }
    }
    sips += bot.sips;
  }
  assert.ok(sips > 2);
});

test('a rival with a kopi is drawn where they are although the news is late, and level is level', () => {
  let boosted = 0;
  for (const seed of [3, 12]) {
    const bot = createBot(course(seed), { ...BOTS[0], lapse: 0 }, 0, sharedLuck(seed, 0));
    startRacer(bot);
    const rival = createRival(bot.course, { id: 2, name: 'Bo' }, 'blue');
    const line = [];
    let before;
    let sipped = -99;
    for (let tick = 1; bot.finished === null; tick++) {
      const had = bot.sips;
      stepBot(bot, () => autopilot(bot.run, bot.way.gateAt));
      stepAgain(bot);
      if (bot.sips > had || bot.run.phase === 'dead') sipped = tick;
      if (tick % 12 === 0) line.push([tick + 12, wire(2, newsOf(bot))]); // (100 ms on the way)
      while (line[0]?.[0] <= tick) hearRival(rival, line.shift()[1], tick);
      countRival(rival, tick);
      const view = viewRival(rival, tick);
      if (before !== undefined && bot.run.phase === 'playing') assert.ok(view.distance - before > -3 && view.distance - before < 9, `${view.distance - before}`);
      before = view.distance;
      if (tick - sipped > 60 && bot.finished === null) { // (once the news of it has arrived)
        assert.ok(Math.abs(flying(rival) - flying(bot)) <= 1, `${flying(rival)} ${flying(bot)}`);
        assert.ok(Math.abs(view.distance - bot.run.distance) < 5);
        assert.deepEqual(standingsNow([bot, rival], 'pure', tick).map(({ place }) => place), [1, 1]);
        if (bot.boost > 0) {
          boosted++;
          assert.ok(view.boosted);
        }
      }
    }
  }
  assert.ok(boosted > 100, `${boosted}`);
});

for (const seeds of [[1, 2], [3, 4], [5, 6]]) {
  test(`on slow lines the computer’s pigeons drink and are attacked the same on every phone (${seeds})`, () => {
    let sips = 0;
    for (const seed of seeds) {
      const { phones } = partyRace(seed * 31, [5, 40, 18], { ai: 3, kinds: KINDS, kopi: true }); // (it checks every tick)
      for (const { me, bots } of phones) for (const racer of [me, ...bots]) {
        sips += racer.sips;
        assert.equal(racer.finished - flying(racer), racer.crashes * STUN_TICKS - racer.gained);
      }
    }
    assert.ok(sips > 10);
  });
}
