import test from 'node:test';
import assert from 'node:assert/strict';
import { birdOf, drawBird, drawEgg, drawWing } from '../games/shoo/public/birds.mjs';
import { createWardrobe, itemOf, ITEMS, merge, RARES, SHOP, tidy } from '../games/shoo/public/wardrobe.mjs';

const storage = (start = {}) => {
  const kept = new Map(Object.entries(start).map(([key, value]) => [key, JSON.stringify(value)]));
  return { getItem: key => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) };
};
const shop = (kept = storage()) => createWardrobe(kept, { shop: true });

test('the shop: new ids, fixed prices, and every bird can be drawn', () => {
  const ids = [...ITEMS, ...SHOP, ...RARES].map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  // (records work out what's left from these: never change one that is out)
  assert.deepEqual(Object.fromEntries(SHOP.map(({ id, price }) => [id, price])), {
    chick: 50, mynah: 400, duckling: 1000, penguin: 2000, owl: 3500, lovebird: 6000, kingfisher: 9000, hornbill: 15000,
    bunny: 100, strawberry: 300, frog: 600, friedegg: 900,
  });
  const ctx = new Proxy({ globalAlpha: 1 }, { get: (target, key) => key in target ? target[key] : () => {}, set: (target, key, value) => { target[key] = value; return true; } });
  for (const { id, slot } of [...SHOP, ...RARES]) {
    assert.match(id, /^[a-z]{2,16}$/, 'the server keeps only such ids');
    if (slot !== 'bird') continue;
    assert.ok(birdOf({ bird: id }), id);
    for (const more of [{}, { fear: true }, { sleepy: true, hat: true, chomp: 1, cheek: 5, puff: 1 }]) drawBird(ctx, { bird: id }, { sway: .1, look: 0, neck() {}, ...more });
    drawWing(ctx, { bird: id, colour: 'ghost' });
  }
  drawEgg(ctx, 1, .5);
  assert.equal(birdOf({ bird: 'default' }), null);
  assert.equal(birdOf({ bird: 'constructor' }), null);
});

test('food becomes coins, the rest counts towards the next, and coins buy a bird', () => {
  const kept = storage();
  const wardrobe = shop(kept);
  assert.equal(wardrobe.earn(257), 25);
  assert.equal(wardrobe.earn(13), 2);
  assert.equal(wardrobe.earn(-50), 0);
  assert.equal(wardrobe.earn(0, 20), 20);
  assert.equal(wardrobe.coins(), 47);
  assert.equal(wardrobe.buy('chick'), false);
  assert.deepEqual(wardrobe.progress(itemOf('chick')), { have: 47, need: 50 });
  wardrobe.aim('chick');
  assert.equal(wardrobe.goal().id, 'chick');
  wardrobe.earn(100);
  assert.equal(wardrobe.buy('chick'), true);
  assert.equal(wardrobe.buy('chick'), false, 'only once');
  assert.deepEqual([wardrobe.coins(), wardrobe.look().bird, wardrobe.data.target], [7, 'chick', '']);
  const again = shop(kept);
  assert.deepEqual([again.coins(), again.look().bird, again.has('chick')], [7, 'chick', true]);
  assert.equal(again.wear('colour', 'default'), true);
  assert.equal(again.look().bird, 'default', 'the colours are the pigeon’s');
  for (const id of ['phoenix', 'gold', 'nothing']) assert.equal(again.buy(id), false);
});

test('whoever played before gets coins for their meals, once; nothing they had is lost', () => {
  const kept = storage();
  const before = createWardrobe(kept, { shop: false });
  before.settle({ adds: { meals: 12 }, bests: { meals: 2 }, day: '2026-12-23' });
  before.wear('colour', 'brown');
  assert.equal(before.earn(500), 0);
  assert.equal(before.items, ITEMS);
  assert.equal(shop(kept).coins(), 120);
  const after = shop(kept);
  assert.deepEqual([after.coins(), after.look().colour, after.has('brown')], [120, 'brown', true]);
  const many = storage();
  createWardrobe(many, { shop: false }).settle({ adds: { meals: 140 } });
  assert.equal(shop(many).coins(), 300);
  // (and on the page without the shop nothing of it is seen, or lost)
  const bought = shop(kept);
  bought.buy('chick');
  const plain = createWardrobe(kept, { shop: false });
  assert.deepEqual([plain.look().bird, plain.count(), plain.goal().rare], ['default', bought.count() - 1, undefined]);
  plain.settle({ adds: { flights: 1 } });
  assert.deepEqual([shop(kept).look().bird, shop(kept).coins()], ['chick', 70]);
});

test('rares: 150 meals, and all eight birds; the Rainbow still counts the first forty', () => {
  const wardrobe = shop();
  assert.deepEqual(wardrobe.settle({ adds: { meals: 150 } }).map(({ id }) => id).filter(id => id === 'phoenix'), ['phoenix']);
  wardrobe.earn(0, 100000);
  const rainbow = () => wardrobe.progress(itemOf('rainbow')).have;
  const before = rainbow();
  for (const { id } of SHOP) assert.ok(wardrobe.buy(id), id);
  assert.equal(rainbow(), before);
  assert.deepEqual(wardrobe.takeUnlocked().map(({ id }) => id), ['merlionbird']);
  assert.deepEqual(wardrobe.takeUnlocked(), []);
  assert.equal(wardrobe.isNew('merlionbird'), true);
});

test('two phones: coins add up once, the same coins spent twice are let go, and an old server loses nothing', () => {
  const [one, two] = [shop(), shop()];
  one.earn(1000);
  two.learn(one.data);
  assert.equal(two.coins(), 100);
  assert.equal(two.buy('bunny'), true);
  one.buy('chick');
  one.learn(two.data);
  one.learn(two.data);
  assert.deepEqual([one.has('bunny'), one.has('chick'), one.coins()], [true, true, 0]);
  one.earn(70);
  assert.equal(one.coins(), 7, 'no debt to pay off first');
  two.learn(one.data);
  assert.deepEqual([two.coins(), two.look().bird], [7, one.look().bird]);
  assert.deepEqual(merge(tidy(one.data), tidy(two.data)), merge(tidy(two.data), tidy(one.data)));
  const stripped = structuredClone(one.data);
  for (const part of Object.values(stripped.parts)) delete part.coins;
  delete stripped.selected.bird;
  one.learn(stripped);
  assert.deepEqual([one.coins(), one.look().bird], [7, 'chick']);
});
