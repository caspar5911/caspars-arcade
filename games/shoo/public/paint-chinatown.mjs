// 🏮 The Night Market: a cloud of steam with a cook in it, supper under the lanterns, a shop where nobody can decide, a dumpling
// order that goes up by basket, and one noodle that is longer than the queue for it.
import { box, dice, fade, oval, round, shape, star, stroke, wash, words } from './scenekit.mjs';

const PEACH = '#ffe2b0', LIGHT = '#fff1cf', HONEY = '#f8cf86', CORAL = '#f0867a', ROSE = '#eeb0b8', JADE = '#8fc0ae', DEEP = '#6a9f90', WOOD = '#b07a68',CREAM = '#fff6e4', LILAC = '#c3aee2', SKY = '#a9bfe6', SOFT = '#66475a', BAMBOO = '#e2b878';
const SKIN = ['#ffd9b8', '#f3c196', '#dca173', '#b67a50', '#8d5a3c'];

const put = (ctx, x, y, s, draw, flip = 1, turn = 0) => { ctx.save(); ctx.translate(x, y); if (turn) ctx.rotate(turn); ctx.scale(s * flip, s); draw(); ctx.restore(); };
/** Somebody out for supper, feet at (x, y), 72 high at size 1. `left` and `right` are where the hands are, `look` where the eyes go. */
function person(ctx, x, y, size, { skin = 1, hair = '#59434f', kind = 'short', shirt = '#fff', pants = '#8088b0', left = [-19, -24], right = [19, -24], mood = 'smile', look = 0, half = false, apron = '', glasses = false, stripes = '', skirt = false }) {
  put(ctx, x, y, size, () => {
    if (!half) for (const s of [-1, 1]) { round(ctx, s * 6 - 4.5, -20, 9, 19, 3, skirt ? SKIN[skin] : pants, false); oval(ctx, s * 7.5, -1.5, 6, 3.5, SOFT); }
    if (kind === 'long') round(ctx, -14.5, -68, 29, 36, 11, hair, false);
    if (kind === 'buns') for (const s of [-1, 1]) oval(ctx, s * 11, -70, 6, 6, hair);
    if (kind === 'bun') oval(ctx, 0, -75, 7, 6, hair);
    if (kind === 'tail') shape(ctx, [[8, -66], [26, -66, 21, -42], [14, -48, 8, -56]], hair, false);
    if (kind === 'scarf') shape(ctx, [[-15, -60], [-17, -40, -13, -34], [13, -34], [17, -40, 15, -60]], hair, false);
    shape(ctx, [[skirt ? -18 : -12, skirt ? -11 : -16], [-14, -45, -6, -46], [6, -46], [14, -45, skirt ? 18 : 12, skirt ? -11 : -16]], shirt, false);
    if (stripes) for (const a of [-38, -30, -22]) box(ctx, -11.5, a, 23, 3, stripes);
    if (apron) { round(ctx, -8.5, -37, 17, 23, 3, apron, false); for (const s of [-1, 1]) stroke(ctx, [[s * 7, -36], [s * 5, -45]], apron, 2); }
    for (const [s, hand] of [[-1, left], [1, right]]) {
      stroke(ctx, [[s * 9, -41], hand], SKIN[skin], 6);
      stroke(ctx, [[s * 9, -41], [s * 9 + (hand[0] - s * 9) * .45, -41 + (hand[1] + 41) * .45]], shirt, 7.6);
      oval(ctx, hand[0], hand[1], 4, 4, SKIN[skin]);
    }
    if (kind === 'curls') for (let n = 0; n < 8; n++) oval(ctx, Math.cos(n * .5 + 2.95) * 13, -62 + Math.sin(n * .5 + 2.95) * 11, 6.5, 6.5, hair);
    oval(ctx, 0, -58, 13, 13, SKIN[skin]);
    if (kind === 'scarf') { oval(ctx, 0, -60, 15.5, 15, hair); oval(ctx, look, -57, 11, 11.5, SKIN[skin]); }
    else if (kind === 'cook') { round(ctx, -13, -72, 26, 9, 3, '#fff', false); for (const a of [-8, 0, 8]) oval(ctx, a, -76, 7.5, 7, '#fff'); }
    else if (kind === 'bald') for (const s of [-1, 1]) oval(ctx, s * 12, -57, 3.4, 5.5, hair);
    else shape(ctx, [[-13.5, -56], [-15, -74, 0, -74], [15, -74, 13.5, -56], [9, -66, 1, -66], [-9, -66, -13.5, -56]], hair, false);
    const a = look * 3;
    for (const s of [-1, 1]) {
      if (mood === 'happy') stroke(ctx, [[a + s * 4.6 - 2.4, -56], [a + s * 4.6, -59.5, a + s * 4.6 + 2.4, -56]], SOFT, 1.6); else oval(ctx, a + s * 4.6, -57, 1.7, 2.1, SOFT);
      oval(ctx, a + s * 7.6, -52, 2.8, 1.8, '#ff9d8c88');
      if (glasses) { ctx.beginPath(); ctx.ellipse(a + s * 5, -57, 4.2, 4, 0, 0, Math.PI * 2); ctx.strokeStyle = '#94707c'; ctx.lineWidth = 1.3; ctx.stroke(); }
    }
    if (mood === 'wow') oval(ctx, a, -50.5, 2.8, 3.4, '#b3525a');
    else if (mood === 'happy') shape(ctx, [[a - 4, -53], [a + 4, -53], [a, -45, a - 4, -53]], '#b3525a', false);
    else if (mood === 'hmm') stroke(ctx, [[a - 3, -50], [a + 3, -51.5]], SOFT, 1.5);
    else stroke(ctx, [[a - 3.5, -52], [a, -48.5, a + 3.5, -52]], SOFT, 1.5);
  });
}
// ---- light, paper, steam
function lantern(ctx, x, y, s, color = CORAL) {
  oval(ctx, x, y, 26 * s, 24 * s, '#ffe3a63a'); stroke(ctx, [[x, y - 20 * s], [x, y + 25 * s]], '#f6cf8c', 2 * s);
  oval(ctx, x, y, 16 * s, 13 * s, color); oval(ctx, x, y, 9.5 * s, 13 * s, s < .5 ? '#fff0c8' : '#ffb29a'); oval(ctx, x, y, 3.6 * s, 13 * s, '#ffd9ae');
  for (const a of [-14, 10]) round(ctx, x - 7 * s, y + a * s, 14 * s, 4 * s, 1.5 * s, '#f6cf8c', false);
}
/** Lanterns on a string from (x, y) to (x2, y2), hanging down by `dip`. */
function string(ctx, x, y, x2, y2, dip, many, size) {
  stroke(ctx, [[x, y], [(x + x2) / 2, (y + y2) / 2 + dip * 2, x2, y2]], '#a58bb4', 1.8);
  for (let n = 1; n <= many; n++) { const t = n / (many + 1); lantern(ctx, x + (x2 - x) * t, y + (y2 - y) * t + 4 * dip * t * (1 - t) + 19 * size, size, size < .5 ? '#fbe0a8' : n % 3 === 0 ? '#f5b27e' : n % 3 === 1 ? CORAL : '#ee98a0'); }
}
const steam = (ctx, x, y, s, color = '#ffffffb8') => { for (const a of [-6, 6]) stroke(ctx, [[x + a * s, y], [x + (a - 8) * s, y - 11 * s, x + a * s, y - 21 * s], [x + (a + 7) * s, y - 31 * s, x + (a - 1) * s, y - 41 * s]], color, 4 * s); };
function puff(ctx, x, y, s, color) { for (const [a, b, r] of [[-30, 4, 20], [-8, -10, 26], [20, -4, 23], [40, 8, 15], [4, 10, 24]]) oval(ctx, x + a * s, y + b * s, r * s, r * .9 * s, color); }
function dumpling(ctx, x, y, s, face) {
  shape(ctx, [[x - 14 * s, y], [x - 14 * s, y - 14 * s, x - 3 * s, y - 16 * s], [x, y - 21 * s, x + 3 * s, y - 16 * s], [x + 14 * s, y - 14 * s, x + 14 * s, y], [x, y + 6 * s, x - 14 * s, y]], '#fffaf0', false);
  for (const a of [-5, 0, 5]) stroke(ctx, [[x + a * .3 * s, y - 16 * s], [x + a * s, y - 9 * s]], '#e6cfb4', 1.4 * s);
  if (face) { for (const a of [-4, 4]) oval(ctx, x + a * s, y - 4 * s, 1.3 * s, 1.7 * s, SOFT); stroke(ctx, [[x - 2 * s, y - 1 * s], [x, y + 1 * s, x + 2 * s, y - 1 * s]], SOFT, 1.1 * s); }
}
function basket(ctx, x, y, w, h) { round(ctx, x - w / 2, y - h, w, h, 5, BAMBOO, false); round(ctx, x - w / 2 - 3, y - h, w + 6, 6, 3, '#f4d9a4', false); for (let a = 8; a < w - 4; a += 13) box(ctx, x - w / 2 + a, y - h + 8, 2.4, h - 11, '#c99a60'); box(ctx, x - w / 2, y - h * .45, w, 2.4, '#c99a60'); }
function bowl(ctx, x, y, s, color, inside) { shape(ctx, [[x - 17 * s, y - 14 * s], [x + 17 * s, y - 14 * s], [x + 16 * s, y - 2 * s, x + 7 * s, y], [x - 7 * s, y], [x - 16 * s, y - 2 * s, x - 17 * s, y - 14 * s]], color, false); stroke(ctx, [[x - 14 * s, y - 8 * s], [x, y - 4 * s, x + 14 * s, y - 8 * s]], CREAM, 2 * s); oval(ctx, x, y - 14 * s, 17 * s, 5 * s, CREAM); oval(ctx, x, y - 13.6 * s, 14 * s, 3.6 * s, inside); }
function stool(ctx, x, y, s, color, shade) { shape(ctx, [[x - 16 * s, y - 34 * s], [x + 16 * s, y - 34 * s], [x + 20 * s, y], [x + 13 * s, y], [x + 9 * s, y - 22 * s], [x - 9 * s, y - 22 * s], [x - 13 * s, y], [x - 20 * s, y]], color, false); oval(ctx, x, y - 34 * s, 17 * s, 5 * s, shade); }
/** A folding table: top at (x, y), feet at `low`. */
function folding(ctx, x, y, r, low, color) {
  oval(ctx, x, low, r * .8, 6, '#8b638844'); for (const s of [-1, 1]) stroke(ctx, [[x + s * r * .55, y], [x - s * r * .5, low]], '#a58a9a', 4.4);
  oval(ctx, x, y + 5, r, r * .17, '#c98f86'); oval(ctx, x, y, r, r * .17, color); oval(ctx, x, y - 1, r * .86, r * .135, '#ffffff50');
}
function cat(ctx, x, y, s, one, two, flip = 1) {
  put(ctx, x, y, s, () => {
    stroke(ctx, [[14, -5], [34, -3, 30, -20], [28, -28, 34, -32]], one, 6);
    shape(ctx, [[-13, 0], [-15, -30, -3, -34], [16, -32, 19, -8], [19, 0, 14, 0]], one, false); oval(ctx, -7, -15, 6, 11, two);
    for (const a of [-9, 1]) oval(ctx, a, -1, 6, 3.4, two);
    for (const a of [-1, 1]) shape(ctx, [[-5 + a * 13, -40], [-5 + a * 13, -58], [-5 + a * 3, -50]], one, false);
    oval(ctx, -5, -40, 15, 12.5, one); oval(ctx, -8, -35, 7.5, 5, two);
    for (const a of [-13, -2]) oval(ctx, a, -42, 1.9, 2.5, SOFT); oval(ctx, -8, -37, 1.8, 1.3, '#e08a80');
  }, flip);
}
// ---- the street, house by house
/** Shutters open to both sides, somebody's supper light behind. */
function shutters(ctx, x, y, w, h, color, { arch = false, half = false, flowers = false } = {}) {
  round(ctx, x - 4, y - 4, w + 8, h + 8, arch ? [w / 2 + 4, w / 2 + 4, 2, 2] : 3, CREAM, false); round(ctx, x, y, w, h, arch ? [w / 2, w / 2, 0, 0] : 2, PEACH, false); oval(ctx, x + w / 2, y + h * .55, w * .34, h * .28, LIGHT);
  const top = arch ? y + w * .42 : y, tall = y + h - top;
  for (const s of half ? [-1] : [-1, 1]) { const a = s < 0 ? x - w * .5 - 4 : x + w + 4; round(ctx, a, top, w * .5, tall, 2, color, false); for (let b = top + 6; b < top + tall - 4; b += 8) box(ctx, a + 3, b, w * .5 - 6, 2.4, '#ffffff66'); }
  box(ctx, x + w / 2 - 1.4, top, 2.8, tall, CREAM); if (arch) box(ctx, x, top - 1.4, w, 2.8, CREAM); round(ctx, x - 7, y + h + 2, w + 14, 6, 2, CREAM, false);
  if (flowers) { round(ctx, x - 4, y + h - 5, w + 8, 10, 3, WOOD, false); for (let n = 0; n < 6; n++) oval(ctx, x + n * w / 5, y + h - 7 - n % 2 * 3, 6, 6, n % 2 ? ROSE : '#a9cfae'); }
}
function tiles(ctx, x, w, y, h, inset, color, line) { // (a roof of clay tiles)
  shape(ctx, [[x + inset, y], [x + w - inset, y], [x + w + 10, y + h], [x - 10, y + h]], color, false);
  const many = Math.round(w / 17); for (let n = 1; n < many; n++) { const t = n / many; stroke(ctx, [[x + inset + (w - 2 * inset) * t, y + 4], [x - 10 + (w + 20) * t, y + h - 3]], line, 2.6); }
  round(ctx, x + inset - 5, y - 5, w - 2 * inset + 10, 8, 4, line, false); round(ctx, x - 13, y + h - 3, w + 26, 7, 3, line, false);
}
const glow = (ctx, x, y, w, h) => fade(ctx, x, y, w, h, '#fff0cc', '#fcd9a4', '#f6c091');
function awning(ctx, x, y, w, h, many, one, two) { for (let n = 0; n < many; n++) { const a = x + n * w / many, b = w / many; shape(ctx, [[a, y], [a + b, y], [a + b, y + h], [a + b / 2, y + h + b * .5, a, y + h]], n % 2 ? two : one, false); } }

/** The broad old one with the curly gable. The stall in front has been there longer than the house. */
function dumplingHouse(ctx, x, w) {
  shape(ctx, [[x, 262], [x, 236], [x + 34, 234, x + 44, 214], [x + 70, 176, x + w / 2, 174], [x + w - 70, 176, x + w - 44, 214], [x + w - 34, 234, x + w, 236], [x + w, 262]], '#cbe2d8', false);
  stroke(ctx, [[x - 4, 236], [x + 34, 234, x + 44, 214], [x + 70, 176, x + w / 2, 174], [x + w - 70, 176, x + w - 44, 214], [x + w - 34, 234, x + w + 4, 236]], CREAM, 6);
  box(ctx, x, 250, w, 240, '#cbe2d8'); oval(ctx, x + w / 2, 218, 21, 21, CREAM); oval(ctx, x + w / 2, 218, 16, 16, PEACH); for (let n = 0; n < 4; n++) { const a = n * Math.PI / 4; stroke(ctx, [[x + w / 2 - Math.cos(a) * 16, 218 - Math.sin(a) * 16], [x + w / 2 + Math.cos(a) * 16, 218 + Math.sin(a) * 16]], CREAM, 2.4); }
  shutters(ctx, x + 30, 250, 32, 46, '#dba6ac', { flowers: true }); shutters(ctx, x + w - 62, 250, 32, 46, '#dba6ac'); box(ctx, x, 334, w, 7, CREAM); glow(ctx, x + 16, 350, w - 32, 140);
  for (let n = 0; n < 7; n++) { const a = x + 34 + n * (w - 68) / 6; stroke(ctx, [[a, 352], [a, 366 + n % 3 * 6]], '#c99a78', 1.8); oval(ctx, a, 374 + n % 3 * 6, 9, 6, n % 2 ? '#f0b98a' : '#d9a08c'); }
}
function stall(ctx, x, y) {
  for (const a of [-142, 134]) box(ctx, x + a, y - 206, 9, 206, WOOD);
  puff(ctx, x + 62, y - 176, 1.1, '#ffffff70'); puff(ctx, x + 14, y - 206, .8, '#ffffff50');
  person(ctx, x + 6, y - 42, 1.6, { shirt: CREAM, apron: CORAL, kind: 'cook', skin: 1, half: true, left: [-26, -68], right: [22, -38], mood: 'happy', look: 1 });
  person(ctx, x - 92, y - 48, 1.3, { shirt: '#a9d0c0', apron: CREAM, kind: 'curls', hair: '#d6ccd4', skin: 0, half: true, left: [-18, -30], right: [18, -34], glasses: true, look: -.6 });
  // up goes the lid, and nobody sees anything for a minute
  puff(ctx, x + 78, y - 158, .95, '#ffffff66'); puff(ctx, x + 90, y - 186, .6, '#ffffff66');
  put(ctx, x - 46, y - 158, 1, () => { shape(ctx, [[-42, 8], [-38, -14, 0, -16], [38, -14, 42, 8]], BAMBOO, false); for (const a of [-24, -8, 8, 24]) stroke(ctx, [[a, -12], [a * 1.3, 6]], '#c99a60', 2); round(ctx, -45, 5, 90, 8, 4, '#f4d9a4', false); round(ctx, -8, -23, 16, 9, 4, '#c99a60', false); }, 1, -.32);
  for (let n = 0; n < 3; n++) basket(ctx, x + 78, y - 68 - n * 23 + 8, 86, 25);
  for (const [a, f] of [[-28, 1], [0, 0], [28, 1]]) dumpling(ctx, x + 78 + a, y - 131, .95, f); steam(ctx, x + 62, y - 154, .8);
  round(ctx, x - 152, y - 62, 304, 13, 5, '#c58f78', false); box(ctx, x - 144, y - 49, 288, 49, CORAL); for (let n = 0; n < 9; n++) box(ctx, x - 144 + n * 32, y - 49, 16, 49, '#f5a192');
  for (const a of [-110, -84, -58]) dumpling(ctx, x + a, y - 63, .9, a === -84);
  oval(ctx, x - 2, y - 24, 40, 20, CREAM); dumpling(ctx, x - 2, y - 16, 1.3, true);
  round(ctx, x - 158, y - 224, 316, 14, 5, '#c58f78', false); awning(ctx, x - 156, y - 212, 312, 17, 12, CREAM, CORAL);
  round(ctx, x - 96, y - 256, 192, 35, 8, '#b8697a', false); words(ctx, 'DUMPLINGS', x, y - 231, 23, '#ffedc4', { most: 170, weight: 950 });
}
/** Tall and thin. Third floor doesn't do stairs tonight. */
function tallHouse(ctx, x, w) {
  box(ctx, x, 146, w, 344, '#c5cdf0'); shape(ctx, [[x - 6, 148], [x - 6, 134], [x + 24, 134], [x + 24, 122], [x + 50, 122], [x + 58, 100, x + w / 2, 100], [x + w - 58, 100, x + w - 50, 122], [x + w - 24, 122], [x + w - 24, 134], [x + w + 6, 134], [x + w + 6, 148]], '#dfe0f8', false); star(ctx, x + w / 2, 122, 9, HONEY, false, 8);
  shutters(ctx, x + 32, 170, 28, 56, '#a7cabb', { arch: true }); shutters(ctx, x + w - 60, 170, 28, 56, '#a7cabb', { arch: true });
  box(ctx, x, 248, w, 6, CREAM);
  round(ctx, x + 26, 268, w - 52, 66, 4, CREAM, false); round(ctx, x + 31, 273, w - 62, 61, 2, PEACH, false);
  person(ctx, x + w / 2 + 8, 356, 1.16, { shirt: ROSE, kind: 'bun', hair: '#ded5dc', skin: 2, half: true, left: [-23, -28], right: [18, -30], mood: 'happy', look: -1 });
  round(ctx, x + 18, 332, w - 36, 9, 3, WOOD, false); for (let a = x + 22; a < x + w - 20; a += 13) box(ctx, a, 341, 4, 20, WOOD); round(ctx, x + 18, 359, w - 36, 6, 3, WOOD, false);
  round(ctx, x + 40, 388, w - 80, 102, [30, 30, 0, 0], CREAM, false); round(ctx, x + 47, 396, w - 94, 94, [24, 24, 0, 0], DEEP, false); box(ctx, x + w / 2 - 1.5, 396, 3, 94, '#a9cfc0'); for (const s of [-1, 1]) round(ctx, x + w / 2 + s * 15 - 8, 420, 16, 30, 3, '#8fbdac', false);
  const rope = x + 52; stroke(ctx, [[rope + 10, 322], [rope, 336], [rope, 436]], '#c99a78', 2.4); shape(ctx, [[rope - 20, 458], [rope, 420, rope + 20, 458]], '#c99a78', false); shape(ctx, [[rope - 15, 458], [rope, 428, rope + 15, 458]], '#d8dcf2', false); basket(ctx, rope, 484, 46, 28);
  round(ctx, rope - 19, 463, 38, 19, 3, '#fffdf4', false); words(ctx, '6 PLS!', rope, 477, 11.5, '#a45a6c', { most: 34, weight: 950 });
}
function corner(ctx, x, w) { // (pointed gable, one window, one very good view)
  shape(ctx, [[x, 230], [x + w / 2, 160], [x + w, 230]], '#efc9ce', false); box(ctx, x, 228, w, 262, '#efc9ce'); stroke(ctx, [[x - 8, 234], [x + w / 2, 160], [x + w + 8, 234]], '#c98f98', 9);
  shutters(ctx, x + w / 2 - 17, 236, 34, 62, JADE, { arch: true, flowers: true }); box(ctx, x, 326, w, 6, CREAM);
  round(ctx, x + 14, 346, w - 28, 144, 4, CREAM, false); glow(ctx, x + 20, 352, w - 40, 138); for (const y of [392, 430]) { box(ctx, x + 20, y, w - 40, 5, '#d9a588'); for (let n = 0; n < 4; n++) { const a = x + 32 + n * (w - 64) / 3, c = [CORAL, SKY, JADE, LILAC][(n + (y > 400 ? 1 : 0)) % 4]; oval(ctx, a, y - 11, 9, 11, c); round(ctx, a - 5, y - 26, 10, 6, 2, c, false); } }
}
/** What you see down the side street: it goes on, and so do the lanterns. */
function lane(ctx, x, w) {
  const mid = x + w / 2;
  fade(ctx, x, 210, w, 280, '#f4d3da00', '#f6d6d6', '#fde2bd'); for (const [a, wide, up, c] of [[-60, 44, 306, '#d9c4e2'], [-18, 38, 322, '#ecc9d2'], [20, 46, 300, '#cdd0ee']]) { box(ctx, mid + a, up, wide, 170, c); shape(ctx, [[mid + a - 4, up], [mid + a + wide / 2, up - 18], [mid + a + wide + 4, up]], '#c8a3bd', false); for (const b of [8, wide - 18]) for (const y of [14, 44]) round(ctx, mid + a + b, up + y, 10, 17, 2, LIGHT, false); }
  for (const s of [-1, 1]) { // (both walls run to the far end)
    const at = (d, y) => [mid + s * d, y], out = w / 2;
    shape(ctx, [at(out, 208), at(100, 262), at(56, 296), at(56, 452), at(out, 490)], s < 0 ? '#d8c0e0' : '#e9c6d4', false); shape(ctx, [at(out, 200), at(100, 254), at(52, 292), at(52, 304), at(out, 226)], '#c698ac', false);
    for (const [d, e, t, b] of [[142, 114, 268, 318], [98, 80, 290, 330]]) { shape(ctx, [at(d, t), at(e, t + (d - e) * .5), at(e, b - (d - e) * .1), at(d, b)], PEACH, false); stroke(ctx, [at((d + e) / 2, t + 8), at((d + e) / 2, b - 2)], CREAM, 2.4); }
    shape(ctx, [at(out - 6, 356), at(70, 368), at(70, 446), at(out - 6, 482)], '#fbd9a6', false); shape(ctx, [at(out, 336), at(62, 358), at(56, 374), at(out - 18, 366)], s < 0 ? JADE : ROSE, false);
  }
  shape(ctx, [[mid - 56, 450], [mid + 56, 450], [mid + w / 2, 492], [mid - w / 2, 492]], '#f3cfae', false);
  for (const [a, c, k] of [[-34, SKY, 0], [-14, ROSE, 3], [12, CREAM, 2], [32, JADE, 4]]) { round(ctx, mid + a - 6, 430, 12, 28, 5, c, false); oval(ctx, mid + a, 425, 6, 6.4, SKIN[k]); oval(ctx, mid + a, 421.5, 6.4, 4, '#7d6172'); }
}
function noodleShop(ctx, x, w) { // (small, low, roof garden, always full)
  box(ctx, x, 284, w, 206, '#f3d9b8'); round(ctx, x - 8, 276, w + 16, 12, 4, CREAM, false); for (let n = 0; n < 9; n++) round(ctx, x + 4 + n * (w - 14) / 8, 258, 6, 20, 3, CREAM, false); round(ctx, x - 5, 254, w + 10, 7, 3, CREAM, false);
  for (const [a, h, c] of [[24, 32, '#9ccab2'], [58, 44, '#b3d6b0'], [w - 36, 36, '#9ccab2']]) { for (const b of [-10, 0, 10]) oval(ctx, x + a + b, 252 - h / 2 - (b ? 0 : 9), 11, 13, c); round(ctx, x + a - 10, 240, 20, 15, 3, '#dca08c', false); }
  round(ctx, x + 14, 298, w - 28, 34, 7, '#6f9d92', false); words(ctx, 'NOODLES', x + w / 2, 322, 21, '#fff1c9', { most: w - 54, weight: 950 }); awning(ctx, x + 2, 338, w - 4, 16, 9, '#a9d0c0', CREAM); glow(ctx, x + 10, 362, w - 20, 128);
  for (let n = 0; n < 5; n++) { const a = x + 30 + n * (w - 60) / 4; box(ctx, a - 13, 362, 26, 26, n % 2 ? '#fff6e0' : '#f7c3b0'); for (const y of [369, 376]) stroke(ctx, [[a - 8, y], [a - 2, y + 4, a + 2, y], [a + 6, y - 3, a + 9, y]], n % 2 ? CORAL : CREAM, 2); }
}
/** Fans and cloth, all the colours there are, and one more in the back. */
function fan(ctx, x, y, r, one, two, turn = 0) {
  put(ctx, x, y, 1, () => {
    for (let n = 0; n < 8; n++) { const a = Math.PI + .28 + n * (Math.PI - .56) / 8, b = a + (Math.PI - .56) / 8; shape(ctx, [[Math.cos(a) * r * .34, Math.sin(a) * r * .34], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r], [Math.cos(b) * r * .34, Math.sin(b) * r * .34]], n % 2 ? one : two, false); stroke(ctx, [[0, 0], [Math.cos(a) * r * .4, Math.sin(a) * r * .4]], '#c99a78', 1.8); }
    oval(ctx, 0, -r * .7, r * .13, r * .13, CREAM); for (const s of [-1, 1]) oval(ctx, s * r * .32, -r * .62, r * .09, r * .09, CREAM); oval(ctx, 0, 0, 3.4, 3.4, HONEY); stroke(ctx, [[0, 3], [0, 16]], one, 3);
  }, 1, turn);
}
function clothHouse(ctx, x, w) {
  tiles(ctx, x, w, 142, 48, 38, '#dba3a6', '#c98a94'); box(ctx, x + 4, 194, w - 8, 296, '#f2d8c6');
  for (const a of [48, 139, 230]) { shutters(ctx, x + a, 212, 36, 64, a === 139 ? '#a4c9ba' : JADE, { half: a === 230 }); }
  oval(ctx, x + 248, 266, 11, 10, '#d9a98c'); for (const s of [-1, 1]) { shape(ctx, [[x + 248 + s * 10, 264], [x + 248 + s * 9, 249], [x + 248 + s * 2, 257]], '#d9a98c', false); oval(ctx, x + 248 + s * 4, 265, 1.4, 1.8, SOFT); } // (somebody's waiting for the fish shop to close)
  box(ctx, x, 290, w, 7, CREAM); round(ctx, x + 62, 304, w - 124, 35, 7, '#94729c', false); words(ctx, 'FANS & CLOTH', x + w / 2, 329, 22, '#ffedc4', { most: w - 146, weight: 950 });
  glow(ctx, x + 12, 346, w - 24, 144); for (const a of [4, w - 14]) box(ctx, x + a, 297, 10, 193, CREAM);
  fan(ctx, x + 62, 396, 40, CORAL, '#f8b9a8', -.12); fan(ctx, x + 158, 390, 36, DEEP, '#b4d9ca'); fan(ctx, x + 254, 396, 40, LILAC, '#e6d9f6', .12);
  box(ctx, x + 14, 420, w - 28, 5, '#d9a588'); for (let n = 0; n < 11; n++) { const a = x + 20 + n * 26, c = [ROSE, SKY, HONEY, JADE, LILAC, '#f3a596'][n * 5 % 6], h = 48 + n * 7 % 3 * 6; round(ctx, a, 490 - h, 22, h, 5, c, false); oval(ctx, a + 11, 492 - h, 11, 4, '#ffffff80'); for (let y = 504 - h; y < 480; y += 13) oval(ctx, a + 11, y, 3, 3, '#ffffff70'); }
}
/** The one with the roof terrace. The moon isn't getting any nearer, but it's a nice evening. */
function terraceHouse(ctx, x, w) {
  person(ctx, x + 86, 214, .98, { shirt: '#b8c9ee', kind: 'long', hair: '#a88aa0', skin: 1, half: true, left: [-24, -40], right: [16, -26], look: -1 }); stroke(ctx, [[x + 48, 206], [x + 52, 168]], '#d3b6d6', 4); stroke(ctx, [[x + 66, 178], [x + 36, 158]], '#e8cdb6', 9); stroke(ctx, [[x + 38, 159], [x + 28, 152]], '#d6b0ae', 13);
  box(ctx, x, 214, w, 276, '#cfd3f2'); round(ctx, x - 7, 208, w + 14, 11, 4, CREAM, false); for (let n = 0; n < 10; n++) box(ctx, x + 1 + n * (w - 6) / 9, 186, 4, 24, CREAM); round(ctx, x - 4, 182, w + 8, 6, 3, CREAM, false);
  shutters(ctx, x + 40, 238, 40, 58, '#a4c9ba'); box(ctx, x, 316, w, 6, CREAM);
  round(ctx, x + 14, 344, 58, 146, [28, 28, 0, 0], CREAM, false); round(ctx, x + 20, 350, 46, 140, [22, 22, 0, 0], '#c58f98', false); for (const y of [386, 432]) round(ctx, x + 27, y, 32, 36, 4, '#dba9ac', false); round(ctx, x + 82, 362, 32, 46, 3, CREAM, false); round(ctx, x + 85, 365, 26, 40, 2, PEACH, false); box(ctx, x + 96.500, 365, 3, 40, CREAM);}
// ---- and everybody in it
function diners(ctx, x, y) {
  // the big table
  for (const [a, c, d] of [[-92, '#ee9c92', '#f8bdb2'], [92, '#93c4b2', '#b8dccd']]) stool(ctx, x + a, y + 2, 1.1, c, d);
  person(ctx, x - 90, y - 12, 1.4, { shirt: '#a9bfe6', kind: 'short', skin: 3, left: [-17, -24], right: [22, -44], mood: 'happy', look: 1 });
  person(ctx, x + 90, y - 12, 1.4, { shirt: ROSE, kind: 'scarf', hair: '#b49cd8', skin: 2, left: [-22, -36], right: [16, -24], mood: 'happy', look: -1 });
  person(ctx, x - 30, y - 22, 1.3, { shirt: '#f6cf86', kind: 'tail', skin: 0, left: [-16, -26], right: [16, -30], look: 1 });
  person(ctx, x + 30, y - 22, 1.34, { shirt: '#9ccab2', kind: 'curls', hair: '#5c4754', skin: 4, left: [-17, -30], right: [22, -66], mood: 'wow', look: -1 });
  folding(ctx, x, y - 44, 104, y + 8, '#ffe9d0');
  oval(ctx, x, y - 48, 34, 6, '#c9dfe2'); for (const a of [-20, -5, 10, 22]) oval(ctx, x + a * .9, y - 52, 8, 5, a % 2 ? '#a9cf9c' : '#8fbf96'); bowl(ctx, x - 58, y - 43, .9, SKY, '#f6cf9c'); bowl(ctx, x + 58, y - 43, .9, '#f0a498', '#f6dcae'); steam(ctx, x + 58, y - 60, .5);
  for (const s of [-2, 2]) stroke(ctx, [[x + 60 + s * .3, y - 111], [x + 74 + s, y - 132]], '#c99a78', 2.4);
}
/** It began in this bowl. Where it ends, only she knows. */
function longNoodle(ctx, bx, ex, y) {
  folding(ctx, bx, y - 44, 44, y + 6, '#ffe9d0'); bowl(ctx, bx, y - 45, 1.7, '#8fb8d8', '#f6cf9c'); oval(ctx, bx - 8, y - 70, 12, 5, '#fff0c4'); oval(ctx, bx + 10, y - 69, 7, 3.4, '#a9cf9c');
  // the waiter lends a head, the cat lends a paw
  const wx = bx + 78; person(ctx, wx, y + 6, 1.42, { shirt: CREAM, apron: '#8fc0ae', pants: '#8b86ab', kind: 'short', skin: 2, left: [-23, -78], right: [23, -77], mood: 'wow', look: 1 });
  stool(ctx, ex, y + 14, 1.5, '#ee9c92', '#f8bdb2');
  person(ctx, ex, y - 36, 1.42, { shirt: '#c9a9dc', pants: '#8088b0', kind: 'buns', hair: '#5c4754', skin: 1, left: [-24, -58], right: [20, -34], mood: 'happy', look: -1 });
  const line = [[bx, y - 68], [bx - 6, y - 150, bx + 20, y - 158], [bx + 34, y - 160, wx - 33, y - 108], [wx, y - 136, wx + 33, y - 106], [wx + 52, y - 66, wx + 66, y - 96], [wx + 84, y - 178, ex - 44, y - 134], [ex - 34, y - 112, ex - 34, y - 119], [ex - 20, y - 126, ex - 4, y - 106]];
  stroke(ctx, line, '#dca866', 8); stroke(ctx, line, '#fff0bd', 5);
  for (const s of [-2.4, 2.4]) stroke(ctx, [[ex - 30, y - 114 + s], [ex - 58, y - 142 + s * 2]], '#b97f6a', 2.8); oval(ctx, ex - 34, y - 118, 5.6, 5.6, SKIN[1]);
}
function choosing(ctx, x, y) { // (this one. No, that one. No)
  person(ctx, x - 66, y, 1.58, { shirt: '#8fb4d8', pants: '#8b86ab', kind: 'short', skin: 3, left: [-22, -30], right: [22, -48], mood: 'hmm', look: 1 });
  shape(ctx, [[x - 34, y - 78], [x + 2, y - 90, x + 34, y - 78], [x + 38, y - 40, x + 32, y - 20], [x + 16, y - 30, x, y - 21], [x - 16, y - 13, x - 32, y - 22], [x - 38, y - 50, x - 34, y - 78]], '#f3b6a6', false); for (const [a, b] of [[-20, -64], [2, -70], [22, -62], [-12, -44], [12, -46], [-22, -32], [24, -36]]) { for (let n = 0; n < 4; n++) oval(ctx, x + a + Math.cos(n * 1.57) * 4, y + b + Math.sin(n * 1.57) * 4, 3.4, 3.4, CREAM); oval(ctx, x + a, y + b, 2.4, 2.4, HONEY); }
  person(ctx, x + 66, y, 1.54, { shirt: '#eaa0b0', pants: '#8b86ab', kind: 'long', hair: '#5c4754', skin: 2, skirt: true, left: [-22, -48], right: [22, -56], mood: 'smile', look: -1 }); fan(ctx, x + 100, y - 88, 25, '#f0b45e', '#fde3a6', .2);
  person(ctx, x + 126, y + 6, 1.08, { shirt: '#9ccab2', pants: '#d99a92', kind: 'buns', hair: '#5c4754', skin: 3, left: [-15, -44], right: [15, -44], mood: 'happy' }); fan(ctx, x + 126, y - 38, 25, LILAC, '#efe4fb'); // (she has decided)
}
function rabbitLantern(ctx, x, y, s) {
  oval(ctx, x, y - 20 * s, 44 * s, 36 * s, '#ffe9b444'); for (const a of [-20, 16]) { oval(ctx, x + a * s, y - 5 * s, 6 * s, 6 * s, WOOD); oval(ctx, x + a * s, y - 5 * s, 2.4 * s, 2.4 * s, CREAM); }
  oval(ctx, x - 4 * s, y - 20 * s, 27 * s, 16 * s, '#fff3d6'); oval(ctx, x + 23 * s, y - 32 * s, 13 * s, 12 * s, '#fff3d6'); for (const [a, t] of [[17, -.3], [27, .1]]) { oval(ctx, x + a * s, y - 51 * s, 4.6 * s, 14 * s, '#fff3d6', false, t); oval(ctx, x + a * s, y - 50 * s, 2 * s, 9 * s, '#f7b9b0', false, t); }
  oval(ctx, x - 32 * s, y - 23 * s, 7 * s, 7 * s, '#fff'); for (const a of [-20, -7, 6]) stroke(ctx, [[x + a * s, y - 33 * s], [x + (a - 4) * s, y - 20 * s, x + a * s, y - 7 * s]], '#f6cf8c', 2 * s); oval(ctx, x + 27 * s, y - 33 * s, 2 * s, 2.6 * s, SOFT); oval(ctx, x + 32 * s, y - 28 * s, 3 * s, 2 * s, '#f5a79c');
}
function paint(ctx, width, height, bleed) {
  const roll = dice(81);
  const twice = (x, draw) => { draw(x); if (x < 300) draw(x + width); if (x > width - 300) draw(x - width); };
  fade(ctx, 0, -bleed, width, bleed + 500, '#9c8dc8', '#bfaadb', '#e2c0da', '#fbd8cc');
  for (let n = 0; n < 70; n++) { const x = roll(6, width - 6), y = roll(-bleed, 190); if (n % 9) oval(ctx, x, y, 1.6, 1.6, '#fff6dc'); else star(ctx, x, y, 6, '#fff6dc', false, 4); }
  oval(ctx, 930, 122, 86, 86, '#fff1cc33'); oval(ctx, 930, 122, 66, 66, '#fff1cc55'); oval(ctx, 930, 122, 48, 48, '#fff3cf'); for (const [a, b, r] of [[-16, -12, 9], [14, 12, 12], [18, -20, 6], [-20, 18, 6]]) oval(ctx, 930 + a, 122 + b, r, r * .86, '#f7dfae');
  for (const [x, y, s] of [[150, 96, 1], [700, 90, .8], [1080, 154, .9], [1330, 104, 1.1], [1720, 92, .9]]) twice(x, at => { round(ctx, at - 70 * s, y, 140 * s, 13 * s, 7 * s, '#eadaf270', false); round(ctx, at - 30 * s, y - 12 * s, 96 * s, 13 * s, 7 * s, '#f3e2f270', false); round(ctx, at - 96 * s, y + 12 * s, 100 * s, 11 * s, 6 * s, '#f3e2f260', false); }); // (smoke, from all the good things)
  // ---- the town behind
  for (let x = 0, n = 0; x < width; x += 80, n++) { const top = 268 + n * 37 % 52; box(ctx, x, top, 80, 230, n % 2 ? '#c6b0dc' : '#d2b5da'); if (n % 3) shape(ctx, [[x, top], [x + 40, top - 20 - n % 4 * 5], [x + 80, top]], '#bd9fcc', false); for (const a of [12, 34, 56]) if (roll() < .7) round(ctx, x + a, top + 16, 11, 18, 2, LIGHT, false); }
  // ---- our side, no two alike
  terraceHouse(ctx, 1772, 128); lane(ctx, 764, 324); dumplingHouse(ctx, 66, 330); tallHouse(ctx, 412, 162); corner(ctx, 588, 166); noodleShop(ctx, 1096, 272); clothHouse(ctx, 1410, 316);
  // ---- the pavement, with the evening in it
  fade(ctx, 0, 488, width, height - bleed - 488, '#cdb0cc', '#b99bc0');
  for (let row = 0, y = 490; y < height - bleed; row++) { const tall = 16 + row * 5; for (let n = -1; n < 24; n++) round(ctx, n * 80 + row % 2 * 40 + 1.5, y + 1.5, 77, tall - 3, 4, (n + 24 + row * 2) % 3 ? '#d3b8d2' : '#dac2d6', false); y += tall; }
  for (const [x, w, y] of [[250, 170, 520], [250, 120, 562], [496, 46, 540], [672, 70, 522], [926, 160, 516], [926, 110, 572], [1232, 130, 520], [1232, 84, 574], [1568, 160, 520], [1568, 104, 578], [1836, 44, 530]]) { oval(ctx, x, y, w, 13, '#ffdf9e66'); oval(ctx, x + w * .1, y + 3, w * .6, 6, '#fff0c070'); }
  for (const [x, w] of [[110, 40], [330, 54], [700, 34], [860, 40], [1010, 36], [1140, 46], [1330, 40], [1450, 44], [1690, 40]]) for (let n = 0; n < 4; n++) round(ctx, x - w / 2 + n % 2 * 7, 546 + n * 12, w - n * 5, 3.4, 2, '#ffe9b88c', false);
  // ---- lanterns: high over the side street, low and few elsewhere
  string(ctx, 752, 168, 1100, 178, 22, 7, .92); string(ctx, 790, 246, 1062, 246, 17, 7, .66); string(ctx, 836, 302, 1016, 302, 10, 6, .44);
  for (const [x, y, s] of [[88, 366, .9], [408, 384, .8], [1112, 376, .9], [1354, 376, .9], [1424, 366, .8], [1712, 366, .8]]) { stroke(ctx, [[x, y - 30], [x, y - 12]], WOOD, 3); lantern(ctx, x, y, s); }
  // ---- supper
  stall(ctx, 244, 548);
  person(ctx, 76, 580, 1.5, { shirt: '#b7a4e2', pants: '#8b86ab', kind: 'bald', hair: '#ded5dc', skin: 2, glasses: true, left: [-19, -26], right: [22, -46], look: 1 });
  person(ctx, 416, 582, 1.16, { shirt: '#f6cf86', pants: '#8fb0d0', kind: 'short', skin: 0, left: [-20, -62], right: [16, -26], mood: 'wow', look: -1 });
  cat(ctx, 552, 566, 1, '#e6b98e', CREAM, 1);
  person(ctx, 640, 576, 1.52, { shirt: '#9ccab2', pants: '#8b86ab', kind: 'long', hair: '#74566a', skin: 1, left: [-18, -26], right: [15, -45], mood: 'happy', look: 1 }); person(ctx, 706, 578, 1.58, { shirt: '#f3a596', stripes: '#f9c9bd', pants: '#7f8cb0', kind: 'curls', hair: '#5c4754', skin: 4, left: [-17, -45], right: [18, -26], mood: 'happy', look: -1 });
  dumpling(ctx, 672, 507, 1.15, false); stroke(ctx, [[673, 494], [673, 512]], '#fff', 1.6); // (halves)
  diners(ctx, 926, 566);
  longNoodle(ctx, 1132, 1346, 568);
  choosing(ctx, 1560, 576);
  twice(1826, x => { person(ctx, x, 578, 1.2, { shirt: '#8fb4d8', pants: '#d99a92', kind: 'short', skin: 3, left: [-16, -26], right: [22, -38], mood: 'happy', look: 1 }); stroke(ctx, [[x + 27, 532], [x + 46, 548, x + 66, 562]], WOOD, 3); rabbitLantern(ctx, x + 88, 582, 1); });
  wash(ctx, width, height, bleed, { veil: 'rgba(248,232,240,.26)', floor: '#7d5470', edge: '#4c2f48' });
}
export { paint };
