// 🎃 The last night of October, in a block of flats: a parade of home-made costumes along the corridors, pumpkins with a grin (and one
// durian, because somebody was sent to the wrong stall), paper bats, a cat with an opinion, and a kite that got as far as the moon.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const PUMPKIN = '#ff9a3c', PEACH = '#ffc58a', PLUM = '#5a2a6e', DEEP = '#3d1b52', GRAPE = '#8a4fa8', LIME = '#b5e550', LEAF = '#7cb342', CREAM = '#fff3d6', PINK = '#ff9ec4', GLOW = '#ffe07a';
const SKINS = ['#f4c49e', '#d99a68', '#a9714c', '#f8d6b4', '#8c5d40'];

/** A grin with light behind it, `r` wide. */
function grin(ctx, x, y, r, color = '#fff0a0', kind = 0) {
  for (const s of [-1, 1]) if (kind % 3 === 0) shape(ctx, [[x + s * r * .2, y - r * .08], [x + s * r * .58, y - r * .08], [x + s * r * .4, y - r * .42]], color, false); else if (kind % 3 === 1) oval(ctx, x + s * r * .38, y - r * .22, r * .15, r * .19, color); else stroke(ctx, [[x + s * r * .38 - r * .17, y - r * .12], [x + s * r * .38, y - r * .4, x + s * r * .38 + r * .17, y - r * .12]], color, r * .11);
  shape(ctx, [[x - r * .62, y + r * .12], [x - r * .3, y + r * .24], [x - r * .2, y + r * .16], [x, y + r * .27], [x + r * .2, y + r * .16], [x + r * .3, y + r * .24], [x + r * .62, y + r * .12], [x + r * .4, y + r * .58, x, y + r * .56], [x - r * .4, y + r * .58, x - r * .62, y + r * .12]], color, false);
}
function pumpkin(ctx, x, y, r, kind = 0) { // (`y` is the ground)
  const cy = y - r * .78;
  stroke(ctx, [[x, cy - r * .7], [x + r * .02, cy - r * 1.02, x + r * .2, cy - r * 1.08]], LEAF, r * .17);
  for (const [a, color] of [[-.56, '#f08a34'], [.56, '#f08a34'], [-.28, PUMPKIN], [.28, PUMPKIN], [0, '#ffac58']]) oval(ctx, x + a * r, cy, r * .46, r * .78, color);
  shape(ctx, [[x, cy - r * .74], [x + r * .2, cy - r * 1.02, x + r * .52, cy - r * .84], [x + r * .34, cy - r * .6, x, cy - r * .74]], LIME, false);
  oval(ctx, x, cy + r * .1, r * 1.3, r * 1.1, '#ffe07a22'); grin(ctx, x, cy, r * .86, '#fff0a0', kind);
}
function durian(ctx, x, y, r) { // (carved it anyway. Smells like a party)
  const cy = y - r * .82, many = 22;
  stroke(ctx, [[x, cy - r * .7], [x, cy - r * 1.24]], '#a9854f', r * .2);
  const points = []; for (let n = 0; n < many * 2; n++) { const a = n * Math.PI / many, far = n % 2 ? 1.12 : .88; points.push([x + Math.cos(a) * r * far, cy + Math.sin(a) * r * .84 * far]); } shape(ctx, points, '#9ccc4c', false);
  for (let row = -2; row <= 2; row++) for (let n = -3; n <= 3; n++) { const a = x + (n + (row % 2 ? .5 : 0)) * r * .26, b = cy + row * r * .29; if (Math.hypot((a - x) / r, (b - cy) / (r * .84)) < .84) shape(ctx, [[a - r * .1, b + r * .08], [a, b - r * .12], [a + r * .1, b + r * .08]], '#bfe36e', false); }
  grin(ctx, x, cy, r * .86, '#fff0a0', 1);
}
function bat(ctx, x, y, s, color = '#7a4a96', string = 0) { // (paper, with a string)
  if (string) stroke(ctx, [[x, y - 8 * s], [x, y - string]], '#c9a4d8', 1.4);
  shape(ctx, [[x, y - 5 * s], [x + 12 * s, y - 20 * s, x + 34 * s, y - 13 * s], [x + 27 * s, y - 4 * s, x + 29 * s, y + 6 * s], [x + 21 * s, y, x + 16 * s, y + 8 * s], [x + 8 * s, y + 2 * s, x, y + 13 * s], [x - 8 * s, y + 2 * s, x - 16 * s, y + 8 * s], [x - 21 * s, y, x - 29 * s, y + 6 * s], [x - 27 * s, y - 4 * s, x - 34 * s, y - 13 * s], [x - 12 * s, y - 20 * s, x, y - 5 * s]], color, false);
  oval(ctx, x, y - 3 * s, 8 * s, 8.500 * s, color); for (const a of [-1, 1]) { shape(ctx, [[x + a * 7 * s, y - 7 * s], [x + a * 7 * s, y - 17 * s], [x + a * 1 * s, y - 10 * s]], color, false); oval(ctx, x + a * 3 * s, y - 4 * s, 2 * s, 2.400 * s, GLOW); } stroke(ctx, [[x - 3 * s, y + 1 * s], [x, y + 4 * s, x + 3 * s, y + 1 * s]], '#fff', 1.4 * s);
}
function sweet(ctx, x, y, s, color, turn = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(s, s);
  for (const a of [-1, 1]) shape(ctx, [[a * 8, 0], [a * 21, -9], [a * 18, 0], [a * 21, 9]], color, false);
  oval(ctx, 0, 0, 11, 9.500, color); for (const a of [-4.500, 3]) stroke(ctx, [[a, -7], [a + 4, 0, a, 7]], '#ffffffcc', 2.6); ctx.restore();
}
const face = (ctx, y, r, skin) => { oval(ctx, 0, y, r, r, skin); for (const a of [-1, 1]) { oval(ctx, a * r * .38, y - r * .08, r * .13, r * .17, '#3d1b52'); oval(ctx, a * r * .62, y + r * .28, r * .18, r * .12, '#ff9e9e'); } stroke(ctx, [[-r * .3, y + r * .34], [0, y + r * .66, r * .3, y + r * .34]], '#8a3050', r * .13); };
const legs = (ctx, color, shoe = '#fff') => { for (const a of [-6, 6]) { stroke(ctx, [[a, -14], [a, -4]], color, 6); round(ctx, a - 4, -6, 11, 6, 3, shoe, false); } };
const arms = (ctx, color, skin, up = -16) => { for (const a of [-1, 1]) { stroke(ctx, [[a * 9, -30], [a * 19, up - 4]], color, 5); oval(ctx, a * 20, up - 3, 3, 3, skin); } };
/** What you can make of a bed sheet, two boxes and a towel; feet at 0, about 66 tall. */
const COSTUMES = {
  sheet(ctx) { legs(ctx, '#f4c49e', PINK); shape(ctx, [[-17, -9], [-19, -62, 0, -64], [19, -62, 17, -9], [12, -14, 8, -9], [4, -14, 0, -9], [-4, -14, -8, -9], [-12, -14, -17, -9]], '#ffffff', false); for (const [a, b, c] of [[-9, -24, PINK], [6, -18, LIME], [9, -34, PINK], [-6, -36, LIME], [-1, -27, '#c9a4e8']]) star(ctx, a, b, 3.6, c); for (const a of [-5, 6]) oval(ctx, a, -47, 3.6, 4.600, DEEP); for (const a of [-4, 7]) oval(ctx, a, -48.500, 1.2, 1.4, '#fff'); }, // (Grandma's, with the flowers)
  pumpkin(ctx, skin) { legs(ctx, LIME); for (const [a, c] of [[-10, '#f08a34'], [10, '#f08a34'], [0, PUMPKIN]]) oval(ctx, a, -25, 13, 17, c); arms(ctx, LIME, skin); face(ctx, -49, 11.500, skin); shape(ctx, [[-12, -53], [-8, -63, 0, -62], [8, -63, 12, -53], [0, -57]], LIME, false); stroke(ctx, [[0, -61], [3, -68]], LEAF, 4); grin(ctx, 0, -25, 13, '#fff0a0'); },
  robot(ctx, skin) { legs(ctx, '#c9b8d8'); arms(ctx, '#d9b27c', skin, -12); round(ctx, -14, -38, 28, 28, 3, '#e8c48e', false); for (const [a, b, c] of [[-7, -30, LIME], [1, -30, PINK], [8, -30, GLOW]]) oval(ctx, a, b, 3, 3, c); round(ctx, -9, -23, 18, 8, 2, '#fff', false); round(ctx, -14, -64, 28, 25, 3, '#d9b27c', false); round(ctx, -10, -58, 20, 15, 3, skin, false); for (const a of [-4, 4]) oval(ctx, a, -52, 1.6, 2, DEEP); stroke(ctx, [[-3, -47], [3, -47]], '#8a3050', 1.6); stroke(ctx, [[0, -64], [0, -71]], '#c9b8d8', 2.4); oval(ctx, 0, -72, 3.4, 3.4, LIME); },
  wizard(ctx, skin) { legs(ctx, DEEP, GLOW); shape(ctx, [[-7, -42], [7, -42], [19, -8], [-19, -8]], '#a06fd0', false); arms(ctx, '#a06fd0', skin, -24); for (const [a, b] of [[-6, -18], [5, -26], [8, -14]]) star(ctx, a, b, 3.4, GLOW); face(ctx, -49, 11, skin); round(ctx, -18, -60, 36, 5, 2.4, '#7d4fb8', false); shape(ctx, [[-11, -58], [2, -86], [6, -80, 11, -58]], '#7d4fb8', false); star(ctx, 1, -67, 4, GLOW); stroke(ctx, [[20, -28], [30, -46]], '#c99a66', 2.6); star(ctx, 31, -49, 6, GLOW); },
  bubbletea(ctx, skin) { legs(ctx, '#f4c49e', PINK); shape(ctx, [[-16, -56], [16, -56], [12, -9], [-12, -9]], '#f3d9b8', false); for (const [a, b] of [[-7, -14], [0, -13], [7, -14], [-4, -19], [4, -19], [9, -21], [-9, -21]]) oval(ctx, a, b, 3, 3, '#6a4056'); arms(ctx, '#f3d9b8', skin, -22); face(ctx, -40, 10.500, skin); round(ctx, -18, -60, 36, 7, 3, '#ffffff', false); stroke(ctx, [[4, -60], [8, -80]], PINK, 6); }, // (less sugar)
  dinosaur(ctx, skin) { shape(ctx, [[-8, -26], [-30, -18, -32, -4], [-18, -6, -4, -10]], '#9ed44e', false); legs(ctx, '#9ed44e', '#86bf3c'); for (let n = 0; n < 4; n++) shape(ctx, [[-11, -56 + n * 11], [-22, -52 + n * 11], [-11, -46 + n * 11]], PINK, false); round(ctx, -13, -40, 26, 30, 11, '#9ed44e', false); oval(ctx, 3, -23, 8, 11, '#e6f7b0'); arms(ctx, '#9ed44e', skin, -24); oval(ctx, 0, -51, 15, 15, '#9ed44e'); face(ctx, -48, 10, skin); for (const a of [-7, 7]) { oval(ctx, a, -63, 4.600, 4.600, '#fff'); oval(ctx, a + 1, -63, 2, 2.4, DEEP); } },
  bee(ctx, skin) { legs(ctx, DEEP); for (const a of [-1, 1]) oval(ctx, a * 16, -36, 10, 7, '#ffffffd0', false, a * -.5); round(ctx, -13, -41, 26, 31, 12, '#ffd84a', false); for (const b of [-33, -22]) box(ctx, -12.500, b, 25, 5, '#7a4a76'); arms(ctx, '#ffd84a', skin); oval(ctx, 0, -51, 12.500, 12.500, '#7a4a76'); face(ctx, -49, 10.500, skin); for (const a of [-1, 1]) { stroke(ctx, [[a * 5, -62], [a * 9, -71]], '#7a4a76', 2.2); oval(ctx, a * 9, -72, 3.4, 3.4, '#ffd84a'); } },
  astronaut(ctx, skin) { legs(ctx, '#fff', '#c9b8e0'); round(ctx, -13, -40, 26, 30, 8, '#ffffff', false); arms(ctx, '#ffffff', '#c9b8e0', -26); round(ctx, -8, -33, 16, 12, 2, '#c9b8e0', false); for (const [a, c] of [[-4, PUMPKIN], [0, LIME], [4, PINK]]) oval(ctx, a, -27, 1.8, 1.8, c); oval(ctx, 0, -52, 16, 15.500, '#ffffff'); oval(ctx, 0, -50, 12.500, 12, '#bfe6f5'); face(ctx, -49, 10, skin); }, // (a rice cooker, and it still works)
  hero(ctx, skin) { shape(ctx, [[-8, -42], [8, -42], [12, -10], [-26, -6]], PINK, false); for (let n = 0; n < 3; n++) stroke(ctx, [[-9 - n * 3, -30 + n * 8], [9, -30 + n * 8]], '#fff', 2.4); legs(ctx, '#6fb0e8', PUMPKIN); round(ctx, -11, -41, 22, 26, 7, '#6fb0e8', false); star(ctx, 0, -29, 7.500, GLOW); stroke(ctx, [[-8, -34], [-16, -22, -9, -18]], '#6fb0e8', 5); stroke(ctx, [[8, -35], [22, -56]], '#6fb0e8', 5); oval(ctx, 23, -58, 3.6, 3.6, skin); oval(ctx, 0, -51, 12, 12, '#5c3b5e'); face(ctx, -49, 10.500, skin); round(ctx, -10, -54, 20, 7, 3, LIME, false); for (const a of [-4, 4]) oval(ctx, a, -50.500, 2, 2.200, DEEP); },
  train(ctx, skin) { legs(ctx, DEEP); arms(ctx, '#f4c49e', skin); face(ctx, -52, 11.500, skin); shape(ctx, [[-12, -55], [-10, -66, 0, -65], [10, -66, 12, -55], [0, -60]], '#5c3b5e', false); round(ctx, -20, -40, 40, 29, 5, '#ffffff', false); box(ctx, -20, -22, 40, 6, LIME); for (const a of [-14, -2, 10]) round(ctx, a - 2, -36, 9, 10, 2, '#a9d8f0', false); for (const a of [-14, 14]) oval(ctx, a, -14, 3, 3, GLOW); }, // (choo choo, mind the gap)
};
const NAMES = Object.keys(COSTUMES);
function child(ctx, x, y, s, name, skin = 0, bag = '') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); COSTUMES[name](ctx, SKINS[skin % 5]);
  if (bag) { stroke(ctx, [[14, -17], [19, -26, 24, -17]], '#fff', 1.8); round(ctx, 12, -18, 14, 13, [2, 2, 5, 5], bag, false); grin(ctx, 19, -12, 6.500, '#fff'); } ctx.restore();
}
/** Downstairs, where the parade starts: a stone table, letter boxes, and Uncle, who is only here to read. */
function voidDeck(ctx, x, w, y, low, wall, trim, number) {
  fade(ctx, x, y, w, low - y, '#8d5aa6', '#c48ac0'); box(ctx, x, y, w, 7, trim);
  const wide = (w - 24) / Math.round((w - 24) / 128);
  for (let a = x + 12, n = 0; a < x + w - 40; a += wide, n++) { // (paper lanterns of pumpkins between the pillars)
    stroke(ctx, [[a + 8, y + 8], [a + wide / 2 + 4, y + 26, a + wide, y + 8]], '#ffe9c8', 1.6);
    for (const t of [.25, .5, .75]) { const b = y + 8 + 36 * t * (1 - t); oval(ctx, a + 8 + (wide - 8) * t, b + 7, 7, 6, t === .5 ? LIME : PUMPKIN); }
    if (n) round(ctx, a - 8, y + 7, 17, low - y - 7, 2, wall, false);
    const m = a + wide / 2 + 4;
    if (n % 4 === 0) { round(ctx, m - 33, y + 32, 66, 36, 4, '#fff0dc', false); for (let k = 0; k < 10; k++) { box(ctx, m - 29 + k % 5 * 12, y + 36 + (k > 4 ? 15 : 0), 10, 12, GRAPE); box(ctx, m - 27 + k % 5 * 12, y + 39 + (k > 4 ? 15 : 0), 6, 2, '#fff0dc'); } sweet(ctx, m + 22, y + 34, .5, PINK, .5); }
    else if (n % 4 === 1) { // (the evening paper)
      box(ctx, m + 10, low - 26, 5, 26, '#fff0dc'); round(ctx, m - 8, low - 30, 42, 6, 2, '#fff0dc', false); pumpkin(ctx, m + 20, low - 29, 9, 0);
      round(ctx, m - 38, low - 14, 20, 14, 3, '#fff0dc', false); stroke(ctx, [[m - 28, low - 14], [m - 16, low - 14], [m - 15, low - 2]], '#6fa0d8', 6); round(ctx, m - 37, low - 37, 18, 25, 6, LIME, false); oval(ctx, m - 28, low - 44, 10, 10, '#6a4a72'); oval(ctx, m - 25, low - 43, 8, 8, SKINS[1]); ctx.lineWidth = 1.6; ctx.strokeStyle = DEEP; oval(ctx, m - 21, low - 44, 3, 3, '#ffffffaa', true); round(ctx, m - 17, low - 42, 19, 17, 1, '#fffbe8', false); for (const b of [38, 34, 30]) box(ctx, m - 14, low - b, 13, 1.6, '#b99ac6');
    } else if (n % 4 === 2) { round(ctx, m - 36, y + 30, 72, 38, 4, '#fffbe8', false); words(ctx, 'COSTUME', m, y + 45, 12, GRAPE, { weight: 950 }); words(ctx, 'PARADE', m, y + 57, 12, '#ee7a2a', { weight: 950 }); words(ctx, `Block ${number}`, m, y + 65.5, 7.5, GRAPE); }
    else { for (const b of [-18, 18]) { ctx.lineWidth = 3; ctx.strokeStyle = '#fff0dc'; oval(ctx, m + b, low - 14, 13, 13, 'transparent', true); } stroke(ctx, [[m - 18, low - 14], [m - 6, low - 33], [m + 11, low - 33], [m + 1, low - 14], [m - 6, low - 33]], PINK, 3); stroke(ctx, [[m + 18, low - 14], [m + 9, low - 39], [m + 17, low - 41]], PINK, 3); stroke(ctx, [[m - 11, low - 36], [m - 2, low - 36]], DEEP, 4); } // (a bicycle)
  }
}
/** A block of flats with its corridors open to us: doors, plants, shoes, and tonight a queue at every door. */
function flats(ctx, x, w, top, floors, wall, trim, number, crowd, roll) {
  const low = 494, tall = 98;
  box(ctx, x + w * .1, top - 30, 64, 32, trim); box(ctx, x + w * .66, top - 20, 80, 22, trim); // (water tanks)
  box(ctx, x - 8, top - 6, w + 16, 14, trim); box(ctx, x, top, w, low - top, wall);
  for (let f = 0; f < floors; f++) {
    const y = top + 14 + f * tall, ground = y + tall - 8;
    fade(ctx, x + 10, y, w - 20, tall - 8, '#ffe9a8', '#ffd08a');
    for (let n = 0; n * 116 < w - 130; n++) {
      const a = x + 24 + n * 116; box(ctx, a, y + 18, 36, tall - 26, ['#b98ad0', '#a8cf6a', '#f0a0b8'][(n + f) % 3]); oval(ctx, a + 30, y + 54, 2.400, 2.400, '#fff');
      if ((n + f) % 2) { ctx.lineWidth = 5; ctx.strokeStyle = LEAF; oval(ctx, a + 18, y + 36, 9, 9, 'transparent', true); oval(ctx, a + 18, y + 45, 3, 3, PINK); } else bat(ctx, a + 18, y + 38, .42, '#7a4a96');
      const b = a + 50; box(ctx, b, y + 20, 48, 34, '#fffbe0'); if (roll() < .5) { oval(ctx, b + 15, y + 41, 8, 8, '#c08a9a'); round(ctx, b + 5, y + 48, 20, 8, 4, '#c08a9a', false); } for (let k = 0; k < 4; k++) box(ctx, b + 5 + k * 12, y + 20, 2, 34, '#d9b2a0'); box(ctx, b - 3, y + 17, 54, 4, trim);
    }
    for (let a = x + 60; a < x + w - 60; a += 116) { box(ctx, a + 34, y, 2, 9, trim); round(ctx, a + 26, y + 8, 18, 7, 3, '#fffbe0', false); }
    for (const [at, name, skin] of crowd[f] ?? []) child(ctx, x + at, ground + 2, .94, name, skin, name.length % 2 ? PUMPKIN : GRAPE);
    box(ctx, x, ground - 25, w, 34, wall); box(ctx, x, ground - 28, w, 6, trim); for (let a = x + 14; a < x + w - 20; a += 40) round(ctx, a, ground - 16, 28, 14, 3, '#ffffff33', false);
    for (let n = 0; n < w / 90; n++) { const a = x + roll(14, w - 34), kind = roll(); if ((crowd[f] ?? []).some(([at]) => Math.abs(x + at - a - 7) < 36)) continue; if (kind < .4) { round(ctx, a, ground - 39, 15, 12, [1, 1, 4, 4], '#d98a6a', false); for (const s of [-5, 0, 5]) oval(ctx, a + 7 + s, ground - 44 - (s ? 0 : 5), 5, 7, LEAF); } else if (kind < .62) pumpkin(ctx, a + 7, ground - 27, 11, n); }
  }
  voidDeck(ctx, x, w, top + 14 + floors * tall, low, wall, trim, number);
  for (const a of [x, x + w - 12]) box(ctx, a, top, 12, low - top, trim);
  round(ctx, x + w - 74, top + 22, 52, 44, 6, GRAPE, false); words(ctx, number, x + w - 48, top + 54, 28, '#fff', { weight: 950, most: 44 });
}
function tree(ctx, x, low, top, leaf, pale) {
  stroke(ctx, [[x, low], [x - 6, (low + top) / 2, x, top + 50]], '#8a5a78', 17); for (const [a, b] of [[-44, 20], [40, 12]]) stroke(ctx, [[x - 2, top + 90], [x + a, top + b + 26]], '#8a5a78', 8);
  for (const [a, b, r] of [[-52, 34, 34], [48, 28, 36], [0, 6, 46], [-24, 46, 34], [26, 50, 34]]) oval(ctx, x + a, top + b, r, r * .86, leaf); for (const [a, b, r] of [[-56, 24, 18], [-6, -10, 24], [44, 16, 19]]) oval(ctx, x + a, top + b, r, r * .7, pale);
}
function cat(ctx, x, y, s, color = '#6b3f82') { // (it is not impressed)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke(ctx, [[22, -6], [50, 4, 42, 32], [38, 44, 48, 46]], color, 8);
  shape(ctx, [[-20, 0], [-22, -40, 2, -42], [28, -40, 28, 0]], color, false); oval(ctx, -6, -50, 22, 19, color); for (const a of [-1, 1]) { shape(ctx, [[-6 + a * 20, -52], [-6 + a * 20, -80], [-6 + a * 3, -64]], color, false); shape(ctx, [[-6 + a * 17, -58], [-6 + a * 17, -72], [-6 + a * 8, -63]], PINK, false); oval(ctx, -6 + a * 9, -52, 6, 6.500, LIME); oval(ctx, -5 + a * 9, -52, 2, 5, DEEP); box(ctx, -6 + a * 9 - 7, -60, 14, 5, color); }
  shape(ctx, [[-9, -45], [-3, -45], [-6, -41]], PINK, false); for (const a of [-1, 1]) for (const b of [-43, -39]) stroke(ctx, [[-6 + a * 9, b], [-6 + a * 28, b - 3 + (b + 43)]], '#e4cdef', 1.4); oval(ctx, -12, -2, 7, 5, '#8a5aa0'); oval(ctx, 4, -2, 7, 5, '#8a5aa0'); round(ctx, -17, -34, 24, 5, 2, PUMPKIN, false); oval(ctx, -5, -28, 4, 4, GLOW); ctx.restore();
}
function stall(ctx) {
  const x = 1640, low = 500;
  for (const a of [0, 206]) box(ctx, x + a, 330, 7, low - 330, '#fff'); box(ctx, x + 7, 352, 199, 90, '#8a4fa8');
  for (let row = 0; row < 2; row++) { box(ctx, x + 10, 384 + row * 38, 193, 5, CREAM); for (let n = 0; n < 6; n++) { const a = x + 26 + n * 31; if ((n + row) % 3 === 0) { stroke(ctx, [[a, 384 + row * 38], [a, 366 + row * 38]], '#fff', 3); oval(ctx, a, 363 + row * 38, 10, 10, [PINK, LIME, '#9fd8f0'][n % 3]); oval(ctx, a, 363 + row * 38, 5, 5, '#fff'); } else { round(ctx, a - 11, 360 + row * 38, 22, 24, 5, '#ffffffaa', false); for (let k = 0; k < 5; k++) oval(ctx, a - 6 + k % 3 * 6, 379 + row * 38 - Math.floor(k / 3) * 6, 3.6, 3.6, [PINK, LIME, GLOW, '#c9a4e8'][(k + n) % 4]); } } }
  oval(ctx, 1724, 408, 19, 19, '#8a6a92'); for (let n = 0; n < 6; n++) oval(ctx, 1708 + n * 6.500, 393 - (n > 0 && n < 5 ? 4 : 0), 5, 5, PINK); oval(ctx, 1724, 412, 15, 15, SKINS[1]); for (const a of [-5, 5]) oval(ctx, 1724 + a, 410, 1.800, 2.200, DEEP); stroke(ctx, [[1718, 418], [1724, 424, 1730, 418]], '#8a3050', 2.200); round(ctx, 1704, 426, 40, 34, 10, LIME, false); stroke(ctx, [[1742, 434], [1764, 428, 1766, 408]], LIME, 8); oval(ctx, 1766, 404, 5, 5, SKINS[1]); sweet(ctx, 1768, 392, .9, PINK, .4);
  box(ctx, x - 8, 446, 230, 54, LIME); for (let n = 0; n < 12; n += 2) box(ctx, x - 8 + n * 19.2, 446, 19.200, 54, '#e6f7b0'); round(ctx, x - 14, 438, 242, 12, 5, '#fff', false);
  for (const [a, c] of [[20, PINK], [48, GLOW], [76, '#c9a4e8']]) { round(ctx, x + a - 12, 416, 24, 24, 5, '#ffffffcc', false); for (let k = 0; k < 5; k++) oval(ctx, x + a - 6 + k % 3 * 6, 434 - Math.floor(k / 3) * 6, 3.800, 3.800, c); } pumpkin(ctx, x + 182, 440, 20, 2);
  for (let n = 0; n < 9; n++) { round(ctx, x - 16 + n * 27.500, 322, 27.500, 34, [0, 0, 13, 13], n % 2 ? '#fff' : PUMPKIN, false); } shape(ctx, [[x - 16, 324], [x + 6, 296], [x + 210, 296], [x + 232, 324]], '#ffb870', false);
  round(ctx, x + 18, 262, 180, 36, 8, PLUM, false); words(ctx, 'SWEETS', x + 108, 288, 25, GLOW, { weight: 950, most: 120 }); sweet(ctx, x + 38, 280, .8, PINK, -.3); sweet(ctx, x + 178, 280, .8, LIME, .3);
  round(ctx, x + 56, 462, 108, 26, 4, '#fff', false); words(ctx, 'one each (ok, two)', x + 110, 479, 11.500, PLUM, { most: 98 });
}
function paint(ctx, width, height, bleed) {
  const roll = dice(1031);
  fade(ctx, 0, -bleed, width, bleed + 480, '#3a1a5c', '#7a3a80', '#d9688a', '#ffb06a');
  for (let n = 0; n < 60; n++) oval(ctx, roll(0, width), roll(-bleed, 230), 1.5, 1.5, '#fff0c8');
  // ---- the moon and the kite
  for (const [r, a] of [[190, '22'], [160, '33']]) oval(ctx, 880, 218, r, r, `#fff0b8${a}`); oval(ctx, 880, 218, 132, 132, '#fff2c4'); for (const [a, b, r] of [[-52, -40, 22], [44, 52, 28], [-20, 66, 14], [70, -30, 13], [-84, 28, 12]]) oval(ctx, 880 + a, 218 + b, r, r * .86, '#f6dda0');
  shape(ctx, [[880, 130], [922, 178], [880, 246], [838, 178]], PINK, false); shape(ctx, [[880, 130], [922, 178], [880, 178]], '#c98ae0', false); shape(ctx, [[838, 178], [880, 178], [880, 246]], '#c98ae0', false); grin(ctx, 880, 180, 24, '#fff', 1);
  stroke(ctx, [[880, 246], [846, 276, 872, 300], [900, 324, 874, 344]], '#c98ae0', 3); for (const [a, b] of [[862, 272], [882, 312], [880, 338]]) { shape(ctx, [[a, b], [a - 11, b - 6], [a - 11, b + 6]], LIME, false); shape(ctx, [[a, b], [a + 11, b - 6], [a + 11, b + 6]], LIME, false); } stroke(ctx, [[880, 246], [950, 380, 1046, 520]], '#fff6dcaa', 1.8);
  for (const [x, y, w] of [[720, 148, 60], [1000, 274, 70], [1690, 120, 64], [1810, 176, 50], [690, 300, 44]]) { oval(ctx, x, y, w, 10, '#ffd6c855'); oval(ctx, x + 16, y - 8, w * .5, 11, '#ffd6c855'); }
  for (const [x, w, top] of [[640, 90, 330], [744, 80, 356], [960, 100, 336], [1076, 100, 312], [1560, 90, 300], [1660, 96, 240], [1764, 90, 288], [1862, 90, 330], [-58, 90, 330]]) { box(ctx, x, top, w, 494 - top, '#a45a92'); for (let y = top + 14; y < 470; y += 24) for (let a = x + 8; a < x + w - 12; a += 20) if (roll() < .6) box(ctx, a, y, 11, 11, '#ffd98a'); } // (blocks far away)
  for (let n = 0; n < 24; n++) oval(ctx, n * 80 + 40, 490, 56, 30 + n % 3 * 7, n % 2 ? '#8a5a9a' : '#7d5090');
  fade(ctx, 0, 492, width, 118, '#d9a0b8', '#b87aa8');
  flats(ctx, 44, 560, 112, 3, '#f3b9a8', '#fff0dc', '31', [[[70, 'wizard', 1], [120, 'sheet', 0], [250, 'robot', 2], [370, 'pumpkin', 3]], [[60, 'dinosaur', 0], [186, 'bee', 4], [236, 'astronaut', 1], [410, 'sheet', 0], [462, 'hero', 2]], [[96, 'train', 3], [146, 'bubbletea', 1], [300, 'pumpkin', 4], [350, 'wizard', 0], [500, 'bee', 2]]], roll);
  flats(ctx, 1160, 380, 210, 2, '#cdb0e4', '#fff0dc', '10', [[[60, 'astronaut', 3], [112, 'train', 4], [230, 'wizard', 2]], [[74, 'hero', 0], [190, 'dinosaur', 4], [240, 'sheet', 0], [320, 'bubbletea', 3]]], roll);
  // ---- between the blocks
  tree(ctx, 690, 498, 330, '#a3c95a', '#c4e07a'); for (const [x, y] of [[652, 410], [700, 424], [736, 404]]) bat(ctx, x, y, .5, '#7a4a96', 34);
  tree(ctx, 1590, 498, 318, '#a3c95a', '#c4e07a'); bat(ctx, 1560, 412, .5, '#7a4a96', 40);
  box(ctx, 772, 432, 350, 66, '#e6a08a'); box(ctx, 764, 424, 366, 12, '#fff0dc'); for (let row = 0; row < 4; row++) for (let n = 0; n < 9; n++) box(ctx, 776 + n * 39 + row % 2 * 14, 440 + row * 15, 30, 11, '#f3bca4'); // (the wall, the cat's)
  cat(ctx, 968, 424, 1.050); pumpkin(ctx, 826, 424, 25, 1); durian(ctx, 896, 424, 27); pumpkin(ctx, 1080, 424, 23, 2);
  stall(ctx);
  for (let n = 0; n < 6; n++) { // (flags and bats, from block to block)
    const x = n * 320; stroke(ctx, [[x, 58], [x + 160, 116, x + 320, 58]], '#e4cdef', 2);
    for (let k = 1; k < 9; k++) { const t = k / 9, a = x + 320 * t, b = 58 + 116 * t * (1 - t); if (k % 3 === 0) bat(ctx, a, b + 17, .56, '#7a4a96', 14); else shape(ctx, [[a - 10, b], [a + 10, b], [a, b + 22]], k % 3 === 1 ? PUMPKIN : LIME, false); }
  }
  // ---- the parade
  for (let n = 0; n < 34; n++) oval(ctx, roll(40, width - 40), roll(506, 596), roll(24, 52), 5, n % 2 ? '#ffd9a855' : '#9a5f9a44');
  for (const [x, y, r, kind] of [[36, 548, 26, 0], [84, 562, 20, 1], [470, 556, 30, 2], [664, 566, 27, 0], [712, 574, 19, 1], [1126, 560, 30, 0], [1176, 572, 21, 2], [1500, 566, 28, 1], [1868, 560, 28, 2]]) pumpkin(ctx, x, y, r, kind); durian(ctx, 1548, 576, 24); durian(ctx, 520, 572, 22);
  [[160, 584, 'sheet', 0], [232, 592, 'dinosaur', 1], [304, 584, 'robot', 3], [384, 592, 'bee', 2], [590, 590, 'train', 0], [792, 586, 'pumpkin', 4], [862, 592, 'bubbletea', 0], [936, 584, 'astronaut', 2], [1044, 590, 'hero', 1], [1262, 588, 'wizard', 3], [1332, 592, 'sheet', 0], [1404, 586, 'pumpkin', 1], [1640, 590, 'robot', 4], [1712, 584, 'bubbletea', 2], [1786, 592, 'dinosaur', 3]].forEach(([x, y, name, skin], n) => { oval(ctx, x, y, 24, 5, '#8a4f8a66'); child(ctx, x, y, 1.260, name, skin, n % 2 ? GRAPE : PUMPKIN); });
  wash(ctx, width, height, bleed, { veil: 'rgba(246,214,232,.33)', floor: '#6b3a72', edge: '#3d1b48' });
}

const neighbour = stander({ // (number 31. She bought forty kilos of sweets, to be sure)
  shirt: '#8f3fb8', pants: '#3f5f9a', apron: '#a8dc3a', hair: '#8a7a9a', skin: '#e8b083', handle: '#e8b083', stool: '#ff8420',
  chest(ctx, cx, y, w, unit) { for (const [a, b, c] of [[-4, 17, PUMPKIN], [5, 22, '#8f3fb8'], [-3, 29, '#fff6e4']]) oval(ctx, cx + a, y + b * unit, 2.6, 2.6 * unit, c); },
  hat(ctx, cx, y, w, unit) { // (cat's ears, on a band)
    for (const s of [-1, 1]) {
      shape(ctx, [[cx + s * w * .43, y + 12 * unit], [cx + s * w * .4, y + .5], [cx + s * w * .06, y + 6 * unit]], PROP, false);
      shape(ctx, [[cx + s * w * .37, y + 8.5 * unit], [cx + s * w * .35, y + 3 * unit], [cx + s * w * .17, y + 6 * unit]], '#ff9ec4', false);    }
  },
  tool(ctx, { x, y, w, h }) { // (a bucket of sweets)
    block(ctx, x, y, w, h, '#ff8420', 4);
    for (const [a, c] of [[.25, '#ff9ec4'], [.5, '#a8dc3a'], [.75, '#fff08a']]) oval(ctx, x + w * a, y + 4.2, 2.4, 1.9, c);
    for (const s of [-1, 1]) eye(ctx, x + w / 2 + s * 3.6, y + h * .6, 1.4, '#fff08a');
  },
});
const props = {
  mount: '#b5e550',
  fan(ctx, w, y, h, time) { // (a sweet as big as your head, with a swirl that turns)
    const cx = w / 2, cy = y + h / 2, r = h / 2 - 1.300;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.400;
    for (const s of [-1, 1]) { // (its paper)
      const far = cx - 1.300, near = r * .5; shape(ctx, [[cx + s * near, cy - 5], [cx + s * far, y + 1.300], [cx + s * (far - 4), y + h * .3], [cx + s * far, cy], [cx + s * (far - 4), y + h * .7], [cx + s * far, y + h - 1.300], [cx + s * near, cy + 5]], '#a8dc3a');
      for (const b of [-.55, 0, .55]) stroke(ctx, [[cx + s * (r + 1), cy + b * 12], [cx + s * (far - 5), cy + b * h * .62]], '#eaffb0', 1.800);
    }
    oval(ctx, cx, cy, r, r, '#fff6e4', true);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 3); const q = r - 1.500;
    for (let n = 0; n < 5; n++) { shape(ctx, [[0, 0], [q * .55, -q * .12, q, 0], [q * .98, q * .4, q * .74, q * .67], [q * .5, q * .3, 0, 0]], n % 2 ? '#ff7a1f' : '#8f3fb8', false); ctx.rotate(Math.PI * .4); }
    ctx.restore(); oval(ctx, cx - r * .4, cy - r * .5, r * .22, r * .13, '#fff', false, -.6);
  },
  lamp(ctx, w, y, h, time) { // (a pumpkin that sat under something heavy)
    oval(ctx, w / 2, y + h / 2, w * .58, h * .9, 'rgba(255,190,80,.24)');
    block(ctx, 0, y, w, h, '#ff8420', 13);
    for (const a of [.2, .35, .65, .8]) stroke(ctx, [[w * a, y + 4], [w * (a + (a < .5 ? -.05 : .05)), y + h / 2, w * a, y + h - 4]], '#d95f0c', 2);
    round(ctx, w * .4, y + 1, w * .2, 4.500, 2, '#8bc53a', false);
    const on = Math.sin(time * 6) > -.6 ? '#fff08a' : '#ffd23f', cy = y + h * .4;
    for (const s of [-1, 1]) shape(ctx, [[w / 2 + s * w * .08, cy + 2], [w / 2 + s * w * .24, cy + 2], [w / 2 + s * w * .17, cy - 6.500]], on, false);
    shape(ctx, [[w * .22, y + h * .56], [w * .36, y + h * .66], [w * .43, y + h * .58], [w * .5, y + h * .68], [w * .57, y + h * .58], [w * .64, y + h * .66], [w * .78, y + h * .56], [w * .7, y + h - 4, w / 2, y + h - 4], [w * .3, y + h - 4, w * .22, y + h * .56]], on, false);
  },
  sign(ctx, w, y, h, time) {
    block(ctx, 0, y, w, h, '#a8dc3a', 6); round(ctx, 5, y + 5, w - 10, h - 10, 3, '#4b1f63', false);
    words(ctx, 'BOO!', w / 2, y + 23, 19, '#ffa02e', { most: w - 20, weight: 950, turn: Math.sin(time * 5) * .04 }); words(ctx, 'sorry, uncle', w / 2, y + 32.500, 9, '#fff', { most: w - 15 });
  },
  table(ctx, w, top, pole, base) { // (a table for sweets, on a stick of rock)
    trestle(ctx, pole, base, '#fff6e4');
    const many = Math.min(8, Math.floor((pole.h - 8) / 18)); for (let n = 0; n < many; n++) { const y = pole.y + 4 + n * (pole.h - 8) / many; shape(ctx, [[pole.x + 2.500, y + 7], [pole.x + pole.w - 2.500, y], [pole.x + pole.w - 2.500, y + 6], [pole.x + 2.500, y + 13]], n % 2 ? '#8f3fb8' : '#ff8420', false); }
    block(ctx, 0, top.y, w, top.h, '#8f3fb8', 4); box(ctx, 3, top.y + 2.500, w - 6, 3, '#a8dc3a');
    const drips = Math.round(w / 13), wide = (w - 6) / drips; for (let n = 0; n < drips; n++) shape(ctx, [[3 + n * wide, top.y + 5], [3 + (n + 1) * wide, top.y + 5], [3 + (n + .5) * wide, top.y + 13.500]], n % 2 ? '#ff8420' : '#a8dc3a', false);
  },
  aunty(ctx, object, time) {
    neighbour(ctx, object, time);
    const stool = object.parts[5]; // (she stands on the box the sweets came in)
    if (!stool || stool.h < 24) return;
    box(ctx, stool.x + 2.5, stool.y + 2.5, stool.w - 5, 5, '#ffc06a');
    if (stool.h > 52) grin(ctx, stool.x + stool.w / 2, stool.y + 32, 15, '#5a2a6e', 0);
  },
};
export const halloween = { width: TILE, paint, props };
