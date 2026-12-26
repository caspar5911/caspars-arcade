// 🌾 Pongal, the harvest festival, early in the morning: old shophouses in every colour, sugarcane taller than the shops, garlands by
// the metre, cows who have dressed up, a kolam on the ground, and far back a pot that boils over (everybody cheers: it should!).
import { block, box, dice, fade, oval, PROP, round, shape, stander, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const SUN = '#ffd84a', LEAF = '#4fae4f', FRESH = '#8fd05c', DEEP = '#2f8a4a', SKY = '#1f93cf', PINK = '#f58ab4', CREAM = '#fff6dc', PURPLE = '#94699c';
const LOW = 482; // (where the houses stand)

/** A neighbour about 70 high; `arms`: where the hands are. */
function folk(ctx, x, low, s, { shirt, skin = '#c98f66', hair = '#4f3d48', legs = '#6f86b0', dress, bun, arms = [[-14, -30], [14, -30]] }) {
  ctx.save(); ctx.translate(x, low); ctx.scale(s, s);
  if (dress) { for (const a of [-5, 5]) oval(ctx, a, -1, 4, 2.4, skin); shape(ctx, [[-8, -34], [8, -34], [13, -2], [-13, -2]], dress, false); box(ctx, -12, -7, 24, 3, SUN); }
  else for (const a of [-8, 1]) round(ctx, a, -30, 7, 30, 2, legs, false);
  if (bun) oval(ctx, bun * 7, -68, 5, 5, hair);
  oval(ctx, 0, -61, 10, 10.5, hair);
  round(ctx, -10, -51, 20, 24, 7, shirt, false);
  arms.forEach(([a, b], n) => { stroke(ctx, [[n ? 8 : -8, -45], [a, b]], skin, 4.6); });
  oval(ctx, 0, -58, 8, 8, skin);
  for (const a of [-3, 3]) oval(ctx, a, -58.5, 1.1, 1.3, '#4a3540');
  stroke(ctx, [[-3, -55], [0, -52, 3, -55]], '#7a3f48', 1.3);
  ctx.restore();
}
/** Flowers on a string between two points, hanging `deep`. */
function garland(ctx, x, y, x2, y2, deep, many, r, ...colours) {
  if (many > 5) { // (a long one is a dotted line for every colour)
    const long = Math.hypot(x2 - x, y2 - y), gap = (long + 8 * deep * deep / 3 / Math.max(1, long)) / many;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = r * 2; ctx.setLineDash([.01, gap * colours.length - .01]);
    colours.forEach((color, n) => {
      ctx.strokeStyle = color; ctx.lineDashOffset = -gap * n;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + x2) / 2, (y + y2) / 2 + 2 * deep, x2, y2); ctx.stroke();
    });
    ctx.restore();
    return;
  }
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    oval(ctx, x + (x2 - x) * t, y + (y2 - y) * t + 4 * deep * t * (1 - t), r, r * .92, colours[n % colours.length]);
  }
}
function bloom(ctx, x, y, r, color, heart = '#ffeb9c') {
  for (let n = 0; n < 6; n++) oval(ctx, x + Math.cos(n * 1.047) * r * .55, y + Math.sin(n * 1.047) * r * .55, r * .5, r * .5, color);
  oval(ctx, x, y, r * .42, r * .42, heart);
}
/** A long leaf from its stalk, `len` out in the direction `turn`. */
function leaf(ctx, x, y, len, wide, turn, color, rib = '#d3eea0', veins = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  shape(ctx, [[0, 0], [len * .3, -wide, len, 0], [len * .3, wide, 0, 0]], color, false);
  if (rib) stroke(ctx, [[0, 0], [len * .92, 0]], rib, Math.max(1.4, wide * .09));
  if (veins) {
    ctx.beginPath(); ctx.strokeStyle = rib; ctx.lineWidth = 1.2;
    for (let n = 1; n <= veins; n++) { const a = len * n / (veins + 1.4), b = wide * .42 * Math.sin(Math.PI * Math.min(1, n / (veins + 1) + .12)); ctx.moveTo(a + 7, -b); ctx.lineTo(a, 0); ctx.lineTo(a + 7, b); }
    ctx.stroke();
  }
  ctx.restore();
}
function banana(ctx, x, low, s, fruit = false) {
  shape(ctx, [[x - 11 * s, low], [x - 7 * s, low - 112 * s], [x + 7 * s, low - 112 * s], [x + 11 * s, low]], '#b5c96f', false);
  for (const a of [-4, 3]) stroke(ctx, [[x + a * s, low - 4], [x + a * .7 * s, low - 104 * s]], '#8fae55', 2 * s);
  for (const [turn, len, color] of [[-2.75, 104, DEEP], [-.4, 108, DEEP], [-2.25, 122, LEAF], [-.95, 118, LEAF], [-1.62, 124, FRESH], [.12, 82, LEAF], [3.02, 84, LEAF]]) leaf(ctx, x, low - 108 * s, len * s, 34 * s, turn, color, '#d9f0a6', 6);
  if (fruit) for (let row = 0; row < 4; row++) for (let n = -2; n <= 2; n++) oval(ctx, x + (22 + n * (5 - row * .6)) * s, low - (92 - row * 11) * s, 3.4 * s, 8 * s, n % 2 ? '#f7e070' : '#e7cf55', false, n * .16);
}
/** A bundle of sugarcane, purple and green, with its leaves still on. */
function canes(ctx, x, low, tall, many, lean = 0, spread = 7) {
  for (let n = 0; n < many; n++) {
    const side = n - (many - 1) / 2, foot = x + side * 5.5, top = x + side * spread + lean, up = low - tall + Math.abs(side) * 9;
    for (const [dx, dy] of [[-34, -16], [36, -22], [-22, -52], [24, -56], [2, -66]]) stroke(ctx, [[top, up + 5], [top + dx * .5, up + dy * 1.25, top + dx, up + dy * .45]], (n + dx) % 2 ? FRESH : LEAF, 4);
    stroke(ctx, [[foot, low], [top, up]], n % 2 ? '#a6bf62' : PURPLE, 6.5);
    for (let k = 1; k < 9; k++) { const t = k / 9; box(ctx, foot + (top - foot) * t - 3.6, low + (up - low) * t, 7.2, 2, '#efe6c0'); }
  }
  for (const t of [.22, .6]) round(ctx, x + lean * t - many * 3.4, low - tall * t, many * 6.8, 6, 3, SUN, false);
}
/** An old shophouse with louvred shutters; `inside(left, wide)` fills the shop. */
function shophouse(ctx, x, w, top, [wall, trim, shut], roof, name, inside) {
  if (roof) {
    box(ctx, x, top - 24, w, 26, wall);
    shape(ctx, [[x + w * .2, top - 23], [x + w * .28, top - 26, x + w * .3, top - 42], [x + w / 2, top - 72, x + w * .7, top - 42], [x + w * .72, top - 26, x + w * .8, top - 23]], wall, false);
    stroke(ctx, [[x + w * .2, top - 25], [x + w * .28, top - 27, x + w * .3, top - 42], [x + w / 2, top - 72, x + w * .7, top - 42], [x + w * .72, top - 27, x + w * .8, top - 25]], trim, 5);
    bloom(ctx, x + w / 2, top - 34, 12, trim, shut);
    for (const a of [9, w - 9]) { round(ctx, x + a - 6, top - 42, 12, 18, [6, 6, 2, 2], trim, false); oval(ctx, x + a, top - 45, 4, 5, trim); }
  } else {
    shape(ctx, [[x - 9, top], [x + 12, top - 40], [x + w - 12, top - 40], [x + w + 9, top]], '#d98f6c', false);
    for (let n = 0; n < 11; n++) stroke(ctx, [[x + 14 + n * (w - 28) / 10, top - 38], [x - 6 + n * (w + 12) / 10, top - 2]], '#eab292', 3);
    round(ctx, x + 6, top - 45, w - 12, 8, 4, '#e8b08c', false);
  }
  box(ctx, x, top, w, LOW - top, wall);
  box(ctx, x - 4, top - 2, w + 8, 8, trim);
  const each = (w - 18) / 3;
  for (let n = 0; n < 3; n++) {
    const a = x + 15 + n * each, wide = each - 12, b = top + 20;
    round(ctx, a - 3, b - 3, wide + 6, 88, [wide / 2, wide / 2, 0, 0], trim, false);
    round(ctx, a, b, wide, 82, [wide / 2 - 2, wide / 2 - 2, 0, 0], '#fff1c4', false);
    for (const s of [0, 1]) {
      const at = a + s * (wide * .66), leafW = wide * .34;
      box(ctx, at, b + 20, leafW, 62, shut);
      for (let k = 0; k < 5; k++) box(ctx, at + 2, b + 26 + k * 11, leafW - 4, 2.2, trim);
    }
    box(ctx, a - 5, b + 84, wide + 10, 6, trim);
  }
  garland(ctx, x + 14, 319, x + w - 14, 319, 0, 10, 5, trim, shut);
  box(ctx, x - 2, 330, w + 4, 8, trim);
  box(ctx, x + 10, 338, w - 20, LOW - 338, '#ffe6ae');
  inside?.(x + 10, w - 20);
  for (const a of [0, w - 12]) { box(ctx, x + a, 338, 12, LOW - 338, trim); box(ctx, x + a - 2, 338, 16, 7, shut); box(ctx, x + a - 2, LOW - 12, 16, 12, shut); }
  if (name) { round(ctx, x + 16, 342, w - 32, 27, 5, shut, false); words(ctx, name, x + w / 2, 361, 16, CREAM, { most: w - 48, weight: 950 }); }
}
/** A market stall with a striped roof. */
function stall(ctx, x, w, low, one, two, fill) {
  for (const a of [4, w - 9]) box(ctx, x + a, low - 112, 5, 112, '#c8a070');
  fill(x + 9, w - 18);
  box(ctx, x, low - 40, w, 40, '#dcb27c'); box(ctx, x - 3, low - 44, w + 6, 8, '#f1d2a0');
  for (let a = x + 8; a < x + w - 4; a += 19) box(ctx, a, low - 34, 2, 32, '#c39660');
  const many = Math.round(w / 20), each = (w + 16) / many;
  for (let n = 0; n < many; n++) {
    const a = x - 8 + n * each, up = x + 6 + n * (w - 12) / many, color = n % 2 ? one : two;
    shape(ctx, [[up, low - 143], [up + (w - 12) / many, low - 143], [a + each, low - 111], [a, low - 111]], color, false);
    oval(ctx, a + each / 2, low - 111, each / 2, 8, color);
  }
}
function cow(ctx, x, y, s, coat, patch, horn, tilt = 0, flowers = PINK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  oval(ctx, 26, 58, 58, 40, coat); oval(ctx, 48, 44, 20, 15, patch);
  round(ctx, -21, 6, 42, 72, 16, coat, false);
  garland(ctx, -25, 30, 25, 30, 22, 9, 6.6, SUN, '#fff', flowers);
  shape(ctx, [[-8, 72], [-7, 58, 0, 58], [7, 58, 8, 72]], '#e6bd4e', false); oval(ctx, 0, 73, 3, 3, '#b98f38');
  ctx.rotate(tilt);
  for (const a of [-1, 1]) {
    oval(ctx, a * 32, -8, 14, 7.5, coat, false, a * .3); oval(ctx, a * 32, -7, 9, 4, '#f6bdb8', false, a * .3);
    stroke(ctx, [[a * 11, -22], [a * 27, -28, a * 21, -50]], horn, 7.5); oval(ctx, a * 21, -51, 5, 5, SUN);
    stroke(ctx, [[a * 21, -32], [a * 26, -30]], '#fff', 3);
  }
  shape(ctx, [[-20, -20], [0, -33, 20, -20], [25, 6, 14, 30], [0, 38, -14, 30], [-25, 6, -20, -20]], coat, false);
  shape(ctx, [[2, -26], [20, -20], [24, 0, 17, 8], [4, 4, 2, -26]], patch, false);
  oval(ctx, 0, 25, 18, 13, '#f8c6bc');
  for (const a of [-1, 1]) { oval(ctx, a * 7, 22, 2.6, 3.4, '#c98582'); oval(ctx, a * 11, 0, 4, 5, '#5b4350'); oval(ctx, a * 11 + 1.2, -2, 1.5, 1.6, '#fff'); stroke(ctx, [[a * 14, 2], [a * 18, 1]], '#5b4350', 1.5); }
  stroke(ctx, [[-7, 30], [0, 35, 7, 30]], '#b56f72', 2);
  garland(ctx, -17, -22, 17, -22, -3, 5, 5, flowers, SUN); bloom(ctx, 0, -17, 8, '#fff', SUN);
  ctx.restore();
}
/** The pot, very far back, and very full. */
function potOver(ctx, x, low, s) {
  ctx.save(); ctx.translate(x, low); ctx.scale(s, s);
  oval(ctx, 0, -52, 96, 92, '#fff3b466');
  for (const a of [-1, 1]) canes(ctx, a * 78, 4, 176, 3, -a * 52, 6);
  for (const a of [-30, 0, 30]) round(ctx, a - 12, -15, 24, 15, 3, '#d39a7c', false);
  for (const a of [-16, 2, 18]) shape(ctx, [[a - 7, -8], [a - 6, -20, a, -28], [a + 7, -18, a + 7, -8]], '#ffe07a', false);
  shape(ctx, [[-22, -76], [-54, -62, -48, -38], [-40, -16, 0, -16], [40, -16, 48, -38], [54, -62, 22, -76]], '#d9a06a', false);
  stroke(ctx, [[-46, -45], [0, -30, 46, -45]], '#fff', 3.4);
  for (let n = -4; n <= 4; n++) oval(ctx, n * 9.6, -47 + Math.cos(n * .36) * 5, 2.4, 2.4, '#fff');
  for (const [turn, len] of [[-2.7, 34], [-.44, 34], [2.8, 26], [.34, 26]]) leaf(ctx, 0, -73, len, 9, turn, LEAF);
  round(ctx, -27, -86, 54, 12, 5, '#c98d58', false);
  for (const [a, b, r] of [[-21, -88, 12], [-8, -95, 14], [9, -95, 14], [22, -88, 12], [-32, -78, 9], [-37, -66, 7], [33, -77, 9], [38, -63, 7], [40, -52, 5]]) oval(ctx, a, b, r, r * .9, '#fffdf2');
  for (const [a, k] of [[-18, 1], [2, -1], [20, 1]]) stroke(ctx, [[a, -112], [a + 13 * k, -128, a, -142], [a - 12 * k, -156, a + 3, -172]], '#ffffffc0', 6);
  ctx.restore();
}
/** Dots and one line that finds its way round all of them, drawn before breakfast. */
function kolam(ctx, x, y, r, tint) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, .33);
  for (let n = 0; n < 8; n++) {
    ctx.save(); ctx.rotate(n * Math.PI / 4);
    shape(ctx, [[r * .2, 0], [r * .5, -r * .3, r * .82, 0], [r * .5, r * .3, r * .2, 0]], n % 2 ? tint : '#ffe88a', false);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(r * .2, 0); ctx.quadraticCurveTo(r * .5, -r * .34, r * .86, 0); ctx.quadraticCurveTo(r * .5, r * .34, r * .2, 0);
    ctx.moveTo(r * .7, -r * .24); ctx.quadraticCurveTo(r * 1.12, 0, r * .7, r * .24); ctx.stroke();
    oval(ctx, r * .5, 0, 5, 5, '#fff'); oval(ctx, r * 1.02, 0, 4.5, 4.5, '#fff');
    ctx.rotate(Math.PI / 8); oval(ctx, r * .8, 0, 5, 5, '#fff'); oval(ctx, r * .5, 0, 4, 4, '#fff');
    ctx.restore();
  }
  garland(ctx, -r * 1.3, 0, 0, r * 1.3, 0, 7, 5, '#fff'); garland(ctx, 0, r * 1.3, r * 1.3, 0, 0, 7, 5, '#fff'); garland(ctx, r * 1.3, 0, 0, -r * 1.3, 0, 7, 5, '#fff'); garland(ctx, 0, -r * 1.3, -r * 1.3, 0, 0, 7, 5, '#fff');
  oval(ctx, 0, 0, r * .19, r * .19, '#fff'); oval(ctx, 0, 0, r * .12, r * .12, tint);
  ctx.restore();
}
function kite(ctx, x, y, s, one, two, turn) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(s, s);
  shape(ctx, [[0, -26], [20, 0], [0, 26], [-20, 0]], one, false); shape(ctx, [[0, -26], [20, 0], [0, 0]], two, false); shape(ctx, [[0, 26], [-20, 0], [0, 0]], two, false);
  stroke(ctx, [[0, 26], [14, 44, 0, 58], [-14, 74, 2, 90]], '#fff', 2);
  for (const [a, b] of [[7, 42], [-6, 68]]) shape(ctx, [[a - 7, b - 4], [a + 7, b + 4], [a + 7, b - 4], [a - 7, b + 4]], one, false);
  ctx.restore();
}
function hen(ctx, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, 1.0 * Math.abs(s));
  for (const a of [-3, 4]) stroke(ctx, [[a, -6], [a, 0], [a + 4, 0]], '#dfae52', 2);
  shape(ctx, [[-20, -26], [-12, -4, 4, -5], [18, -8, 14, -32], [6, -32], [4, -18, -8, -18], [-14, -20, -20, -26]], color, false);
  oval(ctx, 10, -33, 6, 6, color); shape(ctx, [[15, -35], [21, -32], [15, -30]], '#e8bd56', false); oval(ctx, 9, -40, 4, 3, '#f08c90'); oval(ctx, 11, -34, 1.2, 1.2, '#5b4350');
  oval(ctx, -3, -14, 7, 4.5, '#ffffff80');
  ctx.restore();
}
function paint(ctx, width, height, bleed) {
  const roll = dice(141);
  fade(ctx, 0, -bleed, width, bleed + 440, '#7cc9f2', '#a9def5', '#e4f3dc', '#fff0a8', '#ffe07c');
  // ---- the sun has got up early too
  const shine = ctx.createRadialGradient(1125, 236, 80, 1125, 236, 330); shine.addColorStop(0, '#fffbdcc0'); shine.addColorStop(1, '#fffbdc00');
  for (let n = 0; n < 18; n++) { const a = n * Math.PI / 9; shape(ctx, [[1125, 236], [1125 + Math.cos(a - .07) * 330, 236 + Math.sin(a - .07) * 330], [1125 + Math.cos(a + .07) * 330, 236 + Math.sin(a + .07) * 330]], shine, false); }
  oval(ctx, 1125, 236, 116, 116, '#fff4b080'); oval(ctx, 1125, 236, 80, 80, '#fff0a0'); oval(ctx, 1125, 236, 66, 66, '#ffe36a');
  for (let n = 0; n < 8; n++) { const x = 90 + n * 240 + roll(-30, 30), y = roll(34, 128); oval(ctx, x, y, 58, 12, '#ffffffd0'); oval(ctx, x - 14, y - 10, 26, 16, '#ffffffd0'); oval(ctx, x + 16, y - 8, 22, 12, '#ffffffd0'); }
  kite(ctx, 500, 176, 1.05, '#f58ab4', '#fff0a0', .35); kite(ctx, 612, 122, .75, '#6cc3a0', '#fff', -.2); kite(ctx, 1740, 150, .95, '#a98be0', '#ffe27a', .3);
  // ---- fields and palms, far away
  for (const [y, tall, color] of [[398, 16, '#cfe59a'], [430, 12, '#b4d97f']]) { for (let x = -60; x <= width; x += 60) oval(ctx, x + 30, y + Math.sin(x / width * Math.PI * 8 + tall) * tall, 58, 34, color); box(ctx, 0, y + 10, width, LOW - y, color); }
  for (const [x, top, s] of [[384, 282, .8], [664, 268, .9], [1000, 300, .7], [1262, 276, .85], [1626, 290, .75], [1890, 262, .9], [-30, 262, .9]]) {
    stroke(ctx, [[x + 8, 460], [x - 6, (top + 460) / 2, x, top]], '#c9b683', 7 * s);
    for (let n = 0; n < 7; n++) leaf(ctx, x, top, 62 * s, 10 * s, -3.5 + n * .64, n % 2 ? '#94cc74' : '#7dbd6a', '');
  }
  // ---- the street
  const jars = (x, w) => { for (let row = 0; row < 2; row++) { box(ctx, x, 410 + row * 36, w, 4, '#d9a86c'); for (let n = 0; n * 24 < w - 24; n++) { const a = x + 16 + n * 24; round(ctx, a, 390 + row * 36, 17, 20, 4, ['#f7b7c8', '#bfe3a0', '#fff', '#b9d8f2'][(n + row) % 4], false); box(ctx, a + 2, 387 + row * 36, 13, 4, '#d9b25a'); } } };
  const cloths = (x, w) => { for (let n = 0; n * 27 < w - 30; n++) { const a = x + 18 + n * 27; round(ctx, a, 378, 22, 82, 3, ['#f39ab8', '#8fd0b8', '#ffe27a', '#b7a0e6', '#8cc7f0'][n % 5], false); box(ctx, a, 446, 22, 5, '#fff'); box(ctx, a, 454, 22, 3, '#ffe9a0'); } };
  const pots = (x, w) => { for (let n = 0; n * 32 < w - 40; n++) { const a = x + 34 + n * 32; for (const [b, r] of [[468, 14], [444, 11], [425, 8]]) { oval(ctx, a, b, r, r * .85, n % 2 ? '#e0ab7e' : '#eac39a'); box(ctx, a - r * .6, b - r, r * 1.2, 3, '#c98d62'); } } };
  shophouse(ctx, 18, 172, 214, ['#8fd3e6', '#fffaf0', '#3f9fc4'], 1, 'SPICES', jars);
  shophouse(ctx, 194, 162, 226, ['#ffd97a', '#fffaf0', '#5fae7c'], 0, 'SARIS', cloths);
  shophouse(ctx, 704, 158, 220, ['#a6dba0', '#fffdf0', '#e07f9c'], 0, 'POTS & PANS', pots);
  shophouse(ctx, 866, 170, 208, ['#f7a9b4', '#fff8ea', '#4f9fc0'], 1, 'GOOD MORNING', jars);
  shophouse(ctx, 1300, 166, 210, ['#b9a6ea', '#fffaf0', '#f0b444'], 1, 'BANGLES', (x, w) => { for (let n = 0; n * 24 < w - 24; n++) { box(ctx, x + 22 + n * 24, 376, 3, 100, '#c99a62'); for (let k = 0; k < 9; k++) round(ctx, x + 15 + n * 24, 380 + k * 10, 17, 6, 3, ['#f58ab4', '#ffe27a', '#6cc3a0', '#8cc7f0'][(n + k) % 4], false); } });
  shophouse(ctx, 1470, 162, 224, ['#ffe6a0', '#fffdf4', '#4aa6a0'], 0, 'SARIS TOO', cloths);
  // ---- the cows' yard
  box(ctx, 366, 440, 330, 44, '#a9d574'); banana(ctx, 402, 470, 1.05); banana(ctx, 636, 470, .88, true);
  cow(ctx, 470, 398, 1, '#fffaf0', '#e2b48c', '#6cb6e4', -.07); cow(ctx, 566, 404, .92, '#dcab84', '#f7e3cb', '#f08fb0', .08, '#fff'); cow(ctx, 634, 428, .62, '#fff6ea', '#cfae98', '#7ccb9a', .16);
  for (let n = 0; n < 12; n++) round(ctx, 368 + n * 28, 444, 13, 46, [7, 7, 0, 0], n % 2 ? '#fffdf2' : '#fff1c8', false);
  for (const y of [455, 472]) box(ctx, 364, y, 336, 6, '#f4dfac');
  garland(ctx, 372, 452, 532, 452, 12, 15, 5, SUN, '#fff'); garland(ctx, 532, 452, 692, 452, 12, 15, 5, SUN, PINK);
  // ---- the pot, everybody round it
  box(ctx, 1040, 446, 254, 38, '#efcf90'); potOver(ctx, 1166, 458, .92);
  folk(ctx, 1078, 470, .84, { shirt: '#6cc3a0', dress: '#6cc3a0', bun: -1, arms: [[-16, -66], [15, -68]] });
  folk(ctx, 1108, 480, .56, { shirt: '#fff', legs: '#7f9fd0', skin: '#dda57c', arms: [[-15, -68], [15, -66]] });
  folk(ctx, 1238, 480, .6, { shirt: PINK, dress: PINK, bun: 1, arms: [[-16, -70], [14, -66]] });
  folk(ctx, 1270, 476, .9, { shirt: '#fff3c0', skin: '#a9724f', arms: [[-14, -64], [16, -60]] });
  // ---- a garden of banana trees and turmeric, and a scooter that carries all of it
  box(ctx, 1640, 446, 280, 38, '#b7d97a'); banana(ctx, 1690, 474, 1.12, true); banana(ctx, 1868, 474, 1.0); banana(ctx, -52, 474, 1.0);
  for (let n = 0; n < 5; n++) { const x = 1742 + n * 24; for (const [turn, len] of [[-2.2, 46], [-.94, 46], [-1.82, 62], [-1.3, 62], [-1.57, 70]]) leaf(ctx, x, 482, len, 11, turn, n % 2 ? '#7cc95e' : '#5fb65a'); }
  // ---- the pavement
  fade(ctx, 0, LOW, width, 126, '#f3d9a2', '#e8bf80');
  for (let row = 0, y = LOW + 2; y < 606; row++) { const tall = 15 + row * 5; for (let x = -60 + row % 2 * 60; x < width; x += 120) round(ctx, x, y, 117, tall, 4, (x / 60 + row) % 4 < 2 ? '#f8e2b4' : '#f4d9a4', false); y += tall + 3; }
  // ---- stalls
  stall(ctx, 70, 208, 518, '#fff8e4', '#7ccf9a', (x, w) => {
    for (let n = 0; n * 15 < w; n++) garland(ctx, x + 6 + n * 15, 414, x + 6 + n * 15, 414 + 32 + n % 3 * 9, 0, 5 + n % 3, 5.6, ...[[SUN, '#ffe98c'], ['#fff', '#eef7d0'], [PINK, '#fbc0d6'], [SUN, '#fff']][n % 4]);
  });
  for (let n = 0; n < 5; n++) { const x = 94 + n * 40; for (let k = 0; k < 9; k++) oval(ctx, x - 13 + k % 5 * 6.5, 470 - Math.floor(k / 5) * 6, 5.4, 5, [[SUN, '#ffe98c'], ['#fff', '#f2f5da'], [PINK, '#fbc0d6']][n % 3][k % 2]); round(ctx, x - 18, 472, 36, 13, [2, 2, 8, 8], '#cf9f66', false); }
  folk(ctx, 306, 528, 1.12, { shirt: '#5fb6d6', dress: '#5fb6d6', bun: 1, skin: '#b07a54', arms: [[-24, -34], [12, -28]] }); garland(ctx, 280, 492, 284, 494, 18, 7, 4.6, SUN, '#fff');
  canes(ctx, 694, 520, 280, 6, -6); canes(ctx, 1040, 520, 262, 5, 8);
  stall(ctx, 772, 200, 518, '#fff8e4', '#8cc9ee', (x, w) => { for (let n = 0; n < 9; n++) { stroke(ctx, [[x + 14 + n * 19, 472], [x + 18 + n * 19, 394]], n % 2 ? '#a6bf62' : PURPLE, 8); for (const b of [410, 430, 450]) box(ctx, x + 12 + n * 19, b, 10, 2, '#efe6c0'); } });
  round(ctx, 846, 448, 52, 24, 4, '#a9d8c8', false); oval(ctx, 872, 446, 17, 17, '#7fbfae'); oval(ctx, 872, 446, 8, 8, '#e9f6ee'); // (it goes in as cane and comes out as juice)
  for (let n = 0; n < 4; n++) { round(ctx, 912 + n * 14, 456, 10, 14, 2, '#dcefa0', false); stroke(ctx, [[918 + n * 14, 456], [921 + n * 14, 447]], '#fff', 2); }
  stall(ctx, 1352, 206, 518, '#fff8e4', '#f8a9c4', (x) => { for (let n = 0; n < 7; n++) leaf(ctx, x + 16 + n * 26, 408, 62, 16, Math.PI / 2, n % 2 ? LEAF : FRESH, '#d9f0a6', 5); });
  for (let n = 0; n < 6; n++) { const x = 1376 + n * 31; for (const turn of [-2, -1.57, -1.14]) leaf(ctx, x, 458, 32, 7, turn, FRESH); for (const [a, b] of [[-7, 0], [0, 3], [7, 0]]) oval(ctx, x + a, 461 + b, 5.6, 4.6, '#eec25a'); }
  words(ctx, 'ALL FRESH', 1455, 505, 17, '#8c6237', { weight: 950 });
  folk(ctx, 1590, 526, 1.1, { shirt: '#f2a3bd', legs: '#6b9fb8', skin: '#e2ab80', arms: [[-16, -28], [20, -52]] }); leaf(ctx, 1612, 472, 58, 16, -1.35, LEAF, '#d9f0a6', 5);
  folk(ctx, 334, 536, .74, { shirt: '#ffe27a', legs: '#5aa88c', skin: '#c08860', arms: [[-15, -62], [15, -30]] });
  // (the scooter)
  leaf(ctx, 1826, 500, 96, 19, -2.75, FRESH, '#d9f0a6', 6); leaf(ctx, 1826, 498, 100, 19, -2.5, LEAF, '#d9f0a6', 6); leaf(ctx, 1822, 496, 90, 18, -2.2, FRESH, '#d9f0a6', 6);
  for (const x of [1776, 1862]) { oval(ctx, x, 532, 17, 17, '#7f7f92'); oval(ctx, x, 532, 9, 9, '#f2ead8'); }
  shape(ctx, [[1758, 512], [1768, 494, 1800, 496], [1816, 516], [1836, 516], [1846, 476], [1856, 476], [1868, 516], [1862, 526], [1790, 528], [1758, 526]], '#79c6e0', false);
  round(ctx, 1768, 486, 48, 10, 5, '#b98a68', false); stroke(ctx, [[1838, 470], [1858, 474]], '#8a7a88', 5); oval(ctx, 1858, 484, 6, 6, '#fff6c0');
  // ---- on the ground: one for every door
  for (const [x, y, r, tint] of [[210, 562, 92, PINK], [512, 548, 108, '#9ad9c0'], [838, 566, 90, '#f9b0cc'], [1168, 548, 116, '#a9d3f5'], [1478, 566, 90, '#c7b2ef'], [1736, 566, 70, '#f9b0cc']]) kolam(ctx, x, y, r, tint);
  hen(ctx, 640, 528, 1, '#fff3d6'); hen(ctx, 676, 536, -.62, '#ffe9a0'); hen(ctx, 1318, 540, -.95, '#dcb08a'); hen(ctx, 1286, 548, .5, '#ffe9a0'); hen(ctx, 1330, 556, .5, '#ffe9a0');
  // ---- mango leaves and flowers from house to house
  for (let n = 0; n < 6; n++) {
    const x = n * 320, at = t => 78 + (n % 2 ? 34 : 44) * 4 * t * (1 - t);
    stroke(ctx, [[x, 78], [x + 160, 78 + (n % 2 ? 68 : 88), x + 320, 78]], '#8db35e', 2.6);
    for (let k = 1; k < 16; k++) { const t = k / 16, a = x + 320 * t, b = at(t); if (k % 2) leaf(ctx, a, b, 33, 8, Math.PI / 2 + (t - .5) * .3, k % 4 === 1 ? LEAF : '#7cc55c', ''); else garland(ctx, a, b + 4, a, b + 22, 0, 2, 5.4, SUN, k % 4 ? '#fff' : PINK); }
    bloom(ctx, x, 80, 14, SUN, '#fff'); if (!n) bloom(ctx, width, 80, 14, SUN, '#fff');
  }
  wash(ctx, width, height, bleed, { veil: 'rgba(255,248,222,.33)', floor: '#e0b265', edge: '#a87a3c' });
}

/** Everybody's in a good mood today. */
function smile(ctx, cx, y, w, unit, skin) {
  const face = y + 18 * unit;
  oval(ctx, cx, face, w * .37, 9.3 * unit, skin);
  for (const a of [-5, 5]) stroke(ctx, [[cx + a - 2.6, face - unit], [cx + a, face - 4.4 * unit, cx + a + 2.6, face - unit]], PROP, 1.8);
  shape(ctx, [[cx - 4.5, face + 2.5 * unit], [cx + 4.5, face + 2.5 * unit], [cx, face + 9 * unit, cx - 4.5, face + 2.5 * unit]], '#8a2734', false);
}
const juiceman = stander({ // (he sells sugarcane juice, and you look thirsty)
  shirt: SKY, pants: '#6a4a8c', apron: CREAM, hair: '#3b2c36', skin: '#b87d55', handle: '#b87d55', stool: '#e0a548',
  chest(ctx, cx, y, w, unit) { for (const a of [-4, 0, 4]) stroke(ctx, [[cx + a, y + 32 * unit], [cx + a * 1.4, y + 17 * unit]], a ? LEAF : PURPLE, 2.6); },
  hat(ctx, cx, y, w, unit) {
    smile(ctx, cx, y, w, unit, '#b87d55');
    round(ctx, cx - w * .4, y + 1, w * .8, 7.5 * unit, [6, 6, 1, 1], SUN, false); box(ctx, cx - w / 2 + 1, y + 7 * unit, w * .62, 2.6 * unit, '#e59a1c');
  },
  tool(ctx, { x, y, w, h }) { // (one cup, with a straw)
    block(ctx, x, y, w, h, '#c4e05a', 3); box(ctx, x + 2.5, y + 2.5, w - 5, 3.5, '#fff'); box(ctx, x + w * .6, y + 1, 2.4, h - 5, '#e0408f');
  },
});
const props = {
  mount: '#8cbf4a',
  fan(ctx, w, y, h, time) { // (a table fan that has been moved off the table)
    block(ctx, 0, y, w, h, SKY, 9);
    const cx = w * .43, cy = y + h / 2, r = Math.min(h / 2 - 4, w * .34);
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    oval(ctx, cx, cy, r, r, '#d8f3ff', true);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 9);
    for (let n = 0; n < 4; n++) { oval(ctx, r * .5, r * .14, r * .4, r * .27, SUN, true); ctx.rotate(Math.PI / 2); }
    ctx.restore();
    ctx.lineWidth = 1.1; for (const k of [.45, .74]) oval(ctx, cx, cy, r * k, r * k, 'transparent', true);
    ctx.lineWidth = 2; oval(ctx, cx, cy, 4.2, 4.2, '#f0568c', true);
    const at = (cx + r + w) / 2 - 1;
    for (const b of [.24, .5]) { oval(ctx, at, y + h * b, 4.4, 4.4, CREAM, true); stroke(ctx, [[at, y + h * b], [at + 2, y + h * b - 2.4]], PROP, 1.6); }
    for (const b of [.7, .78, .86]) box(ctx, at - 5, y + h * b, 10, 1.8, '#0f5f8f');
  },
  lamp(ctx, w, y, h) { // (a basket of limes and brinjals)
    const many = Math.max(3, Math.round(w / 13)), each = (w - 3) / many;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    for (let n = 0; n < many; n++) oval(ctx, 1.5 + each * (n + .5), y + 8.8, each / 2 + .6, 7.4, ['#a8d63c', '#8e4fb0', SUN][n % 3], true);
    shape(ctx, [[1.2, y + 11], [w - 1.2, y + 11], [w - 6, y + h - 1.2], [6, y + h - 1.2]], '#d9953f');
    box(ctx, 3, y + 12.4, w - 6, 3, '#ffd896');
    for (let n = 0; n < 8; n++) { const a = 8 + n * (w - 19) / 7; box(ctx, a, y + (n % 2 ? 17 : 22), 5, 3, '#8a5520'); }
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, '#2f9a4c', 5);
    round(ctx, 4.5, y + 4.5, w - 9, h - 9, 3, '#fff3b8', false);
    words(ctx, 'SWEET', w / 2, y + 16, 12.5, '#1f7a3c', { most: w - 15, weight: 950 });
    words(ctx, 'CANE', w / 2, y + 27, 12.5, '#7c3f94', { most: w - 15, weight: 950 });
    words(ctx, 'BRING TEETH', w / 2, y + 35, 7.6, '#a3452a', { most: w - 13, weight: 900 });
  },
  table(ctx, w, top, pole, base) { // (a crate, on a piece of cane that never stopped growing)
    trestle(ctx, pole, base, PURPLE);
    for (let n = 1; n < 6; n++) box(ctx, pole.x + 2, pole.y + pole.h * n / 6, pole.w - 4, 2.6, '#f2e3b0');
    block(ctx, 0, top.y, w, top.h, '#eab04e', 2);
    box(ctx, 2.5, top.y + 2.5, w - 5, 3, '#ffe2a0'); box(ctx, 2.5, top.y + 8, w - 5, 2, '#8a5520');
    for (const a of [3, w - 9]) { box(ctx, a, top.y + 2.5, 6, top.h - 5, '#c98630'); oval(ctx, a + 3, top.y + 8.6, 1.2, 1.2, PROP); }
  },
  aunty(ctx, object, time) {
    juiceman(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 24) return;
    for (let n = 1, many = Math.round(stool.h / 24); n < many; n++) box(ctx, stool.x + 2, stool.y + stool.h * n / many, stool.w - 4, 2.6, PROP);
    box(ctx, stool.x + 2.5, stool.y + 2.5, stool.w - 5, 3, '#ffd896'); words(ctx, 'CANE', stool.x + stool.w / 2, stool.y + 17, 10, '#7a4a14', { most: stool.w - 10 });
  },
};
export const pongal = { width: TILE, paint, props };
