// 👒 What the shop sells to wear: hats, things for the neck, trails and colours, in the same units as looks.mjs (which
// adds them to its own).
import { heart, INK, oval, RAINBOW, round, shape, star, stroke } from './pen.mjs';
import { STAR_HATS, STAR_TRAILS } from './starprizes.mjs';

const orchid = (ctx, x, y, size, color = '#c86bd6', middle = '#7e2f96') => {
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + i * Math.PI * 2 / 5;
    oval(ctx, x + size * .62 * Math.cos(angle), y + size * .62 * Math.sin(angle), size * .6, size * .4, color, false, angle);
  }
  oval(ctx, x, y + size * .1, size * .34, size * .34, middle);
  oval(ctx, x, y + size * .2, size * .14, size * .14, '#ffd75a');
};

export const HATS = {
  ...STAR_HATS,
  paperboat(ctx) {
    shape(ctx, [[2, -30], [11, -47], [20, -30]], '#fffdf4');
    shape(ctx, [[-8, -33], [2, -31], [20, -31], [30, -33], [23, -21], [0, -21]], '#fffdf4');
    for (const [y, a, b] of [[-28, 1, 13], [-25, 3, 19], [-28, 16, 23]]) stroke(ctx, [[a, y], [b, y]], '#a9b9c9', 1.3);
    oval(ctx, 11, -36, 1.9, 1.9, '#e5575a');
  },
  pandanroll(ctx) {
    round(ctx, -7, -42, 18, 20, 9, '#7dbb5e');
    oval(ctx, 11, -32, 10, 10, '#9ad67a', true);
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const angle = i / 40 * Math.PI * 4.2;
      ctx.lineTo(11 + (1 + angle * .5) * Math.cos(angle), -32 + (1 + angle * .5) * Math.sin(angle));
    }
    ctx.strokeStyle = '#fffbe8';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  },
  satay(ctx) {
    stroke(ctx, [[-10, -23], [33, -43]], INK, 4.6);
    stroke(ctx, [[-10, -23], [33, -43]], '#e8c587', 2.2);
    for (const [x, y] of [[1, -29], [11, -33], [21, -37.5]]) {
      oval(ctx, x, y, 6, 5.4, '#b8632e', true, -.4);
      stroke(ctx, [[x - 2.4, y - 1], [x + 1.4, y - 2.6]], '#f0a45e', 1.7);
    }
  },
  icegem(ctx) {
    round(ctx, -2, -28, 26, 7.5, 3.4, '#e9bd7c');
    shape(ctx, [[1, -28], [-1, -35, 5, -35.5], [4, -41, 9, -41], [10, -47, 13, -49], [13, -45, 14, -41], [19, -40, 17.5, -35.5], [24, -34, 21, -28]], '#ff9fc4');
    stroke(ctx, [[4, -34], [11, -31.5, 18, -34.5]], '#fff', 1.5);
    stroke(ctx, [[7.5, -40], [11, -38, 14.5, -40]], '#fff', 1.5);
  },
  ketupat(ctx) {
    stroke(ctx, [[11, -46], [4, -52, 6, -56]], '#5f9d3d', 2.6);
    stroke(ctx, [[11, -46], [17, -51, 20, -54]], '#5f9d3d', 2.6);
    shape(ctx, [[11, -48], [25, -34], [11, -20], [-3, -34]], '#a8d05a');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(11, -46.4);
    ctx.lineTo(23.4, -34);
    ctx.lineTo(11, -21.6);
    ctx.lineTo(-1.4, -34);
    ctx.clip();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      if ((i + j) % 2) continue;
      const x = 11 + (i - j) * 4.7, y = -43.3 + (i + j) * 4.7;
      shape(ctx, [[x, y - 4.6], [x + 4.6, y], [x, y + 4.6], [x - 4.6, y]], '#7cb342', false);
    }
    ctx.restore();
  },
  icekachang(ctx) {
    shape(ctx, [[-3, -30], [-1, -48, 11, -50], [23, -48, 25, -30]], '#fff');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-1.6, -30.5);
    ctx.quadraticCurveTo(0, -47, 11, -48.8);
    ctx.quadraticCurveTo(22, -47, 23.6, -30.5);
    ctx.clip();
    shape(ctx, [[-4, -30], [1, -48], [7, -52], [5, -30]], '#ff6f91', false);
    shape(ctx, [[16, -30], [14, -50], [22, -48], [28, -30]], '#79cf6a', false);
    shape(ctx, [[7, -30], [9, -40], [13, -40], [14, -30]], '#a86a3c', false);
    ctx.restore();
    oval(ctx, 11, -50, 3.2, 3.2, '#d92f45', true);
    shape(ctx, [[-6, -31], [28, -31], [21, -21], [1, -21]], '#8fd3e8');
    stroke(ctx, [[-1, -28], [2, -24]], '#e4f7fc', 1.8);
  },
  orchid(ctx) {
    stroke(ctx, [[-1, -20], [11, -32, 24, -20]], INK, 6);
    stroke(ctx, [[-1, -20], [11, -32, 24, -20]], '#5fa84d', 3.2);
    orchid(ctx, 0, -24, 7);
    orchid(ctx, 23, -24, 7);
    orchid(ctx, 11, -30, 9.5, '#e08cec');
  },
  otterhood(ctx) {
    for (const x of [-1, 23]) {
      oval(ctx, x, -29, 4.6, 4.6, '#8a5a3a', true);
      oval(ctx, x, -28.6, 2, 2, '#f1c9a5');
    }
    shape(ctx, [[-3, -12], [-6, -36, 11, -37], [28, -36, 26, -18], [17, -26, 6, -24], [3, -18, 3, -10]], '#8a5a3a');
    oval(ctx, 5.5, -31, 1.7, 2, INK);
    oval(ctx, 17.5, -31, 1.7, 2, INK);
    oval(ctx, 11.5, -28, 5.4, 3.6, '#f1d3b3');
    oval(ctx, 11.5, -29.6, 2.3, 1.7, INK);
  },
  dragonhorns(ctx) {
    for (const [x, way] of [[3, -1], [19, 1]]) {
      shape(ctx, [[x - 3, -22], [x + way * 2, -34, x + way * 9, -45], [x + way * 9, -35, x + way * 6, -31], [x + way * 13, -34, x + way * 15, -38],
        [x + way * 14, -28, x + 3, -22]], '#ffc94a');
    }
    shape(ctx, [[-2, -19], [2, -28], [6, -23], [11, -32], [16, -23], [20, -28], [25, -19]], '#3fb38a');
    oval(ctx, 11, -23.5, 2.6, 2.6, '#e5394d', true);
  },
  liondance(ctx) {
    for (const [x, y] of [[-7, -14], [-8, -22], [-5, -30], [2, -36], [21, -36], [28, -30], [30, -22]]) oval(ctx, x, y, 5, 5, '#fffdf4', true);
    shape(ctx, [[-4, -14], [-7, -38, 11.5, -39], [30, -38, 28, -19], [18, -27, 7, -25], [4, -18, 3, -11]], '#e8332f');
    shape(ctx, [[8, -37], [11.5, -50], [15, -37]], '#ffc94a');
    for (const x of [4, 19]) {
      oval(ctx, x, -32, 5.2, 5.2, '#fffdf4', true);
      oval(ctx, x + .8, -31.6, 2.5, 2.9, INK);
      stroke(ctx, [[x - 5, -38], [x, -41, x + 5, -38]], '#ffc94a', 2.4);
    }
    oval(ctx, 11.5, -28, 3.2, 2.3, '#ffc94a', true);
  },
};

function band(ctx, color, width) {
  const around = [[-3, -6], [6, 6, 20, -2]];
  stroke(ctx, around, INK, width + 3);
  stroke(ctx, around, color, width);
}
const along = t => [(1 - t) ** 2 * -3 + 2 * t * (1 - t) * 6 + t * t * 20, (1 - t) ** 2 * -6 + 2 * t * (1 - t) * 7 + t * t * -2];

export const NECKS = {
  bib(ctx) {
    shape(ctx, [[2, -2], [20, -2], [24, 8, 14, 15], [2, 12, 2, -2]], '#fffdf6');
    heart(ctx, 13, 6.5, 3.4, '#ff7f9b');
    band(ctx, '#8fd0f0', 2.6);
  },
  gingham(ctx, sway) {
    ctx.save();
    ctx.translate(1, -1);
    ctx.rotate(.5 + sway);
    round(ctx, -5, 0, 10, 16, 1.5, '#fffdf6');
    ctx.fillStyle = '#e0504acc';
    for (let i = 0; i < 2; i++) ctx.fillRect(-4 + i * 5.2, 1, 2.6, 14);
    for (let i = 0; i < 3; i++) ctx.fillRect(-4, 2 + i * 5, 8, 2.4);
    ctx.restore();
    band(ctx, '#fffdf6', 6);
    for (let i = 0; i < 6; i++) {
      const [x, y] = along(.05 + i * .18);
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#e0504a';
      ctx.fillRect(-1.3, -3, 2.6, 6);
      ctx.restore();
    }
  },
  bell(ctx, sway) {
    band(ctx, '#e5394d', 3.6);
    ctx.save();
    ctx.translate(13, 2);
    ctx.rotate(-sway * 1.6);
    oval(ctx, 0, 6, 6.2, 6.2, '#ffcf4a', true);
    stroke(ctx, [[-5.4, 6], [5.4, 6]], '#c98a1d', 1.7);
    oval(ctx, 0, 9, 1.7, 1.7, INK);
    oval(ctx, -2, 3, 1.6, 1.1, '#fff3c4');
    ctx.restore();
  },
  garland(ctx) {
    for (let i = 0; i < 8; i++) {
      const [x, y] = along(i / 7);
      oval(ctx, x, y + 1, 3.7, 3.7, '#fffdf4', true);
      oval(ctx, x, y + 1, 1.3, 1.3, '#ffd75a');
    }
    for (const [x, y, color] of [[11, 7, '#ff8a3d'], [13, 12, '#ffb12e']]) oval(ctx, x, y, 3.6, 3.4, color, true);
  },
  tigerbow(ctx) {
    band(ctx, '#f59a2f', 2.4);
    for (const way of [-1, 1]) {
      shape(ctx, [[15, 3], [15 + way * 7, -8, 15 + way * 13, -5], [15 + way * 15, 3, 15 + way * 12, 11], [15 + way * 6, 11, 15, 3]], '#ffa43a');
      for (const [a, b] of [[6, 5], [10, 7]]) stroke(ctx, [[15 + way * a, 3 - b], [15 + way * (a - 1), 3 - b * .3]], INK, 1.8);
      for (const [a, b] of [[6, 5], [10, 7]]) stroke(ctx, [[15 + way * a, 3 + b], [15 + way * (a - 1), 3 + b * .3]], INK, 1.8);
    }
    oval(ctx, 15, 3, 3.5, 3.8, '#fff1d0', true);
  },
  jade(ctx) {
    band(ctx, '#d8342c', 1.7);
    oval(ctx, 13, 10, 7.2, 7.2, '#4fc08d', true);
    oval(ctx, 13, 10, 2.5, 2.5, '#fff6e1', true);
    stroke(ctx, [[8.6, 7.4], [10, 5.4, 12, 4.9]], '#c8f3dc', 1.7);
    oval(ctx, 13, 2, 2.2, 2.2, '#ffcf4a', true);
  },
};

export const TRAILS = {
  ...STAR_TRAILS,
  boba(ctx, x, y, i) {
    oval(ctx, x, y, 3.6, 3.6, i % 4 ? '#4a2b20' : '#ffe6ee', true);
    oval(ctx, x - 1.1, y - 1.2, 1, 1, '#fff');
  },
  petals(ctx, x, y, i) {
    if (i % 3 === 0) orchid(ctx, x, y, 5);
    else oval(ctx, x, y, 4.4, 2.3, i % 2 ? '#e08cec' : '#c86bd6', true, i * 1.3);
  },
  snow(ctx, x, y, i) {
    const r = 3.4 + i % 3;
    for (const [color, width] of [['#5aa6cf', 2.8], ['#f4fcff', 1.4]]) {
      for (let n = 0; n < 3; n++) {
        const angle = i * .4 + n * Math.PI / 3;
        stroke(ctx, [[x - r * Math.cos(angle), y - r * Math.sin(angle)], [x + r * Math.cos(angle), y + r * Math.sin(angle)]], color, width);
      }
    }
  },
  embers(ctx, x, y, i) {
    const s = .8 + i % 3 * .16;
    shape(ctx, [[x + 5 * s, y], [x + 4 * s, y + 5 * s, x - 1 * s, y + 4 * s], [x - 8 * s, y + 3 * s, x - 10 * s, y - 3 * s], [x - 4 * s, y - 1 * s, x - 2 * s, y - 5 * s], [x + 4 * s, y - 5 * s, x + 5 * s, y]], '#ff7a2e');
    oval(ctx, x + s, y + .3, 2.5 * s, 2.1 * s, '#ffe27a');
  },
  prisms: (ctx, x, y, i) => star(ctx, x, y, 5.2, RAINBOW[i % RAINBOW.length], true, 5, i * .5),
  fireworks(ctx, x, y, i, age) {
    const r = 3 + age * 9;
    const color = ['#ff4d5e', '#fffdf4', '#ffcf4a'][i % 3];
    for (let n = 0; n < 8; n++) {
      const angle = n * Math.PI / 4 + i;
      const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
      stroke(ctx, [[x + dx * r * .45, y + dy * r * .45], [x + dx * r, y + dy * r]], color, 1.9);
      oval(ctx, x + dx * r * 1.12, y + dy * r * 1.12, 1.1, 1.1, '#e5394d');
    }
  },
};

/** [body, head, wing] */
export const COLOURS = {
  sesame: ['#6b6770', '#7f7b85', '#4c4952'],
  calamansi: ['#c3dc4e', '#dcec84', '#8fb02f'],
  mango: ['#ffb834', '#ffd36b', '#f0892b'],
  taro: ['#bda3dc', '#d6c4ec', '#9678bf'],
  butterflypea: ['#5a78d8', '#a9bdf3', '#3f56ad'],
  gula: ['#8a5230', '#b97a48', '#643718'],
  lapis: ['#ff9fb4', '#ffd0da', '#ef6f8d'],
  dragonfruit: ['#f04f92', '#fff6fa', '#c93274'],
  batik: ['#23607f', '#efe0bd', '#174560'],
  nightglow: ['#2b2a63', '#4a49a0', '#1d1c49'],
};
const dots = (ctx, spots, color) => { for (const [x, y, r] of spots) oval(ctx, x, y, r, r * 1.2, color, false, x); };
export const PATTERNS = {
  sesame: ctx => dots(ctx, [[-20, -4, 1.3], [-13, 8, 1.3], [-10, -9, 1.3], [-2, 11, 1.3], [-22, 6, 1.1], [3, 14, 1.1], [-3, -11, 1.1]], '#2f2c34'),
  calamansi(ctx) {
    oval(ctx, -13, 3, 11, 11, '#eef7b0');
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      shape(ctx, [[-13 + 2 * Math.cos(angle), 3 + 2 * Math.sin(angle)], [-13 + 9 * Math.cos(angle - .4), 3 + 9 * Math.sin(angle - .4)],
        [-13 + 9 * Math.cos(angle + .4), 3 + 9 * Math.sin(angle + .4)]], '#ffb13d', false);
    }
  },
  mango: ctx => { oval(ctx, -18, -8, 13, 9, '#ff8a4a'); },
  taro: ctx => dots(ctx, [[-19, 2, 1.5], [-11, -8, 1.2], [-8, 11, 1.6], [2, 13, 1.2], [-23, -4, 1.1]], '#7d5aa8'),
  butterflypea(ctx) {
    const wash = ctx.createLinearGradient(-24, 0, 14, 0);
    wash.addColorStop(0, '#3f56ad');
    wash.addColorStop(1, '#c58be0');
    ctx.fillStyle = wash;
    ctx.fillRect(-26, -16, 44, 34);
  },
  gula(ctx) {
    shape(ctx, [[-26, -16], [18, -16], [16, -4], [10, 4, 7, -3], [3, -8, 0, 0], [-4, 10, -8, 1], [-12, -5, -15, 3], [-19, 10, -26, 0]], '#3d1e0d', false);
    stroke(ctx, [[-20, -8], [-12, -12, -4, -11]], '#c98a55', 1.8);
  },
  lapis(ctx) {
    ['#ff7d98', '#fff3e4', '#7fd08a', '#fff3e4', '#ffd45c', '#fff3e4', '#ff7d98'].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(-26, -15 + i * 4.8, 44, 4.9);
    });
  },
  dragonfruit(ctx) {
    oval(ctx, 0, 6, 17, 12, '#fff8fb');
    dots(ctx, [[-10, 4, 1], [-5, 10, 1], [0, 3, 1], [4, 10, 1], [8, 5, 1], [-3, 14, 1], [-7, -2, 1], [3, 15, 1]], '#33232c');
    for (const [x, y] of [[-21, -6], [-15, -12]]) shape(ctx, [[x - 4, y + 3], [x - 3, y - 6], [x + 4, y + 1]], '#8fd05a', false);
  },
  batik(ctx) {
    for (const [x, y] of [[-17, 0], [-4, 9], [-6, -9]]) {
      for (let n = 0; n < 6; n++) oval(ctx, x + 4 * Math.cos(n * Math.PI / 3), y + 4 * Math.sin(n * Math.PI / 3), 2.9, 1.6, n % 2 ? '#efe0bd' : '#e08a3c', false, n * Math.PI / 3);
      oval(ctx, x, y, 1.8, 1.8, '#c4482f');
    }
    dots(ctx, [[-24, 8, 1], [-11, -3, 1], [-12, 13, 1], [4, 1, 1]], '#efe0bd');
  },
  nightglow(ctx) {
    const wash = ctx.createLinearGradient(-24, -14, 10, 16);
    wash.addColorStop(0, '#1d1c49');
    wash.addColorStop(.55, '#5b3fa0');
    wash.addColorStop(1, '#d765a8');
    ctx.fillStyle = wash;
    ctx.fillRect(-26, -16, 44, 34);
    for (const [x, y, r] of [[-19, -3, 3], [-9, -9, 2.4], [-12, 9, 2.6], [1, 12, 2]]) star(ctx, x, y, r, '#fff3b0', false, 4);
    dots(ctx, [[-14, 2, .7], [-4, 2, .8], [-22, 5, .7], [-2, -12, .7]], '#fff');
  },
};
