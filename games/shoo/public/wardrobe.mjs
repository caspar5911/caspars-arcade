// 🐦 My pigeon: everything it can wear, the goal behind each thing, and the record of how far you are. Looks only:
// nothing here changes how it flies. The record lives on the phone, with a copy on the server under a private code.
export const SLOTS = Object.freeze({ colour: 'Colour', hat: 'Hats', neck: 'Neck', trail: 'Trails' });

const TOTALS = ['flights', 'gates', 'meals', 'trays', 'closes', 'races', 'wins'];
const BESTS = ['score', 'gate', 'combo', 'meals', 'trays', 'closes', 'rush', 'daily'];
const MOST = 10_000_000; // (the same limits as the server's shoo_pigeons.py)
const MAX_PARTS = 20, MAX_DAYS = 60, MAX_ITEMS = 200;

// [id, slot, name, how it counts, what, how many]: 'all' adds up over every flight and race, 'one' is within one
// Endless flight. Never change what an id means: records keep them.
export const ITEMS = Object.freeze([
  ['white', 'colour', 'White', 'one', 'closes', 3],
  ['brown', 'colour', 'Brown', 'one', 'meals', 2],
  ['pandan', 'colour', 'Pandan', 'all', 'gates', 50],
  ['bandung', 'colour', 'Bandung', 'all', 'meals', 25],
  ['gold', 'colour', 'Gold', 'one', 'score', 2000],
  ['tehtarik', 'colour', 'Teh Tarik', 'all', 'trays', 10],
  ['sky', 'colour', 'Sky Blue', 'all', 'closes', 50],
  ['watermelon', 'colour', 'Watermelon', 'all', 'meals', 100],
  ['midnight', 'colour', 'Midnight', 'all', 'days', 7],
  ['koi', 'colour', 'Koi', 'one', 'score', 5000],
  ['rainbow', 'colour', 'Rainbow', 'all', 'items', 30],
  ['chef', 'hat', 'Chef Hat', 'one', 'daily', 1],
  ['kopi', 'hat', 'Kopi Cup', 'one', 'combo', 3],
  ['flower', 'hat', 'Flower', 'one', 'trays', 3],
  ['redcap', 'hat', 'Red Cap', 'all', 'flights', 10],
  ['tissue', 'hat', 'Tissue Packet', 'all', 'meals', 10],
  ['angbao', 'hat', 'Ang Bao', 'all', 'days', 3],
  ['straw', 'hat', 'Straw Hat', 'all', 'gates', 250],
  ['bucket', 'hat', 'Bucket Hat', 'all', 'flights', 100],
  ['catears', 'hat', 'Cat Ears', 'all', 'closes', 100],
  ['bubbletea', 'hat', 'Bubble Tea', 'all', 'trays', 100],
  ['racingcrown', 'hat', 'Racing Crown', 'all', 'wins', 5],
  ['durian', 'hat', 'Durian Crown', 'all', 'meals', 300],
  ['merlion', 'hat', 'Merlion', 'all', 'gates', 5000],
  ['scarf', 'neck', 'Red Scarf', 'all', 'gates', 100],
  ['bowtie', 'neck', 'Blue Bow Tie', 'one', 'gate', 25],
  ['bandana', 'neck', 'Bandana', 'all', 'races', 3],
  ['medal', 'neck', 'Finisher Medal', 'all', 'races', 10],
  ['pearls', 'neck', 'Pearl Collar', 'one', 'gate', 50],
  ['towel', 'neck', 'Kopitiam Towel', 'all', 'trays', 50],
  ['lanyard', 'neck', 'MRT Lanyard', 'all', 'gates', 1000],
  ['cape', 'neck', 'Royal Cape', 'one', 'gate', 100],
  ['sparkles', 'trail', 'Sparkles', 'one', 'score', 500],
  ['crumbs', 'trail', 'Crumbs', 'one', 'rush', 1],
  ['hearts', 'trail', 'Hearts', 'all', 'races', 1],
  ['bubbles', 'trail', 'Bubbles', 'all', 'closes', 25],
  ['leaves', 'trail', 'Pandan Leaves', 'all', 'trays', 25],
  ['confetti', 'trail', 'Confetti', 'all', 'wins', 1],
  ['notes', 'trail', 'Music Notes', 'one', 'closes', 10],
  ['ribbon', 'trail', 'Rainbow Ribbon', 'all', 'closes', 200],
].map(([id, slot, name, count, what, need]) => Object.freeze({ id, slot, name, count, what, need })));

const byId = new Map(ITEMS.map(item => [item.id, item]));
export const itemOf = id => byId.get(id) ?? null;
// (what the first eight missions gave, in their old order: whoever has them keeps them)
const OLD_MISSIONS = ['white', 'kopi', 'crumbs', 'brown', 'flower', 'sparkles', 'chef', 'gold'];

const number = new Intl.NumberFormat('en-US');
const many = (n, one, more = one + 's') => `${number.format(n)} ${n === 1 ? one : more}`;
const GOALS = {
  flights: n => `Fly ${many(n, 'time')}`,
  gates: n => `Pass ${many(n, 'gate')}`,
  meals: n => `Steal ${many(n, 'meal')}`,
  trays: n => `Return ${many(n, 'tray')}`,
  closes: n => `Get ${many(n, 'close call')}`,
  races: n => `Finish ${n === 1 ? 'a race' : many(n, 'race')}`,
  wins: n => `Win ${n === 1 ? 'a race' : many(n, 'race')}`,
  days: n => `Play on ${n} different days`,
  items: n => `Unlock ${n} other things`,
  score: n => `Score ${number.format(n)}`,
  gate: n => `Reach gate ${n}`,
  combo: n => `Reach a ×${n} combo`,
  rush: () => 'Survive a Lunch Rush',
  daily: () => 'Fly today’s course',
};
export const goalText = ({ count, what, need }) =>
  GOALS[what](need) + (count === 'one' && ['meals', 'trays', 'closes', 'score'].includes(what) ? ' in one Endless flight' : count === 'one' ? ' in Endless' : '');

const whole = value => Number.isSafeInteger(value) && value >= 0 && value <= MOST ? value : 0;
const word = value => typeof value === 'string' && /^[a-z]{2,16}$/.test(value) ? value : '';
const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const list = value => Array.isArray(value) ? value : [];
const unique = values => [...new Set(values)].filter(Boolean).sort();

/** What a record may hold and nothing else (as the server's tidy()). */
export function tidy(data) {
  const from = object(data);
  return {
    parts: Object.fromEntries(Object.entries(object(from.parts)).filter(([key]) => /^[0-9a-f]{8}$/.test(key)).slice(0, MAX_PARTS)
      .map(([key, part]) => [key, Object.fromEntries(TOTALS.map(what => [what, whole(object(part)[what])]))])),
    best: Object.fromEntries(BESTS.map(what => [what, whole(object(from.best)[what])])),
    days: unique(list(from.days).map(day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : '')).slice(0, MAX_DAYS),
    earned: unique(list(from.earned).map(word)).slice(0, MAX_ITEMS),
    selected: Object.fromEntries(Object.keys(SLOTS).map(slot => [slot, word(object(from.selected)[slot]) || 'default'])),
    target: word(from.target),
    worn: Number.isSafeInteger(from.worn) && from.worn >= 0 && from.worn < 1e14 ? from.worn : 0,
  };
}

/** Both records in one, in either order and however often: each phone's part only grows. */
export function merge(one, two) {
  const parts = {};
  for (const key of unique([...Object.keys(one.parts), ...Object.keys(two.parts)]).slice(0, MAX_PARTS)) {
    parts[key] = Object.fromEntries(TOTALS.map(what => [what, Math.max(one.parts[key]?.[what] ?? 0, two.parts[key]?.[what] ?? 0)]));
  }
  const { selected, target, worn } = two.worn > one.worn ? two : one;
  return {
    parts, selected, target, worn,
    best: Object.fromEntries(BESTS.map(what => [what, Math.max(one.best[what], two.best[what])])),
    days: unique([...one.days, ...two.days]).slice(0, MAX_DAYS),
    earned: unique([...one.earned, ...two.earned]).slice(0, MAX_ITEMS),
  };
}

const KEY = 'shoo-pigeon';

export function createWardrobe(storage = globalThis.localStorage) {
  const read = key => { try { return object(JSON.parse(storage.getItem(key) ?? 'null')); } catch { return {}; } };
  const stored = read(KEY);
  const old = read('shoo-progress');
  const kept = {
    me: /^[0-9a-f]{8}$/.test(stored.me) ? stored.me : Array.from(crypto.getRandomValues(new Uint8Array(4)), byte => byte.toString(16).padStart(2, '0')).join(''),
    code: typeof stored.code === 'string' && /^KOPI-[2-9A-Z]{4}-[2-9A-Z]{4}$/.test(stored.code) ? stored.code : '',
    safe: stored.safe === true,   // (the player has sent themselves the code)
    told: stored.told === true,   // (and has been told once to do so)
    dirty: stored.dirty === true, // (there's something the server doesn't have yet)
    since: Number.isSafeInteger(stored.since) && stored.since > 0 ? stored.since : Date.now(), // (when this phone began counting)
    news: whole(stored.news),     // (how many things came from the server and haven't been seen yet)
    fresh: list(stored.fresh).filter(id => itemOf(id)), // (what was unlocked and not looked at yet, on this phone)
  };
  let data = tidy(stored.data);
  data.earned = unique([...data.earned, ...list(old.completed).map(id => OLD_MISSIONS[id])]);
  if (!stored.data) data.selected = { ...data.selected, ...tidy({ selected: old.selected }).selected };
  dress();

  const total = what => Object.values(data.parts).reduce((sum, part) => sum + part[what], 0);
  const has = id => id === 'default' || data.earned.includes(id);
  const owned = () => ITEMS.filter(({ id }) => data.earned.includes(id));

  function write() {
    try { storage.setItem(KEY, JSON.stringify({ ...kept, data })); } catch { /* Kept for this visit. */ }
  }

  function dress() { // (only things that exist, fit there and are unlocked)
    for (const slot of Object.keys(SLOTS)) {
      const id = data.selected[slot];
      if (id !== 'default' && (itemOf(id)?.slot !== slot || !data.earned.includes(id))) data.selected[slot] = 'default';
    }
  }

  function progress(item) {
    const have = item.count === 'one' ? data.best[item.what] : item.what === 'days' ? data.days.length :
      item.what === 'items' ? owned().filter(({ id }) => id !== item.id).length : total(item.what);
    return { have: has(item.id) ? item.need : Math.min(have, item.need), need: item.need };
  }

  function unlock() {
    const news = [];
    for (let more = true; more;) { // (one can bring the next: the Rainbow counts the others)
      more = false;
      for (const item of ITEMS) {
        const { have, need } = progress(item);
        if (has(item.id) || have < need) continue;
        data.earned = unique([...data.earned, item.id]);
        if (data.target === item.id) data.target = '';
        news.push(item);
        kept.fresh.push(item.id);
        more = true;
      }
    }
    return news;
  }

  return {
    kept, has, progress,
    get data() { return data; },
    look: () => data.selected,
    count: () => owned().length,
    /** Add a finished flight or race: what it adds up to, its bests (Endless only), and the day. Returns what it unlocked. */
    settle({ adds = {}, bests = {}, day }) {
      const mine = data.parts[kept.me] ??= Object.fromEntries(TOTALS.map(what => [what, 0]));
      for (const what of TOTALS) mine[what] = Math.min(MOST, mine[what] + whole(adds[what]));
      for (const what of BESTS) data.best[what] = Math.max(data.best[what], whole(bests[what]));
      if (day && data.days.length < MAX_DAYS) data.days = unique([...data.days, day]);
      const news = unlock();
      kept.dirty = true;
      write();
      return news;
    },
    wear(slot, id) {
      if (!has(id) || id !== 'default' && itemOf(id)?.slot !== slot) return false;
      data.selected = { ...data.selected, [slot]: id };
      data.worn = Math.max(Date.now(), data.worn + 1);
      kept.fresh = kept.fresh.filter(other => other !== id);
      kept.dirty = true;
      write();
      return true;
    },
    isNew: id => kept.fresh.includes(id),
    hasNew: slot => kept.fresh.some(id => !slot || itemOf(id).slot === slot),
    /** These have been looked at: not new any more. */
    seen(slot) {
      kept.fresh = kept.fresh.filter(id => slot && itemOf(id).slot !== slot);
      write();
    },
    aim(id) {
      data.target = itemOf(id) && !has(id) ? id : '';
      data.worn = Math.max(Date.now(), data.worn + 1);
      kept.dirty = true;
      write();
    },
    /** What to work towards: the one you picked, or else the one closest to done. */
    goal() {
      const picked = itemOf(data.target);
      if (picked && !has(picked.id)) return picked;
      let next = null, best = -1;
      for (const item of [...ITEMS].sort((a, b) => (a.what === 'items') - (b.what === 'items'))) {
        if (has(item.id) || item.what === 'items' && next) continue; // (the one that counts the others comes last)
        const { have, need } = progress(item);
        if (have / need > best) [next, best] = [item, have / need];
      }
      return next;
    },
    /** What the server or another phone knows, on top of what's here. */
    learn(news) {
      const before = data.earned;
      data = merge(data, tidy(news));
      unlock();
      const more = data.earned.length - before.length;
      kept.fresh = unique([...kept.fresh, ...data.earned.filter(id => itemOf(id) && !before.includes(id))]);
      kept.news += more;
      dress();
      write();
      return more;
    },
    write,
  };
}
