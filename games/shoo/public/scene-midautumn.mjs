// 🥮 A night in September: a moon the size of a hill, lanterns that are rabbits, fish and aeroplanes, children who may stay up late,
// a tea party of rabbits (one wears the pomelo), and a bridge in the park that you see twice.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const HONEY = '#ffcf6b', PALE = '#fff0b8', CRUST = '#d9954a', BAKED = '#f0b865', YOLK = '#ffb52e', TEAL = '#1f6f78', LEAF = '#2f8a7c', DARK = '#17505c', FUR = '#fff6ea', EAR = '#ffb9b0', SOFT = '#37454f', POMELO = '#c9dc6a', ROSE = '#ff8fa8', AQUA = '#7fe0e0';
const SKIN = ['#ffd9b8', '#f3c196', '#dca173', '#b67a50', '#8d5a3c'];

/** Somebody who may stay up tonight, feet at (x, y), 72 high at size 1. `left` and `right` are where the hands are. */
function person(ctx, x, y, size, { skin = 1, hair = '#3f3a4a', kind = 'short', shirt = '#fff', pants = '#5a7fa8', left = [-19, -24], right = [19, -24], wow = false }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  for (const s of [-1, 1]) { round(ctx, s * 6 - 4.5, -20, 9, 19, 3, pants, false); oval(ctx, s * 7.5, -1.5, 6, 3.5, SOFT); }
  if (kind === 'long') round(ctx, -14.5, -68, 29, 36, 11, hair, false);
  if (kind === 'buns') for (const s of [-1, 1]) oval(ctx, s * 11, -70, 6, 6, hair);
  if (kind === 'scarf') shape(ctx, [[-15, -60], [-17, -40, -13, -34], [13, -34], [17, -40, 15, -60]], hair, false);
  shape(ctx, [[-12, -16], [-14, -45, -6, -46], [6, -46], [14, -45, 12, -16]], shirt, false);
  for (const [s, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[s * 9, -41], hand], shirt, 7); oval(ctx, hand[0], hand[1], 3.8, 3.8, SKIN[skin]); }
  if (kind === 'curls') for (let n = 0; n < 8; n++) oval(ctx, Math.cos(n * .5 + 2.95) * 13, -62 + Math.sin(n * .5 + 2.95) * 11, 6.5, 6.5, hair);
  if (kind === 'scarf') { oval(ctx, 0, -60, 15.5, 15, hair); oval(ctx, 0, -57, 11, 11.5, SKIN[skin]); }
  else { oval(ctx, 0, -58, 13, 13, SKIN[skin]); shape(ctx, [[-13.5, -56], [-15, -74, 0, -74], [15, -74, 13.5, -56], [9, -66, 1, -66], [-9, -66, -13.5, -56]], hair, false); }
  for (const s of [-1, 1]) { oval(ctx, s * 4.6, -57, 1.7, 2.1, SOFT); oval(ctx, s * 7.6, -52, 2.8, 1.8, '#ff8d8088'); }
  if (wow) oval(ctx, 0, -51, 2.8, 3.4, '#b3525a'); else stroke(ctx, [[-3.5, -52], [0, -48.5, 3.5, -52]], SOFT, 1.5);
  ctx.restore();
}
function glow(ctx, x, y, r, color, power = '88') { const light = ctx.createRadialGradient(x, y, 0, x, y, r); light.addColorStop(0, `${color}${power}`); light.addColorStop(1, `${color}00`); oval(ctx, x, y, r, r, light); }
/** Lanterns of wire and cellophane, a light inside. They all look a little surprised. */
const shapes = {
  rabbit(ctx, one, two) {
    for (const [a, t] of [[14, -.3], [30, .12]]) { oval(ctx, a, -36, 8, 22, one, true, t); oval(ctx, a, -35, 3.500, 14, two, false, t); }
    oval(ctx, -8, 8, 36, 24, one, true); oval(ctx, 24, -10, 20, 18, one, true); oval(ctx, -45, 4, 8, 8, two, true);
    for (const a of [-28, -12, 4]) stroke(ctx, [[a, -12], [a - 5, 8, a, 29]], two, 2.4);
    for (const a of [-30, 12]) { oval(ctx, a, 33, 9, 9, two, true); oval(ctx, a, 33, 3, 3, one); }
    oval(ctx, 30, -12, 3, 3.600, SOFT); oval(ctx, 20, -4, 4, 3, ROSE);
  },
  fish(ctx, one, two) {
    shape(ctx, [[-28, 0], [-46, -10, -60, -28], [-50, 0, -60, 28], [-46, 10, -28, 0]], two); shape(ctx, [[-10, -20], [4, -44, 24, -34], [20, -24, 20, -16]], two);
    shape(ctx, [[-36, 0], [-10, -32, 24, -24], [52, -12, 48, 4], [38, 28, 4, 26], [-20, 22, -36, 0]], one);
    for (const a of [-16, -2, 12]) stroke(ctx, [[a, -20], [a + 10, 0, a, 21]], two, 3); shape(ctx, [[4, 24], [-4, 42, -18, 40], [-14, 28, -8, 20]], two);
    oval(ctx, 32, -6, 8, 8, '#fff', true); oval(ctx, 34, -6, 3.600, 4, SOFT); stroke(ctx, [[42, 8], [36, 13, 31, 10]], SOFT, 2);
  },
  plane(ctx, one, two) {
    shape(ctx, [[-52, -8], [-64, -34], [-46, -34], [-30, -10]], two); shape(ctx, [[-4, -14], [-20, -40], [-4, -40], [22, -14]], two);
    shape(ctx, [[-56, -8], [-20, -20, 26, -18], [54, -14, 54, 2], [52, 17, 24, 18], [-30, 16, -56, -8]], one);
    for (const a of [-18, -2, 14]) oval(ctx, a, -4, 5, 5, PALE, true); shape(ctx, [[30, -16], [48, -13, 50, -2], [32, -2]], '#fff');
    shape(ctx, [[0, 6], [-26, 36], [-6, 36], [26, 8]], two); oval(ctx, 58, 0, 4, 22, '#fff', true); oval(ctx, 57, 0, 5, 5, two, true);
  },
  butterfly(ctx, one, two) {
    for (const s of [-1, 1]) { shape(ctx, [[0, -2], [s * 14, -44, s * 44, -34], [s * 58, -12, s * 34, 2], [s * 16, 6, 0, -2]], one); shape(ctx, [[0, 0], [s * 38, 4, s * 34, 26], [s * 16, 40, 0, 0]], two); oval(ctx, s * 32, -19, 8, 7, two); stroke(ctx, [[0, -16], [s * 5, -36, s * 14, -38]], PALE, 2.6); }
    oval(ctx, 0, 0, 7, 21, PALE, true); for (const s of [-1, 1]) oval(ctx, s * 2.6, -12, 1.4, 1.8, SOFT);
  },
  whale(ctx, one, two) {
    shape(ctx, [[-36, 0], [-54, -4, -60, -28], [-44, -24, -40, -14], [-34, -28, -20, -26], [-20, -8, -28, 2]], two);
    shape(ctx, [[-40, 2], [-14, -4, 0, -18], [48, -38, 52, 4], [46, 28, 4, 26], [-32, 24, -40, 2]], one); shape(ctx, [[-14, 18], [20, 20, 51, 6], [44, 28, 4, 26], [-8, 24, -14, 18]], '#fff');
    oval(ctx, 32, -6, 3, 4, SOFT); oval(ctx, 22, 3, 5, 3, ROSE); for (const s of [-1, 1]) stroke(ctx, [[14, -26], [14, -42, 14 + s * 12, -42]], '#fff', 3.600);
  },
  dino(ctx, one, two) {
    for (const [a, b] of [[-34, -6], [-20, -20], [-5, -28], [8, -40]]) shape(ctx, [[a - 8, b + 8], [a - 5, b - 9], [a + 8, b + 3]], two);
    shape(ctx, [[-60, 14], [-36, 6, -24, -12], [-4, -26, 4, -40], [10, -58, 34, -52], [56, -48, 50, -32], [38, -24, 26, -26], [28, 0, 20, 16], [-14, 26, -60, 14]], one);
    for (const a of [-20, 8]) round(ctx, a - 7, 10, 15, 24, 5, one); oval(ctx, 28, -42, 3, 3.600, SOFT); oval(ctx, 38, -32, 4, 2.6, ROSE); oval(ctx, -4, 2, 12, 12, two);
  },
};
function lantern(ctx, kind, x, y, size, one, two, string = 0) {
  if (string) stroke(ctx, [[x, y - string], [x, y - 20 * size]], '#bfe3d4', 2);
  glow(ctx, x, y, 92 * size, one, '90');
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size); ctx.lineWidth = 2.6; ctx.strokeStyle = PALE; ctx.lineJoin = 'round';
  shapes[kind](ctx, one, two); oval(ctx, 0, 4, 15, 11, '#fff6c890');
  ctx.restore();
}
function treeTop(ctx, x, y, s, roll) {
  shape(ctx, [[x - 17 * s, 520], [x - 8 * s, 400, x - 12 * s, y + 20], [x + 12 * s, y + 20], [x + 8 * s, 400, x + 20 * s, 520]], '#4f6a62', false);
  for (const a of [-1, 1]) stroke(ctx, [[x, y + 90 * s], [x + a * 26 * s, y + 50 * s, x + a * 58 * s, y + 20 * s]], '#4f6a62', 9 * s);
  for (const [a, b, r] of [[-72, 6, 44], [72, 6, 44], [-36, -22, 52], [38, -24, 52], [0, -44, 50], [0, 14, 48]]) oval(ctx, x + a * s, y + b * s, r * s, r * .74 * s, LEAF);
  for (let n = 0; n < 13; n++) { const a = roll(-90, 90) * s, b = roll(-66, 24) * s; oval(ctx, x + a, y + b, roll(12, 20) * s, 8 * s, n % 2 ? '#48a78c' : '#267565'); }
}
/** The moon, and what everybody sees in it. */
function moon(ctx, x, y, r) {
  glow(ctx, x, y, r * 2.1, '#ffd77a', 'a0'); oval(ctx, x, y, r, r, '#ffc85c'); oval(ctx, x - r * .03, y - r * .03, r * .95, r * .95, '#ffdc86');
  for (const [a, b, c, d] of [[.52, -.42, .15, .12], [.66, .02, .1, .13], [-.62, .4, .14, .1], [.34, .62, .16, .1], [-.3, -.68, .13, .08], [-.74, -.1, .08, .1]]) oval(ctx, x + a * r, y + b * r, c * r, d * r, '#fbd078');
  const at = (a, b, c, d, t = 0) => oval(ctx, x + a * r, y + b * r, c * r, d * r, '#f6c56e', false, t); // (a rabbit, asleep)
  at(-.12, .14, .3, .21); at(.17, -.05, .17, .15); at(.02, -.32, .06, .19, -.5); at(.2, -.35, .06, .19, .1); at(-.43, .12, .08, .08); at(.12, .31, .16, .06);
}
function rabbit(ctx, x, y, s, { coat = FUR, shirt = ROSE, left = [-20, -26], right = [20, -26], hat = false, shut = false }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const d of [-1, 1]) { oval(ctx, d * 9, -88, 6.500, 23, coat, false, d * .16); oval(ctx, d * 9, -87, 3, 16, EAR, false, d * .16); }
  oval(ctx, -20, -10, 8, 8, '#fff'); oval(ctx, 0, -20, 21, 22, coat); shape(ctx, [[-17, -38], [17, -38], [22, -10, 19, -6], [0, 0, -19, -6], [-22, -10, -17, -38]], shirt, false);
  for (const d of [-1, 1]) oval(ctx, d * 11, -2, 11, 5.500, coat);
  for (const [d, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[d * 14, -34], hand], shirt, 8); oval(ctx, hand[0], hand[1], 5, 5, coat); }
  oval(ctx, 0, -54, 21, 18, coat); for (const d of [-1, 1]) { oval(ctx, d * 14, -48, 5, 3.4, EAR); if (shut) stroke(ctx, [[d * 8 - 3.5, -56], [d * 8, -53, d * 8 + 3.5, -56]], SOFT, 2); else { oval(ctx, d * 8, -56, 2.6, 3.4, SOFT); oval(ctx, d * 8 + 1, -57.500, 1, 1, '#fff'); } }
  shape(ctx, [[-3, -51], [3, -51], [0, -47.500]], '#ff8f96', false); stroke(ctx, [[-5, -45], [-2, -42, 0, -46], [2, -42, 5, -45]], SOFT, 1.5);
  if (hat) { shape(ctx, [[-23, -62], [-24, -88, 0, -90], [24, -88, 23, -62], [15, -70, 10, -61], [4, -71, -3, -61], [-10, -71, -14, -61], [-19, -68, -23, -62]], POMELO, false); oval(ctx, 0, -90, 4, 3, LEAF); oval(ctx, -9, -78, 5, 3, '#e4f09a'); }
  ctx.restore();
}
/** Mooncakes: whole from the side, or cut, with the yolk looking out. */
function mooncake(ctx, x, y, w, h) {
  round(ctx, x - w / 2, y - h, w, h, h * .22, CRUST, false); const many = Math.round(w / 12);
  for (let n = 0; n < many; n++) round(ctx, x - w / 2 + 2 + n * (w - 4) / many, y - h * .84, (w - 4) / many - 2, h * .72, 4, BAKED, false);
  oval(ctx, x, y - h, w / 2, h * .28, BAKED); oval(ctx, x, y - h, w * .38, h * .2, CRUST); oval(ctx, x, y - h, w * .34, h * .16, '#f7cc84');
  for (let n = 0; n < 6; n++) { const a = n * Math.PI / 3; oval(ctx, x + Math.cos(a) * w * .17, y - h + Math.sin(a) * h * .08, w * .07, h * .045, CRUST); }
}
function halfcake(ctx, x, y, r) { // (standing on its cut: paste, and the full moon in the middle)
  for (let n = 0; n < 11; n++) { const a = Math.PI + n * Math.PI / 10; oval(ctx, x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95, r * .15, r * .15, CRUST); }
  shape(ctx, [[x - r, y], [x - r, y - r * 1.02, x, y - r], [x + r, y - r * 1.02, x + r, y]], BAKED, false); shape(ctx, [[x - r * .86, y], [x - r * .86, y - r * .88, x, y - r * .86], [x + r * .86, y - r * .88, x + r * .86, y]], '#a9684a', false);
  shape(ctx, [[x - r * .42, y], [x - r * .42, y - r * .56, x, y - r * .56], [x + r * .42, y - r * .56, x + r * .42, y]], YOLK, false); oval(ctx, x - r * .12, y - r * .3, r * .14, r * .1, '#ffdf8a');
}
function wedge(ctx, x, y, s) { shape(ctx, [[x - 17 * s, y - 20 * s], [x + 17 * s, y - 24 * s], [x + 20 * s, y - 14 * s], [x + 20 * s, y], [x - 17 * s, y]], '#a9684a', false); shape(ctx, [[x - 19 * s, y - 20 * s], [x + 17 * s, y - 26 * s], [x + 21 * s, y - 18 * s]], BAKED, false); box(ctx, x + 13 * s, y - 20 * s, 8 * s, 20 * s, CRUST); shape(ctx, [[x - 17 * s, y - 15 * s], [x - 3 * s, y - 14 * s, x - 3 * s, y - 8 * s], [x - 3 * s, y - 2 * s, x - 17 * s, y - 2 * s]], YOLK, false); }
function pomelo(ctx, x, y, r) { shape(ctx, [[x, y - r * 2.15], [x + r * .5, y - r * 2, x + r * .8, y - r * 1.4], [x + r * 1.25, y, x, y], [x - r * 1.25, y, x - r * .8, y - r * 1.4], [x - r * .5, y - r * 2, x, y - r * 2.15]], POMELO, false); oval(ctx, x - r * .3, y - r * 1.2, r * .22, r * .34, '#e4f09a', false, .4); oval(ctx, x + r * .3, y - r * 2.1, r * .36, r * .16, '#5fae6a', false, -.4); }
function teaParty(ctx, x, y) {
  oval(ctx, x, y + 8, 226, 24, '#ffffff22'); shape(ctx, [[x - 214, y + 2], [x + 214, y + 2], [x + 240, y + 26], [x - 240, y + 26]], '#e88f9c', false);
  for (let n = 0; n < 11; n++) shape(ctx, [[x - 196 + n * 40, y + 2], [x - 178 + n * 40, y + 2], [x - 184 + n * 42, y + 26], [x - 206 + n * 42, y + 26]], '#fbd3cf', false);
  rabbit(ctx, x - 78, y - 14, 1.2, { shirt: '#7fb8e0', hat: true, right: [26, -36] }); rabbit(ctx, x + 66, y - 14, 1.2, { coat: '#e9d3bd', shirt: HONEY, left: [-24, -40], shut: true });
  halfcake(ctx, x - 6, y - 40, 40);
  for (const a of [-1, 1]) round(ctx, x + a * 84 - 7, y - 24, 14, 36, 4, '#8a5a4c', false); round(ctx, x - 122, y - 42, 244, 21, 10, '#b97a5c', false); round(ctx, x - 116, y - 42, 232, 6, 3, '#e0a57e', false);
  wedge(ctx, x - 78, y - 42, 1); wedge(ctx, x + 62, y - 42, .9); // (one piece is missing, nobody saw anything)
  oval(ctx, x + 96, y - 54, 15, 12, AQUA); stroke(ctx, [[x + 84, y - 54], [x + 74, y - 56, x + 72, y - 65]], AQUA, 5); stroke(ctx, [[x + 109, y - 60], [x + 122, y - 54, x + 109, y - 48]], AQUA, 4); oval(ctx, x + 96, y - 66, 4, 3, '#fff');
  for (const a of [-106, 28]) { round(ctx, x + a - 7, y - 52, 14, 10, [2, 2, 6, 6], '#fff', false); stroke(ctx, [[x + a, y - 57], [x + a - 5, y - 64, x + a, y - 72]], '#ffffffa0', 3); }
  rabbit(ctx, x - 176, y + 16, 1.12, { coat: '#d9c9d6', shirt: '#9fd48a', right: [24, -48] }); wedge(ctx, x - 145, y - 32, .7);
  rabbit(ctx, x + 172, y + 16, .86, { shirt: ROSE, left: [-22, -66], right: [22, -66] }); mooncake(ctx, x + 172, y - 44, 74, 24); // (strong for its age)
}
function bridge(ctx, x, y, w, tall) {
  const top = t => y - tall * 4 * t * (1 - t);
  shape(ctx, [[x - 30, y + 14], [x + w / 2, y - tall * 2 + 4, x + w + 30, y + 14], [x + w + 30, y + 34], [x + w * .84, y + 34], [x + w / 2, y - tall * 1.3 + 24, x + w * .16, y + 34], [x - 30, y + 34]], '#e58f78', false);
  stroke(ctx, [[x - 30, y + 14], [x + w / 2, y - tall * 2 + 4, x + w + 30, y + 14]], '#ffd0a8', 7);
  stroke(ctx, [[x, y - 34], [x + w / 2, y - tall * 2 - 34, x + w, y - 34]], '#ffb08c', 6);
  for (let n = 0; n <= 10; n++) { const t = n / 10; box(ctx, x + w * t - 3, top(t) - 38, 6, 44, '#ffb08c'); if (n % 2 === 0) { glow(ctx, x + w * t, top(t) - 48, 24, PALE, 'b0'); oval(ctx, x + w * t, top(t) - 46, 7, 8, PALE); } }
}
function cloud(ctx, x, y, s, color) { round(ctx, x - 80 * s, y, 170 * s, 14 * s, 7 * s, color, false); round(ctx, x - 40 * s, y - 13 * s, 96 * s, 18 * s, 9 * s, color, false); round(ctx, x - 20 * s, y + 9 * s, 140 * s, 11 * s, 5 * s, color, false); }
function paint(ctx, width, height, bleed) {
  const roll = dice(815);
  const twice = (x, draw) => { draw(x); if (x < 300) draw(x + width); if (x > width - 300) draw(x - width); };
  fade(ctx, 0, -bleed, width, bleed + 480, '#0f4a5e', '#1a6a7a', '#34918f', '#8acca4');
  for (let n = 0; n < 100; n++) { const x = roll(0, width), y = roll(-bleed, 300); if (n % 9) oval(ctx, x, y, 1.5, 1.5, '#e8fbe4'); else star(ctx, x, y, 6, '#fff6cf', false, 4); }
  moon(ctx, 936, 222, 160);
  for (const [x, y, s, c] of [[790, 330, 1.2, '#cfe8cfcc'], [1110, 286, 1, '#cfe8cfcc'], [1100, 116, .7, '#cfe8cf99'], [300, 296, .9, '#a9d6c966'], [1540, 300, 1, '#a9d6c966'], [1880, 268, .8, '#a9d6c966']]) twice(x, at => cloud(ctx, at, y, s, c));
  // ---- the town behind the park: half of it is on the balcony, looking up
  for (let n = 0; n < 24; n++) { const x = n * 80, top = 346 + (n * 53) % 62; if (n % 6 === 5) continue; box(ctx, x, top, 68, 140, n % 2 ? '#2c7480' : '#256a76'); for (let k = 0; k < 9; k++) if (roll() < .62) box(ctx, x + 9 + k % 3 * 19, top + 11 + Math.floor(k / 3) * 20, 11, 9, roll() < .8 ? '#ffdf94' : '#a5ece0'); }
  for (let x = 0; x < width; x += 60) { oval(ctx, x + 30, 462, 46, 36 + 9 * Math.sin(x / width * Math.PI * 10), '#23707040'); oval(ctx, x + 30, 474, 42, 30 + 8 * Math.sin(x / width * Math.PI * 14), x / 60 % 2 ? '#2b8276' : '#267669'); }
  fade(ctx, 0, 476, width, 134, '#3f9c7c', '#2a7a6c');
  shape(ctx, [[0, 512], [260, 498, 480, 522], [700, 540, 960, 520], [1200, 500, 1440, 520], [1700, 530, width, 512], [width, 556], [1700, 574, 1440, 566], [1200, 548, 960, 566], [700, 584, 480, 566], [260, 542, 0, 556]], '#a9c99a', false);
  for (let n = 0; n < 70; n++) { const x = roll(0, width), y = roll(n % 2 ? 578 : 486, n % 2 ? 598 : 506); stroke(ctx, [[x, y], [x + 2, y - 9]], '#68bd8c', 2.6); }
  // ---- the pond, with the bridge in it upside down
  oval(ctx, 1470, 524, 270, 74, '#68bd8c'); oval(ctx, 1470, 526, 256, 66, '#1c6b80');
  ctx.save(); ctx.beginPath(); ctx.ellipse(1470, 526, 254, 64, 0, 0, Math.PI * 2); ctx.clip();
  ctx.save(); ctx.translate(0, 986); ctx.scale(1, -1); ctx.globalAlpha = .5; bridge(ctx, 1290, 470, 360, 58); ctx.restore();
  oval(ctx, 1306, 540, 40, 13, '#ffdc86cc'); for (let n = 0; n < 34; n++) { const y = roll(488, 590); box(ctx, roll(1220, 1690), y, roll(20, 54), 2.6, n % 3 ? '#8fd8cf88' : '#ffe9a8aa'); }
  ctx.restore();
  bridge(ctx, 1290, 470, 360, 58);
  person(ctx, 1424, 418, .9, { shirt: ROSE, kind: 'long', skin: 2, right: [24, -56] }); person(ctx, 1500, 414, .98, { shirt: AQUA, kind: 'short', skin: 0, left: [-20, -34], right: [26, -60] });
  stroke(ctx, [[1449, 366], [1462, 338]], '#ffe2b0', 3); stroke(ctx, [[1525, 355], [1542, 324]], '#ffe2b0', 3); lantern(ctx, 'fish', 1464, 358, .36, ROSE, HONEY); lantern(ctx, 'butterfly', 1546, 344, .4, '#b9a0f0', AQUA);
  for (const [x, y, c] of [[1400, 566, '#fff'], [1446, 574, '#ffe9a8'], [1586, 562, '#fff']]) { oval(ctx, x, y + 5, 22, 4, '#8fd8cf88'); oval(ctx, x, y, 17, 9, c); oval(ctx, x + 5, y - 7, 9, 8, c); stroke(ctx, [[x + 5, y - 8], [x + 8, y - 6, x + 11, y - 8]], SOFT, 1.6); shape(ctx, [[x + 13, y - 8], [x + 21, y - 5], [x + 13, y - 3]], YOLK, false); } // (ducks, long asleep)
  for (const [x, y] of [[1258, 550], [1680, 548], [1540, 584]]) { oval(ctx, x, y, 24, 8, '#58b58c'); oval(ctx, x + 22, y + 7, 17, 6, '#6fc79a'); }
  // ---- trees, and what hangs between them
  for (const [x, y, s] of [[640, 122, .95], [1204, 118, .95], [1716, 126, .9]]) treeTop(ctx, x, y, s, roll);
  twice(28, x => treeTop(ctx, x, 116, 1, dice(4)));
  for (const [a, b, low] of [[84, 580, 178], [1264, 1664, 172], [1766, 1904, 128]]) { stroke(ctx, [[a, 120], [(a + b) / 2, low * 2 - 122, b, 120]], '#bfe3d4', 2.6); }
  lantern(ctx, 'rabbit', 176, 214, .92, '#ffe3a0', ROSE, 58); lantern(ctx, 'plane', 336, 238, .95, AQUA, '#ff9f8a', 62); lantern(ctx, 'fish', 494, 214, .92, '#ff9f8a', HONEY, 58);
  lantern(ctx, 'dino', 1356, 226, .84, '#b5e07a', HONEY, 68); lantern(ctx, 'butterfly', 1470, 226, .8, ROSE, '#c9b0f7', 56); lantern(ctx, 'whale', 1584, 216, .84, '#8fc4ff', AQUA, 62);
  lantern(ctx, 'plane', 1830, 216, .74, HONEY, ROSE, 90); lantern(ctx, 'whale', 668, 268, .56, ROSE, '#c9b0f7', 130); lantern(ctx, 'rabbit', 1180, 262, .6, '#ffb9d0', HONEY, 130);
  // ---- who else is up: an owl, a cat with a plan, fireflies
  stroke(ctx, [[640, 240], [622, 216, 576, 212]], '#4f6a62', 9); oval(ctx, 582, 209, 13, 6, '#48a78c');
  oval(ctx, 606, 196, 14, 17, '#c9a98a'); for (const s of [-1, 1]) { shape(ctx, [[606 + s * 13, 186], [606 + s * 12, 172], [606 + s * 3, 181]], '#c9a98a', false); oval(ctx, 606 + s * 6, 191, 6, 6, '#fff'); oval(ctx, 606 + s * 6, 191, 2.6, 3, SOFT); } shape(ctx, [[603, 196], [609, 196], [606, 201]], HONEY, false);
  oval(ctx, 1732, 566, 17, 20, '#f0b98a'); oval(ctx, 1734, 540, 14, 12, '#f0b98a'); for (const s of [-1, 1]) { shape(ctx, [[1734 + s * 13, 536], [1734 + s * 12, 521], [1734 + s * 3, 530]], '#f0b98a', false); oval(ctx, 1734 + s * 5, 540, 2.2, 3, SOFT); } stroke(ctx, [[1718, 582], [1694, 584, 1698, 562]], '#f0b98a', 7);
  for (let n = 0; n < 26; n++) { const x = roll(20, width - 20), y = roll(420, 590); oval(ctx, x, y, 7, 7, '#f4ffb038'); oval(ctx, x, y, 2.2, 2.2, '#f4ffb0'); }
  // ---- a walk before bed
  const walk = [[96, 570, 1.12, { shirt: HONEY, kind: 'buns', skin: 0, right: [27, -52], wow: true }, 'plane', '#ff9f8a', AQUA], [204, 578, 1.2, { shirt: ROSE, kind: 'curls', skin: 3, right: [27, -52] }, 'rabbit', '#fff0d0', ROSE], [318, 572, 1.08, { shirt: AQUA, kind: 'short', skin: 1, right: [27, -52], wow: true }, 'dino', '#b5e07a', HONEY],
    [430, 580, 1.2, { shirt: '#c9b0f7', kind: 'scarf', hair: '#ffd3a0', skin: 2, right: [27, -52] }, 'butterfly', AQUA, ROSE]];
  for (const [x, y, s, look, kind, one, two] of walk) { person(ctx, x, y, s, look); stroke(ctx, [[x + 25 * s, y - 46 * s], [x + 48 * s, y - 92 * s]], '#ffe2b0', 3.6); stroke(ctx, [[x + 48 * s, y - 92 * s], [x + 48 * s, y - 72 * s]], '#fff', 1.6); lantern(ctx, kind, x + 48 * s, y - 52 * s, .6, one, two); }
  person(ctx, 556, 578, 1.42, { shirt: '#8fc4ff', pants: '#4a6a80', kind: 'short', skin: 1, left: [-15, -34], right: [16, -40] }); // (Papa has the smallest one, and its lantern, and its shoes)
  ctx.save(); ctx.translate(574, 512); ctx.rotate(.5); round(ctx, -13, -4, 25, 34, 9, '#ffd3a0', false); oval(ctx, -2, -13, 13, 12, SKIN[1]); shape(ctx, [[-15, -13], [-15, -28, 0, -27], [13, -25, 11, -14], [-2, -21, -15, -13]], '#3f3a4a', false); stroke(ctx, [[-8, -11], [-5, -9, -2, -11]], SOFT, 1.6); stroke(ctx, [[3, -11], [6, -9, 8, -11]], SOFT, 1.6); ctx.restore();
  teaParty(ctx, 924, 562);
  twice(1826, x => { // (pomelos: take a round one. No, rounder)
    round(ctx, x - 74, 536, 150, 44, 6, '#b97a5c', false); for (let n = 0; n < 4; n++) box(ctx, x - 70, 543 + n * 10, 142, 3, '#8a5a4c'); round(ctx, x - 40, 545, 82, 26, 5, '#fff0d0', false); words(ctx, 'POMELOS', x + 1, 564, 15, '#4a7a4a', { most: 74, weight: 950 });
    for (const [a, b] of [[-50, 0], [-17, 0], [17, 0], [50, 0], [-34, 1], [0, 1], [34, 1], [-17, 2], [17, 2], [0, 3]]) pomelo(ctx, x + a, 538 - b * 29, 19);
  });
  wash(ctx, width, height, bleed, { veil: 'rgba(170,205,180,.17)', floor: '#1d5a5c', edge: '#0d3440' });
}

const props = {
  mount: '#f5c869',
  fan(ctx, w, y, h, time) { // (a lantern whose rabbits run round and round. Who's first?)
    block(ctx, 0, y, w, h, '#d8354a', 7); round(ctx, 6, y + 9, w - 12, h - 18, 3, '#ffe9a0', false);
    const foot = y + h - 11, half = w * .36;
    for (let n = 0; n < 2; n++) { // (small at the edges, where they turn round to the other side)
      const t = (n / 2 + .25 + time * .3) % 1, x = w / 2 + (t * 2 - 1) * half, s = Math.min(1, .35 + Math.sin(t * Math.PI) * .95), hop = Math.abs(Math.sin(t * Math.PI * 4)) * 3, color = n ? '#c2336b' : '#4b2f86';
      const at = (a, b, c, d, turn = 0) => oval(ctx, x + a * s, foot - hop - b * s, c * s, d * s, color, false, turn);
      at(-2.5, 6.5, 8.5, 6.2); at(6.5, 12.5, 5, 4.8); at(1.5, 20, 2, 6, -.75); at(6, 21, 2, 6, -.2); at(-11, 8, 3, 3); at(4, 1.6, 4.5, 1.8);
      oval(ctx, x + 8 * s, foot - hop - 13.5 * s, 1.1, 1.3, '#fff');
    }
    for (const a of [0, 1]) box(ctx, 5 + a * (w - 13), y + 7, 3, h - 14, '#d8354a');
    box(ctx, 5, y + 4.5, w - 10, 3, '#ffd45e'); box(ctx, 5, y + h - 7.5, w - 10, 3, '#ffd45e');
  },
  lamp(ctx, w, y, h, time) { // (flight number 815, from the balcony to the kitchen)
    const cy = y + h * .56;
    oval(ctx, w / 2, y + h / 2, w * .58, h * .85, 'rgba(255,214,120,.22)');
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    shape(ctx, [[1.3, y + 1.3], [w * .13, y + 1.3], [w * .25, y + 11], [w * .06, y + 16]], '#ffd45e');
    shape(ctx, [[2, y + 11], [w * .2, y + 5, w * .42, y + 4], [w * .5, y + 1.2, w * .62, y + 1.2], [w * .74, y + 2, w * .78, y + 5], [w - 7, y + 7, w - 7, cy], [w - 8, y + h - 2, w * .7, y + h - 1.3], [w * .3, y + h - 1.3], [w * .1, y + h - 3, 2, y + 11]], '#ff5f86');
    shape(ctx, [[w * .52, y + 9.5], [w * .54, y + 3.5, w * .62, y + 3.5], [w * .72, y + 4, w * .75, y + 9.5]], '#c9f7ff', false);
    for (const a of [.24, .35, .46]) oval(ctx, w * a, y + 12, 3.6, 3.6, '#fff1a8');
    shape(ctx, [[w * .38, y + 17], [w * .64, y + 17], [w * .5, y + h - 1.3], [w * .24, y + h - 1.3]], '#ffd45e');
    eye(ctx, w * .82, y + 12, 1.8); stroke(ctx, [[w * .8, y + 19], [w * .84, y + 22, w * .88, y + 18]], PROP, 1.6);
    const spin = 5 + 7.500 * Math.abs(Math.cos(time * 9)); oval(ctx, w - 4, cy, 2.8, spin, '#fff', true); oval(ctx, w - 4.5, cy, 3, 3, '#ffd45e', true);
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, '#ffe9a8', 6); round(ctx, 5, y + 5, w - 10, h - 10, 4, '#8a2f55', false);
    words(ctx, 'PLEASE SHARE', w / 2, y + 17, 9, '#fff', { most: w - 17, weight: 900 }); words(ctx, 'THE YOLK', w / 2, y + 31, 13, '#ffd45e', { most: w - 17, weight: 950 });
  },
  table(ctx, w, top, pole, base) { // (a tin that was full of mooncakes. Now: buttons)
    trestle(ctx, pole, base, '#c97a3f');
    block(ctx, 0, top.y, w, top.h, '#e8457a', 4); box(ctx, 2.5, top.y + 2.5, w - 5, 3.4, '#ffd45e');
    for (let n = 0; n < 5; n++) { const a = (n + .5) * w / 5; for (const s of [-1, 1]) oval(ctx, a + s * 2.6, top.y + top.h - 5.5, 2.4, 1.9, '#ffd9e4'); oval(ctx, a, top.y + top.h - 5.5, 1.3, 1.3, '#ffd45e'); }
    if (pole.h > 44) block(ctx, pole.x, pole.y + 14, pole.w, 9, '#ffd45e', 2);
  },
  aunty(ctx, object, time) {
    helper(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 24) return;
    const cx = stool.x + stool.w / 2, cy = stool.y + stool.h / 2 + 4;
    box(ctx, stool.x + 2.5, stool.y + 2.5, stool.w - 5, 5, '#ffd45e');
    if (stool.h > 44) { oval(ctx, cx, cy, 12, 12, '#ffe39a'); oval(ctx, cx - 2, cy + 3, 5.5, 4, '#d8954a'); oval(ctx, cx + 3.5, cy - 1, 3.2, 3, '#d8954a'); for (const [a, t] of [[1, -.4], [5, .1]]) oval(ctx, cx + a, cy - 6, 1.4, 4, '#d8954a', false, t); }
  },
};
const helper = stander({ // (from the residents' committee: he has hung up two hundred of these)
    shirt: '#ffb52e', pants: '#3a3f7a', hair: '#8d8790', skin: '#e3a878', handle: '#e8457a', stool: '#d8354a',
    chest(ctx, cx, y, w, unit) { box(ctx, cx - 1, y + 3, 2, 33 * unit, '#c97a1f'); for (const s of [-1, 1]) round(ctx, cx + s * w * .25 - 5, y + 22 * unit, 10, 9 * unit, 2, '#ffdf94', false); round(ctx, cx + w * .1, y + 9 * unit, 9, 7 * unit, 1.5, '#fff', false); },
    hat(ctx, cx, y, w, unit) { ctx.lineWidth = 1.5; ctx.strokeStyle = PROP; for (const a of [-5, 4]) oval(ctx, cx + a, y + 17 * unit, 4.4, 4.2 * unit, '#ffffff50', true); },
    tool(ctx, { x, y, w, h }) { // (a little fish, with batteries)
      block(ctx, x, y, w, h, '#3fd0c4', 5); eye(ctx, x + w * .32, y + h * .42, 1.5); box(ctx, x + w * .56, y + 3, 1.6, h - 6, '#d7fff6'); box(ctx, x + w * .74, y + 4, 1.6, h - 8, '#d7fff6');
    },
});
export const midautumn = { width: TILE, paint, props };
