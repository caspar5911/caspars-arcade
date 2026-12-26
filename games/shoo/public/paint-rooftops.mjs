// 🌇 The blue hour above the neighbourhood: the moon is up, the windows are lit, and everybody has gone upstairs. Somebody turns the
// aerial, somebody waters the long beans, somebody misses a sock (a mynah knows more), and there's a queue for the telescope.
import { box, dice, eye, fade, oval, round, shape, star, stroke, wash, words } from './scenekit.mjs';

const LILAC = '#b9a9d8', TEAL = '#7fbfbd', PEACH = '#f6c3a2', CREAM = '#fff6e4', GLOW = '#ffe6a6', BLUE = '#8fb3d6', SLATE = '#7489ab', ROSE = '#eeb2b8', LEAF = '#85b99b', DEEP = '#5f9a8a', WOOD = '#b98f7c', INKY = '#56567a', LEMON = '#f7dc93', STEEL = '#c9d6e4';
const SKINS = ['#f3c8a6', '#d6a07a', '#ad7756', '#8b5e46', '#e4b18c'], HAIRS = ['#4f4a63', '#6d5058', '#454563', '#e2e0ea'];
const rr = (ctx, x, y, w, h, r, color) => round(ctx, x, y, w, h, r, color, false);
const sh = (ctx, points, color) => shape(ctx, points, color, false);

/** Somebody upstairs, about 100 high at size 1, feet (or seat) at (x, y). `pose`: stand, sit or none; `back`: seen from behind. */
function folk(ctx, x, y, s, { skin = 0, hair = HAIRS[0], kind = 'short', shirt = TEAL, pants = '#7788b4', left = [-22, -32], right = [22, -32], pose = 'stand', face = 'smile', flip = 1, skirt, apron, back, tilt = 0 }, more, behind) {
  const tone = SKINS[skin];
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); ctx.rotate(tilt); if (pose !== 'stand') ctx.translate(0, 27);
  behind?.(ctx);
  if (pose === 'stand') for (const a of [-7, 7]) { rr(ctx, a - 5, -32, 10, 30, 4, skirt ? tone : pants); oval(ctx, a + 1, -2, 8, 4, INKY); }
  if (kind === 'long' && !back) rr(ctx, -17, -84, 34, 36, 13, hair);
  if (kind === 'buns') for (const a of [-1, 1]) oval(ctx, a * 14, -92, 7.5, 7.5, hair);
  if (kind === 'bun') oval(ctx, 0, -98, 8, 8, hair);
  rr(ctx, -15, -63, 30, 37, 11, shirt); if (skirt) sh(ctx, [[-12, -42], [12, -42], [21, -16], [0, -11, -21, -16]], shirt);
  if (apron) rr(ctx, -10, -54, 20, 34, 5, apron);
  if (kind === 'scarf') sh(ctx, [[-17, -78], [-20, -56, -14, -47], [14, -47], [20, -56, 17, -78]], hair);
  if (pose === 'sit') { stroke(ctx, [[-4, -32], [18, -42, 32, -31]], pants, 12); stroke(ctx, [[2, -30], [24, -36, 40, -30]], pants, 10); oval(ctx, 43, -33, 5, 7, INKY); }
  for (const [a, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[a * 11, -55], [a * 20, -48, ...hand]], shirt, 8.5); oval(ctx, ...hand, 5, 5, tone); }
  if (kind === 'curls') for (let n = 0; n < 9; n++) oval(ctx, Math.cos(n * .46 + 2.75) * 16, -80 + Math.sin(n * .46 + 2.75) * 14, 7.5, 7.5, hair);
  oval(ctx, 0, -79, 17, 17, hair);
  if (back) { if (kind === 'long') rr(ctx, -16, -82, 32, 36, 12, hair); more?.(ctx); ctx.restore(); return; }
  oval(ctx, 0, -75, 14, 13, tone);
  if (kind === 'cap') { sh(ctx, [[-16, -83], [-16, -99, 0, -99], [16, -99, 16, -83]], hair); rr(ctx, -4, -87, 27, 5, 2.5, hair); }
  if (kind === 'straw') { oval(ctx, 0, -86, 27, 6, '#efdcae'); sh(ctx, [[-14, -87], [-12, -104, 0, -104], [12, -104, 14, -87]], '#f7e9c4'); box(ctx, -14, -91, 28, 4, LILAC); }
  for (const a of [-5.5, 5.5]) { if (face === 'nap') stroke(ctx, [[a - 3, -76], [a, -73, a + 3, -76]], INKY, 2); else if (face === 'glee') stroke(ctx, [[a - 3, -75], [a, -79, a + 3, -75]], INKY, 2); else eye(ctx, a, -76, 1.9, INKY); oval(ctx, a * 1.7, -70.5, 3.2, 2, '#ef8f8c88'); }
  if (face === 'wow') oval(ctx, 0, -67.5, 3, 3.8, '#a0525f'); else if (face === 'hmm') stroke(ctx, [[-4, -67], [0, -69.5, 4, -67]], INKY, 2); else sh(ctx, [[-4, -70.5], [4, -70.5], [0, -63.5, -4, -70.5]], '#a0525f');
  more?.(ctx); ctx.restore();
}
/** A mynah, feet at (x, y), about 50 high at size 1, looking right. */
function mynah(ctx, x, y, s, flip = 1, more) {
  const COAT = '#b0826a', HEAD = '#7d5a5a', GOLD = '#ffdc6e'; ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  for (const a of [-4, 4]) stroke(ctx, [[a, -12], [a, -1], [a + 5, -1]], '#efc06a', 2.6);
  sh(ctx, [[-10, -24], [-32, -12], [-29, -5], [-6, -11]], HEAD); stroke(ctx, [[-28, -7], [-21, -10]], CREAM, 3); oval(ctx, 0, -21, 14, 13, COAT, false, -.25); oval(ctx, 5, -17, 8, 8, '#ecdccb');
  sh(ctx, [[-1, -28], [-18, -24, -20, -9], [-5, -8, -1, -28]], '#946a58'); stroke(ctx, [[-15, -13], [-8, -12]], CREAM, 3);
  sh(ctx, [[14, -42], [25, -38], [14, -34]], GOLD); oval(ctx, 6, -38, 11, 10.5, HEAD); oval(ctx, 10, -39, 5, 4, GOLD); eye(ctx, 10, -39.5, 1.8, INKY); more?.(ctx); ctx.restore();
}
function sock(ctx, x, y, s, turn) { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(s, s); sh(ctx, [[-8, 0], [8, 0], [8, 20], [10, 27, 20, 29], [27, 32, 22, 39], [6, 42, -4, 36], [-9, 32, -8, 22]], CREAM); for (const b of [5, 13]) box(ctx, -8, b, 16, 4, '#e59aa6'); sh(ctx, [[13, 28], [28, 30, 22, 39], [16, 41, 11, 40]], '#e59aa6'); ctx.restore(); }
function cat(ctx, x, y, s, color, flip = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); stroke(ctx, [[-10, -5], [-28, -2, -26, -22]], color, 6); sh(ctx, [[-14, 0], [-16, -26, 2, -28], [14, -24, 12, 0]], color); for (const a of [-8, 8]) sh(ctx, [[4 + a - 6, -40], [4 + a * 1.2, -53], [4 + a + 6, -40]], color); oval(ctx, 4, -36, 14, 12, color); for (const a of [-1, 9]) stroke(ctx, [[a - 2.5, -37], [a, -34.500, a + 2.5, -37]], INKY, 1.6); oval(ctx, 4, -32, 1.8, 1.4, ROSE); ctx.restore(); }
// ---- far away
function cloud(ctx, x, y, s, color, light) {
  const puffs = [[-78, 8, 44, 24], [-36, -14, 48, 38], [20, -28, 54, 47], [74, -4, 46, 31], [112, 11, 32, 17]];
  for (const [a, b, rx, ry] of puffs) oval(ctx, x + a * s, y + b * s, rx * s, ry * s, color); rr(ctx, x - 122 * s, y + 3 * s, 264 * s, 27 * s, 13.5 * s, color);
  for (const [a, b, rx, ry] of puffs.slice(1, 4)) oval(ctx, x + (a - 5) * s, y + (b - 7) * s, rx * .74 * s, ry * .68 * s, light);
}
function tower(ctx, x, w, top, color, roll, lit) {
  box(ctx, x, top, w, 470 - top, color); if (w > 52) box(ctx, x + w * .3, top - 11, w * .4, 12, color);
  for (let y = top + 10; y < 440; y += 14) for (let a = x + 7; a < x + w - 9; a += 12) if (roll() < lit) box(ctx, a, y, 6, 7, roll() < .8 ? '#ffecb8' : '#ffd9b0');
}
/** A block of flats, as everybody here knows them: long corridors, and a light on in every second home. */
function flats(ctx, x, w, top, color, trim, roll, gap) {
  box(ctx, x, top, w, 520 - top, color); box(ctx, x - 3, top - 5, w + 6, 7, CREAM); box(ctx, x, top, 15, 520 - top, trim); rr(ctx, x + w * .42, top - 22, w * .24, 18, 2, trim);
  for (let y = top + 11; y < 500; y += gap) {
    box(ctx, x + 15, y + 15, w - 15, 4, '#ffffff80');
    for (let a = x + 22, n = 0; a < x + w - 12; a += 19, n++) { const on = roll() < .5; rr(ctx, a, y, 12, 13, 1.5, on ? GLOW : '#93a5c8'); if (on && roll() < .2) oval(ctx, a + 6, y + 10, 3.6, 4.500, INKY); else if (roll() < .12) for (const k of [0, 5, 10]) box(ctx, a + k - 1, y + 15, 4, 8, [ROSE, CREAM, TEAL][k / 5]); }
  }
}
function tree(ctx, x, y, s, one, two) { box(ctx, x - 4 * s, y - 30 * s, 8 * s, 44 * s, '#8f8296'); for (const [a, b, r] of [[-34, -34, 22], [34, -34, 22], [-14, -50, 27], [17, -50, 26], [0, -34, 26]]) oval(ctx, x + a * s, y + b * s, r * s, r * .74 * s, one); for (const [a, b, r] of [[-20, -57, 14], [14, -60, 15], [36, -40, 10]]) oval(ctx, x + a * s, y + b * s, r * s, r * .5 * s, two); }
function train(ctx, x, y) {
  for (let n = 0; n < 3; n++) { const a = x + n * 78; rr(ctx, a, y - 27, 75, 26, n === 2 ? [4, 14, 5, 4] : 4, CREAM); box(ctx, a, y - 8, 74, 4, TEAL); for (let k = 0; k < 4; k++) { rr(ctx, a + 6 + k * 17, y - 22, 12, 11, 2, GLOW); if ((k + n) % 3) { oval(ctx, a + 12 + k * 17, y - 14, 3, 3.5, INKY); } } }
}
// ---- what stands on roofs
/** A roof you can stand on: its floor at y, the house under it, and lit windows that aren't all the same. */
function deck(ctx, x, w, y, floor, wall, trim, panes) {
  box(ctx, x, y - 13, w, 24, floor); box(ctx, x, y - 13, w, 3, '#ffffff50'); box(ctx, x + 3, y + 10, w - 6, 90, wall); rr(ctx, x - 4, y + 7, w + 8, 9, 3, trim);
  panes.forEach(([a, wide, what]) => { rr(ctx, x + a, y + 23, wide, 60, 3, what ? GLOW : '#7389b0'); box(ctx, x + a + wide / 2 - 1, y + 23, 2, 60, trim); if (what === 'cat') { oval(ctx, x + a + wide * .28, 594, 7, 6, INKY); for (const d of [-4, 4]) sh(ctx, [[x + a + wide * .28 + d - 3, 590], [x + a + wide * .28 + d * 1.2, 583], [x + a + wide * .28 + d + 3, 590]], INKY); } if (what === 'plant') { stroke(ctx, [[x + a + wide * .75, 600], [x + a + wide * .75, 588]], DEEP, 3); oval(ctx, x + a + wide * .75, 587, 6, 5, LEAF); } });
}
function aerial(ctx, x, low, tall, lean = 0) { ctx.save(); ctx.translate(x, low); ctx.rotate(lean); rr(ctx, -2, -tall, 4, tall, 2, SLATE); stroke(ctx, [[-28, -tall + 8], [28, -tall + 2]], SLATE, 3); for (let n = 0; n < 6; n++) { const a = -25 + n * 10; stroke(ctx, [[a, -tall - 3 - n * 1.3], [a, -tall + 17 - n * 2.6]], SLATE, 2.4); } ctx.restore(); }
function tank(ctx, x, y) {
  for (const a of [-42, -14, 14, 42]) rr(ctx, x + a - 3.5, y - 74, 7, 74, 2, '#8496b5'); for (const s of [-1, 1]) stroke(ctx, [[x - s * 40, y - 66], [x + s * 40, y - 8]], '#a3b2cb', 3);
  rr(ctx, x - 56, y - 81, 112, 9, 3, '#8496b5'); rr(ctx, x - 50, y - 166, 100, 87, 8, TEAL); rr(ctx, x - 44, y - 162, 9, 78, 4, '#a5d6d2');
  sh(ctx, [[x - 50, y - 118], [x - 37, y - 128, x - 25, y - 118], [x - 12, y - 108, x, y - 118], [x + 12, y - 128, x + 25, y - 118], [x + 38, y - 108, x + 50, y - 118], [x + 50, y - 84], [x + 48, y - 79, x + 42, y - 79], [x - 42, y - 79], [x - 50, y - 79, x - 50, y - 86]], '#a9cbe6');
  sh(ctx, [[x - 25, y - 101], [x - 22, y - 125, x + 5, y - 122], [x + 26, y - 119, x + 27, y - 100], [x + 34, y - 101, x + 35, y - 111], [x + 43, y - 103, x + 37, y - 94], [x + 24, y - 85, x, y - 86], [x - 22, y - 87, x - 25, y - 101]], '#e3eaf6'); eye(ctx, x - 13, y - 106, 2.4, INKY); stroke(ctx, [[x - 18, y - 97], [x - 11, y - 93, x - 5, y - 98]], INKY, 2); for (const s of [-1, 1]) stroke(ctx, [[x, y - 124], [x, y - 134], [x + s * 9, y - 137, x + s * 10, y - 130]], CREAM, 3); // (the whale is the whole neighbourhood's)
  for (const b of [-150, -138]) box(ctx, x - 50, y + b, 100, 2.6, '#ffffff66'); sh(ctx, [[x - 57, y - 163], [x - 30, y - 186, x, y - 188], [x + 30, y - 186, x + 57, y - 163]], '#a398c4'); rr(ctx, x - 8, y - 194, 16, 8, 3, '#8f84b3');
  for (const a of [56, 68]) stroke(ctx, [[x + a, y], [x + a, y - 158]], '#dfe6f0', 2.6); for (let b = 10; b < 156; b += 13) stroke(ctx, [[x + 56, y - b], [x + 68, y - b]], '#dfe6f0', 2.4);
}
function pot(ctx, x, y, s, color, kind) {
  if (kind === 'chilli') { for (const [a, b] of [[-10, -36], [0, -44], [10, -35]]) { stroke(ctx, [[x, y - 14 * s], [x + a * s, y + b * s]], DEEP, 2.4); oval(ctx, x + a * s, y + b * s, 8 * s, 6 * s, LEAF); } for (const [a, b] of [[-8, -28], [6, -30], [11, -26]]) stroke(ctx, [[x + a * s, y + b * s], [x + (a + 1) * s, y + (b + 8) * s]], ROSE, 3 * s); }
  if (kind === 'fern') for (let n = 0; n < 7; n++) { const a = -Math.PI * (.08 + n * .14); stroke(ctx, [[x, y - 14 * s], [x + Math.cos(a) * 16 * s, y - 16 * s + Math.sin(a) * 34 * s, x + Math.cos(a) * 29 * s, y - 14 * s + Math.sin(a) * 21 * s]], n % 2 ? LEAF : DEEP, 4.500 * s); }
  if (kind === 'flower') for (const [a, b] of [[-9, -30], [1, -40], [11, -30]]) { stroke(ctx, [[x, y - 14 * s], [x + a * s, y + b * s]], DEEP, 2.4); for (let k = 0; k < 5; k++) oval(ctx, x + a * s + Math.cos(k * 1.26) * 5 * s, y + b * s + Math.sin(k * 1.26) * 5 * s, 4 * s, 4 * s, '#e6d5f3'); oval(ctx, x + a * s, y + b * s, 2.8 * s, 2.8 * s, LEMON); }
  sh(ctx, [[x - 13 * s, y - 18 * s], [x + 13 * s, y - 18 * s], [x + 9 * s, y], [x - 9 * s, y]], color); rr(ctx, x - 15 * s, y - 21 * s, 30 * s, 6 * s, 2, CREAM);
}
function bed(ctx, x, y, w, what) { // (vegetables, in rows)
  for (let n = 0, many = Math.floor(w / 24); n < many; n++) { const a = x + 13 + n * (w - 24) / Math.max(1, many - 1);
    if (what === 'cabbage') { oval(ctx, a, y - 27, 12, 10, LEAF); oval(ctx, a - 4, y - 28, 7, 8, '#aed4b0'); oval(ctx, a + 4, y - 28, 6, 7, '#c9e4c0'); }
    else for (const [d, t] of [[-6, 22], [0, 31], [6, 24]]) { stroke(ctx, [[a, y - 18], [a + d * .6, y - 18 - t]], '#aed4b0', 2.4); oval(ctx, a + d, y - 19 - t, 4.6, 6.500, d ? LEAF : '#9cc9a2'); } }
  rr(ctx, x, y - 21, w, 21, 3, WOOD); box(ctx, x + 3, y - 12, w - 6, 2.4, '#d1ab95');
}
function trellis(ctx, x, y, w, h) {
  for (let a = 0; a <= w; a += w / 4) rr(ctx, x + a - 2, y - h, 4, h, 1, '#cfb09f'); for (let b = h; b > 10; b -= 24) rr(ctx, x - 5, y - b, w + 10, 3.4, 1, '#cfb09f');
  for (let n = 0; n < 17; n++) { const a = x + (n * 37) % (w + 6) - 3, b = y - 18 - (n * 53) % (h - 18); oval(ctx, a, b, 11, 8, n % 3 ? LEAF : '#a7d0ac', false, n); }
  for (const [a, b, l] of [[.12, .8, 34], [.32, .66, 42], [.62, .86, 40], [.86, .62, 30]]) stroke(ctx, [[x + w * a, y - h * b], [x + w * a + 4, y - h * b + l / 2, x + w * a, y - h * b + l]], '#c3dfa6', 4.500);
}
function greenhouse(ctx, x, y) {
  sh(ctx, [[x, y], [x, y - 58], [x + 38, y - 86], [x + 76, y - 58], [x + 76, y]], '#ffe9bd'); for (const [a, b, r] of [[18, -14, 13], [38, -20, 17], [60, -13, 12], [30, -36, 9], [50, -40, 8]]) oval(ctx, x + a, y + b, r, r * .9, b % 4 ? '#a7d0ac' : LEAF);
  for (const a of [0, 25, 50, 75]) stroke(ctx, [[x + a, y], [x + a, y - 58]], CREAM, 3); stroke(ctx, [[x, y - 58], [x + 38, y - 86], [x + 76, y - 58], [x, y - 58]], CREAM, 4); stroke(ctx, [[x, y - 28], [x + 76, y - 28]], CREAM, 2.6);
}
function bulbs(ctx, x, y, to, high, sag) { stroke(ctx, [[x, y], [(x + to) / 2, (y + high) / 2 + sag * 2, to, high]], SLATE, 1.6); for (let n = 1; n < 8; n++) { const t = n / 8, a = x + (to - x) * t, b = (1 - t) ** 2 * y + 2 * t * (1 - t) * ((y + high) / 2 + sag * 2) + t * t * high; oval(ctx, a, b + 5, 9, 9, '#fff2c455'); oval(ctx, a, b + 5, 4, 5, '#fff2c4'); } }
/** The houses with the clay roofs. The cats' side of the street. */
function shophouses(ctx, x) {
  box(ctx, x + 8, 562, 254, 50, '#f3d9cd'); sh(ctx, [[x - 6, 566], [x + 22, 496], [x + 248, 496], [x + 276, 566]], '#d99f92'); rr(ctx, x + 16, 490, 238, 9, 4, '#ebbdae');
  for (let n = 0; n < 15; n++) stroke(ctx, [[x + 30 + n * 15, 500], [x + 4 + n * 18.8, 562]], '#e8b5a7', 4); for (const b of [518, 541]) for (let n = 0; n < 14; n++) stroke(ctx, [[x + 24 + n * 16.5, b], [x + 32 + n * 16.5, b + 4, x + 40 + n * 16.5, b]], '#c98d84', 1.6); rr(ctx, x - 10, 562, 290, 8, 3, '#ebbdae');
  sh(ctx, [[x + 98, 506], [x + 135, 474], [x + 172, 506]], '#ebbdae'); rr(ctx, x + 107, 503, 56, 47, 3, '#f8e6dc'); rr(ctx, x + 114, 508, 42, 38, 3, GLOW); // (one more chapter)
  folk(ctx, x + 134, 546, .5, { pose: 'none', shirt: LILAC, skin: 1, kind: 'buns', left: [-12, -44], right: [12, -44] }, c => { sh(c, [[-26, -58], [0, -52], [26, -58], [26, -30], [0, -25], [-26, -30]], TEAL); stroke(c, [[0, -52], [0, -26]], CREAM, 3); }); rr(ctx, x + 109, 544, 52, 6, 2, CREAM);
  for (const [a, c] of [[24, 0], [90, 1], [156, 0], [212, 1]]) rr(ctx, x + a, 577, 34, 30, 3, c ? GLOW : '#8aa0c4');
  rr(ctx, x + 28, 462, 24, 46, 2, '#e3cfc8'); rr(ctx, x + 24, 457, 32, 8, 2, '#c5a9a8'); for (const [a, b, r] of [[42, 444, 7], [48, 430, 9]]) oval(ctx, x + a, b, r, r * .8, '#ffffff66');
  cat(ctx, x + 196, 493, .9, '#f0d8c2', -1); cat(ctx, x + 224, 493, .55, '#c5bcd4', -1); cat(ctx, x + 78, 493, .6, '#f0d8c2');
}
function cinema(ctx, x, y) { // (tonight: a rabbit. By popular demand)
  for (const a of [0, 158]) rr(ctx, x + a, y - 134, 6, 134, 2, '#8f84a8'); rr(ctx, x + 5, y - 128, 154, 88, 3, '#fffaf0'); oval(ctx, x + 82, y - 84, 60, 40, '#fff0c4');
  ctx.save(); ctx.translate(x + 80, y - 76); oval(ctx, 0, 10, 21, 17, '#9a94ba'); oval(ctx, 9, -9, 13, 12, '#9a94ba'); oval(ctx, 2, -28, 4.500, 14, '#9a94ba', false, -.2); oval(ctx, 14, -28, 4.500, 14, '#9a94ba', false, .25); oval(ctx, 13, -11, 2, 2.4, '#fff0c4'); sh(ctx, [[-14, 18], [-26, 28], [-22, 34], [12, 34], [16, 22]], '#9a94ba'); ctx.restore();
  for (const a of [18, 58, 98, 138]) stroke(ctx, [[x + a, y - 128], [x + a, y - 134]], '#8f84a8', 2);
}
function vane(ctx, x, y) {
  box(ctx, x - 30, y - 62, 60, 140, '#f3dfd2'); rr(ctx, x - 13, y - 47, 26, 36, [13, 13, 2, 2], GLOW); box(ctx, x - 1, y - 47, 2, 36, CREAM); stroke(ctx, [[x - 13, y - 28], [x + 13, y - 28]], CREAM, 2); rr(ctx, x - 36, y - 68, 72, 9, 3, CREAM);
  sh(ctx, [[x - 38, y - 66], [x - 13, y - 82, x, y - 122], [x + 13, y - 82, x + 38, y - 66]], '#93a6cf'); for (const a of [-15, 0, 15]) stroke(ctx, [[x + a * .15, y - 108], [x + a * .6, y - 86, x + a * 1.35, y - 69]], '#b5c3e0', 2.6);
  rr(ctx, x - 2, y - 164, 4, 46, 1, SLATE); oval(ctx, x, y - 122, 5, 5, LEMON); stroke(ctx, [[x - 34, y - 150], [x + 34, y - 150]], SLATE, 4); sh(ctx, [[x + 30, y - 160], [x + 49, y - 150], [x + 30, y - 140]], SLATE); sh(ctx, [[x - 30, y - 150], [x - 44, y - 162], [x - 52, y - 162], [x - 42, y - 150], [x - 52, y - 138], [x - 44, y - 138]], SLATE);
  stroke(ctx, [[x - 17, y - 134], [x + 17, y - 134]], SLATE, 2.4); for (const a of [-25, 25]) oval(ctx, x + a, y - 134, 10, 9.5, CREAM); words(ctx, 'W', x - 25, y - 129, 13, INKY, { weight: 900 }); words(ctx, 'E', x + 25, y - 129, 13, INKY, { weight: 900 });
  mynah(ctx, x + 2, y - 151, 1.02, -1); // (the wind is wrong, not she)
}
function garment(ctx, x, y, what, color, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.transform(1, 0, -.13, 1, 0, 0);
  if (what === 'shirt') { sh(ctx, [[-23, 5], [-9, 0], [9, 0], [23, 5], [19, 18], [12, 15], [12, 42], [-12, 42], [-12, 15], [-19, 18]], color); sh(ctx, [[-6, 0], [0, 7, 6, 0]], '#ffffff90'); }
  else if (what === 'shorts') { box(ctx, -15, 0, 30, 8, color); sh(ctx, [[-15, 7], [15, 7], [18, 32], [3, 32], [0, 16], [-3, 32], [-18, 32]], color); }
  else if (what === 'dress') { sh(ctx, [[-9, 0], [9, 0], [8, 17], [23, 48], [0, 54, -23, 48], [-8, 17]], color); box(ctx, -8, 16, 16, 3.500, '#ffffff90'); for (const a of [-10, 0, 10]) oval(ctx, a, 37, 2.6, 2.6, '#ffffff90'); }
  else { box(ctx, -32, 0, 64, 58, color); for (const a of [-20, 0, 20]) box(ctx, a - 4, 0, 8, 58, '#ffffff70'); box(ctx, -32, 48, 64, 5, '#ffffff90'); }
  for (const a of [-8, 8]) rr(ctx, a - 1.500, -5, 3, 8, 1, WOOD); ctx.restore();
}
function laundry(ctx, x, y) {
  for (const a of [4, 200]) { rr(ctx, x + a - 3, y - 128, 6, 128, 2, SLATE); rr(ctx, x + a - 18, y - 124, 36, 5, 2, SLATE); }
  stroke(ctx, [[x + 4, y - 122], [x + 102, y - 108, x + 200, y - 122]], CREAM, 2);
  garment(ctx, x + 38, y - 118, 'shirt', '#f3b8a4'); garment(ctx, x + 84, y - 115, 'dress', LILAC); sock(ctx, x + 121, y - 116, .95, .1); garment(ctx, x + 165, y - 117, 'shorts', '#f3cf8c');
  rr(ctx, x + 134, y - 72, 64, 40, 3, CREAM); words(ctx, 'LOST:', x + 166, y - 55, 14, INKY, { most: 56, weight: 950 }); words(ctx, '1 SOCK', x + 166, y - 39, 14, '#b56a7a', { most: 56, weight: 950 }); rr(ctx, x + 163, y - 33, 5, 33, 1, WOOD);
}
function observatory(ctx, x, y) {
  box(ctx, x - 44, y - 58, 88, 58, '#f1e8ee'); for (const b of [-40, -20]) box(ctx, x - 44, y + b, 88, 2, '#d9cede'); rr(ctx, x - 12, y - 42, 25, 42, [12, 12, 0, 0], '#8f84b3'); oval(ctx, x + 7, y - 20, 2, 2, LEMON); oval(ctx, x - 28, y - 32, 8, 8, GLOW); oval(ctx, x + 29, y - 32, 8, 8, GLOW);
  sh(ctx, [[x - 47, y - 64], [x - 47, y - 114, x, y - 114], [x + 47, y - 114, x + 47, y - 64]], '#a9bfe0'); sh(ctx, [[x - 38, y - 66], [x - 37, y - 102, x - 7, y - 109], [x - 22, y - 96, x - 24, y - 66]], '#c8d8ee');
  sh(ctx, [[x + 4, y - 66], [x + 4, y - 100, x + 5, y - 114], [x + 25, y - 110, x + 34, y - 98], [x + 27, y - 84, x + 27, y - 66]], INKY); ctx.save(); ctx.translate(x + 14, y - 80); ctx.rotate(-.82); rr(ctx, -8, -8, 42, 16, 3, CREAM); rr(ctx, 30, -11, 26, 22, 4, PEACH); rr(ctx, 52, -11, 5, 22, 2, CREAM); ctx.restore(); rr(ctx, x - 51, y - 68, 102, 10, 4, LILAC);
  star(ctx, x - 24, y - 82, 7, GLOW); star(ctx, x - 11, y - 97, 4, GLOW);
}

export function paint(ctx, width, height, bleed) {
  const roll = dice(414), twice = (x, draw) => { draw(x); if (x < 300) draw(x + width); if (x > width - 300) draw(x - width); };
  // ---- the sky, pale where the flying is done
  fade(ctx, 0, -bleed, width, bleed + 450, '#6ba6de', '#98c9ee', '#bfdcf4', '#dcdcf1', '#fbdcc6');
  for (let n = 0; n < 44; n++) { const x = roll(6, width - 6), y = roll(-bleed, 170); if (n % 6) oval(ctx, x, y, 1.6, 1.6, '#ffffffdd'); else star(ctx, x, y, 5, '#ffffffdd', false, 4); }
  oval(ctx, 1812, 122, 74, 74, '#fff8dc30'); oval(ctx, 1812, 122, 53, 53, '#fff8dc55'); sh(ctx, [[1820, 86], [1776, 92, 1780, 128], [1788, 164, 1836, 152], [1812, 146, 1804, 122], [1799, 100, 1820, 86]], '#fff6d4'); eye(ctx, 1791, 122, 2.2, '#b9a98c'); stroke(ctx, [[1793, 137], [1799, 143, 1805, 141]], '#b9a98c', 2.2); // (the moon knows it's being looked at)
  for (const [x, y, s] of [[176, 176, 1], [500, 96, .62], [800, 214, 1.15], [1120, 112, .66], [1390, 196, 1.05], [1640, 78, .5]]) twice(x, a => cloud(ctx, a, y, s, '#d8e2f5', '#fbf6f4'));
  // ---- the city, far away
  for (let n = 0; n < 32; n++) tower(ctx, n * 60, [44, 58, 50, 38][n % 4], 372 + roll(-34, 34), n % 3 ? '#c3cbe8' : '#d2c8e6', roll, .22);
  [[96, 58, 318, '#a9bade'], [420, 46, 336, '#b7aed8'], [470, 66, 304, '#a9bade'], [748, 54, 326, '#9fc3d3'], [1096, 70, 300, '#b7aed8'], [1178, 44, 338, '#a9bade'], [1520, 56, 312, '#9fc3d3'], [1838, 62, 322, '#b7aed8']].forEach(a => tower(ctx, ...a, roll, .4));
  { const x = 1131; box(ctx, x - 2, 262, 4, 40, '#b7aed8'); } sh(ctx, [[470, 306], [470, 288], [536, 272], [536, 306]], '#a9bade'); sh(ctx, [[1520, 314], [1548, 278], [1576, 314]], '#9fc3d3'); sh(ctx, [[96, 320], [125, 296, 154, 320]], '#a9bade');
  fade(ctx, 0, 440, width, 80, '#a9cfc6', '#8fb7b6');
  // ---- the neighbourhood
  flats(ctx, 30, 118, 396, '#f3ddd3', TEAL, roll, 27); flats(ctx, 356, 104, 378, '#d9e4ef', PEACH, roll, 27); flats(ctx, 676, 122, 402, '#e6dcee', BLUE, roll, 28); flats(ctx, 1000, 108, 384, '#f3ddd3', LILAC, roll, 27); flats(ctx, 1310, 126, 400, '#d5e7e6', ROSE, roll, 28); flats(ctx, 1712, 98, 388, '#e6dcee', TEAL, roll, 27);
  for (const [x, s, k] of [[8, .9, 0], [190, .9, 1], [330, 1, 0], [560, 1.1, 1], [660, .8, 0], [850, 1, 1], [960, .8, 0], [1150, 1, 0], [1262, 1.1, 1], [1480, .9, 0], [1590, 1.1, 1], [1690, .8, 0], [1850, 1, 1]]) twice(x, a => tree(ctx, a, 494, s, k ? '#8fbfb0' : '#9ac6b0', '#bcdcc4'));
  box(ctx, 0, 480, width, 11, '#dfe3ee'); box(ctx, 0, 490, width, 4, '#a9b5cf'); for (let x = 60; x < width; x += 160) rr(ctx, x, 491, 16, 60, 3, '#c5cee0'); train(ctx, 1096, 480); fade(ctx, 0, 506, width, 106, '#94a9cd', '#7288b2');
  for (let n = 0; n < 72; n++) { // (and the streets down below, with supper on)
    const row = n % 3, x = Math.floor(n / 3) * 80 + row * 26, y = 508 + row * 27, w = 46 + row * 8, color = ['#e6b7ac', '#a9cbc6', '#e9dcc0', '#bcb4dc'][(n * 7 + row) % 4];
    box(ctx, x, y + 9, Math.min(w, width - x), 15, '#8093bd'); sh(ctx, [[x - 2, y + 11], [x + 6, y], [Math.min(x + w - 6, width), y], [Math.min(x + w + 2, width), y + 11]], color); for (let a = x + 5; a < Math.min(x + w - 6, width - 6); a += 11) if (roll() < .6) box(ctx, a, y + 14, 6, 6, GLOW);
  }
  // ---- our roofs, no two the same
  twice(1816, x => shophouses(ctx, x));
  deck(ctx, 176, 272, 556, '#cfd6e6', '#a8b6d6', CREAM, [[18, 38, 1], [72, 26, 0], [114, 40, 'cat'], [172, 38, 'plant'], [226, 28, 0]]);
  tank(ctx, 252, 554); aerial(ctx, 412, 552, 150, .1);
  mynah(ctx, 200, 566, 1.1, 1, c => { sock(c, 21, -77, 1, .95); rr(c, -6, -51, 25, 7, 3, CREAM); }); // (it's warm, and it's the fashion)
  folk(ctx, 384, 532, .82, { shirt: PEACH, pants: '#8a7fa8', skin: 1, hair: HAIRS[3], left: [-20, -36], right: [30, -58], face: 'hmm' }); for (const a of [368, 396]) stroke(ctx, [[a, 556], [a + (a < 380 ? 4 : -4), 532]], WOOD, 3.4); rr(ctx, 364, 528, 37, 6, 2, WOOD);
  rr(ctx, 316, 530, 40, 24, 2, '#8f84b3'); folk(ctx, 336, 536, .7, { pose: 'none', shirt: ROSE, skin: 0, kind: 'curls', hair: HAIRS[2], left: [-22, -36], right: [24, -80], face: 'wow' }); rr(ctx, 313, 532, 46, 22, 2, '#a398c4');
  rr(ctx, 322, 424, 94, 27, 12, CREAM); sh(ctx, [[344, 449], [360, 449], [345, 464]], CREAM); words(ctx, 'LEFT A BIT!', 369, 442, 13.500, INKY, { most: 80, weight: 900 });
  // (the open-air cinema)
  deck(ctx, 466, 226, 566, '#dccfe2', '#c5b3d9', '#f3e8f2', [[16, 44, 'plant'], [78, 30, 0], [126, 44, 1], [186, 26, 1]]); cinema(ctx, 474, 562);
  for (const [x, s, shirt, skin, kind, hair] of [[500, .62, TEAL, 1, 'short', HAIRS[0]], [532, .68, PEACH, 0, 'bun', HAIRS[3]], [568, .5, LEMON, 2, 'buns', HAIRS[0]], [600, .7, '#8fa6d6', 2, 'scarf', '#e9c4cc']]) folk(ctx, x, 572, s, { pose: 'none', back: true, shirt, skin, kind, hair, left: [-20, -32], right: [20, -32] });
  folk(ctx, 664, 566, .7, { shirt: CREAM, pants: TEAL, skin: 4, left: [-26, -72], right: [-18, -84], face: 'glee' }); rr(ctx, 634, 552, 15, 14, 2, '#8f84b3'); sh(ctx, [[634, 555], [627, 551], [627, 563], [634, 560]], LEMON);
  vane(ctx, 742, 584);
  // (the garden that belongs to all of them)
  deck(ctx, 794, 322, 552, '#dcd3cb', '#eec9b4', CREAM, [[16, 40, 1], [74, 30, 'plant'], [126, 44, 0], [190, 38, 'cat'], [246, 28, 1], [286, 24, 0]]);
  for (const a of [804, 1104]) rr(ctx, a - 2, 430, 5, 120, 2, SLATE); bulbs(ctx, 804, 434, 954, 440, 10); bulbs(ctx, 954, 440, 1104, 434, 10); rr(ctx, 952, 438, 5, 112, 2, SLATE);
  greenhouse(ctx, 812, 544); trellis(ctx, 1056, 546, 46, 104); bed(ctx, 966, 540, 52, 'leek'); bed(ctx, 962, 556, 60, 'cabbage');
  folk(ctx, 926, 560, .84, { shirt: LILAC, skirt: true, apron: CREAM, skin: 0, kind: 'straw', hair: HAIRS[3], left: [-18, -36], right: [30, -50] }, c => { rr(c, 22, -56, 24, 21, 4, TEAL); stroke(c, [[45, -42], [60, -54]], TEAL, 4); stroke(c, [[24, -54], [34, -68, 45, -54]], TEAL, 3); for (const [a, b] of [[64, -50], [68, -43], [63, -40], [70, -33], [66, -29]]) oval(c, a, b, 1.8, 3, '#d5ecfa'); });
  folk(ctx, 1048, 562, .78, { shirt: ROSE, pants: '#8a7fa8', skin: 3, kind: 'cap', hair: PEACH, left: [-26, -44], right: [26, -44], face: 'glee' }, c => { ctx.save(); c.translate(0, -44); c.rotate(-.06); oval(c, 0, 0, 34, 12, '#a9d0a0'); oval(c, -2, -4, 25, 4, '#d3e8bd'); stroke(c, [[33, 0], [42, -6]], DEEP, 4); ctx.restore(); }); // (weighed twice: it's a record)
  folk(ctx, 1090, 562, .52, { shirt: LEMON, skin: 3, kind: 'curls', left: [-22, -76], right: [22, -76], face: 'wow' }); pot(ctx, 884, 560, .8, PEACH, 'chilli');
  // (doubles)
  deck(ctx, 1132, 218, 562, '#a9cfcb', '#8fb9bd', '#e0f0ec', [[14, 32, 0], [62, 42, 1], [120, 30, 'cat'], [166, 36, 1]]); stroke(ctx, [[1142, 566], [1340, 566]], CREAM, 2.4); stroke(ctx, [[1152, 552], [1330, 552]], CREAM, 2);
  for (const a of [1241]) { rr(ctx, a - 2, 508, 5, 60, 1, SLATE); rr(ctx, a - 7, 508, 15, 26, 1, '#ffffffb0'); for (const b of [515, 522, 529]) box(ctx, a - 7, b, 15, 1.4, '#a9b5cf'); }
  for (const [x, flip, look, up] of [[1180, 1, { shirt: PEACH, pants: CREAM, skin: 2, kind: 'long', left: [-24, -40], right: [26, -84], face: 'glee' }, 1], [1302, -1, { shirt: '#8fa6d6', pants: '#7c78a2', skin: 1, hair: HAIRS[3], left: [-20, -44], right: [30, -58], face: 'wow' }, 0]]) folk(ctx, x, 564, .8, { flip, ...look }, c => { c.save(); c.translate(...look.right); c.rotate(up ? .4 : .9); stroke(c, [[0, 0], [0, -22]], WOOD, 3.4); c.strokeStyle = LILAC; c.lineWidth = 3; oval(c, 0, -35, 10, 13, '#ffffff99', true); c.restore(); });
  sh(ctx, [[1252, 440], [1266, 434], [1268, 450]], CREAM); oval(ctx, 1252, 443, 3.4, 3.4, PEACH);
  // (washing day)
  deck(ctx, 1366, 222, 552, '#e6d6d3', '#e3b9ae', CREAM, [[14, 40, 1], [70, 28, 0], [114, 40, 'plant'], [170, 38, 1]]); laundry(ctx, 1372, 550);
  folk(ctx, 1424, 562, .86, { shirt: '#8fa6d6', skirt: true, skin: 2, kind: 'long', left: [-9, -36], right: [15, -92], face: 'hmm' }); sh(ctx, [[1458, 540], [1500, 540], [1495, 562], [1463, 562]], WOOD); for (const [a, c] of [[1468, ROSE], [1480, CREAM], [1491, TEAL]]) oval(ctx, a, 539, 9, 7, c); cat(ctx, 1480, 538, .5, '#c5bcd4');
  // (and the queue for the moon)
  deck(ctx, 1604, 206, 558, '#cdd0e6', '#9fa9d0', '#eae6f5', [[16, 34, 'cat'], [66, 40, 1], [122, 28, 0], [164, 30, 1]]); observatory(ctx, 1656, 554);
  ctx.save(); ctx.translate(1748, 500); for (const a of [-16, 0, 16]) stroke(ctx, [[0, 4], [a, 62]], WOOD, 3.4); ctx.rotate(-.72); rr(ctx, -30, -6, 48, 12, 3, '#8f84b3'); rr(ctx, 14, -9, 30, 18, 3, PEACH); rr(ctx, 40, -10, 5, 20, 2, CREAM); rr(ctx, -37, -4, 9, 8, 2, CREAM); ctx.restore();
  folk(ctx, 1712, 564, .52, { shirt: LEMON, pants: TEAL, skin: 1, kind: 'buns', left: [-20, -34], right: [26, -62], face: 'glee' }); folk(ctx, 1786, 566, .82, { shirt: ROSE, pants: '#7c78a2', skin: 0, kind: 'bun', hair: HAIRS[3], left: [-22, -34], right: [22, -92], face: 'wow' });
  pot(ctx, 456, 556, .8, TEAL, 'fern'); pot(ctx, 1124, 560, .9, LILAC, 'flower'); pot(ctx, 1356, 560, .8, PEACH, 'fern'); pot(ctx, 1594, 556, .85, TEAL, 'chilli');
  wash(ctx, width, height, bleed, { veil: 'rgba(226,234,250,.26)', floor: '#6f87a6', edge: '#33496b' });
}
