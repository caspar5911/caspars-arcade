// 🌱 Four more families that grow: Hawker, Sea, Stone and Festival (see flock.mjs).
import { at, box, pulse, wave } from './flock.mjs';
import { bill, INK, ORANGE, oval, round, shape, star, stroke } from './pen.mjs';

const { PI, sin, cos, max } = Math;
/** A line with an ink edge. */
function rope(ctx, points, color, width) {
  stroke(ctx, points, INK, width + 4);
  stroke(ctx, points, color, width);
}
/** A flame standing on (0, 0). */
function flame(ctx, tall, beat, k) {
  const h = tall * (1 + .16 * wave(beat, 9, k)), lean = 2 * wave(beat, 6, k * 2);
  shape(ctx, [[-6, 0], [-9, -h * .4, -2 + lean, -h], [0, -h * .62, 3 + lean, -h * .7], [9, -h * .3, 6, 0]], '#ff7a2e');
  shape(ctx, [[-3, 0], [-4, -h * .3, lean * .5, -h * .56], [5, -h * .25, 3, 0]], '#ffe06a', false);
}

export const FLOCK2 = {
  // ---- 🍢 Hawker
  sataychick: {
    colours: ['#e09a48', '#eeb062', '#bd742f'], body: [18, 15], head: [14, 13], feet: ORANGE, eye: 'bead', blush: true,
    tail(ctx, sway, beat) {
      at(ctx, -14, 2, .42 + sway * .6 + .05 * wave(beat, 3), () => {
        rope(ctx, [[4, 0], [-37, 0]], '#e9c98c', 1.4);
        for (const [x, color] of [[-29, '#a5562a'], [-19, '#b8642f'], [-9, '#a5562a']]) {
          round(ctx, x - 5, -6.4, 10, 12.8, 4, color);
          stroke(ctx, [[x - 2, -3], [x + 1.6, 2.6]], '#6b3018', 1.9);
          oval(ctx, x + 1.4, -3.4, 1.7, 1.1, '#f0a868');
        }
      });
    },
    crest(ctx) { // (a slice of cucumber)
      oval(ctx, 11, -29, 7, 6.4, '#5fae4a', true);
      oval(ctx, 11, -29, 4.7, 4.2, '#dff2b8');
      for (const [x, y] of [[9.4, -30], [12.6, -30], [11, -27.4]]) oval(ctx, x, y, .9, .9, '#8cc46a');
    },
    on(ctx) { // (peanut sauce)
      shape(ctx, [[-28, -18], [12, -18], [9, -7], [6, -2, 3, -7], [0, 4, -5, -4], [-9, 9, -14, -1], [-18, 5, -28, 1]], '#a8602a', false);
      for (const [x, y] of [[-14, -7], [-6, -10], [3, -10], [-19, -2]]) oval(ctx, x, y, 1.6, 1.2, '#f0cd8e');
      oval(ctx, 6, 9, 10, 6, '#f6cf92');
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc24a', { tip: 32, top: -13, low: -7 }); },
    wing(ctx, color) { oval(ctx, -7, 2, 10, 6.4, color, true); },
  },
  kipas: {
    colours: ['#b9652f', '#cf7f43', '#ecc97f'], body: [20, 16], head: [13, 12], feet: '#7a4a2a', eye: 'white', blush: true,
    tail(ctx, sway) {
      for (const [y, turn] of [[6, -.28], [1, .14]]) at(ctx, -14, y, turn + sway, () => {
        shape(ctx, [[2, -4], [-14, -8, -24, -1], [-14, 7, 2, 4]], '#4b3a3a');
        oval(ctx, -19, -.8, 3, 1.9, '#ff8a3c');
      });
    },
    crest(ctx, beat) { for (const [x, tall, k] of [[6, 13, 0], [17, 12, 2], [11.5, 18, 4]]) at(ctx, x, -22, 0, () => flame(ctx, tall, beat, k), .8, 1); },
    on(ctx) { oval(ctx, 6, 8, 13, 10, '#f8e2b6'); },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc24a'); },
    wing(ctx, color, beat) { // (the woven fan that keeps the charcoal going)
      at(ctx, 6, 3, .09 * wave(beat, 11), () => {
        rope(ctx, [[2, 1], [-9, -2]], '#a5562a', 2.6);
        shape(ctx, [[-6, 3], [-3, -17, -20, -19], [-39, -17, -36, -2], [-34, 12, -18, 11], [-9, 11, -6, 3]], color);
        for (const line of [[[-9, 0], [-22, -9, -30, -12]], [[-9, 0], [-22, -2, -34, -2]], [[-9, 0], [-16, -10, -20, -16]], [[-9, 1], [-20, 5, -27, 7]]]) stroke(ctx, line, '#b9833a', 1.7);
        for (const line of [[[-15, -14], [-23, -4, -16, 8]], [[-24, -16], [-32, -4, -24, 9]]]) stroke(ctx, line, '#d9a652', 1.7);
        stroke(ctx, [[-7.6, -4], [-7, -16, -20, -17]], '#d8402f', 2.4);
      });
    },
  },
  flamegrill: {
    colours: ['#8f3b22', '#ad4d2d', '#4b2a24'], body: [20, 16], head: [13.5, 12.5], feet: '#d8742a', eye: 'white', blush: true,
    tail(ctx, sway, beat) { // (a satay grill of its own)
      at(ctx, -16, 5, sway * .35, () => {
        for (const x of [-28, -8]) rope(ctx, [[x, 9], [x - 2, 16]], '#6b6574', 1.8);
        for (const [x, tall, k] of [[-31, 18, 0], [-9, 19, 4], [-20, 27, 2]]) at(ctx, x, 0, 0, () => flame(ctx, tall, beat, k), 1.05, 1);
        shape(ctx, [[-39, -2], [3, -2], [0, 9], [-35, 9]], '#4a4652');
        for (let i = 0; i < 5; i++) oval(ctx, -32 + i * 7.4, 1.6, 2.9, 1.9, beat && Math.floor(beat * 4 + i * 2) % 5 < 2 ? '#ffd75a' : '#ff6a35');
        stroke(ctx, [[-31, 6], [-6, 6]], '#77727f', 1.6);
      });
    },
    crest(ctx, beat) { for (const [x, tall, k] of [[4, 15, 1], [20, 14, 3], [12, 22, 5]]) at(ctx, x, -21, (x - 12) * .02, () => flame(ctx, tall, beat, k)); },
    on(ctx) {
      oval(ctx, 6, 7, 14, 11, '#ffbe55');
      for (const x of [0, 7, 14]) stroke(ctx, [[x - 2, 1], [x + 1, 14]], '#c8662c', 2);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffd75a', { tip: 33 }); },
    feather(ctx) { for (const x of [-14, -8, -2]) stroke(ctx, [[x, -4], [x - 2, 4]], '#ff8a3c', 2); },
  },

  // ---- 🌊 Sea
  gonggong: {
    colours: ['#ffe0bd', '#fff0da', '#f4c08c'], body: [18, 15], head: [14, 13], feet: ORANGE, eye: 'bead', blush: true,
    tail() {},
    crest(ctx, beat) { // (bubbles)
      for (const [x, y, r, k] of [[7, -30, 3.6, 0], [14, -35, 4.6, 2], [19, -28, 2.8, 4]]) {
        oval(ctx, x, y + wave(beat, 3, k), r, r, '#c8f0fb', true);
        oval(ctx, x - r * .3, y - r * .3 + wave(beat, 3, k), r * .3, r * .3, '#fff');
      }
    },
    over(ctx, beat) { // (its sea snail's shell)
      at(ctx, -8, 3, .04 * wave(beat, 2.4), () => {
        shape(ctx, [[5, -15], [-6, -21, -16, -17], [-20, -19, -23, -13], [-27, -14, -29, -8], [-34, -8, -37, -1], [-30, 3, -26, 7], [-16, 16, 4, 13], [-6, 0, 5, -15]], '#d98d56');
        for (const [a, b, c] of [[-8, -17.6, 12], [-18, -15, 9.4], [-26.4, -10, 5]]) stroke(ctx, [[a, b], [a - 7, (b + c) / 2, a + 1, c]], '#8f5230', 2.2);
        stroke(ctx, [[3, -12], [-6, 0, 2, 11]], '#ffd9b8', 3);
        oval(ctx, -13, -10, 3, 1.7, '#f3bd8c', false, -.3);
      });
    },
    beak(ctx, chomp) { bill(ctx, chomp, ORANGE, { tip: 32, top: -13, low: -7 }); },
    wing(ctx, color) { oval(ctx, 3, 2, 8, 5.4, color, true, .2); },
  },
  ripple: {
    colours: ['#58bddf', '#78cfeb', '#2f8fc2'], body: [20, 16], head: [13, 12], feet: '#f2a24a', eye: 'white', blush: true,
    tail(ctx, sway) {
      at(ctx, -15, 3, sway * .8, () => {
        shape(ctx, [[2, -5], [-12, -5, -22, -15], [-26, -5, -18, 0], [-26, 6, -20, 15], [-10, 8, 2, 6]], '#2f8fc2');
        stroke(ctx, [[-6, 0], [-14, -3, -19, -9]], '#d9f5ff', 1.8);
        stroke(ctx, [[-6, 1], [-14, 4, -17, 9]], '#d9f5ff', 1.8);
      });
    },
    crest(ctx) { shape(ctx, [[5, -21], [-1, -33, 9, -39], [21, -42, 23, -32], [18, -36, 15, -31], [14, -26, 20, -22]], '#fff'); },
    on(ctx) {
      oval(ctx, 6, 8, 13, 10, '#f4fcff');
      stroke(ctx, [[-22, -3], [-17, -8, -12, -4], [-7, -9, -2, -6]], '#c9f0fc', 2);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffb648'); },
    wing(ctx, color, beat) { // (a small wave)
      const roll = 1.6 * wave(beat, 3.4);
      shape(ctx, [[8, 1], [0, -15, -16, -14], [-32, -13, -33, 2 + roll], [-28, -5, -22, -3], [-26, 4, -20, 8], [-6, 12, 8, 1]], color);
      stroke(ctx, [[-31, -2 + roll], [-28, -11, -15, -11.4], [-4, -11, 2, -4]], '#fff', 3.4);
      stroke(ctx, [[-19, 4], [-12, -3, 0, 1]], '#a5e3f7', 2);
    },
  },
  ombak: {
    colours: ['#1f6da8', '#2c83c2', '#154f82'], body: [20, 16], head: [13.5, 12.5], feet: '#f2a24a', eye: 'white', light: true, blush: true,
    tail(ctx, sway, beat) { // (a great wave about to break)
      at(ctx, -14, 8, sway * .4 + .04 * wave(beat, 2), () => {
        shape(ctx, [[4, 5], [-34, 12, -38, -14], [-39, -40, -14, -42], [-1, -42, 1, -31], [-6, -36, -13, -32], [-23, -25, -15, -13], [-9, -5, 4, -5]], '#2b9bd1');
        stroke(ctx, [[-3, 1], [-28, 1, -29, -18], [-28, -30, -18, -35]], '#8fdcf5', 2.6);
        stroke(ctx, [[-9, -3], [-22, -6, -22, -19]], '#57bfe6', 2.4);
        for (const [x, y, r] of [[-34, -27, 4.6], [-29, -35, 5.2], [-20, -40, 5.8], [-10, -41, 5.6], [-2, -36, 5], [1, -29.4, 3.6]]) oval(ctx, x, y + .8 * wave(beat, 4, x), r, r * .9, '#fff', true);
        for (const [x, y, r] of [[-30, -32, 3.6], [-20, -38, 4.4], [-10, -39, 4.2]]) oval(ctx, x, y + .8 * wave(beat, 4, x), r, r * .8, '#fff');
      });
    },
    crest(ctx) { for (const [x, y, r] of [[3, -24, 5], [20, -25, 4.6], [12, -29, 6.4]]) oval(ctx, x, y, r, r * .86, '#fff', true); },
    on(ctx) {
      oval(ctx, 6, 8, 13, 10, '#dff5fd');
      for (const y of [5, 11]) stroke(ctx, [[-3, y], [2, y - 4, 6, y], [11, y - 4, 16, y]], '#57bfe6', 2);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc24a', { tip: 33 }); },
    feather(ctx) { stroke(ctx, [[-17, 1], [-13, -4, -9, 0], [-5, -4, 0, 0]], '#8fdcf5', 2.2); },
  },

  // ---- 🪨 Stone
  pebble: {
    colours: ['#b5b2aa', '#c8c5bd', '#94918a'], body: [19, 16], head: [14, 13], feet: '#8a7a5c', eye: 'bead', blush: true,
    tail(ctx, sway, beat) { // (a little pile of stones)
      for (const [x, y, rx, ry, color, k] of [[-25, 12, 10, 5.4, '#8f8c86', 0], [-25, 3.4, 8, 4.8, '#c9b79c', .5], [-24.6, -4.4, 6, 4, '#9aa5ad', 1]]) oval(ctx, x + k * (1.6 * wave(beat, 3) + sway * 12), y, rx, ry, color, true);
    },
    crest(ctx) { for (const [x, y, r] of [[5, -24, 4.6], [18, -25, 4.2], [11.5, -28, 5.6]]) oval(ctx, x, y, r, r * .85, '#7cb85a', true); },
    on(ctx) {
      oval(ctx, 5, 9, 11, 8, '#dedbd3');
      for (const [x, y] of [[-17, -4], [-11, -9], [-5, -7], [-15, 9], [-3, -12]]) oval(ctx, x, y, 1.7, 1.4, '#86837c');
    },
    face(ctx) { shape(ctx, [[-4, -17], [3, -14, 6, -19], [10, -16, 14, -20], [19, -18, 22, -21], [24, -30], [-4, -30]], '#7cb85a', false); },
    beak(ctx, chomp) { bill(ctx, chomp, ORANGE, { tip: 32, top: -13, low: -7 }); },
  },
  granite: {
    colours: ['#7b8696', '#929dad', '#5b6574'], body: [21, 16], head: [13, 12], feet: '#4b5260', eye: 'white', blush: true,
    tail(ctx, sway) {
      at(ctx, -14, 4, sway * .7, () => {
        shape(ctx, [[2, -7], [-12, -11], [-24, -6], [-21, 4], [-6, 7]], '#6a7484');
        shape(ctx, [[-2, 2], [-16, 0], [-27, 7], [-17, 13], [-2, 9]], '#8b96a6');
      });
    },
    crest(ctx) {
      shape(ctx, [[2, -20], [-3, -31], [5, -34], [10, -23]], '#6a7484');
      shape(ctx, [[8, -23], [8, -39], [17, -37], [19, -22]], '#a5afbd');
    },
    on(ctx) {
      shape(ctx, [[-2, 20], [-6, 6], [4, -2], [22, 0], [22, 20]], '#cfd6df', false);
      for (const [x, y, color] of [[-18, -3, '#f0b8b0'], [-10, -9, '#fff'], [3, 9, '#f0b8b0'], [10, 5, '#8f9aa9'], [8, 12, '#8f9aa9'], [-16, 9, '#fff']]) shape(ctx, [[x - 2, y], [x, y - 2], [x + 2, y], [x, y + 2]], color, false);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#f0a93c'); },
    wing(ctx, color, beat) { // (slabs that slide over each other)
      const slide = .8 * wave(beat, 2.4);
      shape(ctx, [[-13 - slide, 2], [-27 - slide, -1], [-33 - slide, 5], [-25 - slide, 12], [-11, 11]], '#5b6574');
      shape(ctx, [[-7, -7], [-20 - slide, -13], [-30 - slide, -7], [-26 - slide, 3], [-9, 5]], '#8b96a6');
      shape(ctx, [[8, -1], [2, -10], [-11, -10], [-16, 1], [-9, 9], [3, 8]], color);
      stroke(ctx, [[-10, -6], [0, -6]], '#a5afbd', 2);
      star(ctx, -21, -5, 2.4 + 2 * pulse(beat, 2.6), '#fff', false, 4);
      oval(ctx, -6, 3, 1.7, 1.7, '#f0b8b0');
    },
  },
  bukit: {
    colours: ['#6f7a5e', '#83906e', '#525c46'], body: [20, 16], head: [13.5, 12.5], feet: '#8a6a45', eye: 'white', blush: true,
    tail(ctx, sway, beat) { // (hills, with a cloud going by)
      at(ctx, -12, 9, sway * .3, () => {
        shape(ctx, [[2, 4], [-3, -14], [-12, -33], [-17, -26], [-27, -46], [-34, -28], [-37, -31], [-46, 4]], '#7f8a94');
        shape(ctx, [[-27, -44], [-33, -27], [-28, -29], [-25, -24], [-21, -32]], '#e8edf0', false);
        shape(ctx, [[-12, -31], [-16, -24], [-12, -22], [-8, -23]], '#e8edf0', false);
        shape(ctx, [[2, 4], [-1, -7], [-9, -13, -15, -7], [-22, -16, -29, -8], [-36, -14, -42, -8], [-46, 4]], '#5da04a', false);
        shape(ctx, [[2, 4], [-3, -14], [-12, -33], [-17, -26], [-27, -46], [-34, -28], [-37, -31], [-46, 4]], '#0000');
        const drift = 3.4 * wave(beat, 1.1);
        for (const [x, y, r] of [[-38, -17, 4.4], [-24, -17, 4.4], [-31, -20, 6]]) oval(ctx, x + drift, y, r, r * .72, '#fff', true);
        for (const x of [-37, -31, -25]) oval(ctx, x + drift, -17, 4, 2.6, '#fff');
      });
    },
    crest(ctx, beat) { // (someone got to the top)
      shape(ctx, [[3, -20], [10, -33], [14, -28], [17, -31], [21, -21]], '#7f8a94');
      stroke(ctx, [[10, -32], [10, -44]], INK, 2.4);
      const flap = 1.4 * wave(beat, 7);
      shape(ctx, [[10, -44], [20, -41 + flap], [10, -37]], '#ff7a3d');
    },
    on(ctx) {
      oval(ctx, 7, 8, 13, 10, '#efe2c2');
      for (const [y, color] of [[-4, '#8f9c74'], [2, '#a8855a']]) stroke(ctx, [[-26, y], [-16, y - 5, -6, y - 2]], color, 2.6);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#f0a93c', { tip: 33 }); },
    feather(ctx) { for (const x of [-15, -8, -1]) stroke(ctx, [[x - 3, 3], [x, -3], [x + 3, 3]], '#9cb07a', 2); },
  },

  // ---- 🎆 Festival
  poppop: {
    colours: ['#e2352f', '#f04d41', '#b52320'], body: [19, 15], head: [14, 13], feet: '#ffcf4a', eye: 'bead', light: true, blush: true,
    tail(ctx, sway, beat) { // (a fuse that never gets there)
      at(ctx, -20, 2, sway, () => {
        rope(ctx, [[4, 0], [-6, 5, -11, -3], [-13, -8, -17, -8]], '#f3e3bd', 1.6);
        const spark = 6.4 + 2 * wave(beat, 13);
        star(ctx, -19, -9, spark + 1.6, '#ff8a3c', true, 6, beat * 2);
        star(ctx, -19, -9, spark * .62, '#fff3a0', false, 6, beat * 2);
      });
    },
    crest(ctx) {
      for (const line of [[[11, -24], [2, -30, 5, -36]], [[12, -24], [13, -33, 11, -38]], [[13, -24], [23, -29, 20, -35]]]) rope(ctx, line, '#ffcf4a', 2.2);
    },
    on(ctx) {
      for (const x of [-19, 7]) {
        box(ctx, x, -18, 6, 38, '#ffcf4a');
        box(ctx, x + 2.2, -18, 1.6, 38, '#e09a1e');
      }
      star(ctx, -3, -9, 3.6, '#ffcf4a');
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc24a', { tip: 32, top: -13, low: -7 }); },
  },
  drumbeat: {
    colours: ['#ffc64a', '#ffd670', '#c92a2a'], body: [20, 16], head: [13, 12], feet: '#c92a2a', eye: 'white', blush: true,
    tail(ctx, sway, beat) { // (its sticks)
      [[.5, 0], [-.12, PI]].forEach(([turn, k]) => at(ctx, -13, 4, turn + sway * .5 + .13 * wave(beat, 8, k), () => {
        rope(ctx, [[2, 0], [-26, 0]], '#d99a55', 2.6);
        oval(ctx, -28, 0, 4.6, 4, '#c92a2a', true);
        stroke(ctx, [[-9, 1], [-11, 6, -8, 10]], '#c92a2a', 2.4);
      }));
    },
    crest(ctx) {
      for (const [x, y] of [[4, -32], [20, -32], [12, -37]]) {
        rope(ctx, [[12, -23], [x, y]], '#c92a2a', 2);
        oval(ctx, x, y, 3.8, 3.8, '#fff4dc', true);
      }
    },
    on(ctx) { for (const y of [5, 11]) stroke(ctx, [[-2, y], [8, y + 4, 18, y - 2]], '#e2452f', 2.6); },
    beak(ctx, chomp) { bill(ctx, chomp, '#ff9a3c'); },
    wing(ctx, color, beat) {
      const hit = max(0, wave(beat, 8)) ** 4;
      oval(ctx, -9, 0, 17, 14.5, color, true);
      for (let i = 0; i < 12; i++) oval(ctx, -9 + 14.4 * cos(i * PI / 6), 12.1 * sin(i * PI / 6), 1.5, 1.5, '#ffd75a');
      oval(ctx, -9, 0, 11.6 - hit, 9.6 - hit, '#fff4dc', true);
      oval(ctx, -9, 0, 5.4 + 2 * hit, 4.4 + 1.6 * hit, '#e2452f');
      oval(ctx, -9, 0, 2.6, 2.1, '#ffd75a');
    },
  },
  grandlion: {
    colours: ['#ffb52e', '#ffcb5c', '#e2352f'], body: [20, 16], head: [13.5, 12.5], feet: '#e2352f', eye: 'white', mane: true, blush: true,
    tail(ctx, sway, beat) { // (the long cloth behind the lion, wave after wave)
      const up = i => 3 * wave(beat, 4, -i * 1.1) + sway * (5 + i * 5);
      at(ctx, -46, -3 + up(3), 0, () => { for (const [x, y, r] of [[0, 0, 6], [-5, -6, 4.6], [3, -7, 4.6]]) oval(ctx, x, y, r, r, '#fff', true); });
      [['#2f9d8f', 2], ['#ffb52e', 1], ['#e2352f', 0]].forEach(([color, i]) => {
        const x = -14 - i * 10, y = 1 + up(i);
        shape(ctx, [[x + 10, y - 12], [x - 4, y - 15 + i, x - 10, y - 8 + i], [x - 13, y + 2, x - 11, y + 10 - i], [x - 6, y + 6 - i, x - 4, y + 12 - i], [x, y + 7, x + 3, y + 13], [x + 6, y + 8, x + 10, y + 12]], color);
        stroke(ctx, [[x - 9, y - 5 + i], [x - 11, y + 2, x - 9, y + 7 - i]], '#fff', 2.8);
      });
    },
    crest(ctx) {
      for (const [x, y, r, color] of [[-1, 1, 6, '#fff'], [-4, -7, 6, '#ff8a3c'], [-4, -16, 6, '#fff'], [1, -24, 6, '#ff8a3c'], [22, -25, 5, '#ff8a3c'], [10, -28, 6.4, '#fff']]) oval(ctx, x, y, r, r, color, true);
      for (const [x, y] of [[2, -33], [20, -34]]) {
        shape(ctx, [[x - 5, y + 7], [x + (x < 10 ? -4 : 4), y - 6], [x + 5, y + 7]], '#e2352f');
        oval(ctx, x + (x < 10 ? -4 : 4), y - 6, 2.6, 2.6, '#fff', true);
      }
    },
    on(ctx) {
      oval(ctx, 7, 8, 12, 9, '#fff4dc');
      for (const [x, y] of [[-17, -4], [-10, -9], [-15, 8]]) oval(ctx, x, y, 2.6, 2.6, '#e2352f');
    },
    face(ctx) {
      oval(ctx, 5, -19, 4, 4, '#d9f3ff');
      stroke(ctx, [[1, -8], [7, -2, 16, -3]], '#e2352f', 2.6);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ff8a3c', { tip: 33 }); },
    wing(ctx, color, beat) {
      for (const [x, y] of [[-25, 1], [-19, 6], [-11, 9], [-3, 8]]) oval(ctx, x, y + .6 * wave(beat, 4, x), 4.6, 4.2, '#fff', true);
      shape(ctx, [[8, -3], [-2, -12, -16, -9], [-28, -7, -28, 0], [-16, 8, 0, 6], [6, 4, 8, -3]], color);
      stroke(ctx, [[-22, -2], [-10, 2, 1, -1]], '#ffd152', 2.4);
      oval(ctx, -8, -5, 1.8, 1.8, '#ffd152');
    },
  },
};
