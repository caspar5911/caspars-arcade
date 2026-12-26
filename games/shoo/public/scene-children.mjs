// 🖍️ Children's Day: three sheets of drawing paper, taped together, and every crayon in the box. The old dragon playground, a see-saw,
// five stones, a paper boat in the drain, and a sun in the corner where a sun belongs.
import { block, box, dice, oval, PROP, round, shape, stander, star, stroke, TILE, wash, words } from './scenekit.mjs';

const RED = '#f0666c', TANGERINE = '#f79a52', SUN = '#ffd23f', GRASS = '#74c365', SKY = '#64b9ee', BLUE = '#4a86dc', LILAC = '#a783dc', PINK = '#f78fb8', BROWN = '#b07a50', PAPER = '#fffaf0', WAX = '#7a6a78';

/** The crayons. Everything is a list of points as in `shape`; the hand isn't very steady, and nobody minds. */
function crayons(ctx, roll) {
  const shake = (points, by) => points.map(p => p.map(v => v + roll(-by, by)));
  const line = (points, color, width = 3, by = 1.4) => { stroke(ctx, shake(points, by), color, width); stroke(ctx, shake(points, by), `${color}99`, width * .6); };
  /** Up and down, up and down, until it's full. */
  const scribble = (x, y, w, h, color, gap = 8, width = 4, lean = 10) => {
    const points = [];
    for (let a = x - lean, n = 0; a < x + w + lean; a += gap / 2, n++) points.push([a + (n % 2 ? lean : 0) + roll(-1, 1), n % 2 ? y + roll(-2, 2) : y + h + roll(-2, 2)]);
    stroke(ctx, points, color, width);
  };
  const fill = (points, color, { gap = 9.5, width = 4.6, edge = color, thick = 3 } = {}) => {
    const xs = points.flatMap(p => p.filter((_, i) => i % 2 === 0)), ys = points.flatMap(p => p.filter((_, i) => i % 2 === 1));
    const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
    ctx.save(); shape(ctx, points, PAPER, false); shape(ctx, points, `${color}77`, false); ctx.clip(); scribble(x, y, w, h, color, gap, width); ctx.restore();
    const about = [...points, points[0].slice(-2)];
    if (w * h > 1600) line(about, edge, thick); else stroke(ctx, shake(about, 1), edge, thick);
  };
  const ring = (x, y, rx, ry = rx) => {
    const many = 8, out = [[x + rx, y]];
    for (let n = 1; n <= many; n++) { const a = n * Math.PI * 2 / many, b = a - Math.PI / many, far = 1 / Math.cos(Math.PI / many); out.push([x + Math.cos(b) * rx * far, y + Math.sin(b) * ry * far, x + Math.cos(a) * rx, y + Math.sin(a) * ry]); }
    return out;
  };
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const smile = (x, y, r, color = WAX) => { for (const a of [-1, 1]) oval(ctx, x + a * r * .38, y - r * .12, r * .1 + .8, r * .14 + .8, color); stroke(ctx, shake([[x - r * .45, y + r * .22], [x, y + r * .75, x + r * .45, y + r * .22]], .4), color, Math.max(1.8, r * .12)); };
  /** A friend: a round head, a triangle, four sticks. `y` is where the feet are. */
  const friend = (x, y, s, color, hair, { skin = '#f9cfa5', arms = [[-20, -26], [20, -26]], legs = [[-7, 0], [7, 0]], buns = false, bow = '' } = {}) => {
    legs.forEach(([a, b], n) => stroke(ctx, shake([[x + (n ? 5 : -5) * s, y - 14 * s], [x + a * s, y + b * s]], .8), WAX, 3 * s));
    arms.forEach(([a, b], n) => { stroke(ctx, shake([[x + (n ? 5 : -5) * s, y - 32 * s], [x + a * s, y + b * s]], .8), WAX, 3 * s); oval(ctx, x + a * s, y + b * s, 2.8 * s, 2.8 * s, skin); });
    fill([[x - 3 * s, y - 39 * s], [x + 3 * s, y - 39 * s], [x + 14 * s, y - 11 * s], [x - 14 * s, y - 11 * s]], color, { gap: 6, width: 3, thick: 2 });
    if (buns) for (const a of [-1, 1]) oval(ctx, x + a * 11 * s, y - 58 * s, 5.500 * s, 5.500 * s, hair);
    oval(ctx, x, y - 50 * s, 12.5 * s, 12.5 * s, hair); oval(ctx, x, y - 48 * s, 11 * s, 10.5 * s, skin);
    for (let n = -1; n <= 1; n++) stroke(ctx, [[x + n * 7 * s, y - (n ? 60 : 63) * s], [x + n * 6 * s, y - 56 * s]], hair, 3.6 * s);
    for (const a of [-1, 1]) oval(ctx, x + a * 7 * s, y - 45 * s, 2.4 * s, 1.8 * s, '#f9a9a4');
    smile(x, y - 48 * s, 10 * s);
    if (bow) { shape(ctx, [[x, y - 62 * s], [x - 8 * s, y - 67 * s], [x - 8 * s, y - 57 * s]], bow, false); shape(ctx, [[x, y - 62 * s], [x + 8 * s, y - 67 * s], [x + 8 * s, y - 57 * s]], bow, false); }
  };
  return { line, scribble, fill, ring, rect, smile, friend };
}
const flower = (pen, ctx, x, y, color, tall = 22) => { pen.line([[x, y], [x + 1, y - tall]], '#5cae58', 2.4, .6); for (let n = 0; n < 5; n++) { const a = n * Math.PI * .4 - 1.57; oval(ctx, x + Math.cos(a) * 5.500, y - tall + Math.sin(a) * 5.500, 4, 4, color); } oval(ctx, x, y - tall, 3.4, 3.4, '#ffe27a'); };
/** A paper plane and the loop it has just made. */
function plane(pen, ctx, x, y, s, color, back = 1) {
  for (let n = 1; n < 8; n++) { const t = n / 7, a = x - (24 + t * 96) * s, b = y + (12 * t + Math.sin(t * 6.3) * 24 * back) * s; stroke(ctx, [[a, b], [a - 5 * s, b + 1]], `${color}bb`, 2.4); }
  pen.fill([[x + 24 * s, y - 9 * s], [x - 20 * s, y - 13 * s], [x - 9 * s, y]], color, { gap: 7, width: 2.6, thick: 2.2 }); pen.fill([[x + 24 * s, y - 9 * s], [x - 9 * s, y], [x - 6 * s, y + 12 * s]], '#ffffff', { edge: color, thick: 2.2, gap: 30 });
}
function kite(pen, ctx, x, y, s, color, two, tail) {
  pen.fill([[x, y - 36 * s], [x + 25 * s, y], [x, y + 32 * s], [x - 25 * s, y]], color, { gap: 7 }); pen.line([[x, y - 36 * s], [x, y + 32 * s]], two, 2.6); pen.line([[x - 25 * s, y], [x + 25 * s, y]], two, 2.6);
  pen.smile(x, y, 13 * s, '#ffffff');
  pen.line([[x, y + 32 * s], [x - 26 * s, y + 58 * s, x, y + 78 * s], [x + 22 * s, y + 96 * s, x - 4 * s, y + 118 * s]], two, 2.4, .8);
  for (const [a, b] of [[-11, 56], [6, 84], [3, 108]]) { shape(ctx, [[x + a * s, y + b * s], [x + (a - 9) * s, y + (b - 5) * s], [x + (a - 9) * s, y + (b + 5) * s]], color, false); shape(ctx, [[x + a * s, y + b * s], [x + (a + 9) * s, y + (b - 5) * s], [x + (a + 9) * s, y + (b + 5) * s]], color, false); }
  if (tail) pen.line([[x, y + 32 * s], tail], '#b9a9b8', 1.6, .4);
}
function cloud(pen, ctx, x, y, s) { for (const [a, b, r] of [[-30, 4, 18], [-8, -8, 24], [20, -4, 20], [38, 6, 14]]) oval(ctx, x + a * s, y + b * s, r * s, r * .85 * s, '#ffffff'); pen.line([[x - 46 * s, y + 12 * s], [x - 58 * s, y - 14 * s, x - 30 * s, y - 14 * s], [x - 18 * s, y - 40 * s, x + 8 * s, y - 25 * s], [x + 32 * s, y - 36 * s, x + 36 * s, y - 11 * s], [x + 62 * s, y - 10 * s, x + 50 * s, y + 14 * s], [x - 46 * s, y + 12 * s]], '#8fcdf2', 3.4); }

function school(pen, ctx) {
  pen.fill([[136, 500], [132, 268], [424, 262], [428, 500]], '#ffd98a', { gap: 9, edge: TANGERINE });
  pen.fill([[116, 270], [150, 214], [412, 208], [446, 264]], RED); // (the roof)
  pen.fill([[238, 268], [236, 176], [280, 134], [326, 172], [324, 266]], '#ffc4a0', { edge: TANGERINE });
  pen.fill(pen.ring(281, 196, 19), '#ffffff', { edge: BLUE, gap: 40 }); pen.line([[281, 196], [281, 184]], WAX, 2.6, .4); pen.line([[281, 196], [290, 200]], WAX, 2.6, .4);
  round(ctx, 212, 230, 140, 30, 5, '#fff', false); pen.line([[212, 230], [352, 228], [353, 260], [211, 261], [212, 230]], BLUE, 2.6); words(ctx, 'OUR SCHOOL', 282, 252, 20, BLUE, { most: 128, weight: 900, turn: -.02 });
  const inside = [['#f9cfa5', '#8a5f48'], null, ['#c98f64', '#6a5060'], ['#f9cfa5', '#c98a4a'], ['#a87452', '#6a5060'], null, ['#f4bd8c', '#6a5060']];
  let n = 0;
  for (const y of [288, 358]) for (const x of [152, 216, 302, 366]) { // (not one of them is straight)
    if (y === 358 && x === 216) continue;
    const lean = (n % 3 - 1) * 4, who = inside[n++ % 7];
    pen.fill([[x, y + lean], [x + 44, y - lean], [x + 45, y + 46], [x - 2, y + 45]], '#a6dcf8', { edge: BLUE, gap: 10 });
    if (who) { oval(ctx, x + 22, y + 28, 13, 13, who[1]); oval(ctx, x + 22, y + 31, 11, 10.5, who[0]); pen.smile(x + 22, y + 31, 10); } else { pen.line([[x + 22, y], [x + 21, y + 45]], BLUE, 2.2); pen.line([[x, y + 23], [x + 44, y + 22]], BLUE, 2.2); }
  }
  pen.fill([[246, 500], [246, 420], [281, 392, 316, 420], [317, 500]], LILAC); oval(ctx, 305, 458, 3.6, 3.6, SUN);
  pen.friend(210, 506, 1.24, BLUE, '#7a5a50', { arms: [[-20, -28], [22, -58]], skin: '#d9a273' }); words(ctx, 'teacher', 196, 416, 13, BLUE, { turn: -.08 });
}
function seesaw(pen, ctx) {
  pen.fill([[548, 500], [570, 448], [592, 500]], BLUE);
  pen.line([[484, 474], [656, 422]], TANGERINE, 9);
  pen.friend(504, 470, .98, PINK, '#6a5060', { arms: [[-14, -48], [18, -22]], legs: [[-12, 14], [12, 14]], buns: true });
  pen.friend(638, 430, .98, GRASS, '#b07a50', { arms: [[-18, -22], [16, -56]], legs: [[-12, 15], [13, 13]], skin: '#b98058' });
  words(ctx, 'WHEEE!', 610, 336, 22, RED, { turn: -.16, weight: 900 });
}
/** The dragon in the sand. It has carried two million children, and never moved. */
function dragon(pen, ctx, roll) {
  pen.fill([[656, 512], [690, 478, 780, 486], [900, 474, 1010, 486], [1096, 480, 1124, 512]], '#ffe08f', { edge: '#efc560', gap: 9 });
  const tiles = (points, colours, edge) => { // (made of a thousand little tiles)
    const xs = points.flatMap(p => p.filter((_, i) => i % 2 === 0)), ys = points.flatMap(p => p.filter((_, i) => i % 2 === 1)), x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys);
    ctx.save(); shape(ctx, points, '#fff6e4', false); ctx.clip();
    for (let y = Math.min(...ys), row = 0; y < y1; y += 14, row++) for (let x = x0 - row % 2 * 8; x < x1; x += 16) box(ctx, x + roll(-.6, .6), y + roll(-.6, .6), 13.6, 11.6, colours[Math.floor(roll(0, colours.length))]);
    ctx.restore(); pen.line([...points, points[0].slice(-2)], edge, 4);
  };
  for (let n = 0; n < 7; n++) { const x = 884 + n * 30, up = 366 + Math.sin(n * .75) * 22 + n * 8; pen.line([[x - 16, 494], [x - 18, up, x, up], [x + 18, up, x + 16, 494]], n % 2 ? SKY : LILAC, 5); } // (hoops to climb through)
  tiles([[832, 330], [880, 300, 930, 336], [980, 386, 1030, 372], [1080, 356, 1098, 316], [1118, 372, 1082, 410], [1030, 446, 960, 410], [900, 376, 846, 408]], ['#6fc7b4', '#8fd6c4', '#58b5a4', '#a8e0cc'], '#3f9f90');
  for (const [x, y] of [[876, 312], [914, 326], [950, 356], [990, 376], [1032, 370], [1066, 352]]) pen.fill([[x - 11, y + 4], [x + 2, y - 22], [x + 13, y + 5]], SUN, { gap: 6, edge: '#e8ac2f', thick: 2.4 });
  tiles([[772, 500], [764, 400, 782, 330], [862, 322], [876, 400, 868, 500]], ['#ff9d6b', '#ffb385', '#f98a5c', '#ffc79c'], '#e2703f');
  pen.fill([[794, 500], [794, 448], [820, 424, 846, 448], [846, 500]], '#7a5f8e', { edge: '#e2703f' }); oval(ctx, 820, 476, 13, 13, '#6a5060'); oval(ctx, 820, 479, 11, 11, '#f9cfa5'); pen.smile(820, 479, 10); // (peekaboo)
  for (const [x, y] of [[846, 208], [872, 238], [882, 274], [874, 312]]) pen.fill([[x - 14, y - 15], [x + 28, y - 8], [x - 8, y + 17]], SUN, { gap: 6, edge: '#e8ac2f', thick: 2.4 });
  for (const s of [0, 34]) pen.line([[790 + s, 200], [790 + s, 170, 812 + s, 156]], SUN, 9);
  tiles([[686, 262], [704, 238, 742, 240], [744, 192, 806, 190], [874, 194, 876, 266], [874, 338, 800, 340], [738, 340, 724, 318], [690, 318, 682, 296]], ['#ff9d6b', '#ffb385', '#f98a5c', '#ffc79c'], '#e2703f');
  pen.fill([[684, 292], [728, 300, 776, 284], [768, 314, 728, 312], [700, 314, 684, 292]], '#c9506a', { gap: 6 }); for (const x of [700, 718, 736, 752]) shape(ctx, [[x - 6, 295], [x + 6, 294], [x, 306]], '#fff', false);
  oval(ctx, 790, 244, 26, 27, '#fff'); pen.line(pen.ring(790, 244, 26, 27), '#e2703f', 3); oval(ctx, 783, 247, 11, 13, '#6a5060'); oval(ctx, 780, 242, 4, 4, '#fff'); oval(ctx, 704, 258, 5, 4, '#c9506a'); oval(ctx, 826, 290, 12, 8, '#ffcfc0');
  pen.fill([[774, 398], [782, 420], [690, 500], [662, 498]], '#8fd0f5', { edge: BLUE }); pen.friend(722, 470, .84, SUN, '#7a5a50', { arms: [[-20, -52], [20, -52]], legs: [[-18, 6], [-10, 10]] }); // (the slide)
  pen.friend(1064, 338, .8, PINK, '#7a5a50', { arms: [[-18, -50], [18, -30]], buns: true, skin: '#c98f64' });
}
function games(pen, ctx) {
  // ---- hopscotch, going away from us
  const at = (u, v) => { const y = 584 - v * 92, wide = 62 - v * 26; return [1216 + v * 22 + u * wide, y]; };
  const cells = [[0, .2, 0], [.2, .38, 1], [.38, .55, 0], [.55, .7, 1], [.7, .86, 0]], colours = [PINK, SUN, SKY, GRASS, LILAC, TANGERINE, RED]; let n = 0;
  for (const [low, high, pair] of cells) for (const [a, b] of pair ? [[-1, 0], [0, 1]] : [[-.5, .5]]) { pen.fill([at(a, low), at(b, low), at(b, high), at(a, high)], colours[n % 7], { gap: 7, width: 2.4 }); const [x, y] = at((a + b) / 2, (low + high) / 2); words(ctx, String(n + 1), x, y + 6, 17 - n, '#fff', { weight: 950 }); n++; }
  pen.friend(1232, 500, 1.24, LILAC, '#c98a4a', { arms: [[-23, -44], [23, -44]], legs: [[-3, 2], [16, -8]], bow: RED });
  // ---- five stones: one up, four to go
  pen.friend(1138, 516, 1.12, TANGERINE, '#6a5060', { skin: '#c98f64', arms: [[-19, -22], [22, -46]], legs: [[-20, -2], [20, -2]] });
  for (const [x, y, color] of [[1166, 424, RED], [1096, 530, BLUE], [1118, 540, GRASS], [1146, 536, LILAC], [1168, 528, SUN]]) { pen.fill([[x - 9, y + 7], [x, y - 9], [x + 9, y + 7]], color, { gap: 5, width: 2.4, thick: 2 }); }
  for (const a of [-7, 0, 7]) pen.line([[1166 + a, 440], [1166 + a, 450]], '#c9b9c4', 2, .4);
}
function drain(pen, ctx) {
  const arc = (r, color) => pen.line([[1484 - r, 444], [1484 - r, 444 - r * 1.16, 1484, 444 - r * 1.16], [1484 + r, 444 - r * 1.16, 1484 + r, 444]], color, 13, 1.6);
  [RED, TANGERINE, SUN, GRASS, SKY, LILAC].forEach((color, n) => arc(176 - n * 14, color));
  cloud(pen, ctx, 1340, 448, 1.18); cloud(pen, ctx, 1628, 448, 1.18);
  pen.fill([[1290, 524], [1664, 524], [1664, 586], [1290, 586]], '#cfc6d6', { edge: '#a99db5', gap: 12 }); pen.fill([[1290, 540], [1664, 540], [1664, 574], [1290, 574]], '#86d0f4', { edge: BLUE, gap: 10 });
  for (const x of [1300, 1604]) { box(ctx, x, 536, 52, 42, '#f3eef6'); for (let n = 0; n < 6; n++) stroke(ctx, [[x + 3 + n * 9.4, 538], [x + 3 + n * 9.4, 577]], '#9d92ab', 3.6); stroke(ctx, [[x, 537], [x + 52, 537]], '#9d92ab', 3.6); stroke(ctx, [[x, 578], [x + 52, 578]], '#9d92ab', 3.6); } // (the grating, where boats get stuck)
  for (const [x, y] of [[1366, 552], [1416, 565], [1558, 551], [1564, 566]]) pen.line([[x, y], [x + 8, y - 6, x + 16, y], [x + 24, y + 6, x + 32, y]], '#ffffff', 2.6);
  pen.fill([[1454, 542], [1548, 542], [1530, 566], [1472, 566]], '#fffdf4', { edge: RED, gap: 30 }); pen.fill([[1478, 542], [1501, 498], [1524, 542]], '#fff0b4', { edge: RED, gap: 14 }); pen.line([[1501, 498], [1501, 480]], RED, 2.4); pen.fill([[1501, 480], [1520, 486], [1501, 493]], PINK, { gap: 6, thick: 2 });
  oval(ctx, 1486, 551, 2, 2.4, WAX); oval(ctx, 1498, 551, 2, 2.4, WAX);
  pen.fill([[1378, 524], [1374, 500, 1398, 500], [1422, 500, 1418, 524]], '#4fae5a', { edge: '#2f8f4a', gap: 6 }); for (const x of [1388, 1408]) { oval(ctx, x, 499, 7, 7, '#8fd47d'); oval(ctx, x, 498, 4, 4, '#fff'); oval(ctx, x, 498, 2, 2, WAX); } pen.line([[1386, 512], [1398, 519, 1410, 512]], '#3f8f46', 2.4, .4); // (a frog, waiting for its boat)
  pen.friend(1590, 524, 1.2, SKY, '#6a5060', { arms: [[-26, -20], [20, -30]], buns: true });
}
function home(pen, ctx) {
  pen.fill([[1716, 500], [1714, 392], [1732, 392], [1734, 500]], BROWN); for (const [x, y, r] of [[1690, 366, 34], [1758, 364, 36], [1722, 324, 42]]) pen.fill(pen.ring(x, y, r, r * .9), GRASS, { gap: 9 });
  for (const [x, y] of [[1690, 356], [1722, 312], [1748, 340], [1768, 374], [1712, 366]]) { oval(ctx, x, y, 6, 7, '#ff9aa0'); pen.line([[x, y - 6], [x + 3, y - 11]], BROWN, 1.8, .3); }
  pen.fill([[1784, 414], [1826, 366], [1868, 414]], TANGERINE); pen.fill(pen.rect(1792, 414, 68, 86), '#ffd6e4', { edge: PINK }); pen.fill(pen.rect(1817, 456, 22, 44), BLUE, { gap: 6 }); pen.fill(pen.rect(1800, 426, 16, 16), '#fff3a8', { edge: BLUE, thick: 2 }); pen.fill(pen.rect(1836, 426, 16, 16), '#fff3a8', { edge: BLUE, thick: 2 });
  const gang = [[1690, 1.36, BLUE, '#6a5060', 'DAD'], [1748, 1.26, RED, '#7a5a50', 'MUM'], [1798, .92, SUN, '#7a5a50', 'ME']];
  for (const [x, s, color, hair, name] of gang) { pen.friend(x, 560, s, color, hair, { arms: [[-20, -24], [20, -24]], skin: '#e8b68a', bow: name === 'ME' ? PINK : '' }); words(ctx, name, x, 582, 16, color === SUN ? '#e39a1c' : color, { weight: 900 }); }
  pen.fill([[1838, 560], [1836, 536, 1850, 532], [1872, 532, 1870, 560]], '#f7b978', { edge: BROWN }); pen.fill([[1830, 534], [1828, 512], [1838, 519], [1848, 519], [1857, 511], [1857, 534], [1843, 543, 1830, 534]], '#f7b978', { edge: BROWN }); for (const x of [1838, 1849]) oval(ctx, x, 527, 1.8, 2.4, WAX); pen.line([[1870, 556], [1890, 552, 1884, 530]], BROWN, 4); words(ctx, 'CAT', 1852, 582, 16, BROWN, { weight: 900 });
}
function paint(ctx, width, height, bleed) {
  const roll = dice(1003), pen = crayons(ctx, roll);
  box(ctx, 0, -bleed, width, height, PAPER);
  // ---- the sky is a strip at the top, everybody knows that
  for (let x = 0; x < width; x += 160) { pen.scribble(x, -bleed, 160, bleed + 60 + roll(-8, 12), '#8fd0f5', 13, 7.5, 20); pen.scribble(x + 4, 40, 152, 54 + roll(-10, 16), '#bfe5fa', 17, 6.5, 26); }
  for (const [x, y, w] of [[0, 130, 640], [640, 120, 640], [1280, 130, 640]]) box(ctx, x, y, w, 2, '#bfe5fa44');
  for (let n = 0; n < 9; n++) { const y = 392 + n % 3 * 12; pen.line([[n * 214, y + 30], [n * 214 + 107, y - 46, n * 214 + 214, y + 30]], '#a9dca0', 5, 0); pen.scribble(n * 214 + 24, y + 6, 166, 86 - n % 3 * 12, '#cdebc4', 17, 6, 12); } // (hills)
  // ---- the sun, in its corner
  pen.fill(pen.ring(58, 112, 52), SUN, { edge: '#f7b02f', gap: 7 }); for (let n = 0; n < 8; n++) { const a = -.5 + n * .4; pen.line([[58 + Math.cos(a) * 64, 112 + Math.sin(a) * 64], [58 + Math.cos(a) * 88, 112 + Math.sin(a) * 88]], '#f9bf3c', 6); }
  pen.smile(58, 112, 36, '#c97f2a'); for (const a of [-1, 1]) oval(ctx, 58 + a * 27, 124, 8, 6, '#ffb08a');
  // ---- grass and path
  for (let x = 0; x < width; x += 120) pen.scribble(x, 494, 120, 40, x % 240 ? '#8fd47d' : '#7fca6f', 12, 6.5, 8); for (let x = 0; x < width; x += 160) pen.scribble(x, 530, 160, 80, x % 320 ? '#b9e6a4' : '#aadf96', 15, 8, 16);
  cloud(pen, ctx, 470, 164, 1); cloud(pen, ctx, 1000, 150, 1.1); cloud(pen, ctx, 1470, 118, .8); cloud(pen, ctx, 1830, 210, .9);
  school(pen, ctx); seesaw(pen, ctx); dragon(pen, ctx, roll); drain(pen, ctx); games(pen, ctx); home(pen, ctx);
  kite(pen, ctx, 590, 176, 1, LILAC, BLUE, [652, 372]); kite(pen, ctx, 1236, 224, 1.1, GRASS, TANGERINE, [1252, 446]); kite(pen, ctx, 1722, 158, .9, RED, BLUE);
  plane(pen, ctx, 470, 236, 1, BLUE); plane(pen, ctx, 1090, 246, 1.1, PINK, -1); plane(pen, ctx, 1470, 366, 1.2, BLUE); plane(pen, ctx, 1874, 300, .9, TANGERINE, -1);
  for (const [x, y, color] of [[40, 540, PINK], [92, 566, SKY], [410, 556, RED], [452, 576, LILAC], [560, 552, PINK], [630, 572, TANGERINE], [1020, 558, SKY], [1660, 520, PINK]]) flower(pen, ctx, x, y, color);
  for (const [x, y, s, color] of [[330, 566, 14, SUN], [500, 548, 11, PINK], [720, 562, 13, LILAC], [900, 572, 14, '#fff']]) { star(ctx, x, y, s, `${color}`); }
  words(ctx, 'HAPPY CHILDREN’S DAY!', 860, 566, 27, '#ffffff', { weight: 950, turn: -.015, outline: '#7fb8e8' });
  for (const [x, y] of [[90, 330], [48, 390], [100, 440]]) { pen.fill(pen.ring(x, y, 17, 21), [RED, SKY, SUN][(y / 10) % 3], { gap: 6 }); pen.line([[x, y + 21], [x + 6, y + 40, 82, 506]], '#b9a9b8', 1.8, .4); oval(ctx, x - 5, y - 7, 4, 6, '#ffffffaa'); } pen.friend(76, 548, 1.06, GRASS, '#6a5060', { skin: '#c98f64', arms: [[-20, -22], [6, -44]] });
  for (let n = 0; n < 420; n++) box(ctx, roll(0, width), roll(-bleed, 606), roll(2, 7), 2, '#fffaf0bb'); // (where the wax didn't catch)
  // ---- three sheets of paper and some tape
  for (const x of [0, 640, 1280, 1920]) { box(ctx, x - 1.4, -bleed, 1.4, height, '#d9cbbd'); box(ctx, x, -bleed, 1.4, height, '#ffffff'); for (const [y, color] of [[84, '#ffd98acc'], [344, '#b8e8d8cc'], [540, '#ffc4dccc']]) { box(ctx, x - 30, y, 60, 19, color); for (let n = 0; n < 5; n++) box(ctx, x - 26 + n * 12, y, 4, 19, '#ffffff77'); } }
  wash(ctx, width, height, bleed, { veil: 'rgba(255,250,240,.38)', floor: '#f2c98e', edge: '#c08a5a' });
}

const STICKS = ['#ee4f5a', '#ff9a2e', '#ffd23f', '#4fb95a', '#3f9fe8', '#8f62d6'];
const teacher = stander({ // (the art teacher. She has glitter in her tea)
  shirt: '#ffd23f', pants: '#4a62b8', apron: '#fff8ec', hair: '#6b4436', skin: '#e0a273', handle: '#ff9a2e', stool: '#4fb95a',
  chest(ctx, cx, y, w, unit) { for (const [a, b, n] of [[-6, 15, 0], [5, 18, 4], [-3, 25, 3], [6, 30, 5], [-6, 33, 1]]) oval(ctx, cx + a, y + b * unit, 2.8, 2.6 * unit, STICKS[n]); },
  hat(ctx, cx, y, w, unit) { // (a beret and round glasses)
    oval(ctx, cx - 1, y + 5.5 * unit, w * .4, 4.4 * unit, '#ee4f5a'); box(ctx, cx - 1, y + .8, 2.4, 3 * unit, PROP);
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#2f6fc4'; for (const a of [-5, 4]) oval(ctx, cx + a, y + 17 * unit, 4, 4 * unit, '#ffffff66', true);
  },
  tool(ctx, { x, y, w, h }) { // (a very big crayon)
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2; shape(ctx, [[x + 1.2, y + h / 2 - 3], [x + w * .45, y + 1.2], [x + w, y + 1.2], [x + w, y + h - 1.2], [x + w * .45, y + h - 1.2], [x + 1.2, y + h / 2 + 3]], '#ff9a2e');
    box(ctx, x + w * .5, y + 2.4, 2, h - 4.8, PROP); box(ctx, x + w * .72, y + 2.4, 2, h - 4.8, PROP);
  },
});
const props = {
  mount: '#ffd23f',
  fan(ctx, w, y, h, time) { // (a spinning top. It will stop, but not today)
    const x = w / 2;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.4;
    shape(ctx, [[1.3, y + 15], [5, y + 1.3, x, y + 1.3], [w - 5, y + 1.3, w - 1.3, y + 15]], '#ee4f5a');
    shape(ctx, [[1.3, y + 27], [w - 1.3, y + 27], [w - 6, y + 40, x + 13, y + h - 5], [x, y + h + 1.4, x - 13, y + h - 5], [6, y + 40, 1.3, y + 27]], '#3f9fe8');
    for (let n = 0; n < 4; n++) { // (the stripes run round it)
      const a = (((n / 4 + time * .8) % 1) - .5) * Math.PI, s = Math.sin(a), wide = Math.cos(a) * w * .1;
      stroke(ctx, [[x + s * x * .5, y + 5], [x + s * x * .84, y + 6, x + s * x * .86, y + 13]], '#ffd23f', 1.5 + wide * .45); stroke(ctx, [[x + s * x * .88, y + 30], [x + s * x * .74, y + 38, x + s * x * .24, y + h - 7]], '#bfe5ff', 1.2 + wide * .35);
    }
    round(ctx, 1.2, y + 13, w - 2.4, 16, 6, '#ffd23f');
    for (let n = 0; n < 4; n++) { const a = (((n / 4 + time * .8 + .125) % 1) - .5) * Math.PI; star(ctx, x + Math.sin(a) * (x - 8), y + 21, 1.4 + 4 * Math.cos(a), n % 2 ? '#8f62d6' : '#ee4f5a'); }
  },
  lamp(ctx, w, y, h, time) { // (a xylophone: ding dang dong)
    block(ctx, 0, y, w, h, '#c98448', 6);
    const wide = (w - 8) / 6;
    STICKS.forEach((color, n) => { const less = n * .8; round(ctx, 4 + n * wide + .8, y + 4.5 + less, wide - 1.6, h - 9 - less * 2, 2.5, color, false); for (const b of [y + 7.6 + less, y + h - 7.6 - less]) oval(ctx, 4 + (n + .5) * wide, b, 1.3, 1.3, '#fff'); });
    const hit = Math.sin(time * 7) * 2, stick = [[w * .55, y + h * .5 + hit], [w - 5, y + h - 5]];
    stroke(ctx, stick, PROP, 4.6); stroke(ctx, stick, '#fff6dd', 2.2); oval(ctx, ...stick[0], 5.4, 5.4, PROP); oval(ctx, ...stick[0], 3.6, 3.6, '#ff9fcb');
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, '#3f9fe8', 6); round(ctx, 5.5, y + 5.5, w - 11, h - 11, 3, '#fff8df', false);
    words(ctx, 'MY', w / 2 - 6, y + 17.5, 11, '#ee4f5a', { weight: 950, turn: -.06 }); star(ctx, w / 2 + 12, y + 13, 5, '#ffc21f'); words(ctx, 'SCHOOL', w / 2, y + 31.5, 14.5, '#2f6fc4', { most: w - 17, weight: 950 });
  },
  table(ctx, w, top, pole, base) { // (building blocks, balanced very well)
    block(ctx, base.x, base.y, base.w, base.h, '#4fb95a', 3);
    const rows = Math.max(1, Math.min(9, Math.round(pole.h / 16))), tall = pole.h / rows;
    for (let n = 0; n < rows; n++) block(ctx, pole.x, pole.y + n * tall, pole.w, tall, STICKS[(n * 2 + 1) % 6], 2);
    const many = Math.max(3, Math.round(w / 20)), wide = w / many;
    for (let n = 0; n < many; n++) { block(ctx, n * wide, top.y, wide, top.h, STICKS[(n * 4 + 4) % 6], 2); words(ctx, 'ABCDEF'[n], (n + .5) * wide, top.y + 13, 11.5, '#fff', { weight: 950 }); }
  },
  aunty(ctx, object, time) {
    teacher(ctx, object, time);
    const stool = object.parts[5]; // (on her box of crayons)
    if (!stool || stool.h < 30) return;
    const wide = (stool.w - 5) / 4;
    for (let n = 0; n < 4; n++) shape(ctx, [[stool.x + 2.5 + n * wide, stool.y + 13], [stool.x + 2.5 + (n + .5) * wide, stool.y + 3], [stool.x + 2.5 + (n + 1) * wide, stool.y + 13]], STICKS[(n * 5 + 2) % 6], false);
    box(ctx, stool.x + 2.5, stool.y + 13, stool.w - 5, 3, '#fff8df');
    if (stool.h > 48) star(ctx, stool.x + stool.w / 2, stool.y + 32, 9, '#ffd23f');
  },
};
export const children = { width: TILE, paint, props };
