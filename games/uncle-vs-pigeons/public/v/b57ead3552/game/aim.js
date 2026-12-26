import { flies } from './sim.js';
/** What a finger at x, y on a w by h screen means: a place in the hall at the depth of the bird you mean (or of the nearest one on the screen). */
export function aimAt(camera, w, h, x, y, s) {
  const V = (a, b, c) => camera.position.clone().set(a, b, c), o = camera.position, d = V(x / w * 2 - 1, 1 - y / h * 2, .5).unproject(camera).sub(o).normalize(); let best = null, near = null, gap = 1e9;
  for (const p of s.pigeons) if (flies(p)) { const at = V(p.x, p.y, p.z).project(camera); if (at.z > 1) continue; const far = Math.hypot((at.x + 1) / 2 * w - x, (1 - at.y) / 2 * h - y), reach = Math.max(95, h * .24); if (far < gap) { gap = far; near = p; } if (far < reach && (!best || far < best.far)) best = { far, p }; }
  const p = best?.p ?? near; if (!p) { const t = Math.min(d.y < 0 ? (.3 - o.y) / d.y : 1e9, d.z < 0 ? (-6 - o.z) / d.z : 1e9, 30), v = o.clone().addScaledVector(d, t); return { x: v.x, y: v.y, z: v.z }; }
  const v = o.clone().addScaledVector(d, V(p.x, p.y, p.z).sub(o).dot(d)); return { x: v.x, y: v.y, z: v.z, ...(best && { id: p.id, off: { x: v.x - p.x, y: v.y - p.y, z: v.z - p.z } }) };
}
