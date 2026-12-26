// ☕ The kopitiam on a Saturday morning: the longest pour in the east, one newspaper with two readers, a toast that belongs to
// two people, six drinks in two hands, and an egg that somebody really shouldn't have left alone.
import { box, dice, fade, oval, round, shape, star, stroke, wash, words } from './scenekit.mjs';

const CREAM = '#fff6df', JADE = '#8fc4a8', DEEP = '#5f9c84', CLAY = '#d98d6c', WOOD = '#a8714c', DARK = '#83553c', KOPI = '#8c5638', SOFT = '#6b4a42', MARBLE = '#fbfaf4', ROSE = '#eeaa98', HONEY = '#f3cd7c', SKY = '#a9cfdc';
const SKIN = ['#ffd9b8', '#f3c196', '#dca173', '#b67a50', '#8d5a3c'];

const put = (ctx, x, y, s, draw, flip = 1, turn = 0) => { ctx.save(); ctx.translate(x, y); if (turn) ctx.rotate(turn); ctx.scale(s * flip, s); draw(); ctx.restore(); };
/** Somebody having breakfast, feet at (x, y), 72 high at size 1. `left` and `right` are where the hands are, `look` where the eyes go. */
function person(ctx, x, y, size, { skin = 1, hair = '#59434f', kind = 'short', shirt = '#fff', pants = '#8593b4', left = [-19, -24], right = [19, -24], mood = 'smile', look = 0, half = false, apron = '', glasses = false, stripes = '' }) {
  put(ctx, x, y, size, () => {
    if (!half) for (const s of [-1, 1]) { round(ctx, s * 6 - 4.5, -20, 9, 19, 3, pants, false); oval(ctx, s * 7.5, -1.5, 6, 3.5, SOFT); }
    if (kind === 'long') round(ctx, -14.5, -68, 29, 36, 11, hair, false);
    if (kind === 'buns') for (const s of [-1, 1]) oval(ctx, s * 11, -70, 6, 6, hair);
    if (kind === 'bun') oval(ctx, 0, -75, 7, 6, hair);
    if (kind === 'tail') shape(ctx, [[8, -66], [26, -66, 21, -42], [14, -48, 8, -56]], hair, false);
    if (kind === 'scarf') shape(ctx, [[-15, -60], [-17, -40, -13, -34], [13, -34], [17, -40, 15, -60]], hair, false);
    shape(ctx, [[-12, -16], [-14, -45, -6, -46], [6, -46], [14, -45, 12, -16]], shirt, false);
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
    else if (kind === 'cap') { round(ctx, -13.5, -73, 27, 12, [11, 11, 2, 2], hair, false); round(ctx, look < 0 ? -22 : 2, -64, 20, 4, 2, hair, false); }
    else if (kind === 'bald') for (const s of [-1, 1]) oval(ctx, s * 12, -57, 3.4, 5.5, hair);
    else shape(ctx, [[-13.5, -56], [-15, -74, 0, -74], [15, -74, 13.5, -56], [9, -66, 1, -66], [-9, -66, -13.5, -56]], hair, false);
    const a = look * 3;
    for (const s of [-1, 1]) {
      if (mood === 'happy') stroke(ctx, [[a + s * 4.6 - 2.4, -56], [a + s * 4.6, -59.5, a + s * 4.6 + 2.4, -56]], SOFT, 1.6); else oval(ctx, a + s * 4.6, -57, 1.7, 2.1, SOFT);
      oval(ctx, a + s * 7.6, -52, 2.8, 1.8, '#ff9d8c88');
      if (glasses) { ctx.beginPath(); ctx.ellipse(a + s * 5, -57, 4.2, 4, 0, 0, Math.PI * 2); ctx.strokeStyle = '#a07c62'; ctx.lineWidth = 1.3; ctx.stroke(); }
    }
    if (mood === 'wow') oval(ctx, a, -50.5, 2.8, 3.4, '#b3525a');
    else if (mood === 'happy') shape(ctx, [[a - 4, -53], [a + 4, -53], [a, -45, a - 4, -53]], '#b3525a', false);
    else if (mood === 'busy') { stroke(ctx, [[a - 3, -50.5], [a + 3, -50.5]], SOFT, 1.5); oval(ctx, a + 3, -49, 2, 2.4, '#f08f8f'); }
    else stroke(ctx, [[a - 3.5, -52], [a, -48.5, a + 3.5, -52]], SOFT, 1.5);
  });
}
/** Thick white china with a green rim, and what's in it. */
function cup(ctx, x, y, s, inside = KOPI, saucer = true) {
  if (saucer) { oval(ctx, x, y + 1 * s, 15 * s, 3.6 * s, '#d9cdb4'); oval(ctx, x, y, 15 * s, 3.2 * s, MARBLE); }
  stroke(ctx, [[x + 8 * s, y - 11 * s], [x + 16 * s, y - 11 * s, x + 14 * s, y - 5 * s], [x + 12 * s, y - 2 * s, x + 7 * s, y - 3 * s]], MARBLE, 2.6 * s);
  shape(ctx, [[x - 9 * s, y - 14 * s], [x + 9 * s, y - 14 * s], [x + 9 * s, y - 1 * s, x + 4 * s, y], [x - 4 * s, y], [x - 9 * s, y - 1 * s, x - 9 * s, y - 14 * s]], '#fffdf6', false);
  stroke(ctx, [[x - 7.6 * s, y - 9 * s], [x, y - 7 * s, x + 7.6 * s, y - 9 * s]], JADE, 2.2 * s);
  oval(ctx, x, y - 14 * s, 9 * s, 2.8 * s, '#efe6d0'); oval(ctx, x, y - 13.7 * s, 7.4 * s, 2 * s, inside);
}
const steam = (ctx, x, y, s, color = '#ffffffc8') => { for (const a of [-5, 5]) stroke(ctx, [[x + a * s, y], [x + (a - 7) * s, y - 10 * s, x + a * s, y - 19 * s], [x + (a + 6) * s, y - 28 * s, x + (a - 1) * s, y - 37 * s]], color, 3.6 * s); };
function toast(ctx, x, y, s, turn = 0) { put(ctx, x, y, s, () => { round(ctx, -13, -9, 26, 18, 4, '#d79a62', false); round(ctx, -10.5, -6.5, 21, 13, 3, '#f4cf95', false); round(ctx, -5, -3.5, 10, 7, 2, '#fff1b8', false); }, 1, turn); }
/** The marble table: top at (x, y), its foot on the floor at `low`. */
function marble(ctx, x, y, r, low) {
  oval(ctx, x, low, r * .62, 7, '#a8714c44');
  shape(ctx, [[x - 7, y + 6], [x + 7, y + 6], [x + 6, low - 20], [x + 10, low - 8, x + r * .46, low - 3], [x + r * .46, low + 2], [x - r * .46, low + 2], [x - r * .46, low - 3], [x - 10, low - 8, x - 6, low - 20]], DARK, false);
  oval(ctx, x, y + 7, r, r * .17, WOOD); oval(ctx, x, y, r, r * .17, '#e4ddd0'); oval(ctx, x, y - 2, r - 1, r * .16, MARBLE);
  stroke(ctx, [[x - r * .7, y - 1], [x - r * .4, y - 8, x - r * .1, y + 3], [x + r * .1, y + 9, x + r * .3, y + 4]], '#ddd8d2', 1.8); stroke(ctx, [[x + r * .15, y - r * .12], [x + r * .4, y - 3, x + r * .8, y - 2]], '#ddd8d2', 1.6);
}
/** A round-backed coffee-shop chair, seen from the front. */
function chair(ctx, x, y, s, color = WOOD) {
  put(ctx, x, y, s, () => {
    stroke(ctx, [[-17, -30], [-23, -76, 0, -78], [23, -76, 17, -30]], color, 5); stroke(ctx, [[-9, -32], [-10, -62, 0, -64], [10, -62, 9, -32]], color, 3);
    for (const a of [-1, 1]) stroke(ctx, [[a * 15, -28], [a * 19, 0]], color, 5); oval(ctx, 0, -29, 21, 6, DARK); oval(ctx, 0, -31, 21, 6, '#c08a62');
  });
}
function stool(ctx, x, y, s, color, shade) { shape(ctx, [[x - 16 * s, y - 34 * s], [x + 16 * s, y - 34 * s], [x + 20 * s, y], [x + 13 * s, y], [x + 9 * s, y - 22 * s], [x - 9 * s, y - 22 * s], [x - 13 * s, y], [x - 20 * s, y]], color, false); oval(ctx, x, y - 34 * s, 17 * s, 5 * s, shade); }
/** A cat, sitting up, looking to the left. */
function cat(ctx, x, y, s, one, two, flip = 1) {
  put(ctx, x, y, s, () => {
    stroke(ctx, [[14, -5], [34, -3, 30, -20], [28, -28, 34, -32]], one, 6);
    shape(ctx, [[-13, 0], [-15, -30, -3, -34], [16, -32, 19, -8], [19, 0, 14, 0]], one, false); oval(ctx, -7, -15, 6, 11, two);
    for (const a of [-9, 1]) oval(ctx, a, -1, 6, 3.4, two);
    for (const a of [-1, 1]) { shape(ctx, [[-5 + a * 13, -40], [-5 + a * 13, -58], [-5 + a * 3, -50]], one, false); shape(ctx, [[-5 + a * 11, -45], [-5 + a * 11, -53], [-5 + a * 6, -49]], '#f7b9a8', false); }
    oval(ctx, -5, -40, 15, 12.5, one); oval(ctx, -8, -35, 7.5, 5, two);
    for (const a of [-13, -2]) oval(ctx, a, -41, 1.9, 2.5, SOFT); oval(ctx, -8, -37, 1.8, 1.3, '#e08a80');
    for (const a of [2, 7]) stroke(ctx, [[a, -52], [a - 1, -47]], two, 2.4);
  }, flip);
}
function plant(ctx, x, y, s, pot) {
  for (const [a, b, w] of [[-34, -84, 10], [30, -92, 10], [-14, -112, 11], [12, -118, 11], [-42, -54, 9], [42, -58, 9]]) {
    stroke(ctx, [[x, y - 26 * s], [x + a * .2 * s, y + b * .7 * s, x + a * s, y + b * s]], DEEP, 3 * s);
    oval(ctx, x + a * .8 * s, y + b * .86 * s, w * s, 23 * s, a > 0 ? '#8cc49a' : '#79b48e', false, a * .02); stroke(ctx, [[x + a * .62 * s, y + (b * .86 + 16) * s], [x + a * .95 * s, y + (b * .86 - 16) * s]], '#b9dfb4', 1.6 * s);
  }
  shape(ctx, [[x - 24 * s, y - 38 * s], [x + 24 * s, y - 38 * s], [x + 17 * s, y], [x - 17 * s, y]], pot, false); round(ctx, x - 27 * s, y - 44 * s, 54 * s, 11 * s, 4 * s, '#f0b797', false);
}
// ---- the shop
/** Everybody's old friend up there: slow, a little crooked, far away. */
function oldFan(ctx, x, y) {
  box(ctx, x - 2, 44, 4, y - 44, '#ddbf91');
  for (const [a, b, c, d] of [[-92, -7, -80, 7], [92, 1, 78, 13], [-34, 21, -10, 24], [40, -17, 18, -19]]) shape(ctx, [[x - Math.sign(a) * 4, y - 3], [x + a, y + b], [x + c, y + d], [x + Math.sign(a) * 6, y + 6]], '#e3c394', false);
  oval(ctx, x, y - 2, 17, 9, '#cfa878'); oval(ctx, x, y + 3, 13, 7, '#e9d0a4');
}
function pillar(ctx, x) {
  box(ctx, x - 17, 118, 34, 372, '#f6d9b4'); box(ctx, x - 17, 118, 8, 372, '#fdebcf'); box(ctx, x + 11, 118, 6, 372, '#e6bf96');
  for (const [y, w, h] of [[112, 58, 11], [123, 46, 8], [131, 38, 5]]) round(ctx, x - w / 2, y, w, h, 3, '#edc79d', false);
  box(ctx, x - 18, 392, 36, 98, CLAY); for (const y of [414, 438, 462]) box(ctx, x - 18, y, 36, 2, '#eeb698'); round(ctx, x - 22, 384, 44, 9, 3, '#edc79d', false); round(ctx, x - 23, 478, 46, 14, 3, '#c0795c', false);
}
function tins(ctx, x, y, list) {
  let a = x;
  for (const [what, color, w, h] of list) {
    if (what === 'tin') { round(ctx, a, y - h, w, h, 3, color, false); round(ctx, a - 1, y - h - 3, w + 2, 6, 2, '#ead9b4', false); round(ctx, a + 3, y - h * .68, w - 6, h * .38, 3, CREAM, false); star(ctx, a + w / 2, y - h * .49, w * .16, color, false, 6); }
    if (what === 'jar') { round(ctx, a, y - h, w, h, 6, '#f7f7e6', false); for (let n = 0; n < 9; n++) oval(ctx, a + 6 + n % 3 * (w - 12) / 2, y - 6 - Math.floor(n / 3) * 9, w * .15, 4, color); round(ctx, a + 2, y - h - 5, w - 4, 8, 3, DEEP, false); }
    if (what === 'cups') for (let n = 0; n < 4; n++) { round(ctx, a, y - 11 - n * 9, w, 11, [2, 2, 6, 6], n % 2 ? '#fffdf6' : '#f1ead6', false); box(ctx, a + 1, y - 8 - n * 9, w - 2, 2, JADE); }
    if (what === 'milk') for (const [c, d] of [[0, 0], [w * .52, 0], [w * .26, 1]]) { round(ctx, a + c, y - 18 - d * 19, w * .48, 18, 2, color, false); box(ctx, a + c, y - 13 - d * 19, w * .48, 7, CREAM); }
    a += w + 8;
  }
}
function counter(ctx, x) {
  box(ctx, x, 196, 336, 226, '#f1d9ae'); fade(ctx, x + 8, 200, 320, 214, '#e9cb9b', '#f5dfb8');
  for (const y of [262, 330]) { box(ctx, x + 6, y, 324, 7, WOOD); box(ctx, x + 6, y + 7, 324, 4, '#d5b283'); }
  tins(ctx, x + 18, 262, [['tin', '#e39a7e', 32, 44], ['tin', HONEY, 26, 34], ['jar', '#dfb27a', 34, 40], ['cups', '', 24, 40], ['tin', JADE, 34, 48], ['milk', SKY, 44, 38], ['tin', '#eab8a4', 28, 36], ['jar', '#c4a386', 34, 40]]);
  tins(ctx, x + 16, 330, [['milk', ROSE, 46, 38], ['jar', '#f2dc9c', 34, 42]]); tins(ctx, x + 258, 330, [['cups', '', 26, 40], ['tin', '#a3c7b0', 32, 44]]);
  for (const a of [x - 6, x + 330]) box(ctx, a, 170, 12, 316, WOOD);
  round(ctx, x - 18, 146, 372, 46, 9, DARK, false); round(ctx, x - 12, 151, 360, 36, 6, '#cf8064', false);
  words(ctx, 'KOPI & TOAST', x + 168, 179, 27, '#fff0c4', { most: 300, weight: 950 });
  // ---- who makes the breakfast
  person(ctx, x + 74, 440, 1.36, { shirt: '#f4c6ae', apron: DEEP, kind: 'curls', hair: '#cfc4c0', skin: 1, half: true, left: [-23, -30], right: [22, -46], mood: 'smile', look: -.6 });
  shape(ctx, [[x + 104, 382], [x + 96, 352, x + 118, 350], [x + 138, 356, x + 128, 384], [x + 115, 390, x + 104, 382]], '#f0dcae', false); stroke(ctx, [[x + 114, 385], [x + 116, 354]], '#cda970', 2); stroke(ctx, [[x + 114, 384], [x + 106, 374]], '#cda970', 4); // (a palm-leaf fan for the charcoal)
  person(ctx, x + 176, 428, 1.5, { shirt: CREAM, apron: '#8fb7c4', kind: 'bald', hair: '#ddd3cc', skin: 2, half: true, left: [-23, -28], right: [28, -91], mood: 'happy', look: .8 });
  // the pour. It has never missed
  stroke(ctx, [[x + 251, 271], [x + 262, 276, x + 262, 304], [x + 262, 404]], '#a86f4a', 6); stroke(ctx, [[x + 253, 272], [x + 260, 280, x + 260.5, 306], [x + 260.5, 400]], '#d3a57c', 2);
  put(ctx, x + 224, 283, 1, () => { shape(ctx, [[-20, -27], [16, -27], [19, 12], [-21, 12]], '#cbd3cf', false); shape(ctx, [[14, -14], [30, -28], [33, -23], [18, 4]], '#cbd3cf', false); box(ctx, -15, -23, 5, 31, '#eef2ec'); oval(ctx, -2, -27, 18, 5, '#e9c89a'); stroke(ctx, [[-19, -19], [-38, -18, -35, -2], [-32, 8, -20, 6]], WOOD, 5); }, 1, .42);
  // ---- the counter itself
  box(ctx, x - 14, 432, 364, 60, '#f7eacb'); for (let n = 0; n < 13; n++) { const a = x - 12 + n * 28; box(ctx, a + 1, 437, 26, 22, n % 2 ? JADE : CREAM); box(ctx, a + 1, 461, 26, 22, n % 2 ? CREAM : '#e8ab8f'); if (n % 2) star(ctx, a + 14, 448, 7, '#d9efdc', false, 4); }
  box(ctx, x - 14, 484, 364, 8, '#c0795c'); round(ctx, x - 22, 420, 380, 14, 5, WOOD, false); box(ctx, x - 18, 422, 372, 3, '#cf9a70');
  cup(ctx, x + 262, 420, 1.35); steam(ctx, x + 284, 394, .8);
  round(ctx, x + 2, 402, 74, 19, 4, '#9a8076', false); for (let n = 0; n < 4; n++) oval(ctx, x + 13 + n * 17, 413, 6, 3, '#f7c9a0'); stroke(ctx, [[x - 2, 401], [x + 80, 401]], '#c9b8ac', 3); toast(ctx, x + 20, 395, .8); toast(ctx, x + 50, 395, .8); steam(ctx, x + 35, 384, .8);
  round(ctx, x + 296, 372, 52, 48, 5, '#eaf4ea', false); box(ctx, x + 296, 396, 52, 3, '#c5d9cc'); for (const [a, b] of [[309, 391], [334, 391], [309, 415], [334, 415]]) { oval(ctx, x + a, b, 11, 7, '#e8bd86'); oval(ctx, x + a - 3, b - 3, 4, 2, '#fbe3b6'); } round(ctx, x + 292, 367, 60, 7, 3, WOOD, false);
}
function mirror(ctx, x, y, w, h) { // (who's that behind me?)
  round(ctx, x - 11, y - 11, w + 22, h + 22, [30, 30, 8, 8], WOOD, false); round(ctx, x - 6, y - 6, w + 12, h + 12, [25, 25, 5, 5], '#d3a071', false);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, [21, 21, 3, 3]); ctx.clip();
  fade(ctx, x, y, w, h, '#e6f2e4', '#d3e8dc'); box(ctx, x, y + h * .55, w, h, '#b9dcc7');
  shape(ctx, [[x + 18, y], [x + 48, y], [x + 8, y + h], [x - 26, y + h]], '#ffffff70', false); shape(ctx, [[x + 60, y], [x + 70, y], [x + 30, y + h], [x + 20, y + h]], '#ffffff60', false);
  oval(ctx, x + w * .5, y + h + 8, w * .74, 37, WOOD); oval(ctx, x + w * .5, y + h + 3, w * .74, 36, MARBLE);
  put(ctx, x + 112, y + h - 12, 1.5, () => { // (just looking)
    shape(ctx, [[-20, 4], [-24, -20, -10, -34], [14, -38, 28, -12], [36, 2, 34, 6]], '#cdb9cf', false); for (const [b, c] of [[-22, '#a9d3bf'], [-15, '#d9a9c4']]) stroke(ctx, [[-17, b], [2, b + 9, 20, b - 1]], c, 6);
    ctx.translate(0, 9); oval(ctx, -2, -46, 18, 17, '#dccbdc');
    shape(ctx, [[-17, -48], [-32, -39, -30, -36], [-22, -36, -15, -40]], '#f0c58e', false); oval(ctx, -15, -48, 4, 3, '#fffaf0');
    for (const a of [-9, 5]) { oval(ctx, a, -52, 6, 6.6, '#fffdf4'); oval(ctx, a - 2.6, -49.5, 3, 3.4, SOFT); oval(ctx, a - 3.4, -51, 1, 1, '#fff'); }
  });
  oval(ctx, x + 40, y + h - 11, 28, 7, '#c9ddd0'); oval(ctx, x + 40, y + h - 14, 28, 7, '#fffdf6'); oval(ctx, x + 40, y + h - 19, 19, 7, '#fffaf0'); oval(ctx, x + 43, y + h - 21, 9, 4.6, '#fbd984'); oval(ctx, x + 40, y + h - 22.5, 3, 1.4, '#fff3c4');
  ctx.restore();
}
/** Coloured glass above eye level, as they made it in grandfather's time. */
function glass(ctx, x, y, w, h, n0) {
  round(ctx, x - 7, y - 7, w + 14, h + 14, [w / 2 + 7, w / 2 + 7, 4, 4], '#d3a071', false); round(ctx, x, y, w, h, [w / 2, w / 2, 0, 0], '#fff3c9', false);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, [w / 2, w / 2, 0, 0]); ctx.clip();
  for (let n = 0; n < 5; n++) shape(ctx, [[x + w / 2, y + w / 2], [x + w / 2 + Math.cos(Math.PI + n * Math.PI / 5) * w, y + w / 2 + Math.sin(Math.PI + n * Math.PI / 5) * w], [x + w / 2 + Math.cos(Math.PI + (n + 1) * Math.PI / 5) * w, y + w / 2 + Math.sin(Math.PI + (n + 1) * Math.PI / 5) * w]], ['#f9dc9c', '#c3e3cc', '#f6cdb8'][(n + n0) % 3], false);
  for (let n = 0; n < 2; n++) box(ctx, x + n * w / 2, y + w / 2, w / 2, h, (n + n0) % 2 ? '#d5ecd9' : '#fdebbd');
  ctx.restore(); oval(ctx, x + w / 2, y + w / 2, 9, 9, '#fffaf0'); box(ctx, x + w / 2 - 2, y + w / 2, 4, h - w / 2, '#d3a071'); box(ctx, x, y + w / 2 - 2, w, 4, '#d3a071');
}
function kitchen(ctx, x) {
  round(ctx, x - 9, 226, 138, 264, [12, 12, 0, 0], WOOD, false); fade(ctx, x, 235, 120, 252, '#f8dba4', '#f3c795');
  for (const [a, r] of [[24, 16], [58, 20], [94, 14]]) { stroke(ctx, [[x + a, 282], [x + a, 302]], '#b98a63', 3); oval(ctx, x + a, 302 + r, r, r, '#c9b7a6'); oval(ctx, x + a - r * .3, 302 + r * .7, r * .3, r * .3, '#e8ddcf'); }
  person(ctx, x + 62, 480, 1.35, { shirt: '#c6dfe4', apron: CREAM, kind: 'bun', hair: '#7d6258', skin: 3, half: true, left: [-20, -28], right: [28, -62], mood: 'happy' });
  stroke(ctx, [[x + 98, 398], [x + 104, 366]], '#c9b7a6', 4); oval(ctx, x + 105, 362, 9, 8, '#d8c9b9'); // (soup's nearly ready)
  round(ctx, x - 2, 440, 124, 12, 3, WOOD, false); box(ctx, x, 452, 120, 38, '#e9b796'); round(ctx, x + 6, 404, 50, 37, [4, 4, 12, 12], '#c9b7a6', false); round(ctx, x + 2, 400, 58, 8, 4, '#e2d6c8', false); steam(ctx, x + 31, 394, 1.1);
  for (let n = 0; n < 4; n++) { shape(ctx, [[x + n * 30 + 1, 236], [x + n * 30 + 29, 236], [x + n * 30 + 29, 284 + n % 2 * 5], [x + n * 30 + 15, 291, x + n * 30 + 1, 284 + n % 2 * 5]], n % 2 ? '#8fb7a2' : '#a6cbb4', false); oval(ctx, x + n * 30 + 15, 262, 7, 7, '#e3f0dc'); }
}
function street(ctx, x, w) { // (the shutters go up, and there's Saturday)
  const top = 172, low = 490;
  ctx.save(); ctx.beginPath(); ctx.rect(x, top, w, low - top); ctx.clip();
  fade(ctx, x, top, w, 240, '#bfe4ea', '#fff3cf'); oval(ctx, x + 290, 232, 62, 62, '#fffbe080'); oval(ctx, x + 290, 232, 40, 40, '#fff6c2');
  for (const [a, b] of [[60, 212], [180, 246]]) for (const [c, d, r] of [[-20, 3, 13], [0, -5, 18], [22, 2, 14]]) oval(ctx, x + a + c, b + d, r, r * .7, '#ffffffd8');
  for (const [a, wide, up, wall, roof, kind] of [[-10, 104, 282, '#f6c9b2', '#d99a80', 0], [98, 82, 310, '#cfe5cf', '#a9c3a4', 1], [184, 98, 270, '#fbe3ae', '#dfae7c', 2], [286, 120, 300, '#cfdcea', '#a7b7cc', 1]]) {
    shape(ctx, [[x + a - 5, up], [x + a + 12, up - 24], [x + a + wide - 12, up - 24], [x + a + wide + 5, up]], roof, false); box(ctx, x + a, up, wide, 190, wall);
    for (let n = 0; n < 3; n++) { const px = x + a + 9 + n * (wide - 14) / 3, pw = (wide - 14) / 3 - 6; round(ctx, px, up + 14, pw, 38, kind === 0 ? [pw / 2, pw / 2, 0, 0] : kind === 1 ? 2 : [8, 8, 0, 0], '#fff9e8', false); box(ctx, px + pw / 2 - 1, up + 16, 2, 36, wall); if (kind !== 1) for (const y of [24, 32, 40]) box(ctx, px + 2, up + y, pw - 4, 2, roof); }
    box(ctx, x + a, up + 62, wide, 5, '#fff6df'); for (let n = 0; n < 5; n++) shape(ctx, [[x + a + n * wide / 5, up + 72], [x + a + (n + 1) * wide / 5, up + 72], [x + a + (n + 1) * wide / 5, up + 88], [x + a + (n + .5) * wide / 5, up + 97, x + a + n * wide / 5, up + 88]], n % 2 ? '#fff9ec' : roof, false); box(ctx, x + a + 10, up + 98, wide - 20, 90, '#fff0cf');
  }
  stroke(ctx, [[x + 330, 440], [x + 322, 360, x + 334, 300]], '#b98a68', 12); for (const [a, b, r] of [[296, 296, 30], [334, 268, 38], [372, 296, 32], [330, 310, 30]]) oval(ctx, x + a, b, r, r * .84, '#a5d09a'); for (const [a, b] of [[318, 254], [350, 280], [290, 288]]) oval(ctx, x + a, b, 13, 8, '#c6e4ac');
  box(ctx, x, 432, w, 60, '#efe0c2'); box(ctx, x, 452, w, 40, '#e2d6cd'); for (let n = 0; n < 5; n++) box(ctx, x + 14 + n * 84, 468, 42, 4, '#fff9ea');
  // the bread man, on time as ever
  const bx = x + 118, by = 470; for (const a of [-29, 29]) { ctx.beginPath(); ctx.ellipse(bx + a, by - 14, 15, 15, 0, 0, Math.PI * 2); ctx.strokeStyle = '#8d7d80'; ctx.lineWidth = 3.4; ctx.stroke(); oval(ctx, bx + a, by - 14, 3, 3, '#8d7d80'); }
  stroke(ctx, [[bx - 29, by - 14], [bx - 14, by - 36], [bx + 19, by - 36], [bx + 2, by - 14], [bx - 29, by - 14]], DEEP, 3.4); stroke(ctx, [[bx + 29, by - 14], [bx + 19, by - 44], [bx + 27, by - 47]], DEEP, 3.4); stroke(ctx, [[bx + 2, by - 14], [bx - 14, by - 36]], DEEP, 3.4);
  round(ctx, bx - 56, by - 64, 40, 30, 4, '#c99b6a', false); for (const a of [-48, -37, -26]) round(ctx, bx + a - 5, by - 80, 10, 27, 5, '#ebc48c', false); stroke(ctx, [[bx - 56, by - 50], [bx - 17, by - 50]], '#e5c391', 3);
  stroke(ctx, [[bx - 7, by - 42], [bx + 9, by - 32], [bx + 2, by - 14]], '#7f93b0', 7); person(ctx, bx - 4, by - 26, .86, { shirt: '#fff', kind: 'cap', hair: '#d98d6c', skin: 3, half: true, left: [18, -26], right: [31, -26], mood: 'happy', look: 1 });
  person(ctx, x + 236, 472, .84, { shirt: ROSE, pants: '#b49ac0', kind: 'bun', hair: '#d9d0d0', skin: 0, left: [-18, -26], right: [15, -40], look: -1 }); stroke(ctx, [[x + 248, 440], [x + 248, 380]], WOOD, 3); shape(ctx, [[x + 200, 386], [x + 208, 350, x + 248, 348], [x + 288, 350, x + 296, 386], [x + 284, 379, x + 272, 386], [x + 260, 379, x + 248, 386], [x + 236, 379, x + 224, 386], [x + 212, 379, x + 200, 386]], '#f6d88e', false); stroke(ctx, [[x + 224, 384], [x + 230, 358, x + 248, 349], [x + 266, 358, x + 272, 384]], '#fff3cc', 2.4);
  ctx.restore();
  // folded to both sides, and the bamboo blind that never rolls up straight
  for (const [from, way] of [[x - 6, 1], [x + w + 6, -1]]) for (let n = 0; n < 3; n++) {
    const a = from + way * n * 20, b = a + way * 20, d = n % 2 ? 4 : 0, e = 4 - d;
    shape(ctx, [[a, top - 4 + d], [b, top - 4 + e], [b, low - 6 + e], [a, low - 6 + d]], n % 2 ? '#86b9a8' : '#a3cfbd', false);
    for (let y = top + 16; y < low - 24; y += 13) if (Math.abs(y - 330) > 9) box(ctx, Math.min(a, b) + 4, y, 12, 4, n % 2 ? '#a6cfc0' : '#c4e2d4');
  }
  box(ctx, x - 16, top - 16, w + 32, 16, WOOD); box(ctx, x - 16, top - 13, w + 32, 3, '#cf9a70');
  put(ctx, x + w / 2, top + 10, 1, () => { round(ctx, -w / 2 + 62, -10, w - 124, 22, 10, '#ecd29c', false); for (let n = 0; n < 19; n++) box(ctx, -w / 2 + 74 + n * (w - 150) / 18, -9, 2.4, 20, '#d5b47c'); for (const a of [-70, 70]) box(ctx, a, -14, 5, 34, CLAY); }, 1, .012);
}
// ---- the people who are always here
function newspaper(ctx, x, y) {
  chair(ctx, x, y - 6, 1.4);
  person(ctx, x, y, 1.6, { shirt: '#a9c8cf', pants: '#b39c8a', kind: 'bald', hair: '#ddd5d0', skin: 1, glasses: true, left: [-33, -34], right: [33, -34], look: .9 });
  marble(ctx, x, y - 30, 64, y + 16); cup(ctx, x - 40, y - 31, 1.05); toast(ctx, x + 40, y - 37, .9, .1);
  const top = y - 80; // (there's more of the paper than of him)
  shape(ctx, [[x - 56, top - 2], [x - 28, top - 9, x, top + 2], [x + 28, top - 9, x + 56, top - 2], [x + 58, top + 49], [x + 28, top + 43, x, top + 53], [x - 28, top + 43, x - 58, top + 49]], '#fffcf0', false); stroke(ctx, [[x, top + 3], [x, top + 52]], '#dccfb6', 2);
  words(ctx, 'GOOD', x - 28, top + 17, 16, '#a5735a', { most: 46, weight: 950, turn: -.02 }); words(ctx, 'EGGS', x + 28, top + 17, 16, '#a5735a', { most: 46, weight: 950, turn: .02 });
  for (let n = 0; n < 3; n++) { box(ctx, x - 48, top + 24 + n * 6, n === 2 ? 24 : 40, 2.4, '#d3c5ad'); if (n > 1) box(ctx, x + 9, top + 24 + n * 6, 40, 2.4, '#d3c5ad'); } oval(ctx, x + 28, top + 28, 14, 5.4, '#e9dfc4'); oval(ctx, x + 29, top + 27, 6, 3, '#f7dc94');
  for (const a of [-1, 1]) for (const b of [0, 6, 12]) oval(ctx, x + a * 54, top + 20 + b, 6, 3.6, SKIN[1]);
}
function family(ctx, x, y) {
  for (const a of [-108, -48, 48, 108]) chair(ctx, x + a, y - 6, 1.36);
  person(ctx, x - 106, y, 1.55, { shirt: '#c3a9da', kind: 'bun', hair: '#ddd5d5', skin: 2, glasses: true, left: [-19, -26], right: [19, -34], mood: 'happy', look: .7 });
  person(ctx, x + 108, y, 1.62, { shirt: '#86b8c8', kind: 'short', skin: 2, left: [-19, -33], right: [18, -26], look: -.8 });
  // one toast, two friends. Nobody lets go
  person(ctx, x - 48, y - 14, 1.24, { shirt: '#f6c972', kind: 'buns', skin: 2, left: [-16, -24], right: [17, -48], mood: 'happy', look: 1 });
  person(ctx, x + 48, y - 14, 1.26, { shirt: '#8fcaa2', stripes: '#e4f4e2', kind: 'short', skin: 2, left: [-17, -48], right: [16, -24], mood: 'busy', look: -1 });
  shape(ctx, [[x - 28, y - 96], [x - 3, y - 93], [x - 7, y - 80], [x - 1, y - 62], [x - 28, y - 58]], '#c47f4a', false); shape(ctx, [[x + 28, y - 95], [x + 4, y - 93], [x, y - 80], [x + 6, y - 62], [x + 28, y - 58]], '#c47f4a', false); round(ctx, x - 25, y - 91, 17, 28, 3, '#fbdfa8', false); round(ctx, x + 8, y - 91, 17, 28, 3, '#fbdfa8', false); for (const b of [-87, -78, -69]) stroke(ctx, [[x - 9, y + b], [x, y + b + 7, x + 9, y + b]], '#fff3bf', 3.6); for (const s of [-1, 1]) for (const b of [-77, -71]) oval(ctx, x + s * 27, y + b, 5, 3.4, SKIN[2]);
  marble(ctx, x, y - 30, 138, y + 18);
  cup(ctx, x - 100, y - 29, 1.15); cup(ctx, x + 98, y - 29, 1.2, '#c08a5e');
  oval(ctx, x, y - 24, 38, 7, '#cfe2d0'); oval(ctx, x, y - 26, 38, 7, '#fffdf6'); toast(ctx, x - 16, y - 31, .86, -.1); toast(ctx, x + 12, y - 32, .86, .08);
  for (const a of [-62, 60]) { shape(ctx, [[x + a - 15, y - 38], [x + a + 15, y - 38], [x + a + 8, y - 25], [x + a - 8, y - 25]], '#a9d0c0', false); oval(ctx, x + a, y - 38, 15, 4.6, '#fffaf0'); oval(ctx, x + a - 2, y - 38.5, 7, 2.6, '#fbd984'); }
}
function sixDrinks(ctx, x, y) { // (don't talk to him now)
  oval(ctx, x, y + 1, 38, 6, '#a8714c40');
  person(ctx, x, y, 1.66, { shirt: '#ee9f84', apron: CREAM, pants: '#8a94ac', kind: 'cap', hair: '#7fb39c', skin: 1, left: [-27, -36], right: [27, -36], mood: 'busy' });
  for (const s of [-1, 1]) {
    round(ctx, x + s * 58 - 41, y - 64, 82, 7, 3, DARK, false);
    [[-26, KOPI], [0, '#c98d5c'], [26, '#dcae7c']].forEach(([a, color], n) => {
      const px = x + s * (58 + a), low = y - 64; stroke(ctx, [[px + s * 9, low - 21], [px + s * 18, low - 20, px + s * 15, low - 12], [px + s * 13, low - 6, px + s * 8, low - 7]], '#fffdf6', 3);
      shape(ctx, [[px - 11, low - 29], [px + 11, low - 29], [px + 9, low], [px - 9, low]], '#fffdf6', false); shape(ctx, [[px - 8.6, low - 22], [px + 8.6, low - 22], [px + 7, low - 3], [px - 7, low - 3]], color, false); oval(ctx, px, low - 23, 8.6, 3, n ? '#fbe9cc' : '#b98360');
      if (n === 1) steam(ctx, px, low - 32, .45);
    });
    stroke(ctx, [[x + s * 34, y - 116], [x + s * 39, y - 107, x + s * 34, y - 104]], '#b9dbe4', 4);
  }
}
function lonely(ctx, x, y) { // (the packet of tissues says: this table is taken. Not everybody can read)
  stool(ctx, x + 64, y + 4, 1.15, '#e59b80', '#f3baa2'); stool(ctx, x - 62, y + 2, 1.1, '#8fc4a8', '#b4dcc5');
  round(ctx, x - 74, y - 48, 26, 13, 3, '#fffdf6', false); round(ctx, x - 68, y - 47, 14, 11, 2, SKY, false); shape(ctx, [[x - 66, y - 47], [x - 62, y - 56], [x - 58, y - 49], [x - 55, y - 47]], '#fff', false);
  marble(ctx, x, y - 42, 62, y + 12); cup(ctx, x + 32, y - 43, 1);
  oval(ctx, x - 12, y - 42, 27, 6, '#c9ddd0'); oval(ctx, x - 12, y - 44, 27, 6, '#fffdf6'); oval(ctx, x - 13, y - 48, 17, 5.6, '#fffaf0'); oval(ctx, x - 11, y - 50, 8, 3.6, '#fbd984');
}
function friends(ctx, x, y) {
  chair(ctx, x - 54, y - 6, 1.36); chair(ctx, x + 54, y - 6, 1.36);
  person(ctx, x - 54, y, 1.55, { shirt: '#eeac96', kind: 'scarf', hair: '#7fb8a6', skin: 2, left: [-18, -26], right: [20, -44], mood: 'happy', look: 1 });
  person(ctx, x + 54, y, 1.55, { shirt: '#9fc0e0', kind: 'curls', hair: '#5a4548', skin: 4, left: [-20, -33], right: [23, -60], mood: 'happy', look: -1 });
  marble(ctx, x, y - 30, 94, y + 16); cup(ctx, x - 16, y - 30, 1.15); cup(ctx, x + 38, y - 29, 1.15, '#c08a5e'); round(ctx, x - 70, y - 40, 36, 10, 3, '#e2ae72', false); round(ctx, x - 68, y - 44, 32, 6, 2, '#fbe3b6', false);
}
/** What the corner is for: the radio (it knows four songs) and three flasks. */
function shelf(ctx, x, y) {
  box(ctx, x, y, 150, 8, WOOD); for (const a of [14, 128]) shape(ctx, [[x + a, y + 8], [x + a + 8, y + 8], [x + a, y + 24]], DARK, false);
  round(ctx, x + 8, y - 42, 66, 42, 8, '#c98a68', false); round(ctx, x + 13, y - 37, 34, 32, 5, '#f3d9ae', false); for (let n = 0; n < 5; n++) box(ctx, x + 16, y - 33 + n * 6, 28, 2, '#cda476'); oval(ctx, x + 60, y - 28, 8, 8, CREAM); stroke(ctx, [[x + 60, y - 28], [x + 64, y - 33]], DARK, 2); for (const a of [55, 65]) oval(ctx, x + a, y - 11, 3.4, 3.4, HONEY); stroke(ctx, [[x + 66, y - 42], [x + 82, y - 72]], '#b9a59a', 2.4);
  for (const [a, c] of [[86, ROSE], [107, '#c9e4cd'], [128, HONEY]]) { round(ctx, x + a, y - 40, 17, 40, [5, 5, 2, 2], c, false); round(ctx, x + a + 2, y - 50, 13, 12, 4, CREAM, false); star(ctx, x + a + 8.5, y - 19, 6, CREAM, false, 6); }
}
function stools(ctx, x, y) {
  oval(ctx, x, y + 2, 36, 7, '#a8714c40'); for (let n = 0; n < 9; n++) stool(ctx, x + Math.sin(n * 1.1) * 3 + n * .8, y - n * 15, 1.25, ['#e8a288', '#9bcbb2', '#f1cf8c'][n % 3], ['#f6c1ac', '#bfe0cd', '#fbe5b2'][n % 3]);
}
function paint(ctx, width, height, bleed) {
  const roll = dice(77);
  const twice = (x, draw) => { draw(x); if (x < 300) draw(x + width); if (x > width - 300) draw(x - width); };
  // ---- the ceiling, the colour of butter
  fade(ctx, 0, -bleed, width, bleed + 116, '#f8dfa8', '#fdedc6');
  for (let x = 0; x < width; x += 60) { box(ctx, x, -bleed, 2.4, bleed + 114, '#ecd09a'); if (roll() < .5) box(ctx, x + 2.4, 40, 57.6, 72, '#fff2d2'); }
  for (const y of [38, 76]) { box(ctx, 0, y, width, 5, '#e6c48e'); }
  fade(ctx, 0, 112, width, 380, '#fff2d0', '#fce3b6'); box(ctx, 0, 106, width, 10, '#d9ab78'); box(ctx, 0, 116, width, 4, '#f0d09c');
  for (let n = 0; n < 15; n++) { const x = roll(0, width - 70), y = roll(150, 300); round(ctx, x, y, roll(20, 58), 5, 2.5, '#f6dcac', false); } // (old paint)
  oldFan(ctx, 726, 104);
  // ---- jade tiles, no two the same green
  box(ctx, 0, 344, width, 146, '#79b096');
  for (let x = 0; x < width; x += 24) for (let y = 352, r = 0; y < 484; y += 24, r++) box(ctx, x + 1, y + 1, 22, 22, r === 0 ? (x / 24 % 2 ? '#c9e4cd' : '#e9ad90') : ['#8fc4a8', '#97cab0', '#a5d3ba', '#86bca0'][Math.floor(roll(0, 4))]);
  box(ctx, 0, 340, width, 11, CLAY); box(ctx, 0, 340, width, 3, '#f0b797'); box(ctx, 0, 484, width, 8, '#c0795c');
  // ---- a real checkerboard
  for (let row = 0, y = 490; y < height - bleed; row++) { const tall = 14 + row * 6; for (let n = 0; n < 40; n++) box(ctx, n * 48, y, 48, tall, (n + row) % 2 ? '#f8e8c4' : '#dfa182'); y += tall; }
  // ---- the wall, from bay to bay
  street(ctx, 1440, 396);
  shape(ctx, [[1476, 492], [1800, 492], [1716, 600], [1340, 600]], '#fff6c077', false);
  counter(ctx, 82); mirror(ctx, 506, 214, 156, 164);
  for (const [x, n] of [[872, 0], [946, 1], [1020, 2]]) glass(ctx, x, 176, 52, 88, n);
  kitchen(ctx, 1254);
  for (let r = 0; r < 2; r++) for (let n = 0; n < 4; n++) { const x = 1258 + n * 30, y = 150 + r * 30; round(ctx, x, y, 27, 27, 3, '#edca9b', false); oval(ctx, x + 13.5, y + 13.5, 9, 9, '#fff3d6'); star(ctx, x + 13.5, y + 13.5, 9, '#edca9b', false, 4); } // (air bricks)
  oval(ctx, 762, 254, 34, 34, WOOD); oval(ctx, 762, 254, 28, 28, '#fffaf0'); for (let n = 0; n < 12; n++) oval(ctx, 762 + Math.cos(n * Math.PI / 6) * 22, 254 + Math.sin(n * Math.PI / 6) * 22, n % 3 ? 1.3 : 2.4, n % 3 ? 1.3 : 2.4, '#b98a63'); stroke(ctx, [[754, 268], [762, 254], [762, 236]], SOFT, 3); // (five past seven? It has been for years)
  for (const x of [460, 1140, 1404]) pillar(ctx, x);
  shelf(ctx, 690, 398);
  // ---- breakfast
  person(ctx, 430, 564, 1.55, { shirt: '#a9cdb6', pants: '#c3a287', kind: 'long', skin: 0, left: [-24, -60], right: [19, -26], mood: 'wow', look: -1 });
  person(ctx, 354, 578, 1.15, { shirt: '#f7d592', pants: '#8fb0c4', kind: 'short', skin: 0, left: [-17, -70], right: [17, -30], mood: 'wow', look: -1 }); // (higher! Higher!)
  person(ctx, 104, 572, 1.5, { shirt: '#c5b2d8', stripes: '#e9def0', pants: '#8f86a8', kind: 'short', hair: '#7a5a4c', skin: 3, left: [-19, -26], right: [22, -44], look: .8 }); cup(ctx, 142, 507, 1.05);
  lonely(ctx, 566, 566);
  newspaper(ctx, 734, 560); stool(ctx, 828, 578, 1.2, '#f1cf8c', '#fbe5b2'); cat(ctx, 828, 539, 1.15, '#edc08a', '#fffaf0');
  family(ctx, 1008, 562);
  plant(ctx, 1396, 552, 1, CLAY); sixDrinks(ctx, 1260, 584);
  friends(ctx, 1704, 560);
  oval(ctx, 1536, 577, 46, 8, '#d9a86c44'); oval(ctx, 1540, 562, 36, 15, '#fff6e6'); oval(ctx, 1552, 556, 17, 9, '#ecc58e'); oval(ctx, 1508, 560, 15, 12.5, '#fff6e6'); for (const s of [-1, 1]) { shape(ctx, [[1508 + s * 13, 556], [1508 + s * 12, 540], [1508 + s * 2, 549]], s > 0 ? '#ecc58e' : '#fff6e6', false); stroke(ctx, [[1508 + s * 6 - 3, 560], [1508 + s * 6, 563.5, 1508 + s * 6 + 3, 560]], SOFT, 1.7); } oval(ctx, 1508, 565, 1.8, 1.3, '#e08a80'); stroke(ctx, [[1572, 568], [1592, 576, 1560, 577], [1540, 577]], '#ecc58e', 7); // (best table in the house)
  twice(1880, x => stools(ctx, x, 574));
  plant(ctx, 1838, 540, .86, '#a9cdb6');
  wash(ctx, width, height, bleed, { veil: 'rgba(255,245,222,.27)', floor: '#c98d72', edge: '#7a4a3a' });
}
export { paint };
