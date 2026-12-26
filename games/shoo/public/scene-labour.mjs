// 🛠️ The first of May, early: thank you to everybody who works. A new block goes up with two very friendly cranes, a painter is
// still busy with the biggest THANK YOU in town, and along the street are the people who make the day go: all of them.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const YELLOW = '#ffc72e', ORANGE = '#ff8a3c', BLUE = '#3f86d8', TEAL = '#48b7a8', CREAM = '#fff8ea', STEEL = '#cdd8e2', INKY = '#5d5a72', PINK = '#ff9fb0', GREEN = '#7cc08a', LILAC = '#b7a4e2', SUN = '#ffe08a';
const SKINS = ['#f2c39c', '#d39a6c', '#a8704c', '#e4b089'], HAIRS = ['#5a4a58', '#6e5048', '#4d4658', '#e2dde2'];

function heart(ctx, x, y, s, color) {
  shape(ctx, [[x, y + s], [x - s * 1.15, y + s * .2, x - s * 1.08, y - s * .38], [x - s, y - s * .95, x - s * .5, y - s * .9], [x - s * .12, y - s * .86, x, y - s * .42], [x + s * .12, y - s * .86, x + s * .5, y - s * .9], [x + s, y - s * .95, x + s * 1.08, y - s * .38], [x + s * 1.15, y + s * .2, x, y + s]], color, false);
}
/** Somebody at work. `left` and `right`: where the hands are; `vest`: with bright stripes; what else the job needs comes after. */
function folk(ctx, x, y, s, { skin = SKINS[0], hair = HAIRS[0], shirt = BLUE, pants = '#7f8db5', left = [-22, -32], right = [22, -32], apron, vest, skirt, bun, long, flip = 1, open = true }, more, behind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  behind?.(ctx);
  for (const a of [-7, 7]) { round(ctx, a - 5, -32, 10, 30, 4, skirt ? skin : pants, false); oval(ctx, a + 1, -2, 8, 4, INKY); }
  if (long) round(ctx, -17, -84, 34, 34, 13, hair, false);
  round(ctx, -15, -63, 30, 36, 11, shirt, false); if (skirt) shape(ctx, [[-12, -42], [12, -42], [20, -18], [0, -14, -20, -18]], shirt, false);
  if (apron) round(ctx, -10, -54, 20, 34, 5, apron, false);
  if (vest) { shape(ctx, [[-14, -61], [-5, -62], [-2, -29], [-14, -30]], vest, false); shape(ctx, [[14, -61], [5, -62], [2, -29], [14, -30]], vest, false); for (const a of [-14, 3]) box(ctx, a, -43, 11, 4, '#fff'); }
  if (bun) oval(ctx, 0, -98, 8, 8, hair);
  for (const [a, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[a * 12, -55], [a * 21, -48, ...hand]], shirt, 9); oval(ctx, ...hand, 5, 5, skin); }
  oval(ctx, 0, -79, 17, 17, hair); oval(ctx, 0, -75, 14, 13, skin);
  for (const a of [-5.5, 5.5]) { if (open) eye(ctx, a, -76, 1.8, INKY); else stroke(ctx, [[a - 2.8, -75], [a, -79, a + 2.8, -75]], INKY, 2); oval(ctx, a * 1.7, -70.5, 3.2, 2, '#f58f86'); }
  shape(ctx, [[-4, -70.5], [4, -70.5], [0, -64, -4, -70.5]], '#a84a4a', false);
  more?.(ctx);
  ctx.restore();
}
const helmet = (ctx, color = SUN) => { shape(ctx, [[-17, -83], [-17, -100, 0, -101], [17, -100, 17, -83]], color, false); round(ctx, -20, -86, 40, 5, 2.5, color, false); round(ctx, -3, -102, 6, 17, 3, '#fff6d8', false); };
const cap = (ctx, color) => { shape(ctx, [[-16, -83], [-16, -98, 0, -98], [16, -98, 16, -83]], color, false); round(ctx, -4, -87, 26, 5, 2.5, color, false); };
/** A crane with a face: it loves its job. */
function crane(ctx, x, top, low, way, jib, color, shade, load) {
  for (const a of [-11, 11]) box(ctx, x + a - 3, top + 26, 6, low - top - 26, color);
  for (let y = top + 34, n = 0; y < low - 20; y += 22, n++) stroke(ctx, [[x - 10, y + (n % 2 ? 20 : 0)], [x + 10, y + (n % 2 ? 0 : 20)]], shade, 3);
  const end = x + way * jib, back = x - way * 74;
  shape(ctx, [[x - 7, top - 4], [x, top - 52], [x + 7, top - 4]], shade, false);
  stroke(ctx, [[end - way * 20, top - 2], [x, top - 50], [back, top + 2]], shade, 2.6);
  box(ctx, Math.min(back, end), top, Math.abs(end - back), 5, color); box(ctx, Math.min(x, end), top + 16, Math.abs(end - x), 4, color);
  for (let n = 0, many = Math.round(jib / 17); n < many; n++) stroke(ctx, [[x + way * n * jib / many, top + (n % 2 ? 17 : 3)], [x + way * (n + 1) * jib / many, top + (n % 2 ? 3 : 17)]], shade, 2.4);
  round(ctx, back - 13, top + 2, 28, 26, 4, shade, false);
  round(ctx, x - 26, top + 8, 52, 44, 10, color, false); round(ctx, x - 21, top + 13, 42, 24, 7, '#fff', false);
  for (const a of [-9, 9]) { eye(ctx, x + a + way * 2, top + 25, 4, INKY); oval(ctx, x + a + way * 3, top + 23, 1.4, 1.4, '#fff'); oval(ctx, x + a * 1.9, top + 40, 4.4, 3, '#ffb3a0'); }
  stroke(ctx, [[x - 6, top + 41], [x, top + 47, x + 6, top + 41]], INKY, 2.4);
  const hook = x + way * jib * .78; stroke(ctx, [[hook, top + 18], [hook, load.y - 26]], INKY, 1.8); load.draw(hook, load.y);
}
/** The new block. Some people couldn't wait to move in. */
function newblock(ctx, x, w, low, roll) {
  const floor = 42, tops = low - floor * 7;
  for (let n = 0; n < 7; n++) {
    const y = low - (n + 1) * floor;
    if (n < 4) {
      box(ctx, x, y, w, floor, n % 2 ? '#ffe3bd' : '#fff2dc'); box(ctx, x, y + floor - 8, w, 8, '#f5b98c');
      for (let a = x + 12, k = 0; a < x + w - 30; a += 38, k++) {
        round(ctx, a, y + 7, 27, 24, 3, '#a7d3e8', false); box(ctx, a + 12, y + 7, 3, 24, '#fff');
        if ((k + n * 3) % 7 === 2) { stroke(ctx, [[a - 2, y + 30], [a + 32, y + 30]], '#b59a86', 2); [PINK, SUN, TEAL].forEach((c, i) => box(ctx, a + 1 + i * 9, y + 31, 7, 12, c)); }
        else if ((k + n) % 5 === 1) for (const i of [5, 13, 21]) oval(ctx, a + i, y + 31, 5, 4, i === 13 ? PINK : GREEN);
      }
    } else {
      box(ctx, x, y + floor - 8, w, 8, '#c9c4c0'); for (let a = x; a <= x + w - 10; a += (w - 10) / 5) box(ctx, a, y, 10, floor, '#d8d3ce');
      if (n < 6) for (let a = x + 10, k = 0; a < x + w - 20; a += (w - 10) / 5, k++) if ((k + n) % 3 === 0) { for (let i = 0; i < 6; i++) box(ctx, a + 4 + i % 3 * 17, y + 10 + (i > 2 ? 12 : 0), 15, 10, '#eab08c'); }
    }
  }
  for (let a = x + 5; a < x + w; a += (w - 10) / 5) for (const b of [0, 6]) box(ctx, a + b - 3, tops - 13 - roll(0, 8), 2, 22, '#b9a59a'); // (the next floor is on its way)
  for (const a of [-14, w * .5, w + 10]) box(ctx, x + a, tops - 14, 4, low - tops + 14, '#e8b86a'); for (let n = 3; n < 8; n++) box(ctx, x - 14, low - n * floor + 16, w + 28, 4, '#e8c98f');
}
/** A cream dove having a break. */
function dove(ctx, x, y, s, way = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * way, s);
  shape(ctx, [[-10, -8], [-25, -7], [-23, -1], [-8, -1]], '#e6dccb', false); oval(ctx, 0, -8, 13, 8.5, '#fffaf0'); oval(ctx, 9, -17, 6.5, 6.5, '#fffaf0');
  shape(ctx, [[14, -19], [21, -16.5], [14, -14]], '#e8b87c', false); eye(ctx, 11, -18, 1.4, INKY); shape(ctx, [[-12, -9], [-2, -17, 6, -9], [-2, -2, -12, -9]], '#e6dccb', false);
  ctx.restore();
}
/** Pilots work today as well. */
function plane(ctx, x, y) {
  stroke(ctx, [[x - 34, y], [x - 62, y + 4]], '#8f9aa8', 1.8);
  shape(ctx, [[x - 62, y - 14], [x - 130, y - 24, x - 196, y - 12], [x - 262, y, x - 326, y - 12], [x - 316, y + 3], [x - 326, y + 18], [x - 262, y + 30, x - 196, y + 18], [x - 130, y + 6, x - 62, y + 16]], CREAM, false);
  words(ctx, 'HAPPY LABOUR DAY', x - 194, y + 9, 19, '#ee7f5f', { most: 232, weight: 950, turn: -.012 });
  shape(ctx, [[x - 34, y + 2], [x - 46, y - 22], [x - 32, y - 22], [x - 18, y - 5]], '#ee7f5f', false); round(ctx, x - 36, y - 9, 78, 21, [10, 14, 12, 8], '#ff9d7c', false); box(ctx, x - 30, y + 2, 66, 3, '#fff3dc');
  round(ctx, x - 2, y - 20, 24, 15, [9, 9, 2, 2], '#d5eef6', false); oval(ctx, x + 10, y - 13, 5.5, 6, SKINS[1]); oval(ctx, x + 10, y - 17, 6, 3.4, '#a98a78'); round(ctx, x - 14, y + 4, 38, 6, 3, '#ee7f5f', false); oval(ctx, x + 46, y + 1, 3, 17, '#ffffffbb'); oval(ctx, x + 43, y + 1, 4, 4, INKY);
}
function mural(ctx, x, w, top, low) {
  box(ctx, x - 6, top - 8, w + 12, 10, '#d9c9b8'); box(ctx, x, top, w, low - top, '#fff7e8');
  const cx = x + w / 2, cy = top + 176, tints = ['#ffd0c2', '#ffe9a8', '#c4ead2', '#c6e2f7', '#dcd0f5'];
  for (let n = 0; n < 16; n++) { // (a sun that stays inside the wall)
    const at = a => { const c = Math.cos(a), s = Math.sin(a), far = Math.min((w / 2 - 8) / Math.abs(c || .001), (s < 0 ? cy - top - 8 : low - 8 - cy) / Math.abs(s || .001)); return [cx + c * far, cy + s * far]; };
    const a = n * Math.PI / 8; shape(ctx, [[cx, cy], at(a), at(a + Math.PI / 8)], tints[n % 5], false);
  }
  words(ctx, 'THANK', cx, top + 72, 66, '#f07f5a', { most: w - 34, weight: 950, outline: '#fffdf6' }); words(ctx, 'YOU', cx, top + 138, 74, '#3f9fae', { most: w - 60, weight: 950, outline: '#fffdf6' });
  words(ctx, '(yes, you)', cx, top + 164, 17, '#a27fc4', { weight: 900 });
  for (const [n, color] of [[0, SKINS[0]], [1, SKINS[2]], [2, SKINS[1]], [3, SKINS[3]], [4, '#8f5c3e']]) { // (hands up)
    const a = x + 32 + n * (w - 64) / 4, b = low - 86 - (n % 2) * 14; stroke(ctx, [[a, low - 8], [a, b + 12]], [BLUE, YELLOW, TEAL, PINK, LILAC][n], 19); stroke(ctx, [[a, b + 10], [a, b]], color, 15); for (let f = -2; f <= 2; f++) stroke(ctx, [[a + f * 3, b - 1], [a + f * 6, b - 19 + Math.abs(f) * 4]], color, 4.6);
  }
  heart(ctx, cx, low - 134, 13, '#ff8f9c');
  for (const a of [-36, 36]) stroke(ctx, [[x + w - 42 + a, top - 4], [x + w - 42 + a, top + 232]], '#a9a4b8', 1.6); // (nearly finished)
  folk(ctx, x + w - 36, top + 232, .62, { shirt: '#fff', pants: '#a9c4dd', skin: SKINS[1], left: [-30, -72] }, c => { stroke(c, [[-30, -72], [-40, -84]], '#c98f6b', 3.4); round(c, -51, -94, 20, 9, 4, '#3f9fae', false); cap(c, SUN); });
  round(ctx, x + w - 82, top + 212, 80, 23, 4, '#e8b86a', false); box(ctx, x + w - 78, top + 220, 72, 3, '#fff0c8'); round(ctx, x + w - 78, top + 200, 13, 13, 2, STEEL, false); box(ctx, x + w - 78, top + 200, 13, 4, '#f07f5a');
  for (const [a, way] of [[34, 1], [58, 1], [92, -1]]) dove(ctx, x + a, top - 8, .8, way);
}
function house(ctx, x, w, top, low, wall, trim, name) {
  round(ctx, x - 7, top - 10, w + 14, 13, 4, trim, false); box(ctx, x, top, w, low - top, wall);
  round(ctx, x + w / 2 - w * .4, top + 10, w * .8, 28, 6, trim, false); words(ctx, name, x + w / 2, top + 31, 19, '#fff', { most: w * .72, weight: 950 });
}
const panes = (ctx, x, y, many, rows, w, h, gapX, gapY, color = '#a9d6ea') => { for (let r = 0; r < rows; r++) for (let n = 0; n < many; n++) { round(ctx, x + n * gapX, y + r * gapY, w, h, 3, color, false); box(ctx, x + n * gapX + w / 2 - 1, y + r * gapY, 2.4, h, '#fff'); } };
function wheels(ctx, y, r, ...at) { for (const x of at) { oval(ctx, x, y, r, r, INKY); oval(ctx, x, y, r * .55, r * .55, STEEL); } }
function bus(ctx, x, y) {
  round(ctx, x, y - 92, 236, 84, [12, 16, 6, 6], '#8fd0a8', false); box(ctx, x, y - 32, 236, 7, '#fff7e0');
  for (let n = 0; n < 4; n++) { round(ctx, x + 10 + n * 40, y - 78, 35, 34, 4, '#d5eef6', false); if (n !== 2) { const c = x + 27 + n * 40; round(ctx, c - 10, y - 53, 20, 10, [5, 5, 0, 0], [PINK, LILAC, '', SUN][n], false); oval(ctx, c, y - 59, 8, 8.500, HAIRS[n]); oval(ctx, c + 1, y - 57, 6.5, 6.5, SKINS[n]); } }
  round(ctx, x + 172, y - 80, 58, 44, 5, '#d5eef6', false); const c = x + 203; // (good morning, uncle!)
  round(ctx, c - 15, y - 52, 30, 16, [8, 8, 0, 0], '#7fb0dd', false); oval(ctx, c, y - 60, 11, 11, HAIRS[3]); oval(ctx, c, y - 57.500, 9, 8.500, SKINS[1]); for (const a of [-3.5, 3.5]) eye(ctx, c + a, y - 58, 1.4, INKY); shape(ctx, [[c - 3, y - 54], [c + 3, y - 54], [c, y - 49, c - 3, y - 54]], '#a84a4a', false); stroke(ctx, [[c + 12, y - 48], [c + 21, y - 60]], '#7fb0dd', 6); oval(ctx, c + 21, y - 63, 4, 4, SKINS[1]);
  round(ctx, x + 60, y - 106, 116, 17, 4, INKY, false); words(ctx, '51 · HOLIDAY!', x + 118, y - 93, 12.5, SUN, { most: 106, weight: 900 });
  wheels(ctx, y - 7, 15, x + 48, x + 188); oval(ctx, x + 230, y - 22, 4, 5, '#fff0b0');
}
function mixer(ctx, x, y) { // (a concrete mixer with a sweet tooth)
  box(ctx, x, y - 26, 142, 12, '#b9a59a'); ctx.save(); ctx.translate(x + 52, y - 57); ctx.rotate(-.16); oval(ctx, 0, 0, 50, 30, '#fff3dc'); for (const a of [-26, -2, 22]) stroke(ctx, [[a - 7, -23], [a + 9, 0, a - 1, 24]], '#ffb48f', 9); ctx.restore();
  round(ctx, x + 104, y - 74, 46, 60, [6, 16, 4, 4], '#ffb07a', false); round(ctx, x + 114, y - 66, 31, 24, [3, 11, 3, 3], '#d5eef6', false); oval(ctx, x + 128, y - 50, 7, 8, SKINS[2]); shape(ctx, [[x + 119, y - 53], [x + 128, y - 66, x + 137, y - 53]], SUN, false); wheels(ctx, y - 8, 13, x + 22, x + 54, x + 128);
}
function lorry(ctx, x, y) { // (the people who are up before everybody)
  round(ctx, x, y - 84, 112, 68, 9, '#a5d6b4', false); for (const a of [22, 48, 74]) box(ctx, x + a, y - 78, 5, 56, '#c5e8cf'); round(ctx, x + 114, y - 70, 48, 54, [6, 16, 4, 4], '#fff3dc', false); round(ctx, x + 124, y - 63, 32, 23, [3, 11, 3, 3], '#d5eef6', false); oval(ctx, x + 139, y - 48, 7, 8, SKINS[1]); shape(ctx, [[x + 131, y - 51], [x + 139, y - 62, x + 147, y - 51]], '#e59a6a', false);
  round(ctx, x + 26, y - 60, 60, 20, 4, '#fffaf0', false); words(ctx, 'CLEAN CITY', x + 56, y - 46, 10, '#4f9a72', { most: 54, weight: 900 }); wheels(ctx, y - 8, 13, x + 28, x + 138);
}
function stallrow(ctx, x, low) { // (breakfast)
  shape(ctx, [[x - 14, 330], [x + 24, 288], [x + 262, 288], [x + 300, 330]], '#f2a98a', false); for (let n = 0; n < 9; n++) box(ctx, x + 2 + n * 34, 306 + n % 2 * 8, 22, 4, '#ffcbb2');
  box(ctx, x, 330, 286, low - 330, '#fff0d2'); round(ctx, x + 72, 296, 142, 26, 6, '#fffaf0', false); words(ctx, 'MAKAN PLACE', x + 143, 315, 17, '#d9694a', { most: 126, weight: 950 });
  [['NOODLES', '#f59a86', SKINS[0]], ['PRATA', '#7cc5b8', SKINS[2]], ['SATAY', '#f2c15c', SKINS[1]], ['KOPI', '#a99ae0', SKINS[3]]].forEach(([name, color, skin], n) => {
    const a = x + 8 + n * 69; round(ctx, a, 340, 62, 20, 3, color, false); words(ctx, name, a + 31, 355, 12.5, '#fff', { most: 54, weight: 950 }); box(ctx, a, 362, 62, 56, '#ffe2b4');
    round(ctx, a + 18, 394, 26, 26, [9, 9, 0, 0], '#fff', false); oval(ctx, a + 31, 382, 11, 11, HAIRS[n]); oval(ctx, a + 31, 385, 9.5, 9, skin); for (const s of [-3.5, 3.5]) eye(ctx, a + 31 + s, 384, 1.4, INKY); stroke(ctx, [[a + 27, 389], [a + 31, 393, a + 35, 389]], INKY, 1.6);
    box(ctx, a, 418, 62, 6, '#fff'); box(ctx, a, 424, 62, 40, color); for (const s of [12, 30, 48]) { oval(ctx, a + s, 414, 8, 4, ['#fff', '#d5eef6', '#fff0b8'][n % 3]); }
  });
}
function paint(ctx, width, height, bleed) {
  const roll = dice(501);
  fade(ctx, 0, -bleed, width, bleed + 420, '#7ecbf2', '#b5e3f5', '#e7f5e6', '#fff1c4');
  oval(ctx, 1652, 178, 110, 110, '#fff6cf55'); oval(ctx, 1652, 178, 78, 78, '#fff3bb88'); oval(ctx, 1652, 178, 52, 52, '#fff0a6');
  box(ctx, 0, 419, width, 85, '#d3e6cf');
  for (const [x, y, s] of [[300, 52, .8], [600, 98, .9], [856, 152, 1], [1080, 72, .8], [1440, 92, 1.1], [1824, 96, .9]]) { for (const [a, b, r] of [[-36, 6, 21], [-11, -8, 28], [21, -3, 25], [44, 8, 18]]) oval(ctx, x + a * s, y + b * s, r * s, r * .8 * s, '#ffffffe8'); round(ctx, x - 62 * s, y + 6 * s, 126 * s, 19 * s, 9 * s, '#ffffff', false); }
  for (let x = 0; x < width; x += 64) { const top = 336 + roll(-44, 30); box(ctx, x, top, 60, 500 - top, x / 64 % 2 ? '#bcd9e4' : '#cbe2e6'); for (let y = top + 10; y < 460; y += 15) box(ctx, x + 7, y, 46, 5, '#e6f2f2'); }
  for (let n = -1; n <= 32; n++) { const k = (n + 32) % 32; oval(ctx, n * 60 + 30, 470, 42, 30 + k % 3 * 7, k % 2 ? '#9fcf9f' : '#b3dba8'); }
  plane(ctx, 1290, 158);
  // ---- the building site
  crane(ctx, 454, 128, 494, -1, 200, '#ffd166', '#eeb04c', { y: 172, draw: (x, y) => { stroke(ctx, [[x - 28, y], [x, y - 26], [x + 28, y]], INKY, 1.8); round(ctx, x - 34, y, 68, 9, 3, '#eab08c', false); round(ctx, x - 24, y - 15, 15, 15, 2, '#d98f6b', false); oval(ctx, x - 16.5, y - 25, 14, 12, GREEN); round(ctx, x + 1, y - 13, 26, 13, 5, LILAC, false); round(ctx, x + 1, y - 22, 7, 20, 3, LILAC, false); } }); // (a plant and an armchair: somebody's moving in)
  newblock(ctx, 88, 292, 494, roll);
  for (const at of [40, 40 + TILE]) crane(ctx, at, 86, 494, 1, 152, '#ffae7a', '#ee8d5c', { y: 156, draw: (x, y) => { round(ctx, x - 27, y - 26, 54, 34, 3, CREAM, false); round(ctx, x - 22, y - 21, 44, 24, 2, '#a7d3e8', false); box(ctx, x - 1.5, y - 21, 3, 24, CREAM); } });
  for (const [x, y, look, more] of [[130, 276, { shirt: '#8fb9e0', vest: '#ffb07a', skin: SKINS[1], right: [26, -84] }, c => helmet(c)], [224, 200, { shirt: '#fff', vest: '#d8e88a', skin: SKINS[2], left: [-26, -84], right: [26, -84], open: false }, c => helmet(c, '#fff')], [318, 276, { shirt: '#9fd0c0', vest: '#ffb07a', skin: SKINS[0], right: [18, -40], left: [-18, -40] }, c => { helmet(c); round(c, -24, -45, 48, 8, 2, '#d9a774', false); }]]) folk(ctx, x, y, .46, look, more);
  mural(ctx, 520, 262, 172, 494);
  house(ctx, 806, 178, 304, 494, '#fdeef0', '#f59aa8', 'CLINIC'); heart(ctx, 895, 285, 13, '#f59aa8'); panes(ctx, 822, 352, 4, 1, 28, 30, 39, 40); round(ctx, 868, 420, 54, 74, 4, '#bfe3ee', false); box(ctx, 894, 420, 2.4, 74, '#fff');
  house(ctx, 1012, 240, 270, 494, '#fff6d6', '#6fa8dd', 'SCHOOL'); shape(ctx, [[1094, 262], [1132, 226], [1170, 262]], '#6fa8dd', false); oval(ctx, 1132, 248, 10, 10, '#fff'); stroke(ctx, [[1132, 241], [1132, 248], [1137, 250]], INKY, 1.8); panes(ctx, 1028, 320, 5, 3, 32, 32, 44, 46);
  for (const [a, b, n] of [[1044, 340, 0], [1132, 340, 1], [1220, 386, 2], [1088, 386, 3]]) { oval(ctx, a, b, 9, 9, HAIRS[n % 3]); oval(ctx, a, b + 2, 7.5, 7, SKINS[n]); for (const s of [-3, 3]) eye(ctx, a + s, b + 1.5, 1.2, INKY); }
  stallrow(ctx, 1284, 494);
  house(ctx, 1592, 144, 312, 494, '#ffe6da', '#ee8f76', 'FIRE STATION'); round(ctx, 1602, 366, 124, 128, [10, 10, 0, 0], '#c9b5b0', false); round(ctx, 1612, 396, 104, 98, [12, 12, 0, 0], '#f59a88', false); round(ctx, 1622, 406, 84, 34, 5, '#d5eef6', false); for (const a of [1644, 1684]) { oval(ctx, a, 425, 8, 9, SKINS[a > 1660 ? 1 : 3]); shape(ctx, [[a - 10, 421], [a, 406, a + 10, 421]], SUN, false); } round(ctx, 1648, 388, 32, 9, 4, '#a9cdf2', false); for (const a of [1628, 1700]) oval(ctx, a, 456, 7, 7, '#fff6cf'); box(ctx, 1612, 472, 104, 6, '#fff');
  // (a lamp post, and how you reach it)
  for (const [x, y, s] of [[1802, 494, 1], [1908, 494, .8], [-12, 494, .8]]) { box(ctx, x - 5, y - 60 * s, 10, 60 * s, '#b99a80'); for (const [a, b, r] of [[-22, -76, 25], [22, -78, 26], [0, -104, 29]]) oval(ctx, x + a * s, y + b * s, r * s, r * .88 * s, a ? '#8ecb92' : '#a5d99c'); }
  // ---- the street
  box(ctx, 0, 492, width, 9, '#f2ead8'); fade(ctx, 0, 500, width, 46, '#a9b4bf', '#b7c0c8'); for (let x = 0; x < width; x += 80) box(ctx, x + 14, 521, 44, 4, '#fff8dc');
  for (let n = 0; n < 7; n++) box(ctx, 1030 + n * 15, 502, 9, 42, '#ffffffcc');
  box(ctx, 0, 543, width, 9, '#d9d0c0'); box(ctx, 0, 551, width, 60, '#f0e4cc'); for (let row = 0; row < 3; row++) for (let x = row % 2 * 30; x < width; x += 60) box(ctx, x, 556 + row * 16, 58, 14, (x / 30 + row) % 4 ? '#f7eeda' : '#ecdfc4');
  mixer(ctx, 268, 532); bus(ctx, 764, 536); lorry(ctx, 1424, 532);
  { const x = 1846, y = 536; round(ctx, x - 64, y - 38, 112, 26, 5, '#ffcf6b', false); round(ctx, x + 14, y - 58, 40, 46, [5, 14, 4, 4], '#ffcf6b', false); round(ctx, x + 23, y - 52, 26, 20, [3, 9, 3, 3], '#d5eef6', false); wheels(ctx, y - 7, 12, x - 40, x + 30); // (the electrician, on the way up)
    stroke(ctx, [[x - 34, y - 38], [x + 2, y - 132], [x - 40, y - 212]], '#eea94c', 9); box(ctx, x - 97, 268, 7, 276, '#a9b4bf'); stroke(ctx, [[x - 93, 272], [x - 88, 254, x - 66, 258]], '#a9b4bf', 6); round(ctx, x - 78, 254, 28, 9, 4, '#8f9aa8', false); oval(ctx, x - 64, 268, 15, 11, '#fff3b0');
    folk(ctx, x - 40, y - 200, .62, { shirt: '#7fb0dd', vest: '#d8e88a', skin: SKINS[3], left: [-28, -76] }, c => helmet(c, '#fff')); round(ctx, x - 62, y - 226, 44, 30, 4, '#ffcf6b', false); box(ctx, x - 58, y - 216, 36, 4, '#fff6d8'); }
  // ---- and here they are
  const y = 590;
  folk(ctx, 64, y, .94, { shirt: '#8fb9e0', vest: '#ffb07a', skin: SKINS[2], left: [-24, -48], right: [24, -48] }, c => { helmet(c); round(c, -27, -57, 54, 25, 2, '#dcecfb', false); stroke(c, [[-18, -38], [-18, -48], [-6, -53], [6, -48], [6, -38]], '#6f9fd0', 2); box(c, 12, -50, 10, 2.4, '#6f9fd0'); box(c, 12, -44, 10, 2.4, '#6f9fd0'); });
  folk(ctx, 164, y + 2, .92, { shirt: '#f2b7a0', apron: '#8a9fc8', skin: SKINS[0], bun: true, right: [27, -54], left: [-20, -34] }, c => { ctx.save(); c.translate(27, -56); c.rotate(.24); round(c, -52, -8, 104, 9, 2, '#dcae7c', false); for (const a of [-36, -4, 28]) stroke(c, [[a, -4], [a + 14, -3]], '#c4925f', 1.6); ctx.restore(); }); // (the carpenter)
  folk(ctx, 262, y, .9, { shirt: '#fff', pants: '#a9c4dd', skin: SKINS[3], hair: HAIRS[1], long: true, right: [25, -30], left: [-26, -80] }, c => { cap(c, '#fff'); for (const [a, b, t] of [[-6, -52, PINK], [5, -44, TEAL], [-3, -20, SUN]]) oval(c, a, b, 3, 2.6, t); round(c, 16, -29, 19, 18, 3, STEEL, false); box(c, 16, -29, 19, 5, '#f59a86'); stroke(c, [[-26, -80], [-28, -92]], '#c98f6b', 3); round(c, -37, -101, 18, 10, 3, '#8fd0c8', false); });
  // (the cleaner: everything shines behind him)
  folk(ctx, 412, y, .95, { shirt: '#8fd0a8', vest: '#f7e07a', skin: SKINS[2], hair: HAIRS[3], right: [25, -52], left: [16, -34] }, c => { cap(c, '#6fb58c'); stroke(c, [[27, -72], [34, -12]], '#c98f6b', 4); shape(c, [[27, -14], [41, -15], [48, 0], [27, 1]], '#e8c37c', false); });
  round(ctx, 334, y - 50, 42, 42, 5, '#8fc6e8', false); round(ctx, 330, y - 56, 50, 8, 3, '#6fa8d0', false); wheels(ctx, y - 5, 6, 343, 368); stroke(ctx, [[372, y - 58], [382, y - 82]], '#c98f6b', 4); for (const [a, b] of [[348, 512], [464, 556], [488, 574]]) star(ctx, a, b, 8, '#fff', false, 4);
  folk(ctx, 536, y, .93, { shirt: '#f59a86', pants: '#7f8db5', skin: SKINS[1], right: [28, -62], left: [-22, -34], open: false }, c => { cap(c, '#f07f6a'); round(c, -2, -57, 5, 30, 2, '#c9705a', false); round(c, 21, -75, 22, 15, 2, '#fffaf2', false); stroke(c, [[22, -74], [32, -66], [42, -74]], '#d9b8a8', 1.8); round(c, -30, -44, 21, 24, 4, '#e0a86c', false); for (const [a, b] of [[-28, -50], [-20, -52]]) round(c, a, b, 9, 11, 1, '#fff', false); }); // (post for you)
  { const x = 646; wheels(ctx, y - 14, 15, x - 34, x + 34); stroke(ctx, [[x - 34, y - 14], [x - 8, y - 40], [x + 24, y - 40], [x + 34, y - 14]], TEAL, 4); round(ctx, x - 58, y - 82, 38, 36, 5, '#8fd8cc', false); words(ctx, 'HOT!', x - 39, y - 58, 12, '#fff', { weight: 950, most: 32 }); stroke(ctx, [[x + 24, y - 40], [x + 20, y - 60], [x + 28, y - 62]], INKY, 3.4); // (your lunch)
    folk(ctx, x - 4, y - 12, .8, { shirt: '#48b7a8', skin: SKINS[0], left: [22, -46], right: [28, -58] }, c => shape(c, [[-17, -80], [-18, -101, 0, -101], [18, -101, 17, -80]], '#8fd8cc', false)); }
  folk(ctx, 762, y, .96, { shirt: '#a9d8ee', pants: '#a9d8ee', skin: SKINS[1], hair: HAIRS[2], bun: true, right: [24, -56], left: [-20, -34] }, c => { heart(c, -6, -50, 3.6, '#f07f8a'); round(c, 15, -70, 21, 27, 2, '#dcae7c', false); round(c, 17, -66, 17, 21, 1, '#fff', false); for (const b of [-61, -56, -51]) box(c, 20, b, 11, 2, '#a9c4dd'); }); // (the nurse)
  folk(ctx, 856, y + 2, .95, { shirt: '#fff', pants: '#8a9fc8', skin: SKINS[2], long: true, left: [-26, -78] }, c => { stroke(c, [[-8, -61], [-6, -44, 2, -42], [9, -46, 8, -61]], '#6f86b8', 2.6); oval(c, 2, -39, 4, 4, STEEL); });
  folk(ctx, 938, y, .66, { shirt: SUN, pants: '#8fb9e0', skin: SKINS[1], left: [-24, -84], open: false }, c => { round(c, -8, -39, 7, 18, 3, '#fff', false); }); // (all better)
  folk(ctx, 1040, y - 2, .96, { shirt: LILAC, pants: '#7f7aa8', skin: SKINS[3], hair: HAIRS[1], right: [28, -74], left: [-20, -44] }, c => { for (const a of [-5.5, 5.5]) { c.strokeStyle = INKY; c.lineWidth = 1.5; oval(c, a, -76, 4.8, 4.8, 'transparent', true); } round(c, -31, -56, 20, 24, 2, '#f59a86', false); words(c, 'ABC', -21, -40, 8.5, '#fff', { weight: 950 }); }); // (the teacher, and who holds on to whom)
  [[1098, .6, SUN], [1138, .56, '#8fd0c8'], [1180, .62, '#f7a3b0']].forEach(([x, s, shirt], n) => folk(ctx, x, y, s, { shirt, skin: SKINS[(n * 2 + 1) % 4], hair: HAIRS[n], bun: n === 2, long: n === 0, left: [-27, -42], right: [29, -42], open: n !== 1 }, c => { for (const a of [-1, 1]) stroke(c, [[a * 8, -61], [a * 10, -42]], '#7f8db5', 3.4); }));
  folk(ctx, 1282, y, .97, { shirt: '#fff', pants: '#8a8fa8', apron: '#ffe6da', skin: SKINS[0], hair: HAIRS[2], right: [27, -56], left: [-20, -34] }, c => { round(c, -14, -98, 28, 13, 3, '#fff', false); for (const a of [-11, 0, 11]) oval(c, a, -104, 10, 10, '#fff'); stroke(c, [[27, -57], [42, -60]], INKY, 4); shape(c, [[40, -66], [82, -66], [77, -56], [46, -56]], '#8a8fa8', false); oval(c, 60, -92, 13, 5, '#fff'); oval(c, 60, -93, 5, 3.4, '#ffdc72'); }); // (the cook, and an egg in the air)
  folk(ctx, 1408, y, .96, { shirt: '#f7c86a', apron: '#a98ad0', skin: SKINS[1], hair: HAIRS[3], left: [-25, -92], right: [25, -36] }, c => { round(c, -34, -103, 18, 13, 3, STEEL, false); stroke(c, [[-18, -93], [10, -108, 24, -48]], '#c9a07a', 3.4); round(c, 16, -48, 18, 15, 3, '#fff', false); oval(c, 25, -47, 8, 2.6, '#c9a07a'); }); // (pulled as long as an arm)
  folk(ctx, 1520, y, .95, { shirt: '#8a9fc8', pants: '#6f7fa8', skin: SKINS[2], bun: true, left: [-24, -84], right: [22, -34] }, c => { cap(c, '#6f86b8'); star(c, -6, -51, 4.4, SUN); round(c, 8, -40, 8, 14, 2, INKY, false); });
  folk(ctx, 1624, y, .97, { shirt: '#f0bf62', pants: '#f0bf62', skin: SKINS[0], right: [28, -50], left: [-20, -40] }, c => { for (const b of [-46, -34]) box(c, -15, b, 30, 4, '#fff8dc'); shape(c, [[-18, -82], [-17, -101, 0, -103], [17, -101, 18, -82]], '#f58f7c', false); round(c, -23, -85, 46, 5, 2.5, '#f58f7c', false); star(c, 0, -92, 5, SUN); stroke(c, [[-34, -2], [-46, -30, -14, -40], [10, -44, 40, -52]], '#d9b98c', 6); round(c, 38, -57, 15, 9, 2, STEEL, false); }); // (the firefighter)
  { stroke(ctx, [[1690, y - 2], [1690, y - 28]], '#b99a80', 4); stroke(ctx, [[1676, y - 14], [1690, y - 31], [1706, y - 13]], '#b99a80', 3.4); oval(ctx, 1690, y - 50, 14, 11, '#fffaf2'); oval(ctx, 1702, y - 60, 7, 7, '#fffaf2'); }
  folk(ctx, 1758, y, .96, { shirt: '#a5d99c', apron: '#5fa57c', skin: SKINS[1], long: true, hair: HAIRS[1], left: [-25, -48], right: [22, -34] }, c => { oval(c, 0, -88, 25, 6, '#f2d79a'); shape(c, [[-13, -88], [-11, -103, 0, -103], [11, -103, 13, -88]], '#f7e3b0', false); round(c, -46, -52, 21, 19, 4, '#8fc6e8', false); stroke(c, [[-46, -40], [-59, -50]], '#8fc6e8', 4); for (const [a, b] of [[-62, -44], [-65, -36], [-60, -32]]) oval(c, a, b, 1.8, 2.8, '#a9d8ee'); }); // (the gardener)
  for (let n = 0; n < 5; n++) { const a = 1668 + n * 12; stroke(ctx, [[a, y + 2], [a, y - 15 - n % 2 * 5]], '#7cb97c', 2.4); oval(ctx, a, y - 18 - n % 2 * 5, 5.5, 5.5, ['#ffd0da', '#fff', '#dcd0f5'][n % 3]); oval(ctx, a, y - 18 - n % 2 * 5, 2, 2, SUN); }
  folk(ctx, 1862, y, .95, { shirt: '#dfa0c8', skirt: true, skin: SKINS[3], hair: HAIRS[2], bun: true, right: [16, -56], left: [-27, -66] }, c => { ctx.save(); c.translate(-6, -57); c.rotate(-.24); oval(c, -3, -2, 9, 7, '#d59a6c'); oval(c, -14, -2, 7, 5.500, '#d59a6c'); round(c, -36, -4, 20, 4, 1, '#9a6f58', false); ctx.restore(); stroke(c, [[20, -46], [-26, -76]], '#a98a78', 2); }); // (and somebody plays for them all)
  for (const [a, b] of [[1826, 470], [1884, 458]]) { oval(ctx, a, b, 5, 4, '#a27fc4'); stroke(ctx, [[a + 4, b], [a + 4, b - 18], [a + 11, b - 13]], '#a27fc4', 2.4); }
  wash(ctx, width, height, bleed, { veil: 'rgba(255,250,236,.3)', floor: '#c2ab8c', edge: '#8a7560' });
}

/** A cog wheel in one line. */
function cog(ctx, x, y, r, teeth, turn, color) {
  ctx.beginPath();
  for (let n = 0; n < teeth; n++) for (const [part, far] of [[-.3, .74], [-.17, 1], [.17, 1], [.3, .74]]) { const a = turn + (n + part) * Math.PI * 2 / teeth; ctx.lineTo(x + Math.cos(a) * r * far, y + Math.sin(a) * r * far); }
  ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
}
const mechanic = stander({ // (she can fix anything, and is about to)
  shirt: BLUE, pants: '#2d5f9f', hair: '#4a3230', skin: '#c98a5c', handle: STEEL, stool: '#e2523f',
  chest(ctx, cx, y, w, unit) { box(ctx, cx - 1, y + 3, 2, 32 * unit, '#24507f'); round(ctx, cx - 13, y + 12 * unit, 9, 9 * unit, 2, YELLOW, false); for (const b of [10, 19, 28]) oval(ctx, cx + 4, y + b * unit, 1.5, 1.5, '#fff'); },
  hat(ctx, cx, y, w, unit) { shape(ctx, [[cx - w * .42, y + 10 * unit], [cx - w * .3, y + 1.5, cx, y + 1.5], [cx + w * .3, y + 1.5, cx + w * .42, y + 10 * unit]], ORANGE, false); for (const a of [-7, 0, 7]) oval(ctx, cx + a, y + 6 * unit, 1.4, 1.4, '#fff'); },
  tool(ctx, { x, y, w, h }) { // (the jaws of a big spanner)
    block(ctx, x, y, w, h, STEEL, 5); shape(ctx, [[x, y + h * .32], [x + w * .5, y + h * .32], [x + w * .64, y + h / 2], [x + w * .5, y + h * .68], [x, y + h * .68]], PROP, false); box(ctx, x + 4, y + 3.4, w - 8, 1.6, '#fff');
  },
});
const props = {
  mount: YELLOW,
  fan(ctx, w, y, h, time) { // (two cogs who get on very well)
    block(ctx, 0, y, w, h, '#2f6fae', 8); round(ctx, 5, y + 5, w - 10, h - 10, 4, '#a9d3f2', false);
    const cy = y + h / 2; ctx.strokeStyle = PROP; ctx.lineWidth = 2;
    cog(ctx, w * .33, cy, 20, 8, time * 1.8, YELLOW); cog(ctx, w * .75, cy, 15, 6, -time * 2.4 + .52, ORANGE);
    oval(ctx, w * .33, cy, 8.5, 8.5, '#fff3c4', true); oval(ctx, w * .75, cy, 4, 4, '#fff', true);
    for (const a of [-3, 3]) eye(ctx, w * .33 + a, cy - 1.5, 1.3); stroke(ctx, [[w * .33 - 3, cy + 2.5], [w * .33, cy + 5.4, w * .33 + 3, cy + 2.5]], PROP, 1.4);
    for (const a of [8.5, w - 8.5]) for (const b of [y + 8.5, y + h - 8.5]) oval(ctx, a, b, 1.7, 1.7, '#2f6fae');
  },
  lamp(ctx, w, y, h, time) { // (a spirit level: nearly straight)
    block(ctx, 0, y, w, h, YELLOW, 5); box(ctx, 3, y + 3, w - 6, 3, '#fff0b0');
    round(ctx, w * .27, y + 7.5, w * .46, h - 15, 6, PROP, false); round(ctx, w * .27 + 2, y + 9.5, w * .46 - 4, h - 19, 4, '#8fe86a', false);
    oval(ctx, w / 2 + Math.sin(time * 2.2) * w * .1, y + h / 2, 6.5, 3.8, '#f4ffe4'); for (const a of [-9, 9]) box(ctx, w / 2 + a - 1, y + 9, 2, h - 18, PROP);
    for (const a of [.14, .86]) { oval(ctx, w * a, y + h / 2, 7.5, 7.5, PROP); oval(ctx, w * a, y + h / 2, 5.2, 5.2, '#8fd3ff'); box(ctx, w * a - 1, y + h / 2 - 5, 2, 10, PROP); }
    for (let n = 0; n < 9; n++) box(ctx, 8 + n * (w - 18) / 8, y + h - 6.5, 1.8, n % 2 ? 2.4 : 4, PROP);
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, YELLOW, 5);
    for (const b of [y + 2.5, y + h - 8.5]) for (let n = 0; n < 5; n++) { const a = 5 + n * (w - 12) / 5; shape(ctx, [[a + 4, b], [a + 11, b], [a + 7, b + 6], [a, b + 6]], PROP, false); }
    words(ctx, 'MIND YOUR', w / 2, y + 19.5, 10.5, PROP, { most: w - 12, weight: 950 }); words(ctx, 'BEAK', w / 2, y + 31.5, 13.5, '#c8321f', { most: w - 14, weight: 950 });
  },
  table(ctx, w, top, pole, base) { // (a girder on a stand: tea break)
    trestle(ctx, pole, base, YELLOW);
    block(ctx, 0, top.y, w, top.h, ORANGE, 2); box(ctx, 2.5, top.y + 2.5, w - 5, 2.6, '#ffc79a'); box(ctx, 2.5, top.y + 5.4, w - 5, 6.6, '#c9521c');
    const points = []; for (let n = 0; n <= 12; n++) points.push([5 + n * (w - 10) / 12, top.y + (n % 2 ? 6.4 : 11)]); stroke(ctx, points, '#ffc79a', 2);
    if (pole.h > 44) for (const b of [12, 24]) shape(ctx, [[pole.x + 2.5, pole.y + b + 5], [pole.x + pole.w - 2.5, pole.y + b], [pole.x + pole.w - 2.5, pole.y + b + 5], [pole.x + 2.5, pole.y + b + 10]], PROP, false);
  },
  aunty(ctx, object, time) {
    mechanic(ctx, object, time);
    const stool = object.parts[5];
    if (stool?.h > 30) { // (she stands on her tool chest)
      const rows = Math.min(4, Math.floor(stool.h / 24)), tall = stool.h / rows;
      for (let n = 0; n < rows; n++) { if (n) box(ctx, stool.x + 2, stool.y + n * tall - 1, stool.w - 4, 2, PROP); round(ctx, stool.x + stool.w / 2 - 8, stool.y + (n + .5) * tall - 2, 16, 4, 2, STEEL, false); }
    }
  },
};
export const labour = { width: TILE, paint, props };
