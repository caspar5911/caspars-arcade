// 🏡 Hari Raya: everybody visits everybody. A wooden kampong house on stilts with its doors open and all the shoes outside, ketupat and
// light bulbs from palm to palm, light arches over the lane, a tent full of kueh and cookie jars, and a cat who knows every house.
import { block, box, dice, fade, oval, PROP, round, shape, stander, stroke, TILE, trestle, wash, words } from './scenekit.mjs';
import { TRIAL } from './trial.mjs';

const GOLD = '#ffd257', CREAM = '#fff4d4', GREEN = '#2fa87a', DEEP = '#0f6f58', LIME = '#a8d860', LEAF = '#5fb560', ROSE = '#f29ab0', TEAL = '#58c0b4', LILAC = '#b79be0';
const LOW = 506; // (where everything stands)

/** A neighbour about 70 high; `arms`: where the hands are. */
function folk(ctx, x, low, s, { shirt, skin = '#c98f66', hair = '#46373c', legs = '#5f7f94', dress, bun, arms = [[-14, -30], [14, -30]] }) {
  ctx.save(); ctx.translate(x, low); ctx.scale(s, s);
  if (dress) { for (const a of [-5, 5]) oval(ctx, a, -1, 4, 2.4, skin); shape(ctx, [[-8, -34], [8, -34], [13, -2], [-13, -2]], dress, false); }
  else for (const a of [-8, 1]) round(ctx, a, -30, 7, 30, 2, legs, false);
  if (bun) oval(ctx, bun * 7, -68, 5, 5, hair);
  oval(ctx, 0, -61, 10, 10.5, hair);
  round(ctx, -10, -51, 20, 24, 7, shirt, false);
  arms.forEach(([a, b], n) => { stroke(ctx, [[n ? 8 : -8, -45], [a, b]], skin, 4.6); });
  oval(ctx, 0, -58, 8, 8, skin);
  for (const a of [-3, 3]) oval(ctx, a, -58.5, 1.1, 1.3, '#46373c');
  stroke(ctx, [[-3, -55], [0, -52, 3, -55]], '#7a3f48', 1.3);
  ctx.restore();
}
/** Light bulbs along a curve: one dotted line for every colour. */
function bulbs(ctx, x, y, cx, cy, x2, y2, many, r, ...colours) {
  let long = 0;
  for (let n = 0; n < 24; n++) { const t = (n + .5) / 24; long += Math.hypot((1 - t) * (cx - x) + t * (x2 - cx), (1 - t) * (cy - y) + t * (y2 - cy)) / 12; }
  const gap = long / many;
  const dots = (color, thick, every, from) => {
    ctx.strokeStyle = color; ctx.lineWidth = thick; ctx.setLineDash([.01, gap * every - .01]); ctx.lineDashOffset = -gap * from;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
  };
  ctx.save(); ctx.lineCap = 'round';
  dots('#fff0a840', r * 5, 1, 0);
  colours.forEach((color, n) => dots(color, r * 2, colours.length, n));
  ctx.restore();
}
/** Rice in a little woven parcel (here only the parcel): two greens, over and under. */
function ketupat(ctx, x, y, s, turn = 0, one = LIME, two = LEAF) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(s, s);
  stroke(ctx, [[0, -20], [-7, -31, 0, -38], [7, -31, 0, -20]], two, 2.6);
  stroke(ctx, [[0, 18], [-3, 30, -11, 38]], one, 3.4); stroke(ctx, [[0, 18], [4, 30, 10, 41]], two, 3.4);
  ctx.rotate(Math.PI / 4);
  round(ctx, -15, -15, 30, 30, 4, one, false);
  ctx.beginPath();
  for (let n = 0; n < 16; n++) if ((n + Math.floor(n / 4)) % 2) ctx.rect(-15 + n % 4 * 7.5, -15 + Math.floor(n / 4) * 7.5, 7.5, 7.5);
  ctx.fillStyle = two; ctx.fill();
  ctx.restore();
}
function palm(ctx, x, low, top, s, lean = 0) {
  stroke(ctx, [[x, low], [x + lean * .2, (low + top) / 2, x + lean, top]], '#8f8a62', 11 * s);
  for (let n = 1; n < 8; n++) { const t = n / 8; box(ctx, x + lean * t * t - 5 * s, low + (top - low) * t, 10 * s, 2.4, '#b3ab7c'); }
  const a = x + lean;
  for (const [dx, dy, up] of [[-92, 34, -30], [92, 34, -30], [-78, -14, -48], [80, -16, -48], [-44, 66, -6], [46, 66, -6], [-26, -56, -44], [30, -56, -44]]) {
    shape(ctx, [[a, top], [a + dx * .5 * s, top + (up - 12) * s, a + dx * s, top + dy * s], [a + dx * .42 * s, top + (up + 16) * s, a, top]], dy > 40 ? '#3f9468' : '#58ad72', false);
  }
  for (const b of [-7, 6]) oval(ctx, a + b * s, top + 8 * s, 7 * s, 8 * s, '#c8b878');
}
/** Two by two by two, and nobody can ever find their own. */
function shoes(ctx, x, y, many) {
  for (let n = 0; n < many; n++) {
    const a = x + n * 21 + (n * 7 % 5), b = y + n * 5 % 9, color = ['#6fb7c8', '#e58fa6', '#8f7fc0', '#d9b063', '#74b98c', '#b58a72'][n % 6];
    for (const s of [0, 8.4]) { oval(ctx, a + s, b + (s && n % 3 === 1 ? 3 : 0), 3.7, 7.4, color, false, n % 4 === 2 ? .5 : 0); oval(ctx, a + s, b + 3 + (s && n % 3 === 1 ? 3 : 0), 2, 3, CREAM); }
  }
}
function cookieJar(ctx, x, low, s, color, lid = '#ee9aa6') {
  round(ctx, x - 11 * s, low - 26 * s, 22 * s, 26 * s, 4 * s, '#f4fbf2', false);
  round(ctx, x - 9 * s, low - 18 * s, 18 * s, 16.500 * s, 3 * s, color, false);
  for (const [a, b] of [[-5, -13], [3, -14], [-1, -7], [6, -6]]) oval(ctx, x + a * s, low + b * s, 2.6 * s, 2.2 * s, '#ffffff88');
  round(ctx, x - 12 * s, low - 32 * s, 24 * s, 7 * s, 3 * s, lid, false);
}
/** Kueh on a dish: layers, diamonds and little cups. */
function kueh(ctx, x, low, kind) {
  oval(ctx, x, low - 1, 27, 4.4, '#f8f4e4');
  for (let n = 0; n < 5; n++) {
    const a = x - 20 + n * 10;
    if (kind === 0) for (let k = 0; k < 4; k++) box(ctx, a - 4, low - 6 - k * 4, 8, 4, k % 2 ? '#fff' : '#f3a3bb'); // (nine layers, says grandma; peel them one by one)
    else if (kind === 1) { box(ctx, a - 4, low - 11, 8, 8, '#fff6e2'); box(ctx, a - 4, low - 17, 8, 7, '#7fcf86'); }
    else if (kind === 2) { oval(ctx, a, low - 7, 5, 5, '#8fd48c'); oval(ctx, a, low - 9, 3, 2, '#fff'); }
    else { round(ctx, a - 4.500, low - 10, 9, 7, 2, '#f7dc8a', false); oval(ctx, a, low - 11, 3, 2.4, '#d9a066'); }
  }
}
function cat(ctx, x, y, s, color, dark) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, Math.abs(s));
  stroke(ctx, [[-13, -3], [-27, -2, -24, -17], [-22, -25, -28, -27]], color, 5);
  shape(ctx, [[-16, 0], [-18, -22, 0, -28], [14, -20, 13, 0]], color, false); oval(ctx, 5, -8, 6, 9, CREAM);
  for (const a of [-7, 7]) shape(ctx, [[5 + a - 5, -36], [5 + a * 1.2, -50], [5 + a + 5, -36]], dark, false);
  oval(ctx, 5, -33, 13, 11.5, color); oval(ctx, 5, -28, 6, 4, CREAM); for (const a of [-1, 5, 11]) stroke(ctx, [[a, -43], [a, -39]], dark, 2);
  for (const a of [0, 10]) stroke(ctx, [[a - 2.4, -34], [a, -37, a + 2.4, -34]], '#46373c', 1.6);
  oval(ctx, 5, -30, 1.6, 1.2, '#d9808a');
  ctx.restore();
}
function curtain(ctx, x, y, w, h, color) { for (const s of [0, 1]) shape(ctx, s ? [[x + w, y], [x + w * .5, y], [x + w * .62, y + h * .6, x + w * .82, y + h], [x + w, y + h]] : [[x, y], [x + w * .5, y], [x + w * .38, y + h * .6, x + w * .18, y + h], [x, y + h]], color, false); }
/** A window with its shutters wide open. */
function openWindow(ctx, x, y, w, h, shut, cloth) {
  for (const a of [-w * .46, w]) { round(ctx, x + a, y - 2, w * .46, h + 4, 2, shut, false); for (let n = 0; n < 5; n++) box(ctx, x + a + 3, y + 5 + n * (h - 6) / 5, w * .46 - 6, 2.4, '#ffffff66'); }
  round(ctx, x - 4, y - 4, w + 8, h + 8, 3, CREAM, false); box(ctx, x, y, w, h, '#ffe9a4'); curtain(ctx, x, y, w, h, cloth);
}
/** The house: on stilts, with a roof like a hat, a verandah, and stairs in every colour. */
function house(ctx, x, w, wall, plank, roof, shut, cloth, small) {
  const floor = 448, eaves = 312, ridge = small ? 206 : 176, mid = x + w / 2;
  for (let n = 0; n < 6; n++) { box(ctx, x + 12 + n * (w - 36) / 5, floor, 12, LOW - floor, '#a87f64'); round(ctx, x + 7 + n * (w - 36) / 5, LOW - 9, 22, 12, 3, '#e6dcc0', false); }
  box(ctx, x, floor + 8, w, 26, '#0c53443c');
  box(ctx, x, eaves, w, floor - eaves, wall);
  for (let n = 1; n < 9; n++) box(ctx, x, eaves + n * 15, w, 2, plank);
  // (the door, and the people waving in it)
  round(ctx, mid - 46, 330, 92, 118, [8, 8, 0, 0], CREAM, false); fade(ctx, mid - 39, 337, 78, 111, '#fff3b4', '#ffd98a'); curtain(ctx, mid - 39, 337, 78, 66, cloth);
  for (const s of [-1, 1]) { round(ctx, mid + s * 59 - 13, 332, 26, 116, 3, shut, false); for (const b of [342, 378, 414]) round(ctx, mid + s * 59 - 8, b, 16, 26, 3, '#ffffff55', false); }
  const each = (w / 2 - 78) / (small ? 1 : 2), wide = Math.min(44, each * .48);
  for (let n = 0; n < (small ? 1 : 2); n++) for (const s of [0, 1]) openWindow(ctx, (s ? mid + 78 : x) + each * (n + .5) - wide / 2, 344, wide, 56, shut, cloth);
  // (the roof)
  shape(ctx, [[x - 34, eaves + 8], [x + 14, ridge + 60, x + 62, ridge], [x + w - 62, ridge], [x + w - 14, ridge + 60, x + w + 34, eaves + 8]], roof, false);
  for (let row = 1; row < 6; row++) { const t = row / 6, inset = 62 - 96 * t * (.6 + .4 * t); stroke(ctx, [[x + inset + 6, ridge + (eaves - ridge) * t], [x + w - inset - 6, ridge + (eaves - ridge) * t]], '#ffffff2e', 3); }
  round(ctx, x + 54, ridge - 7, w - 108, 12, 5, CREAM, false); for (const [a, s] of [[x + 60, -1], [x + w - 60, 1]]) stroke(ctx, [[a, ridge], [a + s * 8, ridge - 12, a + s * 4, ridge - 24]], CREAM, 6);
  const gable = small ? 46 : 62; // (a little gable over the door, with cut wood)
  shape(ctx, [[mid - gable - 16, eaves + 8], [mid, eaves - gable - 14], [mid + gable + 16, eaves + 8]], CREAM, false); shape(ctx, [[mid - gable, eaves + 3], [mid, eaves - gable], [mid + gable, eaves + 3]], wall, false);
  for (let n = -2; n <= 2; n++) { stroke(ctx, [[mid, eaves], [mid + n * gable * .3, eaves - gable * (.74 - Math.abs(n) * .2)]], CREAM, 4); } oval(ctx, mid, eaves - 2, 13, 11, GOLD);
  box(ctx, x - 34, eaves + 4, w + 68, 7, CREAM);
  ctx.beginPath(); for (let a = x - 30; a < x + w + 26; a += 14) { ctx.moveTo(a, eaves + 11); ctx.lineTo(a + 12, eaves + 11); ctx.lineTo(a + 6, eaves + 21); } ctx.fillStyle = CREAM; ctx.fill();
  bulbs(ctx, x - 32, eaves + 7, mid, eaves + 7, x + w + 32, eaves + 7, Math.round(w / 17), 3, '#fff6c4', GOLD, '#b8f0d0');
  // (the verandah)
  for (const [a, b] of [[x - 8, mid - 48], [mid + 48, x + w + 8]]) { box(ctx, a, 416, b - a, 5, CREAM); for (let k = a + 4; k < b - 4; k += 13) { box(ctx, k, 420, 4, 28, CREAM); oval(ctx, k + 2, 433, 4.4, 4.4, CREAM); } }
  box(ctx, x - 12, floor - 2, w + 24, 10, '#dcb082');
  for (let n = 0; n < 4; n++) { const half = 40 + n * 6; box(ctx, mid - half, floor + 8 + n * 13, half * 2, 13, n % 2 ? '#e8cfa6' : '#f2dfba'); ctx.beginPath(); for (let a = mid - half + 5; a < mid + half - 9; a += 11) ctx.rect(a, floor + 11 + n * 13, 8, 8); ctx.fillStyle = n % 2 ? TEAL : '#e9a6b4'; ctx.fill(); }
}
/** An arch of lights over the lane, with one very big ketupat. */
function lightArch(ctx, x, w, words1) {
  const mid = x + w / 2;
  for (const a of [x, x + w]) { box(ctx, a - 10, 190, 20, 318, DEEP); box(ctx, a - 5, 196, 10, 306, '#2f9f7c'); for (let n = 0; n < 7; n++) shape(ctx, [[a, 212 + n * 42], [a + 7, 224 + n * 42], [a, 236 + n * 42], [a - 7, 224 + n * 42]], n % 2 ? CREAM : GOLD, false); round(ctx, a - 17, 494, 34, 16, 4, DEEP, false); }
  const curve = (up, color, thick) => stroke(ctx, [[x, 200 + up], [mid, 64 + up * 1.2, x + w, 200 + up]], color, thick);
  curve(0, DEEP, 26); curve(0, '#2f9f7c', 15); curve(44, DEEP, 8);
  for (let n = 1; n < 12; n++) { const t = n / 12, a = x + w * t, b = 200 - 272 * t * (1 - t); stroke(ctx, [[a, b + 10], [a, b + 42 + 18 * t * (1 - t)]], DEEP, 4); oval(ctx, a, b, 5, 5, n % 2 ? CREAM : GOLD); }
  bulbs(ctx, x, 187, mid, 51, x + w, 187, 24, 3.2, '#fff6c4', GOLD); bulbs(ctx, x, 213, mid, 77, x + w, 213, 22, 2.8, '#b8f0d0', '#fff6c4'); bulbs(ctx, x, 246, mid, 120, x + w, 246, 20, 2.6, GOLD, '#fff6c4');
  for (const a of [x, x + w]) for (const s of [-10, 10]) bulbs(ctx, a + s, 210, a + s, 350, a + s, 490, 14, 2.3, '#fff6c4');
  oval(ctx, mid, 164, 62, 62, '#fff0a838'); ketupat(ctx, mid, 160, 2, 0, '#c4e878', '#58b870');
  for (const s of [-1, 1]) ketupat(ctx, mid + s * 70, 214, .82, s * .1, GOLD, '#f0b84c');
  if (words1) { round(ctx, mid - 92, 246, 184, 30, 10, CREAM, false); round(ctx, mid - 88, 250, 176, 22, 8, GREEN, false); words(ctx, words1, mid, 267, 15.5, CREAM, { most: 160, weight: 950 }); }
}
function paint(ctx, width, height, bleed) {
  const roll = dice(1444);
  fade(ctx, 0, -bleed, width, bleed + 440, '#0d5a52', '#1a7a66', '#58a983', ...TRIAL ? ['#a6dcb8', '#f0f3cc'] : ['#d5cf8c', '#ffe3a0']);
  for (let n = 0; n < 60; n++) oval(ctx, roll(0, width), roll(-bleed, 190), 1.4, 1.4, '#fff8d8');
  for (let n = 0; n < 8; n++) { const x = 120 + n * 240 + roll(-30, 30), y = 206 + n * 41 % 90; oval(ctx, x, y, 90, 8, '#ffe9b066'); oval(ctx, x + 34, y - 7, 48, 8, '#ffe9b066'); }
  for (let n = 0; n < 20; n++) { // (flats: visitors there too)
    const x = n * 96 + 6, top = 268 + n * 53 % 62, w = 60 + n * 13 % 24; box(ctx, x, top, w, 240, n % 2 ? '#6fae8c' : '#7fb890');
    for (let y = top + 9; y < 400; y += 15) for (let a = x + 7; a < x + w - 8; a += 13) if (roll() < .5) box(ctx, a, y, 7, 7, '#ffefb0');
  }
  for (let x = -50; x < width; x += 64) oval(ctx, x + 32, 440 + Math.sin(x / width * Math.PI * 8) * 8, 50, 40, x / 64 % 2 > 0 ? '#58a578' : '#64b082');
  box(ctx, 0, 446, width, 62, '#4f9f74');
  for (const [x, top, s, lean] of [[24, 214, .95, -14], [1944, 214, .95, -14], [548, 226, .8, 12], [800, 206, .92, -16], [1122, 220, .84, 12], [1486, 212, .84, -10], [1726, 220, .92, 14]]) palm(ctx, x, LOW, top, s, lean);
  // ---- the ground: grass, and a lane from door to door
  fade(ctx, 0, LOW - 4, width, 104, '#8cc487', '#6db07c');
  shape(ctx, [[0, 542], [240, 522, 480, 534], [960, 556, 1440, 534], [1680, 524, 1920, 542], [1920, 600], [0, 600]], '#f0d9a4', false);
  for (let n = 0; n < 70; n++) { const x = roll(0, width), y = roll(550, 597); oval(ctx, x, y, roll(6, 16), 2.6, n % 2 ? '#e4c88c' : '#f8e6bc'); }
  for (let n = 0; n < 50; n++) { const x = roll(0, width), y = roll(506, 526); stroke(ctx, [[x - 3, y - 7], [x, y], [x + 4, y - 7]], '#a8d894', 2); }
  // ---- the first house: come up!
  house(ctx, 76, 400, '#8fd0c0', '#74b8aa', '#c98f78', '#f2b65c', ROSE);
  folk(ctx, 262, 448, .96, { shirt: GOLD, legs: '#6f8fb8', skin: '#b57f5c', arms: [[-20, -66], [14, -32]] }); folk(ctx, 294, 448, .92, { shirt: '#c9a2e4', dress: '#c9a2e4', bun: 1, skin: '#d9a27c', arms: [[-12, -34], [18, -64]] });
  for (const [a, c] of [[106, ROSE], [130, GOLD], [406, TEAL], [430, LILAC]]) { round(ctx, a - 12, 428, 25, 20, 7, c, false); oval(ctx, a, 438, 3, 3, CREAM); } // (cushions)
  shoes(ctx, 128, 522, 5); shoes(ctx, 338, 520, 6); cat(ctx, 318, 487, .78, '#eeb47c', '#cf8f5c');
  // ---- the arch, and a family with a lot to carry
  lightArch(ctx, 536, 240, 'SELAMAT HARI RAYA');
  folk(ctx, 604, 540, 1.1, { shirt: '#58b7a0', legs: '#4f8f84', skin: '#b57f5c', arms: [[-16, -30], [18, -36]] }); round(ctx, 614, 498, 22, 26, 4, '#f3a3bb', false); for (const b of [506, 514]) box(ctx, 614, b, 22, 2, CREAM); stroke(ctx, [[617, 498], [625, 486, 633, 498]], CREAM, 2.4);
  folk(ctx, 654, 540, 1.06, { shirt: '#f6c26a', dress: '#f6c26a', bun: 1, skin: '#d9a27c', arms: [[-15, -32], [16, -32]] }); folk(ctx, 688, 544, .72, { shirt: '#8fc0ea', legs: '#6f8fb8', skin: '#c98f66', arms: [[-16, -48], [16, -68]] }); folk(ctx, 716, 542, .6, { shirt: ROSE, dress: ROSE, bun: -1, skin: '#d9a27c', arms: [[-14, -66], [16, -62]] });
  // ---- a tent full of things to eat
  for (const a of [838, 1088]) box(ctx, a, 350, 6, 158, CREAM);
  shape(ctx, [[822, 366], [900, 330, 966, 288], [1032, 330, 1110, 366]], CREAM, false); shape(ctx, [[886, 366], [936, 332, 966, 288], [996, 332, 1046, 366]], TEAL, false);
  for (let n = 0; n < 12; n++) oval(ctx, 834 + n * 24, 366, 12, 11, n % 2 ? CREAM : TEAL); bulbs(ctx, 826, 382, 966, 412, 1106, 382, 16, 3, '#fff6c4', GOLD);
  for (let n = 0; n < 5; n++) ketupat(ctx, 866 + n * 50, 410 + n % 2 * 9, .56, (n - 2) * .06);
  folk(ctx, 872, 510, 1.02, { shirt: '#e58fa6', bun: 1, skin: '#c98f66', arms: [[-15, -34], [18, -40]] }); folk(ctx, 962, 510, 1, { shirt: CREAM, skin: '#8f6248', arms: [[-18, -40], [18, -40]] }); folk(ctx, 1052, 510, 1.02, { shirt: '#8fc0ea', skin: '#e8bb95', arms: [[-18, -38], [14, -32]] });
  box(ctx, 842, 476, 250, 40, '#4fb08e'); box(ctx, 838, 472, 258, 7, CREAM); ctx.beginPath(); for (let n = 0; n < 12; n++) { ctx.moveTo(846 + n * 20.5, 516); ctx.lineTo(856 + n * 20.5, 498); ctx.lineTo(866 + n * 20.5, 516); } ctx.fillStyle = GOLD; ctx.fill();
  kueh(ctx, 872, 471, 0); kueh(ctx, 930, 471, 1); kueh(ctx, 986, 471, 2); kueh(ctx, 1040, 471, 3); cookieJar(ctx, 1080, 472, .9, '#f0cf84');
  folk(ctx, 1118, 542, .74, { shirt: '#f6c26a', legs: '#4f8f84', skin: '#b57f5c', arms: [[-20, -58], [15, -32]] });
  // ---- the second house, where the jars are
  house(ctx, 1168, 268, '#f7dca0', '#e4c480', '#7fae9c', '#5fb0a8', '#8fc0ea', true);
  folk(ctx, 1302, 448, .94, { shirt: '#74c09a', skin: '#c98f66', bun: -1, dress: '#74c09a', arms: [[-19, -64], [20, -64]] });
  for (let n = 0; n < 3; n++) { cookieJar(ctx, 1186 + n * 25, 416, .82, ['#f0cf84', '#f3b7c4', '#c8e29a'][n], [ROSE, TEAL, LILAC][n]); cookieJar(ctx, 1366 + n * 25, 416, .82, ['#c8e29a', '#f0cf84', '#e6c0a0'][n], [GOLD, ROSE, TEAL][n]); }
  shoes(ctx, 1186, 522, 4); shoes(ctx, 1362, 521, 4);
  for (const a of [1392, 1452]) { ctx.lineWidth = 3; ctx.strokeStyle = '#7f9f98'; oval(ctx, a, 540, 17, 17, 'transparent', true); } stroke(ctx, [[1392, 540], [1408, 514], [1440, 514], [1420, 540], [1392, 540]], '#e58fa6', 3.6); stroke(ctx, [[1452, 540], [1438, 506], [1428, 504]], '#e58fa6', 3.6); stroke(ctx, [[1420, 540], [1406, 506]], '#e58fa6', 3.6); round(ctx, 1397, 501, 19, 6, 3, '#a87f64', false); round(ctx, 1444, 504, 24, 17, 3, '#e4c08a', false); // (and the bicycle)
  // ---- the second arch, and weaving in the shade
  lightArch(ctx, 1498, 214, '');
  folk(ctx, 1572, 542, 1.06, { shirt: LILAC, legs: '#6f7fb0', skin: '#e8bb95', arms: [[-15, -30], [18, -62]] }); folk(ctx, 1628, 542, 1.08, { shirt: '#74c09a', dress: '#74c09a', bun: 1, hair: '#cfc6c0', skin: '#b57f5c', arms: [[-19, -62], [14, -32]] }); folk(ctx, 1660, 544, .66, { shirt: GOLD, legs: '#4f8f84', skin: '#b57f5c', arms: [[-14, -56], [15, -34]] });
  round(ctx, 1752, 484, 144, 8, 3, '#dcb082', false); for (const a of [1762, 1880]) box(ctx, a, 490, 8, 38, '#b98a64');
  for (const [x, shirt, skin, hair] of [[1786, '#f3a3bb', '#c98f66', '#cfc6c0'], [1850, '#8fc0ea', '#d9a27c', '#46373c']]) { folk(ctx, x, 518, 1, { shirt, dress: shirt, skin, hair, bun: 1, arms: [[-8, -30], [10, -30]] }); ketupat(ctx, x + 1, 490, .55); }
  for (const [a, b] of [[1770, 536], [1792, 541], [1814, 536], [1836, 541], [1858, 536], [1803, 526], [1825, 526]]) ketupat(ctx, a, b, .5, a % 3 * .3); cat(ctx, 1732, 532, -.72, '#e9e2d4', '#b9b0a4');
  // ---- from palm to palm
  for (let n = 0; n < 6; n++) {
    const x = n * 320, deep = n % 2 ? 44 : 58;
    stroke(ctx, [[x, 72], [x + 160, 72 + deep * 2, x + 320, 72]], '#0f5f50', 2.4); bulbs(ctx, x, 77, x + 160, 77 + deep * 2, x + 320, 77, 20, 3.4, '#fff6c4', GOLD, '#b8f0d0');
    for (const t of [.14, .32, .5, .68, .86]) {
      if (t === (n % 3 === 1 ? .86 : n % 3 === 2 ? .14 : 0)) continue; // (none in front of the arches)
      const golden = t === .32 || t === .68;
      ketupat(ctx, x + 320 * t, 72 + 4 * deep * t * (1 - t) + 34, t === .5 ? .82 : .66, (t - .5) * .3, golden ? GOLD : LIME, golden ? '#f0b84c' : LEAF);
    }
  }
  for (let n = 0; n <= 6; n++) { oval(ctx, n * 320, 74, 9, 9, GOLD); oval(ctx, n * 320, 74, 4.5, 4.5, CREAM); }
  wash(ctx, width, height, bleed, { veil: 'rgba(226,240,200,.24)', floor: '#2c7a5e', edge: '#124a3a' });
}

/** Everybody's in a good mood today. */
function smile(ctx, cx, y, w, unit, skin) {
  const face = y + 18 * unit;
  oval(ctx, cx, face, w * .37, 9.3 * unit, skin);
  for (const a of [-5, 5]) stroke(ctx, [[cx + a - 2.6, face - unit], [cx + a, face - 4.4 * unit, cx + a + 2.6, face - unit]], PROP, 1.8);
  shape(ctx, [[cx - 4.5, face + 2.5 * unit], [cx + 4.5, face + 2.5 * unit], [cx, face + 9 * unit, cx - 4.5, face + 2.5 * unit]], '#8a2734', false);
}
const baker = stander({ // (have one. Have two. You're so thin!)
  shirt: '#9a4fc0', pants: '#2f5f9c', apron: '#fff0c4', hair: '#4a342e', skin: '#d69a6e', handle: '#d69a6e', stool: '#e58a4e',
  chest(ctx, cx, y, w, unit) { round(ctx, cx - w * .17, y + 21 * unit, w * .34, 10 * unit, 3, '#ff9fb4', false); box(ctx, cx - w * .27, y + 12 * unit, w * .54, 2.6 * unit, '#e23f6d'); },
  hat(ctx, cx, y, w, unit) { smile(ctx, cx, y, w, unit, '#d69a6e'); round(ctx, cx - w * .36, y + 1, w * .72, 8 * unit, [7, 7, 2, 2], '#fffaf0', false); box(ctx, cx - w * .36, y + 6.5 * unit, w * .72, 2.4 * unit, '#e23f6d'); },
  tool(ctx, { x, y, w, h }) { block(ctx, x, y, w, h, '#ffe9a6', 3); box(ctx, x + 1.5, y + 1.5, w - 3, 4.6, '#e23f6d'); oval(ctx, x + w * .36, y + h * .66, 2.4, 2.2, '#c97f3a'); oval(ctx, x + w * .68, y + h * .72, 2.2, 2, '#c97f3a'); },
});
const props = {
  mount: '#ffd257',
  fan(ctx, w, y, h, time) { // (the big fan from the living room: there are thirty visitors)
    const cx = w / 2, cy = y + h / 2, r = h / 2 - 2, wide = (w / 2 - 2) / r;
    block(ctx, 0, y, w, h, '#ffd257', 20);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(wide * .93, .91);
    oval(ctx, 0, 0, r, r, '#4a3a8c');
    ctx.rotate(time * 9);
    for (let n = 0; n < 3; n++) { oval(ctx, r * .5, r * .12, r * .42, r * .34, '#8ff0e0'); oval(ctx, r * .5, r * .02, r * .28, r * .14, '#e2fffa'); ctx.rotate(Math.PI * 2 / 3); }
    ctx.restore();
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#fff4d4';
    for (const k of [.4, .7, .93]) oval(ctx, cx, cy, r * wide * k * .93, r * k * .91, 'transparent', true);
    ctx.lineWidth = 2; ctx.strokeStyle = PROP; oval(ctx, cx, cy, 7, 6, '#e23f6d', true);
    for (const a of [-1, 1]) for (const b of [-1, 1]) oval(ctx, cx + a * (w / 2 - 9), cy + b * (h / 2 - 8), 1.6, 1.6, PROP);
  },
  lamp(ctx, w, y, h, time) { // (somebody has made a lamp out of a cookie jar)
    oval(ctx, w / 2, y + h * .7, w * .58, h * .8, 'rgba(255,236,150,.32)');
    block(ctx, 0, y + 9, w, h - 9, '#fff0b4', 6);
    const many = Math.max(4, Math.round(w / 13));
    for (let n = 0; n < many; n++) { const a = 9 + n * (w - 18) / (many - 1); oval(ctx, a, y + 20.5, 4.8, 4.2, n % 2 ? '#d98f45' : '#8f5fc0'); oval(ctx, a, y + 19.8, 1.5, 1.3, '#fff'); }
    block(ctx, 0, y, w, 14, '#e23f6d', 5);
    box(ctx, 5, y + 3.5, w - 10, 2.4, '#ff9fba');
    for (let n = 0; n < 8; n++) box(ctx, 7 + n * (w - 16) / 7, y + 7.5, 2, 4, '#9c1f48');
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, '#8a4fb8', 7);
    round(ctx, 4.5, y + 4.5, w - 9, h - 9, 4, '#fff8dc', false);
    words(ctx, 'COME IN!', w / 2, y + 20.5, 13.5, '#d62f62', { most: w - 14, weight: 950 });
    words(ctx, 'EAT FIRST', w / 2, y + 32, 9.5, '#5f3490', { most: w - 16, weight: 900 });
  },
  table(ctx, w, top, pole, base) { // (the good tablecloth)
    trestle(ctx, pole, base, '#e58a4e');
    block(ctx, 0, top.y, w, top.h, '#8a4fb8', 3);
    box(ctx, 2.5, top.y + 2.5, w - 5, 3.5, '#fff4d4');
    const many = Math.round(w / 10), each = (w - 6) / many;
    ctx.beginPath(); for (let n = 0; n < many; n++) { ctx.moveTo(3 + n * each, top.y + 8); ctx.lineTo(3 + (n + 1) * each, top.y + 8); ctx.lineTo(3 + (n + .5) * each, top.y + top.h - 3); } ctx.fillStyle = '#ffd257'; ctx.fill();
    if (pole.h > 40) for (const a of [9, 17]) box(ctx, pole.x + 2, pole.y + a, pole.w - 4, 3, '#ffd257');
  },
  aunty(ctx, object, time) {
    baker(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 24) return;
    const many = Math.max(1, Math.round(stool.h / 22)), tall = stool.h / many; // (cushions, all of them)
    for (let n = 0; n < many; n++) { block(ctx, stool.x, stool.y + n * tall, stool.w, tall, ['#e23f6d', '#ffd257', '#3fb8a8'][n % 3], 7); }
  },
};
export const hariraya = { width: TILE, paint, props };
