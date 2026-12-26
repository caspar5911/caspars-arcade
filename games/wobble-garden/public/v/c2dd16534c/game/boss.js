// King Wobble: his moves, one after the other, each with a warning on the ground first.
import * as D from './data.js';
import { FIELD } from './field.js';
import * as B from './bag.js';
import { chance, clamp, dist, turnTo, tell, hurt, damage, makeMob, give, gain, endKing } from './sim.js';

const { DT, KING } = D;
const set = (k, mode, act) => { k.mode = mode; k.m = 0; k.did = false; if (act) k.act = act; };
const able = s => s.heroes.filter(h => !h.down && !h.inside && h.inFight);
const mark = (s, more) => { const k = { id: s.next++, kind: 'circle', bad: true, x: 0, z: 0, r: 1, ry: 0, length: 0, width: 0, t: 0, time: 1, ...more }; s.marks.push(k); return k; };

export function hitKing(s, h, times) {
  const k = s.king; if (!k || k.dead || k.soft > 0) return; const crit = chance(s) < 0.1, stunned = k.mode === 'tired', n = Math.max(1, Math.round(damage(h) * times * (0.9 + chance(s) * 0.2) * (crit ? 1.8 : 1) * (stunned ? 1.5 : 1)));
  k.hp -= n; tell(s, 'hit', { x: k.x, y: 2.6, z: k.z, n, crit, by: h.id, king: true, triple: stunned }); if (k.swallowed) k.need -= n; if (!k.madLeft && chance(s) < 0.02) k.mad = h.id;
  if (k.hp <= 0) { k.hp = 0; down(s, k); }
}
function down(s, k) {
  letGo(s, k, true); k.dead = 0.001; set(k, 'die', 'die'); s.marks = s.marks.filter(m => !m.bad); for (const m of s.mobs) if (m.pack < 0 && m.kind === 'slime') { m.dead = 0.001; m.mode = 'dead'; tell(s, 'pop', { x: m.x, z: m.z, kind: m.kind, big: false, by: 0 }); }
  tell(s, 'kingdown', { level: k.level, time: s.fight.t }); s.fight.over = true;
  for (const h of s.heroes) { if (!h.inFight) continue; if (h.down) { h.down = 0; h.hp = Math.round(h.maxHp / 2); tell(s, 'up', { hero: h.id, by: 0 }); } h.kings++; h.kingLevel = Math.max(h.kingLevel, k.level + 1); gain(s, h, KING.exp); const drop = B.rollDrop(() => chance(s), { kind: 'king', level: D.MAX_LEVEL - 1, dry: h.dry }); h.dry = drop.dry; give(s, h, drop, k); }
}
function letGo(s, k, saved) {
  const h = s.heroes.find(a => a.id === k.swallowed); k.swallowed = 0; if (!h) return; h.inside = false; h.x = k.x + Math.sin(k.ry) * (KING.r + 1.2); h.z = k.z + Math.cos(k.ry) * (KING.r + 1.2); h.safe = 0; if (!saved) hurt(s, h, k.hit * 0.9); h.safe = 1.5; tell(s, 'free', { hero: h.id, saved });
}

export function kingStep(s) {
  const k = s.king, R = FIELD.ring; k.m += DT; if (k.dead) { k.dead = Math.min(1, k.dead + DT / 3); if (k.m > 6) { s.king = null; endKing(s, true); } return; }
  const heroes = able(s), angry = s.fight.t > KING.angry, haste = angry ? 1.5 : k.hp < k.maxHp / 3 ? 1.2 : 1, blow = k.hit * (angry ? 1.4 : 1); k.madLeft = Math.max(0, k.madLeft - DT); k.soft = Math.max(0, k.soft - DT);
  if (angry && !k.angry) { k.angry = true; tell(s, 'angry', {}); } k.anger = angry ? 1 : clamp(1 - k.hp / k.maxHp, 0, 0.8);
  if (s.fight.clovers <= 0 || s.heroes.filter(h => h.inFight).every(h => h.down)) { endKing(s, false); return; }
  if (k.swallowed) { const h = s.heroes.find(a => a.id === k.swallowed); if (!h) k.swallowed = 0; else { h.x = k.x; h.z = k.z; k.time -= DT; h.hp = Math.max(1, h.hp - h.maxHp * 0.035 * DT); if (k.need <= 0) { letGo(s, k, true); set(k, 'tired', 'hurt'); return; } if (k.time <= 0) { letGo(s, k, false); set(k, 'rest', 'spit'); return; } } }
  let t = heroes.find(h => h.id === k.mad) ?? null; if (!t) { let low = 1e9; for (const h of heroes) if (dist(h, k) < low) { low = dist(h, k); t = h; } k.mad = t?.id ?? 0; } if (!t && !k.swallowed) return;
  const face = (o, v = 0.12) => { if (o) k.ry += turnTo(k.ry, Math.atan2(o.x - k.x, o.z - k.z)) * v; };
  const third = k.hp < k.maxHp / 3 ? 2 : k.hp < k.maxHp * 2 / 3 ? 1 : 0;
  switch (k.mode) {
    case 'enter': k.y = Math.max(0, 9 * (1 - k.m / 0.7)); k.act = k.m < 0.7 ? 'jumpup' : 'land'; if (k.m >= 0.7 && !k.did) { k.did = true; tell(s, 'kingmove', { name: 'land' }); tell(s, 'burst', { kind: 'leap', x: k.x, z: k.z, r: 4 }); } if (k.m > 1.8) set(k, 'rest', 'idle'); break;
    case 'rest': case 'walk': { face(t); if (third > k.split && !k.swallowed) { k.split = third; k.soft = 1.2; set(k, 'split', 'split'); tell(s, 'kingmove', { name: 'split' }); break; }
      const d = t ? dist(t, k) : 0; if (t && d > KING.r + 1.2) { k.act = 'walk'; const v = KING.speed * haste * DT; k.x += (t.x - k.x) / d * v; k.z += (t.z - k.z) / d * v; } else if (k.m > 0.4) k.act = 'idle';
      if (k.m < (k.swallowed ? 2.2 : 1.5) / haste) break; choose(s, k, heroes, t, d, haste); break; }
    case 'slamup': if (k.m >= 1 / haste) { set(k, 'slam', 'slam'); tell(s, 'kingmove', { name: 'slam' }); tell(s, 'burst', { kind: 'leap', x: k.x, z: k.z, r: 4.3 }); for (const h of heroes) if (dist(h, k) < 4.3 && h.y < 0.8) hurt(s, h, blow); } break;
    case 'slam': if (k.m > 0.7) set(k, 'rest', 'idle'); break;
    case 'jump': { const m = s.marks.find(a => a.id === k.mark), f = clamp((k.m - 0.45) / 1.35, 0, 1); k.act = 'jumpup'; k.y = k.m < 0.45 ? 0 : Math.sin(Math.PI * Math.min(1, f)) * 8; if (m) { const u = k.m < 0.45 ? 0 : 0.09; k.x += (m.x - k.x) * u; k.z += (m.z - k.z) * u; if (m.t > 1.5) { k.x += (m.x - k.x) * 0.4; k.z += (m.z - k.z) * 0.4; } }
      if (k.m >= 1.8) { k.y = 0; set(k, 'land', 'land'); tell(s, 'kingmove', { name: 'land' }); tell(s, 'burst', { kind: 'leap', x: k.x, z: k.z, r: 3.4 }); for (const h of heroes) if (dist(h, k) < 3.4 && h.y < 0.8) hurt(s, h, blow * 1.1); } break; }
    case 'land': if (k.m > 0.8) set(k, 'rest', 'idle'); break;
    case 'spit': face(t, 0.05); if (k.m > 0.5 && !k.did) { k.did = true; const n = 5 + k.split * 2; for (let i = 0; i < n; i++) { const o = heroes[i % heroes.length], a = chance(s) * 6.283, u = i < heroes.length ? 0.4 : 2.6, x = clamp((o?.x ?? k.x) + Math.cos(a) * u * chance(s), R.x - R.r, R.x + R.r), z = clamp((o?.z ?? k.z) + Math.sin(a) * u * chance(s), R.z - R.r, R.z + R.r), time = 1.05 + i * 0.09; mark(s, { x, z, r: 1.35, time, then: 'splash', hit: blow * 0.55 }); s.shots.push({ id: s.next++, kind: 'jelly', by: 0, x: k.x, y: 3, z: k.z, vx: (x - k.x) / time, vz: (z - k.z) / time, vy: (11 * time * time - 3) / time, left: time }); } } if (k.m > 1.9) set(k, 'rest', 'idle'); break;
    case 'split': if (k.m > 0.8 && !k.did) { k.did = true; for (let i = 0; i < 4 + 2 * k.split; i++) { const a = i * 1.1 + chance(s), m = makeMob(s, 'slime', Math.min(8, k.level - 2), k.x + Math.cos(a) * 3.2, k.z + Math.sin(a) * 3.2, {}); m.mad = heroes[i % heroes.length]?.id ?? 0; } } if (k.m > 1.3) set(k, 'rest', 'idle'); break;
    case 'gulp': if (k.m >= 0.95) { const c = s.marks.find(a => a.id === k.mark); let got = null, low = 1e9; for (const h of heroes) { const d = dist(h, k); if (d < KING.r + 3 && Math.abs(turnTo(k.ry, Math.atan2(h.x - k.x, h.z - k.z))) < 0.55 && d < low && !(h.safe > 0)) { low = d; got = h; } } if (c) s.marks = s.marks.filter(a => a !== c); k.act = 'gulp'; if (got) { got.inside = true; got.act = null; got.y = 0; k.swallowed = got.id; k.time = 9; k.need = k.maxHp * 0.05; tell(s, 'gulp', { hero: got.id }); } set(k, 'rest'); } break;
    case 'tired': k.act = 'hurt'; if (k.m > 2.6) set(k, 'rest', 'idle'); break;
  }
  const dx = k.x - R.x, dz = k.z - R.z, d = Math.hypot(dx, dz), w = R.r - 1.6; if (d > w) { k.x = R.x + dx / d * w; k.z = R.z + dz / d * w; }
  if (k.y < 0.5 && k.mode !== 'jump') for (const h of heroes) { const a = dist(h, k), m = KING.r * 0.85; if (a < m && a > 0.01 && h.y < 0.8) { h.x = k.x + (h.x - k.x) / a * m; h.z = k.z + (h.z - k.z) / a * m; } }
}
function choose(s, k, heroes, t, d, haste) {
  const list = [['slam', d < 4 ? 4 : 0.5], ['jump', d > 4 ? 3 : 1.2], ['spit', 2.2], ['gulp', !k.swallowed && heroes.length > 1 && d < 4.6 ? 2 : 0]].filter(a => a[0] !== k.last && a[1] > 0); let u = chance(s) * list.reduce((n, a) => n + a[1], 0), pick = list[0][0]; for (const [name, w] of list) { u -= w; if (u <= 0) { pick = name; break; } }
  if (k.swallowed && pick === 'gulp') pick = 'spit'; k.last = pick; tell(s, 'kingmove', { name: pick });
  if (pick === 'slam') { set(k, 'slamup', 'slamup'); mark(s, { x: k.x, z: k.z, r: 4.3, time: 1 / haste }); }
  else if (pick === 'jump') { const o = heroes[Math.floor(chance(s) * heroes.length)] ?? t; set(k, 'jump', 'jumpup'); k.mark = mark(s, { x: o?.x ?? k.x, z: o?.z ?? k.z, r: 3.4, time: 1.8, follow: o?.id ?? 0, lock: 1.15 }).id; }
  else if (pick === 'spit') set(k, 'spit', 'spit');
  else { if (t) k.ry = Math.atan2(t.x - k.x, t.z - k.z); set(k, 'gulp', 'gulp'); k.mark = mark(s, { kind: 'cone', x: k.x, z: k.z, r: KING.r + 3, ry: k.ry, width: 1.1, time: 0.95 }).id; }
}
