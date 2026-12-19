import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { dailySeed, grade, makeRun, makeTraining, platePose, portionValue, step, summarize, swipe }
  from '../games/half-half-lah/public/engine.mjs';
import { currentStreak, dayKey, linkedDay, loadProgress, recordResult, SAVE_KEY, saveProgress, shareResult }
  from '../games/half-half-lah/public/progress.mjs';

const page = 'https://example.org/arcade/games/half-half-lah/';
const day = '20261220';
const summary = { squares: '🟩🟩🟨🟧🟥', average: 5, perfect: 1, total: 397, bonus: 82 };

test('28 consecutive plates are valid, distinct and reproducible from historical links', () => {
  const menus = new Set();
  const seeds = new Set();
  const foods = new Set();
  for (let i = 0; i < 28; i++) {
    const date = new Date(2026, 11, 20 + i, 12);
    const seed = dailySeed(date.getFullYear(), date.getMonth() + 1, date.getDate());
    assert.equal(seed, Number(dayKey(date)));
    const { menu } = makeRun(seed, true);
    const names = menu.map(dish => dish.name);
    assert.equal(new Set(names).size, 6);
    assert.equal(menu[0].angle, 0);
    assert.equal(menu[0].drift, 0);
    assert.equal(menu[0].topping, null);
    assert.ok(menu[3].topping && menu[4].topping);
    assert.equal(menu[5].bonus, true);
    assert.ok(menu.every(dish => portionValue(dish) > 0));
    for (const dish of menu) foods.add(dish.name);
    const url = shareResult(summary, page, String(seed)).split('\n').at(-1);
    assert.deepEqual(makeRun(Number(linkedDay(url)), true).menu, menu);
    menus.add(names.slice(0, 5).join('|'));
    seeds.add(seed);
  }
  assert.equal(seeds.size, 28);
  assert.equal(menus.size, 28);
  assert.equal(foods.size, 14);
});

test('the daily date follows local midnight, and invalid, ambiguous and unsupported dates fail closed', () => {
  assert.equal(dayKey(new Date(2026, 11, 31, 23, 59, 59)), '20261231');
  assert.equal(dayKey(new Date(2027, 0, 1)), '20270101');
  assert.equal(dailySeed(2028, 2, 29), 20280229);
  for (const date of [[2027, 2, 29], [2027, 13, 1], [2027, 1, 0], [2027, 1.5, 1]]) {
    assert.equal(dailySeed(...date), null);
  }
  for (const query of ['daily=20260230&v=1', 'daily=20261220', 'daily=20261220&v=2', 'daily=2026-12-20&v=1',
    'daily=20261220&daily=20261221&v=1']) {
    assert.equal(linkedDay(page + '?' + query), null);
  }
});

function playTraining(progress) {
  let run = makeTraining();
  for (const dish of run.menu) {
    while (run.stage === 'serve') run = step(run);
    for (let i = 0; i < 1500; i++) run = step(run);
    assert.equal(run.stage, 'aim');
    const { x, y } = platePose(run);
    const cut = shift => { run = swipe(run, [x + shift, y - 130], [x + shift, y + 130]); };
    cut(dish.bonus ? -25 : 0);
    if (dish.bonus) {
      assert.equal(run.stage, 'aim');
      cut(25);
    }
    assert.equal(run.results.at(-1).missed, false);
    while (run.stage === 'reveal') run = step(run);
  }
  assert.equal(run.stage, 'done');
  assert.equal(run.results.length, 3);
  assert.equal(progress.bestAverage, null);
}

test('untimed training remains playable with missing, malformed, or unavailable storage', () => {
  for (const storage of [
    () => ({ getItem: () => null }),
    () => ({ getItem: () => '{' }),
    () => { throw new Error('Storage blocked'); },
    () => null,
  ]) {
    const progress = loadProgress(storage);
    assert.deepEqual(progress, { version: 1, seen: false, sound: false, motion: null, bestAverage: null,
      bestPerfect: 0, daily: {} });
    assert.doesNotThrow(() => saveProgress(progress, storage));
    playTraining(progress);
  }
});

test('versioned saves preserve records across restarts and validate corrupt fields', () => {
  const data = new Map([['half-half-lah.motion', 'true'], ['half-half-lah.seen', 'true']]);
  const storage = () => ({ getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) });
  const progress = loadProgress(storage);
  assert.equal(progress.seen, true);
  assert.equal(progress.motion, true);
  recordResult(progress, summary, day);
  recordResult(progress, { ...summary, average: 7, perfect: 0, bonus: 100 }, day);
  recordResult(progress, { ...summary, average: 3, perfect: 2 }, null);
  saveProgress(progress, storage);
  const raw = JSON.parse(data.get(SAVE_KEY));
  assert.equal(raw.version, 1);
  assert.equal(loadProgress(storage).bestAverage, 3);
  assert.equal(loadProgress(storage).bestPerfect, 2);
  assert.equal(loadProgress(storage).daily[day].bonus, 82);
  data.set(SAVE_KEY, JSON.stringify({ ...raw, motion: false, sound: 'yes', bestAverage: -1, bestPerfect: 99,
    daily: { ...raw.daily, '20260230': summary, '20261221': { ...summary, squares: 'xx' } } }));
  const repaired = loadProgress(storage);
  assert.equal(repaired.motion, false);
  assert.equal(repaired.sound, false);
  assert.equal(repaired.bestAverage, null);
  assert.equal(repaired.bestPerfect, 0);
  assert.deepEqual(Object.keys(repaired.daily), [day]);
  data.set(SAVE_KEY, JSON.stringify({ ...raw, version: 2 }));
  assert.equal(loadProgress(storage).bestAverage, null);
});

test('daily streaks count dates across month and year boundaries and ignore replays', () => {
  const progress = loadProgress(() => null);
  for (const key of ['20261230', '20261231', '20261231', '20270101']) recordResult(progress, summary, key);
  assert.equal(currentStreak(progress.daily, '20270101'), 3);
  assert.equal(currentStreak(progress.daily, '20270102'), 3);
  assert.equal(currentStreak(progress.daily, '20270103'), 0);
});

test('share lists five regular grades and reports only regular error, points and Perfect count', () => {
  const result = summarize({ results: [
    grade([50, 50]), grade([49.4, 50.6]), grade([47.5, 52.5]), grade([45, 55]), grade([100, 0]),
    grade([33.33, 33.33, 33.34]),
  ] });
  const lines = shareResult(result, page + '?anything=else#fragment', day).split('\n');
  assert.deepEqual(lines, [
    'Half Half Lah! · Daily Plate 2026-12-20',
    '🟩🟩🟨🟧🟥',
    '319/500 · 11.6 pp off on average · 1/5 Perfect',
    'Three-way bonus 100/100',
    page + '?daily=20261220&v=1',
  ]);
  const practice = shareResult(result, page + '?daily=20261220&v=1', null);
  assert.ok(practice.includes('Random Practice'));
  assert.equal(practice.split('\n').at(-1), page);
});

test('offline worker precaches its files and reopens a dated challenge in development and Pages builds', async () => {
  const root = new URL('../games/half-half-lah/public/', import.meta.url);
  const source = await readFile(new URL('sw.js', root), 'utf8');
  const files = ['app.mjs', 'controls.mjs', 'engine.mjs', 'progress.mjs', 'style.css'];
  for (const file of [...files, 'index.html']) await readFile(new URL(file, root));
  for (const build of [null, '42']) {
    const paths = files.map(file => build ? './assets/42/' + file : './' + file);
    const code = build ? source.replace("'__BUILD__'", JSON.stringify(build))
      .replace('__FILES__', JSON.stringify(paths)) : source;
    const handlers = {};
    const saved = new Map();
    const cache = {
      addAll: async entries => {
        for (const entry of entries) saved.set(entry.url ?? entry, 'cached ' + (entry.url ?? entry));
      },
      match: async key => saved.get(key.url ?? key.href ?? key),
    };
    vm.runInNewContext(code, {
      URL, Request,
      fetch: async () => { throw new Error('Offline'); },
      caches: { open: async name => {
        assert.equal(name, 'half-half-lah-offline-' + (build ?? 'dev-v1'));
        return cache;
      } },
      self: { location: page + 'sw.js', addEventListener: (type, handler) => { handlers[type] = handler; },
        skipWaiting: () => {} },
    });
    let pending;
    handlers.install({ waitUntil: promise => { pending = promise; } });
    await pending;
    assert.deepEqual([...saved.keys()].sort(), [page, ...paths.map(path => new URL(path, page).href)].sort());
    const get = (url, mode) => {
      let response;
      handlers.fetch({ request: { method: 'GET', url, mode }, respondWith: value => { response = value; } });
      return response;
    };
    assert.equal(await get(page + '?daily=20261220&v=1', 'navigate'), 'cached ' + page);
    for (const path of paths) {
      const url = new URL(path, page).href;
      assert.equal(await get(url, 'cors'), 'cached ' + url);
    }
    assert.equal(get('https://elsewhere.example/', 'navigate'), undefined);
  }
});
