export const WIDTH = 360;
export const HEIGHT = 146;
export const FPS = 60;
export const CAPTURE_TICKS = 12 * FPS;
export const PREVIEW_TICKS = 4 * FPS;
export const ROUND_TICKS = 22 * FPS;
export const STRIP = 2;
export const REEL_WIDTH = CAPTURE_TICKS * STRIP;
export const SHUTTER_SPEED = 3; // pixels per tick at full sweep
export const PHOTO_COUNT = 3;
export const LOCATIONS = ['Bishan Park', 'Marina Bay'];

const PATTERNS = [
  [
    { name: 'The easy glide' },
    { name: 'Breakfast patrol', start: 60, speed: -1.2 },
    { name: 'Lazy river lap', start: 68, speed: 0.7 },
  ],
  [
    { name: 'Early splash', acceleration: 15, dive: 4.4, diveLength: 0.65 },
    { name: 'Long snorkel', acceleration: 22, dive: 6.0, diveLength: 1.1 },
    { name: 'Blink and it dives', acceleration: 19, dive: 5.1, diveLength: 0.8 },
  ],
  [
    { name: 'Pups on parade', turn: 6.7, tourist: 4.6, pups: 2 },
    { name: 'Family outing', turn: 6.1, tourist: 5 },
    { name: 'Rush-hour U-turn', turn: 5.8, tourist: 5.6, pups: 1, returnSpeed: 39 },
  ],
];

export function riverSchedule(sequence) {
  return {
    location: Math.floor(sequence / 27) % LOCATIONS.length,
    variants: [sequence % 3, Math.floor(sequence / 3) % 3, Math.floor(sequence / 9) % 3],
  };
}

const BACKGROUND = { part: 'background', otter: null };
const ONE_OF_EACH = 1.25;
const INCOMPLETE = 0.75;
const TOURIST_PENALTY = 30; // in tenths of a metre

function randomSource(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function createPhoto(seed, round, schedule = riverSchedule(seed)) {
  const random = randomSource(seed ^ Math.imul(round + 1, 0x9e3779b9));
  const pattern = PATTERNS[round][schedule.variants[round]];
  const speed = 25 + random() * 1.5 + (pattern.speed ?? 0);
  const dive = pattern.dive ? { start: pattern.dive + random() * 0.55, length: pattern.diveLength } : null;
  const turn = pattern.turn ? pattern.turn + random() * 0.7 : null;
  const touristStart = pattern.tourist ? pattern.tourist + random() * 0.45 : null;
  const otters = [{ id: 1, start: pattern.start ?? (round === 0 ? 64 : 13), y: 103, speed, scale: round === 0 ? 1.65 : 1 }];
  if (round === 2) {
    otters.unshift({ id: 2, start: -30, y: 78, speed: speed + 2, scale: 0.74 });
    if (pattern.pups === 2 || (pattern.pups === undefined && random() < 0.65)) {
      otters.splice(1, 0, { id: 3, start: -66, y: 91, speed: speed + 4, scale: 0.59 });
    }
  }
  return {
    name: pattern.name, location: LOCATIONS[(schedule.location + round) % LOCATIONS.length],
    otters, dive, turn, touristStart, acceleration: pattern.acceleration, returnSpeed: pattern.returnSpeed ?? 34,
  };
}

function mainOtter(config, otter, time) {
  if (config.turn !== null && time >= config.turn) {
    const elapsed = time - config.turn;
    return { x: otter.start + (otter.speed + 6) * config.turn - config.returnSpeed * elapsed, direction: -1 };
  }
  if (config.dive) {
    const elapsed = Math.max(0, time - 2.8);
    return { x: otter.start + otter.speed * time + config.acceleration * Math.min(elapsed, 3.7), direction: 1 };
  }
  const speed = otter.speed + (config.turn === null ? 0 : 6);
  return { x: otter.start + speed * time, direction: 1 };
}

export function sceneAt(config, tick) {
  const time = tick / FPS;
  const { dive, turn, touristStart } = config;
  const otters = config.otters.map(otter => {
    const motion = otter.id === 1
      ? mainOtter(config, otter, time)
      : { x: otter.start + otter.speed * time, direction: 1 };
    return {
      ...otter, ...motion,
      y: otter.y + Math.sin(time * 5 + otter.id) * 1.5,
      submerged: otter.id === 1 && dive !== null && time >= dive.start && time < dive.start + dive.length,
    };
  });
  const touristX = touristStart === null ? -30 : -22 + (time - touristStart) * 73;
  const tourist = touristX > -15 && touristX < WIDTH + 15 ? { x: touristX, y: 126 } : null;
  let warning = '';
  if (dive && time >= 2 && time < 2.8) warning = 'Eh, speeding up!';
  const bubbling = dive !== null && time >= dive.start - 0.85 && time < dive.start;
  if (bubbling) warning = 'Bubbles! Going down…';
  if (turn !== null && time >= turn - 0.95 && time < turn) warning = 'U-turn incoming!';
  if (touristStart !== null && time >= touristStart - 0.9 && time < touristStart + 0.85) {
    warning = warning ? warning + ' Tourist on the left!' : 'Tourist on the left!';
  }
  return { time, otters, tourist, warning, bubbling, location: config.location };
}

// Painter order also resolves column ownership. Keeping the silhouette geometry here
// lets the photo renderer and the scorer use the same positions without reading pixels.
export const OTTER_SHAPES = [
  { part: 'tail', x: -23, y: 3, rx: 15, ry: 4 },
  { part: 'body', x: -10, y: 1, rx: 12, ry: 6 },
  { part: 'body', x: 1, y: 0, rx: 11, ry: 7 },
  { part: 'head', x: 12, y: -4, rx: 8, ry: 8 },
];

// The legs and shadow stay below the otters' swimming lanes.
export const TOURIST_OVALS = [
  { x: 0, y: -4, rx: 9, ry: 9, color: '#ec795a' },
  { x: -5, y: -4, rx: 3, ry: 6, color: '#934e55' },
  { x: 1, y: -16, rx: 6, ry: 6, color: '#d69865' },
  { x: 1, y: -20, rx: 7, ry: 3, color: '#fbd383' },
];
export const TOURIST_BRIM = { x: -6, y: -19, width: 15, height: 2 };

function touristSpans(tourist, x) {
  const localX = x - tourist.x;
  const spans = [];
  for (const shape of TOURIST_OVALS) {
    const fraction = (localX - shape.x) / shape.rx;
    if (Math.abs(fraction) >= 1) continue;
    const center = tourist.y + shape.y;
    const halfHeight = shape.ry * Math.sqrt(1 - fraction * fraction);
    spans.push([center - halfHeight, center + halfHeight]);
  }
  const brim = TOURIST_BRIM;
  if (localX >= brim.x && localX < brim.x + brim.width) {
    spans.push([tourist.y + brim.y, tourist.y + brim.y + brim.height]);
  }
  return spans;
}

export function sampleColumn(scene, x) {
  let tag = BACKGROUND;
  const tourist = scene.tourist;
  const spans = tourist && Math.abs(x - tourist.x) <= TOURIST_OVALS[0].rx ? touristSpans(tourist, x) : [];
  let overlaps = false;
  for (const otter of scene.otters) {
    if (otter.submerged) continue;
    const localX = (x - otter.x) * otter.direction / otter.scale;
    let otterOverlap = false;
    for (const shape of OTTER_SHAPES) {
      const fraction = (localX - shape.x) / shape.rx;
      if (Math.abs(fraction) >= 1) continue;
      tag = { otter: otter.id, part: shape.part };
      if (spans.length) {
        const center = otter.y + shape.y * otter.scale;
        const halfHeight = shape.ry * otter.scale * Math.sqrt(1 - fraction * fraction);
        otterOverlap ||= spans.some(([top, bottom]) => top < center + halfHeight && bottom > center - halfHeight);
      }
      overlaps = otterOverlap;
    }
  }
  if (spans.length && (overlaps || tag === BACKGROUND)) {
    return { otter: tag.otter, part: 'tourist' };
  }
  return tag;
}

// The highlight follows only the body ellipses in the columns credited by the scorer.
export function bodySpan(scene, tag, x) {
  if (tag.part !== 'body') return null;
  const otter = scene.otters.find(({ id }) => id === tag.otter);
  const localX = (x - otter.x) * otter.direction / otter.scale;
  let top = Infinity;
  let bottom = -Infinity;
  for (const shape of OTTER_SHAPES) {
    const fraction = (localX - shape.x) / shape.rx;
    if (shape.part !== 'body' || Math.abs(fraction) >= 1) continue;
    const halfHeight = shape.ry * Math.sqrt(1 - fraction * fraction);
    top = Math.min(top, otter.y + (shape.y - halfHeight) * otter.scale);
    bottom = Math.max(bottom, otter.y + (shape.y + halfHeight) * otter.scale);
  }
  return { top, bottom };
}

export function captureTick(config, tick, previousX, targetX) {
  const target = Number.isFinite(targetX) ? targetX : previousX;
  const shutter = Math.round(Math.max(previousX, Math.min(WIDTH, previousX + SHUTTER_SPEED, target)));
  const scene = sceneAt(config, tick);
  const sourceX = Math.min(WIDTH - STRIP, shutter);
  // Both pixels belong to a single slit sample. Tagging neighbouring source
  // pixels independently can count a slowly crossed boundary once per tick.
  const tag = sampleColumn(scene, sourceX + STRIP / 2);
  const columns = [tag, tag];
  const timedOut = tick + 1 >= CAPTURE_TICKS && shutter < WIDTH;
  return { shutter, sourceX, columns, scene, finished: shutter === WIDTH || timedOut, timedOut };
}

export function scorePhoto(columns, { timedOut = false } = {}) {
  const stats = new Map();
  let longest = { otter: null, start: 0, length: 0 };
  let previous = BACKGROUND;
  let runLength = 0;
  columns.forEach((column, index) => {
    const sameRun = column.otter === previous.otter && column.part === previous.part;
    runLength = sameRun ? runLength + 1 : 1;
    previous = column;
    if (column.otter === null) return;
    if (!stats.has(column.otter)) stats.set(column.otter, { heads: 0, tails: 0, bombs: 0 });
    const count = stats.get(column.otter);
    if (!sameRun && column.part === 'head') count.heads++;
    if (!sameRun && column.part === 'tail') count.tails++;
    if (!sameRun && column.part === 'tourist') count.bombs++;
    if (column.part === 'body' && runLength > longest.length) {
      longest = { otter: column.otter, start: index + 1 - runLength, length: runLength };
    }
  });
  const { heads, tails, bombs } = stats.get(longest.otter) ?? { heads: 0, tails: 0, bombs: 0 };
  const bonus = !timedOut && heads === 1 && tails === 1;
  const adjusted = longest.length * (bonus ? ONE_OF_EACH : 1) - bombs * TOURIST_PENALTY;
  const points = Math.max(0, Math.round(adjusted * (timedOut ? INCOMPLETE : 1)));
  return { ...longest, heads, tails, bombs, bonus, points };
}
