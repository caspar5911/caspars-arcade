// 🌱 The birds that grow (five families of three), and the ones that came with them. Drawn like those in birds.mjs, and
// each has one big wing, tail or body of its own, so you can tell them apart when they're small and wear a hat.
// `beat`: seconds, for the one little thing each of them does (0 when it stands still).
import { bill, INK, ORANGE, oval, round, shape, star, stroke } from './pen.mjs';

const { PI, sin, cos, max } = Math;
export const wave = (beat, speed, phase = 0) => sin(beat * speed + phase);           // -1 to 1
export const pulse = (beat, speed, phase = 0) => .5 + .5 * wave(beat, speed, phase); // 0 to 1
/** Paint around (x, y), turned and scaled. */
export function at(ctx, x, y, turn, paint, sx = 1, sy = sx) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  paint();
  ctx.restore();
}
function glow(ctx, x, y, rx, ry, color, alpha) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  oval(ctx, x, y, rx, ry, color);
  ctx.restore();
}
/** A dried chilli from its green cap at (0, 0), pointing left. */
function chilli(ctx, color, hot) {
  shape(ctx, [[0, -5], [-20, -9, -39, 3], [-20, 9, 0, 5]], color);
  stroke(ctx, [[-6, -2], [-17, -4, -25, -1]], '#ff8a5c', 1.6);
  glow(ctx, -29, 1, 6, 2.7, '#ffd75a', .2 + .75 * hot);
  shape(ctx, [[3, -6], [-5, -7], [-3, 0], [-5, 7], [3, 6]], '#5c9a3a');
}
/** A drop hanging from (0, 0). */
const drop = (ctx, size, long) => at(ctx, 0, 0, 0, () => {
  shape(ctx, [[0, -2], [6, 6, 5, 9], [4, 14, 0, 14], [-4, 14, -5, 9], [-6, 6, 0, -2]], '#58b4f2');
  oval(ctx, -1.6, 9, 1.3, 2.2, '#dff3ff');
}, size, size * long);
const leaf = (ctx, long, wide, color, rib) => { // (from (0, 0), pointing left)
  shape(ctx, [[0, 0], [-long * .5, -wide * 1.7, -long, 0], [-long * .5, wide * 1.7, 0, 0]], color);
  stroke(ctx, [[-3, 0], [-long * .8, 0]], rib, 1.5);
};
const BOLT = [[2, -5], [-15, -11], [-12, -2], [-31, -5], [-9, 14], [-12, 5], [2, 7]];

export const FLOCK = {
  // ---- 🌶️ Chilli
  chillipadi: {
    colours: ['#e5392f', '#ef4c3b', '#bd271f'], body: [19, 17], head: [14, 13], feet: ORANGE, eye: 'bead', light: true, blush: true,
    tail(ctx, sway, beat) {
      at(ctx, -19, -1, sway * .5 + .12 * max(0, wave(beat, 3.4)), () => {
        shape(ctx, [[4, -5], [-12, -5, -16, -19], [-10, -21], [-7, -8, 4, 5]], '#5c9a3a');
        stroke(ctx, [[0, -1], [-9, -4, -12, -15]], '#a5d46a', 1.6);
      });
    },
    on(ctx) {
      oval(ctx, 5, 8, 11, 8, '#ff9a5a');
      shape(ctx, [[-30, -20], [-13, -17], [-8, -8, -14, -6], [-5, -1, -13, 3], [-7, 9, -15, 11], [-30, 20]], '#5c9a3a');
      oval(ctx, 0, -9, 5, 1.8, '#ff9c86', false, -.2);
    },
    crest(ctx) {
      shape(ctx, [[10, -24], [2, -30, 2, -37], [10, -35, 12, -25]], '#5c9a3a');
      shape(ctx, [[12, -24], [15, -32, 22, -33], [22, -26, 14, -23]], '#7cba4c');
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc24a', { tip: 32, top: -13, low: -7 }); },
  },
  sambal: {
    colours: ['#b32a22', '#cb3a2b', '#3d3438'], body: [20, 16], head: [13, 12], feet: '#d8742a', eye: 'white',
    tail(ctx, sway) {
      for (const [y, turn] of [[6, -.25], [0, .12]]) at(ctx, -15, y, turn + sway * .5, () => shape(ctx, [[2, -5], [-14, -9, -22, -3], [-16, 0, -20, 4], [-10, 7, 2, 5]], '#3d3438'));
    },
    crest(ctx) { shape(ctx, [[4, -21], [-4, -27, 0, -35], [5, -33, 7, -28], [8, -36, 16, -38], [14, -30, 19, -29], [18, -24, 15, -21]], '#3d3438'); },
    on(ctx) {
      oval(ctx, 6, 7, 13, 11, '#ff8a3c');
      for (const [x, y] of [[2, 4], [9, 3], [5, 10], [13, 8], [-15, -7], [-8, -11], [-19, 0]]) oval(ctx, x, y, 1.5, 1.1, '#ffdf7a');
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc24a', { tip: 33 }); },
    wing(ctx, color, beat) { // (smoke, curling at its edge)
      shape(ctx, [[7, -4], [2, -13, -8, -10], [-15, -17, -22, -8], [-32, -8, -28, 1], [-30, 9, -20, 7], [-15, 14, -8, 8], [2, 10, 7, -4]], color);
      const curl = 1.5 * wave(beat, 2.2);
      for (const [x, y] of [[-21, -3], [-9, -5], [-13, 5]]) stroke(ctx, [[x - 4, y + 1], [x - 1, y - 4 + curl, x + 3, y], [x + 5, y + 3, x + 8, y - curl]], '#8b7d83', 2);
      oval(ctx, -26, 1, 1.7, 1.7, '#ff8a3c');
      oval(ctx, -20, -6, 1.3, 1.3, '#ffcf4a');
    },
  },
  sambalfan: {
    colours: ['#8f201c', '#ab2c23', '#5b1a18'], body: [20, 16], head: [13.5, 12.5], feet: '#e0a02e', eye: 'white', blush: true,
    tail(ctx, sway, beat) {
      [[-.62, '#c22d22'], [-.02, '#d93a29'], [.56, '#b32a22']].forEach(([turn, color], i) =>
        at(ctx, -13, 2, -turn + sway * (1 + i * .3), () => chilli(ctx, color, max(0, wave(beat, 3, -i * 1.2)))));
    },
    crest(ctx) {
      shape(ctx, [[3, -20], [-6, -27, -4, -36], [2, -33, 5, -29], [5, -40, 13, -43], [12, -34, 16, -30], [19, -35, 24, -35], [21, -27, 22, -21]], '#e0472c');
      shape(ctx, [[7, -22], [6, -29, 11, -34], [12, -28, 17, -27], [16, -24, 15, -22]], '#ffc24a', false);
    },
    on(ctx) {
      oval(ctx, 6, 7, 14, 11, '#ffb648');
      for (const y of [3, 8, 13]) stroke(ctx, [[0, y], [7, y + 3, 14, y]], '#d9772b', 1.6);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffd75a', { tip: 33 }); },
    feather(ctx) {
      stroke(ctx, [[-17, 0], [-8, 5, 2, 2]], '#ffb648', 1.8);
      stroke(ctx, [[-15, -3], [-8, 0, 0, -2]], '#e0472c', 1.8);
    },
  },

  // ---- ⛈️ Storm
  pitter: {
    colours: ['#c9d2de', '#dbe2eb', '#a9b5c6'], body: [18, 15], head: [14, 13], feet: '#6d86a6', eye: 'bead', blush: true,
    tail(ctx, sway, beat) {
      at(ctx, -24, 5 + 2 * wave(beat, 3), sway, () => drop(ctx, .95, 1));
      for (const [x, y, r] of [[-21, 4, 8], [-19, -6, 9], [-8, -13, 9], [-14, 11, 7], [2, 13, 7]]) oval(ctx, x, y, r, r * .92, '#c9d2de', true);
    },
    crest(ctx) { for (const [x, y, r] of [[4, -24, 5.5], [18, -24, 5], [11, -28, 6.5]]) oval(ctx, x, y, r, r * .9, '#dbe2eb', true); },
    on(ctx) { oval(ctx, 5, 8, 12, 8, '#f3f7fb'); },
    beak(ctx, chomp) { bill(ctx, chomp, '#f7b352', { tip: 31, top: -13, low: -7 }); },
  },
  downpour: {
    colours: ['#5f7fa6', '#7494bb', '#3f5c84'], body: [20, 16], head: [13, 12], feet: '#33486a', eye: 'white', blush: true,
    tail(ctx, sway) {
      shape(ctx, [[-15, -4], [-32, -4 + sway * 16, -37, -1 + sway * 20], [-30, 4, -34, 8 + sway * 16], [-24, 11, -13, 9]], '#3f5c84');
      stroke(ctx, [[-18, 2], [-30, 2 + sway * 14]], '#8fd0ff', 2);
    },
    crest(ctx) { for (const [x, y, r] of [[2, -23, 5.5], [18, -25, 5], [10, -28, 7]]) oval(ctx, x, y, r, r * .85, '#eef3f8', true); },
    on(ctx) {
      oval(ctx, 6, 8, 13, 10, '#dcebf7');
      for (const [x, y] of [[-17, -7], [-10, -11]]) stroke(ctx, [[x, y], [x - 2, y + 5]], '#8fd0ff', 1.8);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#f7b352'); },
    wing(ctx, color, beat) {
      [[-25, 2], [-15, 6], [-5, 6]].forEach(([x, y], i) => at(ctx, x, y, 0, () => drop(ctx, .82, 1 + .2 * wave(beat, 3.6, i * 1.4))));
      shape(ctx, [[8, -4], [-2, -13, -16, -10], [-28, -9, -31, -1], [-28, 6, -20, 4], [-14, 10, -9, 6], [2, 9, 8, -4]], color);
      stroke(ctx, [[-22, -3], [-10, -5, 0, -2]], '#8fd0ff', 1.8);
    },
  },
  thundercrest: {
    colours: ['#46507c', '#5a6699', '#333c62'], body: [21, 16], head: [13.5, 12.5], feet: '#f2c230', eye: 'white', light: true, mane: true,
    tail(ctx, sway, beat) {
      const flash = beat % 2.6 > 2.42 || beat % 2.6 > 2.2 && beat % 2.6 < 2.28;
      at(ctx, -17, 1, sway * .7, () => {
        if (flash) glow(ctx, -15, 1, 24, 15, '#fff6b8', .55);
        shape(ctx, BOLT, flash ? '#fffbe0' : '#ffd23f');
      });
    },
    crest(ctx, beat) {
      const roll = .8 * wave(beat, 1.7);
      for (const [x, y, r, color] of [[-19, -9, 8, '#7a85a8'], [-3, -25, 8, '#8d98ba'], [-13, -18, 10, '#8d98ba'], [-6, -9, 9, '#a3adcb'], [2, -2, 7, '#a3adcb']]) oval(ctx, x + roll, y, r, r * .9, color, true);
      for (const [x, y, r] of [[-13, -17, 7.4], [-6, -10, 6.5]]) oval(ctx, x + roll, y, r, r * .9, '#a3adcb');
    },
    on(ctx) {
      oval(ctx, 7, 8, 12, 9, '#c8d0ea');
      shape(ctx, [[8, 1], [3, 8], [7, 8], [4, 14], [12, 6], [8, 6], [11, 1]], '#ffd23f', false);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc24a', { tip: 33 }); },
    feather(ctx) { shape(ctx, [[-17, -3], [-8, 0], [-10, -4], [2, 2], [-7, 3], [-5, 5]], '#ffd23f', false); },
  },

  // ---- 🧊 Ice
  syruppuff: {
    colours: ['#fffdfb', '#fffefc', '#e3edf6'], body: [20, 17], head: [14, 13], feet: ORANGE, eye: 'bead', blush: true,
    tail(ctx, sway) { oval(ctx, -23, 0 + sway * 8, 7.5, 7, '#fffdfb', true); },
    crest(ctx) {
      stroke(ctx, [[12, -24], [13, -29]], INK, 2.4);
      oval(ctx, 13, -31, 4.6, 4.6, '#c43a4b', true);
      oval(ctx, 11.6, -32.4, 1.3, 1.3, '#fff');
    },
    on(ctx, beat) {
      stroke(ctx, [[-28, -3], [-10, -15, 12, -12]], '#ff7fa8', 9);
      stroke(ctx, [[-28, 10], [-6, -4, 18, 1]], '#62c4f5', 8);
      stroke(ctx, [[-16, 18], [0, 9, 18, 11]], '#9bdc6a', 6);
      const slide = pulse(beat, 1.6);
      oval(ctx, -20 + 22 * slide, -9 - 4 * slide, 3, 1.4, '#fff', false, -.4);
    },
    face(ctx) {
      shape(ctx, [[-4, -14], [2, -10, 5, -15], [8, -13, 10, -18], [14, -19, 17, -21], [22, -30], [-4, -30]], '#ff7fa8', false);
      oval(ctx, 6, -22, 3, 1.4, '#ffd3e0', false, -.3);
    },
    beak(ctx, chomp) { bill(ctx, chomp, ORANGE, { tip: 32, top: -13, low: -7 }); },
  },
  chendol: {
    colours: ['#f8f0dd', '#fffaea', '#e6d8b4'], body: [20, 16], head: [13.5, 12.5], feet: '#a8713c', eye: 'bead', blush: true,
    tail(ctx, sway, beat) {
      [[-3, -13], [3, 1], [8, 15]].forEach(([y, end], i) => {
        const wobble = 3.4 * wave(beat, 5, i * 1.3) + sway * 18;
        const strand = [[-12, y], [-24, y - 5 + wobble * .5, -30, end * .7 + wobble], [-34, end + 5 + wobble, -40, end + wobble]];
        stroke(ctx, strand, INK, 11);
        stroke(ctx, strand, '#64c25a', 6.8);
        stroke(ctx, strand.map(p => p.map((v, k) => k % 2 ? v - 1.6 : v)), '#b4ec95', 1.7);
      });
    },
    crest(ctx) {
      for (const line of [[[10, -23], [4, -30, 9, -35]], [[13, -23], [14, -31, 21, -32]]]) {
        stroke(ctx, line, INK, 7.4);
        stroke(ctx, line, '#64c25a', 3.8);
      }
    },
    on(ctx) { shape(ctx, [[-28, -18], [10, -18], [8, -9], [5, -4, 2, -9], [-1, 1, -6, -6], [-10, 8, -15, -2], [-19, 4, -28, 0]], '#9a5a2c', false); },
    beak(ctx, chomp) { bill(ctx, chomp, ORANGE, { tip: 32 }); },
    feather(ctx) { for (const x of [-14, -8, -2]) stroke(ctx, [[x, -2], [x - 1, 3]], '#64c25a', 3); },
  },
  icebloom: {
    colours: ['#c4edf9', '#e0f7fe', '#6fcbea'], body: [20, 16], head: [13, 12], feet: '#4d9cc0', eye: 'white', blush: true,
    tail(ctx, sway) {
      at(ctx, -14, 4, .3 + sway, () => shape(ctx, [[2, -4], [-17, -7], [-26, 0], [-15, 5], [2, 4]], '#8fd9f2'));
      at(ctx, -14, 1, -.18 + sway, () => shape(ctx, [[2, -4], [-19, -7], [-30, -1], [-17, 5], [2, 4]], '#b5e8f8'));
    },
    crest(ctx) { for (const [x, y, w] of [[1, -33, 4], [20, -33, 4], [10, -40, 5]]) shape(ctx, [[10 + (x - 10) * .5 - w, -21], [x - w * .6, y + 6], [x, y], [x + w * .8, y + 7], [10 + (x - 10) * .5 + w, -21]], '#9fe0f5'); },
    on(ctx) {
      oval(ctx, 6, 8, 13, 10, '#fff');
      stroke(ctx, [[-22, -4], [-12, -9], [-4, -6]], '#fff', 2);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc877', { tip: 32 }); },
    wing(ctx, color, beat) { // (crystal petals)
      const shine = Math.floor(beat * 1.5) % 4;
      [[.62, 22, '#8fd9f2'], [.2, 28, '#5fc0e4'], [-.24, 31, '#8fd9f2'], [-.68, 27, '#c4f0fc']].forEach(([turn, long, paint], i) => at(ctx, 5, 0, -turn + .12, () => {
        shape(ctx, [[2, 0], [-long * .55, -6.6], [-long, -1], [-long * .6, 5]], paint);
        shape(ctx, [[-2, -.6], [-long * .55, -5], [-long * .9, -1]], beat && i === shine ? '#fff' : '#ffffff80', false);
      }));
      oval(ctx, 4, 0, 3.4, 3.4, '#fff', true);
    },
  },

  // ---- 🌿 Garden
  seedling: {
    colours: ['#a9d856', '#bee76e', '#83b63a'], body: [18, 15], head: [14, 13], feet: ORANGE, eye: 'bead', blush: true,
    tail(ctx, sway) { at(ctx, -17, -6, .5 + sway, () => leaf(ctx, 17, 5, '#7cba4c', '#4f8a34')); },
    crest(ctx) {
      stroke(ctx, [[12, -23], [11, -30]], INK, 3.2);
      at(ctx, 11, -30, .45, () => leaf(ctx, 13, 4.6, '#7cba4c', '#4f8a34'));
      at(ctx, 11, -30, PI - .55, () => leaf(ctx, 13, 4.6, '#96d160', '#4f8a34'));
    },
    over(ctx, beat) { // (the pod it came out of)
      at(ctx, -4, 14, .05 * wave(beat, 2.6), () => {
        shape(ctx, [[-23, -11], [-17, -8], [-13, -13], [-7, -7], [-1, -12], [5, -7], [10, -12], [15, -8], [20, -13], [23, 5, 0, 6], [-25, 5, -23, -11]], '#94603a');
        for (const x of [-14, -5, 5, 14]) stroke(ctx, [[x, -4], [x * .8, 2]], '#6b4226', 1.8);
        stroke(ctx, [[-19, -5], [-17, -1]], '#c28d5c', 2);
      });
    },
    beak(ctx, chomp) { bill(ctx, chomp, ORANGE, { tip: 32, top: -13, low: -7 }); },
  },
  fernwing: {
    colours: ['#7cb84f', '#93ca63', '#3c7f38'], body: [20, 15.5], head: [13, 12], feet: '#8a5f3c', eye: 'white', blush: true,
    tail(ctx, sway) { for (const turn of [-.35, .2]) at(ctx, -14, 4, turn + sway, () => leaf(ctx, 23, 5.4, '#3c7f38', '#a5d46a')); },
    crest(ctx) { // (a curled young frond)
      for (const [color, width] of [[INK, 6.6], ['#4f9a3c', 3]]) stroke(ctx, [[12, -22], [6, -33, 13, -38], [21, -41, 22, -34], [21, -29, 16, -32]], color, width);
    },
    on(ctx) { oval(ctx, 6, 8, 13, 10, '#f3f3cf'); },
    beak(ctx, chomp) { bill(ctx, chomp, '#f0a93c'); },
    wing(ctx, color, beat) {
      const open = .1 * wave(beat, 2.4);
      [[.62, 22, '#3c7f38'], [.08, 28, '#4f9a3c'], [-.5, 28, '#64b04a']].forEach(([turn, long, paint], i) => at(ctx, 6, 0, -turn + open * (i - 1), () => {
        shape(ctx, [[2, -2], [-long * .5, -9, -long, -6], [-long - 6, -2, -long - 3, 2], [-long + 1, 4, -long + 1, 0], [-long * .5, 7, 2, 3]], paint);
        stroke(ctx, [[-2, 0], [-long * .5, -3, -long * .9, -3]], '#c8eb94', 1.7);
        for (const k of [.35, .6]) stroke(ctx, [[-long * k, -2], [-long * k - 3, -5.4]], '#c8eb94', 1.3);
      }));
    },
  },
  canopy: {
    colours: ['#96683f', '#a8794d', '#4f9a3c'], body: [20, 16], head: [13, 12], feet: '#6b4226', eye: 'white', blush: true,
    tail(ctx, sway, beat) {
      at(ctx, -15, 4, sway * .5 + .035 * wave(beat, 1.9), () => {
        shape(ctx, [[3, -4], [-8, -5, -13, -19], [-19, -18], [-15, 2, 3, 5]], '#7a5030');
        for (const [x, y] of [[-31, -13], [-18, -11], [-6, -13]]) {
          stroke(ctx, [[x, y - 6], [x, y]], INK, 1.8);
          oval(ctx, x, y + 2.6, 2.7, 4, '#ffc93f', true);
        }
        shape(ctx, [[-41, -16], [-44, -27, -34, -29], [-31, -40, -18, -37], [-6, -41, -2, -30], [7, -26, 4, -16], [-4, -11, -9, -17], [-15, -11, -22, -17], [-31, -11, -41, -16]], '#4f9a3c');
        for (const [x, y, rx, ry] of [[-28, -28, 7, 4], [-13, -32, 8, 4], [-1, -24, 4, 3]]) oval(ctx, x, y, rx, ry, '#86c95e');
      });
    },
    crest(ctx) {
      at(ctx, 11, -23, .9, () => leaf(ctx, 13, 4.4, '#4f9a3c', '#a5d46a'));
      at(ctx, 12, -23, PI - 1, () => leaf(ctx, 13, 4.4, '#64b04a', '#a5d46a'));
    },
    on(ctx) {
      oval(ctx, 6, 8, 13, 10, '#f0dcb8');
      for (const line of [[[-22, -3], [-12, -9, -2, -9]], [[-23, 4], [-16, 0, -10, 0]]]) stroke(ctx, line, '#6b4226', 1.7);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#f0a93c'); },
    wing(ctx, color) { at(ctx, 6, 0, -.08, () => leaf(ctx, 28, 8, color, '#c8eb94')); },
  },

  // ---- 🌙 Night
  lampu: {
    colours: ['#5c416e', '#6f5083', '#43305a'], body: [19, 17], head: [14, 12.5], feet: '#d8973a', eye: 'bead', light: true, blush: true,
    tail(ctx, sway) {
      at(ctx, -21, 2, sway, () => {
        stroke(ctx, [[4, 0], [-5, 1]], INK, 3);
        shape(ctx, [[-4, -3], [-9, -4], [-16, 7], [-12, 6], [-10, 10], [-7, 6], [-4, 8]], '#e5533d');
      });
    },
    crest(ctx) { for (const [color, width] of [[INK, 5.4], ['#ffc14d', 2.2]]) stroke(ctx, [[6, -23], [5, -34, 12, -34], [19, -34, 18, -23]], color, width); },
    on(ctx, beat) {
      const light = pulse(beat, 2.6);
      oval(ctx, 3, 5, 15, 13, '#43305a');
      oval(ctx, 3, 5, 12.4, 10.6, '#ffb83d');
      oval(ctx, 3, 5, 6 + 3.4 * light, 5 + 3 * light, '#fff3b0');
      for (const x of [-2, 8]) stroke(ctx, [[x, -7], [x + (x < 3 ? -2.6 : 2.6), 5, x, 17]], '#43305a', 2.4);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc14d', { tip: 32, top: -13, low: -7 }); },
    wing(ctx, color) { oval(ctx, -12, -2, 9, 6.6, color, true, .25); },
  },
  mothlight: {
    colours: ['#6f5c93', '#8470a8', '#a48cc9'], body: [19, 15], head: [13, 12], feet: '#4a3b66', eye: 'bead', light: true, blush: true,
    tail(ctx, sway) { shape(ctx, [[-14, -4], [-27, -2 + sway * 14, -33, 3 + sway * 18], [-25, 9, -13, 8]], '#574578'); },
    crest(ctx) {
      for (const [x, y] of [[1, -37], [22, -37]]) {
        const line = [[11, -23], [11, -33, x, y]];
        stroke(ctx, line, INK, 5);
        stroke(ctx, line, '#e9dcf7', 2);
        oval(ctx, x, y, 2.8, 2.8, '#ffc14d', true);
      }
    },
    on(ctx) {
      oval(ctx, 6, -5, 13, 9, '#f4e9d8');
      for (const y of [6, 11]) stroke(ctx, [[-14, y], [0, y + 4, 14, y - 1]], '#a48cc9', 2.2);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#f0b95a', { tip: 31 }); },
    wing(ctx, color, beat) {
      const light = pulse(beat, 2.2);
      shape(ctx, [[5, 2], [-6, 16, -19, 15], [-29, 12, -23, 3], [-14, -3, 5, 0]], '#8470a8');
      shape(ctx, [[8, 2], [2, -17, -20, -21], [-35, -20, -31, -7], [-27, 4, -12, 4], [0, 5, 8, 2]], color);
      stroke(ctx, [[-28, -9], [-24, -1, -12, 0]], '#e9dcf7', 2);
      oval(ctx, -17, -9, 7, 5.6, '#43305a', false, .3);
      oval(ctx, -17, -9, 5.2, 4, '#ffb83d', false, .3);
      oval(ctx, -17, -9, 1.6 + 2.2 * light, 1.2 + 1.8 * light, '#fff6c8', false, .3);
      oval(ctx, -17, 9, 2.6, 2, '#ffb83d');
    },
  },
  moonfold: {
    colours: ['#fbf3df', '#fffaf0', '#f3e3bd'], body: [19, 15.5], head: [13, 12], feet: '#d8973a', eye: 'bead', blush: true,
    tail(ctx, sway) {
      at(ctx, -29, 1, sway, () => {
        stroke(ctx, [[14, 1], [5, 2]], INK, 4);
        shape(ctx, [[-1, -15], [-20, -8, -13, 7], [-6, 17, 6, 12], [-5, 9, -6, 0], [-6, -9, -1, -15]], '#ffd152');
        oval(ctx, -10, 0, 1.5, 2.6, '#fff3b0');
      });
    },
    crest(ctx) { // (a paper crane's point)
      shape(ctx, [[4, -20], [2, -36], [13, -25]], '#f3e3bd');
      shape(ctx, [[10, -24], [15, -39], [21, -21]], '#fffaf0');
    },
    on(ctx) {
      shape(ctx, [[-24, -14], [4, -4], [-10, 18], [-26, 14]], '#f0dfb6', false);
      stroke(ctx, [[-20, -9], [4, -3], [-6, 16]], '#d9c290', 1.5);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc14d', { tip: 32 }); },
    wing(ctx, color, beat) { // (a pleated fan with a light behind it)
      const ribs = [.78, .46, .14, -.18, -.5, -.82].map((turn, i) => [7 - cos(turn) * (24 + 2 * i), sin(turn) * -(24 + 2 * i) * .92].map((v, k) => k ? -v : v));
      for (let i = 0; i < 5; i++) {
        const lit = max(0, wave(beat, 2.4, -i * .8));
        shape(ctx, [[8, 0], ribs[i], ribs[i + 1]], i % 2 ? '#fffaf0' : '#ecd9a8');
        ctx.save();
        ctx.globalAlpha *= .2 + .7 * lit;
        shape(ctx, [[4, 0], ribs[i].map(v => v * .86), ribs[i + 1].map(v => v * .86)], '#ffc14d', false);
        ctx.restore();
      }
      oval(ctx, 6, 0, 3, 3, '#e5533d', true);
    },
  },

  // ---- on their own
  kerbau: {
    colours: ['#8e93a3', '#a0a5b4', '#70758a'], body: [22, 17], head: [14, 12.5], feet: '#4b4f5e', eye: 'bead', blush: true, mane: true,
    tail(ctx, sway, beat) {
      at(ctx, -22, 0, sway * .8 + .16 * wave(beat, 3), () => {
        stroke(ctx, [[4, 1], [-8, 0, -11, 8]], INK, 5.6);
        stroke(ctx, [[4, 1], [-8, 0, -11, 8]], '#8e93a3', 2.2);
        shape(ctx, [[-14, 6], [-19, 14, -13, 20], [-6, 14, -8, 6]], '#4b4f5e');
      });
    },
    crest(ctx) { // (its horns, swept back under any hat)
      shape(ctx, [[5, -22], [-10, -19, -19, -33], [-23, -14, 1, -11]], '#d9c9a4');
      shape(ctx, [[3, -15], [-11, -9, -23, -20], [-23, -2, 3, -4]], '#f3e8cd');
      stroke(ctx, [[-9, -8], [-7, -13]], '#c9b68a', 1.7);
    },
    on(ctx) { shape(ctx, [[2, -14], [20, -6], [16, 8, 6, 3]], '#e8e6ea', false); },
    face(ctx) {
      oval(ctx, 21, -6, 9, 6.4, '#dcc6bf');
      shape(ctx, [[8, -26], [15, -26], [12, -19]], '#70758a', false);
    },
    beak(ctx, chomp) {
      if (chomp) shape(ctx, [[20, -7], [27, -5 + chomp * 4, 31, -5 + chomp * 5], [26, 0 + chomp * 4, 20, -3]], '#b9785f');
      shape(ctx, [[21, -14], [31, -15, 33, -9], [32, -4, 21, -5]], '#e9b39f');
      oval(ctx, 28, -10.5, 1.2, 1.4, '#8a5546');
    },
  },
  tikar: {
    colours: ['#e6bd6d', '#efcd84', '#dcae58'], body: [21, 15], head: [13, 12], feet: '#a8713c', eye: 'bead', blush: true,
    tail(ctx, sway, beat) { // (still rolled up at the end)
      for (let i = 0; i < 5; i++) {
        const y = -9 + i * 5.6;
        stroke(ctx, [[-27, y], [-34, y + 1.6 * wave(beat, 5, i * .9), -39, y + 1.4 + 2.4 * wave(beat, 5, i * .9 + .8) + sway * 10]], '#c23f35', 3);
      }
      oval(ctx, -23, 2, 9.5, 14.5, '#dcae58', true);
      ctx.save();
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = '#a8713c';
      for (const r of [.68, .36]) {
        ctx.beginPath();
        ctx.ellipse(-23, 2, 9.5 * r, 14.5 * r, 0, 0, PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },
    crest(ctx) { for (const [x, y] of [[4, -33], [11, -36], [18, -33]]) stroke(ctx, [[11, -23], [x, y]], '#c23f35', 3); },
    on(ctx) {
      for (const x of [-18, -9, 0, 9]) for (const y of [-12, -4, 4, 12]) if ((x / 9 + y / 8) % 2) box(ctx, x, y - 4, 9, 8, '#d49a45');
      box(ctx, 8, -16, 4, 34, '#c23f35');
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#d9743a'); },
    wing(ctx, color, beat) {
      const lift = 1.6 * wave(beat, 5);
      for (const y of [-5, -1, 3, 7]) stroke(ctx, [[-22, y], [-29, y + lift]], '#c23f35', 2.4);
      shape(ctx, [[6, -7], [-9, -9, -24, -7], [-25, 8], [-10, 6, 6, 8]], color);
      for (const [x, y] of [[-15, -6.6], [-3, -6.6], [-9, 0], [-15, 0]]) if (y || x > -20) box(ctx, x, y + (x === -15 && !y ? .6 : 0), 6, 6.4, '#c98f3c');
      stroke(ctx, [[-20, -6.6], [-20.6, 7]], '#c23f35', 3.2);
    },
  },
  batikkite: {
    colours: ['#f4e6c8', '#fbf1da', '#1f4f86'], body: [19, 15.5], head: [13, 12], feet: '#a8713c', eye: 'bead', blush: true,
    tail(ctx, sway, beat) {
      const drift = y => y + 3 * wave(beat, 3.2, y * .2) + sway * 16;
      const line = [[-14, 3], [-25, drift(-7), -32, drift(3)], [-38, drift(12), -45, drift(4)]];
      stroke(ctx, line, INK, 4.6);
      stroke(ctx, line, '#f2684a', 1.9);
      for (const [x, color] of [[-28, '#f2684a'], [-41, '#2f8f97']]) {
        const y = drift(x === -28 ? 0 : 7);
        shape(ctx, [[x, y], [x - 6, y - 7], [x + 6, y - 7]], color);
        shape(ctx, [[x, y], [x - 6, y + 7], [x + 6, y + 7]], color);
      }
    },
    crest(ctx) {
      shape(ctx, [[3, -20], [7, -36, 13, -39], [13, -30, 19, -22]], '#1f4f86');
      oval(ctx, 11.4, -28, 1.7, 2.4, '#ffd98a');
    },
    on(ctx) {
      for (const line of [[[-24, 2], [-14, -10, 2, -10]], [[-20, 12], [-8, 2, 14, 8]], [[-8, 18], [2, 10, 16, 14]]]) stroke(ctx, line, '#b0733d', 1.8);
      for (const [x, y] of [[-14, -8], [2, 4], [9, 2]]) oval(ctx, x, y, 1.7, 1.7, '#f2684a');
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#f0a93c'); },
    wing(ctx, color, beat) {
      const open = 1 + .13 * wave(beat, 2.4);
      shape(ctx, [[11, 1], [-9, -18], [-33, -1], [-9, 15]], color);
      shape(ctx, [[7, 1], [-9, -14], [-28, -1], [-9, 11]], '#2f6db0', false);
      at(ctx, -10, -1, .2, () => {
        for (let i = 0; i < 5; i++) at(ctx, 0, 0, i * PI * .4, () => oval(ctx, 0, -5.6, 3.3, 4.6, '#ff7a5c'), open);
        oval(ctx, 0, 0, 2.7, 2.7, '#ffe39a');
      });
      for (const [x, y] of [[3, 1], [-23, -1]]) oval(ctx, x, y, 1.6, 1.6, '#ffe39a');
    },
  },
  lasttrain: {
    colours: ['#d3dce3', '#e2e9ee', '#9fb0bd'], body: [22, 16], head: [13.5, 12.5], feet: '#4b4f5e', eye: 'white',
    tail(ctx, sway, beat) { // (its second carriage)
      stroke(ctx, [[-20, 6], [-28, 6]], INK, 4.4);
      at(ctx, -26, 2, sway * .5, () => {
        round(ctx, -20, -11, 20, 20, 5, '#d3dce3');
        round(ctx, -18.9, 3, 17.8, 4, 1, '#7b4fa3', false);
        round(ctx, -16, -7, 12, 7, 2, lamp(beat, 0));
        for (const x of [-15, -5]) oval(ctx, x, 10, 2.8, 2.8, '#4b4f5e', true);
      });
    },
    crest(ctx) {
      round(ctx, 4, -29, 15, 6, 2, '#7b4fa3');
      oval(ctx, 19, -26, 2.6, 2.6, '#ffe07a', true);
    },
    on(ctx, beat) {
      box(ctx, -30, 7, 60, 5, '#7b4fa3');
      [-21, -12.6, -4.2].forEach((x, i) => round(ctx, x, -11, 7, 8.4, 1.8, lamp(beat, i + 1)));
    },
    face(ctx) { box(ctx, -4, -6, 40, 3, '#7b4fa3'); },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffb93c'); },
    wing(ctx, color) {
      shape(ctx, [[6, 0], [-6, -4, -22, 1], [-24, 6, -18, 8], [-4, 10, 6, 0]], color);
      stroke(ctx, [[-18, 4], [-8, 3, -1, 2]], '#f3f7fa', 1.8);
    },
  },
  fiveplume: {
    colours: ['#fff6df', '#fffdf3', '#f7e3ae'], body: [20, 16], head: [13, 12], feet: '#d9a02e', eye: 'white', blush: true,
    tail(ctx, sway, beat) {
      const open = 1 + .1 * wave(beat, 2);
      ['#8d6bc0', '#64b04a', '#7fdaf5', '#5b86c9', '#e5392f'].forEach((color, i) => at(ctx, -10, 4, (.98 - i * .4) * open - .12 + sway * .7, () => {
        shape(ctx, [[0, -3], [-22, -9, -36, -4], [-43, 0, -36, 5], [-22, 8, 0, 3]], color);
        stroke(ctx, [[-8, 0], [-27, 0]], '#ffffffa0', 1.6);
        oval(ctx, -34, .4, 4, 3.2, '#ffd75a', true);
      }));
    },
    crest(ctx) {
      for (const [x, y] of [[3, -33], [11.5, -38], [20, -33]]) {
        stroke(ctx, [[11.5, -23], [x, y]], INK, 4.4);
        stroke(ctx, [[11.5, -23], [x, y]], '#ffd152', 1.8);
        oval(ctx, x, y, 3, 3, '#ffd152', true);
      }
    },
    on(ctx) {
      for (const [y, xs] of [[2, [3, 10, 17]], [8, [-1, 6, 13]], [14, [2, 9]]]) for (const x of xs) {
        ctx.save();
        ctx.strokeStyle = '#e3b23c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 3.4, .1, PI - .1);
        ctx.stroke();
        ctx.restore();
      }
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc84a', { tip: 33 }); },
    feather(ctx) { ['#e5392f', '#5b86c9', '#7fdaf5', '#64b04a', '#8d6bc0'].forEach((color, i) => oval(ctx, -15 + i * 4.2, 1 + (i % 2) * 1.6, 1.8, 2.6, color)); },
  },
  cometdrop: {
    colours: ['#1f2658', '#2a3372', '#151b42'], body: [20, 16], head: [13.5, 12.5], feet: '#aebfe6', eye: 'white', light: true, mane: true,
    tail(ctx, sway, beat) {
      for (const [end, color] of [[-17, '#9fb4ea'], [15, '#7d95d8'], [-1, '#eaf1ff']]) {
        const y = end + sway * 14 + 1.4 * wave(beat, 3, end);
        shape(ctx, [[-10, -8 + end * .2], [-30, y * .8 - 6, -50, y], [-30, y * .8 + 6, -10, 8 + end * .2]], color);
      }
    },
    crest(ctx) { // (swept back, like the comet's own light)
      shape(ctx, [[14, -25], [-6, -31, -22, -24], [-12, -21], [-20, -14], [2, -8]], '#9fb4ea');
      stroke(ctx, [[4, -23], [-10, -23]], '#eaf1ff', 2);
    },
    on(ctx, beat) {
      for (const [x, y, k] of [[-19, -5, 0], [-11, -11, 2], [-2, -12, 4], [-8, 14, 1], [-17, 9, 3]]) oval(ctx, x, y, 1.1 + .6 * pulse(beat, 3, k), 1.1 + .6 * pulse(beat, 3, k), '#fff');
      glow(ctx, 8, 7, 9.5, 8.5, '#ffe98f', .3 + .25 * pulse(beat, 2));
      star(ctx, 8, 7, 7.4 + .9 * wave(beat, 2), '#ffe36a', false, 5, .1);
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffd75a', { tip: 32 }); },
    feather(ctx, beat) {
      stroke(ctx, [[-17, 1], [-8, 5, 3, 2]], '#9fb4ea', 2);
      star(ctx, -9, -2, 3 + pulse(beat, 2.6), '#fff', false, 4);
    },
  },
};
export function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function lamp(beat, i) { // (one window after the other)
  return beat && Math.floor(beat * 2.2) % 5 === i ? '#fff6c0' : '#ffb93c';
}
