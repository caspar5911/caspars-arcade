// 🍊 Chinese New Year, in bright daylight: mandarin trees, windows full of paper-cuts, a drum that wakes the whole block, the
// longest dinner table of the year (everybody toss!), and jars of pineapple tarts that were full this morning.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const RED = '#d92b34', CUT = '#e2444a', GOLD = '#ffcb45', CREAM = '#fff3d6', LEAF = '#5fa860', DEEP = '#3f8552', FRUIT = '#ffb454', SOFT = '#6b4a50';
const SKIN = ['#ffd9b8', '#f3c196', '#dca173', '#b67a50', '#8d5a3c'];

/** Somebody far away, feet at (x, y), 72 high at size 1. `left` and `right` are where the hands are. */
function person(ctx, x, y, size, { skin = 1, hair = '#59434f', kind = 'short', shirt = '#fff', pants = '#7f8fb8', left = [-19, -24], right = [19, -24], wow = false, half = false }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  if (!half) for (const s of [-1, 1]) { round(ctx, s * 6 - 4.5, -20, 9, 19, 3, pants, false); oval(ctx, s * 7.5, -1.5, 6, 3.5, SOFT); }
  if (kind === 'long') round(ctx, -14.5, -68, 29, 36, 11, hair, false);
  if (kind === 'buns') for (const s of [-1, 1]) oval(ctx, s * 11, -70, 6, 6, hair);
  if (kind === 'bun') oval(ctx, 0, -74, 7, 6, hair);
  shape(ctx, [[-12, -16], [-14, -45, -6, -46], [6, -46], [14, -45, 12, -16]], shirt, false);
  for (const [s, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[s * 9, -41], hand], shirt, 7); oval(ctx, hand[0], hand[1], 3.8, 3.8, SKIN[skin]); }
  if (kind === 'curls') for (let n = 0; n < 7; n++) oval(ctx, Math.cos(n * .52 + 3.1) * 12, -61 + Math.sin(n * .52 + 3.1) * 10, 6, 6, hair);
  oval(ctx, 0, -58, 13, 13, SKIN[skin]);
  if (kind === 'bald') for (const s of [-1, 1]) oval(ctx, s * 12, -57, 3.4, 5, hair);
  else shape(ctx, [[-13.5, -56], [-15, -74, 0, -74], [15, -74, 13.5, -56], [9, -66, 1, -66], [-9, -66, -13.5, -56]], hair, false);
  for (const s of [-1, 1]) { oval(ctx, s * 4.6, -57, 1.7, 2.1, SOFT); oval(ctx, s * 8, -52, 2.8, 1.8, '#ff9d8c88'); }
  if (wow) oval(ctx, 0, -51, 2.8, 3.4, '#b3525a'); else stroke(ctx, [[-3.5, -52], [0, -48.500, 3.5, -52]], SOFT, 1.5);
  ctx.restore();
}
/** A cloud as the old painters curl them. */
function cloud(ctx, x, y, size, color, line) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  round(ctx, -62, -4, 128, 17, 9, color, false); round(ctx, -30, 8, 118, 13, 7, color, false);
  for (const [a, b, r] of [[-28, -8, 21], [6, -18, 27], [38, -6, 19]]) {
    oval(ctx, a, b, r, r, color);
    stroke(ctx, [[a - r * .6, b + r * .4], [a - r * .8, b - r * .7, a, b - r * .65], [a + r * .7, b - r * .55, a + r * .45, b + r * .15], [a + r * .1, b + r * .5, a - r * .1, b]], line, 2.6);
  }
  ctx.restore();
}
/** A flat of the block across the road, with somebody's washing. */
function flats(ctx, x, w, top, color, roll) {
  box(ctx, x, top, w, 490 - top, color); box(ctx, x - 4, top - 7, w + 8, 9, '#f0b59a'); box(ctx, x + w * .4, top - 24, w * .2, 18, color);
  for (let y = top + 14; y < 440; y += 30) {
    box(ctx, x, y + 19, w, 4, '#ffffffb0');
    for (let a = x + 9; a < x + w - 14; a += 23) box(ctx, a, y, 14, 14, roll() < .3 ? '#ffe08e' : '#d9b9a4');
    if (roll() < .5) { const a = x + roll(8, w - 46); for (let n = 0; n < 4; n++) round(ctx, a + n * 10, y + 15, 8, 12, 2, ['#f7a8a0', '#fff', '#a9d3c4', '#ffd98a'][n], false); }
  }
}
/** A pleated paper rosette on a thread. */
function rosette(ctx, x, y, r, one, two) {
  stroke(ctx, [[x, y - r - 26], [x, y]], '#d99a4e', 1.6);
  for (let n = 0; n < 12; n++) { const a = n * Math.PI / 6; oval(ctx, x + Math.cos(a) * r * .84, y + Math.sin(a) * r * .84, r * .24, r * .24, one); }
  oval(ctx, x, y, r * .88, r * .88, one); oval(ctx, x, y, r * .74, r * .74, two);
  for (let n = 0; n < 8; n++) { const a = n * Math.PI / 4; stroke(ctx, [[x, y], [x + Math.cos(a) * r * .68, y + Math.sin(a) * r * .68]], one, 2); }
  oval(ctx, x, y, r * .26, r * .26, CREAM);
  for (const a of [-3, 3]) stroke(ctx, [[x + a * .4, y + r * .8], [x + a, y + r + 15]], one, 2.4);
}
/** A little tree so full of mandarins that it needs a stick. */
function mandarin(ctx, x, y, size) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  stroke(ctx, [[0, -34], [0, -70]], '#a8765a', 8);
  for (const [a, b, r] of [[-26, -78, 25], [26, -78, 25], [0, -74, 26], [-18, -108, 25], [19, -108, 24], [0, -134, 22]]) oval(ctx, a, b, r, r * .92, LEAF);
  for (const [a, b] of [[-34, -88], [30, -92], [2, -92], [-12, -124], [14, -142], [-6, -66]]) oval(ctx, a, b, 12, 8, '#8cc47c');
  for (const [a, b] of [[-32, -70], [-9, -82], [15, -72], [36, -82], [-24, -104], [3, -110], [25, -112], [-5, -138], [-42, -88]]) {
    oval(ctx, a, b, 10, 9.5, FRUIT); oval(ctx, a - 3, b - 3, 3, 2.2, '#ffe2a6'); oval(ctx, a + 3, b - 9.5, 5, 2.4, DEEP, false, -.4);
  }
  shape(ctx, [[-29, -40], [29, -40], [21, 0], [-21, 0]], CUT, false); round(ctx, -32, -46, 64, 11, 4, '#ee6a5f', false);
  star(ctx, 0, -19, 9, GOLD, false, 8);
  for (const s of [-1, 1]) shape(ctx, [[0, -50], [s * 16, -62, s * 17, -48], [s * 14, -42, 0, -50]], '#ff8f7c', false);
  ctx.restore();
}
// ---- what the scissors made
function bloom(ctx, x, y, r, color, hole) {
  for (let n = 0; n < 5; n++) { const a = n * Math.PI * .4 - Math.PI / 2; oval(ctx, x + Math.cos(a) * r * .58, y + Math.sin(a) * r * .58, r * .46, r * .4, color, false, a); }
  for (let n = 0; n < 5; n++) { const a = n * Math.PI * .4 - Math.PI / 2; stroke(ctx, [[x + Math.cos(a) * r * .34, y + Math.sin(a) * r * .34], [x + Math.cos(a) * r * .74, y + Math.sin(a) * r * .74]], hole, r * .1); }
  oval(ctx, x, y, r * .17, r * .17, hole);
}
function carp(ctx, x, y, size, turn) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(size, size);
  shape(ctx, [[-28, 0], [-46, -10, -62, -26], [-54, -4, -64, 20], [-44, 12, -28, 0]], CUT, false);
  shape(ctx, [[-34, 0], [-8, -34, 30, -16], [48, -4, 40, 6], [14, 32, -34, 0]], CUT, false);
  shape(ctx, [[-14, -14], [-6, -38, 18, -30], [12, -22, 12, -18]], CUT, false); shape(ctx, [[0, 14], [-8, 32, -20, 30], [-14, 18, -10, 10]], CUT, false);
  for (let row = 0; row < 3; row++) for (let n = 0; n < 2 + row % 2; n++) stroke(ctx, [[-14 + row * 11, -9 + n * 10 - row % 2 * 4], [-7 + row * 11, -5 + n * 10 - row % 2 * 4, -14 + row * 11, n * 10 - row % 2 * 4]], CREAM, 2.4);
  for (const b of [-10, 0, 9]) stroke(ctx, [[-42, b * .3], [-55, b]], CREAM, 2.2);
  oval(ctx, 28, -4, 4.4, 4.4, CREAM); oval(ctx, 29, -4, 2, 2, CUT); stroke(ctx, [[18, -14], [13, 0, 19, 10]], CREAM, 2.4);
  ctx.restore();
}
function rabbitCut(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  oval(ctx, -5, 10, 25, 18, CUT); oval(ctx, 19, -5, 13, 12, CUT); oval(ctx, -30, 6, 7, 7, CUT);
  oval(ctx, 11, -25, 5, 15, CUT, false, -.25); oval(ctx, 23, -25, 5, 15, CUT, false, .12);
  for (const a of [11, 23]) stroke(ctx, [[a, -31], [a + 1, -20]], CREAM, 2.4);
  oval(ctx, 23, -7, 2.4, 2.4, CREAM); bloom(ctx, -8, 10, 11, CREAM, CUT); round(ctx, 3, 21, 20, 8, 4, CUT, false);
  ctx.restore();
}
function butterfly(ctx, x, y, s) {
  for (const d of [-1, 1]) {
    shape(ctx, [[x, y], [x + d * 12 * s, y - 40 * s, x + d * 34 * s, y - 24 * s], [x + d * 38 * s, y - 4 * s, x, y + 2 * s]], CUT, false);
    shape(ctx, [[x, y], [x + d * 34 * s, y + 4 * s, x + d * 24 * s, y + 24 * s], [x + d * 8 * s, y + 28 * s, x, y]], CUT, false);
    oval(ctx, x + d * 22 * s, y - 15 * s, 6 * s, 5 * s, CREAM); oval(ctx, x + d * 16 * s, y + 13 * s, 4 * s, 4 * s, CREAM);
    stroke(ctx, [[x, y - 14 * s], [x + d * 5 * s, y - 28 * s, x + d * 11 * s, y - 29 * s]], CUT, 2);
  }
  oval(ctx, x, y, 3.6 * s, 17 * s, CUT);
}
function pineapple(ctx, x, y, s, color, line, leaf) {
  for (const a of [-1, -.5, 0, .5, 1]) shape(ctx, [[x - 6 * s, y - 14 * s], [x + a * 12 * s, y - 28 * s, x + a * 20 * s, y - (38 - Math.abs(a) * 12) * s], [x + a * 6 * s, y - 22 * s, x + 6 * s, y - 14 * s]], leaf, false);
  oval(ctx, x, y + 5 * s, 17 * s, 22 * s, color);
  for (const a of [-8, 1, 10]) for (const d of [-1, 1]) stroke(ctx, [[x - d * 14 * s, y + (a - 6) * s], [x + d * 14 * s, y + (a + 8) * s]], line, 2 * s);
}
/** A house with a window so big that you can read it from the bus. */
function house(ctx, x, w, wall) {
  box(ctx, x, 188, w, 304, wall);
  shape(ctx, [[x - 18, 196], [x + 14, 152], [x + w - 14, 152], [x + w + 18, 196]], '#e88a72', false);
  for (let n = 0; n < Math.round(w / 20); n++) stroke(ctx, [[x + 18 + n * (w - 36) / (Math.round(w / 20) - 1), 156], [x - 10 + n * (w + 20) / (Math.round(w / 20) - 1), 192]], '#f5ae93', 3);
  box(ctx, x - 18, 194, w + 36, 8, '#c9604f'); box(ctx, x, 470, w, 22, '#e9b48c');
  for (let n = 0; n < 9; n++) round(ctx, x + 10 + (n * 83) % (w - 40), 220 + (n * 59) % 230, 22, 7, 2, '#ffffff70', false);
}
function roundWindow(ctx, x, y, r) {
  oval(ctx, x, y, r + 15, r + 15, '#c9604f'); oval(ctx, x, y, r + 8, r + 8, GOLD); oval(ctx, x, y, r, r, CREAM);
  for (let n = 0; n < 24; n++) { const a = n * Math.PI / 12; shape(ctx, [[x + Math.cos(a - .1) * r, y + Math.sin(a - .1) * r], [x + Math.cos(a) * r * .87, y + Math.sin(a) * r * .87], [x + Math.cos(a + .1) * r, y + Math.sin(a + .1) * r]], CUT, false); }
  carp(ctx, x - 8, y - r * .38, r / 98, -.22); carp(ctx, x + 8, y + r * .4, r / 98, Math.PI - .22);
  bloom(ctx, x - r * .6, y + r * .06, r * .2, CUT, CREAM); bloom(ctx, x + r * .62, y - r * .06, r * .2, CUT, CREAM); bloom(ctx, x, y, r * .15, CUT, CREAM);
}
function squareWindow(ctx, x, y, w) {
  round(ctx, x - 14, y - 14, w + 28, w + 28, 8, '#c9604f', false); round(ctx, x - 7, y - 7, w + 14, w + 14, 5, GOLD, false); box(ctx, x, y, w, w, CREAM);
  const h = w / 2, m = w / 4;
  rabbitCut(ctx, x + m, y + m + 4, w / 172); butterfly(ctx, x + m + h, y + m, w / 172); pineapple(ctx, x + m, y + m + h + 4, w / 160, CUT, CREAM, CUT); bloom(ctx, x + m + h, y + m + h, m * .82, CUT, CREAM);
  box(ctx, x + h - 4, y, 8, w, GOLD); box(ctx, x, y + h - 4, w, 8, GOLD);
  for (const a of [0, 1]) for (const b of [0, 1]) for (const [c, d] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { // (corners like lace)
    const px = x + m + a * h - c * (m - 5), py = y + m + b * h - d * (m - 5);
    shape(ctx, [[px, py], [px + c * 17, py], [px + c * 4, py + d * 4, px, py + d * 17]], CUT, false);
  }
}
/** The snack aisle at Grandma's. */
function jar(ctx, x, y, w, h, what) {
  round(ctx, x, y, w, h, 8, '#fffaf0', false);
  const many = Math.floor((w - 8) / 13), rows = Math.floor((h - 24) / 11);
  if (what === 1) for (let n = 0; n < 6; n++) round(ctx, x + 5 + n * (w - 10) / 6, y + 20 + n % 2 * 4, (w - 16) / 6, h - 28, 3, n % 2 ? '#f0c27c' : '#f9dca2', false);
  else for (let row = 0; row < rows; row++) for (let n = 0; n < many; n++) {
    const a = x + 11 + n * (w - 22) / (many - 1), b = y + h - 10 - row * 11;
    if (what === 0) { oval(ctx, a, b, 6.4, 5.4, '#f7d489'); oval(ctx, a, b - 1, 3.6, 2.8, '#eab04e'); }
    else if (what === 2) bloom(ctx, a, b, 7.5, '#f7bfb0', '#fff');
    else round(ctx, a - 6, b - 4, 12, 8, 4, n % 2 ? '#b7cf96' : '#e6c08a', false);
  }
  box(ctx, x + 4, y + 16, 4, h - 24, '#ffffffc0');
  round(ctx, x - 3, y - 5, w + 6, 18, 5, CUT, false); box(ctx, x, y + 1, w, 3, '#ff9284');
}
function goodies(ctx, x, y) {
  box(ctx, x, y - 246, 250, 246, '#f3c795'); box(ctx, x + 8, y - 200, 234, 190, '#fbe3bd');
  jar(ctx, x + 20, y - 182, 62, 74, 0); jar(ctx, x + 94, y - 182, 62, 74, 1); jar(ctx, x + 168, y - 182, 62, 74, 2);
  box(ctx, x + 4, y - 108, 242, 9, '#d99a68');
  jar(ctx, x + 20, y - 84, 62, 74, 3); jar(ctx, x + 168, y - 84, 62, 74, 0);
  round(ctx, x + 94, y - 36, 62, 26, 8, '#fffaf0', false); round(ctx, x + 91, y - 41, 68, 15, 5, CUT, false);
  words(ctx, 'EMPTY!', x + 125, y - 15, 11, '#c9604f', { most: 54 });
  box(ctx, x - 4, y - 10, 258, 12, '#d99a68');
  for (let n = 0; n < 9; n++) shape(ctx, [[x - 14 + n * 31, y - 262], [x - 14 + n * 31 + 31, y - 262], [x - 14 + n * 31 + 31, y - 226], [x - 14 + n * 31 + 15.500, y - 206, x - 14 + n * 31, y - 226]], n % 2 ? CREAM : CUT, false);
  round(ctx, x + 22, y - 296, 206, 38, 8, CUT, false); words(ctx, 'GRANDMA\'S TARTS', x + 125, y - 270, 20, '#ffe08a', { most: 184, weight: 950 });
}
function banner(ctx, x, y, w) {
  for (const a of [x - 12, x + w + 4]) { round(ctx, a, y - 26, 9, 520 - y, 4, '#d9ad62', false); for (let b = y + 20; b < 490; b += 48) box(ctx, a, b, 9, 3, '#b98a45'); oval(ctx, a + 4.5, y - 28, 9, 9, GOLD); }
  shape(ctx, [[x, y], [x + w / 2, y + 16, x + w, y], [x + w, y + 112], [x + w / 2, y + 130, x, y + 112]], '#ea6a62', false);
  stroke(ctx, [[x + 10, y + 12], [x + w / 2, y + 27, x + w - 10, y + 12]], GOLD, 4); stroke(ctx, [[x + 10, y + 102], [x + w / 2, y + 119, x + w - 10, y + 102]], GOLD, 4);
  words(ctx, 'HUAT AH!', x + w / 2, y + 88, 66, '#ffe07a', { most: w - 40, weight: 950 });
  for (let n = 0; n < 15; n++) { const a = x + 8 + n * (w - 16) / 14, t = n / 14; stroke(ctx, [[a, y + 113 + 36 * t * (1 - t)], [a, y + 128 + 36 * t * (1 - t)]], GOLD, 4); }
}
function troupe(ctx, x, y) { // (dong dong CHIANG, since seven this morning)
  person(ctx, x, y - 44, 1.15, { shirt: '#fff', kind: 'short', skin: 1, left: [-26, -76], right: [27, -66], wow: true });
  stroke(ctx, [[x - 30, y - 131], [x - 12, y - 152]], '#c98d4d', 5); stroke(ctx, [[x + 31, y - 120], [x + 12, y - 138]], '#c98d4d', 5);
  for (const s of [-1, 1]) stroke(ctx, [[x + s * 30, y - 26], [x + s * 42, y]], '#c98d4d', 7);
  shape(ctx, [[x - 48, y - 82], [x - 62, y - 48, x - 40, y - 14], [x + 40, y - 14], [x + 62, y - 48, x + 48, y - 82]], CUT, false);
  oval(ctx, x, y - 82, 49, 13, GOLD); oval(ctx, x, y - 83, 43, 10, CREAM);
  for (let n = -3; n <= 3; n++) oval(ctx, x + n * 14, y - 64 + (9 - n * n) * .6, 3.4, 3.4, '#ffe08a');
  star(ctx, x, y - 38, 14, GOLD, false, 8);
  for (const s of [-1, 1]) {
    const at = x + s * 104;
    person(ctx, at, y, 1.1, { shirt: s < 0 ? '#ffd873' : '#f59a8c', pants: '#c9604f', kind: s < 0 ? 'buns' : 'short', skin: s < 0 ? 3 : 0, left: [-15, -34], right: [15, -34] });
    for (const d of [-1, 1]) { oval(ctx, at + d * 12, y - 39, 7, 18, '#f0b93c', false, d * .16); oval(ctx, at + d * 15, y - 39, 4, 7, '#ffe39a', false, d * .16); }
    for (const [a, b] of [[-32, -64], [0, -72], [32, -64]]) stroke(ctx, [[at + a * .8, y + b * .55 - 2], [at + a * 1.1, y + b * .55 - 8]], '#f0b93c', 3);
  }
}
/** Three hundred and sixty-four days of diet, and then this. */
function reunion(ctx, x, y) {
  const w = 480, top = y - 78, family = [
    { shirt: '#f59a8c', kind: 'bald', hair: '#d9d0d0', skin: 1 }, { shirt: '#b99ae0', kind: 'bun', hair: '#d9d0d0', skin: 0 }, { shirt: '#7fc0b2', kind: 'short', skin: 2 }, { shirt: '#ffd873', kind: 'long', skin: 1 },
    { shirt: '#fff', kind: 'buns', skin: 0 }, { shirt: '#8fb4e6', kind: 'short', skin: 3 }, { shirt: '#f7a8c4', kind: 'curls', skin: 2 }];
  family.forEach((look, n) => {
    const at = x + 36 + n * 68, up = n > 1 && n < 6;
    round(ctx, at - 21, top - 40, 42, 60, 9, '#d99a68', false);
    person(ctx, at, top + 22 + (n === 4 ? 6 : 0), 1.12, { ...look, half: true, left: up ? [-17, -82 - n % 2 * 6] : [-22, -30], right: up ? [18, -78 - n % 3 * 5] : [22, -30], wow: up });
    if (up) for (const [a, b] of [[-19, -92 - n % 2 * 6], [20, -88 - n % 3 * 5]]) for (const d of [-2.4, 2.4]) stroke(ctx, [[at + a, top + 22 + b], [at + a * .3 + d, top - 8 + b]], '#c98d4d', 2.4); // (chopsticks up! Higher!)
  });
  const roll = dice(8);
  for (let n = 0; n < 38; n++) { const a = x + 246 + roll(-128, 128), b = top - 122 - roll(0, 62) + Math.abs(a - x - 246) * .3, c = roll(-9, 9); stroke(ctx, [[a - 9, b + c], [a, b - 7, a + 9, b - c]], ['#ffd06a', '#fff', '#a7d18a', '#f9b0b8'][n % 4], 3.4); }
  oval(ctx, x + w / 2, top + 4, w / 2 + 8, 15, '#fff8e6');
  shape(ctx, [[x - 8, top + 4], [x + w / 2, top + 38, x + w + 8, top + 4], [x + w + 2, y - 8], [x + w / 2, y + 12, x - 2, y - 8]], CUT, false);
  for (let n = 0; n < 9; n++) bloom(ctx, x + 26 + n * 53.500, top + 50 + (n % 2) * 9, 14, '#ffb3a0', CUT);
  stroke(ctx, [[x - 6, top + 10], [x + w / 2, top + 44, x + w + 6, top + 10]], GOLD, 5);
  // ---- the dishes
  const plate = (a, b, r) => { oval(ctx, x + a, top + b + 3, r, r * .24, '#e8c9a0'); oval(ctx, x + a, top + b, r, r * .24, '#fffdf6'); };
  plate(60, 3, 34); shape(ctx, [[x + 34, top + 1], [x + 58, top - 17, x + 80, top], [x + 92, top - 11], [x + 91, top + 7], [x + 80, top + 2], [x + 58, top + 12, x + 34, top + 1]], '#f3a489', false); oval(ctx, x + 44, top - 2, 2, 2, SOFT);
  plate(246, 7, 58); for (let n = 0; n < 9; n++) oval(ctx, x + 208 + n * 9.5, top + 1 - (n % 3) * 3, 9, 7, ['#ffd06a', '#a7d18a', '#f9b0b8', '#fff', '#c5a5de'][n % 5]);
  round(ctx, x + 381, top - 15, 58, 24, [4, 4, 12, 12], '#f0b93c', false); oval(ctx, x + 410, top - 15, 30, 7, '#ffe9b0');
  for (const a of [-13, 0, 13]) oval(ctx, x + 410 + a, top - 17, 6, 4, a ? '#fff' : '#a7d18a');
  for (const a of [-6, 6]) stroke(ctx, [[x + 410 + a, top - 27], [x + 403 + a, top - 40, x + 410 + a, top - 50], [x + 417 + a, top - 60, x + 409 + a, top - 72]], '#ffffffd0', 5);
  for (const a of [128, 152, 336, 462]) { shape(ctx, [[x + a - 11, top], [x + a + 11, top], [x + a + 6, top + 11], [x + a - 6, top + 11]], '#8fc3d6', false); oval(ctx, x + a, top, 11, 5, '#fff'); }
  // ---- and who lives below it
  oval(ctx, x + 150, y - 5, 19, 15, '#d9a878'); for (const s of [-1, 1]) { oval(ctx, x + 150 + s * 16, y - 9, 6, 11, '#b98256', false, s * .3); oval(ctx, x + 150 + s * 6, y - 8, 2, 2.4, SOFT); } oval(ctx, x + 150, y - 1, 4, 3, SOFT);
}
function willow(ctx, x, y) { // (pussy willow, and a real one)
  for (const [a, b, c] of [[-74, -250, -20], [-40, -300, -8], [-8, -326, 2], [28, -306, 6], [66, -262, 18]]) {
    stroke(ctx, [[x + c * .4, y - 90], [x + a * .3, y - 190, x + a, y + b]], '#b98a6a', 4);
    for (let n = 0; n < 8; n++) { const t = .3 + n * .1, u = 1 - t, px = u * u * c * .4 + 2 * u * t * a * .3 + t * t * a, py = u * u * -90 + 2 * u * t * -190 + t * t * b, s = n % 2 ? 1 : -1; oval(ctx, x + px + s * 6, y + py, 5.5, 9, '#c9a49a', false, s * .5); oval(ctx, x + px + s * 7, y + py - 2, 5, 7.5, '#fffaf2', false, s * .5); }
    stroke(ctx, [[x + a * .8, y + b * .84], [x + a * .8 + 6, y + b * .84 + 13]], CUT, 5);
  }
  shape(ctx, [[x - 17, y - 104], [x - 14, y - 84, x - 38, y - 60], [x - 46, y - 18, x - 24, y], [x + 24, y], [x + 46, y - 18, x + 38, y - 60], [x + 14, y - 84, x + 17, y - 104]], '#8fb9d6', false);
  round(ctx, x - 22, y - 110, 44, 10, 4, '#fffaf0', false); stroke(ctx, [[x - 33, y - 20], [x, y - 10, x + 33, y - 20]], '#fffaf0', 4); bloom(ctx, x, y - 46, 21, '#fffaf0', '#8fb9d6');
  // ---- the cat got the red cushion
  oval(ctx, x + 76, y - 6, 42, 10, CUT); oval(ctx, x + 80, y - 22, 30, 17, '#f3cfa0'); oval(ctx, x + 54, y - 27, 14, 12, '#f3cfa0');
  for (const s of [-1, 1]) { shape(ctx, [[x + 54 + s * 12, y - 30], [x + 54 + s * 11, y - 46], [x + 54 + s * 2, y - 37]], '#f3cfa0', false); stroke(ctx, [[x + 54 + s * 6 - 3, y - 27], [x + 54 + s * 6, y - 24, x + 54 + s * 6 + 3, y - 27]], SOFT, 1.7); }
  for (const a of [70, 82, 94]) stroke(ctx, [[x + a, y - 37], [x + a + 3, y - 27]], '#dba46c', 4); stroke(ctx, [[x + 108, y - 16], [x + 104, y - 2, x + 74, y - 8]], '#dba46c', 7);
}
/** The lion has its break. Somebody small has moved in. */
function resting(ctx, x, y) {
  shape(ctx, [[x + 30, y - 6], [x + 34, y - 66, x + 78, y - 58], [x + 112, y - 50, x + 110, y - 6]], '#ffb347', false);
  for (let n = 0; n < 4; n++) star(ctx, x + 60 + n * 13, y - 34 + n % 2 * 12, 6, CREAM, false, 6);
  for (let n = 0; n < 6; n++) oval(ctx, x + 44 + n * 13, y - 6, 9, 7, CREAM);
  for (let n = 0; n < 13; n++) { const a = n * .483; oval(ctx, x + Math.cos(a) * 54, y - 50 + Math.sin(a) * 45, 14, 13, n % 2 ? CREAM : GOLD); }
  oval(ctx, x, y - 50, 52, 46, '#f0603f');
  shape(ctx, [[x - 12, y - 92], [x, y - 122, x + 12, y - 92]], GOLD, false);
  for (const s of [-1, 1]) {
    oval(ctx, x + s * 46, y - 88, 13, 10, '#f0603f', false, s * .6); oval(ctx, x + s * 46, y - 88, 7, 5, CREAM, false, s * .6);
    oval(ctx, x + s * 22, y - 66, 16, 16, '#fff'); oval(ctx, x + s * 22, y - 63, 7, 8, SOFT); oval(ctx, x + s * 22 + 2, y - 67, 2.6, 2.6, '#fff');
    for (let n = 0; n < 3; n++) oval(ctx, x + s * (12 + n * 10), y - 85 + n * 1.5, 7, 5, CREAM);
  }
  oval(ctx, x, y - 49, 10, 7, LEAF);
  shape(ctx, [[x - 34, y - 38], [x, y - 26, x + 34, y - 38], [x + 34, y - 4, x, y - 4], [x - 34, y - 4, x - 34, y - 38]], '#8c3a44', false);
  oval(ctx, x, y - 18, 15, 14, SKIN[2]); shape(ctx, [[x - 15, y - 18], [x - 15, y - 34, x, y - 34], [x + 15, y - 34, x + 15, y - 18], [x, y - 28, x - 15, y - 18]], '#59434f', false);
  for (const s of [-1, 1]) oval(ctx, x + s * 5, y - 18, 1.8, 2.2, SOFT);
  stroke(ctx, [[x - 4, y - 12], [x, y - 8, x + 4, y - 12]], SOFT, 1.6);
  for (let n = 0; n < 7; n++) oval(ctx, x - 33 + n * 11, y - 3, 8, 6, CREAM);
}
function paint(ctx, width, height, bleed) {
  const roll = dice(888);
  const twice = (x, draw) => { draw(x); if (x < 300) draw(x + width); if (x > width - 300) draw(x - width); };
  fade(ctx, 0, -bleed, width, bleed + 490, '#ffdf8f', '#ffedbd', '#fff7e4');
  oval(ctx, 990, 178, 92, 92, '#fff6cf'); oval(ctx, 990, 178, 70, 70, '#ffd27a');
  for (const [x, y, s] of [[60, 118, .9], [390, 84, .7], [850, 150, 1], [1130, 214, .9], [1500, 110, 1.1], [1850, 190, .85]]) twice(x, at => cloud(ctx, at, y, s, '#fffaf0', '#f3bd84'));
  [[0, 128, 268], [140, 104, 318], [372, 122, 262], [512, 150, 300], [690, 110, 330], [812, 136, 286], [962, 116, 322], [1096, 142, 270], [1254, 120, 306], [1390, 130, 256], [1540, 110, 300], [1668, 120, 280], [1800, 112, 312]]
    .forEach(([x, w, top], n) => flats(ctx, x, w, top, ['#fbd3b8', '#fce4bd', '#f7c7b4', '#fdebd0'][n % 4], roll));
  for (let x = 0; x < width; x += 48) oval(ctx, x + 24, 468, 34, 24 + x / 48 % 3 * 5, x / 48 % 2 ? '#a9cf94' : '#bddba0');
  // ---- the yard
  box(ctx, 0, 478, width, 130, '#f7d3a4');
  for (let row = 0, y = 480; y < 608; row++) { const tall = 18 + row * 6; for (let n = -1; n < 25; n++) round(ctx, n * 80 + row % 2 * 40 + 2, y + 2, 76, tall - 3, 4, (n + row) % 2 ? '#fbe0b8' : '#f3c594', false); y += tall; }
  house(ctx, 62, 280, '#ffe6bf'); roundWindow(ctx, 202, 328, 98);
  house(ctx, 1524, 260, '#ffd9c2'); squareWindow(ctx, 1562, 236, 184);
  banner(ctx, 392, 136, 300); troupe(ctx, 540, 548);
  goodies(ctx, 1238, 508);
  person(ctx, 1272, 562, 1.1, { shirt: '#8fc3d6', kind: 'short', skin: 2, right: [27, -58], left: [-10, -30] }); oval(ctx, 1302, 492, 10, 9, '#f7d489'); oval(ctx, 1302, 490, 6, 4.500, '#eab04e'); // (just one. Just one more)
  person(ctx, 1440, 566, 1.2, { shirt: '#f7a8c4', pants: '#b99ae0', kind: 'curls', hair: '#d9d0d0', skin: 0, left: [-26, -46], right: [18, -26], wow: true });
  mandarin(ctx, 62, 566, .95); mandarin(ctx, 344, 566, .95); mandarin(ctx, 1190, 540, .85); mandarin(ctx, 1530, 562, .95); mandarin(ctx, 1764, 548, .8);
  reunion(ctx, 716, 574);
  person(ctx, 150, 574, .95, { shirt: '#ff9f90', pants: '#ffd06a', kind: 'buns', skin: 0, left: [-17, -30], right: [17, -40] }); oval(ctx, 170, 528, 10, 10, FRUIT); oval(ctx, 173, 519, 5, 2.4, DEEP);
  person(ctx, 226, 576, 1.02, { shirt: '#7fc0b2', kind: 'short', skin: 3, left: [-18, -40], right: [18, -26] }); oval(ctx, 206, 531, 10, 10, FRUIT); oval(ctx, 209, 522, 5, 2.4, DEEP); // (two oranges, both hands)
  resting(ctx, 1630, 586);
  twice(1870, at => willow(ctx, at, 562));
  for (let n = 0; n < 8; n++) { // (paper rosettes over the yard)
    const x = n * 240, dip = t => 62 + 104 * t * (1 - t);
    stroke(ctx, [[x, 62], [x + 120, 114, x + 240, 62]], '#d99a4e', 2.4);
    for (const t of [1 / 12, 3 / 12, 9 / 12, 11 / 12]) shape(ctx, [[x + 240 * t - 13, dip(t)], [x + 240 * t + 13, dip(t)], [x + 240 * t + 13, dip(t) + 20], [x + 240 * t, dip(t) + 12], [x + 240 * t - 13, dip(t) + 20]], n % 2 ? '#ffb39c' : '#ffd873', false);
    if (n !== 1 && n !== 2) rosette(ctx, x + 120, 128, 27, CUT, n % 2 ? '#ffd873' : '#ffb39c');
  }
  wash(ctx, width, height, bleed, { veil: 'rgba(255,244,220,.31)', floor: '#c9473f', edge: '#8a2a2c' });
}

const neighbour = stander({ // (third floor, always has a jar open)
  shirt: '#2f9e8f', pants: '#35507c', apron: '#ffe7ae', hair: '#5a3a3f', skin: '#f0b98c', handle: '#2f9e8f', stool: '#c9352f',
  chest(ctx, cx, y, w, unit) { oval(ctx, cx, y + 23 * unit, 6.5, 6.5 * unit, '#ff9a2e'); oval(ctx, cx + 3, y + 16 * unit, 4, 2, '#3f9f57'); },
  hat(ctx, cx, y, w, unit) { for (const [a, b] of [[-.3, 6], [-.1, 4], [.1, 4], [.3, 6]]) oval(ctx, cx + a * w, y + b * unit, 4.2, 3.4 * unit, '#7a4f52'); },
  tool(ctx, { x, y, w, h }) { block(ctx, x, y, w, h, '#fff6e0', 4); box(ctx, x + 2.5, y + 2.5, w - 5, h * .28, RED); for (const a of [.32, .68]) oval(ctx, x + w * a, y + h * .68, 2.4, 2.2, '#f0b03c'); },
});
const props = {
  mount: '#e0a53a',
  aunty(ctx, object, time) { // (she stands on the empty tins)
    neighbour(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 24) return;
    box(ctx, stool.x + 2.5, stool.y + 2.5, stool.w - 5, 5, GOLD);
    if (stool.h > 44) { const cx = stool.x + stool.w / 2, cy = stool.y + stool.h / 2 + 4; for (let n = 0; n < 5; n++) { const a = n * Math.PI * .4 - Math.PI / 2; oval(ctx, cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 6.5, 5, 4.4, '#ffd98a', false, a); } oval(ctx, cx, cy, 2.4, 2.4, '#8f1d2a'); }
  },
  fan(ctx, w, y, h, time) { // (the snack tray goes round, and somehow the peanuts always stop at Uncle)
    const cx = w / 2, cy = y + h / 2;
    block(ctx, 0, y, w, h, RED, 19); round(ctx, 5, y + 5, w - 10, h - 10, 15, GOLD, false); round(ctx, 7.5, y + 7.5, w - 15, h - 15, 13, '#8f1d2a', false);
    for (let n = 0; n < 8; n++) {
      const a = n * Math.PI / 4 + time * 1.4, px = cx + Math.cos(a) * w * .325, py = cy + Math.sin(a) * h * .275;
      if (n % 2) round(ctx, px - 6, py - 5, 12, 10, 3, n % 4 === 1 ? '#8fd08a' : '#ffd9e0', false); else { oval(ctx, px, py, 6.5, 5.6, '#ffe39a'); oval(ctx, px, py, 3, 2.4, n % 4 ? '#c98a3a' : '#e8606a'); }
    }
    ctx.strokeStyle = PROP; ctx.lineWidth = 2; oval(ctx, cx, cy, 10.5, 9.5, '#ff9a2e', true); oval(ctx, cx + 4, cy - 9, 5, 2.6, '#3f9f57', false, -.4);
    eye(ctx, cx - 3.5, cy - 1, 1.4); eye(ctx, cx + 3.5, cy - 1, 1.4); stroke(ctx, [[cx - 3, cy + 3], [cx, cy + 6, cx + 3, cy + 3]], PROP, 1.4);
  },
  lamp(ctx, w, y, h, time) { // (a paper pineapple. It lies down, it had a long morning)
    const cy = y + h / 2, neck = w * .7;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    for (const [b, c, color] of [[1.3, -.2, '#3f9f57'], [h - 1.3, .2, '#3f9f57'], [h * .27, -.1, '#6cc062'], [h * .73, .1, '#6cc062'], [h / 2, 0, '#93d873']]) shape(ctx, [[neck - 3, cy - 6 + c * 12], [w * .82, y + b - 3 * Math.sign(c || 0) * -1, w - 1.3, y + b], [w * .84, cy + c * 12, neck - 3, cy + 6 + c * 12]], color);
    round(ctx, 1.2, y + 1.2, w * .75, h - 2.4, 13, GOLD);
    for (let n = 0; n < 4; n++) for (const d of [-1, 1]) stroke(ctx, [[w * (.36 + n * .09) - d * 6, y + 4], [w * (.36 + n * .09) + d * 6, y + h - 4]], '#d98a1f', 1.8);
    const blink = Math.sin(time * 1.7) > .97;
    for (const a of [w * .13, w * .25]) if (blink) stroke(ctx, [[a - 2, cy - 1], [a + 2, cy - 1]], PROP, 1.6); else eye(ctx, a, cy - 1.500, 1.9);
    stroke(ctx, [[w * .16, cy + 4], [w * .19, cy + 8, w * .22, cy + 4]], PROP, 1.7); for (const a of [w * .085, w * .295]) oval(ctx, a, cy + 4, 2.8, 1.9, '#ff8a5a');
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, GOLD, 5); round(ctx, 5.5, y + 5.5, w - 11, h - 11, 3, '#c9202c', false);
    words(ctx, 'EAT', w / 2, y + 21.5, 16, '#ffe48c', { most: w - 18, weight: 950 }); words(ctx, 'SOME MORE!', w / 2, y + 32, 9.5, '#fff', { most: w - 16, weight: 900 });
    for (const s of [-1, 1]) star(ctx, w / 2 + s * w * .33, y + 16, 4, GOLD, false, 8);
  },
  table(ctx, w, top, pole, base) { // (one more table: Second Aunt brought friends)
    trestle(ctx, pole, base, '#b5452f');
    block(ctx, 0, top.y, w, top.h, RED, 4); round(ctx, 2.5, top.y + 2.5, w - 5, 4, 2, '#fff3d6', false);
    for (let n = 0; n < 6; n++) oval(ctx, 9 + n * (w - 18) / 5, top.y + top.h - 5, 2.6, 2.2, GOLD);
    if (pole.h > 40) { block(ctx, pole.x, pole.y + 14, pole.w, 9, GOLD, 2); }
  },
};
export const cny = { width: TILE, paint, props };
