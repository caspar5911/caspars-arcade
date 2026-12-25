// 🐦 My pigeon: everything it can wear, the goal behind each thing, and the record of how far you are. Looks only:
// nothing here changes how it flies. The record lives on the phone, with a copy on the server under a private code.

export const SLOTS = Object.freeze({ bird: 'Birds', buddy: 'Pals', face: 'Faces', hat: 'Hats', colour: 'Colour', neck: 'Neck', trail: 'Trails', crash: 'Crash' });

const TOTALS = ['flights', 'gates', 'meals', 'trays', 'closes', 'races', 'wins', 'coins'];
const BESTS = ['score', 'gate', 'combo', 'meals', 'trays', 'closes', 'rush', 'daily'];
const MOST = 10_000_000; // (the same limits as the server's shoo_pigeons.py)
const MAX_PARTS = 20, MAX_DAYS = 60, MAX_ITEMS = 200, MAX_GROW = 40;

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

// 🪙 The shop. Coins come from food: every so many points you eat, whether or not you crash. Bought things are in the
// record's `earned` like the others, and what's left to spend is all the coins you ever got less the prices of what you
// bought, so records can still merge in any order. So never change a price once it's out: it would change what people have left.
export const POINTS_A_COIN = 10;
export const RACE_COINS = 100;  // for finishing a Pure Race (it has no food),
export const HOME_COINS = 30;   // for finishing the one Race, where the food counts too (see ONE_RACE in race.mjs),
export const WIN_COINS = 10;    // and for winning any race
const GIFT = 10, GIFT_MOST = 300; // (coins for each meal stolen before there was a shop)
export const TIERS = Object.freeze(['Common', 'Rare', 'Epic', 'Legendary']);
// [slot, [id, name, tier, price] …]
export const SHOP = Object.freeze(Object.entries({
  bird: [
    ['chick', 'Chick', 0, 50], ['mynah', 'Mynah', 0, 400], ['sparrow', 'Little Sparrow', 0, 900], ['duckling', 'Duckling', 1, 1000],
    ['penguin', 'Penguin', 1, 2000], ['sunbird', 'Sunbird', 1, 2500], ['owl', 'Owl', 1, 3500], ['rooster', 'Kampung Rooster', 2, 4000],
    ['cockatoo', 'Cockatoo', 2, 5500], ['lovebird', 'Lovebird', 2, 6000], ['parakeet', 'Green Parakeet', 2, 7000],
    ['kingfisher', 'Kingfisher', 2, 9000], ['robobird', 'Robo Pigeon', 2, 10000], ['dinobird', 'Baby Dino', 2, 14000],
    ['hornbill', 'Hornbill', 2, 15000], ['peacock', 'Royal Peacock', 3, 25000],
    ['kerbau', 'Kerbau', 1, 3000], ['tikar', 'Tikar', 1, 3500], ['batikkite', 'Batik Kite', 2, 8000], ['lasttrain', 'Last Train', 2, 12000],
    ['chillipadi', 'Chilli Padi', 1, 1500], ['pitter', 'Pitter', 1, 1500], ['syruppuff', 'Syrup Puff', 1, 2000], ['seedling', 'Seedling', 1, 2000], // (these grow)
    ['lampu', 'Lampu', 1, 2500], ['sataychick', 'Little Satay', 1, 1500], ['gonggong', 'Gong Gong', 1, 1800], ['pebble', 'Pebble', 1, 2200],
    ['poppop', 'Pop Pop', 1, 2500],
  ],
  buddy: [
    ['kayatoast', 'Baby Kaya Toast', 0, 600], ['currypuff', 'Curry Puff', 0, 800], ['eggtart', 'Egg Tart', 1, 1200],
    ['angkukueh', 'Ang Ku Kueh', 1, 1800], ['kopikid', 'Little Kopi', 1, 2200], ['chicklet', 'Baby Chick', 1, 2800],
    ['bagfish', 'Goldfish', 2, 4200], ['ondeh', 'Ondeh Ondeh', 2, 5000], ['otterpup', 'Otter Pup', 2, 9000],
  ],
  face: [
    ['rosy', 'Rosy Cheeks', 0, 200], ['sleepy', 'Five More Minutes', 0, 400], ['specs', 'Round Glasses', 0, 600],
    ['shades', 'Cool Lah', 1, 1000], ['hearteyes', 'Heart Eyes', 1, 1600], ['stareyes', 'Starry Eyes', 1, 2400],
    ['eyepatch', 'Pirate Patch', 1, 3000], ['goldrim', 'Golden Monocle', 2, 5000],
  ],
  hat: [
    ['bunny', 'Bunny Ears', 0, 100], ['strawberry', 'Strawberry', 0, 300], ['paperboat', 'Paper Boat', 0, 500], ['frog', 'Froggy', 0, 600],
    ['pandanroll', 'Pandan Roll', 0, 800], ['friedegg', 'Fried Egg', 0, 900], ['satay', 'Satay Stick', 1, 1200],
    ['icegem', 'Iced Gem', 1, 1600], ['ketupat', 'Ketupat', 1, 2200], ['icekachang', 'Ice Kachang', 1, 3000],
    ['orchid', 'Orchid Crown', 2, 4000], ['otterhood', 'Otter Hood', 2, 6000], ['dragonhorns', 'Dragon Horns', 2, 9000],
    ['liondance', 'Lion Dance', 3, 20000],
  ],
  colour: [
    ['sesame', 'Black Sesame', 0, 200], ['calamansi', 'Calamansi', 0, 400], ['mango', 'Mango', 0, 600], ['taro', 'Taro', 0, 800],
    ['butterflypea', 'Butterfly Pea', 1, 1200], ['gula', 'Gula Melaka', 1, 1800], ['lapis', 'Kueh Lapis', 1, 3000],
    ['dragonfruit', 'Dragon Fruit', 2, 4200], ['batik', 'Batik', 2, 6000], ['nightglow', 'Starry Night', 2, 10000],
  ],
  neck: [
    ['bib', 'Hungry Bib', 0, 300], ['gingham', 'Kopitiam Checks', 0, 600], ['bell', 'Lucky Bell', 1, 1200],
    ['garland', 'Jasmine Garland', 1, 2400], ['tigerbow', 'Tiger Bow', 2, 4000], ['jade', 'Jade Pendant', 2, 6500],
  ],
  trail: [
    ['boba', 'Boba Pearls', 1, 1000], ['petals', 'Orchid Petals', 1, 2000], ['snow', 'Snowflakes', 1, 3200],
    ['embers', 'Little Flames', 2, 5000], ['prisms', 'Rainbow Stars', 2, 8000], ['fireworks', 'Fireworks', 3, 20000],
  ],
  crash: [ // (what it looks like when you crash)
    ['alamak', 'ALAMAK! Stamp', 0, 200], ['halo', 'Little Angel', 0, 400], ['dizzy', 'Seeing Stars', 0, 600], ['coconut', 'Coconut Bonk', 0, 800],
    ['feathers', 'Pillow Fight', 1, 1200], ['roast', 'Roast Chicken', 1, 2400], ['ufo', 'Taken Away', 2, 5000],
    ['blastoff', 'Blast Off', 2, 9000], ['statue', 'Golden Statue', 3, 20000],
  ],
}).flatMap(([slot, things]) => things.map(([id, name, tier, price]) => Object.freeze({ id, slot, name, tier, price }))));
/** 🌱 Birds that grow: buy the first, and once you have passed so many gates wearing any of its family the next comes
 *  along. You keep every one. (Those gates are kept under the first one's id: a part's `grow`.) [name, icon, the three birds] */
export const FAMILIES = Object.freeze([
  ['Chilli', '🌶️', ['chillipadi', 'sambal', 'sambalfan']],
  ['Storm', '⛈️', ['pitter', 'downpour', 'thundercrest']],
  ['Ice', '🧊', ['syruppuff', 'chendol', 'icebloom']],
  ['Garden', '🌿', ['seedling', 'fernwing', 'canopy']],
  ['Night', '🌙', ['lampu', 'mothlight', 'moonfold']],
  // (added later: the Fiveplume is for the first five only, so its goal never gets harder)
  ['Hawker', '🍢', ['sataychick', 'kipas', 'flamegrill']],
  ['Sea', '🌊', ['gonggong', 'ripple', 'ombak']],
  ['Stone', '🪨', ['pebble', 'granite', 'bukit']],
  ['Festival', '🎆', ['poppop', 'drumbeat', 'grandlion']],
].map(([name, icon, birds]) => Object.freeze({ name, icon, birds: Object.freeze(birds) })));
export const familyOf = id => FAMILIES.find(({ birds }) => birds.includes(id)) ?? null;
const FINALS = FAMILIES.slice(0, 5).map(({ birds }) => birds[2]);
/** Not for sale. (`after`: the bird it grows from, by the gates of its family; `birds` counts the first eight that were, also when there are more.) What's in an egg stays a secret
 *  until it hatches, but everyone gets the same: there's no luck in it. */
export const RARES = Object.freeze([
  ['phoenix', 'bird', 'Golden Phoenix', 3, 'meals', 1000],
  ['merlionbird', 'bird', 'Merlion Bird', 3, 'birds', 8],
  ['moonbunny', 'buddy', 'Moon Bunny', 1, 'gates', 2500, 'Mystery Egg'],
  ['lioncub', 'buddy', 'Merlion Cub', 2, 'gates', 9000, 'Big Mystery Egg'],
  ['tinydragon', 'buddy', 'Little Dragon', 3, 'gates', 18000, 'Golden Mystery Egg'],
  ['sambal', 'bird', 'Sambal', 2, 'gates', 500], ['sambalfan', 'bird', 'Sambal Fan', 3, 'gates', 2000],
  ['downpour', 'bird', 'Downpour', 2, 'gates', 800], ['thundercrest', 'bird', 'Thundercrest', 3, 'gates', 3000],
  ['chendol', 'bird', 'Chendol', 2, 'gates', 1200], ['icebloom', 'bird', 'Ice Bloom', 3, 'gates', 4000],
  ['fernwing', 'bird', 'Fernwing', 2, 'gates', 1800], ['canopy', 'bird', 'Canopy', 3, 'gates', 6000],
  ['mothlight', 'bird', 'Mothlight', 2, 'gates', 2500], ['moonfold', 'bird', 'Moonfold', 3, 'gates', 8000],
  ['kipas', 'bird', 'Kipas', 2, 'gates', 600], ['flamegrill', 'bird', 'Flame Grill', 3, 'gates', 2500],
  ['ripple', 'bird', 'Ripple', 2, 'gates', 1000], ['ombak', 'bird', 'Ombak', 3, 'gates', 3500],
  ['granite', 'bird', 'Granite', 2, 'gates', 1500], ['bukit', 'bird', 'Bukit', 3, 'gates', 5000],
  ['drumbeat', 'bird', 'Drumbeat', 2, 'gates', 2200], ['grandlion', 'bird', 'Grand Lion', 3, 'gates', 7000],
  ['fiveplume', 'bird', 'Fiveplume', 3, 'finals', 5],
  ['cometdrop', 'bird', 'Cometdrop', 3, 'gates', 45000],
].map(([id, slot, name, tier, what, need, egg]) => {
  const birds = familyOf(id)?.birds;
  return Object.freeze({ id, slot, name, tier, count: 'all', what, need, rare: true, ...egg ? { egg } : {}, ...birds ? { after: birds[birds.indexOf(id) - 1] } : {} });
}));
/** ⭐ Won with the stars from the stages (one a stage, for the golden hoop): five in a place bring its pal, all twenty the
 *  golden edition as well. [id, name, the place (as in places.mjs)] */
const STAR_PALS = [
  ['runnyegg', 'Runny Egg', 'Kopitiam'], ['prawn', 'Baby Prawn', 'Wet Market'], ['slipperkit', 'Slipper Kitten', 'Void Deck'],
  ['hermit', 'Hermit Crab', 'East Coast'], ['lanternbun', 'Lantern Bunny', 'Night Market'], ['littletrain', 'Little Train', 'MRT'],
  ['orchidfairy', 'Orchid Fairy', 'Gardens'], ['cloudsheep', 'Cloud Sheep', 'Rooftops'], ['babyjet', 'Baby Jet', 'Airport'],
  ['fireworklion', 'Firework Lion', 'National Day'],
];
export const STAR_PRIZES = Object.freeze([
  ...STAR_PALS.map(([id, name, where], place) => [id, 'buddy', name, 1, 5, place, where]),
  ...STAR_PALS.map(([id, name, where], place) => [`gold${id}`, 'buddy', `Golden ${name}`, 2, 20, place, where]),
  ['starcollector', 'hat', 'Star Collector', 1, 50], ['shootingstars', 'trail', 'Shooting Stars', 2, 100], ['hawkeremperor', 'bird', 'Hawker Emperor', 3, 200],
].map(([id, slot, name, tier, need, place = null, where = '']) => Object.freeze({ id, slot, name, tier, count: 'all', what: 'stars', need, place, where, rare: true })));
// Which stages were made, and which with their star, are in a part's `grow` too, so the private code brings them back: a
// number for each place, a bit for each of its twenty stages. A phone only ever adds bits, so the larger number is the later one.
const PLACE_BITS = 20, STAGE_PLACES = 10;
const bitsOf = (what, place) => `stage${what}${'abcdefghij'[place]}`; // (stagemadea, stagestara …)
/** Things that go together: wear them all for the title. */
export const SETS = Object.freeze([
  ['Kopitiam Regular', { hat: 'kopi', neck: 'gingham', buddy: 'kayatoast' }],
  ['Otterly Cute', { hat: 'otterhood', neck: 'bell', buddy: 'otterpup' }],
  ['Garden City', { hat: 'orchid', neck: 'garland', trail: 'petals' }],
  ['Huat Ah!', { hat: 'liondance', neck: 'jade', trail: 'fireworks' }],
  ['Dragon Master', { hat: 'dragonhorns', buddy: 'tinydragon', trail: 'embers' }],
].map(([title, wear]) => Object.freeze({ title, wear: Object.freeze(wear) })));
const worn = (set, look) => Object.entries(set.wear).filter(([slot, id]) => look[slot] === id).length;
export const titleOf = look => SETS.find(set => worn(set, look) === Object.keys(set.wear).length)?.title ?? '';
/** The set it belongs to and how much of it `look` has: { title, have, need }. */
export const setOf = ({ id, slot }, look) => {
  const set = SETS.find(({ wear }) => wear[slot] === id);
  return set ? { title: set.title, have: worn(set, look), need: Object.keys(set.wear).length } : null;
};
// With the shop, what you earn by playing takes real playing (a few for your first hour stay as they were). Whoever has
// a thing already keeps it.
const HARDER = {
  white: 8, pandan: 100, bandung: 160, gold: 8000, tehtarik: 75, sky: 180, watermelon: 550, koi: 15000, rainbow: 38,
  flower: 6, redcap: 15, tissue: 100, straw: 1800, bucket: 500, catears: 400, bubbletea: 420, racingcrown: 80, durian: 1250,
  merlion: 24000, scarf: 3000, bowtie: 80, bandana: 20, medal: 140, pearls: 120, towel: 225, lanyard: 8000, cape: 160,
  bubbles: 85, leaves: 135, confetti: 12, notes: 14, ribbon: 800,
};
const HARD_ITEMS = Object.freeze(ITEMS.map(item => Object.freeze({ ...item, need: HARDER[item.id] ?? item.need })));
const FIRST_BIRDS = ['chick', 'mynah', 'duckling', 'penguin', 'owl', 'lovebird', 'kingfisher', 'hornbill'];

const byId = new Map([...HARD_ITEMS, ...SHOP, ...RARES, ...STAR_PRIZES].map(item => [item.id, item]));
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
  birds: n => `Collect the ${n} birds from the shop`,
  finals: n => `Grow the first ${n} families to the end`,
  score: n => `Score ${number.format(n)}`,
  gate: n => `Reach gate ${n}`,
  combo: n => `Reach a ×${n} combo`,
  rush: () => 'Survive a Lunch Rush',
  daily: () => 'Fly today’s course',
};
/** What to call it: an egg keeps its secret. */
export const nameOf = (item, has = true) => item.egg && !has ? item.egg : item.name;
export const goalText = ({ count, what, need, price, after, where }) => what === 'stars' ? `Get ${need} ⭐ in ${where || 'the stages'}` : price ? 'Eat to earn coins' : after ? `${many(need, 'gate')} wearing its family` :
  GOALS[what](need) + (count === 'one' && ['meals', 'trays', 'closes', 'score'].includes(what) ? ' in one Endless flight' : count === 'one' ? ' in Endless' : '');

const whole = value => Number.isSafeInteger(value) && value >= 0 && value <= MOST ? value : 0;
const word = value => typeof value === 'string' && /^[a-z]{2,16}$/.test(value) ? value : '';
const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const list = value => Array.isArray(value) ? value : [];
const unique = values => [...new Set(values)].filter(Boolean).sort();

const blank = () => ({ ...Object.fromEntries(TOTALS.map(what => [what, 0])), grow: {} });
const growOf = pairs => Object.fromEntries(pairs.filter(([id, gates]) => word(id) && gates > 0).sort(([a], [b]) => a < b ? -1 : 1).slice(0, MAX_GROW));

/** What a record may hold and nothing else (as the server's tidy()). */
export function tidy(data) {
  const from = object(data);
  return {
    parts: Object.fromEntries(Object.entries(object(from.parts)).filter(([key]) => /^[0-9a-f]{8}$/.test(key)).slice(0, MAX_PARTS)
      .map(([key, part]) => [key, { ...Object.fromEntries(TOTALS.map(what => [what, whole(object(part)[what])])),
        grow: growOf(Object.entries(object(object(part).grow)).map(([id, gates]) => [id, whole(gates)])) }])),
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
    const [a, b] = [one.parts[key] ?? blank(), two.parts[key] ?? blank()];
    parts[key] = { ...Object.fromEntries(TOTALS.map(what => [what, Math.max(a[what], b[what])])),
      grow: growOf(unique([...Object.keys(a.grow), ...Object.keys(b.grow)]).map(id => [id, Math.max(a.grow[id] ?? 0, b.grow[id] ?? 0)])) };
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

/** `stars`: with the prizes for stars. */
export function createWardrobe(storage = globalThis.localStorage, { shop = true, stars = false } = {}) {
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
    food: whole(stored.food) % POINTS_A_COIN, // (points eaten towards the next coin)
    gift: stored.gift === true,   // (the coins for what was eaten before there was a shop have been given)
    bags: Object.fromEntries(Object.entries(object(stored.bags)).filter(([n, bag]) => /^[1-9]\d{0,2}$/.test(n) && n <= 200 && Number.isInteger(bag) && bag >= 0 && bag <= 50)), // (the best bag of gold from each stage: only more than that is paid)
    starred: stored.starred === true, // (the golden stages from before there was gold have been paid)
    fresh: list(stored.fresh).filter(id => itemOf(id) && (stars || itemOf(id).what !== 'stars') && (shop || ITEMS.some(item => item.id === id))), // (what was unlocked and not looked at yet, on this phone)
  };
  let data = tidy(stored.data);
  data.earned = unique([...data.earned, ...list(old.completed).map(id => OLD_MISSIONS[id])]);
  if (!stored.data) data.selected = { ...data.selected, ...tidy({ selected: old.selected }).selected };
  const first = shop ? HARD_ITEMS : ITEMS;
  const goals = shop ? [...first, ...RARES, ...stars ? STAR_PRIZES : []] : ITEMS;
  const items = shop ? [...goals, ...SHOP] : ITEMS;
  dress();

  const total = what => Object.values(data.parts).reduce((sum, part) => sum + part[what], 0);
  const has = id => id === 'default' || data.earned.includes(id);
  const owned = () => ITEMS.filter(({ id }) => data.earned.includes(id));
  const spent = () => SHOP.reduce((sum, { id, price }) => data.earned.includes(id) ? sum + price : sum, 0);
  const coins = () => Math.max(0, total('coins') - spent());
  const mine = () => data.parts[kept.me] ??= blank();
  /** Gates passed wearing any of this family. */
  const raised = family => Object.values(data.parts).reduce((sum, part) => sum + (part.grow[family.birds[0]] ?? 0), 0);
  /** The bits of a place, from all phones. */
  const bits = (what, place) => Object.values(data.parts).reduce((sum, part) => sum | (part.grow[bitsOf(what, place)] ?? 0), 0);
  const starsIn = place => {
    let count = 0;
    for (let left = bits('star', place); left; left &= left - 1) count++;
    return count;
  };
  /** Stage n: 0, 1 made it, 2 with its star. */
  const stage = n => {
    const place = Math.floor((n - 1) / PLACE_BITS), bit = 1 << (n - 1) % PLACE_BITS;
    return bits('star', place) & bit ? 2 : bits('made', place) & bit ? 1 : 0;
  };
  /** What the bird you wear grows into next, if you don't have it yet. */
  const growing = () => itemOf(familyOf(data.selected.bird)?.birds.find(id => !has(id)));

  if (shop && !kept.gift) {
    kept.gift = true;
    const gift = Math.min(GIFT_MOST, total('meals') * GIFT);
    if (gift) {
      mine().coins += gift;
      kept.dirty = true;
    }
    write();
  }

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
    if (item.price) return { have: has(item.id) ? item.price : Math.min(coins(), item.price), need: item.price };
    const have = item.what === 'stars' ? item.place === null ? Array.from({ length: STAGE_PLACES }, (_, place) => starsIn(place)).reduce((a, b) => a + b) : starsIn(item.place) : item.after ? raised(familyOf(item.id)) : item.what === 'finals' ? FINALS.filter(has).length : item.what === 'birds' ? FIRST_BIRDS.filter(has).length : item.count === 'one' ? data.best[item.what] : item.what === 'days' ? data.days.length :
      item.what === 'items' ? owned().filter(({ id }) => id !== item.id).length : total(item.what);
    return { have: has(item.id) ? item.need : Math.min(have, item.need), need: item.need };
  }

  const unlockedLater = [];
  function unlock() {
    const news = [];
    for (let more = true; more;) { // (one can bring the next: the Rainbow counts the others)
      more = false;
      for (const item of goals) {
        const { have, need } = progress(item);
        if (has(item.id) || have < need || item.after && !has(item.after)) continue;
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
    kept, has, progress, items, shop, coins,
    get data() { return data; },
    /** (what isn't out yet is only worn where it is) */
    look: () => Object.fromEntries(Object.entries(data.selected).map(([slot, id]) => [slot, items.some(item => item.id === id) ? id : 'default'])),
    count: () => items.filter(({ id }) => data.earned.includes(id)).length,
    /** Food points eaten, and coins on top: how many coins that made. */
    earn(food, extra = 0) {
      if (!shop) return 0;
      const points = kept.food + whole(food);
      const more = Math.floor(points / POINTS_A_COIN) + whole(extra);
      kept.food = points % POINTS_A_COIN;
      mine().coins = Math.min(MOST, mine().coins + more);
      kept.dirty ||= more > 0;
      write();
      return more;
    },
    /** Stage n, on any of your phones: 0, 1 made it, 2 with its star. */
    stage,
    /** Keep which stages this phone has made (`how(n)`: as `stage`) in the record. Returns what the stars unlocked. */
    keepStages(how) {
      if (!shop || !stars) return [];
      let more = false; // (someone who hasn't flown yet gets no part)
      for (let place = 0; place < STAGE_PLACES; place++) for (const [what, least] of [['made', 1], ['star', 2]]) {
        const id = bitsOf(what, place), before = data.parts[kept.me]?.grow[id] ?? 0;
        let now = before;
        for (let i = 0; i < PLACE_BITS; i++) if (how(place * PLACE_BITS + i + 1) >= least) now |= 1 << i;
        if (now === before) continue;
        mine().grow[id] = now;
        more = true;
      }
      const news = unlock();
      kept.dirty ||= more || news.length > 0;
      if (more || news.length) write();
      return news;
    },
    /** The most gold brought home from a stage so far. */
    bag: n => kept.bags[n] ?? 0,
    /** Bring a bag of gold home: what it's more than the best one before is paid. In one write, so it can't be paid twice. */
    bank(n, bag) {
      if (!shop) return 0;
      const paid = Math.max(0, bag - (kept.bags[n] ?? 0));
      kept.bags[n] = Math.max(bag, kept.bags[n] ?? 0);
      mine().coins = Math.min(MOST, mine().coins + paid);
      kept.dirty ||= paid > 0;
      write();
      return paid;
    },
    /** Once: a full bag for every stage that was golden before there was gold. */
    payStars(stages, bag) {
      if (!shop || kept.starred) return 0;
      kept.starred = true;
      const due = stages.filter(n => !(n in kept.bags));
      for (const n of due) kept.bags[n] = bag;
      if (due.length) mine().coins = Math.min(MOST, mine().coins + due.length * bag);
      kept.dirty ||= due.length > 0;
      write();
      return due.length * bag;
    },
    /** Buy it and put it on. */
    buy(id) {
      const item = shop && items.find(item => item.id === id && item.price);
      if (!item || has(id) || coins() < item.price) return false;
      data.earned = unique([...data.earned, id]);
      if (data.target === id) data.target = '';
      this.wear(item.slot, id);
      unlockedLater.push(...unlock());
      write();
      return true;
    },
    /** What a purchase unlocked (all the birds: one more). */
    takeUnlocked: () => unlockedLater.splice(0),
    /** Add a finished flight or race: what it adds up to, its bests (Endless only), and the day. Returns what it unlocked. */
    settle({ adds = {}, bests = {}, day }) {
      const part = mine();
      for (const what of TOTALS) part[what] = Math.min(MOST, part[what] + whole(adds[what]));
      for (const what of BESTS) data.best[what] = Math.max(data.best[what], whole(bests[what]));
      const family = shop && familyOf(data.selected.bird);
      if (family && whole(adds.gates)) part.grow[family.birds[0]] = Math.min(MOST, (part.grow[family.birds[0]] ?? 0) + whole(adds.gates));
      if (day && data.days.length < MAX_DAYS) data.days = unique([...data.days, day]);
      const news = unlock();
      kept.dirty = true;
      write();
      return news;
    },
    wear(slot, id) {
      if (!has(id) || id !== 'default' && itemOf(id)?.slot !== slot) return false;
      data.selected = { ...data.selected, [slot]: id, ...slot === 'colour' ? { bird: 'default' } : {} }; // (the colours are the pigeon's)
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
    /** What a locked bird grows from, as long as you don't have that yet. */
    missing: item => item?.after && !has(item.id) && !has(item.after) ? itemOf(item.after) : null,
    aim(id) {
      data.target = itemOf(id) && !has(id) ? id : '';
      data.worn = Math.max(Date.now(), data.worn + 1);
      kept.dirty = true;
      write();
    },
    growing,
    /** What to work towards: the one you picked, or else what your bird grows into, or the one closest to done. */
    goal() {
      const picked = itemOf(data.target);
      if (picked && !has(picked.id) && items.some(({ id }) => id === picked.id)) return items.find(({ id }) => id === picked.id);
      if (shop && growing()) return growing(); // (the one you're raising)
      let next = null, best = -1;
      for (const item of [...goals].sort((a, b) => (a.what === 'items') - (b.what === 'items'))) {
        if (has(item.id) || item.rare || item.what === 'items' && next) continue; // (the one that counts the others comes last)
        const { have, need } = progress(item);
        if (have / need > best) [next, best] = [item, have / need];
      }
      return next;
    },
    /** What the server or another phone knows, on top of what's here. */
    learn(news) {
      const before = data.earned;
      const starred = Array.from({ length: STAGE_PLACES * PLACE_BITS }, (_, i) => stage(i + 1) === 2);
      data = merge(data, tidy(news));
      starred.forEach((had, i) => { if (!had && stage(i + 1) === 2) kept.bags[i + 1] ??= 50; }); // (its gold was paid on the other phone)
      const owed = spent() - total('coins'); // (two phones apart can spend the same coins: let it go)
      if (shop && owed > 0) {
        mine().coins += owed;
        kept.dirty = true;
      }
      unlock();
      const more = data.earned.length - before.length;
      kept.fresh = unique([...kept.fresh, ...data.earned.filter(id => items.some(item => item.id === id) && !before.includes(id))]);
      kept.news += more;
      dress();
      write();
      return more;
    },
    write,
  };
}
