// 🕊️ Vesak, a day of kindness, at dawn: paper lotus lanterns far out on still water, white birds on their way, and on the shore
// everybody doing something for somebody else: giving blood, sharing breakfast, planting trees, reading to grandpa.
import { block, box, dice, fade, oval, PROP, round, shape, stander, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const LILAC = '#b9a2ea', PLUM = '#7d62b8', ROSE = '#f3a0bd', WHITE = '#fffaf5', MINT = '#a9d8b4', GREEN = '#7fbf92', WOOD = '#c9a084';
const SHORE = 480;

/** A neighbour about 70 high; `arms`: where the hands are; `sit`: legs forward, as on a bench. */
function folk(ctx, x, low, s, { shirt, skin = '#d9a27c', hair = '#5d4a5c', legs = '#8a8fc4', dress, bun, sit, arms = [[-14, -30], [14, -30]] }) {
  ctx.save(); ctx.translate(x, low); ctx.scale(s, s);
  if (sit) { for (const a of [-7, 1]) { round(ctx, a, -30, sit * 14 + 7, 8, 3, legs, false); round(ctx, a + sit * 12, -28, 7, 26, 3, legs, false); } }
  else if (dress) { for (const a of [-5, 5]) oval(ctx, a, -1, 4, 2.4, skin); shape(ctx, [[-8, -34], [8, -34], [13, -2], [-13, -2]], dress, false); }
  else for (const a of [-8, 1]) round(ctx, a, -30, 7, 30, 2, legs, false);
  if (bun) oval(ctx, bun * 7, -68, 5, 5, hair);
  oval(ctx, 0, -61, 10, 10.5, hair);
  round(ctx, -10, -51, 20, 24, 7, shirt, false);
  arms.forEach(([a, b], n) => { stroke(ctx, [[n ? 8 : -8, -45], [a, b]], skin, 4.6); });
  oval(ctx, 0, -58, 8, 8, skin);
  for (const a of [-3, 3]) oval(ctx, a, -58.5, 1.1, 1.3, '#4f3d50');
  stroke(ctx, [[-3, -55], [0, -52, 3, -55]], '#8a4f5c', 1.3);
  ctx.restore();
}
/** A lantern folded like a lotus, floating, and the same light again in the water. */
function lotusLight(ctx, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  oval(ctx, 0, -10, 34, 28, '#fff3c44a'); oval(ctx, 0, 13, 20, 7, '#fff0c066'); oval(ctx, 0, 24, 11, 3, '#fff0c055');
  oval(ctx, 0, 2, 25, 5, '#a08fd0');
  for (const a of [-1, 1]) { shape(ctx, [[0, 3], [a * 24, 3, a * 28, -13], [a * 12, -12, 0, 3]], color, false); shape(ctx, [[0, 3], [a * 18, -4, a * 17, -24], [a * 3, -16, 0, 3]], '#fff0f2', false); }
  shape(ctx, [[0, 4], [-14, -10, 0, -31], [14, -10, 0, 4]], color, false); shape(ctx, [[0, 2], [-7, -8, 0, -21], [7, -8, 0, 2]], '#fff8d8', false);
  ctx.restore();
}
/** A white bird going where it likes. */
function dove(ctx, x, y, s, turn, up = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(s, Math.abs(s));
  shape(ctx, [[-2, 0], [-14, -22 * up, -26, -26 * up], [-16, -2 * up, 10, 2]], '#e3d9f6', false);
  shape(ctx, [[-32, 7], [-29, -1], [-12, 0], [4, -9, 17, -4], [20, -2], [14, 9, -4, 8], [-18, 8, -32, 7]], WHITE, false);
  shape(ctx, [[-6, 1], [-2, -22 * up, -14, -33 * up], [12, -22 * up, 11, 1]], WHITE, false);
  shape(ctx, [[19, -4], [25, -1], [18, 0]], '#f5c08a', false); oval(ctx, 14, -3, 1.3, 1.5, '#6a5878');
  ctx.restore();
}
/** A trumpet tree with all its blossoms out, and a few already down. */
function blossom(ctx, x, low, s, roll, [one, two, three]) {
  ctx.save(); ctx.translate(x, low); ctx.scale(s, s);
  oval(ctx, 0, 4, 74, 9, '#ffffff66');
  shape(ctx, [[-14, 4], [-6, -60, -9, -120], [9, -120], [7, -60, 16, 4]], '#a98a94', false);
  for (const [a, b] of [[-62, -190], [58, -196], [-24, -220], [28, -226]]) stroke(ctx, [[0, -108], [a * .3, -150, a, b]], '#a98a94', 7);
  for (const [a, b, r] of [[-76, -182, 34], [74, -188, 36], [-44, -214, 40], [44, -222, 42], [0, -240, 44], [0, -196, 46], [-98, -160, 20], [100, -162, 21]]) oval(ctx, a, b, r * 1.12, r, one);
  for (const [a, b, r] of [[-60, -196, 27], [56, -204, 28], [-14, -250, 30], [16, -210, 32], [-84, -176, 18], [88, -182, 18]]) oval(ctx, a, b, r * 1.12, r, two);
  for (let n = 0; n < 34; n++) { const a = roll(0, 6.28), far = Math.sqrt(roll()); oval(ctx, Math.cos(a) * far * 100, -206 + Math.sin(a) * far * 56, 5.5, 5, n % 3 ? three : WHITE); }
  for (let n = 0; n < 12; n++) oval(ctx, roll(-90, 90), roll(-3, 10), 4.4, 2.4, n % 2 ? one : two);
  ctx.restore();
}
/** A plain paper lamp in a tree. */
function paperLamp(ctx, x, y, r, color, string) {
  box(ctx, x - .7, y - r - string, 1.4, string, '#8f7aa8'); oval(ctx, x, y, r * 1.6, r * 1.5, '#fff6d044');
  oval(ctx, x, y, r, r * .92, color); oval(ctx, x, y, r * .45, r * .92, '#ffffff80');
  round(ctx, x - r * .4, y - r * 1.04, r * .8, 4, 2, '#a68cc8', false); round(ctx, x - r * .4, y + r * .82, r * .8, 4, 2, '#a68cc8', false);
}
/** A white tent with a scalloped edge. */
function tent(ctx, x, w, top, low, color, text) {
  for (const a of [4, w - 9]) box(ctx, x + a, top + 40, 5, low - top - 40, '#c7b8de');
  shape(ctx, [[x - 10, top + 46], [x + w * .3, top + 30, x + w / 2, top - 8], [x + w * .7, top + 30, x + w + 10, top + 46]], WHITE, false);
  shape(ctx, [[x + w * .3, top + 46], [x + w * .44, top + 26, x + w / 2, top - 8], [x + w * .56, top + 26, x + w * .7, top + 46]], color, false);
  const many = Math.round(w / 18), each = (w + 20) / many;
  for (let n = 0; n < many; n++) oval(ctx, x - 10 + each * (n + .5), top + 46, each / 2, 10, n % 2 ? WHITE : color);
  stroke(ctx, [[x + w / 2, top - 6], [x + w / 2, top - 24]], '#c7b8de', 3); shape(ctx, [[x + w / 2, top - 25], [x + w / 2 + 22, top - 18], [x + w / 2, top - 11]], color, false);
  if (text) { round(ctx, x + w / 2 - 66, top + 62, 132, 26, 6, WHITE, false); words(ctx, text, x + w / 2, top + 81, 16, PLUM, { most: 120, weight: 950 }); }
}
function heart(ctx, x, y, s, color) { shape(ctx, [[x, y + s], [x - s * 1.7, y - s * .1, x - s * .9, y - s * .8], [x - s * .3, y - s * 1.1, x, y - s * .35], [x + s * .3, y - s * 1.1, x + s * .9, y - s * .8], [x + s * 1.7, y - s * .1, x, y + s]], color, false); }
function sapling(ctx, x, low, s) {
  oval(ctx, x, low, 20 * s, 6 * s, '#b79683'); box(ctx, x + 6 * s, low - 50 * s, 3 * s, 50 * s, '#d6b795');
  stroke(ctx, [[x, low - 2], [x - 2 * s, low - 24 * s, x + 1, low - 46 * s]], '#94b77c', 3.4 * s);
  for (const [a, b, turn] of [[-9, -24, .5], [9, -30, -.5], [-9, -40, .6], [9, -46, -.6], [0, -56, 1.57]]) oval(ctx, x + a * s, low + b * s, 10 * s, 5 * s, a > 0 ? MINT : GREEN, false, turn);
  box(ctx, x - 2 * s, low - 34 * s, 11 * s, 3 * s, ROSE);
}
function duck(ctx, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, Math.abs(s));
  oval(ctx, 0, 3, 24, 4, '#ffffff80'); shape(ctx, [[-20, -9], [-10, -5, 2, -8], [18, -10, 16, -1], [12, 5, -4, 4], [-16, 4, -20, -9]], color, false);
  oval(ctx, 13, -14, 7, 6.5, color); shape(ctx, [[18, -16], [27, -12], [18, -10]], '#f3c98c', false); oval(ctx, 15, -15, 1.2, 1.4, '#6a5878'); oval(ctx, -2, -3, 9, 4, '#ffffff70');
  ctx.restore();
}
function paint(ctx, width, height, bleed) {
  const roll = dice(515);
  fade(ctx, 0, -bleed, width, bleed + 400, '#a897e0', '#c6aeea', '#ecc0dc', '#ffd6c6', '#ffe9d2');
  for (let n = 0; n < 24; n++) oval(ctx, roll(0, width), roll(-bleed, 90), 1.5, 1.5, '#ffffffc0');
  oval(ctx, 1130, 318, 150, 140, '#fff4d850'); oval(ctx, 1130, 318, 104, 98, '#fff4d870'); oval(ctx, 1130, 318, 66, 66, '#fff6dc');
  for (let n = 0; n < 9; n++) { const x = 100 + n * 213 + roll(-30, 30), y = 70 + n * 67 % 170, color = n % 2 ? '#ffe3dcc0' : '#fff2ecc0'; oval(ctx, x, y, 84, 9, color); oval(ctx, x + 30, y - 7, 46, 9, color); oval(ctx, x - 34, y + 8, 50, 6, color); }
  // ---- the other side, still asleep
  for (let n = 0; n < 16; n++) { const x = n * 120 + 14, top = 318 + n * 37 % 34; box(ctx, x, top, 52, 80, '#cdb7e4'); box(ctx, x + 56, top + 18, 36, 70, '#d6c1e6'); for (let k = 0; k < 6; k++) box(ctx, x + 8 + k % 3 * 14, top + 10 + Math.floor(k / 3) * 16, 7, 6, (k + n) % 4 ? '#e0cfee' : '#fff0c4'); }
  for (const [y, tall, color] of [[384, 18, '#c3add9'], [398, 12, '#ae9fd0']]) for (let x = -60; x <= width; x += 60) oval(ctx, x + 30, y + Math.sin(x / width * Math.PI * 6 + tall) * tall * .7, 52, 24, color);
  // ---- the water
  fade(ctx, 0, 396, width, 96, '#d3c2ee', '#f3cbdc', '#ffdccb'); box(ctx, 0, 395, width, 3, '#fff3ee');
  for (let n = 0; n < 7; n++) box(ctx, 1130 - 62 + n * 7, 404 + n * 11, 124 - n * 14, 3, '#fff8e4c0');
  for (let n = 0; n < 90; n++) box(ctx, roll(0, width - 50), roll(402, 478), roll(14, 48), 2, n % 3 ? '#ffffff80' : '#b7a3e070');
  for (let n = 0; n < 34; n++) { const y = 410 + n * 23 % 62; lotusLight(ctx, 26 + n * 56.5 + roll(-12, 12), y, .32 + (y - 404) * .0085, [ROSE, '#ffd3b8', '#d3bdf4', '#fff'][n % 4]); }
  duck(ctx, 1210, 466, 1, WHITE); duck(ctx, 1166, 470, .6, '#fff0c8'); duck(ctx, 1140, 472, .6, '#fff0c8'); duck(ctx, 1112, 471, .55, '#fff0c8'); duck(ctx, 366, 462, -.9, WHITE);
  // (a little bridge, a good place to stand still)
  shape(ctx, [[978, 484], [1010, 440, 1070, 428], [1140, 424, 1130, 424], [1200, 428, 1262, 484], [1236, 486], [1190, 446, 1122, 444], [1050, 446, 1004, 486]], '#c4a0ac', false);
  stroke(ctx, [[984, 456], [1040, 402, 1122, 398], [1204, 402, 1258, 456]], '#d9b8bd', 5);
  for (let n = 0; n <= 10; n++) { const t = n / 10, a = 990 + 262 * t, b = 470 - 184 * t * (1 - t); box(ctx, a, b - 21, 4, 24, '#d9b8bd'); }
  folk(ctx, 1096, 430, .72, { shirt: WHITE, dress: LILAC, bun: -1, hair: '#b9aebf', arms: [[-14, -30], [16, -36]] }); folk(ctx, 1124, 430, .74, { shirt: '#9fc9e6', skin: '#a87552', arms: [[-14, -36], [14, -30]] }); // (slowly, there's no hurry)
  // ---- the shore
  for (let x = -40; x < width; x += 80) oval(ctx, x + 40, 494, 56, 16 + x / 80 % 3 * 3, '#c6e2bd');
  fade(ctx, 0, 492, width, 114, '#cde6bf', '#a9d3a8');
  shape(ctx, [[0, 552], [480, 530, 960, 552], [1440, 574, 1920, 552], [1920, 588], [1440, 610, 960, 588], [480, 566, 0, 588]], '#fbe8d6', false);
  for (let n = 0; n < 90; n++) { const x = roll(0, width), y = roll(496, 598); if (n % 3) stroke(ctx, [[x - 3, y - 6], [x, y], [x + 3, y - 7]], '#8fc79a', 1.8); else { oval(ctx, x, y, 3.8, 3, n % 2 ? WHITE : '#f0c5e2'); } }
  // (somebody small has been here with chalk)
  words(ctx, 'THANK YOU', 300, 565, 21, '#c3a3e2', { weight: 900, turn: -.02 }); words(ctx, 'HELLO!', 1010, 581, 21, '#9fc4e4', { weight: 900, turn: .03 }); words(ctx, 'YOU TOO', 1650, 576, 20, '#efa6bf', { weight: 900, turn: -.03 });
  for (const [x, y, s, c] of [[218, 561, 8, '#f3b0c6'], [384, 556, 8, '#f3b0c6'], [560, 556, 6, '#c3a3e2'], [1726, 566, 8, '#c3a3e2']]) heart(ctx, x, y, s, c);
  for (let n = 0; n < 6; n++) { ctx.lineWidth = 2.6; ctx.strokeStyle = ['#efa6bf', '#9fc4e4', '#c3a3e2'][n % 3]; ctx.strokeRect(1230 + n * 27, n % 2 ? 572 : 578, 25, 13); } // (hop!)
  ctx.lineWidth = 2.6; ctx.strokeStyle = '#f0bd7c'; oval(ctx, 760, 566, 14, 9, 'transparent', true); for (let n = 0; n < 8; n++) stroke(ctx, [[760 + Math.cos(n * .785) * 19, 566 + Math.sin(n * .785) * 12], [760 + Math.cos(n * .785) * 26, 566 + Math.sin(n * .785) * 16]], '#f0bd7c', 2.4);
  // ---- trees, with plain paper lamps in them
  const pinks = ['#f4b2cb', '#fbd0dd', '#ffe6ea'], lilacs = ['#c9b0ee', '#dfcdf6', '#f4eafc'], whites = ['#fbdccb', '#ffeadd', '#fff6ef'];
  for (const x of [-4, 1916]) blossom(ctx, x, 508, 1.02, dice(7), pinks);
  blossom(ctx, 660, 506, 1.1, roll, lilacs); blossom(ctx, 1300, 504, .84, roll, whites); blossom(ctx, 1600, 508, 1.14, roll, pinks);
  for (const [x, y, r, c, l] of [[74, 326, 13, '#ffe9c4', 26], [606, 340, 15, '#ffe9c4', 40], [728, 326, 13, '#ffd2dc', 30], [1252, 346, 11, '#e0cff8', 26], [1352, 356, 12, '#ffe9c4', 30], [1530, 336, 15, '#fff2d8', 34], [1678, 330, 13, '#e0cff8', 30], [1848, 330, 14, '#e0cff8', 30]]) paperLamp(ctx, x, y, r, c, l);
  // ---- giving blood (it's a very comfortable chair, and there are biscuits after)
  tent(ctx, 112, 224, 322, 520, ROSE, 'GIVE BLOOD');
  shape(ctx, [[146, 474], [166, 466], [190, 494], [238, 492], [248, 508], [180, 510]], '#a9c6ea', false); box(ctx, 176, 508, 5, 14, '#b6a8cc'); box(ctx, 232, 508, 5, 14, '#b6a8cc');
  stroke(ctx, [[184, 484], [206, 488], [240, 488]], '#8a8fc4', 10); stroke(ctx, [[166, 470], [184, 484]], '#8fd0bd', 17); oval(ctx, 159, 456, 10, 10, '#5d4a5c'); oval(ctx, 161, 458, 8, 8, '#e2b08c'); oval(ctx, 159, 457, 1.1, 1.3, '#4f3d50'); oval(ctx, 165, 457, 1.1, 1.3, '#4f3d50'); stroke(ctx, [[159, 461], [162, 464, 165, 461]], '#8a4f5c', 1.3);
  stroke(ctx, [[178, 474], [200, 476], [212, 470]], '#e2b08c', 5); heart(ctx, 215, 464, 6, ROSE);
  stroke(ctx, [[262, 520], [262, 438], [250, 438]], '#b6a8cc', 3); round(ctx, 243, 440, 14, 20, 4, '#eea2b4', false); stroke(ctx, [[250, 460], [246, 480, 206, 474]], '#eea2b4', 1.8);
  folk(ctx, 288, 522, 1, { shirt: WHITE, legs: '#a9c6ea', skin: '#b57f5c', bun: 1, arms: [[-20, -44], [12, -30]] });
  round(ctx, 316, 484, 48, 6, 2, WHITE, false); for (const a of [320, 356]) box(ctx, a, 490, 4, 32, '#c7b8de'); for (let n = 0; n < 3; n++) round(ctx, 322 + n * 13, 472, 9, 12, 2, ['#ffe0b8', MINT, '#cfe0f8'][n], false);
  // ---- a bath for the birds
  oval(ctx, 463, 522, 24, 6, '#c9bcd9'); shape(ctx, [[455, 522], [458, 482], [468, 482], [471, 522]], '#d9cee8', false); oval(ctx, 463, 480, 36, 11, '#e9e0f3'); oval(ctx, 463, 477, 30, 7.5, '#b9def0');
  stroke(ctx, [[446, 477], [458, 479]], '#ffffffd0', 2); stroke(ctx, [[466, 475], [482, 477]], '#ffffffd0', 2); heart(ctx, 463, 503, 5, ROSE);
  folk(ctx, 546, 526, 1.04, { shirt: '#ffd9a0', legs: '#8a8fc4', skin: '#e8bb95', arms: [[-18, -48], [16, -68]] }); folk(ctx, 582, 528, .7, { shirt: '#f3a0bd', dress: '#f3a0bd', bun: 1, skin: '#a87552', arms: [[-16, -70], [16, -72]] });
  for (const [x, y, s, turn, up] of [[470, 392, .95, -.8, 1], [430, 318, 1, -.5, .7], [506, 268, .9, -.35, 1.1], [398, 226, .8, -.5, 1], [472, 172, .72, -.2, .6], [560, 146, .62, -.2, 1], [340, 130, .5, -.3, .9]]) dove(ctx, x, y, s, turn, up);
  for (const [x, y, s, turn, up] of [[860, 180, .7, -.2, 1], [930, 148, .6, -.1, .6], [990, 182, .55, -.2, 1], [1440, 150, .62, -.25, .8], [1490, 118, .5, -.1, 1], [1786, 172, .6, -.3, 1]]) dove(ctx, x, y, s, turn, up);
  // ---- breakfast, for whoever comes
  for (const a of [748, 962]) box(ctx, a, 408, 5, 90, '#c7b8de');
  round(ctx, 740, 396, 236, 32, 8, WHITE, false); round(ctx, 744, 400, 228, 24, 6, '#cbeed6', false); words(ctx, 'BREAKFAST FOR ALL', 858, 418, 17, '#4f8a70', { most: 208, weight: 950 });
  folk(ctx, 800, 514, 1.02, { shirt: MINT, skin: '#c48a64', arms: [[-14, -32], [20, -40]] }); folk(ctx, 868, 514, 1.02, { shirt: '#ffd9a0', bun: 1, hair: '#b9aebf', arms: [[-16, -40], [16, -40]] }); folk(ctx, 924, 514, 1.02, { shirt: LILAC, skin: '#8f6248', arms: [[-16, -40], [14, -34]] });
  round(ctx, 752, 482, 212, 46, 4, '#fff3e6', false); box(ctx, 746, 478, 224, 8, '#e5c8b4'); for (let n = 0; n < 10; n++) shape(ctx, [[754 + n * 21, 486], [774 + n * 21, 486], [764 + n * 21, 499]], n % 2 ? '#d9c6f4' : '#ffd3dc', false);
  for (const [x, c] of [[784, '#b6c9e8'], [838, '#f2b9c6']]) { round(ctx, x - 20, 456, 40, 23, [3, 3, 9, 9], c, false); oval(ctx, x, 456, 20, 5, '#fff6dc'); stroke(ctx, [[x - 5, 446], [x + 2, 438, x - 4, 430]], '#ffffffd0', 3.4); }
  for (let n = 0; n < 4; n++) { shape(ctx, [[876 + n * 23, 467], [894 + n * 23, 467], [890 + n * 23, 478], [880 + n * 23, 478]], [WHITE, '#d9c6f4', '#cbeed6', WHITE][n], false); oval(ctx, 885 + n * 23, 467, 9, 3.4, '#fff0c8'); }
  folk(ctx, 1004, 534, .98, { shirt: '#9fc9e6', legs: '#a89ab8', hair: '#e2dbe8', skin: '#eec3a2', arms: [[-20, -40], [15, -30]] }); stroke(ctx, [[1019, 505], [1020, 534]], WOOD, 3.4); shape(ctx, [[976, 491], [992, 491], [988, 500], [980, 500]], WHITE, false);
  shape(ctx, [[712, 536], [708, 516, 718, 510], [728, 506, 734, 516], [742, 536]], '#e6cdb4', false); oval(ctx, 714, 506, 9, 8, '#e6cdb4'); oval(ctx, 720, 503, 4, 7, '#c9a48c'); oval(ctx, 706, 507, 2, 1.8, '#6a5878'); oval(ctx, 712, 504, 1.3, 1.5, '#6a5878'); shape(ctx, [[682, 529], [702, 529], [699, 538], [685, 538]], '#b9d6ee', false); // (whoever)
  // ---- a wood, some day
  for (const [x, low, s] of [[1386, 520, .95], [1440, 540, 1.05], [1494, 520, .85], [1212, 532, .8]]) sapling(ctx, x, low, s);
  folk(ctx, 1412, 526, .96, { shirt: ROSE, legs: '#8fb3a4', skin: '#8f6248', bun: -1, arms: [[-16, -34], [16, -36]] });
  folk(ctx, 1476, 546, .74, { shirt: '#ffe0a0', legs: '#8a8fc4', skin: '#e8bb95', arms: [[-20, -38], [14, -30]] }); round(ctx, 1444, 512, 17, 14, 3, '#9fc9e6', false); stroke(ctx, [[1445, 516], [1434, 509]], '#9fc9e6', 4); for (let n = 0; n < 3; n++) oval(ctx, 1431 - n * 3, 514 + n * 7, 1.8, 2.6, '#b9dcf4');
  folk(ctx, 1532, 530, 1, { shirt: '#a9c6ea', skin: '#d9a27c', arms: [[-16, -36], [17, -46]] }); stroke(ctx, [[1550, 470], [1552, 524]], WOOD, 4); shape(ctx, [[1545, 516], [1559, 516], [1557, 532], [1552, 537], [1547, 532]], '#b7b3cc', false);
  // ---- grandpa, a story, and the cat (who has heard it before)
  box(ctx, 1652, 480, 142, 8, '#dcb79f'); box(ctx, 1652, 494, 142, 7, '#dcb79f'); for (const a of [1662, 1778]) box(ctx, a, 478, 7, 58, '#b797a0');
  folk(ctx, 1692, 536, 1, { shirt: '#cbeed6', legs: '#a89ab8', hair: '#ece6f0', skin: '#e8bb95', sit: 1, arms: [[2, -36], [20, -38]] }); folk(ctx, 1734, 530, .74, { shirt: '#ffd3a8', legs: '#8a8fc4', skin: '#e2b08c', bun: 1, sit: 1, arms: [[-16, -40], [14, -32]] });
  box(ctx, 1648, 510, 150, 7, '#e8c6ae'); shape(ctx, [[1694, 492], [1709, 498], [1724, 492], [1724, 508], [1709, 514], [1694, 508]], WHITE, false); box(ctx, 1708, 498, 2, 15, LILAC);
  oval(ctx, 1776, 503, 15, 8, '#c9bcd6'); oval(ctx, 1764, 498, 7, 6.5, '#c9bcd6'); for (const a of [-4, 4]) shape(ctx, [[1764 + a - 3, 494], [1764 + a, 487], [1764 + a + 3, 494]], '#c9bcd6', false); stroke(ctx, [[1790, 504], [1800, 508, 1799, 520]], '#c9bcd6', 4);
  box(ctx, 1836, 474, 7, 58, WOOD); round(ctx, 1814, 432, 52, 44, 3, '#a9d0c4', false); shape(ctx, [[1808, 434], [1840, 412], [1872, 434]], '#d99fb2', false); box(ctx, 1819, 440, 42, 30, '#fff3e0');
  for (let n = 0; n < 6; n++) box(ctx, 1822 + n * 6.4, 446 + n % 3 * 2, 5, 24 - n % 3 * 2, [ROSE, '#9fc9e6', LILAC, '#ffd9a0'][n % 4]); words(ctx, 'TAKE A BOOK', 1840, 486, 9.5, PLUM, { outline: WHITE, weight: 900 });
  for (let n = 0; n < 6; n++) oval(ctx, 160 + n * 320, 404 + n % 2 * 16, 190, 7, '#ffffff66'); // (morning mist)
  wash(ctx, width, height, bleed, { veil: 'rgba(255,244,248,.2)', floor: '#b9a5d8', edge: '#7a659f' });
}

/** Everybody's in a good mood today. */
function smile(ctx, cx, y, w, unit, skin) {
  const face = y + 18 * unit;
  oval(ctx, cx, face, w * .37, 9.3 * unit, skin);
  for (const a of [-5, 5]) stroke(ctx, [[cx + a - 2.6, face - unit], [cx + a, face - 4.4 * unit, cx + a + 2.6, face - unit]], PROP, 1.8);
  shape(ctx, [[cx - 4.5, face + 2.5 * unit], [cx + 4.5, face + 2.5 * unit], [cx, face + 9 * unit, cx - 4.5, face + 2.5 * unit]], '#8a2734', false);
}
const neighbour = stander({ // (she has cooked too much again. On purpose)
  shirt: '#ee6f86', pants: '#3f6fa8', apron: '#fff3dc', hair: '#7a5a50', skin: '#f0b98c', handle: '#f0b98c', stool: '#4fa58a',
  chest(ctx, cx, y, w, unit) { shape(ctx, [[cx, y + 30 * unit], [cx - 12, y + 21 * unit, cx - 6, y + 15 * unit], [cx - 2, y + 13 * unit, cx, y + 18 * unit], [cx + 2, y + 13 * unit, cx + 6, y + 15 * unit], [cx + 12, y + 21 * unit, cx, y + 30 * unit]], '#ee6f86', false); },
  hat(ctx, cx, y, w, unit) { smile(ctx, cx, y, w, unit, '#f0b98c'); round(ctx, cx - w * .42, y + 4 * unit, w * .84, 4 * unit, 2, '#6f4fc4', false); oval(ctx, cx + w * .26, y + 5.5 * unit, 3.8, 3.8 * unit, '#ffd45e'); },
  tool(ctx, { x, y, w, h }) { // (a lunch box in three storeys)
    block(ctx, x, y, w, h, '#58b7d8', 4); for (const a of [.36, .64]) box(ctx, x + 2, y + h * a, w - 4, 1.8, PROP); box(ctx, x + 2.5, y + 2.5, w - 5, 1.8, '#dff6ff');
  },
});
const props = {
  mount: '#a98be0',
  fan(ctx, w, y, h, time) { // (a paper umbrella seen from above, turning)
    const cx = w / 2, cy = y + h / 2, r = h / 2 - 1.5, wide = (w / 2 - 1.5) / r;
    block(ctx, 0, y, w, h, '#6a45c8', 19);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(wide * .99, .99); ctx.rotate(time * 2.2);
    ctx.beginPath();
    for (let n = 0; n < 6; n++) { ctx.moveTo(0, 0); ctx.arc(0, 0, r - 2, n * Math.PI / 3, (n + .5) * Math.PI / 3); }
    ctx.fillStyle = '#fff3dc'; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = '#ff9fb4'; oval(ctx, 0, 0, r * .66, r * .66, 'transparent', true);
    for (let n = 0; n < 6; n++) { oval(ctx, r * .8, 0, 2, 2, n % 2 ? '#ffd45e' : '#ee6f86'); ctx.rotate(Math.PI / 3); }
    ctx.restore();
    ctx.strokeStyle = PROP; ctx.lineWidth = 2; oval(ctx, cx, cy, 5, 4.4, '#ee6f86', true);
  },
  lamp(ctx, w, y, h) { // (a plain paper lamp)
    oval(ctx, w / 2, y + h / 2, w * .6, h * .85, 'rgba(255,240,180,.4)');
    block(ctx, 0, y, w, h, '#ffdf94', 12);
    round(ctx, w * .22, y + 3, w * .56, h - 6, 10, '#fff6d6', false);
    for (const b of [.28, .43, .58, .73]) box(ctx, 4, y + h * b, w - 8, 1.6, '#d99a4a');
    for (const b of [1, h - 6]) { round(ctx, w * .24, y + b, w * .52, 5, 2, '#6f4fc4', false); }
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, '#2f9f8c', 7);
    round(ctx, 4.5, y + 4.5, w - 9, h - 9, 4, '#fffaf0', false);
    words(ctx, 'BE KIND', w / 2, y + 21, 14, '#1f7d6c', { most: w - 15, weight: 950 });
    words(ctx, "(IT'S FREE)", w / 2, y + 32, 9, '#d64f72', { most: w - 15, weight: 900 });
  },
  table(ctx, w, top, pole, base) { // (a garden bench, on one leg)
    trestle(ctx, pole, base, '#6f4fc4');
    block(ctx, 0, top.y, w, top.h, '#49a573', 3);
    box(ctx, 2.5, top.y + 2.5, w - 5, 3, '#a5e0b4'); box(ctx, 2.5, top.y + 8, w - 5, 2, PROP);
    for (const a of [.16, .84]) { box(ctx, w * a - 3, top.y + 2.5, 6, top.h - 5, '#2f7d57'); oval(ctx, w * a, top.y + 5.4, 1.2, 1.2, '#fff'); oval(ctx, w * a, top.y + 12.4, 1.2, 1.2, '#fff'); }
    if (pole.h > 44) for (const [s, b] of [[-1, 18], [1, 30]]) oval(ctx, pole.x + 6 + s * 1.6, pole.y + b, 2, 4, '#e6d6ff');
  },
  aunty(ctx, object, time) {
    neighbour(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 22) return;
    for (let n = 1, many = Math.round(stool.h / 20); n < many; n++) box(ctx, stool.x + 2, stool.y + stool.h * n / many, stool.w - 4, 2.2, PROP); // (garden crates)
    box(ctx, stool.x + 2.5, stool.y + 2.5, stool.w - 5, 3, '#b4ecd4');
  },
};
export const vesak = { width: TILE, paint, props };
