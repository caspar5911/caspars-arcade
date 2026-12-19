import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import {
  HAZARDS, HZ, ITEMS, ROUTES, TRIPS, WARNING, createRun, currentOffer, handWeight, shareText, step, warningFor,
} from '../games/one-trip-only/public/engine.mjs';
import {
  bestFor, dailyChallenge, dailyFromUrl, localDate, loadProgress, recordResult, resultUrl, saveProgress,
} from '../games/one-trip-only/public/progress.mjs';

const files = new URL('../games/one-trip-only/public/', import.meta.url);
const page = 'https://arcade.example/games/one-trip-only/';
const key = 'one-trip-only:progress';

function runBot(run, onTrip = () => {}) {
  onTrip(run);
  for (let ticks = 0; ticks < 90 * HZ && run.phase !== 'results'; ticks++) {
    const offer = run.phase === 'loading' && currentOffer(run);
    const action = offer ? (handWeight(run.hands.left) <= handWeight(run.hands.right) ? 'left' : 'right')
      : warningFor(run)?.ready ? 'dash' : undefined;
    const next = step(run, { action, lean: Math.abs(run.tilt) > 0.11 ? -Math.sign(run.tilt) : 0 });
    if (next.trip !== run.trip) onTrip(next);
    run = next;
  }
  assert.equal(run.phase, 'results');
  return run;
}

test('28 UTC dates reproduce distinct playable lists across month and year boundaries', () => {
  const seeds = new Set();
  const lists = new Set();
  const routes = new Set();
  for (let offset = 0; offset < 28; offset++) {
    const date = new Date(Date.UTC(2026, 11, 18 + offset)).toISOString().slice(0, 10);
    const challenge = dailyChallenge(date);
    assert.equal(challenge.date, date);
    assert.ok(Number.isInteger(challenge.seed) && challenge.seed >= 0 && challenge.seed < 2 ** 32);
    seeds.add(challenge.seed);
    const start = createRun(challenge.seed, { mode: 'daily', date });
    assert.deepEqual(dailyFromUrl(resultUrl(page, start)), challenge);
    assert.deepEqual(start, createRun(dailyFromUrl(resultUrl(page, start)).seed, { mode: 'daily', date }));
    const list = [];
    const result = runBot(start, trip => {
      routes.add(trip.route);
      assert.equal(trip.queue.length, TRIPS[trip.trip].items);
      assert.ok(trip.queue.every(id => Object.hasOwn(ITEMS, id)));
      assert.deepEqual(new Set(trip.hazards.map(event => event.id)), new Set(HAZARDS.map(event => event.id)));
      assert.ok(trip.hazards.every((event, index) => event.tick > (trip.hazards[index - 1]?.tick ?? 0) + WARNING));
      assert.ok(trip.hazards.at(-1).tick < TRIPS[trip.trip].walkSeconds * HZ);
      list.push([trip.queue, trip.hazards.map(({ id, tick, direction }) => [id, tick, direction])]);
    });
    assert.equal(result.reason, 'delivered', date);
    assert.equal(result.receipts.length, 3);
    lists.add(JSON.stringify(list));
  }
  assert.equal(seeds.size, 28);
  assert.equal(lists.size, 28);
  assert.equal(routes.size, 6);
  assert.equal(new Set(ROUTES.map(route => route.hazards.map(event => event.id).join())).size, 6);
  for (const date of ['2026-02-29', '2026-13-01', '2026-2-01', '', null]) assert.equal(dailyChallenge(date), null);
  assert.equal(dailyChallenge('2028-02-29').date, '2028-02-29');
  assert.equal(dailyFromUrl(page + '?daily=2026-12-18&v=2'), null);
});

test('default daily challenge uses the player local calendar date', () => {
  const originalTz = process.env.TZ;
  process.env.TZ = 'Asia/Singapore';
  try {
    const now = new Date('2026-12-19T16:30:00.000Z');
    assert.equal(localDate(now), '2026-12-20');
    assert.equal(dailyChallenge().date, localDate());
  } finally {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  }
});

test('receipts reconcile scores, grocery packages and individual casualties', () => {
  const run = runBot(createRun(997));
  for (const receipt of run.receipts) {
    assert.equal(receipt.loaded, receipt.delivered + receipt.lost + receipt.undelivered);
    assert.equal(receipt.undelivered, 0);
  }
  assert.equal(run.score, run.receipts.reduce((total, receipt) => total + receipt.points, 0));
  assert.equal(run.delivered, run.receipts.reduce((total, receipt) => total + receipt.delivered, 0));
  assert.equal(run.bestTrip, Math.max(...run.receipts.map(receipt => receipt.delivered)));
  assert.deepEqual(run.losses, Object.fromEntries(Object.keys(run.losses).map(id => [
    id, run.receipts.reduce((total, receipt) => total + (receipt.losses[id] ?? 0), 0),
  ])));

  const bags = { left: ['eggs', 'rice'], right: ['rice'] };
  let timedOut = step({ ...createRun(1), hands: bags }, { action: 'go' });
  for (let tick = 0; tick < timedOut.hazards[0].tick; tick++) timedOut = step(timedOut);
  assert.deepEqual(timedOut.tripLosses, { eggs: 6 });
  timedOut = step({ ...timedOut, elapsed: TRIPS[0].walkSeconds * HZ + TRIPS[0].slackTicks - 1 });
  assert.deepEqual(timedOut.receipts, [
    { loaded: 3, delivered: 0, lost: 1, undelivered: 2, points: 0, losses: { eggs: 6 }, reason: 'timeout' },
  ]);
  assert.equal(runBot(createRun(1, { mode: 'practice' })).receipts.length, 1);
  assert.equal(step(createRun(1), { action: 'go' }).receipts[0].reason, 'empty');
});

test('countersteering the scooter keeps exposed oranges in the heavier bag', () => {
  const start = step({ ...createRun(1), hands: { left: ['rice'], right: ['rice', 'oranges'] } }, { action: 'go' });
  const scooter = start.hazards.find(event => event.id === 'scooter');
  const approach = { ...start, tilt: scooter.direction * 0.08, distance: scooter.tick - 1 };
  assert.deepEqual(step(approach).tripLosses, { oranges: 1 });
  assert.deepEqual(step(approach, { lean: -scooter.direction }).tripLosses, {});
});

function memoryStorage(entries = []) {
  const values = new Map(entries);
  return () => ({
    getItem: name => values.get(name) ?? null,
    setItem: (name, value) => values.set(name, value),
  });
}

test('versioned progress validates fields and retains records across restarts and modes', () => {
  const storage = memoryStorage([['one-trip-only:best', '37'], ['one-trip-only:tutorial', 'seen']]);
  let progress = loadProgress(storage);
  assert.equal(progress.bestScore, 37);
  assert.equal(progress.tutorialSeen, true);
  const standard = runBot(createRun(1));
  const practice = runBot(createRun(1, { mode: 'practice' }));
  const { date, seed } = dailyChallenge('2026-12-18');
  const daily = runBot(createRun(seed, { mode: 'daily', date }));
  for (const run of [standard, practice, daily]) {
    progress = recordResult(progress, run);
    progress = recordResult(progress, { ...run, score: 0, bestTrip: 0 });
    assert.equal(bestFor(progress, run), run.score);
  }
  assert.equal(progress.bestTrip, Math.max(standard.bestTrip, practice.bestTrip, daily.bestTrip));
  progress.sound = true;
  progress.gentle = true;
  saveProgress(storage, progress);
  assert.equal(JSON.parse(storage().getItem(key)).version, 1);
  assert.deepEqual(loadProgress(storage), progress);
  const tampered = { version: 1, bestScore: '800', bestTrip: 13, practiceBest: -1, sound: 'true', daily: {
    [date]: 30, '2026-02-29': 90, '2026-12-19': 99999,
  } };
  assert.deepEqual(loadProgress(memoryStorage([[key, JSON.stringify(tampered)]])), {
    version: 1, bestScore: 0, bestTrip: 0, practiceBest: 0, sound: false, gentle: false, tutorialSeen: false, daily: { [date]: 30 },
  });
});

test('missing, corrupt and disabled storage still allow play and session records', () => {
  for (const storage of [
    memoryStorage(), memoryStorage([[key, '{']]), memoryStorage([[key, 'null']]),
    memoryStorage([[key, '{"version":7,"bestScore":100}']]), () => undefined,
    () => { throw new Error('blocked'); },
    () => ({ getItem: () => null, setItem: () => { throw new Error('quota'); } }),
  ]) {
    const progress = loadProgress(storage, true);
    assert.equal(progress.bestScore, 0);
    assert.equal(progress.gentle, true);
    const result = runBot(createRun(1, { mode: 'practice' }));
    assert.equal(result.reason, 'delivered');
    const updated = recordResult(progress, result);
    assert.doesNotThrow(() => saveProgress(storage, updated));
    assert.equal(updated.practiceBest, result.score);
  }
});

test('sharing reports best single trip, run total, real casualties and the playable date link', () => {
  const { date, seed } = dailyChallenge('2026-12-18');
  const run = runBot(createRun(seed, { mode: 'daily', date }));
  assert.ok(run.delivered > run.bestTrip);
  const url = resultUrl(page + '?unused=1#old', run);
  const label = shareText(run, url);
  assert.ok(label.includes(`Daily Shopping List ${date} ${run.score} pts. Carried ${run.bestTrip} items in ONE trip.`));
  assert.ok(!label.includes(`Carried ${run.delivered} items`));
  assert.ok(label.endsWith(`\n${page}?daily=${date}&v=1`));
  const failed = step(createRun(), { action: 'go' });
  assert.equal(shareText(failed, resultUrl(page, failed)), `One Trip Only! 0 pts. No groceries reached the doorstep. Casualties: none. Pride: bruised.\n${page}`);
  assert.match(shareText({ ...failed, losses: { eggs: 6, bread: 2 } }), /Casualties: 6 eggs, 2 loaves/);
});

test('stamped worker precaches its release and reopens the daily URL offline', async () => {
  const source = await readFile(new URL('sw.js', files), 'utf8');
  const assets = ['app.mjs', 'engine.mjs', 'progress.mjs', 'render.mjs', 'style.css'].map(file => './assets/42/' + file);
  const stamped = source.replace("'__BUILD__'", '"42"').replace('__FILES__', JSON.stringify(assets));
  const handlers = {};
  const cached = new Map();
  const removed = [];
  let wentOffline = false;
  const html = (await readFile(new URL('index.html', files), 'utf8'))
    .replace('name="one-trip-only-build" content="development"', 'name="one-trip-only-build" content="42"');
  const cache = {
    addAll: async requests => requests.forEach(({ url }) => cached.set(url, url === page ? html : url)),
    match: async url => cached.has(url) ? new Response(cached.get(url)) : undefined,
  };
  runInNewContext(stamped, {
    Request, URL, Set,
    self: {
      location: new URL('sw.js', page), skipWaiting: async () => {}, clients: { claim: async () => {} },
      addEventListener: (type, listener) => { handlers[type] = listener; },
    },
    caches: {
      open: async name => (assert.equal(name, 'one-trip-only-offline-42'), cache),
      match: async (url, options) => (assert.equal(options.cacheName, 'one-trip-only-offline-42'), cache.match(url)),
      keys: async () => ['one-trip-only-offline-41', 'one-trip-only-offline-42', 'shoo-offline'],
      delete: async name => { removed.push(name); },
    },
    fetch: async () => {
      if (wentOffline) throw new TypeError('Offline');
      return new Response('online page');
    },
  });
  for (const type of ['install', 'activate']) {
    let work;
    handlers[type]({ waitUntil: promise => { work = promise; } });
    await work;
  }
  assert.deepEqual([...cached.keys()], [page, ...assets.map(file => new URL(file, page).href)]);
  assert.deepEqual(removed, ['one-trip-only-offline-41']);

  function request(url, mode) {
    let response;
    handlers.fetch({ request: { url, mode, method: 'GET' }, respondWith: promise => { response = promise; } });
    return response;
  }
  const daily = page + '?daily=2026-12-18&v=1';
  assert.equal(await (await request(daily, 'navigate')).text(), 'online page');
  wentOffline = true;
  assert.equal(await (await request(daily, 'navigate')).text(), html);
  assert.equal(await (await request(page + 'assets/42/app.mjs', 'cors')).text(), page + 'assets/42/app.mjs');
  assert.equal(request('https://arcade.example/another-game/', 'navigate'), undefined);
  assert.equal(request(page + 'unknown.json', 'cors'), undefined);
});
