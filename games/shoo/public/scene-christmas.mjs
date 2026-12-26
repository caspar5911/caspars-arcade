// 🎄 Christmas in the shopping street: lights from tree to tree, a mall wrapped up as a present, a gingerbread house, foam that
// has to do for snow, and a snowman who finds 32 degrees rather a lot.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';
import { TRIAL } from './trial.mjs';

const RED = '#d8434e', GREEN = '#2f8f68', CREAM = '#fff6e4', GOLD = '#ffcf57', PALE = '#ffe9ae', SKIN = '#e6aa7c';
const BALLS = ['#ff8a80', '#ffd76a', '#8fd0ff', '#fff6e4', '#d9a4f0'];

function tower(ctx, x, w, top, color, roll) {
  box(ctx, x, top, w, 470 - top, color);
  for (let y = top + 10; y < 430; y += 15) for (let a = x + 8; a < x + w - 9; a += 13) if (roll() < .5) box(ctx, a, y, 7, 8, roll() < .75 ? '#ffe4a3' : '#ffc9c0');
}
/** A tree of lights, `h` high, standing on `low`. */
function tree(ctx, x, low, h, roll, one = '#2f8a6b', two = '#3c9c79') {
  const w = h * .62;
  round(ctx, x - h * .04, low - h * .1, h * .08, h * .1, 2, '#8f5a44', false);
  for (let n = 0; n < 5; n++) {
    const t = n / 5, wide = w * (1 - t * .8) / 2, y = low - h * .08 - n * h * .165;
    shape(ctx, [[x - wide, y], [x, y + h * .06, x + wide, y], [x + wide * .3, y - h * .15, x, y - h * .27], [x - wide * .3, y - h * .15, x - wide, y]], n % 2 ? one : two, false);
    stroke(ctx, [[x - wide * .82, y - h * .02], [x, y + h * .05, x + wide * .8, y - h * .05]], PALE, h > 150 ? 3 : 1.6);
    for (let k = 0; k < 6 - n; k++) oval(ctx, x - wide * .75 + (k + roll(.1, .6)) * wide * 1.5 / (6 - n), y - h * roll(.02, .08), h * .017 + 1, h * .017 + 1, BALLS[(n + k) % 5]);
  }
  oval(ctx, x, low - h * 1.02, h * .09, h * .09, '#fff2bd66'); star(ctx, x, low - h * 1.02, h * .06 + 2, '#ffe07a');
}
function windows(ctx, x, y, w, h, many, color, light) {
  for (let n = 0; n < many; n++) { const wide = w / many - 12, a = x + 6 + n * w / many; round(ctx, a, y, wide, h, 5, color, false); fade(ctx, a + 4, y + 4, wide - 8, h - 4, light, '#ffd08c'); }
}
/** The mall somebody wrapped as a present. */
function present(ctx, x, w, top) {
  round(ctx, x, top, w, 470 - top, 8, '#e0606a', false);
  for (let y = top + 20; y < 380; y += 30) for (let a = x + 18 + (y / 30 | 0) % 2 * 17; a < x + w - 12; a += 34) star(ctx, a, y, 6, '#ffb3ae', false, 4);
  box(ctx, x + w / 2 - 17, top, 34, 470 - top, CREAM); box(ctx, x, top + 74, w, 30, CREAM);
  for (const s of [-1, 1]) shape(ctx, [[x + w / 2, top], [x + w / 2 + s * 30, top - 66, x + w / 2 + s * 82, top - 44], [x + w / 2 + s * 96, top - 6, x + w / 2, top]], '#fffaf0', false);
  for (const s of [-1, 1]) oval(ctx, x + w / 2 + s * 52, top - 28, 20, 12, '#f3d9cf', false, s * -.35);
  round(ctx, x + w / 2 - 15, top - 22, 30, 28, 8, '#f6e2d2', false);
  windows(ctx, x + 8, 392, w - 16, 78, 5, '#b8434f', '#fff0c2');
  words(ctx, 'DO NOT OPEN BEFORE 25 DEC', x + w / 2, top + 95, 15, '#c04a56', { most: w - 20, weight: 900 });
}
function gingerbread(ctx, x, w, low) {
  const top = low - 150;
  box(ctx, x, top, w, 150, '#c98a56');
  shape(ctx, [[x - 22, top + 8], [x + w / 2, top - 96], [x + w + 22, top + 8]], '#a86a3e', false);
  stroke(ctx, [[x - 22, top + 8], [x + w / 2, top - 96], [x + w + 22, top + 8]], '#fffaf0', 11);
  for (let n = 0; n < 8; n++) oval(ctx, x - 12 + n * (w + 24) / 7, top + 14, 11, 12, '#fffaf0');
  for (let n = 0; n < 5; n++) oval(ctx, x + w / 2 - 44 + n * 22, top - 14 - (2 - Math.abs(n - 2)) * 16, 8, 8, BALLS[n]);
  round(ctx, x + w / 2 - 20, low - 74, 40, 74, [20, 20, 0, 0], '#8f5230', false); oval(ctx, x + w / 2 + 11, low - 36, 3.5, 3.5, GOLD);
  for (const a of [x + 14, x + w - 50]) { round(ctx, a, top + 48, 36, 38, 5, '#fff0b8', false); box(ctx, a + 16, top + 48, 4, 38, '#fffaf0'); box(ctx, a, top + 65, 36, 4, '#fffaf0'); oval(ctx, a + 18, top + 94, 21, 6, '#fffaf0'); }
  for (const a of [x - 8, x + w - 4]) candy(ctx, a, low, 96);
}
function candy(ctx, x, low, h) {
  stroke(ctx, [[x, low], [x, low - h + 16], [x + 1, low - h - 8, x + 16, low - h - 4], [x + 29, low - h, x + 26, low - h + 18]], '#fffaf0', 11);
  for (let y = low - 8; y > low - h + 14; y -= 18) stroke(ctx, [[x - 4, y], [x + 4, y - 7]], '#f08a8e', 5);
}
function snowman(ctx, x, low) { // (with a fan, and a puddle)
  oval(ctx, x + 6, low + 2, 74, 12, '#cfe8f5');
  oval(ctx, x, low - 26, 42, 32, '#fffdf8'); oval(ctx, x - 3, low - 72, 28, 26, '#fffdf8');
  oval(ctx, x - 36, low - 10, 14, 12, '#fffdf8'); oval(ctx, x + 38, low - 8, 12, 10, '#fffdf8');
  round(ctx, x - 26, low - 54, 48, 11, 5, '#e88a8a', false); round(ctx, x + 6, low - 50, 11, 32, 4, '#e88a8a', false);
  eye(ctx, x - 11, low - 76, 2.8, '#6d6470'); eye(ctx, x + 6, low - 76, 2.8, '#6d6470'); stroke(ctx, [[x - 8, low - 60], [x - 2, low - 64, x + 5, low - 60]], '#6d6470', 2.4);
  shape(ctx, [[x - 3, low - 72], [x + 20, low - 64], [x - 2, low - 66]], '#f6b27a', false);
  for (const [a, b] of [[-24, -88], [20, -92], [30, -40]]) oval(ctx, x + a, low + b, 3, 5, '#a9d8f2');
  round(ctx, x - 24, low - 104, 42, 9, 3, '#8a7a8e', false); round(ctx, x - 16, low - 128, 27, 26, 4, '#8a7a8e', false);
  stroke(ctx, [[x + 36, low - 42], [x + 62, low - 66]], '#b48a6a', 4); oval(ctx, x + 72, low - 80, 19, 17, '#bfe6d6', false, .5); // (its paper fan)
  round(ctx, x - 122, low - 94, 58, 34, 6, '#fffaf0', false); box(ctx, x - 95, low - 60, 4, 60, '#c9b6a6'); words(ctx, '32°C', x - 93, low - 70, 19, '#dd6a6a', { weight: 950 });
}
function bus(ctx, x, low) { // (a double-decker that has grown antlers)
  for (const s of [0, 1]) stroke(ctx, [[x + 128 + s * 24, low - 132], [x + 122 + s * 34, low - 166], [x + 108 + s * 62, low - 176]], '#b98d6a', 5);
  round(ctx, x, low - 134, 178, 122, 12, '#79b98f', false); box(ctx, x, low - 76, 178, 8, CREAM);
  for (let n = 0; n < 5; n++) { round(ctx, x + 9 + n * 33, low - 122, 28, 36, 5, '#fff0c2', false); if (n < 4) round(ctx, x + 9 + n * 33, low - 62, 28, 30, 5, '#fff0c2', false); if (n % 2) { oval(ctx, x + 23 + n * 33, low - 98, 8, 9, SKIN); shape(ctx, [[x + 14 + n * 33, low - 104], [x + 24 + n * 33, low - 120], [x + 32 + n * 33, low - 104]], '#ee8a8e', false); } }
  round(ctx, x + 144, low - 62, 28, 44, 4, '#fff0c2', false);
  for (const a of [36, 140]) { oval(ctx, x + a, low - 10, 16, 16, '#6d6470'); oval(ctx, x + a, low - 10, 7, 7, '#e9dfd4'); }
  oval(ctx, x + 178, low - 38, 9, 9, '#f08a8e');
}
function carousel(ctx, x, low) {
  shape(ctx, [[x - 106, low - 128], [x, low - 212, x + 106, low - 128]], '#ee9a9a', false);
  for (const a of [-1, 0, 1]) shape(ctx, [[x + a * 70 - 17, low - 128], [x + a * 16, low - 186], [x + a * 70 + 17, low - 128]], CREAM, false);
  star(ctx, x, low - 184, 12, '#ffe07a');
  round(ctx, x - 110, low - 134, 220, 18, 6, '#f3d58a', false); for (let n = 0; n < 11; n++) oval(ctx, x - 98 + n * 19.6, low - 125, 4, 4, '#fffaf0');
  for (const [n, color] of [[-2, '#d9b8ea'], [-1, '#fffaf0'], [1, '#a9d8f2'], [2, '#f6c48f']]) {
    const a = x + n * 41, y = low - 58 - Math.abs(n) % 2 * 16;
    box(ctx, a - 2, low - 116, 4, 100, '#f3d58a');
    round(ctx, a - 21, y - 9, 40, 18, 9, color, false); stroke(ctx, [[a + 14, y - 4], [a + 24, y - 20]], color, 9); stroke(ctx, [[a - 14, y + 5], [a - 20, y + 22]], color, 5); stroke(ctx, [[a + 11, y + 5], [a + 17, y + 20]], color, 5);
  }
  round(ctx, x - 100, low - 18, 200, 18, 5, '#d98a8a', false);
}
/** Arches of light over the whole street, a star in each. */
function arches(ctx, width) {
  for (let n = 0; n < 6; n++) {
    const x = n * 320;
    for (const [lift, color] of [[0, '#ffe9ae'], [13, '#ffb9b4'], [25, '#b9ecd3']]) stroke(ctx, [[x, 176 - lift], [x + 160, 34 - lift, x + 320, 176 - lift]], color, 3);
    for (let k = 1; k < 12; k++) { const t = k / 12, a = x + 320 * t, b = 176 - 284 * t * (1 - t); stroke(ctx, [[a, b], [a, b + 12 + k % 3 * 10]], '#fff2c9', 1.4); oval(ctx, a, b + 14 + k % 3 * 10, 4.5, 4.5, BALLS[k % 5]); }
    oval(ctx, x + 160, 134, 34, 34, '#fff2bd44'); star(ctx, x + 160, 134, 22, '#fff0b0'); star(ctx, x + 160, 134, 11, '#ffd76a');
    for (const s of [-1, 1]) star(ctx, x + 160 + s * 62, 146, 10, '#fffaf0', false, 6);
  }
}
function shoppers(ctx, x, low, coat, bag, tall = 1) {
  ctx.save(); ctx.translate(x, low); ctx.scale(tall, tall);
  round(ctx, -8, -18, 6, 20, 2, '#8a7a8e', false); round(ctx, 2, -18, 6, 20, 2, '#8a7a8e', false);
  round(ctx, -13, -50, 26, 36, 9, coat, false); oval(ctx, 0, -60, 10, 11, SKIN); round(ctx, -10, -72, 20, 11, [9, 9, 2, 2], '#7d6a78', false);
  round(ctx, 13, -30, 18, 20, 2, bag, false); stroke(ctx, [[17, -30], [22, -40, 27, -30]], bag, 2);
  ctx.restore();
}
function paint(ctx, width, height, bleed) {
  const roll = dice(1225);
  fade(ctx, 0, -bleed, width, bleed + 420, ...TRIAL ? ['#3a5a9e', '#6c9fd6', '#b5d8f0', '#ffdcc0'] : ['#28557a', '#4d86a0', '#a9b9b4', '#f6cfae']);
  for (let n = 0; n < 50; n++) oval(ctx, roll(0, width), roll(-bleed, 130), 1.3, 1.3, '#eaf6ff');
  box(ctx, 0, 400, width, 70, '#7a9fae');
  for (let x = 0; x < width; x += 80) tower(ctx, x, 74, 250 + roll(-52, 40), (TRIAL ? ['#6f9ccf', '#84add8', '#8fa2d6'] : ['#6f9bad', '#7ea7b2', '#86a3b8'])[x / 80 % 3], roll);
  // ---- the malls
  present(ctx, 60, 268, 226);
  box(ctx, 372, 268, 250, 202, '#8fb8a4'); box(ctx, 372, 250, 250, 32, CREAM); windows(ctx, 380, 298, 234, 62, 4, '#6f9c88', '#fff4d0'); windows(ctx, 380, 386, 234, 84, 3, '#6f9c88', '#fff0c2');
  words(ctx, 'JOY TO THE MALL', 497, 273, 20, '#4f8a72', { most: 220, weight: 950 });
  box(ctx, 1010, 240, 262, 230, '#d9a58c'); box(ctx, 1010, 240, 262, 13, CREAM);
  for (let n = 0; n < 12; n++) { const a = 1022 + n % 6 * 42, y = 268 + (n / 6 | 0) * 58; round(ctx, a, y, 30, 40, [15, 15, 3, 3], '#fff0c2', false); oval(ctx, a + 15, y + 44, 17, 5, '#8fb8a4'); } // (a house of twelve windows, the last ones first)
  windows(ctx, 1018, 392, 246, 78, 4, '#b98272', '#fff0c2');
  box(ctx, 1640, 282, 232, 188, '#b7a3cf'); box(ctx, 1640, 282, 232, 12, CREAM); windows(ctx, 1648, 308, 216, 58, 4, '#9684b4', '#fff4d0'); windows(ctx, 1648, 386, 216, 84, 3, '#9684b4', '#fff0c2');
  fade(ctx, 0, 468, width, 142, ...TRIAL ? ['#c3cbe8', '#93a3cf'] : ['#b9aeb0', '#8f8a98']);
  for (let x = 0; x < width; x += 96) round(ctx, x + 8, 556, 54, 6, 3, '#f3e9da', false);
  box(ctx, 0, 468, width, 9, '#e9ddd0');
  // ---- what stands in the street
  arches(ctx, width);
  tree(ctx, 818, 512, 322, roll);
  for (const [a, w, h, color, tie] of [[716, 52, 40, '#e88a8e', CREAM], [764, 38, 56, '#8fc7e6', '#fff0b0'], [858, 60, 36, '#f3cf7c', '#e88a8e'], [914, 40, 50, '#c5a5dd', CREAM]]) { round(ctx, a, 516 - h, w, h, 4, color, false); box(ctx, a + w / 2 - 4, 516 - h, 8, h, tie); box(ctx, a, 516 - h * .62, w, 7, tie); oval(ctx, a + w / 2 - 8, 514 - h, 8, 5, tie, false, .5); oval(ctx, a + w / 2 + 8, 514 - h, 8, 5, tie, false, -.5); }
  gingerbread(ctx, 1384, 158, 504);
  carousel(ctx, 1764, 516);
  bus(ctx, 404, 536);
  snowman(ctx, 1134, 548);
  for (const [x, h] of [[24, 128], [338, 118], [640, 122], [976, 126], [1310, 120], [1604, 126]]) tree(ctx, x, 512, h, roll, '#5aa588', '#6cb497');
  for (const [x, coat, bag, tall] of [[128, '#e6a0a0', '#f3d58a', 1], [166, '#8fbfd9', '#e88a8e', .72], [252, '#c9b0dc', '#9fd0b4', 1.02], [672, '#9fd0b4', '#e88a8e', 1], [1232, '#f0c080', '#8fbfd9', .74], [1262, '#d79aa8', '#f3d58a', 1.02], [1366, '#8fbfd9', '#f3d58a', .7], [1580, '#e6a0a0', '#c9b0dc', 1]]) shoppers(ctx, x, 540, coat, bag, tall);
  for (let n = 0; n < 150; n++) { const r = roll(1.4, 4.2); oval(ctx, roll(4, width - 4), roll(60, 560), r, r, '#ffffffb0'); } // (foam. Everybody pretends.)
  for (let x = -20; x < width; x += 64) oval(ctx, x + 40, 604, 44, roll(8, 15), '#f6fbff');
  wash(ctx, width, height, bleed, TRIAL ? { veil: 'rgba(223,236,255,.27)', floor: '#378978', edge: '#1f5a50' } : { veil: 'rgba(238,236,232,.42)', floor: '#7aa79a', edge: '#3f6b62' });
}

const props = {
  mount: '#3f8f6c',
  fan(ctx, w, y, h, time) { // (a present with a window, and a snowflake that turns in it)
    block(ctx, 0, y, w, h, RED, 7);
    box(ctx, 3, y + 6, w - 6, 5, GOLD); box(ctx, 3, y + h - 11, w - 6, 5, GOLD);
    const cx = w / 2, cy = y + h / 2, r = Math.min(w, h) / 2 - 6;
    ctx.lineWidth = 2.4; ctx.strokeStyle = PROP; oval(ctx, cx, cy, r, r, '#dff3ff', true);
    for (let n = 0; n < 6; n++) {
      const a = n * Math.PI / 3 + time * 2.2, x = Math.cos(a), z = Math.sin(a);
      stroke(ctx, [[cx, cy], [cx + x * (r - 4), cy + z * (r - 4)]], '#4a9fd6', 3);
      stroke(ctx, [[cx + Math.cos(a - .4) * r * .72, cy + Math.sin(a - .4) * r * .72], [cx + x * r * .48, cy + z * r * .48], [cx + Math.cos(a + .4) * r * .72, cy + Math.sin(a + .4) * r * .72]], '#4a9fd6', 2);
    }
    oval(ctx, cx, cy, 3.4, 3.4, '#fff');
  },
  lamp(ctx, w, y, h, time) { // (a bell that has been asked to ring quietly)
    oval(ctx, w / 2, y + h / 2, w * .6, h * .9, 'rgba(255,207,87,.25)');
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.6;
    shape(ctx, [[1.5, y + h - 7], [w * .1, y + h - 9, w * .16, y + 11], [w * .24, y + 1, w / 2, y + 1.5], [w * .76, y + 1, w * .84, y + 11], [w * .9, y + h - 9, w - 1.5, y + h - 7], [w - 1.5, y + h - 1.5], [1.5, y + h - 1.5]], GOLD);
    box(ctx, 4, y + h - 7.5, w - 8, 3.5, '#fff2bd'); stroke(ctx, [[w * .27, y + 15], [w * .3, y + 7, w * .42, y + 6]], '#fff2bd', 3);
    for (const s of [-1, 1]) oval(ctx, w / 2 + s * 8, y + 7, 8, 4.5, RED, true, s * -.3);
    oval(ctx, w / 2, y + 7, 4, 4, RED, true);
    oval(ctx, w / 2 + Math.sin(time * 5) * 4, y + h + 1, 4.5, 4.5, '#c98a2a', true);
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, GREEN, 6);
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#fff2bd'; round(ctx, 5, y + 5, w - 10, h - 10, 4, '#26795a');
    words(ctx, 'HO HO', w / 2, y + 21, 15.5, '#fff', { most: w - 16, weight: 950 }); words(ctx, 'HOT!', w / 2, y + 34, 12.5, GOLD, { most: w - 16, weight: 950 });
  },
  table(ctx, w, top, pole, base) { // (candy canes don't bend here)
    trestle(ctx, pole, base, '#fffaf0');
    for (let y = pole.y + 12; y < pole.y + pole.h - 6; y += 22) shape(ctx, [[pole.x + 2, y + 6], [pole.x + pole.w - 2, y - 3], [pole.x + pole.w - 2, y + 6], [pole.x + 2, y + 15]], RED, false);
    block(ctx, 0, top.y, w, top.h, GREEN, 4);
    box(ctx, 3, top.y + 2.5, w - 6, 3.5, '#fff');
    for (let n = 0; n < 6; n++) oval(ctx, 8 + n * (w - 16) / 5, top.y + 6, 4.6, 4, '#fff');
  },
  aunty: stander({ // (she has decorated the whole street, and now this pigeon)
    shirt: GREEN, pants: '#a8323d', hair: '#4b3240', skin: SKIN, handle: '#c98a56', stool: '#a86a3e', apron: '#fff0d4',
    chest(ctx, cx, y, w, unit) { star(ctx, cx, y + 23 * unit, 7, GOLD, false); oval(ctx, cx, y + 5 * unit, 4, 3 * unit, RED); },
    hat(ctx, cx, y, w, unit) { shape(ctx, [[cx - w * .44, y + 9 * unit], [cx - w * .3, y + unit, cx, y + 1.5], [cx + w * .4, y + 2, cx + w * .44, y + 9 * unit]], RED, false); round(ctx, cx - w * .47, y + 7 * unit, w * .94, 5 * unit, 2.5, '#fff', false); oval(ctx, cx + w * .36, y + 5 * unit, 4, 4 * unit, '#fff'); },
    tool(ctx, { x, y, w, h }, handle, unit, time) { block(ctx, x, y, w, h, '#fff2bd', 5); for (let n = 0; n < 4; n++) oval(ctx, x + 4 + n * (w - 8) / 3, y + h / 2 + (n % 2 ? 2 : -2), 2.4, 2.4, [RED, '#4a9fd6', GREEN, '#f0932b'][(n + Math.floor(time * 3)) % 4]); },
  }),
};
export const christmas = { width: TILE, paint, props };
