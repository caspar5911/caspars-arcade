// 🌪️ Power-ups in a race. Flying into one sets it off at once, or, with `hold`, puts it in your hand until you
// fire it (or reach the next one).
// In a party every phone only decides about its own pigeon: it tells the server which box it flew into, the server picks
// who is attacked (shoo_rooms.py), and the attack is launched, dodged or not on the phone of the one it's meant for, in
// their own flying time. So however slow a line is, the warning is as long as here. The computer's pigeons are flown by
// every phone, the same everywhere: what happens to them begins at a race tick the server names a little ahead.
import {
  autopilot, CEILING, createPose, distanceAt, FLOOR, GATE_REACH, hitRadius, obstaclePose, PIGEON_X, SLIPPER_AIM_MAX, SLIPPER_AIM_MIN,
  SLIPPER_FLIGHT, SLIPPER_GRAVITY, SLIPPER_RADIUS, SLIPPER_WINDUP, TICK,
} from './engine.mjs';
import { knock, POWER_GATES, revive, SAFE_TIME, sharedLuck, stepAgain } from './race.mjs';
import { TRIAL } from './trial.mjs';

const ticks = seconds => Math.round(seconds / TICK);
export const POWER_REACH = 26;  // how far beyond the pigeon's own size a power-up is picked up
export const SHOE_SIZE = 15;    // Uncle's big slipper (an ordinary one is 9)
export const CROW_SIZE = 16;    // (it's half as big again as a pigeon)
const LAST_GATE = TRIAL ? 48 : 45;           // nothing lands after it: the finish is a flying race
const GHOST = ticks(3);
export const GHOST_ENDING = .7; // seconds of flashing before it's over
export const CROW_LOCK = ticks(.6);         // the crow stops following this long before it strikes,
export const CROW_CHASE = ticks(.4) + CROW_LOCK; // and is there at least this long before (it comes as soon as it's sent)
const CHOPE_WARNING = ticks(1.8);
const FOLLOW = .06;             // how quickly it follows your height, each tick
const THROW = ticks(SLIPPER_WINDUP + SLIPPER_FLIGHT);
const SOON = ticks(6);          // an attack that can't land by then isn't launched
const ASK_AGAIN = ticks(1);     // (in a party) until the server has answered,
const FRESH = ticks(3);         // or for so long
const TURN = ticks(.2);
const APART = ticks(1);          // between an attack and one of the course's own slippers, which everyone meets
const CROW_APART = ticks(.6);    // (a crow is quick)
const HELMET = ticks(1);        // safe for so long once it has saved you (as in the engine)
const LEVEL_GATES = 110;        // (between two gates further apart in height there's no room to dodge a slipper)
const NOTICED = .3;             // of the attacks on a computer's pigeon, how many it sees coming
export const FIRST_KINDS = Object.freeze(['uncle', 'crow', 'ghost']);
export const KINDS = Object.freeze([...FIRST_KINDS, 'rice', 'mynah', 'blackout', 'chope', 'buffet', 'monsoon', 'otter']);
const SELF = ['ghost', 'rice', 'otter'];
const TIMED = { mynah: ticks(3), blackout: ticks(2), buffet: ticks(5), monsoon: ticks(4) };
const WARNING = ticks(.6);
// What a buffet does: so many times your size (hit zone and all), so much more gravity, and flaps so strong.
export const BUFFETS = Object.freeze({
  fat: Object.freeze({ big: 1, fall: .4, flap: .8 }), giant: Object.freeze({ big: 2, fall: .15, flap: .9 }) });
export const BUFFET = BUFFETS.giant;
const SWELL = .5;               // (seconds to blow up, and to come back down at the end)
const RISE = ticks(.8);
const CHOPE_WIDTH = 44;
const BONUS_DELAY = ticks(.3);
const HISTORY = SOON + 1;
const MAX_RADIUS = hitRadius({ weight: 5 });
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const smooth = n => n * n * (3 - 2 * n);
/** How many times their size someone is during a buffet: { from, until } in their flying seconds, big. */
export const sizeAt = (buffet, time) => buffet ?
  1 + (buffet.big - 1) * smooth(clamp(Math.min(time - buffet.from, buffet.until - time) / SWELL, 0, 1)) : 1;
/** The same for drawing: (the old buffet only made them look fatter) */
export const looksAt = (buffet, time) => buffet?.big === 1 ? time >= buffet.from && time < buffet.until ? 1.18 : 1 : sizeAt(buffet, time);
const worldAt = tick => distanceAt(tick * TICK) + PIGEON_X;

/** Where an attack can land: halfway between two gates, where there's room to get away. */
function landings(course) {
  const spots = [];
  let tick = course.startTick;
  for (let i = 0; i + 1 < LAST_GATE; i++) {
    const [gate, next] = [course.gateAt(course.seed, i), course.gateAt(course.seed, i + 1)];
    while (distanceAt(tick * TICK) < (gate.x + next.x) / 2 - PIGEON_X) tick++;
    spots.push({ tick, index: i, gate, next, x: (gate.x + next.x) / 2,
      level: Math.abs(gate.gapY - next.gapY) <= LEVEL_GATES,
      y: Math.max(SLIPPER_AIM_MIN, Math.min(SLIPPER_AIM_MAX, (gate.gapY + next.gapY) / 2)) });
  }
  return spots;
}

const now = ({ run }) => Math.round(run.time / TICK); // (a racer's own flying time, which stands still after a crash)

function tower(spot, side) {
  // Moving edges only retreat from these nominal gaps. Keep room for a full belly.
  const { gate, next, y, x, index, tick } = spot;
  const top = Math.max(gate.top?.edge ?? CEILING, next.top?.edge ?? CEILING);
  const bottom = Math.min(gate.bottom?.edge ?? FLOOR, next.bottom?.edge ?? FLOOR);
  const margin = MAX_RADIUS + 6;
  const low = top + margin;
  const high = bottom - margin;
  const edge = side === 'top' ? Math.min(y + 12, high - 20 - margin) : Math.max(y - 12, low + 20 + margin);
  if (high - low < 20 || (side === 'top' ? edge < y : edge > y)) return;
  let enters = tick;
  let lands = tick;
  while (worldAt(enters - 1) >= x - CHOPE_WIDTH / 2 - MAX_RADIUS) enters--;
  while (worldAt(lands) <= x + CHOPE_WIDTH / 2 + MAX_RADIUS) lands++;
  return { enters, lands, chope: { x, side, edge, width: CHOPE_WIDTH }, index, top, bottom };
}

function reachOf(gate) {
  let left = Infinity;
  let right = -Infinity;
  for (const object of [gate.top, gate.bottom]) {
    if (!object) continue;
    const sway = object.kind === 'sign' || object.kind === 'lamp' ? object.amplitude : 0;
    left = Math.min(left, object.x - sway - MAX_RADIUS);
    right = Math.max(right, object.x + object.width + sway + MAX_RADIUS);
  }
  return { left: gate.x + Math.max(-GATE_REACH, left), right: gate.x + Math.min(GATE_REACH, right) };
}

function waterAt({ starts, lands, level }, at) {
  const mix = clamp(Math.min(at - starts + RISE, lands + RISE - at) / RISE, 0, 1);
  return FLOOR - (FLOOR - level) * smooth(mix);
}

/** `party`: in a race with friends, { me, send(message), late() }: this phone's own racer (everyone has an `id`, the computer's
 *  below 0), a way to the server, and whether the phone is behind the race just now (catching up, a warning would fly past). Otherwise all fly here. `hold`: the first racer, or `me`, keeps
 *  what they get until fire(). */
export function createChaos(course, racers, party, { hold = false, kinds = FIRST_KINDS, buffet = BUFFET } = {}) {
  const holder = hold ? party?.me ?? racers[0] : null;
  const hand = [];             // { kind, n }
  let firing = false;
  const expanded = kinds.some(kind => !FIRST_KINDS.includes(kind));
  const luck = sharedLuck(course.seed, 2000);
  const spots = landings(course);
  const indexOf = racer => racer.id ?? racers.indexOf(racer);
  const draw = (racer, n, salt, by = racer) => sharedLuck(course.seed,
    Math.imul(indexOf(racer) + 64, 0x45D9F3B) ^ (by === racer ? 0 : Math.imul(indexOf(by) + 64, 0x119DE1F3)) ^ Math.imul(n + 1, 0x27D4EB2D) ^ salt)();
  const gates = expanded ? Array.from({ length: LAST_GATE }, (_, i) => {
    const gate = course.gateAt(course.seed, i);
    return { ...reachOf(gate), bottom: gate.gapY + gate.gapSize / 2 };
  }) : [];
  const lastX = course.gateAt(course.seed, LAST_GATE - 1).x;
  const towers = expanded ? spots.filter(spot => spot.level).map(spot => [tower(spot, 'top'), tower(spot, 'bottom')]) : [];
  // (what's in a box is pure luck, for everyone the same, wherever they are in the race)
  const boxes = POWER_GATES.map((number, n) => {
    const { x, gapY } = course.gateAt(course.seed, number - 1);
    return { x, y: gapY, kinds: racers.map(racer => kinds[Math.floor((expanded ? draw(racer, n, 1) : luck()) * kinds.length)]) };
  });
  const states = new Map(racers.map(racer => [racer, {
    box: 0, attack: null, gone: null, ghostUntil: 0, down: false, rice: false, water: null, chope: null, crashedAt: -1, fell: 1, treated: null,
    history: party && !racer.remote && racer !== party.me ? [] : null, bonusAt: new Map(),
  }]));
  for (const racer of racers) racer.slippers = [...course.slippers]; // (thrown by race.mjs: the course's own, and Uncle's big ones)
  const events = []; // what happened in the last tick: { type: 'launch'|'hit'|'dodge'|'through'|'saved', kind, by, to }

  const local = racers.filter(({ remote }) => !remote); // (flown on this phone: in a party me and the computer's)
  let clock = 0;               // (in a party) race ticks,
  const used = new Map();      // what these flew into, by racer and box: { kind, at },
  const unanswered = new Map(); // what the server hasn't confirmed: { message, since, at },
  const inbox = [];            // what it said,
  const planned = [];          // what will happen to the computer's pigeons: { at, act },
  const heard = new Set();     // and the attacks heard of
  const flying = racer => racer.finished === null && !racer.out && racer.run.phase === 'playing';
  /** Where an attack on them would land, or undefined if there's no room for one. A ghost is attacked like anyone else (it
   *  goes right through), and someone who is down has the whole warning once they fly again. */
  function timedSpot(kind, first, deadline) {
    const lasts = TIMED[kind];
    const slips = kind === 'mynah' || kind === 'blackout';
    let shallow;
    for (let starts = first; starts <= deadline; starts++) {
      const lands = starts + lasts;
      if (worldAt(lands) >= lastX) break;
      const shoe = slips && course.slippers.find(({ arrives }) => arrives >= starts && arrives <= lands + BONUS_DELAY);
      if (shoe) {
        starts = shoe.arrives;
        continue;
      }
      if (kind !== 'monsoon') return { starts, lands, deadline };
      const from = worldAt(starts);
      const until = worldAt(lands - 1);
      let level = CEILING;
      for (const gate of gates) if (gate.left <= until && gate.right >= from) level = Math.max(level, gate.bottom + 8);
      level = Math.min(FLOOR, level);
      const spot = { starts, lands, deadline, level };
      if (level <= FLOOR - 40) return spot;
      shallow ??= spot;
    }
    return shallow;
  }

  const safeUntil = ({ run }) => run.phase === 'dead' ? Math.round(run.time / TICK) + ticks(SAFE_TIME) : run.shieldUntilTick;

  function opening(racer, kind, by, n, past) {
    const state = states.get(racer);
    if (racer.finished !== null || racer.out || state.attack || past?.busy) return;
    const at = past?.tick ?? now(racer);
    const deadline = at + SOON;
    if (kind === 'chope') {
      const side = draw(racer, n, 2, by) < .5 ? 0 : 1;
      for (const pair of towers) for (const spot of [pair[side], pair[1 - side]]) {
        if (spot && spot.enters >= at + CHOPE_WARNING && spot.lands <= deadline && worldAt(spot.lands) < lastX &&
            racer.slippers.every(({ arrives }) => arrives < spot.enters - APART || arrives >= spot.lands + APART)) return spot;
      }
      return;
    }
    if (kind in TIMED) {
      const shield = (past?.ghost ?? state.ghostUntil) ? 0 :
        past?.shield ?? safeUntil(racer);
      const starts = Math.max(at + (kind === 'monsoon' ? RISE : WARNING), shield);
      return timedSpot(kind, starts, deadline);
    }
    const lead = kind === 'uncle' ? THROW : CROW_CHASE;
    const spot = spots.find(({ tick, level }) => tick >= at + lead && tick <= deadline && (level || kind === 'crow') &&
      racer.slippers.every(({ arrives }) => Math.abs(arrives - tick) >= (kind === 'crow' ? CROW_APART : APART)));
    if (spot) return { lands: spot.tick, y: spot.y };
  }

  function attack(kind, by, to, spot, n, past, at) {
    const y = kind === 'uncle' ? spot.y : past?.y ?? to.run.y;
    const state = states.get(to);
    const noticed = (expanded ? draw(to, n, 3, by) :
      party ? sharedLuck(course.seed, 5000 + n * 10007 + (by.id + 50) * 211 + to.id)() : luck()) < NOTICED;
    const coming = state.attack = { ...spot, kind, by, n, y, noticed, since: past?.tick ?? now(to) };
    if (kind === 'chope') state.chope = spot.chope;
    if (kind === 'mynah') {
      const rank = Math.floor(draw(to, n, 4, by) * 3);
      coming.fakes = [-rank, 1 - rank, 2 - rank].filter(Boolean).map(offset => offset * 38);
      coming.offsets = [0, 0];
    }
    if (kind === 'crow' && past) {
      for (let tick = at; tick < clock; tick++) {
        const frame = state.history[tick % HISTORY];
        if (frame?.clock !== tick) continue;
        for (const { tick: then, y: seen } of [frame, ...frame.more ? [frame.more] : []]) {
          if (then < coming.lands - CROW_LOCK) coming.y += (seen - coming.y) * FOLLOW;
        }
      }
    }
    if (kind === 'uncle') {
      to.slippers.push({ release: spot.lands - ticks(SLIPPER_FLIGHT), arrives: spot.lands, y, size: SHOE_SIZE });
      to.slippers.sort((a, b) => a.arrives - b.arrives);
    }
    if (!party || to === party.me) events.push({ type: 'launch', kind, by, to }); // (my own were told when the server answered)
  }

  /** Whether it was any use: if not (nobody can be attacked now), it can be kept, or else they're a ghost instead. */
  function use(kind, racer, n, keep) {
    if (kind === 'rice') return carryRice(racer) || !keep;
    const others = racers.filter(other => other !== racer);
    if (kind === 'crow') { // (the nearest ahead or level, or else behind)
      const open = others.map(to => ({ to, spot: opening(to, kind, racer, n), far: to.run.distance - racer.run.distance,
        tie: expanded ? draw(to, n, 5, racer) : luck() }))
        .filter(({ spot }) => spot).sort((a, b) => (a.far < -1) - (b.far < -1) ||
          (Math.abs(a.far - b.far) > 1 ? Math.abs(a.far) - Math.abs(b.far) : a.tie - b.tie));
      if (open.length) {
        attack(kind, racer, open[0].to, open[0].spot, n);
        return true;
      }
    } else if (kind !== 'ghost') {
      const open = others.map(to => [to, opening(to, kind, racer, n)]).filter(([, spot]) => spot);
      for (const [to, spot] of open) attack(kind, racer, to, spot, n);
      if (open.length) return true;
    }
    if (kind !== 'ghost' && keep) return false;
    becomeGhost(racer);
    return true;
  }

  function becomeGhost(racer, since = clock) { // (since: heard of too late, it's over when it is on the other phones)
    const state = states.get(racer);
    const then = since < clock && state.history?.[since % HISTORY]; // (☕ they may have flown more ticks than went by)
    const at = state.crashedAt >= since ? now(racer) : then?.clock === since ? then.tick : now(racer) - (clock - since);
    state.ghostUntil = racer.run.shieldUntilTick = at + GHOST;
    events.push({ type: 'launch', kind: 'ghost', by: racer, to: racer });
    if (state.attack?.starts <= at && at < state.attack.lands) settle(racer, 'through');
  }

  function carryRice(racer) {
    const state = states.get(racer);
    if (state.rice) return false;
    state.rice = true;
    events.push({ type: 'launch', kind: 'rice', by: racer, to: racer });
    return true;
  }

  // ---------------------------------------------------------------- in a party
  const withId = id => racers.find(racer => racer.id === id);
  // Everyone flies the computer's pigeons and would say the same about them, so one after the other gets a turn to, until
  // the server has told everybody.
  const turn = party ? racers.filter(({ id }) => id > 0 && id < party.me.id).length : 0;

  /** Says something until the server has answered it. */
  function tell(key, message, racer, after = clock) {
    const other = racer !== party.me;
    const at = Math.max(after, clock + (other ? Math.min(turn, 5) * TURN : 0));
    unanswered.set(key, { message: other ? { ...message, a: racer.id } : message, since: Math.max(clock, after), at });
    return at;
  }

  function speak() {
    for (const [key, one] of unanswered) {
      if (clock < one.at) continue;
      if (clock - one.since > FRESH) {
        unanswered.delete(key);
        refund(used.get(key), one.message.n); // (no word from the server)
      } else {
        party.send(one.message);
        one.at = clock + ASK_AGAIN;
      }
    }
  }

  function useInParty(kind, racer, n, keep) {
    const key = `${racer.id} ${n}`;
    const { bonusAt } = states.get(racer);
    used.set(key, { kind, at: clock, keep });
    const at = tell(key, { t: 'skill', n, s: kind, k: racer.ticks, ...keep ? { keep } : {} }, racer, bonusAt.get(n));
    if (n >= 5 && n < 10) bonusAt.set(n + 5, at + BONUS_DELAY);
    if (kind === 'ghost') becomeGhost(racer);
    else if (!SELF.includes(kind)) events.push({ type: 'ask', kind, by: racer });
  }

  function useBox(kind, racer, n, keep) {
    if (kind === 'otter') {
      events.push({ type: 'launch', kind, by: racer, to: racer });
      if (party) useInParty(kind, racer, n, false);
      for (const bonus of [n + 5, n + 10]) {
        const extra = KINDS[Math.floor(draw(racer, bonus, 6) * (KINDS.length - 1))];
        if (racer === holder) {
          hand.push({ kind: extra, n: bonus });
          events.push({ type: 'held', kind: extra, by: racer });
        } else useBox(extra, racer, bonus, false);
      }
    } else if (!party) {
      if (kind === 'rice' && racer === holder) keep = true;
      if (!use(kind, racer, n, keep)) giveBack({ kind }, n);
    } else if (kind !== 'rice') useInParty(kind, racer, n, keep);
    else if (carryRice(racer) || racer !== holder) useInParty(kind, racer, n, false);
    else giveBack({ kind }, n);
  }

  function refund(mine, n) {
    if (!mine?.keep || mine.returned) return;
    mine.returned = true;
    giveBack(mine, n);
  }

  /** It couldn't be used after all, so put it first in the hand. */
  function giveBack({ kind }, n) {
    if (expanded || !hand.length) hand.unshift({ kind, n });
    events.push({ type: 'nobody', kind, by: holder });
  }

  /** Who used what: [their id, the box, the kind, the ids of who is attacked, the race tick at which it begins for the
   *  computer's pigeons]. */
  function hearUse([id, n, kind, targets, at]) {
    const { me } = party;
    const by = withId(id);
    if (!by || !(kinds.includes(kind) || kind === 'none' || kind === 'ghost' || expanded && n >= 5 && KINDS.includes(kind))) return;
    const key = `${id} ${n}`;
    const mine = used.get(key);
    const waiting = unanswered.delete(key);
    if (kind === 'none') {
      if (by === me) refund(mine, n); // (also when it had gone off, but reached nobody at all)
      return;
    }
    if (kind === 'rice' || kind === 'otter') {
      if (kind === 'rice' && by.remote && !heard.has(key)) states.get(by).rice = true;
      heard.add(key);
      return;
    }
    if (kind === 'ghost') {
      if (by.remote) states.get(by).ghostUntil = now(by) + GHOST;
      else if (by !== me) {
        if (!heard.has(`${key} ghost`)) planned.push({ at, id, n, act: () => { if (used.get(key)?.kind !== 'ghost' && flying(by)) becomeGhost(by, at); } });
        heard.add(`${key} ghost`); // (an answer can come twice)
      }
      else if (mine && mine.kind !== 'ghost') { // (nobody could be attacked)
        mine.kind = 'ghost';
        if (flying(me) && clock - mine.at <= FRESH) becomeGhost(me);
      }
      return;
    }
    if (by === me && waiting) events.push({ type: 'launch', kind, by, to: withId(targets[0]), asked: true });
    if (heard.has(`${key} ${at}`)) return;
    heard.add(`${key} ${at}`);
    for (const target of targets) {
      const to = withId(target);
      if (to?.remote && to !== by && kind === 'buffet' && buffet.big > 1) { // (only to draw them: their own phone knows exactly)
        const from = to.run.time + WARNING * TICK;
        states.get(to).treated = { from, until: from + TIMED.buffet * TICK, big: buffet.big };
      }
      if (!to || to.remote || to === by) continue;
      if (to === me) launch(kind, by, me, n, party.late());
      else planned.push({ at, id, n, act: () => launch(kind, by, to, n, false, at) });
    }
  }

  function launch(kind, by, to, n, late, at = clock) {
    const state = states.get(to);
    const frame = at < clock && Number.isInteger(at) && state.history?.[at % HISTORY];
    const past = frame?.clock === at && state.crashedAt < at ? frame : undefined;
    const spot = !late && opening(to, kind, by, n, past);
    if (spot) attack(kind, by, to, spot, n, past, at);
    else report(to, by, n, 'off');
  }

  function report(to, by, n, how) {
    const message = { t: 'struck', by: by.id, n, how };
    if (to === party.me) party.send(message);
    else tell(`${to.id} ${by.id} ${n}`, message, to);
  }

  /** How an attack went: [their id, the box, how], one of mine; or about a computer's pigeon, with who sent it. */
  function hearHow([id, n, how, by]) {
    const to = withId(id);
    if (id < 0) unanswered.delete(`${id} ${by} ${n}`); // (seen here as well)
    else if (to && used.has(`${party.me.id} ${n}`)) events.push({ type: how, kind: used.get(`${party.me.id} ${n}`).kind, by: party.me, to });
  }

  function settle(racer, type) {
    const state = states.get(racer);
    const { kind, by, n, y, lands, since } = state.attack;
    if (party) report(racer, by, n, type ?? 'gone');
    if (type) events.push({ type, kind, by, to: racer });
    if (kind === 'crow') state.gone = { y, lands, since };
    if (!type) state.chope = null; // (called off: nothing there any more)
    if (kind in TIMED) {
      racer.heavy = null;
      racer.size = 1;
      if (racer.random) racer.asleep = 0;
      state.water = kind === 'monsoon' && type === 'dodge' ? state.attack : null;
    }
    state.attack = null;
  }

  function crashed(racer, state, at) {
    if (state.down) return;
    const { run } = racer;
    const coming = state.attack;
    const cause = run.cause;
    const rice = state.rice;
    state.crashedAt = clock;
    if (!rice) state.fell = racer.size ?? 1;
    if (rice) {
      state.rice = false;
      racer.crashes--;
      revive(racer);
      events.push({ type: 'rice', kind: 'rice', by: racer, to: racer });
    }
    const announced = coming?.starts > at;
    if (announced) {
      const next = timedSpot(coming.kind, Math.max(coming.starts, at + ticks(SAFE_TIME)), coming.deadline);
      if (next) Object.assign(coming, next);
      else settle(racer);
    } else if (coming) {
      const hit = coming.kind === 'uncle' && cause === 'slipper' && at === coming.lands ||
        coming.kind === 'crow' && cause === 'crow' || coming.kind === 'chope' && cause === 'chope' ||
        coming.starts <= at && at < coming.lands;
      if (coming.starts !== undefined && at >= coming.lands) settle(racer, 'dodge');
      else settle(racer, hit ? rice ? 'saved' : 'hit' : undefined);
    }
    racer.slippers = racer.slippers.filter(({ size }, i) => i < racer.thrown || !size);
    state.ghostUntil = 0;
    state.down = !rice;
  }

  function timed(racer, state, coming, at) {
    const { run } = racer;
    if (at < coming.starts) {
      if (state.ghostUntil || run.shieldUntilTick <= coming.starts) return;
      const next = timedSpot(coming.kind, run.shieldUntilTick, coming.deadline); // (a helmet saved them meanwhile)
      return next ? void Object.assign(coming, next) : settle(racer);
    }
    if (at >= coming.lands) return settle(racer, 'dodge');
    if (state.ghostUntil) return settle(racer, 'through');
    if (coming.kind === 'buffet') return feast(racer, state, coming, at);
    if (coming.kind === 'monsoon' && run.y + hitRadius(run) > coming.level) {
      knock(racer, 'flood');
      return crashed(racer, state, at);
    }
    if (coming.kind === 'mynah') {
      const blend = smooth(clamp((at - coming.starts) / ticks(.5), 0, 1));
      const radius = hitRadius(run);
      for (let i = 0; i < coming.fakes.length; i++) {
        if (coming.offsets[i] === null) continue;
        const y = clamp(run.y + coming.fakes[i] * blend, CEILING + radius, FLOOR - radius);
        coming.offsets[i] = inside(racer, y, radius) ? null : y - run.y;
      }
    }
    if ((coming.kind === 'mynah' || coming.kind === 'blackout') && racer.random && !coming.doze &&
        at >= coming.starts + BONUS_DELAY) {
      coming.doze = true;
      if (racer.random() < .2) racer.asleep = 18;
    }
  }

  /** Too fat to fit: what the engine lets through can still touch the bigger body. */
  function feast(racer, state, coming, at) {
    const { run } = racer;
    racer.heavy = buffet;
    if (buffet.big === 1) return;
    racer.size = sizeAt({ from: coming.starts * TICK, until: coming.lands * TICK, big: buffet.big }, at * TICK);
    const radius = hitRadius(run) * racer.size;
    if (run.y < CEILING + radius) Object.assign(run, { y: CEILING + radius, vy: Math.max(0, run.vy) });
    if (at < run.shieldUntilTick) return;
    const shoe = run.slippers.findIndex(({ arrives, y }) => Math.abs(arrives - run.time) < TICK / 2 &&
      Math.abs(y - run.y) <= radius + SLIPPER_RADIUS);
    const cause = run.y >= FLOOR - radius ? 'floor' : shoe >= 0 ? 'slipper' : inside(racer, run.y, radius);
    if (!cause) return;
    if (!run.shield) {
      knock(racer, cause);
      return crashed(racer, state, at);
    }
    if (shoe >= 0) run.slippers.splice(shoe, 1);
    saveWithHelmet(run, at);
  }

  function saveWithHelmet(run, at) {
    Object.assign(run, { shield: 0, shieldSaves: run.shieldSaves + 1, shieldUntilTick: at + HELMET });
    run.pickups.push({ type: 'shieldSaved', x: run.distance + PIGEON_X, y: run.y });
  }

  function update(racer) {
    const { run } = racer;
    const state = states.get(racer);
    const at = now(racer);
    if (run.phase === 'dead') return crashed(racer, state, at);
    state.down = false;
    state.fell = 1;
    if (state.water && at >= state.water.lands + RISE) state.water = null;
    if (state.chope && run.distance > state.chope.x + state.chope.width / 2) state.chope = null;
    if (state.ghostUntil) {
      if (state.attack?.starts <= at && at < state.attack.lands) settle(racer, 'through');
      if (run.y >= FLOOR - hitRadius(run)) { // (no sitting it out on the floor)
        knock(racer, 'floor');
        return update(racer);
      }
      if (at >= state.ghostUntil) {
        if (inside(racer)) run.shieldUntilTick = state.ghostUntil = at + 1; // (never solid inside something)
        else state.ghostUntil = 0;
      }
    }
    const { attack: coming } = state;
    if (!coming) return;
    if (coming.starts !== undefined) return timed(racer, state, coming, at);
    if (coming.kind === 'chope') {
      const { x, width, side, edge } = coming.chope;
      const dx = Math.max(0, Math.abs(run.distance + PIGEON_X - x) - width / 2);
      const radius = hitRadius(run);
      if (dx > radius) {
        if (run.distance + PIGEON_X > x) settle(racer, 'dodge');
        return;
      }
      if (state.ghostUntil) return settle(racer, 'through');
      const dy = Math.max(0, side === 'top' ? run.y - edge : edge - run.y);
      if (dx * dx + dy * dy <= radius * radius) {
        knock(racer, 'chope');
        crashed(racer, state, at);
      }
      return;
    }
    if (coming.kind === 'crow' && at < coming.lands - CROW_LOCK) coming.y += (run.y - coming.y) * FOLLOW;
    if (at < coming.lands) return;
    const touching = Math.abs(coming.y - run.y) <= hitRadius(run) + (coming.kind === 'uncle' ? SHOE_SIZE : CROW_SIZE);
    const solid = at >= run.shieldUntilTick;
    const saved = touching && !state.ghostUntil && (run.shield || !solid); // (by a helmet, here or in the engine's own step)
    if (state.rice && touching && solid && !saved) {
      knock(racer, coming.kind === 'uncle' ? 'slipper' : 'crow');
      return crashed(racer, state, at);
    }
    settle(racer, !touching ? 'dodge' : saved ? 'saved' : solid ? 'hit' : 'through');
    if (saved && solid) saveWithHelmet(run, at);
    if (!touching || saved || !solid) return;
    knock(racer, coming.kind === 'uncle' ? 'slipper' : 'crow');
    update(racer);
  }

  return {
    events,
    /** After everyone has moved a tick. */
    step() {
      events.length = 0;
      clock++;
      for (const { l, h } of inbox.splice(0)) {
        l.forEach(hearUse);
        h.forEach(hearHow);
      }
      const due = planned.filter(({ at }) => at <= clock).sort((a, b) => a.at - b.at ||
        (expanded || a.at < clock ? a.id - b.id || a.n - b.n : 0));
      planned.splice(0, Infinity, ...planned.filter(({ at }) => at > clock));
      for (const racer of local) {
        const state = states.get(racer);
        if (state.history) state.history[clock % HISTORY] = { clock, tick: now(racer), y: racer.run.y,
          shield: safeUntil(racer), ghost: state.ghostUntil, busy: Boolean(state.attack) };
      }
      for (const { act } of due) act();
      for (const racer of local) if (racer.finished === null) update(racer);
      const taken = [];
      let pickup;
      const look = racer => {
        const state = states.get(racer);
        const box = boxes[state.box];
        if (!box || !flying(racer)) return;
        const reach = hitRadius(racer.run) + POWER_REACH;
        const dx = racer.run.distance + PIGEON_X - box.x;
        if (dx > reach) state.box++;
        else if (Math.hypot(dx, racer.run.y - box.y) <= reach) {
          const kind = box.kinds[racers.indexOf(racer)];
          const n = state.box++;
          if (racer !== holder) taken.push([kind, racer, n]);
          else {
            if (hand.length) {
              const first = hand.shift();
              taken.push([first.kind, racer, first.n]);
            }
            if (expanded) pickup = { kind, n };
            else hand.push({ kind, n });
            events.push({ type: 'held', kind, by: racer });
          }
        }
      };
      for (const racer of local) look(racer);
      for (const racer of local) if (stepAgain(racer)) { // (☕ everything goes by flying ticks: none may be missed)
        const frame = states.get(racer).history?.[clock % HISTORY];
        if (frame) frame.more = { tick: now(racer), y: racer.run.y };
        if (racer.finished === null) update(racer);
        look(racer);
      }
      taken.sort(([a], [b]) => KINDS.indexOf(a) - KINDS.indexOf(b));
      const picked = () => {
        for (const [kind, racer, n] of taken) useBox(kind, racer, n, false);
      };
      if (expanded) picked();
      if (pickup) hand.push(pickup);
      if (firing && hand.length && flying(holder)) {
        const { kind, n } = hand.shift();
        useBox(kind, holder, n, true);
      }
      firing = false;
      if (!expanded) picked();
      if (party) speak();
    },
    /** What the server says about power-ups (acted on in the next tick). */
    hear: news => inbox.push(news),
    /** What's in the hand, and using it. */
    get held() { return hand[0]?.kind ?? null; },
    get next() { return hand[1]?.kind ?? null; },
    fire() { firing = true; },
    /** How a computer's pigeon decides on a flap: it only sees some of what is coming. */
    pilot(racer) {
      const { attack: coming } = states.get(racer);
      const { run } = racer;
      const course = racer.way ?? racer.course; // (☕ where it wants to go)
      const shoes = run.slippers;
      run.slippers = shoes.filter(({ size }) => !size || coming?.noticed);
      if (coming?.kind === 'crow' && coming.noticed && now(racer) >= coming.lands - CROW_LOCK) run.slippers.push(crowAsShoe(run, coming));
      const flap = coming?.kind === 'chope' && coming.noticed ? flyRoundTower(run, course, coming) :
        racer.heavy ? flyHeavy(run, course, racer.heavy, now(racer) < coming.lands - ticks(SWELL) ? buffet.big : racer.size) : autopilot(run, course.gateAt);
      run.slippers = shoes;
      return flap;
    },
    /** For drawing: the next box and what is happening to them, in their own flying time. */
    view(racer) {
      const state = states.get(racer);
      const { box, attack: coming, gone, ghostUntil, rice, water, chope, fell } = state;
      if (racer.remote && (racer.news?.[6] > 0 || ghostUntil * TICK > racer.run.time)) state.treated = null; // (over: they crashed, or flew through)
      const next = boxes[box];
      const window = coming?.starts === undefined ? null : { from: coming.starts * TICK, until: coming.lands * TICK };
      const rain = coming?.kind === 'monsoon' ? coming : water;
      const at = now(racer);
      return { box: next && { x: next.x, y: next.y, kind: next.kinds[racers.indexOf(racer)] }, ghostUntil: ghostUntil * TICK,
        crow: coming?.kind === 'crow' ? coming : gone, chased: coming?.kind === 'crow', by: coming?.by,
        rice, timed: window && { kind: coming.kind, ...window }, chope,
        dark: coming?.kind === 'blackout' ? window : null, heavy: coming?.kind === 'buffet' ? { ...window, big: buffet.big } : state.treated, fell,
        fakes: coming?.kind === 'mynah' ? { ...window, offsets: [...coming.offsets] } : null,
        water: rain && at >= rain.starts - RISE && at < rain.lands + RISE ?
          { y: waterAt(rain, at), from: (rain.starts - RISE) * TICK, until: (rain.lands + RISE) * TICK } : null };
    },
  };
}

function flyHeavy(run, course, { big, fall, flap }, size) {
  // Fit the pilot's flap-to-gravity ratio to Buffet in its private projection, where everything is as much bigger as the
  // pigeon is bigger than the pilot thinks.
  const pull = (1 + fall) * (1 + .05 * run.weight);
  const ratio = flap * (1 - .03 * run.weight) / pull;
  const weight = (1 - ratio) / (.03 + .05 * ratio);
  const scale = (1 + .05 * weight) / pull;
  const radius = hitRadius(run) * size;
  const wide = big > 1 ? Math.max(0, radius - hitRadius({ weight })) : 0;
  const more = big > 1 ? radius - hitRadius({ weight }) / scale : 0;
  const height = y => FLOOR + (y + more - FLOOR) * scale;
  const obstacle = (object, side) => object && { ...object, edge: height(object.edge + side * more),
    amplitude: object.amplitude * (object.kind === 'fan' || object.kind === 'aunty' ? scale : 1),
    parts: object.parts.map(part => ({ ...part, x: part.x - wide, w: part.w + 2 * wide,
      y: height(side < 0 ? part.y - more : part.y), h: (part.h + more) * scale })),
  };
  const gateAt = (seed, index) => {
    const gate = course.gateAt(seed, index);
    return { ...gate, top: obstacle(gate.top, 1), bottom: obstacle(gate.bottom, -1),
      items: gate.items.map(item => ({ ...item, y: height(item.y) })) };
  };
  const slippers = run.slippers.map(shoe => ({ ...shoe, y: height(shoe.y), vy: shoe.vy * scale }));
  return autopilot({ ...run, weight, y: height(run.y), vy: run.vy * scale, slippers }, gateAt);
}

function flyRoundTower(run, course, { chope, index, top, bottom }) {
  const { x, width, side, edge } = chope;
  const left = -width / 2;
  const ceiling = side === 'top' ? edge : top;
  const floor = side === 'bottom' ? edge : bottom;
  const wall = (edge, y, h) => ({ x: left, width, edge, parts: [{ x: 0, y, w: width, h }] });
  // Give the pilot the shared gap as it approaches the tower.
  const gate = { x, top: wall(ceiling, CEILING, ceiling - CEILING), bottom: wall(floor, floor, FLOOR - floor), items: [] };
  const slot = index + 1;
  const gateAt = (seed, i) => i === slot ? gate : course.gateAt(seed, i - (i > slot));
  return autopilot(run.gateIndex > index ? { ...run, gateIndex: slot } : run, gateAt);
}

/** (the pilot only knows slippers: one that crosses the pigeon's way when the crow does) */
function crowAsShoe(run, { y, lands }) {
  const left = Math.max(0, lands * TICK - run.time);
  return { x: PIGEON_X + distanceAt(lands * TICK), vx: 0, y, vy: -SLIPPER_GRAVITY * (left + TICK) / 2 };
}

const pose = createPose();
/** What obstacle they're touching, if any (in the engine's eyes only a ghost can be). */
function inside({ run, course }, y = run.y, radius = hitRadius(run) + 2) {
  for (const index of [run.gateIndex, run.gateIndex + 1]) {
    const gate = course.gateAt(run.seed, index);
    for (const object of [gate.top, gate.bottom]) {
      if (!object) continue;
      const { x, parts } = obstaclePose(object, run.time, pose);
      const localX = run.distance + PIGEON_X - gate.x - x;
      for (const part of parts) {
        const dx = localX - Math.max(part.x, Math.min(part.x + part.w, localX));
        const dy = y - Math.max(part.y, Math.min(part.y + part.h, y));
        if (dx * dx + dy * dy <= radius ** 2) return object.kind === 'aunty' ? 'broom' : object.kind;
      }
    }
  }
  return null;
}
