// 🐣 The other birds you can be. Looks only: each is drawn around the pigeon's own body and head (an oval around (-4, 1),
// the head around (12, -13)), so every hat and scarf fits and the hit circle stays the same.
import { drawFace } from './faces.mjs';
import { FLOCK } from './flock.mjs';
import { FLOCK2 } from './flock2.mjs';
import { STAR_BIRDS } from './starprizes.mjs';
import { bill, INK, ORANGE, oval, round, shape, stroke } from './pen.mjs';

const BLUSH = '#ff8f9c';

const fluff = (ctx, color) => { // (a few hairs standing up)
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.6;
  for (const [x, y] of [[6, -32], [11, -34], [16, -32]]) {
    ctx.beginPath();
    ctx.moveTo(11, -24);
    ctx.quadraticCurveTo(11, -29, x, y);
    ctx.stroke();
  }
  ctx.restore();
};

// colours: [body, head, wing]; body and head: how wide and high; tail: behind everything; on: over the body, face: over the
// head (both inside its line); crest: behind the head, not under a hat; eye: 'bead' (black and shiny) or a white one. over: over the body and its line.
const BIRDS = {
  ...FLOCK, ...FLOCK2, ...STAR_BIRDS,
  chick: {
    colours: ['#ffdc55', '#ffe678', '#f7bf38'], body: [19, 17], head: [14, 13], feet: ORANGE, eye: 'bead', blush: true,
    tail(ctx) { shape(ctx, [[-18, -4], [-30, -6, -28, 3], [-24, 9, -16, 7]], '#f7bf38'); },
    crest(ctx) { fluff(ctx, '#e9a92a'); },
    beak(ctx, chomp) { bill(ctx, chomp, ORANGE, { tip: 32, top: -13, low: -7 }); },
  },
  mynah: {
    colours: ['#5a5058', '#2e2b35', '#453d47'], feet: '#ffc928', eye: 'bead', light: true,
    tail(ctx) {
      shape(ctx, [[-16, -3], [-36, -1], [-33, 9], [-14, 9]], '#38323b');
      shape(ctx, [[-36, -1], [-31, -1.6], [-28.5, 9.3], [-33, 9]], '#fff', false);
    },
    crest(ctx) { shape(ctx, [[14, -23], [22, -33, 25, -24], [24, -18, 19, -18]], '#2e2b35'); },
    on(ctx) { oval(ctx, -6, 16, 14, 6, '#d9cfc8'); },
    face(ctx) { shape(ctx, [[11, -19], [17, -22, 25, -16], [20, -8, 12, -10]], '#ffd23c', false); },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc928', { tip: 33 }); },
    feather(ctx) { oval(ctx, -11, 2, 5, 3, '#fff'); },
  },
  duckling: {
    colours: ['#fffdf2', '#fffef8', '#ece6d3'], body: [21, 16], head: [13, 12.5], feet: ORANGE, eye: 'bead', blush: true,
    tail(ctx) {
      shape(ctx, [[-17, -5], [-28, -8, -31, -15], [-20, -17, -25, -10], [-33, -2, -18, 9]], '#fffdf2');
    },
    crest(ctx) { fluff(ctx, '#d9cfae'); },
    beak(ctx, chomp) {
      if (chomp) shape(ctx, [[21, -8], [30, -5 + chomp * 5, 33, -5 + chomp * 6], [28, 0 + chomp * 5, 21, -5]], '#e27d18');
      shape(ctx, [[21, -14], [26, -13, 31, -11], [38, -9, 34, -6], [27, -4, 21, -6]], ORANGE);
      oval(ctx, 25.5, -10.6, 1, .8, '#a95a10');
    },
  },
  penguin: {
    colours: ['#36466e', '#2c3a5e', '#27345a'], body: [20, 17], head: [13.5, 12.5], feet: ORANGE, eye: 'bead', blush: true,
    tail(ctx) { shape(ctx, [[-18, 2], [-31, 5], [-17, 11]], '#27345a'); },
    on(ctx) { oval(ctx, 4, 6, 15, 13, '#fffdf6'); },
    face(ctx) {
      oval(ctx, 18, -14.5, 7.5, 7, '#fffdf6');
      oval(ctx, 17, -7, 9, 6, '#fffdf6');
    },
    beak(ctx, chomp) { bill(ctx, chomp, ORANGE, { tip: 31, top: -12.5 }); },
    wing(ctx, color) { oval(ctx, -5, 2, 14, 5.5, color, true, -.18); },
  },
  owl: {
    colours: ['#a87347', '#b98352', '#825231'], body: [21, 17], head: [15.5, 13.5], feet: '#e8a03a', eye: 'two',
    tail(ctx) { shape(ctx, [[-17, 0], [-31, 1], [-30, 7], [-27, 11], [-14, 9]], '#825231'); },
    crest(ctx) {
      shape(ctx, [[-1, -20], [-2, -34], [9, -25]], '#825231');
      shape(ctx, [[16, -25], [26, -34], [25, -19]], '#825231');
    },
    on(ctx) {
      oval(ctx, 3, 7, 14, 12, '#f6dfb4');
      ctx.save();
      ctx.strokeStyle = '#b98352';
      ctx.lineWidth = 1.8;
      for (const [x, y] of [[-3, 3], [4, 3], [11, 3], [0, 9], [7, 9]]) {
        ctx.beginPath();
        ctx.arc(x, y, 2.4, .2, Math.PI - .2);
        ctx.stroke();
      }
      ctx.restore();
    },
    face(ctx) {
      oval(ctx, 7.5, -13, 8, 8.5, '#fbe9c6');
      oval(ctx, 20, -13, 8, 8.5, '#fbe9c6');
    },
    beak(ctx, chomp) { shape(ctx, [[11, -11], [17, -11], [14, -4 + chomp * 4]], '#f0a231'); },
  },
  lovebird: {
    colours: ['#74c152', '#ff8a5c', '#4d9c3d'], body: [20, 16], head: [14, 13], feet: '#a7a3ad', eye: 'white', blush: true,
    tail(ctx) {
      shape(ctx, [[-16, -2], [-35, 4], [-31, 11], [-14, 10]], '#3f9ad0');
      shape(ctx, [[-16, 1], [-29, 6], [-14, 9]], '#74c152', false);
    },
    on(ctx) { oval(ctx, 9, -4, 12, 11, '#ffc15a'); },
    beak(ctx, chomp) {
      if (chomp) shape(ctx, [[21, -8], [27, -6 + chomp * 4], [21, -3 + chomp * 3]], '#d9c4a4');
      shape(ctx, [[21, -16], [31, -16, 30, -5], [27, -8, 21, -7]], '#fff0d8');
    },
  },
  kingfisher: {
    colours: ['#1f8fd6', '#1b7cc4', '#0f5fa6'], body: [20, 15], head: [13.5, 12], feet: '#e5533d', eye: 'bead', light: true,
    tail(ctx) { shape(ctx, [[-17, -4], [-31, -4], [-29, 5], [-15, 7]], '#0f5fa6'); },
    crest(ctx) { shape(ctx, [[-1, -13], [-7, -22], [2, -20], [0, -29], [10, -23]], '#1b7cc4'); },
    on(ctx) {
      oval(ctx, 6, 8, 18, 10, '#ff9a42');
      for (const [x, y] of [[-20, -3], [-14, -8], [-7, -10]]) oval(ctx, x, y, 1.7, 1.7, '#8fdcff');
    },
    face(ctx) {
      oval(ctx, 15, -5, 9, 4.5, '#ff9a42');
      oval(ctx, 2, -10, 4.5, 3.6, '#fffdf6');
      for (const [x, y] of [[6, -21], [11, -22.5], [16, -21.5]]) oval(ctx, x, y, 1.3, 1.3, '#8fdcff');
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#3a3340', { tip: 40, top: -13.5, low: -7.5, y: -9 }); },
    feather(ctx) { for (const x of [-15, -9, -3]) oval(ctx, x, -2, 1.4, 1.4, '#8fdcff'); },
  },
  hornbill: {
    colours: ['#33313d', '#2b2934', '#22212b'], body: [21, 16], head: [12.5, 11.5], feet: '#8d8896', eye: 'white', light: true,
    tail(ctx) {
      shape(ctx, [[-16, -3], [-39, -2], [-36, 9], [-14, 9]], '#fffdf6');
      shape(ctx, [[-16, 0], [-37, 2], [-36, 6], [-14, 7]], '#33313d', false);
    },
    on(ctx) { oval(ctx, 2, 13, 18, 9, '#fffdf6'); },
    face(ctx) { oval(ctx, 17, -7, 6, 3.4, '#fffdf6'); },
    beak(ctx, chomp) {
      if (chomp) shape(ctx, [[20, -8], [31, -5 + chomp * 3, 37, 1 + chomp * 5], [27, 1 + chomp * 4, 20, -4]], '#e9b13a');
      shape(ctx, [[20, -17], [36, -18, 41, 1], [31, -7, 20, -6]], '#ffd152');
      shape(ctx, [[16, -20], [17, -30, 30, -27], [37, -25, 34, -16], [27, -18, 20, -16]], '#ffe08a');
      oval(ctx, 31, -23, 2.6, 2, INK);
    },
    feather(ctx) { shape(ctx, [[-20, -1], [-19, 5], [-11, 6], [-12, -1]], '#fffdf6', false); },
  },
  phoenix: {
    colours: ['#ff7a3d', '#ffa62b', '#ffcf4a'], body: [20, 16], head: [13.5, 12.5], feet: '#d8742a', eye: 'white', blush: true,
    tail(ctx, sway) {
      for (const [y, end, color] of [[8, 17, '#e8442f'], [-4, -15, '#ff9b2e'], [2, 1, '#ffd75a']]) {
        const by = end + sway * (end < 0 ? -26 : 20);
        shape(ctx, [[-13, y - 5], [-32, y - 10 + by * .2, -50, by], [-38, by + 9, -14, y + 6]], color);
        oval(ctx, -43, by + (end < 0 ? 1.5 : 1), 3.2, 2.4, end === 1 ? '#e8442f' : '#ffe89a');
      }
    },
    crest(ctx) {
      shape(ctx, [[3, -21], [-6, -30, 0, -37], [4, -32, 6, -30], [6, -40, 14, -44], [12, -35, 16, -30], [19, -36, 24, -36], [21, -28, 22, -21]], '#e8442f');
      shape(ctx, [[7, -22], [5, -29, 12, -35], [12, -28, 17, -28], [17, -25, 16, -22]], '#ffd75a', false);
    },
    on(ctx) { oval(ctx, 5, 7, 14, 11, '#ffd75a'); },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffe28a', { tip: 33 }); },
    feather(ctx) {
      oval(ctx, -14, 2, 5, 3, '#e8442f');
      oval(ctx, -7, 2.6, 4, 2.6, '#ff9b2e');
    },
  },
  merlionbird: {
    colours: ['#58c3c2', '#fffdf6', '#fffdf6'], body: [20, 16], head: [13, 12], feet: '#5a8f96', eye: 'white', blush: true,
    tail(ctx, sway) {
      ctx.save();
      ctx.translate(-20, 2);
      ctx.rotate(sway * .6);
      shape(ctx, [[2, -5], [-12, -5, -22, -17], [-16, -3, -15, 1], [-17, 7, -22, 18], [-10, 9, 2, 7]], '#3fa7ab');
      ctx.restore();
    },
    crest(ctx) {
      for (const [x, y] of [[21, -23], [14, -27], [5, -26], [-2, -20], [-4, -11], [0, -3], [7, 1]]) oval(ctx, x, y, 6, 6, '#dbe8ec', true);
    },
    mane: true,
    on(ctx) {
      ctx.save();
      ctx.strokeStyle = '#2f8f97';
      ctx.lineWidth = 1.7;
      for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-25 + i * 8 + row % 2 * 4, -9 + row * 7, 4, .1, Math.PI - .1);
        ctx.stroke();
      }
      ctx.restore();
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffc84a', { tip: 31 }); },
  },
  sparrow: {
    colours: ['#d8ac7d', '#9c5f38', '#a86f42'], body: [19, 16], head: [13.5, 12.5], feet: '#d08a5a', eye: 'bead', blush: true,
    tail(ctx) { shape(ctx, [[-17, -3], [-31, 1], [-29, 8], [-14, 8]], '#8a5a38'); },
    on(ctx) { oval(ctx, 4, 8, 16, 11, '#f8ead2'); },
    face(ctx) {
      oval(ctx, 13, -7, 11, 7, '#fff8ea');
      oval(ctx, 6, -8, 2.6, 2.4, '#4a3428');
      oval(ctx, 20, -1.5, 4, 3.4, '#4a3428');
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#5a4a48', { tip: 30, top: -12.5, low: -7.5 }); },
    feather(ctx) { for (const x of [-14, -8, -2]) stroke(ctx, [[x, -3], [x - 2, 3]], '#5f3b22', 1.8); },
  },
  sunbird: {
    colours: ['#9fae4a', '#aebb55', '#7d8b36'], body: [19, 14.5], head: [12.5, 11.5], feet: '#5b5560', eye: 'bead',
    tail(ctx) { shape(ctx, [[-17, -3], [-32, 0], [-30, 7], [-14, 7]], '#4d5626'); },
    on(ctx) { oval(ctx, 5, 7, 17, 12, '#ffdd3f'); },
    face(ctx) {
      oval(ctx, 18, -4, 9.5, 7, '#2b4fc4');
      stroke(ctx, [[14, -4], [18, -2.5], [22, -4]], '#6f9bff', 1.6);
    },
    beak(ctx, chomp) {
      stroke(ctx, [[22, -11], [33, -13, 40, -4]], INK, 5);
      if (chomp) stroke(ctx, [[22, -8], [31, -7 + chomp * 4, 36, 0 + chomp * 3]], INK, 3.4);
      stroke(ctx, [[22, -11], [33, -13, 40, -4]], '#4b4552', 1.6);
    },
    feather(ctx) { stroke(ctx, [[-16, 1], [-6, 4, 2, 2]], '#ffdd3f', 1.8); },
  },
  rooster: {
    colours: ['#c9572b', '#f3a53a', '#8f3a24'], body: [20, 16], head: [12.5, 12], feet: '#f0b13a', eye: 'white',
    tail(ctx, sway) {
      for (const [x, y, color] of [[-41, 4, '#1f6f63'], [-42, -12, '#2a9d83'], [-34, -25, '#1b4f5c']]) {
        const up = y + sway * 14;
        shape(ctx, [[-13, -6], [-28, -24 + (y + 12) * .5, x, up], [x + 5, up + 9, -14, 7]], color);
      }
    },
    crest(ctx) { shape(ctx, [[3, -21], [-1, -30, 5, -32], [8, -30, 9, -27], [9, -37, 14, -36], [17, -33, 17, -27], [20, -32, 24, -29], [25, -24, 21, -20]], '#e5312f'); },
    on(ctx) { shape(ctx, [[-2, -14], [20, -8], [16, 6, 10, 2], [6, 9, 2, 2], [-4, 6, -4, -3]], '#f3a53a', false); },
    beak(ctx, chomp) {
      shape(ctx, [[20, -7], [27, -5, 24, 2], [19, 4, 18, -5]], '#e5312f');
      bill(ctx, chomp, '#ffd152', { tip: 31, top: -14, low: -8 });
    },
    feather(ctx) { oval(ctx, -14, 1, 4.4, 2.8, '#2a9d83'); },
  },
  cockatoo: {
    colours: ['#fffdf6', '#fffefa', '#efe9d8'], body: [20, 16], head: [13.5, 12.5], feet: '#8d8896', eye: 'bead', blush: true,
    tail(ctx) {
      shape(ctx, [[-16, -3], [-34, 2], [-31, 10], [-14, 9]], '#fffdf6');
      stroke(ctx, [[-20, 5], [-30, 6.5]], '#ffe06a', 2);
    },
    crest(ctx) {
      for (const [x, y, w] of [[-9, -29, 4], [-5, -37, 5], [4, -42, 5]]) {
        shape(ctx, [[17, -22], [x + 8, y - 1, x, y], [x - 1, y + w + 3, 4, -18]], '#ffd23c');
      }
    },
    beak(ctx, chomp) {
      if (chomp) shape(ctx, [[21, -8], [27, -6 + chomp * 4], [21, -3 + chomp * 3]], '#4b4552');
      shape(ctx, [[21, -16], [32, -16, 30, -4], [27, -7, 21, -7]], '#6b6574');
    },
  },
  parakeet: {
    colours: ['#7ed957', '#93e36c', '#4fae3f'], body: [18, 15], head: [13, 12], feet: '#a7a3ad', eye: 'white',
    tail(ctx, sway) {
      shape(ctx, [[-15, -3], [-34, 2 + sway * 10, -49, 8 + sway * 20], [-34, 10 + sway * 10, -13, 8]], '#4aa8d8');
      shape(ctx, [[-14, 0], [-28, 3 + sway * 8, -38, 6 + sway * 14], [-26, 9, -13, 8]], '#4fae3f');
    },
    face(ctx) {
      stroke(ctx, [[-1, -9], [7, 1, 22, -3]], INK, 2.6);
      stroke(ctx, [[-1, -12], [7, -3, 24, -6]], '#ff7fa8', 2.4);
    },
    beak(ctx, chomp) {
      if (chomp) shape(ctx, [[21, -9], [27, -6 + chomp * 4], [21, -4 + chomp * 3]], '#b3263c');
      shape(ctx, [[20.5, -17], [32, -17, 30.5, -5], [27, -8, 21, -8]], '#ee3f4f');
    },
  },
  robobird: {
    colours: ['#aebfd0', '#c9d7e4', '#7f93a8'], body: [20, 15.5], head: [13, 12], feet: '#66788c', eye: 'robot', light: true,
    tail(ctx) {
      for (const [y, color] of [[-4, '#66788c'], [1, '#8fa3b8'], [6, '#66788c']]) round(ctx, -34, y, 18, 4.6, 1.5, color);
    },
    crest(ctx) {
      stroke(ctx, [[12, -24], [12, -34]], INK, 2.6);
      oval(ctx, 12, -36, 3.4, 3.4, '#ff5a5f', true);
      oval(ctx, 11, -37, 1.1, 1.1, '#fff');
    },
    on(ctx) {
      round(ctx, -2, 3, 15, 9, 2, '#e8f0f7');
      for (const [x, color] of [[2, '#ff5a5f'], [6, '#ffcf4a'], [10, '#5fd08a']]) oval(ctx, x, 7.5, 1.6, 1.6, color);
      for (const [x, y] of [[-19, -5], [-8, -11], [-17, 9]]) oval(ctx, x, y, 1.3, 1.3, '#66788c');
    },
    beak(ctx, chomp) { bill(ctx, chomp, '#ffb93c', { tip: 33 }); },
    wing(ctx, color) {
      round(ctx, -19, -6, 26, 12, 5, color);
      for (const x of [-13, -8, -3]) stroke(ctx, [[x, -3], [x, 3]], '#5b6d81', 1.8);
    },
  },
  dinobird: {
    colours: ['#6fcf8e', '#7fdc9c', '#4fb274'], body: [20, 16], head: [14, 12.5], feet: '#4fb274', eye: 'bead', blush: true,
    tail(ctx, sway) {
      shape(ctx, [[-12, -7], [-30, -4, -44, -9 + sway * 26], [-36, 9 + sway * 10, -12, 11]], '#6fcf8e');
      for (const [x, y] of [[-34, -7], [-26, -6]]) shape(ctx, [[x - 4, y + 1], [x - 2, y - 7], [x + 4, y + 1]], '#ffb347');
    },
    crest(ctx) { for (const [x, y] of [[-5, -13], [-2, -22], [6, -28]]) shape(ctx, [[x - 4, y + 5], [x - 6, y - 5], [x + 6, y + 1]], '#ffb347'); },
    mane: true,
    on(ctx) {
      oval(ctx, 5, 8, 14, 11, '#fff3c9');
      for (const y of [5, 9, 13]) stroke(ctx, [[1, y], [8, y + 1.6, 15, y - .6]], '#e8d49a', 1.5);
      for (const [x, y] of [[-19, -3], [-13, -9]]) oval(ctx, x, y, 2, 1.6, '#4fb274');
    },
    beak(ctx, chomp) {
      if (chomp) shape(ctx, [[17, -7], [30, -5 + chomp * 5, 31, -4 + chomp * 6], [24, 1 + chomp * 5, 16, -3]], '#e8637c');
      shape(ctx, [[19, -16], [35, -17, 35, -9], [34, -4, 17, -5]], '#7fdc9c');
      oval(ctx, 31, -12.6, 1.1, 1.1, INK);
      for (const x of [25, 30]) shape(ctx, [[x - 1.6, -5.6], [x + 1.6, -5.8], [x, -2.4]], '#fff', false);
    },
    wing(ctx, color) { shape(ctx, [[-14, -4], [4, -7, 6, 2], [2, 7, -4, 4], [-8, 9, -11, 4], [-18, 5, -14, -4]], color); },
  },
  peacock: {
    colours: ['#1f6fd0', '#2680e0', '#1a9c8a'], body: [18, 15], head: [11.5, 11], feet: '#8d8896', eye: 'bead', light: true,
    tail(ctx, sway) {
      ctx.save();
      ctx.translate(-9, 6);
      ctx.rotate(sway * .25);
      for (const [far, wide, color] of [[41, 7.4, '#1c8f6e'], [30, 6, '#2fb488']]) for (let i = 0; i < 7; i++) {
        const angle = Math.PI * (.98 + i * .092);
        const [x, y] = [far * Math.cos(angle), far * Math.sin(angle)];
        shape(ctx, [[0, 0], [x * .7 + y * .16, y * .7 - x * .16, x, y], [x * .7 - y * .16, y * .7 + x * .16, 0, 0]], color);
        oval(ctx, x * .93, y * .93, wide * .8, wide * .66, '#ffd152', true, angle);
        oval(ctx, x * .93, y * .93, wide * .42, wide * .36, '#2450c8', false, angle);
      }
      ctx.restore();
    },
    crest(ctx) {
      for (const [x, y] of [[4, -34], [12, -38], [20, -34]]) {
        stroke(ctx, [[12, -23], [x, y]], INK, 1.8);
        oval(ctx, x, y, 2.9, 2.9, '#2fd0b0', true);
      }
    },
    on(ctx) { oval(ctx, -14, 2, 9, 13, '#1a9c8a'); },
    face(ctx) { oval(ctx, 16, -8, 7, 3, '#fffdf6'); },
    beak(ctx, chomp) { bill(ctx, chomp, '#f0c05a', { tip: 30, top: -12.5 }); },
    feather(ctx) { for (const x of [-14, -7, 0]) oval(ctx, x, 0, 2, 2, '#ffd152'); },
  },
};
let beat = 0; // (seconds, for what moves by itself)
/** Before drawing any: what time it is, or null to stand still. */
export const birdTime = time => { beat = time ?? 0; };
const PALE = ['#c9ecff', '#e6f7ff', '#9fd0ee'];
export const birdOf = look => Object.hasOwn(BIRDS, look?.bird ?? '') ? BIRDS[look.bird] : null;

function inside(ctx, [x, y, rx, ry], paint) { // (its own paint, and only within its line)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx - 1.1, ry - 1.1, 0, 0, Math.PI * 2);
  ctx.clip();
  paint(ctx, beat);
  ctx.restore();
}

/** All of it up to where the hat goes. `more`: { sway, hat, cheek, chomp, grin, fear, sleepy, look, puff, neck() }. */
export function drawBird(ctx, look, { sway, hat, cheek, chomp, grin, fear, sleepy, look: glance, puff, neck }) {
  const bird = birdOf(look);
  const ghost = look.colour === 'ghost';
  const [bodyColour, headColour] = ghost ? PALE : bird.colours;
  const [bw, bh] = bird.body ?? [21, 16];
  const [hw, hh] = bird.head ?? [12, 11];
  const body = [-4, 1, bw, bh];
  const head = [12, -13, hw, hh];
  if (ghost) ctx.globalAlpha *= .9;
  bird.tail(ctx, sway, beat);
  ctx.save();
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.strokeStyle = bird.feet;
  for (const [x, y] of [[0, 19], [10, 18]]) {
    ctx.beginPath();
    ctx.moveTo(x - 1, 12);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 6, y);
    ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; puff > 0 && i < 4; i++) oval(ctx, -19 + i * 5, -10 - 6 * puff, 3 + 2 * puff, 3 + 3 * puff, bodyColour, true);
  oval(ctx, ...body, bodyColour, true);
  if (bird.on) inside(ctx, body, bird.on);
  bird.over?.(ctx, beat);
  if (bird.crest && (!hat || bird.mane)) bird.crest(ctx, beat);
  oval(ctx, ...head, headColour, true);
  neck();
  if (cheek > 0) oval(ctx, 15, -6, 7 + cheek * .85, 5 + cheek * .5, headColour, true);
  if (bird.face) inside(ctx, head, bird.face);
  if (bird.blush && !fear) oval(ctx, 11, -7.5, 3.6, 2.4, BLUSH);
  bird.beak(ctx, chomp);
  if (grin && !chomp) {
    ctx.beginPath();
    ctx.arc(20, -6, 3.4, .3, Math.PI * .8);
    ctx.stroke();
  }
  const eyes = bird.eye === 'two' ? [[7.5, -14], [20, -14]] : [[16.5, -15]];
  for (const [x, y] of eyes) {
    if (sleepy) {
      ctx.save();
      ctx.strokeStyle = bird.light ? '#fff6dc' : INK;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x, y + 1, 3.6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();
    } else if (bird.eye === 'robot') {
      round(ctx, x - 6.5, y - 4.6, 13, 9.4, 3, '#1d2b3a');
      const [w, h] = fear ? [2, 2] : [3.1, 3.4];
      oval(ctx, x + .8, y + .2 + glance * .4, w, h, '#4ff0ff');
      oval(ctx, x + 1.8, y - 1 + glance * .4, 1, 1, '#fff');
    } else if (fear || bird.eye !== 'bead') {
      const r = fear ? 6.6 : bird.eye === 'two' ? 6 : 5.4;
      oval(ctx, x, y, r, r * 1.05, '#fffdf4', true);
      const small = fear ? 1.9 : bird.eye === 'two' ? 3.9 : 3.2;
      oval(ctx, x + (fear ? 0 : 1), y + (fear ? 0 : glance), small, small * 1.12, INK);
      oval(ctx, x + 2, y - 1.6 + (fear ? 0 : glance), 1.2, 1.2, '#fff');
    } else { // (all shine)
      if (bird.light) oval(ctx, x, y + glance * .5, 5, 5.4, '#fffdf4');
      oval(ctx, x, y + glance * .5, 4, 4.6, '#1d2430');
      oval(ctx, x + 1.4, y - 1.8 + glance * .5, 1.5, 1.6, '#fff');
      oval(ctx, x - 1.4, y + 1.7 + glance * .5, .8, .8, '#fff');
    }
  }
  drawFace(ctx, look.face, eyes, { fear, lid: headColour });
}

/** Its wing, once it's been turned (as the pigeon's own, an oval of 14 × 8 around (-6, 0)). */
export function drawWing(ctx, look) {
  const bird = birdOf(look);
  const color = look.colour === 'ghost' ? PALE[2] : bird.colours[2];
  if (bird.wing) return bird.wing(ctx, color, beat);
  oval(ctx, -6, 0, 13, 7.6, color, true);
  bird.feather?.(ctx, beat);
}

/** An egg, `shake` from -1 to 1, with a crack over so much of it. */
export function drawEgg(ctx, shake = 0, crack = 0) {
  ctx.save();
  ctx.translate(0, 18);
  ctx.rotate(shake * .2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-19, -18);
  ctx.bezierCurveTo(-19, -40, -8, -52, 0, -52);
  ctx.bezierCurveTo(8, -52, 19, -40, 19, -18);
  ctx.bezierCurveTo(19, -5, 10, 0, 0, 0);
  ctx.bezierCurveTo(-10, 0, -19, -5, -19, -18);
  ctx.fillStyle = '#fff6de';
  ctx.fill();
  ctx.stroke();
  for (const [x, y, r] of [[-9, -30, 3.4], [7, -38, 2.6], [10, -15, 3.8], [-6, -10, 2.4]]) oval(ctx, x, y, r, r, '#f8bb56');
  if (crack > 0) {
    const zigzag = [[-19, -24], [-12, -19], [-6, -27], [1, -19], [8, -27], [13, -20], [19, -25]];
    ctx.beginPath();
    zigzag.slice(0, 1 + Math.ceil(crack * 6)).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  }
  ctx.restore();
}
