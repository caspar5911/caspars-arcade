// 🕛 The last night of the year at the bay: a clock at five to twelve (a dove is pulling the hand along), golden fireworks,
// hundreds of white spheres with a wish on each, and everybody on the steps in a paper hat. One uncle won't make it to midnight.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';
import { TRIAL } from './trial.mjs';

const GOLD = '#f6c445', PALE = '#ffe9ae', CREAM = '#fff8e6', TEAL = '#12908a', DEEP = '#0c5f5f', COCOA = '#4a2c20', LILAC = '#b98bd0';
const SKINS = ['#e8b48c', '#c98f63', '#a86f4a', '#f2c9a4'], HAIRS = ['#3a2620', '#4c3128', '#2f2222', '#7d6a5e'];

/** Whatever crosses the edge is there at both ends. */
const both = (x, reach, draw) => { for (const at of [x, x - TILE, x + TILE]) if (at + reach > 0 && at - reach < TILE) draw(at); };
function glow(ctx, x, y, r, color, strong = '66') {
  const paint = ctx.createRadialGradient(x, y, 0, x, y, r);
  paint.addColorStop(0, color + strong); paint.addColorStop(1, `${color}00`);
  oval(ctx, x, y, r, r, paint);
}
/** A golden willow: up, out, and then slowly all the way down. */
function willow(ctx, x, y, r, color = '#ffd873') {
  glow(ctx, x, y, r * 1.5, color, '70');
  for (let n = 0; n < 25; n++) {
    const a = Math.PI * (1.08 - n * 1.16 / 24) , far = r * (n % 2 ? 1 : .68), ex = x + Math.cos(a) * far, top = y - Math.sin(a) * far * .72;
    const low = top + r * (n % 2 ? .95 : 1.3) * (.55 + .45 * Math.sin(Math.max(0, a)));
    stroke(ctx, [[x, y], [x + Math.cos(a) * far * .7, top - r * .12, ex, top + r * .16]], color, 2.8);
    stroke(ctx, [[ex, top + r * .16], [ex + Math.cos(a) * r * .14, (top + low) / 2, ex + Math.cos(a) * r * .17, low]], `${color}99`, 1.8);
    oval(ctx, ex + Math.cos(a) * r * .17, low, 2.4, 2.4, CREAM);
  }
  star(ctx, x, y, r * .13, '#fff', false, 8);
}
/** A round one like a dandelion, with a star at the end of every ray. */
function dandelion(ctx, x, y, r, color, tip) {
  glow(ctx, x, y, r * 1.45, color);
  for (let ring = 0; ring < 3; ring++) for (let n = 0, many = (r > 70 ? [20, 13, 8] : r > 50 ? [16, 10, 6] : [13, 8, 0])[ring]; n < many; n++) {
    const a = (n + ring * .4) * Math.PI * 2 / many, far = r * [1, .7, .42][ring], c = Math.cos(a), s = Math.sin(a);
    stroke(ctx, [[x + c * far * .45, y + s * far * .45], [x + c * far * .88, y + s * far * .88]], ring % 2 ? tip : color, 2.2);
    if (ring) oval(ctx, x + c * far, y + s * far, 2.6, 2.6, ring % 2 ? color : tip); else if (r > 70) star(ctx, x + c * far, y + s * far, 5.5, tip, false, 4); else oval(ctx, x + c * far, y + s * far, 3, 3, tip);
  }
  star(ctx, x, y, r * .13, '#fff', false, 8);
}
/** Letters made of lit windows. */
const FONT = { B: '75657', Y: '55222', E: '74647', H: '55755' };
function tower(ctx, x, w, top, low, color, roll, text = '', roof = 0) {
  if (roof === 1) shape(ctx, [[x, top + 1], [x + w * .3, top - 26], [x + w, top + 1]], color, false);
  if (roof === 2) { box(ctx, x + w / 2 - 1.5, top - 36, 3, 38, color); star(ctx, x + w / 2, top - 38, 6, PALE, false, 4); }
  if (roof === 3) shape(ctx, [[x, top + 1], [x + w / 2, top - 38, x + w, top + 1]], color, false);
  box(ctx, x, top, w, low - top, color);
  const from = text ? top + 66 : top + 9;
  for (let y = from; y < low - 8; y += 13) for (let a = x + 7; a < x + w - 8; a += 11) if (roll() < .33) box(ctx, a, y, 6, 7, roll() < .82 ? '#ffd98a' : '#9fe0d4');
  if (!text) return;
  const cell = 8, wide = text.length * 4 - 1;
  [...text].forEach((letter, n) => [...FONT[letter]].forEach((bits, row) => { for (let k = 0; k < 3; k++) if (+bits & 4 >> k) box(ctx, x + w / 2 + (n * 4 + k - wide / 2) * cell, top + 12 + row * 9.4, cell - 1.5, 7.6, '#fff0bd'); }));
}
/** Three towers carrying a garden like a ship. */
function skyship(ctx, x, low) {
  for (const a of [0, 106, 212]) {
    shape(ctx, [[x + a + 6, 246], [x + a + 58, 246], [x + a + 70, low], [x + a - 6, low]], '#7a4f36', false);
    shape(ctx, [[x + a + 32, 246], [x + a + 58, 246], [x + a + 70, low], [x + a + 34, low]], '#8d6042', false);
    for (let y = 256; y < low - 8; y += 12) box(ctx, x + a + 6 - (y - 246) * .05, y, 48 + (y - 246) * .11, 3.6, '#ffdf98');
  }
  for (let n = 0; n < 13; n++) { oval(ctx, x - 6 + n * 24, 223, 12, 8 + n % 3 * 2, n % 2 ? '#3f8a78' : '#57a28c'); }
  shape(ctx, [[x - 44, 224], [x + 316, 224], [x + 304, 247, x + 262, 248], [x + 6, 248], [x - 22, 246, x - 44, 224]], '#f0cf8d', false);
  for (let n = 0; n < 17; n++) oval(ctx, x - 24 + n * 20, 232, 2.6, 2.6, CREAM);
}
/** A museum like an open flower. */
function flower(ctx, x, low) {
  for (const [a, tall] of [[-1.15, 78], [1.15, 74], [-.76, 96], [.76, 90], [-.38, 106], [.38, 102], [0, 110]]) {
    const ex = x + Math.sin(a) * tall, ey = low - 8 - Math.cos(a) * tall * .86, c = Math.cos(a) * 15, s = Math.sin(a) * 15;
    shape(ctx, [[x - 9, low], [(x + ex) / 2 - c * 1.6, (low + ey) / 2 - s * 1.6, ex - c, ey - s], [ex + c, ey + s], [(x + ex) / 2 + c * 1.2, (low + ey) / 2 + s * 1.2, x + 9, low]], a % .76 ? '#e9cfa2' : '#f8e6c2', false);
    oval(ctx, ex, ey, 14, 4.5, '#4f9b90', false, a);
  }
  round(ctx, x - 34, low - 8, 68, 9, 4, '#c49a66', false);
}
/** A bridge like a twisted ribbon. */
function ribbon(ctx, x, w, y) {
  for (let n = 0; n <= 26; n++) { const t = n / 26, s = Math.sin(t * Math.PI * 6) * 17; stroke(ctx, [[x + t * w, y - s], [x + t * w + 4, y + s]], '#d6a862', 1.8); }
  for (const s of [-1, 1]) for (let n = 0; n < 12; n++) {
    const a = x + n * w / 12, up = (n % 2 ? 1 : -1) * s;
    stroke(ctx, [[a, y], [a + w / 24, y + up * 34, a + w / 12, y]], s > 0 ? '#ffe1a0' : '#58b0a4', 3.6);
  }
  box(ctx, x - 8, y + 11, w + 16, 6, '#b98b54');
  for (let n = 0; n < 5; n++) box(ctx, x + n * w / 4 - 3, y + 14, 6, 22, '#8d6042');
}
/** A cream dove in a paper hat. */
function dove(ctx, x, y, s, way = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * way, s);
  shape(ctx, [[-12, -8], [-30, -8], [-27, -1], [-10, 0]], '#e6d6b8', false); oval(ctx, 0, -9, 15, 10, CREAM); oval(ctx, 11, -20, 7.5, 7.5, CREAM);
  shape(ctx, [[17, -22], [25, -19], [17, -17]], '#e0ac62', false); eye(ctx, 13, -21, 1.6, COCOA);
  shape(ctx, [[-14, -10], [-2, -20, 7, -10], [-2, -2, -14, -10]], '#e6d6b8', false);
  shape(ctx, [[5, -25], [10, -39], [16, -26]], '#4fa79c', false); oval(ctx, 10, -39, 2.4, 2.4, PALE);
  ctx.restore();
}
/** The clock everybody is looking at. */
function clock(ctx, x, y, r, low) {
  glow(ctx, x, y, r * 2, '#ffd873', '77');
  shape(ctx, [[x - 54, low], [x - 40, y + r * .7], [x + 40, y + r * .7], [x + 54, low]], '#b98544', false);
  for (const a of [-26, 0, 26]) box(ctx, x + a - 5, y + r + 12, 10, low - y - r - 12, '#e6ba6b');
  for (const s of [-1, 1]) { shape(ctx, [[x + s * r * .85, y + r * .5], [x + s * (r + 42), y + r * .66, x + s * (r + 24), y + r + 14], [x + s * r * .8, y + r + 4, x + s * r * .4, y + r * .9]], '#d9a653', false); oval(ctx, x + s * (r + 18), y + r * .9, 8, 8, PALE); }
  oval(ctx, x, y, r + 13, r + 13, '#c99345'); oval(ctx, x, y, r + 9, r + 9, '#f0c670');
  for (let n = 0; n < 24; n++) oval(ctx, x + Math.cos(n * Math.PI / 12) * (r + 4), y + Math.sin(n * Math.PI / 12) * (r + 4), 3.2, 3.2, '#fffbe8');
  oval(ctx, x, y, r - 2, r - 2, '#fffdf4'); oval(ctx, x, y, r * .5, r * .5, '#fdf0d0');
  for (let n = 0; n < 60; n++) { const a = n * Math.PI / 30; if (n % 5 === 0) stroke(ctx, [[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9], [x + Math.cos(a) * r * .83, y + Math.sin(a) * r * .83]], '#8a5f3c', 3); }
  for (let n = 1; n <= 12; n++) words(ctx, String(n), x + Math.sin(n * Math.PI / 6) * r * .69, y - Math.cos(n * Math.PI / 6) * r * .69 + 7, n % 3 ? 15 : 21, '#7a4f36', { weight: 900 });
  shape(ctx, [[x - 6, y], [x - 6 - r * .02, y - r * .44], [x - r * .024, y - r * .56], [x + 5, y - r * .44], [x + 6, y]], '#1c7d78', false);
  const a = -Math.PI / 6, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + s * v + c * u, y - c * v + s * u];
  shape(ctx, [at(-5, -14), at(-4, r * .66), at(0, r * .86), at(4, r * .66), at(5, -14)], '#1c7d78', false);
  oval(ctx, x, y, 8, 8, '#e8b95c');
  for (const b of [-16, 16]) { oval(ctx, x + b, y + 16, 3.6, 4.6, '#7a4f36'); oval(ctx, x + b * 1.7, y + 25, 6, 3.6, '#f3b9a0'); } // (it's as excited as you are)
  shape(ctx, [[x - 9, y + 24], [x + 9, y + 24], [x, y + 40, x - 9, y + 24]], '#a85f4c', false);
  dove(ctx, x + 4, y - r - 12, 1.05); dove(ctx, x - r * .74, y - r * .72, .9);
}
function wish(ctx, x, y, r, n) { // (somebody wrote a wish on it)
  oval(ctx, x, y, r, r, '#d9ccae'); oval(ctx, x - r * .1, y - r * .1, r * .86, r * .86, '#fffcf2');
  if (r < 9) return;
  const ink = ['#5fa79f', '#c39a5a', '#b59ac4'][n % 3];
  if (n % 5 === 0) { eye(ctx, x - 3.6, y - 2, 1.3, ink); eye(ctx, x + 2.6, y - 2, 1.3, ink); stroke(ctx, [[x - 4.5, y + 2], [x - .5, y + 6, x + 3.5, y + 2]], ink, 1.5); }
  else if (n % 5 === 1) star(ctx, x - .5, y, r * .5, ink);
  else if (n % 5 === 2) shape(ctx, [[x - .5, y + 5], [x - 9, y - 3, x - 3, y - 5], [x - 1, y - 5, x - .5, y - 2], [x, y - 5, x + 2, y - 5], [x + 8, y - 3, x - .5, y + 5]], ink, false);
  else for (const b of [-3, 1]) stroke(ctx, [[x - 5, y + b], [x - 2, y + b - 3, x, y + b], [x + 2, y + b + 3, x + 4, y + b]], ink, 1.4);
}
function boat(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  round(ctx, -36, -30, 58, 6, 3, '#4fa79c', false); for (const a of [-33, -8, 16]) box(ctx, a, -26, 2.5, 18, '#e6c58c');
  for (let n = 0; n < 6; n++) oval(ctx, -29 + n * 9, -20, 2.8, 3.4, '#fff0b8');
  for (const a of [-22, 3]) { oval(ctx, a, -13, 4.5, 5, '#c98f63'); shape(ctx, [[a - 4, -16], [a, -25], [a + 4, -16]], PALE, false); }
  shape(ctx, [[-48, -9], [40, -9], [54, -16], [45, 7], [-40, 7]], '#8d5a3c', false); box(ctx, -44, -6, 90, 3, '#f0c670');
  oval(ctx, 40, -1, 4.8, 4.8, '#fff'); oval(ctx, 41.6, -1, 2.1, 2.6, COCOA);
  ctx.restore();
}
/** Somebody on the steps, seen from behind; or turning round, because of you. */
function guest(ctx, x, y, s, { cloth, skin, hair, hat, turned, arm, long, toot }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  round(ctx, -19, -34, 38, 38, [16, 16, 7, 7], cloth, false);
  if (arm) { stroke(ctx, [[arm * 15, -24], [arm * 25, -36, arm * 21, -54]], cloth, 9); oval(ctx, arm * 21, -58, 5, 5, skin); }
  oval(ctx, 0, -46, 14, 14.5, hair); if (long) round(ctx, -13, -47, 26, 25, 8, hair, false);
  if (turned) {
    oval(ctx, 0, -43.5, 11.5, 11, skin); for (const a of [-4.5, 4.5]) eye(ctx, a, -44, 1.5, COCOA);
    for (const a of [-8, 8]) oval(ctx, a, -39.5, 2.6, 1.7, '#e79a83');
    if (toot) { stroke(ctx, [[0, -38], [22, -39]], '#8fd0c6', 4); oval(ctx, 24, -41, 4.6, 4.6, '#8fd0c6'); oval(ctx, 24, -41, 2, 2, CREAM); } else shape(ctx, [[-4, -40], [4, -40], [0, -33, -4, -40]], '#94483e', false);
  }
  if (hat) { shape(ctx, [[-10, -57], [1, -82], [11, -56], [0, -52, -10, -57]], hat, false); stroke(ctx, [[-6, -63], [7, -61]], '#fff6d8', 2.4); oval(ctx, 1, -83, 4, 4, '#fff6d8'); }
  ctx.restore();
}
function otter(ctx, x, y, s, hat) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  round(ctx, -14, -36, 28, 40, 13, '#a9795a', false); oval(ctx, 0, -14, 9, 14, '#eed3ad');
  for (const a of [-11, 11]) oval(ctx, a, -51, 4, 4, '#a9795a');
  oval(ctx, 0, -44, 14.5, 12.5, '#a9795a'); oval(ctx, 0, -39, 9, 6, '#eed3ad'); oval(ctx, 0, -42.5, 2.8, 2, COCOA);
  for (const a of [-5.5, 5.5]) eye(ctx, a, -47, 1.7, COCOA);
  shape(ctx, [[-3.5, -38], [3.5, -38], [0, -32, -3.5, -38]], '#94483e', false);
  shape(ctx, [[-8, -54], [0, -74], [8, -54]], hat, false); oval(ctx, 0, -75, 3.4, 3.4, '#fff6d8');
  ctx.restore();
}
function paint(ctx, width, height, bleed) {
  const roll = dice(3112);
  fade(ctx, 0, -bleed, width, bleed + 420, ...TRIAL ? ['#2a1840', '#583060', '#b07083', '#fbd9a0'] : ['#2a1711', '#4c2c1c', '#a1713e', '#f8dc9c']);
  for (let n = 0; n < 70; n++) oval(ctx, roll(4, width - 4), roll(-bleed, 230), 1.4, 1.4, '#ffeec0');
  for (let n = 0; n < 11; n++) both(n * 178 + roll(-20, 20), 130, at => { const y = 90 + n * 73 % 210; oval(ctx, at, y, 104, 15, '#ffdf9c1c'); oval(ctx, at + 34, y - 12, 58, 18, '#ffdf9c1c'); }); // (smoke, lit from below)
  both(96, 190, at => willow(ctx, at, 158, 112));
  dandelion(ctx, 330, 100, 62, '#fff2cc', '#ffd873'); dandelion(ctx, 562, 176, 84, '#ffd873', '#ffffff');
  dandelion(ctx, 724, 82, 40, '#8fe0d2', '#fff2cc');
  willow(ctx, 1158, 142, 116, '#ffe7a6');
  dandelion(ctx, 1384, 112, 78, '#ffd873', '#fff8e0'); dandelion(ctx, 1540, 176, 36, '#8fe0d2', '#ffffff');
  dandelion(ctx, 1726, 128, 90, '#fff6dc', '#ffd873');
  // ---- the city, awake
  for (let x = 0; x < width; x += 48) tower(ctx, x, 46, 346 + roll(-24, 26), 412, '#8a5b37', roll);
  tower(ctx, 20, 60, 270, 412, '#5f3b29', roll, '', 2); tower(ctx, 88, 52, 306, 412, '#6b442e', roll, '', 3); tower(ctx, 222, 124, 224, 412, '#5f3b29', roll, 'BYE'); tower(ctx, 356, 56, 286, 412, '#6b442e', roll, '', 1); tower(ctx, 418, 112, 252, 412, '#5f3b29', roll, 'HEY');
  tower(ctx, 1656, 58, 288, 412, '#6b442e', roll, '', 1); tower(ctx, 1722, 66, 246, 412, '#5f3b29', roll, '', 3); tower(ctx, 1796, 50, 300, 412, '#6b442e', roll); tower(ctx, 1852, 56, 262, 412, '#5f3b29', roll, '', 2);
  skyship(ctx, 1318, 412); flower(ctx, 1158, 414); ribbon(ctx, 548, 216, 380);
  // ---- the bay, and the light on it
  fade(ctx, 0, 410, width, 130, '#3f9088', '#175a5a'); box(ctx, 0, 408, width, 4, '#ffe2a0');
  for (const [x, r] of [[96, 80], [330, 40], [562, 60], [900, 110], [1158, 80], [1384, 60], [1726, 60]]) for (let n = 0; n < 11; n++) { const wide = roll(.3, 1) * r; box(ctx, x - wide + roll(-14, 14), 416 + n * 8, wide * 2, 2.6, '#ffdf9a66'); }
  boat(ctx, 700, 446, 1.05); boat(ctx, 1560, 442, .9);
  clock(ctx, 900, 238, 92, 440);
  shape(ctx, [[742, 438], [1058, 438], [1076, 452], [724, 452]], '#fbe7b7', false); shape(ctx, [[724, 452], [1076, 452], [1066, 476], [734, 476]], '#147a75', false);
  words(ctx, 'HAPPY NEW YEAR', 900, 471, 18, '#ffe9ae', { most: 300, weight: 950 });
  for (const [a, hat] of [[-124, '#4fa79c'], [-92, PALE], [92, '#b99ac8'], [124, '#4fa79c']]) guest(ctx, 900 + a, 438, .62, { cloth: ['#f8e6c2', '#c98f63'][a > 100 ? 1 : 0], skin: SKINS[1], hair: HAIRS[0], hat, turned: true, arm: a < 0 ? -1 : 1 });
  for (let row = 0; row < 7; row++) for (let n = 0, many = 58 - row * 4; n < many; n++) { // (hundreds of wishes)
    const y = 421 + row * 12 + roll(-4, 4), x = 14 + (n + roll(.1, .9)) * (width - 28) / many, r = 3.4 + row * 1.35 + roll(-.6, .8);
    if (Math.abs(x - 900) < 186 && y < 490 || roll() < .2) continue;
    wish(ctx, x, y, r, n + row);
  }
  // ---- the steps
  for (const [y, color, light] of [[506, '#a87b54', '#e0b988'], [538, '#94683f', '#d0a673'], [571, '#80563a', '#bd9062']]) { box(ctx, 0, y, width, 40, color); box(ctx, 0, y, width, 7, light); }
  const cloths = ['#e9cfa2', '#4b9f96', '#c58a5c', '#b99ac8', '#f6e6c8', '#7fbcae', '#d7a441'], hats = ['#ffdf8c', '#8fd0c6', '#d5bce0', '#fff0c8', '#e9b981'];
  for (let row = 0; row < 3; row++) {
    const many = [15, 24, 22][row];
    for (let n = 0; n < many; n++) {
      const x = (n + .5) * width / many + roll(-9, 9), s = [.68, .82, .97][row], y = [512, 545, 580][row], kind = roll();
      if (row === 2 && (x > 1010 && x < 1210 || x > 300 && x < 440) || row === 1 && (kind < .1 || x > 326 && x < 404) || row === 0 && Math.abs(x - 900) < 170) continue;
      guest(ctx, x, y, s, { cloth: cloths[Math.floor(roll(0, 7))], skin: SKINS[Math.floor(roll(0, 4))], hair: HAIRS[Math.floor(roll(0, 4))], hat: kind < .84 && hats[Math.floor(roll(0, 5))], turned: roll() < .4, toot: roll() < .4, arm: [0, 0, 1, -1][Math.floor(roll(0, 4))], long: roll() < .4 });
    }
  }
  for (const [x, s, hat] of [[1040, .8, '#8fd0c6'], [1078, 1.02, '#ffdf8c'], [1116, .66, '#d5bce0'], [1146, .72, '#fff0c8'], [1180, .95, '#e9b981']]) otter(ctx, x, 584, s, hat); // (the otters came early for good places)
  // (he only closed his eyes for a moment)
  round(ctx, 336, 556, 88, 28, 13, '#7fbcae', false); oval(ctx, 334, 562, 15, 14, HAIRS[3]); oval(ctx, 334, 565, 12, 10.5, SKINS[0]);
  for (const a of [329, 340]) stroke(ctx, [[a - 3, 564], [a, 567, a + 3, 564]], COCOA, 1.7); shape(ctx, [[322, 553], [324, 530], [340, 549]], '#ffdf8c', false);
  words(ctx, 'z', 352, 540, 14, CREAM, { weight: 900 }); words(ctx, 'z', 364, 526, 18, CREAM, { weight: 900 }); words(ctx, 'z', 380, 508, 23, CREAM, { weight: 900 });
  for (let n = 0; n < 80; n++) { // (paper confetti)
    ctx.save(); ctx.translate(roll(8, width - 8), roll(40, 400)); ctx.rotate(roll(0, 3)); box(ctx, -4, -1.8, 8, 3.6, ['#fff3cf', '#8fd8cc', '#ffe39a', '#e2cbea'][n % 4]); ctx.restore();
  }
  wash(ctx, width, height, bleed, TRIAL ? { veil: 'rgba(252,230,222,.36)', floor: '#5c3350', edge: '#2e1730' } : { veil: 'rgba(250,226,186,.40)', floor: '#5b3a29', edge: '#2c1811' });
}

const tooter = stander({ // (she has been practising that toot since November)
  shirt: TEAL, pants: '#4b2d5e', hair: '#5a3528', skin: '#d99a6c', handle: CREAM, stool: GOLD,
  chest(ctx, cx, y, w, unit) { for (const [a, b] of [[-8, 10], [8, 18], [-5, 28]]) star(ctx, cx + a, y + b * unit, 4.4, PALE, false, 4); },
  hat(ctx, cx, y, w, unit) {
    shape(ctx, [[cx - w * .36, y + 10 * unit], [cx - w * .1, y + 1], [cx + w * .1, y + 1], [cx + w * .36, y + 10 * unit]], LILAC, false);
    box(ctx, cx - w * .36, y + 8 * unit, w * .72, 3 * unit, GOLD); oval(ctx, cx, y + 3.6, 3.2, 3.2, PALE);
  },
  tool(ctx, { x, y, w, h }) { // (the curly end of a party blower)
    block(ctx, x, y, w, h, LILAC, 6); oval(ctx, x + w / 2, y + h / 2, w * .28, h * .28, CREAM); oval(ctx, x + w / 2, y + h / 2, w * .13, h * .13, '#7b4a96');
  },
});
const props = {
  mount: '#ffe08a',
  fan(ctx, w, y, h, time) { // (a clock in a great hurry)
    block(ctx, 0, y, w, h, GOLD, 20); round(ctx, 6, y + 6, w - 12, h - 12, 15, CREAM, false);
    const cx = w / 2, cy = y + h / 2, rx = w / 2 - 11, ry = h / 2 - 10.5;
    for (let n = 0; n < 12; n++) { const a = n * Math.PI / 6; if (n % 3) oval(ctx, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 1.6, 1.6, TEAL); else oval(ctx, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 2.8, 2.8, COCOA); }
    for (const s of [-1, 1]) { eye(ctx, cx + s * 11, cy + 1, 2); oval(ctx, cx + s * 16.5, cy + 5, 3, 2, '#ff9d86'); }
    stroke(ctx, [[cx - 5, cy + 7], [cx, cy + 11, cx + 5, cy + 7]], PROP, 2);
    for (const [turn, far, thick] of [[time * .8 - 1.62, .55, 5], [time * 6 - 2.1, .84, 3.4]]) stroke(ctx, [[cx, cy], [cx + Math.cos(turn) * rx * far, cy + Math.sin(turn) * ry * far]], DEEP, thick);
    oval(ctx, cx, cy, 3.6, 3.6, GOLD, false);
  },
  lamp(ctx, w, y, h, time) { // (a party cracker: don't pull)
    const cy = y + h / 2, b = y + h;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.4;
    for (const s of [0, 1]) {
      const at = a => s ? w - a : a;
      shape(ctx, [[at(1.2), y + 1.2], [at(w * .2), y + 1.2], [at(w * .27), cy - 6], [at(w * .27), cy + 6], [at(w * .2), b - 1.2], [at(1.2), b - 1.2], [at(5.5), b - 7.8], [at(1.2), cy], [at(5.5), y + 7.8]], GOLD);
      for (const a of [-5, 0, 5]) stroke(ctx, [[at(w * .21), cy + a * .7], [at(9), cy + a * 1.5]], '#c98a1f', 1.8);
    }
    block(ctx, w * .25, y, w * .5, h, TEAL, 6);
    for (const a of [.29, .68]) box(ctx, w * a, y + 2.5, 3.4, h - 5, PALE);
    star(ctx, w / 2, cy + .5, 9, PALE);
    for (const a of [-4, 0, 4]) stroke(ctx, [[w / 2 + a, b], [w / 2 + a * 1.4 + Math.sin(time * 4 + a) * 2, b + 9]], GOLD, 1.8);
  },
  sign(ctx, w, y, h, time) {
    block(ctx, 0, y, w, h, GOLD, 6); round(ctx, 7, y + 7, w - 14, h - 14, 3, '#3a1d2b', false);
    const many = Math.round(w / 10), on = Math.floor(time * 4);
    for (let n = 0; n < many; n++) for (const [b, odd] of [[y + 4.8, 0], [y + h - 4.8, 1]]) oval(ctx, 7 + n * (w - 14) / (many - 1), b, 1.7, 1.7, (n + odd + on) % 2 ? '#fff' : '#b5731a');
    words(ctx, '5…4…3!', w / 2, y + 21.5, 14.5, GOLD, { most: w - 18, weight: 950 }); words(ctx, 'HOLD TIGHT', w / 2, y + 31.5, 8.6, '#fff', { most: w - 18, weight: 900 });
  },
  table(ctx, w, top, pole, base) { // (a party table with its best cloth on)
    trestle(ctx, pole, base, GOLD);
    block(ctx, 0, top.y, w, top.h, TEAL, 4); box(ctx, 2.5, top.y + 2.5, w - 5, 3.4, CREAM);
    const many = Math.round(w / 11), each = (w - 5) / many;
    for (let n = 0; n < many; n++) shape(ctx, [[2.5 + n * each, top.y + 6], [2.5 + (n + 1) * each, top.y + 6], [2.5 + (n + .5) * each, top.y + 17, 2.5 + n * each, top.y + 6]], n % 2 ? PALE : GOLD, false);
    if (pole.h > 44) block(ctx, pole.x, pole.y + 11, pole.w, 8, TEAL, 2);
  },
  aunty(ctx, object, time) {
    tooter(ctx, object, time);
    const stool = object.parts[5];
    if (stool?.h > 34) star(ctx, stool.x + stool.w / 2, stool.y + stool.h / 2, 10, CREAM);
  },
};
export const countdown = { width: TILE, paint, props };
