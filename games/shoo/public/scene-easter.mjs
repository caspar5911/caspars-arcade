// 🥚 A spring morning in lemon, lilac and mint: eggs of every pattern (some float, most hide, one hatches), rabbits with paint on
// their ears, a hen who counts her class, tulips, a bakery that bakes rabbits, and children who look everywhere but there.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const LEMON = '#ffe169', LILAC = '#b794e6', MINT = '#7fd1a8', PINK = '#ff9fc0', SKY = '#8fcdf0', CREAM = '#fffaf0', GRASS = '#9ad07f', PEACH = '#ffc39c', INKY = '#665070';
const TINTS = [LILAC, LEMON, MINT, PINK, SKY, PEACH], SKINS = ['#f2c39c', '#d39a6c', '#a8704c', '#e4b089'];

/** Half as wide as an egg is, `t` of the way down it. */
const girth = t => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * (.86 + .2 * t);
/** An egg `r` wide to each side, standing at `y`; every `kind` has its own paint. */
function egg(ctx, x, y, r, color, other, kind, turn = 0) {
  const tall = r * 2.6, top = -tall;
  ctx.save(); ctx.translate(x, y); if (turn) { ctx.translate(0, -r * 1.1); ctx.rotate(turn); ctx.translate(0, r * 1.1); }
  shape(ctx, [[0, top], [r * .82, top, r, top + tall * .56], [r * 1.04, 0, 0, 0], [-r * 1.04, 0, -r, top + tall * .56], [-r * .82, top, 0, top]], color, false);
  const band = (from, to, tint) => { const a = girth(from) * r * .87, b = girth(to) * r * .87; shape(ctx, [[-a, top + from * tall], [0, top + from * tall + r * .16, a, top + from * tall], [b, top + to * tall], [0, top + to * tall + r * .16, -b, top + to * tall]], tint, false); };
  const row = (t, many, each) => { for (let n = 0; n < many; n++) each((n - (many - 1) / 2) * girth(t) * r * 1.5 / many, top + t * tall, n); };
  if (kind === 0) { band(.3, .42, other); band(.58, .7, other); row(.52, 4, (a, b) => oval(ctx, a, b, r * .1, r * .1, CREAM)); }
  else if (kind === 1) for (const [t, many] of [[.24, 2], [.44, 3], [.64, 4], [.83, 3]]) row(t, many, (a, b) => oval(ctx, a, b, r * .13, r * .13, other));
  else if (kind === 2) for (const t of [.36, .62]) { const w = girth(t) * r * .82, points = []; for (let n = 0; n <= 8; n++) points.push([-w + n * w / 4, top + t * tall + (n % 2 ? r * .13 : -r * .13)]); stroke(ctx, points, other, r * .15); }
  else if (kind === 3) { band(.4, .66, other); row(.54, 3, (a, b) => star(ctx, a, b, r * .19, CREAM)); }
  else if (kind === 4) row(.55, 1, (a, b) => { for (let n = 0; n < 5; n++) oval(ctx, a + Math.cos(n * 1.257 - 1.57) * r * .32, b + Math.sin(n * 1.257 - 1.57) * r * .32, r * .23, r * .23, other); oval(ctx, a, b, r * .19, r * .19, CREAM); });
  else for (const t of [.26, .46, .66]) { const w = girth(t) * r * .86; stroke(ctx, [[-w, top + t * tall], [-w / 2, top + t * tall + r * .34, 0, top + t * tall], [w / 2, top + t * tall - r * .34, w, top + t * tall]], other, r * .12); }
  oval(ctx, -r * .42, top + tall * .3, r * .13, r * .27, '#ffffffaa', false, .35);
  ctx.restore();
}
function rabbit(ctx, x, y, s, { fur = '#fffaf4', shade = '#ecdff0', flip = 1, left = [-15, -24], right = [15, -24], vest, shh, back } = {}, more) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  for (const [a, t] of [[-7, -.14], [7, .2]]) { oval(ctx, a, -77, 6.2, 19, fur, false, t); oval(ctx, a, -75, 3, 13, '#ffc4d4', false, t); }
  oval(ctx, -19, -11, 7, 7, '#ffffff');
  oval(ctx, 0, -21, 18, 22, fur); oval(ctx, 0, -17, 11, 15, back ? fur : shade);
  if (vest) round(ctx, -15, -36, 30, 21, 9, vest, false);
  for (const a of [-9, 9]) oval(ctx, a, -2, 10, 5, fur);
  for (const [a, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[a * 12, -32], hand], vest ?? shade, 7); oval(ctx, ...hand, 4.6, 4.6, fur); }
  oval(ctx, 0, -51, 17, 15.5, fur);
  if (!back) {
    for (const a of [-6.5, 6.5]) { eye(ctx, a, -53, 2, INKY); oval(ctx, a * 1.75, -47, 3.6, 2.3, '#ffb9cb'); }
    shape(ctx, [[-2.6, -49.5], [2.6, -49.5], [0, -46.5]], '#f58ba6', false); if (shh) oval(ctx, 0, -43, 2, 2.4, '#a85a70'); else { stroke(ctx, [[-4, -44], [-2, -42, 0, -46], [2, -42, 4, -44]], INKY, 1.4); round(ctx, -2, -42.5, 4, 4, 1, '#fff', false); }
  }
  more?.(ctx);
  ctx.restore();
}
function chick(ctx, x, y, s, flip = 1, extra) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  for (const a of [-3, 4]) stroke(ctx, [[a, -4], [a + 1, 0]], '#eab07a', 2);
  oval(ctx, 0, -12, 11.5, 9.5, '#ffe27a'); oval(ctx, 5, -22, 8.5, 8, '#ffe98f'); shape(ctx, [[-4, -14], [-13, -17, -13, -10], [-8, -7, -4, -14]], '#fbd25f', false);
  eye(ctx, 6, -23, 1.6, INKY); shape(ctx, [[12, -24], [18, -21.5], [12, -19]], '#f3b27a', false); stroke(ctx, [[4, -30], [3, -34]], '#fbd25f', 2); extra?.(ctx);
  ctx.restore();
}
function tulip(ctx, x, y, s, color, n = 0) {
  stroke(ctx, [[x, y], [x + (n % 3 - 1) * 3, y - 14 * s, x, y - 27 * s]], '#74bb78', 2.6 * s);
  shape(ctx, [[x, y], [x - 9 * s, y - 7 * s, x - 9 * s, y - 20 * s], [x - 2 * s, y - 12 * s, x, y]], '#86c886', false); shape(ctx, [[x, y], [x + 9 * s, y - 5 * s, x + 8 * s, y - 16 * s], [x + 2 * s, y - 10 * s, x, y]], '#74bb78', false);
  shape(ctx, [[x - 7.5 * s, y - 42 * s], [x - 3.5 * s, y - 36 * s], [x, y - 45 * s], [x + 3.5 * s, y - 36 * s], [x + 7.5 * s, y - 42 * s], [x + 9 * s, y - 25 * s, x, y - 25 * s], [x - 9 * s, y - 25 * s, x - 7.5 * s, y - 42 * s]], color, false);
}
function folk(ctx, x, y, s, { skin = SKINS[0], hair = INKY, shirt = PINK, pants = '#8f9fd0', left = [-22, -32], right = [22, -32], skirt, bun, tails, happy = true, flip = 1 }, more) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  for (const a of [-7, 7]) { round(ctx, a - 5, -32, 10, 30, 4, skirt ? skin : pants, false); oval(ctx, a + 1, -2, 8, 4, '#fff'); }
  round(ctx, -15, -63, 30, 36, 11, shirt, false); if (skirt) shape(ctx, [[-12, -42], [12, -42], [22, -18], [0, -13, -22, -18]], shirt, false);
  if (bun) oval(ctx, 0, -98, 8, 8, hair); if (tails) for (const a of [-1, 1]) oval(ctx, a * 20, -80, 7, 9, hair);
  for (const [a, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[a * 12, -55], [a * 21, -48, ...hand]], shirt, 9); oval(ctx, ...hand, 5, 5, skin); }
  oval(ctx, 0, -79, 17, 17, hair); oval(ctx, 0, -75, 14, 13, skin);
  for (const a of [-5.5, 5.5]) { if (happy) stroke(ctx, [[a - 2.8, -75], [a, -79, a + 2.8, -75]], INKY, 2); else eye(ctx, a, -76, 1.8, INKY); oval(ctx, a * 1.7, -70.5, 3.2, 2, '#f58f96'); }
  shape(ctx, [[-4, -70.5], [4, -70.5], [0, -64, -4, -70.5]], '#a84a55', false);
  more?.(ctx);
  ctx.restore();
}
function basket(ctx, x, y, s, color = '#ddb27c') {
  stroke(ctx, [[x - 17 * s, y - 20 * s], [x, y - 54 * s, x + 17 * s, y - 20 * s]], color, 3.6 * s);
  [LILAC, LEMON, PINK].forEach((c, n) => egg(ctx, x + (n - 1) * 11 * s, y - 11 * s, 7.5 * s, c, CREAM, n, (n - 1) * .3));
  shape(ctx, [[x - 20 * s, y - 20 * s], [x + 20 * s, y - 20 * s], [x + 15 * s, y], [x - 15 * s, y]], color, false); for (const b of [-15, -8]) box(ctx, x - 17 * s, y + b * s, 34 * s, 2.4 * s, '#f3d6a8');
}
/** An egg to fly in, with somebody looking out. */
function ship(ctx, x, y, r, color, other, kind, who) {
  for (const a of [-1, 1]) stroke(ctx, [[x + a * r * .62, y - r * .28], [x + a * 13, y + r * .62]], '#c9a98c', 1.8);
  egg(ctx, x, y, r, color, other, kind);
  const low = y + r * .62;
  if (who === 'rabbit') rabbit(ctx, x, low + 21, .6, { right: [24, -48] }); else for (const a of [-7, 8]) chick(ctx, x + a, low + 12, .72, a < 0 ? -1 : 1);
  round(ctx, x - 18, low, 36, 23, 6, '#ddb27c', false); box(ctx, x - 18, low + 6, 36, 2.6, '#f3d6a8'); box(ctx, x - 18, low + 13, 36, 2.6, '#f3d6a8');
}
/** The bakery: everything in the window has ears. */
function bakery(ctx, x, y) {
  box(ctx, x + 66, y - 216, 24, 60, '#f2cfae'); for (const [a, b, r] of [[80, -232, 11], [90, -250, 14], [82, -272, 17]]) oval(ctx, x + a, y + b, r, r * .8, '#ffffffcc');
  box(ctx, x - 112, y - 150, 224, 150, '#fff1cf');
  shape(ctx, [[x - 132, y - 142], [x - 84, y - 212], [x + 84, y - 212], [x + 132, y - 142]], '#c2a2e8', false);
  for (let row = 0; row < 3; row++) for (let n = 0; n < 10 - row; n++) oval(ctx, x - 108 + row * 13 + n * 24, y - 150 - row * 20, 12, 9, row % 2 ? '#d3b9f0' : '#b592df');
  for (let n = 0; n < 10; n++) shape(ctx, [[x - 125 + n * 25, y - 142], [x - 100 + n * 25, y - 142], [x - 100 + n * 25, y - 126], [x - 112.5 + n * 25, y - 112, x - 125 + n * 25, y - 126]], n % 2 ? CREAM : '#8fd8b4', false);
  round(ctx, x - 86, y - 186, 172, 32, 12, CREAM, false); words(ctx, 'BUNNY BUNS', x, y - 163, 21, '#9566c9', { most: 152, weight: 950 });
  round(ctx, x - 100, y - 108, 134, 74, 7, '#fff', false); round(ctx, x - 95, y - 103, 124, 64, 4, '#ffe5b4', false);
  rabbit(ctx, x - 10, y - 26, .82, { vest: '#fff', left: [-24, -36], right: [22, -36] }, c => { round(c, -13, -73, 26, 9, 4, '#fff', false); for (const a of [-8, 0, 8]) oval(c, a, -76, 8, 7, '#fff'); });
  for (const b of [-68, -39]) box(ctx, x - 95, y + b, b > -50 ? 124 : 58, 4, '#d9a774');
  const bun = (a, b, kind) => { // (rabbits, snails, plaits)
    if (kind === 0) { for (const s of [-1, 1]) oval(ctx, a + s * 4, b - 14, 2.8, 7, '#dc9c5e', false, s * .2); oval(ctx, a, b - 6, 10, 7, '#e8ae6e'); for (const s of [-1, 1]) eye(ctx, a + s * 3.4, b - 7, 1.1, INKY); }
    else if (kind === 1) { oval(ctx, a, b - 7, 9, 8, '#e8ae6e'); ctx.strokeStyle = '#fff1d0'; ctx.lineWidth = 2; oval(ctx, a, b - 7, 5, 4.4, 'transparent', true); oval(ctx, a, b - 7, 1.6, 1.6, '#fff1d0'); }
    else for (const s of [-7, 0, 7]) oval(ctx, a + s, b - 6, 6, 5.5, s ? '#e8ae6e' : '#f0c088');
  };
  bun(x - 82, y - 68, 0); bun(x - 60, y - 68, 1); bun(x - 84, y - 39, 1); bun(x - 61, y - 39, 2); bun(x + 14, y - 39, 0); bun(x - 38, y - 39, 0);
  round(ctx, x + 48, y - 104, 50, 104, [25, 25, 0, 0], '#8fd8b4', false); round(ctx, x + 56, y - 94, 34, 44, [17, 17, 3, 3], '#dff6ea', false); oval(ctx, x + 90, y - 42, 3, 3, LEMON);
  round(ctx, x + 52, y - 42, 27, 18, 3, CREAM, false); words(ctx, 'HOP IN', x + 65.5, y - 30, 7.8, '#9566c9', { most: 24, weight: 950 });
  round(ctx, x - 104, y - 32, 142, 14, 4, '#c98f6b', false); for (let n = 0; n < 9; n++) tulip(ctx, x - 96 + n * 16, y - 30, .5, TINTS[n % 4], n);
}
/** Somebody lives in this hill. */
function burrow(ctx, x, y, color, number) {
  oval(ctx, x, y - 2, 78, 46, '#a9d98d'); round(ctx, x - 21, y - 38, 42, 40, [21, 21, 0, 0], CREAM, false); round(ctx, x - 17, y - 34, 34, 36, [17, 17, 0, 0], color, false); oval(ctx, x + 10, y - 15, 2.6, 2.6, LEMON); oval(ctx, x, y - 23, 6, 6, '#fff5c8');
  words(ctx, number, x + 34, y - 18, 11, '#7a62a0', { weight: 900 }); round(ctx, x - 26, y - 1, 52, 5, 2, '#d9b98c', false);
}
const hill = x => 470 + 16 * Math.sin(x / TILE * Math.PI * 4 + 1) + 8 * Math.sin(x / TILE * Math.PI * 10);
function paint(ctx, width, height, bleed) {
  const roll = dice(405);
  const ridge = (y, tall, waves, turn, color) => { const points = [[0, 612]]; for (let x = 0; x <= width; x += 40) points.push([x, y + tall * Math.sin(x / width * Math.PI * 2 * waves + turn)]); shape(ctx, [...points, [width, 612]], color, false); };
  fade(ctx, 0, -bleed, width, bleed + 420, '#d9c8f7', '#efe2fb', '#fff6cf', '#fff0a8');
  oval(ctx, 830, 196, 104, 104, '#fff9d455'); for (let n = 0; n < 14; n++) { const a = n * Math.PI / 7; stroke(ctx, [[830 + Math.cos(a) * 74, 196 + Math.sin(a) * 74], [830 + Math.cos(a) * 94, 196 + Math.sin(a) * 94]], '#fff1a0', 7); } oval(ctx, 830, 196, 60, 60, '#fff1a0');
  for (const a of [-17, 17]) { stroke(ctx, [[830 + a - 6, 192], [830 + a, 185, 830 + a + 6, 192]], '#c99a50', 3); oval(ctx, 830 + a * 1.9, 206, 8, 5, '#ffc9a0'); } stroke(ctx, [[820, 207], [830, 218, 840, 207]], '#c99a50', 3);
  for (const [x, y, s] of [[96, 92, 1], [440, 140, .8], [660, 72, .9], [1010, 88, 1.1], [1330, 196, .75], [1500, 80, 1], [1800, 130, .9]]) { for (const [a, b, r] of [[-34, 6, 20], [-10, -7, 27], [20, -2, 24], [42, 8, 17]]) oval(ctx, x + a * s, y + b * s, r * s, r * .8 * s, '#ffffffdd'); oval(ctx, x + 4 * s, y + 15 * s, 60 * s, 10 * s, '#ffffffdd'); }
  // ---- far hills, and our blocks among them
  ridge(368, 22, 3, 0, '#cbb8ee');
  for (const [x, w, top, color] of [[470, 70, 262, '#f9d0de'], [548, 54, 292, '#cfe8f6'], [610, 64, 274, '#fff0b8'], [1236, 66, 270, '#cdeedd'], [1310, 58, 296, '#f9d0de'], [1376, 70, 256, '#dccbf5']]) { // (somebody painted these like eggs)
    round(ctx, x, top, w, 160, [10, 10, 0, 0], color, false); for (let y = top + 14, n = 0; y < 400; y += 16, n++) { box(ctx, x, y + 9, w, 3, '#ffffffbb'); for (let a = x + 7; a < x + w - 8; a += 13) box(ctx, a, y, 8, 7, '#a9a0d088'); }
  }
  ridge(410, 18, 2, 2, '#b5dcc0'); ridge(436, 14, 4, 4, '#c9e6a8');
  for (const [x, y] of [[36, 420], [300, 432], [420, 414], [720, 420], [930, 430], [1160, 418], [1470, 430], [1660, 410], [1880, 424]]) { box(ctx, x - 4, y - 6, 8, 34, '#bb9a80'); oval(ctx, x, y - 24, 30, 27, '#8fcf9c'); for (let n = 0; n < 7; n++) oval(ctx, x + roll(-22, 22), y - 24 + roll(-19, 18), 4.4, 4.4, n % 2 ? '#fff' : '#ffc4d8'); }
  for (let row = 0; row < 3; row++) for (let x = 6; x < width; x += 16) oval(ctx, x + row * 5, 452 + row * 9 + 8 * Math.sin(x / width * Math.PI * 8), 7, 4.4, [PINK, '#fff0a0', '#cdb2ee', '#fffaf0'][Math.floor(x / 160) % 4]); // (tulip fields)
  // ---- eggs in the air
  ship(ctx, 268, 250, 47, '#ffb3cb', LEMON, 2, 'rabbit'); ship(ctx, 560, 208, 36, LEMON, LILAC, 1, 'chick'); ship(ctx, 1150, 246, 52, '#a9dcc6', '#fffaf0', 0, 'chick'); ship(ctx, 1420, 178, 34, SKY, '#fffaf0', 3, 'rabbit'); ship(ctx, 1700, 268, 48, '#c9adee', LEMON, 5, 'rabbit');
  // ---- the meadow
  { const points = [[0, 612]]; for (let x = 0; x <= width; x += 40) points.push([x, hill(x)]); shape(ctx, [...points, [width, 612]], GRASS, false); }
  for (const [down, color] of [[34, '#a8d98c'], [74, '#96cd7c'], [104, '#a8d98c']]) { const points = [[0, 612]]; for (let x = 0; x <= width; x += 40) points.push([x, hill(x) + down]); shape(ctx, [...points, [width, 612]], color, false); }
  for (let x = 236; x < 700; x += 23) { round(ctx, x, hill(x) - 24, 13, 42, [7, 7, 0, 0], '#fffaf4', false); } for (const b of [-12, 4]) { const points = []; for (let x = 232; x <= 702; x += 47) points.push([x, hill(x) + b]); stroke(ctx, points, '#f3e8f4', 5); }
  for (let n = 0; n < 210; n++) { const x = roll(6, width - 6), y = hill(x) + roll(18, 128); if (y > 602) continue; if (n % 3) stroke(ctx, [[x - 4, y - 8], [x, y], [x + 4, y - 8]], '#7cbd6c', 2); else { for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) oval(ctx, x + a, y + b, 2.5, 2.5, n % 2 ? '#fff' : '#e3cff7'); oval(ctx, x, y, 1.8, 1.8, '#ffe27a'); } }
  burrow(ctx, 1010, 520, '#b794e6', 'No. 7'); burrow(ctx, 1290, 536, '#ff9fc0', 'No. 9');
  bakery(ctx, 142, 574);
  folk(ctx, 282, 584, .72, { shirt: SKY, skin: SKINS[1], right: [22, -58], left: [-22, -58], happy: false }, c => { oval(c, 0, -52, 9, 6, '#e8ae6e'); for (const a of [-4, 4]) oval(c, a, -60, 2.6, 6, '#dc9c5e'); });
  // (tulips, in rows, and who steps out of line)
  for (let row = 0; row < 3; row++) for (let n = 0; n < 9; n++) tulip(ctx, 340 + n * 19 + row * 8, 532 + row * 27, .8 + row * .13, [PINK, LILAC, '#fff0a0'][row], n); chick(ctx, 432, 594, .95); egg(ctx, 360, 598, 9, SKY, CREAM, 0, -.2);
  // (the painter and the very big egg)
  egg(ctx, 642, 590, 62, '#fff6e2', '#c9adee', 2); { const at = (a, b) => [642 + a, 590 + b]; for (const [a, b, c] of [[-32, -38, PINK], [-6, -30, LEMON], [22, -36, MINT], [40, -48, PINK], [-46, -56, MINT]]) oval(ctx, ...at(a, b), 7, 7, c); star(ctx, 642, 512, 14, LEMON); stroke(ctx, [at(-26, -132), at(-6, -138), at(12, -133)], PINK, 9); }
  for (const a of [-2, 24]) stroke(ctx, [[716 + a, 592], [690 + a, 462]], '#cfa071', 5); for (let n = 0; n < 7; n++) stroke(ctx, [[711 - n * 3.6, 576 - n * 17], [737 - n * 3.6, 576 - n * 17]], '#e0b98c', 4);
  rabbit(ctx, 712, 512, .8, { vest: MINT, left: [-34, -46], right: [16, -18] }, c => { stroke(c, [[-32, -46], [-52, -55]], '#c98f6b', 3.6); oval(c, -55, -56, 6, 4.5, PINK); oval(c, -7, -90, 4, 5, PINK); });
  rabbit(ctx, 562, 592, .72, { fur: '#e8cdb4', shade: '#fbeedd', vest: LILAC, right: [24, -40] }, c => { round(c, 14, -38, 21, 21, 3, '#bfe0f2', false); box(c, 14, -38, 21, 5, LEMON); });
  // (everybody looks over there; it's right here)
  folk(ctx, 832, 584, .8, { shirt: LEMON, pants: '#9f86c9', skin: SKINS[2], right: [30, -60], left: [-20, -30], happy: false }); basket(ctx, 812, 592, .8);
  folk(ctx, 900, 576, .74, { shirt: PINK, skirt: true, tails: true, skin: SKINS[0], right: [15, -90], left: [-22, -34] }, c => stroke(c, [[2, -92], [12, -94]], SKINS[0], 5)); basket(ctx, 926, 588, .7, '#c9a0dc');
  rabbit(ctx, 1010, 590, .86, { left: [-2, -40], right: [20, -26], shh: true }); egg(ctx, 1034, 594, 14, LILAC, LEMON, 1, .2);
  // (seven in class. She counts again.)
  { const x = 1160, y = 588; ctx.save(); ctx.translate(x, y);
    shape(ctx, [[-26, -38], [-54, -66, -50, -36], [-46, -14, -20, -12]], '#fff', false); oval(ctx, 0, -28, 34, 27, '#fffaf4'); shape(ctx, [[12, -40], [14, -76, 30, -78], [44, -72, 34, -30]], '#fffaf4', false);
    for (const [a, b] of [[22, -80], [29, -84], [36, -79]]) oval(ctx, a, b, 5.5, 6, '#f7a3b0'); eye(ctx, 32, -68, 2.2, INKY); ctx.strokeStyle = '#8a72a8'; ctx.lineWidth = 1.8; oval(ctx, 32, -68, 6, 6, 'transparent', true); shape(ctx, [[39, -68], [50, -64], [39, -60]], '#f3b27a', false); oval(ctx, 39, -57, 3.4, 5, '#f7a3b0');
    shape(ctx, [[-16, -34], [-2, -44, 10, -30], [-2, -10, -16, -34]], '#ece0ee', false); for (const a of [-6, 8]) stroke(ctx, [[a, -4], [a + 2, 2]], '#f3b27a', 3); ctx.restore(); }
  for (let n = 0; n < 6; n++) chick(ctx, 1222 + n * 29, 592 - n % 2 * 5, .86 + n % 3 * .1, n === 3 ? -1 : 1);
  { const x = 1404, y = 594; chick(ctx, x, y - 6, 1.02); shape(ctx, [[x - 17, y - 18], [x - 10, y - 11], [x - 5, y - 19], [x + 1, y - 11], [x + 7, y - 19], [x + 12, y - 12], [x + 17, y - 18], [x + 18, y + 1, x, y + 1], [x - 18, y + 1, x - 17, y - 18]], '#cfe9f6', false); shape(ctx, [[x - 4, y - 34], [x + 4, y - 46, x + 14, y - 33], [x + 9, y - 36], [x + 5, y - 32], [x, y - 36]], '#cfe9f6', false); }
  // (a tree that had an idea)
  stroke(ctx, [[1524, 588], [1518, 520, 1524, 424]], '#b88f78', 19); for (const [a, b] of [[-62, 446], [66, 440]]) stroke(ctx, [[1522, 486], [1522 + a * .4, 456, 1522 + a, b]], '#b88f78', 8);
  for (const [a, b, r, c] of [[-60, 412, 42, '#a2d8a4'], [62, 408, 44, '#a2d8a4'], [-28, 372, 44, '#b5e2ae'], [34, 370, 42, '#b5e2ae'], [0, 408, 48, '#c1e8b6']]) oval(ctx, 1524 + a, b, r, r * .82, c);
  for (let n = 0; n < 20; n++) oval(ctx, 1524 + roll(-92, 92), 396 + roll(-46, 40), 4, 4, n % 2 ? '#fff' : '#ffd0e0');
  for (const [a, b, n] of [[-88, 466, 0], [-52, 484, 1], [-22, 458, 2], [38, 476, 3], [74, 462, 4], [98, 444, 5]]) { stroke(ctx, [[1524 + a, b - 48], [1524 + a, b - 25]], TINTS[(n + 2) % 6], 2); egg(ctx, 1524 + a, b, 10, TINTS[n], n % 2 ? LILAC : CREAM, n); }
  for (const a of [44, 78]) stroke(ctx, [[1524 + a, 440], [1524 + a, 556]], '#d9b98c', 2.4); round(ctx, 1562, 554, 46, 6, 3, '#d9a774', false); rabbit(ctx, 1585, 557, .72, { fur: '#fffaf4', left: [-22, -46], right: [22, -46], vest: PINK });
  // (fresh eggs, coming through!)
  { const x = 1694, y = 590; stroke(ctx, [[x + 42, y - 32], [x + 92, y - 44]], '#cfa071', 5); for (const [a, b, n] of [[-26, -40, 0], [0, -42, 3], [25, -40, 1], [-13, -56, 4], [13, -57, 2]]) egg(ctx, x + a, y + b + 8, 13, TINTS[(n + 1) % 6], TINTS[(n + 3) % 6], n, a * .012); shape(ctx, [[x - 48, y - 42], [x + 48, y - 42], [x + 30, y - 12], [x - 28, y - 12]], '#8fcbe6', false); box(ctx, x - 46, y - 42, 92, 5, '#c5e6f4'); stroke(ctx, [[x + 22, y - 14], [x + 32, y]], '#cfa071', 5); oval(ctx, x - 24, y - 9, 11, 11, '#a68ac0'); oval(ctx, x - 24, y - 9, 5, 5, CREAM); }
  rabbit(ctx, 1808, 592, 1, { flip: -1, fur: '#e8cdb4', shade: '#fbeedd', vest: LEMON, right: [22, -42], left: [14, -38] });
  round(ctx, 1868, 536, 7, 58, 2, '#cfa071', false); for (const [b, text, way] of [[528, 'EGGS', 1], [550, 'NO EGGS', -1]]) { const l = 1836, r = 1908; shape(ctx, way > 0 ? [[l + 4, b], [r - 10, b], [r, b + 9], [r - 10, b + 18], [l + 4, b + 18]] : [[l + 6, b], [r - 4, b], [r - 4, b + 18], [l + 6, b + 18], [l - 4, b + 9]], CREAM, false); words(ctx, text, 1870, b + 13.5, 11.5, '#8a62bd', { most: 54, weight: 950 }); }
  egg(ctx, 1838, 596, 9, MINT, LEMON, 2, -.25);
  for (const [x, y, r, n, t] of [[300, 528, 8, 3, .2], [478, 598, 10, 4, .3], [768, 596, 11, 0, -.2], [782, 520, 8, 1, .1], [954, 596, 10, 5, -.3], [1086, 562, 8, 2, .3], [1096, 598, 11, 3, .15], [1306, 540, 8, 4, -.2], [1452, 540, 8, 0, .2], [1466, 598, 11, 1, -.2], [1632, 598, 10, 5, .3], [1640, 530, 8, 2, -.1], [28, 599, 10, 4, .1], [1210, 536, 8, 5, .2], [700, 604, 9, 3, 0]]) { egg(ctx, x, y, r, TINTS[(n * 5 + 1) % 6], TINTS[(n * 5 + 3) % 6], n, t); for (const a of [-8, -2, 5, 9]) stroke(ctx, [[x + a, y + 2], [x + a * 1.4, y - 9]], '#7cbd6c', 2.4); }
  for (const [x, y, c] of [[186, 330, PINK], [420, 330, '#fff'], [760, 380, LILAC], [980, 300, LEMON], [1290, 400, PINK], [1600, 330, '#fff'], [1870, 390, LILAC]]) { for (const a of [-1, 1]) { oval(ctx, x + a * 6, y - 3, 6.5, 5, c, false, a * .5); oval(ctx, x + a * 5, y + 5, 4.5, 3.6, c); } stroke(ctx, [[x, y - 6], [x, y + 7]], INKY, 2); } // (butterflies)
  wash(ctx, width, height, bleed, { veil: 'rgba(255,253,240,.24)', floor: '#7dbf77', edge: '#4d8a58' });
}

const painter = stander({ // (she only wanted to paint one)
  shirt: LEMON, pants: '#5b78c9', apron: '#6f8fe0', hair: '#7a4a36', skin: '#d99a6c', handle: '#d58a41', stool: LILAC,
  chest(ctx, cx, y, w, unit) { for (const [a, b, c] of [[-5, 16, PINK], [4, 21, '#fff'], [-3, 29, MINT]]) oval(ctx, cx + a, y + b * unit, 3, 3, c); for (const s of [-1, 1]) stroke(ctx, [[cx + s * 7, y + 10 * unit], [cx + s * 9, y + 3]], '#6f8fe0', 3.4); },
  hat(ctx, cx, y, w, unit) { round(ctx, cx - w * .38, y + 4 * unit, w * .76, 5 * unit, 2, '#8a5bd0', false); oval(ctx, cx + w * .2, y + 6 * unit, 4.4, 3.4 * unit, PINK); oval(ctx, cx + w * .2, y + 6 * unit, 1.6, 1.6, '#fff'); },
  tool(ctx, { x, y, w, h }) { block(ctx, x, y, w, h, '#a45fe0', 5); round(ctx, x + w - 5, y + 2.5, 3, h - 5, 1, '#f2dcc0', false); stroke(ctx, [[x + 4, y + 5], [x + w - 7, y + 5]], '#dcbcff', 1.8); },
});
const props = {
  mount: '#c9a6f2',
  fan(ctx, w, y, h, time) { // (an egg on a string, spinning round and round)
    const cx = w / 2, cy = y + h / 2, rx = w / 2 - 1.3, ry = h / 2 - 1.3;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.6;
    shape(ctx, [[1.3, cy], [1.3, y + 1.3, w * .4, y + 1.3], [w - 1.3, y + 1.3, w - 1.3, cy], [w - 1.3, y + h - 1.3, w * .4, y + h - 1.3], [1.3, y + h - 1.3, 1.3, cy]], '#a874ea');
    const band = (a, wide, color) => { const tall = ry * Math.sqrt(1 - (a / rx) ** 2) * .9 - 1; stroke(ctx, [[cx + a, cy - tall], [cx + a - 3, cy, cx + a, cy + tall]], color, wide); };
    band(-19, 7, LEMON); band(18, 7, LEMON); band(-28, 3, '#fff'); band(27, 3, '#fff');
    for (let n = 0; n < 6; n++) { // (what's painted on it comes over the top and goes under)
      const a = time * 3 + n * Math.PI / 3 + .3, front = Math.cos(a);
      if (front < .12) continue;
      const b = cy + Math.sin(a) * (ry - 3);
      oval(ctx, cx - 9 + n % 2 * 2, b, 4.4, 4.4 * front, n % 2 ? '#ff8fb8' : '#8ff0c4'); oval(ctx, cx + 7 - n % 2 * 2, b, 4.4, 4.4 * front, n % 2 ? '#8ff0c4' : '#ff8fb8');
      for (const s of [-19, 18]) oval(ctx, cx + s, b * .9 + cy * .1, 2, 2 * front, '#8a4fd0');
    }
    oval(ctx, cx - 6, y + 7, 13, 2, '#ffffff99');
  },
  lamp(ctx, w, y, h, time) { // (a basket somebody hid rather well)
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    const many = Math.max(3, Math.round(w / 15)), each = (w - 3) / many;
    for (let n = 0; n < many; n++) { const a = 1.5 + (n + .5) * each, color = ['#ff8fb8', LEMON, '#8fd3ff', '#fff'][n % 4]; round(ctx, a - each / 2, y + 1.2, each, 22, [8, 8, 0, 0], color); stroke(ctx, [[a - each * .3, y + 9], [a, y + 6 + Math.sin(time * 3 + n), a + each * .3, y + 9]], n % 4 === 1 ? LILAC : '#8a5bd0', 2); }
    block(ctx, 0, y + 13, w, h - 13, '#d18f4a', 6); box(ctx, 3, y + 15.5, w - 6, 3, '#ffd99c');
    for (let n = 0; n < 9; n++) box(ctx, 6 + n * (w - 16) / 8, y + 20, 4, 5, '#f3bd78');
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, '#8a5bd0', 6); round(ctx, 5, y + 5, w - 10, h - 10, 4, '#fff7cf', false);
    words(ctx, 'NO EGGS', w / 2, y + 19, 12, '#6a37b8', { most: w - 15, weight: 950 }); words(ctx, 'UP HERE', w / 2 - 5, y + 31.5, 10.5, '#16805a', { most: w - 27, weight: 950 });
    oval(ctx, w - 12.5, y + 28, 4.2, 5.4, '#ff8fb8'); box(ctx, w - 16, y + 27, 7, 2, '#fff');
  },
  table(ctx, w, top, pole, base) { // (the painters' table: it dripped)
    trestle(ctx, pole, base, '#a874ea');
    block(ctx, 0, top.y, w, top.h, LEMON, 4); box(ctx, 2.5, top.y + 2.5, w - 5, 3.6, MINT);
    const drips = ['#ff6fa3', MINT, '#5cb8f5', '#9a5fe0', MINT, '#ff6fa3', '#5cb8f5'], each = (w - 8) / drips.length;
    drips.forEach((color, n) => round(ctx, 4 + n * each, top.y + 5, each - 2, 5 + n * 5 % 6, [0, 0, 4, 4], color, false));
    if (pole.h > 44) box(ctx, pole.x + 2.5, pole.y + 14, pole.w - 5, 4, LEMON);
  },
  aunty(ctx, object, time) {
    painter(ctx, object, time);
    const stool = object.parts[5];
    if (stool?.h > 34) { const x = stool.x + stool.w / 2, y = stool.y + stool.h / 2; for (const b of [-8, 8]) stroke(ctx, [[stool.x + 5, y + b], [x - 7, y + b - 5], [x, y + b], [x + 7, y + b - 5], [stool.x + stool.w - 5, y + b]], LEMON, 3); }
  },
};
export const easter = { width: TILE, paint, props };
