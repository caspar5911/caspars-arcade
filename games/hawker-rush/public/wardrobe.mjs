// 🛍️ The shop's things to make your own: each stall's makeover, your cook's outfit, the stall cat's outfits and the
// festive sets. Looks only: none of them changes a shift (that's the Upgrades tab). Prices are in the wallet's dollars.

// 🏮 Each stall's makeover (bought per stall): an awning in new colours, a fancier signboard, things to hang up.
// (each its own pattern too: a theme only changes the plain awning's colours)
export const AWNINGS = {
  mint: { name: 'Mint polka-dot awning', colours: ['#3fbf9a', '#effff8', '#23896c'], pattern: 'dots', cost: 150 },
  ocean: { name: 'Sailor-stripe awning', colours: ['#1f5f9a', '#f0f8ff', '#123c63'], pattern: 'sailor', cost: 150 },
  sunset: { name: 'Sunset two-tone awning', colours: ['#ff8a3a', '#ffd23f', '#d9601a'], pattern: 'twotone', cost: 150 },
  grape: { name: 'Grape awning with tassels', colours: ['#8a5ad0', '#f6f0ff', '#5f3a9a'], pattern: 'tassels', cost: 200 },
  gold: { name: 'Golden awning with tassels', colours: ['#f0b020', '#fff8dc', '#b07a0a'], pattern: 'tassels', cost: 300 },
};
export const SIGNS = {
  goldSign: { name: 'Gold-lettered signboard', cost: 300 },
  neonSign: { name: 'Neon signboard', cost: 500 },
};
// (none of them the stall level's free decorations, or the every-stall ones; the ids from before, kept for whoever has them)
export const STALL_PROPS = {
  hangLanterns: { name: 'Paper fans', icon: '🪭', cost: 150 },
  flowerBoxes: { name: 'Wind chimes', icon: '🎐', cost: 150 },
  fairyLights: { name: 'Hanging plants', icon: '🌿', cost: 200 },
  flagBunting: { name: 'Chilli garland', icon: '🌶️', cost: 120 },
};

// 👕 Your cook (what friends see on your card in a party): a hat, an apron, and one extra.
export const OUTFITS = {
  hat: {
    chefHat: { name: 'Chef’s hat', cost: 350 },
    redCap: { name: 'Red cap', cost: 150 },
    headband: { name: 'Headband', cost: 150 },
    strawHat: { name: 'Straw hat', cost: 280 },
    paperHat: { name: 'Paper kitchen cap', cost: 180 },
    partyHat: { name: 'Party hat', cost: 220 },
  },
  apron: {
    redApron: { name: 'Red apron', cost: 200 },
    stripeApron: { name: 'Blue striped apron', cost: 280 },
    floralApron: { name: 'Auntie’s floral apron', cost: 380 },
    batikApron: { name: 'Batik apron', cost: 450 },
    chefJacket: { name: 'Chef’s jacket', cost: 600 },
    singlet: { name: 'Uncle’s singlet', cost: 200 },
  },
  extra: {
    towel: { name: 'Towel on the shoulder', cost: 120 },
    shades: { name: 'Sunglasses', cost: 250 },
    flowerClip: { name: 'Flower clip', cost: 150 },
    nameBadge: { name: 'Name badge', cost: 100 },
  },
};

// 🐱 The stall cat's outfits (it wears one at a time).
export const CAT_OUTFITS = {
  catBow: { name: 'Bow tie', cost: 100 },
  catChef: { name: 'Little chef’s hat', cost: 220 },
  catBandana: { name: 'Bandana', cost: 120 },
  catApron: { name: 'Tiny apron', cost: 180 },
  catShades: { name: 'Cool shades', cost: 260 },
  catCrown: { name: 'Crown', cost: 400 },
  catScarf: { name: 'Woolly scarf', cost: 150 },
  catBell: { name: 'Lucky bell', cost: 60 },
};

// 🎉 Festive sets: on sale only in their season (Singapore's festivals, on their real dates: the same list as Hawker
// Haggle's, from MOM's gazetted public holidays; add the next year's when they're out). Once yours, up all year
// round if you like. A season: a few weeks up to the festival, and its week.
export const FESTIVE = {
  xmasSet: { name: 'Christmas set', icon: '🎄', cost: 500 },
  cnySet: { name: 'Chinese New Year set', icon: '🧧', cost: 600 },
  rayaSet: { name: 'Hari Raya set', icon: '🌙', cost: 500 },
  nationalSet: { name: 'National Day set', icon: '🇸🇬', cost: 500 },
  deepavaliSet: { name: 'Deepavali set', icon: '🪔', cost: 500 },
};
export const SEASONS = [
  { set: 'xmasSet', from: '2026-12-01', to: '2026-12-26' },
  { set: 'cnySet', from: '2027-01-09', to: '2027-02-08' },
  { set: 'rayaSet', from: '2027-02-18', to: '2027-03-11' },
  { set: 'rayaSet', from: '2027-04-28', to: '2027-05-17' },
  { set: 'nationalSet', from: '2027-07-20', to: '2027-08-12' },
  { set: 'deepavaliSet', from: '2027-10-08', to: '2027-10-29' },
  { set: 'xmasSet', from: '2027-12-01', to: '2027-12-26' },
];
/** The festive set on sale on this day (yyyy-mm-dd, Singapore), and the next one coming. */
export function seasonOn(day) {
  return SEASONS.find(s => day >= s.from && day <= s.to) ?? null;
}
export function nextSeason(day) {
  return SEASONS.find(s => s.from > day) ?? null;
}

// 🔧 Each stall's own equipment (3 levels; the rules' `gear`): what it's called at each stall.
export const GEAR = {
  kopitiam: 'Big kettle and kopi socks', drinks: 'Faster cane press', prata: 'Wider griddle', chickenrice: 'Bigger roast oven',
  banmian: 'Bigger noodle pot', ckt: 'Bigger wok', nasilemak: 'Deep fryer', laksa: 'Bigger noodle basket', dimsum: 'Taller steamer',
  claypot: 'Hotter charcoal', western: 'Bigger grill', dessert: 'Second tau huay pail', caifan: 'Extra serving spoons',
};
export const GEAR_COSTS = [100, 300, 700];
// ⚡ Boosts: one for one story shift (chosen on the day's page before you open the stall).
export const BOOST_COSTS = { calm: 30, lucky: 30, spot: 25, mercy: 15, opening: 35 };

// 🪑 A stall's extra table, and ⭐ its signature dish (chosen from its menu; change it any time).
export const TABLE_COST = 300;
export const SIG_COST = 300;

// 🏅 Titles, under your cook's name (on your party card and in your friends' lists). Most are earned: finish a stall's
// story (all 15 days) for its title; all thirteen for Hawker Hero; every achievement for Collector; a whole set of
// looks for the set's title (Interior Designer, Fashionista, Cat Lover, Festival Fan). A few are bought.
export const STALL_TITLES = {
  kopitiam: 'Kopi King', drinks: 'Drinks Wizard', prata: 'Prata Pro', chickenrice: 'Chicken Rice Champ', banmian: 'Noodle Ninja',
  ckt: 'Wok Hei Master', nasilemak: 'Lemak Legend', laksa: 'Laksa Legend', dimsum: 'Dim Sum Darling', claypot: 'Claypot Captain',
  western: 'Chop Chop Chef', dessert: 'Sweet Tooth', caifan: 'Cai Fan Boss',
};
export const TITLES = {
  ...Object.fromEntries(Object.entries(STALL_TITLES).map(([st, name]) => [`t${st[0].toUpperCase()}${st.slice(1)}`, { name, stall: st }])),
  tHero: { name: 'Hawker Hero', earn: 'Finish every stall’s story' },
  tCollector: { name: 'Collector', earn: 'Every achievement' },
  tLightning: { name: 'Lightning Hands', earn: 'A gold medal in the Speed Run in 4 different weeks' },
  tEveryDay: { name: 'Every Day Hawker', earn: 'A Daily Rush 7 days in a row' },
  tNoHints: { name: 'No Hints Needed', earn: '3 stars on 5 story days with hints Off' },
  tDesigner: { name: 'Interior Designer', earn: 'Every makeover (awnings, signboards, decorations) at one stall' },
  tFashion: { name: 'Fashionista', earn: 'Every hat, apron and extra' },
  tCatLover: { name: 'Cat Lover', earn: 'Every cat outfit' },
  tFestive: { name: 'Festival Fan', earn: 'Every festive set' },
  tShiok: { name: 'Shiok Master', cost: 500 },
  tAuntie: { name: 'Auntie Boss', cost: 400 },
  tUncle: { name: 'Uncle Chef', cost: 400 },
  tKopi: { name: 'Kopi Addict', cost: 300 },
  tSpender: { name: 'Big Spender', cost: 2000 },
};
/** A title's name from its id (a friend's: only ones this game knows), or null. */
export const titleName = id => (typeof id === 'string' && Object.hasOwn(TITLES, id) ? TITLES[id].name : null);

// 🎵 Music: tunes to buy, playing in place of the theme's or stall's (the setting chooses which you hear).
export const MUSIC = {
  getai: { name: 'Getai party', what: 'Bright, bouncy and loud', cost: 400 },
  lofi: { name: 'Lo-fi kopitiam', what: 'Slow and mellow, for a calm shift', cost: 300 },
  drums: { name: 'Festive drums', what: 'Lion-dance drums and cymbals', cost: 500 },
};

// 🧧 The ang pao machine: one of the looks you don't have yet, at random (never one you have).
export const ANGPAO_COST = 200;

export const ALL_OUTFITS = Object.values(OUTFITS).flatMap(slot => Object.keys(slot));
const KNOWN = new Set([...ALL_OUTFITS, ...Object.keys(CAT_OUTFITS), ...Object.keys(FESTIVE), ...Object.keys(TITLES), ...Object.keys(MUSIC)]);
/** What the ang pao machine can give: outfits, the cat's, bought titles (each once). */
export const ANGPAO_POOL = [...ALL_OUTFITS, ...Object.keys(CAT_OUTFITS), ...Object.keys(TITLES).filter(id => TITLES[id].cost)];
const slotOf = id => Object.keys(OUTFITS).find(slot => Object.hasOwn(OUTFITS[slot], id)) ?? null;
export { slotOf };

/** A wardrobe from a save (only known things, in their checked shapes). */
export function cleanWardrobe(raw, stallIds) {
  const owned = [...new Set(Array.isArray(raw?.owned) ? raw.owned.filter(id => KNOWN.has(id)) : [])];
  const on = {};
  for (const slot of Object.keys(OUTFITS)) {
    const id = raw?.on?.[slot];
    if (owned.includes(id) && slotOf(id) === slot) on[slot] = id;
  }
  if (owned.includes(raw?.on?.cat) && CAT_OUTFITS[raw.on.cat]) on.cat = raw.on.cat;
  if (typeof raw?.on?.title === 'string' && TITLES[raw.on.title]) on.title = raw.on.title; // (an earned one is checked when shown)
  if (owned.includes(raw?.on?.music) && MUSIC[raw.on.music]) on.music = raw.on.music;
  const festive = Object.keys(FESTIVE).filter(id => owned.includes(id) && raw?.festiveOn?.includes?.(id));
  const stalls = {};
  for (const st of stallIds) {
    const m = raw?.stalls?.[st];
    if (!m) continue;
    const got = [...new Set(Array.isArray(m.owned) ? m.owned.filter(id => AWNINGS[id] || SIGNS[id] || STALL_PROPS[id]) : [])];
    if (!got.length) continue;
    const props = Array.isArray(m.props) ? m.props.filter(id => STALL_PROPS[id] && got.includes(id)) : [];
    stalls[st] = { owned: got, ...(AWNINGS[m.awning] && got.includes(m.awning) ? { awning: m.awning } : {}),
      ...(SIGNS[m.sign] && got.includes(m.sign) ? { sign: m.sign } : {}), props: [...new Set(props)] };
  }
  const gear = {};
  for (const st of stallIds) {
    const n = raw?.gear?.[st];
    if (Number.isSafeInteger(n) && n > 0) gear[st] = Math.min(GEAR_COSTS.length, n);
  }
  const boosts = {};
  for (const id of Object.keys(BOOST_COSTS)) {
    const n = raw?.boosts?.[id];
    if (Number.isSafeInteger(n) && n > 0) boosts[id] = Math.min(99, n);
  }
  const tables = stallIds.filter(st => raw?.tables?.includes?.(st));
  const sig = {};
  for (const st of stallIds) {
    const n = raw?.sig?.[st];
    if (Number.isSafeInteger(n) && n > 0 && n <= 99) sig[st] = n;
  }
  return { owned, on, festiveOn: festive, stalls, gear, boosts, tables, sig };
}

/** What a phone tells its party about its cook (only ids; a friend's phone draws only ids it knows). */
export function lookOf(w, title = null) {
  const look = {};
  for (const slot of Object.keys(OUTFITS)) if (w.on[slot]) look[slot] = w.on[slot];
  if (title) look.title = title;
  return look;
}
/** A look from a friend (whatever it says: only what this game knows, in its own slot). */
export function cleanLook(raw) {
  const look = {};
  for (const slot of Object.keys(OUTFITS)) if (raw && typeof raw[slot] === 'string' && slotOf(raw[slot]) === slot) look[slot] = raw[slot];
  if (titleName(raw?.title)) look.title = raw.title;
  return look;
}
