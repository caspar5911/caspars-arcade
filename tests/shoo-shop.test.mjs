import test from 'node:test';
import assert from 'node:assert/strict';
import { birdOf, drawBird, drawEgg, drawWing } from '../games/shoo/public/birds.mjs';
import { drawBuddy, drawMystery, BUDDY_IDS, reactNext } from '../games/shoo/public/buddies.mjs';
import { FACE_IDS } from '../games/shoo/public/faces.mjs';
import { CRASH_IDS, CRASH_TIME, drawCrash } from '../games/shoo/public/crashes.mjs';
import { drawCrashLook, drawLook } from '../games/shoo/public/render.mjs';
import { createWardrobe, FAMILIES, familyOf, goalText, itemOf, ITEMS, merge, nameOf, RARES, SETS, setOf, SHOP, SLOTS, tidy, titleOf } from '../games/shoo/public/wardrobe.mjs';

const storage = (start = {}) => {
  const kept = new Map(Object.entries(start).map(([key, value]) => [key, JSON.stringify(value)]));
  return { getItem: key => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) };
};
const shop = (kept = storage()) => createWardrobe(kept);

test('the shop: new ids, fixed prices, and every bird can be drawn', () => {
  const ids = [...ITEMS, ...SHOP, ...RARES].map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  // (records work out what's left from these: never change one that is out)
  assert.deepEqual(Object.fromEntries(SHOP.map(({ id, price }) => [id, price])), {
    chick: 50, mynah: 400, duckling: 1000, penguin: 2000, owl: 3500, lovebird: 6000, kingfisher: 9000, hornbill: 15000,
    bunny: 100, strawberry: 300, frog: 600, friedegg: 900,
    sparrow: 900, sunbird: 2500, rooster: 4000, cockatoo: 5500, parakeet: 7000, robobird: 10000, dinobird: 14000, peacock: 25000,
    kayatoast: 600, currypuff: 800, eggtart: 1200, angkukueh: 1800, kopikid: 2200, chicklet: 2800, bagfish: 4200, ondeh: 5000, otterpup: 9000,
    rosy: 200, sleepy: 400, specs: 600, shades: 1000, hearteyes: 1600, stareyes: 2400, eyepatch: 3000, goldrim: 5000,
    paperboat: 500, pandanroll: 800, satay: 1200, icegem: 1600, ketupat: 2200, icekachang: 3000, orchid: 4000, otterhood: 6000,
    dragonhorns: 9000, liondance: 20000,
    bib: 300, gingham: 600, bell: 1200, garland: 2400, tigerbow: 4000, jade: 6500,
    boba: 1000, petals: 2000, snow: 3200, embers: 5000, prisms: 8000, fireworks: 20000,
    sesame: 200, calamansi: 400, mango: 600, taro: 800, butterflypea: 1200, gula: 1800, lapis: 3000, dragonfruit: 4200, batik: 6000, nightglow: 10000,
    kerbau: 3000, tikar: 3500, batikkite: 8000, lasttrain: 12000, chillipadi: 1500, pitter: 1500, syruppuff: 2000, seedling: 2000, lampu: 2500,
    sataychick: 1500, gonggong: 1800, pebble: 2200, poppop: 2500,
    alamak: 200, halo: 400, dizzy: 600, coconut: 800, feathers: 1200, roast: 2400, ufo: 5000, blastoff: 9000, statue: 20000,
  });
  assert.ok(ids.length <= 200, 'the server keeps 200');
  const ctx = new Proxy({ globalAlpha: 1 }, { get: (target, key) => key in target ? target[key] : () => {}, set: (target, key, value) => { target[key] = value; return true; } });
  for (const { id, slot } of [...SHOP, ...RARES]) {
    assert.match(id, /^[a-z]{2,16}$/, 'the server keeps only such ids');
    if (slot !== 'bird') continue;
    assert.ok(birdOf({ bird: id }), id);
    for (const more of [{}, { fear: true }, { sleepy: true, hat: true, chomp: 1, cheek: 5, puff: 1 }]) drawBird(ctx, { bird: id }, { sway: .1, look: 0, neck() {}, ...more });
    drawWing(ctx, { bird: id, colour: 'ghost' });
  }
  // Everything draws something of its own: more, or other colours, than a bare pigeon.
  const strokes = look => {
    const seen = [];
    const pen = new Proxy({}, { get: (_, key) => key.startsWith?.('create') ? () => ({ addColorStop: (...stop) => seen.push(stop) }) :
      key === 'measureText' ? () => ({ width: 9 }) : (...args) => seen.push([key, ...args]),
      set: (_, key, value) => { seen.push([key, typeof value === 'object' ? 'paint' : value]); return true; } });
    drawLook(pen, look, 0, 0, 1, .4);
    return JSON.stringify(seen);
  };
  const bare = strokes({});
  const things = [...SHOP, ...RARES].filter(({ slot }) => slot !== 'crash');
  const drawn = new Set(things.map(({ id, slot }) => {
    const picture = strokes({ [slot]: id });
    assert.notEqual(picture, bare, `${id} isn't drawn`);
    return picture;
  }));
  assert.equal(drawn.size, things.length);
  const sold = slot => [...SHOP, ...RARES].filter(item => item.slot === slot).map(({ id }) => id).sort();
  assert.deepEqual([sold('buddy'), sold('face')], [[...BUDDY_IDS].sort(), [...FACE_IDS].sort()]);
  for (const slot of Object.keys(SLOTS)) strokes({ [slot]: 'constructor' });
  drawBuddy(ctx, 'tinydragon', 0, 0, null, { bird: 'peacock' });
  drawMystery(ctx, 0, 0, 1);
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

test('rares: 1,000 meals, and all eight birds; the Rainbow still counts the first forty', () => {
  const wardrobe = shop();
  const phoenix = meals => wardrobe.settle({ adds: { meals } }).some(({ id }) => id === 'phoenix');
  assert.deepEqual([phoenix(999), phoenix(1)], [false, true]);
  const had = shop(storage({ 'shoo-pigeon': { data: { parts: { aaaaaaaa: { meals: 150 } }, earned: ['phoenix'], selected: { bird: 'phoenix' } } } }));
  assert.deepEqual([had.has('phoenix'), had.look().bird], [true, 'phoenix'], 'whoever got it for 150 keeps it');
  wardrobe.earn(0, 400000);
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
  one.wear('bird', 'chick'); // (later than the other, also within one millisecond)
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

test('mystery eggs hatch by flying, the same for everyone, and keep their secret till then', () => {
  const wardrobe = shop();
  const eggs = RARES.filter(({ egg }) => egg);
  assert.deepEqual(eggs.map(({ id, need }) => [id, need]), [['moonbunny', 2500], ['lioncub', 9000], ['tinydragon', 18000]]);
  wardrobe.earn(0, 100000);
  for (const { id } of eggs) assert.equal(wardrobe.buy(id), false, 'not for sale');
  assert.equal(nameOf(eggs[0], false), 'Mystery Egg');
  assert.equal(nameOf(eggs[0], true), 'Moon Bunny');
  assert.ok(!wardrobe.settle({ adds: { gates: 2499 } }).some(({ egg }) => egg));
  assert.deepEqual(wardrobe.settle({ adds: { gates: 1 } }).filter(({ egg }) => egg).map(({ id }) => id), ['moonbunny']);
  assert.equal(wardrobe.isNew('moonbunny'), true);
  assert.equal(wardrobe.wear('buddy', 'moonbunny'), true);
  assert.equal(wardrobe.look().buddy, 'moonbunny');
});

test('birds that grow: the first is bought, the next come with the gates you pass wearing its family', () => {
  const needs = FAMILIES.map(({ birds }) => birds.map(id => itemOf(id).price ?? itemOf(id).need));
  assert.deepEqual(needs, [[1500, 500, 2000], [1500, 800, 3000], [2000, 1200, 4000], [2000, 1800, 6000], [2500, 2500, 8000],
    [1500, 600, 2500], [1800, 1000, 3500], [2200, 1500, 5000], [2500, 2200, 7000]]);
  for (const { birds } of FAMILIES) assert.deepEqual(birds.map(id => itemOf(id).after), [undefined, birds[0], birds[1]]);
  assert.equal(familyOf('chick'), null);
  const kept = storage();
  const wardrobe = shop(kept);
  const fly = gates => wardrobe.settle({ adds: { gates } }).filter(({ slot }) => slot === 'bird').map(({ id }) => id);
  wardrobe.earn(0, 20000);
  assert.deepEqual(fly(9000), [], 'gates from before, or as another bird, raise none');
  assert.equal(wardrobe.buy('sambal'), false, 'not for sale');
  assert.equal(wardrobe.missing(itemOf('sambal')).id, 'chillipadi');
  assert.equal(wardrobe.buy('chillipadi'), true);
  assert.deepEqual(wardrobe.takeUnlocked(), []);
  assert.equal(wardrobe.missing(itemOf('sambal')), null);
  assert.equal(goalText(itemOf('sambal')), '500 gates wearing its family');
  assert.deepEqual([fly(499), wardrobe.progress(itemOf('sambal')).have, wardrobe.goal().id], [[], 499, 'sambal']);
  wardrobe.buy('pitter');
  assert.deepEqual([fly(300), wardrobe.progress(itemOf('sambal')).have, wardrobe.progress(itemOf('downpour')).have], [[], 499, 300]);
  wardrobe.wear('bird', 'chillipadi');
  assert.deepEqual(fly(1), ['sambal']);
  assert.equal(wardrobe.look().bird, 'chillipadi', 'you choose when to wear it');
  assert.equal(wardrobe.goal().id, 'sambalfan');
  assert.deepEqual(fly(500), []);
  assert.ok(wardrobe.wear('bird', 'sambal'));
  assert.deepEqual(fly(1000), ['sambalfan'], 'any of the family counts');
  assert.equal(wardrobe.growing(), null);
  assert.equal(shop(kept).progress(itemOf('downpour')).have, 300, 'kept on the phone');
  for (const { birds } of FAMILIES.slice(1, 5)) {
    wardrobe.buy(birds[0]);
    wardrobe.wear('bird', birds[0]);
    fly(8000);
  }
  assert.deepEqual([wardrobe.has('fiveplume'), wardrobe.has('sataychick')], [true, false], 'it needs only the first five families');
  assert.equal(wardrobe.has('cometdrop'), false);
  assert.ok(fly(60000).includes('cometdrop'), 'that one counts every gate');
});

test('birds that grow on two phones: the gates add up once, and an older game or server takes nothing away', () => {
  const [one, two] = [shop(), shop()];
  one.earn(0, 1500);
  one.buy('chillipadi');
  one.settle({ adds: { gates: 300 } });
  two.learn(one.data);
  two.wear('bird', 'chillipadi');
  two.settle({ adds: { gates: 200 } });
  assert.equal(two.has('sambal'), true);
  one.learn(two.data);
  one.learn(two.data);
  assert.deepEqual([one.has('sambal'), one.isNew('sambal'), one.progress(itemOf('sambalfan')).have], [true, true, 500]);
  assert.deepEqual(merge(tidy(one.data), tidy(two.data)), merge(tidy(two.data), tidy(one.data)));
  const older = structuredClone(one.data);
  for (const part of Object.values(older.parts)) delete part.grow;
  one.learn(older);
  assert.equal(one.progress(itemOf('sambalfan')).have, 500);
  // (whoever had grown one by all their gates keeps it)
  const had = shop(storage({ 'shoo-pigeon': { data: { parts: { aaaaaaaa: { gates: 1200, coins: 1500 } }, earned: ['chillipadi', 'sambal'] } } }));
  assert.deepEqual([had.has('sambal'), had.progress(itemOf('sambalfan')).have], [true, 0]);
});

test('sets: every piece exists, and the title comes with the last one', () => {
  for (const { title, wear } of SETS) {
    for (const [slot, id] of Object.entries(wear)) assert.equal(itemOf(id)?.slot, slot, id);
    const [[slot, id], ...rest] = Object.entries(wear);
    assert.equal(titleOf(Object.fromEntries(rest)), '');
    assert.equal(titleOf(wear), title);
    assert.deepEqual(setOf({ id, slot }, Object.fromEntries(rest)), { title, have: rest.length, need: rest.length + 1 });
  }
  assert.equal(setOf(itemOf('chick'), {}), null);
  assert.equal(titleOf({}), '');
});

test('with the shop the goals take real playing, but whoever has a thing keeps it', () => {
  const kept = storage();
  const before = createWardrobe(kept, { shop: false });
  before.settle({ adds: { meals: 40, gates: 700, trays: 30, closes: 20, races: 5, wins: 3, flights: 40 }, bests: { meals: 6, score: 900, gate: 60, combo: 9 }, day: '2026-12-23' });
  const had = before.items.filter(({ id }) => before.has(id)).map(({ id }) => id);
  assert.ok(had.length > 10);
  const after = shop(kept);
  for (const id of had) assert.ok(after.has(id), id);
  const easier = after.items.filter(item => ITEMS.some(({ id, need }) => id === item.id && need > item.need)).map(({ id }) => id);
  assert.deepEqual(easier, []);
  const fresh = shop();
  const first = fresh.settle({ adds: { gates: 700, meals: 40, flights: 40 }, bests: { meals: 6, score: 900, gate: 60, combo: 9 }, day: '2026-12-23' });
  assert.ok(first.length < had.length);
  assert.ok(first.length >= 3, 'the first hour still brings something');
});

test('crash styles: each draws at every moment, and they stay on the test link for now', () => {
  const ctx = new Proxy({ globalAlpha: 1 }, { get: (target, key) => key in target ? target[key] : key === 'measureText' ? () => ({ width: 9 }) : () => {},
    set: (target, key, value) => { target[key] = value; return true; } });
  assert.deepEqual(SHOP.filter(({ slot }) => slot === 'crash').map(({ id }) => id).sort(), [...CRASH_IDS].sort());
  for (const id of [...CRASH_IDS, 'default']) for (const age of [-1, 0, .1, .3, .7, CRASH_TIME, 5]) {
    drawCrashLook(ctx, { crash: id }, 50, 50, 1, age);
    drawCrashLook(ctx, { crash: id, bird: 'owl' }, 50, 50, 1, age, true);
  }
  const seen = [];
  drawCrash(ctx, 'halo', { t: .5, x: 1, y: 2, floor: 500, sky: 74, reach: 150, label: 90, middle: 180, bird: to => seen.push(to?.colour) });
  assert.deepEqual(seen, [undefined, 'ghost']);
  const kept = storage();
  const wardrobe = shop(kept);
  wardrobe.earn(0, 1000);
  assert.equal(wardrobe.buy('coconut'), true);
  assert.equal(wardrobe.look().crash, 'coconut');
});

test('pals react to what happened; a crumb never interrupts', () => {
  const ctx = new Proxy({ globalAlpha: 1 }, { get: (target, key) => key in target ? target[key] : () => {}, set: (target, key, value) => { target[key] = value; return true; } });
  for (const id of BUDDY_IDS) for (const kind of ['scare', 'eat', 'cheer', 'ouch']) for (const age of [-1, 0, .2, .5, 2]) {
    drawBuddy(ctx, id, 0, 0, 3, { react: { kind, age } });
    drawBuddy(ctx, id, 0, 0, null, { react: { kind, age } });
  }
  const cheer = reactNext(null, 'cheer', 10);
  assert.equal(reactNext(cheer, 'eat', 11), cheer);
  assert.equal(reactNext(cheer, 'scare', 10.2), cheer);
  assert.deepEqual(reactNext(cheer, 'scare', 11), { kind: 'scare', at: 11 });
  assert.deepEqual(reactNext(reactNext(null, 'eat', 3), 'cheer', 3.1), { kind: 'cheer', at: 3.1 });
  assert.deepEqual(reactNext({ kind: 'cheer', at: 90 }, 'eat', 2), { kind: 'eat', at: 2 }, 'a new flight');
});
