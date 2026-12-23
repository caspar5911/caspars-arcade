// 🎨 What a pigeon can wear, drawn in the pigeon's own units (render.mjs's pigeon(): the body is an oval of 21 × 16
// around (-4, 1), the head one of 12 × 11 around (12, -13)). Each id is an item in wardrobe.mjs.
import * as finery from './finery.mjs';

const INK = '#2a3543';

function round(ctx, x, y, w, h, radius, color, stroke = true) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) ctx.stroke();
}
function oval(ctx, x, y, rx, ry, color, stroke = true, turn = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) ctx.stroke();
}
function shape(ctx, points, color, stroke = true) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) ctx.stroke();
}
const RAINBOW = ['#f0616d', '#f7a34b', '#ffdc5e', '#7ccb74', '#63b5ea', '#a98be0'];

/** [body, head, wing] */
export const COLOURS = {
  pandan: ['#86c06c', '#a9d88c', '#5c9449'],
  bandung: ['#f4a6bd', '#fac8d6', '#d67b98'],
  tehtarik: ['#cf935a', '#f6e6cb', '#9c6335'],
  sky: ['#8ecdf0', '#bce3f8', '#5a9fcb'],
  watermelon: ['#58a75c', '#f2707b', '#3f8244'],
  midnight: ['#3d467c', '#59649f', '#2a3160'],
  koi: ['#fff8ee', '#fffaf1', '#f08a3c'],
  rainbow: ['#ffdc5e', '#fff0c4', '#a98be0'],
  ...finery.COLOURS,
};

const PATTERNS = {
  watermelon(ctx) {
    ctx.strokeStyle = '#2f6e3b';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-21 + i * 9, -16);
      ctx.quadraticCurveTo(-25 + i * 9, 0, -20 + i * 9, 18);
      ctx.stroke();
    }
  },
  midnight(ctx) {
    for (const [x, y, r] of [[-19, -2, 1.4], [-12, -10, 1.7], [-3, -11, 1.2], [-15, 11, 1.5], [-2, 13, 1.7], [-22, 5, 1]]) {
      oval(ctx, x, y, r, r, '#ffe9a0', false);
    }
  },
  koi(ctx) {
    for (const [x, y, rx, ry] of [[-15, -8, 8, 6], [3, 13, 9, 5], [-24, 6, 5, 5]]) oval(ctx, x, y, rx, ry, '#f08a3c', false);
  },
  rainbow(ctx) {
    RAINBOW.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(-25 + i * 6.6, -16, 6.7, 34);
    });
  },
};
Object.assign(PATTERNS, finery.PATTERNS);
/** Over the body, inside its line. */
export function drawPattern(ctx, colour) {
  if (!PATTERNS[colour]) return;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(-4, 1, 19.9, 14.9, 0, 0, Math.PI * 2);
  ctx.clip();
  PATTERNS[colour](ctx);
  ctx.restore();
}

/** The shop's patterns go on over the wing (an oval of 14 × 8 around (-6, 0)). */
export function drawWingPattern(ctx, colour) {
  if (!Object.hasOwn(finery.PATTERNS, colour ?? '')) return;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(-6, 0, 12.9, 6.9, 0, 0, Math.PI * 2);
  ctx.clip();
  finery.PATTERNS[colour](ctx);
  ctx.restore();
}
/** The feathers of the neck: [outer, lower, upper]. */
export const neckOf = colour => Object.hasOwn(finery.COLOURS, colour ?? '') ?
  [finery.COLOURS[colour][2], finery.COLOURS[colour][0], finery.COLOURS[colour][1]] : ['#467660', '#6b5592', '#649988'];

const HATS = {
  kopi(ctx) {
    round(ctx, 1, -39, 19, 15, 3, '#ffefc7');
    oval(ctx, 10, -39, 9, 3, '#744024');
    oval(ctx, 23, -34, 3, 4, '#ffefc7');
  },
  chef(ctx) {
    round(ctx, 3, -35, 20, 11, 2, '#fffaf0');
    oval(ctx, 12, -38, 15, 8, '#fffaf0');
  },
  flower(ctx) {
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      oval(ctx, 8 + 5 * Math.cos(angle), -25 + 5 * Math.sin(angle), 4, 4, '#e86b9e', false);
    }
    oval(ctx, 8, -25, 3, 3, '#ffcf54', false);
  },
  redcap(ctx) {
    ctx.beginPath();
    ctx.moveTo(-1, -21);
    ctx.bezierCurveTo(-2, -38, 22, -39, 22, -22);
    ctx.closePath();
    ctx.fillStyle = '#dc3f38';
    ctx.fill();
    ctx.stroke();
    round(ctx, 16, -25, 17, 4.5, 2.2, '#b32d2b');
    oval(ctx, 10, -34.5, 2, 1.6, '#b32d2b');
  },
  tissue(ctx) {
    ctx.beginPath(); // (one pulled out, ready to chope a table)
    ctx.moveTo(4, -34);
    ctx.quadraticCurveTo(3, -46, 9, -41);
    ctx.quadraticCurveTo(15, -49, 17, -34);
    ctx.closePath();
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.stroke();
    round(ctx, -2, -35, 25, 12, 2.5, '#9fd4f2');
    round(ctx, 3, -32.5, 15, 7, 1.5, '#fff', false);
    oval(ctx, 10.5, -29, 2.6, 2.6, '#e5575a', false);
  },
  angbao(ctx) {
    round(ctx, 2, -45, 17, 23, 2, '#d8342c');
    shape(ctx, [[2, -45], [10.5, -37], [19, -45]], '#ef5a45');
    oval(ctx, 10.5, -33, 4, 4, '#ffcf4a');
  },
  straw(ctx) {
    ctx.beginPath();
    ctx.moveTo(1, -26);
    ctx.bezierCurveTo(1, -41, 20, -41, 20, -26);
    ctx.closePath();
    ctx.fillStyle = '#f2cd76';
    ctx.fill();
    ctx.stroke();
    round(ctx, .8, -30, 19.4, 4.5, 1, '#d8463e', false);
    oval(ctx, 10.5, -24.5, 20, 4, '#f2cd76');
  },
  bucket(ctx) {
    shape(ctx, [[3, -37], [18, -37], [21, -26], [0, -26]], '#6f9fbe');
    shape(ctx, [[0, -27], [21, -27], [28, -20.5], [-7, -20.5]], '#8dbad5');
  },
  catears(ctx) {
    shape(ctx, [[-2, -18], [0, -36], [10, -25]], '#4d4a5c');
    shape(ctx, [[12, -25], [21, -36], [24, -18]], '#4d4a5c');
    shape(ctx, [[1, -23], [2, -31], [6.5, -26]], '#f7a5bb', false);
    shape(ctx, [[15.5, -26], [20, -31], [21, -23]], '#f7a5bb', false);
  },
  bubbletea(ctx) {
    ctx.save();
    ctx.lineWidth += 2.4;
    ctx.beginPath();
    ctx.moveTo(12, -42);
    ctx.lineTo(17, -54);
    ctx.stroke();
    ctx.strokeStyle = '#ee6c8d';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
    shape(ctx, [[0, -42], [21, -42], [18, -22], [3, -22]], '#e3b88c');
    for (const [x, y] of [[6, -26], [10.5, -25], [15, -26], [8, -30], [13, -30]]) oval(ctx, x, y, 1.9, 1.9, '#4a2b20', false);
    round(ctx, -2, -44, 25, 4.5, 2, '#fff');
  },
  racingcrown(ctx) {
    shape(ctx, [[0, -24], [-2, -40], [5, -33], [10.5, -43], [16, -33], [23, -40], [21, -24]], '#ffcf4a');
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? '#fff' : INK;
      ctx.fillRect(1.5 + i % 5 * 3.6, i < 5 ? -29.5 : -27, 3.6, 2.5);
    }
  },
  durian(ctx) {
    const spikes = [];
    for (let i = 0; i <= 14; i++) {
      const angle = Math.PI + i / 14 * Math.PI;
      const r = i % 2 ? 1.42 : 1;
      spikes.push([10.5 + 12.5 * r * Math.cos(angle), -21.5 + 13 * r * Math.sin(angle)]);
    }
    shape(ctx, spikes, '#a9b84a');
    for (const [x, y] of [[4, -26], [10.5, -29], [17, -26], [7.5, -23.5], [14, -23.5]]) shape(ctx, [[x - 2, y + 1.5], [x, y - 2.5], [x + 2, y + 1.5]], '#7c8c30', false);
    round(ctx, 8.5, -46, 4, 7, 1.5, '#8a6a3c');
  },
  merlion(ctx) {
    ctx.save(); // (the water)
    ctx.beginPath();
    ctx.moveTo(18, -38);
    ctx.quadraticCurveTo(33, -50, 38, -29);
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.strokeStyle = '#7fcdf2';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.restore();
    for (const [x, y] of [[-3, -20], [-4, -28], [0, -36], [8, -40]]) oval(ctx, x, y, 5, 5, '#dfe9ee');
    oval(ctx, 9, -31, 10.5, 9, '#fbfdfd');
    round(ctx, 13, -36, 9, 7, 3, '#fbfdfd');
    oval(ctx, 11, -34.5, 1.6, 1.8, INK, false);
    shape(ctx, [[2, -38], [4, -45], [8, -39]], '#fbfdfd');
  },
};
// (from the shop)
Object.assign(HATS, finery.HATS, {
  bunny(ctx) {
    for (const [x, turn] of [[5, -.22], [16, .2]]) {
      oval(ctx, x + turn * 18, -38, 5, 14, '#fffaf2', true, turn);
      oval(ctx, x + turn * 18, -36, 2.3, 9.5, '#ffb3c4', false, turn);
    }
  },
  strawberry(ctx) {
    ctx.beginPath();
    ctx.moveTo(-3, -21);
    ctx.bezierCurveTo(-5, -31, 4, -43, 11, -43);
    ctx.bezierCurveTo(18, -43, 27, -31, 25, -21);
    ctx.quadraticCurveTo(11, -26, -3, -21);
    ctx.closePath();
    ctx.fillStyle = '#ee4256';
    ctx.fill();
    ctx.stroke();
    for (const [x, y] of [[3, -28], [10, -30], [18, -28], [7, -35], [14, -35.5]]) oval(ctx, x, y, 1, 1.6, '#ffe27a', false);
    shape(ctx, [[1, -40], [7, -44], [8, -51], [12, -45], [19, -47], [17, -42], [22, -38], [13, -40], [9, -36], [7, -40]], '#58b04c');
  },
  frog(ctx) {
    ctx.beginPath();
    ctx.moveTo(-3, -13);
    ctx.bezierCurveTo(-6, -34, 27, -36, 26, -19);
    ctx.bezierCurveTo(17, -26, 6, -24, 3, -11);
    ctx.closePath();
    ctx.fillStyle = '#7ac943';
    ctx.fill();
    ctx.stroke();
    for (const x of [3, 18]) {
      oval(ctx, x, -32, 6, 6, '#7ac943');
      oval(ctx, x + .6, -32.4, 3.7, 3.9, '#fffdf4', false);
      oval(ctx, x + 1.4, -32, 2, 2.4, INK, false);
    }
    for (const x of [6.5, 15.5]) oval(ctx, x, -26.5, 1.8, 1.2, '#ff9fae', false);
  },
  friedegg(ctx) {
    ctx.beginPath();
    ctx.moveTo(-7, -23);
    ctx.bezierCurveTo(-10, -31, 0, -30, 3, -32);
    ctx.bezierCurveTo(9, -38, 17, -33, 22, -30);
    ctx.bezierCurveTo(32, -28, 30, -19, 24, -21);
    ctx.bezierCurveTo(20, -18, 16, -24, 11, -23);
    ctx.bezierCurveTo(5, -21, 1, -17, -7, -23);
    ctx.closePath();
    ctx.fillStyle = '#fffdf6';
    ctx.fill();
    ctx.stroke();
    oval(ctx, 11, -30, 7.4, 5.8, '#ffb52e');
    oval(ctx, 8.6, -32.4, 2.2, 1.3, '#ffe39a', false);
  },
});
/** On its head (also, in one colour, to cut the race's gold edge out from under it). */
export function drawHat(ctx, hat) {
  HATS[hat]?.(ctx);
}

/** Around the neck, a band to hang things on. */
function band(ctx, color, width) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -6);
  ctx.quadraticCurveTo(6, 6, 20, -2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 3;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

const NECKS = {
  scarf(ctx, sway) {
    ctx.save();
    ctx.translate(0, -2);
    ctx.rotate(.5 + sway);
    round(ctx, -4, 0, 8, 17, 2, '#c93934');
    ctx.fillStyle = '#f6c7a8';
    ctx.fillRect(-3, 11, 6, 2);
    ctx.restore();
    band(ctx, '#e04a43', 5);
  },
  bowtie(ctx) {
    band(ctx, '#2f6fb7', 1.5);
    shape(ctx, [[16, 2], [7, -4], [8, 9]], '#4b95e0');
    shape(ctx, [[16, 2], [25, -4], [24, 9]], '#4b95e0');
    oval(ctx, 16, 2, 2.8, 3, '#2f6fb7');
  },
  bandana(ctx) {
    shape(ctx, [[-1, -3], [21, -2], [12, 14]], '#f2a93b');
    for (const [x, y] of [[8, 2], [14, 3], [11, 8]]) oval(ctx, x, y, 1.4, 1.4, '#fff7dd', false);
    band(ctx, '#f2a93b', 3.4);
  },
  medal(ctx) {
    shape(ctx, [[5, 0], [10, 1], [14, 8], [11, 9]], '#3d7fc4');
    shape(ctx, [[20, -1], [16, 1], [12, 8], [15, 9]], '#e04a43');
    oval(ctx, 13, 12, 5.5, 5.5, '#ffcf4a');
    oval(ctx, 13, 12, 2.6, 2.6, '#e8a92e', false);
  },
  pearls(ctx) {
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      oval(ctx, (1 - t) ** 2 * -3 + 2 * t * (1 - t) * 6 + t * t * 20, (1 - t) ** 2 * -6 + 2 * t * (1 - t) * 7 + t * t * -2, 2.9, 2.9, '#fffdf6');
    }
  },
  towel(ctx, sway) {
    ctx.save();
    ctx.translate(16, 0);
    ctx.rotate(-.12 - sway * .5);
    round(ctx, -5, -2, 10, 16, 1.5, '#fffdf6');
    ctx.fillStyle = '#d8463e';
    ctx.fillRect(-4, 8, 8, 1.7);
    ctx.fillStyle = '#4b95e0';
    ctx.fillRect(-4, 10.6, 8, 1.4);
    ctx.restore();
    band(ctx, '#fffdf6', 5.5);
  },
  lanyard(ctx, sway) {
    band(ctx, '#2f9e5b', 2.2);
    ctx.save();
    ctx.translate(13, 2);
    ctx.rotate(-sway);
    round(ctx, -5, 1, 10, 13, 2, '#fff');
    round(ctx, -3.4, 3, 6.8, 3.4, 1, '#d8342c', false);
    round(ctx, -3.4, 8, 6.8, 1.6, .5, '#9aa3ad', false);
    ctx.restore();
  },
  cape(ctx) { // (its clasp; the cape itself is behind)
    band(ctx, '#f7e7b9', 4);
    oval(ctx, 14, 2, 3.6, 3.6, '#ffcf4a');
  },
};
Object.assign(NECKS, finery.NECKS);
export function drawNeck(ctx, neck, sway = 0) {
  NECKS[neck]?.(ctx, sway);
}

/** Behind the pigeon. */
export function drawBehind(ctx, neck, sway = 0) {
  if (neck !== 'cape') return;
  ctx.beginPath();
  ctx.moveTo(4, -14);
  ctx.quadraticCurveTo(-20, -26 - sway * 14, -41, -11 - sway * 26);
  ctx.quadraticCurveTo(-36, 3 - sway * 16, -40, 12 - sway * 20);
  ctx.quadraticCurveTo(-20, 13, -2, 8);
  ctx.closePath();
  ctx.fillStyle = '#b3263c';
  ctx.fill();
  ctx.stroke();
}

function star(ctx, x, y, radius) {
  ctx.beginPath();
  for (let n = 0; n < 8; n++) {
    const angle = n * Math.PI / 4;
    const r = n % 2 ? radius * .3 : radius;
    ctx.lineTo(x + r * Math.cos(angle), y + r * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fillStyle = '#ffd260';
  ctx.fill();
  ctx.stroke();
}

const TRAILS = {
  crumbs: (ctx, x, y) => oval(ctx, x, y, 3, 2, '#b56329', false),
  sparkles: (ctx, x, y) => star(ctx, x, y, 4),
  hearts(ctx, x, y) {
    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    ctx.bezierCurveTo(x - 7, y - 1, x - 3, y - 6, x, y - 2);
    ctx.bezierCurveTo(x + 3, y - 6, x + 7, y - 1, x, y + 4);
    ctx.fillStyle = '#f0567c';
    ctx.fill();
    ctx.stroke();
  },
  bubbles(ctx, x, y, i) {
    const r = 2.6 + i % 3;
    oval(ctx, x, y, r, r, '#d3f0fb');
    oval(ctx, x - r * .3, y - r * .3, r * .3, r * .3, '#fff', false);
  },
  leaves: (ctx, x, y, i) => oval(ctx, x, y, 5, 2, i % 2 ? '#5fae4e' : '#86c96f', true, i * 1.1),
  confetti(ctx, x, y, i) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i * 1.3);
    ctx.fillStyle = RAINBOW[i % RAINBOW.length];
    ctx.fillRect(-2.6, -1.7, 5.2, 3.4);
    ctx.restore();
  },
  notes(ctx, x, y, i) {
    oval(ctx, x, y + 3, 2.6, 2, INK, false, -.3);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 2.2, y + 3);
    ctx.lineTo(x + 2.2, y - 5);
    ctx.lineTo(x + (i % 2 ? 6 : 4.6), y - 3.4);
    ctx.stroke();
  },
};

Object.assign(TRAILS, finery.TRAILS);
/** The ones from the shop, which stay with you during a combo too. */
export const keepsTrail = trail => Object.hasOwn(finery.TRAILS, trail ?? '');

/** Behind a flying pigeon at (x, y). `time` in seconds; `still` for reduced motion. */
export function drawTrail(ctx, trail, x, y, time, still = false) {
  const before = ctx.globalAlpha;
  if (trail === 'ribbon') {
    ctx.save();
    ctx.lineWidth = 2.4;
    for (let n = 0; n < 8; n++) { // (short pieces, fading out)
      ctx.globalAlpha = before * .9 * (1 - n / 8);
      RAINBOW.forEach((color, i) => {
        const wave = k => y + (i - 2.5) * 2.2 + (still ? 0 : Math.sin(time * 9 - k * .7) * k * .35);
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x - 14 - n * 6.5, wave(n));
        ctx.lineTo(x - 20.9 - n * 6.5, wave(n + 1));
        ctx.stroke();
      });
    }
    ctx.restore();
    return;
  }
  if (!TRAILS[trail]) return;
  const count = still ? 2 : 5;
  const moved = still ? 0 : time * 13 % 1;
  const first = still ? 0 : Math.floor(time * 13); // (so each piece keeps its own look as it drifts back)
  for (let i = 0; i < count; i++) {
    const age = (i + moved) / count;
    ctx.globalAlpha = before * .9 * (1 - age);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    TRAILS[trail](ctx, x - 20 - age * 52, y + 5 + Math.sin(i * 2.4) * 9 * age, ((i - first) % 60 + 60) % 60, age);
  }
  ctx.globalAlpha = before;
}
