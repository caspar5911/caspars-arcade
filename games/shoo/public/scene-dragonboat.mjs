// 🐉 June on the river: long boats with a dragon's head and eight people who all want breakfast, a drummer who is louder than
// the traffic on the bridge, rice dumplings in bunches, cooler boxes on the bank, and a rubber duck that takes it seriously.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';
import { TRIAL } from './trial.mjs';

const WATER = '#3fbfc0', FOAM = '#d8fbf2', LIME = '#a6d94a', GRASS = '#7cc653', DEEP = '#3f9a5c', SUN = '#ffdf4d', CORAL = '#ff8a7a', VIOLET = '#9a86e8', NAVY = '#24507c', SOFT = '#3f5a68', WOOD = '#c99a6a';
const SKIN = ['#ffd9b8', '#f3c196', '#dca173', '#b67a50', '#8d5a3c'];

/** Somebody at the river, feet at (x, y), 72 high at size 1. `left` and `right` are where the hands are. */
function person(ctx, x, y, size, { skin = 1, hair = '#4a4650', kind = 'short', shirt = '#fff', pants = '#4f86b0', left = [-19, -24], right = [19, -24], wow = false, half = false, vest = '' }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  if (!half) for (const s of [-1, 1]) { round(ctx, s * 6 - 4.5, -20, 9, 19, 3, pants, false); oval(ctx, s * 7.5, -1.5, 6, 3.5, SOFT); }
  if (kind === 'long') round(ctx, -14.5, -68, 29, 36, 11, hair, false);
  if (kind === 'buns') for (const s of [-1, 1]) oval(ctx, s * 11, -70, 6, 6, hair);
  if (kind === 'scarf') shape(ctx, [[-15, -60], [-17, -40, -13, -34], [13, -34], [17, -40, 15, -60]], hair, false);
  shape(ctx, [[-12, -16], [-14, -45, -6, -46], [6, -46], [14, -45, 12, -16]], shirt, false);
  if (vest) { round(ctx, -12.5, -45, 10, 27, 4, vest, false); round(ctx, 2.5, -45, 10, 27, 4, vest, false); box(ctx, -12.5, -32, 25, 4, '#fff'); }
  for (const [s, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[s * 9, -41], hand], SKIN[skin], 6.5); oval(ctx, hand[0], hand[1], 3.8, 3.8, SKIN[skin]); }
  if (kind === 'curls') for (let n = 0; n < 8; n++) oval(ctx, Math.cos(n * .5 + 2.95) * 13, -62 + Math.sin(n * .5 + 2.95) * 11, 6.5, 6.5, hair);
  oval(ctx, 0, -58, 13, 13, kind === 'scarf' ? hair : SKIN[skin]);
  if (kind === 'scarf') { oval(ctx, 0, -60, 15.500, 15, hair); oval(ctx, 0, -57, 11, 11.5, SKIN[skin]); }
  else if (kind === 'hat') { oval(ctx, 0, -66, 22, 5, '#f7e2a4'); round(ctx, -11, -79, 22, 14, [9, 9, 2, 2], '#f7e2a4', false); box(ctx, -11, -69, 22, 3.5, CORAL); }
  else if (kind === 'cap') { round(ctx, -13.5, -73, 27, 12, [11, 11, 2, 2], hair, false); round(ctx, 2, -64, 20, 4, 2, hair, false); }
  else shape(ctx, [[-13.5, -56], [-15, -74, 0, -74], [15, -74, 13.5, -56], [9, -66, 1, -66], [-9, -66, -13.5, -56]], hair, false);
  for (const s of [-1, 1]) { oval(ctx, s * 4.6, -57, 1.7, 2.1, SOFT); oval(ctx, s * 7.6, -52, 2.8, 1.8, '#ff8d8088'); }
  if (wow) oval(ctx, 0, -51, 2.8, 3.4, '#b3525a'); else stroke(ctx, [[-3.5, -52], [0, -48.5, 3.5, -52]], SOFT, 1.5);
  ctx.restore();
}
function cloud(ctx, x, y, s) { for (const [a, b, r] of [[-44, 0, 20], [-16, -12, 28], [20, -8, 25], [48, 2, 17]]) oval(ctx, x + a * s, y + b * s, r * s, r * .8 * s, '#ffffffd8'); round(ctx, x - 62 * s, y - 2 * s, 126 * s, 18 * s, 9 * s, '#ffffffd8', false); }
function flats(ctx, x, w, top, stripe) {
  box(ctx, x, top, w, 330 - top, '#f3fbf2'); box(ctx, x, top, 13, 330 - top, stripe); box(ctx, x + w * .5, top - 12, w * .28, 13, '#d9ece4');
  for (let y = top + 12; y < 312; y += 19) { box(ctx, x + 13, y + 12, w - 13, 3, '#c6e2dc'); for (let a = x + 20; a < x + w - 8; a += 17) box(ctx, a, y, 10, 9, '#a9d3d6'); }
}
function tree(ctx, x, y, s, one, two) { box(ctx, x - 4 * s, y - 34 * s, 8 * s, 34 * s, WOOD); for (const [a, b, r] of [[-20, -44, 21], [20, -44, 21], [0, -64, 25], [0, -42, 22]]) oval(ctx, x + a * s, y + b * s, r * s, r * .9 * s, one); oval(ctx, x - 7 * s, y - 72 * s, 13 * s, 8 * s, two); oval(ctx, x + 17 * s, y - 52 * s, 10 * s, 6 * s, two); }
/** The dragon at the front, looking to the right, neck at (0, 0). */
function dragon(ctx, color, trim) {
  for (let n = 0; n < 4; n++) shape(ctx, [[-14 - n, -12 - n * 11], [-32, -14 - n * 14, -36 + n * 3, -30 - n * 13], [-20, -28 - n * 10, -8, -24 - n * 10]], n % 2 ? '#fff6d2' : trim, false); // (mane)
  shape(ctx, [[-18, 6], [-16, -34, -10, -48], [0, -66, 26, -60], [34, -48, 58, -48], [68, -40, 62, -28], [40, -20, 22, -22], [16, -10, 22, 6]], color, false);
  for (const a of [-2, 10]) stroke(ctx, [[a, -56], [a - 8, -76, a - 24, -80]], '#fff6d2', 5);
  shape(ctx, [[24, -24], [44, -22, 58, -26], [50, -10, 30, -11], [22, -14, 24, -24]], color, false); shape(ctx, [[27, -25], [44, -24, 57, -28], [48, -17, 30, -16]], '#c75a63', false);
  for (const a of [36, 46, 55]) shape(ctx, [[a - 4, -27], [a + 4, -27], [a, -20]], '#fff', false);
  oval(ctx, 18, -45, 9.500, 10, '#fff'); oval(ctx, 21, -44, 4.5, 5.500, SOFT); oval(ctx, 22, -46, 1.6, 1.6, '#fff'); oval(ctx, 56, -42, 2.6, 2.2, SOFT); oval(ctx, 34, -34, 5, 3, '#ffb3a8');
  stroke(ctx, [[9, -58], [18, -62, 27, -56]], trim, 5);
  stroke(ctx, [[58, -36], [74, -34, 74, -18]], '#fff6d2', 3);
}
function boat(ctx, x, y, size, color, trim, shirt, beat, seed) {
  const roll = dice(seed);
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  oval(ctx, 4, 12, 184, 12, '#2f9ea688'); oval(ctx, 2, 9, 172, 8, FOAM);
  shape(ctx, [[-150, -16], [-188, -26, -178, -62], [-192, -74, -206, -66], [-206, -40, -196, -14], [-180, 4, -150, 8]], color, false); // (tail)
  for (const [a, b] of [[-206, -72], [-192, -84], [-176, -76]]) shape(ctx, [[-184, -56], [a - 6, b + 12, a, b], [a + 14, b + 10, -178, -46]], trim, false);
  person(ctx, -150, 8, .92, { shirt: '#fff', kind: 'hat', skin: 2, left: [-20, -30], right: [14, -28], half: true }); stroke(ctx, [[-138, -22], [-196, 16]], WOOD, 5); // (steers, and eats)
  for (let n = 0; n < 6; n++) {
    const at = -112 + n * 35, skin = Math.floor(roll(0, 5)), kind = ['short', 'long', 'cap', 'scarf', 'curls', 'buns'][(n + seed) % 6];
    ctx.save(); ctx.translate(at, 10); ctx.rotate(beat ? .2 : -.08);
    person(ctx, 0, 0, .9, { shirt, vest: trim, kind, hair: kind === 'cap' || kind === 'scarf' ? trim : ['#4a4650', '#6b4a44', '#37333f'][n % 3], skin, left: beat ? [16, -22] : [8, -34], right: beat ? [22, -40] : [19, -52], half: true, wow: n % 2 === seed % 2 });
    ctx.restore();
    const [hx, hy, px, py] = beat ? [at + 26, -30, at + 18, 18] : [at + 20, -38, at + 42, 2]; // (all together. Nearly)
    stroke(ctx, [[hx, hy], [px, py]], '#f2d9a8', 4); ctx.save(); ctx.translate(px, py); ctx.rotate(beat ? .16 : -.5); round(ctx, -6.5, -10, 13, 21, 5, SUN, false); ctx.restore();
  }
  person(ctx, 128, 0, .92, { shirt: SUN, kind: 'short', skin: 1, left: beat ? [-22, -72] : [-24, -36], right: beat ? [-4, -30] : [16, -74], half: true, wow: true }); // (BOOM)
  round(ctx, 88, -44, 26, 34, 6, '#e87066', false); oval(ctx, 101, -44, 14, 5, '#fff6d2');
  shape(ctx, [[-172, -14], [-120, -10, 0, -10], [110, -10, 164, -18], [166, 8, 134, 14], [0, 18, -140, 14], [-166, 10, -172, -14]], color, false);
  for (let n = 0; n < 17; n++) stroke(ctx, [[-148 + n * 17, -2], [-140 + n * 17, 8, -132 + n * 17, -2]], trim, 3.4);
  stroke(ctx, [[-170, -13], [-120, -9, 0, -9], [110, -9, 160, -16]], '#fff6d2', 5);
  ctx.translate(170, -8); dragon(ctx, color, trim);
  ctx.restore();
  for (const [a, b] of [[-90, 20], [-20, 23], [50, 21], [120, 18], [182, 10]]) for (const [c, e] of [[0, 0], [8, -7], [15, 1]]) oval(ctx, x + (a + c) * size, y + (b + e) * size, 5 * size, 4 * size, FOAM);
}
function duck(ctx, x, y, s, medal) {
  oval(ctx, x, y + 3 * s, 36 * s, 6 * s, FOAM);
  shape(ctx, [[x - 34 * s, y - 24 * s], [x - 20 * s, y - 12 * s, x, y - 17 * s], [x + 30 * s, y - 18 * s, x + 27 * s, y - 4 * s], [x + 20 * s, y + 5 * s, x - 6 * s, y + 4 * s], [x - 32 * s, y + 2 * s, x - 34 * s, y - 24 * s]], SUN, false);
  oval(ctx, x + 13 * s, y - 28 * s, 16 * s, 15 * s, SUN); shape(ctx, [[x + 27 * s, y - 33 * s], [x + 43 * s, y - 26 * s, x + 27 * s, y - 21 * s]], '#ffb072', false);
  stroke(ctx, [[x - 18 * s, y - 9 * s], [x - 6 * s, y, x + 8 * s, y - 9 * s]], '#fff3a8', 3 * s);
  round(ctx, x + 4 * s, y - 37 * s, 11 * s, 11 * s, 4 * s, '#fff', false); round(ctx, x + 17 * s, y - 37 * s, 11 * s, 11 * s, 4 * s, '#fff', false); stroke(ctx, [[x - 2 * s, y - 32 * s], [x + 29 * s, y - 32 * s]], NAVY, 2.4 * s); // (goggles)
  for (const a of [10, 22]) oval(ctx, x + a * s, y - 31 * s, 2.6 * s, 3.2 * s, SOFT);
  if (medal) { stroke(ctx, [[x + 2 * s, y - 16 * s], [x + 12 * s, y - 8 * s], [x + 22 * s, y - 16 * s]], CORAL, 3 * s); oval(ctx, x + 12 * s, y - 5 * s, 6 * s, 6 * s, '#fff6d2'); }
}
function buoy(ctx, x, y, s, color) { oval(ctx, x, y + 2, 19 * s, 5 * s, FOAM); shape(ctx, [[x - 14 * s, y], [x - 12 * s, y - 24 * s, x, y - 34 * s], [x + 12 * s, y - 24 * s, x + 14 * s, y]], color, false); shape(ctx, [[x - 11.500 * s, y - 14 * s], [x + 11.500 * s, y - 14 * s], [x + 13 * s, y - 6 * s], [x - 13 * s, y - 6 * s]], '#fff', false); stroke(ctx, [[x, y - 34 * s], [x, y - 48 * s]], WOOD, 3); shape(ctx, [[x, y - 50 * s], [x + 18 * s, y - 43 * s], [x, y - 36 * s]], '#fff', false); }
/** A rice dumpling in its leaf, on its string. */
function dumpling(ctx, x, y, s, leaf, face) {
  shape(ctx, [[x, y - 15 * s], [x + 9 * s, y - 13 * s, x + 18 * s, y + 9 * s], [x + 16 * s, y + 17 * s, x, y + 16 * s], [x - 16 * s, y + 17 * s, x - 18 * s, y + 9 * s], [x - 9 * s, y - 13 * s, x, y - 15 * s]], leaf, false);
  stroke(ctx, [[x - 3 * s, y - 12 * s], [x + 3 * s, y, x - 5 * s, y + 14 * s]], '#cfe59a', 2 * s); stroke(ctx, [[x - 14 * s, y + 1 * s], [x, y + 6 * s, x + 14 * s, y + 1 * s]], '#fff0c4', 2.6 * s);
  if (face) { for (const a of [-5, 5]) oval(ctx, x + a * s, y + 9 * s, 1.6 * s, 2 * s, SOFT); }
}
function stall(ctx, x, y) {
  for (const a of [10, 90, 170, 246]) { box(ctx, x + a, y - 14, 10, 62, '#a97c56'); oval(ctx, x + a + 5, y + 48, 14, 4, FOAM); }
  box(ctx, x - 14, y - 20, 290, 14, WOOD); for (let n = 0; n < 10; n++) box(ctx, x - 14 + n * 29, y - 20, 2, 14, '#a97c56');
  box(ctx, x + 10, y - 262, 8, 244, WOOD); box(ctx, x + 242, y - 262, 8, 244, WOOD); box(ctx, x + 14, y - 230, 232, 100, '#f3fbdc');
  person(ctx, x + 66, y - 36, 1.25, { shirt: CORAL, kind: 'curls', hair: '#d9dadf', skin: 1, left: [-22, -64], right: [22, -34], half: true });
  person(ctx, x + 196, y - 36, 1.2, { shirt: '#fff', kind: 'cap', hair: DEEP, skin: 3, left: [-20, -36], right: [20, -30], half: true });
  for (let n = 0; n < 5; n++) { // (in bunches: with chestnut, with beans, with more beans)
    const a = x + 38 + n * 45, low = n % 2 ? 26 : 8;
    stroke(ctx, [[a, y - 226], [a, y - 200 + low]], '#d9b27c', 2.6);
    for (const [c, e] of [[-13, 0], [13, 2], [0, 14], [-9, 28], [11, 30]]) { stroke(ctx, [[a, y - 214 + low], [a + c, y - 200 + low + e]], '#d9b27c', 1.6); dumpling(ctx, a + c, y - 190 + low + e, .82, (c + n) % 2 ? '#6fae5a' : '#8cc468', false); }
  }
  box(ctx, x + 2, y - 86, 256, 68, '#8fd0a0'); for (let n = 0; n < 8; n++) box(ctx, x + 2 + n * 32, y - 80, 16, 62, '#a9dfae'); round(ctx, x - 6, y - 94, 272, 13, 5, WOOD, false);
  for (const [a, b] of [[104, 0], [132, 0], [160, 0], [118, 1], [146, 1], [132, 2]]) dumpling(ctx, x + a, y - 108 - b * 24, .85, b % 2 ? '#8cc468' : '#6fae5a', b === 2);
  round(ctx, x + 72, y - 70, 116, 36, 5, '#fffbe6', false); words(ctx, 'EAT, THEN ROW', x + 130, y - 47, 15, DEEP, { most: 106, weight: 900 });
  for (let n = 0; n < 9; n++) shape(ctx, [[x - 16 + n * 32.500, y - 290], [x + 16.500 + n * 32.500, y - 290], [x + 16.500 + n * 32.500, y - 252], [x + n * 32.500, y - 232, x - 16 + n * 32.500, y - 252]], n % 2 ? '#fff' : LIME, false);
  round(ctx, x + 26, y - 328, 208, 42, 9, DEEP, false); words(ctx, 'RICE DUMPLINGS', x + 130, y - 300, 22, '#fff8cf', { most: 184, weight: 950 });
}
function cooler(ctx, x, y, s, color) { round(ctx, x - 27 * s, y - 34 * s, 54 * s, 34 * s, 5 * s, color, false); round(ctx, x - 30 * s, y - 42 * s, 60 * s, 13 * s, 5 * s, '#fff', false); stroke(ctx, [[x - 20 * s, y - 40 * s], [x - 18 * s, y - 58 * s, x, y - 58 * s], [x + 18 * s, y - 58 * s, x + 20 * s, y - 40 * s]], '#fff', 4 * s); star(ctx, x, y - 15 * s, 9 * s, '#ffffffc0', false, 6); }
function parasol(ctx, x, y, s, one, two) {
  stroke(ctx, [[x, y], [x, y - 150 * s]], '#fff', 5);
  for (let n = 0; n < 6; n++) { const a = -78 + n * 26, b = a + 26, lift = c => y - (150 - (c / 78) ** 2 * 44) * s; shape(ctx, [[x, y - 164 * s], [x + a * .8 * s, y - 158 * s, x + a * s, lift(a)], [x + (a + b) / 2 * s, lift((a + b) / 2) - 8 * s, x + b * s, lift(b)], [x + b * .8 * s, y - 158 * s, x, y - 164 * s]], n % 2 ? two : one, false); }
  oval(ctx, x, y - 165 * s, 5, 5, SUN);
}
function bank(ctx, x, w, roll) {
  shape(ctx, [[x, 612], [x + 26, 548, x + 90, 546], [x + w / 2, 534, x + w - 90, 548], [x + w - 20, 552, x + w, 612]], GRASS, false);
  for (let n = 0; n < w / 13; n++) { const a = x + 40 + roll(0, w - 80), b = roll(560, 598); stroke(ctx, [[a - 4, b], [a - 6, b - 9]], '#a4dc6c', 3); stroke(ctx, [[a, b], [a + 3, b - 11]], '#a4dc6c', 3); }
  for (const s of [0, 1]) for (let n = 0; n < 5; n++) { const a = s ? x + w - 34 - n * 8 : x + 30 + n * 8, tall = 44 + n * 17 % 30; stroke(ctx, [[a, 602], [a + (n - 2) * 3, 602 - tall]], DEEP, 3.500); round(ctx, a + (n - 2) * 3 - 3.500, 590 - tall, 7, 20, 3, '#b98a62', false); }
}
function finish(ctx, x, y) { // (the last ten metres are the longest)
  for (const a of [x, x + 210]) { round(ctx, a - 17, y - 250, 34, 254, 16, CORAL, false); for (let b = y - 222; b < y - 20; b += 46) box(ctx, a - 17, b, 34, 18, '#fff'); oval(ctx, a, y + 4, 28, 7, FOAM); }
  round(ctx, x - 22, y - 262, 254, 58, 12, TRIAL ? '#7fa3c9' : NAVY, false);
  for (let row = 0; row < 2; row++) for (let n = 0; n < 22; n++) if ((n + row) % 2) box(ctx, x - 16 + n * 11, y - 257 + row * 9, 11, 9, '#fff');
  words(ctx, 'FINISH', x + 105, y - 211, 30, TRIAL ? '#fffbe6' : SUN, { most: 210, weight: 950 });
}
function paint(ctx, width, height, bleed) {
  const roll = dice(505);
  const twice = (x, draw) => { draw(x); if (x < 300) draw(x + width); if (x > width - 300) draw(x - width); };
  fade(ctx, 0, -bleed, width, bleed + 350, '#6fd3ea', '#b4f0e6', '#f0fbc4');
  oval(ctx, 640, 118, 70, 70, '#fffbd070'); oval(ctx, 640, 118, 46, 46, '#fff4a6');
  for (const [x, y, s] of [[130, 100, 1], [420, 158, .7], [840, 84, .9], [1130, 150, .8], [1420, 92, 1.1], [1800, 140, .85]]) twice(x, at => cloud(ctx, at, y, s));
  for (let x = 0; x < width; x += 80) oval(ctx, x + 40, 312, 74, 46 + 26 * Math.sin(x / width * Math.PI * 8), '#b5e08e');
  [[24, 92, 216, CORAL], [128, 74, 246, '#7fcfc4'], [330, 104, 200, VIOLET], [446, 78, 238, SUN], [1356, 90, 226, CORAL], [1700, 80, 236, VIOLET], [1794, 100, 206, '#7fcfc4']].forEach(a => flats(ctx, ...a));
  for (let n = 0; n < 30; n++) tree(ctx, n * 64 + 30, 338, .62 + (n * 7 % 5) * .1, n % 3 ? '#6cbf6a' : '#8fd06a', '#c4ea8c');
  // ---- the bridges
  box(ctx, 560, 304, 640, 15, '#f7fbf4'); box(ctx, 560, 319, 640, 5, '#a9cfcf');
  for (const s of [0, 8]) stroke(ctx, [[640, 306 - s], [880, 62 - s, 1120, 306 - s]], s ? '#fff' : CORAL, s ? 3 : 11);
  for (let n = 1; n < 16; n++) { const t = n / 16; stroke(ctx, [[640 + 480 * t, 306 - 488 * t * (1 - t)], [640 + 480 * t, 304]], '#fff', 2.6); }
  for (const a of [640, 880, 1120]) round(ctx, a - 12, 318, 24, 44, 4, '#e3efe8', false);
  for (const [a, c] of [[700, LIME], [820, VIOLET], [1010, SUN]]) { round(ctx, a, 276, 66, 28, 5, c, false); for (let n = 0; n < 4; n++) box(ctx, a + 6 + n * 14, 281, 10, 10, '#eefcff'); for (const b of [14, 50]) oval(ctx, a + b, 304, 6, 6, SOFT); } // (even the bus drives slowly)
  // ---- the far bank, with everybody on it
  box(ctx, 0, 334, width, 13, '#9ad86c'); box(ctx, 0, 346, width, 7, '#e8d9ac');
  for (let n = 0; n < 62; n++) { const x = 10 + n * 31 + roll(-6, 6), up = roll() < .4; if (Math.abs(x - 880) < 30) continue; round(ctx, x - 6, 326, 12, 18, 4, [CORAL, '#fff', VIOLET, SUN, '#7fcfc4'][n % 5], false); oval(ctx, x, 321, 6, 6.500, SKIN[Math.floor(roll(0, 5))]); oval(ctx, x, 317.500, 6.500, 4, ['#4a4650', '#f7e2a4', '#6b4a44'][n % 3]); if (up) stroke(ctx, [[x + 5, 330], [x + 10, 314]], '#fff', 3); }
  fade(ctx, 0, 353, width, 260, '#84e0d6', '#3fbfc0', '#2ba3b4');
  for (let n = 0; n < 120; n++) { const y = 360 + roll(0, 236), w = roll(12, 26) * (1 + (y - 360) / 200); box(ctx, roll(0, width - w), y, w, 2.500, n % 3 ? '#c2f5ea99' : '#ffffffaa'); }
  for (const y of [398, 446]) for (let n = 0; n < 40; n++) oval(ctx, n * 48 + 20, y + n % 2, 5.500, 4, n % 2 ? '#fff' : CORAL); // (lanes)
  for (let n = 0; n < 10; n++) { const x = n * 192; stroke(ctx, [[x, 60], [x + 96, 104, x + 192, 60]], '#fff', 2.4); for (let k = 1; k < 8; k++) { const t = k / 8, a = x + 192 * t, b = 60 + 88 * t * (1 - t); shape(ctx, [[a - 9, b], [a + 9, b], [a, b + 21]], [LIME, '#fff', '#ffc2b4', SUN][(k + n) % 4], false); } }
  boat(ctx, 652, 410, .56, '#8a76de', SUN, '#fff', 1, 12); boat(ctx, 980, 404, .52, '#f0a63c', '#4fb9b0', '#fff', 0, 15);
  finish(ctx, 1142, 520); duck(ctx, 1246, 512, 1.3, true);
  boat(ctx, 262, 470, 1.02, '#e8655f', SUN, '#fff', 1, 3); boat(ctx, 856, 526, 1.02, '#4a9a5c', '#ffd95a', '#fff', 0, 8);
  stall(ctx, 1408, 548); duck(ctx, 1326, 578, .7, false); duck(ctx, 1386, 588, .6, false); buoy(ctx, 1080, 590, 1.1, CORAL); buoy(ctx, 40, 540, 1, CORAL);
  for (const [x, y, one, two] of [[338, 128, VIOLET, SUN], [1096, 136, VIOLET, '#fff'], [1752, 132, LIME, '#fff']]) { // (kites)
    stroke(ctx, [[x, y], [x - 30, y + 90, x - 76, y + 190]], '#fff', 1.6);
    shape(ctx, [[x, y - 34], [x + 25, y - 4], [x, y + 34], [x - 25, y - 4]], one, false); shape(ctx, [[x, y - 34], [x + 25, y - 4], [x, y - 4]], two, false); shape(ctx, [[x, y + 34], [x - 25, y - 4], [x, y - 4]], two, false);
    stroke(ctx, [[x, y + 34], [x + 16, y + 48, x + 4, y + 60], [x - 8, y + 70, x + 6, y + 84]], one, 3.4);
  }
  // ---- our bank: the best places go early
  bank(ctx, 430, 270, roll); person(ctx, 520, 586, 1.15, { shirt: VIOLET, kind: 'scarf', hair: '#7fcfc4', skin: 2, left: [-24, -76], right: [24, -76], wow: true }); round(ctx, 466, 474, 108, 30, 5, '#fffbe6', false); words(ctx, 'ROW LAH!', 520, 496, 20, '#d9605a', { most: 94, weight: 950 }); person(ctx, 584, 588, .85, { shirt: SUN, kind: 'buns', skin: 0, left: [-20, -68], right: [20, -68], wow: true }); cooler(ctx, 638, 590, .85, '#5f9fe0');
  twice(1830, x => { bank(ctx, x - 130, 300, dice(9)); parasol(ctx, x + 40, 580, 1.1, SUN, '#7fcfc4'); person(ctx, x - 42, 584, 1.15, { shirt: '#fff', kind: 'hat', skin: 3, left: [-22, -64], right: [20, -30], pants: CORAL }); person(ctx, x + 22, 586, 1.1, { shirt: CORAL, kind: 'curls', skin: 4, left: [-20, -36], right: [20, -64], wow: true }); cooler(ctx, x + 84, 590, 1, CORAL); });
  wash(ctx, width, height, bleed, { veil: 'rgba(232,252,240,.28)', floor: '#5fae4a', edge: '#2f6d3c' });
}

const props = {
  mount: '#f4fbf6',
  fan(ctx, w, y, h, time) { // (a lifebuoy going round, with somebody in it who won't get out)
    const cx = w / 2, cy = y + h / 2;
    round(ctx, 0, y, w, h, 22, PROP, false); round(ctx, 2.5, y + 2.5, w - 5, h - 5, 20, '#fff', false);
    const straight = w - h, bend = h / 2 - 7.5, part = (2 * straight + 2 * Math.PI * bend) / 12; // (six red parts, six white ones, all the way round)
    ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = '#f2542d'; ctx.setLineDash([part, part]); ctx.lineDashOffset = -time * 40;
    ctx.beginPath(); ctx.roundRect(7.5, y + 7.5, w - 15, h - 15, bend); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2; round(ctx, 12.5, y + 12.5, w - 25, h - 25, h / 2 - 12.5, '#39c3cc');
    const bob = Math.sin(time * 5) * 1.2;
    oval(ctx, cx - 4, cy + 5 + bob, 12, 6.5, SUN, true); oval(ctx, cx + 5, cy - 2 + bob, 7.5, 7, SUN, true);
    shape(ctx, [[cx + 11, cy - 4 + bob], [cx + 18, cy - 1 + bob], [cx + 11, cy + 2 + bob]], '#ff8a2e'); eye(ctx, cx + 7, cy - 3.5 + bob, 1.6);
  },
  lamp(ctx, w, y, h, time) { // (next year's team)
    const low = y + h - 1.3;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    for (let n = 0; n < 4; n++) {
      const x = w * .2 + n * w * .145, b = y + 8.6 + Math.max(0, Math.sin(time * 6 + n)) * 1.2;
      round(ctx, x - 6.5, b + 3, 13, 12, 3, '#ff7d3c'); oval(ctx, x, b, 6.3, 6.8, ['#f3c196', '#8d5a3c', '#ffd9b8', '#c98a5c'][n], true);
      box(ctx, x - 6, b - 6, 12, 4, [SUN, '#fff', '#8a76de', '#ff9ac0'][n]); eye(ctx, x + 1, b + .5, 1); eye(ctx, x + 4, b + .5, 1);
    }
    shape(ctx, [[1.3, y + 1.3], [w * .09, y + 2, w * .1, y + 14], [w * .72, y + 14], [w * .71, y + 5, w * .8, y + 1.3], [w * .9, y + 1.3], [w - 1.3, y + 7, w - 1.3, y + 11], [w - 2, y + 18, w * .88, y + 17], [w * .92, low, w * .8, low], [w * .16, low], [w * .02, low, 1.3, y + 1.3]], '#0f9f8f');
    box(ctx, w * .11, y + 16, w * .62, 2.6, SUN); for (let n = 0; n < 6; n++) oval(ctx, w * (.17 + n * .1), y + 23, 2.4, 2.2, '#8ff0d4');
    oval(ctx, w * .835, y + 8, 4.2, 4.4, '#fff'); eye(ctx, w * .845, y + 8.3, 1.9); eye(ctx, w * .95, y + 8, 1.1); stroke(ctx, [[w * .87, y + 14], [w * .92, y + 14.6, w * .97, y + 12.5]], PROP, 1.5);
    stroke(ctx, [[w * .79, y + 4], [w * .75, y + 9]], SUN, 3);
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, '#fff', 5); round(ctx, 5, y + 5, w - 10, h - 10, 3, NAVY, false);
    words(ctx, '1st  DUCK', w / 2, y + 19, 12, SUN, { most: w - 18, weight: 950 }); box(ctx, 9, y + 22, w - 18, 1.4, '#7fb4dc'); words(ctx, '2nd  YOU', w / 2, y + 33, 10.5, '#fff', { most: w - 20, weight: 900 });
  },
  table(ctx, w, top, pole, base) { // (a piece of the jetty)
    trestle(ctx, pole, base, '#a8683c');
    block(ctx, 0, top.y, w, top.h, '#d9954f', 3); box(ctx, 2.5, top.y + 2.5, w - 5, 3, '#ffd79a');
    for (let n = 1; n < 5; n++) box(ctx, n * w / 5 - 1, top.y + 3, 2, top.h - 6, '#8a4f2c');
    for (let n = 0; n < 5; n++) oval(ctx, (n + .5) * w / 5, top.y + top.h - 5.5, 1.3, 1.3, '#6b3d28');
    if (pole.h > 44) { for (const a of [12, 17]) box(ctx, pole.x + 1, pole.y + a, pole.w - 2, 3.4, '#fff3cf'); }
  },
  aunty(ctx, object, time) { // (on the cooler box: nobody else gets a cold drink now)
    paddler(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 24) return;
    const { x, y, w, h } = stool;
    box(ctx, x + 2.5, y + 2.5, w - 5, 8, '#fff'); box(ctx, x + 2.5, y + 10.5, w - 5, 2, PROP);
    for (let at = y + 28, n = 0; at < y + h - 10 && n < 4; at += 20, n++) stroke(ctx, [[x + 6, at], [x + w * .33, at - 9, x + w / 2, at], [x + w * .67, at + 9, x + w - 6, at]], '#8ff0dc', 3);
  },
};
const paddler = stander({ // (row five, left. She has her own paddle)
    shirt: '#7a5fe0', pants: '#24507c', hair: '#4a3038', skin: '#d99a68', handle: '#ffe3a6', stool: '#0f9f8f',
    chest(ctx, cx, y, w, unit) { for (const s of [-1, 1]) round(ctx, cx + s * w * .25 - w * .19, y + 3, w * .38, 32 * unit, 4, '#ff7d3c', false); box(ctx, cx - w * .43, y + 13 * unit, w * .86, 4 * unit, SUN); box(ctx, cx - w * .43, y + 24 * unit, w * .86, 4 * unit, SUN); round(ctx, cx - 3, y + 12 * unit, 6, 6 * unit, 1, PROP, false); },
    hat(ctx, cx, y, w, unit) { round(ctx, cx - w * .4, y + 1, w * .8, 9 * unit, [7, 7, 0, 0], '#0f9f8f', false); round(ctx, cx - w / 2 + 1, y + 7.5 * unit, w * .62, 3.6 * unit, 2, SUN, false); },
    tool(ctx, { x, y, w, h }) { block(ctx, x, y, w, h, SUN, 5); box(ctx, x + 4, y + h / 2 - 1.2, w - 6, 2.4, '#fff8cf'); },
});
export const dragonboat = { width: TILE, paint, props };
