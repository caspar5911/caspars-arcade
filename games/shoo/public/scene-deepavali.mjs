// 🪔 Deepavali, the festival of lights: arches right over the street with peacocks, elephants and flowers made of a thousand bulbs,
// little lamps on every window sill, rangoli on the pavement, and shops full of saris, bangles and sweets that are open late.
import { block, box, dice, fade, oval, PROP, round, shape, stander, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const GOLD = '#ffc83d', PALE = '#ffedb0', TEAL = '#0fa396', AQUA = '#5fe0cf', BLUE = '#2f7fd6', VIOLET = '#6b3fc0', LILAC = '#c3a5f7', PINK = '#ff7fc0', ROSE = '#d8408f', NIGHT = '#3a1f78';
const LOW = 482, SPAN = 480; // (where the shops stand; how wide an arch is)

/** A neighbour about 70 high; `arms`: where the hands are. */
function folk(ctx, x, low, s, { shirt, skin = '#c98f66', hair = '#3f2c4c', legs = '#5a4f9c', dress, bun, arms = [[-14, -30], [14, -30]] }) {
  ctx.save(); ctx.translate(x, low); ctx.scale(s, s);
  if (dress) { for (const a of [-5, 5]) oval(ctx, a, -1, 4, 2.4, skin); shape(ctx, [[-8, -34], [8, -34], [13, -2], [-13, -2]], dress, false); box(ctx, -12, -7, 24, 3, GOLD); }
  else for (const a of [-8, 1]) round(ctx, a, -30, 7, 30, 2, legs, false);
  if (bun) oval(ctx, bun * 7, -68, 5, 5, hair);
  oval(ctx, 0, -61, 10, 10.5, hair);
  round(ctx, -10, -51, 20, 24, 7, shirt, false);
  arms.forEach(([a, b], n) => { stroke(ctx, [[n ? 8 : -8, -45], [a, b]], skin, 4.6); });
  oval(ctx, 0, -58, 8, 8, skin);
  for (const a of [-3, 3]) oval(ctx, a, -58.5, 1.1, 1.3, '#3f2c4c');
  stroke(ctx, [[-3, -55], [0, -52, 3, -55]], '#7a3f48', 1.3);
  ctx.restore();
}
/** Bulbs along a curve, each with its own little glow. */
function bulbs(ctx, x, y, cx, cy, x2, y2, many, r, ...colours) {
  let long = 0;
  for (let n = 0; n < 24; n++) { const t = (n + .5) / 24; long += Math.hypot((1 - t) * (cx - x) + t * (x2 - cx), (1 - t) * (cy - y) + t * (y2 - cy)) / 12; }
  const gap = long / many;
  const dots = (color, thick, every, from) => { // (a dotted line: one stroke for a whole string)
    ctx.strokeStyle = color; ctx.lineWidth = thick; ctx.setLineDash([.01, gap * every - .01]); ctx.lineDashOffset = -gap * from;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
  };
  ctx.save(); ctx.lineCap = 'round';
  dots('#ffe9a040', r * 4.2, 1, 0);
  colours.forEach((color, n) => dots(color, r * 2, colours.length, n));
  ctx.restore();
}
function petals(ctx, x, y, from, to, wide, many, color, turn = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  ctx.beginPath();
  for (let n = 0; n < many; n++) { ctx.moveTo(from, 0); ctx.quadraticCurveTo((from + to) / 2, -wide, to, 0); ctx.quadraticCurveTo((from + to) / 2, wide, from, 0); ctx.rotate(Math.PI * 2 / many); }
  ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}
/** A little clay lamp under the windows. */
function clayLamp(ctx, x, y, s) {
  oval(ctx, x, y - 8 * s, 13 * s, 14 * s, '#ffe9a04c');
  shape(ctx, [[x - 9 * s, y - 5 * s], [x + 9 * s, y - 5 * s], [x + 6 * s, y + 2 * s, x, y], [x - 6 * s, y + 2 * s, x - 9 * s, y - 5 * s]], '#d58fa0', false);
  shape(ctx, [[x - 3 * s, y - 6 * s], [x - 3 * s, y - 11 * s, x, y - 17 * s], [x + 3 * s, y - 11 * s, x + 3 * s, y - 6 * s]], '#fff6c8', false);
}
function feather(ctx, x, y, r) { oval(ctx, x, y, r, r * 1.15, TEAL); oval(ctx, x, y, r * .74, r * .84, GOLD); oval(ctx, x, y, r * .52, r * .58, AQUA); oval(ctx, x, y + 1, r * .27, r * .3, VIOLET); }
/** A peacock showing everybody everything he's got. */
function peacock(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  oval(ctx, 0, -8, 118, 112, '#5fe0cf28');
  for (const [r, many, size, off] of [[100, 6, 14.5, 0], [68, 5, 12, .5]]) for (let n = -many; n <= many; n++) {
    const a = n * (r > 80 ? .262 : .3), tx = Math.sin(a) * r, ty = 34 - Math.cos(a) * r;
    stroke(ctx, [[0, 40], [tx * .5, ty * .5 + 20, tx, ty]], n % 2 ? AQUA : '#2fc0a4', 3); feather(ctx, tx, ty, size - off);
  }
  shape(ctx, [[-20, 48], [-26, 14, -9, -4], [-13, -24, 0, -26], [13, -24, 9, -4], [26, 14, 20, 48], [0, 60, -20, 48]], BLUE, false);
  shape(ctx, [[-11, 50], [-15, 24, 0, 12], [15, 24, 11, 50], [0, 56, -11, 50]], '#6fb8ff', false);
  oval(ctx, 0, -22, 13, 13, BLUE);
  for (const a of [-9, 0, 9]) { stroke(ctx, [[0, -32], [a, -46]], GOLD, 2); oval(ctx, a, -48, 3.6, 3.6, PALE); }
  for (const a of [-5, 5]) { oval(ctx, a, -24, 4, 4.6, '#fff'); oval(ctx, a, -23.5, 1.9, 2.3, NIGHT); }
  shape(ctx, [[-4, -18], [4, -18], [0, -10]], GOLD, false);
  bulbs(ctx, -15, 36, 0, 56, 15, 36, 4, 2.2, PALE);
  ctx.restore();
}
/** An elephant in its best blanket; `way` 1: looks to the right. */
function elephant(ctx, x, y, s, way, coat = LILAC) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * way, s);
  stroke(ctx, [[-44, -8], [-56, 2, -52, 20]], coat, 4);
  for (const a of [-36, -16, 8, 25]) { round(ctx, a, 14, 15, 36, 5, a === -16 || a === 8 ? '#a687e2' : coat, false); box(ctx, a, 40, 15, 4, GOLD); }
  oval(ctx, -6, 0, 42, 30, coat);
  shape(ctx, [[-30, -25], [-6, -34, 14, -26], [18, 14], [-6, 20, -32, 14]], ROSE, false); shape(ctx, [[-32, 6], [-6, 13, 17, 6], [18, 14], [-6, 21, -33, 14]], GOLD, false);
  petals(ctx, -8, -9, 2, 13, 5, 6, PALE); for (let n = 0; n < 6; n++) oval(ctx, -29 + n * 9, 19 + (n % 5 ? 2 : 0), 2.8, 3.4, PALE);
  stroke(ctx, [[52, -14], [66, 14, 72, -14], [73, -30, 64, -36]], coat, 11);
  oval(ctx, 38, -20, 23, 22, coat);
  shape(ctx, [[27, -38], [6, -40, 9, -12], [14, 8, 30, -4]], '#a687e2', false);
  shape(ctx, [[36, -42], [46, -46, 54, -36], [50, -22, 46, -18], [40, -26, 36, -42]], GOLD, false); oval(ctx, 46, -31, 3.4, 3.4, ROSE);
  oval(ctx, 49, -17, 2.6, 3.2, NIGHT); stroke(ctx, [[50, -5], [58, 0, 64, -5]], '#fff8e0', 4);
  ctx.restore();
}
function paisley(ctx, x, y, s, way, one, two) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * way, s);
  shape(ctx, [[-16, 14], [-24, -14, 0, -22], [20, -30, 26, -12], [16, -18, 12, -8], [18, 24, -4, 24], [-12, 24, -16, 14]], one, false);
  shape(ctx, [[-8, 12], [-14, -6, 2, -10], [12, 14, -2, 17], [-6, 17, -8, 12]], two, false); oval(ctx, -1, 6, 3.4, 3.4, '#fff');
  ctx.restore();
}
/** One arch over the whole street, `motif` in its middle. */
function arch(ctx, x, n, motif) {
  const mid = x + SPAN / 2, far = x + SPAN;
  const [deep, light] = [['#0b7f86', AQUA], ['#0a8674', '#8ff0c0'], ['#6a3cb8', LILAC], ['#08897f', AQUA]][n];
  shape(ctx, [[x, 96], [mid, 26, far, 96], [far, 158], [mid, 92, x, 158]], deep, false);
  shape(ctx, [[x, 112], [mid, 42, far, 112], [far, 141], [mid, 75, x, 141]], '#ffffff22', false);
  for (let k = 1; k < 12; k++) { // (a row of drops in the arch, scallops under it)
    const t = k / 12, a = x + SPAN * t, up = 126.500 - 136 * t * (1 - t);
    if (k !== 6) petals(ctx, a, up, 2, 13, 5, 5, k % 2 ? GOLD : light, -Math.PI / 2);
  }
  for (let k = 0; k < 16; k++) { const t = (k + .5) / 16, a = x + SPAN * t, b = 158 - 132 * t * (1 - t); shape(ctx, [[a - 15, b - 4], [a - 13, b + 16, a, b + 18], [a + 13, b + 16, a + 15, b - 4]], k % 2 ? deep : TEAL, false); oval(ctx, a, b + 9, 3.6, 3.6, k % 2 ? PALE : PINK); }
  bulbs(ctx, x, 96, mid, 26, far, 96, 26, 3.2, PALE, '#fff', light); bulbs(ctx, x, 156, mid, 90, far, 156, 26, 2.8, PALE, light);
  for (let k = 0; k < 14; k++) { // (strings of light like rain)
    const t = (k + 1) / 15, a = x + SPAN * t, b = 178 - 132 * t * (1 - t);
    if (Math.abs(k - 6.5) < 4) continue;
    const drops = 3 + k * 5 % 4;
    box(ctx, a - .6, b, 1.2, drops * 14, '#c9b0ff80');
    bulbs(ctx, a, b + 14, a, b + drops * 7, a, b + drops * 14, drops - 1, 2.8, [PALE, AQUA, PINK][k % 3]);
  }
  motif(mid);
}
/** What holds the arches up. */
function column(ctx, x) {
  box(ctx, x - 17, 92, 34, 424, '#0b7f86'); box(ctx, x - 10, 100, 20, 410, '#17a99c');
  for (let n = 0; n < 9; n++) { const y = 176 + n * 37; shape(ctx, [[x, y - 15], [x + 10, y], [x, y + 15], [x - 10, y]], n % 2 ? VIOLET : GOLD, false); oval(ctx, x, y, 4, 4, n % 2 ? AQUA : '#fff'); }
  bulbs(ctx, x - 17, 176, x - 17, 340, x - 17, 500, 14, 2.4, PALE); bulbs(ctx, x + 17, 176, x + 17, 340, x + 17, 500, 14, 2.4, PALE);
  round(ctx, x - 26, 500, 52, 20, 5, '#0b7f86', false); box(ctx, x - 26, 504, 52, 4, GOLD);
  petals(ctx, x, 124, 5, 36, 11, 10, GOLD); petals(ctx, x, 124, 4, 25, 8, 8, PINK, .3); oval(ctx, x, 124, 9, 9, PALE);
}
function shop(ctx, x, w, top, wall, dark, trim, name, inside, roll) {
  shape(ctx, [[x - 6, top], [x + 8, top - 26], [x + w - 8, top - 26], [x + w + 6, top]], dark, false);
  box(ctx, x, top, w, LOW - top, wall); box(ctx, x - 6, top - 3, w + 12, 8, trim);
  bulbs(ctx, x - 4, top + 7, x + w / 2, top + 7, x + w + 4, top + 7, 16, 2.4, PALE, AQUA, PINK);
  const each = (w - 16) / 4;
  for (let n = 0; n < 4; n++) {
    const a = x + 16 + n * each, wide = each - 16, b = top + 22;
    round(ctx, a - 4, b - 8, wide + 8, 50, [wide / 2, wide / 2, 2, 2], trim, false);
    round(ctx, a, b - 4, wide, 46, [wide / 2, wide / 2, 0, 0], roll() < .75 ? '#ffe7a0' : '#6d54ae', false);
    box(ctx, a + wide / 2 - 1.5, b - 4, 3, 46, trim); box(ctx, a, b + 18, wide, 3, trim);
    box(ctx, a - 9, b + 42, wide + 18, 5, trim);
  }
  box(ctx, x, 334, w, 6, trim);
  for (let n = 0; n < 8; n++) clayLamp(ctx, x + w * (n + .5) / 8, 335, 1.12); // (a whole row, so everybody finds the way)
  round(ctx, x + 14, 343, w - 28, 28, 6, dark, false);
  const said = name.split('|'); // (two words where a column stands in the middle)
  said.forEach((word, n) => words(ctx, word, x + w * (n + .5) / said.length, 363, 18, PALE, { most: w / said.length - 50, weight: 950 }));
  fade(ctx, x + 12, 376, w - 24, LOW - 376, '#fff0b8', '#ffc98c');
  ctx.save(); ctx.beginPath(); ctx.rect(x + 12, 376, w - 24, LOW - 376); ctx.clip(); inside(x + 12, w - 24); ctx.restore();
  for (const a of [0, w - 12]) box(ctx, x + a, 371, 12, LOW - 371, dark);
}
/** Colours on the ground, made by hand and from the middle outwards. */
function rangoli(ctx, x, y, r, [one, two, three]) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, .33);
  oval(ctx, 0, 0, r * 1.12, r * 1.12, '#ffffff30');
  petals(ctx, 0, 0, r * .5, r * 1.1, r * .3, 12, one); petals(ctx, 0, 0, r * .6, r * .98, r * .14, 12, '#fff3c0');
  oval(ctx, 0, 0, r * .68, r * .68, two); petals(ctx, 0, 0, r * .18, r * .66, r * .24, 8, three); petals(ctx, 0, 0, r * .24, r * .54, r * .1, 8, '#fff');
  oval(ctx, 0, 0, r * .24, r * .24, one); oval(ctx, 0, 0, r * .13, r * .13, '#fff3c0');
  for (let n = 0; n < 16; n++) oval(ctx, Math.cos(n * Math.PI / 8) * r * 1.2, Math.sin(n * Math.PI / 8) * r * 1.2, 4.6, 7, n % 2 ? '#fff' : two);
  ctx.restore();
}
function sparkler(ctx, x, y, r) {
  oval(ctx, x, y, r * 1.2, r * 1.2, '#fff3b040');
  for (let n = 0; n < 12; n++) { const a = n * .5236, far = r * (n % 2 ? 1 : .66); stroke(ctx, [[x + Math.cos(a) * 3, y + Math.sin(a) * 3], [x + Math.cos(a) * far, y + Math.sin(a) * far]], n % 3 ? '#fff6cf' : '#ffd6f0', 1.8); }
  oval(ctx, x, y, 3.4, 3.4, '#fff');
}
const inside = {
  sweets(ctx, x, w) { // (every sweet there is, in heaps)
    for (let n = 0; n < 6; n++) {
      const a = x + 26 + n * (w - 52) / 5, color = ['#ff9fcb', '#a9e0a0', '#fff7e0', '#ffe07a', '#c9a8f0', '#9fe0d6'][n];
      for (let row = 0; row < 4; row++) for (let k = 0; k <= 3 - row; k++) { const c = a + (k - (3 - row) / 2) * 11, b = 438 - row * 10; if (n % 2) shape(ctx, [[c - 7, b], [c, b - 7], [c + 7, b], [c, b + 7]], color, false); else round(ctx, c - 5, b - 5, 10, 10, 3, color, false); }
      round(ctx, a - 25, 444, 50, 5, 2, '#e8d7f4', false);
    }
    box(ctx, x, 449, w, 34, '#a45a9c'); for (let n = 0; n * 28 < w; n++) petals(ctx, x + 14 + n * 28, 466, 2, 11, 4, 6, n % 2 ? GOLD : '#ffb8dc');
  },
  saris(ctx, x, w) { // (so many metres of cloth)
    for (let n = 0; n < 7; n++) {
      const a = x + 6 + n * (w - 12) / 7, wide = (w - 12) / 7 - 5, [color, edge] = [['#e2589c', GOLD], ['#17a99c', PALE], ['#7f55d0', '#ffb8dc'], ['#ffd45e', ROSE], ['#3f86dc', PALE], ['#4fbf8a', VIOLET], ['#c45fc0', AQUA]][n];
      shape(ctx, [[a, 380], [a + wide, 380], [a + wide - 3, 420, a + wide + 1, 470], [a + wide / 2, 477, a - 1, 470], [a + 3, 420, a, 380]], color, false);
      for (const c of [.3, .55, .8]) stroke(ctx, [[a + wide * c, 383], [a + wide * c - 2, 460]], '#ffffff3c', 2.4);
      box(ctx, a, 452, wide, 6, edge); box(ctx, a, 462, wide, 3, edge);
      for (let k = 0; k < 4; k++) oval(ctx, a + wide * (k % 2 ? .68 : .32), 394 + k * 14, 2.6, 2.6, edge);
    }
    box(ctx, x, 377, w, 5, '#c98fd0');
  },
  bangles(ctx, x, w) {
    for (let n = 0; n < 6; n++) {
      const a = x + 27 + n * (w - 54) / 5;
      box(ctx, a - 2, 384, 4, 92, '#a45a9c'); round(ctx, a - 15, 471, 30, 7, 3, '#a45a9c', false);
      for (let k = 0; k < 11; k++) round(ctx, a - 11 - k * .5, 388 + k * 7.6, 22 + k, 5.4, 2.7, ['#ff7fc0', PALE, '#38bfae', '#8f66dc', '#ffd45e'][(k + n * 2) % 5], false);
    }
  },
  flowers(ctx, x, w) {
    for (let n = 0; n < 15; n++) { const a = x + 11 + n * (w - 22) / 14, long = 6 + n * 3 % 4; for (let k = 0; k < long; k++) oval(ctx, a, 384 + k * 8.4, 6, 5, [[GOLD, '#ffe48a'], ['#fff', '#ffd6ea'], ['#ff9fcb', '#fff']][n % 3][k % 2]); }
    for (let n = 0; n < 5; n++) { const a = x + 30 + n * (w - 60) / 4; oval(ctx, a, 456, 24, 13, [GOLD, '#ff9fcb', '#fff'][n % 3]); round(ctx, a - 25, 457, 50, 22, [2, 2, 10, 10], '#a9749c', false); }
  },
  lights(ctx, x, w) {
    for (let n = 0; n < 7; n++) {
      const a = x + 22 + n * (w - 44) / 6, b = 408 + n % 3 * 15, color = ['#38bfae', '#ff7fc0', '#8f66dc', '#ffd45e'][n % 4];
      box(ctx, a - .8, 376, 1.6, b - 390, '#8a5a9c'); oval(ctx, a, b, 21, 21, '#fff8d070');
      shape(ctx, [[a - 7, b - 15], [a + 7, b - 15], [a + 14, b], [a + 6, b + 14], [a - 6, b + 14], [a - 14, b]], color, false); shape(ctx, [[a - 3, b - 12], [a + 3, b - 12], [a + 6, b], [a + 3, b + 11], [a - 3, b + 11], [a - 6, b]], '#fff6cf', false);
    }
    box(ctx, x, 460, w, 24, '#8a55b0'); for (let n = 0; n < 9; n++) oval(ctx, x + 16 + n * (w - 32) / 8, 459, 7, 6, ['#fff6cf', AQUA, '#ffb8dc'][n % 3]);
  },
  murukku(ctx, x, w) { // (crunchy, and round and round)
    for (let row = 0; row < 2; row++) { for (let n = 0; n < 8; n++) { const a = x + 22 + n * (w - 44) / 7, b = 398 + row * 34; stroke(ctx, [[a, b], [a + 4, b - 4, a + 5, b + 1], [a + 2, b + 8, a - 5, b + 4], [a - 11, b - 4, a - 1, b - 9], [a + 12, b - 9, a + 11, b + 3], [a + 7, b + 13, a - 6, b + 11]], '#d9a35c', 3.4); } box(ctx, x, 413 + row * 34, w, 5, '#a45a9c'); }
    for (let n = 0; n < 9; n++) { round(ctx, x + 9 + n * (w - 18) / 9, 459, 20, 22, 4, ['#ffe48a', '#b9ecd8', '#ffc0de'][n % 3], false); box(ctx, x + 11 + n * (w - 18) / 9, 455, 16, 5, ROSE); }
  },
};
function paint(ctx, width, height, bleed) {
  const roll = dice(1011);
  fade(ctx, 0, -bleed, width, bleed + 420, '#24125c', '#43208a', '#7a37a4', '#c062ae');
  for (let n = 0; n < 90; n++) oval(ctx, roll(0, width), roll(-bleed, 220), 1.3, 1.3, '#f2e4ff');
  for (let x = 0; x < width; x += 60) { // (home, for most people, is over there)
    const top = 196 + roll(-26, 26); box(ctx, x, top, 52, 220, '#5b3399');
    for (let y = top + 9; y < 230; y += 13) for (let a = x + 6; a < x + 46; a += 11) if (roll() < .5) box(ctx, a, y, 6, 6, roll() < .7 ? '#ffe59c' : '#9ff0e0');
  }
  box(ctx, 0, 370, width, LOW - 370, '#5b3399');
  const names = [['SWEETS', 'sweets', '#1f9c98', '#0b5f70', PALE], ['SARIS|SILK', 'saris', '#8a5cd0', '#4c2a94', '#ffd98a'], ['BANGLES', 'bangles', '#c8559f', '#7c2470', PALE],
    ['FLOWERS', 'flowers', '#2f9f80', '#0d6156', '#d8f7c8'], ['LIGHTS|BULBS', 'lights', '#4f74cf', '#283f9c', PALE], ['MURUKKU', 'murukku', '#a657b8', '#5f2a86', '#ffd98a']];
  names.forEach(([name, kind, wall, dark, trim], n) => shop(ctx, 10 + n * 320, 300, 236 + n % 2 * 8, wall, dark, trim, name, (x, w) => inside[kind](ctx, x, w), roll));
  // ---- the pavement, with all that light on it
  fade(ctx, 0, LOW, width, 126, '#8a5cc0', '#553094');
  for (let row = 0, y = LOW + 2; y < 606; row++) { const tall = 14 + row * 5; for (let x = -60 + row % 2 * 60; x < width; x += 120) round(ctx, x, y, 117, tall, 4, (x / 60 + row) % 4 < 2 ? '#8054ba' : '#7549b0', false); y += tall + 3; }
  for (let n = 0; n < 12; n++) oval(ctx, 80 + n * 160, 505 + n % 2 * 10, 74, 9, '#ffe2a03c');
  [[240, 562, 100, [ROSE, AQUA, GOLD]], [600, 556, 82, ['#38c8b4', '#ffe07a', '#c878e8']], [880, 566, 88, ['#ffd45e', PINK, '#38bfae']], [1200, 560, 104, ['#9f74f0', '#ffd45e', PINK]], [1560, 562, 86, [PINK, '#8fd8ff', '#ffe07a']], [1800, 566, 70, ['#38c8b4', LILAC, '#ffe07a']]].forEach(([x, y, r, c]) => rangoli(ctx, x, y, r, c));
  // ---- everybody is out
  folk(ctx, 372, 520, 1.06, { shirt: '#38bfae', dress: '#38bfae', bun: 1, skin: '#a9724f', arms: [[-15, -30], [18, -34]] });
  folk(ctx, 412, 522, .72, { shirt: '#ffd45e', legs: '#7f55d0', skin: '#c98f66', arms: [[-14, -34], [20, -60]] }); sparkler(ctx, 430, 470, 17);
  folk(ctx, 700, 520, 1.1, { shirt: '#e58ac0', legs: '#4f74cf', skin: '#e2ab80', arms: [[-17, -36], [17, -36]] }); round(ctx, 686, 474, 30, 13, 3, '#ffe07a', false); box(ctx, 699, 474, 4, 13, ROSE);
  folk(ctx, 748, 520, 1.04, { shirt: '#fff0c8', dress: '#8f66dc', bun: -1, skin: '#c98f66', arms: [[-18, -42], [14, -30]] });
  folk(ctx, 1040, 522, 1.02, { shirt: '#ff9fcb', dress: '#e2589c', bun: 1, skin: '#8f5f45', arms: [[-22, -26], [20, -28]] });
  folk(ctx, 1078, 524, .66, { shirt: '#9ff0e0', dress: '#38bfae', bun: -1, skin: '#a9724f', arms: [[-18, -56], [22, -58]] }); sparkler(ctx, 1095, 481, 15);
  // (somebody is still putting up lights)
  for (const a of [1356, 1384]) stroke(ctx, [[a, 520], [a + (a < 1370 ? 5 : -5), 408]], '#e8d7f4', 4);
  for (let n = 0; n < 6; n++) box(ctx, 1359, 424 + n * 17, 23, 3.4, '#e8d7f4');
  folk(ctx, 1370, 456, 1, { shirt: '#ffd45e', legs: '#4f74cf', skin: '#c98f66', arms: [[-18, -66], [22, -64]] });
  bulbs(ctx, 1296, 396, 1330, 420, 1352, 390, 7, 2.8, PALE, AQUA, PINK); bulbs(ctx, 1392, 392, 1420, 424, 1452, 380, 7, 2.8, PALE, PINK, AQUA);
  folk(ctx, 1650, 520, 1.08, { shirt: '#8fc8ff', legs: '#5a4f9c', skin: '#e9bd96', hair: '#6b5a86', arms: [[-15, -30], [17, -40]] }); round(ctx, 1658, 474, 20, 24, 4, '#38bfae', false); stroke(ctx, [[1662, 474], [1668, 464, 1674, 474]], PALE, 2);
  folk(ctx, 1696, 522, .7, { shirt: PINK, legs: '#17a99c', skin: '#dda57c', arms: [[-18, -58], [16, -40]] });
  // ---- the arches over the street
  arch(ctx, 0, 0, mid => { peacock(ctx, mid, 142, .92); for (const s of [-1, 1]) paisley(ctx, mid + s * 128, 140, .9, -s, GOLD, ROSE); });
  arch(ctx, SPAN, 1, mid => {
    for (const s of [-1, 1]) elephant(ctx, mid + s * 122, 158, .98, -s, s < 0 ? LILAC : '#d3bcff');
    petals(ctx, mid, 128, 6, 50, 15, 12, GOLD); petals(ctx, mid, 128, 5, 36, 11, 10, PINK, .3); petals(ctx, mid, 128, 4, 22, 7, 8, PALE); oval(ctx, mid, 128, 7, 7, ROSE);
    round(ctx, mid - 88, 214, 176, 32, 16, '#0b7f86', false); round(ctx, mid - 84, 218, 168, 24, 12, '#17a99c', false); words(ctx, 'HAPPY DEEPAVALI', mid, 236, 17, '#fff3c0', { most: 150, weight: 950 });
  });
  arch(ctx, SPAN * 2, 2, mid => {
    oval(ctx, mid, 142, 106, 106, '#ffe08a24'); petals(ctx, mid, 142, 12, 100, 21, 16, '#e07ad0'); petals(ctx, mid, 142, 12, 80, 18, 14, PINK, .2); petals(ctx, mid, 142, 10, 60, 15, 12, GOLD); petals(ctx, mid, 142, 8, 40, 11, 10, PALE, .3); oval(ctx, mid, 142, 13, 13, ROSE);
    for (let n = 0; n < 16; n++) oval(ctx, mid + Math.cos(n * Math.PI / 8) * 104, 142 + Math.sin(n * Math.PI / 8) * 104, 3.6, 3.6, '#fff6cf');
    for (const s of [-1, 1]) { petals(ctx, mid + s * 138, 142, 5, 32, 10, 9, AQUA); petals(ctx, mid + s * 138, 142, 4, 20, 7, 8, '#fff'); oval(ctx, mid + s * 138, 142, 6, 6, GOLD); }
  });
  arch(ctx, SPAN * 3, 3, mid => {
    for (const s of [-1, 1]) { // (two that have stopped quarrelling)
      ctx.save(); ctx.translate(mid + s * 34, 150); ctx.scale(-s, 1);
      for (let n = 0; n < 5; n++) { const tx = -58 - n * 15, ty = 58 - n * 20; stroke(ctx, [[-14, 8], [-54, 6 + n * 2, tx, ty]], n % 2 ? AQUA : '#2fc0a4', 5); feather(ctx, tx, ty, 13); }
      shape(ctx, [[-26, 14], [-20, -14, 4, -12], [2, -30, 8, -40], [24, -44, 22, -28], [18, -10, 22, 6], [8, 34, -26, 14]], BLUE, false); shape(ctx, [[-22, 12], [-10, -8, 6, 0], [0, 20, -22, 12]], '#6fb8ff', false);
      shape(ctx, [[22, -38], [32, -33], [22, -30]], GOLD, false); oval(ctx, 16, -36, 3.4, 3.8, '#fff'); oval(ctx, 17, -36, 1.7, 2, NIGHT);
      for (const a of [-5, 1, 7]) { stroke(ctx, [[13, -42], [13 + a, -55]], GOLD, 1.8); oval(ctx, 13 + a, -57, 3, 3, PALE); }
      for (const a of [-4, 6]) stroke(ctx, [[a, 22], [a + 2, 38]], GOLD, 3);
      ctx.restore();
    }
    shape(ctx, [[mid, 122], [mid - 17, 100, mid - 9, 92], [mid - 2, 88, mid, 97], [mid + 2, 88, mid + 9, 92], [mid + 17, 100, mid, 122]], PINK, false);
    for (const s of [-1, 1]) paisley(ctx, mid + s * 172, 140, .8, -s, PINK, PALE);
  });
  for (let n = 0; n <= 4; n++) column(ctx, n * SPAN);
  wash(ctx, width, height, bleed, { veil: 'rgba(168,128,214,.33)', floor: '#3d2478', edge: '#1d0f45' });
}

/** Everybody's in a good mood today. */
function smile(ctx, cx, y, w, unit, skin) {
  const face = y + 18 * unit;
  oval(ctx, cx, face, w * .37, 9.3 * unit, skin);
  for (const a of [-5, 5]) stroke(ctx, [[cx + a - 2.6, face - unit], [cx + a, face - 4.4 * unit, cx + a + 2.6, face - unit]], PROP, 1.8);
  shape(ctx, [[cx - 4.5, face + 2.5 * unit], [cx + 4.5, face + 2.5 * unit], [cx, face + 9 * unit, cx - 4.5, face + 2.5 * unit]], '#8a2734', false);
}
const electrician = stander({ // (one bulb to go, she says; she has said so for an hour)
  shirt: '#12b3a4', pants: '#5a2fae', hair: '#33243f', skin: '#dc9f72', handle: '#dc9f72', stool: '#ffd45e',
  chest(ctx, cx, y, w, unit) {
    stroke(ctx, [[cx - w * .36, y + 8 * unit], [cx - 2, y + 30 * unit, cx + w * .36, y + 20 * unit]], PROP, 1.8);
    [[-.24, 15, GOLD], [-.03, 22, '#ff5fae'], [.2, 22, '#fff']].forEach(([a, b, color]) => oval(ctx, cx + w * a, y + b * unit, 3.4, 4 * unit, color));
  },
  hat(ctx, cx, y, w, unit) {
    smile(ctx, cx, y, w, unit, '#dc9f72');
    round(ctx, cx - w * .39, y + 1, w * .78, 8 * unit, [8, 8, 1, 1], GOLD, false); box(ctx, cx - w / 2 + 1, y + 7 * unit, w - 2, 2.8 * unit, '#f29a1f'); box(ctx, cx - 2, y + 1, 4, 6 * unit, '#fff0b8');
  },
  tool(ctx, { x, y, w, h }) {
    oval(ctx, x + w / 2, y + h / 2, w * .95, h * .95, 'rgba(255,232,140,.35)');
    block(ctx, x, y, w, h, '#ffe871', 6); box(ctx, x + w - 5, y + 3, 3, h - 6, '#8a8fb0'); oval(ctx, x + w * .4, y + h * .4, 2, 2.4, '#fff');
  },
});
const props = {
  mount: '#ffc83d',
  fan(ctx, w, y, h, time) { // (bangles in a shop: they never hang still)
    block(ctx, 0, y, w, h, '#fff3cf', 7);
    box(ctx, 4, y + 5, w - 8, 3.5, '#0c9a8d');
    const many = 4, each = (w - 16) / many, r = h * .32;
    for (let n = 0; n < many; n++) {
      const cx = 8 + each * (n + .5) + Math.sin(time * 5 + n * 1.2) * 3, cy = y + h * .56, wide = Math.min(r, each * .62);
      ctx.strokeStyle = PROP; ctx.lineWidth = 7.4; oval(ctx, cx, cy, wide, r, 'transparent', true);
      ctx.strokeStyle = ['#ffb71f', '#f0409a', '#19c2ae', '#8a5be0'][n]; ctx.lineWidth = 4; oval(ctx, cx, cy, wide, r, 'transparent', true);
      oval(ctx, cx, cy + r, 2, 2, '#fff');
    }
  },
  lamp(ctx, w, y, h, time) { // (a party lamp, every pane another colour)
    oval(ctx, w / 2, y + h / 2, w * .6, h * .9, 'rgba(255,226,130,.26)');
    block(ctx, 0, y, w, h, '#ffb727', 8);
    box(ctx, 4, y + 2.5, w - 8, 3.5, '#c2267c'); box(ctx, 4, y + h - 6, w - 8, 3.5, '#c2267c');
    const many = Math.max(4, Math.round(w / 14)), each = (w - 8) / many, on = Math.floor(time * 3);
    for (let n = 0; n < many; n++) { const cx = 4 + each * (n + .5); shape(ctx, [[cx, y + 7.5], [cx + each * .46, y + h / 2], [cx, y + h - 7.5], [cx - each * .46, y + h / 2]], ['#fffbe0', '#0c9a8d', '#7a43d0'][(n + on) % 3], false); }
    for (const a of [.3, .5, .7]) oval(ctx, w * a, y + h + 3, 2.2, 3.4, GOLD);
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, GOLD, 7);
    round(ctx, 5, y + 5, w - 10, h - 10, 4, '#b01f74', false);
    words(ctx, 'SWEETS', w / 2, y + 21, 14, '#ffe27a', { most: w - 16, weight: 950 });
    words(ctx, 'DIET: TOMORROW', w / 2, y + 32, 8, '#fff', { most: w - 15, weight: 900 });
  },
  table(ctx, w, top, pole, base) { // (a shop table with a silk cloth)
    trestle(ctx, pole, base, '#8a5be0');
    block(ctx, 0, top.y, w, top.h, '#e0338c', 3);
    box(ctx, 2.5, top.y + 2.5, w - 5, 3, '#ff9fd0');
    const many = Math.round(w / 11), each = (w - 6) / many;
    for (let n = 0; n < many; n++) shape(ctx, [[3 + n * each, top.y + top.h - 2.5], [3 + (n + .5) * each, top.y + 7.5], [3 + (n + 1) * each, top.y + top.h - 2.5]], n % 2 ? '#2fd6c0' : GOLD, false);
    if (pole.h > 40) for (const a of [9, 17]) box(ctx, pole.x + 2, pole.y + a, pole.w - 4, 3.4, GOLD);
  },
  aunty(ctx, object, time) {
    electrician(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 20) return;
    const many = Math.round(stool.h / 15);
    for (let n = 1; n < many; n++) box(ctx, stool.x + 7, stool.y + stool.h * n / many - 2, stool.w - 14, 4, PROP); // (a ladder)
    for (const a of [6, stool.w - 8]) box(ctx, stool.x + a, stool.y + 3, 2, stool.h - 6, PROP);
  },
};
export const deepavali = { width: TILE, paint, props };
