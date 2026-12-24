import assert from 'node:assert/strict';
import test from 'node:test';

import { drawBuddy } from '../games/shoo/public/buddies.mjs';
import { drawItem } from '../games/shoo/public/mypigeon.mjs';
import { createProgress } from '../games/shoo/public/stageprogress.mjs';
import { BAG, PLACES, READY, STAGES_A_PLACE } from '../games/shoo/public/stages.mjs';
import { createWardrobe, goalText, itemOf, ITEMS, merge, RARES, SHOP, STAR_PRIZES, tidy } from '../games/shoo/public/wardrobe.mjs';

const phone = () => {
  const box = new Map();
  return { box, getItem: key => box.get(key) ?? null, setItem: (key, value) => box.set(key, value), read: key => box.get(key) ?? null, save: (key, value) => box.set(key, value) };
};
const open = (storage = phone(), stars = true) => ({ storage, wardrobe: createWardrobe(storage, { stars }), progress: createProgress(storage, READY) });
const ids = items => items.map(({ id }) => id).sort();
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

test('23 prizes: new ids that a record can hold, one pal and its golden edition for every place, all drawn', () => {
  assert.equal(STAR_PRIZES.length, 23);
  const others = [...ITEMS, ...SHOP, ...RARES];
  for (const item of STAR_PRIZES) {
    assert.match(item.id, /^[a-z]{2,16}$/);
    assert.ok(!others.some(({ id, name }) => id === item.id || name === item.name), item.id);
    assert.equal(itemOf(item.id), item);
    assert.match(goalText(item), /^Get \d+ ⭐ in /);
  }
  assert.ok(others.length + 23 <= 200, 'a record holds 200');
  PLACES.forEach(({ name }, place) => assert.deepEqual(STAR_PRIZES.filter(item => item.place === place).map(({ need, where }) => [need, where]), [[5, name], [20, name]]));
  let strokes = 0;
  const ctx = new Proxy({ globalAlpha: 1 }, { get: (target, key) => key in target ? target[key] : key === 'measureText' ? () => ({ width: 1 }) : /Gradient/.test(String(key)) ? () => ({ addColorStop() {} }) : (...values) => {
    strokes++;
    for (const value of values) if (typeof value === 'number') assert.ok(Number.isFinite(value), String(key));
  }, set: (target, key, value) => { target[key] = value; return true; } });
  for (const { id, slot } of STAR_PRIZES) {
    strokes = 0;
    drawItem({ width: 180, height: 124, getContext: () => ctx }, slot, id);
    assert.ok(strokes > 20, id);
    if (slot === 'buddy') for (const kind of ['cheer', 'scare', 'eat', 'ouch']) for (const age of [0, .3, .6]) drawBuddy(ctx, id, 100, 100, 1.3, { react: { kind, age } });
  }
});

test('the prizes come with exactly the 5th and 20th star of a place, and the 50th, 100th and 200th of all', () => {
  const { wardrobe, progress } = open();
  const won = {};
  let stars = 0;
  for (let i = 0; i < STAGES_A_PLACE; i++) for (let place = 0; place < 10; place++) {
    progress.clear(place * STAGES_A_PLACE + i + 1, true);
    stars++;
    for (const { id } of wardrobe.keepStages(progress.how)) won[id] = [stars, i + 1];
  }
  assert.equal(Object.keys(won).length, 23);
  for (const { id, place, need } of STAR_PRIZES) assert.equal(won[id][place === null ? 0 : 1], need, id);
  assert.deepEqual(wardrobe.keepStages(progress.how), []);
  assert.equal(progress.missing(), 0);
});

test('a stage without its star wins nothing, and nothing is ever taken away', () => {
  const { storage, wardrobe, progress } = open();
  for (const n of range(1, 20)) progress.clear(n, n < 5);
  assert.deepEqual(wardrobe.keepStages(progress.how), []);
  assert.deepEqual(wardrobe.progress(itemOf('runnyegg')), { have: 4, need: 5 });
  assert.equal(progress.missing(1, 20), 5);
  progress.clear(9, true);
  assert.deepEqual(ids(wardrobe.keepStages(progress.how)), ['runnyegg']);
  progress.clear(9, false);
  assert.deepEqual(wardrobe.keepStages(progress.how), []);
  assert.ok(wardrobe.wear('buddy', 'runnyegg') && !wardrobe.wear('buddy', 'goldrunnyegg'));
  storage.box.delete('shoo-stages'); // (what was won stays won)
  const again = open(storage);
  assert.deepEqual(again.wardrobe.keepStages(again.progress.how), []);
  assert.equal(again.wardrobe.look().buddy, 'runnyegg');
});

test('the private code brings stars, stages and prizes to another phone, and their gold is not paid twice', () => {
  const one = open(), two = open();
  for (const n of range(1, 30)) one.progress.clear(n, n <= 22);
  assert.equal(one.wardrobe.payStars(range(1, 22), BAG), 22 * BAG);
  one.wardrobe.keepStages(one.progress.how);
  two.progress.clear(1, false);
  two.progress.clear(40, true);
  two.wardrobe.payStars([], BAG);
  two.wardrobe.keepStages(two.progress.how);
  two.wardrobe.learn(JSON.parse(JSON.stringify(one.wardrobe.data)));
  assert.equal(two.progress.learn(two.wardrobe.stage), true);
  assert.deepEqual(two.wardrobe.keepStages(two.progress.how), []);
  assert.deepEqual([two.progress.flock(), two.progress.golden(), two.progress.how(25), two.progress.how(1)], [31, 23, 1, 2]);
  assert.ok(two.wardrobe.has('runnyegg') && two.wardrobe.has('goldrunnyegg'));
  assert.equal(two.wardrobe.coins(), 22 * BAG);
  assert.deepEqual([two.wardrobe.bank(3, BAG), two.wardrobe.bank(40, 20)], [0, 20]);
  assert.equal(two.progress.learn(two.wardrobe.stage), false);
  const [a, b] = [one.wardrobe.data, two.wardrobe.data].map(data => tidy(JSON.parse(JSON.stringify(data))));
  assert.deepEqual(merge(a, b).parts, merge(b, a).parts);
});

test('where the prizes are not out yet they are not shown, and what you wear is kept for where they are', () => {
  const { storage, wardrobe, progress } = open();
  for (const n of range(1, 5)) progress.clear(n, true);
  wardrobe.keepStages(progress.how);
  wardrobe.wear('buddy', 'runnyegg');
  const plain = open(storage, false).wardrobe;
  assert.equal(plain.look().buddy, 'default');
  assert.equal(plain.hasNew(), false);
  assert.ok(!plain.items.some(({ what }) => what === 'stars'));
  assert.deepEqual(plain.keepStages(() => 2), []);
  plain.settle({ adds: { gates: 5 }, day: '2026-12-24' });
  assert.equal(open(storage).wardrobe.look().buddy, 'runnyegg');
});

test('two phones with one code: a star that wins nothing yet still reaches the other', () => {
  const one = open(), two = open();
  one.progress.clear(1, false);
  one.wardrobe.keepStages(one.progress.how);
  two.wardrobe.learn(one.wardrobe.data);
  two.progress.learn(two.wardrobe.stage);
  assert.equal(two.progress.how(1), 1);
  one.progress.clear(1, true);
  one.wardrobe.keepStages(one.progress.how);
  assert.equal(two.wardrobe.learn(one.wardrobe.data), 0); // (no new thing: the stages are asked for all the same)
  assert.equal(two.progress.learn(two.wardrobe.stage), true);
  assert.deepEqual([two.progress.how(1), two.wardrobe.bag(1)], [2, BAG]);
});
