// 🎨 What the places of the stages are painted with (on top of pen.mjs), and the look they share: everything far away is
// pale, so that what's in your way stands out.
import { INK, oval, round, shape, star, stroke } from './pen.mjs';
import { FLOOR, HEIGHT } from './engine.mjs';

export { INK, oval, round, shape, star, stroke };
export const PROP = '#3a2430';
export const TILE = 1920; // (a place's backdrop is this wide, and then begins again)
export const box = (ctx, x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
export function words(ctx, text, x, y, size, color, { most, weight = 850, outline = '', align = 'center', turn = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (turn) ctx.rotate(turn);
  ctx.textAlign = align;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = size / 4;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, 0, 0, most);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0, most);
  ctx.restore();
}
export function fade(ctx, x, y, w, h, ...colours) {
  const paint = ctx.createLinearGradient(0, y, 0, y + h);
  colours.forEach((color, i) => paint.addColorStop(i / (colours.length - 1), color));
  ctx.fillStyle = paint;
  ctx.fillRect(x, y, w, h);
}
/** The same numbers every time: a backdrop is painted again whenever the screen turns. */
export function dice(seed) {
  let state = seed >>> 0;
  return (low = 0, high = 1) => {
    state = Math.imul(state ^ state >>> 15, state | 1) + 0x6D2B79F5 >>> 0;
    const n = (state ^ state >>> 14) >>> 0;
    return low + (high - low) * n / 2 ** 32;
  };
}
/** Everything behind the flight, washed out, then the edge of the floor. */
export function wash(ctx, width, height, bleed, { veil = 'rgba(226,236,240,.5)', floor = '#e7a788', edge = '#aa695c' } = {}) {
  box(ctx, 0, -bleed, width, height, veil);
  box(ctx, 0, FLOOR, width, 2, edge);
  box(ctx, 0, FLOOR + 4, width, height - FLOOR - bleed - 4, floor);
}
export function floorTiles(ctx, width, from, one, two, size = 40) {
  for (let row = 0, y = from; y < HEIGHT; row++) {
    const depth = 15 + row * 7;
    for (let x = -size; x < width; x += size) box(ctx, x + row % 2 * size / 2, y, size - 1, depth - 1, (x / size + row) % 2 ? one : two);
    y += depth;
  }
}
/** A part of an obstacle: exactly as big as what you bump into, with a dark rim. */
export function block(ctx, x, y, w, h, color, radius = 3) {
  round(ctx, x, y, w, h, Math.min(radius, h / 2, w / 2), PROP, false);
  if (h > 5 && w > 5) round(ctx, x + 2.5, y + 2.5, w - 5, h - 5, Math.max(1, Math.min(radius, h / 2, w / 2) - 1.5), color, false);
}
export function eye(ctx, x, y, r = 2, color = PROP) { oval(ctx, x, y, r, r * 1.2, color); }
