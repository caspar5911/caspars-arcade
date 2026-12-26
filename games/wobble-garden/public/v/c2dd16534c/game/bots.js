// How a computer hamster plays: friends, neighbours, and the players in our own tests. h.mind.skill 0..1 = how well.
import * as D from './data.js';
import { FIELD } from './field.js';
import * as B from './bag.js';
import { chance, clamp, dist, aim, isOpen, skillOf, order, turnTo } from './sim.js';

const { CLASSES, MOBS, DT } = D;
const go = (h, x, z, stop = 0.3) => { const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz); return d < stop ? { x: 0, z: 0 } : { x: dx / d, z: dz / d }; };

/** Is there a warning where he stands? Then the shortest way out. */
function danger(s, h, m) {
  let out = null; const seen = m.seen ??= {}, add = (x, z) => { out ??= { x: 0, z: 0 }; out.x += x; out.z += z; };
  for (const k of s.marks) { if (!k.bad) continue; const quick = 0.55 - 0.35 * m.skill; seen[k.id] ??= chance(s) < 0.3 + 0.68 * m.skill ? s.t + quick * (0.7 + 0.6 * chance(s)) : 1e9; if (s.t < seen[k.id]) continue; const dx = h.x - k.x, dz = h.z - k.z, d = Math.hypot(dx, dz) || 0.01;
    if (k.kind === 'circle' && d < k.r + 0.7) add(dx / d, dz / d); else if (k.kind === 'lane') { const along = dx * Math.sin(k.ry) + dz * Math.cos(k.ry), side = dx * Math.cos(k.ry) - dz * Math.sin(k.ry); if (along > -1 && along < k.length + 1 && Math.abs(side) < k.width / 2 + 0.9) { const u = side >= 0 ? 1 : -1; add(Math.cos(k.ry) * u, -Math.sin(k.ry) * u); } } else if (k.kind === 'cone' && d < k.r + 0.5) { const a = turnTo(k.ry, Math.atan2(dx, dz)); if (Math.abs(a) < 0.85) { const u = a >= 0 ? 1 : -1; add(Math.cos(k.ry) * u, -Math.sin(k.ry) * u); } } }
  if (Object.keys(seen).length > 60) m.seen = {}; if (!out) return null; const n = Math.hypot(out.x, out.z) || 1; return { x: out.x / n, z: out.z / n };
}
function grow(s, h, m) {
  while (h.points > 0) { const opts = [0, 1, 2, 'power', 'tough'].filter(w => typeof w === 'number' ? isOpen(h, w) && h.skills[w] < D.STEP.max : h[w] < D.STEP.max); if (!opts.length || !order(s, h.id, { do: 'point', what: opts[Math.floor(chance(s) * opts.length)] })) break; }
  for (const slot of ['weapon', 'armour']) { const b = B.best(h.bag, slot); if (b) order(s, h.id, { do: 'wear', id: b.id }); const r = D.RECIPES.filter(a => a.slot === slot && a.level <= h.level + 1 && B.canCraft(h.bag, a) && D.power({ ...a, plus: 0 }) > D.power(h.bag[slot]) * 1.05).pop(); if (r) order(s, h.id, { do: 'craft', recipe: r.id }); else if (h.bag[slot].level >= Math.min(6, h.level - 1) && B.canPlus(h.bag, slot)) order(s, h.id, { do: 'plus', slot }); }
}
export function think(s, h) {
  const m = h.mind ??= { skill: h.friend ? 0.72 : 0.6, pack: -1, next: 0, side: chance(s) < 0.5 ? -1 : 1 }, C = CLASSES[h.cls], c = { x: 0, z: 0, attack: false, skill: 0 }; if (h.down) return c; if (h.inside) { c.attack = true; return c; }
  if (!h.friend && s.t >= m.next) { m.next = s.t + 3; grow(s, h, m); if (chance(s) < 0.1) m.side *= -1; }
  const flee = danger(s, h, m); if (flee) { Object.assign(c, flee); c.attack = true; return c; }
  const hurtFriend = s.heroes.find(o => o !== h && o.down && !o.inside && dist(o, h) < (h.friend ? 14 : 6)), helps = hurtFriend && (h.cls === 'healer' || !s.heroes.some(o => o !== h && o !== hurtFriend && !o.down && o.bot && dist(o, hurtFriend) < dist(h, hurtFriend))); if (helps) { Object.assign(c, go(h, hurtFriend.x, hurtFriend.z, 1.1)); c.attack = true; return c; }
  let t = aim(s, h, h.friend || s.fight ? 14 : 6);
  if (s.fight && h.inFight && s.king && !s.king.dead && (!t || h.cls === 'tank' || (t !== s.king && dist(t, h) > 4))) t = s.king;
  if (!t) { // on the way to somewhere
    if (h.friend) { const me = s.heroes.find(o => !o.bot && !o.down); if (me) Object.assign(c, go(h, me.x - 1.6, me.z + (h.id % 3 - 1) * 1.5, 0.8)); return c; }
    if (!h.bot && s.gate >= 1 && h.level >= (m.kingFrom ?? D.KING.from) && !s.rest) { Object.assign(c, go(h, FIELD.ring.gate + 4, FIELD.ring.z)); return round(h, c, m); }
    const gold = s.mobs.find(o => o.kind === 'golden' && !o.dead && dist(o, h) < 16); if (gold) { Object.assign(c, go(h, gold.x, gold.z)); return round(h, c, m); }
    const alive = i => s.mobs.filter(o => o.pack === i && !o.dead).length, fits = FIELD.packs.map((p, i) => ({ p, i })).filter(({ p, i }) => p.lv[0] <= h.level + (m.skill > 0.5 ? 0 : -1) + 0.01 && p.lv[1] >= Math.min(h.level - 2, 5) && alive(i) > 0);
    if (!fits.length) { Object.assign(c, go(h, FIELD.packs[0].x, FIELD.packs[0].z, 2)); return c; } let best = null, low = 1e9; for (const { p, i } of fits) { const v = dist(p, h) - 1.5 * p.lv[0] - (i === m.pack ? 3 : 0) + (h.bot && s.heroes.some(o => !o.bot && dist(o, p) < 7) ? 9 : 0); if (v < low) { low = v; best = { p, i }; } } m.pack = best.i; Object.assign(c, go(h, best.p.x, best.p.z, 1)); return round(h, c, m);
  }
  const king = t === s.king, r = king ? D.KING.r : MOBS[t.kind].r * t.size, d = dist(t, h) - r, far = C.arc ? C.reach * 0.55 : C.reach * 0.72; c.attack = d < C.reach + (C.arc ? 1.2 : 0);
  if (d > far) Object.assign(c, go(h, t.x, t.z)); else if (!C.arc && d < 2.6) { const a = go(h, t.x, t.z, 0); c.x = -a.x; c.z = -a.z; if (Math.abs(h.x) > 28 || Math.abs(h.z) > 12) { c.x = -a.z * m.side; c.z = a.x * m.side; } }
  else if (chance(s) < 0.5) { const a = go(h, t.x, t.z, 0); c.x = -a.z * m.side * 0.5; c.z = a.x * m.side * 0.5; }
  if (chance(s) < DT * (2 + 5 * m.skill)) for (const i of [2, 0, 1]) { if (!isOpen(h, i) || h.cd[i] > 0) continue; const k = skillOf(h, i), near = (o, w) => s.mobs.filter(a => !a.dead && Math.hypot(a.x - o.x, a.z - o.z) < w).length;
    const good = k.key === 'heal' ? s.heroes.some(o => !o.down && o.hp < o.maxHp * 0.7 && dist(o, h) < k.r) : k.key === 'taunt' ? king && s.king.mad !== h.id : k.key === 'cry' ? c.attack && (king || near(h, 5) >= 3) : k.key === 'spin' || k.key === 'frost' ? (king && d < k.r) || near(h, k.r + 0.3) >= 2 : (king && d < (k.range ?? 6)) || (d < (k.range ?? 6) && near(t, k.r) >= (t.big ? 1 : 2)); if (good) { c.skill = i + 1; break; } }
  return round(h, c, m);
}
/** Round a rock in the way. */
function round(h, c, m) { for (const k of FIELD.rocks) { const dx = k.x - h.x, dz = k.z - h.z, d = Math.hypot(dx, dz); if (d < k.r + 1.1 && (dx * c.x + dz * c.z) / d > 0.5) { const u = dx * c.z - dz * c.x > 0 ? 1 : -1, v = { x: c.x * 0.3 - dz / d * u * -1, z: c.z * 0.3 + dx / d * u * -1 }, n = Math.hypot(v.x, v.z) || 1; c.x = v.x / n; c.z = v.z / n; } } return c; }
