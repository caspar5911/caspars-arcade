// 🏁 The others in a party race, as their phones last told us. Their news is a little old by the time it arrives, so
// each pigeon is drawn where it should be by now: how far along follows exactly from its flying time (the course moves
// the same for everyone), and its height is followed a short way ahead. Corrections are blended in, not jumped to.
import { CEILING, FLOOR, GATE_REACH, GRAVITY, hitRadius, MAX_FALL, PIGEON_X, TICK } from './engine.mjs';
import { BOOST, createRacer, FINISH_GATE, flownTo, flying, inWind, startRacer, STUN_TIME, WIND, WIND_DOWN, WIND_UP } from './race.mjs';

export const STUN_TICKS = Math.round(STUN_TIME / TICK);
const AHEAD = 120;    // ticks a pigeon flies on without news, then it waits
const FOLLOW = 14;    // ticks its height is followed ahead (measured: further is worse, a flap is then as likely as a fall)
const BLEND = 9.6;    // ticks a correction takes to (mostly) disappear
const JUMP = 160;     // (further off than this: not worth blending)
const STALE = 180;    // ticks without news before it fades

/** `news`: [id, race ticks, flying ticks, y, vy, weight, stun ticks left, score], as the server passes it
 *  on, with kopi also: [extra ticks flown so far, ticks the boost still lasts], and with winds: how much of its speed they
 *  have, 0 to 1. */
export function createRival(course, { id, name }, colour) {
  const start = createRacer(course);
  startRacer(start); // (at GO everyone makes the same first flap)
  return {
    id, name, colour, course, remote: true, finished: null, out: false, settled: false,
    news: [id, 0, 0, start.run.y, start.run.vy, 0, 0, 0], blown: false, offX: 0, offY: 0, seen: 0,
    run: { distance: course.start, score: 0, gateIndex: 0, time: start.run.time },
    view: { name, colour, distance: course.start, y: start.run.y, vy: 0, radius: hitRadius({ weight: 0 }), crashed: 0, stale: false },
  };
}

/** Flying ticks by this race tick, as far as the news allows. */
function flown({ news, blown }, tick) {
  const [, k, f, , , , stun, , , boost = 0, wind = 0] = news;
  const since = Math.max(0, Math.min(AHEAD, tick - k - stun));
  return f + since + BOOST * Math.min(since, boost) + (stun ? 0 : WIND * breeze(wind, blown, since).sum);
}

/** 🌀 So many ticks after the news: how much wind they have now, and all of it since then. (It goes on as it was: in or out.) */
function breeze(wind, blown, since) {
  const change = Math.min(since, blown ? (1 - wind) * WIND_UP : wind * WIND_DOWN);
  const now = wind + (blown ? change / WIND_UP : -change / WIND_DOWN);
  return { now, sum: change * (wind + now) / 2 + (since - change) * now };
}

function where(rival, tick) {
  const { news, course } = rival;
  const [, k, , y, vy, weight, stun] = news;
  if (rival.settled) return { distance: Math.min(course.length, flownTo(course, news[2])), y, vy: 0 };
  const distance = Math.min(course.length, flownTo(course, flown(rival, tick)));
  if (stun > 0) return { distance, y, vy: 0 };
  const time = Math.max(0, Math.min(FOLLOW, tick - k)) * TICK;
  const pull = GRAVITY * (1 + .05 * weight);
  const radius = hitRadius({ weight });
  const fall = Math.min(MAX_FALL, vy + pull * time);
  return { distance, y: Math.max(CEILING + radius, Math.min(FLOOR - radius, y + (vy + fall) / 2 * time)), vy: fall };
}

/** News of a rival, while the race clock is at `tick`. Older news than we have is ignored. */
export function hearRival(rival, news, tick) {
  if (rival.settled || news[1] < rival.news[1]) return;
  const before = where(rival, tick);
  const wasStunned = rival.news[6] > 0;
  rival.news = news;
  rival.blown = Boolean(rival.course.winds) && inWind({ course: rival.course, run: { distance: flownTo(rival.course, news[2]), y: news[3] } });
  const now = where(rival, tick);
  rival.offX += before.distance - now.distance;
  rival.offY += before.y - now.y;
  if (Math.abs(rival.offX) > JUMP) rival.offX = 0;
  if (wasStunned && news[6] === 0 || Math.abs(rival.offY) > JUMP) rival.offY = 0; // (back in the gap at once, as at home)
}

/** The server's last word on a rival: over the line, out, or out of time. They stay where they were last seen. */
export function settleRival(rival, { status, k, f, score }, tick) {
  const { y } = where(rival, tick);
  rival.finished = status === 'finished' ? k : null;
  rival.out = status === 'out';
  rival.news = [rival.id, k, f, y, 0, rival.news[5], 0, score];
  rival.settled = true;
  rival.offX = 0;
  countRival(rival, k);
}

/** For the places and the track: exactly level with you when neither has lost time. */
export function countRival(rival, tick) {
  const { run, course, news } = rival;
  const ticks = rival.settled ? news[2] : Math.floor(flown(rival, tick));
  run.time = (course.startTick + ticks) * TICK;
  run.distance = rival.finished !== null ? course.length : Math.min(course.length, flownTo(course, ticks));
  run.score = news[7];
  run.gateIndex = gateAfter(course, run.distance, run.gateIndex);
}

/** The gate being flown to after so far (`from`: a gate known to be passed or reached already). */
export function gateAfter(course, distance, from = 0) {
  let gate = from;
  while (gate < FINISH_GATE - 1 && distance + PIGEON_X >= course.gateAt(course.seed, gate).x + GATE_REACH) gate++;
  return gate;
}

/** For drawing, at a race tick that may fall between two. */
export function viewRival(rival, tick) {
  const { view, news } = rival;
  const left = Math.exp(-Math.max(0, tick - rival.seen) / BLEND);
  rival.seen = Math.max(rival.seen, tick);
  rival.offX *= left;
  rival.offY *= left;
  const place = where(rival, tick);
  view.distance = rival.finished !== null ? rival.course.length : place.distance + rival.offX;
  view.y = place.y + rival.offY;
  view.vy = place.vy;
  view.radius = hitRadius({ weight: news[5] });
  view.crashed = news[6] > 0 ? Math.min(STUN_TICKS, STUN_TICKS - news[6] + Math.max(0, tick - news[1])) * TICK || TICK : 0;
  view.boosted = !rival.settled && news[9] > tick - news[1];
  view.wind = rival.settled || news[6] > 0 ? 0 : breeze(news[10] ?? 0, rival.blown, Math.max(0, Math.min(AHEAD, tick - news[1]))).now;
  view.stale = rival.settled ? rival.finished === null : tick - news[1] > STALE;
  return view;
}

/** What to tell the others about your own flight. */
export function newsOf(racer) {
  const { run, ticks } = racer;
  const flown = flying(racer);
  const { cups, winds } = racer.course;
  const lost = (ticks - flown + (cups ? racer.gained : 0)) % STUN_TICKS;
  return {
    k: ticks, f: flown, y: Math.round(run.y * 10) / 10, vy: Math.round(run.vy), w: run.weight,
    stun: run.phase === 'dead' ? STUN_TICKS - lost : 0, score: run.score,
    ...cups ? { g: racer.gained, b: racer.boost } : {},
    ...winds ? { u: Math.round(racer.wind * 100) / 100 } : {},
  };
}
