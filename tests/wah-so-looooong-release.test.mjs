import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import {
  CAPTURE_TICKS, FPS, LOCATIONS, PHOTO_COUNT, STRIP, WIDTH, bodySpan, captureTick, createPhoto, sceneAt, scorePhoto,
} from '../games/wah-so-looooong/public/engine.mjs';
import {
  GALLERY_KEY, SAVE_KEY, SAVE_VERSION, bestPhotoIndex, dailyRiver, linkedRiver, loadGallery,
  loadProgress, recordRun, riverLink, saveGallery, saveProgress, shareLine, todayLocal,
} from '../games/wah-so-looooong/public/progress.mjs';

const page = 'https://example.com/arcade/games/wah-so-looooong/';
const assets = new URL('../games/wah-so-looooong/public/', import.meta.url);
const date = '2026-12-20';
const dateAt = day => new Date(Date.UTC(2026, 11, 19 + day)).toISOString().slice(0, 10);

test('28 consecutive Daily Rivers have distinct seeds and authored schedules, with valid captures', () => {
  const seeds = new Set();
  const lineups = new Set();
  const names = new Set();
  const places = new Set();
  for (let day = 0; day < 28; day++) {
    const date = dateAt(day);
    const river = dailyRiver(date);
    assert.deepEqual(linkedRiver(riverLink(page, date)), river);
    seeds.add(river.seed);
    const lineup = [];
    for (let round = 0; round < PHOTO_COUNT; round++) {
      const config = createPhoto(river.seed, round, river.schedule);
      assert.ok(LOCATIONS.includes(config.location));
      lineup.push(config.location + '/' + config.name);
      names.add(config.name);
      places.add(config.location);
      let shutter = 0;
      const columns = [];
      for (let tick = 0; tick < CAPTURE_TICKS; tick++) {
        const scene = sceneAt(config, tick);
        const otter = scene.otters.find(({ id }) => id === 1);
        const frame = captureTick(config, tick, shutter, tick < 10 * FPS ? otter.x : WIDTH);
        const span = bodySpan(frame.scene, frame.columns[0], frame.sourceX + STRIP / 2);
        if (frame.columns[0].part === 'body') assert.ok(span.top < span.bottom);
        else assert.equal(span, null);
        columns.push(...frame.columns);
        shutter = frame.shutter;
        if (frame.finished) {
          assert.equal(frame.timedOut, false);
          break;
        }
      }
      assert.equal(shutter, WIDTH);
      assert.ok(scorePhoto(columns).length > 0);
    }
    lineups.add(lineup.join('|'));
  }
  assert.equal(seeds.size, 28);
  assert.equal(lineups.size, 28);
  assert.equal(names.size, 9);
  assert.deepEqual([...places].sort(), [...LOCATIONS].sort());
  assert.equal(dailyRiver('2026-02-29'), null);
  assert.equal(dailyRiver('2026-12-1'), null);
  assert.equal(linkedRiver(page + '?river=v2-2026-12-20'), null);
  assert.equal(todayLocal({ getFullYear: () => 2026, getMonth: () => 11, getDate: () => 20 }), date);
  assert.equal(todayLocal({ getFullYear: () => 7, getMonth: () => 0, getDate: () => 3 }), '0007-01-03');
});

test('a dive clears the slit and a turn mirrors the body geometry in painter order', () => {
  const config = createPhoto(20261220, 1);
  const diveTick = Math.ceil(config.dive.start * FPS);
  const dive = sceneAt(config, diveTick);
  const warned = sceneAt(config, diveTick - 15);
  assert.equal(warned.bubbling, true);
  assert.equal(dive.otters[0].submerged, true);
  const slit = Math.floor(dive.otters[0].x) - 5;
  assert.equal(captureTick(config, diveTick, slit, slit).columns[0].part, 'background');
  const turn = createPhoto(20261220, 2);
  const turnTick = Math.ceil(turn.turn * FPS) + 1;
  const otter = sceneAt(turn, turnTick).otters.at(-1);
  assert.equal(otter.direction, -1);
  assert.ok(otter.x < WIDTH);
  const bodySlit = Math.floor(otter.x + 6);
  const frame = captureTick(turn, turnTick, bodySlit, bodySlit);
  assert.deepEqual(frame.columns[0], { part: 'body', otter: 1 });
  const span = bodySpan(frame.scene, frame.columns[0], frame.sourceX + STRIP / 2);
  assert.ok(span.top < otter.y && span.bottom > otter.y);
});

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { data, getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
}

test('progress migrates round-two bests, validates versioned saves, and keeps higher daily and length records', () => {
  const storage = memoryStorage({ [SAVE_KEY]: '{"best":3023,"bestV2":1500,"sound":true,"seen":true}' });
  const progress = loadProgress(storage, true);
  assert.deepEqual(progress, {
    version: SAVE_VERSION, best: 1500, legacyBest: 3023, longest: 0,
    daily: {}, sound: true, reduced: true, seen: true,
  });
  const run = (total, length) => ({ mode: 'daily', date, total, photos: [{ score: { length } }] });
  recordRun(progress, run(1000, 680));
  recordRun(progress, run(500, 120));
  assert.equal(saveProgress(storage, progress), true);
  assert.deepEqual(loadProgress(storage), { ...progress, best: 1500, longest: 680, daily: { [date]: 1000 } });
  storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, best: -7, longest: 9000, sound: 1,
    reduced: 'yes', daily: { [date]: 78, '2026-02-29': 55, '2026-12-21': 1.2 } }));
  assert.deepEqual(loadProgress(storage), {
    version: SAVE_VERSION, best: 0, legacyBest: 0, longest: 0, daily: { [date]: 78 },
    sound: false, reduced: false, seen: false,
  });
  for (const value of ['{broken', '[]', '{"version":999,"sound":true}']) {
    storage.setItem(SAVE_KEY, value);
    assert.deepEqual(loadProgress(storage), loadProgress(undefined));
  }
  assert.equal(saveProgress(undefined, progress), false);
});

test('stale tabs merge bests and daily records while saving only the setting they changed', () => {
  const storage = memoryStorage({ [SAVE_KEY]: '{"best":900}' });
  const first = loadProgress(storage);
  const second = loadProgress(storage);
  const run = (date, total, length) => ({ mode: 'daily', date, total, photos: [{ score: { length } }] });
  recordRun(first, run(date, 800, 580));
  recordRun(first, run('2026-12-21', 300, 190));
  first.seen = true;
  assert.equal(saveProgress(storage, first, { sound: true }), true);

  recordRun(second, run(date, 400, 310));
  recordRun(second, run('2026-12-22', 620, 450));
  assert.equal(saveProgress(storage, second, { reduced: true }), true);
  const merged = {
    version: SAVE_VERSION, best: 800, legacyBest: 900, longest: 580,
    daily: { [date]: 800, '2026-12-21': 300, '2026-12-22': 620 },
    seen: true, sound: true, reduced: true,
  };
  assert.deepEqual(second, merged);
  assert.deepEqual(loadProgress(storage), merged);

  assert.equal(saveProgress(storage, first), true);
  assert.deepEqual(loadProgress(storage), merged);
});

test('gallery validates its version and is capped at six without clobbering saves when full or out of space', () => {
  const storage = memoryStorage();
  const prior = { image: 'data:image/png;base64,iVBORw0KGgoAAA=', label: 'Otter at Marina Bay.' };
  const photos = Array(6).fill(prior);
  assert.equal(saveGallery(storage, photos), true);
  assert.deepEqual(loadGallery(storage), photos);
  assert.equal(saveGallery(storage, [...photos, prior]), false);
  assert.equal(saveGallery(storage, [{ ...prior, image: 'https://example.com/image.png' }]), false);
  const quota = { ...storage, setItem() { throw new DOMException('Full', 'QuotaExceededError'); } };
  assert.equal(saveGallery(quota, []), false);
  assert.deepEqual(loadGallery(quota), photos);
  assert.equal(saveGallery(storage, [prior]), true);
  assert.deepEqual(loadGallery(storage), [prior]);
  for (const bad of ['{broken', '{"version":999,"photos":[]}', '{"version":1,"photos":[null]}']) {
    storage.setItem(GALLERY_KEY, bad);
    assert.deepEqual(loadGallery(storage), []);
  }
});

test('sharing names the real best photo, raw measured length and adjusted score, including a blank outing', () => {
  const photo = (length, points, location) => ({ location, score: { length, points } });
  const run = {
    date, mode: 'daily', total: 736,
    photos: [photo(411, 308, 'Bishan Park'), photo(350, 428, 'Marina Bay'), photo(0, 0, 'Bishan Park')],
  };
  assert.equal(bestPhotoIndex(run.photos), 1);
  assert.equal(bestPhotoIndex([run.photos[1], run.photos[1]]), 0);
  const text = shareLine(run, page + '?old=1#result');
  assert.match(text, /Daily River 2026-12-20 · 73\.6 m total score/);
  assert.match(text, /42\.8 m scored · 35\.0 m of otter.*Marina Bay/);
  assert.ok(text.endsWith(page + '?river=v1-2026-12-20'));
  const blank = shareLine({ mode: 'practice', total: 0, photos: [run.photos[2]] }, page + '?river=v1-' + date);
  assert.match(blank, /0\.0 m total score.*\n.*No otter measured/);
  assert.ok(blank.endsWith(page));
});

test('the versioned worker caches only this game and reopens daily links offline', async () => {
  const names = readdirSync(assets).filter(name => /\.(mjs|css)$/.test(name));
  const urls = names.map(name => './assets/42/' + name);
  const source = readFileSync(new URL('sw.js', assets), 'utf8')
    .replace("'__BUILD__'", '"42"').replace('__FILES__', JSON.stringify(urls));
  const listeners = new Map();
  const kept = new Map();
  const deleted = [];
  let online = true;
  let assetsAvailable = true;
  let html = '<meta name="wah-so-looooong-build" content="42">';
  let installs = 0;
  let claims = 0;
  const cache = {
    async addAll(files) {
      if (!assetsAvailable) throw new Error('missing versioned asset');
      for (const file of files) kept.set(file, new Response(file));
    },
    async match(request) { return kept.get(request.url ?? request)?.clone(); },
    async put(url, response) { kept.set(url, response); },
  };
  runInNewContext(source, {
    URL, self: {
      location: new URL('sw.js', page), addEventListener: (name, fn) => listeners.set(name, fn),
      skipWaiting() { installs++; }, clients: { claim() { claims++; } },
    },
    caches: {
      open: async name => { assert.equal(name, 'wah-so-looooong-offline-42'); return cache; },
      keys: async () => ['wah-so-looooong-offline-41', 'shoo-offline'],
      delete: async name => deleted.push(name),
    },
    fetch: async (request, options) => {
      if (options?.cache === 'reload') assert.equal(request, page + 'index.html');
      if (!online) throw new Error('offline');
      return new Response(html);
    },
  });
  const life = name => new Promise((resolve, reject) => listeners.get(name)({ waitUntil: task => task.then(resolve, reject) }));
  function request(url, mode, method = 'GET') {
    let reply;
    listeners.get('fetch')({ request: { url, mode, method }, respondWith: response => { reply = response; } });
    return reply;
  }
  for (const invalid of ['41', 'development', '42x']) {
    html = '<meta name="wah-so-looooong-build" content="' + invalid + '">';
    await assert.rejects(life('install'), /builds differ/);
    assert.equal(kept.size, 0);
  }
  html = '<!-- <meta name="wah-so-looooong-build" content="42"> -->';
  await assert.rejects(life('install'), /builds differ/);
  html = '<meta name="wah-so-looooong-build" content="42">';
  assetsAvailable = false;
  await assert.rejects(life('install'), /missing versioned asset/);
  assert.equal(installs, 0);
  assert.deepEqual(deleted, []);
  assetsAvailable = true;
  await life('install');
  assert.equal(installs, 1);
  const missing = new URL(urls[0], page).href;
  const assetResponse = kept.get(missing);
  kept.delete(missing);
  await assert.rejects(life('activate'), /offline build is incomplete/);
  assert.equal(claims, 0);
  assert.deepEqual(deleted, []);
  kept.set(missing, assetResponse);
  await life('activate');
  assert.equal(claims, 1);
  assert.deepEqual(deleted, ['wah-so-looooong-offline-41']);
  assert.equal(kept.size, urls.length + 1);
  html = '<meta name="wah-so-looooong-build" content="43">';
  assert.match(await (await request(page, 'navigate')).text(), /43/);
  html = '<meta name="wah-so-looooong-build" content="41">';
  assert.match(await (await request(page, 'navigate')).text(), /42/);
  online = false;
  assert.match(await (await request(riverLink(page, date), 'navigate')).text(), /42/);
  assert.match(await (await request(page + 'index.html', 'navigate')).text(), /42/);
  for (const url of urls) {
    const asset = new URL(url, page).href;
    assert.equal(await (await request(asset, 'cors')).text(), asset);
  }
  assert.equal(request('https://third-party.example/', 'navigate'), undefined);
  assert.equal(request('https://example.com/arcade/', 'navigate'), undefined);
  assert.equal(request(page, 'navigate', 'POST'), undefined);
});
