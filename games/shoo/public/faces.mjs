// 😎 Faces from the shop, over whatever bird is wearing them. `eyes`: where its eyes are ([x, y]: the owl shows two).
import { heart, INK, oval, shape, star, stroke } from './pen.mjs';

const each = draw => (ctx, eyes) => eyes.forEach(([x, y]) => draw(ctx, x, y));
const FACES = {
  rosy(ctx) {
    oval(ctx, 11, -6.5, 4.4, 3, '#ff7f9b');
    stroke(ctx, [[9, -5.6], [10, -7.8]], '#ffd3dc', 1);
    stroke(ctx, [[11.6, -5.6], [12.6, -7.8]], '#ffd3dc', 1);
  },
  sleepy: (ctx, eyes, lid) => eyes.forEach(([x, y]) => sleepyEye(ctx, x, y, lid)),
  hearteyes: each((ctx, x, y) => {
    heart(ctx, x, y + .6, 6.4, '#f23d63', true);
    oval(ctx, x - 2.6, y - 2.4, 1.4, 1.1, '#ffd0da');
  }),
  stareyes: each((ctx, x, y) => {
    oval(ctx, x, y, 6.4, 6.6, '#4a3f8f', true);
    star(ctx, x, y + .2, 5.6, '#ffe05c');
    oval(ctx, x + 2.4, y - 2.8, 1.1, 1.1, '#fff');
  }),
  specs(ctx, eyes) {
    stroke(ctx, [[eyes[0][0] - 6, -15], [-1, -17]], INK, 1.9);
    if (eyes.length > 1) stroke(ctx, [[eyes[0][0] + 6, -14.5], [eyes[1][0] - 6, -14.5]], INK, 1.9);
    for (const [x, y] of eyes) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#dff4ff55';
      ctx.fill();
      ctx.strokeStyle = '#c4482f';
      ctx.lineWidth = 2.3;
      ctx.stroke();
      ctx.restore();
    }
    if (eyes.length === 1) stroke(ctx, [[23.4, -16], [26, -16.5]], '#c4482f', 2.1);
  },
  shades(ctx, eyes) {
    stroke(ctx, [[eyes[0][0] - 5, -17], [-1, -18]], INK, 2.6);
    for (const [x, y] of eyes) {
      shape(ctx, [[x - 7.4, y - 5], [x + 7.6, y - 5], [x + 8, y + 5, x + 1, y + 5.4], [x - 7, y + 5, x - 7.4, y - 5]], '#1d2430');
      stroke(ctx, [[x - 3.6, y + 1.6], [x + .6, y - 2.8]], '#8fb6d8', 1.8);
    }
    if (eyes.length > 1) stroke(ctx, [[12, -17.5], [16, -17.5]], INK, 2.6);
  },
  eyepatch(ctx, eyes) {
    const [x, y] = eyes.at(-1);
    stroke(ctx, [[-1, -9], [x, y, 21, -23]], INK, 2);
    shape(ctx, [[x - 6.4, y - 4], [x + 6.4, y - 4.4], [x + 6.6, y + 5, x, y + 6.4], [x - 6.6, y + 5, x - 6.4, y - 4]], '#1d2430');
    stroke(ctx, [[x - 2.4, y - 1], [x + 2.4, y + 3]], '#fffdf4', 1.5);
    stroke(ctx, [[x + 2.4, y - 1], [x - 2.4, y + 3]], '#fffdf4', 1.5);
  },
  goldrim(ctx, eyes) {
    const [x, y] = eyes.at(-1);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 7.2, 0, Math.PI * 2);
    ctx.fillStyle = '#eafaff66';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = '#ffc93c';
    ctx.lineWidth = 2.3;
    ctx.stroke();
    ctx.restore();
    stroke(ctx, [[x - 4, y + 6], [x - 10, y + 13, x - 14, y + 8]], '#d99a1f', 1.6);
    stroke(ctx, [[x - 5, y - 10.6], [x + 1, y - 13, x + 6, y - 9.4]], INK, 2.2);
  },
};
const HIDDEN = new Set(['sleepy', 'hearteyes', 'stareyes']); // (not over a fright: that has to show)

export function drawFace(ctx, face, eyes, { fear = false, lid = '#9594a7' } = {}) {
  if (!Object.hasOwn(FACES, face ?? '') || fear && HIDDEN.has(face)) return;
  FACES[face](ctx, eyes, lid);
}
function sleepyEye(ctx, x, y, lid) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 9, y - 9, 18, 9.6);
  ctx.clip();
  oval(ctx, x, y, 5.8, 6.1, lid, true);
  ctx.restore();
  stroke(ctx, [[x - 5.6, y + .8], [x + 5.6, y + .8]], INK, 2.2);
}
export const FACE_IDS = Object.freeze(Object.keys(FACES));
