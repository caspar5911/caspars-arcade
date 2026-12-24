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
/** Somebody standing in your way with something held out: exactly the shape the engine knows as "aunty". `look`: { shirt, pants,
 *  skin, hair, apron, hat(ctx, cx, top, w, unit), chest(ctx, cx, y, w, unit), tool(ctx, part, handle, unit, time) }. */
export function stander(look) {
  return (ctx, { parts }, time) => {
    const [head, body, tool, handle, legs, stool] = parts;
    const unit = head.h / 30, cx = head.x + head.w / 2;
    if (stool) block(ctx, stool.x, stool.y, stool.w, stool.h, look.stool ?? '#bc7148', 4);
    block(ctx, legs.x, legs.y, legs.w, legs.h, look.pants ?? '#36536c', 4);
    box(ctx, cx - 1, legs.y + 6 * unit, 2, 26 * unit, PROP);
    block(ctx, body.x, body.y, body.w, body.h, look.shirt, 8);
    if (look.apron) round(ctx, cx - body.w * .27, body.y + 9 * unit, body.w * .54, 28 * unit, 4, look.apron, false);
    look.chest?.(ctx, cx, body.y, body.w, unit);
    round(ctx, head.x, head.y, head.w, head.h, 9, PROP, false);
    round(ctx, head.x + 2, head.y + 2, head.w - 4, head.h - 4, 8, look.hair ?? '#4b3240', false);
    const face = head.y + 18 * unit;
    oval(ctx, cx, face, head.w * .4, 10.5 * unit, look.skin ?? '#f9ad78');
    eye(ctx, cx - 5, face - unit, 1.7); eye(ctx, cx + 4, face - unit, 1.7);
    stroke(ctx, [[cx - 9, face - 6 * unit], [cx - 3, face - 4 * unit]], PROP, 1.8);
    stroke(ctx, [[cx + 8, face - 6 * unit], [cx + 2, face - 4 * unit]], PROP, 1.8);
    oval(ctx, cx - 1, face + 5 * unit, 3.4, 2.2 * unit, '#7a2734');
    look.hat?.(ctx, cx, head.y, head.w, unit);
    block(ctx, handle.x, handle.y, handle.w, handle.h, look.handle ?? '#d58a41', 2);
    oval(ctx, body.x + 4, handle.y + handle.h / 2 + 2 * unit, 4, 4.5 * unit, look.skin ?? '#f9ad78');
    look.tool(ctx, tool, handle, unit, time);
  };
}
/** What stands on a pole: the pole and foot of a table, under whatever is on top. */
export function trestle(ctx, pole, base, color) {
  block(ctx, pole.x, pole.y, pole.w, pole.h, color, 2);
  block(ctx, base.x, base.y, base.w, base.h, color, 4);
}
/** A pile of boxes filling a height exactly; `each(ctx, y, tall, n)` draws one. */
export function pile(y, h, about, each) {
  const rows = Math.max(1, Math.round(h / about)), tall = h / rows;
  for (let n = 0; n < rows; n++) each(y + n * tall, tall, n, rows);
}
