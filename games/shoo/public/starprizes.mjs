// ⭐ What the stars from the stages win: a pal from every place (and its golden edition), a hat, a trail and a bird.
// Drawn in the same units as buddies.mjs, finery.mjs and flock.mjs, which use them. Looks only, like everything you wear.
import { smile, wings } from './buddies.mjs';
import { at, wave } from './flock.mjs';
import * as pen from './pen.mjs';

const { INK } = pen;
let gilt = false; // (while a golden edition is drawn)
const GOLD = ['#8a5410', '#b8740f', '#e29c1b', '#f9ba2b', '#ffc93a', '#ffd95c'];
/** The same drawing in gold: as light or as dark as it was. The ink stays ink, and what's ruby red stays red. */
function tone(color) {
  if (!gilt || color === INK || !/^#[0-9a-f]{6}$/i.test(color)) return color;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  if (r > 190 && g < 90 && b < 90) return '#d8263c';
  return GOLD[Math.min(5, Math.floor((r * .3 + g * .59 + b * .11) / 256 * 6.4))];
}
const oval = (ctx, x, y, rx, ry, color, ...more) => pen.oval(ctx, x, y, rx, ry, tone(color), ...more);
const shape = (ctx, points, color, ...more) => pen.shape(ctx, points, tone(color), ...more);
const round = (ctx, x, y, w, h, radius, color, ...more) => pen.round(ctx, x, y, w, h, radius, tone(color), ...more);
const stroke = (ctx, points, color, width) => pen.stroke(ctx, points, tone(color), width);
const star = (ctx, x, y, radius, color, ...more) => pen.star(ctx, x, y, radius, tone(color), ...more);

const PALS = {
  runnyegg(ctx, flap, blink, time) { // (half-boiled, and very soft)
    const soft = Math.sin(time * 5) * .8;
    shape(ctx, [[-15, 2], [-19, -8 - soft, -8, -10], [-3, -17, 5, -12.5], [16, -14 + soft, 15, -2], [21, 6, 12, 9], [8, 16 + soft, 0, 12], [-9, 17, -12, 9], [-20, 9, -15, 2]], '#fffdf6');
    oval(ctx, 0, -1, 10, 9, '#ffb52e', true);
    oval(ctx, -4.5, -6, 2.8, 1.5, '#ffe9a0', false, -.5);
    smile(ctx, 0, -2, 4, blink);
    for (const [x, y] of [[-12, -4], [10, 6], [-7, 10]]) oval(ctx, x, y, 1.1, .9, '#6b4a3a');
  },
  prawn(ctx, flap, blink, time) {
    const wag = Math.sin(time * 7) * 2;
    for (const way of [-1, 1]) shape(ctx, [[-9, 12], [-11 + way * 5, 21 + wag * .5], [-15 + way * 5, 18 + wag * .5]], '#ff6f4f');
    for (const [x, y, r] of [[-10, 11, 4.8], [-12, 4.5, 6.2], [-8, -2, 7.6]]) oval(ctx, x, y, r, r * .92, '#ff9b7d', true);
    for (const line of [[[8, -9], [2, -22, -10, -21]], [[10, -9], [9, -22, -1, -26]]]) stroke(ctx, line, '#e2553a', 1.9);
    for (const x of [0, 5, 10]) stroke(ctx, [[x, 5], [x - 2 + flap, 11.5]], '#e2553a', 2.2);
    oval(ctx, 4, -2, 11, 9, '#ffb199', true);
    shape(ctx, [[10, -9], [19, -12], [13.6, -5]], '#ff6f4f');
    smile(ctx, 5, -3, 4.2, blink);
  },
  slipperkit(ctx, flap, blink, time) {
    stroke(ctx, [[-10, 7], [-20, 4, -17, -5 + Math.sin(time * 4) * 2]], INK, 6);
    stroke(ctx, [[-10, 7], [-20, 4, -17, -5 + Math.sin(time * 4) * 2]], '#ffb867', 3.2);
    oval(ctx, 0, 7, 10, 7, '#ffb867', true);
    for (const way of [-1, 1]) {
      shape(ctx, [[way * 3, -10], [way * 10, -17], [way * 11, -5]], '#ffb867');
      shape(ctx, [[way * 6, -10], [way * 9, -13.6], [way * 9.4, -7.6]], '#ff9fb0', false);
    }
    oval(ctx, 0, -3, 11.4, 9.4, '#ffc67f', true);
    for (const x of [-3, 0, 3]) stroke(ctx, [[x, -11], [x, -8]], '#d9853a', 1.7);
    smile(ctx, 0, -3.4, 4.6, blink);
    round(ctx, -17, 9, 34, 7, 3.5, '#4f9be6'); // (the slipper Uncle threw)
    stroke(ctx, [[-10, 10], [-1, 4, 8, 10]], INK, 5.4);
    stroke(ctx, [[-10, 10], [-1, 4, 8, 10]], '#ffd44d', 2.8);
  },
  hermit(ctx, flap, blink, time) {
    for (const x of [-3, 3, 9]) stroke(ctx, [[x, 9], [x - 2 + Math.sin(time * 9 + x) * 1.4, 15]], '#e2643c', 2.8);
    shape(ctx, [[4, 7], [-16, 11, -18, -2], [-19, -16, -4, -17], [10, -17, 11, -3], [11, 4, 4, 7]], '#f4a7bf');
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) ctx.lineTo(-4 + (1 + i * .34) * Math.cos(i * .36), -5 + (1 + i * .3) * Math.sin(i * .36));
    ctx.strokeStyle = tone('#c8557d');
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    oval(ctx, 7, 5, 9.6, 7, '#ff8a5e', true);
    for (const [x, y] of [[17, -1 + flap], [-2, 9]]) {
      oval(ctx, x, y, 4.4, 4, '#ff6f45', true);
      shape(ctx, [[x, y - 1], [x + 1, y - 6], [x + 3.4, y - 2]], '#fff0dd', false);
    }
    smile(ctx, 8, 4, 3.7, blink);
  },
  lanternbun(ctx, flap, blink, time) {
    ctx.save();
    ctx.globalAlpha *= .3 + .08 * Math.sin(time * 4);
    oval(ctx, 0, 0, 21, 19, '#ffd97a');
    ctx.restore();
    for (const [x, turn] of [[-5, -.22], [5, .22]]) {
      oval(ctx, x * 1.2, -15, 3.4, 7.6, '#ffe6d8', true, turn);
      oval(ctx, x * 1.2, -14.4, 1.4, 4.8, '#ff9fb0', false, turn);
    }
    stroke(ctx, [[0, 11], [1.5 * Math.sin(time * 3), 20]], '#d8263c', 3);
    oval(ctx, 0, 0, 14, 11, '#ff8a5e', true);
    for (const x of [-9, -4, 4, 9]) stroke(ctx, [[x * .7, -10], [x * 1.5, 0, x * .7, 10]], '#ffd27a', 1.5);
    oval(ctx, 0, -1, 9.6, 7.4, '#fff1d6');
    for (const y of [-12.6, 9.4]) round(ctx, -6, y, 12, 3.4, 1.4, '#ffcf4a');
    smile(ctx, 0, -2, 4.2, blink);
  },
  littletrain(ctx, flap, blink) {
    round(ctx, -20, -8, 12, 17, 3, '#dfe6ec');
    round(ctx, -17.6, -5, 6, 6, 1.4, '#7fd0ee');
    for (const x of [-15, -5, 7]) oval(ctx, x, 11, 3.4, 3.4, '#5b6472', true);
    round(ctx, -10.5, -13, 24, 24, 7, '#f7fafc');
    round(ctx, -7.6, -9.4, 18.2, 11, 4, '#a5e2f6');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-9.4, 4, 21.8, 3.6, 1);
    ctx.fillStyle = tone('#e5394d');
    ctx.fill();
    ctx.restore();
    for (const x of [-6.6, 9.6]) oval(ctx, x, 9, 1.7, 1.4, '#ffe06a');
    stroke(ctx, [[1.5, -13], [1.5, -17], [-3, -19]], INK, 2);
    smile(ctx, 1.5, -5, 4.4, blink);
  },
  orchidfairy(ctx, flap, blink, time) {
    wings(ctx, flap, tone('#e4f6ff'), 0, 13);
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + i * Math.PI * 2 / 5;
      oval(ctx, 9.4 * Math.cos(angle), 9 * Math.sin(angle), 8, 5.6, i % 2 ? '#d57be2' : '#e59bee', true, angle);
    }
    shape(ctx, [[-4.4, 6], [4.4, 6], [6, 13, 0, 15], [-6, 13, -4.4, 6]], '#9c3fb8');
    oval(ctx, 0, -1, 9, 8.2, '#fff0f6', true);
    smile(ctx, 0, -2, 3.8, blink);
    stroke(ctx, [[11, 9], [17, -5]], '#a8763a', 2);
    star(ctx, 17.6, -8, 5 + .6 * Math.sin(time * 5), '#ffdf5e', true);
  },
  cloudsheep(ctx, flap, blink) {
    for (const x of [-6, -1, 5]) stroke(ctx, [[x, 8], [x, 14.5]], '#6d6a86', 3);
    for (const [x, y, r] of [[-11, 2, 7], [-6, -6, 7.6], [4, -9, 7.6], [11, -3, 7], [9, 5, 6.6], [-2, 7, 7.4]]) oval(ctx, x, y, r, r - .6, '#fff', true);
    oval(ctx, 0, -1, 12, 8.6, '#fff');
    oval(ctx, -8, 5, 5, 2.4, '#d9ecfb');
    for (const way of [-1, 1]) oval(ctx, 4 + way * 9, -1.4, 3.4, 2, '#f3c1b0', true, way * .5);
    oval(ctx, 4, 0, 7.8, 7, '#ffe1d3', true);
    smile(ctx, 4, -.6, 3.4, blink);
    for (const x of [1, 4.6, 8]) oval(ctx, x, -7, 2.9, 2.5, '#fff');
  },
  babyjet(ctx, flap, blink) {
    shape(ctx, [[-10, -3], [-19, -15], [-12, -15], [-4, -6]], '#e5394d');
    shape(ctx, [[3, 1], [-7, 13], [0, 13.6], [11, 3]], '#9fc4ea');
    shape(ctx, [[-17, -2], [-9, -9.6, 5, -9.6], [18, -9, 18.4, .5], [17, 8, 4, 8.4], [-9, 8, -17, -2]], '#fdfefe');
    stroke(ctx, [[-13.4, 1.6], [0, 5.6, 16.4, 3.4]], '#4f9be6', 2.4);
    for (const x of [-9.4, -5, -.8]) oval(ctx, x, -3.8, 1.4, 1.7, '#7fd0ee');
    shape(ctx, [[-3, 6], [-13, 14], [-6.6, 14.6], [5, 7.6]], '#c4dcf4');
    smile(ctx, 9.4, -2.6, 3.6, blink);
  },
  fireworklion(ctx, flap, blink, time) {
    const colours = ['#ff5a6a', '#ffcf4a', '#6fd0ff', '#ffffff', '#ff9a3c', '#a98be0'];
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6 + time * .5, far = 15.6 + 1.8 * Math.sin(time * 5 + i * 2);
      const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
      stroke(ctx, [[dx * 8, dy * 8], [dx * far, dy * far]], INK, 4.6);
      stroke(ctx, [[dx * 8, dy * 8], [dx * far, dy * far]], colours[i % 6], 2.6);
      oval(ctx, dx * (far + 1), dy * (far + 1), 2.7, 2.7, colours[i % 6], true);
    }
    for (const way of [-1, 1]) oval(ctx, way * 8, -8, 3.2, 3.2, '#ffb84d', true);
    oval(ctx, 0, 0, 11, 10, '#ffd27a', true);
    oval(ctx, 0, 3.4, 5.4, 4, '#fff3d8');
    smile(ctx, 0, -2, 4.6, blink);
    oval(ctx, 0, 1, 1.7, 1.2, '#8a4a2a');
  },
};
/** The pal of this name, or null. A name that begins with "gold" is the golden edition of the rest of it. */
export function starPal(id = '') {
  const golden = id.startsWith('gold');
  const name = golden ? id.slice(4) : id;
  if (!Object.hasOwn(PALS, name)) return null;
  return (ctx, flap, blink, time) => {
    gilt = golden;
    try { PALS[name](ctx, flap, blink, time); } finally { gilt = false; }
    if (!golden) return;
    for (const [x, y, late] of [[13, -13, 0], [-14, 6, .5]]) { // (it glints)
      const turn = (time * .7 + late) % 1;
      pen.star(ctx, x, y, 5.4 * Math.sin(turn * Math.PI), '#fff', false, 4);
    }
  };
}

export const STAR_HATS = {
  starcollector(ctx) {
    stroke(ctx, [[11, -43], [8, -47], [14, -49], [11, -53]], '#8b93a5', 2);
    star(ctx, 11, -56, 6, '#ffdc5e', true);
    shape(ctx, [[-7, -25], [-8, -45, 11, -45], [30, -45, 29, -25]], '#3b55a6');
    stroke(ctx, [[11, -44], [11, -36]], '#2b3f80', 1.8);
    shape(ctx, [[-8, -27], [11, -22, 30, -27], [43, -25, 42, -20], [24, -17, 6, -20], [-4, -20, -8, -27]], '#e8433a');
    star(ctx, 11.5, -33, 7, '#ffdc5e', true);
    for (const [x, y, color] of [[-1, -31, '#fff'], [23, -31, '#8fe0c8']]) star(ctx, x, y, 3.4, color);
  },
};

export const STAR_TRAILS = {
  shootingstars(ctx, x, y, i) {
    const r = 4 + i % 3 * .9;
    for (const [far, color, width] of [[13, '#ffb84d', 3.4], [9, '#fff3b0', 1.8]]) stroke(ctx, [[x, y], [x - far, y + 2.4]], color, width);
    star(ctx, x, y, r, i % 3 ? '#ffe06a' : '#fff', true, 5, i * .7);
  },
};

export const STAR_BIRDS = {
  hawkeremperor: { // (a red robe, a jade collar, and a crown with the tools of the trade)
    colours: ['#c9252d', '#ffe8bf', '#a9182a'], body: [21, 17], head: [13.5, 12.5], feet: '#e2a32a', eye: 'white', mane: true, blush: true,
    tail(ctx, sway, beat) {
      for (const [turn, far, k] of [[.52, 44, 0], [-.32, 42, 4], [.1, 50, 2]]) at(ctx, -12, 3, turn + sway * .7 + .05 * wave(beat, 2.4, k), () => {
        shape(ctx, [[2, -4], [-far * .55, -11, -far, -3], [-far - 6, 1, -far, 5], [-far * .55, 9, 2, 5]], '#ffc83d');
        stroke(ctx, [[-6, 0], [-far * .7, 0]], '#e2902a', 1.8);
        oval(ctx, -far + 4, .8, 6.4, 5, '#c9252d', true);
        oval(ctx, -far + 4, .8, 3, 2.4, '#4fcf9c');
      });
      shape(ctx, [[-8, -9], [-26, -4, -33, 11], [-22, 15, -6, 15]], '#c9252d'); // (the robe's train)
      stroke(ctx, [[-30.6, 10.4], [-20, 13, -8, 12.6]], '#ffc83d', 3);
    },
    crest(ctx, beat) {
      for (const [x, lean] of [[5, -.3], [18, .3]]) at(ctx, x, -29, lean + .03 * wave(beat, 3, x), () => { // (a spoon and a fork)
        stroke(ctx, [[0, 0], [0, -14]], INK, 4.6);
        stroke(ctx, [[0, 0], [0, -14]], '#e9eef4', 2.2);
        if (lean < 0) oval(ctx, 0, -17, 3.6, 4.8, '#e9eef4', true);
        else {
          shape(ctx, [[-3.6, -21], [-3.6, -13], [3.6, -13], [3.6, -21], [1.3, -16], [0, -21], [-1.3, -16]], '#e9eef4');
        }
      });
      shape(ctx, [[-1, -21], [-4, -34], [4, -28.6], [11.5, -40], [19, -28.6], [27, -34], [24, -21], [11, -25, -1, -21]], '#ffc83d');
      for (const [x, y] of [[-4, -35], [11.5, -41], [27, -35]]) oval(ctx, x, y, 2.6, 2.6, '#4fcf9c', true);
      oval(ctx, 11.5, -28.6, 3, 3.6, '#e8263c', true);
    },
    on(ctx) {
      stroke(ctx, [[12, 0], [6, 12, 9, 22]], '#ffc83d', 4);
      for (const [x, y] of [[-14, 9], [-4, 12]]) { // (little clouds)
        for (const [dx, dy, r] of [[-3, 0, 2.2], [0, -1.6, 2.7], [3, 0, 2.2]]) oval(ctx, x + dx, y + dy, r, r, '#ffc83d');
      }
      [[-1, -3], [3, 2.4], [9, 5.4], [15.4, 5], [20, 1.6]].forEach(([x, y]) => oval(ctx, x, y, 3.6, 3.4, '#4fcf9c', true));
      for (const [x, y] of [[-2, -4], [2, 1.4], [8, 4.4], [14.4, 4]]) oval(ctx, x, y, 1.1, .9, '#dffbee');
    },
    beak(ctx, chomp) { pen.bill(ctx, chomp, '#ffb52e', { tip: 33 }); },
    wing(ctx, color, beat) {
      shape(ctx, [[8, -4], [-4, -13, -19, -9], [-31, -5, -29, 4], [-18, 10, 0, 6], [6, 4, 8, -4]], color);
      stroke(ctx, [[-27, 3.4], [-15, 7.4, 1, 3.6]], '#ffc83d', 3.2);
      star(ctx, -10, -2.6, 4.6 + .4 * wave(beat, 3), '#ffdc5e', true);
    },
  },
};
