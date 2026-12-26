// The bag: drops, wearing, crafting, making stronger. Only plain data and rules; chance comes in as rng() (0..1).
// A bag is { mats: { jelly, seed, ... }, items: [not worn], weapon: worn, armour: worn, next: next item id }.
import { BAG_MAX, BIG, CHANCE, LOOKS, MATS, MOBS, PITY, PLUS_MAX, RECIPES, lookFor, plusCost, power } from './data.js';

const matFor = level => level < 3 ? 'jelly' : level < 5 ? 'seed' : 'shell';
const weakest = items => items.reduce((a, b) => power(b) < power(a) ? b : a);

export function newBag() {
  const leaf = (id, slot) => ({ id, slot, look: 'leaf', level: 1, rarity: 0, plus: 0 });
  return { mats: Object.fromEntries(Object.keys(MATS).map(k => [k, 0])), items: [], weapon: leaf(1, 'weapon'), armour: leaf(2, 'armour'), next: 3 };
}

export function itemName(item, cls) {
  const look = LOOKS[item.look], name = item.slot === 'weapon' ? look.weapon[cls === 'mage' || cls === 'healer' ? 'mage' : 'warrior'] : look.armour;
  return item.plus > 0 ? `${name} +${item.plus}` : name;
}

/** An item without id; it gets one when it lands in a bag. */
export function rollItem(rng, level, rarity, slot) {
  slot ??= rng() < 0.5 ? 'weapon' : 'armour';
  level = Math.max(1, Math.min(9, level));
  return { slot, look: lookFor(level, rarity, slot), level, rarity, plus: 0 };
}

/** What a kill gives. `dry` = kills since the last blue or better; the new count comes back. */
export function rollDrop(rng, { kind, level, big = false, dry = 0 }) {
  const times = big ? BIG.loot : 1;
  let mats, rarity = -1;                                            // -1 = no item
  const sure = (purple, orange) => { const u = rng(); return u < orange ? 3 : u < orange + purple ? 2 : 1; };
  if (kind === 'king') { mats = { shard: 3, goldjelly: 3, jelly: 12 }; rarity = sure(0.3, 0.08); }
  else if (kind === 'golden') { mats = { goldjelly: 2, jelly: 6 }; rarity = sure(0.2, 0.04); }
  else {
    mats = { [MOBS[kind].mat]: (rng() < 0.35 ? 2 : 1) * times };
    // one roll against the summed chances, orange first
    const u = rng();
    for (let r = CHANCE.length - 1, sum = 0; r >= 0 && rarity < 0; r--) if (u < (sum += CHANCE[r] * times)) rarity = r;
    if (dry >= PITY) rarity = Math.max(rarity, 1);
  }
  return { mats, item: rarity < 0 ? null : rollItem(rng, level, rarity), dry: rarity > 0 ? 0 : dry + 1 };
}

/** Puts a drop in the bag. A full bag first turns its weakest useless item into materials: `salvaged` = { mat, count }. */
export function add(bag, { mats = {}, item = null }) {
  for (const k of Object.keys(MATS)) if (mats[k] > 0) bag.mats[k] = (bag.mats[k] ?? 0) + mats[k];
  if (!item) return { item: null, salvaged: null };
  let salvaged = null;
  if (bag.items.length >= BAG_MAX) {
    let out = bag.items.filter(i => !better(i, bag[i.slot]));
    if (!out.length) out = bag.items.filter(i => i !== best(bag, i.slot)); // all are better than the worn ones: keep the best of each slot
    salvaged = salvage(bag, weakest(out).id);
  }
  const own = { ...item, id: bag.next++ };
  bag.items.push(own);
  return { item: own, salvaged };
}

/** Turns an item that is not worn into materials. */
export function salvage(bag, id) {
  const at = bag.items.findIndex(i => i.id === id);
  if (at < 0) return null;
  const [item] = bag.items.splice(at, 1), mat = matFor(item.level), count = 2 + 2 * item.rarity;
  bag.mats[mat] = (bag.mats[mat] ?? 0) + count;
  return { mat, count };
}

export const better = (item, worn) => power(item) > power(worn) * 1.001;

/** The strongest item of the slot that beats the worn one, or null. */
export const best = (bag, slot) => bag.items.reduce((top, i) => i.slot === slot && better(i, bag[slot]) && (!top || power(i) > power(top)) ? i : top, null);

/** Swaps it with the worn one. */
export function wear(bag, id) {
  const at = bag.items.findIndex(i => i.id === id);
  if (at < 0) return false;
  const item = bag.items[at];
  bag.items[at] = bag[item.slot];
  bag[item.slot] = item;
  return true;
}

export const canPay = (bag, cost) => Object.entries(cost).every(([k, n]) => bag.mats[k] >= n);
const pay = (bag, cost) => { for (const k in cost) bag.mats[k] -= cost[k]; }; // only after canPay

export const canCraft = (bag, recipe) => !!recipe && canPay(bag, recipe.cost);
export function craft(bag, recipeId) {
  const recipe = RECIPES.find(r => r.id === recipeId);
  if (!canCraft(bag, recipe)) return null;
  pay(bag, recipe.cost);
  const { slot, look, level, rarity } = recipe;
  return add(bag, { item: { slot, look, level, rarity, plus: 0 } }).item;
}

export const canPlus = (bag, slot) => (slot === 'weapon' || slot === 'armour') && bag[slot].plus < PLUS_MAX && canPay(bag, plusCost(bag[slot]));
export function plus(bag, slot) {
  if (!canPlus(bag, slot)) return false;
  pay(bag, plusCost(bag[slot]));
  bag[slot].plus++;
  return true;
}
