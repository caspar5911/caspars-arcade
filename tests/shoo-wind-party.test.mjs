// 🌀 Fan Wind with friends: everyone's news adds up, rivals are drawn where they are, and the computer's pigeons are the same
// everywhere.
import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.location = { search: '?race=1' }; // (as on the test link: before anything is loaded)
const { BOTS, createBot, flying, RACE_VERSION, raceCourse, sharedLuck, startRacer, stepAgain, stepBot } = await import('../games/shoo/public/race.mjs');
const { countRival, createRival, hearRival, newsOf, STUN_TICKS, viewRival } = await import('../games/shoo/public/rivals.mjs');
const { KINDS } = await import('../games/shoo/public/chaos.mjs');
const { autopilot } = await import('../games/shoo/public/engine.mjs');
const { partyRace } = await import('./shoo-chaos-flights.mjs');
const course = seed => raceCourse(seed, 'pure', { powers: true, kopi: true, wind: true });
const wire = (id, { k, f, y, vy, w, stun, score, g, b, u }) => [id, k, f, y, vy, w, stun, score, g, b, u];

test('what a phone tells is what the server allows (WIND_RULES, WIND_TICKS and WIND_MOST in shoo_rooms.py)', () => {
  assert.equal(RACE_VERSION, 16);
  let most = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const bot = createBot(course(seed), { ...BOTS[1], lapse: 0 }, seed % 4, sharedLuck(seed, 1));
    startRacer(bot);
    let last = { k: 0, f: 0, g: 0 };
    const every = 1 + seed % 12; // (the news may come at any pace)
    while (bot.finished === null) {
      stepBot(bot, () => autopilot(bot.run, bot.way.gateAt));
      stepAgain(bot);
      const news = newsOf(bot);
      assert.equal((news.k + news.g - news.f + news.stun) % STUN_TICKS, 0);
      assert.ok(news.stun >= 0 && news.stun <= STUN_TICKS && news.u >= 0 && news.u <= 1);
      if (bot.ticks % every) continue;
      const [dk, df, dg] = [news.k - last.k, news.f - last.f, news.g - last.g];
      assert.ok(dg >= 0 && df - dg >= 0 && df - dg <= dk && dg * 4 < dk * 3 + 4, `${dg} in ${dk}`);
      last = news;
    }
    most = Math.max(most, bot.gained);
  }
  assert.ok(most > 200 && most <= 240 + 550, `${most}`);
});

test('a rival in the wind is drawn where they are although the news is late', () => {
  let blown = 0;
  let [off, all] = [0, 0];
  for (const seed of [3, 12, 40]) {
    const bot = createBot(course(seed), { ...BOTS[0], lapse: 0 }, 0, sharedLuck(seed, 0));
    startRacer(bot);
    const rival = createRival(bot.course, { id: 2, name: 'Bo' }, 'blue');
    const line = [];
    let before;
    let changed = -99;
    for (let tick = 1; bot.finished === null; tick++) {
      const had = bot.sips;
      stepBot(bot, () => autopilot(bot.run, bot.way.gateAt));
      stepAgain(bot);
      if (bot.sips > had || bot.run.phase === 'dead') changed = tick;
      if (tick % 12 === 0) line.push([tick + 12, wire(2, newsOf(bot))]); // (100 ms on the way)
      while (line[0]?.[0] <= tick) hearRival(rival, line.shift()[1], tick);
      countRival(rival, tick);
      const view = viewRival(rival, tick);
      if (before !== undefined && bot.run.phase === 'playing') assert.ok(view.distance - before > -3 && view.distance - before < 9, `${view.distance - before}`);
      before = view.distance;
      if (tick - changed <= 60 || bot.finished !== null) continue; // (once the news of it has arrived)
      all++;
      const ticks = Math.abs(flying(rival) - flying(bot));
      if (ticks > 4) off++; // (more than what still counts as level, see standings)
      assert.ok(ticks <= 7, `${ticks} ticks off`);
      assert.ok(Math.abs(view.distance - bot.run.distance) < 15, `${view.distance - bot.run.distance}`);
      if (bot.wind === 1) {
        blown++;
        assert.ok(view.wind > .3, `${view.wind}`);
      }
    }
  }
  assert.ok(blown > 200, `${blown}`);
  assert.ok(off < all / 200, `${off} of ${all}`);
});

for (const seeds of [[1, 2], [3, 4], [5, 6]]) {
  test(`on slow lines the computer’s pigeons fly in the wind and are attacked the same on every phone (${seeds})`, () => {
    let gained = 0;
    for (const seed of seeds) {
      const { phones } = partyRace(seed * 31, [5, 40, 18], { ai: 3, kinds: KINDS, kopi: true, wind: true }); // (it checks every tick)
      for (const { me, bots } of phones) for (const racer of [me, ...bots]) {
        gained += racer.gained - racer.sips * 60;
        assert.equal(racer.finished - flying(racer), racer.crashes * STUN_TICKS - racer.gained);
      }
    }
    assert.ok(gained > 1000, `${gained}`);
  });
}
