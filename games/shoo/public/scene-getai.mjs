// 🎤 Getai: an open-air concert between the blocks in August. A striped tent, far too much neon, a band, dancers with feathers,
// aunties and uncles who know every word, and a front row that is always left empty.
import { block, box, dice, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';
import { TRIAL } from './trial.mjs';

const PINK = '#ff4fa8', ROSE = '#ff9fd0', CYAN = '#3fd8ee', ICE = '#b8f4fb', YELLOW = '#ffe14d', CREAM = '#fff6d8', PLUM = '#4b1f7d', NIGHT = '#2c1259', VIOLET = '#8a4fd0';
const SKINS = ['#f4c49e', '#d99a68', '#a9714c', '#f8d6b4', '#8c5d40'];
const NEON = [PINK, CYAN, YELLOW];

/** A neon tube: a wide soft line and a thin bright one. */
function neon(ctx, points, color, width = 4) {
  stroke(ctx, points, `${color}44`, width * 3.4); stroke(ctx, points, color, width); stroke(ctx, points, '#ffffffcc', width * .3);
}
function flat(ctx, x, w, top, low, color, roll) { // (a block of flats; half of them listen from the window)
  box(ctx, x, top, w, low - top, color); box(ctx, x + w * .4, top - 14, w * .2, 14, color);
  for (let y = top + 14; y < low - 10; y += 23) {
    box(ctx, x, y + 14, w, 3, '#ffffff22');
    for (let a = x + 9; a < x + w - 12; a += 19) if (roll() < .62) box(ctx, a, y, 10, 11, roll() < .7 ? TRIAL ? '#d9b08f' : '#ffe39a' : TRIAL ? '#a79fd6' : ICE);
  }
}
function truss(ctx, x, top, low) {
  for (const a of [-8, 8]) stroke(ctx, [[x + a, top], [x + a, low]], '#cdb9f0', 3.4);
  const points = []; for (let y = top, n = 0; y <= low; y += 15, n++) points.push([x + (n % 2 ? 8 : -8), y]);
  stroke(ctx, points, '#a78fdc', 2);
}
/** A tent roof with stripes that all run to its point. */
function tent(ctx, x, w, peak, low, one, two) {
  const mid = x + w / 2, many = 14, side = low - 12;
  ctx.save();
  shape(ctx, [[x, side], [mid - w * .16, peak + (low - peak) * .62, mid, peak], [mid + w * .16, peak + (low - peak) * .62, x + w, side]], one, false); ctx.clip();
  for (let n = 1; n < many; n += 2) shape(ctx, [[mid, peak - 4], [x + n * w / many, low], [x + (n + 1) * w / many, low]], two, false);
  ctx.restore();
  for (let n = 0; n < many; n++) { const wide = w / many; round(ctx, x + n * wide, side - 2, wide, 26, [0, 0, wide / 2, wide / 2], n % 2 ? two : one, false); }
  box(ctx, x, side - 3, w, 5, YELLOW);
  for (let n = 0; n <= many; n++) { oval(ctx, x + n * w / many, side, 8, 8, '#fff6b855'); oval(ctx, x + n * w / many, side, 3.6, 3.6, CREAM); }
  stroke(ctx, [[mid, peak], [mid, peak - 26]], '#cdb9f0', 3); shape(ctx, [[mid, peak - 27], [mid + 26, peak - 20], [mid, peak - 11]], CYAN, false);
}
/** The front of a stage: an LED wall of little squares, making waves. */
function deck(ctx, x, w, y, h) {
  box(ctx, x - 8, y - 8, w + 16, 10, '#e9dcff');
  box(ctx, x, y, w, h, '#3a1a70');
  for (let a = 0; a * 15 < w - 12; a++) for (let b = 0; b * 14 < h - 14; b++) {
    const wave = Math.round(1.5 + 1.6 * Math.sin(a * .55 + b * .9)) % 3;
    box(ctx, x + 4 + a * 15, y + 5 + b * 14, 12, 11, [PINK, CYAN, YELLOW][Math.abs(wave)] + (b % 2 ? 'cc' : '88'));
  }
}
/** Somebody on the stage; `y` is where the feet are. */
function artist(ctx, x, y, s, { skin = SKINS[0], hair = '#3a2348', top = PINK, legs = PLUM, dress = false, left = [-19, -40], right = [19, -40], feathers = '', quiff = false }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (feathers) for (let n = 0; n < 11; n++) { // (like a peacock, but later at night)
    const a = -Math.PI + n * Math.PI / 10, far = 47;
    shape(ctx, [[0, -42], [Math.cos(a - .16) * far * .8, -44 + Math.sin(a - .16) * far * .8, Math.cos(a) * far, -44 + Math.sin(a) * far], [Math.cos(a + .16) * far * .8, -44 + Math.sin(a + .16) * far * .8, 0, -42]], n % 2 ? feathers : '#ffffff', false);
    oval(ctx, Math.cos(a) * far * .88, -44 + Math.sin(a) * far * .88, 4, 4, n % 2 ? YELLOW : feathers);
  }
  if (dress) { for (const a of [-5, 5]) stroke(ctx, [[a, -14], [a * 1.3, -2]], skin, 4.4); shape(ctx, [[-7, -46], [7, -46], [9, -32], [19, -12], [0, -7, -19, -12], [-9, -32]], top, false); }
  else { for (const a of [-1, 1]) stroke(ctx, [[a * 4, -22], [a * 7, -3]], legs, 7); round(ctx, -10, -47, 20, 28, 6, top, false); }
  for (const [a, b, c] of [[-1, 0, left], [1, 0, right]]) { stroke(ctx, [[a * 8, -43], [(a * 8 + c[0]) / 2 + a * 3, (-43 + c[1]) / 2 + 5, ...c]], dress ? skin : top, 5); oval(ctx, c[0], c[1], 3, 3, skin); }
  for (const [a, b] of [[-4, -38], [4, -34], [-2, -27], [6, -24]]) star(ctx, a, b, 2.6, '#fff', false, 4);
  oval(ctx, 0, -57, 10.5, 11, hair); if (quiff) oval(ctx, 3, -68, 9, 6, hair);
  oval(ctx, 0, -55, 8.5, 8.5, skin);
  if (!quiff) { shape(ctx, [[-10, -57], [-6, -69, 0, -68], [8, -69, 10, -57], [3, -63, -10, -57]], hair, false); }
  for (const a of [-3.4, 3.4]) oval(ctx, a, -55, 1.3, 1.6, '#3a2348');
  shape(ctx, [[-3.6, -51.500], [3.6, -51.500], [0, -46, -3.6, -51.500]], '#c03a6a', false);
  ctx.restore();
}
const mic = (ctx, x, y) => { stroke(ctx, [[x, y], [x, y - 44]], '#e9dcff', 2.4); oval(ctx, x, y - 46, 3.8, 4.8, '#e9dcff'); stroke(ctx, [[x - 8, y], [x + 8, y]], '#e9dcff', 3); };
function speakers(ctx, x, low, many) {
  for (let n = 0; n < many; n++) {
    const y = low - (n + 1) * 44; round(ctx, x - 24, y, 48, 42, 4, '#5b3a96', false);
    oval(ctx, x, y + 25, 14, 14, '#d9c8f8'); oval(ctx, x, y + 25, 9, 9, '#7a52bd'); oval(ctx, x, y + 25, 3.6, 3.6, n % 2 ? CYAN : ROSE); oval(ctx, x - 14, y + 7, 3, 3, '#d9c8f8'); oval(ctx, x + 14, y + 7, 3, 3, '#d9c8f8');
  }
}
/** The striped tent in the middle, with everything on it that needs a plug. */
function mainStage(ctx) {
  const mid = 930, low = 436;
  ctx.save(); ctx.beginPath(); ctx.rect(650, 180, 560, low - 180); ctx.fillStyle = PLUM; ctx.fill(); ctx.clip();
  for (let n = 0; n < 18; n++) { const a = -Math.PI + n * Math.PI / 18, b = a + Math.PI / 18; shape(ctx, [[mid, low], [mid + Math.cos(a) * 420, low + Math.sin(a) * 420], [mid + Math.cos(b) * 420, low + Math.sin(b) * 420]], n % 2 ? '#7b2f9f' : '#a83a9e', false); }
  ctx.restore();
  for (const [r, color] of [[212, PINK], [190, YELLOW], [168, CYAN]]) neon(ctx, [[mid - r, low], [mid - r, low - r * .72], [mid - r, low - r, mid, low - r], [mid + r, low - r, mid + r, low - r * .72], [mid + r, low]], color, 5);
  for (const s of [-1, 1]) for (let n = 0; n < 3; n++) { const x = mid + s * 246, y = 262 + n * 58; star(ctx, x, y, 25, `${NEON[n]}55`); star(ctx, x, y, 17, NEON[n]); star(ctx, x, y, 8, '#fff'); }
  words(ctx, 'GETAI', mid, 322, 62, YELLOW, { outline: '#c02b8c', weight: 950 });
  words(ctx, '♪  ALL THE OLD SONGS  ♪', mid, 347, 14, '#fff', { weight: 900 });
  truss(ctx, 640, 190, low); truss(ctx, 1220, 190, low);
  tent(ctx, 596, 668, 74, 200, PINK, '#ffe9f6');
  for (const [x, color, lean] of [[720, CYAN, 40], [830, ROSE, 24], [1030, YELLOW, -24], [1140, CYAN, -40]]) { shape(ctx, [[x - 6, 224], [x + 6, 224], [x + lean + 44, low], [x + lean - 44, low]], `${color}30`, false); round(ctx, x - 9, 210, 18, 15, 4, '#e9dcff', false); }
  for (const [x, color, skin, up] of [[706, CYAN, 1, -66], [790, YELLOW, 3, -58], [1070, YELLOW, 2, -58], [1154, CYAN, 0, -66]]) artist(ctx, x, low, 1.06, { feathers: color, dress: true, top: PINK, skin: SKINS[skin], left: [-24, up], right: [24, up] });
  mic(ctx, 893, low); mic(ctx, 967, low);
  artist(ctx, 878, low, 1.16, { top: '#fff2a8', legs: '#fff2a8', skin: SKINS[1], quiff: true, left: [-26, -58], right: [9, -46] }); // (he was famous in 1978)
  artist(ctx, 984, low, 1.12, { top: '#ff86c4', dress: true, skin: SKINS[3], hair: '#7a3f5c', left: [-10, -46], right: [26, -62] });
  deck(ctx, 612, 636, 440, 48);
}
/** The band, under a smaller roof. The drummer hasn't looked up since nine o'clock. */
function bandStand(ctx) {
  const low = 446;
  box(ctx, 292, 262, 258, low - 262, '#54298c');
  for (let n = 0; n < 12; n++) { const tall = 26 + 60 * Math.abs(Math.sin(n * 1.7 + .5)); for (let b = 0; b * 11 < tall; b++) box(ctx, 304 + n * 20, 366 - b * 11, 15, 8, b > 5 ? ROSE : b > 3 ? '#ffe98a' : '#7fe4f0'); } // (how loud)
  truss(ctx, 290, 250, low); truss(ctx, 552, 250, low);
  tent(ctx, 262, 318, 162, 262, '#5fd9ea', '#f4feff');
  artist(ctx, 334, low, .98, { top: YELLOW, skin: SKINS[4], left: [-10, -30], right: [14, -32] });
  round(ctx, 304, low - 34, 62, 11, 3, '#fff', false); for (let n = 0; n < 9; n++) box(ctx, 309 + n * 6, low - 33, 2.6, 6, '#6a4a9c'); stroke(ctx, [[312, low - 23], [358, low]], '#d9c8f8', 3); stroke(ctx, [[358, low - 23], [312, low]], '#d9c8f8', 3);
  artist(ctx, 422, low - 8, .98, { top: CYAN, skin: SKINS[0], left: [-24, -48], right: [22, -56] });
  for (const [x, y, r] of [[398, -22, 12], [446, -22, 12], [422, -16, 19]]) { oval(ctx, x, low + y, r, r, PINK); oval(ctx, x, low + y, r * .78, r * .78, '#fff'); } star(ctx, 422, low - 16, 9, YELLOW);
  for (const x of [384, 462]) { stroke(ctx, [[x, low], [x, low - 48]], '#d9c8f8', 2.4); oval(ctx, x, low - 49, 14, 3.4, '#ffe98a'); }
  artist(ctx, 512, low, 1, { top: '#ff86c4', skin: SKINS[2], quiff: true, left: [-22, -40], right: [10, -26] });
  ctx.save(); ctx.translate(510, low - 30); ctx.rotate(-.42); round(ctx, -34, -3, 34, 5, 2, '#fff', false); oval(ctx, 5, 0, 13, 10, YELLOW); oval(ctx, 15, 0, 10, 12, YELLOW); oval(ctx, 8, 0, 4, 4, '#a8622d'); ctx.restore();
  deck(ctx, 280, 284, 450, 38);
}
/** The big screen, for whoever sits behind the uncle with the big hair. */
function screen(ctx) {
  truss(ctx, 1322, 150, 488); truss(ctx, 1530, 150, 488);
  round(ctx, 1306, 168, 240, 176, 8, '#e9dcff', false); box(ctx, 1314, 176, 224, 160, '#1d8fb8');
  for (let n = 0; n < 8; n++) shape(ctx, [[1426, 280], [1314 + n * 32, 176], [1330 + n * 32, 176]], '#5fd0e6', false);
  oval(ctx, 1426, 246, 50, 52, '#5a2c62'); oval(ctx, 1387, 262, 20, 26, '#5a2c62'); oval(ctx, 1465, 262, 20, 26, '#5a2c62');
  oval(ctx, 1426, 256, 36, 38, SKINS[3]); shape(ctx, [[1390, 250], [1398, 216, 1430, 220], [1462, 218, 1463, 252], [1440, 232, 1390, 250]], '#5a2c62', false);
  for (const s of [-1, 1]) { stroke(ctx, [[1426 + s * 14 - 7, 254], [1426 + s * 14, 246, 1426 + s * 14 + 7, 254]], '#3a2348', 3); oval(ctx, 1426 + s * 23, 267, 6, 4, ROSE); star(ctx, 1426 + s * 37, 280, 7, YELLOW); }
  oval(ctx, 1426, 276, 9, 10, '#b52f62'); oval(ctx, 1426, 281, 6, 4, ROSE);
  star(ctx, 1455, 208, 14, PINK); star(ctx, 1455, 208, 6, '#fff');
  box(ctx, 1314, 304, 224, 32, '#3a1a70'); words(ctx, 'LA LA', 1392, 326, 19, YELLOW, { weight: 950 }); words(ctx, 'LA LAAA', 1470, 326, 19, '#fff', { weight: 950 }); oval(ctx, 1426, 303, 6, 6, '#fff');
  neon(ctx, [[1306, 356], [1546, 356]], PINK, 4);
  speakers(ctx, 1352, 488, 3); speakers(ctx, 1500, 488, 3);
  round(ctx, 1384, 396, 84, 60, 6, '#fff2fa', false); words(ctx, 'TONIGHT', 1426, 419, 15, '#c02b8c', { weight: 950 }); words(ctx, '8 till late', 1426, 434, 12, PLUM); words(ctx, '(sorry, Block 9)', 1426, 448, 9.5, '#7a52bd', { most: 76 }); for (const x of [1398, 1454]) box(ctx, x, 456, 4, 32, '#e9dcff');
}
function iceCream(ctx, x, y, s, one, two) {
  shape(ctx, [[x - 7 * s, y], [x + 7 * s, y], [x, y + 19 * s]], '#f2cf94', false); oval(ctx, x, y - 3 * s, 8 * s, 8 * s, one); if (two) oval(ctx, x, y - 14 * s, 6.6 * s, 6.6 * s, two);
}
/** Ice cream between two slices of bread: the longest queue of the evening. */
function cart(ctx) {
  const x = 1700, low = 540;
  stroke(ctx, [[x, 430], [x, 292]], '#fff', 5);
  for (let n = 0; n < 6; n++) shape(ctx, [[x, 268], [x - 102 + n * 34, 330], [x - 102 + (n + 1) * 34, 330]], n % 2 ? '#fff' : PINK, false);
  for (let n = 0; n < 6; n++) oval(ctx, x - 85 + n * 34, 330, 17, 9, n % 2 ? '#fff' : PINK);
  oval(ctx, x, 266, 6, 6, YELLOW);
  artist(ctx, x + 4, 474, 1.3, { top: '#ffffff', skin: SKINS[1], left: [-30, -42], right: [26, -34] }); iceCream(ctx, x - 36, 410, 1, ROSE, ICE);
  round(ctx, x - 78, 436, 148, 78, 10, '#7fe4f0', false); round(ctx, x - 84, 428, 160, 14, 6, '#fff', false); round(ctx, x - 66, 452, 124, 46, 6, CREAM, false);
  words(ctx, 'ICE CREAM', x - 4, 472, 17, '#d0368f', { weight: 950, most: 112 }); words(ctx, 'bread or wafer?', x - 4, 488, 11, PLUM, { most: 112 });
  for (const a of [-48, 42]) { oval(ctx, x + a, low - 18, 24, 24, '#fff'); oval(ctx, x + a, low - 18, 18, 18, '#7a52bd'); for (let n = 0; n < 4; n++) { const b = n * Math.PI / 4; stroke(ctx, [[x + a - Math.cos(b) * 17, low - 18 - Math.sin(b) * 17], [x + a + Math.cos(b) * 17, low - 18 + Math.sin(b) * 17]], '#fff', 1.8); } oval(ctx, x + a, low - 18, 5, 5, YELLOW); }
  for (const [a, y, s, top, skin, one, two] of [[1580, 566, 1.02, CYAN, 0, YELLOW, ROSE], [1622, 580, 1.14, YELLOW, 2, ROSE], [1806, 572, 1.1, '#ff86c4', 4, ICE, YELLOW]]) { artist(ctx, a, y, s, { top, dress: a !== 1622, skin: SKINS[skin], left: [-16, -30], right: [20, -48] }); iceCream(ctx, a + 21 * s, y - 60 * s, 1, one, two); }
}
/** Where a hundred costumes and one mirror live. */
function wardrobe(ctx) {
  tent(ctx, 34, 212, 196, 292, YELLOW, '#ff9fd0');
  box(ctx, 48, 300, 184, 188, '#fff0c8'); for (let n = 0; n < 9; n++) box(ctx, 56 + n * 20, 306, 9, 182, '#ffdf9c');
  shape(ctx, [[96, 488], [96, 330], [184, 330], [184, 488]], PLUM, false); shape(ctx, [[96, 330], [122, 330], [124, 410, 100, 488], [88, 488]], PINK, false); shape(ctx, [[184, 330], [158, 330], [156, 410, 180, 488], [192, 488]], PINK, false);
  round(ctx, 84, 303, 112, 22, 5, PINK, false); words(ctx, 'STARS ONLY', 140, 319, 14, '#fff', { weight: 950, most: 100 });
  artist(ctx, 140, 486, 1.24, { top: '#fff2a8', dress: true, skin: SKINS[4], left: [-15, -40], right: [13, -62] }); for (let n = 0; n < 5; n++) oval(ctx, 128 + n * 6, 402 - (n % 2) * 4, 4.8, 4.8, ROSE); // (curlers, five minutes to go)
  stroke(ctx, [[206, 488], [206, 398], [270, 398], [270, 488]], '#e9dcff', 4);
  for (let n = 0; n < 4; n++) { const x = 216 + n * 15; shape(ctx, [[x - 6, 402], [x + 6, 402], [x + 11, 452 + n % 2 * 8], [x - 11, 452 + n % 2 * 8]], [CYAN, PINK, YELLOW, '#fff'][n], false); star(ctx, x, 428, 4, '#fff', false, 4); }
}
function chair(ctx, x, y, s) { // (from behind)
  for (const a of [-12, 12]) stroke(ctx, [[x + a * s, y], [x + a * 1.25 * s, y + 30 * s]], '#d9486f', 4 * s);
  round(ctx, x - 16 * s, y - 28 * s, 32 * s, 32 * s, 7 * s, '#f0587c', false);
  for (const a of [-8, 0, 8]) round(ctx, x + a * s - 1.6 * s, y - 21 * s, 3.2 * s, 17 * s, 1.5 * s, '#b83f74', false);
  box(ctx, x - 14 * s, y + 3 * s, 28 * s, 5 * s, '#ff86a0');
}
/** Somebody in the audience, from behind. */
function fan(ctx, x, y, s, roll) {
  const skin = SKINS[Math.floor(roll(0, 5))], shirt = ['#6fc9dd', '#f7d774', '#f6a3cd', '#a98be0', '#9be0c4', '#fff0dc'][Math.floor(roll(0, 6))], hair = ['#4a3260', '#cfc4e6', '#5c3b5e', '#7a5a86', '#efe8fb'][Math.floor(roll(0, 5))], kind = roll();
  if (kind < .4) { for (const a of [-1, 1]) { stroke(ctx, [[x + a * 13 * s, y - 14 * s], [x + a * 27 * s, y - 26 * s, x + a * 21 * s, y - 46 * s]], skin, 5.4 * s); oval(ctx, x + a * 20 * s, y - 50 * s, 4.4 * s, 5.6 * s, skin, false, a * -.4); stroke(ctx, [[x + a * 12 * s, y - 58 * s], [x + a * 9 * s, y - 63 * s]], '#fff6d8', 2 * s); } } // (clap clap)
  else if (kind < .75) { const a = roll() < .5 ? -1 : 1; stroke(ctx, [[x + a * 13 * s, y - 12 * s], [x + a * 26 * s, y - 16 * s, x + a * 25 * s, y - 34 * s]], skin, 5.4 * s); stroke(ctx, [[x + a * 25 * s, y - 30 * s], [x + a * 26 * s, y - 44 * s]], '#f2cf94', 3 * s); oval(ctx, x + a * 27 * s, y - 52 * s, 12 * s, 12 * s, NEON[Math.floor(roll(0, 3))]); oval(ctx, x + a * 27 * s, y - 52 * s, 6 * s, 6 * s, '#fff'); } // (a paper fan)
  round(ctx, x - 17 * s, y - 24 * s, 34 * s, 34 * s, 12 * s, shirt, false);
  box(ctx, x - 4 * s, y - 28 * s, 8 * s, 8 * s, skin); oval(ctx, x, y - 38 * s, 12 * s, 13 * s, hair);
  const style = roll();
  if (style < .3) for (let n = 0; n < 7; n++) oval(ctx, x + Math.cos(n * .9) * 9 * s, y - 39 * s + Math.sin(n * .9) * 10 * s, 6 * s, 6 * s, hair); // (a perm)
  else if (style < .5) oval(ctx, x, y - 52 * s, 6.500 * s, 6 * s, hair); else if (style < .66) oval(ctx, x + 1 * s, y - 47 * s, 5 * s, 3.4 * s, skin); // (a bald spot)
}
function seats(ctx, roll) {
  box(ctx, 44, 537, 1500, 7, '#ffffff30');
  for (let x = 64; x < 1530; x += 44) chair(ctx, x, 513, .86); // (the front row stays empty, that's how it's done)
  for (let x = 46; x < 1530; x += 53) { if (roll() < .94) fan(ctx, x, 588, .9, roll); chair(ctx, x, 592, .98); }
}
function paint(ctx, width, height, bleed) {
  const roll = dice(808);
  fade(ctx, 0, -bleed, width, bleed + 470, '#1f0d52', '#45197c', '#8d3292', '#ee79ab');
  for (let n = 0; n < 70; n++) oval(ctx, roll(0, width), roll(-bleed, 190), 1.4, 1.4, '#ffe9fb');
  for (const [x, lean, color] of [[270, -150, CYAN], [590, 90, ROSE], [1268, -70, ROSE], [1560, 130, CYAN], [1860, -60, YELLOW]]) shape(ctx, [[x - 5, 460], [x + lean - 42, -bleed], [x + lean + 42, -bleed], [x + 5, 460]], `${color}22`, false);
  for (const [x, w, top] of [[-60, 150, 214], [100, 120, 150], [236, 130, 226], [380, 110, 120], [506, 124, 190], [1240, 120, 140], [1376, 130, 96], [1520, 110, 206], [1650, 130, 158], [1800, 60, 236], [1860, 150, 214]]) flat(ctx, x, w, top, 480, x % 4 ? '#6a3a9e' : '#7a45aa', roll);
  for (let n = 0; n < 24; n++) oval(ctx, 40 + n * 80, 482, 54, 28 + n % 3 * 8, n % 2 ? '#5f4aa6' : '#54409a'); // (bushes)
  fade(ctx, 0, 484, width, 126, '#a05ab8', '#7a3f9c');
  for (let n = 0; n < 26; n++) oval(ctx, roll(60, width - 60), roll(500, 596), roll(30, 60), 6, [`${PINK}40`, `${CYAN}40`, `${YELLOW}38`][n % 3]); // (neon on the ground)
  wardrobe(ctx); bandStand(ctx); mainStage(ctx); screen(ctx); speakers(ctx, 590, 488, 2); speakers(ctx, 1272, 488, 2);
  for (let n = 0; n < 8; n++) { // (bulbs, over everything)
    const x = n * 240; stroke(ctx, [[x, 62], [x + 120, 118, x + 240, 62]], '#c9b2f2', 2);
    for (let k = 0; k < 8; k++) { const t = (k + .5) / 8, a = x + 240 * t, b = 66 + 112 * t * (1 - t); oval(ctx, a, b + 5, 9, 9, `${NEON[k % 3]}44`); oval(ctx, a, b + 5, 4.6, 5.6, [ROSE, ICE, CREAM][k % 3]); }
  }
  cart(ctx); seats(ctx, roll);
  for (const [x, y, s, top, skin] of [[1870, 590, 1.2, YELLOW, 1]]) artist(ctx, x, y, s, { top, skin: SKINS[skin], left: [-24, -62], right: [24, -62] }); // (dancing in the aisle)
  for (const [x, y, s] of [[262, 236, 1], [598, 292, 1.2], [1282, 250, 1.1], [1588, 226, 1], [1800, 210, 1.2], [1880, 356, .9]]) { oval(ctx, x, y, 7 * s, 5.4 * s, ICE, false, -.4); stroke(ctx, [[x + 6 * s, y - 2], [x + 6 * s, y - 27 * s], [x + 16 * s, y - 25 * s, x + 16 * s, y - 14 * s]], ICE, 3); }
  wash(ctx, width, height, bleed, { veil: 'rgba(214,180,240,.34)', floor: '#5b2c80', edge: '#34154f' });
}

const singer = stander({ // (one more! she knows four hundred songs)
  shirt: '#f0368f', pants: '#b01f74', hair: '#5a2c62', skin: '#f2bd92', handle: '#f2bd92', stool: '#3cc4dc',
  chest(ctx, cx, y, w, unit) { // (sequins, sewn on by hand)
    for (let row = 0; row < 5; row++) for (let n = 0; n < 5; n++) box(ctx, cx + (n - 2 + (row % 2 ? .5 : 0)) * w * .16 - 1.4, y + (6 + row * 5.6) * unit, 2.8, 2.8, ['#ffe14d', '#ffffff', '#ff9fd0'][(n + row * 2) % 3]);
    box(ctx, cx - w / 2 + 3, y + 34 * unit, w - 6, 2.5 * unit, YELLOW);
  },
  hat(ctx, cx, y, w, unit) {
    star(ctx, cx + w * .28, y + 6 * unit, 6 * unit, YELLOW);
    for (const s of [-1, 1]) oval(ctx, cx + s * (w / 2 - 3.6), y + 23 * unit, 2.4, 3 * unit, CYAN);
  },
  tool(ctx, { x, y, w, h }) { // (the microphone)
    block(ctx, x, y, w, h, '#d9e2f5', 8);
    for (const a of [.35, .55, .75]) box(ctx, x + w * a - .7, y + 3.5, 1.4, h - 7, '#7d8fb8');
    box(ctx, x + 3, y + h / 2 - .7, w - 6, 1.4, '#7d8fb8'); box(ctx, x + w - 4.5, y + 3, 2.5, h - 6, YELLOW);
  },
});
const props = {
  mount: '#d9c8f8',
  fan(ctx, w, y, h, time) { // (a mirror ball that turns, in its frame)
    const cx = w / 2, cy = y + h / 2, r = h / 2 - 6.500;
    block(ctx, 0, y, w, h, PINK, 9); round(ctx, 6, y + 6, w - 12, h - 12, 5, NIGHT, false);
    for (const s of [-1, 1]) for (let n = 0; n < 3; n++) { const t = (time * .5 + n / 3) % 1; star(ctx, cx + s * (r + 3 + n % 2 * 6), cy - r + 4 + t * (r * 2 - 8), 3.8, NEON[(n + (s > 0 ? 1 : 0)) % 3], false, 4); }
    oval(ctx, cx, cy, r + 1, r + 1, '#7d8fd8');
    for (let row = -2; row <= 2; row++) {
      const half = Math.sqrt(1 - (row * .4) ** 2) * r;
      for (let n = 0; n < 6; n++) { const a = (((n / 6 + time * .22) % 1) - .5) * Math.PI, wide = Math.cos(a) * r * .42; box(ctx, cx + Math.sin(a) * half * .94 - wide / 2, cy + row * r * .37 - r * .15, wide, r * .3, [ICE, '#ffffff', ROSE, CREAM][(n + row + 6) % 4]); }
    }
    star(ctx, cx - r * .4, cy - r * .42, 6, '#fff', false, 4);
    for (let n = 0; n < 6; n++) box(ctx, w * (.17 + n * .126), y + 2.8, 3.4, 2.4, CREAM);
  },
  lamp(ctx, w, y, h, time) { // (a spotlight, looking for the star)
    const sway = Math.sin(time * 2) * 6;
    shape(ctx, [[w * .2, y + h - 2], [w * .8, y + h - 2], [w * .98 + sway, y + h + 40], [w * .02 + sway, y + h + 40]], '#fff3a033', false);
    block(ctx, 0, y, w, h, '#18a9c6', 8);
    box(ctx, 7, y + 5, w - 14, 3, ICE);
    for (let n = 0; n < 4; n++) for (const s of [0, 1]) box(ctx, s ? w - 9 - n * 4 : 7 + n * 4, y + 11, 2, h - 17, NIGHT);
    round(ctx, w * .27, y + 9, w * .46, h - 12, 7, PROP, false); round(ctx, w * .27 + 2.4, y + 11, w * .46 - 4.8, h - 16, 5.500, YELLOW, false); round(ctx, w * .36, y + 13, w * .28, h - 20, 4, '#fffce0', false);
  },
  sign(ctx, w, y, h, time) {
    block(ctx, 0, y, w, h, PINK, 7); round(ctx, 6.500, y + 6.500, w - 13, h - 13, 3, NIGHT, false);
    const many = Math.round(w / 9), on = Math.floor(time * 4);
    for (let n = 0; n < many; n++) for (const [b, odd] of [[y + 4.500, 0], [y + h - 4.500, 1]]) oval(ctx, 7 + n * (w - 14) / (many - 1), b, 1.5, 1.5, (n + odd + on) % 2 ? '#fff' : YELLOW);
    words(ctx, 'ENCORE!', w / 2, y + 22, 14, YELLOW, { most: w - 17, weight: 950 }); words(ctx, 'last song x 5', w / 2, y + 32, 8.5, ICE, { most: w - 18, weight: 850 });
  },
  table(ctx, w, top, pole, base, time) { // (a loudspeaker, lying down on the job)
    trestle(ctx, pole, base, YELLOW);
    block(ctx, 0, top.y, w, top.h, '#5b2fae', 4); box(ctx, 3, top.y + 2.500, w - 6, 2.400, CYAN);
    const thump = 1 + .12 * Math.sin(time * 9), y = top.y + top.h * .6;
    for (const a of [.18, .5, .82]) { oval(ctx, w * a, y, 9, 4.800, '#efe6ff'); oval(ctx, w * a, y, 6.200 * thump, 3.200 * thump, NIGHT); oval(ctx, w * a, y, 2.400, 1.400, PINK); }
    for (const a of [.34, .66]) box(ctx, w * a - 1, top.y + 7, 2, 6, YELLOW);
    if (pole.h > 40) for (const b of [12, 20]) box(ctx, pole.x + 2.500, pole.y + b, pole.w - 5, 4, PINK);
  },
  aunty(ctx, object, time) {
    singer(ctx, object, time);
    const stool = object.parts[5]; // (she stands on the monitor; the sound man has stopped asking)
    if (!stool || stool.h < 24) return;
    box(ctx, stool.x + 2.5, stool.y + 2.5, stool.w - 5, 4, YELLOW);
    if (stool.h < 50) return;
    const cx = stool.x + stool.w / 2, thump = 1 + .08 * Math.sin(time * 9);
    for (const [b, r] of [[21, 6], [42, 11]]) { oval(ctx, cx, stool.y + b, r + 2, r + 2, '#e6fbff'); oval(ctx, cx, stool.y + b, r * thump, r * thump, NIGHT); oval(ctx, cx, stool.y + b, r * .35, r * .35, PINK); }
  },
};
export const getai = { width: TILE, paint, props };
