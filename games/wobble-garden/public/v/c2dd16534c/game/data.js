// All numbers of the game. No code that acts, only lists and small formulas, so new monsters, skills and items are added here.
export const DT = 1 / 30, MAX_LEVEL = 10;
/** EXP to get from `level` to the next one. */
export const need = level => Math.round(190 * 1.62 ** (level - 1));
/** Strength that comes with the level alone. */
export const grow = level => 1.22 ** (level - 1);
export const toughness = level => 1.15 ** (level - 1);

// hp and hit at level 1; reach of the normal attack; arc in radians (half); beat = seconds between attacks
export const CLASSES = {
  warrior: { name: 'Warrior', hp: 120, hit: 8, reach: 2.3, arc: 1.35, beat: 0.36, speed: 5.2, weapon: 'Sword', skills: ['spin', 'leap', 'cry'] },
  mage: { name: 'Mage', hp: 85, hit: 8.5, reach: 8, arc: 0, beat: 0.42, speed: 5.2, weapon: 'Staff', skills: ['fireball', 'frost', 'meteor'] },
  // only bot friends for now
  tank: { name: 'Tank', hp: 210, hit: 5, reach: 2.2, arc: 1.2, beat: 0.5, speed: 5, weapon: 'Sword', skills: ['taunt', 'taunt', 'taunt'] },
  healer: { name: 'Healer', hp: 95, hit: 5, reach: 7, arc: 0, beat: 0.5, speed: 5.2, weapon: 'Staff', skills: ['heal', 'heal', 'heal'] },
};
// at = level that opens it; cd = seconds; x = times a normal hit; r = radius
export const SKILLS = {
  spin: { name: 'Spin', text: 'Whirl around and hit everything near you.', at: 1, cd: 4.5, x: 1.25, hits: 3, r: 2.9, time: 0.6 },
  leap: { name: 'Leap Slam', text: 'Jump into a crowd and smash the ground.', at: 1, cd: 7, x: 3.4, r: 3, time: 0.45, range: 7 },
  cry: { name: 'War Cry', text: 'You and friends near hit 40% harder and faster for 7 seconds.', at: 4, cd: 17, x: 0, r: 7, time: 0.3, boost: 0.4, lasts: 7 },
  fireball: { name: 'Fireball', text: 'Flies far and bursts in a crowd.', at: 1, cd: 3.6, x: 2.9, r: 2.6, time: 0.3, range: 10 },
  frost: { name: 'Frost Ring', text: 'Freezes everything around you. Good for getting away.', at: 1, cd: 9, x: 1.6, r: 3.6, time: 0.25, freeze: 2.2 },
  meteor: { name: 'Meteor', text: 'A huge rock from the sky.', at: 4, cd: 15, x: 7, r: 4.2, time: 0.5, range: 10, delay: 0.9 },
  taunt: { name: 'Hey, you!', text: 'Monsters go for the Tank.', at: 1, cd: 8, x: 1, r: 6, time: 0.3 },
  heal: { name: 'Flower Light', text: 'Heals friends near.', at: 1, cd: 6, x: 0, r: 6, time: 0.4, heals: 0.28 },
};
export const STEP = { max: 5, x: 0.18, cd: 0.06, r: 0.05 };           // what each point in a skill adds
export const PASSIVES = { power: { name: 'Power', text: '+8% damage for each point', each: 0.08 }, tough: { name: 'Toughness', text: '+10% health for each point', each: 0.1 } };
export const FURS = ['golden', 'white', 'grey', 'cream', 'patch'];

// hp, hit, exp at monster level 1; they grow with the level. lv = levels it comes in
export const MOBS = {
  slime: { name: 'Slime', hp: 48, hit: 9, exp: 5, lv: [1, 2], speed: 2.6, r: 0.5, mat: 'jelly', sees: 4.2, windup: 0.5 },
  seedling: { name: 'Seedling', hp: 44, hit: 8, exp: 6, lv: [3, 5], speed: 3.9, r: 0.45, mat: 'seed', sees: 5.5, windup: 0.4 },
  beetle: { name: 'Beetle', hp: 115, hit: 15, exp: 14, lv: [5, 8], speed: 2.6, r: 0.75, mat: 'shell', sees: 7.5, windup: 0.8, lane: 8.5, dash: 13, stun: 3 },
  golden: { name: 'Golden Slime', hp: 170, hit: 0, exp: 30, lv: [1, 1], speed: 4.3, r: 0.5, mat: 'goldjelly', sees: 0, windup: 0, stays: 26 },
};
export const mobHp = (kind, level) => MOBS[kind].hp * 1.36 ** (level - 1);
export const mobHit = (kind, level) => MOBS[kind].hit * 1.17 ** (level - 1);
export const mobExp = (kind, level) => MOBS[kind].exp * 1.38 ** (level - 1);
export const BIG = { chance: 1 / 40, size: 1.7, hp: 5, hit: 1.4, loot: 5, exp: 5 };
export const BACK = { after: 4, left: 1 };                          // a group returns 4 s after at most one is left
export const GOLDEN = { first: 75, every: [110, 170] };
export const KING = { name: 'King Wobble', from: 8, hp: 84000, hit: 380, clovers: 3, r: 2.2, speed: 1.7, exp: 4000, angry: 180, harder: 0.14 }  // hp and hit at `from`, for four heroes;

/** Bot friends in the king's ring last longer but hit softer, so that the player decides the fight. */
export const FRIEND = { hits: 0.5, takes: 0.6 };

export const MATS = { jelly: 'Jelly', seed: 'Seed', shell: 'Beetle shell', goldjelly: 'Gold jelly', shard: 'Crown shard' };
export const RARITY = [{ name: 'Common', x: 1 }, { name: 'Rare', x: 1.18 }, { name: 'Epic', x: 1.4 }, { name: 'Legendary', x: 1.75 }];
export const CHANCE = [0.04, 0.008, 0.0015, 0.0003];                // white, blue, purple, orange for each kill
export const PITY = 120;                                            // that many kills without blue or better: the next is blue
// An item is { id, slot: 'weapon' | 'armour', look, level, rarity: 0..3, plus: 0..5 }
export const LOOKS = {
  leaf: { weapon: { warrior: 'Leaf Sword', mage: 'Leaf Staff' }, armour: 'Cloth Tunic' },
  seed: { weapon: { warrior: 'Seed Sword', mage: 'Seed Staff' }, armour: 'Seed Coat' },
  shell: { weapon: { warrior: 'Beetle Sword', mage: 'Beetle Staff' }, armour: 'Beetle Armour' },
  wobble: { weapon: { warrior: 'Wobble Sword', mage: 'Wobble Staff' }, armour: 'Wobble Armour' },
  king: { weapon: { warrior: "King's Sword", mage: "King's Staff" }, armour: "King's Armour" },
};
/** Look of a dropped item: by monster level; only an orange weapon has the king's look. */
export const lookFor = (level, rarity, slot) => rarity === 3 && slot === 'weapon' ? 'king' : level < 3 ? 'leaf' : level < 5 ? 'seed' : 'shell';
/** Times the damage (weapon) or the health (armour). */
export const power = it => it ? (1 + (it.slot === 'weapon' ? 0.13 : 0.1) * (it.level - 1)) * RARITY[it.rarity].x * (1 + 0.06 * it.plus) : 1;
export const PLUS_MAX = 5, BAG_MAX = 20;
// Making things never fails.
export const RECIPES = [
  { id: 'seedWeapon', slot: 'weapon', look: 'seed', level: 3, rarity: 1, cost: { jelly: 14, seed: 6 } },
  { id: 'seedArmour', slot: 'armour', look: 'seed', level: 3, rarity: 1, cost: { jelly: 10, seed: 10 } },
  { id: 'shellWeapon', slot: 'weapon', look: 'shell', level: 6, rarity: 1, cost: { seed: 16, shell: 8 } },
  { id: 'shellArmour', slot: 'armour', look: 'shell', level: 6, rarity: 1, cost: { seed: 12, shell: 12 } },
  { id: 'wobbleWeapon', slot: 'weapon', look: 'wobble', level: 9, rarity: 2, cost: { shard: 3, goldjelly: 4, jelly: 40 } },
  { id: 'wobbleArmour', slot: 'armour', look: 'wobble', level: 9, rarity: 2, cost: { shard: 3, shell: 25, jelly: 40 } },
];
/** What the next + costs. */
export const plusCost = it => { const n = it.plus + 1, m = it.level < 3 ? 'jelly' : it.level < 5 ? 'seed' : 'shell'; return n > 3 ? { [m]: 4 * n, goldjelly: n - 2 } : { [m]: 4 * n }; };
