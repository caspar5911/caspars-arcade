// The simulation has no browser dependencies. Input and collisions use fixed ticks.
export const WIDTH = 360;
export const HEIGHT = 640;
export const CEILING = 40;
export const FLOOR = 600;
export const PIGEON_X = 110;
export const START_Y = 300;
export const RADIUS = 13;
export const TICK = 1 / 120;
export const GRAVITY = 1500;
export const FLAP_VY = -430;
export const MAX_FALL = 620;
export const RESTART_DELAY = .35;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const difficulty = time => clamp((time - 10) / 60, 0, 1);
export const speedAt = time => 150 + 75 * difficulty(time);
export const gapAt = time => 225 - 60 * difficulty(time);
export const spacingAt = time => 270 - 55 * difficulty(time);

function mulberry32(state) {
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let bits = Math.imul(state ^ (state >>> 15), state | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
  };
}

function mix(seed, index) {
  let hash = seed ^ Math.imul(index + 1, 0x9e3779b1);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}

export function nextSeed(seed) {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0;
}

// Invert the integrated scroll speed to get the time at a gate's centre.
function crossingTime(x) {
  const distance = x - PIGEON_X;
  if (distance <= 1500) return distance / 150;
  if (distance >= 12750) return 70 + (distance - 12750) / 225;
  const remaining = distance - 1500;
  return 10 + 2 * remaining / (150 + Math.sqrt(150 ** 2 + 2.5 * remaining));
}

const topKinds = ['fan', 'lamp', 'sign'];
const bottomKinds = ['table', 'tray', 'aunty'];
const cache = new Map();
const rect = (x, y, w, h) => Object.freeze({ x, y, w, h });

function obstacle(kind, x, width, edge, top) {
  let parts;
  if (top) {
    const depth = kind === 'fan' ? 49 : kind === 'lamp' ? 29 : 41;
    const mount = kind === 'sign' ? 8 : width / 2 - 3;
    parts = [rect(mount, CEILING, 6, edge - depth - CEILING),
      rect(0, edge - depth, width, depth)];
    if (kind === 'sign') parts.push(rect(width - 14, CEILING, 6, edge - depth - CEILING));
  } else if (kind === 'aunty') {
    parts = [rect(width * .43, edge + 8, width * .55, FLOOR - edge - 8),
      rect(0, edge, width * .55, 13)];
  } else if (kind === 'table') {
    parts = [rect(0, edge, width, 17), rect(9, edge + 17, width - 18, FLOOR - edge - 17)];
  } else {
    parts = [rect(0, edge, width, FLOOR - edge)];
  }
  return Object.freeze({ kind, x, width, parts: Object.freeze(parts) });
}

function makeGate(seed, index, previous) {
  const rng = mulberry32(mix(seed, index));
  let x = previous ? previous.x + 270 : PIGEON_X + 320;
  if (previous) {
    // Spacing depends on the crossing it determines. Three corrections converge below a tick.
    for (let pass = 0; pass < 3; pass++) x = previous.x + spacingAt(crossingTime(x));
  }
  const time = crossingTime(x);
  const change = 70 + 70 * difficulty(time);
  const shift = index < 3 ? 0 : (rng() * 2 - 1) * change;
  const single = time >= 10 && rng() < .2;
  const gapSize = gapAt(time) + (single ? 24 : 0);
  // The wider single openings can use the full vertical change.
  const gapY = index < 3 ? START_Y : clamp(previous.gapY + shift * (single ? 1 : .4),
    Math.max(140, CEILING + gapSize / 2 + 53), Math.min(500, FLOOR - gapSize / 2 - 22));
  const stagger = Math.round(rng() * 70) * (rng() < .5 ? -1 : 1);
  const topWidth = 60 + Math.floor(rng() * 31);
  const bottomWidth = 60 + Math.floor(rng() * 31);
  const topKind = topKinds[Math.floor(rng() * topKinds.length)];
  const bottomKind = bottomKinds[Math.floor(rng() * bottomKinds.length)];
  // Leave the approach open on big changes in elevation.
  const topOnly = single && (Math.abs(shift) > 55 ? shift < 0 : rng() < .5);
  const top = single && !topOnly ? null :
    obstacle(topKind, stagger / 2 - topWidth / 2, topWidth, gapY - gapSize / 2, true);
  const bottom = topOnly ? null :
    obstacle(bottomKind, -stagger / 2 - bottomWidth / 2, bottomWidth, gapY + gapSize / 2, false);
  const items = [];
  if (index < 3) {
    for (let n = 0; n < 5; n++) {
      items.push({ x: x + (n - 2) * 30, y: gapY - 36 * Math.sin(n * Math.PI / 4), type: 'crumb' });
    }
  } else {
    items.push({ x: x - 27, y: gapY - 13, type: 'crumb' },
      { x: x + 6, y: gapY - 23, type: 'crumb' });
    const edge = top && (!bottom || rng() < .5) ? -1 : 1;
    items.push({ x: x + 38, y: gapY + edge * (gapSize / 2 - 23), type: 'fries' });
  }
  return Object.freeze({ x, gapY, gapSize, time, top, bottom, items: Object.freeze(items.map(Object.freeze)) });
}

export function obstacleAt(seed, index) {
  seed >>>= 0;
  let gates = cache.get(seed);
  if (!gates) {
    if (cache.size >= 16) cache.delete(cache.keys().next().value);
    gates = [];
    cache.set(seed, gates);
  }
  for (let i = gates.length; i <= index; i++) gates.push(makeGate(seed, i, gates[i - 1]));
  return gates[index];
}

export function createRun(seed = 1) {
  return {
    seed: seed >>> 0, phase: 'ready', y: START_Y, vy: 0, time: 0, readyFor: 0, deadFor: 0,
    distance: 0, gateIndex: 0, itemPoints: 0, score: 0, cause: null, flapAge: 1,
    collected: new Set(), pickups: [],
  };
}

export function tap(run) {
  if (run.phase === 'dead') {
    if (run.deadFor < RESTART_DELAY) return false;
    Object.assign(run, createRun(nextSeed(run.seed)));
  }
  run.phase = 'playing';
  run.vy = FLAP_VY;
  run.flapAge = 0;
  return true;
}

function hit(y, x, object) {
  for (const part of object.parts) {
    const localX = x - object.x;
    const dx = localX - clamp(localX, part.x, part.x + part.w);
    const dy = y - clamp(y, part.y, part.y + part.h);
    if (dx * dx + dy * dy <= RADIUS ** 2) return true;
  }
  return false;
}

function die(run, cause) {
  run.phase = 'dead';
  run.cause = cause;
}

export function step(run) {
  run.pickups.length = 0;
  if (run.phase === 'ready') {
    run.readyFor += TICK;
    return;
  }
  if (run.phase === 'dead') {
    run.deadFor += TICK;
    return;
  }

  run.distance += speedAt(run.time + TICK / 2) * TICK;
  run.time += TICK;
  run.flapAge += TICK;
  run.vy = Math.min(MAX_FALL, run.vy + GRAVITY * TICK);
  run.y += run.vy * TICK;
  if (run.y <= CEILING + RADIUS) {
    run.y = CEILING + RADIUS;
    run.vy = 0;
  }
  run.score = Math.floor(run.distance / 30) + run.itemPoints;
  if (run.y >= FLOOR - RADIUS) {
    run.y = FLOOR - RADIUS;
    die(run, 'floor');
    return;
  }

  const worldX = run.distance + PIGEON_X;
  let gate = obstacleAt(run.seed, run.gateIndex);
  if (gate.x < worldX - 100) {
    for (const item of gate.items) run.collected.delete(item.x);
    gate = obstacleAt(run.seed, ++run.gateIndex);
  }
  const localX = worldX - gate.x;
  if (Math.abs(localX) > 100) return;
  const struck = gate.top && hit(run.y, localX, gate.top) ? gate.top :
    gate.bottom && hit(run.y, localX, gate.bottom) ? gate.bottom : null;
  if (struck) {
    die(run, struck.kind === 'aunty' ? 'broom' : struck.kind);
    return;
  }

  for (const item of gate.items) {
    if (run.collected.has(item.x)) continue;
    if ((worldX - item.x) ** 2 + (run.y - item.y) ** 2 > (RADIUS + 7) ** 2) continue;
    run.collected.add(item.x);
    run.pickups.push(item);
    const points = item.type === 'fries' ? 15 : 5;
    run.itemPoints += points;
    run.score += points;
  }
}

// Compare the next flap arc with the upcoming openings. Early flaps can clip
// the next hanging obstacle, while waiting too long can meet a rising counter.
export function autopilot(run) {
  if (run.phase !== 'playing') return run.phase === 'ready';
  const speed = speedAt(run.time);
  const x = run.distance + PIGEON_X;
  const gate = obstacleAt(run.seed, run.gateIndex);
  const next = obstacleAt(run.seed, run.gateIndex + 1);
  const blend = clamp((x + speed * .16 - gate.x - 25) / (next.x - gate.x - 50), 0, 1);
  const target = gate.gapY + (next.gapY - gate.gapY) * blend;
  let urgent = false;
  let flapClear = true;
  for (let ticks = 0; ticks <= 75; ticks += 3) {
    const t = ticks * TICK;
    const worldX = x + speed * t;
    const nearby = worldX > gate.x + 100 ? next : gate;
    let top = CEILING + RADIUS;
    let bottom = FLOOR - RADIUS;
    if (nearby.top && worldX >= nearby.x + nearby.top.x - RADIUS &&
        worldX <= nearby.x + nearby.top.x + nearby.top.width + RADIUS) {
      top = nearby.gapY - nearby.gapSize / 2 + RADIUS;
    }
    if (nearby.bottom && worldX >= nearby.x + nearby.bottom.x - RADIUS &&
        worldX <= nearby.x + nearby.bottom.x + nearby.bottom.width + RADIUS) {
      bottom = nearby.gapY + nearby.gapSize / 2 - RADIUS;
    }
    const gravity = GRAVITY / 2 * t * (t + TICK);
    if (ticks <= 23 && run.y + run.vy * t + gravity >= bottom - 13) urgent = true;
    if (run.y + FLAP_VY * t + gravity <= top + 5) flapClear = false;
  }
  return (urgent || (run.vy >= 0 && run.y >= target + 35)) && flapClear;
}
