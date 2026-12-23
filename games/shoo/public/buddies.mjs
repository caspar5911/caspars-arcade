// 🧸 Little friends from the shop (and out of the mystery eggs): they bob along behind you, about half your size.
// Never in the way: nothing can hit them, and they can't be mistaken for something to dodge.
import { heart, INK, oval, round, shape, star, stroke } from './pen.mjs';

/** A happy little face: two shiny eyes, a mouth, pink cheeks. */
function smile(ctx, x, y, wide = 4.6, blink = false) {
  for (const way of [-1, 1]) {
    if (blink) stroke(ctx, [[x + way * wide - 1.6, y], [x + way * wide, y + 1.4, x + way * wide + 1.6, y]], INK, 1.7);
    else {
      oval(ctx, x + way * wide, y, 1.9, 2.3, INK);
      oval(ctx, x + way * wide + .6, y - .9, .75, .75, '#fff');
    }
    oval(ctx, x + way * (wide + 3), y + 3, 1.9, 1.2, '#ff8f9c');
  }
  stroke(ctx, [[x - 1.8, y + 1.8], [x, y + 4, x + 1.8, y + 1.8]], INK, 1.6);
}
const wings = (ctx, flap, color = '#fffdf6', y = -2, far = 13) => {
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
      if (blink) stroke(ctx, [[way * 5 - 1.7, -1], [way * 5, .4, way * 5 + 1.7, -1]], INK, 1.7);
      else {
        oval(ctx, way * 5, -1.4, 2.1, 2.6, INK);
        oval(ctx, way * 5 + .6, -2.4, .8, .8, '#fff');
      }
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
    oval(ctx, swim + 4, 4, 1.4, 1.7, INK);
    oval(ctx, swim + 4.4, 3.4, .5, .5, '#fff');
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
      if (blink) stroke(ctx, [[x - 1.6, -6], [x, -4.8, x + 1.6, -6]], INK, 1.7);
      else {
        oval(ctx, x, -6, 1.9, 2.3, INK);
        oval(ctx, x + .6, -7, .75, .75, '#fff');
      }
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

const LONG_TAILS = { peacock: 47, phoenix: 45, parakeet: 40, rooster: 39, dinobird: 38 };
/** `(x, y)`: whom it follows, and what `bird` that is; `time` in seconds, or null to stand still. */
export function drawBuddy(ctx, id, x, y, time, { lag = 0, bird = '' } = {}) {
  if (!Object.hasOwn(BUDDIES, id ?? '')) return;
  const at = time ?? .4;
  ctx.save();
  ctx.translate(x - (LONG_TAILS[bird] ?? 31), y - 11 + lag + (time === null ? 0 : Math.sin(at * 3.1) * 2.4));
  if (time !== null) ctx.rotate(Math.sin(at * 2.3) * .09);
  ctx.scale(.56, .56);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  BUDDIES[id](ctx, time === null ? 0 : Math.sin(at * 16), at % 3.4 > 3.24, at);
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
