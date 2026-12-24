// 💥 Ways to crash, from the shop. Only a picture on top of a crash that has already happened: what you hit, how long
// it takes and when you can go again stay the same.
import { INK, oval, round, shape, star, stroke } from './pen.mjs';

export const CRASH_TIME = 1; // seconds
const { PI, sin, cos, min, max } = Math;
const ease = t => 1 - (1 - min(1, max(0, t))) ** 3;
const pop = t => t <= 0 ? 0 : 1 + .45 * Math.exp(-t * 11) * cos(t * 30); // (lands with a wobble)
const smoke = (ctx, x, y, t) => {
  if (t <= 0 || t >= 1) return;
  ctx.save();
  ctx.globalAlpha *= 1 - t;
  for (let i = 0; i < 7; i++) oval(ctx, x + cos(i * .9) * (10 + 24 * t), y + sin(i * .9) * (8 + 17 * t), 13 - 6 * t, 11 - 5 * t, i % 2 ? '#fff' : '#e8e1ee');
  ctx.restore();
};
const words = (ctx, text, size, color) => {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
};

// Each gets { x, y } where the pigeon is, `t` in seconds (up to CRASH_TIME), `floor`, `sky` (how high things may go),
// `reach` (how far right), `label` (the height for words), `middle` (of the screen),
// and bird({ x, y, tilt, size, alpha, colour }) to draw it, by default as it always tumbles.
const CRASHES = {
  alamak(ctx, { t, bird, label, middle }) {
    bird();
    ctx.save();
    ctx.translate(middle, label - 12);
    ctx.rotate(-.16);
    const size = 1 + 1.6 * (1 - ease(t / .16));
    ctx.scale(size, size);
    ctx.globalAlpha *= min(1, t / .1);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#c8202f';
    round(ctx, -92, -27, 184, 54, 9, '#fff4e4ee');
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-84, -19.5, 168, 39);
    words(ctx, 'ALAMAK!', 34, '#c8202f');
    ctx.restore();
  },
  halo(ctx, { x, y, t, bird }) {
    bird();
    const rise = 92 * ease(t * .8);
    const at = [x + 5 * sin(t * 7), y - 12 - rise];
    for (const way of [-1, 1]) {
      ctx.save();
      ctx.globalAlpha *= .85;
      ctx.translate(at[0] - 4, at[1] - 7);
      ctx.rotate(-.5 + way * .32 + sin(t * 24) * .25);
      oval(ctx, -13, 0, 12, 5.5, '#fff', true);
      ctx.restore();
    }
    bird({ x: at[0], y: at[1], tilt: 0, alpha: .72, colour: 'ghost' });
    ctx.save();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(at[0] + 8, at[1] - 27, 12, 4, 0, 0, PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd84a';
    ctx.stroke();
    ctx.restore();
  },
  dizzy(ctx, { x, y, t, bird, floor }) {
    bird();
    const grown = min(1, t * 6);
    for (let i = 0; i < 5; i++) {
      const turn = i / 5 * PI * 2 + t * 7;
      star(ctx, x + cos(turn) * 27 * grown, min(floor - 24, y - 24) + sin(turn) * 8 * grown, (5.4 + 1.8 * sin(turn)) * grown, i % 2 ? '#ffe04f' : '#ff9ec0', true, 5, t * 3);
    }
  },
  coconut(ctx, { x, y, t, bird }) {
    const hit = .26;
    const head = [x + 7, y - 24];
    bird();
    const [cx, cy, turn] = t < hit ? [head[0], head[1] - 190 * (1 - (t / hit) ** 2), 0] :
      [head[0] + 95 * (t - hit), head[1] - 175 * (t - hit) + 430 * (t - hit) ** 2, 9 * (t - hit)];
    if (t >= hit && t < hit + .3) for (let i = 0; i < 6; i++) {
      const angle = -PI * i / 5, far = 14 + 90 * (t - hit);
      star(ctx, head[0] + cos(angle) * far, head[1] + sin(angle) * far * .7, 5, '#ffe04f', true);
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(turn);
    oval(ctx, 0, 0, 13, 12, '#7a4a2a', true);
    for (const [a, b] of [[-8, -4], [-3, 5], [6, 4]]) stroke(ctx, [[a, b], [a + 5, b - 2]], '#a8744a', 1.6);
    for (const [a, b] of [[-3, -5], [3, -5], [0, -.5]]) oval(ctx, a, b, 1.6, 1.8, INK);
    ctx.restore();
  },
  feathers(ctx, { x, y, t, bird }) {
    bird();
    for (let i = 0; i < 24; i++) {
      const angle = i * 2.4, speed = 70 + i * 37 % 80, slow = ease(t * 1.3);
      ctx.save();
      ctx.globalAlpha *= min(1, (1.1 - t) * 3);
      ctx.translate(x + cos(angle) * speed * slow + 5 * sin(t * 8 + i), y + sin(angle) * speed * .72 * slow + 50 * t * t);
      ctx.rotate(angle + 2.4 * sin(t * 5 + i));
      ctx.lineWidth = 1.2;
      oval(ctx, 0, 0, 7.6, 2.9, ['#fff', '#e9e2f2', '#ffe9c9', '#b9b7cb'][i % 4], true);
      stroke(ctx, [[-9.6, 0], [4, 0]], INK, 1);
      ctx.restore();
    }
  },
  roast(ctx, { x, y, t, bird, floor }) {
    if (t < .2) bird();
    else {
      ctx.save();
      ctx.translate(x, min(y, floor - 15));
      ctx.scale(pop(t - .2), pop(t - .2));
      oval(ctx, 0, 13, 35, 7.4, '#fffdf6', true);
      oval(ctx, 0, 11.6, 27, 4.6, '#dfe8ea');
      for (const at of [-23, -16, 18, 25]) oval(ctx, at, 11, 5.4, 3, '#79bf4e', true);
      shape(ctx, [[-22, 5], [-25, -14, -3, -16], [20, -16, 21, 3], [15, 13, -4, 12], [-20, 13, -22, 5]], '#d5803a');
      shape(ctx, [[9, 3], [12, -9, 22, -7], [29, -4, 23, 3], [17, 9, 9, 3]], '#e39a4c');
      stroke(ctx, [[25, -3], [33, -8]], INK, 6.4);
      stroke(ctx, [[25, -3], [33, -8]], '#fff6e1', 3);
      for (const [a, b] of [[33, -10.5], [35.4, -7]]) oval(ctx, a, b, 2.6, 2.6, '#fff6e1', true);
      oval(ctx, -8, -8, 7, 2.6, '#f3bb74', false, -.25);
      for (const [a, late] of [[-10, 0], [1, 2], [12, 4]]) stroke(ctx, [[a, -20], [a + 5 * sin(t * 9 + late), -26, a, -31], [a - 5 * sin(t * 9 + late), -36, a, -41]], '#ffffffcc', 2.6);
      ctx.restore();
    }
    smoke(ctx, x, y, (t - .1) / .45);
  },
  ufo(ctx, { x, y, t, bird, floor, sky }) {
    const come = ease(t / .25), away = max(0, t - .78) / .22;
    const [sx, sy] = [x + 170 * (1 - come) + 260 * away ** 2, max(sky - 16, y - 128) - 150 * away ** 2];
    const lift = ease((t - .24) / .5);
    if (t > .2 && !away) {
      ctx.save();
      ctx.globalAlpha *= .5 + .1 * sin(t * 50);
      shape(ctx, [[sx - 13, sy + 8], [sx + 13, sy + 8], [x + 36, min(floor, y + 30)], [x - 36, min(floor, y + 30)]], '#b9ffd0', false);
      ctx.restore();
    }
    if (!away) bird(t < .24 ? {} : { x: x + 3 * sin(t * 30), y: y + (sy + 12 - y) * lift, tilt: 4 * lift, size: 1 - .72 * lift });
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(.09 * sin(t * 13));
    shape(ctx, [[-15, -4], [-15, -25, 0, -25], [15, -25, 15, -4]], '#c9f3ffdd');
    oval(ctx, 0, -10, 6.6, 7, '#8fd968', true);
    for (const way of [-1, 1]) oval(ctx, way * 2.8, -11, 1.7, 2.5, INK);
    oval(ctx, 0, 0, 35, 10, '#b9a5ea', true);
    for (let i = -2; i < 3; i++) oval(ctx, i * 12, 2 - Math.abs(i), 2.7, 2.4, (Math.floor(t * 12) + i) % 2 ? '#ffe04f' : '#ff8fb0', true);
    ctx.restore();
  },
  blastoff(ctx, { x, y, t, bird, sky, reach }) {
    const go = min(1, t / .68), far = go ** .8;
    const [bx, by] = [x + reach * far, y + (sky - y) * far];
    if (go < 1) {
      for (let i = 1; i < 9; i++) {
        const back = max(0, go - i * .045) ** .8;
        ctx.save();
        ctx.globalAlpha *= .75 * (1 - i / 9);
        oval(ctx, x + reach * back, y + (sky - y) * back, 9 * (1 - back * .7), 8 * (1 - back * .7), i % 2 ? '#fff' : '#ffd7a0');
        ctx.restore();
      }
      bird({ x: bx, y: by, tilt: t * 26, size: 1 - .88 * go });
    } else {
      const shine = sin(min(1, (t - .68) / .3) * PI);
      star(ctx, x + reach, sky, 21 * shine, '#fffbe0', false, 4, .3 + t);
      star(ctx, x + reach, sky, 11 * shine, '#ffe04f', false, 4, .3 + t + PI / 4);
    }
  },
  statue(ctx, { x, y, t, bird, floor }) {
    const base = min(y, floor - 45);
    if (t < .16) { bird(); smoke(ctx, x, y, t / .5); return; }
    ctx.save();
    ctx.translate(x, base);
    ctx.scale(pop(t - .16), pop(t - .16));
    for (let i = 0; i < 10; i++) { // (light behind it)
      const angle = i / 10 * PI * 2 + t * .7;
      shape(ctx, [[0, 0], [cos(angle) * 58, sin(angle) * 58], [cos(angle + .24) * 58, sin(angle + .24) * 58]], '#ffe88a77', false);
    }
    round(ctx, -25, 18, 50, 7, 2, '#f7f1e6');
    round(ctx, -21, 25, 42, 20, 2, '#e3d8c6');
    ctx.save();
    ctx.translate(0, 35.6);
    words(ctx, 'LEGEND', 9, '#8a4b00');
    ctx.restore();
    ctx.restore();
    bird({ x, y: base, tilt: -.12, size: pop(t - .16), colour: 'gold' });
    for (const [a, b, late] of [[-24, -22, 0], [27, -13, 1.6], [16, 13, 3]]) star(ctx, x + a, base + b, 6.4 * max(0, sin(t * 9 + late)), '#fff', false, 4);
    smoke(ctx, x, y, t / .5);
  },
};
export const CRASH_IDS = Object.freeze(Object.keys(CRASHES));
export const hasCrash = id => Object.hasOwn(CRASHES, id ?? '');

/** Draws the crash `id` with its pigeon; `still`: one calm picture of it (reduced motion). */
export function drawCrash(ctx, id, { t, still = false, ...where }) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  CRASHES[id](ctx, { ...where, t: still ? { ufo: .5, blastoff: .4, coconut: .27 }[id] ?? .45 : min(CRASH_TIME, t) });
  ctx.restore();
}
