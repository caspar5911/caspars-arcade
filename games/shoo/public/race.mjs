// 🏁 Race rules. Everyone flies the same course with exactly the solo rules (engine.mjs), each on their own copy: food
// one player takes is still there for the others. The differences: a crash costs a moment instead of ending the flight,
// the course ends at a finish line, and the slippers belong to the course (stealing starts no chase): everyone meets the
// same ones at the same places, so one can hit all who are there. A pure race has no food. Race flights never count as
// solo scores.
import {
  autopilot, CEILING, createRun, distanceAt, FLOOR, GRAVITY, GATE_REACH, hitRadius, launch, MAX_FALL, obstacleAt, PIGEON_X, PILOT_TICKS, SLIPPER_AIM_MAX, SLIPPER_AIM_MIN,
  SLIPPER_FLIGHT, SLIPPER_GRAVITY, SLIPPER_ORIGIN_X, SLIPPER_ORIGIN_Y, SLIPPER_WINDUP, step, tap, TICK,
} from './engine.mjs';
import { TRIAL } from './trial.mjs';

export const RACE_VERSION = TRIAL ? 16 : 15; // raise it when these rules change: everyone in a party must have the same (and see
                               // RACE_RULES in the server's shoo_rooms.py, which decides a party's results the same way)
export const FINISH_GATE = 50;  // gates in a race
const RUN_UP = 200;             // from the pigeon to the first gate's middle: that gate is in sight during the 3-2-1
const SHORTEST = 5900;          // flying ticks to the finish line, at least (the server takes no finish before that)
export const POWER_GATES = Object.freeze([6, 15, 24, 33, 41]); // where the power-ups are (see chaos.mjs), as players count them
const SPRINT_GATES = 3;         // the last ones, without food
export const STUN_TIME = 1;    // seconds a crash costs
export const SAFE_TIME = 1;    // seconds nothing can hit you after it (as after the kopi cup saves you)
export const GRACE_TIME = 15;  // seconds the others have once someone finishes
export const MODES = Object.freeze(['score', 'pure']); // points and a finish bonus, or first over the line
// 🏁 One Race: first over the line wins, and the food on the way is worth coins. Race + Score is only hidden: with `false`
// here there are two modes to choose from again, as before.
export const ONE_RACE = true;
// ☕ Kopi Boost (with friends only if the server says so: an older one knows no one who flies faster). The same cups for everyone, one
// somewhere in each of these stretches of gates: low above a table, right under something that hangs, or in the open air
// between two gates, high or low. It always takes a detour to get one.
const CUP_GATES = [[9, 13], [18, 22], [27, 31], [43, 47]];
const CUP_ABOVE = 30;          // its middle, from the edge of what it's over or under
const CUP_TOP = 135;           // never higher than this: it would be behind the counters
const CUP_AWAY = [70, 130];    // in the open air: how far from the straight way between the two gaps
const CUP_REACH = 24;          // how far beyond the pigeon's own size it is drunk
export const BOOST_TICKS = 240; // race ticks one lasts,
export const BOOST = .25;      // and how many more flying ticks there are in each: half a second won, all in all
// 🌀 Fan Wind (with friends only if the server says so, as with kopi): a big fan blows along the way through a few gates. In the wind you gather speed, out
// of it you lose it again. The same for everyone, between the power-ups and away from the kopi.
export const WIND_GATES = 3;    // how many gates one blows through
const WINDS = 3;                // in a race
const WIND_TALL = 76;           // (a flap goes up 65)
const WIND_OFF = 18;            // from the edge it follows: over the tables, or under what hangs
const WIND_SLOPE = [60, 90];    // from one gate to the next: at least so far along, and at most so far up or down
const WIND_TOP = 125;           // its middle is never higher than this
export const WIND = .5;        // how many more flying ticks there are at its fastest,
export const WIND_UP = Math.round(.4 / TICK);   // the race ticks to get there
export const WIND_DOWN = Math.round(.6 / TICK); // and back
export const FINISH_BONUS = 1000; // for the first over the line, in 'score'
export const BONUS_LOST = 100;    // of that, for each second behind the first; never below nothing
export const RACE_LIMIT = 150; // seconds, whatever happens
const REVIVE_HOP = -250;       // a small hop, so there is a moment to find the rhythm again
const REVIVE_PAST = 70;        // (this far past a gate's middle, the next gate is the one to aim for)

const FIRST_SLIPPER = 5;       // (seconds before the first one arrives, at least)
const SLIPPER_GAP = [3, 3];    // seconds to the next: at least, and up to this much more
const LEVEL_GATES = 110;       // (between two gates further apart in height there's no room to dodge)
const AIM_OFF = [30, 14];       // (aimed this far above or below the middle of the way, and up to this much more: one side has room)

const SPACING = 250;
const courses = new Map();

/** The course's slippers: [{ release, arrives, y }] in flying ticks, between two gates and at the height people fly there. */
function slippersOf(seed, startTick) {
  const random = sharedLuck(seed, 1000);
  const slippers = [];
  let after = startTick * TICK + FIRST_SLIPPER + random() * SLIPPER_GAP[1];
  let tick = startTick;
  for (let i = 0; i < FINISH_GATE - 1; i++) {
    const [gate, next] = [obstacleAt(seed, i), obstacleAt(seed, i + 1)];
    const middle = (gate.x + next.x) / 2 - PIGEON_X;
    while (distanceAt(tick * TICK) < middle) tick++;
    if (tick * TICK < after || Math.abs(gate.gapY - next.gapY) > LEVEL_GATES) continue;
    const y = (gate.gapY + next.gapY) / 2 + (random() < .5 ? -1 : 1) * (AIM_OFF[0] + random() * AIM_OFF[1]);
    slippers.push(Object.freeze({ release: tick - Math.round(SLIPPER_FLIGHT / TICK), arrives: tick,
      y: Math.max(SLIPPER_AIM_MIN, Math.min(SLIPPER_AIM_MAX, y)) }));
    after = tick * TICK + SLIPPER_GAP[0] + random() * SLIPPER_GAP[1];
  }
  return Object.freeze(slippers);
}

/** The course as the engine reads it: the solo gates up to the finish line (the last few, and in a pure race
 *  all of them, without the food), then open air. `powers`: with power-ups (chaos.mjs), and nothing else in the gaps they
 *  wait in. */
export function raceCourse(seed, mode = 'score', { powers = false, kopi = false, wind = false } = {}) {
  seed >>>= 0;
  const key = [mode, seed, powers, kopi, wind].join();
  let course = courses.get(key);
  if (course) return course;
  const last = obstacleAt(seed, FINISH_GATE - 1);
  const open = [];
  const bare = [];
  const air = n => Object.freeze({
    x: last.x + SPACING * n, gapY: 300, gapSize: 400, top: null, bottom: null, uncle: null, items: Object.freeze([]),
  });
  const eats = mode === 'score' || ONE_RACE;
  const cups = kopi ? cupsOf(seed) : null;
  const cupped = new Set(cups?.filter(({ spot }) => spot !== 'air').map(({ index }) => index));
  const powered = new Set(powers ? POWER_GATES.map(number => number - 1) : []);
  const withoutFood = index => bare[index] ??= (gate =>
    Object.freeze({ ...gate, items: Object.freeze(powered.has(index) ? [] : gate.items.filter(({ type }) => type === 'shield')) }))(obstacleAt(seed, index));
  const empty = index => bare[index] ??= Object.freeze({ ...obstacleAt(seed, index), items: Object.freeze([]) });
  const gateAt = (gateSeed, index) => index >= FINISH_GATE ? open[index] ??= air(index - FINISH_GATE + 1) :
    cupped.has(index) ? empty(index) : !eats || index >= FINISH_GATE - SPRINT_GATES || powered.has(index) ? withoutFood(index) : obstacleAt(gateSeed, index);
  // (the line is where the engine counts the last gate as passed)
  const finishX = last.x + GATE_REACH;
  const length = finishX - PIGEON_X;
  // It begins at the moment a solo flight would be there, a run-up before the first gate and level with its gap.
  const first = obstacleAt(seed, 0);
  let startTick = 0;
  while (distanceAt(startTick * TICK) < first.x - PIGEON_X - RUN_UP) startTick++;
  while (startTick && distanceAt((startTick + SHORTEST) * TICK) >= length) startTick--; // (one course in thousands)
  course = Object.freeze({ seed, mode, gateAt, finishX, length, slippers: slippersOf(seed, startTick),
    startTick, start: distanceAt(startTick * TICK), startY: first.gapY, cups, winds: wind && cups ? windsOf(seed, cups) : null });
  if (courses.size >= 4) courses.delete(courses.keys().next().value);
  courses.set(key, course);
  return course;
}

/** Where the cups are: { index, spot, x, y }: over the table ('low') or under the top ('high') of the gate with this index, or
 *  between it and the next one ('air'). */
function cupsOf(seed) {
  return Object.freeze(CUP_GATES.flatMap(([from, to], n) => {
    const luck = sharedLuck(seed, 4000 + n);
    const spots = { low: [], high: [], air: [] };
    for (let index = from - 1; index < to; index++) {
      const [gate, next] = [obstacleAt(seed, index), obstacleAt(seed, index + 1)];
      const { top, bottom } = gate;
      const up = gate.gapY - next.gapY; // (how much higher the way goes on)
      if (!POWER_GATES.includes(index + 1) && gate.items.every(({ type }) => type !== 'shield')) { // (nobody loses a helmet)
        if (up <= 50 && (bottom?.kind === 'table' || bottom?.kind === 'tray')) { // (they stand still)
          spots.low.push({ index, x: gate.x + bottom.x + bottom.width / 2, y: bottom.edge - CUP_ABOVE });
        }
        const under = top && top.edge + (top.amplitude ?? 0) + CUP_ABOVE;
        if (up >= -50 && under >= CUP_TOP) spots.high.push({ index, x: gate.x + top.x + top.width / 2, y: under });
      }
      const right = gate.x + Math.max(...[top, bottom].map(object => object ? object.x + object.width : 0));
      const left = next.x + Math.min(...[next.top, next.bottom].map(object => object ? object.x : 0));
      if (left - right >= 90) spots.air.push({ index, x: (left + right) / 2, middle: (gate.gapY + next.gapY) / 2 });
    }
    const kinds = Object.keys(spots).filter(kind => spots[kind].length);
    if (!kinds.length) return [];
    const spot = kinds[Math.floor(luck() * kinds.length)];
    const { index, x, y, middle } = spots[spot][Math.floor(luck() * spots[spot].length)];
    if (spot !== 'air') return [Object.freeze({ index, spot, x, y })];
    const away = CUP_AWAY[0] + (CUP_AWAY[1] - CUP_AWAY[0]) * luck();
    const down = middle - away < CUP_TOP || middle + away <= FLOOR - 120 && luck() < .5;
    return [Object.freeze({ index, spot, x, y: middle + (down ? away : -away) })];
  }));
}

/** The winds: { index, side, from, to, way, tall }, from the gate with this index, over the tables ('low') or under the tops
 *  ('high'). `way`: [x, y] of its middle, level past everything that stands or hangs there and slanting only in the open. */
function windsOf(seed, cups) {
  const luck = sharedLuck(seed, 5000);
  const taken = new Set(cups.flatMap(({ index, spot }) => spot === 'air' ? [index, index + 1] : [index]));
  const stretches = POWER_GATES.slice(1).map((next, n) => {
    const ways = [];
    for (let index = POWER_GATES[n]; index + WIND_GATES < next; index++) {
      if (Array.from({ length: WIND_GATES }, (_, i) => index + i).some(i => taken.has(i))) continue;
      for (const side of ['low', 'high']) {
        const wind = windOf(seed, index, side);
        if (wind) ways.push(wind);
      }
    }
    return { ways, luck: luck(), pick: luck() };
  });
  return Object.freeze(stretches.filter(({ ways }) => ways.length).sort((a, b) => a.luck - b.luck).slice(0, WINDS)
    .map(({ ways, pick }) => ways[Math.floor(pick * ways.length)]).sort((a, b) => a.from - b.from));
}

/** From where to where there's something in the way at a gate, for all of a pigeon. */
function extent({ x, top, bottom }) {
  const things = [top, bottom].filter(Boolean);
  const sway = thing => thing.kind === 'lamp' || thing.kind === 'sign' ? thing.amplitude : 0;
  return [x + Math.min(...things.map(thing => thing.x - sway(thing))) - 20, x + Math.max(...things.map(thing => thing.x + thing.width + sway(thing))) + 20];
}

function windOf(seed, index, side) {
  const way = [];
  for (let i = index; i < index + WIND_GATES; i++) {
    const gate = obstacleAt(seed, i);
    const along = side === 'low' ? gate.bottom : gate.top;
    if (!along) return null;
    const y = along.edge + (side === 'low' ? -1 : 1) * (WIND_OFF + WIND_TALL / 2); // (what moves only moves away from here)
    const [left, right] = extent(gate);
    const before = way.at(-1);
    if (y < WIND_TOP || before && (left - before[0] < WIND_SLOPE[0] || Math.abs(y - before[1]) > WIND_SLOPE[1])) return null;
    way.push([left, y], [right, y]);
  }
  const from = Math.max(way[0][0] - 60, extent(obstacleAt(seed, index - 1))[1]);
  return Object.freeze({ index, side, from, to: way.at(-1)[0] + 30, way: Object.freeze(way), tall: WIND_TALL });
}

/** The height of a wind's middle at this place. */
export function windY({ way }, x) {
  const next = way.findIndex(([at]) => at >= x);
  if (next <= 0) return next ? way.at(-1)[1] : way[0][1];
  const [[fromX, from], [toX, to]] = [way[next - 1], way[next]];
  const part = (x - fromX) / (toX - fromX);
  return from + (to - from) * part * part * (3 - 2 * part);
}

export function inWind({ run, course }) {
  const x = run.distance + PIGEON_X;
  const wind = course.winds.find(({ from, to }) => x >= from && x <= to);
  return Boolean(wind) && Math.abs(run.y - windY(wind, x)) <= wind.tall / 2;
}

/** How far along someone is after flying for so many ticks of this race. */
export const flownTo = (course, ticks) => distanceAt((course.startTick + ticks) * TICK);
/** The ticks of this race someone has been flying. */
export const flying = ({ run, course }) => Math.round(run.time / TICK) - course.startTick;

export function createRacer(course, name = '', run = createRun(course.seed)) {
  if (course.startTick) {
    Object.assign(run, { time: course.startTick * TICK, distance: course.start, y: course.startY,
      itemPoints: -Math.floor(course.start / 30) }); // (everyone's points begin at 0)
  }
  return { name, course, run, ticks: 0, crashes: 0, thrown: 0, finished: null, previousDistance: 0, previousY: 0,
    ...course.cups ? { cup: 0, sips: 0, boost: 0, lead: 0, rate: 1, gained: 0, trail: [] } : {}, ...course.winds ? { wind: 0 } : {} };
}

/** Off at GO: everyone's first flap is the same one. */
export function startRacer(racer) {
  launch(racer.run);
  tap(racer.run);
  racer.previousY = racer.run.y;
}

/** A tap does nothing while you're stunned, or once you're over the line. */
export function flap(racer) {
  if (racer.finished !== null || racer.run.phase !== 'playing' || !tap(racer.run)) return false;
  if (racer.heavy) racer.run.vy *= racer.heavy.flap;
  return true;
}

/** Knocked down by something the engine doesn't know (after its step): from here on it's a crash like any other. */
export function knock(racer, cause) {
  Object.assign(racer.run, { phase: 'dead', cause });
  racer.crashes++;
}

export function revive(racer) {
  const { run, course } = racer;
  const worldX = run.distance + PIGEON_X;
  let gate = course.gateAt(run.seed, run.gateIndex);
  if (worldX > gate.x + REVIVE_PAST) gate = course.gateAt(run.seed, run.gateIndex + 1);
  // A slipper in the air and the combo end with the crash; the belly, the points and the food already eaten stay.
  Object.assign(run, {
    phase: 'playing', cause: null, deadFor: 0, y: gate.gapY, vy: REVIVE_HOP, flapAge: 1,
    shieldUntilTick: Math.round((run.time + SAFE_TIME) / TICK),
    combo: 0, closeSeen: 0, closePending: 0, slippers: [], thrower: null, nextThrow: null, throwsLeft: 0,
    wanted: 0, wantedUntilTick: 0, wantedDuration: 0, heat: 0, escapePending: false,
  });
  racer.previousY = run.y;
  if (racer.wind) racer.wind = 0;
  if (racer.trail) racer.trail.length = 0; // (put back, not glided there)
}

/** Uncle throws at a place on the course, not at anyone: whoever is there has to move. (Called after the engine's step.) */
export function throwSlippers(racer) {
  const { run, course } = racer;
  // (no chase after a steal)
  if (run.heat) Object.assign(run, { heat: 0, wanted: 0, wantedUntilTick: 0, wantedDuration: 0, nextThrow: null, throwsLeft: 0 });
  const next = (racer.slippers ?? course.slippers)[racer.thrown];
  if (!next) return;
  const tick = Math.round(run.time / TICK);
  if (tick < next.release - Math.round(SLIPPER_WINDUP / TICK)) return;
  const x = run.distance + PIGEON_X + SLIPPER_ORIGIN_X;
  if (run.thrower?.release !== next.release * TICK) {
    run.thrower = { x: x + distanceAt(next.release * TICK) - distanceAt(run.time), release: next.release * TICK, size: next.size };
  }
  if (tick < next.release) return;
  racer.thrown++;
  run.throws = racer.thrown;
  const ahead = distanceAt(run.time + SLIPPER_FLIGHT) - distanceAt(run.time);
  run.slippers.push({
    x, y: SLIPPER_ORIGIN_Y, born: run.time, arrives: run.time + SLIPPER_FLIGHT, number: racer.thrown, size: next.size,
    vx: (ahead - SLIPPER_ORIGIN_X) / SLIPPER_FLIGHT,
    vy: (next.y - SLIPPER_ORIGIN_Y) / SLIPPER_FLIGHT - SLIPPER_GRAVITY * (SLIPPER_FLIGHT + TICK) / 2,
  });
}

/** One tick of the race clock, which also runs while a crash is being slept off (the course does not). */
export function stepRacer(racer) {
  if (racer.finished !== null) return;
  racer.previousDistance = racer.run.distance;
  racer.previousY = racer.run.y;
  racer.ticks++;
  if (racer.course.cups) {
    racer.rate = racer.boost > 0 ? 1 + BOOST : 1;
    if (racer.boost > 0) {
      racer.boost--;
      racer.lead += BOOST;
    }
    if (racer.course.winds && racer.run.phase === 'playing') {
      racer.wind = inWind(racer) ? Math.min(1, racer.wind + 1 / WIND_UP) : Math.max(0, racer.wind - 1 / WIND_DOWN);
      racer.rate += WIND * racer.wind;
      racer.lead += WIND * racer.wind;
    }
  }
  fly(racer);
}

/** ☕ The extra ticks of a boost: true if there was one now. Everything on the course goes by flying time, so it simply all
 *  comes faster. (Called after everything else has looked at the ordinary one; not while a crash is being slept off.) */
export function stepAgain(racer) {
  if (!(racer.lead > 0) || racer.finished !== null || racer.run.phase !== 'playing') return false;
  const before = [...racer.run.pickups]; // (both ticks' count)
  racer.lead--;
  racer.gained++;
  fly(racer);
  racer.run.pickups.unshift(...before);
  return true;
}

function sip(racer) {
  const { run, course: { cups } } = racer;
  if (run.phase !== 'playing') {
    Object.assign(racer, { boost: 0, lead: 0 }); // (spilt)
    if (racer.wind) racer.wind = 0;
  } else {
    const cup = cups[racer.cup];
    const dx = cup && run.distance + PIGEON_X - cup.x;
    const reach = hitRadius(run) + CUP_REACH;
    if (dx > reach) racer.cup++;
    else if (cup && Math.hypot(dx, run.y - cup.y) <= reach) {
      racer.cup++;
      racer.sips++;
      racer.boost = BOOST_TICKS;
    }
  }
  racer.trail.push({ distance: run.distance, y: run.y });
  if (racer.trail.length > 5) racer.trail.shift();
}

/** Where to draw someone `alpha` of the way through the last race tick, smoothly also while they fly faster: { distance, y,
 *  back } with how many flying ticks ago that was. */
export function shown({ run, trail, lead, rate }, alpha) {
  const back = Math.max(0, (1 - alpha) * rate - lead);
  const at = Math.max(0, trail.length - 1 - back);
  const [from, to] = [trail[Math.floor(at)] ?? run, trail[Math.ceil(at)] ?? run];
  const mix = at - Math.floor(at);
  return { distance: from.distance + (to.distance - from.distance) * mix, y: from.y + (to.y - from.y) * mix, back };
}

/** A tick for someone who flies faster (☕ 🌀): only forwards. They fall and flap as fast as ever, so there's less of that in each
 *  of their ticks. `pull`: what the engine adds to `vy` in a tick; `own`: what they should fall faster by in a tick of the race. */
function glide(run, course, rate, pull, own) {
  const vy = Math.min(MAX_FALL, run.vy + own / rate);
  run.vy = vy / rate - pull;
  step(run, course.gateAt);
  if (run.vy !== 0) run.vy = vy; // (not when it has just hit the ceiling)
}

function fly(racer) {
  const { run, course } = racer;
  const flying = run.phase === 'playing';
  const pull = GRAVITY * (1 + .05 * run.weight) * TICK;
  if (TRIAL && flying && racer.rate > 1) glide(run, course, racer.rate, pull, pull * (1 + (racer.heavy?.fall ?? 0)));
  else {
    if (flying && racer.heavy) run.vy += racer.heavy.fall * pull;
    step(run, course.gateAt);
  }
  if (flying && run.phase === 'dead') racer.crashes++;
  else if (run.phase === 'dead' && run.deadFor + TICK / 2 >= STUN_TIME) revive(racer);
  if (flying && run.phase === 'playing') throwSlippers(racer);
  if (run.gateIndex >= FINISH_GATE) racer.finished = racer.ticks;
  if (course.cups) sip(racer);
}

export const progress = racer => racer.finished !== null ? 1 :
  Math.max(0, Math.min(1, (racer.run.distance - racer.course.start) / (racer.course.length - racer.course.start)));

/** What finishing this many ticks behind the first is worth. A crash costs exactly a second, so it's whole seconds. */
export const finishBonus = behind => Math.max(0, FINISH_BONUS - BONUS_LOST * Math.floor(behind * TICK + .5));

/** Ticks lost to crashes so far. (The course takes everyone equally long, so that's also how far behind they'll be.) */
const lost = (racer, ticks) => (racer.finished ?? ticks) - flying(racer);

function table(racers, bonusOf, order) {
  const entries = racers.map(racer => ({ racer, bonus: bonusOf(racer) })).sort(order);
  entries.forEach((entry, i) => { entry.place = i && order(entries[i - 1], entry) === 0 ? entries[i - 1].place : i + 1; });
  return entries;
}

/** The result: [{ racer, place, bonus }], level on everything sharing a place. 'pure': finishers by time, then the others
 *  by how far they got. 'score': finishers by points and bonus (then time), the others by how far they got (then points). */
export function standings(racers, mode = 'pure', ticks) {
  const scored = mode === 'score';
  const first = Math.min(...racers.map(racer => racer.finished ?? Infinity));
  return table(racers, racer => scored && racer.finished !== null ? finishBonus(racer.finished - first) : 0, (a, b) => {
    const [one, two] = [a.racer, b.racer];
    if ((one.finished === null) !== (two.finished === null)) return one.finished === null ? 1 : -1;
    // (☕ during a race with kopi a rival's place is a guess of a tick or two, in the wind four: side by side is level)
    if (one.finished === null && ticks && one.course.cups) {
      const gap = lost(one, ticks) - lost(two, ticks);
      return Math.abs(gap) <= (one.course.winds ? 4 : 2) ? 0 : gap;
    }
    if (one.finished === null) return two.run.distance - one.run.distance || (scored ? two.run.score - one.run.score : 0);
    return (scored ? two.run.score + b.bonus - one.run.score - a.bonus : 0) || one.finished - two.finished;
  });
}

/** The same during the race, `ticks` in, as if everyone got home without another crash. */
export function standingsNow(racers, mode, ticks) {
  if (mode !== 'score') return standings(racers, mode, ticks);
  const flying = racers.filter(racer => !racer.out);
  const least = Math.min(...flying.map(racer => lost(racer, ticks)));
  return table(racers, racer => racer.out ? 0 : finishBonus(lost(racer, ticks) - least), (a, b) =>
    Boolean(a.racer.out) - Boolean(b.racer.out) || b.racer.run.score + b.bonus - a.racer.run.score - a.bonus ||
    lost(a.racer, ticks) - lost(b.racer, ticks));
}

/** Whether the race has ended for everyone after this many ticks. */
export function raceOver(racers, ticks) {
  if (racers.every(racer => racer.finished !== null) || ticks * TICK >= RACE_LIMIT) return true;
  const first = Math.min(...racers.map(racer => racer.finished ?? Infinity));
  return ticks >= first + GRACE_TIME / TICK;
}

// The computer's pigeons: the debug pilot with lapses of attention (chance of one per decision). A practice race has
// the first three; in a party the leader chooses how many.
export const BOTS = Object.freeze([
  { name: 'Ah Boy', lapse: .012 }, { name: 'Kopi', lapse: .025 }, { name: 'Bedok', lapse: .045 },
  { name: 'Teh Peng', lapse: .018 }, { name: 'Satay', lapse: .035 }, { name: 'Uncle Lim', lapse: .006 },
  { name: 'Prata', lapse: .03 }, { name: 'Durian', lapse: .055 }, { name: 'Laksa', lapse: .015 }, { name: 'Merlion', lapse: .022 },
]);
export const PRACTICE_BOTS = 3;

const BOTS_TRY = .5;            // of the cups, how many a computer's pigeon goes for
const DIVE = 104;               // (then it flies as if there were no more room than this)
/** The course as a computer's pigeon sees it: narrower where it wants the kopi. It still has to fly through it. */
function wayOf(course, index, run) {
  const wanted = course.cups.filter((_, n) => sharedLuck(course.seed, 4100 + n * 100 + index)() < BOTS_TRY);
  const block = (x, width, from, to) => ({ kind: 'way', x, width, edge: to < FLOOR ? to : from, amplitude: 0, parts: [{ x: 0, y: from, w: width, h: to - from }] });
  const lids = new Map(wanted.map(({ index: at, spot, x, y }) => {
    const gate = course.gateAt(course.seed, at);
    if (spot === 'low') {
      const low = gate.bottom.edge - DIVE;
      return [at, gate.top?.edge >= low ? gate : { ...gate, top: block(gate.bottom.x, gate.bottom.width, CEILING, low) }];
    }
    if (spot === 'high') {
      const high = y - CUP_ABOVE + DIVE;
      return [at, gate.bottom?.edge <= high ? gate : { ...gate, bottom: block(gate.top.x, gate.top.width, high, FLOOR) }];
    }
    return [at, { x, gapY: y, gapSize: DIVE, top: block(-15, 30, CEILING, y - DIVE / 2), bottom: block(-15, 30, y + DIVE / 2, FLOOR), uncle: null, items: [] }];
  }));
  // (and lower or higher where it wants to stay in the wind)
  course.winds?.forEach((wind, n) => {
    if (sharedLuck(course.seed, 6100 + n * 100 + index)() >= BOTS_TRY) return;
    for (let at = wind.index; at < wind.index + WIND_GATES; at++) {
      const gate = course.gateAt(course.seed, at);
      const room = Math.max(DIVE, WIND_OFF + WIND_TALL);
      if (wind.side === 'low') {
        const low = gate.bottom.edge - room;
        if (!(gate.top?.edge >= low)) lids.set(at, { ...gate, top: block(gate.bottom.x, gate.bottom.width, CEILING, low) });
      } else {
        const high = gate.top.edge + room;
        if (!(gate.bottom?.edge <= high)) lids.set(at, { ...gate, bottom: block(gate.top.x, gate.top.width, high, FLOOR) });
      }
    }
  });
  return { ...course, gateAt: (seed, i) => {
    // (one in the open air is a gate more, until it's behind)
    const air = wanted.find(({ spot, index: at, x }) => spot === 'air' && i > at && i <= at + 4 && run.gateIndex <= at + 1 && run.distance + PIGEON_X < x);
    if (air) return i === air.index + 1 ? lids.get(air.index) : course.gateAt(seed, i - 1);
    return lids.has(i) && !wanted.some(({ spot, index: at }) => spot === 'air' && at === i) ? lids.get(i) : course.gateAt(seed, i);
  } };
}

export function createBot(course, { name, lapse }, index = 0, random = Math.random) {
  const bot = createRacer(course, name);
  return Object.assign(bot, course.cups ? { way: wayOf(course, index, bot.run) } : {}, { lapse, random, offset: index * 2, asleep: 0 });
}

/** The same luck on every phone, so everyone in a party sees this pigeon fly the same race. */
export function sharedLuck(seed, index) {
  let state = (seed ^ Math.imul(index + 1, 0x9E3779B1)) >>> 0;
  return () => {
    state = state + 0x6D2B79F5 >>> 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 2 ** 32;
  };
}

/** `wants()`: whether to flap now. */
export function stepBot(bot, wants = () => autopilot(bot.run, bot.course.gateAt)) {
  if (bot.finished === null && bot.run.phase === 'playing' && (bot.ticks + bot.offset) % PILOT_TICKS === 0) {
    if (bot.asleep > 0) bot.asleep--;
    else if (bot.random() < bot.lapse) bot.asleep = 2 + Math.floor(bot.random() * 3);
    // (still going up from the last flap: thinking it over again would only cost a phone work)
    else if (bot.run.vy >= 0 && wants()) flap(bot);
  }
  stepRacer(bot);
}
