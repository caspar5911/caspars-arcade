// Up to three hamsters kept on the phone: { version: 1, last: slot, slots: [hero or null x3] }. Nothing here ever throws: a damaged
// save is repaired where possible, otherwise its text is put aside under BROKEN and the player starts afresh.
import { MAX_LEVEL, CLASSES, FURS, STEP, MATS, RARITY, LOOKS, KING, PITY, PLUS_MAX, BAG_MAX, need, lookFor } from './data.js';
import { newBag } from './bag.js';

const KEY = 'hamsters.v1', BROKEN = 'hamsters.broken', VERSION = 1, SLOTS = 3, NAME_MAX = 14, LOTS = 1e9;
const PLAYABLE = ['warrior', 'mage'].filter(c => CLASSES[c]);
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
/** A whole number from lo to hi; `other` if it is no number at all. */
const whole = (v, lo, hi, other = lo) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : other;
const oneOf = (list, v) => list.includes(v) ? v : list[0];
const sum = list => list.reduce((a, b) => a + b, 0);

export const blank = () => ({ version: VERSION, last: 0, slots: Array(SLOTS).fill(null) });

function cleanName(v) {
  let name = '';
  // without control characters, half letters, marks that turn the writing direction, < and >; a letter of two units is never cut in half
  for (const c of typeof v === 'string' ? v.replace(/[\p{Cc}\p{Cs}\u2028-\u202e\u2066-\u2069<>]/gu, '').trim() : '') { if (name.length + c.length > NAME_MAX) break; name += c; }
  return name.trim() || 'Hammy';
}

/** The item with valid values, or null if nobody can tell what it is. Its id is looked at later. */
function cleanItem(it) {
  if (!isObject(it) || (it.slot !== 'weapon' && it.slot !== 'armour')) return null;
  const level = whole(it.level, 1, MAX_LEVEL), rarity = Number.isInteger(it.rarity) && RARITY[it.rarity] ? it.rarity : 0;
  return { id: it.id, slot: it.slot, look: Object.hasOwn(LOOKS, it.look) ? it.look : lookFor(level, rarity, it.slot), level, rarity, plus: whole(it.plus, 0, PLUS_MAX) };
}

function cleanBag(b) {
  b = isObject(b) ? b : {}; const bag = newBag(), worn = slot => { const it = cleanItem(b[slot]); return it?.slot === slot ? it : bag[slot]; };
  for (const m in MATS) bag.mats[m] = whole(b.mats?.[m], 0, LOTS);
  bag.weapon = worn('weapon'); bag.armour = worn('armour'); bag.items = (Array.isArray(b.items) ? b.items : []).map(cleanItem).filter(Boolean).slice(0, BAG_MAX);
  // Ids: the first with an id keeps it, all others get a new one.
  const all = [bag.weapon, bag.armour, ...bag.items], good = id => Number.isInteger(id) && id > 0 && id <= LOTS, seen = new Set();
  bag.next = Math.max(whole(b.next, 1, LOTS), ...all.map(it => good(it.id) ? it.id + 1 : 1));
  for (const it of all) { if (!good(it.id) || seen.has(it.id)) it.id = bag.next++; seen.add(it.id); }
  return bag;
}

/** A valid copy of a hero, or null if it is none. */
export function clean(h) {
  if (!isObject(h) || !['name', 'cls', 'level', 'bag'].some(k => Object.hasOwn(h, k))) return null;
  const level = whole(h.level, 1, MAX_LEVEL), all = level - 1, kills = whole(h.kills, 0, LOTS);
  let skills = [0, 1, 2].map(i => whole(h.skills?.[i], 0, STEP.max)), power = whole(h.power, 0, STEP.max), tough = whole(h.tough, 0, STEP.max);
  let spent = sum(skills) + power + tough, points = whole(h.points, 0, LOTS, Math.max(0, all - spent));
  if (spent + points > all) { skills = [0, 0, 0]; power = tough = 0; points = all; } // more than the level gives: hand them all out again
  return {
    name: cleanName(h.name), cls: oneOf(PLAYABLE, h.cls), fur: oneOf(FURS, h.fur), level, exp: level < MAX_LEVEL ? whole(h.exp, 0, need(level) - 1) : 0, points, skills, power, tough,
    bag: cleanBag(h.bag), dry: whole(h.dry, 0, PITY), kills, kings: whole(h.kings, 0, LOTS), kingLevel: whole(h.kingLevel, KING.from, KING.from + 999),
    first: typeof h.first === 'boolean' ? h.first : kills < 5, minutes: Number.isFinite(h.minutes) ? Math.min(LOTS, Math.max(0, h.minutes)) : 0,
  };
}

const tidy = d => ({ version: VERSION, last: whole(d?.last, 0, SLOTS - 1), slots: Array.from({ length: SLOTS }, (_, i) => clean(d?.slots?.[i])) });

export function load(store) {
  let text = null;
  try { store ??= globalThis.localStorage; text = store.getItem(KEY); } catch { /* no store, or it refuses */ }
  if (typeof text !== 'string') return blank();
  let data = null; try { data = JSON.parse(text); } catch { /* broken */ }
  const known = data?.version === VERSION && Array.isArray(data.slots), out = known ? tidy(data) : blank();
  // Something is lost: keep the text, but never write over one that was kept before.
  if (!known || out.slots.some((h, i) => !h && data.slots[i] != null)) try { if (store.getItem(BROKEN) === null) store.setItem(BROKEN, text); } catch { /* full */ }
  return out;
}

/** True if it is really kept. */
export function save(data, store) {
  try { store ??= globalThis.localStorage; store.setItem(KEY, JSON.stringify(tidy(data))); return true; } catch { return false; }
}
