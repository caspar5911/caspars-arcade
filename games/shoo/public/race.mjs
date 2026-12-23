// 🏁 Race rules. Everyone flies the same course with exactly the solo rules (engine.mjs), each on their own copy: food
// one player takes is still there for the others. The only differences: a crash costs a moment instead of ending the
// flight, and the course ends at a finish line. Race flights never count as solo scores.
import {
  autopilot, createRun, GATE_REACH, launch, obstacleAt, PIGEON_X, PILOT_TICKS, step, tap, TICK,
} from './engine.mjs';

export const RACE_VERSION = 2; // raise it when these rules change: everyone in a party must have the same (and see
                               // RACE_RULES in the server's shoo_rooms.py, which decides a party's results the same way)
export const FINISH_GATE = 50;
export const STUN_TIME = 1;    // seconds a crash costs
export const SAFE_TIME = 1;    // seconds nothing can hit you after it (as after the kopi cup saves you)
export const GRACE_TIME = 15;  // seconds the others have once someone finishes
export const MODES = Object.freeze(['score', 'pure']); // points and a finish bonus, or first over the line
export const FINISH_BONUS = 1000; // for the first over the line, in 'score'
export const BONUS_LOST = 100;    // of that, for each second behind the first; never below nothing
export const RACE_LIMIT = 150; // seconds, whatever happens
const REVIVE_HOP = -250;       // a small hop, so there is a moment to find the rhythm again
const REVIVE_PAST = 70;        // (this far past a gate's middle, the next gate is the one to aim for)

const SPACING = 250;
const courses = new Map();

/** The course as the engine reads it: the solo gates up to the finish line, then open air. */
export function raceCourse(seed) {
  seed >>>= 0;
  let course = courses.get(seed);
  if (course) return course;
  const last = obstacleAt(seed, FINISH_GATE - 1);
  const open = [];
  const gateAt = (gateSeed, index) => index < FINISH_GATE ? obstacleAt(gateSeed, index) :
    open[index - FINISH_GATE] ??= Object.freeze({
      x: last.x + SPACING * (index - FINISH_GATE + 1), gapY: 300, gapSize: 400, top: null, bottom: null, uncle: null,
      items: Object.freeze([]),
    });
  // (the line is where the engine counts the last gate as passed)
  const finishX = last.x + GATE_REACH;
  course = Object.freeze({ seed, gateAt, finishX, length: finishX - PIGEON_X });
  if (courses.size >= 4) courses.delete(courses.keys().next().value);
  courses.set(seed, course);
  return course;
}

export function createRacer(course, name = '', run = createRun(course.seed)) {
  return { name, course, run, ticks: 0, crashes: 0, finished: null, previousDistance: 0, previousY: 0 };
}

/** Off at GO: everyone's first flap is the same one. */
export function startRacer(racer) {
  launch(racer.run);
  tap(racer.run);
  racer.previousY = racer.run.y;
}

/** A tap does nothing while you're stunned, or once you're over the line. */
export function flap(racer) {
  return racer.finished === null && racer.run.phase === 'playing' && tap(racer.run);
}

function revive({ run, course }) {
  const worldX = run.distance + PIGEON_X;
  let gate = course.gateAt(run.seed, run.gateIndex);
  if (worldX > gate.x + REVIVE_PAST) gate = course.gateAt(run.seed, run.gateIndex + 1);
  // The chase and the combo end with the crash; the belly, the points and the food already eaten stay.
  Object.assign(run, {
    phase: 'playing', cause: null, deadFor: 0, y: gate.gapY, vy: REVIVE_HOP, flapAge: 1,
    shieldUntilTick: Math.round((run.time + SAFE_TIME) / TICK),
    combo: 0, closeSeen: 0, closePending: 0, slippers: [], thrower: null, nextThrow: null, throwsLeft: 0,
    wanted: 0, wantedUntilTick: 0, wantedDuration: 0, heat: 0, escapePending: false,
  });
}

/** One tick of the race clock, which also runs while a crash is being slept off (the course does not). */
export function stepRacer(racer) {
  if (racer.finished !== null) return;
  const { run, course } = racer;
  racer.previousDistance = run.distance;
  racer.previousY = run.y;
  racer.ticks++;
  const flying = run.phase === 'playing';
  step(run, course.gateAt);
  if (flying && run.phase === 'dead') racer.crashes++;
  else if (run.phase === 'dead' && run.deadFor + TICK / 2 >= STUN_TIME) {
    revive(racer);
    racer.previousY = run.y;
  }
  if (run.gateIndex >= FINISH_GATE) racer.finished = racer.ticks;
}

export const progress = racer => racer.finished !== null ? 1 :
  Math.max(0, Math.min(1, racer.run.distance / racer.course.length));

/** What finishing this many ticks behind the first is worth. A crash costs exactly a second, so it's whole seconds. */
export const finishBonus = behind => Math.max(0, FINISH_BONUS - BONUS_LOST * Math.floor(behind * TICK + .5));

/** Ticks lost to crashes so far. (The course takes everyone equally long, so that's also how far behind they'll be.) */
const lost = ({ run, finished }, ticks) => (finished ?? ticks) - Math.round(run.time / TICK);

function table(racers, bonusOf, order) {
  const entries = racers.map(racer => ({ racer, bonus: bonusOf(racer) })).sort(order);
  entries.forEach((entry, i) => { entry.place = i && order(entries[i - 1], entry) === 0 ? entries[i - 1].place : i + 1; });
  return entries;
}

/** The result: [{ racer, place, bonus }], level on everything sharing a place. 'pure': finishers by time, then the others
 *  by how far they got. 'score': finishers by points and bonus (then time), the others by how far they got (then points). */
export function standings(racers, mode = 'pure') {
  const scored = mode === 'score';
  const first = Math.min(...racers.map(racer => racer.finished ?? Infinity));
  return table(racers, racer => scored && racer.finished !== null ? finishBonus(racer.finished - first) : 0, (a, b) => {
    const [one, two] = [a.racer, b.racer];
    if ((one.finished === null) !== (two.finished === null)) return one.finished === null ? 1 : -1;
    if (one.finished === null) return two.run.distance - one.run.distance || (scored ? two.run.score - one.run.score : 0);
    return (scored ? two.run.score + b.bonus - one.run.score - a.bonus : 0) || one.finished - two.finished;
  });
}

/** The same during the race, `ticks` in, as if everyone got home without another crash. */
export function standingsNow(racers, mode, ticks) {
  if (mode !== 'score') return standings(racers, mode);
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

export function createBot(course, { name, lapse }, index = 0, random = Math.random) {
  return Object.assign(createRacer(course, name), { lapse, random, offset: index * 2, asleep: 0 });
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

export function stepBot(bot) {
  if (bot.finished === null && bot.run.phase === 'playing' && (bot.ticks + bot.offset) % PILOT_TICKS === 0) {
    if (bot.asleep > 0) bot.asleep--;
    else if (bot.random() < bot.lapse) bot.asleep = 2 + Math.floor(bot.random() * 3);
    // (still going up from the last flap: thinking it over again would only cost a phone work)
    else if (bot.run.vy >= 0 && autopilot(bot.run, bot.course.gateAt)) flap(bot);
  }
  stepRacer(bot);
}
