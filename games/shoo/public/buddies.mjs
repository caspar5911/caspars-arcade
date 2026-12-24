// 🧸 Little friends from the shop (and out of the mystery eggs): they bob along behind you, about half your size.
// Never in the way: nothing can hit them, and they can't be mistaken for something to dodge.
import { heart, INK, oval, round, shape, star, stroke } from './pen.mjs';
import { starPal } from './starprizes.mjs'; // (which uses smile and wings from here, once both are loaded)

let feeling = ''; // (while one is drawn: '', 'shut', 'happy' or 'wow')

function eye(ctx, x, y, rx, ry, blink) {
  if (feeling === 'shut') {
    const way = x < 1 ? 1 : -1; // (squeezed tight: > <)
    stroke(ctx, [[x - way * 1.9, y - 2.2], [x + way * 1.7, y], [x - way * 1.9, y + 2.2]], INK, 1.8);
  } else if (feeling === 'happy') stroke(ctx, [[x - 2.3, y + 1], [x, y - 3.2, x + 2.3, y + 1]], INK, 1.9);
  else if (blink) stroke(ctx, [[x - 1.6, y], [x, y + 1.4, x + 1.6, y]], INK, 1.7);
  else {
    const big = feeling === 'wow' ? 1.45 : 1;
    oval(ctx, x, y, rx * big, ry * big, INK);
    oval(ctx, x + .6, y - .9 * big, .75 * big, .75 * big, '#fff');
  }
}

/** A happy little face: two shiny eyes, a mouth, pink cheeks. */
export function smile(ctx, x, y, wide = 4.6, blink = false) {
  for (const way of [-1, 1]) {
    eye(ctx, x + way * wide, y, 1.9, 2.3, blink);
    oval(ctx, x + way * (wide + 3), y + 3, 1.9, 1.2, '#ff8f9c');
  }
  if (feeling === 'wow') oval(ctx, x, y + 4, 1.7, 2.2, INK);
  else if (feeling === 'happy') shape(ctx, [[x - 2.6, y + 1.8], [x + 2.6, y + 1.8], [x + 2, y + 6, x, y + 6], [x - 2, y + 6, x - 2.6, y + 1.8]], '#c8344b', false);
  else if (feeling === 'shut') stroke(ctx, [[x - 2.2, y + 3.4], [x - 1, y + 1.8, x, y + 3.4], [x + 1, y + 4.8, x + 2.2, y + 3.2]], INK, 1.6);
  else stroke(ctx, [[x - 1.8, y + 1.8], [x, y + 4, x + 1.8, y + 1.8]], INK, 1.6);
}
export const wings = (ctx, flap, color = '#fffdf6', y = -2, far = 13) => {
  for (const way of [-1, 1]) {
    ctx.save();
    ctx.translate(way * far, y);
    ctx.rotate(way * (-.5 + flap * .55));
    oval(ctx, way * 4, 0, 5.6, 3.3, color, true);
    ctx.restore();
  }
};

const BUDDIES = {
  kayatoast(ctx, flap, blink) {
    wings(ctx, flap);
    round(ctx, -11, -4, 24, 16, 4, '#c98545');
    round(ctx, -12, -8, 24, 17, 5, '#f6cf8c');
    stroke(ctx, [[-9.5, 11], [11, 11]], '#8bbf4d', 2.4);
    round(ctx, -4, -12, 9, 6, 1.4, '#fff3a8');
    smile(ctx, 0, -1, 4.6, blink);
  },
  currypuff(ctx, flap, blink) {
    wings(ctx, flap, '#fffdf6', -3, 14);
    shape(ctx, [[-15, 7], [-14, -13, 0, -13], [14, -13, 15, 7], [0, 12, -15, 7]], '#eeaa4e');
    for (let i = 0; i < 7; i++) oval(ctx, -13.5 + i * 4.5, 8.2 + Math.sin(i / 6 * Math.PI) * 1.6, 2.9, 2.6, '#d98a34', true);
    smile(ctx, 0, -3, 4.6, blink);
  },
  eggtart(ctx, flap, blink) {
    wings(ctx, flap);
    shape(ctx, [[-14, -4], [14, -4], [9, 11], [-9, 11]], '#d99a4c');
    for (const x of [-7, -2.4, 2.4, 7]) stroke(ctx, [[x * 1.25, -1], [x, 9.5]], '#b5752f', 1.5);
    oval(ctx, 0, -4.5, 14, 6.6, '#f3c27a', true);
    oval(ctx, 0, -5, 11, 4.6, '#ffdc45');
    oval(ctx, -4.5, -6.6, 3, 1.2, '#fff3a8');
    smile(ctx, 0, 2, 4.2, blink);
  },
  angkukueh(ctx, flap, blink) {
    shape(ctx, [[-17, 9], [0, 4, 17, 9], [0, 16, -17, 9]], '#5fa84d');
    oval(ctx, 0, 0, 14, 11, '#e2412f', true);
    for (const [x, y] of [[-10, 3], [10, 3], [0, -8], [-6.5, -6], [6.5, -6]]) oval(ctx, x, y, 2, 1.5, '#ff8a6d');
    smile(ctx, 0, -1, 4.4, blink);
  },
  kopikid(ctx, flap, blink, time) {
    for (const [x, late] of [[-3, 0], [4, 1.6]]) stroke(ctx, [[x, -15], [x + 3 * Math.sin(time * 4 + late), -19, x, -23]], '#fffdf6cc', 2.2);
    ctx.save();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(12, 0, 5, -1.4, 1.4);
    ctx.stroke();
    ctx.strokeStyle = '#fffdf6';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    shape(ctx, [[-12, -11], [12, -11], [10, 8, 6, 11], [-6, 11], [-10, 8, -12, -11]], '#fffdf6');
    oval(ctx, 0, -11, 12, 3.8, '#6b3c22', true);
    stroke(ctx, [[-9, 7.6], [0, 9.4, 9, 7.6]], '#3f9b63', 2);
    smile(ctx, 0, -1, 4.4, blink);
  },
  chicklet(ctx, flap, blink) {
    wings(ctx, flap, '#ffd044', 1, 11);
    oval(ctx, 0, 0, 12.5, 12, '#ffe45e', true);
    for (const x of [-3, 0, 3]) stroke(ctx, [[0, -11], [x, -15.5]], '#e9a92a', 1.9);
    for (const way of [-1, 1]) {
      eye(ctx, way * 5, -1.4, 2.1, 2.6, blink);
      oval(ctx, way * 8, 2.6, 2, 1.3, '#ff8f9c');
    }
    shape(ctx, [[-2.6, 1], [2.6, 1], [0, 5]], '#f59a2f');
  },
  bagfish(ctx, flap, blink, time) {
    stroke(ctx, [[0, -12], [-3, -20, 0, -23], [4, -20, 0, -12]], '#e5394d', 2.2);
    shape(ctx, [[-4, -12], [4, -12], [16, 0, 11, 11], [0, 16, -11, 11], [-16, 0, -4, -12]], '#d3f3fb');
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 4, 12.4, 9.6, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#8fdaf0';
    ctx.fillRect(-14, -3, 28, 20);
    ctx.restore();
    const swim = Math.sin(time * 3) * 1.6;
    shape(ctx, [[swim - 4, 5], [swim - 12, 0], [swim - 10.5, 5], [swim - 12, 10.5]], '#ff8a2e');
    oval(ctx, swim + 1, 5, 6.6, 4.8, '#ff8a2e', true);
    eye(ctx, swim + 4, 4, 1.4, 1.7, blink);
    oval(ctx, -6, -5, 2.4, 1.4, '#fff', false, -.7);
  },
  ondeh(ctx, flap, blink) {
    for (const [x, y, r] of [[-9, 5, 8], [9, 5, 8]]) oval(ctx, x, y, r, r - .6, '#7cc04f', true);
    oval(ctx, 0, -4, 11, 10.4, '#94d663', true);
    for (const [x, y, turn] of [[-7, -9, .4], [6, -11, -.6], [8, -3, 1], [-8, 0, -.3], [-12, 6, .8], [12, 7, -.5], [0, 5, .1], [1, -13, .9]]) {
      stroke(ctx, [[x - 1.7 * Math.cos(turn), y - 1.7 * Math.sin(turn)], [x + 1.7 * Math.cos(turn), y + 1.7 * Math.sin(turn)]], '#fffdf6', 1.6);
    }
    smile(ctx, 0, -4.5, 4.2, blink);
  },
  otterpup(ctx, flap, blink) {
    shape(ctx, [[-8, 6], [-20, 9, -19, 1], [-16, 4, -8, 1]], '#8a5a3a');
    oval(ctx, -1, 5, 11, 8, '#a06b46', true);
    oval(ctx, 2, 7, 6.6, 5, '#f1d3b3');
    for (const x of [-5, 9]) oval(ctx, x, -12, 2.9, 2.9, '#8a5a3a', true);
    oval(ctx, 2, -5, 10.4, 9, '#a06b46', true);
    oval(ctx, 2, -1.8, 5.8, 4.2, '#f1d3b3');
    for (const x of [-2.4, 6.4]) {
      eye(ctx, x, -6, 1.9, 2.3, blink);
    }
    oval(ctx, 2, -3.4, 2.2, 1.5, INK);
    heart(ctx, 4, 8, 3.6, '#ff6f8d');
  },
  moonbunny(ctx, flap, blink) {
    ctx.beginPath();
    ctx.arc(0, 0, 17, .45, Math.PI * 1.32);
    ctx.quadraticCurveTo(-5, 9, 15.2, 7.4);
    ctx.closePath();
    ctx.fillStyle = '#ffe27a';
    ctx.fill();
    ctx.stroke();
    for (const [x, turn] of [[0, -.15], [6.4, .2]]) {
      oval(ctx, x, -12.5, 2.8, 7.4, '#fff', true, turn);
      oval(ctx, x, -12, 1.2, 4.8, '#ffb3c4', false, turn);
    }
    oval(ctx, 2, 6, 7.4, 5.6, '#fff', true);
    oval(ctx, 3, -1.6, 8.4, 7.2, '#fff', true);
    smile(ctx, 3, -2.4, 3.4, blink);
  },
  lioncub(ctx, flap, blink) {
    shape(ctx, [[-5, 6], [-14, 4, -20, 12], [-15, 12, -14, 16], [-6, 16, 3, 11]], '#4cbcc0');
    oval(ctx, 0, 7, 8, 6.6, '#58c3c2', true);
    for (let i = 0; i < 9; i++) oval(ctx, 1 + 9.6 * Math.cos(i * Math.PI * 2 / 9), -4 + 8.8 * Math.sin(i * Math.PI * 2 / 9), 4, 4, '#ffd98a', true);
    oval(ctx, 1, -4, 9.4, 8.6, '#fffdf4', true);
    smile(ctx, 1, -5, 3.8, blink);
    oval(ctx, 1, -2.8, 1.7, 1.2, '#e08a4a');
  },
  tinydragon(ctx, flap, blink) {
    for (const way of [-1, 1]) {
      ctx.save();
      ctx.translate(way * 6, 0);
      ctx.rotate(way * (-.25 + flap * .5));
      shape(ctx, [[0, 0], [way * 8, -13], [way * 11, -6, way * 16, -8], [way * 13, -2, way * 14, 3], [way * 8, 1, 0, 5]], '#ffb347');
      ctx.restore();
    }
    shape(ctx, [[-4, 8], [-14, 14, -17, 5], [-19, 2], [-12, 2], [-12, 7, -3, 3]], '#e5453f');
    oval(ctx, 0, 6, 8, 7, '#e5453f', true);
    oval(ctx, 1, 7.6, 4.6, 4.6, '#ffe2a0');
    for (const way of [-1, 1]) shape(ctx, [[1 + way * 3, -11], [1 + way * 8, -18], [1 + way * 7.6, -9]], '#ffcf4a');
    oval(ctx, 1, -5, 10, 8.4, '#f0574c', true);
    oval(ctx, 1, -1.6, 5.4, 3.2, '#ff8a6d');
    smile(ctx, 1, -6, 4.4, blink);
  },
};
export const BUDDY_IDS = Object.freeze(Object.keys(BUDDIES));

const LONG_TAILS = {
  sambalfan: 50, pitter: 38, downpour: 36, thundercrest: 47, chendol: 45, icebloom: 41, fernwing: 38, canopy: 54, lampu: 38, mothlight: 38, moonfold: 43,
  sataychick: 45, kipas: 41, flamegrill: 53, gonggong: 45, ripple: 41, ombak: 52, pebble: 38, granite: 41, bukit: 54, poppop: 43, drumbeat: 45, grandlion: 53,
  kerbau: 40, tikar: 42, batikkite: 48, lasttrain: 52, fiveplume: 52, cometdrop: 51, hawkeremperor: 56, peacock: 47, phoenix: 45, parakeet: 40, rooster: 39, dinobird: 38,
};

// ---- what they do when something happens to you (`t` runs from 0 to 1)
const REACT_FOR = { scare: .8, eat: .7, cheer: 1.05, ouch: 1 }; // seconds
const FEELING = { scare: 'shut', eat: 'happy', cheer: 'happy', ouch: 'wow' };
/** The next thing that happens, or what's still going on: a crumb doesn't interrupt anything. */
export const reactNext = (now, kind, at) => {
  const rank = { eat: 0, scare: 1, cheer: 2, ouch: 3 };
  const age = now ? at - now.at : Infinity;
  if (age >= 0 && (kind === 'eat' ? age < 1.6 : age < .5 && rank[kind] <= rank[now.kind])) return now;
  return { kind, at };
};
const up = t => Math.sin(Math.min(1, t) * Math.PI);
/** Little things flying off from (x, y): `draw(x, y, i)` for each. */
const spray = (count, t, x, y, far, draw) => {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI * (.12 + .76 * i / Math.max(1, count - 1));
    draw(x + Math.cos(angle) * far * t, y + Math.sin(angle) * far * t + 16 * t * t, i);
  }
};
const drop = (ctx, x, y, color) => shape(ctx, [[x, y - 3.6], [x + 3.4, y + .6, x, y + 2.4], [x - 3.4, y + .6, x, y - 3.6]], color, false);
const CHEERS = {
  kayatoast(ctx, t) { // (the butter jumps)
    ctx.save();
    ctx.translate(.5, -12 - 19 * up(t));
    ctx.rotate(t * Math.PI * 2);
    round(ctx, -4.5, -3, 9, 6, 1.4, '#fff3a8');
    ctx.restore();
  },
  currypuff(ctx, t) { spray(6, t, 0, -6, 26, (x, y) => oval(ctx, x, y, 1.9, 1.5, '#e2963c')); },
  eggtart(ctx, t) {
    for (let i = 0; i < 7; i++) {
      const angle = -Math.PI * (.08 + i * .14), near = 17 + 5 * t;
      stroke(ctx, [[Math.cos(angle) * near, -4 + Math.sin(angle) * near], [Math.cos(angle) * (near + 7 * up(t)), -4 + Math.sin(angle) * (near + 7 * up(t))]], '#ffd23c', 2.2);
    }
  },
  angkukueh(ctx, t) { spray(5, t, 0, -8, 24, (x, y) => heart(ctx, x, y, 2.6, '#ff8a6d')); },
  kopikid(ctx, t) { for (const [x, late] of [[-5, 0], [3, .16], [9, .3]]) if (t > late) heart(ctx, x + 3 * Math.sin(t * 9 + x), -16 - 20 * (t - late), 3.4, '#8a5232'); },
  chicklet(ctx, t) {
    for (const [x, late] of [[-9, 0], [10, .22]]) if (t > late) {
      const [nx, ny] = [x + 3 * Math.sin(t * 8), -14 - 17 * (t - late)];
      stroke(ctx, [[nx + 2, ny], [nx + 2, ny - 7], [nx + 5.4, ny - 5]], INK, 1.7);
      oval(ctx, nx, ny, 2.4, 1.8, INK);
    }
  },
  bagfish(ctx, t) { // (out for a leap)
    ctx.save();
    ctx.translate(-13 + 26 * t, -14 - 20 * up(t));
    ctx.rotate(-1 + 2 * t);
    shape(ctx, [[-4, 0], [-10, -4], [-10, 4]], '#ff8a2e');
    oval(ctx, 0, 0, 6, 4.2, '#ff8a2e', true);
    oval(ctx, 3, -1, 1.2, 1.4, INK);
    ctx.restore();
    for (const x of [-12, 12]) drop(ctx, x, -12 - 9 * up(t), '#8fdaf0');
  },
  ondeh(ctx, t) { spray(7, t, 0, -13, 24, (x, y) => drop(ctx, x, y, '#8a4a1e')); }, // (gula melaka!)
  otterpup(ctx, t) { for (const [x, late] of [[-6, 0], [4, .14], [12, .28]]) if (t > late) heart(ctx, x + 2 * Math.sin(t * 10), -16 - 19 * (t - late), 3.6, '#ff6f8d'); },
  moonbunny(ctx, t) { spray(6, t, 2, -10, 27, (x, y, i) => star(ctx, x, y, 3.6, i % 2 ? '#ffe27a' : '#fff', false, 5, t * 4)); },
  lioncub(ctx, t) { // (what a Merlion does)
    ctx.save();
    ctx.globalAlpha *= .9;
    const far = 27 * Math.min(1, t * 2.4);
    stroke(ctx, [[6, -1], [6 + far * .5, -14, 6 + far, 7 * Math.min(1, t * 2.4)]], '#7fd2f2', 4.6 * (1 - t * .6));
    stroke(ctx, [[6, -1], [6 + far * .5, -14, 6 + far, 7 * Math.min(1, t * 2.4)]], '#dff6ff', 1.8 * (1 - t * .6));
    ctx.restore();
  },
  tinydragon(ctx, t) {
    if (t < .5) {
      const far = 30 * Math.min(1, t * 5) * (1 - t);
      shape(ctx, [[9, -3], [12 + far * .6, -12, 14 + far, -2], [12 + far * .6, 6, 9, 0]], '#ff9a3c', false);
      shape(ctx, [[9, -2.4], [11 + far * .4, -7, 11 + far * .66, -2], [11 + far * .4, 3, 9, -.6]], '#ffe27a', false);
    } else for (const [x, y, r] of [[15, -5, 4], [21, -9, 5], [27, -13, 3.6]]) oval(ctx, x + 8 * (t - .5), y - 10 * (t - .5), r, r * .85, `rgba(120, 124, 140, ${1.5 - 1.5 * t})`);
  },
};

/** The pals from the stages. */
const starCheer = (ctx, t) => spray(6, t, 0, -9, 27, (x, y, i) => star(ctx, x, y, 3.8, ['#ffdc5e', '#fff', '#ff9fb0'][i % 3], false, 5, t * 4));

function extras(ctx, id, kind, t) {
  ctx.save();
  ctx.globalAlpha *= Math.min(1, (1 - t) * 4);
  if (kind === 'cheer') (CHEERS[id] ?? starCheer)(ctx, t);
  else if (kind === 'scare') for (const way of [-1, 1]) drop(ctx, way * (13 + 8 * t), -13 - 5 * up(t), '#8fdaf0');
  else if (kind === 'eat') {
    oval(ctx, 15 - 6 * Math.min(1, t * 2), 3, 3.4 * (1 - t), 3 * (1 - t), '#e8a03c', t < .8);
    spray(4, t, 10, 4, 11, (x, y) => oval(ctx, x, y, 1, 1, '#f3c27a'));
  } else if (id === 'kopikid') spray(6, t, 2, -13, 25, (x, y) => drop(ctx, x, y, '#6b3c22')); // (it spills)
  else for (const way of [-1, 1]) drop(ctx, way * (7 + 6 * t), 1 + 15 * t * t, '#8fdaf0');
  ctx.restore();
}

/** `(x, y)`: whom it follows, and what `bird` that is; `time` in seconds, or null to stand still. `react`: what just
 *  happened, { kind: 'scare' | 'eat' | 'cheer' | 'ouch', age } (never anything that's still to come). */
export function drawBuddy(ctx, id, x, y, time, { lag = 0, bird = '', react = null } = {}) {
  const paint = Object.hasOwn(BUDDIES, id ?? '') ? BUDDIES[id] : starPal(id ?? '');
  if (!paint) return;
  const at = time ?? .4;
  const { kind, age } = react ?? {};
  const t = kind ? age / REACT_FOR[kind] : 1;
  const reacting = t >= 0 && t < 1;
  ctx.save();
  ctx.translate(x - (LONG_TAILS[bird] ?? 31), y - 11 + lag + (time === null ? 0 : Math.sin(at * 3.1) * 2.4));
  if (time !== null) ctx.rotate(Math.sin(at * 2.3) * .09);
  ctx.scale(.56, .56);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.save();
  if (reacting && time !== null) { // (hops, shivers and chews; standing still, only the face changes)
    if (kind === 'scare') ctx.translate(-9 * up(t) + 1.7 * Math.sin(age * 60) * (1 - t), -5 * up(t));
    else if (kind === 'eat') ctx.scale(1 + .09 * Math.sin(age * 27) * (1 - t), 1 - .11 * Math.sin(age * 27) * (1 - t));
    else if (kind === 'cheer') {
      ctx.translate(0, -15 * Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t * .5));
      if (id === 'angkukueh') ctx.rotate(Math.PI * 2 * Math.min(1, t * 1.3)); // (rolls right round)
      else if (id === 'currypuff') ctx.scale(1 + .34 * up(t), 1 + .34 * up(t)); // (puffs up)
      else ctx.rotate(.22 * Math.sin(t * Math.PI * 4));
    } else ctx.rotate(.24 * Math.sin(age * 15) * (1 - t));
  }
  feeling = reacting ? FEELING[kind] : '';
  paint(ctx, time === null ? 0 : Math.sin(at * (reacting ? 30 : 16)), at % 3.4 > 3.24, at);
  feeling = '';
  ctx.restore();
  if (reacting) extras(ctx, id, kind, t);
  if (id === 'tinydragon' || id === 'lioncub') { // (a rare one twinkles)
    const turn = at * 1.6 % 1;
    star(ctx, 14 - turn * 5, -15 + turn * 4, 4.2 * Math.sin(turn * Math.PI), '#fff', false, 4);
  }
  ctx.restore();
}

/** What's still in its egg: only an outline and a question mark. */
export function drawMystery(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  shape(ctx, [[-14, 5], [-13, -14, 0, -18], [13, -14, 14, 5], [11, 16, 0, 16], [-11, 16, -14, 5]], '#cdb7ee');
  for (const [px, py, r] of [[-7, -5, 2.4], [7, 8, 2.8], [5, -11, 1.8]]) oval(ctx, px, py, r, r, '#fff6ff88');
  ctx.fillStyle = INK;
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 0, 1);
  ctx.restore();
}
