import assert from 'node:assert/strict';
import test from 'node:test';
import { COLOURS, drawHat, drawNeck, drawTrail } from '../games/shoo/public/looks.mjs';
import { createWardrobe, goalText, itemOf, ITEMS, merge, SLOTS, tidy } from '../games/shoo/public/wardrobe.mjs';

const storage = (items = {}) => {
  const kept = new Map(Object.entries(items).map(([key, value]) => [key, JSON.stringify(value)]));
  return { getItem: key => kept.get(key) ?? null, setItem: (key, value) => { kept.set(key, value); }, kept };
};
const flight = { adds: { flights: 1, gates: 12, meals: 3, trays: 1, closes: 2 },
  bests: { score: 640, gate: 13, combo: 2, meals: 3, trays: 1, closes: 2, rush: 0, daily: 1 }, day: '2026-12-23' };

test('forty things to wear, each with its own id, a goal in words and a drawing', () => {
  assert.equal(ITEMS.length, 40);
  assert.equal(new Set(ITEMS.map(({ id }) => id)).size, 40);
  let drawn = 0;
  const ctx = new Proxy({}, { get: (_, name) => name === 'globalAlpha' ? 1 : () => { drawn++; }, set: () => true });
  for (const item of ITEMS) {
    assert.match(item.id, /^[a-z]{2,16}$/);
    assert.ok(item.slot in SLOTS && item.need > 0);
    assert.doesNotMatch(goalText(item), /undefined|NaN/);
    drawn = 0;
    if (item.slot === 'hat') drawHat(ctx, item.id);
    else if (item.slot === 'neck') drawNeck(ctx, item.id);
    else if (item.slot === 'trail') drawTrail(ctx, item.id, 0, 0, 1);
    else drawn = Number(['white', 'brown', 'gold'].includes(item.id) || COLOURS[item.id]?.length === 3);
    assert.ok(drawn, `${item.name} is drawn`);
  }
  assert.equal(goalText(itemOf('durian')), 'Steal 1,250 meals');
  assert.equal(goalText(itemOf('koi')), 'Score 15,000 in one Endless flight');
});

test('flights add up, unlock things once, and only unlocked things can be worn', () => {
  const kept = storage();
  const wardrobe = createWardrobe(kept);
  assert.equal(wardrobe.goal().id, 'white');
  assert.deepEqual(wardrobe.settle(flight).map(({ id }) => id), ['brown', 'chef', 'sparkles']);
  assert.deepEqual(wardrobe.settle(flight), []);
  assert.deepEqual(wardrobe.progress(itemOf('tissue')), { have: 6, need: 100 });
  wardrobe.settle({ adds: { meals: 90 } });
  wardrobe.settle(flight);
  assert.deepEqual(wardrobe.settle(flight).map(({ id }) => id), ['tissue']);
  assert.equal(wardrobe.wear('hat', 'durian'), false);
  assert.equal(wardrobe.wear('neck', 'tissue'), false, 'a hat is not a scarf');
  assert.equal(wardrobe.wear('hat', 'tissue'), true);
  wardrobe.aim('durian');
  assert.equal(wardrobe.goal().id, 'durian');
  const again = createWardrobe(kept);
  assert.equal(again.look().hat, 'tissue');
  assert.deepEqual(again.progress(itemOf('durian')), { have: 102, need: 1250 });
  assert.equal(again.kept.me, wardrobe.kept.me);
  // (a race: no one-flight goals)
  assert.deepEqual(again.settle({ adds: { races: 1, wins: 1 }, day: '2026-12-23' }).map(({ id }) => id), ['hearts']);
  assert.equal(again.data.best.score, 640);
});

test('what the first missions gave stays yours, and nothing unearned is worn', () => {
  const wardrobe = createWardrobe(storage({ 'shoo-progress': { completed: [0, 4, 99, null], selected: { colour: 'white', hat: 'flower', trail: 'sparkles' } } }));
  assert.deepEqual(wardrobe.data.earned, ['flower', 'white']);
  assert.deepEqual(wardrobe.look(), { bird: 'default', buddy: 'default', face: 'default', colour: 'white', hat: 'flower', neck: 'default', trail: 'default', crash: 'default' });
  for (const broken of ['x', 5, null, { data: { parts: { zz: 1 }, earned: 'all', selected: { hat: 'durian' } }, me: 'nope' }]) {
    const fresh = createWardrobe(storage({ 'shoo-pigeon': broken }));
    assert.equal(fresh.count(), 0);
    assert.equal(fresh.look().hat, 'default');
    assert.match(fresh.kept.me, /^[0-9a-f]{8}$/);
  }
});

test('two phones with one code: nothing lost, nothing counted twice', () => {
  const [one, two] = [createWardrobe(storage()), createWardrobe(storage())];
  one.settle(flight);
  two.settle(flight);
  two.settle(flight);
  one.learn(two.data);
  two.learn(one.data);
  one.learn(two.data);
  assert.equal(one.progress(itemOf('tissue')).have, 9);
  assert.deepEqual(tidy(one.data), tidy(two.data));
  assert.deepEqual(merge(one.data, two.data), merge(two.data, one.data));
  // Together they reach what neither had alone.
  one.settle({ adds: { meals: 45 } });
  two.settle({ adds: { meals: 46 } });
  assert.equal(one.learn(two.data) > 0, true);
  assert.ok(one.has('tissue'));
  assert.ok(one.kept.news > 0, 'and it says so');
});

test('what you unlock is new until you have looked at it', () => {
  const kept = storage();
  const mine = createWardrobe(kept);
  const items = mine.settle(flight);
  assert.ok(items.length > 1);
  assert.ok(items.every(({ id }) => mine.isNew(id)));
  const again = createWardrobe(kept);
  assert.deepEqual(again.kept.fresh, mine.kept.fresh, 'also after closing the game');
  const [first] = items;
  again.wear(first.slot, first.id);
  assert.equal(again.isNew(first.id), false, 'wearing it is looking at it');
  for (const { slot } of items) again.seen(slot);
  assert.equal(again.hasNew(), false);
  again.settle(flight);
  assert.ok(items.every(({ id }) => !again.isNew(id)), 'and it does not come back');
  // Another phone's things are new here, once.
  const other = createWardrobe(storage());
  other.learn(again.data);
  assert.ok(items.every(({ id }) => other.isNew(id)));
  other.seen();
  other.learn(again.data);
  assert.equal(other.hasNew(), false);
});
