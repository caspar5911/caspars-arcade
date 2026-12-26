// Turns a person's one-thumb stick into flying: the bird goes where the stick points. Height is looked after here.
import { HALL, ahead, flies, meals, room } from './sim.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Where this bird most likely wants to go: { x, y, z, d, turn, nest } (turn > 0 is to the right), nearest in the direction `way` first.
 * With food in the bag and room for more that is a nest or more food, and the direction decides more than the distance. */
export function goalOf(s, p, way = p.yaw) {
  const a = ahead({ yaw: way }), has = p.bag.length, list = [...(has ? HALL.nests.map(n => ({ ...n, nest: true })) : []), ...(room(p) ? meals(s) : [])]; let best = null;
  for (const q of list) { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), turn = Math.atan2(-(dx * a.z - dz * a.x), dx * a.x + dz * a.z), cost = has ? Math.min(d, 5) * .5 + d * .02 + Math.abs(turn) * 8 : d + Math.abs(turn) * 1.9; if (!best || cost < best.cost) best = { ...q, d, turn, cost }; }
  return best;
}
const wrap = v => Math.atan2(Math.sin(v), Math.cos(v));
/** The stick is a direction on the screen, and the camera always looks from Uncle's side to the stalls: right is +x, up is -z. */
export function assist(s, id, stick) {
  const p = s.pigeons.find(q => q.id === id); if (!p || !flies(p)) return {}; const push = Math.min(1, Math.hypot(stick.x, stick.y)), g = push > .18 ? goalOf(s, p, Math.atan2(stick.x, -stick.y)) : goalOf(s, p), a = ahead(p), home = g?.nest && g.d < 3; let dx = stick.x, dz = -stick.y, x = 0, pace = -.55, want = 1.75;
  if (push > .18) {
    // pushing against the edge of the hall turns bit by bit into flying along it
    let slow = 0, corner = false; if (!home) { const room = (v, lo, hi, d) => clamp((d > 0 ? hi - v : v - lo) / 1.1 - .35, 0, 1), rx = room(p.x, HALL.min.x, HALL.max.x, dx), rz = room(p.z, HALL.min.z, HALL.max.z, dz), lx = Math.abs(dx) * (1 - rx), lz = Math.abs(dz) * (1 - rz), mid = (v, lo, hi, d) => v > hi - 1.5 ? -1 : v < lo + 1.5 ? 1 : d < 0 ? -1 : 1;
      const wall = (v, lo, hi, d) => (d > .25 && hi - v < 2) || (d < -.25 && v - lo < 2); corner = wall(p.x, HALL.min.x, HALL.max.x, dx) && wall(p.z, HALL.min.z, HALL.max.z, dz); dx *= rx; dz *= rz; if (lx > Math.abs(dz)) { dz = mid(p.z, HALL.min.z, HALL.max.z, a.z) * lx; slow = lx; } if (lz > Math.abs(dx)) { dx = mid(p.x, HALL.min.x, HALL.max.x, a.x) * lz; slow = Math.max(slow, lz); } }
    // (and pushing into a corner into circling there)
    let to = Math.atan2(dx, dz); if (g && g.d < 2.6) { const there = Math.atan2(g.x - p.x, g.z - p.z), off = wrap(there - to); if (Math.abs(off) < .75) to += off * .85; } // roughly towards it is good enough
    const d = wrap(to - p.yaw); x = corner ? .7 : clamp(-d * 2.6, -1, 1); pace = Math.abs(d) > 1 ? -1 : (-.55 + .85 * (push - .18) / .82) * (1 - slow) - .7 * slow;
  } else if (g && g.d < 2.6 && Math.abs(g.turn) < .9) x = clamp(g.turn * 2.4, -1, 1);
  if (g) { const near = push > .18 ? Math.abs(wrap(Math.atan2(g.x - p.x, g.z - p.z) - Math.atan2(dx, dz))) < 1.1 : Math.abs(g.turn) < 1.1; if (near) { const reach = g.nest ? 4.6 : 2.7, k = clamp((reach - g.d) / (reach - .6), 0, 1); want += (g.y - want) * Math.min(1, k * 1.7); } }
  return { x, y: clamp((want - p.y) * 1.9, -1, 1), pace, dodge: stick.dodge };
}
/** Uncle's last tap ({ id } or a place, with its age): thrown as soon as he is ready, forgotten after .4 s. Returns [input, tap still waiting]. */
export function tap(s, want) {
  if (!want) return [{}, null]; if (s.uncle.wait || s.uncle.wind) return [{}, ++want.age > 24 ? null : want];
  const p = want.id && s.pigeons.find(q => q.id === want.id && flies(q)); return [{ throwAt: p ? { x: p.x, y: p.y, z: p.z } : { x: want.x, y: want.y, z: want.z }, id: p?.id }, null];
}
