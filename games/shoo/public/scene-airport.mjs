// ✈️ The airport: a white hall full of daylight, a waterfall in an indoor garden, check-in rows and a flip-letter board, planes
// behind the glass, suitcases up to the ceiling, neck pillows through the air, a beagle at work, and luggage that bites.
import { block, box, dice, eye, fade, oval, pile, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const TURQ = '#19b5b0', DEEP = '#0c7f86', MINT = '#c9f1ea', SUN = '#ffc83d', PINK = '#ff7d8f', WOOD = '#c98a55', BOARD = '#20343f';
const CASES = ['#ff8a78', '#35bdb6', '#ffcb4d', '#a58be0', '#6fb8ee', '#8fce7a'];

/** A plane seen from the side, nose to the right (or to the left), standing on `low`. */
function plane(ctx, x, low, size, color, dir = 1) {
  ctx.save(); ctx.translate(x, low); ctx.scale(size * dir, size);
  for (const a of [-34, -20, 88]) { box(ctx, a - 1.5, -20, 3, 14, '#7c8f9b'); oval(ctx, a, -6, 6, 6, '#43535e'); }
  shape(ctx, [[-128, -56], [-158, -112], [-132, -112], [-92, -62]], color, false);
  shape(ctx, [[-138, -54], [-92, -64], [96, -64], [134, -62, 142, -42], [134, -22, 96, -20], [-60, -20], [-100, -26, -138, -54]], '#ffffff', false);
  shape(ctx, [[-124, -46], [138, -46], [142, -42], [140, -36], [-108, -36]], color, false);
  for (let a = -88; a < 100; a += 13) round(ctx, a, -57, 7, 8, 3, '#6fa9c4', false);
  shape(ctx, [[110, -60], [122, -59, 130, -51], [112, -51]], '#43697f', false);
  shape(ctx, [[-8, -34], [34, -34], [-32, -4], [-56, -4]], '#c5d6de', false);
  round(ctx, -14, -20, 38, 15, 7, color, false); oval(ctx, 23, -12.5, 4, 7, '#43535e');
  ctx.restore();
}
function palm(ctx, x, low, tall, size) {
  stroke(ctx, [[x, low], [x + 5 * size, low - tall / 2, x, low - tall]], '#a87f56', 6 * size);
  for (const [a, b] of [[-38, 10], [-32, -14], [-12, -30], [14, -30], [34, -12], [38, 12]]) {
    shape(ctx, [[x, low - tall], [x + a * .4 * size, low - tall + (b - 18) * size, x + a * size, low - tall + b * size], [x + a * .5 * size, low - tall + (b - 4) * size, x, low - tall + 5 * size]], a % 4 ? '#3faa75' : '#5cc088', false);
  }
}
/** Somebody in the queue, and what they're pulling. */
function traveller(ctx, x, low, size, roll) {
  const shirt = CASES[Math.floor(roll(0, 6))], hair = ['#4a3a40', '#6d5040', '#94909a'][Math.floor(roll(0, 3))];
  round(ctx, x - 7 * size, low - 24 * size, 6 * size, 24 * size, 2, '#48606e', false); round(ctx, x + size, low - 24 * size, 6 * size, 24 * size, 2, '#48606e', false);
  round(ctx, x - 10 * size, low - 53 * size, 20 * size, 33 * size, 6 * size, shirt, false);
  oval(ctx, x, low - 63 * size, 9 * size, 10 * size, hair); oval(ctx, x + 2 * size, low - 61 * size, 6.5 * size, 7.5 * size, ['#eab389', '#c98a5e', '#f6cba2'][Math.floor(roll(0, 3))]);
  const color = CASES[Math.floor(roll(0, 6))];
  stroke(ctx, [[x - 8 * size, low - 34 * size], [x - 19 * size, low - 28 * size]], '#7c8f9b', 2);
  round(ctx, x - 32 * size, low - 29 * size, 19 * size, 27 * size, 4 * size, color, false); box(ctx, x - 29 * size, low - 20 * size, 13 * size, 2 * size, '#ffffff99');
}
/** The big board: made-up places, letter by letter. */
function departures(ctx, x, y) {
  for (const a of [34, 286]) box(ctx, x + a, 60, 5, y - 60, '#aebfc8');
  round(ctx, x, y, 325, 132, 8, BOARD, false); box(ctx, x, y + 26, 325, 3, TURQ);
  words(ctx, 'DEPARTURES', x + 14, y + 19, 15, '#fff', { align: 'left', weight: 900 });
  const rows = [['08:15', 'TOAST CITY', 'B4'], ['08:40', 'KAYA ISLAND', 'B5'], ['09:05', 'MY AUNTY’S', 'A1'], ['LATE!', 'HOME', '??']];
  rows.forEach(([when, where, gate], row) => {
    const at = y + 36 + row * 23;
    const cells = (text, from, many, color) => {
      for (let n = 0; n < many; n++) {
        round(ctx, from + n * 16, at, 14.5, 19, 2, '#3a525f', false);
        box(ctx, from + n * 16, at + 9, 14.5, 1, BOARD);
        if (text[n]) words(ctx, text[n], from + 7.2 + n * 16, at + 14.5, 14, color, { weight: 850 });
      }
    };
    cells(when, x + 10, 5, SUN); cells(where, x + 98, 11, '#fff'); cells(gate, x + 283, 2, MINT);
  });
}
function checkIn(ctx, x, letter, turn, roll) {
  box(ctx, x + 20, 214, 5, 200, '#c0ced5'); box(ctx, x + 235, 214, 5, 200, '#c0ced5');
  round(ctx, x, 196, 260, 38, 6, TURQ, false); round(ctx, x + 8, 201, 28, 28, 5, SUN, false);
  words(ctx, letter, x + 22, 223, 22, BOARD, { weight: 950 }); words(ctx, 'CHECK-IN', x + 145, 222, 20, '#fff', { weight: 900 });
  box(ctx, x + 6, 262, 248, 122, '#e3f3f1');
  for (let n = 0; n < 3; n++) {
    const at = x + 8 + n * 84;
    round(ctx, at + 14, 274, 52, 30, 3, BOARD, false); words(ctx, ['PIGEON AIR', 'PIGEON AIR', 'CLOSED LAH'][(n + turn) % 3], at + 40, 293, 9.5, n === 1 ? SUN : MINT, { most: 46 });
    oval(ctx, at + 40, 350, 10, 11, '#4a3a40'); oval(ctx, at + 40, 353, 7.5, 8, '#eab389'); round(ctx, at + 25, 364, 30, 40, 8, DEEP, false); shape(ctx, [[at + 36, 366], [at + 44, 366], [at + 40, 374]], SUN, false);
    round(ctx, at, 392, 74, 84, 4, '#fff', false); box(ctx, at, 392, 74, 8, WOOD); box(ctx, at, 456, 74, 20, '#d3e0e4');
    round(ctx, at + 45, 372, 24, 18, 3, '#607784', false);
  }
  for (let n = 0; n < 4; n++) traveller(ctx, x + 44 + n * 62 + roll(-6, 6), 506, 1.05, roll);
}
/** The indoor garden: a glass dome, green terraces, and the rain that falls out of its roof. */
function garden(ctx, roll) {
  shape(ctx, [[630, 484], [630, 170, 900, 128], [1170, 170, 1170, 484]], '#d7f4ea', false);
  for (let n = 0; n < 5; n++) stroke(ctx, [[640 + n * 30, 482], [660 + n * 46, 178, 900, 128], [1140 - n * 46, 178, 1160 - n * 30, 482]], '#ffffff', 3);
  for (let row = 0; row < 4; row++) for (let n = 0; n < 15; n++) {
    const y = 336 + row * 40, from = 716 - row * 22, x = from + n * (1800 - 2 * from) / 14;
    if (Math.abs(x - 900) < 58) continue;
    oval(ctx, x, y + roll(-6, 6), roll(17, 28), roll(14, 22), ['#4fb583', '#6cc78e', '#3a9f76', '#8bd49a'][Math.floor(roll(0, 4))]);
    if (roll() < .35) oval(ctx, x + roll(-10, 10), y - 8, 4, 4, [PINK, SUN, '#fff'][Math.floor(roll(0, 3))]);
  }
  for (const [x, tall, size] of [[688, 128, 1.1], [762, 176, 1.05], [1042, 170, 1.1], [1118, 120, 1]]) palm(ctx, x, 482, tall, size);
  oval(ctx, 900, 136, 74, 15, '#ffffff'); oval(ctx, 900, 138, 58, 9, '#7fd3ec');
  shape(ctx, [[846, 138], [954, 138], [942, 250, 948, 470], [852, 470], [858, 250, 846, 138]], '#a5e6f2', false);
  for (let n = 0; n < 13; n++) box(ctx, 854 + n * 7.3, 142 + roll(0, 40), 3, 300 + roll(-60, 26), n % 3 ? '#ffffffb0' : '#5cc9de');
  oval(ctx, 900, 474, 122, 17, '#59c8d8'); oval(ctx, 900, 468, 78, 10, '#e9fbfd');
  for (let n = 0; n < 15; n++) oval(ctx, 836 + n * 9.2, 462 - roll(0, 16), roll(6, 13), roll(5, 10), '#ffffffb8');
}
function paint(ctx, width, height, bleed) {
  const roll = dice(161);
  fade(ctx, 0, -bleed, width, bleed + 130, '#dcecee', '#f3fafa', '#ffffff');
  for (let x = 0; x < width; x += 120) { // (the roof: white petals with the sky between them)
    shape(ctx, [[x + 8, 92], [x + 60, 18, x + 112, 92], [x + 60, 66, x + 8, 92]], '#9bdcec', false);
    for (let y = 0; y > -bleed - 60; y -= 92) shape(ctx, [[x + 60, y - 72], [x + 104, y - 32, x + 60, y + 6], [x + 16, y - 32, x + 60, y - 72]], '#b4e4ef', false);
    stroke(ctx, [[x, 112], [x + 60, 8, x + 120, 112]], '#ccdde2', 4);
  }
  // ---- the glass, with the runway behind it
  fade(ctx, 0, 112, width, 260, '#7fd3ec', '#b9e9f3', '#e8f9f7');
  for (const [x, y, size] of [[90, 176, 1], [560, 150, .8], [1290, 168, 1.1], [1700, 150, .9]]) {
    for (const [a, b, r] of [[-34, 4, 20], [-8, -7, 28], [26, 1, 24]]) oval(ctx, x + a * size, y + b * size, r * size, r * .66 * size, '#ffffffd9');
  }
  box(ctx, 0, 352, width, 34, '#a9d49a'); box(ctx, 0, 382, width, 98, '#b6c6cd');
  for (let x = 20; x < width; x += 74) box(ctx, x, 432, 40, 4, '#ffffff');
  box(ctx, 1238, 226, 18, 132, '#eef5f6'); shape(ctx, [[1222, 226], [1214, 198], [1280, 198], [1272, 226]], DEEP, false); round(ctx, 1210, 190, 74, 9, 3, '#eef5f6', false); // (the control tower)
  plane(ctx, 1440, 424, 1.15, PINK); plane(ctx, 1772, 418, .95, '#8a78d8', -1);
  ctx.save(); ctx.translate(1720, 250); ctx.rotate(-.28); plane(ctx, 0, 0, .52, TURQ); ctx.restore(); // (off it goes)
  for (let x = 0; x < width; x += 96) { box(ctx, x, 112, 6, 370, '#f8fcfc'); box(ctx, x + 6, 112, 2, 370, '#c4dade'); }
  box(ctx, 0, 300, width, 4, '#f2f9f9'); box(ctx, 0, 108, width, 10, '#ffffff'); box(ctx, 0, 118, width, 3, '#bcd2d7');
  checkIn(ctx, 24, 'A', 2, roll); checkIn(ctx, 330, 'B', 0, roll);
  garden(ctx, roll);
  // ---- the board, and the baggage belt
  departures(ctx, 1290, 128);
  round(ctx, 1204, 446, 690, 40, 18, '#7c93a0', false); round(ctx, 1210, 440, 678, 22, 11, '#48606e', false);
  for (let x = 1226; x < 1880; x += 22) box(ctx, x, 442, 2, 18, '#6d8592');
  for (let n = 0; n < 9; n++) {
    const x = 1230 + n * 72 + roll(-8, 8), w = roll(36, 52), h = roll(24, 42), color = CASES[n % 6];
    round(ctx, x + w / 2 - 8, 446 - h, 16, 10, 3, '#48606e', false); round(ctx, x, 451 - h, w, h, 6, color, false);
    box(ctx, x + 7, 453 - h, 3, h - 4, '#ffffff88'); box(ctx, x + w - 10, 453 - h, 3, h - 4, '#ffffff88');
  }
  // ---- warm carpet, with a leaf pattern
  fade(ctx, 0, 482, width, 126, '#d9a067', '#c07a45');
  for (let row = 0, y = 498; row < 4; row++, y += 26 + row * 3) for (let x = row % 2 * 40 - 20; x < width; x += 80) {
    const r = 18 + row * 4;
    shape(ctx, [[x - r * 1.6, y], [x, y - r * 1.05, x + r * 1.6, y], [x, y + r * 1.05, x - r * 1.6, y]], row % 2 ? '#e6b67e' : '#bb7547', false);
    stroke(ctx, [[x - r * 1.2, y], [x + r * 1.2, y]], row % 2 ? '#c98a55' : '#d39a66', 1.6);
  }
  wash(ctx, width, height, bleed, { veil: 'rgba(246,253,252,.4)', floor: '#c4895a', edge: '#7a4a30' });
}

/** A neck pillow. Soft, but still. */
const missile = (ctx, x, y, angle, lingering, size = 9) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle * .6); ctx.scale(size / 11, size / 11);
  if (lingering) oval(ctx, 0, 0, 18, 17, '#ffffffcc');
  const bend = [[-7, 8], [-15, -9, 0, -8.5], [15, -9, 7, 8]];
  stroke(ctx, bend, lingering ? '#be1431' : PROP, 13.5); stroke(ctx, bend, '#a77be8', 9.5);
  stroke(ctx, [[-8.5, 1], [-10, -8, -1, -9.5]], '#e3d0ff', 2.6);
  for (const a of [-7, 7]) oval(ctx, a, 7, 2, 2, SUN);
  ctx.restore();
};
/** A small plane from above, for stickers and signs. */
function tinyPlane(ctx, x, y, r, color, turn = .6) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(r / 10, r / 10);
  shape(ctx, [[0, -10], [2.5, -6], [2.5, -2], [10, 3], [10, 5.5], [2.5, 3], [2, 7], [4.5, 9], [4.5, 10], [-4.5, 10], [-4.5, 9], [-2, 7], [-2.5, 3], [-10, 5.5], [-10, 3], [-2.5, -2], [-2.5, -6]], color, false);
  ctx.restore();
}
/** One suitcase; `n` gives it its colour and its stickers. */
function suitcase(ctx, x, y, w, h, n) {
  const cx = x + w / 2;
  block(ctx, x, y, w, h, CASES[n % 6], 7);
  for (let a = x + 13; a < x + w - 8; a += 9) box(ctx, a, y + 4, 1.8, h - 8, '#0000001c'); // (ribs)
  box(ctx, x + 6, y + 4, w - 12, 2.4, '#ffffff90');
  if (h < 17) return;
  round(ctx, cx - 9, y + 5, 18, 5, 2, PROP, false); round(ctx, cx - 6, y + 6.5, 12, 2, 1, '#fff', false);
  const r = Math.min(9, h * .25), sy = y + h * .6, left = x + w * .26, right = x + w * .74;
  if (n % 3 === 0) {
    oval(ctx, left, sy, r, r, '#fff'); tinyPlane(ctx, left, sy, r * .75, DEEP);
    round(ctx, right - r, sy - r * .6, r * 2, r * 1.3, 2, SUN, false); words(ctx, 'COO', right, sy + r * .4, r, DEEP, { most: r * 1.8, weight: 950 });
  } else if (n % 3 === 1) {
    round(ctx, left - r, sy - r * .8, r * 2, r * 1.6, 2, '#fff', false); // (a fish)
    oval(ctx, left - 1, sy, r * .55, r * .38, '#ff8a3c'); shape(ctx, [[left + r * .2, sy], [left + r * .8, sy - r * .45], [left + r * .8, sy + r * .45]], '#ff8a3c', false);
    oval(ctx, right, sy, r, r, MINT); eye(ctx, right - 3, sy - 1, 1.3); eye(ctx, right + 3, sy - 1, 1.3); stroke(ctx, [[right - 3, sy + 2], [right, sy + 4.5, right + 3, sy + 2]], PROP, 1.2);
  } else {
    star(ctx, left, sy, r + 1, '#fff');
    round(ctx, right - r, sy - r * .7, r * 2, r * 1.4, 2, '#e9fbfd', false); shape(ctx, [[right - r + 1, sy + r * .6], [right - 1, sy - r * .4], [right + r - 1, sy + r * .6]], '#4fb583', false);
  }
}

const props = {
  mount: '#e6f0f2',
  missile,
  thrower(ctx, x, y) { // (a toddler riding a suitcase. Whose toddler?)
    ctx.lineWidth = 2; ctx.strokeStyle = PROP;
    round(ctx, x - 15, y + 11, 30, 20, 5, SUN);
    for (const s of [-1, 1]) oval(ctx, x + s * 12, y + 1, 3.6, 4, '#f6cba2', true);
    oval(ctx, x, y, 13, 13, '#f6cba2', true);
    stroke(ctx, [[x, y - 12], [x - 3, y - 20, x + 4, y - 20]], '#4a3a40', 3); stroke(ctx, [[x - 5, y - 11.5], [x + 5, y - 11.5]], '#4a3a40', 3);
    eye(ctx, x - 4.5, y - 1, 1.9); eye(ctx, x + 4.5, y - 1, 1.9);
    oval(ctx, x - 8, y + 4, 2.6, 1.8, '#ff9f98'); oval(ctx, x + 8, y + 4, 2.6, 1.8, '#ff9f98');
    shape(ctx, [[x - 5, y + 4], [x + 5, y + 4], [x, y + 12, x - 5, y + 4]], '#8a2734', false); box(ctx, x - 1.5, y + 4, 3, 2, '#fff');
  },
  fan(ctx, w, y, h, time) { // (a plane's engine, seen from where you shouldn't be)
    const cx = w / 2, cy = y + h / 2 + 2, rx = w / 2 - 8, ry = h / 2 - 7;
    block(ctx, 0, y, w, h, '#f7fbfb', 19);
    box(ctx, w * .3, y + 2.5, w * .4, 4, TURQ);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
    oval(ctx, 0, 0, rx, rx, PROP); oval(ctx, 0, 0, rx - 2, rx - 2, '#4c6573');
    ctx.rotate(time * 9);
    for (let n = 0; n < 9; n++) { shape(ctx, [[3, -2], [rx - 4, -6], [rx - 3, 2], [3, 3]], n % 3 ? '#b9ccd5' : '#e4eef1', false); ctx.rotate(Math.PI * 2 / 9); }
    oval(ctx, 0, 0, rx * .34, rx * .34, PROP);
    stroke(ctx, [[1, 0], [6, -1, 5, 5], [0, 11, -6, 5], [-9, -3, -3, -7]], '#fff', 2.6); // (the little swirl)
    ctx.restore();
    for (const a of [10, w - 10]) oval(ctx, a, y + 8, 1.8, 1.8, '#9db2bc');
  },
  lamp(ctx, w, y, h, time) { // (a sculpture: raindrops that never land)
    const many = Math.round(w / 15), each = w / many;
    ctx.lineWidth = 2; ctx.strokeStyle = PROP;
    for (let n = 0; n < many; n++) {
      const x = each * (n + .5), low = y + h - 1.2 - 1.2 * (1 + Math.sin(time * 3 + n * .9)), r = each / 2 - 1;
      shape(ctx, [[x - 3, y + 6], [x + 3, y + 6], [x + r, y + 10, x + r, low - 8], [x + r, low, x, low], [x - r, low, x - r, low - 8], [x - r, y + 10, x - 3, y + 6]], [TURQ, '#ffb43c', '#5fc3ee'][n % 3]);
      oval(ctx, x - r * .35, low - 9, 1.9, 3.6, '#ffffffd9');
    }
    block(ctx, 0, y, w, 9, '#f7fbfb', 4);
  },
  sign(ctx, w, y, h, time) { // (flip, flap)
    const wide = (w - 10.5) / 4;
    const cells = (text, top, tall, color) => [...text].forEach((letter, n) => {
      round(ctx, 6 + n * wide, top, wide - 1.5, tall, 2, '#3d5866', false);
      box(ctx, 6 + n * wide, top + tall / 2 - .5, wide - 1.5, 1, BOARD);
      words(ctx, letter, 6 + n * wide + wide / 2 - .7, top + tall * .86, tall * .98, color, { most: wide - 3, weight: 900 });
    });
    block(ctx, 0, y, w, h, BOARD, 5); box(ctx, 4, y + 3.5, w - 8, 2.5, TURQ);
    cells('GATE', y + 8, 12.5, '#fff');
    cells(Math.sin(time * 1.5) > -.6 ? 'B4' : 'B5', y + 22, 14.5, SUN);
    tinyPlane(ctx, w * .74, y + 29.5, 7.5, MINT, 1.1);
  },
  table(ctx, w, top, pole, base, time = 0) { // (a baggage belt on one leg)
    trestle(ctx, pole, base, '#dfeaed');
    block(ctx, 0, top.y, w, top.h, '#4c6573', 8);
    box(ctx, 7, top.y + 3, w - 14, 3, '#7f98a5');
    const many = Math.floor((w - 8) / 11), each = (w - 8) / many;
    for (let n = 0; n < many; n++) {
      const x = 4 + each * (n + .5), a = Math.cos(time * 5) * 3, b = Math.sin(time * 5) * 3;
      oval(ctx, x, top.y + 10.5, 3.8, 3.8, '#e6f0f2'); stroke(ctx, [[x - a, top.y + 10.5 - b], [x + a, top.y + 10.5 + b]], TURQ, 1.6);
    }
    if (pole.h > 44) for (let n = 0; n < 3; n++) box(ctx, pole.x + 2.5, pole.y + 10 + n * 9, pole.w - 5, 5, n % 2 ? '#fff' : SUN);
  },
  tray(ctx, w, y, h) { // (somebody packed everything)
    pile(y, h, 40, (at, tall, n) => suitcase(ctx, 0, at, w, tall, n + Math.round(w) % 5));
  },
  aunty(ctx, object, time) {
    officer(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 24) return; // (the counter: every officer has one)
    box(ctx, stool.x + 2.5, stool.y + 2.5, stool.w - 5, 5, WOOD);
    box(ctx, stool.x + 2.5, stool.y + stool.h - 8, stool.w - 5, 5.5, DEEP);
    if (stool.h > 48) { oval(ctx, stool.x + stool.w / 2, stool.y + stool.h / 2, 13, 13, '#fff'); tinyPlane(ctx, stool.x + stool.w / 2, stool.y + stool.h / 2, 9.5, DEEP); }
  },
  /** A security gate from above, the control tower from below. */
  tower(ctx, x, y, w, h, side) {
    const left = x - w / 2;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    if (side === 'top') {
      const low = y + h;
      block(ctx, left, y - 8, w, h + 8, '#eef6f7', 6);
      for (const a of [6, w - 11]) box(ctx, left + a, y, 5, Math.max(0, h - 54), TURQ);
      for (let at = low - 70, n = 0; at > y + 4; at -= 24, n++) oval(ctx, x, at, 5.5, 5.5, n % 2 ? '#ff6a5f' : '#6fdc8c', true);
      block(ctx, left, low - 54, w, 26, BOARD, 4); words(ctx, 'BEEP!', x, low - 36, 13, SUN, { most: w - 10, weight: 950 });
      for (let n = 0; n < 4; n++) box(ctx, left + 3 + n * (w - 6) / 4, low - 14, (w - 6) / 4, 10, n % 2 ? '#fff' : '#ff6a5f');
      box(ctx, left + 3, low - 17, w - 6, 2.5, PROP);
      return;
    }
    block(ctx, left + 5, y + 46, w - 10, Math.max(8, h - 46), '#f7fbfb', 2); // (its shaft)
    box(ctx, x + 6, y + 50, 7, Math.max(0, h - 54), '#cfdfe4');
    for (let at = y + 66; at < y + h - 16; at += 34) round(ctx, x - 9, at, 10, 14, 3, '#5fc3ee', false);
    block(ctx, left + 1, y + 41, w - 2, 9, TURQ, 3);
    block(ctx, left, y + 12, w, 31, '#8fdcf0', 4); // (and where they watch you from)
    for (const a of [-7, 7]) { oval(ctx, x + a, y + 27, 5.5, 6.5, '#fff'); eye(ctx, x + a - 1.5, y + 27, 2.4); }
    for (const a of [-15, 15]) box(ctx, x + a - 1, y + 14, 2, 27, PROP);
    block(ctx, left, y + 5, w, 11, '#f7fbfb', 4); block(ctx, x - 8, y, 16, 8, '#ff6a5f', 3);
  },
};
const officer = stander({ // (the passport officer; the stamp is coming down)
  shirt: '#e9fbf8', pants: '#0f6067', hair: '#3d3038', skin: '#d99a6c', handle: '#d99a6c', stool: '#bfe9e4',
  chest(ctx, cx, y, w, unit) {
    shape(ctx, [[cx - 4, y + 4 * unit], [cx + 4, y + 4 * unit], [cx + 3, y + 24 * unit], [cx, y + 28 * unit], [cx - 3, y + 24 * unit]], DEEP, false);
    star(ctx, cx + w * .27, y + 12 * unit, 5, SUN);
    for (const s of [-1, 1]) box(ctx, cx + s * w * .34 - 4, y + 3, 8, 3, SUN);
  },
  hat(ctx, cx, y, w, unit) {
    round(ctx, cx - w / 2 + 1, y + 1, w - 2, 8 * unit, [7, 7, 2, 2], DEEP, false); round(ctx, cx - w / 2 + 2, y + 8 * unit, w - 4, 3.5 * unit, 1, PROP, false);
    star(ctx, cx, y + 5 * unit, 3.4, SUN);
  },
  tool(ctx, { x, y, w, h }) { // (approved!)
    block(ctx, x + w * .2, y, w * .6, h * .62, '#b06a3c', 4);
    block(ctx, x, y + h * .5, w, h * .5, '#ff5a5f', 2);
  },
});

const FUR = '#c9803f', CREAM = '#fff6e6', RED = '#ff6a5f';
const villains = {
  beagle(ctx, x, y, t, mood) { // (Officer Biscuit: vest on, nose first)
    const chase = mood === 'chase', lost = mood === 'lost', step = chase ? t * 13 : 0;
    ctx.save(); ctx.translate(x + 4, y); ctx.lineWidth = 2.6; ctx.strokeStyle = PROP;
    const wag = Math.sin(t * (lost ? 20 : 11)) * 9;
    const tail = [[-31, -52], [-44, -62, -40 + wag, -86]];
    stroke(ctx, tail, PROP, 11); stroke(ctx, tail, FUR, 6.5); stroke(ctx, [[-41 + wag * .7, -78], [-40 + wag, -87]], CREAM, 6.5);
    const leg = (a, turn, color) => {
      const go = chase ? Math.sin(step + turn) * 10 : 0, up = chase ? Math.max(0, Math.cos(step + turn)) * 5 : 0;
      shape(ctx, [[a - 7, -36], [a + 7, -36], [a + go + 6, -8 - up], [a + go - 6, -8 - up]], color); round(ctx, a + go - 7, -11 - up, 17, 10, 5, CREAM);
    };
    leg(-19, 2.4, '#a8662f'); leg(22, 5.2, '#d9c9b4');
    ctx.translate(0, chase ? -Math.abs(Math.sin(step)) * 3 : 0);
    shape(ctx, [[-36, -44], [-38, -70, -14, -70], [18, -72], [38, -70, 37, -46], [34, -26, 12, -28], [-18, -28], [-34, -28, -36, -44]], FUR);
    shape(ctx, [[-34, -50], [-34, -68, -14, -69], [-10, -69], [-12, -48], [-24, -42, -34, -50]], '#54393a', false);
    shape(ctx, [[-13, -70.5], [21, -71.5], [24, -28], [-11, -28]], TURQ); // (on duty)
    box(ctx, -10, -42, 32, 5, SUN); oval(ctx, 5, -56, 8.5, 8.5, '#fff');
    oval(ctx, 5, -53.5, 3.6, 3, DEEP); for (const [a, b] of [[-4, -57], [-1.4, -60], [1.6, -60], [4, -57]]) oval(ctx, 5 + a, b, 1.5, 1.8, DEEP);
    leg(-23, 0, FUR); leg(28, 3.4, CREAM);
    ctx.translate(29, -80); ctx.rotate(lost ? -.2 : chase ? .12 + Math.sin(t * 16) * .05 : 0);
    oval(ctx, 0, 0, 23, 22, FUR, true);
    shape(ctx, [[0, -21.5], [8, -21], [13, -10, 10, 2], [2, 0]], CREAM, false);
    const sniff = chase ? Math.sin(t * 16) * 1.4 : 0;
    shape(ctx, [[8, -4], [24, -8, 38 + sniff, -2], [44 + sniff, 6, 36, 13], [20, 19, 6, 15]], CREAM);
    oval(ctx, 37 + sniff, -2, 9, 7.5, '#3a2430', true); oval(ctx, 34 + sniff, -5, 3, 2, '#fff'); // (the nose. It knows)
    if (lost) { // (a biscuit! Everything is forgiven)
      round(ctx, 26, 8, 22, 9, 4, '#e0a552');
      for (const a of [27, 47]) for (const b of [8, 17]) oval(ctx, a, b, 4.5, 4.5, '#e0a552', true);
      round(ctx, 28, 9.5, 18, 6, 2, '#e0a552', false);
    } else {
      stroke(ctx, [[14, 11], [25, 15, 35, 9]], PROP, 2.4);
      if (mood === 'glad') shape(ctx, [[20, 13], [30, 13], [30, 24, 25, 25], [19, 24, 20, 13]], PINK);
    }
    if (lost || mood === 'glad') for (const a of [3, 17]) stroke(ctx, [[a - 4, -7], [a, -12, a + 4, -7]], PROP, 2.8);
    else {
      for (const a of [4, 17]) { oval(ctx, a, -8, 5, 6, '#fff', true); eye(ctx, a + 1.5, -7, 2.7); }
      stroke(ctx, [[-2, -18], [8, -14]], PROP, 3); stroke(ctx, [[22, -17], [14, -14]], PROP, 3);
    }
    ctx.save(); ctx.translate(-13, -13); ctx.rotate(chase ? .2 + Math.sin(step) * .22 : .08); // (such soft ears)
    shape(ctx, [[-3, -5], [-20, 2, -18, 30], [-10, 42, 1, 31], [7, 14, 9, -1]], '#9a5a2c'); stroke(ctx, [[-10, 9], [-12, 18, -9, 28]], '#bd7a45', 3);
    ctx.restore();
    round(ctx, -13, -29, 25, 9, [7, 7, 2, 2], DEEP); round(ctx, 6, -23, 15, 4.5, 2, SUN); // (a very small cap)
    if (chase) for (let n = 0; n < 3; n++) stroke(ctx, [[49 + n * 5, -8 + n * 5], [54 + n * 5, -5 + n * 5, 49 + n * 5 + sniff, 1 + n * 5]], DEEP, 2.2);
    ctx.restore();
  },
  baggage(ctx, x, y, t, mood) { // (Excess Baggage: 99 kilos, all of them cross)
    const chase = mood === 'chase', lost = mood === 'lost', step = chase ? t * 9 : 0;
    ctx.save(); ctx.translate(x + 6, y); ctx.lineWidth = 2.8; ctx.strokeStyle = PROP;
    for (const s of [-1, 1]) { // (it stomps on two cabin bags)
      const up = chase ? Math.max(0, Math.sin(step + (s > 0 ? Math.PI : 0))) * 8 : 0;
      suitcase(ctx, s * 22 - 18, -25 - up, 36, 21, s > 0 ? 2 : 4);
      for (const a of [-11, 11]) oval(ctx, s * 22 + a, -4 - up, 4, 4, '#48606e', true);
    }
    ctx.translate(0, chase ? -Math.abs(Math.sin(step)) * 3 : 0); ctx.rotate(lost ? -.07 : Math.sin(step) * .035);
    suitcase(ctx, -41, -61, 82, 38, 3);
    for (const [s, up] of [[-1, lost ? -14 : 8 + Math.sin(step) * 8], [1, lost ? -14 : 14 - Math.sin(step) * 10]]) { // (arms made of straps, with a bag for a fist)
      const strap = [[s * 38, -50], [s * 54, -44, s * 50, -60 - up]];
      stroke(ctx, strap, PROP, 10); stroke(ctx, strap, SUN, 5.5);
      suitcase(ctx, s * 50 - 13, -79 - up, 26, 21, s > 0 ? 5 : 1);
    }
    // (the big red one is its head: it opens, and there's washing inside)
    const open = lost ? 25 : chase ? 13 + 7 * Math.abs(Math.sin(t * 6)) : 13, low = -62;
    round(ctx, -35, low - 17 - open, 70, 17 + open, 8, '#7a2734');
    shape(ctx, [[-22, low - 15], [-10, low - 25, 0, low - 17], [12, low - 25, 24, low - 15]], '#6fb8ee');
    if (lost) { shape(ctx, [[-24, low - 20], [-37, low - 38], [-19, low - 38], [-13, low - 22]], SUN); shape(ctx, [[8, low - 22], [12, low - 41], [32, low - 37], [22, low - 19]], '#8fce7a'); }
    block(ctx, -38, low - 15, 76, 16, RED, 6);
    shape(ctx, [[14, low - 16], [28, low - 16], [30, low + 7], [42, low + 9, 40, low + 17], [21, low + 19, 17, low + 8]], '#fff3da'); // (a spotted sock for a tongue)
    for (const [a, b] of [[21, -8], [24, 3], [31, 13]]) oval(ctx, a, low + b, 2.4, 2.4, PINK);
    ctx.save(); ctx.translate(-36, low - 14 - open); ctx.rotate(lost ? -.22 : -.05);
    if (!lost) for (let n = 0; n < 6; n++) shape(ctx, [[2 + n * 11.5, -2], [12 + n * 11.5, -2], [7 + n * 11.5, 8]], '#fff');
    block(ctx, -3, -38, 78, 39, RED, 9);
    for (const a of [5, 64]) box(ctx, a, -35, 4, 33, '#ffb0a4');
    round(ctx, 25, -48, 22, 11, 5, '#48606e'); round(ctx, 30, -44, 12, 7, 2, RED);
    for (const a of [23, 49]) {
      oval(ctx, a, -19, 10, 10.5, '#fff', true);
      if (lost) { stroke(ctx, [[a - 4, -23], [a + 4, -15]], PROP, 2.8); stroke(ctx, [[a + 4, -23], [a - 4, -15]], PROP, 2.8); } else eye(ctx, a + 3, -18, 4);
    }
    if (!lost) { stroke(ctx, [[11, -34], [31, -26]], PROP, 5); stroke(ctx, [[61, -34], [41, -26]], PROP, 5); }
    ctx.restore();
    ctx.save(); ctx.translate(-26, -42); ctx.rotate(.12 + Math.sin(t * 5) * .08); // (it's on the label)
    round(ctx, -13, -6, 40, 17, 3, '#fff'); words(ctx, lost ? '0 KG' : '99 KG', 7, 7, 12, '#d8453f', { most: 34, weight: 950 });
    ctx.restore();
    ctx.restore();
  },
};
export const airport = { width: TILE, paint, props, villains, dry: true };
