// Turns a person's one-thumb stick into flying: left/right turns, up is faster, down brakes and turns tightly. Height is looked after here.
import { HALL, FOOD, ahead, flies } from './sim.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Where this bird most likely wants to go: { x, y, z, d, turn } (turn > 0 is to the right), nearest in front first. */
export function goalOf(s, p) {
  const a = ahead(p), list = p.food ? HALL.nests : s.foods.filter(f => !f.back).map(f => ({ ...HALL.tables[f.table], y: HALL.tables[f.table].y + .22, table: f.table })); let best = null;
  for (const q of list) { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), turn = Math.atan2(-(dx * a.z - dz * a.x), dx * a.x + dz * a.z), cost = d + Math.abs(turn) * 1.9; if (!best || cost < best.cost) best = { x: q.x, y: q.y, z: q.z, table: q.table, d, turn, cost }; }
  return best;
}
export function assist(s, id, stick) {
  const p = s.pigeons.find(q => q.id === id); if (!p || !flies(p)) return {}; const g = goalOf(s, p), front = g && Math.abs(g.turn) < 1.1; let x = stick.x, want = 1.75;
  const pace = Math.abs(stick.y) < .3 ? 0 : Math.sign(stick.y) * (Math.abs(stick.y) - .3) / .7;
  if (g && front) { const reach = p.food ? 4.6 : 2.7, k = clamp((reach - g.d) / (reach - .6), 0, 1); want += (g.y - want) * Math.min(1, k * 1.7);
    // close to it and not steering away: the bird helps to line up
    if (g.d < 3 && Math.abs(g.turn) < .8 && x * g.turn > -.12) x += clamp(g.turn * 2.4, -1, 1) * (1 - Math.abs(x) * .6); }
  return { x: clamp(x, -1, 1), y: clamp((want - p.y) * 1.9, -1, 1), pace, dodge: stick.dodge };
}
/** Uncle's last tap ({ id } or a place, with its age): thrown as soon as he is ready, forgotten after .4 s. Returns [input, tap still waiting]. */
export function tap(s, want) {
  if (!want) return [{}, null]; if (s.uncle.wait || s.uncle.wind) return [{}, ++want.age > 24 ? null : want];
  const p = want.id && s.pigeons.find(q => q.id === want.id && flies(q)); return [{ throwAt: p ? { x: p.x, y: p.y, z: p.z } : { x: want.x, y: want.y, z: want.z }, id: p?.id }, null];
}
