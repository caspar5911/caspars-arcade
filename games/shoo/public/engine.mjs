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
export const PAIRED_SHIFT_MIN = 45;
export const PAIRED_SHIFT_MAX = 105;
export const SINGLE_SHIFT_MAX = 120;
export const LARGE_SHIFT = 60;
export const EDGE_CLEARANCE = 80;
export const LOOKAHEAD = 360;
export const PILOT_TICKS = 6;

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

// The first three cues follow the fixed-tick arc of taps at 0, .5 and 1 s.
function openingTrail() {
  const items = [];
  let y = START_Y;
  let vy = 0;
  for (let tick = 0; tick <= 156; tick++) {
    if (tick === 60 || tick === 108 || tick === 156) {
      items.push({ x: PIGEON_X + speedAt(0) * tick * TICK, y, type: 'crumb' });
    }
    if (tick % 60 === 0) vy = FLAP_VY;
    vy += GRAVITY * TICK;
    y += vy * TICK;
  }
  return items;
}

const topKinds = ['fan', 'lamp', 'sign'];
const bottomKinds = ['table', 'tray', 'aunty'];
const cache = new Map();
const rect = (x, y, w, h) => Object.freeze({ x, y, w, h });

export function obstacle(kind, x, width, edge, top) {
  let parts;
  if (top) {
    const depth = kind === 'fan' ? 49 : kind === 'lamp' ? 29 : 41;
    const mount = kind === 'sign' ? 8 : width / 2 - 3;
    parts = [rect(mount, CEILING, 6, edge - depth - CEILING),
      rect(0, edge - depth, width, depth)];
    if (kind === 'sign') parts.push(rect(width - 14, CEILING, 6, edge - depth - CEILING));
  } else if (kind === 'aunty') {
    const unit = Math.min(1, (FLOOR - edge) / 108);
    const bodyX = Math.round(width * .38);
    const bodyW = width - bodyX;
    parts = [
      rect(bodyX + 4, edge + 4 * unit, bodyW - 9, 30 * unit),
      rect(bodyX, edge + 34 * unit, bodyW, 39 * unit),
      rect(0, edge, bodyX * .6, 15 * unit),
      rect(bodyX * .6, edge + 7 * unit, bodyX * .4 + 4, 7 * unit),
      rect(bodyX + 4, edge + 73 * unit, bodyW - 8, 35 * unit),
    ];
    const stool = FLOOR - edge - 108 * unit;
    if (stool > 0) parts.push(rect(bodyX, edge + 108 * unit, bodyW, stool));
  } else if (kind === 'table') {
    const base = Math.min(10, (FLOOR - edge - 17) / 2);
    parts = [rect(0, edge, width, 17),
      rect(width / 2 - 6, edge + 17, 12, FLOOR - edge - 17 - base),
      rect(width * .22, FLOOR - base, width * .56, base)];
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
  const direction = index < 3 ? 0 : rng() * 2 - 1;
  const single = time >= 10 && rng() < .2;
  const change = single ? SINGLE_SHIFT_MAX :
    PAIRED_SHIFT_MIN + (PAIRED_SHIFT_MAX - PAIRED_SHIFT_MIN) * difficulty(time);
  const shift = direction * change;
  const gapSize = gapAt(time) + (single ? 24 : 0);
  // The wider single openings can use the full vertical change.
  const gapY = index < 3 ? START_Y : clamp(previous.gapY + shift,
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
  const actualShift = previous ? Math.abs(gapY - previous.gapY) : 0;
  if (actualShift > LARGE_SHIFT) {
    const right = Math.max(previous.top ? previous.top.x + previous.top.width : -Infinity,
      previous.bottom ? previous.bottom.x + previous.bottom.width : -Infinity);
    const left = Math.min(top?.x ?? Infinity, bottom?.x ?? Infinity);
    // Give the biggest climbs and drops additional time at late-game speed.
    const clearance = EDGE_CLEARANCE + actualShift * .6;
    x = Math.max(x, previous.x + right + clearance - left);
  }
  const items = index === 0 ? openingTrail() : [];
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
  return Object.freeze({ x, gapY, gapSize, time: crossingTime(x), top, bottom, items: Object.freeze(items.map(Object.freeze)) });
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
    distance: 0, gateIndex: 0, streak: 1, consecutiveFries: 0, itemPoints: 0, score: 0, cause: null, flapAge: 1,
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

export function step(run, gateAt = obstacleAt) {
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
  let gate = gateAt(run.seed, run.gateIndex);
  if (gate.x < worldX - 100) {
    if (!gate.items.some(item => item.type === 'fries' && run.collected.has(item.x))) {
      run.consecutiveFries = 0;
      run.streak = 1;
    }
    for (const item of gate.items) run.collected.delete(item.x);
    gate = gateAt(run.seed, ++run.gateIndex);
  }
  const localX = worldX - gate.x;
  const near = Math.abs(localX) <= 100;
  const struck = near && gate.top && hit(run.y, localX, gate.top) ? gate.top :
    near && gate.bottom && hit(run.y, localX, gate.bottom) ? gate.bottom : null;
  if (struck) {
    die(run, struck.kind === 'aunty' ? 'broom' : struck.kind);
    return;
  }

  for (const item of gate.items) {
    if (run.collected.has(item.x)) continue;
    if ((worldX - item.x) ** 2 + (run.y - item.y) ** 2 > (RADIUS + 7) ** 2) continue;
    run.collected.add(item.x);
    if (item.type === 'fries') {
      run.consecutiveFries = Math.min(3, run.consecutiveFries + 1);
      run.streak = run.consecutiveFries;
    }
    const points = item.type === 'fries' ? 15 * run.streak : 5;
    run.pickups.push({ ...item, points, multiplier: item.type === 'fries' ? run.streak : 1 });
    run.itemPoints += points;
    run.score += points;
  }
}

// The debug pilot plans over the visible corridor in 50 ms increments.
const PILOT_HORIZON = 22;
const PILOT_BEAM = 20;

export function autopilot(run, gateAt = obstacleAt, leadTicks = 0) {
  if (run.phase !== 'playing') return run.phase === 'ready';
  const x = run.distance + PIGEON_X;
  const speed = speedAt(run.time);
  const gates = [];
  for (let i = run.gateIndex; i < run.gateIndex + 3; i++) {
    const gate = gateAt(run.seed, i);
    if (!gate || gate.x + Math.min(gate.top?.x ?? Infinity, gate.bottom?.x ?? Infinity) > x + LOOKAHEAD) break;
    gates.push(gate);
  }
  const bounds = [];
  let y = run.y;
  let vy = run.vy;
  for (let tick = 0; tick < leadTicks; tick++) {
    vy = Math.min(MAX_FALL, vy + GRAVITY * TICK);
    y = Math.max(CEILING + RADIUS, y + vy * TICK);
  }
  for (let tick = 1; tick <= PILOT_HORIZON * PILOT_TICKS; tick++) {
    const at = x + speed * (tick + leadTicks) * TICK;
    let top = CEILING + RADIUS;
    let bottom = FLOOR - RADIUS;
    let target = START_Y;
    for (let i = 0; i < gates.length; i++) {
      const gate = gates[i];
      if (!i) target = gate.gapY;
      else {
        const previous = gates[i - 1];
        const mix = clamp((at - previous.x - 35) / (gate.x - previous.x - 70), 0, 1);
        target += mix * (gate.gapY - previous.gapY);
      }
      if (gate.top && at >= gate.x + gate.top.x - RADIUS &&
          at <= gate.x + gate.top.x + gate.top.width + RADIUS) {
        top = Math.max(top, gate.gapY - gate.gapSize / 2 + RADIUS);
      }
      if (gate.bottom && at >= gate.x + gate.bottom.x - RADIUS &&
          at <= gate.x + gate.bottom.x + gate.bottom.width + RADIUS) {
        bottom = Math.min(bottom, gate.gapY + gate.gapSize / 2 - RADIUS);
      }
    }
    bounds.push({ top, bottom, target });
  }

  let paths = [{ y, vy, cost: 0, flap: false }];
  for (let decision = 0; decision < PILOT_HORIZON; decision++) {
    const candidates = [];
    for (const path of paths) {
      for (let flap = 0; flap <= 1; flap++) {
        let y = path.y;
        let vy = flap ? FLAP_VY : path.vy;
        let cost = path.cost + flap * 90;
        for (let tick = 0; tick < PILOT_TICKS; tick++) {
          vy = Math.min(MAX_FALL, vy + GRAVITY * TICK);
          y += vy * TICK;
          const { top, bottom, target } = bounds[decision * PILOT_TICKS + tick];
          const near = Math.min(y - top, bottom - y);
          const risk = Math.max(0, 40 - near);
          cost += (y - target) ** 2 * .015 + risk ** 2 + (near <= 0 ? 100000 : 0);
        }
        candidates.push({ y, vy, cost, flap: decision === 0 ? !!flap : path.flap });
      }
    }
    candidates.sort((a, b) => a.cost - b.cost);
    paths = [];
    for (const candidate of candidates) {
      if (paths.some(path => Math.abs(path.y - candidate.y) < 8 && Math.abs(path.vy - candidate.vy) < 50)) continue;
      paths.push(candidate);
      if (paths.length === PILOT_BEAM) break;
    }
  }
  return paths[0].flap;
}
