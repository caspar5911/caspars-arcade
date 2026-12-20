export const STEP = 1 / 120;
export const LENGTH = 40;
export const RUN_TICKS = 105 * 120;
export const FIRST_OFFER_TICKS = 8 * 120;
export const OFFER_TICKS = 15 * 120;
export const START_X = 4;
export const HEAD = { x: 0.27, y: -0.66, radius: 0.23 };
export const AXLES = [-0.82, 0.82];

export const PARTS = {
  balloon: { name: 'Moon Balloon', effect: 'Float over gaps', color: '#ffa2c0' },
  wheel: { name: 'Monster Tire', effect: 'Big rear tire, stronger grip', color: '#ffd160' },
  rocket: { name: 'Pocket Rocket', effect: 'Boost now, re-tap gas for more', color: '#ff896d' },
  springs: { name: 'Pogo Legs', effect: 'Hop now, bounce on landings', color: '#a5e87c' },
  magnet: { name: 'Roof Magnet', effect: 'Hug the road and low ceilings', color: '#c3a8ff' },
  trailer: { name: 'Jelly Trailer', effect: 'Tow a wobbly payload', color: '#79e4cf' },
  anvil: { name: 'Tiny Anvil', effect: 'More weight, less spin', color: '#aebfdb' },
};
const PART_IDS = Object.keys(PARTS);
const ROOF = [[-1.05, -0.32], [1.05, -0.32]];
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const mix = (a, b, t) => a + (b - a) * t;

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let bits = Math.imul(state ^ (state >>> 15), state | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRun(seed) {
  const draw = random(seed ^ 0x74e911);
  const order = [...PART_IDS];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(draw() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const run = {
    seed, track: [], order, parts: [], offer: null, tick: 0, nextOffer: FIRST_OFFER_TICKS,
    checkpoint: START_X, distance: 0, courseMetres: 0, stuntMetres: 0, fuel: 0, checkpointFuel: 0, boost: 0, event: null,
    car: { x: 0, y: 0, vx: 0, vy: 0, angle: 0, spin: 0 },
    wheels: AXLES.map(() => ({ x: 0, y: 0, radius: 0.4, spin: 0, angle: 0, contact: false })),
    trailer: { x: 0, y: 0, vx: 0, vy: 0, wobble: 0 },
  };
  restart(run);
  return run;
}

export function chunkAt(run, index) {
  index = Math.max(0, index);
  if (run.track[index]) return run.track[index];
  const rng = random(run.seed ^ Math.imul(index + 1, 0x9e3779b1));
  const pick = rng();
  const kind = index <= 8
    ? ['ramp', 'gap', 'hills', 'ramp', 'gap', 'ramp', 'gap', 'roof', 'seesaw'][index]
    : ['hills', 'gap', 'ramp', 'roof', 'seesaw'][Math.floor(pick * 5)];
  const heights = new Float32Array(LENGTH + 1);
  const strength = Math.min(3.5, 2.2 + index * 0.28);
  const phase = rng() * 6.28;
  for (let j = 6; j < LENGTH - 2; j++) {
    const edge = Math.min(1, (j - 5) / 8, (LENGTH - 2 - j) / 8);
    const window = edge * edge * (3 - 2 * edge);
    heights[j] = window * strength * (0.75 * Math.sin(j * 0.27 + phase) + 0.25 * Math.sin(j * 0.53));
  }
  const lip = index === 0 ? 16 : index === 1 ? 15 : 21;
  const gapEnd = lip + (index === 1 ? 2 : Math.min(4, 3 + Math.floor(index / 10)));
  if (kind === 'gap' || kind === 'ramp') {
    heights.fill(0);
    const rise = index === 0 ? 2.85 : index === 1 ? 1.8 : 3.2;
    for (let j = lip - 8; j <= lip; j++) {
      heights[j] = -rise * ((j - lip + 8) / 8) ** 2;
    }
    if (kind === 'ramp') {
      for (let j = lip + 1; j <= lip + 6; j++) {
        const descent = (j - lip) / 6;
        heights[j] = mix(-rise, 0, Math.sin(descent * Math.PI / 2));
      }
    } else {
      for (let j = gapEnd; j <= gapEnd + 8; j++) {
        heights[j] = mix(index === 1 ? 0.65 : 1.25, 0, (j - gapEnd) / 8);
      }
    }
  }
  if (kind === 'roof' || kind === 'seesaw') heights.fill(0, 6, 34);
  const chunk = {
    index, kind, heights, lip, gapEnd, angle: 0, spin: 0, magnetUsed: 0,
    ceiling: kind === 'roof' ? -2.72 + Math.min(0.21, index * 0.008) : null,
  };
  run.track[index] = chunk;
  return chunk;
}

// The renderer can sample base terrain without including the movable bridge.
export function groundAt(run, x, surface, includeBridge = true) {
  const index = Math.max(0, Math.floor(x / LENGTH));
  const chunk = chunkAt(run, index);
  const local = clamp(x - index * LENGTH, 0, LENGTH);
  surface.bridge = null;
  if (chunk.kind === 'gap' && local > chunk.lip && local < chunk.gapEnd) return false;
  if (chunk.kind === 'seesaw' && local > 16 && local < 26) {
    if (!includeBridge) return false;
    surface.slope = Math.tan(chunk.angle);
    surface.y = (local - 21) * surface.slope;
    surface.bridge = chunk;
    return true;
  }
  const i = Math.min(LENGTH - 1, Math.floor(local));
  surface.slope = chunk.heights[i + 1] - chunk.heights[i];
  surface.y = chunk.heights[i] + (local - i) * surface.slope;
  return true;
}

export function restart(run) {
  Object.assign(run.car, { x: run.checkpoint, y: -1.04, vx: 0, vy: 0, angle: 0, spin: 0 });
  for (let i = 0; i < 2; i++) {
    const wheel = run.wheels[i];
    wheel.radius = i === 0 && run.parts.includes('wheel') ? 0.7 : 0.4;
    Object.assign(wheel, { x: run.car.x + AXLES[i], y: -wheel.radius, spin: 0, angle: 0, contact: true, wasContact: true });
  }
  Object.assign(run.trailer, { x: run.car.x - 2.45, y: -0.35, vx: 0, vy: 0, wobble: 0 });
  run.track.forEach(chunk => { chunk.angle = 0; chunk.spin = 0; chunk.magnetUsed = 0; });
  run.boost = 0;
  run.fuel = run.checkpointFuel;
  run.impactCooldown = 30;
  run.springCooldown = 0;
  run.event = null;
  run.wreck = false;
  run.airTicks = 0;
  run.takeoffAngle = run.car.angle;
  run.airCue = false;
}

export function attach(run, id) {
  if (!run.offer?.includes(id)) return false;
  run.parts.push(id);
  run.offer = null;
  const index = Math.floor(run.car.x / LENGTH);
  run.checkpoint = Math.max(run.checkpoint, index * LENGTH + (run.car.x % LENGTH >= 4 ? 4 : -LENGTH + 4));
  if (id === 'wheel') run.wheels[0].radius = 0.7;
  if (id === 'rocket') {
    run.fuel = 3;
    run.boost = 48;
  }
  if (id === 'balloon') run.car.vy -= 2.6;
  if (id === 'springs') run.car.vy -= 4.1;
  if (id === 'magnet') {
    run.car.vy += 4.8;
    run.car.spin += 4.8;
  }
  if (id === 'anvil') {
    run.car.vx *= 0.62;
    run.car.spin *= 0.35;
  }
  run.checkpointFuel = run.fuel;
  if (id === 'trailer') {
    Object.assign(run.trailer, { x: run.car.x - 2.65, y: run.car.y + 0.4, vx: run.car.vx * 0.35, vy: run.car.vy });
  }
  return true;
}

function crash(run, reason) {
  run.wreck = true;
  run.event = { type: 'crash', reason };
}

export function step(run, throttle, gasTap = false) {
  if (run.wreck || run.offer || run.finished) return;
  run.event = null;
  const car = run.car;
  const parts = run.parts;
  const magnetic = parts.includes('magnet');
  const cos = Math.cos(car.angle), sin = Math.sin(car.angle);
  const mass = 1.55 + (parts.includes('anvil') ? 1.15 : 0) + (parts.includes('wheel') ? 0.18 : 0);
  const inertia = mass * (parts.includes('anvil') ? 1.05 : 0.72);
  let fx = -car.vx * (0.14 + 0.008 * Math.abs(car.vx));
  let fy = mass * (magnetic ? 21 : 17.5) - (parts.includes('balloon') ? 12 + car.vy * 1.1 : 0);
  let torque = -car.spin * 0.82 - (parts.includes('balloon') ? sin * 6 : 0);
  let grounded = false;
  let impact = 0;
  const surface = run.surface ??= {};
  run.impactCooldown--;
  run.springCooldown--;

  for (let i = 0; i < 2; i++) {
    const wheel = run.wheels[i];
    const rx = AXLES[i] * cos - 0.19 * sin;
    const ry = AXLES[i] * sin + 0.19 * cos;
    const hubX = car.x + rx, hubY = car.y + ry;
    const reach = 0.54;
    let extension = reach;
    wheel.contact = false;
    const speed = throttle < 0 ? (car.vx > 0.65 ? 0 : -5.5) : 6.4;
    const motor = throttle ? (speed / wheel.radius - wheel.spin) * 8 : -wheel.spin * 0.4;
    wheel.spin += clamp(motor, -125, 100) * STEP;
    if (cos > 0.26 && groundAt(run, hubX - sin * reach, surface)) {
      extension = clamp((surface.y - hubY - wheel.radius * Math.hypot(1, surface.slope)) /
        (cos + surface.slope * sin || 0.01), 0.04, reach);
      const x = hubX - sin * extension;
      if (groundAt(run, x, surface)) {
        const norm = Math.hypot(1, surface.slope);
        const vx = car.vx - car.spin * ry, vy = car.vy + car.spin * rx;
        const bridgeV = surface.bridge ? surface.bridge.spin * (x - (surface.bridge.index * LENGTH + 21)) : 0;
        const into = (vy - bridgeV - vx * surface.slope) / norm;
        const compression = (hubY + cos * reach + wheel.radius * norm - surface.y) / norm;
        if (compression > 0) {
          grounded = wheel.contact = true;
          const normal = clamp(185 * compression + 13 * into, 0, 230);
          const slip = wheel.spin * wheel.radius - (vx + (vy - bridgeV) * surface.slope) / norm;
          const traction = i === 0 && parts.includes('wheel') ? 1.6 : 1.1;
          const grip = clamp(19 * slip, -normal * traction, normal * traction);
          const wx = (grip + normal * surface.slope) / norm;
          const wy = (grip * surface.slope - normal) / norm;
          fx += wx;
          fy += wy;
          torque += rx * wy - ry * wx - grip * 0.12;
          wheel.spin -= grip * wheel.radius * STEP / 0.24;
          if (surface.bridge) {
            surface.bridge.spin += clamp(normal * (x - (surface.bridge.index * LENGTH + 21)) / 47, -7, 7) * STEP;
          }
          if (!wheel.wasContact) impact = Math.max(impact, into);
        }
      }
    }
    wheel.wasContact = wheel.contact;
    wheel.x = hubX - sin * extension;
    wheel.y = hubY + cos * extension;
    wheel.angle += wheel.spin * STEP;
  }

  const index = Math.max(0, Math.floor(car.x / LENGTH));
  const chunk = chunkAt(run, index);
  const local = car.x - index * LENGTH;
  if (chunk.kind === 'seesaw') {
    chunk.spin += (-chunk.angle * 11 - chunk.spin * 3.8) * STEP;
    const next = chunk.angle + chunk.spin * STEP;
    chunk.angle = clamp(next, -0.14, 0.14);
    if (chunk.angle !== next) chunk.spin = 0;
  }
  if (magnetic && chunk.ceiling !== null && local >= 14 && local <= 28 &&
      chunk.magnetUsed < 150 && car.y < -0.62) {
    if (chunk.magnetUsed === 0) run.event = { type: 'magnet' };
    chunk.magnetUsed++;
    const target = chunk.ceiling + 1.18;
    fy += -mass * 21 + (target - car.y) * 120 - car.vy * 20;
    torque += -sin * 55 - car.spin * 12;
    fx += throttle * 11;
  }

  if (parts.includes('trailer')) {
    const trailer = run.trailer;
    const dx = trailer.x - (car.x - 1.1 * cos), dy = trailer.y - (car.y - 1.1 * sin);
    const length = Math.max(0.01, Math.hypot(dx, dy));
    const radial = ((trailer.vx - car.vx) * dx + (trailer.vy - car.vy) * dy) / length;
    const hitch = clamp((length - 1.35) * 59 + radial * 6, -45, 75);
    const tx = hitch * dx / length, ty = hitch * dy / length;
    fx += tx;
    fy += ty;
    torque += -1.1 * (cos * ty - sin * tx);
    trailer.vx += (-tx - trailer.vx * 0.3) / 0.65 * STEP;
    trailer.vy += (17.5 - ty / 0.65) * STEP;
    trailer.x += trailer.vx * STEP;
    trailer.y += trailer.vy * STEP;
    if (groundAt(run, trailer.x, surface) && trailer.y + 0.32 > surface.y) {
      trailer.y = surface.y - 0.32;
      trailer.vy = Math.min(trailer.vy, trailer.vx * surface.slope) - 0.3;
    }
    trailer.wobble += (trailer.vx * 0.09 - ty * 0.012) * STEP;
  }
  if (gasTap && run.fuel > 0 && run.boost === 0) {
    run.fuel--;
    run.boost = 52;
    run.event = { type: 'boost' };
  }
  if (run.boost > 0) {
    run.boost--;
    fx += 24 * cos;
    fy += 24 * sin;
    torque += 1.8;
  }
  if (!grounded) {
    if (throttle < 0) torque += inertia * 34;
    else torque += -sin * 9 - car.spin * 3.5;
    if (run.airTicks === 0) run.takeoffAngle = car.angle;
    run.airTicks++;
    if (run.airTicks >= 30 && !run.airCue) {
      run.airCue = true;
      run.event = { type: 'air' };
    }
  } else {
    const turns = (car.angle - run.takeoffAngle) / (2 * Math.PI);
    // Allow a slightly angled touchdown to finish a full rotation.
    const flips = run.airTicks && Math.floor(Math.abs(turns) + 0.12);
    const airBonus = run.airTicks >= 42 ? Math.floor(run.airTicks * STEP * 5) : 0;
    const bonus = airBonus + flips * 10;
    if ((impact > 2.15 || run.airTicks >= 18) && (run.impactCooldown <= 0 || bonus)) {
      run.impactCooldown = 18;
      run.event = { type: 'land', impact, bonus, flips };
    }
    run.airTicks = 0;
    run.airCue = false;
  }
  if (impact > 2.35 && parts.includes('springs') && run.springCooldown <= 0) {
    car.vy -= 3.35;
    run.springCooldown = 92;
    run.event = { ...run.event, type: 'bounce', impact };
  }

  car.vx = clamp(car.vx + fx / mass * STEP, -8, 20);
  car.vy = clamp(car.vy + fy / mass * STEP, -17, 22);
  car.spin = clamp(car.spin + torque / inertia * STEP, -8, 12);
  car.x = Math.max(1.6, car.x + car.vx * STEP);
  if (car.x === 1.6) car.vx = Math.max(0, car.vx);
  car.y += car.vy * STEP;
  car.angle += car.spin * STEP;

  const c = Math.cos(car.angle), s = Math.sin(car.angle);
  const headX = car.x + HEAD.x * c - HEAD.y * s;
  const headY = car.y + HEAD.x * s + HEAD.y * c;
  if (strikes(run, headX, headY, HEAD.radius)) crash(run, 'head');
  for (const [x, y] of ROOF) {
    if (!run.wreck && strikes(run, car.x + x * c - y * s, car.y + x * s + y * c, 0)) crash(run, 'roof');
  }
  if (!run.wreck && car.y > 7.5) crash(run, 'fall');

  if (!run.wreck && run.event?.bonus) run.stuntMetres += run.event.bonus;
  run.courseMetres = Math.max(run.courseMetres, Math.floor(car.x - START_X));
  run.distance = run.courseMetres + run.stuntMetres;
  if (throttle || !grounded || Math.abs(car.vx) > 0.6) run.tick++;
  if (run.tick >= RUN_TICKS) run.finished = true;
  if (!run.wreck && !run.finished && run.tick >= run.nextOffer) {
    const available = run.order.filter(part => !parts.includes(part));
    run.offer = available.slice(0, 2);
    run.order = [...available.slice(2), ...run.offer];
    run.nextOffer += OFFER_TICKS;
  }
}

function strikes(run, x, y, radius) {
  const surface = run.surface;
  if (groundAt(run, x, surface) && y + radius * Math.hypot(1, surface.slope) >= surface.y) return true;
  const chunk = chunkAt(run, Math.floor(x / LENGTH));
  const local = x - chunk.index * LENGTH;
  if (chunk.ceiling === null) return false;
  const dx = local - clamp(local, 15, 27);
  const dy = y - clamp(y, chunk.ceiling - 0.73, chunk.ceiling);
  return dx * dx + dy * dy <= radius * radius;
}
