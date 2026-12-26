// Bots press the same controls a person has. Their memory is separate from the game state.
import { HALL, FOOD, THROW, ahead, danger, flies, left, mad, meals, safe } from './sim.js';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const PEOPLE = [{ id: 'king', name: 'Makan King', kind: 'fat' }, { id: 'kope', name: 'Kope', kind: 'bandit' }, { id: 'kiasi', name: 'Kiasi', kind: 'plain' }];
/** Computer players for a party, up to seven. */
export const CREW = [...PEOPLE, { id: 'boy', name: 'Ah Boy', kind: 'plain' }, { id: 'sotong', name: 'Blur Sotong', kind: 'fat' }, { id: 'steady', name: 'Steady', kind: 'bandit' }, { id: 'chilli', name: 'Chilli Padi', kind: 'plain' }];
const NATURE = { king: { greed: 2.2, dodge: .35, react: 17, load: [3, 3] }, kope: { greed: 1.1, dodge: .62, react: 11, load: [2, 3] }, kiasi: { greed: .6, dodge: .85, react: 8, load: [1, 2] } };

export function pigeonBot(id, rand = Math.random, sharp = 0) { // sharp 0..1: rests less, dodges more
  const n = NATURE[id] ?? { greed: 1, dodge: .55, react: 13, load: [1, 3] }, more = () => n.load[0] + Math.floor(rand() * (n.load[1] - n.load[0] + 1)), m = { want: more(), score: 0, had: 0, rest: 0, goal: null, think: 0, seen: 0, decided: false, wob: rand() * 6 };
  return s => {
    const p = s.pigeons.find(q => q.id === id); if (!p || !flies(p)) { m.goal = null; m.rest = 0; return {}; }
    const out = { x: 0, y: 0, dodge: false };
    // after a meal a bird strolls about over the tables, in view of Uncle
    if (p.score > m.score) { m.score = p.score; m.want = more(); m.rest = (70 + rand() * 110) * (1 - sharp * .85); m.had = 0; m.goal = { x: rand() * 6 - 2.5, y: 1.4 + rand() * .7, z: rand() * 4 - 1.5 }; m.think = 999; }
    if (m.rest > 0 && --m.rest <= 0) m.think = 0;
    const has = p.bag.length, all = meals(s), gone = m.goal?.kind && !all.some(q => q.table === m.goal.table && q.loot === m.goal.loot);
    if (m.rest <= 0 && (--m.think <= 0 || !m.goal || gone || m.had !== has)) { m.think = 50 + rand() * 40; m.had = has;
      const nest = [...HALL.nests].sort((a, b) => dist(p, a) - dist(p, b))[0], late = left(s) < 3 + dist(p, nest) / 1.6;
      // more food while there is time and room for what this one wants; dropped food close by is taken by everybody
      const o = has < 3 && !late && all.filter(t => has < m.want || (t.loot && dist(p, t) < 2.2)).map(t => { const taken = s.pigeons.some(q => q !== p && q.bag.length < 3 && dist(q, t) < dist(p, t) && dist(q, t) < 1.6); return { t, v: FOOD[t.kind].points ** n.greed / (dist(p, t) + 2.5) * (taken ? .3 : 1) * (t.loot ? 2.2 : 1) * (m.goal?.kind && m.goal.table === t.table && m.goal.loot === t.loot ? 2.5 : 1) * (.7 + rand() * .6) }; }).sort((a, b) => b.v - a.v)[0];
      m.goal = o ? o.t : has ? { ...nest, nest: true } : { x: rand() * 6 - 3, y: 2.2, z: -2 }; }
    const g = m.goal, a = ahead(p), dx = g.x - p.x, dz = g.z - p.z, flat = Math.hypot(dx, dz), side = -(dx * a.z - dz * a.x), front = dx * a.x + dz * a.z, turn = Math.atan2(side, front);
    // too close and beside the goal: fly on and come round again
    const wide = flat < 1.5 && Math.abs(turn) > 1.1; out.x = wide ? 0 : clamp(turn * 1.8, -1, 1);
    // stay high until near, then dive in; carriers climb early
    const want = g.nest ? g.y : flat > 2.6 ? 1.9 : g.y; out.y = clamp((want - p.y) * (flat < 2.6 ? 2.2 : 1.2), -1, 1);
    out.x = clamp(out.x + Math.sin(s.tick * .05 + m.wob) * .16, -1, 1);
    const d = danger(s, p); if (d) { m.seen++; if (m.seen === 1) m.decided = rand() < n.dodge + (.98 - n.dodge) * sharp; if (m.seen > n.react * (1 - sharp * .6) && m.decided && !p.cool) out.dodge = true; } else m.seen = 0;
    return out;
  };
}
/** skill 0..1: how well Uncle leads his throws and how fast he reacts. */
export function uncleBot(skill = .5, rand = Math.random) {
  let wait = 60;
  return s => {
    if (--wait > 0 || s.uncle.wait > 0 || s.uncle.wind) return {};
    const h = HALL.hand, c = s.pigeons.filter(p => flies(p) && !safe(p)).map(p => ({ p, v: (1 + p.bag.reduce((k, f) => k + FOOD[f].points, 0) / 18) / (dist(p, h) + 1.5) * (.6 + rand() * .8) })).sort((a, b) => b.v - a.v)[0]; if (!c) return {};
    wait = (mad(s) ? 10 : 26) + (1 - skill) * 40 + rand() * 22; const p = c.p, a = ahead(p), t = dist(p, h) / THROW.speed * .25, e = (1 - skill) * 1.3 + .6, r = () => (rand() + rand() - 1) * e;
    return { throwAt: { x: p.x + a.x * p.speed * t + r(), y: p.y + p.vy * t + r() * .7, z: p.z + a.z * p.speed * t + r() } };
  };
}
