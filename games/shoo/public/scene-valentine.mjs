// 💌 A late afternoon on the green roof by the reservoir: heart balloons, kites that pull, two otters with one ice cream, penguins
// who run the ice cream cart, swan boats in love, a teddy that is much too big, and all the post in the air.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const PINK = '#f0508a', ROSE = '#ff9dbd', BLUSH = '#ffd3dc', CREAM = '#fff6ec', PEACH = '#ffc19a', MINT = '#8ccfae', LILAC = '#c3a0e0', BUTTER = '#ffe39a';
const SKINS = ['#f2c39c', '#d39a6c', '#a8704c', '#e4b089'], INKY = '#6a4650';

function heart(ctx, x, y, s, color, outline = false) {
  const at = (a, b) => [x + a * s, y + b * s];
  shape(ctx, [at(0, 1), [...at(-1.15, .2), ...at(-1.08, -.38)], [...at(-1, -.95), ...at(-.5, -.9)], [...at(-.12, -.86), ...at(0, -.42)], [...at(.12, -.86), ...at(.5, -.9)], [...at(1, -.95), ...at(1.08, -.38)], [...at(1.15, .2), ...at(0, 1)]], color, outline);
}
/** The roof is a hill: how high is the grass here? */
const hill = x => 482 + 17 * Math.sin(x / TILE * Math.PI * 2 + .6) + 8 * Math.sin(x / TILE * Math.PI * 6);
function grass(ctx, width, down, color) {
  const points = [[0, 612]];
  for (let x = 0; x <= width; x += 40) points.push([x, hill(x) + down]);
  shape(ctx, [...points, [width, 612]], color, false);
}
/** Somebody on the roof. `left` and `right`: where the hands are; `sit`: on the grass. */
function folk(ctx, x, y, s, { skin = SKINS[0], hair = INKY, shirt = PINK, pants = '#8a90c0', left = [-22, -32], right = [22, -32], sit, skirt, long, bun, happy = true, flip = 1 }, more) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  if (sit) { ctx.translate(0, 24); for (const a of [-1, 1]) { stroke(ctx, [[a * 8, -30], [a * 22, -34, a * 14, -25]], pants, 10); oval(ctx, a * 11, -24, 7, 4, CREAM); } }
  else { for (const a of [-7, 7]) { round(ctx, a - 5, -32, 10, 30, 4, skirt ? skin : pants, false); oval(ctx, a + 1, -2, 8, 4, INKY); } }
  round(ctx, -15, -63, 30, 36, 11, shirt, false);
  if (skirt) shape(ctx, [[-12, -42], [12, -42], [22, -18], [0, -13, -22, -18]], shirt, false);
  if (long) round(ctx, -17, -84, 34, 34, 13, hair, false);
  if (bun) oval(ctx, 0, -98, 8, 8, hair);
  for (const [a, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[a * 12, -55], [a * 21, -48, ...hand]], shirt, 9); oval(ctx, ...hand, 5, 5, skin); }
  oval(ctx, 0, -79, 17, 17, hair); oval(ctx, 0, -75, 14, 13, skin);
  for (const a of [-5.5, 5.5]) { if (happy) stroke(ctx, [[a - 2.8, -75], [a, -79, a + 2.8, -75]], INKY, 2); else eye(ctx, a, -76, 1.8, INKY); oval(ctx, a * 1.7, -70.5, 3.2, 2, '#f58f96'); }
  shape(ctx, [[-4, -70.5], [4, -70.5], [0, -64, -4, -70.5]], '#a84a55', false);
  more?.(ctx);
  ctx.restore();
}
function mat(ctx, x, y, w, color) { // (gingham)
  shape(ctx, [[x - w / 2 + 16, y - 14], [x + w / 2 - 16, y - 14], [x + w / 2, y + 12], [x - w / 2, y + 12]], CREAM, false);
  for (let n = 0; n < 7; n++) { const t = (n + .3) / 7, u = (n + .75) / 7; shape(ctx, [[x + (t - .5) * (w - 32), y - 14], [x + (u - .5) * (w - 32), y - 14], [x + (u - .5) * w, y + 12], [x + (t - .5) * w, y + 12]], `${color}99`, false); }
  for (const b of [-9, 1]) box(ctx, x - w / 2 + 10, y + b, w - 20, 5, `${color}77`);
}
/** Clouds that can't help it. */
function cloud(ctx, x, y, s, color = '#fff7f3') {
  for (const [a, b, r] of [[-66, 25, 14], [-42, 14, 22], [40, 12, 24], [66, 23, 16]]) oval(ctx, x + a * s, y + b * s, r * s, r * .9 * s, color);
  round(ctx, x - 78 * s, y + 20 * s, 158 * s, 18 * s, 9 * s, color, false);
  heart(ctx, x, y - 3 * s, 40 * s, color); heart(ctx, x - 6 * s, y - 8 * s, 25 * s, '#ffe9ea');
}
function balloon(ctx, x, y, s, color, tail = 40, to) {
  stroke(ctx, [[x, y + s], to ? [x + 3, (y + to[1]) / 2, ...to] : [x + 9, y + s + tail * .4, x - 2, y + s + tail]], '#b98a9c', 1.4);
  heart(ctx, x, y, s, color); oval(ctx, x - s * .5, y - s * .42, s * .2, s * .14, '#ffffffbb', false, -.6);
}
/** A letter with little wings: it knows the way. */
function letter(ctx, x, y, s, turn) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(s, s);
  for (const a of [0, 1, 2]) box(ctx, -32 - a * 13, 7 + a * 2, 8, 2.4, '#ffffffcc');
  for (const a of [-1, 1]) { // (feathers, to the left and to the right)
    shape(ctx, [[a * 13, -9], [a * 22, -25, a * 39, -24], [a * 38, -17, a * 33, -15], [a * 32, -9, a * 27, -8], [a * 25, -1, a * 15, 2]], '#ffffff', false);
    stroke(ctx, [[a * 18, -5], [a * 24, -13, a * 32, -18]], '#f6c9cf', 1.8);
  }
  round(ctx, -17, -11, 34, 23, 3, '#fffaf2', false); stroke(ctx, [[-15, -9], [0, 4], [15, -9]], '#e6b7bd', 2); heart(ctx, 0, 2, 5.5, PINK);
  ctx.restore();
}
function kite(ctx, x, y, kind, color, other, hand) {
  if (hand) stroke(ctx, [[x, y + 18], [(x + hand[0]) / 2 - 26, (y + hand[1]) / 2 + 60, ...hand]], '#ffffffd0', 1.5);
  if (kind !== 'octopus') { stroke(ctx, [[x, y + 30], [x + 20, y + 48, x + 2, y + 64], [x - 16, y + 80, x + 6, y + 98]], other, 2.4); for (const [a, b] of [[10, 50], [-5, 74], [5, 96]]) { shape(ctx, [[x + a, y + b], [x + a - 9, y + b - 5], [x + a - 9, y + b + 5]], color, false); shape(ctx, [[x + a, y + b], [x + a + 9, y + b - 5], [x + a + 9, y + b + 5]], color, false); } }
  if (kind === 'ray') {
    shape(ctx, [[x, y - 24], [x + 20, y - 18, x + 54, y + 10], [x + 24, y + 8, x, y + 34], [x - 24, y + 8, x - 54, y + 10], [x - 20, y - 18, x, y - 24]], color, false);
    for (const a of [-1, 1]) { oval(ctx, x + a * 9, y - 5, 4.6, 5.4, '#fff'); eye(ctx, x + a * 9, y - 4, 2, INKY); oval(ctx, x + a * 27, y + 1, 5, 3.4, other); } stroke(ctx, [[x - 6, y + 7], [x, y + 13, x + 6, y + 7]], INKY, 2);
  } else if (kind === 'octopus') {
    for (let n = 0; n < 6; n++) { const a = x - 22 + n * 9; stroke(ctx, [[a, y + 12], [a - 9 + n * 3, y + 38, a + 3, y + 54], [a + 9, y + 68, a - 3 + n, y + 86]], n % 2 ? other : color, 6); }
    oval(ctx, x, y, 31, 27, color); for (const a of [-1, 1]) { oval(ctx, x + a * 10, y - 2, 6.4, 7.4, '#fff'); eye(ctx, x + a * 10, y, 2.7, INKY); oval(ctx, x + a * 19, y + 9, 4.6, 3, other); } stroke(ctx, [[x - 5, y + 9], [x, y + 14, x + 5, y + 9]], INKY, 2);
  } else if (kind === 'heart') {
    heart(ctx, x, y, 37, color); heart(ctx, x, y - 1, 24, other); heart(ctx, x, y - 2, 11, CREAM);
  } else {
    shape(ctx, [[x, y - 36], [x + 29, y - 5], [x, y + 34], [x - 29, y - 5]], color, false); shape(ctx, [[x, y - 36], [x + 29, y - 5], [x, y - 5]], other, false); shape(ctx, [[x, y + 34], [x - 29, y - 5], [x, y - 5]], other, false);
  }
}
/** A swan to pedal in. Two of them make a heart, if everybody steers. */
function swan(ctx, x, y, s, way, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * way, s);
  oval(ctx, 0, 7, 48, 5, '#ffffff88');
  for (const a of [-10, 8]) { oval(ctx, a, -25, 7, 7.500, SKINS[a > 0 ? 1 : 3]); oval(ctx, a, -29, 7.5, 5, INKY); round(ctx, a - 7, -19, 14, 12, 4, a > 0 ? MINT : LILAC, false); }
  shape(ctx, [[-46, -18], [-38, -2, -30, -10], [20, -12], [36, -14, 34, -2], [26, 9, 0, 9], [-36, 9, -46, -18]], color, false);
  stroke(ctx, [[28, -2], [47, -24, 32, -42], [24, -58, 40, -62]], color, 10); oval(ctx, 41, -61, 8, 7, color);
  shape(ctx, [[46, -65], [58, -56], [46, -56]], '#f5a37c', false); eye(ctx, 42, -62, 1.6, INKY);
  shape(ctx, [[-32, -8], [-14, -20, 10, -8], [-10, 6, -32, -8]], BLUSH, false);
  ctx.restore();
}
/** A trumpet tree in bloom: our own cherry blossom. */
function blossom(ctx, x, y, s, roll) {
  stroke(ctx, [[x, y], [x + 4 * s, y - 40 * s, x - 2 * s, y - 84 * s]], '#a87874', 13 * s); for (const a of [-1, 1]) stroke(ctx, [[x, y - 52 * s], [x + a * 14 * s, y - 72 * s, x + a * 34 * s, y - 88 * s]], '#a87874', 6 * s);
  for (const [a, b, r, c] of [[-46, -96, 32, '#f4a6bd'], [46, -98, 34, '#f4a6bd'], [0, -92, 36, '#ee97b2'], [-24, -126, 34, '#f9b8ca'], [26, -128, 34, '#f9b8ca'], [0, -148, 27, '#fccbd8']]) oval(ctx, x + a * s, y + b * s, r * s, r * .82 * s, c);
  for (let n = 0; n < 22; n++) oval(ctx, x + roll(-66, 66) * s, y - roll(78, 160) * s, 4.4, 4.4, n % 3 ? '#ffe3ea' : '#e98aa8');
}
function penguin(ctx, x, y, s, { flip = 1, scarf = PINK, hold } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  for (const a of [-7, 7]) oval(ctx, a, -1, 8, 3.6, '#f2ac6c');
  shape(ctx, [[-15, -46], [-27, -30, -24, -14], [-16, -18, -12, -26]], '#6c7196', false);
  oval(ctx, 0, -28, 19, 27, '#7a80a6'); oval(ctx, 3, -23, 13, 20, CREAM);
  oval(ctx, 0, -55, 15.5, 14.5, '#7a80a6'); oval(ctx, -2.5, -52, 7, 8, CREAM); oval(ctx, 7.5, -52, 7, 8, CREAM);
  for (const a of [-2, 8]) eye(ctx, a, -54, 1.9, INKY); shape(ctx, [[-.5, -51], [8, -51], [4, -45]], '#f2ac6c', false);
  for (const a of [-7, 13]) oval(ctx, a, -48, 3, 1.9, '#ffb3bd');
  round(ctx, -14, -42, 29, 6.5, 3, scarf, false); round(ctx, -11, -40, 7, 16, 3, scarf, false);
  stroke(ctx, [[14, -34], [22, -34, 27, -40]], '#6c7196', 8); hold?.(ctx, 28, -43);
  ctx.restore();
}
function cone(ctx, x, y, s, scoops) {
  shape(ctx, [[x - 7 * s, y - 7 * s], [x + 7 * s, y - 7 * s], [x, y + 13 * s]], '#e6b37c', false);
  scoops.forEach((color, n) => oval(ctx, x, y - (11 + n * 9) * s, (8.5 - n * .7) * s, 7.500 * s, color));
}
function otters(ctx, x, y) { // (one ice cream, two spoons, no plan)
  for (const a of [-1, 1]) {
    ctx.save(); ctx.translate(x + a * 34, y); ctx.scale(a, 1); // (facing the middle: a mirror)
    stroke(ctx, [[14, -8], [40, 0, 48, -20]], '#b08263', 9);
    round(ctx, -17, -46, 34, 48, 16, '#b98a6a', false); oval(ctx, -5, -20, 10, 18, '#f3dcbb'); for (const b of [-10, 9]) oval(ctx, b, 0, 9, 4.6, '#a37455');
    stroke(ctx, [[-10, -36], [-20, -34, -25, -29]], '#b08263', 8);
    ctx.translate(-3, -58); ctx.rotate(-.12);
    for (const b of [-13, 13]) oval(ctx, b, -9, 4.6, 4.6, '#a37455');
    oval(ctx, 0, 0, 18, 15, '#b98a6a'); oval(ctx, -5, 5, 11, 7.500, '#f3dcbb'); oval(ctx, -7, 0, 3.6, 2.6, INKY);
    for (const b of [-11, 3]) stroke(ctx, [[b - 3, -4], [b, -8, b + 3, -4]], INKY, 2); oval(ctx, 9, 3, 4, 2.6, '#f7a0a0'); stroke(ctx, [[-12, 6], [-7, 10, -2, 6]], INKY, 1.7);
    if (a > 0) heart(ctx, 9, -13, 6, PINK);
    ctx.restore();
  }
  cone(ctx, x, y - 24, 1.7, [BLUSH, '#fff3d0', '#f7a6c0']); heart(ctx, x, y - 78, 6.5, PINK); for (const [a, b, r] of [[-20, -98, 6], [4, -108, 8], [24, -96, 5]]) heart(ctx, x + a, y + b, r, '#ff8fb0');
}
function stall(ctx, x, y) {
  for (const a of [-98, 92]) box(ctx, x + a, y - 152, 7, 152, '#c98d78');
  box(ctx, x - 91, y - 134, 183, 82, '#ffe7df');
  for (let n = 0; n < 7; n++) { const a = x - 76 + n * 25; stroke(ctx, [[a, y - 118], [a, y - 104]], '#c98d9c', 1.6); for (const [b, c] of [[-6, 0], [6, 0], [0, -6]]) oval(ctx, a + b, y - 98 + c, 7, 7, [ROSE, BUTTER, LILAC, '#fff'][n % 4]); shape(ctx, [[a - 8, y - 92], [a + 8, y - 92], [a, y - 76]], '#8fc79a', false); } // (bunches hanging to dry)
  folk(ctx, x + 44, y + 4, .98, { shirt: MINT, hair: '#8a5a50', bun: true, right: [28, -58], left: [-24, -52] }, c => { round(c, -11, -56, 22, 28, 5, '#fff2ea', false); heart(c, 0, -45, 5, PINK); });
  for (let n = 0; n < 6; n++) { // (buckets full)
    const a = x - 82 + n * 33, color = [PINK, '#fffaf5', LILAC, '#ff9f8c', BUTTER, ROSE][n];
    for (let k = 0; k < 5; k++) { const b = a - 12 + k * 6, c = y - 58 - k % 2 * 9 - n % 2 * 4; stroke(ctx, [[a, y - 30], [b, c]], '#79b583', 2.4); if (n % 2) { oval(ctx, b, c, 6, 6, color); oval(ctx, b, c, 2.4, 2.4, n === 1 ? '#f4c25e' : '#fff6'); } else shape(ctx, [[b - 5.500, c - 6], [b - 2.500, c - 2], [b, c - 8], [b + 2.500, c - 2], [b + 5.500, c - 6], [b + 5, c + 6, b, c + 6], [b - 5, c + 6, b - 5.500, c - 6]], color, false); }
    shape(ctx, [[a - 14, y - 36], [a + 14, y - 36], [a + 10, y], [a - 10, y]], n % 2 ? '#b9d8e6' : '#e9c1cf', false); box(ctx, a - 14, y - 36, 28, 4, '#ffffff99');
  }
  for (let n = 0; n < 9; n++) { const a = x - 112 + n * 25; shape(ctx, [[a, y - 158], [a + 25, y - 158], [a + 25, y - 132], [a + 25, y - 120, a + 12.5, y - 120], [a, y - 120, a, y - 132]], n % 2 ? '#fffaf5' : '#ff86a8', false); }
  round(ctx, x - 62, y - 184, 124, 27, 8, '#fff6ec', false); words(ctx, 'FLOWERS', x, y - 164, 19, '#d3517d', { most: 104, weight: 950 });
}
function cart(ctx, x, y) {
  stroke(ctx, [[x, y - 40], [x, y - 158]], '#c98d9c', 5);
  for (let n = 0; n < 6; n++) { const f = a => x - 74 + a * 148 / 6; shape(ctx, [[x, y - 180], [(x + f(n)) / 2 - (3 - n) * 6, y - 172, f(n), y - 134], [f(n + .5), y - 126, f(n + 1), y - 134], [(x + f(n + 1)) / 2 + (n - 2) * 6, y - 172, x, y - 180]], n % 2 ? '#fffaf5' : '#9fdcc6', false); }
  round(ctx, x - 58, y - 72, 116, 56, 9, '#ffb9c9', false); box(ctx, x - 58, y - 72, 116, 9, '#fffaf5');
  words(ctx, 'ICE CREAM', x, y - 41, 16, '#fffaf5', { most: 100, weight: 950, outline: '#d3517d' });
  for (let n = 0; n < 4; n++) oval(ctx, x - 40 + n * 26, y - 74, 11, 8, ['#f7a6c0', '#fff3d0', '#bfe6cf', '#d9c2ee'][n]);
  for (const a of [-34, 34]) { oval(ctx, x + a, y - 11, 14, 14, '#c98d9c'); oval(ctx, x + a, y - 11, 9, 9, CREAM); oval(ctx, x + a, y - 11, 3, 3, '#c98d9c'); }
}
function teddy(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const FUR = '#d9ab86', SOFT = '#f3d9bd';
  for (const a of [-1, 1]) { oval(ctx, a * 26, -14, 18, 15, FUR); oval(ctx, a * 28, -12, 10, 9, SOFT); oval(ctx, a * 24, -118, 13, 13, FUR); oval(ctx, a * 24, -118, 7, 7, '#f2b0b6'); }
  oval(ctx, 0, -46, 36, 42, FUR); oval(ctx, 0, -42, 22, 27, SOFT); oval(ctx, 0, -98, 33, 29, FUR); oval(ctx, 0, -90, 15, 12, SOFT);
  oval(ctx, 0, -96, 5, 3.6, INKY); for (const a of [-13, 13]) { eye(ctx, a, -103, 2.8, INKY); oval(ctx, a * 1.6, -93, 5, 3.4, '#f2a0a8'); } stroke(ctx, [[-6, -90], [0, -84, 6, -90]], INKY, 2);
  for (const a of [-1, 1]) stroke(ctx, [[a * 28, -64], [a * 38, -50, a * 16, -44]], FUR, 15); heart(ctx, 0, -46, 20, '#f77f9e'); words(ctx, 'HI', 0, -42, 14, CREAM, { weight: 950 });
  shape(ctx, [[0, -72], [-17, -80], [-17, -64]], PINK, false); shape(ctx, [[0, -72], [17, -80], [17, -64]], PINK, false);
  ctx.restore();
}
function postbox(ctx, x, y) {
  round(ctx, x - 25, y - 92, 50, 92, [20, 20, 3, 3], '#f58ea6', false); round(ctx, x - 30, y - 80, 60, 9, 4, '#d9708c', false); round(ctx, x - 29, y - 8, 58, 9, 3, '#d9708c', false);
  round(ctx, x - 16, y - 66, 32, 7, 3, '#8a4a5c', false); for (const [a, t] of [[-9, -.3], [2, .1], [10, .4]]) { ctx.save(); ctx.translate(x + a, y - 70); ctx.rotate(t); round(ctx, -8, -13, 16, 18, 2, '#fffaf2', false); heart(ctx, 0, -6, 3.4, PINK); ctx.restore(); }
  round(ctx, x - 17, y - 52, 34, 25, 3, CREAM, false); words(ctx, 'FULL', x, y - 41, 11, '#d3517d', { weight: 950, most: 28 }); words(ctx, '(of love)', x, y - 31, 6.8, '#d3517d', { weight: 800, most: 30 });
}
function paint(ctx, width, height, bleed) {
  const roll = dice(1402);
  fade(ctx, 0, -bleed, width, bleed + 410,'#f29dbd', '#fbb9bf', '#ffd3b8', '#ffecc8');
  oval(ctx, 1390, 262, 116, 116, '#fff3cf55'); oval(ctx, 1390, 262, 84, 84, '#fff3cf77'); oval(ctx, 1390, 262, 54, 54, '#fffbe6');
  for (const [x, y, s] of [[150, 96, 1.1], [470, 200, .7], [690, 74, .8], [985, 118, 1.2], [1290, 88, .75], [1610, 150, 1.15], [1838, 232, .7]]) cloud(ctx, x, y, s);
  // ---- the other side of the water
  for (let x = 0; x < width; x += 60) { const top = 340 + roll(-24, 22); box(ctx, x, top, 57, 420 - top, x / 60 % 2 ? '#d9a3bd' : '#cf9bbd'); for (let y = top + 9; y < 396; y += 13) box(ctx, x + 7, y, 43, 4, '#ffe3d2'); }
  for (let n = -1; n <= 40; n++) { const k = (n + 40) % 40; oval(ctx, n * 48 + 24, 400, 32, 17 + k % 3 * 4, k % 2 ? '#a9bf9e' : '#bcc9a6'); }
  fade(ctx, 0, 404, width, 110, '#f7c3c3', '#c9a6d6', '#a99ad0');
  for (let n = 0; n < 110; n++) box(ctx, roll(0, width - 50), roll(409, 486), roll(14, 48), 2.4, n % 3 ? '#ffffff88' : '#fff0c0aa');
  for (let n = 0; n < 9; n++) box(ctx, 1390 - 46 + n * 4, 408 + n * 7, 92 - n * 8, 3, '#fffbe6bb');
  swan(ctx, 540, 446, 1.05, 1, '#fffaf5'); swan(ctx, 664, 446, 1.05, -1, '#ffe3ea'); heart(ctx, 602, 366, 11, PINK);
  swan(ctx, 1190, 436, .75, -1, '#fffaf5'); swan(ctx, 1545, 442, .85, 1, '#ffe3ea');
  // ---- the green roof
  for (const [x, s] of [[318, .86], [772, 1], [1040, .74], [1700, .96], [1500, .7]]) blossom(ctx, x, hill(x) + 10, s, roll);
  grass(ctx, width, 0, '#a5d18b'); grass(ctx, width, 26, '#94c67f'); grass(ctx, width, 60, '#a5d18b'); grass(ctx, width, 92, '#8fc27c');
  { const line = down => { const points = [[0, hill(0) + down]]; for (let x = 40; x <= width; x += 40) points.push([x, hill(x) + down]); return points; }; stroke(ctx, line(16), '#fbe6cf', 11); }
  for (let n = 0; n < 150; n++) { const x = roll(4, width - 4), y = hill(x) + roll(34, 118); if (n % 3) { oval(ctx, x, y, 3, 3, ['#fff', '#ffc3d2', '#fff0b8'][n % 3]); } else stroke(ctx, [[x - 4, y - 7], [x, y], [x + 4, y - 7]], '#79b36b', 2); }
  for (const [x, look] of [[486, { shirt: '#8fc6dd', skin: SKINS[1], left: [-22, -88] }], [508, { shirt: ROSE, skirt: true, long: true, skin: SKINS[0] }], [966, { shirt: BUTTER, skin: SKINS[2] }], [1256, { shirt: MINT, bun: true, skin: SKINS[3], right: [22, -88] }], [1698, { shirt: '#8fc6dd', skin: SKINS[0], right: [22, -88] }], [1604, { shirt: LILAC, skin: SKINS[2] }], [1628, { shirt: PEACH, skirt: true, bun: true, skin: SKINS[1] }]]) folk(ctx, x, hill(x) + 22, .5, look); // (a walk along the path)
  for (const [x, y, w, color] of [[1684, 588, 1, '#d8b08c'], [556, 584, -1, '#fff3e4']]) { // (a dog with a letter; a dog that wants to have a letter)
    ctx.save(); ctx.translate(x, y); ctx.scale(w * .9, .9);
    for (const a of [-15, -8, 10, 17]) stroke(ctx, [[a, -14], [a * 1.25, -1]], color, 5); stroke(ctx, [[-20, -22], [-32, -28, -31, -39]], color, 5);
    oval(ctx, 0, -21, 23, 11, color); oval(ctx, 23, -34, 11.5, 10.500, color); oval(ctx, 33, -31, 7, 5, color); oval(ctx, 39, -32, 2.6, 2.2, INKY); shape(ctx, [[14, -42], [6, -30, 14, -24], [20, -30, 20, -42]], '#c08d72', false); eye(ctx, 26, -36, 1.8, INKY);
    round(ctx, 13, -27, 15, 5, 2, PINK, false); if (w > 0) { round(ctx, 33, -29, 20, 13, 2, '#fffaf2', false); heart(ctx, 43, -23, 3.6, PINK); }
    ctx.restore();
  }
  // ---- the kites, and who is at the other end
  kite(ctx, 250, 172, 'ray', '#8fc6dd', '#ffd9e2', [475, hill(486) - 22]); kite(ctx, 812, 168, 'heart', '#f77f9e', '#ffc3d0', [716, 484]); kite(ctx, 1130, 226, 'octopus', '#c6a2e0', '#f3b6cf', [1267, hill(1256) - 22]); kite(ctx, 1770, 116, 'diamond', '#ffb98f', '#9fdcc6', [1709, hill(1698) - 22]);
  stall(ctx, 150, 574);
  mat(ctx, 386, 580, 190, '#f58ea6'); // (fifty years, and he still can't put up the umbrella)
  folk(ctx, 346, 574, .95, { sit: true, shirt: '#9fc4dd', pants: '#8a90a8', hair: '#e9e2e2', skin: SKINS[1], right: [24, -44] }, c => { for (const a of [-5.5, 5.5]) { c.strokeStyle = INKY; c.lineWidth = 1.4; oval(c, a, -76, 4.6, 4.6, 'transparent', true); } });
  folk(ctx, 420, 574, .92, { sit: true, shirt: '#f7a3b7', pants: '#c493b8', hair: '#d9d0d6', skin: SKINS[1], bun: true, left: [-26, -42] });
  heart(ctx, 384, 482, 9, PINK); round(ctx, 364, 560, 40, 9, 3, '#fffaf5', false); round(ctx, 370, 546, 28, 15, 4, '#f9c0cd', false); box(ctx, 370, 552, 28, 3, CREAM); heart(ctx, 384, 542, 5, PINK);
  shape(ctx, [[446, 546], [486, 546], [481, 575], [451, 575]], '#d6a878', false); stroke(ctx, [[451, 547], [466, 519, 481, 547]], '#d6a878', 4); for (let n = 0; n < 3; n++) box(ctx, 449, 552 + n * 7, 33, 2, '#f0cfa2');
  folk(ctx, 704, 562, .96, { shirt: '#8ccfae', pants: '#7f8fc0', skin: SKINS[2], right: [14, -88], left: [-10, -86] }); // (papa flies it: "just for a second")
  folk(ctx, 648, 578, .68, { shirt: BUTTER, pants: '#e58aa6', skin: SKINS[2], right: [26, -66], left: [-24, -66], happy: false });
  otters(ctx, 890, 584);
  cart(ctx, 1110, 580); penguin(ctx, 1194, 582, 1.14, { flip: -1, scarf: '#6fbfa6', hold: (c, a, b) => cone(c, a, b, .8, ['#fff3d0', '#f7a6c0']) });
  penguin(ctx, 1016, 586, .92, { scarf: PINK, hold: (c, a, b) => heart(c, a + 2, b - 2, 8, PINK) }); penguin(ctx, 978, 590, .58, { scarf: '#e9b14e' });
  postbox(ctx, 1370, 582); folk(ctx, 1304, 584, .74, { shirt: LILAC, skirt: true, skin: SKINS[3], long: true, right: [30, -86], left: [-24, -40] }, c => { ctx.save(); c.translate(36, -92); c.rotate(-.3); round(c, -11, -8, 22, 15, 2, '#fffaf2', false); heart(c, 0, 0, 4, PINK); ctx.restore(); });
  teddy(ctx, 1560, 588, .98); folk(ctx, 1478, 582, .92, { shirt: '#ffb98f', pants: '#8a7fa8', skin: SKINS[0], happy: false, left: [-16, -44], right: [30, -44] }, c => { round(c, -20, -49, 9, 6, 2, '#fff', false); words(c, '?', 0, -104, 20, '#d3517d', { weight: 950 }); }); // (how does it get on the bus?)
  const hand = [1812, 498];
  for (const [a, b, r, c] of [[-46, 380, 20, '#ff8fae'], [2, 364, 22, '#fffaf5'], [46, 382, 20, '#c6a2e0'], [-24, 340, 21, '#ffb98f'], [28, 338, 21, '#f77f9e'], [0, 310, 20, '#ffe39a'], [-54, 420, 17, '#9fdcc6'], [54, 422, 17, '#ffb3c6']]) balloon(ctx, hand[0] + a, b, r, c, 0, hand);
  folk(ctx, 1790, 584, .95, { shirt: '#f7c86a', pants: '#a86f8c', skin: SKINS[3], hair: '#574048', right: [23, -88] }, c => round(c, -19, -97, 38, 9, 4, '#fffaf5', false));
  folk(ctx, 1864, 588, .62, { shirt: '#f58ea6', skirt: true, bun: true, left: [-28, -84], right: [24, -78] });
  // ---- all the post, and some that got away
  for (const [x, y, s, t] of [[60, 262, 1, -.12], [396, 280, .9, .14], [500, 118, 1.05, -.2], [640, 262, .85, .1], [950, 252, 1, -.14], [1256, 196, .95, -.24], [1392, 398, .8, -1], [1424, 330, .9, -.7], [1486, 214, 1.05, -.4], [1590, 282, .85, .12], [1660, 74, 1, .1], [900, 62, .85, .12], [1872, 158, .95, -.1]]) letter(ctx, x, y, s, t);
  for (const [x, y, r, c] of [[364, 74, 17, '#ff8fae'], [592, 176, 14, '#fffaf5'], [1050, 330, 13, '#ffb3c6'], [1216, 306, 16, '#ff8fae'], [1330, 160, 13, '#c6a2e0'], [1536, 84, 17, '#ffb98f'], [1696, 252, 14, '#ff8fae'], [78, 160, 13, '#ffb98f']]) balloon(ctx, x, y, r, c);
  wash(ctx, width, height, bleed, { veil: 'rgba(255,240,236,.35)', floor: '#8dbb7f', edge: '#58875a' });
}

const florist = stander({ // ("for you! Three dollars!")
  shirt: '#5cbf9c', pants: '#8a4f86', apron: '#ff8fb3', hair: '#6d3f33', skin: '#eab088', handle: '#6fbf6a', stool: '#d9689a',
  chest(ctx, cx, y, w, unit) { heart(ctx, cx, y + 23 * unit, 6.5, CREAM); for (const s of [-1, 1]) stroke(ctx, [[cx + s * 7, y + 9 * unit], [cx + s * 9, y + 3]], '#ff8fb3', 3); },
  hat(ctx, cx, y, w, unit) { for (const [a, c] of [[-8, '#ffd45e'], [0, PINK], [8, '#fff']]) { oval(ctx, cx + a, y + 5.5 * unit, 4.3, 4 * unit, c); oval(ctx, cx + a, y + 5.5 * unit, 1.6, 1.6, '#c9822e'); } },
  tool(ctx, { x, y, w, h }) { // (a bunch of roses)
    block(ctx, x, y, w, h, '#ff5d92', 5); for (const [a, b] of [[.32, .34], [.68, .38], [.48, .7]]) { oval(ctx, x + w * a, y + h * b, 2.8, 2.8, '#ffd3e0'); oval(ctx, x + w * a, y + h * b, 1.2, 1.2, '#b3144e'); }
  },
});
const props = {
  mount: '#ffb3c8',
  fan(ctx, w, y, h, time) { // (a love letter that can't sit still: its seal is a windmill of hearts)
    const cx = w / 2, cy = y + h / 2;
    block(ctx, 0, y, w, h, PINK, 5);
    for (let n = 0; n < 6; n++) for (const b of [y + 2.5, y + h - 6.5]) box(ctx, 6 + n * (w - 18) / 5, b, 6, 4, '#fff');
    round(ctx, 6.5, y + 6.5, w - 13, h - 13, 2, CREAM, false);
    stroke(ctx, [[8, y + 8], [cx, cy + 4], [w - 8, y + 8]], '#e2a3ae', 2.4); for (const s of [-1, 1]) stroke(ctx, [[cx + s * (cx - 8), y + h - 8], [cx + s * 12, cy + 3]], '#e2a3ae', 2.4);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 3.2);
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    for (let n = 0; n < 4; n++) { heart(ctx, 0, -12, 9, n % 2 ? '#ffd45e' : '#ff3f7c', true); ctx.rotate(Math.PI / 2); }
    ctx.restore();
    oval(ctx, cx, cy, 3.6, 3.6, '#fff', true);
  },
  lamp(ctx, w, y, h, time) { // (the awning of a flower stall)
    const many = 7, each = w / many;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    for (let n = 0; n < many; n++) { const a = n * each, l = a + (n ? 0 : 1.2), r = a + each - (n === many - 1 ? 1.2 : 0); shape(ctx, [[l, y + 10], [r, y + 10], [r, y + h - 7], [r, y + h - 1.2, (l + r) / 2, y + h - 1.2], [l, y + h - 1.2, l, y + h - 7]], n % 2 ? CREAM : PINK); if (n % 2) heart(ctx, a + each / 2, y + 18 + Math.sin(time * 3 + n), 4, PINK); }
    block(ctx, 0, y, w, 12, '#ff86ab', 5); box(ctx, 5, y + 3.5, w - 10, 2.4, '#ffd3e0');
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, PINK, 6); round(ctx, 5, y + 5, w - 10, h - 10, 4, CREAM, false);
    words(ctx, 'YOU + ME', w / 2, y + 18.5, 11.5, '#c21f5e', { most: w - 15, weight: 950 }); words(ctx, '+ FRIES', w / 2 - 5, y + 31.5, 11.5, '#6b3a78', { most: w - 28, weight: 950 });
    heart(ctx, w - 13, y + 27.5, 5.4, PINK);
  },
  table(ctx, w, top, pole, base) { // (a picnic table with a gingham cloth)
    trestle(ctx, pole, base, '#e79a6a');
    block(ctx, 0, top.y, w, top.h, CREAM, 3);
    const many = 9, each = (w - 5) / many;
    for (let n = 0; n < many; n += 2) box(ctx, 2.5 + n * each, top.y + 2.5, each, top.h - 5, '#ff8fb3');
    box(ctx, 2.5, top.y + 7, w - 5, 4, '#f0508a99'); box(ctx, 2.5, top.y + 2.5, w - 5, 2, '#ffffffcc');
    if (pole.h > 40) heart(ctx, pole.x + pole.w / 2, pole.y + 18, 4.6, CREAM);
  },
  aunty(ctx, object, time) {
    florist(ctx, object, time);
    const stool = object.parts[5];
    if (stool?.h > 34) heart(ctx, stool.x + stool.w / 2, stool.y + stool.h / 2, 10, CREAM);
  },
};
export const valentine = { width: TILE, paint, props };
