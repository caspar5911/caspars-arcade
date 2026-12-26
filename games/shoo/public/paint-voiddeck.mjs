// 🏢 Downstairs, twenty past one: school is out. The lift is full of a plant, the letterbox has had enough, there is no football
// here (there is), and at the chess table the best seat went to somebody with a tail.
import { box, eye, fade, oval, round, shape, star, stroke, wash, words } from './scenekit.mjs';

const CORAL = '#ee9a86', FOAM = '#8fcdbb', CREAM = '#fff3dc', GRASS = '#93cc7f', LEAF = '#7fbf78', PALELEAF = '#a9d998', BUTTER = '#ffdf8e', SEA = '#83b9dc', LILAC = '#b9a8e0', PINK = '#f7b0c0', INKY = '#5d5a72', WOOD = '#cfa376', STEEL = '#c0ccd6', DEEP = '#4f9a88';
const SKINS = ['#f9d3b0', '#ecbb8f', '#cf9a6c', '#a8704c', '#8f5c3e'], DARK = '#574a5a', BROWN = '#765548', GREY = '#dedbe2';

/** A neighbour, feet at (x, y), 98 high at size 1. `left` and `right`: where the hands are; `sit`: on a round coral stool. */
function folk(ctx, x, y, s, { skin = 0, hair = DARK, kind = 'short', shirt = SEA, pants = '#8391b5', left = [-21, -32], right = [21, -32], apron, skirt, wow, shut, sit, gaze = 0 }, more, behind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const tone = SKINS[skin];
  if (sit) { box(ctx, -5, -20, 10, 18, '#d9b9a2'); oval(ctx, 0, -2, 13, 4, '#d9b9a2'); round(ctx, -20, -26, 40, 9, 4, CORAL, false); }
  for (const a of [-7, 7]) { const b = sit ? a * 1.4 : a; round(ctx, b - 5, sit ? -25 : -32, 10, sit ? 23 : 30, 4, skirt ? tone : pants, false); oval(ctx, b + 1, -2, 8, 4, INKY); }
  if (sit) ctx.translate(0, 9);
  behind?.(ctx);
  if (kind === 'long') round(ctx, -17, -84, 34, 36, 13, hair, false);
  round(ctx, -15, -63, 30, 36, 11, shirt, false);
  if (skirt) shape(ctx, [[-12, -42], [12, -42], [20, -18], [0, -14, -20, -18]], shirt, false);
  if (apron) { round(ctx, -11, -54, 22, 36, 5, apron, false); round(ctx, -6, -36, 12, 8, 3, '#ffffff66', false); }
  if (kind === 'bun') oval(ctx, 0, -98, 8, 8, hair);
  if (kind === 'buns') for (const a of [-14, 14]) oval(ctx, a, -92, 7.5, 7.5, hair);
  if (kind === 'curls') for (let n = 0; n < 9; n++) oval(ctx, Math.cos(n * .5 + 2.7) * 16, -80 + Math.sin(n * .5 + 2.7) * 13, 7, 7, hair);
  for (const [a, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[a * 12, -55], [a * 21, -48, ...hand]], shirt, 9); oval(ctx, ...hand, 5, 5, tone); }
  if (kind === 'scarf') { shape(ctx, [[-17, -78], [-21, -54, -12, -48], [12, -48], [21, -54, 17, -78]], hair, false); oval(ctx, 0, -79, 17.5, 18, hair); } else if (kind === 'bald') for (const a of [-14, 14]) oval(ctx, a, -75, 4.5, 7, hair); else oval(ctx, 0, -79, 17, 17, hair);
  if (kind === 'bald') oval(ctx, 0, -78, 14.5, 16, tone); else oval(ctx, 0, -75, 14, 13, tone);
  for (const a of [-5.5, 5.5]) { if (shut) stroke(ctx, [[a - 2.8, -75], [a, -79, a + 2.8, -75]], INKY, 2); else eye(ctx, a + gaze, -76, 1.8, INKY); oval(ctx, a * 1.7, -70.5, 3.2, 2, '#f58f86aa'); }
  if (wow) oval(ctx, gaze, -67.5, 3, 3.8, '#a84a4a'); else shape(ctx, [[-4 + gaze, -70.5], [4 + gaze, -70.5], [gaze, -64, -4 + gaze, -70.5]], '#a84a4a', false);
  more?.(ctx);
  ctx.restore();
}
const glasses = ctx => { ctx.strokeStyle = INKY; ctx.lineWidth = 1.5; for (const a of [-5.5, 5.5]) oval(ctx, a, -76, 5, 5, '#ffffff44', true); };
const school = { shirt: '#fff', pants: '#7fa3d0' };
const satchel = color => c => { round(c, -21, -62, 42, 36, 8, color, false); };
const straps = color => c => { for (const a of [-9, 9]) stroke(c, [[a, -60], [a * 1.1, -40]], color, 4); };

function cloud(ctx, x, y, s) { for (const [a, b, r] of [[-40, 4, 20], [-12, -8, 28], [22, -5, 24], [48, 5, 16]]) oval(ctx, x + a * s, y + b * s, r * 1.15 * s, r * .8 * s, '#ffffffe0'); round(ctx, x - 62 * s, y + 3 * s, 126 * s, 17 * s, 8 * s, '#ffffffe0', false); }
function tree(ctx, x, y, s, one = GRASS, two = PALELEAF) {
  shape(ctx, [[x - 9 * s, y], [x - 4 * s, y - 90 * s], [x + 5 * s, y - 90 * s], [x + 11 * s, y]], WOOD, false); for (const a of [-1, 1]) stroke(ctx, [[x, y - 70 * s], [x + a * 34 * s, y - 118 * s]], WOOD, 6 * s);
  for (const [a, b, r, c] of [[-52, -124, 34, one], [54, -126, 36, one], [0, -122, 40, one], [-28, -156, 36, two], [30, -160, 38, two], [0, -186, 28, two], [-46, -140, 18, two], [48, -112, 17, one]]) oval(ctx, x + a * s, y + b * s, r * 1.15 * s, r * .86 * s, c);
}
function pot(ctx, x, y, s, kind, color = CORAL) {
  if (kind === 0) for (let n = -2; n <= 2; n++) stroke(ctx, [[x, y - 9 * s], [x + n * 4 * s, y - 20 * s, x + n * 7 * s, y - (22 - Math.abs(n) * 4) * s]], LEAF, 3.4 * s);
  if (kind === 1) { for (const a of [-6, 6, 0]) oval(ctx, x + a * s, y - (a ? 15 : 21) * s, 8 * s, 7 * s, a ? LEAF : PALELEAF); for (const a of [-7, 2, 8]) oval(ctx, x + a * s, y - (18 + a % 3 * 3) * s, 2.8 * s, 2.8 * s, PINK); }
  if (kind === 2) { oval(ctx, x, y - 19 * s, 6 * s, 11 * s, FOAM); for (const a of [-1, 1]) stroke(ctx, [[x + a * 5 * s, y - 17 * s], [x + a * 11 * s, y - 17 * s], [x + a * 11 * s, y - 23 * s]], FOAM, 4 * s); }
  shape(ctx, [[x - 8 * s, y - 11 * s], [x + 8 * s, y - 11 * s], [x + 6 * s, y], [x - 6 * s, y]], color, false);
}
/** A block far away, softly. */
function far(ctx, x, w, top, wall, band) {
  box(ctx, x, top, w, 480 - top, wall); box(ctx, x + w * .3, top - 14, w * .3, 15, wall); box(ctx, x, top, w, 4, band);
  for (let y = top + 13; y < 440; y += 22) { box(ctx, x, y + 14, w, 3, band); for (let a = x + 8; a < x + w - 11; a += 19) box(ctx, a, y, 12, 10, '#b7dbe8'); }
}
/** One floor of the block with the long corridors. */
function corridor(ctx, x, y, w, seed) {
  box(ctx, x, y, w, 62, '#f3dcc0'); box(ctx, x, y, w, 7, '#dcc3a6');
  for (let a = x + 12, n = seed; a < x + w - 60; a += 86, n++) {
    round(ctx, a, y + 13, 23, 49, 2, [FOAM, CORAL, SEA, BUTTER][n % 4], false); for (let k = 0; k < 3; k++) box(ctx, a + 5 + k * 5, y + 16, 1.6, 28, '#ffffff88');
    round(ctx, a + 32, y + 14, 38, 22, 2, '#a9d3e2', false); box(ctx, a + 50, y + 14, 2.4, 22, '#fff'); if (n % 3 === 0) box(ctx, a + 32, y + 14, 12, 22, '#ffe9b8');
  }
}
function parapet(ctx, x, y, w) { box(ctx, x, y + 38, w, 24, CREAM); box(ctx, x, y + 38, w, 5, CORAL); box(ctx, x, y + 57, w, 5, '#e6cfb2'); for (let a = x + 60; a < x + w; a += 86) box(ctx, a, y + 43, 2, 14, '#ecd9bd'); }
const pillar = (ctx, x, top, w, base) => { box(ctx, x, top, w, 512 - top, '#fff6e4'); box(ctx, x + w - 9, top, 9, 512 - top, '#ecdac0'); box(ctx, x, 470, w, 42, base); box(ctx, x + w - 9, 470, 9, 42, '#00000012'); };
function plate(ctx, x, y, number, color) { round(ctx, x, y, 28, 56, 4, color, false); words(ctx, 'BLK', x + 14, y + 20, 12, '#fff', { weight: 950, most: 24 }); words(ctx, number, x + 14, y + 44, 20, '#fff', { weight: 950, most: 24 }); }
function ground(ctx, x, w, slab, band) { // (cool, and always a bit of wind)
  fade(ctx, x, slab, w, 70, '#cdb59acc', '#e3cdb200'); box(ctx, x, slab + 14, w, 16, '#d6bfa3'); for (let a = x + 40; a < x + w - 40; a += 120) round(ctx, a, slab + 20, 46, 5, 2, '#fffbe2', false);
  box(ctx, x, 488, w, 26, '#ecd5b8'); box(ctx, x - 6, slab, w + 12, 16, band); box(ctx, x - 6, slab, w + 12, 4, '#ffffff66');
}
function letterboxes(ctx, x, y) {
  for (const a of [8, 134]) box(ctx, x + a, y + 90, 8, 62, STEEL); round(ctx, x, y, 150, 100, 5, '#a9bccb', false); round(ctx, x, y - 6, 150, 9, 4, CORAL, false);
  for (let r = 0; r < 4; r++) for (let n = 0; n < 6; n++) { const a = x + 6 + n * 23.5, b = y + 8 + r * 23, mine = r === 1 && n === 4; round(ctx, a, b, 21, 20, 2, mine ? BUTTER : '#e6eef3', false); box(ctx, a + 4, b + 5, 13, 2.6, '#8b9dae'); if (!mine) oval(ctx, a + 16, b + 14, 1.6, 1.6, '#8b9dae'); }
  for (const [a, b, t, c] of [[104, 24, -.6, '#fff'], [115, 18, -.1, '#cfe6f3'], [126, 25, .5, '#fff'], [114, 32, .1, '#ffe3d8']]) { ctx.save(); ctx.translate(x + a, y + b); ctx.rotate(t); round(ctx, -9, -8, 19, 14, 1, c, false); stroke(ctx, [[-8, -7], [0, -1], [9, -7]], '#b5c3d0', 1.5); ctx.restore(); } // (back from holiday)
}
function lifts(ctx, x) {
  box(ctx, x, 326, 176, 188, '#f6e3c8'); box(ctx, x, 470, 176, 44, CORAL); round(ctx, x + 14, 338, 148, 28, 6, DEEP, false); words(ctx, 'LIFT LOBBY', x + 88, 358, 19, '#fffbe6', { most: 130, weight: 950 });
  round(ctx, x + 10, 374, 92, 140, 3, '#a9bccb', false); box(ctx, x + 16, 380, 80, 134, '#fff0c9'); box(ctx, x + 16, 502, 80, 12, '#e3cdb2'); // (room for one more?)
  folk(ctx, x + 38, 508, .98, { shirt: LILAC, skin: 3, left: [-14, -40], right: [16, -44], gaze: -2 });
  for (const [a, b, t] of [[-18, -48, -.7], [18, -62, .7], [-8, -84, -.35], [13, -88, .35], [2, -98, 0], [-22, -26, -1.1], [20, -36, 1.1]]) { stroke(ctx, [[x + 74, 484], [x + 74 + a * .6, 484 + b * .7]], LEAF, 3); oval(ctx, x + 74 + a, 484 + b, 8, 17, a > 0 ? PALELEAF : LEAF, false, t); } shape(ctx, [[x + 59, 480], [x + 91, 480], [x + 87, 510], [x + 63, 510]], SEA, false);
  round(ctx, x + 114, 374, 56, 140, 3, '#a9bccb', false); box(ctx, x + 119, 380, 22, 134, FOAM); box(ctx, x + 143, 380, 22, 134, FOAM); for (const a of [126, 150]) box(ctx, x + a, 396, 8, 50, '#cdeee4'); round(ctx, x + 104, 430, 8, 18, 3, CREAM, false); oval(ctx, x + 108, 435, 2.4, 2.4, CORAL);
}
function football(ctx, x, y, r) { oval(ctx, x, y, r, r, '#fffdf6'); star(ctx, x, y, r * .5, INKY); for (let n = 0; n < 5; n++) { const a = n * 1.257 - 1.57; stroke(ctx, [[x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5], [x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9]], INKY, 1.4); } }
const WASHING = {
  shirt: (c, k) => shape(c, [[-8, 0], [8, 0], [16, 8], [11, 14], [8, 11], [8, 30], [-8, 30], [-8, 11], [-11, 14], [-16, 8]], k, false),
  shorts: (c, k) => shape(c, [[-10, 0], [10, 0], [12, 22], [2, 22], [0, 9], [-2, 22], [-12, 22]], k, false),
  dress: (c, k) => { shape(c, [[-6, 0], [6, 0], [5, 12], [15, 34], [-15, 34], [-5, 12]], k, false); box(c, -5, 11, 10, 2.6, '#ffffffaa'); },
  sheet: (c, k) => { round(c, -24, 0, 48, 36, 2, k, false); for (const a of [-14, 0, 14]) for (const b of [9, 25]) star(c, a, b, 4.5, '#ffffffbb'); },
  socks: (c, k) => { for (const a of [-14, -3, 8]) { box(c, a, 0, 5, 13, k); oval(c, a + 5, 13, 6, 3.4, k); } },
};
function pole(ctx, x, y, things) { // (out of the window, with everything on it)
  const wide = kind => kind === 'sheet' ? 54 : 35; let w = 0, a = x; for (const [kind] of things) w += wide(kind);
  stroke(ctx, [[x - 6, y + 2], [x + w + 4, y - 2]], '#d9b27e', 3.6);
  for (const [kind, color] of things) { ctx.save(); ctx.translate(a + wide(kind) / 2, y + 1); WASHING[kind](ctx, color); ctx.restore(); a += wide(kind); }
}
function windows(ctx, x, y, w, seed) {
  box(ctx, x, y, w, 60, seed % 2 ? '#fdf3df' : '#f9ecd3'); box(ctx, x, y + 50, w, 10, '#a9dccd'); box(ctx, x, y + 50, w, 2.5, '#cfeee4');
  for (let a = x + 14, n = seed; a < x + w - 50; a += 62, n++) { round(ctx, a, y + 10, 46, 32, 3, '#fff', false); round(ctx, a + 3, y + 13, 40, 26, 2, '#a9d3e2', false); box(ctx, a + 22, y + 13, 2.4, 26, '#fff'); if (n % 4 === 1) box(ctx, a + 3, y + 13, 18, 26, '#ffd9c8'); if (n % 5 === 2) box(ctx, a + 25, y + 13, 18, 26, '#ffefc0'); }
}
function snacks(ctx, x) { // (open since before you were born)
  box(ctx, x, 340, 116, 174, '#ffe9bf'); box(ctx, x + 8, 376, 100, 74, '#e6c79c'); box(ctx, x + 8, 412, 100, 4, WOOD);
  for (let n = 0; n < 5; n++) { round(ctx, x + 13 + n * 19, 396, 14, 16, 3, ['#fff', '#ffe3ea', '#e3f3e9', '#fff', '#e6e0f7'][n], false); box(ctx, x + 13 + n * 19, 394, 14, 4, [CORAL, FOAM, LILAC, SEA, PINK][n]); }
  folk(ctx, x + 62, 502, 1.02, { shirt: FOAM, apron: '#fff3cf', skin: 2, kind: 'bun', hair: GREY, left: [-26, -58], right: [22, -50], shut: true }, c => { round(c, -34, -80, 13, 20, 5, PINK, false); box(c, -29, -62, 3, 8, WOOD); });
  box(ctx, x - 4, 450, 124, 64, '#f4b9a6'); box(ctx, x - 6, 446, 128, 8, WOOD); for (const [a, c] of [[4, BUTTER], [92, FOAM]]) { round(ctx, x + a, 424, 15, 22, 4, '#f3fbfb', false); for (const [k, m] of [[4, 440], [10, 438], [7, 432]]) oval(ctx, x + a + k, m, 3.4, 3.4, c); round(ctx, x + a - 1, 420, 17, 6, 2, CORAL, false); }
  for (let n = 0; n < 6; n++) shape(ctx, [[x - 8 + n * 22, 362], [x + 14 + n * 22, 362], [x + 14 + n * 22, 376], [x + 3 + n * 22, 388, x - 8 + n * 22, 376]], n % 2 ? CREAM : '#f7c96e', false); round(ctx, x + 6, 338, 104, 27, 6, CORAL, false); words(ctx, 'SNACKS', x + 58, 359, 20, '#fffbe6', { most: 90, weight: 950 }); round(ctx, x + 18, 462, 80, 28, 5, CREAM, false); words(ctx, 'ICE POPS', x + 58, 481, 14, DEEP, { most: 70, weight: 900 });
}
function notices(ctx, x, y) {
  for (const a of [10, 126]) box(ctx, x + a, y + 90, 7, 72, WOOD); round(ctx, x, y, 143, 108, 6, WOOD, false); round(ctx, x + 6, y + 24, 131, 78, 3, '#ecc99c', false); words(ctx, 'NEIGHBOURS', x + 71, y + 18, 15, '#fffbe6', { most: 122, weight: 950 });
  const note = (a, b, w, h, c, t, draw) => { ctx.save(); ctx.translate(x + a, y + b); ctx.rotate(t); round(ctx, 0, 0, w, h, 2, c, false); oval(ctx, w / 2, 3, 2.4, 2.4, CORAL); draw(ctx); ctx.restore(); };
  note(11, 29, 56, 40, '#fffdf4', -.03, c => { words(c, 'FOUND', 28, 17, 13, '#c9705f', { most: 48, weight: 950 }); oval(c, 27, 30, 11, 7, '#a9d08f'); oval(c, 40, 30, 4.5, 4, '#c6e0a8'); for (const a of [20, 33]) box(c, a, 34, 4, 3, '#c6e0a8'); });
  note(74, 28, 57, 36, '#d9f0e8', .03, c => { words(c, 'LOST', 28, 17, 13, DEEP, { most: 48, weight: 950 }); box(c, 23, 20, 6, 9, SEA); oval(c, 29, 30, 6, 3, SEA); });
  note(74, 69, 57, 30, '#fff0b8', -.02, c => { words(c, 'SING!', 28, 20, 15, '#a07fc4', { most: 48, weight: 950 }); });
  note(13, 74, 25, 23, '#fbd3dc', .05, c => { for (const a of [8, 17]) oval(c, a, 12, 1.6, 2, INKY); stroke(c, [[7, 16], [12, 20, 18, 16]], INKY, 1.5); }); note(43, 73, 25, 24, '#dbe6fa', -.05, c => { for (const b of [9, 14, 19]) box(c, 4, b, 17, 2, '#9fb3d6'); });
}
/** He says it is his turn. */
function cat(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); round(ctx, -21, 6, 42, 9, 4, CORAL, false); box(ctx, -5, 14, 10, 40, '#d9b9a2');
  stroke(ctx, [[14, 2], [36, 4, 32, -20], [30, -30, 38, -33]], '#eeb07a', 8); oval(ctx, 0, -8, 20, 18, '#f7c592'); oval(ctx, 0, -4, 11, 13, '#fff3e0'); for (const a of [-1, 1]) for (const b of [-14, -7]) stroke(ctx, [[a * 19, b], [a * 12, b + 2]], '#e09f68', 3.4);
  for (const a of [-1, 1]) { shape(ctx, [[a * 19, -36], [a * 19, -58], [a * 4, -46]], '#f7c592', false); shape(ctx, [[a * 16, -41], [a * 16.5, -52], [a * 8, -46]], '#f7b7ae', false); } oval(ctx, 0, -34, 21, 17.5, '#f7c592'); oval(ctx, 0, -27, 11, 8, '#fff3e0');
  for (const a of [-6, 0, 6]) stroke(ctx, [[a, -51], [a * .9, -44]], '#e09f68', 3);
  for (const a of [-1, 1]) { oval(ctx, a * 9, -35, 4.6, 5, '#e6f3b0'); oval(ctx, a * 9, -34, 2, 4, INKY); stroke(ctx, [[a * 15, -42], [a * 10, -45, a * 5, -43]], '#e09f68', 2.6); stroke(ctx, [[a * 11, -27], [a * 25, -29]], '#dfb890', 1.3); stroke(ctx, [[a * 11, -25], [a * 25, -23]], '#dfb890', 1.3); }
  shape(ctx, [[-3, -31], [3, -31], [0, -28]], '#e58f8f', false); stroke(ctx, [[-7, -26], [-4, -21, 0, -26], [4, -21, 7, -26]], INKY, 1.6); ctx.restore();
}
function chess(ctx, x, y) {
  oval(ctx, x, y, 34, 7, '#d9c3a8'); shape(ctx, [[x - 12, y - 44], [x + 12, y - 44], [x + 17, y], [x - 17, y]], '#ecdcc4', false);
  shape(ctx, [[x - 50, y - 64], [x + 50, y - 64], [x + 62, y - 44], [x - 62, y - 44]], '#fffaf0', false); round(ctx, x - 62, y - 45, 124, 8, 3, '#e3cfb2', false);
  for (let r = 0; r < 3; r++) for (let n = 0; n < 8; n++) if ((n + r) % 2) { const w = 80 + r * 8, a = x - w / 2 + n * w / 8, b = y - 62 + r * 5.5; shape(ctx, [[a, b], [a + w / 8, b], [a + w / 8 + (n - 3) * .8, b + 5.5], [a + (n - 4) * .8, b + 5.5]], '#c9ab93', false); }
  for (const [a, b, c, tall] of [[-38, -52, '#8d7f94', 13], [-26, -58, '#8d7f94', 10], [-20, -49, '#8d7f94', 10], [6, -56, '#fff', 10], [20, -50, '#fff', 10], [31, -58, '#fff', 14], [40, -50, '#fff', 10]]) { shape(ctx, [[x + a - 4, y + b], [x + a - 1.5, y + b - tall], [x + a + 1.5, y + b - tall], [x + a + 4, y + b]], c, false); oval(ctx, x + a, y + b - tall, 3.4, 3.4, c); oval(ctx, x + a, y + b, 4.6, 1.8, c); }
}
function bike(ctx, x, y, s, color, basket) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 3.4; ctx.strokeStyle = '#8a8ba0'; for (const a of [-26, 26]) { oval(ctx, a, -16, 15, 15, '#ffffff33', true); for (let n = 0; n < 3; n++) stroke(ctx, [[a - 14 * Math.cos(n * 1.047), -16 - 14 * Math.sin(n * 1.047)], [a + 14 * Math.cos(n * 1.047), -16 + 14 * Math.sin(n * 1.047)]], '#c5c9d6', 1); }
  stroke(ctx, [[-26, -16], [-10, -40], [18, -40], [0, -15], [-26, -16]], color, 4); stroke(ctx, [[0, -15], [-13, -48]], color, 4); stroke(ctx, [[26, -16], [17, -50], [25, -55]], color, 4); round(ctx, -22, -52, 18, 5, 2.5, INKY, false); if (basket) { round(ctx, 22, -50, 20, 15, 3, '#e6c497', false); for (const a of [27, 33]) oval(ctx, a, -51, 6, 5, PALELEAF); } ctx.restore();
}
function dog(ctx, x, y, s) { // (walks him every day at half past one)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke(ctx, [[-22, -24], [-34, -30, -32, -42]], '#d9b28a', 6); for (const a of [-15, -6, 8, 16]) round(ctx, a - 3.5, -14, 7, 14, 3, '#efd3b0', false); round(ctx, -23, -34, 46, 23, 11, '#f7e0c0', false); oval(ctx, -8, -28, 10, 7, '#d9b28a');
  oval(ctx, 24, -42, 14, 13, '#f7e0c0'); oval(ctx, 34, -37, 8, 6, '#fff3e0'); oval(ctx, 41, -40, 3, 2.6, INKY); oval(ctx, 15, -42, 5.5, 11, '#d9b28a', false, .3); oval(ctx, 28, -45, 1.8, 2.2, INKY); shape(ctx, [[33, -32], [39, -32], [36, -24, 33, -32]], '#f49c9c', false); stroke(ctx, [[12, -31], [22, -28]], CORAL, 4); ctx.restore();
}
/** Everybody's favourite: the slow slide. */
function snail(ctx, x, y) {
  oval(ctx, x, y, 130, 10, '#dcae97'); shape(ctx, [[x - 70, y], [x - 60, y - 30, x, y - 28], [x + 60, y - 30, x + 72, y - 84], [x + 78, y - 108, x + 100, y - 104], [x + 124, y - 98, x + 116, y - 70], [x + 106, y - 8, x + 76, y]], '#ffe3a6', false);
  for (const [a, b] of [[90, -146], [116, -140]]) { stroke(ctx, [[x + 98, y - 98], [x + a, y + b]], '#ffe3a6', 7); oval(ctx, x + a, y + b, 10, 10, '#fff'); oval(ctx, x + a + 2, y + b + 1, 4.4, 5, INKY); } stroke(ctx, [[x + 94, y - 78], [x + 104, y - 70, x + 113, y - 80]], INKY, 2.6); oval(ctx, x + 88, y - 80, 6, 4, '#fbb8a8');
  oval(ctx, x - 4, y - 76, 74, 74, '#f3a892'); oval(ctx, x - 4, y - 76, 62, 62, '#f9c4b2'); stroke(ctx, [[x + 40, y - 60], [x + 44, y - 122, x - 6, y - 122], [x - 52, y - 118, x - 50, y - 72], [x - 44, y - 32, x - 2, y - 36], [x + 26, y - 42, x + 22, y - 74], [x + 14, y - 100, x - 10, y - 96], [x - 30, y - 88, x - 22, y - 68]], '#ee9a86', 9);
  for (const [a, b, skin] of [[-4, -72, 2], [36, -38, 0]]) { oval(ctx, x + a, y + b, 17, 17, '#c9806f'); oval(ctx, x + a, y + b + 3, 12, 12, DARK); oval(ctx, x + a, y + b + 6, 10.5, 9.5, SKINS[skin]); for (const c of [-4, 4]) eye(ctx, x + a + c, y + b + 5, 1.4, INKY); stroke(ctx, [[x + a - 3, y + b + 10], [x + a, y + b + 13, x + a + 3, y + b + 10]], INKY, 1.5); }
  shape(ctx, [[x - 40, y - 146], [x - 78, y - 128, x - 96, y - 60], [x - 108, y - 14, x - 146, y - 12], [x - 146, y - 2], [x - 88, y - 2, x - 78, y - 50], [x - 62, y - 118, x - 26, y - 126]], '#7cc4ae', false); stroke(ctx, [[x - 38, y - 143], [x - 76, y - 126, x - 94, y - 60], [x - 106, y - 16, x - 146, y - 13]], '#c0eadc', 5);
}
function swing(ctx, x, y) {
  for (const a of [-1, 1]) for (const b of [-12, 12]) stroke(ctx, [[x + a * 42, y - 168], [x + a * 52 + b, y]], SEA, 7); stroke(ctx, [[x - 46, y - 168], [x + 46, y - 168]], SEA, 8);
  for (const a of [-22, 22]) stroke(ctx, [[x + a * .8, y - 166], [x + a, y - 46]], '#b3bccb', 2.6);
  folk(ctx, x, y - 16, .92, { shirt: BUTTER, pants: '#8fa8c8', skin: 1, kind: 'bald', hair: GREY, left: [-24, -66], right: [24, -66], wow: true }, c => glasses(c)); round(ctx, x - 26, y - 47, 52, 8, 3, WOOD, false);
}
function chicken(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const b of [-4, -10, -16]) oval(ctx, 0, b, 9, 3.4, b === -10 ? '#dfe6ec' : '#a9b6c4'); shape(ctx, [[-24, -26], [-44, -50, -30, -52], [-18, -42, 0, -40], [10, -66, 24, -62], [38, -54, 26, -30], [6, -10, -24, -26]], '#fff6e0', false); for (const a of [18, 25, 31]) oval(ctx, a, -64 + (a - 18) * .4, 5, 5, CORAL); shape(ctx, [[33, -54], [42, -49], [32, -46]], '#f7cd84', false); eye(ctx, 25, -52, 2, INKY); round(ctx, 4, -54, 7, 14, 3, SEA, false); ctx.restore(); }
/** Exercise with fans, all exactly together. Two of them, at least. */
function dancer(ctx, x, y, look, hand, color, more) { folk(ctx, x, y, .93, { pants: '#fff6e4', ...look }, c => { const [a, b] = hand; shape(c, [[a, b], [a - 17, b - 21], [a - 11, b - 28, a, b - 29], [a + 11, b - 28, a + 17, b - 21]], color, false); for (const k of [-9, 0, 9]) stroke(c, [[a, b], [a + k, b - 24]], '#ffffff88', 1.6); more?.(c); }); }

export function paint(ctx, width, height, bleed) {
  const twice = (x, draw) => { draw(x); if (x < 300) draw(x + width); if (x > width - 300) draw(x - width); };
  fade(ctx, 0, -bleed, width, bleed + 440, '#8fd0ee', '#c3e7f5', '#eef8ee');
  for (const [x, y, s] of [[190, 44, .8], [640, 112, 1.05], [990, 62, .9], [1322, 60, .7], [1680, 92, 1], [1862, 150, 1]]) twice(x, a => cloud(ctx, a, y, s));
  for (const a of [[566, 60, 232, '#dcecee', '#bfdde0'], [628, 82, 186, '#e6eeee', '#c9e0d8'], [1246, 72, 120, '#e9eeea', '#c6e0da'], [1318, 66, 214, '#dcecee', '#bfdde0'], [1776, 74, 250, '#e6eeee', '#c9dfe6'], [1838, 82, 204, '#dcecee', '#c6e0da']]) far(ctx, ...a);
  // ---- the garden behind, seen between the pillars
  for (let n = 0; n < 32; n++) oval(ctx, n * 60 + 30, 462, 44, 38 + n * 7 % 4 * 9, n % 2 ? '#b9e0a8' : '#c9e8b8'); box(ctx, 0, 466, width, 60, '#c0e3a8');
  // ---- the block at the back, taller, with a step in it
  for (const [x, w, top, wall, band] of [[1408, 158, 84, '#fdf0d6', '#f7cf8e'], [1566, 192, 172, '#fbe6cc', '#f3b7a4']]) {
    box(ctx, x, top, w, 400, wall); box(ctx, x - 5, top - 7, w + 10, 9, band); box(ctx, x + 24, top - 28, 44, 22, wall); box(ctx, x + 20, top - 32, 52, 6, band);
    for (let y = top + 12, r = 0; y < 440; y += 38, r++) { box(ctx, x, y + 27, w, 6, band); for (let a = x + 12, n = r; a < x + w - 26; a += 37, n++) { round(ctx, a, y, 27, 21, 2, '#b3d8e4', false); box(ctx, a + 13, y, 2, 21, '#fff'); if (n % 5 === 3) for (const [k, c] of [[0, PINK], [9, '#fff'], [18, FOAM]]) box(ctx, a + 1 + k, y + 24, 7, 11, c); } }
  }
  // ---- grass and trees between the blocks
  for (let n = 0; n < 32; n++) oval(ctx, n * 60 + 10, 500, 40, 14, n % 2 ? GRASS : '#a5d68e'); box(ctx, 0, 498, width, 60, GRASS);
  tree(ctx, 622, 508, .95); tree(ctx, 1306, 506, 1.1, '#9ad08a', '#b9e0a2'); twice(1868, x => tree(ctx, x, 508, 1.25));
  // ---- number 12, with the long corridors
  { const x = 40, w = 520; box(ctx, x + 60, 78, 90, 36, '#f3dcc0'); box(ctx, x + 54, 72, 102, 8, CORAL); box(ctx, x - 6, 106, 272, 9, CORAL); corridor(ctx, x, 114, 260, 1); parapet(ctx, x, 114, 260);
    corridor(ctx, x, 176, w, 2); corridor(ctx, x, 238, w, 0); box(ctx, x + 254, 168, w - 248, 9, CORAL);
    folk(ctx, 214, 304, .66, { shirt: PINK, skin: 0, kind: 'curls', hair: GREY, left: [-22, -34], right: [32, -58], shut: true }, c => { round(c, 30, -68, 24, 18, 5, SEA, false); stroke(c, [[53, -60], [66, -72]], SEA, 4); }); // (the jungle on the second floor)
    folk(ctx, 470, 233, .62, { shirt: SEA, skin: 3, left: [-18, -50], right: [18, -50], gaze: 2 }); bike(ctx, 98, 296, .8, SEA); parapet(ctx, x, 176, w); parapet(ctx, x, 238, w);
    for (const [a, b, k, c] of [[62, 152, 1, FOAM], [96, 152, 0, CORAL], [226, 152, 2, SEA], [330, 214, 0, CORAL], [366, 214, 1, FOAM], [520, 214, 2, BUTTER]]) pot(ctx, a, b, .95, k, c); for (let n = 0; n < 6; n++) pot(ctx, 262 + n * 24, 276, 1.05, n % 3, [CORAL, SEA, BUTTER][n % 3]);
    ground(ctx, x, w, 300, CORAL);
    for (const [a, t] of [[262, 30], [288, 62], [312, 40], [340, 54]]) { stroke(ctx, [[a, 274], [a - 4, 274 + t * .5, a + 2, 274 + t]], LEAF, 2.6); for (let k = 1; k < 6; k++) oval(ctx, a + (k % 2 ? 4 : -4), 274 + t * k / 5.5, 4.6, 3, k % 2 ? PALELEAF : LEAF, false, k); }
    letterboxes(ctx, 116, 360); lifts(ctx, 336); for (const a of [46, 284, 522]) pillar(ctx, a, 330, 34, CORAL); plate(ctx, 47, 352, '12', CORAL);
  }
  // ---- number 14: windows, and today is washing day
  box(ctx, 1010, 92, 110, 32, '#f9ecd3'); box(ctx, 1004, 86, 122, 8, FOAM); box(ctx, 874, 122, 372, 9, FOAM); windows(ctx, 880, 130, 360, 0); box(ctx, 694, 182, 186, 9, FOAM); windows(ctx, 700, 190, 540, 3); windows(ctx, 700, 250, 540, 2);
  pole(ctx, 1010, 172, [['shirt', '#fff'], ['shorts', SEA], ['shirt', '#fff'], ['shorts', SEA]]); pole(ctx, 726, 234, [['sheet', '#ffe9b0'], ['dress', PINK]]); pole(ctx, 1096, 234, [['dress', BUTTER], ['shirt', '#f9c4b2'], ['socks', SEA]]);
  ground(ctx, 700, 540, 310, FOAM); pole(ctx, 896, 292, [['shirt', BUTTER], ['socks', PINK], ['shorts', FOAM]]); pole(ctx, 1164, 292, [['sheet', '#f9c4b2']]);
  snacks(ctx, 746); notices(ctx, 1052, 352); round(ctx, 910, 466, 126, 9, 4, CORAL, false); for (const a of [920, 1016]) box(ctx, a, 474, 9, 34, '#e3bfae'); for (const a of [706, 1202]) pillar(ctx, a, 340, 34, FOAM); pillar(ctx, 874, 340, 26, FOAM); plate(ctx, 1203, 360, '14', DEEP);
  // ---- the floor everybody shares
  box(ctx, 0, 512, width, 96, '#eccdb2'); for (let r = 0, y = 513; y < 606; r++) { const tall = 17 + r * 6; for (let x = r % 2 * 60 - 60; x < width; x += 120) box(ctx, x, y, 58, tall - 2, r % 2 ? '#f5dcc3' : '#f2d3b9'); box(ctx, 0, y + tall - 2, width, 2, '#dfbda2'); y += tall; }
  for (const [x, w] of [[566, 128], [1246, 142], [1796, 236]]) twice(x, a => { shape(ctx, [[a, 505], [a + w, 505], [a + w - 14, 532], [a + 10, 532]], GRASS, false); for (let n = 0; n < w / 14 - 2; n++) stroke(ctx, [[a + 14 + n * 14, 528], [a + 16 + n * 14, 520]], '#bfe3a4', 2.6); });
  for (const [x, w] of [[96, 180], [580, 110], [920, 150], [1250, 110], [1830, 170]]) twice(x, a => shape(ctx, [[a, 512], [a + w, 512], [a + w - 40, 600], [a - 50, 600]], '#fff6d03d', false)); // (sun)
  // ---- the playground
  shape(ctx, [[1396, 514], [1772, 514], [1796, 602], [1372, 602]], '#bfe3d3', false); for (const [x, y, w, c] of [[1450, 566, 50, '#f7c3b2'], [1650, 580, 62, '#ffe6a6'], [1740, 540, 34, '#f7c3b2']]) oval(ctx, x, y, w, w * .24, c);
  for (const a of [1400, 1758]) { box(ctx, a, 306, 13, 216, CREAM); box(ctx, a, 478, 13, 44, CORAL); }
  shape(ctx, [[1374, 318], [1400, 258, 1584, 252], [1770, 258, 1796, 318], [1776, 322], [1740, 292, 1584, 288], [1430, 292, 1394, 322]], '#83c9b5', false); for (let n = 0; n < 9; n++) { const t = (n - 4) / 4; stroke(ctx, [[1584 + t * 150, 258 + t * t * 18], [1584 + t * 164, 284 + t * t * 14]], '#b7e3d5', 5); }
  round(ctx, 1512, 296, 146, 32, 8, '#f3bd63', false); words(ctx, 'PLAYGROUND', 1585, 319, 19, '#fffdf4', { most: 130, weight: 950 });
  folk(ctx, 1494, 450, .66, { shirt: BUTTER, skin: 4, kind: 'buns', left: [-24, -88], right: [24, -88], wow: true });
  snail(ctx, 1500, 578); swing(ctx, 1704, 576); chicken(ctx, 1640, 592, .86);
  folk(ctx, 1412, 562, .62, { ...school, skin: 1, left: [-28, -78], right: [28, -80], wow: true });
  folk(ctx, 1774, 590, .68, { ...school, skin: 0, kind: 'long', left: [-34, -62], right: [-26, -50], shut: true }); // (higher, Grandpa?)
  round(ctx, 1254, 496, 116, 11, 4, CORAL, false); for (const a of [1266, 1346]) box(ctx, a, 507, 12, 24, '#e3bfae'); round(ctx, 1318, 470, 30, 26, 6, LILAC, false); round(ctx, 1324, 482, 18, 10, 3, '#e3daf5', false); round(ctx, 1290, 478, 20, 6, 2, '#ffe9b0', false); round(ctx, 1288, 484, 24, 6, 2, FOAM, false); round(ctx, 1291, 490, 20, 6, 2, PINK, false); // (homework: later)
  twice(1870, x => { round(ctx, x - 62, 506, 124, 9, 4, CORAL, false); for (const a of [-50, 40]) box(ctx, x + a, 514, 10, 20, '#e3bfae'); round(ctx, x - 14, 486, 24, 20, 5, SEA, false); round(ctx, x + 16, 484, 8, 22, 3, '#fff', false); box(ctx, x + 16, 484, 8, 5, FOAM); });
  // ---- the neighbours
  const y = 590;
  twice(1832, x => dancer(ctx, x, y, { shirt: '#a9d998', skin: 0, kind: 'curls', hair: GREY, left: [-32, -62], right: [28, -82], shut: true }, [28, -82], CORAL));
  twice(1908, x => dancer(ctx, x, y - 6, { shirt: '#f9c4b2', skin: 3, kind: 'bun', left: [-32, -62], right: [28, -82], shut: true }, [28, -82], '#f7cd74'));
  twice(1990, x => dancer(ctx, x, y, { shirt: SEA, skin: 2, left: [-28, -82], right: [30, -58], wow: true, gaze: -3 }, [-28, -82], LILAC)); // (the other left)
  folk(ctx, 158, y - 22, .95, { shirt: LILAC, skin: 1, kind: 'bun', hair: GREY, left: [-17, -46], right: [17, -46] }, c => { glasses(c); round(c, -17, -57, 34, 24, 2, '#fff', false); for (const b of [-51, -46, -41]) box(c, -12, b, 24, 2, '#b9c9da'); });
  round(ctx, 214, y - 28, 38, 28, 6, CORAL, false); round(ctx, 222, y - 19, 22, 11, 3, '#ffd3c8', false); folk(ctx, 233, y - 26, .66, { ...school, skin: 2, kind: 'buns', left: [-20, -34], right: [16, -100], wow: true }); // (nearly)
  folk(ctx, 306, y, .97, { shirt: FOAM, skin: 4, kind: 'long', hair: BROWN, skirt: true, left: [-22, -34], right: [25, -36] }, c => { round(c, 13, -36, 24, 26, 4, BUTTER, false); for (const a of [18, 25, 32]) { stroke(c, [[a, -36], [a, -50]], '#e9f6d9', 3); oval(c, a, -52, 4.5, 7, LEAF); } });
  dog(ctx, 376, y + 2, .82); folk(ctx, 440, y - 2, .94, { shirt: BUTTER, skin: 1, left: [-24, -36], right: [24, -64] }, c => stroke(c, [[-24, -36], [-46, -29]], CORAL, 2.4));
  folk(ctx, 506, y, .68, { ...school, skin: 3, left: [-20, -34], right: [20, -34], shut: true }, straps(SEA), satchel(SEA));
  // no football here
  box(ctx, 632, 452, 6, 70, STEEL); round(ctx, 576, 418, 118, 36, 6, DEEP, false); words(ctx, 'NO FOOTBALL', 635, 442, 15, '#fffbe6', { most: 106, weight: 950 });
  folk(ctx, 578, y, .76, { shirt: CORAL, pants: '#fff', skin: 2, left: [-26, -56], right: [26, -50], wow: true, gaze: 3 }); football(ctx, 624, y - 34, 14); for (const b of [-30, -24]) stroke(ctx, [[600, y + b], [607, y + b - 3]], '#ffffffcc', 2.4);
  folk(ctx, 678, y, .78, { shirt: SEA, pants: '#fff', skin: 0, left: [-28, -76], right: [28, -76], wow: true, gaze: -3 });
  folk(ctx, 748, y, .72, { ...school, skin: 4, kind: 'curls', left: [-20, -34], right: [18, -60], shut: true }, c => { straps(PINK)(c); round(c, 13, -78, 11, 18, 5, '#f9c4b2', false); box(c, 17, -61, 3, 7, WOOD); }, satchel(PINK));
  folk(ctx, 818, y - 2, .7, { ...school, skin: 1, kind: 'long', left: [-20, -34], right: [23, -74], wow: true, gaze: 2 }, straps(LILAC), satchel(LILAC));
  // the match of the century
  folk(ctx, 924, y - 40, .96, { shirt: '#a9d998', skin: 3, hair: GREY, left: [-20, -34], right: [6, -62], gaze: 3 }); folk(ctx, 1032, y - 40, .94, { shirt: PINK, skin: 0, kind: 'scarf', hair: FOAM, left: [-8, -46], right: [10, -46], gaze: -3, wow: true });
  cat(ctx, 978, y - 68, 1.12); chess(ctx, 978, y);
  folk(ctx, 888, y + 2, .98, { shirt: BUTTER, pants: '#8fa8c8', skin: 1, kind: 'bald', hair: GREY, sit: true, left: [-8, -36], right: [5, -61], gaze: 3 }, c => glasses(c));
  folk(ctx, 1068, y + 2, .98, { shirt: SEA, pants: '#a99ac0', skin: 2, sit: true, left: [-26, -56], right: [14, -34], gaze: -3 }, c => { shape(c, [[-16, -83], [-16, -98, 0, -98], [16, -98, 16, -83]], CREAM, false); round(c, -26, -87, 26, 5, 2.5, CREAM, false); });
  folk(ctx, 1140, y - 2, .7, { ...school, skin: 0, kind: 'buns', left: [-18, -44], right: [18, -44] }, c => { round(c, -19, -56, 38, 25, 2, '#ffe3ea', false); box(c, -1, -56, 2, 25, '#f7b0c0'); });
  // a very important nap
  { const x = 1212; for (const a of [-20, 20]) stroke(ctx, [[x + a, y - 34], [x + a * 1.2, y]], WOOD, 5); round(ctx, x - 29, y - 86, 58, 62, 12, '#e6c497', false); for (const a of [-14, 0, 14]) stroke(ctx, [[x + a, y - 82], [x + a, y - 36]], '#d3ad7e', 2); folk(ctx, x, y - 2, .92, { shirt: '#fff', pants: '#a5c4a0', skin: 1, sit: true, left: [-24, -30], right: [24, -30] }, c => { shape(c, [[-23, -94], [0, -98], [23, -94], [21, -60], [0, -64], [-21, -60]], '#f7f4ea', false); stroke(c, [[0, -97], [0, -65]], '#d6d6d6', 1.6); for (const s of [-1, 1]) for (const b of [-86, -79, -72]) box(c, s * 11 - 7, b, 14, 2.2, '#b9c0c9'); }); words(ctx, 'z', x + 28, y - 100, 15, '#7f8fb8', { weight: 950 }); words(ctx, 'z', x + 38, y - 114, 20, '#7f8fb8', { weight: 950 }); }
  round(ctx, 1262, y - 22, 114, 5, 2, STEEL, false); for (let n = 0; n < 6; n++) stroke(ctx, [[1268 + n * 20, y - 2], [1268 + n * 20, y - 34]], STEEL, 3); bike(ctx, 1300, y, 1.05, CORAL, true); bike(ctx, 1358, y + 1, .62, LILAC);
  wash(ctx, width, height, bleed, { veil: 'rgba(240,247,248,.3)', floor: '#c9a98a', edge: '#7d6148' });
}
