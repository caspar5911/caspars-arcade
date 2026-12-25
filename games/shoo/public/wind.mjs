// 🌀 Fan Wind, drawn: a big round fan (nothing to bump into), the wind it blows along the way, and how it carries you. Where
// it blows and what it does is in race.mjs.
import { INK, oval, stroke } from './pen.mjs';

const BLOWS = 560; // (the streaks, in the hall: a good deal faster than anyone flies)

/** `middle(x)`: the height of its middle there; everything else is in the hall, `distance` is what has gone by already. */
export function drawWind(ctx, wind, middle, distance, time, left, right) {
  const from = Math.max(wind.from, left + distance - 20);
  const to = Math.min(wind.to, right + distance + 20);
  const half = wind.tall / 2;
  if (from < to) {
    const edge = side => {
      for (let x = side < 0 ? from : to; side < 0 ? x < to : x > from; x -= side * 12) ctx.lineTo(x - distance, middle(x) + side * half);
      ctx.lineTo((side < 0 ? to : from) - distance, middle(side < 0 ? to : from) + side * half);
    };
    ctx.save();
    const fade = ctx.createLinearGradient(wind.from - distance, 0, wind.to - distance, 0);
    fade.addColorStop(0, 'rgba(92, 205, 255, .55)');
    fade.addColorStop(.9, 'rgba(92, 205, 255, .4)');
    fade.addColorStop(1, 'rgba(92, 205, 255, 0)');
    ctx.beginPath();
    edge(-1);
    edge(1);
    ctx.closePath();
    ctx.fillStyle = fade;
    ctx.fill();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const long = wind.to - wind.from;
    const lines = Math.round(long / 34);
    for (let i = 0; i < lines; i++) {
      const at = wind.from + (i * 34 * 7 + (time ?? 0) * BLOWS * (1 + i % 3 * .12)) % long;
      if (at < from - 60 || at > to) continue;
      const off = ((i * 5) % 7 - 3) / 3 * (half - 7);
      const end = Math.min(at + 34 + i % 3 * 12, wind.to);
      ctx.globalAlpha = Math.min(1, (at - wind.from) / 40, (wind.to - at) / 90);
      stroke(ctx, [[at - distance, middle(at) + off], [end - distance, middle(end) + off]], '#fff', 2.6);
    }
    const slide = time === null ? 0 : time * 150 % 110;
    for (let at = wind.from + 60 + slide; at < wind.to; at += 110) { // (this way)
      if (at < from || at > to) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, (at - wind.from - 50) / 50, (wind.to - at) / 90));
      const [x, y] = [at - distance, middle(at)];
      for (const back of [0, 13]) {
        const arrow = [[x - back - 8, y - 13], [x - back + 4, y], [x - back - 8, y + 13]];
        stroke(ctx, arrow, '#1c6f9e', 7);
        stroke(ctx, arrow, '#fff', 4);
      }
    }
    ctx.restore();
  }
  const x = wind.from - distance;
  if (x > left - 50 && x < right + 50) drawFan(ctx, x, middle(wind.from), time);
}

function drawFan(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(.8, 1); // (seen a little from the side)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  oval(ctx, 0, 0, 36, 36, 'rgba(226, 247, 255, .85)', true);
  ctx.save();
  ctx.rotate(time === null ? .3 : time * 17 % (Math.PI * 2));
  ctx.lineWidth = 2;
  for (let blade = 0; blade < 3; blade++) {
    ctx.rotate(Math.PI * 2 / 3);
    oval(ctx, 0, -17, 8.5, 14, '#3fa9dc', true, .45);
  }
  ctx.restore();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = 'rgba(42, 53, 67, .55)';
  for (const r of [15, 26]) oval(ctx, 0, 0, r, r, 'transparent', true);
  for (let i = 0; i < 8; i++) {
    const [dx, dy] = [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)];
    ctx.beginPath();
    ctx.moveTo(dx * 8, dy * 8);
    ctx.lineTo(dx * 36, dy * 36);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  oval(ctx, 0, 0, 7.5, 7.5, '#ff5d5d', true);
  ctx.restore();
}

/** Round someone the wind carries: `push` 0 to 1, `size` 1 for you, less for the others. */
export function drawGust(ctx, x, y, time, push, size = 1) {
  const alpha = ctx.globalAlpha;
  for (let i = 0; i < 6; i++) {
    const age = time === null ? (i % 3) / 3 : (time * 3 + i * .37) % 1;
    const at = y + (i - 2.5) * 8.5 * size;
    const front = x + (14 - age * 62) * size;
    ctx.globalAlpha = alpha * push * (1 - age) * .95;
    const line = [[front, at], [front - (16 + 26 * push) * size, at]];
    stroke(ctx, line, '#1c6f9e', 5.4 * size);
    stroke(ctx, line, '#fff', 3 * size);
  }
  ctx.globalAlpha = alpha;
}
