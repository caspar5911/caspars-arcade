// 🗺️ Stages: short flights to a finish line, each written by hand (places.mjs) and always the same. The flying is the
// engine's, untouched: a stage only puts its own gates in the way, starts at its own speed, and adds what the engine
// doesn't know (the golden hoop, a crow, the tide, a tower). Nothing here ever counts for Endless.
import {
  CEILING, createRun, distanceAt, FLOOR, GATE_REACH, hitRadius, isRush, launch, obstacle, PIGEON_X, SLIPPER_AIM_MAX,
  SLIPPER_AIM_MIN, SLIPPER_FLIGHT, step, tap, TICK,
} from './engine.mjs';
import { sharedLuck, throwSlippers } from './race.mjs';
import { CROW_LOCK, CROW_SIZE, SHOE_SIZE } from './chaos.mjs';
import { PLACES, STAGES_A_PLACE } from './places.mjs';
import { TUNING } from './tuning.mjs';

export { PLACES, STAGES_A_PLACE };
export const PLANNED = 200;
export const BUILT = PLACES.length * STAGES_A_PLACE;
export const READY = BUILT;      // how many there are to fly
export const HOOP_RING = 44;     // how high the golden hoop is drawn, from its middle
// How far from its middle the pigeon's middle still counts, and how long it may take: as soon as a good part of the
// body is in the ring, anywhere on the way through. (Before: only 35, at one instant, so some clear hits were missed.)
export const HOOP_REACH = 50;
const HOOP_DEEP = 14;
// 🪙 The Gold Run: after the hoop the crumbs still ahead are gold coins. This many coins fill the bag, and catching this
// share of them is enough; each is caught a little easier than a crumb is eaten (above and below, and along the way).
export const BAG = 50;
const FILLS = .7, COIN_REACH = 42, COIN_DEEP = 8;
const RUN_UP = 270;              // from the pigeon to the first gate
const LEVELS = [180, 450];       // the height of levels 1 (high) and 9 (low)
const CROW_COMES = Math.round(1.5 / TICK);
const FOLLOW = .06;
const TOWER = 44;                // (wide)
const RISE = .8;                 // seconds for the water to come and go
const SAFE_TICKS = Math.round(1 / TICK);
const ACES = { f: 'fan', l: 'lamp', s: 'sign', t: 'table', y: 'tray', a: 'aunty' };
const WOBBLE = { fan: 16, lamp: 20, sign: 20, aunty: 20 };
const MEALS = ['wing', 'satay', 'noodles'];
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const smooth = n => n * n * (3 - 2 * n);
const levelY = level => LEVELS[0] + (level - 1) * (LEVELS[1] - LEVELS[0]) / 8;

// How hard each stage is meant to be, 0 to 100: it climbs in waves, with a peak at every boss and a rest after it.
const BASE = [0, 11, 21, 30, 39, 48, 57, 66, 74, 82];
const WAVE = [0, 1, 2, 1, 4, 5, 3, 6, 7, 9, 4, 6, 8, 7, 10, 12, 9, 13, 15, 18];
export const placeOf = n => Math.floor((n - 1) / STAGES_A_PLACE);
export const hardness = n => BASE[placeOf(n)] + WAVE[(n - 1) % STAGES_A_PLACE];
export const isBoss = n => n % 10 === 0;
/** Of a player who does about twenty gates in Endless, how many first tries out of a hundred should make it. */
export const aimOf = n => Math.round(96 - 88 * (hardness(n) / 100) ** .35);

const GATE = /^([fls]?)([tya]?)(\d(?:\.5)?)([~mchwn<>+-]*)$/;

/** A stage's course in words (see places.mjs) as a list of gates, and what waits between them. */
export function readCourse(text) {
  const gates = [];
  const between = [];
  for (const word of text.split(/\s+/)) {
    const at = gates.length; // (between the gate before and this one)
    let match;
    if (match = /^_(\d(?:\.5)?)([hc+-]*)$/.exec(word)) gates.push({ level: Number(match[1]), marks: match[2] });
    else if (match = GATE.exec(word)) {
      if (!match[1] && !match[2]) throw new Error(`Nothing in the way: ${word}`);
      gates.push({ top: ACES[match[1]], bottom: ACES[match[2]], level: Number(match[3]), marks: match[4] });
    } else if (match = /^o(\d(?:\.5)?)$/.exec(word)) between.push({ kind: 'hoop', at, level: Number(match[1]) });
    else if (match = /^O(\d(?:\.5)?)$/.exec(word)) between.push({ kind: 'hoop', at: at - 1, inside: true, level: Number(match[1]) });
    else if (match = /^(@@?)([v^])$/.exec(word)) between.push({ kind: 'shoe', at, big: match[1] === '@@', side: match[2] === '^' ? -1 : 1 });
    else if (word === 'K') between.push({ kind: 'crow', at });
    else if (match = /^C([v^])$/.exec(word)) between.push({ kind: 'tower', at, side: match[1] === '^' ? 'top' : 'bottom' });
    else if (match = /^W(\d(?:\.5)?)x(\d)$/.exec(word)) between.push({ kind: 'water', at, level: Number(match[1]), gates: Number(match[2]) });
    else if (match = /^D(\d)$/.exec(word)) between.push({ kind: 'dark', at, gates: Number(match[1]) });
    else throw new Error(`Not a word of a course: ${word}`);
  }
  return { gates, between };
}

// The same course upside down, for the second half of a longer stage: what stood hangs, and what was high is low.
const FLIPPED = { f: 'y', l: 't', s: 'y', t: 'l', y: 's', a: 'f' };
const flip = level => String(10 - Number(level));
function upsideDown(text) {
  return text.split(/\s+/).filter(word => !/^[oOWD]/.test(word)).map(word => {
    if (/^@@?[v^]$|^C[v^]$/.test(word)) return word.replace(/[v^]/, side => side === 'v' ? '^' : 'v');
    const open = /^_(\d(?:\.5)?)/.exec(word);
    if (open) return `_${flip(open[1])}`;
    const gate = GATE.exec(word);
    if (!gate) return word;
    const [, top, bottom, level, marks] = gate;
    return `${FLIPPED[bottom] ?? ''}${FLIPPED[top] ?? ''}${flip(level)}${marks.replace(/[mhc]/g, '').replace(/[<>]/, side => side === '<' ? '>' : '<')}`;
  });
}
/** A course's words with its first `more` gates again, upside down. */
function longer(text, more) {
  const words = [text];
  for (const word of more ? upsideDown(text) : []) {
    const isGate = !/^[@KC]/.test(word);
    if (isGate && more-- <= 0) break;
    words.push(word);
  }
  while (/^[@KC]/.test(words.at(-1))) words.pop(); // (nothing is thrown after the last gate)
  return words.join(' ');
}

const recipeOf = n => PLACES[placeOf(n)].stages[(n - 1) % STAGES_A_PLACE];
const courses = new Map();

/** Another height for its gates than it was tuned to, or (`more`, `spread`, `nudge`: see tuning.mjs), for tuning. */
export function stageCourse(n, tuning = TUNING[n - 1] ?? [200, 0, 1, 0]) {
  const key = `${n},${tuning}`;
  let course = courses.get(key);
  if (!course) {
    if (courses.size >= 24) courses.delete(courses.keys().next().value);
    courses.set(key, course = build(n, tuning));
  }
  return course;
}

function build(n, [gap, more, spread, nudge]) {
  const recipe = recipeOf(n);
  const [name, about, written, extra = {}] = recipe;
  const words = longer(written, more);
  const { gates: plan, between } = readCourse(words);
  const D = hardness(n);
  const place = placeOf(n);
  // (the engine speeds up from 10 to 40 seconds, and rushes at 25, 55 …: a stage begins where it's as fast as it should be)
  const startTime = extra.rush ? 55 - extra.rush : n <= 10 ? 8 + n * .4 : 30.2 + Math.max(0, D - 9) / 16;
  const fast = n > 10;
  const startTick = Math.round(startTime / TICK);
  const start = distanceAt(startTick * TICK);
  const luck = sharedLuck(n * 7919, 0);
  const seed = n;
  const gates = [];
  let x = start + PIGEON_X + (extra.runUp ?? RUN_UP);
  plan.forEach((spec, i) => {
    const wide = spec.marks.includes('w') ? 8 : spec.marks.includes('n') ? -18 : 0;
    const single = !spec.top !== !spec.bottom;
    const size = single ? gap * .84 : Math.max(155, gap + wide);
    let y = levelY(spec.level);
    const lean = spec.marks.includes('<') ? -1 : spec.marks.includes('>') ? 1 : 0;
    const stagger = lean * (54 + D * .4);
    const width = kind => kind ? (kind === 'aunty' ? 70 : 60) + Math.floor(luck() * (24 - D * .14)) : 0;
    const topWidth = width(spec.top), bottomWidth = width(spec.bottom);
    let topEdge = Math.max(108, y - size / 2);
    let bottomEdge = Math.min(556, y + size / 2);
    if (spec.top && spec.bottom) y = (topEdge + bottomEdge) / 2;
    const moves = spec.marks.includes('~');
    const phase = luck() * Math.PI * 2;
    const swing = kind => moves && kind && WOBBLE[kind] || 0;
    const make = shift => ({
      top: spec.top ? obstacle(spec.top, stagger / 2 - topWidth / 2, topWidth, topEdge, true,
        spec.top === 'fan' ? Math.min(swing('fan'), (topEdge - CEILING - 49) / 2) : swing(spec.top), phase) : null,
      bottom: spec.bottom ? obstacle(spec.bottom, -stagger / 2 - bottomWidth / 2, bottomWidth, bottomEdge, false,
        spec.bottom === 'aunty' ? Math.min(swing('aunty'), (FLOOR - bottomEdge - 17) / 2) : 0, phase + shift) : null,
    });
    const { top, bottom } = make(extra.beat ?? 1.7);
    const reach = side => {
      const edges = [top, bottom].filter(Boolean).map(object => side < 0 ? object.x - object.amplitude : object.x + object.width + object.amplitude);
      return edges.length ? side < 0 ? Math.min(...edges) : Math.max(...edges) : 0;
    };
    const previous = gates.at(-1);
    if (previous) {
      const busy = between.some(thing => thing.at === i && ['shoe', 'crow', 'tower'].includes(thing.kind));
      const step = (236 - D * .4) * (spec.marks.includes('+') ? 1.36 : spec.marks.includes('-') ? .84 : 1) * (busy ? 1.32 : 1) * spread;
      const climb = Math.abs(y - previous.gapY);
      // (a big climb or drop gets the time it takes, more so when it's fast)
      const room = climb > 40 ? (fast ? 84 : 62) + climb * (fast ? 1.12 : .95) * (extra.rush ? 1.12 : 1) * spread : 40;
      x = Math.max(previous.x + step, previous.x + previous.right + room - reach(-1));
    }
    gates.push({ x, gapY: y, gapSize: size, top, bottom, right: reach(1), left: reach(-1), marks: spec.marks, uncle: null, items: [] });
  });
  // ---- crumbs along the way through, and what else there is to eat
  gates.forEach((gate, i) => {
    const before = gates[i - 1], after = gates[i + 1];
    const wayAt = at => {
      const other = at < 0 ? before : after;
      if (!other) return gate.gapY;
      return gate.gapY + (other.gapY - gate.gapY) * smooth(clamp((Math.abs(at) - 34) / Math.max(1, Math.abs(other.x - gate.x) - 68), 0, 1));
    };
    const arc = gate.marks.includes('c');
    const spots = extra.trail ? [-100, -66, -32, 0, 34, 68, 102] : [-46, 0, 46];
    for (const at of spots) {
      gate.items.push({ x: gate.x + at, y: wayAt(at) - (arc ? 34 * Math.cos(at / 74) : 0), type: 'crumb', key: `crumb-${i}-${at}` });
    }
    if (gate.marks.includes('m')) {
      const { bottom } = gate;
      gate.items.push({ x: gate.x + bottom.x + bottom.width / 2, y: bottom.edge, type: MEALS[i % 3], key: `heist-${i}` });
      gate.uncle = Object.freeze({ x: gate.x + bottom.x + bottom.width + 21, y: FLOOR - 61 });
    }
    if (gate.marks.includes('h')) gate.items.push({ x: gate.x, y: gate.gapY, type: 'shield', key: `shield-${i}` });
  });
  // ---- what waits between the gates
  const tickAt = to => {
    let low = startTick, high = startTick + 60 / TICK;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (distanceAt(middle * TICK) + PIGEON_X < to) low = middle + 1; else high = middle;
    }
    return low;
  };
  const count = gates.length;
  const last = gates[count - 1];
  const spot = at => {
    const before = gates[at - 1], after = gates[at];
    if (!before) return { x: after.x - 130, y: after.gapY };
    if (!after) return { x: before.x + 130, y: before.gapY };
    return { x: (before.x + before.right + after.x + after.left) / 2, y: (before.gapY + after.gapY) / 2 };
  };
  const slippers = [], crows = [], towers = [], waters = [], darks = [];
  let hoop = null;
  for (const thing of between) {
    const { x: middle, y } = spot(thing.at);
    if (thing.kind === 'hoop') {
      const inside = thing.inside && gates[thing.at];
      hoop = Object.freeze({ x: inside ? inside.x : middle, y: levelY(thing.level) + nudge });
    } else if (thing.kind === 'shoe') {
      const arrives = tickAt(middle);
      slippers.push(Object.freeze({ release: arrives - Math.round(SLIPPER_FLIGHT / TICK), arrives, size: thing.big ? SHOE_SIZE : undefined,
        y: clamp(y + thing.side * (thing.big ? 50 : 36), SLIPPER_AIM_MIN, SLIPPER_AIM_MAX) }));
    } else if (thing.kind === 'crow') crows.push(Object.freeze({ lands: tickAt(middle) }));
    else if (thing.kind === 'tower') {
      const edge = y + (thing.side === 'top' ? -1 : 1) * Math.max(38, gap * .24);
      towers.push(Object.freeze({ x: middle, side: thing.side, edge, width: TOWER }));
    } else {
      const from = tickAt((gates[thing.at - 1]?.x ?? start) + 60) * TICK;
      const until = tickAt(gates[Math.min(count - 1, thing.at + thing.gates - 1)].x + 90) * TICK;
      (thing.kind === 'dark' ? darks : waters).push(Object.freeze({ from, until, y: thing.level ? levelY(thing.level) + 70 : 0 }));
    }
  }
  const frozen = gates.map(gate => Object.freeze({ ...gate, items: Object.freeze(gate.items.map(Object.freeze)) }));
  const open = [];
  const air = i => open[i] ??= Object.freeze({ x: last.x + 250 * (i + 1), gapY: 300, gapSize: 400, top: null, bottom: null, uncle: null, items: Object.freeze([]) });
  const finishX = last.x + GATE_REACH;
  const gold = Object.freeze(frozen.flatMap(({ items }) => items).filter(({ type, x }) => type === 'crumb' && x > hoop?.x + HOOP_DEEP + COIN_DEEP)
    .sort((one, two) => one.x - two.x));
  return Object.freeze({
    n, name, about, extra, gold, place, count, gap, seed, gates: frozen, gateAt: (_, i) => i < count ? frozen[i] : air(i - count),
    startTick, start, startY: gates[0].gapY, finishX, length: finishX - PIGEON_X - start, endTick: tickAt(finishX),
    slippers, crows, towers, waters, darks, hoop, words,
  });
}

/** A flight of a stage in `run` (the app's own, or a new one). `helmet`: with a kopi-cup helmet on, borrowed after some crashes. `gold`:
 *  there are coins to get after the hoop. */
export function createFlight(course, run = createRun(course.seed), { helmet = false, gold = false } = {}) {
  Object.assign(run, createRun(course.seed), {
    time: course.startTick * TICK, distance: course.start, y: course.startY, itemPoints: -Math.floor(course.start / 30),
    weight: course.extra.weight ?? 0, shield: Number(helmet),
  });
  return { course, run, thrown: 0, crows: 0, crow: null, hoop: null, gold, caught: new Set(), bag: 0, done: false, events: [] };
}

export function startFlight({ run }) {
  launch(run);
  tap(run);
}

/** Something the engine doesn't know has hit: a helmet saves you from it as from anything else. */
function hit({ run }, cause, tick) {
  if (tick < run.shieldUntilTick) return false;
  if (run.shield) {
    Object.assign(run, { shield: 0, shieldUntilTick: tick + SAFE_TICKS, vy: cause === 'chopetop' ? 200 : -400 });
    run.shieldSaves++;
    run.pickups.push({ type: 'shieldSaved', x: run.distance + PIGEON_X, y: run.y });
    return false;
  }
  Object.assign(run, { phase: 'dead', cause });
  return true;
}

export function waterAt({ from, until, y }, time) {
  return FLOOR - (FLOOR - y) * smooth(clamp(Math.min(time - from + RISE, until + RISE - time) / RISE, 0, 1));
}

/** One tick. What happened besides the engine's own events is in flight.events: hoop, missed, coin, crow, finish. */
export function stepFlight(flight) {
  const { run, course, events } = flight;
  events.length = 0;
  if (flight.done || run.phase !== 'playing') {
    step(run, course.gateAt);
    return;
  }
  step(run, course.gateAt);
  if (run.phase !== 'playing') return;
  if (course.slippers.length) throwSlippers(flight);
  const tick = Math.round(run.time / TICK);
  const at = run.distance + PIGEON_X;
  const radius = hitRadius(run);
  const { hoop } = course;
  if (hoop && flight.hoop === null && at >= hoop.x - HOOP_DEEP) {
    if (Math.abs(run.y - hoop.y) <= HOOP_REACH) flight.hoop = true;
    else if (at >= hoop.x + HOOP_DEEP) flight.hoop = false;
    if (flight.hoop !== null) events.push(flight.hoop ? 'hoop' : 'missed');
  }
  if (flight.gold && flight.hoop) {
    for (const { x, y, key } of course.gold) {
      if (x > at + COIN_DEEP) break;
      if (x < at - COIN_DEEP || flight.caught.has(key) || Math.abs(run.y - y) > COIN_REACH) continue;
      flight.caught.add(key);
      flight.bag = Math.min(BAG, Math.round(BAG * flight.caught.size / Math.ceil(course.gold.length * FILLS)));
      events.push('coin');
    }
  }
  const next = course.crows[flight.crows];
  if (next && tick >= next.lands - CROW_COMES) {
    flight.crow ??= { y: run.y, lands: next.lands, since: tick };
    if (tick === flight.crow.since) events.push('crow');
    if (tick < next.lands - CROW_LOCK) flight.crow.y += (run.y - flight.crow.y) * FOLLOW;
    if (tick === next.lands && Math.abs(flight.crow.y - run.y) <= radius + CROW_SIZE && hit(flight, 'crow', tick)) return;
    if (tick > next.lands + SAFE_TICKS / 2) {
      flight.crow = null;
      flight.crows++;
    }
  }
  for (const { x, side, edge, width } of course.towers) {
    const dx = Math.max(0, Math.abs(at - x) - width / 2);
    const dy = Math.max(0, side === 'top' ? run.y - edge : edge - run.y);
    if (dx * dx + dy * dy <= radius * radius && hit(flight, 'chope', tick)) return;
  }
  for (const water of course.waters) {
    if (run.time > water.from - RISE && run.time < water.until + RISE && run.y + radius > waterAt(water, run.time) && hit(flight, 'flood', tick)) return;
  }
  if (run.gateIndex >= course.count) {
    flight.done = true;
    Object.assign(run, { slippers: [], thrower: null, nextThrow: null, throwsLeft: 0, wanted: 0, wantedUntilTick: 0, heat: 0, escapePending: false });
    events.push('finish');
  }
}

/** Over the line nobody has to do anything: does the pigeon flap now? */
export const coasts = ({ run }) => run.y > 285 && run.vy > 0 || run.y > 430;

/** What the renderer draws besides the gates (as in a race's `chaos`). */
export function sights(flight, time) {
  const { course, crow, run } = flight;
  const at = run.distance + PIGEON_X;
  const water = course.waters.find(({ from, until }) => time > from - RISE && time < until + RISE);
  const left = crow && crow.lands * TICK - time;
  return {
    chope: course.towers.find(tower => tower.x + 120 > at && tower.x - at < 460),
    water: water && { y: waterAt(water, time), from: water.from, until: water.until },
    dark: course.darks.find(({ until }) => time < until),
    crow: crow && left > -.6 ? { y: crow.y, left, age: time - crow.since * TICK, locked: left <= CROW_LOCK * TICK, size: CROW_SIZE } : null,
  };
}

export const progressOf = ({ run, course }) => clamp((run.distance - course.start) / course.length, 0, 1);
/** Whether a stage meets a Rush it wasn't written for. */
export const strayRush = course => !course.extra.rush && [course.startTick, course.endTick].some(tick => isRush(tick * TICK));
