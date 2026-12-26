// The rules of the garden. No screen, no clock, no Math.random: the same steps give the same world, here and later on a server.
import * as D from './data.js';
import { FIELD } from './field.js';
import * as B from './bag.js';
import { kingStep, hitKing } from './boss.js';
import { think } from './bots.js';

const { DT, CLASSES, SKILLS, MOBS, STEP } = D, TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const turnTo = (from, to) => { let d = (to - from) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
/** The world's own chance: a number from 0 to 1. */
export function chance(s) { s.seed = (s.seed + 0x6D2B79F5) >>> 0; let t = s.seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const between = (s, a, b) => a + chance(s) * (b - a), whole = (s, [a, b]) => a + Math.floor(chance(s) * (b - a + 1));
export const tell = (s, e, more) => { s.events.push({ e, ...more }); };

export function newWorld({ seed = 1 } = {}) {
  const s = { t: 0, seed: seed >>> 0, next: 1, heroes: [], mobs: [], king: null, shots: [], marks: [], loot: [], events: [], gate: 0, goal: null,
    packs: FIELD.packs.map(() => ({ wait: 0 })), golden: D.GOLDEN.first, neighbours: 8, fight: null };
  FIELD.packs.forEach((p, i) => { for (let k = 0; k < p.n; k++) spawn(s, i, k < 2); });
  return s;
}

// ---- heroes
export function addHero(s, saved = {}) {
  const h = { id: s.next++, name: saved.name ?? 'Hammy', bot: !!saved.bot, cls: saved.cls ?? 'warrior', fur: saved.fur ?? 'golden', level: saved.level ?? 1, exp: saved.exp ?? 0, points: saved.points ?? 0,
    skills: [...saved.skills ?? [0, 0, 0]], power: saved.power ?? 0, tough: saved.tough ?? 0, bag: saved.bag ? structuredClone(saved.bag) : B.newBag(), dry: saved.dry ?? 0, kills: saved.kills ?? 0,
    kings: saved.kings ?? 0, kingLevel: saved.kingLevel ?? D.KING.from, first: saved.first ?? true, hp: 1, maxHp: 1, x: FIELD.camp.x + between(s, -1.5, 1.5), z: FIELD.camp.z + between(s, -1.5, 1.5), y: 0, ry: Math.PI / 2, speed: 0,
    act: null, combo: 0, comboLeft: 0, cd: [0, 0, 0], boost: 0, down: 0, rescue: 0, inside: false, safe: 0, calm: 9, want: 0, friend: false, mind: null, look: {} };
  stats(h); h.hp = h.maxHp; s.heroes.push(h); return h;
}
/** What is worth keeping of a hero, in the format of save.js. */
export const keep = h => structuredClone({ name: h.name, cls: h.cls, fur: h.fur, level: h.level, exp: h.exp, points: h.points, skills: h.skills, power: h.power, tough: h.tough, bag: h.bag, dry: h.dry, kills: h.kills, kings: h.kings, kingLevel: h.kingLevel, first: h.first });
export function stats(h) {
  const old = h.maxHp; h.maxHp = Math.round(CLASSES[h.cls].hp * D.toughness(h.level) * D.power(h.bag.armour) * (1 + D.PASSIVES.tough.each * h.tough));
  if (h.maxHp > old) h.hp += h.maxHp - old; h.hp = Math.min(h.hp, h.maxHp); h.look.weapon = h.bag.weapon.look; h.look.armour = h.bag.armour.look;
}
export const damage = h => CLASSES[h.cls].hit * D.grow(h.level) * D.power(h.bag.weapon) * (1 + D.PASSIVES.power.each * h.power) * (h.boost > 0 ? 1 + SKILLS.cry.boost : 1) * (h.friend ? D.FRIEND.hits : 1);
export const isOpen = (h, i) => h.level >= SKILLS[CLASSES[h.cls].skills[i]].at;
/** A skill with the hero's points in it. */
export const skillOf = (h, i) => { const k = CLASSES[h.cls].skills[i], a = SKILLS[k], n = h.skills[i]; return { ...a, key: k, x: a.x * (1 + STEP.x * n), cd: a.cd * (1 - STEP.cd * n), r: a.r * (1 + STEP.r * n) }; };

/** Things done in the menus. */
export function order(s, id, o) {
  const h = s.heroes.find(a => a.id === id); if (!h || !o) return false; let ok = false;
  if (o.do === 'point' && h.points > 0) {
    if ([0, 1, 2].includes(o.what) && h.skills[o.what] < STEP.max && isOpen(h, o.what)) { h.skills[o.what]++; ok = true; }
    else if ((o.what === 'power' || o.what === 'tough') && h[o.what] < STEP.max) { h[o.what]++; ok = true; }
    if (ok) h.points--;
  } else if (o.do === 'wear') ok = B.wear(h.bag, o.id); else if (o.do === 'craft') ok = !!B.craft(h.bag, o.recipe); else if (o.do === 'plus') ok = B.plus(h.bag, o.slot); else if (o.do === 'salvage') ok = !!B.salvage(h.bag, o.id);
  else if (o.do === 'friends') ok = friends(s, h);
  if (ok) stats(h); return ok;
}

export function gain(s, h, n) {
  if (h.level >= D.MAX_LEVEL) return; n = Math.max(1, Math.round(n)); h.exp += n; tell(s, 'exp', { hero: h.id, n });
  while (h.level < D.MAX_LEVEL && h.exp >= D.need(h.level)) { h.exp -= D.need(h.level); h.level++; h.points++; stats(h); h.hp = h.maxHp;
    tell(s, 'level', { hero: h.id, level: h.level, opens: CLASSES[h.cls].skills.findIndex(k => SKILLS[k].at === h.level) }); }
  if (h.level >= D.MAX_LEVEL) h.exp = 0;
}
export function hurt(s, h, n) {
  if (h.down || h.inside || h.safe > 0) return false; n = Math.max(1, Math.round(n * between(s, 0.9, 1.1) * (h.friend ? D.FRIEND.takes : 1))); h.hp -= n; h.calm = 0; tell(s, 'hurt', { hero: h.id, n });
  if (h.hp <= 0) { h.hp = 0; h.down = s.fight ? 10 : 6; h.rescue = 0; h.act = null; h.boost = 0; h.y = 0; tell(s, 'down', { hero: h.id }); if (s.fight && !s.fight.over && !h.bot) { s.fight.clovers--; tell(s, 'clover', { left: s.fight.clovers }); } } return true;
}
export const heal = (s, h, share) => { if (h.down) return; const n = Math.min(h.maxHp - h.hp, Math.round(h.maxHp * share)); if (n > 0) { h.hp += n; tell(s, 'heal', { hero: h.id, n }); } };

/** The monster the hero would hit now: the nearest, sooner one in the way he pushes. */
export function aim(s, h, reach, cx = 0, cz = 0) {
  const push = Math.hypot(cx, cz) > 0.3; let best = null, low = Infinity;
  const look = (m, r) => { const dx = m.x - h.x, dz = m.z - h.z, d = Math.hypot(dx, dz), gap = d - r; if (gap > reach) return; const v = gap + (push && d > 0 ? 1.6 * (1 - (dx * cx + dz * cz) / (d * Math.hypot(cx, cz))) : 0) - (m.flip > 0.5 ? 1.5 : 0); if (v < low) { low = v; best = m; } };
  for (const m of s.mobs) if (!m.dead && m.mode !== 'rise') look(m, MOBS[m.kind].r * m.size); if (s.king && !s.king.dead && s.king.y < 2) look(s.king, D.KING.r); return best;
}
/** Everything in a circle is hit; returns how many. */
export function blast(s, h, x, z, r, times, more = {}) {
  let n = 0; for (const m of s.mobs) if (!m.dead && m.mode !== 'rise' && Math.hypot(m.x - x, m.z - z) < r + MOBS[m.kind].r * m.size) { hit(s, h, m, times, { fromX: x, fromZ: z, ...more }); n++; }
  if (s.king && !s.king.dead && s.king.y < 2 && Math.hypot(s.king.x - x, s.king.z - z) < r + D.KING.r) { hitKing(s, h, times); n++; } return n;
}
const bonus = (s, h, i, n) => { if (n >= 5 && h.cd[i] > 0) { h.cd[i] *= 2 / 3; tell(s, 'bonus', { hero: h.id, skill: i, hits: n }); } };

function heroStep(s, h, c) {
  const C = CLASSES[h.cls]; for (let i = 0; i < 3; i++) h.cd[i] = Math.max(0, h.cd[i] - DT); h.boost = Math.max(0, h.boost - DT); h.safe = Math.max(0, h.safe - DT); h.comboLeft -= DT; h.calm += DT;
  if (h.inside) { h.speed = 0; if (c.attack && s.king) hitKing(s, h, 0.35 * DT / C.beat); return; }
  if (h.down) { downStep(s, h); return; }
  if (h.calm > 4) h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.05 * DT);
  let cx = clamp(+c.x || 0, -1, 1), cz = clamp(+c.z || 0, -1, 1); const len = Math.hypot(cx, cz); if (len > 1) { cx /= len; cz /= len; }
  if ([1, 2, 3].includes(c.skill)) { h.want = 0.25; h.wantSkill = c.skill - 1; } else h.want = Math.max(0, h.want - DT);           // a press a little too early still counts
  const free = !h.act || (h.act.name.startsWith('attack') && h.act.done);
  if (h.want > 0 && free && isOpen(h, h.wantSkill) && h.cd[h.wantSkill] <= 0) { h.want = 0; useSkill(s, h, h.wantSkill, cx, cz); }
  else if (c.attack && !h.act) {
    const t = aim(s, h, C.reach + (C.arc ? 1.3 : 0), cx, cz); h.combo = h.comboLeft > 0 ? h.combo % 3 + 1 : 1; h.comboLeft = 0.9;
    if (t) h.ry = Math.atan2(t.x - h.x, t.z - h.z); else if (len > 0.1) h.ry = Math.atan2(cx, cz);
    const quick = h.boost > 0 ? 1.4 : 1; h.act = { name: 'attack' + h.combo, t: 0, time: C.beat / quick, at: 0.1 / quick, done: false, target: t?.id ?? 0, lunge: t && C.arc ? clamp(dist(h, t) - (t.r ?? MOBS[t.kind]?.r ?? D.KING.r) - 0.9, 0, 1.6) : 0 };
    tell(s, 'swing', { hero: h.id, n: h.combo, x: h.x, z: h.z, ry: h.ry });
  }
  let vx = cx * C.speed, vz = cz * C.speed; const a = h.act;
  if (a) { a.t += DT; const attack = a.name.startsWith('attack');
    if (attack) { vx *= 0.6; vz *= 0.6; if (a.lunge && a.t <= 0.12) { vx += Math.sin(h.ry) * a.lunge / 0.12; vz += Math.cos(h.ry) * a.lunge / 0.12; } if (!a.done && a.t >= a.at) { a.done = true; strike(s, h, a); } }
    else actStep(s, h, a, cx, cz, v => { vx *= v; vz *= v; });
    if (a.t >= a.time && h.act === a) { h.act = null; h.y = 0; }
  } else if (len > 0.08) h.ry += turnTo(h.ry, Math.atan2(cx, cz)) * 0.35;
  if (a?.name !== 'leap') { h.x += vx * DT; h.z += vz * DT; } h.speed = a?.name === 'leap' ? 0 : Math.hypot(cx, cz) * C.speed; hold(s, h, 0.42);
}
function downStep(s, h) {
  const help = s.heroes.find(o => o !== h && !o.down && !o.inside && dist(o, h) < 1.7); h.rescue = clamp(h.rescue + (help ? DT / 2 : -DT), 0, 1); h.down -= DT;
  if (h.rescue >= 1) { h.down = 0; h.hp = Math.round(h.maxHp * 0.5); h.safe = 1.5; h.calm = 0; tell(s, 'up', { hero: h.id, by: help.id }); }
  else if (h.down <= 0) { h.down = 0; const p = s.fight ? { x: FIELD.ring.gate + 2.5, z: FIELD.ring.z } : FIELD.camp; h.x = p.x; h.z = p.z; h.hp = s.fight ? Math.round(h.maxHp * 0.7) : h.maxHp; h.safe = 2; tell(s, 'wake', { hero: h.id }); }
}
function strike(s, h, a) {
  const C = CLASSES[h.cls], x = h.combo === 3 ? 1.5 : 1;
  if (!C.arc) { const t = find(s, a.target), sp = 17; s.shots.push({ id: s.next++, kind: 'bolt', by: h.id, x: h.x + Math.sin(h.ry) * 0.5, y: 0.8, z: h.z + Math.cos(h.ry) * 0.5, vx: Math.sin(h.ry) * sp, vz: Math.cos(h.ry) * sp, left: (C.reach + 1.5) / sp, target: t?.id ?? 0, hops: 1, been: [], times: x }); return; }
  for (const m of s.mobs) { if (m.dead || m.mode === 'rise') continue; const d = dist(h, m), r = MOBS[m.kind].r * m.size; if (d < C.reach + r && (d < 0.8 + r || Math.abs(turnTo(h.ry, Math.atan2(m.x - h.x, m.z - h.z))) < C.arc)) hit(s, h, m, x); }
  const k = s.king; if (k && !k.dead && k.y < 2 && dist(h, k) < C.reach + D.KING.r && Math.abs(turnTo(h.ry, Math.atan2(k.x - h.x, k.z - h.z))) < C.arc) hitKing(s, h, x);
}
export const find = (s, id) => id ? s.king && s.king.id === id && !s.king.dead ? s.king : s.mobs.find(m => m.id === id && !m.dead) ?? null : null;

function useSkill(s, h, i, cx, cz) {
  const k = skillOf(h, i), t = aim(s, h, k.range ?? k.r, cx, cz); h.cd[i] = k.cd; h.comboLeft = 0; if (t && k.key !== 'cry' && k.key !== 'heal') h.ry = Math.atan2(t.x - h.x, t.z - h.z); else if (Math.hypot(cx, cz) > 0.1) h.ry = Math.atan2(cx, cz);
  const name = { fireball: 'cast', frost: 'cast', meteor: 'bigcast', taunt: 'cry', heal: 'cast' }[k.key] ?? k.key, a = h.act = { name, key: k.key, slot: i, t: 0, time: k.time, n: 0, done: false, x0: h.x, z0: h.z };
  if (k.key === 'leap') { const far = t ? clamp(dist(h, t) - 0.6, 0, k.range) : 3.5, spot = t ? crowd(s, t, k.r) : null; a.x1 = spot ? spot.x : h.x + Math.sin(h.ry) * far; a.z1 = spot ? spot.z : h.z + Math.cos(h.ry) * far; h.safe = Math.max(h.safe, k.time + 0.1); }
  if (k.key === 'meteor') { const p = t ? crowd(s, t, k.r) : { x: h.x + Math.sin(h.ry) * 5, z: h.z + Math.cos(h.ry) * 5 }; s.marks.push({ id: s.next++, kind: 'circle', bad: false, x: p.x, z: p.z, r: k.r, ry: 0, length: 0, width: 0, t: 0, time: k.delay, then: 'meteor', by: h.id, slot: i, times: k.x }); a.x1 = p.x; a.z1 = p.z; }
  if (k.key === 'fireball') { const p = t ?? { x: h.x + Math.sin(h.ry) * k.range, z: h.z + Math.cos(h.ry) * k.range }; a.x1 = p.x; a.z1 = p.z; a.target = t?.id ?? 0; }
  tell(s, 'skill', { hero: h.id, name: k.key, x: h.x, z: h.z, ry: h.ry, r: k.r });
}
/** The middle of the monsters round one of them. */
export function crowd(s, t, r) { let x = 0, z = 0, n = 0; for (const m of s.mobs) if (!m.dead && Math.hypot(m.x - t.x, m.z - t.z) < r * 0.9) { x += m.x; z += m.z; n++; } return n ? { x: x / n, z: z / n } : { x: t.x, z: t.z }; }

function actStep(s, h, a, cx, cz, slow) {
  const k = skillOf(h, a.slot);
  if (a.key === 'spin') { slow(0.95); while (a.n < k.hits && a.t >= (a.n + 0.4) * a.time / k.hits) { const n = blast(s, h, h.x, h.z, k.r, k.x); if (!a.n) bonus(s, h, a.slot, n); a.n++; } }
  else if (a.key === 'leap') { const f = Math.min(1, a.t / a.time); h.x = a.x0 + (a.x1 - a.x0) * f; h.z = a.z0 + (a.z1 - a.z0) * f; h.y = Math.sin(Math.PI * f) * 2.2;
    if (f >= 1 && !a.done) { a.done = true; h.y = 0; tell(s, 'burst', { kind: 'leap', x: h.x, z: h.z, r: k.r }); bonus(s, h, a.slot, blast(s, h, h.x, h.z, k.r, k.x, { push: 5 })); } }
  else { slow(a.key === 'cry' ? 0.8 : 0.45); if (a.done || a.t < 0.12) return; a.done = true;
    if (a.key === 'cry') { for (const o of s.heroes) if (!o.down && dist(o, h) < k.r) o.boost = k.lasts + h.skills[a.slot]; }
    else if (a.key === 'fireball') { const d = Math.max(0.5, Math.hypot(a.x1 - h.x, a.z1 - h.z)), sp = 15; s.shots.push({ id: s.next++, kind: 'fireball', by: h.id, x: h.x, y: 0.9, z: h.z, vx: (a.x1 - h.x) / d * sp, vz: (a.z1 - h.z) / d * sp, left: d / sp, target: a.target, slot: a.slot, r: k.r, times: k.x }); }
    else if (a.key === 'frost') { tell(s, 'burst', { kind: 'frost', x: h.x, z: h.z, r: k.r }); bonus(s, h, a.slot, blast(s, h, h.x, h.z, k.r, k.x, { freeze: k.freeze + 0.2 * h.skills[a.slot], push: 0 })); }
    else if (a.key === 'taunt') { blast(s, h, h.x, h.z, k.r, k.x); for (const m of s.mobs) if (!m.dead && dist(m, h) < k.r) m.mad = h.id; if (s.king) { s.king.mad = h.id; s.king.madLeft = 7; } h.safe = Math.max(h.safe, 0.6); }
    else if (a.key === 'heal') for (const o of s.heroes) if (dist(o, h) < k.r) heal(s, o, k.heals); }
}
/** Keeps somebody out of rocks and inside the field. */
function hold(s, o, r, gate = true) {
  for (const k of FIELD.rocks) { const dx = o.x - k.x, dz = o.z - k.z, d = Math.hypot(dx, dz), m = k.r + r; if (d < m) { const u = d > 0.001 ? m / d : 1; o.x = k.x + (d > 0.001 ? dx * u : m); o.z = k.z + dz * u; } }
  const R = FIELD.ring; if (gate && s.gate < 1 && o.x > R.gate - r) o.x = R.gate - r;
  if (s.fight && !s.fight.over && o.x < R.gate + r + 0.6 && o.inFight) o.x = R.gate + r + 0.6;
  o.x = clamp(o.x, FIELD.minX + r, FIELD.maxX - r); o.z = clamp(o.z, FIELD.minZ + r, FIELD.maxZ - r);
  if (o.x > R.gate) { const w = R.r + 0.8, dx = o.x - R.x, dz = o.z - R.z, d = Math.hypot(dx, dz); if (o.x > R.x - R.r + 0.8 && d > w - r) { o.x = R.x + dx / d * (w - r); o.z = R.z + dz / d * (w - r); } else if (o.x <= R.x - R.r + 0.8) o.z = clamp(o.z, R.z - 2.2, R.z + 2.2); }
}

// ---- monsters
export function spawn(s, pack, eager = false) {
  const p = FIELD.packs[pack]; let x, z, n = 0; do { const a = chance(s) * TAU, d = Math.sqrt(chance(s)) * 3.3; x = p.x + Math.cos(a) * d; z = p.z + Math.sin(a) * d; } while (n++ < 8 && (s.heroes.some(h => Math.hypot(h.x - x, h.z - z) < 2.4) || s.mobs.some(m => !m.dead && Math.hypot(m.x - x, m.z - z) < 1.1)));
  return makeMob(s, p.kind, whole(s, p.lv), x, z, { pack, eager, big: s.t > 60 && chance(s) < D.BIG.chance });
}
export function makeMob(s, kind, level, x, z, { pack = -1, eager = false, big = false } = {}) {
  const hp = Math.round(D.mobHp(kind, level) * (big ? D.BIG.hp : 1)), m = { id: s.next++, kind, level, x, z, y: 0, ry: chance(s) * TAU, hp, maxHp: hp, big, size: big ? D.BIG.size : 1, mode: 'rise', m: 0, move: 0, hop: chance(s), face: 'calm', hurt: 0, frozen: 0, flip: 0, dead: 0, pack, eager, mad: 0, cool: between(s, 0, 1), hits: {}, hx: x, hz: z, gx: x, gz: z, kx: 0, kz: 0 };
  hold(s, m, MOBS[kind].r); s.mobs.push(m); if (big) tell(s, 'big', { x, z, kind }); return m;
}
export function hit(s, h, m, times, { freeze = 0, push = 2.4, fromX = h.x, fromZ = h.z } = {}) {
  if (m.dead) return; const triple = m.flip > 0.5, crit = chance(s) < 0.1, n = Math.max(1, Math.round(damage(h) * times * between(s, 0.9, 1.1) * (crit ? 1.8 : 1) * (triple ? 3 : 1)));
  m.hp -= n; m.hurt = 1; m.hits[h.id] = (m.hits[h.id] ?? 0) + n; tell(s, 'hit', { x: m.x, y: 0.9 * m.size, z: m.z, n, crit, by: h.id, mob: m.id, triple });
  if (m.hp <= 0) return kill(s, m, h);
  if (m.kind !== 'golden') { if (!m.mad) wakeUp(s, m, h); else if (chance(s) < 0.3) m.mad = h.id; }
  if (freeze) { m.frozen = m.big ? freeze / 2 : freeze; unmark(s, m); if (m.mode === 'windup' || m.mode === 'dash' || m.mode === 'strike') set(m, 'chase'); }
  const heavy = m.big || m.kind === 'beetle', d = Math.max(0.01, Math.hypot(m.x - fromX, m.z - fromZ)); if (!heavy && !m.frozen) { m.kx = (m.x - fromX) / d * push; m.kz = (m.z - fromZ) / d * push; if (m.mode === 'windup' || m.mode === 'strike') { set(m, 'chase'); m.cool = 0.5; } }
}
function wakeUp(s, m, h) { m.mad = h.id; if (m.mode === 'idle' || m.mode === 'home') set(m, 'chase'); let n = m.kind === 'seedling' ? 99 : m.kind === 'slime' ? 2 : 0; for (const o of s.mobs) if (n > 0 && o !== m && o.pack === m.pack && m.pack >= 0 && !o.dead && !o.mad && o.mode !== 'rise') { o.mad = h.id; o.cool = between(s, 0.2, 1); set(o, 'chase'); n--; } }
const set = (m, mode) => { m.mode = mode; m.m = 0; };
const unmark = (s, m) => { if (m.mark) { s.marks = s.marks.filter(k => k.id !== m.mark); m.mark = 0; } };
function kill(s, m, last) {
  set(m, 'dead'); m.dead = 0.001; m.hp = 0; unmark(s, m); tell(s, 'pop', { x: m.x, z: m.z, kind: m.kind, big: m.big, by: last.id });
  for (const h of s.heroes) { if (!m.hits[h.id] || Math.hypot(h.x - m.x, h.z - m.z) > 22) continue; h.kills++; const over = h.level - m.level - 2;
    gain(s, h, D.mobExp(m.kind, m.level) * (m.big ? D.BIG.exp : 1) * clamp(1 - 0.22 * Math.max(0, over), 0.15, 1)); if (m.pack < 0 && m.kind === 'slime') continue;                    // the king's little ones carry nothing
    const drop = B.rollDrop(() => chance(s), { kind: m.kind, level: m.level, big: m.big, dry: h.dry }); h.dry = drop.dry;
    if (h.first && h.kills >= 5) { h.first = false; drop.item = B.rollItem(() => 0.5, 2, 1, 'weapon'); drop.item.level = 2; h.dry = 0; }                            // the first group always gives a good weapon
    give(s, h, drop, m); }
}
/** Things fall for each hero apart; bots get theirs at once. */
export function give(s, h, drop, at) {
  if (h.bot) { const { item } = B.add(h.bag, drop); if (item && B.better(item, h.bag[item.slot])) { B.wear(h.bag, item.id); stats(h); } return; }
  const fall = (kind, count, item = null) => { const a = chance(s) * TAU, v = between(s, 1.5, 3.4); s.loot.push({ id: s.next++, for: h.id, kind, count, rarity: item?.rarity ?? 0, item, x: at.x, y: 0.5, z: at.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 5, ry: chance(s) * TAU, t: 0, fly: false }); };
  for (const [k, n] of Object.entries(drop.mats)) { const heaps = Math.min(5, n); for (let i = 0; i < heaps; i++) fall(k, Math.floor(n / heaps) + (i < n % heaps ? 1 : 0)); }
  if (drop.item) fall(drop.item.slot === 'armour' ? 'armour' : CLASSES[h.cls].weapon.toLowerCase(), 1, drop.item);
}

function mobStep(s, m) {
  const M = MOBS[m.kind]; m.m += DT; m.hurt = Math.max(0, m.hurt - DT * 6); if (m.dead) { m.dead = Math.min(1, m.dead + DT / 0.32); return; }
  m.x += m.kx * DT; m.z += m.kz * DT; m.kx *= 0.86; m.kz *= 0.86;
  if (m.frozen > 0) { m.frozen = Math.max(0, m.frozen - DT); m.move = 0; m.face = 'hurt'; hold(s, m, M.r, m.pack >= 0); return; }
  if (m.mode === 'rise') { m.y = 0; if (m.m > 0.6) set(m, 'idle'); return; }
  if (m.mode === 'stun') { m.flip = Math.min(1, m.flip + DT * 5); m.face = 'dizzy'; m.move = 0; if (m.m > M.stun) { m.flip = 0; set(m, 'chase'); m.cool = 0.6; } return; }
  m.cool -= DT; let h = m.mad ? s.heroes.find(o => o.id === m.mad && !o.down && !o.inside) : null;
  if (!h && m.mode !== 'flee' && m.mode !== 'home') { const sees = m.eager ? 7 : M.sees; let low = sees; for (const o of s.heroes) if (!o.down && !o.inside) { const d = dist(o, m); if (d < low) { low = d; h = o; } } if (h) wakeUp(s, m, h); else if (m.mad) { m.mad = 0; set(m, 'home'); } }
  let tx = m.x, tz = m.z, v = 0; const home = Math.hypot(m.x - m.hx, m.z - m.hz);
  if (m.mode === 'idle') { m.face = 'calm'; if (m.cool <= 0) { m.cool = between(s, 1.5, 4); m.gx = clamp(m.hx + between(s, -2, 2), FIELD.minX, FIELD.maxX); m.gz = m.hz + between(s, -2, 2); } if (Math.hypot(m.gx - m.x, m.gz - m.z) > 0.3) { tx = m.gx; tz = m.gz; v = M.speed * 0.35; } }
  else if (m.mode === 'home') { m.mad = 0; m.face = 'calm'; tx = m.hx; tz = m.hz; v = M.speed * 1.4; m.hp = Math.min(m.maxHp, m.hp + m.maxHp * DT * 0.5); if (home < 0.6) { set(m, 'idle'); m.hits = {}; } }
  else if (m.mode === 'chase' && h) { m.face = 'angry'; const d = dist(h, m); tx = h.x; tz = h.z; if (home > 14 && m.pack >= 0) { m.mad = 0; set(m, 'home'); }
    else if (m.kind === 'beetle' ? d < 6.5 && m.cool <= 0 : d < M.r * m.size + 1.15 && m.cool <= 0 && s.mobs.filter(o => o.mad === h.id && (o.mode === 'windup' || o.mode === 'strike') && o.kind !== 'beetle').length < 3) { set(m, 'windup'); m.ry = Math.atan2(h.x - m.x, h.z - m.z);
      if (m.kind === 'beetle') { m.mark = s.next; s.marks.push({ id: s.next++, kind: 'lane', bad: true, x: m.x, z: m.z, r: 0, ry: m.ry, length: M.lane, width: 1.5 * m.size, t: 0, time: M.windup, mob: m.id }); } }
    else v = d > M.r * m.size + 0.75 ? M.speed : 0; }
  else if (m.mode === 'windup') { m.face = 'angry'; if (m.m >= M.windup) { set(m, m.kind === 'beetle' ? 'dash' : 'strike'); m.did = false; m.from = [m.x, m.z]; unmark(s, m); } }
  else if (m.mode === 'strike') { m.x += Math.sin(m.ry) * 5.5 * DT; m.z += Math.cos(m.ry) * 5.5 * DT; m.y = Math.sin(Math.min(1, m.m / 0.26) * Math.PI) * 0.5; bite(s, m, M.r * m.size + 0.5); if (m.m > 0.26) { m.y = 0; set(m, 'chase'); m.cool = between(s, 0.9, 1.7); } }
  else if (m.mode === 'dash') { m.x += Math.sin(m.ry) * M.dash * DT; m.z += Math.cos(m.ry) * M.dash * DT; m.move = 1; bite(s, m, M.r * m.size + 0.4);
    const bump = FIELD.rocks.some(k => Math.hypot(k.x - m.x, k.z - m.z) < k.r + M.r * 0.9) || m.x < FIELD.minX + 1 || m.z < FIELD.minZ + 1 || m.z > FIELD.maxZ - 1 || m.x > FIELD.ring.gate - 1;
    if (bump) { set(m, 'stun'); tell(s, 'flip', { mob: m.id, x: m.x, z: m.z }); } else if (Math.hypot(m.x - m.from[0], m.z - m.from[1]) > M.lane) { set(m, 'chase'); m.cool = between(s, 1.6, 2.6); } }
  else if (m.mode === 'flee') { m.face = 'calm'; let near = null, low = 6.5; for (const o of s.heroes) if (!o.down) { const d = dist(o, m); if (d < low) { low = d; near = o; } }
    if (near) { const a = Math.atan2(m.x - near.x, m.z - near.z); let best = a, top = -9; for (let i = -3; i <= 3; i++) { const b = a + i * 0.5, x = m.x + Math.sin(b) * 4, z = m.z + Math.cos(b) * 4, out = Math.max(0, FIELD.minX + 1 - x, x - FIELD.ring.gate + 1) + Math.max(0, FIELD.minZ + 1 - z, z - FIELD.maxZ + 1), u = Math.hypot(x - near.x, z - near.z) - out * 2 - Math.abs(i) * 0.05; if (u > top) { top = u; best = b; } } tx = m.x + Math.sin(best); tz = m.z + Math.cos(best); v = low < 4 ? M.speed : M.speed * 0.6; }
    if (m.m > M.stays) { m.dead = 1; tell(s, 'goldenGone', {}); } }
  if (v > 0) { const d = Math.hypot(tx - m.x, tz - m.z); if (d > 0.05) { m.ry += turnTo(m.ry, Math.atan2(tx - m.x, tz - m.z)) * 0.25; const hops = m.kind === 'slime' || m.kind === 'golden'; m.hop = (m.hop + DT * (hops ? 1.9 : 3) * (0.6 + 0.4 * v / M.speed)) % 1; const go = hops ? (m.hop < 0.6 ? 1.55 : 0.15) : 1; m.x += (tx - m.x) / d * Math.min(d, v * go * DT); m.z += (tz - m.z) / d * Math.min(d, v * go * DT); if (hops) m.y = m.hop < 0.6 ? Math.sin(m.hop / 0.6 * Math.PI) * 0.45 : 0; } m.move = clamp(v / M.speed, 0, 1); }
  else if (m.mode !== 'dash' && m.mode !== 'strike') { m.move = 0; m.y = 0; if (m.mode === 'chase' && h) m.ry += turnTo(m.ry, Math.atan2(h.x - m.x, h.z - m.z)) * 0.2; }
  if (m.mode !== 'dash') hold(s, m, M.r * 0.8, m.pack >= 0);
}
function bite(s, m, r) { if (m.did) return; for (const h of s.heroes) if (dist(h, m) < r + 0.3 && h.y < 0.8 && hurt(s, h, D.mobHit(m.kind, m.level) * (m.big ? D.BIG.hit : 1))) { m.did = true; if (m.kind !== 'beetle') return; } }
function apart(s) { const a = s.mobs; for (let i = 0; i < a.length; i++) { const m = a[i]; if (m.dead || m.mode === 'dash') continue; const r = MOBS[m.kind].r * m.size; for (let j = i + 1; j < a.length; j++) { const o = a[j]; if (o.dead || o.mode === 'dash') continue; const dx = o.x - m.x, dz = o.z - m.z, w = (r + MOBS[o.kind].r * o.size) * 0.95; if (Math.abs(dx) > w || Math.abs(dz) > w) continue; const d = Math.hypot(dx, dz); if (d < w && d > 0.001) { const p = (w - d) / d * 0.2; m.x -= dx * p; m.z -= dz * p; o.x += dx * p; o.z += dz * p; } } } }

// ---- shots, marks, loot
function shotStep(s, o) {
  const h = s.heroes.find(a => a.id === o.by); o.left -= DT; if (o.kind === 'jelly') { o.x += o.vx * DT; o.z += o.vz * DT; o.y += o.vy * DT; o.vy -= 22 * DT; return o.left > 0; }
  const t = find(s, o.target); if (t) { const d = Math.max(0.01, Math.hypot(t.x - o.x, t.z - o.z)), v = Math.hypot(o.vx, o.vz); o.vx = (t.x - o.x) / d * v; o.vz = (t.z - o.z) / d * v; if (o.kind === 'fireball') o.left = Math.max(o.left, 0.05); }
  o.x += o.vx * DT; o.z += o.vz * DT; if (!h) return false; let got = null;
  for (const m of s.mobs) if (!m.dead && m.mode !== 'rise' && !o.been?.includes(m.id) && Math.hypot(m.x - o.x, m.z - o.z) < MOBS[m.kind].r * m.size + 0.35) { got = m; break; } if (!got && s.king && !s.king.dead && s.king.y < 2 && !o.been?.includes(s.king.id) && dist(s.king, o) < D.KING.r) got = s.king;
  if (o.kind === 'fireball') { if (!got && o.left > 0) return true; tell(s, 'burst', { kind: 'fireball', x: o.x, z: o.z, r: o.r }); bonus(s, h, o.slot, blast(s, h, o.x, o.z, o.r, o.times, { push: 4 })); return false; }
  if (!got) return o.left > 0; if (got === s.king) hitKing(s, h, o.times); else hit(s, h, got, o.times); o.been.push(got.id); if (o.hops-- <= 0) return false;                       // the star jumps on to one more
  let next = null, low = 4; for (const m of s.mobs) if (!m.dead && m.mode !== 'rise' && !o.been.includes(m.id)) { const d = dist(m, o); if (d < low) { low = d; next = m; } } if (!next) return false; o.target = next.id; o.left = 0.5; o.times *= 0.8; return true;
}
function markStep(s, k) {
  k.t += DT; if (k.follow && k.t < k.lock) { const h = s.heroes.find(a => a.id === k.follow); if (h) { k.x += clamp(h.x - k.x, -0.3, 0.3); k.z += clamp(h.z - k.z, -0.3, 0.3); } }
  if (k.t < k.time) return true;
  if (k.then === 'meteor') { const h = s.heroes.find(a => a.id === k.by); tell(s, 'burst', { kind: 'meteor', x: k.x, z: k.z, r: k.r }); if (h) bonus(s, h, k.slot, blast(s, h, k.x, k.z, k.r, k.times, { push: 7 })); }
  else if (k.then === 'splash') { tell(s, 'burst', { kind: 'leap', x: k.x, z: k.z, r: k.r }); for (const h of s.heroes) if (Math.hypot(h.x - k.x, h.z - k.z) < k.r && h.y < 0.8) hurt(s, h, k.hit); }
  return false;
}
function lootStep(s, o) {
  o.t += DT; const h = s.heroes.find(a => a.id === o.for); if (!h) return false;
  if (o.t < 0.5) { o.x += o.vx * DT; o.z += o.vz * DT; o.vy -= 20 * DT; o.y = Math.max(0.15, o.y + o.vy * DT); return true; } if (!o.fly) o.y = 0.15;
  const d = dist(o, h), late = o.t > 45; if (!h.down && (o.fly || late || d < (o.item ? 2.2 : 5.5))) { o.fly = true; const v = 9 + o.t * 6; if (d < 0.7) { take(s, h, o); return false; } o.x += (h.x - o.x) / d * Math.min(d, v * DT); o.z += (h.z - o.z) / d * Math.min(d, v * DT); o.y = 0.5; } return true;
}
function take(s, h, o) {
  if (!o.item) { B.add(h.bag, { mats: { [o.kind]: o.count }, item: null }); tell(s, 'loot', { hero: h.id, kind: o.kind, count: o.count }); return; }
  const { item } = B.add(h.bag, { mats: {}, item: o.item }); if (item) tell(s, 'item', { hero: h.id, item, better: B.better(item, h.bag[item.slot]) });
}

// ---- the world around
const NAMES = ['Pip', 'Momo', 'Biscuit', 'Tofu', 'Nibbles', 'Pepper', 'Waffle', 'Button'];
export function addBot(s, cls, level, at, friend) {
  const used = s.heroes.map(h => h.name), free = NAMES.filter(n => !used.includes(n)), l = Math.max(1, level), look = l < 3 ? 'leaf' : l < 6 ? 'seed' : 'shell', il = l < 3 ? l : l < 6 ? 3 : 6, bag = B.newBag(), r = l < 3 ? 0 : 1;
  bag.weapon = { ...bag.weapon, look, level: il, rarity: r }; bag.armour = { ...bag.armour, look, level: il, rarity: r }; const p = l - 1, a = Math.min(5, Math.ceil(p / 2)), b = Math.min(5, p - a);
  const h = addHero(s, { name: free[Math.floor(chance(s) * free.length)] ?? 'Hammy', bot: true, cls, fur: D.FURS[Math.floor(chance(s) * D.FURS.length)], level: l, bag, first: false, power: a, tough: b }); h.friend = friend; h.x = at.x; h.z = at.z; return h;
}
function friends(s, h) {
  if (h.level < D.KING.from || s.heroes.some(o => o.friend)) return false; s.heroes = s.heroes.filter(o => !o.bot);
  for (const [i, c] of ['tank', 'healer', h.cls === 'mage' ? 'warrior' : 'mage'].entries()) addBot(s, c, h.level, { x: h.x - 2 - i, z: clamp(h.z + (i - 1) * 1.6, -14, 14) }, true); tell(s, 'friends', {}); return true;
}
function world(s) {
  const people = s.heroes.filter(h => !h.bot), top = people.reduce((a, h) => Math.max(a, h.level), 0);
  FIELD.packs.forEach((p, i) => { const k = s.packs[i], n = s.mobs.filter(m => m.pack === i && !m.dead).length; if (n > D.BACK.left) { k.wait = 0; return; } k.wait += DT; if (k.wait > D.BACK.after) { k.wait = 0; for (let j = n; j < p.n; j++) spawn(s, i, j < 2); tell(s, 'return', { pack: i }); } });
  const me = people[0]; if (!me) return;
  if (!s.fight) { s.golden -= DT; if (s.golden <= 0 && !me.down && !s.mobs.some(m => m.kind === 'golden')) { const a = chance(s) * TAU, x = clamp(me.x + Math.cos(a) * 6, FIELD.minX + 2, FIELD.ring.gate - 3), z = clamp(me.z + Math.sin(a) * 5, FIELD.minZ + 2, FIELD.maxZ - 2), g = makeMob(s, 'golden', me.level, x, z); g.mode = 'flee'; s.golden = between(s, ...D.GOLDEN.every); tell(s, 'golden', { x, z }); } }
  // two neighbours who play for themselves, so the garden is not empty
  if (!s.fight && !s.heroes.some(o => o.friend)) { const n = s.heroes.filter(h => h.bot).length; s.neighbours -= DT; if (n < 2 && s.neighbours <= 0) { s.neighbours = 20; addBot(s, n ? 'mage' : 'warrior', me.level, FIELD.camp, false); } for (const b of s.heroes) if (b.bot && b.level < me.level) { b.level = me.level; stats(b); } }
  // the way to the king
  if (top >= D.KING.from && s.gate < 1) { if (s.gate === 0) tell(s, 'gate', {}); s.gate = Math.min(1, s.gate + DT / 2); }
  const R = FIELD.ring; if (s.gate >= 1 && !s.fight) { const near = people.find(h => !h.down && h.x > R.gate - 9 && Math.abs(h.z - R.z) < 8); if (near) friends(s, near); }
  if (s.gate >= 1 && !s.fight && !s.rest && people.some(h => !h.down && h.x > R.gate + 3)) startKing(s, people);
  if (s.rest) { s.rest = Math.max(0, s.rest - DT); if (!s.rest) s.heroes = s.heroes.filter(h => !h.friend); }
  s.goal = goal(s, me);
}
function startKing(s, people) {
  const level = Math.max(...people.map(h => h.kingLevel)), n = level - D.KING.from, R = FIELD.ring, hp = Math.round(D.KING.hp * (1 + D.KING.harder * 1.6 * n) * s.heroes.length / 4);
  s.king = { id: s.next++, level, x: R.x + 1.5, z: R.z, y: 0, ry: -Math.PI / 2, hp, maxHp: hp, mode: 'enter', m: 0, act: 'win', anger: 0, swallowed: 0, dead: 0, mad: 0, madLeft: 0, split: 0, hit: D.KING.hit * (1 + D.KING.harder * n), last: '', soft: 0 };
  s.fight = { t: 0, over: false, clovers: D.KING.clovers + people.length - 1 }; for (const h of s.heroes) { h.inFight = true; if (h.x < R.gate + 1) { h.x = R.gate + 1.5 + chance(s); h.z = R.z + between(s, -1.5, 1.5); } } tell(s, 'king', { level });
}
/** The fight is over, won or lost. */
export function endKing(s, won) {
  s.fight = null; s.marks = s.marks.filter(k => !k.bad); s.mobs = s.mobs.filter(m => m.pack >= 0 || m.kind === 'golden'); for (const h of s.heroes) { h.inFight = h.inside = false; if (!won) { h.down = 0; h.hp = h.maxHp; h.x = FIELD.ring.gate - 4 + chance(s); h.z = FIELD.ring.z + between(s, -2, 2); h.safe = 2; } }
  s.rest = won ? 25 : 3; if (!won) { s.king = null; tell(s, 'kinglost', {}); }
}
function goal(s, h) {
  const R = FIELD.ring, at = p => ({ x: p.x, z: p.z }); if (s.fight) return null; const g = s.mobs.find(m => m.kind === 'golden' && !m.dead); if (g) return { kind: 'golden', text: 'Catch the Golden Slime!', ...at(g) };
  if (s.rest && h.kings) return { kind: 'craft', text: 'Make something from the crown shards', ...at(h) }; if (h.level >= D.KING.from) return { kind: 'king', text: h.kings ? 'Fight King Wobble again, he is stronger now' : 'King Wobble is waiting at the end of the path', x: R.x, z: R.z };
  const k = h.level < 3 ? 'slime' : h.level < 5 ? 'seedling' : 'beetle'; let best = null, low = 1e9; for (const p of FIELD.packs) if (p.kind === k && p.lv[0] <= h.level + 1) { const d = dist(p, h); if (d < low) { low = d; best = p; } }
  return { kind: k, text: `Fight ${{ slime: 'Slimes', seedling: 'Seedlings', beetle: 'Beetles' }[k]}: level ${h.level + 1} is next`, ...at(best) };
}

export function step(s, cmds = {}) {
  s.events = []; s.t += DT; if (s.fight) s.fight.t += DT;
  for (const h of [...s.heroes]) heroStep(s, h, (h.bot ? think(s, h) : cmds[h.id]) ?? {});
  for (const m of s.mobs) mobStep(s, m); apart(s); if (s.king) kingStep(s);
  s.shots = s.shots.filter(o => shotStep(s, o)); s.marks = s.marks.filter(k => markStep(s, k)); s.loot = s.loot.filter(o => lootStep(s, o)); s.mobs = s.mobs.filter(m => m.dead < 1); world(s);
}
