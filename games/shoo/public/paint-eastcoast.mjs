// 🌴 East Coast on the long weekend: one big sun over the ships, a kite the palm won't give back, the largest sandcastle ever, a tent
// that fights, somebody else's picnic (a monkey's, now), and a sailing club where the boats have legs. Mostly, though: sky.
import { dice, eye, fade, oval, round, shape, star, stroke, wash, words, box } from './scenekit.mjs';

const CORAL = '#ef9a86', SAIL = '#fffaf0', TEAL = '#6fc3c0', DEEP = '#4f9fa6', LEMON = '#ffe39a', LILAC = '#bfa9d6', LEAF = '#7fbf95', PALM = '#5fa884', WOOD = '#c39270', INKY = '#6a5a6c', SAND = '#f4d9a8', WET = '#e3bf8c', SKY = '#9cc9e2', ROSE = '#f7bfb4';
const SKINS = ['#f6cda8', '#dba377', '#b27a54', '#8f5f43', '#e8b68c'], HAIRS = ['#5a4a58', '#74544a', '#4d4658', '#e4dfe2'];
const rr = (ctx, x, y, w, h, r, color) => round(ctx, x, y, w, h, r, color, false);
const sh = (ctx, points, color) => shape(ctx, points, color, false);

/** Somebody at the beach, about 100 high at size 1, feet (or seat) at (x, y). `pose`: stand, sit, bike or none (no legs). */
function folk(ctx, x, y, s, { skin = 0, hair = HAIRS[0], kind = 'short', shirt = TEAL, pants = '#8a9cc0', left = [-22, -32], right = [22, -32], pose = 'stand', face = 'smile', flip = 1, skirt, stripes, tilt = 0, vest }, more, behind) {
  const tone = SKINS[skin];
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); ctx.rotate(tilt);
  if (pose === 'sit' || pose === 'none') ctx.translate(0, 27);
  behind?.(ctx);
  if (pose === 'stand') for (const a of [-7, 7]) { rr(ctx, a - 5, -32, 10, 30, 4, tone); rr(ctx, a - 6, -34, 12, 16, 4, skirt ? shirt : pants); oval(ctx, a + 1, -2, 8, 4, INKY); }
  if (pose === 'bike') { stroke(ctx, [[2, -32], [18, -24], [8, -2]], tone, 9); stroke(ctx, [[-4, -32], [14, -30], [6, -12]], pants, 11); }
  if (kind === 'long') rr(ctx, -17, -84, 34, 36, 13, hair);
  if (kind === 'scarf') sh(ctx, [[-17, -78], [-20, -56, -14, -46], [14, -46], [20, -56, 17, -78]], hair);
  if (kind === 'buns') for (const a of [-1, 1]) oval(ctx, a * 14, -92, 7.5, 7.5, hair);
  if (kind === 'bun') oval(ctx, 0, -98, 8, 8, hair);
  rr(ctx, -15, -63, 30, 37, 11, shirt);
  if (skirt) sh(ctx, [[-12, -42], [12, -42], [21, -16], [0, -11, -21, -16]], shirt);
  if (stripes) for (const b of [-54, -45, -36]) box(ctx, -15, b, 30, 4, stripes);
  if (vest) { rr(ctx, -15, -61, 12, 32, 5, vest); rr(ctx, 3, -61, 12, 32, 5, vest); box(ctx, -15, -46, 30, 4, SAIL); }
  if (pose === 'sit') { stroke(ctx, [[-4, -32], [18, -42, 32, -31]], pants, 12); stroke(ctx, [[2, -30], [24, -36, 40, -30]], tone, 9); oval(ctx, 42, -33, 5, 7, tone); }
  for (const [a, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[a * 11, -55], [a * 20, -48, ...hand]], tone, 7); stroke(ctx, [[a * 11, -55], [a * 15, -52]], shirt, 10); oval(ctx, ...hand, 5, 5, tone); }
  if (kind === 'curls') for (let n = 0; n < 9; n++) oval(ctx, Math.cos(n * .46 + 2.75) * 16, -80 + Math.sin(n * .46 + 2.75) * 14, 7.5, 7.5, hair);
  oval(ctx, 0, -79, 17, 17, hair); oval(ctx, 0, -75, 14, 13, tone);
  if (kind === 'cap') { sh(ctx, [[-16, -83], [-16, -99, 0, -99], [16, -99, 16, -83]], hair); rr(ctx, -4, -87, 27, 5, 2.5, hair); }
  if (kind === 'straw') { oval(ctx, 0, -86, 27, 6, '#f3dca6'); sh(ctx, [[-14, -87], [-12, -104, 0, -104], [12, -104, 14, -87]], '#f8e8bd'); box(ctx, -14, -91, 28, 4, CORAL); }
  for (const a of [-5.5, 5.5]) { if (face === 'nap') stroke(ctx, [[a - 3, -76], [a, -73, a + 3, -76]], INKY, 2); else if (face === 'glee') stroke(ctx, [[a - 3, -75], [a, -79, a + 3, -75]], INKY, 2); else eye(ctx, a, -76, 1.9, INKY); oval(ctx, a * 1.7, -70.5, 3.2, 2, '#f58f8699'); }
  if (face === 'wow') oval(ctx, 0, -67.5, 3, 3.8, '#a8555a'); else if (face === 'hmm') stroke(ctx, [[-4, -67], [0, -69.5, 4, -67]], INKY, 2); else sh(ctx, [[-4, -70.5], [4, -70.5], [0, -63.5, -4, -70.5]], '#a8555a');
  more?.(ctx);
  ctx.restore();
}
// ---- things that grow
function frond(ctx, x, y, turn, long, droop, color) {
  const ex = x + Math.cos(turn) * long, ey = y + Math.sin(turn) * long + droop, cx = x + Math.cos(turn) * long * .62, cy = y + Math.sin(turn) * long * 1.05 - droop * .12;
  const at = t => [(1 - t) ** 2 * x + 2 * t * (1 - t) * cx + t * t * ex, (1 - t) ** 2 * y + 2 * t * (1 - t) * cy + t * t * ey];
  const edge = [];
  for (let n = 0; n <= 10; n++) { const [a, b] = at(n / 10); edge.push([a, b - 5 * Math.sin(Math.PI * n / 10) - 1.5]); }
  for (let n = 16; n >= 1; n--) { const t = n / 16, [a, b] = at(t), hang = n % 2 ? 19 * Math.sin(Math.PI * Math.min(1, t * .85 + .1)) + 3 : 4; edge.push([a - Math.cos(turn) * (n % 2 ? -5 : 3), b + hang]); }
  sh(ctx, edge, color); stroke(ctx, [[x, y], [cx, cy, ex, ey]], '#a9d8ae', 1.8);
}
function palm(ctx, x, low, top, lean, size, far = false) {
  const tx = x + lean, my = (top + low) / 2, bend = x + lean * .1;
  sh(ctx, [[x - 12 * size, low], [bend - 6 * size, my, tx - 5 * size, top], [tx + 5 * size, top], [bend + 8 * size, my, x + 12 * size, low]], far ? '#cba488' : WOOD);
  for (let n = 1; n < 13; n++) { const t = n / 13, a = (1 - t) ** 2 * x + 2 * t * (1 - t) * bend + t * t * tx, b = low + (top - low) * t, w = (11 - 6 * t) * size; stroke(ctx, [[a - w * .8, b], [a, b + 3, a + w * .8, b]], '#dbb596', 2); }
  [[-3.02, 84, 44], [-.12, 84, 44], [-2.72, 92, 26], [-.42, 92, 26], [-2.35, 84, 14], [-.8, 84, 14], [-1.95, 66, 6], [-1.2, 66, 6]].forEach(([a, long, droop], n) => frond(ctx, tx, top, a, long * size, droop * size, [PALM, '#74b891', '#6ab08a'][n % 3]));
  for (const [a, b] of [[-8, 7], [7, 8], [0, 14]]) { oval(ctx, tx + a * size, top + b * size, 8 * size, 8.500 * size, '#a98068'); oval(ctx, tx + (a - 2) * size, top + (b - 3) * size, 2.6 * size, 2 * size, '#cba68c'); }
}
function tuft(ctx, x, y, s) { for (const [a, b] of [[-14, -15], [-7, -25], [0, -30], [8, -22], [14, -13]]) stroke(ctx, [[x + a * .25 * s, y], [x + a * .4 * s, y + b * .6 * s, x + a * s, y + b * s]], b < -20 ? LEAF : '#a5d1a2', 3.2 * s); }
// ---- far away
function drift(ctx, x, y, w, color) { // (one stroke of a wide brush, and a smaller one)
  const h = w * .06;
  sh(ctx, [[x - w * .5, y + 2], [x - w * .3, y - h * .5, x - w * .2, y - h * .5], [x - w * .1, y - h * 1.9, x + w * .04, y - h * 1.1], [x + w * .16, y - h * 1.7, x + w * .24, y - h * .4], [x + w * .38, y - h * .5, x + w * .5, y + 1], [x + w * .2, y + h * .5, x, y + h * .35], [x - w * .24, y + h * .6, x - w * .5, y + 2]], color);
  sh(ctx, [[x - w * .1, y + h * 1.25], [x + w * .1, y + h * .75, x + w * .34, y + h * 1.1], [x + w * .12, y + h * 1.75, x - w * .1, y + h * 1.25]], color);
}
function puff(ctx, x, y, s, color, light) {
  for (const [a, b, r] of [[-52, 0, 22], [-22, -15, 31], [18, -21, 36], [54, -4, 25]]) oval(ctx, x + a * s, y + b * s, r * s, r * .82 * s, color);
  rr(ctx, x - 80 * s, y - 2 * s, 168 * s, 20 * s, 10 * s, color); for (const [a, b, r] of [[-26, -18, 21], [13, -25, 25]]) oval(ctx, x + a * s, y + b * s, r * s, r * .7 * s, light);
}
function ship(ctx, x, y, s, hull, load) {
  sh(ctx, [[x, y - 2 * s], [x + 128 * s, y - 2 * s], [x + 142 * s, y - 9 * s], [x + 128 * s, y + 17 * s], [x + 10 * s, y + 17 * s]], hull); box(ctx, x + 8 * s, y + 11 * s, 122 * s, 3 * s, '#ffffff70');
  rr(ctx, x + 8 * s, y - 34 * s, 19 * s, 33 * s, 2, SAIL); for (const b of [-29, -21, -13]) box(ctx, x + 11 * s, y + b * s, 13 * s, 3 * s, '#a7bccb'); box(ctx, x + 13 * s, y - 43 * s, 7 * s, 10 * s, hull);
  if (load === 'boxes') for (let n = 0; n < 7; n++) for (let k = 0; k < 1 + (n * 5 + 2) % 3; k++) box(ctx, x + (33 + n * 13) * s, y - (k + 1) * 9 * s - 2 * s, 12 * s, 8.4 * s, [CORAL, '#8fbcc8', LEMON, LILAC][(n + k * 2) % 4]);
  if (load === 'cranes') for (const a of [46, 76, 106]) { stroke(ctx, [[x + a * s, y - 2 * s], [x + a * s, y - 27 * s], [x + (a + 17) * s, y - 14 * s]], '#a893a8', 3 * s); }
  if (load === 'tanks') for (const a of [48, 74, 100]) { oval(ctx, x + a * s, y - 4 * s, 11.5 * s, 13 * s, '#f6d9c6'); }
}
function dinghy(ctx, x, y, s, one, two, hull, way = 1, crew = 1) { // (out on the water)
  ctx.save(); ctx.translate(x, y); ctx.scale(s * way, s);
  oval(ctx, 0, 4, 44, 4, '#ffffffa0'); stroke(ctx, [[-4, 0], [-4, -92]], WOOD, 3); sh(ctx, [[0, -90], [38, -44, 34, -12], [0, -10]], one); sh(ctx, [[0, -58], [24, -58], [34, -32], [0, -32]], two); sh(ctx, [[-8, -80], [-14, -38, -32, -12], [-8, -12]], SAIL);
  if (crew) { oval(ctx, 10, -11, 6, 6, SKINS[2]); oval(ctx, 10, -14, 6.4, 4, LEMON); }
  sh(ctx, [[-36, -7], [40, -7], [32, 5, 22, 5], [-24, 5], [-32, 4, -36, -7]], hull); ctx.restore();
}
function ashore(ctx, x, y, s, one, two, hull, mark) { // (and on its trolley, in the sand)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke(ctx, [[-10, -20], [-10, -168]], WOOD, 4); sh(ctx, [[-6, -164], [44, -96, 46, -38], [-6, -34]], one);
  sh(ctx, [[-6, -112], [30, -112], [41, -82], [-6, -82]], two); stroke(ctx, [[-8, -34], [48, -37]], WOOD, 3.4);
  for (const b of [-138, -62]) stroke(ctx, [[-4, b], [b < -100 ? 8 : 20, b + 1]], '#ffffff90', 2.4);
  if (mark === 'fish') { oval(ctx, 12, -58, 11, 7, SAIL); sh(ctx, [[3, -58], [-3, -65], [-3, -51]], SAIL); eye(ctx, 17, -59, 1.6, INKY); } else star(ctx, 14, -58, 10, SAIL);
  sh(ctx, [[-56, -28], [58, -28], [46, -6, 34, -5], [-40, -5], [-54, -8, -56, -28]], hull); box(ctx, -54, -23, 109, 4, SAIL); oval(ctx, -20, -3, 7.5, 7.5, INKY); oval(ctx, -20, -3, 3.4, 3.4, SAIL); stroke(ctx, [[24, -5], [32, 4]], INKY, 4); ctx.restore();
}
// ---- on the path
function wheel(ctx, x, y, r) { ctx.strokeStyle = INKY; ctx.lineWidth = 3; oval(ctx, x, y, r, r, '#ffffff66', true); for (let n = 0; n < 3; n++) { const a = n * Math.PI / 3 + .3; stroke(ctx, [[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], '#ffffffb0', 1); } }
function bike(ctx, x, y, s, color, who, more) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  wheel(ctx, -26, -15, 15); wheel(ctx, 27, -15, 15); stroke(ctx, [[-26, -15], [-10, -40], [18, -42], [2, -15], [-26, -15]], color, 4); stroke(ctx, [[2, -15], [-11, -43]], color, 4); stroke(ctx, [[27, -15], [18, -42], [16, -53], [25, -56]], color, 4); rr(ctx, -20, -47, 19, 5, 2.5, INKY);
  folk(ctx, -9, -13, .84, { pose: 'bike', left: [27, -48], right: [36, -50], ...who }, c => { sh(c, [[-17, -82], [-17, -101, 0, -101], [17, -101, 17, -82]], who.helmet ?? SAIL); for (const a of [-7, 0, 7]) stroke(c, [[a, -97], [a * 1.25, -88]], '#ffffff', 2.4); });
  more?.(ctx); ctx.restore();
}
function otter(ctx, x, y, s, up) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const FUR = '#a98873', PALE = '#ecd3bd';
  if (up) { stroke(ctx, [[-6, -5], [-22, 0]], FUR, 7); oval(ctx, 0, -18, 10, 18, FUR); oval(ctx, 2, -16, 6, 13, PALE); stroke(ctx, [[-3, -23], [8, -19]], FUR, 4); ctx.translate(2, -40); }
  else { stroke(ctx, [[-22, -11], [-36, -8, -45, -1]], FUR, 7); oval(ctx, -5, -12, 22, 10, FUR); for (const a of [-17, -9, 5, 12]) rr(ctx, a, -8, 6, 9, 3, FUR); ctx.translate(18, -21); }
  for (const a of [-7, 7]) oval(ctx, a, -8, 3.6, 3.6, FUR); oval(ctx, 0, 0, 11.5, 10.5, FUR); oval(ctx, 3, 4, 7.500, 5.5, PALE); oval(ctx, 4, 1, 2.6, 2, INKY); for (const a of [-2, 8]) eye(ctx, a, -3, 1.5, INKY);
  ctx.restore();
}
// ---- on the sand
function castle(ctx, x, y) {
  const WALL = '#e9c388', LIGHT = '#f9e2b2', SHADE = '#cfa066';
  const tower = (a, top, w, low, roof) => {
    rr(ctx, a - w / 2, top, w, low - top, 3, WALL); box(ctx, a - w / 2 + 3, top + 6, 5, low - top - 8, LIGHT); box(ctx, a + w / 2 - 6, top + 6, 6, low - top - 6, '#dcb074');
    rr(ctx, a - w / 2 - 4, top - 2, w + 8, 10, 3, LIGHT); for (let n = 0; n < 4; n++) rr(ctx, a - w / 2 - 4 + n * (w + 8) / 4 + 1, top - 10, (w + 8) / 4 - 4, 11, 2, LIGHT);
    if (roof) { sh(ctx, [[a - w / 2 - 2, top - 4], [a, top - 40], [a + w / 2 + 2, top - 4]], WALL); stroke(ctx, [[a - w * .3, top - 10], [a, top - 5, a + w * .3, top - 10]], LIGHT, 3); stroke(ctx, [[a - w * .16, top - 23], [a, top - 19, a + w * .16, top - 23]], LIGHT, 3); }
  };
  oval(ctx, x, y + 2, 146, 12, WET); oval(ctx, x, y + 3, 132, 7, '#9fd8d2'); // (the moat)
  tower(x - 38, y - 128, 34, y - 40); tower(x + 42, y - 136, 36, y - 40); tower(x, y - 166, 44, y - 60, true);
  tower(x - 88, y - 88, 40, y, true); tower(x + 90, y - 82, 42, y);
  sh(ctx, [[x - 74, y], [x - 68, y - 72], [x + 72, y - 72], [x + 78, y]], WALL); for (let n = 0; n < 9; n++) rr(ctx, x - 70 + n * 16, y - 82, 11, 13, 2, LIGHT); box(ctx, x - 70, y - 71, 142, 4, LIGHT);
  sh(ctx, [[x - 24, y], [x - 24, y - 50, x, y - 50], [x + 24, y - 50, x + 24, y]], SHADE); for (const [a, b] of [[x - 7, y - 142], [x - 88, y - 60], [x + 90, y - 54], [x - 38, y - 106], [x + 42, y - 112]]) rr(ctx, a - 5, b, 11, 17, [6, 6, 1, 1], SHADE);
  for (const [a, b, c] of [[-54, -48, SAIL], [-44, -20, ROSE], [47, -46, ROSE], [58, -20, SAIL], [-97, -24, SAIL], [98, -22, '#c9e4df']]) { sh(ctx, [[x + a, y + b + 6], [x + a - 12, y + b - 4, x + a, y + b - 7], [x + a + 12, y + b - 4, x + a, y + b + 6]], c); for (const d of [-3, 3]) stroke(ctx, [[x + a, y + b + 4], [x + a + d, y + b - 4]], '#e6c9a8', 1); }
  for (const [a, b, c] of [[0, -205, TEAL], [-88, -127, LILAC]]) { stroke(ctx, [[x + a, y + b], [x + a, y + b - 26]], WOOD, 3); sh(ctx, [[x + a, y + b - 27], [x + a + 25, y + b - 19], [x + a, y + b - 10]], c); }
  oval(ctx, x, y - 21, 13, 13, HAIRS[1]); oval(ctx, x, y - 18, 11, 10.5, SKINS[4]); for (const a of [-4.5, 4.5]) eye(ctx, x + a, y - 19, 1.6, INKY); sh(ctx, [[x - 4, y - 14], [x + 4, y - 14], [x, y - 8, x - 4, y - 14]], '#a8555a'); for (const a of [-12, 12]) oval(ctx, x + a, y - 4, 5, 4, SKINS[4]); // (somebody has moved in)
}
function tent(ctx, x, y) { // (round one goes to the tent)
  sh(ctx, [[x - 98, y - 8], [x - 104, y - 62, x - 66, y - 58], [x - 58, y - 118, x - 8, y - 92], [x + 26, y - 128, x + 52, y - 74], [x + 108, y - 82, x + 96, y - 6], [x + 40, y + 5, x, y], [x - 60, y + 6, x - 98, y - 8]], TEAL);
  sh(ctx, [[x - 66, y - 58], [x - 52, y - 24, x - 60, y], [x - 24, y + 3], [x - 32, y - 46, x - 8, y - 92], [x - 58, y - 118, x - 66, y - 58]], '#93d6d0'); sh(ctx, [[x + 52, y - 74], [x + 34, y - 40, x + 48, y], [x + 76, y + 1], [x + 72, y - 42, x + 80, y - 74]], '#93d6d0');
  sh(ctx, [[x - 14, y - 1], [x - 10, y - 52, x + 10, y - 56], [x + 26, y - 40, x + 32, y]], '#5f8f9c'); rr(ctx, x - 84, y - 50, 19, 15, 3, LEMON); stroke(ctx, [[x - 81, y - 46], [x - 68, y - 38]], '#e6bd72', 2); // (already mended once)
  stroke(ctx, [[x - 52, y - 80], [x - 78, y - 160, x - 20, y - 154]], SAIL, 4); stroke(ctx, [[x + 40, y - 88], [x + 62, y - 156, x + 98, y - 122], [x + 112, y - 104, x + 96, y - 96]], SAIL, 4);
  for (const a of [0, 15]) { stroke(ctx, [[x + 6 + a, y - 14], [x + 12 + a * 1.5, y - 2]], '#8a9cc0', 11); oval(ctx, x + 14 + a * 1.7, y + 1, 8, 5, SKINS[2]); }
  for (const [a, b, r] of [[-116, -50, -.4], [118, -56, .5]]) for (const d of [-8, 4]) stroke(ctx, [[x + a, y + b + d], [x + a + Math.sign(a) * 9, y + b + d - 4 + r]], '#ffffff', 3);
}
function shelter(ctx, x, y) {
  for (const a of [18, 206]) { rr(ctx, x + a, y - 116, 12, 116, 2, '#d9b094'); box(ctx, x + a + 2, y - 114, 3, 112, '#edcbb0'); }
  rr(ctx, x + 30, y - 98, 176, 62, 3, '#f8e6cc'); for (let n = 0; n < 6; n++) sh(ctx, [[x + 30 + n * 29.3, y - 98], [x + 59.3 + n * 29.3, y - 98], [x + 55 + n * 29.3, y - 84, x + 44.6 + n * 29.3, y - 82], [x + 34 + n * 29.3, y - 84, x + 30 + n * 29.3, y - 98]], [CORAL, SAIL, TEAL, SAIL, LEMON, SAIL][n]);
  sh(ctx, [[x - 22, y - 112], [x + 48, y - 164], [x + 188, y - 164], [x + 258, y - 112]], '#dd9a83'); sh(ctx, [[x + 48, y - 164], [x + 78, y - 180], [x + 158, y - 180], [x + 188, y - 164]], '#e9ac94');
  for (let n = 0; n < 8; n++) stroke(ctx, [[x + 56 + n * 18, y - 160], [x - 6 + n * 35.500, y - 117]], '#ecb7a2', 3); rr(ctx, x - 26, y - 116, 288, 9, 4, '#f3d3bd');
  rr(ctx, x + 74, y - 142, 90, 25, 5, SAIL); words(ctx, 'BBQ PIT 7', x + 119, y - 124, 15, '#b9705f', { most: 78, weight: 950 });
}
function monkey(ctx, x, y, s) { // (on holiday)
  const FUR = '#b08a73', PALE = '#f3d3b8'; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke(ctx, [[-30, -8], [-62, -4, -60, -34], [-58, -52, -72, -50]], FUR, 7); rr(ctx, -50, -34, 34, 34, 12, LILAC); rr(ctx, -42, -52, 32, 30, 12, '#d3c2e6'); // (cushions)
  stroke(ctx, [[2, -12], [28, -36, 44, -8]], FUR, 11); stroke(ctx, [[8, -10], [38, -46, 26, -26], [30, -24, 48, -28]], FUR, 10); oval(ctx, 51, -30, 6, 9, PALE); oval(ctx, 49, -7, 10, 6, PALE);
  oval(ctx, -8, -24, 23, 22, FUR); oval(ctx, -3, -22, 15, 16, PALE); stroke(ctx, [[-20, -36], [-42, -44, -40, -66]], FUR, 8);
  stroke(ctx, [[6, -34], [22, -40, 24, -50]], FUR, 8); oval(ctx, 28, -58, 11, 10.5, '#a9cf9a'); oval(ctx, 28, -66, 8, 3.4, SAIL); stroke(ctx, [[28, -66], [32, -82], [38, -84]], CORAL, 2.6);
  for (const a of [-20, 20]) { oval(ctx, -16 + a, -66, 8, 9, FUR); oval(ctx, -16 + a, -66, 4.6, 5.6, PALE); } oval(ctx, -16, -66, 20, 19, FUR); oval(ctx, -22, -69, 8.500, 9, PALE); oval(ctx, -9, -69, 8.500, 9, PALE); oval(ctx, -15.5, -58, 13, 9, PALE);
  for (const a of [-29, -14]) rr(ctx, a, -75, 13, 10, 4, INKY); stroke(ctx, [[-33, -73], [1, -73]], INKY, 2.6); for (const a of [-26, -11]) stroke(ctx, [[a, -68], [a + 4, -73]], '#ffffffb0', 2); stroke(ctx, [[-23, -57], [-15, -50, -8, -58]], INKY, 2.2);
  oval(ctx, -16, -83, 26, 5, '#f3dca6'); sh(ctx, [[-30, -84], [-28, -100, -16, -100], [-4, -100, -2, -84]], '#f8e8bd'); box(ctx, -30, -88, 28, 4, TEAL); ctx.restore();
}
function mat(ctx, x, y, w, one, two) { // (checked, and lying down)
  const deep = 28, at = (u, v) => [x + (u - .5) * (w - 34 * (1 - v)), y - deep * (1 - v)];
  sh(ctx, [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], one);
  for (let r = 0; r < 3; r++) for (let n = 0; n < 12; n++) if ((n + r) % 2) sh(ctx, [at(n / 12, r / 3), at((n + 1) / 12, r / 3), at((n + 1) / 12, (r + 1) / 3), at(n / 12, (r + 1) / 3)], two);
}
function melon(ctx, x, y, s) { sh(ctx, [[x - 18 * s, y - 13 * s], [x + 18 * s, y - 13 * s], [x + 15 * s, y + 4 * s, x, y + 4 * s], [x - 15 * s, y + 4 * s, x - 18 * s, y - 13 * s]], '#9ccb9a'); sh(ctx, [[x - 14 * s, y - 13 * s], [x + 14 * s, y - 13 * s], [x + 11 * s, y, x, y], [x - 11 * s, y, x - 14 * s, y - 13 * s]], '#f5b3a8'); for (const a of [-6, 0, 6]) oval(ctx, x + a * s, y - 8 * s, 1.2 * s, 1.8 * s, INKY); }
function basket(ctx, x, y, s) { stroke(ctx, [[x - 15 * s, y - 22 * s], [x, y - 48 * s, x + 15 * s, y - 22 * s]], WOOD, 3.4 * s); sh(ctx, [[x - 21 * s, y - 23 * s], [x + 21 * s, y - 23 * s], [x + 16 * s, y], [x - 16 * s, y]], '#dcb184'); for (const b of [-16, -8]) box(ctx, x - 17 * s, y + b * s, 34 * s, 2.4 * s, '#f0d2a8'); }
function club(ctx, x, y) {
  box(ctx, x, y - 82, 208, 82, '#fdf3e4'); box(ctx, x + 22, y - 156, 128, 76, SAIL); // (two floors, the upper one with the view)
  for (const [a, w] of [[34, 30], [71, 30], [108, 30]]) { rr(ctx, x + a, y - 140, w, 32, 3, SKY); stroke(ctx, [[x + a + 5, y - 116], [x + a + 14, y - 135]], '#ffffff90', 3); }
  sh(ctx, [[x + 6, y - 152], [x + 34, y - 190, x + 86, y - 194], [x + 140, y - 190, x + 168, y - 152]], '#f3ae9b'); for (const a of [40, 86, 132]) stroke(ctx, [[x + 86 + (a - 86) * .3, y - 192], [x + a, y - 154]], '#fbd2c4', 4);
  rr(ctx, x - 8, y - 86, 224, 8, 3, '#e3c4a4'); for (let n = 0; n < 16; n++) box(ctx, x - 5 + n * 14.4, y - 106, 2.4, 21, '#e3c4a4'); rr(ctx, x - 8, y - 109, 224, 5, 2.5, '#d3aa88');
  rr(ctx, x + 14, y - 72, 134, 26, 5, DEEP); words(ctx, 'SAILING CLUB', x + 81, y - 53.5, 16, SAIL, { most: 120, weight: 950 });
  rr(ctx, x + 14, y - 40, 60, 40, 2, '#c7dfe0'); for (const a of [22, 34, 46, 58]) rr(ctx, x + a, y - 35, 8, 35, 4, [CORAL, LEMON, LILAC, LEAF][(a - 22) / 12]); rr(ctx, x + 160, y - 66, 34, 66, [17, 17, 0, 0], '#b7d9dc'); box(ctx, x + 176, y - 66, 2.4, 66, SAIL);
  ctx.strokeStyle = SAIL; ctx.lineWidth = 7; oval(ctx, x + 117, y - 21, 12, 12, '#fdf3e4', true); ctx.strokeStyle = CORAL; ctx.setLineDash([9, 10]); oval(ctx, x + 117, y - 21, 12, 12, '#0000', true); ctx.setLineDash([]);
}
const loop = [[4, 3], [3, 7], [2, 13]]; // (the waterline: it ends where it begins)
const tide = x => 482 + loop.reduce((sum, [a, k]) => sum + a * Math.sin(x / 1920 * Math.PI * 2 * k + k), 0);
function strip(ctx, width, up, color) { const edge = [[0, 612]]; for (let x = 0; x <= width; x += 16) edge.push([x, tide(x) - up]); edge.push([width, 612]); sh(ctx, edge, color); }

export function paint(ctx, width, height, bleed) {
  const roll = dice(2026), twice = (x, draw) => { draw(x); if (x < 330) draw(x + width); if (x > width - 330) draw(x - width); };
  // ---- the sky
  fade(ctx, 0, -bleed, width, bleed + 368, '#f4a68c', '#f9bd96', '#fdd7a8', '#feecc6');
  for (const [r, c] of [[190, '#fff3c430'], [128, '#fff3c44a'], [82, '#fff2bcaa'], [58, '#ffe596']]) oval(ctx, 430, 306, r, r, c);
  for (const [x, y, w, c] of [[180, 92, 210, '#ffffff66'], [690, 66, 260, '#ffffff66'], [560, 196, 170, '#fff4e288'], [1080, 118, 300, '#ffffff66'], [860, 224, 190, '#fff4e288'], [1450, 78, 220, '#ffffff66'], [1330, 212, 210, '#fff4e288'], [1800, 176, 200, '#fff4e288'], [270, 236, 150, '#fff4e288']]) twice(x, a => drift(ctx, a, y, w, c));
  for (const [x, y, s] of [[60, 354, .8], [780, 350, 1.05], [1000, 356, .7], [1270, 352, .95], [1690, 354, 1.1]]) twice(x, a => puff(ctx, a, y, s, '#fbd3bb', '#fff0da'));
  for (const [x, w, h] of [[1130, 210, 15], [1300, 160, 10], [1890, 240, 14]]) twice(x, a => sh(ctx, [[a - w / 2, 368], [a - w * .2, 368 - h * 2, a + w * .06, 368 - h], [a + w * .25, 368 - h * 1.7, a + w / 2, 368]], '#d9b3b5')); // (islands)
  ship(ctx, 244, 357, .92, '#9a92aa', 'boxes'); ship(ctx, 452, 361, .66, '#bd8f97', 'tanks'); ship(ctx, 600, 358, .8, '#8fa6b2', 'cranes'); ship(ctx, 874, 363, .5, '#9a92aa', 'boxes'); ship(ctx, 1186, 363, .5, '#bd8f97', 'cranes'); ship(ctx, 1752, 361, .62, '#8fa6b2', 'tanks');
  // ---- the sea
  fade(ctx, 0, 368, width, 130, '#5db4bb', '#79c9c6', '#a9e2d6');
  for (let n = 0; n < 110; n++) { const y = 374 + roll(0, 98), w = roll(10, 22) * (1 + (y - 374) / 70); rr(ctx, roll(0, width - w), y, w, 2.2, 1.1, n % 3 ? '#c9efe699' : '#ffffffaa'); }
  for (let n = 0; n < 34; n++) { const y = 371 + n * 3.1, w = roll(24, 60) + n; rr(ctx, 430 - w / 2 + roll(-16, 16) * (1 + n / 16), y, w, 2.6, 1.3, '#fff0bc90'); }
  dinghy(ctx, 1326, 410, .56, LEMON, SAIL, DEEP); dinghy(ctx, 1688, 432, .82, CORAL, LEMON, SAIL, -1); dinghy(ctx, 1408, 446, .74, LILAC, SAIL, CORAL); dinghy(ctx, 60, 412, .5, TEAL, SAIL, CORAL);
  { const x = 762, y = 402; oval(ctx, x, y + 3, 60, 4, '#ffffffa0'); // (two people, one kayak, two opinions)
    folk(ctx, x - 20, y - 1, .5, { pose: 'none', shirt: CORAL, vest: LEMON, skin: 1, flip: -1, left: [-14, -44], right: [22, -44], face: 'hmm' }); folk(ctx, x + 20, y - 1, .5, { pose: 'none', shirt: SAIL, vest: LEMON, skin: 3, kind: 'curls', left: [-14, -44], right: [22, -44], face: 'glee' });
    for (const a of [-1, 1]) { stroke(ctx, [[x + a * 14, y - 24], [x + a * 44, y + 1]], WOOD, 2.6); oval(ctx, x + a * 45, y + 1, 6, 3.4, SAIL, false, a * .7); } sh(ctx, [[x - 58, y - 9], [x, y - 2, x + 58, y - 9], [x + 40, y + 6, x, y + 6], [x - 40, y + 6, x - 58, y - 9]], LILAC); }
  { const x = 1212, y = 446; oval(ctx, x, y + 3, 50, 4.500, '#ffffffa0'); rr(ctx, x - 46, y - 5, 92, 7, 3.5, SAIL); folk(ctx, x - 10, y - 4, .56, { shirt: LEMON, pants: DEEP, skin: 2, kind: 'long', left: [20, -56], right: [28, -40] }, c => { stroke(c, [[16, -72], [38, 8]], WOOD, 4); oval(c, 39, 11, 5, 10, CORAL); }); // (the dog steers)
    oval(ctx, x + 28, y - 13, 7, 9, '#fff4e2'); oval(ctx, x + 32, y - 25, 7, 6.500, '#fff4e2'); oval(ctx, x + 27, y - 24, 3, 6, '#d9b494'); eye(ctx, x + 34, y - 26, 1.2, INKY); oval(ctx, x + 38.5, y - 24, 1.8, 1.5, INKY); }
  { const x = 556, y = 456; oval(ctx, x, y + 4, 34, 5, '#ffffffa0'); ctx.strokeStyle = ROSE; ctx.lineWidth = 9; oval(ctx, x, y - 1, 23, 7, '#79c9c6', true); oval(ctx, x - 5, y - 13, 8, 8, SKINS[1]); oval(ctx, x - 5, y - 17, 8.4, 5, HAIRS[3]); stroke(ctx, [[x - 9, y - 13], [x - 1, y - 13]], INKY, 3); for (const a of [16, 24]) oval(ctx, x + a, y - 10, 3.6, 5, SKINS[1]); } // (she'll be back by supper)
  // ---- sand, and the path everybody shares
  strip(ctx, width, 7, '#c9efe0'); strip(ctx, width, 2, '#fffaf0'); strip(ctx, width, -5, WET); strip(ctx, width, -11, SAND);
  for (let n = 0; n < 150; n++) oval(ctx, roll(4, width - 4), roll(534, 598), 2, 1.3, n % 3 ? '#e2bd86' : '#fff1d2');
  box(ctx, 0, 503, width, 26, '#ead0c2'); box(ctx, 0, 501, width, 3, SAIL); box(ctx, 0, 527, width, 4, '#dcb99f'); for (let x = 0; x < width; x += 60) rr(ctx, x + 12, 515, 28, 3, 1.5, '#fff8ec');
  for (let n = 0; n < 16; n++) { const x = n * 120 + 26, y = 548 + n * 23 % 40; stroke(ctx, [[x, y], [x + 18, y - 5, x + 34, y], [x + 50, y + 5, x + 66, y]], '#e8c690', 2.4); }
  // ---- behind the path
  palm(ctx, 596, 503, 292, -34, .82, true); palm(ctx, 622, 504, 330, 40, .68, true); palm(ctx, 1306, 504, 288, 26, .88, true); palm(ctx, 1742, 504, 272, -26, .95, true);
  shelter(ctx, 862, 502);
  folk(ctx, 926, 500, .82, { shirt: LEMON, pants: DEEP, skin: 1, kind: 'cap', hair: TEAL, left: [-20, -34], right: [30, -50] }, c => { rr(c, -10, -54, 20, 32, 5, SAIL); stroke(c, [[30, -50], [50, -42]], INKY, 3); }); // (the chef, and people who are only looking)
  folk(ctx, 1012, 500, .8, { shirt: LILAC, skin: 3, kind: 'scarf', hair: '#e8b7b0', left: [-26, -58], right: [20, -36], face: 'wow' }); folk(ctx, 1048, 500, .58, { shirt: SAIL, stripes: TEAL, skin: 4, kind: 'buns', left: [-26, -76], right: [20, -36], face: 'glee' });
  stroke(ctx, [[958, 500], [963, 474]], INKY, 3); stroke(ctx, [[990, 500], [985, 474]], INKY, 3); sh(ctx, [[950, 466], [998, 466], [992, 482, 974, 482], [956, 482, 950, 466]], '#a08a98'); for (const a of [960, 974, 988]) { stroke(ctx, [[a - 5, 463], [a + 5, 463]], '#dcae94', 5); }
  for (const [a, b, r] of [[972, 446, 6], [978, 432, 8], [970, 415, 10]]) oval(ctx, a, b, r, r * .8, '#ffffff88');
  club(ctx, 1414, 502); { const x = 1590, y = 502; stroke(ctx, [[x, y], [x, y - 228]], SAIL, 5); stroke(ctx, [[x - 26, y - 176], [x + 26, y - 176]], SAIL, 4); sh(ctx, [[x + 2, y - 228], [x + 34, y - 220, x + 48, y - 227], [x + 44, y - 208], [x + 28, y - 201, x + 2, y - 206]], TEAL); for (const [k, c] of [[0, ROSE], [1, LEMON], [2, LILAC], [3, SAIL]]) sh(ctx, [[x + 4 + k * 5, y - 172 + k * 21], [x + 22 + k * 5, y - 165 + k * 21], [x + 7 + k * 5, y - 155 + k * 21]], c); }
  folk(ctx, 1446, 417, .55, { shirt: DEEP, pants: SAIL, skin: 2, kind: 'cap', hair: SAIL, left: [-9, -74], right: [9, -74] }, c => { for (const a of [-6, 6]) rr(c, a - 5, -81, 10, 11, 3, INKY); }); folk(ctx, 1562, 417, .55, { shirt: ROSE, pants: SAIL, skin: 0, kind: 'long', hair: HAIRS[1], left: [-26, -80], face: 'glee' });
  box(ctx, 1408, 395, 200, 3, '#d3aa88');
  // ---- on the path
  bike(ctx, 172, 524, .84, CORAL, { shirt: LEMON, skin: 2, face: 'wow', helmet: TEAL }); otter(ctx, 262, 526, .82); otter(ctx, 296, 526, .56); otter(ctx, 322, 526, .84, true); // (after you)
  { const x = 1124, y = 524; for (const a of [-52, 0, 54]) if (a) wheel(ctx, x + a, y - 14, 14); stroke(ctx, [[x - 52, y - 14], [x - 32, y - 38], [x + 34, y - 40], [x + 14, y - 14], [x - 18, y - 14], [x - 32, y - 38]], LILAC, 4); stroke(ctx, [[x - 18, y - 14], [x + 6, y - 40]], LILAC, 4); stroke(ctx, [[x + 54, y - 14], [x + 42, y - 48], [x + 50, y - 51]], LILAC, 4); // (a tandem: one of them pedals)
    folk(ctx, x + 10, y - 12, .74, { pose: 'bike', shirt: TEAL, skin: 4, kind: 'cap', hair: LEMON, left: [28, -48], right: [44, -50], face: 'hmm' }); folk(ctx, x - 36, y - 12, .74, { pose: 'none', shirt: ROSE, skin: 1, kind: 'straw', left: [-16, -84], right: [16, -84], face: 'nap' }, c => { stroke(c, [[2, -34], [26, -40, 46, -44]], '#8a9cc0', 10); oval(c, 49, -47, 5, 8, INKY); }); }
  bike(ctx, 1352, 524, .82, TEAL, { shirt: SAIL, stripes: CORAL, skin: 3, kind: 'long', helmet: LILAC }, c => { stroke(c, [[-26, -15], [-54, -15]], INKY, 3); wheel(c, -74, -10, 10); sh(c, [[-100, -14], [-96, -46, -74, -46], [-54, -44, -52, -14]], LEMON); rr(c, -92, -39, 32, 16, 7, '#fff8e0'); oval(c, -76, -29, 9, 9, SAIL); for (const a of [-9, 9]) oval(c, -76 + a, -31, 3.4, 7, '#d9b494'); for (const a of [-3, 3]) eye(c, -76 + a, -31, 1.4, INKY); oval(c, -76, -26, 2.2, 1.6, INKY); });
  { const x = 1700, y = 524; for (const [a, skin] of [[-54, 1], [-20, 3], [16, 0], [50, 2]]) for (const d of [-6, 7]) { stroke(ctx, [[x + a + d, y - 28], [x + a + d * 1.5, y - 4]], SKINS[skin], 7); oval(ctx, x + a + d * 1.5 + 3, y - 2, 6, 3.4, [DEEP, CORAL, LILAC, LEAF][skin]); } // (a boat with eight legs)
    for (const [a, c] of [[-54, TEAL], [-20, LEMON], [16, ROSE], [50, SKY]]) rr(ctx, x + a - 11, y - 44, 24, 21, 5, c); sh(ctx, [[x - 86, y - 36], [x - 78, y - 70, x - 40, y - 72], [x + 50, y - 72], [x + 84, y - 66, x + 92, y - 36]], CORAL); box(ctx, x - 84, y - 41, 173, 6, SAIL); sh(ctx, [[x - 30, y - 72], [x - 26, y - 84], [x + 6, y - 84], [x + 14, y - 72]], WOOD); }
  for (const [x, y, s] of [[482, 536, .8], [560, 538, .9], [846, 534, .7], [1128, 536, .9], [1410, 536, .7], [1640, 538, .9], [1778, 535, .8], [22, 536, .9]]) tuft(ctx, x, y, s);
  // ---- here, where you can feel the sand
  palm(ctx, 118, 582, 246, 22, 1.08); // (it collects things)
  { const x = 176, y = 238; ctx.save(); ctx.translate(x, y); ctx.rotate(.42); sh(ctx, [[0, -42], [29, -4], [0, 42], [-29, -4]], LILAC); sh(ctx, [[0, -42], [29, -4], [0, -4]], '#f9d9e0'); sh(ctx, [[0, 42], [-29, -4], [0, -4]], '#f9d9e0'); for (const a of [-8, 8]) eye(ctx, a, -8, 2, INKY); stroke(ctx, [[-6, 6], [0, 1, 6, 6]], INKY, 2); ctx.restore();
    stroke(ctx, [[158, 276], [140, 300, 166, 318], [186, 332, 164, 350]], LILAC, 2.6); for (const [a, b] of [[150, 296], [172, 324], [168, 347]]) for (const d of [-1, 1]) sh(ctx, [[a, b], [a + d * 9, b - 6], [a + d * 9, b + 5]], ROSE); stroke(ctx, [[176, 246], [214, 400, 220, 530]], '#fffdf6', 1.8);
    oval(ctx, 104, 226, 15, 15, SAIL); sh(ctx, [[104, 211], [118, 214, 119, 226], [104, 226]], TEAL); sh(ctx, [[104, 241], [90, 239, 89, 226], [104, 226]], LEMON); ctx.save(); ctx.translate(74, 262); ctx.rotate(-.5); rr(ctx, -15, -6, 30, 12, 6, SKY); stroke(ctx, [[2, -6], [8, 0], [2, 6]], SAIL, 2.6); ctx.restore(); }
  folk(ctx, 212, 588, .72, { shirt: SAIL, stripes: LILAC, skin: 4, kind: 'buns', left: [6, -88], right: [14, -82], face: 'hmm', tilt: .1 }); folk(ctx, 56, 590, .98, { shirt: LEAF, pants: '#b59cc8', skin: 1, hair: HAIRS[2], left: [-22, -34], right: [30, -92], face: 'wow' }, c => { stroke(c, [[28, -78], [38, -152]], WOOD, 4); c.strokeStyle = SAIL; c.lineWidth = 3; oval(c, 42, -166, 15, 7, '#ffffff66', true); sh(c, [[28, -165], [30, -146, 42, -142], [54, -146, 56, -165]], '#ffffff77'); });
  castle(ctx, 432, 590);
  folk(ctx, 316, 592, .68, { shirt: CORAL, pants: DEEP, skin: 3, kind: 'curls', left: [-18, -40], right: [24, -64], face: 'glee' }, c => { stroke(c, [[24, -64], [34, -84]], WOOD, 4); sh(c, [[28, -84], [42, -80], [42, -98, 34, -100]], TEAL); }); folk(ctx, 560, 592, .74, { shirt: LEMON, pants: TEAL, skin: 0, kind: 'long', hair: HAIRS[1], left: [-26, -42], right: [22, -34] }, c => { sh(c, [[-40, -44], [-16, -44], [-20, -22], [-36, -22]], SKY); stroke(c, [[-39, -44], [-28, -60, -17, -44]], SAIL, 2.6); });
  tent(ctx, 716, 588); folk(ctx, 612, 591, .9, { shirt: SKY, pants: '#b8a58c', skin: 2, hair: HAIRS[3], left: [-20, -44], right: [20, -44], face: 'hmm' }, c => { sh(c, [[-27, -58], [0, -53], [27, -58], [27, -26], [0, -21], [-27, -26]], SAIL); stroke(c, [[0, -53], [0, -22]], '#d9cdbb', 1.6); sh(c, [[-20, -48], [-13, -34], [-6, -48]], TEAL); stroke(c, [[8, -46], [20, -48]], '#c9b9a8', 2); stroke(c, [[8, -39], [20, -41]], '#c9b9a8', 2); stroke(c, [[8, -32], [16, -33]], '#c9b9a8', 2); }); // (it says: easy. He's holding it the wrong way up)
  folk(ctx, 838, 574, .88, { shirt: CORAL, pants: DEEP, skin: 1, kind: 'bun', left: [-32, -62], right: [-28, -48], face: 'wow', tilt: .32 }); stroke(ctx, [[812, 516], [800, 540]], SAIL, 3);
  { const x = 902, y = 592; mat(ctx, x + 66, y + 2, 212, SAIL, '#f7c9bd'); folk(ctx, x + 12, y - 4, .86, { pose: 'sit', shirt: DEEP, skin: 3, kind: 'short', pants: '#d9c3a2', right: [30, -54], left: [-24, -30] }, c => { rr(c, 25, -66, 12, 15, 3, SAIL); }); folk(ctx, x + 134, y - 6, .84, { pose: 'sit', shirt: LILAC, skin: 0, kind: 'long', hair: HAIRS[1], pants: SAIL, right: [26, -42], left: [-24, -30], flip: -1, face: 'glee' });
    melon(ctx, x + 70, y - 14, .95); rr(ctx, x + 88, y - 21, 22, 11, 3, TEAL); rr(ctx, x + 88, y - 32, 22, 11, 3, SAIL); rr(ctx, x + 86, y - 35, 26, 5, 2, TEAL); }
  { const x = 1246, y = 592; mat(ctx, x + 2, y + 2, 206, '#d5efe9', TEAL); monkey(ctx, x - 14, y - 8, 1.02); basket(ctx, x + 74, y - 6, .8); melon(ctx, x + 46, y - 1, .8); for (const [a, b] of [[-84, -3], [-76, 0]]) stroke(ctx, [[x + a, y + b - 6], [x + a + 8, y + b + 2, x + a + 18, y + b - 5]], '#f6dc8a', 5); // (it was theirs, a minute ago)
    stroke(ctx, [[x + 96, y - 2], [x + 96, y - 32]], WOOD, 4); rr(ctx, x + 70, y - 58, 54, 29, 4, '#f8e6c4'); words(ctx, 'MINE', x + 97, y - 37, 18, '#a0705c', { most: 44, weight: 950, turn: -.05 }); }
  folk(ctx, 1094, 588, .84, { pose: 'sit', shirt: LEMON, pants: '#9f8fc0', skin: 1, kind: 'scarf', hair: '#a9d6cf', left: [-18, -74], right: [18, -74], face: 'wow' }); folk(ctx, 1392, 592, .6, { shirt: ROSE, pants: DEEP, skin: 2, hair: HAIRS[0], left: [-28, -56], right: [20, -34], face: 'glee' });
  ashore(ctx, 1460, 590, .68, LEMON, CORAL, DEEP, 'fish'); ashore(ctx, 1562, 593, .74, TEAL, SAIL, CORAL, 'star');
  folk(ctx, 1654, 591, .9, { shirt: SAIL, vest: CORAL, pants: DEEP, skin: 4, kind: 'cap', hair: LILAC, left: [-24, -40], right: [26, -86] });
  { const x = 1802, y = 592; sh(ctx, [[x - 74, y + 2], [x - 62, y - 32, x - 24, y - 32], [x + 24, y - 42, x + 66, y - 14], [x + 82, y - 6, x + 84, y + 2]], '#e0b377'); stroke(ctx, [[x - 40, y - 21], [x - 6, y - 28, x + 30, y - 22]], '#fae3b6', 3); // (Grandpa is a mermaid now)
    sh(ctx, [[x + 60, y - 10], [x + 76, y - 42, x + 104, y - 38], [x + 96, y - 22, x + 98, y - 6], [x + 76, y, x + 60, y - 10]], '#e0b377'); for (const [a, b] of [[-8, -14], [12, -16], [32, -12], [2, -5], [22, -5]]) stroke(ctx, [[x + a, y + b], [x + a + 8, y + b + 7, x + a + 16, y + b]], '#b98650', 2.6);
    folk(ctx, x - 60, y - 4, .88, { pose: 'none', shirt: '#ebc78f', skin: 1, hair: HAIRS[3], left: [-6, -40], right: [6, -40], face: 'nap' }, c => { rr(c, -25, -59, 52, 36, 15, '#e0b377'); for (const a of [-13, 1]) rr(c, a, -80, 12, 9, 3, INKY); });
    folk(ctx, x + 22, y - 20, .62, { shirt: TEAL, skin: 2, kind: 'buns', pose: 'none', left: [-20, -28], right: [18, -28], face: 'glee' }); }
  twice(1908, x => { const y = 586; for (const a of [-1, 1]) { for (const d of [6, 11, 16]) stroke(ctx, [[x + a * 6, y - 5], [x + a * d * 1.3, y - 9], [x + a * (d + 6), y + 2]], '#dfa294', 2.4); stroke(ctx, [[x + a * 9, y - 7], [x + a * 21, y - 15]], '#dfa294', 3.4); oval(ctx, x + a * 22, y - 19, 6, 5, '#dfa294'); } sh(ctx, [[x - 14, y - 28], [x + 14, y - 28], [x + 11, y - 4], [x - 11, y - 4]], SAIL); box(ctx, x - 13, y - 22, 26, 4, SKY); stroke(ctx, [[x + 13, y - 24], [x + 23, y - 20, x + 12, y - 11]], SAIL, 3.4); for (const a of [-4, 4]) { oval(ctx, x + a, y - 3, 3, 4, '#dfa294'); eye(ctx, x + a, y - 4, 1.5, INKY); } }); // (a hermit crab in a good neighbourhood)
  for (const [x, y, c] of [[272, 578, ROSE], [856, 584, LILAC], [1400, 566, ROSE], [148, 594, SAIL]]) star(ctx, x, y, 9, c);
  wash(ctx, width, height, bleed, { veil: 'rgba(255,243,228,.3)', floor: '#d9ab74', edge: '#9a6b45' });
}
