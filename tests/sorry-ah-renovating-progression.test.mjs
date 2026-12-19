import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import {
  canStart, CONTRACTS, createRun, difficulty, hiddenAt, RUN_TICKS, shareText, SOUNDS, STAGE_TICKS, step,
} from '../games/sorry-ah-renovating/public/engine.mjs';
import {
  dailySeed, gameLink, loadProgress, modeFromLink, recordRun, runResult, SAVE_KEY, saveProgress,
} from '../games/sorry-ah-renovating/public/progress.mjs';

const PAGE = 'https://example.test/games/sorry-ah-renovating/';
const dayMs = 86_400_000;

function playClean(run) {
  while (!run.reason) {
    const slot = [1, 0].find((index) => canStart(run, index) && hiddenAt(run, run.offers[index].kind, run.tick));
    step(run, slot);
  }
  return run;
}

test('28 consecutive date keys have distinct, valid and reproducible schedules through shared links', () => {
  const seeds = new Set();
  const schedules = new Set();
  for (let offset = 0; offset < 28; offset++) {
    const date = new Date(Date.UTC(2026, 11, 20) + offset * dayMs).toISOString().slice(0, 10);
    const mode = 'daily:' + date;
    const seed = dailySeed(date);
    assert.ok(Number.isInteger(seed));
    seeds.add(seed);
    const link = gameLink(PAGE + '?noise=1#top', mode);
    assert.equal(modeFromLink(link), mode);
    assert.equal(link, PAGE + '?v=1&daily=' + date);
    const run = createRun(seed);
    assert.deepEqual(createRun(dailySeed(modeFromLink(link).slice(6))), run);
    schedules.add(JSON.stringify(run.covers));
    assert.deepEqual(run.covers[0], { start: 220, end: 510, kind: 'train' });
    assert.equal(hiddenAt(run, run.offers[0].kind, 220), true);
    for (const [index, band] of run.covers.entries()) {
      assert.ok(SOUNDS[band.kind]);
      assert.ok(band.start < RUN_TICKS && band.end > band.start);
      assert.ok(index === 0 || band.start > run.covers[index - 1].end);
    }
    assert.ok(runResult(playClean(run)).complete, date);
  }
  assert.equal(seeds.size, 28);
  assert.equal(schedules.size, 28);
  assert.equal(modeFromLink(PAGE + '?v=1&daily=2026-02-30'), 'practice');
  assert.equal(modeFromLink(PAGE + '?v=2&daily=2026-02-01'), 'practice');
  assert.equal(modeFromLink(PAGE + '?v=1&contract=missing'), 'practice');
});

test('the three stages begin at 0, 30 and 60 seconds, and all six contracts can earn gold', () => {
  for (const tick of [0, 2999, 3000, 5999, 6000, 9000]) {
    assert.equal(difficulty(tick).stage, Math.min(2, Math.floor(tick / STAGE_TICKS)));
  }
  assert.equal(CONTRACTS.length, 6);
  for (const contract of CONTRACTS) {
    assert.equal(modeFromLink(gameLink(PAGE, contract.id)), contract.id);
    const run = playClean(createRun(contract.seed, contract));
    assert.equal(run.tick, RUN_TICKS);
    assert.deepEqual(runResult(run), { percent: 100, complete: true, medals: 3 }, contract.id);
    assert.equal(runResult({ ...run, complaints: 1 }).medals, 2);
    assert.equal(runResult({ ...run, progress: Math.ceil((contract.goal ?? 115) * 0.8) }).medals, 1);
    assert.equal(runResult({ ...run, reason: 'complaints' }).medals, 0);
  }
});

test('versioned saves retain settings, daily records, medals and higher records, and migrate draft preferences', () => {
  const map = new Map([['sorry-ah-best', '111'], ['sorry-ah-effects', 'off'], ['sorry-ah-played', '1']]);
  const storage = { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) };
  const data = loadProgress(storage);
  const stale = loadProgress(storage);
  assert.equal(data.records.practice.score, 111);
  assert.equal(data.effects, false);
  assert.equal(data.played, true);
  data.sound = true;
  const daily = 'daily:2026-12-20';
  const full = playClean(createRun(dailySeed(daily.slice(6))));
  recordRun(data, daily, full);
  recordRun(data, daily, createRun(2));
  const contract = CONTRACTS[0];
  recordRun(data, contract.id, playClean(createRun(contract.seed, contract)));
  saveProgress(storage, data, { sound: true });
  assert.equal(JSON.parse(map.get(SAVE_KEY)).version, 1);
  assert.deepEqual(loadProgress(storage), data);
  assert.equal(data.records[daily].score, full.points);
  assert.equal(data.records[daily].clean, 0);
  assert.equal(data.records[contract.id].medals, 3);
  const nextDaily = 'daily:2026-12-21';
  recordRun(stale, nextDaily, full);
  recordRun(stale, daily, createRun(2));
  saveProgress(storage, stale, { effects: true });
  assert.deepEqual(loadProgress(storage), {
    ...data, effects: true, records: { ...data.records, [nextDaily]: stale.records[nextDaily] },
  });
  saveProgress(storage, data);
  assert.equal(loadProgress(storage).effects, true);
  assert.deepEqual(loadProgress(storage).records, stale.records);
});

test('missing, blocked, corrupt and unsupported saves can all play and record a run', () => {
  const blocked = () => { throw new Error('blocked'); };
  const values = [null, '{', '{"version":2}', '{"version":1,"records":{"practice":{"score":-1,"percent":560,"clean":0}}}'];
  const stores = [undefined, { getItem: blocked, setItem: blocked },
    ...values.map((value) => ({ getItem: (key) => key === SAVE_KEY ? value : null, setItem: blocked }))];
  for (const storage of stores) {
    const data = loadProgress(storage);
    assert.ok(!data.records.practice?.score);
    const run = playClean(createRun(17));
    const result = recordRun(data, 'practice', run);
    assert.equal(result.record.score, run.points);
    assert.equal(result.improved, true);
    assert.doesNotThrow(() => saveProgress(storage, data));
  }
});

test('share text counts actual distinct cover windows and reports incomplete and idle runs truthfully', () => {
  const run = createRun(21);
  run.covers = [
    { start: 0, end: 100, kind: 'train' }, { start: 110, end: 150, kind: 'train' },
    { start: 160, end: 230, kind: 'dog' }, { start: 240, end: 300, kind: 'thunder' },
  ];
  assert.match(shareText(run), /0%.*Score 0.*Complaints: 0.*Covers used: none\./);
  for (const tick of [0, 36, 110, 160]) {
    while (run.tick < tick) step(run);
    step(run, 0);
  }
  const mode = 'daily:2026-12-20';
  const link = gameLink(PAGE, mode);
  const text = shareText(run, link, 'Daily Flat 2026-12-20 (local date)');
  assert.match(text, /3%.*Daily Flat 2026-12-20 \(local date\).*Score 4\. Complaints: 0\. Covers used: 2 MRT trains and 1 dog bark\./);
  assert.doesNotMatch(text, /thunder/);
  assert.ok(text.endsWith('\n' + link));
  assert.equal(gameLink(PAGE + '?v=1&daily=2026-12-20', 'practice'), PAGE);
});

test('offline worker keeps its page and game files for draft and versioned builds', async () => {
  const source = await readFile(new URL('../games/sorry-ah-renovating/public/sw.js', import.meta.url), 'utf8');
  const files = ['app.mjs', 'engine.mjs', 'progress.mjs', 'style.css', 'timeline.mjs'];
  for (const build of [null, '123']) {
    const assetPath = build ? 'assets/' + build + '/' : '';
    const script = build ? source.replace("'__BUILD__'", JSON.stringify(build))
      .replace('__FILES__', JSON.stringify(files.map((file) => './' + assetPath + file))) : source;
    const listeners = new Map();
    const kept = new Map();
    const cacheName = 'sorry-ah-renovating-offline-' + (build ?? 'development-v1');
    const requestUrl = (request) => request.url ?? String(request);
    const page = '<meta name="sorry-ah-renovating-build" content="' + (build ?? 'development') + '">';
    let missingAsset = false;
    const cache = {
      addAll: async (requests) => {
        if (missingAsset) throw new Error('missing asset');
        for (const request of requests) {
          const url = requestUrl(request);
          kept.set(url, new Response(url));
        }
      },
      put: async (request, response) => kept.set(requestUrl(request), response),
    };
    const oldCache = 'sorry-ah-renovating-offline-obsolete';
    const deleted = [];
    const caches = {
      open: async (name) => { assert.equal(name, cacheName); return cache; },
      keys: async () => [cacheName, oldCache, 'shoo-offline'],
      delete: async (name) => deleted.push(name),
      match: async (request, { cacheName: name }) => {
        assert.equal(name, cacheName);
        return kept.get(requestUrl(request))?.clone();
      },
    };
    let online = true;
    const updated = page + '<title>Renovating</title>';
    const stale = '<meta name="sorry-ah-renovating-build" content="122">';
    let onlinePage = build ? stale : updated;
    let waiting = 0;
    runInNewContext(script, {
      URL, Request, caches,
      fetch: async (request) => {
        if (request.mode !== 'navigate') {
          assert.equal(request.url, PAGE + 'index.html');
          assert.equal(request.cache, 'reload');
        }
        if (online) return new Response(onlinePage);
        throw new Error('offline');
      },
      self: {
        location: new URL('sw.js', PAGE),
        addEventListener: (type, listener) => listeners.set(type, listener),
        skipWaiting() { waiting++; },
        clients: { claim() {} },
      },
    });
    const dispatch = (type, request) => {
      let response;
      listeners.get(type)({ request, waitUntil: (p) => { response = p; }, respondWith: (p) => { response = p; } });
      return response;
    };
    if (build) {
      await assert.rejects(dispatch('install'), /does not match/);
      onlinePage = updated;
      missingAsset = true;
      await assert.rejects(dispatch('install'), /missing asset/);
      assert.equal(waiting, 0);
      assert.equal(kept.size, 0);
      assert.deepEqual(deleted, []);
      missingAsset = false;
    }
    await dispatch('install');
    assert.equal(waiting, 1);
    assert.deepEqual(deleted, []);
    await dispatch('activate');
    assert.deepEqual(deleted, [oldCache]);
    assert.deepEqual([...kept.keys()].sort(), [PAGE, ...files.map((file) => PAGE + assetPath + file)].sort());
    const navigate = { method: 'GET', mode: 'navigate', url: PAGE + '?v=1&daily=2026-12-20' };
    assert.equal(await (await dispatch('fetch', navigate)).text(), updated);
    onlinePage = stale;
    assert.equal(await (await dispatch('fetch', navigate)).text(), stale);
    online = false;
    assert.equal(await (await dispatch('fetch', navigate)).text(), updated);
    for (const file of files) {
      const url = PAGE + assetPath + file;
      assert.equal(await (await dispatch('fetch', { method: 'GET', url })).text(), url);
    }
    assert.equal(dispatch('fetch', { method: 'GET', url: 'https://example.test/' }), undefined);
  }
});
