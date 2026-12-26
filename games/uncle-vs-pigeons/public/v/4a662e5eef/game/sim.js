// All rules of the game. No Three.js, no clock, no outside randomness: step(state, inputs) moves a plain-JSON state by one
// tick (60 a second), so tests, a server or another phone can run exactly the same game.
// inputs = { [pigeon id]: { x, y, pace, dodge }, uncle: { throwAt: {x,y,z} | null, id } }  (x right, y up, pace faster, all -1..1; dodge and throwAt once;
// id = the bird Uncle tapped, then he leads it properly)
export const TICKS = 60, ROUND = 90, MAD = 15, DT = 1 / TICKS;
export const HALL = {
  min: { x: -5.3, y: .3, z: -5.9 }, max: { x: 6.2, y: 3.05, z: 5.2 },
  uncle: { x: -1.07, y: 0, z: 3.68 }, hand: { x: -.75, y: 1.95, z: 3.5 },
  nests: [{ x: -3.1, y: 2.75, z: -5.9 }, { x: 4.9, y: 2.75, z: -5.9 }],
  tables: [[.22, 1.85, 'rice'], [2.19, .98, 'drumstick'], [-3.56, -.21, 'satay'], [-2.31, -2.8, 'drumstick'], [.99, 4.04, 'rice'], [3.72, -2.73, 'satay']].map(([x, z, kind]) => ({ x, y: .78, z, kind })),
};
export const FOOD = { satay: { points: 20, speed: .94 }, drumstick: { points: 30, speed: .87 }, rice: { points: 50, speed: .78 } };
/** A bird carries up to three foods; brought home together they are worth more, but each one slows it. */
export const BAG = { most: 3, times: [0, 1, 2, 3], slowest: .5 };
/** Food knocked out of a bird: how long it flies, how long it lies there, how far it scatters, and how many pieces there can be. */
export const LOOT = { land: 30, stay: 600, near: 1, far: 1.8, most: 9, y: .35 };
export const FLY = { cruise: 2.8, dive: 3.8, climb: 2.4, fast: 4, slow: 1.35, rise: 2.1, sink: 2.4, turn: 2.8, tight: 1.5, radius: .27, grab: .55, pull: 1, nest: .8, dodge: 27, safe: 20, slide: 1.15, again: 120, down: 120, guard: 90, refill: 240 };
export const THROW = { speed: 11.5, gravity: 3.5, windup: 15, wait: 44, waitMad: 32, saved: 15, bare: 5, radius: .16, stool: .5, stoolSpeed: 8, stoolWindup: 30, stoolEvery: 240, cone: .2, lead: .62 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), len = (x, y, z) => Math.hypot(x, y, z);
export const random = s => { s.rng = (s.rng + 0x6d2b79f5) | 0; let t = Math.imul(s.rng ^ s.rng >>> 15, 1 | s.rng); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const left = s => Math.max(0, ROUND - s.tick * DT), mad = s => left(s) <= MAD, worth = s => mad(s) ? 2 : 1;

export function newRound({ seed = 1, uncle: thrower = 'Uncle', pigeons = [{ id: 'p1', name: 'You', kind: 'plain' }] } = {}) {
  const s = { tick: 0, rng: seed | 0, next: 1, loot: [], over: false, uncle: { name: thrower, score: 0, hits: 0, thrown: 0, wait: 0, wind: null, stoolAt: 0 }, shots: [], foods: HALL.tables.map((t, i) => ({ table: i, kind: t.kind, back: 0 })), events: [], pigeons: [] };
  s.pigeons = pigeons.map((p, i) => { const n = HALL.nests[i % 2], row = i >> 1; return { id: p.id, name: p.name, kind: p.kind ?? 'plain', score: 0, x: n.x + (i % 2 ? -1 : 1) * row, y: 2.1, z: n.z + 1 + (row % 2) * .6, yaw: (random(s) - .5) * .7, vy: 0, speed: FLY.cruise, bank: 0, bag: [], state: 'fly', t: 0, roll: 0, side: 1, cool: 0, guard: 60 }; });
  return s;
}
// yaw 0 flies towards +z (from the stalls to Uncle); positive x input turns right as the pigeon sees it
export const ahead = p => ({ x: Math.sin(p.yaw), z: Math.cos(p.yaw) });
export const load = p => Math.max(BAG.slowest, p.bag.reduce((k, f) => k * FOOD[f].speed, 1)), room = p => p.bag.length < BAG.most;
/** What this bird's bag is worth at a nest right now. */
export const haul = (s, p) => p.bag.reduce((n, f) => n + FOOD[f].points, 0) * BAG.times[p.bag.length] * worth(s);
/** Everything that can be taken now, on tables and on the floor. */
export const meals = s => [...s.foods.filter(f => !f.back).map(f => ({ ...HALL.tables[f.table], y: HALL.tables[f.table].y + .22, table: f.table })), ...s.loot.filter(l => l.age >= LOOT.land).map(l => ({ x: l.x, y: LOOT.y, z: l.z, kind: l.kind, loot: l.id }))];
const say = (s, type, data) => s.events.push({ type, ...data });

function fly(s, p, input) {
  const x = clamp(+input?.x || 0, -1, 1), y = clamp(+input?.y || 0, -1, 1), pace = clamp(+input?.pace || 0, -1, 1), slow = load(p);
  if (p.cool > 0) p.cool--; if (p.guard > 0) p.guard--;
  if (input?.dodge && p.cool === 0 && p.state === 'fly') { p.roll = FLY.dodge; p.cool = FLY.again; p.side = Math.abs(x) > .15 ? Math.sign(x) : p.bank < 0 ? -1 : 1; say(s, 'dodge', { id: p.id, side: p.side }); }
  p.yaw -= x * FLY.turn * (1 + Math.max(0, -pace) * (FLY.tight - 1)) * DT; p.bank += (x - p.bank) * .14;
  // near the edge of the hall the bird is eased round, the way the player is already turning; never while it is bringing food to a nest
  const a = ahead(p), m = 1.4, nest = p.bag.length && near(p, HALL.nests), home = nest && nest.d < 3 && (nest.x - p.x) * a.x + (nest.z - p.z) * a.z > 0;
  const out = home ? 0 : Math.max(a.x < -.15 ? HALL.min.x + m - p.x : 0, a.x > .15 ? p.x - HALL.max.x + m : 0, a.z < -.15 ? HALL.min.z + m - p.z : 0, a.z > .15 ? p.z - HALL.max.z + m : 0) / m;
  if (out > 0) { const want = Math.atan2(.4 - p.x, -.6 - p.z); let d = want - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(x) > .25) d = -Math.sign(x); p.yaw += clamp(d * 3, -1, 1) * Math.min(1, out * 1.3) * 3.4 * DT; }
  const target = (y < 0 ? FLY.cruise - y * (FLY.dive - FLY.cruise) : FLY.cruise - y * (FLY.cruise - FLY.climb) + (pace > 0 ? pace * (FLY.fast - FLY.cruise) : pace * (FLY.cruise - FLY.slow))) * slow; p.speed += (target - p.speed) * .06;
  p.vy += ((y > 0 ? y * FLY.rise * slow : y * FLY.sink) - p.vy) * .13;
  const f = ahead(p); p.x += f.x * p.speed * DT; p.z += f.z * p.speed * DT; p.y += p.vy * DT;
  if (p.roll > 0) { p.roll--; const v = FLY.slide / (FLY.dodge * DT) * p.side; p.x -= f.z * v * DT; p.z += f.x * v * DT; }
  // a gentle pull towards food (or, with something in the bag, a nest) that is close and in front
  const goal = near(p, [...(p.bag.length ? HALL.nests : []), ...(room(p) ? meals(s) : [])]);
  if (goal && goal.d < FLY.pull && (goal.x - p.x) * f.x + (goal.z - p.z) * f.z > 0) for (const k of ['x', 'y', 'z']) p[k] += (goal[k] - p[k]) * .045;
  for (const k of ['x', 'y', 'z']) p[k] = clamp(p[k], HALL.min[k], HALL.max[k]);
}
/** One bird, one tick. Uses no randomness and only s.foods and s.loot, so a phone can run its own bird ahead of the server. */
export function moveBird(s, p, input) {
  if (p.state === 'down') { p.vy -= 6 * DT; p.y = Math.max(HALL.min.y, p.y + p.vy * DT); if (--p.t <= 0) { p.state = 'fly'; p.vy = 1; p.speed = FLY.climb; p.guard = FLY.guard; say(s, 'back', { id: p.id }); } return; }
  fly(s, p, input);
}
const near = (p, list) => list.reduce((b, g) => { const d = len(g.x - p.x, g.y - p.y, g.z - p.z); return !b || d < b.d ? { ...g, d } : b; }, null);
export const flies = p => p.state === 'fly', safe = p => p.guard > 0 || p.roll > FLY.dodge - FLY.safe;

function launch(s, wind) {
  const h = HALL.hand, stool = wind.stool, speed = stool ? THROW.stoolSpeed : THROW.speed; let to = wind.at;
  const lock = s.pigeons.find(p => p.id === wind.lock && flies(p));
  if (lock) { const t = len(lock.x - h.x, lock.y - h.y, lock.z - h.z) / speed * wind.lead, a = ahead(lock); to = { x: lock.x + a.x * lock.speed * t, y: lock.y + lock.vy * t, z: lock.z + a.z * lock.speed * t }; for (const k of ['x', 'y', 'z']) to[k] += wind.off[k]; }
  const d = Math.max(.5, len(to.x - h.x, to.y - h.y, to.z - h.z)), t = d / speed;
  s.shots.push({ id: s.next++, stool, lock: wind.lead === 1 ? wind.lock : null, x: h.x, y: h.y, z: h.z, vx: (to.x - h.x) / t, vy: (to.y - h.y) / t + THROW.gravity * t / 2, vz: (to.z - h.z) / t, age: 0, spin: 0 }); say(s, 'throw', { stool });
}
function uncle(s, input) {
  const u = s.uncle; if (u.wait > 0) u.wait--;
  if (u.wind && --u.wind.t <= 0) { launch(s, u.wind); u.wind = null; }
  const at = input?.throwAt, meant = s.pigeons.find(p => p.id === input?.id && flies(p)); if (!at || u.wind || u.wait > 0 || ![at.x, at.y, at.z].every(Number.isFinite)) return;
  // help: the pigeon closest to the line you threw along, if it is within a few degrees
  const h = HALL.hand, ax = at.x - h.x, ay = at.y - h.y, az = at.z - h.z, al = len(ax, ay, az) || 1; let lock = null, best = THROW.cone, off = { x: 0, y: 0, z: 0 };
  for (const p of s.pigeons) if (flies(p)) { const bx = p.x - h.x, by = p.y - h.y, bz = p.z - h.z, a = Math.acos(clamp((ax * bx + ay * by + az * bz) / al / (len(bx, by, bz) || 1), -1, 1)); if (a < best) { best = a; lock = p.id;
    // how far beside the bird you aimed counts on top of the help, so aiming ahead pays off; a tiny miss is forgiven
    const k = (ax * bx + ay * by + az * bz) / al / al, o = { x: ax * k - bx, y: ay * k - by, z: az * k - bz }, d = len(o.x, o.y, o.z), f = Math.max(0, 1 - .12 / (d || 1)); off = { x: o.x * f, y: o.y * f, z: o.z * f }; } }
  if (meant) { lock = meant.id; off = { x: 0, y: 0, z: 0 }; }
  const stool = mad(s) && s.tick >= u.stoolAt; if (stool) u.stoolAt = s.tick + THROW.stoolEvery;
  u.wind = { t: stool ? THROW.stoolWindup : THROW.windup, at: { x: at.x, y: at.y, z: at.z }, off, lock, stool, lead: meant ? 1 : THROW.lead }; u.wait = (mad(s) ? THROW.waitMad : THROW.wait) + (stool ? 18 : 0); u.thrown++; say(s, 'windup', { stool, lock });
}
/** Everything in the bag flies out and lands around the bird: beside the tables, not on Uncle, and where both sides can see it (the pigeon's picture ends at z 2.6). */
function spill(s, p) {
  const turn = random(s) * Math.PI * 2, n = p.bag.length;
  p.bag.forEach((kind, i) => { const way = turn + (i + random(s) * .5) / n * Math.PI * 2, far = LOOT.near + random(s) * (LOOT.far - LOOT.near), at = { x: p.x + Math.sin(way) * far, z: p.z + Math.cos(way) * far }, keep = () => { at.x = clamp(at.x, HALL.min.x + .7, HALL.max.x - .7); at.z = clamp(at.z, HALL.min.z + .9, 2.3); }; keep();
    for (let k = 0; k < 5; k++) { for (const t of [...HALL.tables, HALL.uncle]) { const dx = at.x - t.x, dz = at.z - t.z, d = Math.hypot(dx, dz); if (d < 1) { if (k > 1) at.x = t.x + (dx < 0 ? -1 : 1) * Math.sqrt(1.05 - dz * dz); else { at.x = t.x + (d ? dx / d : 1) * 1.02; at.z = t.z + (d ? dz / d : 0) * 1.02; } } } keep(); }
    s.loot.push({ id: s.next++, kind, x: at.x, z: at.z, fx: p.x, fy: p.y, fz: p.z, age: 0 }); });
  p.bag = []; while (s.loot.length > LOOT.most) s.loot.shift();
}
function shots(s, before) {
  for (const o of s.shots) {
    const ox = o.x, oy = o.y, oz = o.z; o.age++; o.vy -= THROW.gravity * DT; o.x += o.vx * DT; o.y += o.vy * DT; o.z += o.vz * DT;
    for (const p of s.pigeons) { if (!flies(p) || o.dead || o.missed?.includes(p.id)) continue; const q = before.get(p.id), r = FLY.radius + (o.stool ? THROW.stool : THROW.radius);
      // closest approach within this tick, both moving
      const ax = ox - q.x, ay = oy - q.y, az = oz - q.z, bx = o.x - p.x - ax, by = o.y - p.y - ay, bz = o.z - p.z - az, t = clamp(-(ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz || 1), 0, 1);
      if (len(ax + bx * t, ay + by * t, az + bz * t) > r) continue;
      if (safe(p)) { (o.missed ??= []).push(p.id); say(s, 'nearly', { id: p.id }); continue; }
      const n = p.bag.length, points = (n ? THROW.saved * n : THROW.bare) * worth(s); s.uncle.score += points; s.uncle.hits++; say(s, 'hit', { id: p.id, foods: n, points, stool: o.stool, x: p.x, y: p.y, z: p.z, vx: o.vx, vz: o.vz });
      spill(s, p); p.state = 'down'; p.t = FLY.down; p.vy = 1.6; p.roll = 0; p.bank = 0; if (!o.stool) o.dead = true; }
    if (o.y < .05 || o.z < HALL.min.z - .5 || o.age > 240 || Math.abs(o.x) > 9) { if (!o.dead) say(s, 'land', { x: o.x, y: Math.max(.05, o.y), z: o.z, stool: o.stool }); o.dead = true; }
  }
  s.shots = s.shots.filter(o => !o.dead);
}
export function step(s, inputs = {}) {
  s.events = []; if (s.over) return s; const wasMad = mad(s); s.tick++;
  if (!wasMad && mad(s)) say(s, 'mad', {});
  const before = new Map(s.pigeons.map(p => [p.id, { x: p.x, y: p.y, z: p.z }]));
  for (const p of s.pigeons) {
    moveBird(s, p, inputs[p.id]);
  }
  // food: the closest bird with room gets it; equal distance goes to the first in the list
  for (const o of s.foods) if (o.back && !--o.back) say(s, 'food', { table: o.table });
  for (const l of s.loot) l.age++;
  s.loot = s.loot.filter(l => l.age < LOOT.land + LOOT.stay);
  for (const t of meals(s)) { const got = s.pigeons.filter(p => flies(p) && room(p)).map(p => [len(p.x - t.x, p.y - t.y, p.z - t.z), p]).filter(([d]) => d < FLY.grab).sort((a, b) => a[0] - b[0])[0]?.[1]; if (!got) continue;
    got.bag.push(t.kind); if (t.loot) s.loot = s.loot.filter(l => l.id !== t.loot); else s.foods[t.table].back = FLY.refill; say(s, 'grab', { id: got.id, food: t.kind, foods: got.bag.length, x: t.x, y: t.y, z: t.z, loot: !!t.loot }); }
  for (const p of s.pigeons) if (p.bag.length && flies(p) && near(p, HALL.nests).d < FLY.nest) { const points = haul(s, p); p.score += points; say(s, 'score', { id: p.id, points, foods: p.bag.length, x: p.x, y: p.y, z: p.z }); p.bag = []; p.guard = Math.max(p.guard, 45); }
  uncle(s, inputs.uncle); shots(s, before);
  if (s.tick >= ROUND * TICKS) { s.over = true; say(s, 'end', {}); }
  return s;
}
/** The slipper that will pass closest to this pigeon soon: { t: seconds, d: metres, side } or null. */
export function danger(s, p) {
  let worst = null; const a = ahead(p);
  for (const o of s.shots) for (let t = .05; t < .75; t += .05) { const dx = o.x + o.vx * t - p.x - a.x * p.speed * t, dy = o.y + o.vy * t - THROW.gravity * t * t / 2 - p.y - p.vy * t, dz = o.z + o.vz * t - p.z - a.z * p.speed * t, d = len(dx, dy, dz); if (d < (o.stool ? 1 : .6) && (!worst || t < worst.t)) worst = { t, d, side: Math.sign((o.x - p.x) * -a.z + (o.z - p.z) * a.x) || 1, from: o.x - p.x }; }
  return worst;
}
export const ranking = s => [{ id: 'uncle', name: s.uncle.name ?? 'Uncle', score: s.uncle.score }, ...s.pigeons.map(p => ({ id: p.id, name: p.name, score: p.score }))].sort((a, b) => b.score - a.score);
