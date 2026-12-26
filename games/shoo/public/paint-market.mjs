// 🐟 The wet market, half past seven: cool light through the glass roof, a wet floor, and everybody who knows where the best
// tofu is. One fish is much too long for its bag, and a cat with glasses thinks twenty-eight dollars is a lot.
import { box, dice, eye, fade, oval, round, shape, stroke, wash, words } from './scenekit.mjs';

const AQUA = '#a5dbd6', SEA = '#6fb2cb', SALMON = '#f49c8c', LEAF = '#86c57c', DEEP = '#559f6c', BUTTER = '#ffe08c', CREAM = '#fffaec', STEEL = '#b9cfd6', INKY = '#5b6076', WOOD = '#d5a878', DARKWOOD = '#b98a60', LILAC = '#bba9e2', PINK = '#f7afc3', ICE = '#e3f5fb';
const SKINS = ['#f9d3b0', '#ecbb8f', '#cf9a6c', '#a8704c', '#8f5c3e'], DARK = '#574a5a', BROWN = '#765548', GREY = '#dedbe2';

/** Somebody at the market, feet at (x, y), 98 high at size 1. `left` and `right`: where the hands are. `more` comes on top. */
function folk(ctx, x, y, s, { skin = 0, hair = DARK, kind = 'short', shirt = SEA, pants = '#8391b5', left = [-21, -32], right = [21, -32], apron, skirt, wow, shut, gaze = 0 }, more, behind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const tone = SKINS[skin];
  behind?.(ctx);
  for (const a of [-7, 7]) { round(ctx, a - 5, -32, 10, 30, 4, skirt ? tone : pants, false); oval(ctx, a + 1, -2, 8, 4, INKY); }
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
const cap = (ctx, color) => { shape(ctx, [[-16, -83], [-16, -98, 0, -98], [16, -98, 16, -83]], color, false); round(ctx, -4, -87, 26, 5, 2.5, color, false); };
const straw = ctx => { oval(ctx, 0, -86, 26, 6, '#f3dca0'); shape(ctx, [[-13, -87], [-12, -102, 0, -102], [12, -102, 13, -87]], '#f3dca0', false); box(ctx, -13, -90, 26, 4, SALMON); };
const glasses = ctx => { ctx.strokeStyle = INKY; ctx.lineWidth = 1.5; for (const a of [-5.5, 5.5]) oval(ctx, a, -76, 5, 5, '#ffffff44', true); };

/** A fish, nose to the right, 26 long at size 1. */
function fish(ctx, x, y, s, color, light, turn = 0, mood = '') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(s, s);
  shape(ctx, [[-7, 0], [-14, -6], [-11, 0], [-14, 6]], color, false);
  shape(ctx, [[-3, -4], [0, -9, 5, -5]], color, false);
  shape(ctx, [[12, 0], [6, -8, -4, -6], [-9, -1], [-9, 1], [-4, 6], [6, 8, 12, 0]], color, false);
  oval(ctx, 1, 2.6, 7, 2.4, light); if (s > 1.4) stroke(ctx, [[3.8, -4], [1.8, 0, 3.8, 3.6]], light, 1);
  if (mood === 'cool') { round(ctx, 3.6, -3.6, 7.6, 3.4, 1.4, INKY, false); stroke(ctx, [[4, -2.6], [-1, -3.4]], INKY, .8); } else { oval(ctx, 7, -1.5, 2, 2, '#fff'); oval(ctx, 7.4, -1.5, 1, 1.1, INKY); }
  ctx.restore();
}
function tag(ctx, x, y, text, w = 30) { stroke(ctx, [[x, y], [x, y + 16]], WOOD, 2.4); round(ctx, x - w / 2, y - 14, w, 18, 4, CREAM, false); words(ctx, text, x, y, 13, '#4f86a0', { most: w - 5, weight: 950 }); }
/** What every aunty brings: a bag on wheels. */
function wheeled(ctx, x, y, s, color, dots) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke(ctx, [[-13, -8], [-13, -62], [-24, -66]], '#8d9fb0', 3.4);
  round(ctx, -15, -46, 32, 40, 6, color, false); round(ctx, -17, -50, 36, 9, 4, dots, false); round(ctx, -8, -28, 18, 15, 3, dots, false);
  oval(ctx, -10, -5, 6, 6, INKY); oval(ctx, -10, -5, 2.4, 2.4, STEEL); round(ctx, 9, -6, 4, 6, 1, INKY, false);
  ctx.restore();
}
const scallops = (ctx, x, y, w, many, tall, one, two) => { const a = w / many; for (let n = 0; n < many; n++) shape(ctx, [[x + n * a, y], [x + n * a + a, y], [x + n * a + a, y + tall], [x + n * a + a / 2, y + tall * 1.55, x + n * a, y + tall]], n % 2 ? two : one, false); };
function tiles(ctx, x, y, w, h, base, line, size = 15) { box(ctx, x, y, w, h, base); for (let b = y + size; b < y + h; b += size) box(ctx, x, b, w, 1.5, line); for (let a = x + size; a < x + w; a += size) box(ctx, a, y, 1.5, h, line); }

function fishStall(ctx, x) {
  ctx.save(); ctx.translate(x, 0);
  round(ctx, 10, 296, 320, 200, 4, '#c0e4e2', false);
  for (let n = 0; n < 5; n++) box(ctx, 22, 330 + n * 24, 296, 2, '#d8efec');
  for (const a of [4, 326]) box(ctx, a, 270, 9, 240, STEEL);
  scallops(ctx, -10, 272, 360, 9, 24, '#83bfd4', CREAM); round(ctx, -14, 262, 368, 13, 6, SEA, false);
  // ---- its sign is a fish as well
  for (const a of [110, 246]) box(ctx, a, 244, 6, 20, STEEL);
  shape(ctx, [[74, 212], [22, 170], [40, 212], [22, 252]], SEA, false); shape(ctx, [[150, 172], [190, 144, 226, 176]], SEA, false);
  shape(ctx, [[60, 212], [112, 160, 190, 164], [276, 168, 318, 216], [272, 254, 186, 254], [108, 256, 60, 212]], '#83bfd4', false);
  shape(ctx, [[74, 216], [140, 262, 200, 250], [280, 246, 314, 218], [270, 238, 190, 238], [120, 240, 74, 216]], '#c5e6ef', false);
  words(ctx, 'FRESH FISH', 166, 221, 29, '#fffdf4', { most: 164, weight: 950 }); oval(ctx, 279, 204, 9, 9, '#fff'); oval(ctx, 281, 205, 4.5, 5, INKY);
  // ---- weighing
  box(ctx, 176, 290, 3, 28, INKY); oval(ctx, 177, 334, 19, 19, SALMON); oval(ctx, 177, 334, 14.5, 14.5, CREAM); stroke(ctx, [[177, 334], [185, 326]], INKY, 2.2); for (let n = 0; n < 8; n++) oval(ctx, 177 + Math.cos(n * .785) * 11, 334 + Math.sin(n * .785) * 11, 1.2, 1.2, INKY);
  stroke(ctx, [[150, 402], [177, 352], [204, 402]], '#94aab4', 1.8); fish(ctx, 178, 395, 1.9, '#f5b3a6', '#ffe5da'); shape(ctx, [[146, 401], [208, 401], [198, 414, 177, 414], [156, 414, 146, 401]], STEEL, false);
  folk(ctx, 104, 502, 1.12, { shirt: '#fff', apron: SEA, skin: 1, kind: 'short', right: [40, -84], left: [-26, -44], gaze: 2 }, c => cap(c, SEA));
  // ---- wrapping
  folk(ctx, 262, 493, 1.1, { shirt: PINK, apron: '#8cc7bd', skin: 3, kind: 'curls', left: [-17, -52], right: [19, -54], shut: true });
  fish(ctx, 262, 447, 2.5, '#74b4cc', '#e1f3f7', -.12); shape(ctx, [[246, 435], [279, 431], [276, 462], [248, 464]], '#fff0c9', false); for (const a of [253, 264]) stroke(ctx, [[a, 438], [a + 4, 458]], '#e3d3ac', 2);
  // ---- the ice
  shape(ctx, [[8, 440], [332, 440], [348, 494], [-8, 494]], ICE, false);
  const roll = dice(12);
  for (let n = 0; n < 32; n++) { const b = roll(442, 488); round(ctx, roll(8, 322), b, roll(8, 15), roll(5, 9), 2.5, n % 3 ? '#ffffff' : '#c3e6f2', false); }
  [['#f5a99c', '#ffe2d8'], ['#86bfd6', '#e6f5f9'], ['#f7d98a', '#fff6d6'], ['#8fb6d8', '#e6f1f9'], ['#f5a99c', '#ffe2d8'], ['#9ad0bf', '#e8f7f1'], ['#86bfd6', '#e6f5f9']].forEach(([a, b], n) => fish(ctx, 30 + n * 42, 451 + n % 2 * 2, 1.35, a, b, -.2));
  [['#8fb6d8', '#e6f1f9'], ['#f7d98a', '#fff6d6'], ['#f5a99c', '#ffe2d8'], ['#9ad0bf', '#e8f7f1'], ['#86bfd6', '#e6f5f9']].forEach(([a, b], n) => fish(ctx, 32 + n * 54, 477, 1.85, a, b, -.16, n === 2 ? 'cool' : '')); // (one of them is on holiday)
  for (const [a, b, c] of [[288, 482, -1], [298, 486, -.3], [310, 487, .3], [321, 482, 1]]) stroke(ctx, [[305 + c * 6, 468], [a, b - 8, a + c * 7, b]], LILAC, 6); // (and somebody holds on to the price)
  oval(ctx, 305, 458, 15, 16, LILAC); for (const a of [-5, 5]) oval(ctx, 305 + a, 460, 1.8, 2.4, INKY); stroke(ctx, [[301, 465], [305, 468, 309, 465]], INKY, 1.6);
  tag(ctx, 60, 436, '$8'); tag(ctx, 222, 436, '$12', 34); tag(ctx, 326, 440, '$9'); stroke(ctx, [[315, 470], [330, 466, 327, 452]], LILAC, 5);
  tiles(ctx, -8, 494, 356, 36, '#b9e1dc', '#dff3f0', 18); box(ctx, -8, 492, 356, 5, '#8cc7cc');
  ctx.restore();
}
function prawn(ctx, x, y, s, turn = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(s, s);
  for (const [a, b, r] of [[-9, 6, 3.4], [-6, 1, 4.6], [0, -2, 5.4], [7, 0, 5.4]]) oval(ctx, a, b, r, r, '#f6a898');
  shape(ctx, [[-9, 6], [-16, 7], [-12, 13]], '#f6a898', false); for (const a of [-4, 1, 6]) stroke(ctx, [[a, 3], [a - 1, 8]], '#f6a898', 1.6);
  stroke(ctx, [[11, -2], [20, -10, 26, -6]], '#f6a898', 1.2); stroke(ctx, [[11, -1], [20, -4, 25, 1]], '#f6a898', 1.2); oval(ctx, 9, -2, 1.4, 1.6, INKY);
  ctx.restore();
}
function prawnTanks(ctx, x) {
  ctx.save(); ctx.translate(x, 0);
  for (const a of [0, 114]) box(ctx, a, 292, 7, 232, STEEL);
  shape(ctx, [[-14, 300], [134, 272], [136, 286], [-12, 314]], '#8cc7bd', false); for (let n = 0; n < 9; n++) stroke(ctx, [[-6 + n * 17, 299 - n * 3.2], [-5 + n * 17, 310 - n * 3.2]], '#b7e0d6', 3);
  round(ctx, 1, 316, 100, 32, 7, '#5f8f9c', false); words(ctx, 'PRAWNS', 51, 339, 20, '#fff3dc', { most: 88, weight: 950 });
  for (const [y, h] of [[358, 60], [428, 62]]) {
    round(ctx, 4, y, 113, h, 5, '#d9f1f3', false); fade(ctx, 7, y + 12, 107, h - 15, '#a4dcdf', '#7fc6d0');
    for (const [a, b, r] of [[22, 40, 3], [25, 28, 2.4], [21, 18, 2], [98, 44, 3], [101, 32, 2.4], [97, 22, 2]]) oval(ctx, a, y + b, r, r, '#e8fafa'); box(ctx, 10, y + 6, 5, h - 14, '#ffffff80');
  }
  prawn(ctx, 44, 392, 1); prawn(ctx, 82, 404, .9, .3); prawn(ctx, 64, 380, .75, -.3); prawn(ctx, 38, 472, 1, .2); prawn(ctx, 88, 460, 1.05, -.7); prawn(ctx, 62, 482, .8);
  round(ctx, 2, 492, 117, 34, 4, '#8fb9de', false); for (let n = 0; n < 6; n++) round(ctx, 10 + n * 18, 500, 11, 18, 3, '#b4d2ec', false);
  ctx.restore();
}
function coconuts(ctx, x) { // (x: its umbrella)
  stroke(ctx, [[x - 14, 500], [x - 14, 290]], CREAM, 6);
  const r = 84, X = x - 14; for (let n = 0; n < 6; n++) { const a = X - r + n * r / 3, b = a + r / 3, low = c => 322 - (1 - ((c - X) / r) ** 2) * 14; shape(ctx, [[X, 252], [X + (a - X) * .82, 262, a, low(a)], [(a + b) / 2, low((a + b) / 2) + 11, b, low(b)], [X + (b - X) * .82, 262, X, 252]], n % 2 ? CREAM : '#97cf8c', false); } oval(ctx, X, 251, 5, 6, DEEP);
  folk(ctx, x + 22, 498, 1.08, { shirt: '#ffd98a', skin: 2, hair: GREY, right: [32, -104], left: [18, -38], gaze: 2, wow: true }, c => straw(c)); // (tok!)
  ctx.save(); ctx.translate(x + 57, 386); ctx.rotate(.5); stroke(ctx, [[0, 2], [0, -10]], DARKWOOD, 5); round(ctx, -6, -30, 22, 21, 4, STEEL, false); ctx.restore();
  round(ctx, x + 36, 442, 36, 16, 3, DARKWOOD, false); oval(ctx, x + 54, 434, 16, 13, '#a5d38c'); oval(ctx, x + 54, 426, 11, 4.5, '#fff'); for (const [a, b] of [[-14, -16], [-2, -24], [12, -17]]) stroke(ctx, [[x + 54 + a * .5, 424], [x + 54 + a, 426 + b * .6]], '#ffffff', 3.5);
  for (const [a, b] of [[-54, 442], [-28, 442], [-2, 442], [-41, 422], [-15, 422], [-28, 402]]) { oval(ctx, x + a, b, 14.5, 13, b === 422 ? '#97cf8c' : '#86c57c'); oval(ctx, x + a - 4, b - 5, 5, 3, '#c6e8b4'); oval(ctx, x + a + 2, b - 11, 4, 2.4, DARKWOOD); }
  round(ctx, x - 74, 454, 150, 48, 5, '#f6d79b', false); box(ctx, x - 74, 454, 150, 6, WOOD); words(ctx, 'COCONUTS', x + 1, 486, 21, DEEP, { most: 126, weight: 950 });
  oval(ctx, x - 40, 506, 19, 19, WOOD); oval(ctx, x - 40, 506, 14, 14, '#d8ebe6'); for (let n = 0; n < 4; n++) stroke(ctx, [[x - 40 + Math.cos(n * .785) * 15, 506 + Math.sin(n * .785) * 15], [x - 40 - Math.cos(n * .785) * 15, 506 - Math.sin(n * .785) * 15]], WOOD, 2.6); box(ctx, x + 50, 500, 7, 25, WOOD);
}
/** A basket with more in it than fits; (x, y) is the middle of its bottom. */
function basket(ctx, x, y, w, what, color = WOOD) {
  const top = y - 22, many = Math.floor(w / 13);
  const heap = draw => { for (const row of [0, 1]) for (let n = 0; n < many - row; n++) draw(x - w / 2 + 9 + row * 6.500 + n * (w - 18) / Math.max(1, many - 1), top - 3 - row * 10, n + row); };
  if (what === 'cabbage') for (const [a, b] of [[-.27, -6], [.27, -6], [0, -17]]) { oval(ctx, x + a * w, top + b, 15, 13, '#a9d890'); stroke(ctx, [[x + a * w, top + b + 9], [x + a * w - 2, top + b, x + a * w, top + b - 9]], '#def2c8', 2.4); for (const s of [-1, 1]) stroke(ctx, [[x + a * w, top + b + 5], [x + a * w + s * 9, top + b - 4]], '#def2c8', 1.8); }
  if (what === 'carrot') for (let n = 0; n < 6; n++) { const a = x - w * .34 + n * w * .136, lean = (n - 2.5) * 2.4; for (const s of [-4, 0, 4]) stroke(ctx, [[a + lean, top - 18], [a + lean * 1.5 + s, top - 34 + Math.abs(s)]], LEAF, 3.4); shape(ctx, [[a + lean - 6, top - 19], [a + lean + 6, top - 19], [a + 3, top + 6], [a - 2, top + 6]], '#f8b988', false); }
  if (what === 'aubergine') heap((a, b, n) => { oval(ctx, a, b, 8, 12, n % 2 ? '#a88fcf' : '#b9a3da', false, .4); oval(ctx, a + 4, b - 10, 5, 3, LEAF); });
  if (what === 'tomato') heap((a, b, n) => { oval(ctx, a, b, 9.5, 9, n % 3 ? '#f49a8c' : '#f7ada0'); oval(ctx, a, b - 7, 4.5, 2.2, LEAF); });
  if (what === 'corn') for (let n = 0; n < 5; n++) { const a = x - w * .32 + n * w * .16, t = (n - 2) * .16; ctx.save(); ctx.translate(a, top); ctx.rotate(t); round(ctx, -5.5, -30, 11, 34, 5.5, '#ffe28c', false); for (const b of [-24, -18, -12]) box(ctx, -5, b, 10, 1.6, '#f5cd68'); shape(ctx, [[-8, 4], [-11, -12, -5, -18], [-1, -6, 0, 4]], LEAF, false); shape(ctx, [[8, 4], [11, -12, 5, -18], [1, -6, 0, 4]], '#a5d38c', false); ctx.restore(); }
  if (what === 'leaves') for (let n = 0; n < 7; n++) { const t = (n - 3) * .27, a = x + Math.sin(t) * w * .62, b = top - 27 * Math.cos(t); stroke(ctx, [[x + (n - 3) * w * .09, top + 6], [a, b]], '#e9f6d9', 5); oval(ctx, a, b, 9, 13, n % 2 ? LEAF : '#9ed48c', false, t); }
  if (what === 'pumpkin') { for (const a of [-13, 13, 0]) oval(ctx, x + a, top - 9, 13, 16, a ? '#f5c08a' : '#f9cd9c'); stroke(ctx, [[x, top - 24], [x + 5, top - 31]], DEEP, 5); }
  if (what === 'onion') heap((a, b, n) => { oval(ctx, a, b, 9, 8.500, n % 2 ? '#e5bfcf' : '#f0d3dd'); stroke(ctx, [[a, b - 7], [a + 1, b - 13]], '#c9a486', 2.4); });
  shape(ctx, [[x - w / 2, y - 25], [x + w / 2, y - 25], [x + w / 2 - 6, y], [x - w / 2 + 6, y]], color, false);
  for (const b of [-18, -10]) stroke(ctx, [[x - w / 2 + 3, y + b], [x + w / 2 - 3, y + b]], '#ffffff55', 2.4); round(ctx, x - w / 2 - 3, y - 29, w + 6, 7, 3.5, '#e8c497', false);
}
function vegetables(ctx, x) {
  ctx.save(); ctx.translate(x, 0);
  box(ctx, 8, 290, 234, 210, '#d3ecd3'); for (const a of [2, 238]) box(ctx, a, 286, 10, 236, '#c9a679');
  shape(ctx, [[-4, 296], [125, 212], [254, 296]], '#f7f2d6', false); oval(ctx, 125, 262, 17, 17, '#a9d890'); stroke(ctx, [[125, 277], [122, 262, 126, 247]], '#e6f5d5', 3); for (const s of [-1, 1]) stroke(ctx, [[124, 268], [125 + s * 10, 256]], '#e6f5d5', 2.400);
  for (const s of [-1, 1]) { stroke(ctx, [[125, 208], [125 + s * 142, 298]], '#7dbd82', 15); for (let n = 0; n < 9; n++) stroke(ctx, [[125 + s * (10 + n * 15.500), 210 + n * 9.900], [125 + s * (12 + n * 15.500), 219 + n * 9.900]], '#a9d8a4', 4); }
  round(ctx, 26, 300, 198, 36, 8, DEEP, false); words(ctx, 'VEGETABLES', 125, 326, 25, '#fffbe0', { most: 174, weight: 950 });
  for (const a of [36, 214]) { stroke(ctx, [[a, 336], [a, 388]], WOOD, 2.4); for (let n = 0; n < 3; n++) for (const s of [-6, 6]) { oval(ctx, a + s, 350 + n * 12, 7, 6.500, '#fffaf0'); stroke(ctx, [[a + s, 345 + n * 12], [a, 340 + n * 12]], '#e6d5c0', 1.8); } }
  folk(ctx, 125, 484, 1.1, { shirt: SALMON, apron: '#fff3cf', skin: 0, kind: 'curls', hair: GREY, left: [-32, -66], right: [30, -56], shut: true }, c => { for (let n = -2; n <= 2; n++) { stroke(c, [[-32, -62], [-38 + n * 6, -88]], '#e9f6d9', 4); oval(c, -38 + n * 6, -91 + Math.abs(n) * 2, 5.5, 9, LEAF, false, n * .2); } }); // (one more bunch, no charge)
  box(ctx, 10, 428, 58, 94, '#d9bd92'); box(ctx, 182, 428, 58, 94, '#d9bd92'); box(ctx, 4, 462, 242, 60, '#e6cda4');
  basket(ctx, 40, 430, 58, 'corn', '#cfa06f'); basket(ctx, 210, 430, 58, 'leaves');
  basket(ctx, 32, 474, 62, 'cabbage'); basket(ctx, 95, 474, 56, 'aubergine', '#cfa06f'); basket(ctx, 156, 474, 58, 'carrot'); basket(ctx, 218, 474, 60, 'onion', '#cfa06f');
  basket(ctx, 14, 522, 62, 'tomato', '#cfa06f'); basket(ctx, 78, 522, 58, 'leaves'); basket(ctx, 138, 522, 54, 'pumpkin', '#cfa06f'); basket(ctx, 198, 522, 58, 'corn'); basket(ctx, 252, 522, 44, 'cabbage', '#cfa06f');
  ctx.restore();
}
/** Out there it is already hot. */
function doorway(ctx, x) {
  const arch = (grow, color) => { shape(ctx, [[x - 56 - grow, 520], [x - 56 - grow, 306], [x - 56 - grow, 250 - grow, x, 250 - grow], [x + 56 + grow, 250 - grow, x + 56 + grow, 306], [x + 56 + grow, 520]], color, false); };
  arch(10, '#fff6e2'); arch(0, '#c4e8f4');
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - 56, 520); ctx.lineTo(x - 56, 306); ctx.quadraticCurveTo(x - 56, 250, x, 250); ctx.quadraticCurveTo(x + 56, 250, x + 56, 306); ctx.lineTo(x + 56, 520); ctx.clip();
  oval(ctx, x + 26, 292, 20, 20, '#fff3b4'); box(ctx, x - 56, 318, 52, 190, '#fde6cc'); for (let r = 0; r < 6; r++) { box(ctx, x - 56, 342 + r * 24, 52, 4, '#f5b9a4'); for (let n = 0; n < 3; n++) box(ctx, x - 50 + n * 16, 326 + r * 24, 10, 11, '#a9d3e0'); }
  for (const [a, b, r, c] of [[20, 410, 26, '#a4d68f'], [46, 396, 27, '#8ecb84'], [36, 372, 22, '#b7e0a2']]) oval(ctx, x + a, b, r, r, c); box(ctx, x + 30, 420, 8, 60, WOOD); box(ctx, x - 56, 462, 112, 60, '#fbeecb');
  ctx.restore();
  round(ctx, x - 70, 200, 140, 34, 9, '#4f9fa8', false); words(ctx, 'WET MARKET', x, 224, 19, '#fff8dc', { most: 122, weight: 950 });
}
function trolley(ctx, x, y) { // (is there somebody behind it?)
  folk(ctx, x + 52, y - 2, 1, { shirt: '#8fc9e0', skin: 4, left: [-20, -56], right: [18, -40], gaze: -3, wow: true }, c => cap(c, '#8cc7bd'));
  stroke(ctx, [[x + 34, y - 8], [x + 36, y - 74]], '#8d9fb0', 5); round(ctx, x - 38, y - 14, 76, 7, 3, '#8d9fb0', false); for (const a of [-26, 26]) { oval(ctx, x + a, y - 5, 7, 7, INKY); oval(ctx, x + a, y - 5, 3, 3, STEEL); }
  ['#8fb9de', '#ffd98a', '#97cf8c', '#f5ada0', '#bba9e2'].forEach((c, n) => { // (it holds. It always holds)
    ctx.save(); ctx.translate(x + [0, 3, -4, 2, -5][n], y - 14 - n * 30); ctx.rotate([0, .02, -.03, .03, -.05][n]);
    if (n === 4) for (const a of [-18, 0, 18]) { for (let k = -2; k <= 2; k++) stroke(ctx, [[a, -40], [a + k * 5, -58 + Math.abs(k) * 3]], DEEP, 3.4); oval(ctx, a, -32, 10, 14, '#ffd98a'); for (const k of [-5, 2]) stroke(ctx, [[a - 8, -34 + k], [a + 8, -29 + k]], '#efbf66', 1.6); }
    else for (let k = 0; k < 4; k++) oval(ctx, -23 + k * 15, -30, 8, 6, ['#a9d890', '#f7c7b4', '#fff3cf', '#c9b6e6'][n]);
    round(ctx, -34, -29, 68, 28, 4, c, false); for (let k = 0; k < 4; k++) round(ctx, -28 + k * 15, -20, 10, 12, 2, '#ffffff66', false); ctx.restore();
  });
}
function tofu(ctx, x) {
  ctx.save(); ctx.translate(x, 0);
  for (const [a, b, r] of [[34, 262, 10], [46, 242, 14], [36, 218, 17], [52, 194, 13]]) oval(ctx, a, b, r * 1.2, r, '#ffffffb8'); round(ctx, 24, 262, 20, 40, 3, '#c99f7c', false); // (since four this morning)
  box(ctx, 6, 312, 168, 200, '#f3dcb8'); box(ctx, 18, 340, 144, 110, '#dcc4a0'); for (const a of [2, 168]) box(ctx, a, 306, 10, 218, DARKWOOD);
  shape(ctx, [[-20, 318], [6, 306, 20, 278], [160, 278], [174, 306, 200, 318], [90, 308, -20, 318]], '#a78fd0', false); for (let n = 0; n < 8; n++) stroke(ctx, [[30 + n * 17, 283], [18 + n * 20.500, 306]], '#c5b2e4', 3.4); round(ctx, 12, 272, 156, 9, 4, '#8f78bd', false);
  box(ctx, 14, 378, 152, 6, WOOD); for (let n = 0; n < 7; n++) { const a = 26 + n * 21; if (n === 3) continue; round(ctx, a - 6, 392, 13, 32, 4, '#fffdf4', false); round(ctx, a - 4, 386, 9, 9, 2, n % 2 ? '#8cc7bd' : SALMON, false); } box(ctx, 14, 424, 152, 5, WOOD);
  [...'TOFU'].forEach((c, n) => { round(ctx, 14 + n * 38.500, 314, 36, 52, [0, 0, 7, 7], n % 2 ? '#f7eefc' : '#cfc0ec', false); words(ctx, c, 32 + n * 38.500, 351, 31, n % 2 ? '#8f78bd' : '#fff', { weight: 950 }); });
  folk(ctx, 92, 500, 1.1, { shirt: '#fff', apron: LILAC, skin: 1, kind: 'bun', left: [-24, -58], right: [26, -56], shut: true }, c => { round(c, -16, -97, 32, 12, 4, '#cfc0ec', false); });
  box(ctx, -4, 458, 188, 66, '#e6c79c'); box(ctx, -4, 456, 188, 8, DARKWOOD); for (let n = 1; n < 6; n++) box(ctx, -4 + n * 31, 466, 2, 58, '#d3ad7e');
  const slab = (a, b, w, h) => { round(ctx, a + 3, b + 3, w, h, 4, '#dfd3c2', false); round(ctx, a, b, w, h, 4, '#fffdf6', false); };
  for (const [a, b] of [[4, 438], [38, 438], [21, 420], [122, 438], [154, 438]]) slab(a, b, 29, 16); slab(138, 412, 32, 24); for (const a of [148, 160]) oval(ctx, a, 422, 1.8, 2.4, INKY); stroke(ctx, [[151, 427], [154, 430, 157, 427]], INKY, 1.6); for (const a of [143, 165]) oval(ctx, a, 427, 3, 2, '#fbbcb0'); // (this one is not for sale)
  stroke(ctx, [[74, 452], [74, 432], [110, 432], [110, 452]], '#fffdf6', 3); slab(72, 436, 40, 18); for (const a of [82, 92, 102]) box(ctx, a, 437, 1.6, 16, '#dfd3c2');
  ctx.restore();
}
/** Flowers in a bucket. */
function bucket(ctx, x, y, s, kind, color, bin) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let n = 0; n < 7; n++) {
    if (s < 1 && n % 4 === 1) continue;
    const a = (n - 3) * 7, b = -46 - (3 - Math.abs(n - 3)) * 5 - n % 2 * 7; stroke(ctx, [[a * .4, -22], [a, b]], '#7dbd82', 2.4); if (n % 2) oval(ctx, a * .8, b + 14, 6, 3, LEAF, false, n);
    if (kind === 'daisy') { for (let k = 0; k < 5; k++) oval(ctx, a + Math.cos(k * 1.257) * 5, b + Math.sin(k * 1.257) * 5, 3.9, 3.9, color); oval(ctx, a, b, 3.2, 3.2, '#ffd76e'); }
    if (kind === 'tulip') shape(ctx, [[a - 6, b - 8], [a - 3, b - 4], [a, b - 10], [a + 3, b - 4], [a + 6, b - 8], [a + 8, b + 6, a, b + 6], [a - 8, b + 6, a - 6, b - 8]], color, false);
    if (kind === 'rose') { oval(ctx, a, b, 7.5, 7, color); stroke(ctx, [[a - 3, b + 1], [a, b - 5, a + 3, b], [a, b + 4, a - 1, b]], '#ffffff99', 1.6); }
    if (kind === 'spike') for (let k = 0; k < 5; k++) oval(ctx, a + (k % 2 ? 2 : -2), b + 6 - k * 5, 4, 4, color);
    if (kind === 'sun') { for (let k = 0; k < 8; k++) oval(ctx, a * 1.1 + Math.cos(k * .785) * 6, b + Math.sin(k * .785) * 6, 3.6, 3.6, color); oval(ctx, a * 1.1, b, 4.6, 4.6, '#b98a60'); }
  }
  shape(ctx, [[-17, -28], [17, -28], [13, 0], [-13, 0]], bin, false); round(ctx, -19, -31, 38, 7, 3.5, '#ffffff99', false); ctx.restore();
}
function flowers(ctx, x) {
  ctx.save(); ctx.translate(x, 0);
  for (const a of [4, 162]) box(ctx, a, 284, 9, 238, '#d9b98f'); box(ctx, 12, 300, 150, 200, '#e6f3e2');
  for (const [b, w] of [[272, 200], [284, 196]]) round(ctx, 88 - w / 2, b, w, 8, 3, '#d9b98f', false); for (let n = 0; n < 7; n++) round(ctx, -2 + n * 28, 264, 9, 30, 3, '#e6cda4', false);
  const roll = dice(77); for (let n = 0; n < 22; n++) oval(ctx, -8 + n * 9, 276 + roll(-10, 14), roll(9, 14), roll(7, 11), [LEAF, '#a5d892', '#74b87a'][n % 3]); for (let n = 0; n < 8; n++) { const a = roll(-6, 182), b = roll(264, 292); for (let k = 0; k < 5; k++) oval(ctx, a + Math.cos(k * 1.257) * 4, b + Math.sin(k * 1.257) * 4, 3.6, 3.6, n % 2 ? PINK : '#fff'); oval(ctx, a, b, 2.2, 2.2, BUTTER); }
  round(ctx, 24, 304, 128, 34, 17, '#ee9db5', false); words(ctx, 'FLOWERS', 88, 328, 21, '#fffaf0', { most: 104, weight: 950 });
  folk(ctx, 88, 478, 1.05, { shirt: '#8cc7bd', apron: '#ffe3ea', skin: 3, kind: 'long', hair: DARK, left: [-20, -48], right: [22, -48], shut: true }, c => { for (const [a, b] of [[-12, -92], [-5, -96], [3, -97], [11, -93]]) oval(c, a, b, 5, 5, a % 2 ? '#fff' : PINK); });
  round(ctx, 2, 446, 172, 78, 4, '#dcbf97', false); round(ctx, -8, 488, 192, 36, 4, '#e8d0a8', false);
  bucket(ctx, 22, 452, .95, 'sun', '#ffd76e', '#9cc6d8'); bucket(ctx, 52, 452, .8, 'spike', LILAC, '#f4c0ae'); bucket(ctx, 124, 452, .8, 'daisy', '#fff', '#b9dcae'); bucket(ctx, 155, 452, .95, 'tulip', '#f5a99c', '#9cc6d8');
  bucket(ctx, 8, 496, 1, 'rose', PINK, '#b9cfd6'); bucket(ctx, 49, 496, 1, 'daisy', '#fff', '#f7d48c'); bucket(ctx, 90, 496, 1, 'tulip', '#ffd98a', '#c5b2e4'); bucket(ctx, 130, 496, 1, 'spike', '#a7b8ea', '#f4c0ae'); bucket(ctx, 170, 496, 1, 'rose', '#fff', '#8cc7bd');
  ctx.restore();
}
function hen(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, [[-14, -12], [-30, -30, -20, -34], [-12, -26, -4, -20]], '#f3dfc6', false); oval(ctx, 0, -13, 19, 14, '#fff6e6'); oval(ctx, 13, -28, 9, 10, '#fff6e6'); for (const a of [8, 13, 18]) oval(ctx, a, -39 + Math.abs(a - 13) * .5, 4, 4.500, SALMON); shape(ctx, [[21, -30], [29, -27], [21, -24]], '#f3c27a', false); eye(ctx, 15, -30, 1.7, INKY); shape(ctx, [[-10, -16], [0, -2, 8, -14], [0, -18, -10, -16]], '#f3dfc6', false); ctx.restore(); }
function chick(ctx, x, y, s) { oval(ctx, x, y - 7 * s, 9 * s, 8 * s, '#ffe898'); oval(ctx, x + 4 * s, y - 16 * s, 6.500 * s, 6.500 * s, '#ffe898'); shape(ctx, [[x + 10 * s, y - 18 * s], [x + 15 * s, y - 15.500 * s], [x + 10 * s, y - 14 * s]], '#f3c27a', false); eye(ctx, x + 6 * s, y - 17 * s, 1.3 * s, INKY); }
function tray(ctx, x, y, w, high) { for (let k = 0; k < high; k++) { const b = y - k * 13, many = Math.round(w / 12); for (let n = 0; n < many; n++) oval(ctx, x + 7 + n * (w - 14) / (many - 1), b - 8, 5.500, 7, (n + k * 2) % 4 ? '#fbe6cb' : '#e9c4a0'); round(ctx, x, b - 7, w, 7, 2.5, k % 2 ? '#b9b3cf' : '#c8c3da', false); } }
function eggs(ctx, x) {
  ctx.save(); ctx.translate(x, 0);
  for (const a of [8, 112]) box(ctx, a, 320, 8, 204, '#d9b98f'); box(ctx, 16, 330, 96, 130, '#fdeecb');
  shape(ctx, [[-8, 322], [-8, 238, 64, 238], [136, 238, 136, 322], [124, 338], [110, 322], [96, 340], [80, 322], [64, 340], [48, 322], [32, 340], [18, 322], [4, 338]], '#fff6e3', false); // (its roof: somebody very big has moved out)
  for (const [a, b, r] of [[28, 270, 5], [98, 262, 6], [62, 252, 4], [116, 296, 4], [10, 302, 4]]) oval(ctx, a, b, r, r * .8, '#f0d6b4'); words(ctx, 'EGGS', 64, 306, 32, '#e5a45c', { most: 100, weight: 950 });
  folk(ctx, 64, 498, 1.05, { shirt: '#ffd98a', apron: '#8fb9de', skin: 1, kind: 'bald', hair: GREY, left: [-20, -50], right: [22, -78], gaze: 3 }, c => { glasses(c); oval(c, 23, -87, 6, 7.500, '#fff6e6'); }); // (let me see... yes, an egg)
  box(ctx, -4, 458, 136, 66, '#ffe6a6'); box(ctx, -4, 456, 136, 7, '#e8bd6e'); for (let n = 0; n < 4; n++) oval(ctx, 18 + n * 31, 494, 9, 12, '#fff8e4');
  tray(ctx, -2, 456, 48, 4); tray(ctx, 84, 456, 46, 2); hen(ctx, 20, 397, .95);
  chick(ctx, 104, 432, .8); shape(ctx, [[93, 430], [97, 425], [101, 430], [105, 425], [109, 430], [113, 425], [116, 430], [116, 441, 104, 441], [93, 441, 93, 430]], '#fffaf0', false);
  ctx.restore();
}
function bananas(ctx, x, y, s) { stroke(ctx, [[x, y - 22 * s], [x, y]], DARKWOOD, 4 * s); for (const row of [0, 1]) for (let n = -2; n <= 2; n++) stroke(ctx, [[x, y + row * 15 * s], [x + n * 9 * s, y + (4 + row * 15) * s, x + n * 9.500 * s, y + (20 - Math.abs(n) * 3 + row * 15) * s]], n % 2 ? '#ffe28c' : '#f9d272', 7 * s); }
function fruit(ctx, x) {
  ctx.save(); ctx.translate(x, 0);
  for (const a of [4, 168]) box(ctx, a, 326, 9, 198, STEEL); box(ctx, 13, 330, 156, 130, '#fbe3d6');
  ctx.beginPath(); for (let n = 0; n < 8; n++) { const a = Math.PI + n * Math.PI / 8, b = a + Math.PI / 8, c = 90, X = v => 90 + Math.cos(v) * 104, Y = v => 334 + Math.sin(v) * c; shape(ctx, [[90, 334], [X(a), Y(a)], [90 + Math.cos((a + b) / 2) * 114, 334 + Math.sin((a + b) / 2) * 99, X(b), Y(b)]], n % 2 ? CREAM : '#f7aa9b', false); } oval(ctx, 90, 334, 24, 20, '#ee8d7e'); box(ctx, 60, 334, 60, 22, '#fbe3d6'); round(ctx, -16, 330, 212, 9, 4, '#ee8d7e', false);
  for (const [a, b] of [[30, 358], [152, 362]]) bananas(ctx, a, b, .95);
  folk(ctx, 90, 498, 1.1, { shirt: '#a5d892', apron: '#fff3cf', skin: 2, hair: '#f7c7b4', kind: 'scarf', left: [-26, -50], right: [30, -60] }, c => { shape(c, [[14, -66], [48, -66], [46, -46, 31, -45], [16, -46, 14, -66]], '#97cf8c', false); shape(c, [[17, -66], [45, -66], [43, -50, 31, -49], [19, -50, 17, -66]], '#f7a497', false); for (const a of [25, 31, 37]) oval(c, a, -60 + (a === 31 ? 4 : 0), 1.300, 2, INKY); });
  box(ctx, -6, 456, 192, 68, '#f7c3b0'); box(ctx, -6, 454, 192, 7, '#ee8d7e'); round(ctx, 40, 470, 100, 36, 8, CREAM, false); words(ctx, 'FRUIT', 90, 497, 26, '#e5806f', { most: 86, weight: 950 });
  for (const [a, b] of [[8, 442], [30, 442], [19, 424]]) { oval(ctx, a, b, 13, 12, '#ffdf9a'); oval(ctx, a - 3, b - 4, 4, 3, '#fff3cf'); oval(ctx, a + 4, b - 11, 5, 2.400, LEAF, false, -.4); } // (mangoes)
  for (const a of [128, 148, 168]) { for (let k = -2; k <= 2; k++) stroke(ctx, [[a, 428], [a + k * 4.500, 414 + Math.abs(k) * 3]], DEEP, 3); oval(ctx, a, 440, 10, 14, '#f9cf80'); for (const k of [-5, 1]) stroke(ctx, [[a - 8, 438 + k], [a + 8, 443 + k]], '#e8b260', 1.500); }
  ctx.restore();
}
function melon(ctx, x, y, r) { oval(ctx, x, y, r, r * .9, '#97cf8c'); for (const a of [-.55, 0, .55]) stroke(ctx, [[x + a * r, y - r * .72], [x + a * r * 1.500, y, x + a * r, y + r * .72]], '#6cb07a', r * .14); stroke(ctx, [[x, y - r * .85], [x + 5, y - r * 1.150]], DEEP, 3); }
/** It knows exactly what a fish should cost. */
function cat(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke(ctx, [[-14, -6], [-42, -4, -36, -28]], '#f3c79a', 8); oval(ctx, -4, -17, 19, 18, '#fbdcb4'); oval(ctx, 4, -14, 9, 13, '#fff6e6'); for (const a of [2, 12]) oval(ctx, a, -2, 7, 4, '#fff6e6');
  for (const b of [-26, -18, -10]) stroke(ctx, [[-22, b], [-13, b + 2]], '#eab27c', 4);
  for (const a of [-1, 1]) { shape(ctx, [[6 + a * 15, -44], [6 + a * 15, -65], [6 + a * 3, -56]], '#fbdcb4', false); shape(ctx, [[6 + a * 12, -49], [6 + a * 13, -59], [6 + a * 6, -54]], '#f7b7ae', false); } oval(ctx, 6, -43, 18, 15.500, '#fbdcb4'); oval(ctx, 10, -37, 9, 6.500, '#fff6e6');
  for (const a of [0, 7]) stroke(ctx, [[a, -58], [a + 1, -52]], '#eab27c', 3.4);
  ctx.strokeStyle = INKY; ctx.lineWidth = 1.7; for (const a of [2, 16]) { oval(ctx, a, -44, 6, 6, '#ffffffaa', true); oval(ctx, a + 2, -44.500, 2, 2.800, INKY); } stroke(ctx, [[8, -44], [10, -44]], INKY, 1.7); oval(ctx, 11, -38, 2, 1.500, '#e58f8f'); stroke(ctx, [[7, -34], [11, -36, 15, -34]], INKY, 1.500);
  for (const a of [-1, 1]) for (const b of [-2, 3]) stroke(ctx, [[11 + a * 9, -37], [11 + a * 21, -37 + b]], '#d9b494', 1.2); ctx.restore();
}
function roof(ctx, width, bleed) {
  fade(ctx, 0, -bleed, width, bleed + 150, '#b3e0f0', '#e6f6f8');
  for (const [x, y, s] of [[250, 38, 1], [760, 60, .8], [1330, 34, 1.1], [1690, 74, .7]]) for (const [a, b, r] of [[-34, 6, 18], [-10, -5, 25], [20, -1, 22], [42, 7, 15]]) oval(ctx, x + a * s, y + b * s, r * 1.2 * s, r * .8 * s, '#ffffffd0');
  for (const [a, b, r, c] of [[930, 14, 40, '#b4ddb0'], [985, -4, 48, '#c5e6bd'], [1040, 18, 34, '#b4ddb0']]) oval(ctx, a, b, r * 1.3, r * .8, c); // (the rain tree outside)
  let x = 0; for (const w of [560, 420, 520, 420]) {
    for (let a = x + w / 7; a < x + w - 5; a += w / 7) stroke(ctx, [[a, 140], [x + w / 2 + (a - x - w / 2) * .8, -bleed]], '#f6fcfa', 5);
    shape(ctx, [[x, 142], [x, -bleed], [x + w * .1, -bleed], [x + w * .04, 142]], '#cfe9e4', false); shape(ctx, [[x + w, 142], [x + w, -bleed], [x + w * .9, -bleed], [x + w * .96, 142]], '#cfe9e4', false);
    stroke(ctx, [[x, 136], [x + w / 2, 28, x + w, 136]], '#a9d3d0', 8); for (let n = 1; n < 6; n++) { const t = n / 6, b = 136 - 216 * t * (1 - t); stroke(ctx, [[x + w * t, b], [x + w * (t + (n % 2 ? 1 : -1) / 12), 138]], '#b9dcd9', 4); } x += w;
  }
  box(ctx, 0, 134, width, 12, '#9ccac9'); box(ctx, 0, 134, width, 3, '#c9e6e3');
  { const x = 1240, y = 134; oval(ctx, x, y - 13, 30, 13, '#f7e3c8'); oval(ctx, x + 27, y - 15, 12, 11, '#f7e3c8'); for (const a of [20, 33]) shape(ctx, [[x + a - 4, y - 22], [x + a, y - 34], [x + a + 5, y - 22]], '#f7e3c8', false); stroke(ctx, [[x + 21, y - 15], [x + 24, y - 13, x + 27, y - 15]], INKY, 1.4); stroke(ctx, [[x + 30, y - 15], [x + 33, y - 13, x + 36, y - 15]], INKY, 1.4); stroke(ctx, [[x - 24, y - 8], [x - 36, y + 2, x - 34, y + 20]], '#f0d3ae', 7); } // (the best bed in the building)
}
export function paint(ctx, width, height, bleed) {
  const roll = dice(23), twice = (x, draw) => { draw(x); if (x < 300) draw(x + width); if (x > width - 300) draw(x - width); };
  fade(ctx, 0, 140, width, 372, '#e2f4f0', '#c9e9e4');
  for (let y = 170, row = 0; y < 510; y += 24, row++) { box(ctx, 0, y, width, 2, '#f1faf7'); for (let x = row % 2 * 48; x < width; x += 96) box(ctx, x, y, 2, 24, '#f1faf7'); }
  for (let n = 0; n < 32; n++) { const row = Math.floor(roll(0, 14)); box(ctx, Math.floor(roll(0, 19)) * 96 + row % 2 * 48 + 2, 172 + row * 24, 94, 22, n % 3 ? '#bfe5df88' : '#ffffff88'); }
  box(ctx, 0, 392, width, 9, '#a5dbd6'); box(ctx, 0, 405, width, 3, '#f7bfb0');
  roof(ctx, width, bleed);
  for (const [x, many] of [[486, 4], [800, 2], [1420, 3]]) for (let n = 0; n < many; n++) { round(ctx, x + n * 46, 164, 40, 44, 4, '#fff', false); round(ctx, x + 4 + n * 46, 168, 32, 36, 3, '#bfe4ee', false); oval(ctx, x + 14 + n * 46, 196, 10, 8, '#b4ddb0'); for (const b of [178, 188]) box(ctx, x + 4 + n * 46, b, 32, 2, '#fff'); }
  // a clock (late again), the weather pipe, the notice nobody reads
  oval(ctx, 1758, 214, 27, 27, '#8cc7bd'); oval(ctx, 1758, 214, 22, 22, CREAM); for (let n = 0; n < 12; n += 3) oval(ctx, 1758 + Math.cos(n * .5236) * 17.500, 214 + Math.sin(n * .5236) * 17.500, 1.500, 1.500, INKY); stroke(ctx, [[1758, 214], [1758, 226]], INKY, 2.600); stroke(ctx, [[1758, 214], [1749, 219]], INKY, 3.400);
  stroke(ctx, [[436, 146], [436, 470]], '#9cc6d8', 7); for (const b of [190, 300, 420]) round(ctx, 429, b, 14, 8, 3, '#b9dcea', false); stroke(ctx, [[436, 470], [436, 480, 446, 480]], '#9cc6d8', 7);
  // ---- the wet floor
  fade(ctx, 0, 508, width, 100, '#b3d3d6', '#9fc3ca', '#8fb6c2'); box(ctx, 0, 506, width, 5, '#e6f3ef');
  for (let y = 516, row = 0; y < 608; row++) { box(ctx, 0, y, width, 1.5, '#c6dfe0'); y += 14 + row * 5; }
  for (let n = 0; n < 12; n++) stroke(ctx, [[n * 160 + 20, 511], [n * 160 + (n % 2 ? 34 : 6), 606]], '#c6dfe0aa', 1.500);
  const shine = (x, w, color) => twice(x, a => { fade(ctx, a, 522, w, 60, color + '90', color + '00'); });
  shine(54, 356, '#6fc0d0'); shine(522, 117, '#7fb0e0'); shine(646, 150, '#f7d890'); shine(806, 250, '#a5d892'); shine(1212, 188, '#d9b98f'); shine(1422, 190, '#f5b3c5'); shine(1622, 136, '#ffe08c'); shine(1772, 192, '#f7a497'); shine(1088, 112, '#fff6cf');
  for (let n = 0; n < 12; n++) { const x = 50 + n * 160 + roll(-24, 24), y = roll(534, 594), w = roll(22, 48); twice(x, a => { oval(ctx, a, y, w, w * .15, '#dff3f5'); oval(ctx, a - w * .2, y - 1, w * .3, 1.600, '#ffffff'); }); }
  // ---- the stalls
  doorway(ctx, 1144); fishStall(ctx, 62); prawnTanks(ctx, 520); coconuts(ctx, 726); vegetables(ctx, 806); tofu(ctx, 1216); flowers(ctx, 1428); eggs(ctx, 1626); twice(1776, x => fruit(ctx, x));
  for (const x of [330, 960, 1180, 1660]) shape(ctx, [[x, 146], [x + 70, 146], [x - 40, 560], [x - 190, 560]], '#ffffff2e', false); // (the sun looks in)
  // ---- and everybody who came for one thing only
  const y = 592;
  round(ctx, 158, y - 60, 62, 48, 5, WOOD, false); round(ctx, 162, y - 56, 54, 40, 3, CREAM, false); words(ctx, '$28', 189, y - 28, 25, '#e5806f', { most: 48, weight: 950 }); for (const a of [168, 208]) stroke(ctx, [[a, y - 12], [a - 3, y]], DARKWOOD, 5); cat(ctx, 116, y, 1.08);
  folk(ctx, 262, y, .94, { shirt: '#ffd98a', pants: '#a08fc0', skin: 1, kind: 'bun', hair: GREY, left: [-26, -58], right: [26, -58], gaze: -2 }, c => { glasses(c); fish(c, -29, -66, 1.1, '#f5a99c', '#ffe2d8', -1.4); fish(c, 29, -66, 1.1, '#86bfd6', '#e6f5f9', -1.5); }); // (this one? Or this one?)
  folk(ctx, 340, y - 2, .7, { shirt: '#a5d892', pants: '#7fa3c8', skin: 1, kind: 'buns', left: [-24, -40], right: [22, -74], wow: true, gaze: 3 });
  folk(ctx, 400, y, .96, { shirt: '#8cc7bd', skin: 2, kind: 'long', hair: BROWN, skirt: true, right: [30, -58], left: [-22, -34], shut: true });
  { const x = 462; fish(ctx, x + 26, y - 118, 6.4, '#8fc3d6', '#e6f5f9', -1.26); for (const [a, b] of [[-14, -84], [2, -88], [-6, -104], [12, -110], [6, -126]]) stroke(ctx, [[x + a + 4, y + b], [x + a + 10, y + b - 7, x + a + 15, y + b + 1]], '#74aec6', 2.400); wheeled(ctx, x, y, 1.12, SALMON, '#ffd3c8'); } // (it will fit)
  folk(ctx, 548, y, .7, { shirt: SALMON, pants: '#7fa3c8', skin: 3, left: [-24, -84], right: [24, -84], wow: true });
  folk(ctx, 612, y, .92, { shirt: LILAC, pants: '#8391b5', skin: 0, kind: 'short', right: [25, -58], left: [-20, -32] }, c => { shape(c, [[16, -52], [34, -52], [41, -26, 25, -22], [9, -26, 16, -52]], '#c9edf2', false); prawn(c, 25, -34, .7); });
  folk(ctx, 700, y, .92, { shirt: '#f7afc3', pants: '#6f8f9c', skin: 1, kind: 'curls', hair: BROWN, left: [-10, -46], right: [12, -46], shut: true }, c => { oval(c, 1, -46, 15, 13, '#97cf8c'); oval(c, 1, -55, 9, 3.500, '#fff'); stroke(c, [[3, -55], [6, -68]], SALMON, 2.600); }); // (slurp)
  folk(ctx, 784, y, .94, { shirt: '#8fb9de', pants: '#a08fc0', skin: 3, kind: 'scarf', hair: '#ffd98a', skirt: false, left: [-22, -34], right: [26, -66] }, c => { stroke(c, [[26, -58], [30, -104]], '#f3f9e2', 7); for (const a of [-9, 0, 9]) stroke(c, [[30, -102], [30 + a, -126]], LEAF, 6); }); wheeled(ctx, 750, y, .86, BUTTER, '#fff6d6');
  folk(ctx, 872, y, .95, { shirt: '#f4c0ae', pants: '#7fa3c8', skin: 2, left: [-20, -44], right: [20, -44], gaze: 1 }, c => { for (let n = 0; n < 11; n++) { const t = (n - 5) * .22, a = Math.sin(t) * 38, b = -46 - Math.cos(t) * (24 + n % 3 * 7); stroke(c, [[t * 7, -36], [a, b]], '#e9f6d9', 4); oval(c, a, b, 9, 11, n % 2 ? LEAF : '#a5d892', false, t); } round(c, -11, -42, 22, 9, 3, BUTTER, false); }); // (dinner for two)
  folk(ctx, 952, y, .66, { shirt: BUTTER, pants: '#8cc7bd', skin: 0, kind: 'buns', left: [-14, -44], right: [14, -44], shut: true }, c => { oval(c, 0, -42, 19, 17, '#a9d890'); stroke(c, [[0, -28], [-3, -42, 0, -56]], '#def2c8', 3); for (const s of [-1, 1]) { stroke(c, [[0, -34], [s * 12, -46]], '#def2c8', 2.400); oval(c, s * 18, -41, 5, 5, SKINS[0]); } }); // (his name is Cabbage)
  folk(ctx, 1024, y, .96, { shirt: '#fff', pants: '#8391b5', skin: 4, hair: GREY, left: [-22, -34], right: [23, -40] }, c => { for (let n = 0; n < 4; n++) stroke(c, [[-12 + n * 2, -56], [0, -46 + n * 3, 12 - n * 2, -57]], '#97cf8c', 3.600); for (const a of [-10, -5]) stroke(c, [[a, -54], [a - 3, -30]], '#97cf8c', 3.600); round(c, 13, -38, 22, 26, 4, '#f7afc3', false); }); // (long beans: also a scarf)
  trolley(ctx, 1126, y);
  folk(ctx, 1246, y, .93, { shirt: SALMON, pants: '#7fa3c8', skin: 0, kind: 'long', left: [-20, -34], right: [22, -34], gaze: 2 }, c => round(c, 12, -34, 22, 24, 4, '#a5d892', false)); // (the queue: a good sign)
  folk(ctx, 1306, y, .97, { shirt: '#a5d892', pants: '#8391b5', skin: 3, left: [-18, -38], right: [16, -52], shut: true }, c => { cap(c, BUTTER); round(c, 9, -60, 12, 17, 3, '#8fb9de', false); });
  folk(ctx, 1362, y, .68, { shirt: '#8fb9de', pants: '#a08fc0', skin: 1, left: [-17, -40], right: [17, -40], gaze: -2 }, c => { round(c, -18, -46, 36, 22, [3, 3, 10, 10], STEEL, false); round(c, -21, -49, 42, 6, 3, '#d9e8ec', false); }); // (Grandma said: bring the pot)
  folk(ctx, 1466, y, .95, { shirt: '#8fb9de', pants: '#7f8db5', skin: 2, left: [-20, -44], right: [20, -44] }, c => { shape(c, [[-24, -58], [24, -58], [5, -14], [-5, -14]], '#fff6e3', false); for (let n = 0; n < 12; n++) { const a = -26 + n % 4 * 17.500, b = -62 - Math.floor(n / 4) * 11; oval(c, a + (n % 3) * 1.500, b, 9, 8.500, [PINK, '#fff', '#ffe08c', LILAC, '#f7ada0'][n % 5]); oval(c, a + (n % 3) * 1.500, b, 3, 3, '#ffffff99'); } for (const a of [-5.500, 5.500]) eye(c, a, -86, 1.800, INKY); }); // (sorry, dear)
  folk(ctx, 1552, y, .68, { shirt: '#ffe3ea', pants: PINK, skin: 4, kind: 'curls', skirt: true, right: [24, -60], left: [-20, -34], shut: true }, c => { stroke(c, [[24, -56], [26, -78]], '#7dbd82', 3); for (let k = 0; k < 6; k++) oval(c, 26 + Math.cos(k * 1.047) * 7, -84 + Math.sin(k * 1.047) * 7, 5, 5, '#fff'); oval(c, 26, -84, 4.500, 4.500, BUTTER); });
  folk(ctx, 1650, y, .95, { shirt: '#8cc7bd', pants: '#a08fc0', skin: 0, kind: 'bun', left: [-24, -48], right: [24, -48], wow: true, gaze: 2 }, c => tray(c, -29, -44, 58, 2)); chick(ctx, 1694, y, 1); chick(ctx, 1720, y + 1, .85); // (nobody breathe)
  twice(1806, x => { melon(ctx, x + 38, y - 24, 27); folk(ctx, x, y, .92, { shirt: '#ffd98a', pants: '#7fa3c8', skin: 1, kind: 'short', hair: GREY, right: [21, -36], left: [-20, -30], shut: true }, c => { for (const a of [40, 47]) stroke(c, [[a - 8, -62 - (a - 40)], [a, -60 - (a - 40), a + 3, -54]], '#7f9fae', 2); }); });
  twice(1888, x => { folk(ctx, x, y, .68, { shirt: '#c5b2e4', pants: '#7fa3c8', skin: 3, left: [-15, -56], right: [15, -56], shut: true }, c => { shape(c, [[-21, -62], [21, -62], [18, -40, 0, -39], [-18, -40, -21, -62]], '#97cf8c', false); shape(c, [[-17, -62], [17, -62], [14, -44, 0, -43], [-14, -44, -17, -62]], '#f7a497', false); }); });
  twice(1962, x => folk(ctx, x, y, .95, { shirt: '#a5d892', pants: '#6f8f9c', skin: 4, kind: 'short', left: [-14, -46], right: [22, -60] }, c => { cap(c, SEA); stroke(c, [[27, -78], [-26, -14]], WOOD, 4); for (let n = -3; n <= 3; n++) stroke(c, [[-26, -14], [-30 + n * 6, 0]], '#fff', 5); })); // (sisyphus with a mop)
  wash(ctx, width, height, bleed, { veil: 'rgba(238,249,247,.29)', floor: '#7d99a6', edge: '#41606e' });
}
