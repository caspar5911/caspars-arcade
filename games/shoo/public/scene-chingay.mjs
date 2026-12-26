// 🎊 The big street parade in February: a peacock as tall as a block of flats, a ship made of dragon fruit, a tin robot with a key
// in its back, people on stilts, puppets with very big heads, flags, confetti, and the whole island on the grandstand.
import { block, box, dice, eye, fade, oval, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';
import { TRIAL } from './trial.mjs';

const PINK = '#e8359a', ROSE = '#ff86c6', TEAL = '#18b8bd', AQUA = '#7fe6e0', SUN = '#ffd93f', PALE = '#fff3b0', PLUM = '#7b2f8f', SOFT = '#5b3560', LIME = '#a8dc5a';
const SKIN = ['#ffd9b8', '#f3c196', '#dca173', '#b67a50', '#8d5a3c'];

/** Somebody in the parade, feet at (x, y), 72 high at size 1. `left` and `right` are where the hands are. */
function person(ctx, x, y, size, { skin = 1, hair = '#4d3550', kind = 'short', shirt = '#fff', pants = PLUM, left = [-19, -24], right = [19, -24], wow = false, half = false, belt = '' }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  if (!half) for (const s of [-1, 1]) { round(ctx, s * 6 - 4.5, -20, 9, 19, 3, pants, false); oval(ctx, s * 7.5, -1.5, 6, 3.5, '#fff'); }
  if (kind === 'long') round(ctx, -14.5, -68, 29, 36, 11, hair, false);
  if (kind === 'buns') for (const s of [-1, 1]) oval(ctx, s * 11, -70, 6, 6, hair);
  if (kind === 'scarf') shape(ctx, [[-15, -60], [-17, -40, -13, -34], [13, -34], [17, -40, 15, -60]], hair, false);
  shape(ctx, [[-12, -16], [-14, -45, -6, -46], [6, -46], [14, -45, 12, -16]], shirt, false);
  if (belt) { box(ctx, -12.5, -27, 25, 5, belt); star(ctx, 0, -36, 5, belt); }
  for (const [s, hand] of [[-1, left], [1, right]]) { stroke(ctx, [[s * 9, -41], hand], shirt, 7); oval(ctx, hand[0], hand[1], 3.8, 3.8, SKIN[skin]); }
  if (kind === 'curls') for (let n = 0; n < 8; n++) oval(ctx, Math.cos(n * .5 + 2.95) * 13, -62 + Math.sin(n * .5 + 2.95) * 11, 6.5, 6.5, hair);
  if (kind === 'scarf') { oval(ctx, 0, -59, 16, 16, hair); oval(ctx, 0, -57, 11, 11.5, SKIN[skin]); }
  else {
    oval(ctx, 0, -58, 13, 13, SKIN[skin]);
    shape(ctx, [[-13.5, -56], [-15, -74, 0, -74], [15, -74, 13.5, -56], [9, -66, 1, -66], [-9, -66, -13.5, -56]], hair, false);
  }
  for (const s of [-1, 1]) { oval(ctx, s * 4.6, -57, 1.7, 2.1, SOFT); oval(ctx, s * 7.6, -52, 2.8, 1.8, '#ff7da088'); }
  if (wow) oval(ctx, 0, -51, 2.8, 3.4, '#b3456a'); else stroke(ctx, [[-3.5, -52], [0, -48.5, 3.5, -52]], SOFT, 1.5);
  ctx.restore();
}
/** The skirt of a float, with bulbs all along; nobody sees the lorry. */
function deck(ctx, x, y, w, one, two) {
  for (const a of [x + w * .2, x + w * .8]) { oval(ctx, a, y + 6, 17, 17, SOFT); oval(ctx, a, y + 6, 7, 7, '#e9d3ee'); }
  round(ctx, x, y - 46, w, 48, [10, 10, 6, 6], one, false);
  const many = Math.round(w / 30), each = w / many;
  for (let n = 0; n < many; n++) shape(ctx, [[x + n * each, y - 36], [x + (n + 1) * each, y - 36], [x + (n + 1) * each, y - 24], [x + (n + .5) * each, y + 2, x + n * each, y - 24]], n % 2 ? two : '#fff', false);
  round(ctx, x - 6, y - 52, w + 12, 16, 8, two, false);
  for (let n = 0; n <= many; n++) oval(ctx, x + n * each, y - 44, 4.6, 4.6, '#fffbe0');
}
function peacock(ctx, x, y) {
  const cy = y - 128;
  for (const [far, many, r, one] of [[206, 15, 28, '#1fae9e'], [146, 11, 25, '#35c9b0'], [94, 8, 20, '#7ee0b0']]) for (let n = 0; n < many; n++) {
    const a = Math.PI * (1.04 + .92 * n / (many - 1)) + Math.PI * 0, px = x + Math.cos(a) * far, py = cy + 34 + Math.sin(a) * far;
    stroke(ctx, [[x, cy + 34], [px, py]], '#bff0c8', 5);
    oval(ctx, px, py, r * 1.25, r, one, false, a); oval(ctx, px, py, r * .8, r * .66, SUN, false, a); oval(ctx, px, py, r * .5, r * .44, PINK, false, a); oval(ctx, px + 2, py, r * .22, r * .22, '#fff');
  }
  deck(ctx, x - 150, y, 300, PINK, SUN);
  shape(ctx, [[x - 40, y - 50], [x - 62, y - 118, x - 18, y - 150], [x - 22, y - 200, x - 10, y - 214], [x + 24, y - 216, x + 22, y - 190], [x + 20, y - 150, x + 48, y - 120], [x + 58, y - 80, x + 36, y - 50]], '#2f8fd6', false);
  oval(ctx, x + 3, y - 212, 27, 25, '#2f8fd6'); shape(ctx, [[x + 24, y - 220], [x + 50, y - 208], [x + 24, y - 200]], SUN, false);
  for (const a of [-14, 0, 14]) { stroke(ctx, [[x + a * .5, y - 234], [x + a, y - 256]], '#2f8fd6', 3); oval(ctx, x + a, y - 260, 6, 6, a ? ROSE : SUN); }
  oval(ctx, x + 8, y - 215, 8, 9, '#fff'); oval(ctx, x + 10, y - 214, 4, 5, SOFT); oval(ctx, x + 11, y - 217, 1.6, 1.6, '#fff'); oval(ctx, x - 4, y - 202, 6, 4, ROSE);
  for (let row = 0; row < 3; row++) for (let n = -1; n <= 1; n++) stroke(ctx, [[x + n * 21 - 8, y - 122 + row * 21], [x + n * 21, y - 112 + row * 21, x + n * 21 + 8, y - 122 + row * 21]], '#8fd4ff', 4);
  person(ctx, x - 108, y - 50, .95, { shirt: SUN, kind: 'buns', skin: 2, left: [-20, -66], wow: true }); person(ctx, x + 108, y - 50, .95, { shirt: AQUA, kind: 'scarf', hair: ROSE, skin: 1, right: [21, -66] });
}
/** One slice of dragon fruit. It makes a good sail, until the ants come. */
function slice(ctx, x, y, r, inside) {
  for (let n = 0; n < 9; n++) { const a = n * Math.PI * 2 / 9; shape(ctx, [[x + Math.cos(a - .22) * r, y + Math.sin(a - .22) * r], [x + Math.cos(a + .1) * r * 1.34, y + Math.sin(a + .1) * r * 1.34], [x + Math.cos(a + .26) * r, y + Math.sin(a + .26) * r]], LIME, false); }
  oval(ctx, x, y, r * 1.06, r * 1.06, PINK); oval(ctx, x, y, r * .87, r * .87, inside);
  for (let n = 0; n < 24; n++) { const a = n * 2.4, far = Math.sqrt((n + .5) / 24) * r * .78; oval(ctx, x + Math.cos(a) * far, y + Math.sin(a) * far, 2.2, 3, SOFT, false, a); }
}
function ship(ctx, x, y) {
  stroke(ctx, [[x - 62, y - 120], [x - 62, y - 342]], '#c98a5a', 9); stroke(ctx, [[x + 66, y - 120], [x + 66, y - 300]], '#c98a5a', 9);
  slice(ctx, x - 62, y - 250, 62, '#fff'); slice(ctx, x + 70, y - 222, 44, '#ffc4e4');
  shape(ctx, [[x - 62, y - 344], [x - 40, y - 352, x - 14, y - 338], [x - 38, y - 330, x - 62, y - 322]], TEAL, false); shape(ctx, [[x + 66, y - 302], [x + 88, y - 310, x + 110, y - 296], [x + 88, y - 290, x + 66, y - 282]], SUN, false);
  person(ctx, x - 118, y - 104, .95, { shirt: TEAL, kind: 'curls', skin: 4, left: [-22, -64], wow: true, half: true }); person(ctx, x + 6, y - 104, 1, { shirt: '#fff', kind: 'short', skin: 0, left: [-18, -66], right: [20, -62], half: true, belt: TEAL });
  person(ctx, x + 128, y - 108, .9, { shirt: SUN, kind: 'long', skin: 2, right: [23, -62], half: true });
  round(ctx, x - 142, y - 26, 284, 26, 8, TEAL, false); for (let n = 0; n < 9; n++) shape(ctx, [[x - 142 + n * 31.500, y], [x - 126 + n * 31.500, y - 28, x - 110.500 + n * 31.500, y]], AQUA, false); // (waves, with a lorry in them)
  shape(ctx, [[x - 178, y - 128], [x - 120, y - 112, x, y - 112], [x + 120, y - 112, x + 184, y - 138], [x + 176, y - 20, x + 80, y - 16], [x - 90, y - 16], [x - 168, y - 26, x - 178, y - 128]], PINK, false);
  for (const [a, b] of [[-140, -96], [-84, -88], [-26, -86], [32, -88], [90, -92], [140, -100], [-112, -56], [-54, -48], [4, -46], [62, -50], [116, -60]]) {
    shape(ctx, [[x + a - 22, y + b + 12], [x + a - 8, y + b - 16, x + a + 24, y + b - 18], [x + a + 14, y + b + 2, x + a + 14, y + b + 18]], '#ff6fbb', false);
    shape(ctx, [[x + a + 6, y + b - 13], [x + a + 25, y + b - 19], [x + a + 14, y + b]], LIME, false);
  }
  stroke(ctx, [[x - 178, y - 128], [x - 120, y - 112, x, y - 112], [x + 120, y - 112, x + 184, y - 138]], SUN, 9);
  oval(ctx, x + 148, y - 82, 13, 14, '#fff'); oval(ctx, x + 151, y - 80, 6, 7, SOFT); oval(ctx, x + 153, y - 84, 2.2, 2.2, '#fff'); stroke(ctx, [[x + 122, y - 54], [x + 140, y - 40, x + 158, y - 56]], '#fff', 4);
}
function robot(ctx, x, y) {
  const TIN = '#9fd9e6', DARK = '#5aa9c2';
  deck(ctx, x - 128, y, 256, TEAL, ROSE);
  ctx.save(); ctx.translate(x, y - 52);
  for (const s of [-1, 1]) { box(ctx, s * 30 - 12, -62, 24, 44, DARK); for (const b of [-54, -42, -30]) box(ctx, s * 30 - 12, b, 24, 4, TIN); round(ctx, s * 32 - 25, -24, 50, 24, [12, 12, 4, 4], PINK, false); }
  oval(ctx, 88, -122, 13, 17, SUN); oval(ctx, 110, -122, 13, 17, SUN); oval(ctx, 88, -122, 5, 8, PLUM); oval(ctx, 110, -122, 5, 8, PLUM); box(ctx, 58, -126, 22, 8, DARK); // (a key in its back)
  round(ctx, -62, -172, 124, 114, 14, TIN, false); round(ctx, -48, -158, 96, 62, 8, '#fff7d8', false);
  oval(ctx, -22, -127, 20, 20, AQUA); stroke(ctx, [[-22, -127], [-10, -140]], PINK, 4); oval(ctx, -22, -127, 4, 4, SOFT);
  for (const [n, c] of [[0, PINK], [1, SUN], [2, LIME]]) { oval(ctx, 16 + n % 2 * 20, -140 + n * 13, 8, 8, c); }
  for (let n = 0; n < 5; n++) round(ctx, -44 + n * 18, -86, 14, 16, 3, n % 2 ? ROSE : SUN, false);
  for (const s of [-1, 1]) for (const b of [-164, -66]) oval(ctx, s * 54, b, 3.4, 3.4, '#fff');
  const arm = [[-62, -152], [-108, -160, -106, -214]]; stroke(ctx, arm, DARK, 18); for (const [a, b] of [[-74, -153], [-88, -160], [-99, -172], [-104, -188]]) oval(ctx, a, b, 9, 5, TIN, false, .7); // (hello!)
  shape(ctx, [[-122, -210], [-134, -240, -116, -250], [-118, -230], [-98, -230], [-96, -250], [-78, -240, -90, -210]], SUN, false);
  stroke(ctx, [[62, -152], [98, -146, 92, -104]], DARK, 18); shape(ctx, [[78, -106], [68, -78, 84, -68], [84, -86], [100, -86], [102, -68], [116, -78, 106, -106]], SUN, false);
  box(ctx, -16, -186, 32, 18, DARK); round(ctx, -52, -262, 104, 80, 18, TIN, false); round(ctx, -42, -248, 84, 38, 14, SOFT, false);
  for (const s of [-1, 1]) { oval(ctx, s * 20, -229, 14, 14, PALE); oval(ctx, s * 20 - 3, -229, 6, 7, PINK); round(ctx, s * 58 - 7, -236, 14, 28, 5, PINK, false); }
  for (let n = 0; n < 5; n++) box(ctx, -24 + n * 10, -203, 7, 11, n % 2 ? '#fff' : SUN);
  stroke(ctx, [[0, -262], [0, -286]], DARK, 5); oval(ctx, 0, -292, 11, 11, PINK); oval(ctx, -3, -295, 3.400, 3.400, '#fff');
  ctx.restore();
}
/** Two metres of trousers. */
function stilts(ctx, x, y, tall, look, one, two, step = 0) {
  const hip = y - tall;
  for (const s of [-1, 1]) {
    const foot = x + s * 17 + s * step;
    box(ctx, foot - 4, y - 34, 8, 34, '#c98a5a'); oval(ctx, foot, y - 1, 9, 4, SOFT);
    for (let n = 0; n < 7; n++) { const t = n / 7, u = (n + 1) / 7, a = x + s * 7 + (foot - x - s * 7) * t, b = x + s * 7 + (foot - x - s * 7) * u, top = hip + (tall - 26) * t, low = hip + (tall - 26) * u, r = 8 + t * 5; shape(ctx, [[a - r, top], [a + r, top], [b + r + 1, low], [b - r - 1, low]], n % 2 ? one : two, false); }
  }
  person(ctx, x, hip + 20, 1.15, { ...look, half: true });
}
function topHat(ctx, x, y, s, color, band) { round(ctx, x - 17 * s, y - 3 * s, 34 * s, 7 * s, 3 * s, color, false); round(ctx, x - 11 * s, y - 26 * s, 22 * s, 25 * s, 3 * s, color, false); box(ctx, x - 11 * s, y - 9 * s, 22 * s, 6 * s, band); }
function pigeon(ctx, x, y) { oval(ctx, x, y, 12, 8, '#b9b4d6'); oval(ctx, x + 9, y - 7, 6, 6, '#b9b4d6'); shape(ctx, [[x + 14, y - 8], [x + 20, y - 6], [x + 14, y - 4]], SUN, false); oval(ctx, x + 11, y - 8, 1.4, 1.4, SOFT); shape(ctx, [[x - 9, y - 2], [x - 23, y - 1], [x - 10, y + 5]], '#9a94c0', false); }
/** A head as big as a car, and one very warm student below it. */
function puppet(ctx, x, y, size, { skin, hair, dress, trim, old }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  for (const s of [-1, 1]) { round(ctx, s * 9 - 5, -26, 10, 26, 3, PLUM, false); oval(ctx, s * 11, -1, 8, 4, '#fff'); }
  shape(ctx, [[-30, -132], [-62, -60, -52, -18], [0, -4, 52, -18], [62, -60, 30, -132]], dress, false);
  stroke(ctx, [[-51, -26], [0, -12, 51, -26]], trim, 9);
  for (const [a, b] of [[-24, -84], [8, -70], [30, -92], [-34, -50], [32, -46]]) star(ctx, a, b, 9, trim, false, 6);
  oval(ctx, 0, -44, 13, 12, SOFT); oval(ctx, 0, -42, 9, 9, SKIN[1]); for (const s of [-1, 1]) oval(ctx, s * 3.4, -43, 1.4, 1.7, SOFT); // (who looks out of its tummy)
  for (const s of [-1, 1]) { stroke(ctx, [[s * 34, -122], [s * 78, -116, s * 80, -164]], dress, 21); oval(ctx, s * 80, -170, 14, 14, SKIN[skin]); }
  if (old) { oval(ctx, 0, -272, 25, 20, hair); oval(ctx, 0, -198, 66, 66, hair); } else for (const s of [-1, 1]) { oval(ctx, s * 60, -222, 24, 24, hair); oval(ctx, s * 46, -238, 10, 10, trim); }
  oval(ctx, 0, -190, 59, 57, SKIN[skin]);
  shape(ctx, [[-60, -190], [-66, -256, 0, -258], [66, -256, 60, -190], [44, -226, 6, -230], [-42, -228, -60, -190]], hair, false);
  for (const s of [-1, 1]) {
    oval(ctx, s * 22, -190, 11, 13, '#fff'); oval(ctx, s * 22 + 2, -188, 6.5, 8, SOFT); oval(ctx, s * 22 + 4, -192, 2.4, 2.4, '#fff'); oval(ctx, s * 38, -168, 11, 8, '#ff7da0a0');
    if (old) { ctx.lineWidth = 4; ctx.strokeStyle = PINK; oval(ctx, s * 22, -190, 18, 18, '#ffffff30', true); }
    oval(ctx, s * 58, -172, 6, 8, SUN);
  }
  shape(ctx, [[-20, -162], [0, -156, 20, -162], [14, -140, 0, -140], [-14, -140, -20, -162]], '#b3456a', false); box(ctx, -11, -159, 22, 6, '#fff');
  oval(ctx, 0, -173, 6, 4.500, '#ff9d9a');
  ctx.restore();
}
function twirler(ctx, x, y, size, look, one, two, side) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size * side, size);
  stroke(ctx, [[16, -52], [46, -176]], '#fff', 4);
  shape(ctx, [[46, -178], [6, -206, -26, -172], [-60, -146, -92, -170], [-84, -130, -92, -112], [-52, -96, -22, -122], [8, -146, 36, -132]], one, false);
  shape(ctx, [[42, -160], [6, -186, -24, -154], [-56, -130, -89, -148], [-89, -132], [-52, -114, -22, -138], [8, -166, 39, -146]], two, false);
  ctx.restore();
  person(ctx, x, y, size, { ...look, left: side > 0 ? [-19, -58] : [-20, -58], right: side > 0 ? [18, -58] : [19, -58] });
}
function grandstand(ctx, x, w, roll) {
  for (let row = 0; row < 4; row++) {
    const y = 356 + row * 34;
    box(ctx, x, y + 10, w, 36, ['#a44fa8', '#b457ac', '#c462b0', '#d470b6'][row]); box(ctx, x, y + 10, w, 4, '#f3a6da');
    for (let at = x + 13 + row % 2 * 11, n = 0; at < x + w - 8; at += 25, n++) {
      if (Math.abs(at - 250) < 178 || (row > 1 && Math.abs(at - 844) < 150)) continue; // (the best seats are not behind a peacock)
      const up = y - 8 + roll(-3, 3), kind = roll(), skin = SKIN[Math.floor(roll(0, 5))], shirt = ['#fff', SUN, AQUA, ROSE, '#b9a0f0', LIME][Math.floor(roll(0, 6))], hair = kind < .16 ? [AQUA, '#ffc1e2', PALE][Math.floor(roll(0, 3))] : ['#4d3550', '#6b4458', '#3f3048', '#cfc3d6'][Math.floor(roll(0, 4))];
      round(ctx, at - 11, up + 8, 22, 22, 7, shirt, false);
      if (kind > .72) { stroke(ctx, [[at + 8, up + 12], [at + 13, up - 12]], shirt, 5); oval(ctx, at + 13, up - 14, 3, 3, skin); }
      oval(ctx, at, up - 2, 10, 10.500, hair); oval(ctx, at, up + 1, 8, 7.500, skin); oval(ctx, at - 3, up, 1.2, 1.5, SOFT); oval(ctx, at + 3, up, 1.2, 1.5, SOFT);
      if (kind > .5) oval(ctx, at, up + 4.500, 2, 1.8, '#b3456a');
    }
  }
}
/** Balloons as big as a bus, and somebody far below who holds the string. */
function balloon(ctx, x, y, kind) {
  stroke(ctx, [[x, y + 30], [x + 14, y + 120, x - 6, y + 216]], '#fff', 2.4);
  if (kind === 0) { // (a duck)
    shape(ctx, [[x - 66, y - 14], [x - 40, y + 4, x - 8, y - 8], [x + 60, y - 10, x + 48, y + 22], [x + 30, y + 46, x - 14, y + 42], [x - 62, y + 38, x - 66, y - 14]], SUN, false);
    oval(ctx, x + 30, y - 28, 29, 27, SUN); shape(ctx, [[x + 54, y - 36], [x + 82, y - 24, x + 55, y - 14]], ROSE, false);
    oval(ctx, x + 38, y - 33, 4, 5.5, SOFT); oval(ctx, x + 39, y - 35, 1.5, 1.5, '#fff'); oval(ctx, x + 26, y - 20, 6, 4, ROSE);
    stroke(ctx, [[x - 34, y + 12], [x - 14, y + 30, x + 12, y + 12]], '#fff', 5);
  } else if (kind === 1) { // (a whale)
    shape(ctx, [[x - 58, y - 4], [x - 84, y - 8, x - 88, y - 38], [x - 68, y - 34, x - 62, y - 22], [x - 52, y - 40, x - 38, y - 40], [x - 38, y - 18, x - 44, y - 6]], AQUA, false);
    shape(ctx, [[x - 60, y - 6], [x - 20, y - 10, x + 2, y - 28], [x + 72, y - 46, x + 72, y + 4], [x + 66, y + 42, x + 4, y + 38], [x - 44, y + 34, x - 60, y - 6]], AQUA, false);
    shape(ctx, [[x - 22, y + 20], [x + 30, y + 26, x + 71, y + 8], [x + 62, y + 40, x + 4, y + 38], [x - 14, y + 34, x - 22, y + 20]], '#fff', false);
    oval(ctx, x + 42, y - 8, 4.5, 6, SOFT); oval(ctx, x + 43, y - 10, 1.6, 1.6, '#fff'); oval(ctx, x + 30, y + 3, 6, 4, ROSE);
    for (const s of [-1, 1]) stroke(ctx, [[x + 24, y - 36], [x + 24, y - 58, x + 24 + s * 18, y - 56]], '#fff', 5);
  } else { // (a star, very pleased)
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 18; ctx.strokeStyle = SUN; star(ctx, x, y, 46, SUN, true); ctx.restore();
    for (const s of [-1, 1]) { oval(ctx, x + s * 11, y - 5, 4, 5.5, SOFT); oval(ctx, x + s * 22, y + 6, 6, 4, ROSE); }
    stroke(ctx, [[x - 8, y + 7], [x, y + 16, x + 8, y + 7]], SOFT, 3);
  }
}
function paint(ctx, width, height, bleed) {
  const roll = dice(226);
  const twice = (x, draw) => { draw(x); if (x < 300) draw(x + width); if (x > width - 300) draw(x - width); };
  fade(ctx, 0, -bleed, width, bleed + 500, '#7d2c98', '#c93d9f', '#f7709c', '#ffc069');
  for (let n = 0; n < 40; n++) oval(ctx, roll(0, width), roll(-bleed, 120), 1.5, 1.5, '#fff0d8');
  for (const [x, a] of [[120, 90], [470, -110], [1130, 120], [1240, -90], [1770, 60]]) twice(x, at => shape(ctx, [[at - 6, 420], [at + a - 36, -bleed], [at + a + 36, -bleed], [at + 6, 420]], '#fff6c424', false));
  for (let n = 0; n < 27; n++) { // (the city behind it, looking on)
    const x = n * 71.2, top = 214 + (n * 67) % 90;
    box(ctx, x, top, 64, 260, n % 2 ? '#a94aa6' : '#bb52a4'); if (n % 4 === 1) shape(ctx, [[x, top], [x + 64, top - 24], [x + 64, top]], '#a94aa6', false);
    for (let k = 0; k < 10; k++) if (roll() < .6) box(ctx, x + 9 + k % 3 * 18, top + 12 + Math.floor(k / 3) * 22, 9, 11, roll() < .7 ? '#ffe58c' : '#8fe6ea');
  }
  for (const [x, w] of [[0, 490], [590, 530], [1220, 700]]) grandstand(ctx, x, w, roll);
  for (const x of [540, 1170]) { // (rain trees with bulbs between the stands)
    stroke(ctx, [[x, 490], [x, 330]], '#8a4a72', 14);
    for (const [a, b, r] of [[-38, 316, 34], [38, 316, 34], [0, 292, 42], [-16, 336, 34], [22, 338, 32]]) oval(ctx, x + a, b, r, r * .8, '#3fb59a');
    for (let n = 0; n < 12; n++) oval(ctx, x + roll(-58, 58), roll(268, 350), 4, 4, PALE);
  }
  for (let n = 0; n < 12; n++) round(ctx, n * 160 + 8, 488, 144, 20, 5, n % 2 ? '#ffe37a' : '#8fe6e0', false);
  balloon(ctx, 452, 150, 0); balloon(ctx, 1006, 146, 1); balloon(ctx, 1690, 160, 2);
  // ---- the road
  fade(ctx, 0, 506, width, 104, '#3aa9b4', '#2a8fa3');
  for (let x = 0; x < width; x += 96) shape(ctx, [[x + 10, 552], [x + 60, 552], [x + 56, 560], [x + 4, 560]], '#fff7c8', false);
  peacock(ctx, 250, 562);
  stilts(ctx, 512, 570, 196, { shirt: SUN, kind: 'short', skin: 3, left: [-40, -52], right: [38, -56], wow: true }, PINK, '#fff', 3); topHat(ctx, 512, 311, 1, TEAL, SUN); pigeon(ctx, 508, 276);
  stilts(ctx, 604, 574, 146, { shirt: TEAL, kind: 'buns', skin: 0, left: [-34, -66], right: [30, -34] }, SUN, TEAL, 5);
  ship(ctx, 844, 562);
  puppet(ctx, 1112, 570, 1.02, { skin: 1, hair: '#e6dcec', dress: '#8a62d8', trim: SUN, old: true });
  puppet(ctx, 1266, 574, .8, { skin: 3, hair: '#4d3550', dress: '#ffb52e', trim: PINK, old: false });
  robot(ctx, 1476, 562);
  twirler(ctx, 1672, 578, 1.2, { shirt: PINK, pants: '#fff', kind: 'scarf', hair: AQUA, skin: 2, belt: SUN }, AQUA, '#fff', 1);
  twirler(ctx, 1768, 588, 1.35, { shirt: TEAL, pants: '#fff', kind: 'curls', skin: 4, belt: SUN }, SUN, PINK, -1);
  twice(1874, at => twirler(ctx, at, 580, 1.25, { shirt: SUN, pants: TEAL, kind: 'long', skin: 0, belt: PINK }, '#c79bf5', '#fff', 1));
  person(ctx, 408, 584, .82, { shirt: PINK, kind: 'long', skin: 4, left: [-22, -60], right: [22, -60], belt: SUN, wow: true }); person(ctx, 690, 588, .7, { shirt: LIME, kind: 'short', skin: 1, left: [-20, -62], right: [20, -30], wow: true });
  for (let n = 0; n < 150; n++) { // (somebody has to sweep this up tomorrow)
    const x = roll(8, width - 8), y = n < 118 ? roll(-bleed, 250) : roll(576, 598), c = ['#fff', AQUA, '#ffc1e2', TRIAL ? '#c9b6ff' : '#fff3b0', '#d9b8ff'][n % 5];
    if ([452, 1006, 1690].some(a => Math.abs(x - a) < 96) && Math.abs(y - 145) < 75) continue; // (not on a balloon's nose)
    ctx.save(); ctx.translate(x, y); ctx.rotate(roll(0, 3)); box(ctx, -5.500, -2.500, 11, 5, c); ctx.restore();
  }
  for (let n = 0; n < 16; n++) { const x = 40 + n * 119, y = roll(60, 150), c = ['#fff', AQUA, TRIAL ? '#d9c8ff' : SUN, '#ffc1e2'][n % 4]; if (![452, 1006, 1690].some(a => Math.abs(x - a) < 112)) stroke(ctx, [[x, y], [x + 16, y + 10, x, y + 20], [x - 14, y + 30, x + 2, y + 40], [x + 16, y + 48, x + 4, y + 58]], c, 4); }
  wash(ctx, width, height, bleed, { veil: 'rgba(255,214,240,.38)', floor: '#7b2f8f', edge: '#4a1a5c' });
}

const props = {
  mount: '#ffd93f',
  fan(ctx, w, y, h, time) { // (the robot's little brother: his eyes go round when he is happy)
    block(ctx, 0, y, w, h, TEAL, 10); round(ctx, 7, y + 6, w - 14, h * .56, 9, '#2b2350', false);
    const r = h * .235, cy = y + 6 + h * .28;
    for (const s of [-1, 1]) {
      const cx = w / 2 + s * w * .215;
      oval(ctx, cx, cy, r, r, PALE);
      for (let n = 0; n < 4; n++) { const a = n * Math.PI / 2 + time * 5 * s; shape(ctx, [[cx, cy], [cx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95], [cx + Math.cos(a + .8) * r * .95, cy + Math.sin(a + .8) * r * .95]], PINK, false); }
      oval(ctx, cx, cy, r * .3, r * .3, '#2b2350');
    }
    round(ctx, w * .2, y + h - 16, w * .6, 10, 4, PROP, false);
    for (let n = 0; n < 6; n++) box(ctx, w * .2 + 3 + n * (w * .6 - 5) / 6, y + h - 14, (w * .6 - 5) / 6 - 1.6, 6, n % 2 ? '#fff' : SUN);
    for (const a of [7, w - 7]) for (const b of [y + h - 14, y + h - 7]) oval(ctx, a, b, 2, 2, '#d7fbf6');
  },
  lamp(ctx, w, y, h, time) { // (sunglasses for somebody with a very big head)
    const lens = w * .475, slide = Math.sin(time * 2) * 3;
    block(ctx, 3, y, w - 6, 10, SUN, 4);
    for (const x of [0, w - lens]) {
      round(ctx, x, y, lens, h, [7, 7, 14, 14], PROP, false); round(ctx, x + 2.5, y + 2.5, lens - 5, h - 5, [5, 5, 12, 12], PINK, false);
      round(ctx, x + 6, y + 6, lens - 12, h - 12, [3, 3, 9, 9], '#2b2350', false);
      shape(ctx, [[x + 12 + slide, y + 7], [x + 18 + slide, y + 7], [x + 13 + slide, y + h - 8], [x + 9 + slide, y + h - 8]], AQUA, false);
      star(ctx, x + lens * .68, y + h * .46, 4.6, SUN);
    }
    for (const a of [5.500, w - 5.500]) oval(ctx, a, y + 5, 1.8, 1.8, '#fff');
  },
  sign(ctx, w, y, h, time) {
    block(ctx, 0, y, w, h, SUN, 6); round(ctx, 6.5, y + 6.5, w - 13, h - 13, 3, '#6a2388', false);
    const many = Math.round(w / 10), on = Math.floor(time * 4);
    for (let n = 0; n < many; n++) for (const [b, odd] of [[y + 4.5, 0], [y + h - 4.5, 1]]) oval(ctx, 7 + n * (w - 14) / (many - 1), b, 1.8, 1.8, (n + odd + on) % 2 ? '#fff' : PINK);
    words(ctx, 'LOUDER!', w / 2, y + 21.5, 13, '#fff', { most: w - 18, weight: 950 }); words(ctx, 'CANNOT HEAR', w / 2, y + 31, 8.5, SUN, { most: w - 18, weight: 900 });
  },
  table(ctx, w, top, pole, base) { // (a very small float. It's still waiting for its turn)
    trestle(ctx, pole, base, '#8a62d8');
    block(ctx, 0, top.y, w, top.h, PINK, 5); round(ctx, 2.5, top.y + 2.5, w - 5, 4, 2, SUN, false);
    for (let n = 0; n < 7; n++) oval(ctx, 7 + n * (w - 14) / 6, top.y + top.h - 5.5, 2.3, 2.3, n % 2 ? '#fff' : AQUA);
    if (pole.h > 44) for (let n = 0; n < 3; n++) box(ctx, pole.x + 2.5, pole.y + 8 + n * 12, pole.w - 5, 5, n % 2 ? '#fff' : SUN);
  },
  aunty(ctx, object, time) {
    marshal(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 24) return;
    const cx = stool.x + stool.w / 2;
    box(ctx, stool.x + 2.5, stool.y + 2.5, stool.w - 5, 5, SUN);
    for (let at = stool.y + 24, n = 0; at < stool.y + stool.h - 12 && n < 5; at += 24, n++) star(ctx, cx + (n % 2 ? 6 : -6), at, 7, n % 2 ? AQUA : SUN);
  },
};
const marshal = stander({ // (behind the line, please. BEHIND the line)
    shirt: '#c9ea3a', pants: '#2b3f7c', hair: '#3f3048', skin: '#c08558', handle: '#fff', stool: PINK,
    chest(ctx, cx, y, w, unit) { for (const s of [-1, 1]) box(ctx, cx + s * w * .27 - 2.5, y + 3, 5, 33 * unit, '#fff'); box(ctx, cx - w / 2 + 2.5, y + 21 * unit, w - 5, 5 * unit, '#fff'); round(ctx, cx - 5, y + 9 * unit, 10, 8 * unit, 2, PINK, false); },
    hat(ctx, cx, y, w, unit) { round(ctx, cx - w * .4, y + 1, w * .8, 9 * unit, [7, 7, 0, 0], PINK, false); round(ctx, cx - w / 2 + 1, y + 7.5 * unit, w * .62, 3.6 * unit, 2, SUN, false); },
    tool(ctx, { x, y, w, h }) { // (and a loudhailer, in case)
      ctx.lineWidth = 2.2; ctx.strokeStyle = PROP;
      shape(ctx, [[x + 1.2, y + 1.2], [x + w, y + h * .24], [x + w, y + h * .8], [x + 1.2, y + h - 1.2]], '#fff');
      box(ctx, x + 2.4, y + 3.4, 3.6, h - 6.8, PINK);
    },
});
export const chingay = { width: TILE, paint, props };
