export const STEP = 1 / 60;
export const CORE = 0.128;
export const FIRE_TICKS = 29;
export const SPEED = 2.65;
export const DANGER_MARGIN = 0.17;
const TAU = 2 * Math.PI;
const MAX_PLANETS = 48;
const MAX_ENEMIES = 32;
const FRICTION = 0.50;
const RESTITUTION = 0.90;
const BOSS_TICK = 90 * 60;
const END_TICK = 120 * 60;

export const UPGRADES = [
  { name: 'Split rinse', detail: 'Hits split planets into two moons.' },
  { name: 'Moon cycle', detail: 'Give every planet another orbiting moon.' },
  { name: 'Black wash', detail: 'Every fifth shot pulls matter inward. Stack for stronger pull.' },
  { name: 'Static cling', detail: 'Nearby planets zap parasites between them.' },
  { name: 'Heavy load', detail: 'Make planets bigger, heavier and harder to slow.' },
  { name: 'Spin lock', detail: 'Let planets ride the wall before they rebound.' },
];

const kinds = {
  blob: { radius: 0.126, hp: 1, speed: 0.091, latch: 0.45 },
  zigzag: { radius: 0.103, hp: 1, speed: 0.151, latch: 0.3 },
  shield: { radius: 0.145, hp: 1, speed: 0.087, latch: 0.45 },
  clinger: { radius: 0.112, hp: 1, speed: 0.117, latch: 2.5 },
  boss: { radius: 0.22, hp: 9, speed: 0, latch: 0 },
};

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const mix = (from, to, amount) => from + (to - from) * amount;

export function createRun({ auto = false, seed = 381337 } = {}) {
  return {
    auto, rng: seed >>> 0, offersRng: (seed ^ 0x65a37dab) >>> 0, tick: 0, score: 0, breaches: 0,
    angle: 0, spin: 0, flickUntil: 0, nextSpawn: 1, spawned: 0, bossSpawned: false,
    nextOffer: 1200, nextMilestone: 12, lastOffer: 0, offer: null,
    levels: UPGRADES.map(() => 0), fireAt: 0, shots: 0, ended: null,
    planets: [], enemies: [], planetPool: [], enemyPool: [], events: [],
  };
}

function random(run, key = 'rng') {
  run[key] = (Math.imul(run[key], 1664525) + 1013904223) >>> 0;
  return run[key] / 4294967296;
}

function emit(run, type, x = 0, y = 0, angle = 0) {
  run.events.push({ type, x, y, angle });
}

function planetStats(run, moon, black) {
  return (moon ? 0.019 : black ? 0.045 : 0.033) + Math.min(0.036, 0.008 * run.levels[4]);
}

function addPlanet(run, x, y, vx, vy, moon = false, black = false) {
  if (run.planets.length >= MAX_PLANETS) return;
  const radius = planetStats(run, moon, black);
  const planet = run.planetPool.pop() ?? {};
  Object.assign(planet, {
    x, y, vx, vy, radius, invMass: (0.033 / radius) ** 2 / (1 + 0.3 * run.levels[4]),
    moon, black, expires: run.tick + (moon ? 92 : 115), bounces: 0, stuckUntil: 0, kills: 0,
    wallAngle: 0, phase: (vx - vy) * 7, impact: -100,
  });
  run.planets.push(planet);
}

export function chooseUpgrade(run, index) {
  if (!run.offer?.includes(index)) return false;
  run.levels[index]++;
  if (index === 4) {
    for (const p of run.planets) {
      p.radius = planetStats(run, p.moon, p.black);
      p.invMass = (0.033 / p.radius) ** 2 / (1 + 0.3 * run.levels[4]);
    }
  }
  run.offer = null;
  emit(run, 'upgrade');
  return true;
}

// The contact response includes friction against the moving drum surface.
export function wallResponse(vx, vy, nx, ny, spin, heavy = 0) {
  const normal = vx * nx + vy * ny;
  const tangent = vx * -ny + vy * nx;
  const rebound = -normal * Math.min(0.96, RESTITUTION + 0.014 * heavy);
  const carry = mix(tangent, spin, FRICTION);
  return { vx: nx * rebound - ny * carry, vy: ny * rebound + nx * carry };
}

function shoot(run, x, y) {
  if (run.tick < run.fireAt || run.planets.length >= MAX_PLANETS) return;
  const angle = Math.atan2(y, x);
  const nx = Math.cos(angle);
  const ny = Math.sin(angle);
  const black = ++run.shots % 5 === 0 && run.levels[2] > 0;
  addPlanet(run, nx * CORE * 0.55, ny * CORE * 0.55, nx * SPEED, ny * SPEED, false, black);
  run.fireAt = run.tick + FIRE_TICKS;
  emit(run, black ? 'black' : 'fire', nx * CORE, ny * CORE, angle);
}

function spinDrum(run, drag, flick) {
  if (run.auto) {
    run.spin = 0.83 * Math.sin(run.tick * STEP * 0.66);
    return;
  }
  if (drag) run.spin = mix(run.spin, clamp(drag, -5.4, 5.4), 0.40);
  else run.spin *= run.tick < run.flickUntil ? 0.985 : 0.967;
  if (!flick || run.tick < run.flickUntil) return;
  run.spin = (Math.abs(run.spin) > 0.3 ? -Math.sign(run.spin) : -Math.sign(flick)) * 6.8;
  run.flickUntil = run.tick + 25;
  for (const p of run.planets) {
    p.vx -= p.y * run.spin * 0.47;
    p.vy += p.x * run.spin * 0.47;
    if (p.stuckUntil) p.stuckUntil = run.tick;
  }
  for (const e of run.enemies) {
    e.angle += run.spin * (e.latch > 0 ? 0.045 : 0.021) * e.distance;
  }
  emit(run, 'flick', 0, 0, Math.sign(run.spin));
}

function spawn(run, type, angle) {
  const stats = kinds[type];
  const distance = type === 'boss' ? 0.78 : 1 - stats.radius * 1.25;
  const enemy = run.enemyPool.pop() ?? {};
  Object.assign(enemy, {
    type, angle, distance, radius: stats.radius, hp: stats.hp,
    latch: stats.latch, grip: 0, warned: false, phase: random(run) * TAU, hurtUntil: 0, impact: -100,
    x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, weak: angle,
  });
  run.enemies.push(enemy);
}

function spawnWave(run) {
  if (run.tick >= BOSS_TICK && !run.bossSpawned) {
    run.bossSpawned = true;
    if (run.enemies.length === MAX_ENEMIES) {
      run.enemyPool.push(run.enemies.shift());
    }
    spawn(run, 'boss', -Math.PI / 2);
    emit(run, 'boss', 0, -0.78);
  }
  if (run.tick < run.nextSpawn || run.enemies.length >= MAX_ENEMIES) return;
  const count = run.spawned++;
  let type = count >= 3 && count % 3 === 1 ? 'zigzag' : 'blob';
  if (run.tick > 27 * 60 && count % 5 === 4) type = 'shield';
  if (run.tick > 36 * 60 && count % 5 === 2) type = 'clinger';
  const angle = count === 0 ? -Math.PI / 2 : random(run) * TAU;
  spawn(run, type, angle);
  run.nextSpawn = run.tick + Math.round(mix(112, 52, Math.min(1, run.tick / END_TICK)));
}

function moveEnemy(run, e) {
  const time = run.tick * STEP;
  if (e.type === 'boss') {
    e.angle += (0.22 + 0.065 * Math.sin(time * 2)) * STEP;
    e.distance = 0.73 + 0.045 * Math.sin((run.tick - BOSS_TICK) * STEP * 1.25);
  } else if (e.latch > 0) {
    e.latch -= STEP;
    e.angle += run.spin * STEP;
    if (e.type === 'clinger') {
      e.grip += Math.abs(run.spin) * STEP;
      if (e.grip >= 0.65) e.latch = 0;
    }
  } else {
    const drift = e.type === 'zigzag' ? 1.65 * Math.cos(time * 8 + e.phase) : 0.16 * Math.cos(time * 3 + e.phase);
    e.angle += (drift + run.spin * 0.11 * e.distance) * STEP;
    const rush = e.type === 'clinger' && e.grip < 0.65 ? 1.75 : 1;
    e.distance -= kinds[e.type].speed * rush * (1 + time * 0.004) * STEP;
  }
  e.x = Math.cos(e.angle) * e.distance;
  e.y = Math.sin(e.angle) * e.distance;
  e.weak = e.angle;
  if (!e.warned && e.distance <= CORE + e.radius + DANGER_MARGIN) {
    e.warned = true;
    emit(run, 'warning', e.x, e.y);
  }
}

function attract(run) {
  if (!run.levels[2]) return;
  const strength = 5.3 + 10.8 * (1 - 0.83 ** (run.levels[2] - 1));
  for (const hole of run.planets) {
    if (!hole.black) continue;
    for (const p of run.planets) {
      if (p === hole || p.stuckUntil) continue;
      const dx = hole.x - p.x;
      const dy = hole.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.61 || d < 0.005) continue;
      const force = strength * (1 - d / 0.68) * STEP / d;
      p.vx += dx * force;
      p.vy += dy * force;
    }
    for (const e of run.enemies) {
      if (e.type === 'boss' || e.latch > 0) continue;
      const dx = hole.x - e.x;
      const dy = hole.y - e.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.61 || d < 0.005) continue;
      const pull = strength * 0.14 * (1 - d / 0.68) * STEP / d;
      e.x += dx * pull;
      e.y += dy * pull;
      e.angle = Math.atan2(e.y, e.x);
      e.distance = Math.hypot(e.x, e.y);
    }
  }
}

function movePlanet(run, p) {
  if (p.stuckUntil) {
    p.wallAngle += run.spin * STEP;
    const nx = Math.cos(p.wallAngle);
    const ny = Math.sin(p.wallAngle);
    p.x = nx * (1 - p.radius);
    p.y = ny * (1 - p.radius);
    if (run.tick < p.stuckUntil) {
      p.vx = -p.y * run.spin;
      p.vy = p.x * run.spin;
      return;
    }
    p.stuckUntil = 0;
    p.vx = -nx * 1.45 - ny * run.spin * 0.68;
    p.vy = -ny * 1.45 + nx * run.spin * 0.68;
  }
  const speed = Math.hypot(p.vx, p.vy);
  if (speed > 4.7) {
    p.vx *= 4.7 / speed;
    p.vy *= 4.7 / speed;
  }
  p.x += p.vx * STEP;
  p.y += p.vy * STEP;
  const distance = Math.hypot(p.x, p.y);
  const limit = 1 - p.radius;
  if (distance <= limit) return;
  const nx = p.x / distance;
  const ny = p.y / distance;
  p.x = nx * limit;
  p.y = ny * limit;
  if (p.vx * nx + p.vy * ny <= 0) return;
  p.bounces++;
  p.impact = run.tick;
  if (run.levels[5] && !p.moon) {
    p.wallAngle = Math.atan2(ny, nx);
    p.stuckUntil = run.tick + 22 + Math.round(58 * (1 - 0.83 ** run.levels[5]));
    p.vx = -p.y * run.spin;
    p.vy = p.x * run.spin;
  } else {
    const response = wallResponse(p.vx, p.vy, nx, ny, run.spin, run.levels[4]);
    p.vx = response.vx;
    p.vy = response.vy;
  }
  emit(run, 'wall', p.x, p.y, Math.atan2(ny, nx));
}

function collidePlanets(run) {
  for (let i = 0; i < run.planets.length; i++) {
    const a = run.planets[i];
    for (let j = i + 1; j < run.planets.length; j++) {
      const b = run.planets[j];
      const massA = a.stuckUntil ? 0 : a.invMass;
      const massB = b.stuckUntil ? 0 : b.invMass;
      const total = massA + massB;
      if (!total) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const radii = a.radius + b.radius;
      if (dx * dx + dy * dy >= radii * radii) continue;
      const distance = Math.hypot(dx, dy);
      const nx = distance ? dx / distance : 1;
      const ny = distance ? dy / distance : 0;
      const overlap = (radii - distance) / total;
      a.x -= nx * overlap * massA;
      a.y -= ny * overlap * massA;
      b.x += nx * overlap * massB;
      b.y += ny * overlap * massB;
      const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (closing <= 0) continue;
      const impulse = closing * 1.86 / total;
      a.vx -= impulse * nx * massA;
      a.vy -= impulse * ny * massA;
      b.vx += impulse * nx * massB;
      b.vy += impulse * ny * massB;
      if (closing > 0.8) {
        a.impact = b.impact = run.tick;
        emit(run, 'clack', (a.x + b.x) / 2, (a.y + b.y) / 2);
      }
    }
  }
}

function damage(run, e, x, y, parent) {
  if (e.hp === 0 || run.tick < e.hurtUntil) return false;
  const dx = x - e.x;
  const dy = y - e.y;
  const outward = dx * Math.cos(e.weak) + dy * Math.sin(e.weak);
  if ((e.type === 'boss' || e.type === 'shield') &&
      outward <= Math.hypot(dx, dy) * (e.type === 'boss' ? 0.52 : 0.08)) {
    return false;
  }
  if (e.type === 'clinger' && e.latch > 0) return false;
  e.hp--;
  e.hurtUntil = run.tick + 13;
  e.impact = run.tick;
  if (!e.hp) run.score++;
  const type = e.type === 'boss' ? (e.hp ? 'weak' : 'bossClean') : 'clean';
  const combo = !e.hp && parent ? ++parent.kills : 0;
  run.events.push({ type, x: e.x, y: e.y, parasite: e.type, combo });
  if (parent && !parent.moon && run.levels[0]) {
    const heading = Math.atan2(parent.vy, parent.vx);
    const spread = 0.40 + 0.53 * (1 - 0.85 ** run.levels[0]);
    const speed = 1.8 + 1.85 * (1 - 0.85 ** run.levels[0]);
    for (const turn of [-spread, spread]) {
      const nx = Math.cos(heading + turn);
      const ny = Math.sin(heading + turn);
      addPlanet(run, parent.x + nx * 0.058, parent.y + ny * 0.058, nx * speed, ny * speed, true);
    }
  }
  return true;
}

export const moonCount = (run, p) => p.moon ? 0 : Math.min(5, run.levels[1]);
export const moonAngle = (run, p, i) => p.phase + i * TAU / moonCount(run, p) + run.tick * STEP * (8 + run.levels[1] * 0.5);
export const moonOrbit = p => p.radius + 0.056;
export const MOON_RADIUS = 0.017;
export const arcRange = run => run.levels[3] ? 0.26 + 0.54 * (1 - 0.83 ** run.levels[3]) : 0;

function planetHits(run, count) {
  for (let i = 0; i < count; i++) {
    const p = run.planets[i];
    for (const e of run.enemies) {
      if (!e.hp || run.tick < e.hurtUntil) continue;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const distance = Math.hypot(dx, dy);
      if (distance < p.radius + e.radius) {
        const nx = distance ? dx / distance : 1;
        const ny = distance ? dy / distance : 0;
        const speed = p.vx * nx + p.vy * ny;
        if (!p.stuckUntil) {
          p.x = e.x + nx * (p.radius + e.radius);
          p.y = e.y + ny * (p.radius + e.radius);
          if (speed < 0) {
            p.vx -= nx * speed * 1.83;
            p.vy -= ny * speed * 1.83;
          }
        }
        if (!damage(run, e, e.x + nx, e.y + ny, p) && speed < -0.6) {
          emit(run, 'block', p.x, p.y);
        }
        p.impact = run.tick;
        continue;
      }
      if (distance > e.radius + moonOrbit(p) + MOON_RADIUS) continue;
      for (let m = 0; m < moonCount(run, p); m++) {
        const angle = moonAngle(run, p, m);
        const x = p.x + Math.cos(angle) * moonOrbit(p);
        const y = p.y + Math.sin(angle) * moonOrbit(p);
        if (Math.hypot(x - e.x, y - e.y) < e.radius + MOON_RADIUS && damage(run, e, x, y, p)) break;
      }
    }
  }
}

function arcHits(run) {
  const range = arcRange(run);
  if (!range || run.tick % 5 !== 0) return;
  for (let i = 0; i < run.planets.length; i++) {
    const a = run.planets[i];
    for (let j = i + 1; j < run.planets.length; j++) {
      const b = run.planets[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const length = dx * dx + dy * dy;
      if (length > range * range || length < 0.00001) continue;
      for (const e of run.enemies) {
        if (!e.hp || run.tick < e.hurtUntil) continue;
        const fraction = clamp(((e.x - a.x) * dx + (e.y - a.y) * dy) / length, 0, 1);
        const x = a.x + dx * fraction;
        const y = a.y + dy * fraction;
        if (Math.hypot(x - e.x, y - e.y) < e.radius + 0.019) damage(run, e, x, y);
      }
    }
  }
}

function compact(items, pool, keep) {
  let alive = 0;
  for (const item of items) {
    if (keep(item)) items[alive++] = item;
    else pool.push(item);
  }
  items.length = alive;
}

export function step(run, input = {}) {
  run.events.length = 0;
  if (run.ended || run.offer) return;
  run.tick++;
  spinDrum(run, input.drag, input.flick);
  run.angle = (run.angle + run.spin * STEP) % TAU;
  if (input.fire) shoot(run, input.fire.x, input.fire.y);
  spawnWave(run);
  for (const enemy of run.enemies) moveEnemy(run, enemy);
  attract(run);
  for (const planet of run.planets) movePlanet(run, planet);
  collidePlanets(run);
  planetHits(run, run.planets.length);
  arcHits(run);
  compact(run.planets, run.planetPool, p => p.expires > run.tick && p.bounces < 8);
  compact(run.enemies, run.enemyPool, e => {
    if (!e.hp) return false;
    if (e.distance > CORE + e.radius || run.breaches === 3) return true;
    run.breaches++;
    emit(run, 'breach', e.x, e.y);
    return false;
  });
  if (run.breaches >= 3 || run.tick >= END_TICK) {
    run.ended = run.breaches >= 3 ? 'overload' : 'complete';
    return;
  }
  if (run.tick >= run.nextOffer || (run.score >= run.nextMilestone && run.tick - run.lastOffer >= 600)) {
    const options = UPGRADES.map((_, i) => i);
    run.offer = Array.from({ length: 3 }, () => options.splice(Math.floor(random(run, 'offersRng') * options.length), 1)[0]);
    run.lastOffer = run.tick;
    run.nextOffer = run.tick + 1200;
    while (run.nextMilestone <= run.score) run.nextMilestone += 12;
    emit(run, 'offer');
  }
}
