// ☕ Kopi Boost, drawn: a takeaway kopi in a plastic bag with a straw (the helmet is a cup already), and how fast it makes
// you look. The rules are in race.mjs.
import { INK, oval, shape, stroke } from './pen.mjs';

/** Like a power-up: a bubble at (x, y) (its name is added in render.mjs), with a glow. `time`: null to keep it still. */
export function drawKopi(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 0, 22, 0, 0, 40);
  glow.addColorStop(0, 'rgba(255, 232, 130, .95)');
  glow.addColorStop(1, 'rgba(255, 205, 90, 0)');
  oval(ctx, 0, 0, 40, 40, glow);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  oval(ctx, 0, 0, 25, 25, '#7fe0c3', true);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  oval(ctx, 0, 0, 21, 21, 'transparent', true);
  ctx.translate(-1, 3);
  ctx.rotate(time === null ? 0 : Math.sin(time * 3.2 + x * .01) * .1);
  ctx.scale(.82, .82);
  ctx.lineJoin = 'round';
  stroke(ctx, [[3, -9], [8, -26]], INK, 6); // (the straw)
  stroke(ctx, [[3, -9], [8, -26]], '#ff5d5d', 3.2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  shape(ctx, [[-5, -11], [-15, -2, -12, 11], [-10, 17, 0, 17], [10, 17, 12, 11], [15, -2, 5, -11]], '#fff7e6');
  ctx.beginPath(); // (kopi, with the milk not quite stirred)
  ctx.moveTo(-11.5, 1);
  ctx.quadraticCurveTo(-5, -2, 0, 1);
  ctx.quadraticCurveTo(6, 4, 11.5, 1);
  ctx.quadraticCurveTo(12.5, 6, 10.5, 11);
  ctx.quadraticCurveTo(8, 15, 0, 15);
  ctx.quadraticCurveTo(-8, 15, -10.5, 11);
  ctx.quadraticCurveTo(-12.5, 6, -11.5, 1);
  ctx.fillStyle = '#8a4b22';
  ctx.fill();
  oval(ctx, -5, 8, 2, 4.5, 'rgba(255, 255, 255, .45)', false, .25);
  shape(ctx, [[-7, -13], [0, -9, 7, -13], [6, -8], [0, -6, -6, -8]], '#e8502f'); // (the string round its neck)
  ctx.restore();
}

/** Behind someone who had one: `size` 1 for you, less for the others. */
export function drawDash(ctx, x, y, time, size = 1) {
  const still = time === null;
  const alpha = ctx.globalAlpha;
  for (let i = 0; i < 6; i++) {
    const age = still ? (i % 3) / 3 : (time * 3.4 + i * .37) % 1;
    const at = y + (i - 2.5) * 6.5 * size;
    const from = x - (20 + age * 46) * size;
    ctx.globalAlpha = alpha * (1 - age) * .95;
    const line = [[from, at], [from - (30 - i % 3 * 6) * size, at]];
    stroke(ctx, line, INK, 6.4 * size);
    stroke(ctx, line, i % 2 ? '#c9803f' : '#fff3cf', 3.6 * size);
  }
  for (let i = 0; i < 3 && !still; i++) { // (steam)
    const age = (time * 1.7 + i / 3) % 1;
    ctx.globalAlpha = alpha * (1 - age) * .5;
    oval(ctx, x - (22 + age * 60) * size, y - (4 + age * 16) * size, (4 + age * 7) * size, (3 + age * 5) * size, '#fffdf6');
  }
  ctx.globalAlpha = alpha;
}
