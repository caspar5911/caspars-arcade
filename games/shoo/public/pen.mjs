// ✏️ What the shop's drawings are made with.
export const INK = '#2a3543';
export const ORANGE = '#f59a2f'; // (feet and beaks)

export function oval(ctx, x, y, rx, ry, color, stroke = false, turn = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) ctx.stroke();
}
/** A closed shape from [x, y] corners and [cx, cy, x, y] curves. */
export function shape(ctx, points, color, stroke = true) {
  ctx.beginPath();
  points.forEach(([a, b, c, d], i) => i === 0 ? ctx.moveTo(a, b) : c === undefined ? ctx.lineTo(a, b) : ctx.quadraticCurveTo(a, b, c, d));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) ctx.stroke();
}
export function round(ctx, x, y, w, h, radius, color, stroke = true) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) ctx.stroke();
}
/** An open line through [x, y] corners and [cx, cy, x, y] curves. */
export function stroke(ctx, points, color, width) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([a, b, c, d], i) => i === 0 ? ctx.moveTo(a, b) : c === undefined ? ctx.lineTo(a, b) : ctx.quadraticCurveTo(a, b, c, d));
  ctx.stroke();
  ctx.restore();
}
export function star(ctx, x, y, radius, color, outline = false, points = 5, turn = 0) {
  ctx.beginPath();
  for (let n = 0; n < points * 2; n++) {
    const angle = n * Math.PI / points - Math.PI / 2 + turn;
    const r = n % 2 ? radius * (points === 4 ? .32 : .46) : radius;
    ctx.lineTo(x + r * Math.cos(angle), y + r * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) ctx.stroke();
}
export function heart(ctx, x, y, size, color, outline = false) {
  ctx.beginPath();
  ctx.moveTo(x, y + size);
  ctx.bezierCurveTo(x - size * 1.7, y - size * .2, x - size * .8, y - size * 1.4, x, y - size * .45);
  ctx.bezierCurveTo(x + size * .8, y - size * 1.4, x + size * 1.7, y - size * .2, x, y + size);
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) ctx.stroke();
}
export const RAINBOW = ['#f0616d', '#f7a34b', '#ffdc5e', '#7ccb74', '#63b5ea', '#a98be0'];
/** A beak, open so far. */
export function bill(ctx, chomp, color, { tip = 32, top = -14, low = -7, y = -10 } = {}) {
  shape(ctx, [[22, top], [tip, y], [22, low + chomp * 7]], color);
  if (!chomp) return;
  ctx.beginPath();
  ctx.moveTo(22, y + chomp * 2);
  ctx.lineTo(tip - 3, y);
  ctx.stroke();
}
