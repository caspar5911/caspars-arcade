// 🧪 Flies Shoo!'s stages like a person would: it looks at the next gate, aims a little wrong, taps a little early or
// late, and now and then dreams. `sloppy` is how wrong. Used to set how wide each stage's gaps are (shoo-tune-stages.mjs)
// and to check that nobody is stuck (tests/shoo-stages.test.mjs).
import { CEILING, createRun, FLOOR, hitRadius, launch, obstacleAt, PIGEON_X, SLIPPER_GRAVITY, step, tap, TICK } from '../games/shoo/public/engine.mjs';
import { sharedLuck } from '../games/shoo/public/race.mjs';
import { createFlight, startFlight, stepFlight, waterAt } from '../games/shoo/public/stages.mjs';

export const PLAYERS = { beginner: 45, typical: 30, regular: 16 }; // (about 4, 10 and 25 gates in Endless: see `endless`)
const EVERY = 5; // ticks between two looks

function person(random, sloppy) {
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const bias = normal() * sloppy * .35;
  let seen = -1, wrong = 0, asleep = 0, dodge = null;
  /** `way(at)`: { y, left, id } of the way through next; `threats`: heights to keep away from, { id, y, reach, left }. */
  return ({ run, gate, threats = [], ceiling = CEILING, floor = FLOOR, hoop = null }) => {
    if (asleep > 0) { asleep--; return false; }
    if (random() < sloppy * .00022) { asleep = 3 + Math.floor(random() * 4); return false; }
    if (gate.id !== seen) { seen = gate.id; wrong = normal() * sloppy * .8; }
    let aim = (hoop ?? gate.y) + bias + (hoop === null ? wrong : wrong * .4);
    for (const { id, y, reach } of threats) {
      if (dodge?.id !== id) dodge = { id, side: aim > y ? 1 : -1, late: random() < sloppy * .004 };
      if (!dodge.late) aim = dodge.side > 0 ? Math.max(aim, y + reach + 64) : Math.min(aim, y - reach - 46);
    }
    aim = Math.max(ceiling + 50, Math.min(floor - 52, aim));
    const soon = run.y + run.vy * .05;
    return run.vy > -120 && soon > aim + 27 + normal() * sloppy * .22;
  };
}

/** Gates passed in Endless, avoiding the food. */
export function endless(sloppy, seed, most = 200) {
  const random = sharedLuck(seed, 77);
  const run = createRun(seed);
  const wants = person(random, sloppy);
  launch(run); tap(run);
  for (let i = 0; run.phase === 'playing' && run.gateIndex < most; i++) {
    if (i % EVERY === 0) {
      const at = run.distance + PIGEON_X;
      const gate = nextGate(run, at, index => obstacles(run, index));
      if (wants({ run, gate, threats: shoes(run) })) tap(run);
    }
    step(run);
  }
  return run.gateIndex;
}
const obstacles = (run, index) => obstacleAt(run.seed, index);

function nextGate(run, at, gateAt) {
  for (let i = run.gateIndex; ; i++) {
    const gate = gateAt(i);
    const end = Math.max(gate.top ? gate.top.x + gate.top.width : -40, gate.bottom ? gate.bottom.x + gate.bottom.width : -40);
    if (gate.x + end + 14 > at) return { id: i, y: gate.gapY, gate };
  }
}

/** Nothing in the way any more before the hoop. */
function clearTo(course, run, at) {
  for (let i = run.gateIndex; i < course.count && course.gates[i].x < course.hoop.x - 20; i++) {
    const { x, right, top, bottom } = course.gates[i];
    if ((top || bottom) && x + right + 10 > at) return false;
  }
  return true;
}

function shoes(run) {
  return run.slippers.filter(({ arrives }) => arrives >= run.time && arrives - run.time < .95).map(shoe => {
    const left = shoe.arrives - run.time;
    return { id: `s${shoe.number}`, y: shoe.y + (shoe.vy + SLIPPER_GRAVITY * (left + TICK) / 2) * left, reach: hitRadius(run) + (shoe.size ?? 9) };
  });
}

/** One try at a stage: { done, gate, hoop, cause }. `golden`: goes for the hoop. */
export function tryStage(course, sloppy, seed, { golden = false, helmet = false } = {}) {
  const random = sharedLuck(seed, course.n);
  const flight = createFlight(course, undefined, { helmet });
  const { run } = flight;
  const wants = person(random, sloppy);
  startFlight(flight);
  const taps = [0];
  for (let i = 0; run.phase === 'playing' && !flight.done; i++) {
    if (i % EVERY === 0) {
      const at = run.distance + PIGEON_X;
      const gate = nextGate(run, at, index => course.gateAt(0, index));
      const threats = shoes(run);
      if (flight.crow && run.time >= flight.crow.lands * TICK - .6 && run.time < flight.crow.lands * TICK) {
        threats.push({ id: `c${flight.crows}`, y: flight.crow.y, reach: hitRadius(run) + 16 });
      }
      const tower = course.towers.find(({ x, width }) => x + width / 2 + 16 > at && x - at < 190);
      if (tower) gate.y = tower.side === 'top' ? Math.max(gate.y, tower.edge + 62) : Math.min(gate.y, tower.edge - 62);
      const water = course.waters.find(({ from, until }) => run.time > from - .7 && run.time < until + .4);
      const hoop = golden && course.hoop && flight.hoop === null && course.hoop.x - at < 340 && course.hoop.x > at &&
        clearTo(course, run, at) ? course.hoop.y : null;
      if (wants({ run, gate, threats, hoop, floor: water ? waterAt({ ...water, from: water.from - .6 }, run.time) : FLOOR })) { tap(run); taps.push(i); }
    }
    stepFlight(flight);
  }
  return { done: flight.done, gate: run.gateIndex, hoop: flight.hoop, cause: run.cause, taps, at: run.distance };
}

/** Out of so many tries: how many make it, and where the others end. */
export function rate(course, sloppy, tries, options) {
  let done = 0, golden = 0;
  const falls = {};
  for (let seed = 1; seed <= tries; seed++) {
    const got = tryStage(course, sloppy, seed, options);
    done += got.done;
    golden += got.done && got.hoop;
    if (!got.done) falls[got.gate] = (falls[got.gate] ?? 0) + 1;
  }
  return { share: done / tries, golden: golden / tries, falls };
}

/** How often somebody who flies with care makes it. (Two of them: the very steady one can be too stiff for a steep climb.) */
export const careful = (course, tries) => Math.max(...[3, 6].map(sloppy => rate(course, sloppy, tries).share));
