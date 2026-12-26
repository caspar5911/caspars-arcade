// 🏁 The night race: the city shuts its streets and turns on every light it has. Eight little cars with great plans, a pit crew,
// a grandstand that can't hear itself, and a trishaw that keeps everybody safe.
import { block, box, dice, fade, oval, PROP, round, shape, stander, stroke, TILE, wash, words } from './scenekit.mjs';

const LIME = '#b8f53a', ELECTRIC = '#2f7dff', CYAN = '#5fe0ff', COAL = '#0d1326', NAVY = '#16244d', STEEL = '#8fa3d0', WHITE = '#f6faff', MAGENTA = '#f25fb4', GOLD = '#ffd84a';
const SKINS = ['#f4c49e', '#d99a68', '#a9714c', '#f8d6b4', '#8c5d40'];

function checks(ctx, x, y, w, h, size, one = WHITE, two = '#232c4a') { for (let b = 0; b * size < h - 1; b++) for (let a = 0; a * size < w - 1; a++) box(ctx, x + a * size, y + b * size, Math.min(size, w - a * size), Math.min(size, h - b * size), (a + b) % 2 ? one : two); }
/** A tower with a line of light round it, as they dress here for the race. */
function tower(ctx, x, w, top, low, color, line, roll, roof = 0) {
  if (roof === 1) shape(ctx, [[x, top + 1], [x + w, top - 30], [x + w, top + 1]], color, false);
  if (roof === 2) { box(ctx, x + w / 2 - 1.5, top - 42, 3, 42, STEEL); oval(ctx, x + w / 2, top - 42, 8, 8, `${line}55`); oval(ctx, x + w / 2, top - 42, 3.6, 3.6, line); }
  if (roof === 3) round(ctx, x + 7, top - 16, w - 14, 20, [10, 10, 0, 0], color, false);
  box(ctx, x, top, w, low - top, color);
  for (let y = top + 11; y < low - 8; y += 14) { const kind = roll(); for (let a = x + 8; a < x + w - 9; a += 12) if (roll() < .5) box(ctx, a, y, 8, 5, kind < .6 ? '#9fc4ff' : kind < .85 ? '#ffe9a0' : line); }
  if (line) stroke(ctx, roof === 1 ? [[x, low], [x, top], [x + w, top - 30], [x + w, low]] : [[x, low], [x, top], [x + w, top], [x + w, low]], line, 2.6);
}
function wheel(ctx, x, y, r, low) {
  for (const s of [-1, 1]) stroke(ctx, [[x, y], [x + s * r * .46, low]], STEEL, 8);
  oval(ctx, x, y, r * 1.12, r * 1.12, '#5fe0ff1c');
  for (let n = 0; n < 14; n++) { const a = n * Math.PI / 14; stroke(ctx, [[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], '#6f9fee', 1.6); }
  for (const [far, color, wide] of [[1, LIME, 5], [.9, CYAN, 3], [.4, ELECTRIC, 3]]) { ctx.lineWidth = wide; ctx.strokeStyle = color; oval(ctx, x, y, r * far, r * far, 'transparent', true); }
  for (let n = 0; n < 28; n++) { const a = n * Math.PI / 14; round(ctx, x + Math.cos(a) * r * 1.06 - 7, y + Math.sin(a) * r * 1.06 - 5, 14, 11, 5, n % 2 ? WHITE : '#a9d4ff', false); }
  oval(ctx, x, y, 12, 12, LIME); oval(ctx, x, y, 6, 6, WHITE);
}
/** A floodlight on its mast: night is for other people. */
function flood(ctx, x, top, low, lean) {
  shape(ctx, [[x - 26, top + 10], [x + 26, top + 10], [x + lean + 130, low], [x + lean - 90, low]], '#e6f6ff1f', false); shape(ctx, [[x - 16, top + 10], [x + 16, top + 10], [x + lean + 66, low], [x + lean - 44, low]], '#e6f6ff24', false);
  stroke(ctx, [[x, top], [x, low]], STEEL, 5); for (let y = top + 34; y < low; y += 22) stroke(ctx, [[x - 6, y], [x + 6, y + 9]], STEEL, 2);
  oval(ctx, x, top + 4, 62, 34, '#eaf8ff33'); round(ctx, x - 37, top - 14, 74, 32, 5, '#3a4f8c', false);
  for (let n = 0; n < 8; n++) oval(ctx, x - 26 + n % 4 * 17.5, top - 5 + (n > 3 ? 14 : 0), 6.4, 5.8, '#fbffe6');
}
function person(ctx, x, y, s, suit, skin, { helmet = '', left = [-16, -26], right = [16, -26], trim = WHITE } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const a of [-1, 1]) stroke(ctx, [[a * 4, -20], [a * 6, -2]], suit, 7.5);
  round(ctx, -10, -43, 20, 27, 6, suit, false); box(ctx, -10, -33, 20, 4, trim);
  for (const [a, c] of [[-1, left], [1, right]]) { stroke(ctx, [[a * 8, -39], [(a * 8 + c[0]) / 2 + a * 3, (-39 + c[1]) / 2 + 3, ...c]], suit, 5.4); oval(ctx, c[0], c[1], 3.2, 3.2, trim); }
  if (helmet) { oval(ctx, 0, -53, 12, 12, helmet); round(ctx, -4, -58, 16, 9, 4, '#24305c', false); box(ctx, -10, -62, 18, 3, trim); }
  else { oval(ctx, 0, -53, 10, 10.5, '#3b2c40'); oval(ctx, 0, -51, 8.4, 8, skin); for (const a of [-3, 3]) oval(ctx, a, -52, 1.3, 1.6, '#24203a'); stroke(ctx, [[-3, -47.5], [0, -45, 3, -47.5]], '#8a3a4a', 1.6); }
  ctx.restore();
}
function tyre(ctx, x, y, r, line = LIME) { oval(ctx, x, y, r, r, '#1c2440'); oval(ctx, x, y, r * .8, r * .8, line); oval(ctx, x, y, r * .7, r * .7, '#2c3760'); oval(ctx, x, y, r * .5, r * .5, '#dfe8ff'); for (let n = 0; n < 5; n++) { const a = n * 1.257; oval(ctx, x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, r * .1, r * .1, '#5a6a9c'); } oval(ctx, x, y, r * .13, r * .13, '#5a6a9c'); }
/** A racing car, about a hundred long, that looks where it's going. */
function racer(ctx, x, y, s, color, pale, number, driver) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [b, far, c] of [[-34, 104, pale], [-22, 140, color], [-10, 92, WHITE]]) shape(ctx, [[-52, b - 3], [-52, b + 3], [-52 - far, b]], `${c}77`, false); // (whoosh)
  oval(ctx, 2, 1, 60, 5, '#0a102266');
  box(ctx, -51, -46, 5, 22, '#3a4570'); round(ctx, -62, -54, 28, 9, 4, pale, false); round(ctx, -64, -56, 5, 18, 2, color, false); // (the wing)
  driver(ctx);
  shape(ctx, [[-54, -10], [-58, -36, -34, -36], [-18, -36, -14, -28], [16, -28], [40, -28, 56, -13], [60, -5, 50, -4], [-48, -4]], color, false);
  shape(ctx, [[-46, -8], [10, -12, 52, -8], [50, -4], [-46, -4]], pale, false); shape(ctx, [[-14, -28], [16, -28], [10, -21, -8, -21]], '#24305c', false);
  round(ctx, 44, -7, 22, 6, 3, pale, false);
  oval(ctx, -4, -14, 9.5, 9.5, WHITE); words(ctx, String(number), -4, -9, 14, '#24305c', { weight: 950, most: 15 });
  oval(ctx, 35, -18, 6.4, 7, WHITE); oval(ctx, 37.5, -17.5, 3, 3.8, '#24305c'); stroke(ctx, [[42, -9.500], [47, -8, 51, -11.500]], '#24305c', 2); // (a friendly face)
  tyre(ctx, -34, -13, 15); tyre(ctx, 26, -11, 12);
  ctx.restore();
}
const helmet = (color, trim, more) => ctx => { oval(ctx, 0, -38, 14, 14, color); box(ctx, -12, -49, 20, 4, trim); round(ctx, 0, -43, 15, 10, 4, '#24305c', false); box(ctx, 4, -41, 7, 2.4, CYAN); more?.(ctx); };
const DRIVERS = [
  helmet(WHITE, MAGENTA, ctx => { for (const a of [-8, 5]) shape(ctx, [[a - 6, -48], [a, -62], [a + 6, -49]], WHITE, false); stroke(ctx, [[-14, -26], [-34, -34, -30, -54]], WHITE, 5); }), // (a cat)
  helmet('#a8d85a', GOLD, ctx => { for (let n = 0; n < 7; n++) { const a = -3 + n * .44; shape(ctx, [[Math.cos(a - .2) * 13, -38 + Math.sin(a - .2) * 13], [Math.cos(a) * 21, -38 + Math.sin(a) * 21], [Math.cos(a + .2) * 13, -38 + Math.sin(a + .2) * 13]], '#a8d85a', false); } }), // (durian, extra safe)
  ctx => { oval(ctx, 0, -38, 12, 12, '#b9a3cf'); for (let n = 0; n < 5; n++) oval(ctx, -10 + n * 5, -48 + Math.abs(n - 2) * 2, 5, 5, MAGENTA); oval(ctx, 2, -36, 9.500, 9, SKINS[1]); for (const a of [0, 7]) { ctx.lineWidth = 1.6; ctx.strokeStyle = '#24305c'; oval(ctx, a, -37, 3.6, 3.6, '#ffffffaa', true); } }, // (curlers: she came straight from home)
  helmet(ELECTRIC, WHITE, ctx => stroke(ctx, [[-8, -34], [-30, -40, -48, -32], [-58, -28, -66, -36]], LIME, 6)), // (with a scarf)
  ctx => { oval(ctx, 0, -38, 12, 12, '#c98f64'); for (const a of [-9, 8]) oval(ctx, a, -49, 5, 5, '#c98f64'); oval(ctx, 4, -34, 7, 5.500, '#f3dcc0'); oval(ctx, 6, -36, 2.4, 2, '#24203a'); for (const a of [-2, 7]) oval(ctx, a, -41, 1.6, 2, '#24203a'); }, // (a teddy; nobody asked)
  helmet(MAGENTA, GOLD), helmet('#ffd84a', ELECTRIC, ctx => { round(ctx, -22, -66, 40, 5, 2, WHITE, false); box(ctx, -3, -62, 3, 12, STEEL); }), // (a propeller)
];
function grandstand(ctx, x, w, roll) {
  const low = 470;
  stroke(ctx, [[x + 20, 262], [x + 20, low]], STEEL, 6); stroke(ctx, [[x + w - 20, 262], [x + w - 20, low]], STEEL, 6);
  box(ctx, x, 300, w, low - 300, '#24366e');
  for (let row = 0; row < 6; row++) { // (everybody's here)
    const y = 304 + row * 28; box(ctx, x, y + 18, w, 10, row % 2 ? '#3f5ca6' : '#36509a');
    for (let a = x + 15; a < x + w - 8; a += 21) { const at = a + roll(-3, 3), shirt = [LIME, CYAN, WHITE, '#8fb0ff', '#f7a8d4', '#ffe58a'][Math.floor(roll(0, 6))], up = roll() < .36;
      if (up) for (const s of [-1, 1]) stroke(ctx, [[at + s * 6, y + 12], [at + s * 9, y - 7]], shirt, 3.4);
      round(ctx, at - 8, y + 7, 16, 14, 5, shirt, false); oval(ctx, at, y, 6, 6.500, SKINS[Math.floor(roll(0, 5))]); shape(ctx, [[at - 6.5, y], [at - 6, y - 8, at, y - 8], [at + 6, y - 8, at + 6.5, y], [at, y - 4]], ['#3b2c40', '#6a4a56', '#cfd6ea'][Math.floor(roll(0, 3))], false); }
  }
  shape(ctx, [[x - 26, 280], [x + 10, 238], [x + w + 26, 226], [x + w + 14, 272]], '#dfe8ff', false); shape(ctx, [[x - 26, 280], [x + w + 14, 272], [x + w + 14, 280], [x - 26, 289]], LIME, false);
  for (let n = 0; n < 6; n++) { const a = x + 18 + n * (w - 30) / 5, y = 237 - n * 2; stroke(ctx, [[a, y], [a, y - 50]], STEEL, 3); const color = [LIME, WHITE, CYAN, MAGENTA, GOLD, LIME][n]; shape(ctx, [[a, y - 50], [a + 15, y - 58, a + 32, y - 47], [a + 31, y - 28], [a + 15, y - 37, a, y - 29]], color, false); if (n % 2) for (let k = 0; k < 4; k++) box(ctx, a + 4 + k * 6, y - 49 + (k % 2) * 7, 6, 7, '#24305c'); }
  round(ctx, x + w / 2 - 96, 300, 192, 26, 5, COAL, false); words(ctx, 'FASTER! (please)', x + w / 2, 319, 18, LIME, { weight: 950, most: 176 });
}
/** The pits: four tyres, one car, and somebody who is holding the kopi. */
function pits(ctx) {
  box(ctx, 690, 292, 384, 180, '#2a3d78'); box(ctx, 680, 276, 404, 24, '#dfe8ff'); checks(ctx, 684, 300, 396, 14, 14);
  for (let n = 0; n < 2; n++) { const x = 706 + n * 184; box(ctx, x, 326, 170, 146, '#7fb4ff'); box(ctx, x, 326, 170, 60, '#a9d0ff'); for (let k = 0; k < 4; k++) box(ctx, x + 8 + k * 41, 334, 32, 7, '#f6ffe0'); round(ctx, x + 10, 350, 46, 36, 3, NAVY, false); stroke(ctx, [[x + 15, 376], [x + 24, 362], [x + 32, 372], [x + 41, 358], [x + 50, 366]], LIME, 2.6); }
  words(ctx, 'PIT LANE', 882, 295, 19, NAVY, { weight: 950 });
  racer(ctx, 792, 468, .92, CYAN, WHITE, 8, helmet(WHITE, LIME));
  person(ctx, 722, 474, 1.06, LIME, SKINS[0], { helmet: LIME, left: [-14, -20], right: [20, -20] }); person(ctx, 868, 474, 1.06, LIME, SKINS[0], { helmet: LIME, left: [-20, -18], right: [14, -24] });
  person(ctx, 926, 474, 1.12, LIME, SKINS[2], { left: [-20, -60], right: [20, -60] }); tyre(ctx, 926, 390, 19);
  for (let n = 0; n < 3; n++) round(ctx, 966, 456 - n * 17, 42, 16, 7, n % 2 ? '#3a4570' : '#2c3760', false);
  person(ctx, 1040, 474, 1.12, WHITE, SKINS[1], { trim: LIME, left: [-20, -38], right: [17, -24] }); round(ctx, 1012, 420, 14, 17, 3, '#c98f5a', false); box(ctx, 1012, 420, 14, 4, WHITE); stroke(ctx, [[1019, 420], [1019, 408]], '#e9ddcf', 2); // (extra thick, no sugar)
  round(ctx, 1052, 330, 18, 60, 5, COAL, false);
}
function gantry(ctx) {
  for (const x of [1106, 1318]) { stroke(ctx, [[x, 206], [x, 498]], STEEL, 10); for (let y = 224; y < 490; y += 26) stroke(ctx, [[x - 5, y], [x + 5, y + 13]], '#5f75ae', 3); }
  round(ctx, 1092, 178, 240, 64, 8, COAL, false); checks(ctx, 1098, 184, 228, 14, 14); checks(ctx, 1098, 222, 228, 14, 14); words(ctx, 'START', 1150, 218, 23, LIME, { weight: 950 }); words(ctx, '(& finish)', 1252, 216, 17, WHITE, { most: 100 });
  for (let n = 0; n < 5; n++) { round(ctx, 1136 + n * 32, 250, 24, 38, 6, COAL, false); oval(ctx, 1148 + n * 32, 269, 13, 13, `${LIME}44`); oval(ctx, 1148 + n * 32, 269, 8, 8, LIME); }
}
function theatre(ctx, x, w, h, low) { // (two halls with spikes)
  shape(ctx, [[x, low], [x + w * .06, low - h * 1.2, x + w / 2, low - h], [x + w * .94, low - h * 1.2, x + w, low]], '#3f63b8', false);
  for (let row = 0; row < 5; row++) for (let n = 0; n < 9; n++) { const y = low - 4 - row * h * .18, half = w * (.45 - row * .055), a = x + w / 2 - half + n * half / 4.5; shape(ctx, [[a, y], [a + half / 9, y - h * .17], [a + half / 4.5, y]], (n + row) % 2 ? '#a9d4ff' : LIME, false); }
}
function bridge(ctx) { // (the old iron bridge, dressed for the evening)
  const low = 470;
  box(ctx, 1560, 430, 366, 16, '#dfe8ff'); box(ctx, 1560, 446, 366, 5, ELECTRIC);
  stroke(ctx, [[1566, 430], [1630, 300, 1743, 300], [1856, 300, 1920, 430]], WHITE, 9); stroke(ctx, [[1566, 430], [1630, 312, 1743, 312], [1856, 312, 1920, 430]], CYAN, 3);
  for (let n = 1; n < 12; n++) { const t = n / 12, x = 1566 + 354 * t, y = 430 - 254 * t * (1 - t) * 2.02; stroke(ctx, [[x, y], [x, 430]], '#a9c4ff', 3); }
  for (const x of [1572, 1908]) box(ctx, x - 9, 446, 18, low - 446 + 20, '#a9c4ff');
  for (const [x, top, skin] of [[1640, LIME, 1], [1672, '#f7a8d4', 3], [1700, '#ffe58a', 4], [1776, CYAN, 0], [1806, WHITE, 2], [1850, LIME, 3]]) person(ctx, x, 432, .82, top, SKINS[skin], { left: [-15, -58], right: [15, x % 4 ? -58 : -30] });
}
/** The safety car. It has a bell. */
function trishaw(ctx, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1.12, 1.12);
  person(ctx, -22, -14, 1, WHITE, SKINS[1], { trim: LIME, left: [2, -30], right: [18, -30] });
  round(ctx, 14, -46, 46, 30, 8, LIME, false); shape(ctx, [[10, -78], [36, -92, 64, -78], [62, -70], [12, -70]], LIME, false); for (const a of [15, 59]) stroke(ctx, [[a, -72], [a, -42]], WHITE, 3);
  oval(ctx, 37, -56, 8.500, 9, SKINS[3]); shape(ctx, [[28, -56], [28, -68, 37, -67], [46, -68, 46, -56], [37, -62]], '#cfd6ea', false); round(ctx, 27, -47, 20, 14, 5, MAGENTA, false);
  oval(ctx, 37, -92, 13, 9, '#ffd84a55'); round(ctx, 31, -96, 12, 8, 4, GOLD, false);
  words(ctx, 'SAFETY', 37.5, -74, 11.5, NAVY, { weight: 950, most: 42 });
  for (const [a, r] of [[-30, 17], [24, 14], [52, 14]]) { ctx.lineWidth = 3.4; ctx.strokeStyle = '#dfe8ff'; oval(ctx, a, -r, r, r, '#2c376088', true); for (let n = 0; n < 4; n++) { const b = n * .785; stroke(ctx, [[a - Math.cos(b) * r, -r - Math.sin(b) * r], [a + Math.cos(b) * r, -r + Math.sin(b) * r]], '#a9c4ff', 1.2); } }
  stroke(ctx, [[-30, -17], [-14, -20], [14, -20]], STEEL, 4); ctx.restore();
}
function paint(ctx, width, height, bleed) {
  const roll = dice(610);
  fade(ctx, 0, -bleed, width, bleed + 470, '#04060f', '#0a1230', '#14307c', '#2f7dff');
  for (let n = 0; n < 60; n++) oval(ctx, roll(0, width), roll(-bleed, 170), 1.3, 1.3, '#dfeaff');
  for (let x = 0; x < width; x += 60) box(ctx, x, 330 - (x * 7 % 110), 58, 150 + (x * 7 % 110), '#1c3f94'); // (far away)
  for (let n = 0; n < 200; n++) box(ctx, roll(0, width), roll(300, 466), 5, 4, n % 4 ? '#7fa8f0' : '#ffe9a0');
  for (const [x, w, top, line, roof] of [[-30, 62, 236, LIME, 0], [40, 66, 168, CYAN, 2], [116, 54, 214, '', 3], [176, 74, 130, LIME, 1], [262, 58, 196, CYAN, 0], [330, 60, 250, '', 0], [636, 56, 176, CYAN, 3], [700, 70, 118, LIME, 2], [780, 58, 190, '', 1], [846, 72, 146, CYAN, 0], [926, 60, 204, LIME, 3], [994, 66, 156, '', 2], [1128, 58, 318, CYAN, 3], [1196, 48, 346, '', 0], [1254, 54, 306, LIME, 1], [1360, 62, 158, LIME, 1], [1430, 72, 110, CYAN, 2], [1510, 56, 182, '', 3], [1574, 60, 220, LIME, 0], [1850, 40, 262, '', 0], [1890, 62, 236, LIME, 0]]) tower(ctx, x, w, top, 474, x % 4 ? '#1a2f6c' : '#213a80', line, roll, roof);
  wheel(ctx, 1742, 236, 116, 440);
  for (const [x, a] of [[1448, -160], [1476, 60], [724, 120], [752, -90]]) shape(ctx, [[x - 3, 110], [x + a - 26, -bleed], [x + a + 26, -bleed], [x + 3, 110]], '#b8f53a22', false);
  theatre(ctx, 1352, 116, 80, 474); theatre(ctx, 1476, 90, 64, 474);
  box(ctx, 0, 470, width, 40, '#1b2c5e');
  grandstand(ctx, 300, 330, roll); pits(ctx); gantry(ctx); bridge(ctx);
  // ---- palms and a stall that is open all night
  for (const [x, top] of [[34, 352], [262, 366], [1348, 372]]) { stroke(ctx, [[x, 478], [x + 6, 420, x, top]], '#6f86c4', 6); for (let n = 0; n < 7; n++) { const a = -Math.PI + n * Math.PI / 6; stroke(ctx, [[x, top], [x + Math.cos(a) * 22, top - 18 + Math.sin(a) * 12, x + Math.cos(a) * 42, top + 12 + Math.sin(a) * 18]], n % 2 ? '#7fd06a' : '#a4e25c', 6); } }
  box(ctx, 78, 396, 150, 78, '#dfe8ff'); for (let n = 0; n < 8; n++) round(ctx, 70 + n * 21, 372, 21, 32, [0, 0, 10, 10], n % 2 ? WHITE : LIME, false); round(ctx, 90, 342, 126, 28, 5, COAL, false); words(ctx, 'FAST NOODLES', 153, 361, 15, LIME, { weight: 950, most: 114 }); person(ctx, 128, 470, 1.02, WHITE, SKINS[3], { trim: CYAN, right: [24, -44] }); oval(ctx, 178, 428, 24, 7, '#3a4570'); for (const a of [-10, 0, 10]) stroke(ctx, [[178 + a, 420], [183 + a, 408, 176 + a, 398]], '#ffffff99', 3); box(ctx, 74, 438, 158, 38, '#8fb0ff'); checks(ctx, 74, 438, 158, 12, 12);
  for (const [x, top, lean] of [[262, 104, 60], [658, 96, -40], [1078, 88, 40], [1560, 92, -50]]) flood(ctx, x, top, 474, lean);
  // ---- the barrier, and tyres where the road turns
  for (let n = 0; n < 16; n++) { const x = n * 120; box(ctx, x, 478, 118, 30, ['#dfe8ff', LIME, '#dfe8ff', ELECTRIC][n % 4]); if (n % 2 === 0) checks(ctx, x, 478, 118, 30, 10); else for (let k = 0; k < 3; k++) shape(ctx, [[x + 22 + k * 26, 484], [x + 38 + k * 26, 493], [x + 22 + k * 26, 502], [x + 28 + k * 26, 493]], n % 4 === 1 ? '#24305c' : WHITE, false); }
  for (const x0 of [0, 634, 1336]) for (let row = 0; row < 3; row++) for (let n = 0; n < 5 - row; n++) { const x = x0 + n * 25 + row * 12.5 + 4, y = 498 - row * 15; oval(ctx, x + 12, y, 13, 9, '#2c3760'); oval(ctx, x + 12, y - 2, 11, 6.500, (n + row) % 2 ? WHITE : LIME); oval(ctx, x + 12, y - 2, 6, 3.400, '#2c3760'); }
  // ---- the road
  for (let x = 0; x < width; x += 40) box(ctx, x, 508, 40, 9, x % 80 ? WHITE : LIME);
  fade(ctx, 0, 517, width, 92, '#34467c', '#22305e'); for (let n = 0; n < 90; n++) box(ctx, roll(0, width - 130), roll(522, 600), roll(30, 130), 2, ['#5fe0ff66', '#b8f53a55', '#ffffff44'][n % 3]);
  for (let x = 24; x < width; x += 96) box(ctx, x, 560, 48, 4, '#dfe8ffaa');
  [[150, 552, ELECTRIC, '#bcd6ff', 1], [398, 596, LIME, WHITE, 22], [604, 550, MAGENTA, '#ffd0ea', 7], [858, 594, '#a67cff', '#e2d4ff', 88], [1086, 552, GOLD, WHITE, 5], [1330, 594, CYAN, WHITE, 3], [1536, 550, LIME, '#24305c', 11]].forEach(([x, y, color, pale, number], n) => racer(ctx, x, y, 1, color, pale, number, DRIVERS[n]));
  trishaw(ctx, 1790, 590);
  wash(ctx, width, height, bleed, { veil: 'rgba(158,184,232,.36)', floor: '#141c38', edge: '#060a18' });
}

const marshal = stander({ // (the marshal: ear muffs, whistle, no mercy)
  shirt: '#ff8a2a', pants: '#24428f', hair: '#33283c', skin: '#b57a50', handle: WHITE, stool: '#2f7dff',
  chest(ctx, cx, y, w, unit) {
    for (const s of [-1, 1]) box(ctx, cx + s * w * .26 - 2.5, y + 3, 5, 33 * unit, LIME);
    box(ctx, cx - w / 2 + 3, y + 23 * unit, w - 6, 5 * unit, LIME);
    stroke(ctx, [[cx - 6, y + 4], [cx, y + 15 * unit, cx + 6, y + 4]], WHITE, 1.6); oval(ctx, cx, y + 11 * unit, 2.6, 2.6, GOLD);
  },
  hat(ctx, cx, y, w, unit) {
    round(ctx, cx - w * .4, y + 1.5, w * .8, 9 * unit, [6, 6, 0, 0], LIME, false); round(ctx, cx - w / 2 + 1, y + 8.5 * unit, w * .7, 3 * unit, 1, '#6fae12', false);
    for (const s of [-1, 1]) round(ctx, cx + s * (w / 2 - 3.5) - 2.8, y + 13 * unit, 5.6, 11 * unit, 2.6, '#2f7dff', false);
  },
  tool(ctx, { x, y, w, h }) { // (that flag)
    block(ctx, x, y, w, h, WHITE, 2);
    const a = (w - 5) / 4, b = (h - 5) / 3;
    for (let n = 0; n < 12; n++) if ((n % 4 + Math.floor(n / 4)) % 2) box(ctx, x + 2.5 + n % 4 * a, y + 2.5 + Math.floor(n / 4) * b, a, b, '#1a2036');
  },
});
const props = {
  mount: '#c4d0ea',
  fan(ctx, w, y, h, time) { // (a fat racing tyre, turning)
    block(ctx, 0, y, w, h, LIME, 15); round(ctx, 4.8, y + 4.8, w - 9.6, h - 9.6, 11, '#4a5478', false);
    const cx = h * .43, cy = y + h / 2, r = h / 2 - 2.5;
    for (let n = 0; n < 4; n++) { const t = (n / 4 + time * .9) % 1, b = y + 6 + t * (h - 19); for (const a of [.61, .77]) shape(ctx, [[w * a, b], [w * (a + .065), b + 3], [w * (a + .13), b], [w * (a + .13), b + 4], [w * (a + .065), b + 7], [w * a, b + 4]], '#12182c', false); }
    oval(ctx, cx, cy, r * .9, r, PROP); oval(ctx, cx, cy, r * .82, r * .92, LIME); oval(ctx, cx, cy, r * .72, r * .81, '#1a2036'); oval(ctx, cx, cy, r * .56, r * .64, '#f2f6ff');
    for (let n = 0; n < 5; n++) { const a = time * 5 + n * 1.2566; stroke(ctx, [[cx, cy], [cx + Math.cos(a) * r * .5, cy + Math.sin(a) * r * .57]], '#2f7dff', 4.4); }
    oval(ctx, cx, cy, 4.4, 4.8, PROP); oval(ctx, cx, cy, 2.6, 2.8, GOLD);
  },
  lamp(ctx, w, y, h, time) { // (floodlights; bring sunglasses)
    shape(ctx, [[w * .06, y + h - 2], [w * .94, y + h - 2], [w * 1.06, y + h + 34], [w * -.06, y + h + 34]], '#f4ffc02e', false);
    block(ctx, 0, y, w, h, '#2f5fe0', 5);
    const many = Math.max(3, Math.round(w / 21)), wide = (w - 8) / many, on = Math.floor(time * 3) % many;
    for (let n = 0; n < many; n++) { round(ctx, 4 + n * wide + 1, y + 6, wide - 2, h - 11, 6, PROP, false); round(ctx, 4 + n * wide + 2.6, y + 7.6, wide - 5.2, h - 14.2, 4.600, n === on ? '#ffffff' : '#fbffb8', false); box(ctx, 4 + n * wide + 5, y + h / 2, wide - 10, 1.6, LIME); }
    box(ctx, 5, y + 2.8, w - 10, 2, CYAN);
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, LIME, 5); round(ctx, 5, y + 5, w - 10, h - 10, 2, COAL, false);
    words(ctx, 'PIT STOP', w / 2, y + 20, 14, LIME, { most: w - 15, weight: 950 });
    const many = Math.round((w - 14) / 6), wide = (w - 14) / many; words(ctx, 'toilet: next lap', w / 2, y + 30, 8, WHITE, { most: w - 16 });
    for (let n = 0; n < many; n += 2) box(ctx, 7 + n * wide, y + 32.500, wide, 2.200, WHITE);
  },
  table(ctx, w, top, pole, base) { // (a pile of tyres with a board on top)
    const rows = Math.max(1, Math.min(9, Math.round(pole.h / 14))), tall = pole.h / rows;
    for (let n = 0; n < rows; n++) { block(ctx, pole.x, pole.y + n * tall, pole.w, tall, n % 2 ? WHITE : LIME, 5); box(ctx, pole.x + 2.5, pole.y + (n + .5) * tall - 1.2, pole.w - 5, 2.4, '#46506e'); }
    block(ctx, base.x, base.y, base.w, base.h, WHITE, 5); box(ctx, base.x + 5, base.y + base.h / 2 - 1, base.w - 10, 2, '#46506e');
    block(ctx, 0, top.y, w, top.h, WHITE, 3);
    const many = Math.max(4, Math.round((w - 6) / 6)), wide = (w - 6) / many;
    for (let n = 0; n < many; n++) box(ctx, 3 + n * wide, top.y + (n % 2 ? 3 : 8.500), wide, 5.500, '#1a2036');
  },
  aunty(ctx, object, time) {
    marshal(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 24) return;
    const wide = (stool.w - 5) / 6; for (let n = 0; n < 12; n++) box(ctx, stool.x + 2.5 + n % 6 * wide, stool.y + 2.5 + (n > 5 ? 6 : 0), wide, 6, (n + (n > 5 ? 1 : 0)) % 2 ? WHITE : '#1a2036');
    if (stool.h > 58) for (const b of [24, 36]) shape(ctx, [[stool.x + 8, stool.y + b + 10], [stool.x + stool.w / 2, stool.y + b], [stool.x + stool.w - 8, stool.y + b + 10], [stool.x + stool.w - 8, stool.y + b + 16], [stool.x + stool.w / 2, stool.y + b + 6], [stool.x + 8, stool.y + b + 16]], LIME, false);
  },
};

export const nightrace = { width: TILE, paint, props };
