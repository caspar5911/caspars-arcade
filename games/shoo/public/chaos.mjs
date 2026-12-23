// 🌪️ Power-ups in a race. Flying into one sets it off at once: Uncle throws a big slipper at everyone else, a crow goes
// after someone ahead, or you fly through everything for a while.
// In a party every phone only decides about its own pigeon: it tells the server which box it flew into, the server picks
// who is attacked (shoo_rooms.py), and the attack is launched, dodged or not on the phone of the one it's meant for, in
// their own flying time. So however slow a line is, the warning is as long as here. The computer's pigeons are flown by
// every phone, the same everywhere: what happens to them begins at a race tick the server names a little ahead.
import {
  autopilot, createPose, distanceAt, FLOOR, hitRadius, obstaclePose, PIGEON_X, SLIPPER_AIM_MAX, SLIPPER_AIM_MIN,
  SLIPPER_FLIGHT, SLIPPER_GRAVITY, SLIPPER_WINDUP, TICK,
} from './engine.mjs';
import { knock, POWER_GATES, sharedLuck } from './race.mjs';

const ticks = seconds => Math.round(seconds / TICK);
export const POWER_REACH = 26;  // how far beyond the pigeon's own size a power-up is picked up
export const SHOE_SIZE = 15;    // Uncle's big slipper (an ordinary one is 9)
export const CROW_SIZE = 12;
const LAST_GATE = 45;           // nothing lands after it: the finish is a flying race
const GHOST = ticks(3);
export const GHOST_ENDING = .7; // seconds of flashing before it's over
export const CROW_LOCK = ticks(.6);         // the crow stops following this long before it strikes,
export const CROW_CHASE = ticks(1.2) + CROW_LOCK; // and is there this long before
const FOLLOW = .06;             // how quickly it follows your height, each tick
const THROW = ticks(SLIPPER_WINDUP + SLIPPER_FLIGHT);
const SOON = ticks(6);          // an attack that can't land by then isn't launched
const ASK_AGAIN = ticks(1);     // (in a party) until the server has answered,
const FRESH = ticks(3);         // or for so long
const TURN = ticks(.2);
const APART = ticks(1);          // between an attack and one of the course's own slippers, which everyone meets
const HELMET = ticks(1);        // safe for so long once it has saved you (as in the engine)
const LEVEL_GATES = 110;        // (between two gates further apart in height there's no room to dodge a slipper)
const NOTICED = .3;             // of the attacks on a computer's pigeon, how many it sees coming
const ORDER = { uncle: 0, crow: 1, ghost: 2 };

/** Where an attack can land: halfway between two gates, where there's room to get away. */
function landings(course) {
  const spots = [];
  let tick = course.startTick;
  for (let i = 0; i + 1 < LAST_GATE; i++) {
    const [gate, next] = [course.gateAt(course.seed, i), course.gateAt(course.seed, i + 1)];
    while (distanceAt(tick * TICK) < (gate.x + next.x) / 2 - PIGEON_X) tick++;
    spots.push({ tick, level: Math.abs(gate.gapY - next.gapY) <= LEVEL_GATES,
      y: Math.max(SLIPPER_AIM_MIN, Math.min(SLIPPER_AIM_MAX, (gate.gapY + next.gapY) / 2)) });
  }
  return spots;
}

const now = ({ run }) => Math.round(run.time / TICK); // (a racer's own flying time, which stands still after a crash)

/** `party`: in a race with friends, { me, send(message), late() }: this phone's own racer (everyone has an `id`, the computer's
 *  below 0), a way to the server, and whether the phone is behind the race just now (catching up, a warning would fly past). Otherwise all fly here. */
export function createChaos(course, racers, party) {
  const luck = sharedLuck(course.seed, 2000);
  const spots = landings(course);
  // Everyone has a turn with Uncle before anyone has a second one.
  const turns = racers.map((_, i) => i);
  for (let i = turns.length - 1; i > 0; i--) {
    const j = Math.floor(luck() * (i + 1));
    [turns[i], turns[j]] = [turns[j], turns[i]];
  }
  const boxes = POWER_GATES.map((number, i) => {
    const { x, gapY } = course.gateAt(course.seed, number - 1);
    return { x, y: gapY, kinds: racers.map((_, who) => who === turns[i % turns.length] ? 'uncle' : luck() < .8 ? 'crow' : 'ghost') };
  });
  const states = new Map(racers.map(racer => [racer, { box: 0, attack: null, gone: null, ghostUntil: 0, down: false }]));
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
  const ahead = racer => racers.filter(other => other !== racer && other.finished === null && !other.out &&
    (other.remote ? lost(other) <= lost(racer) : other.run.distance > racer.run.distance - 1));
  // (a friend's place on this phone is a little old; the time they've lost to crashes says exactly how far behind they are)
  const lost = ({ remote, news, ticks: k, run }) => remote ? news[1] - news[2] + news[6] : k - Math.round(run.time / TICK) + course.startTick;

  /** Where an attack on them would land, or undefined if there's no room for one. A ghost is attacked like anyone else (it
   *  goes right through), and someone who is down has the whole warning once they fly again. */
  function opening(racer, lead, level) {
    if (racer.finished !== null || racer.out || states.get(racer).attack) return undefined;
    const at = now(racer);
    return spots.find(({ tick, level: even }) => tick >= at + lead && tick <= at + SOON && (even || !level) &&
      racer.slippers.every(({ arrives }) => Math.abs(arrives - tick) >= APART));
  }

  function attack(kind, by, to, spot, n) {
    const y = kind === 'uncle' ? spot.y : to.run.y;
    states.get(to).attack = { kind, by, n, y, lands: spot.tick,
      noticed: (party ? sharedLuck(course.seed, 5000 + n * 10007 + (by.id + 50) * 211 + to.id)() : luck()) < NOTICED };
    if (kind === 'uncle') {
      to.slippers.push({ release: spot.tick - ticks(SLIPPER_FLIGHT), arrives: spot.tick, y, size: SHOE_SIZE });
      to.slippers.sort((a, b) => a.arrives - b.arrives);
    }
    if (!party || to === party.me) events.push({ type: 'launch', kind, by, to }); // (my own were told when the server answered)
  }

  function use(kind, racer) {
    if (kind === 'uncle') {
      const others = racers.filter(other => other !== racer).map(to => [to, opening(to, THROW, true)]).filter(([, spot]) => spot);
      for (const [to, spot] of others) attack('uncle', racer, to, spot);
      if (others.length) return;
    } else if (kind === 'crow') {
      const open = ahead(racer).map(to => ({ to, spot: opening(to, CROW_CHASE, false), far: to.run.distance, tie: luck() }))
        .filter(({ spot }) => spot).sort((a, b) => Math.abs(a.far - b.far) > 1 ? a.far - b.far : a.tie - b.tie);
      if (open.length) return attack('crow', racer, open[0].to, open[0].spot);
    }
    becomeGhost(racer); // (also when there's nobody to attack: a power-up is never for nothing)
  }

  function becomeGhost(racer) {
    states.get(racer).ghostUntil = racer.run.shieldUntilTick = now(racer) + GHOST;
    events.push({ type: 'launch', kind: 'ghost', by: racer, to: racer });
  }

  // ---------------------------------------------------------------- in a party
  const withId = id => racers.find(racer => racer.id === id);
  // Everyone flies the computer's pigeons and would say the same about them, so one after the other gets a turn to, until
  // the server has told everybody.
  const turn = party ? racers.filter(({ id }) => id > 0 && id < party.me.id).length : 0;

  /** Says something until the server has answered it. */
  function tell(key, message, racer) {
    const other = racer !== party.me;
    unanswered.set(key, { message: other ? { ...message, a: racer.id } : message, since: clock,
      at: clock + (other ? Math.min(turn, 5) * TURN : 0) });
  }

  function speak() {
    for (const [key, one] of unanswered) {
      if (clock < one.at) continue;
      if (clock - one.since > FRESH) unanswered.delete(key);
      else {
        party.send(one.message);
        one.at = clock + ASK_AGAIN;
      }
    }
  }

  function useInParty(kind, racer, n) {
    const key = `${racer.id} ${n}`;
    used.set(key, { kind, at: clock });
    tell(key, { t: 'skill', n, s: kind, k: racer.ticks }, racer);
    if (kind === 'ghost') becomeGhost(racer);
    else events.push({ type: 'ask', kind, by: racer });
  }

  /** Who used what: [their id, the box, the kind, the ids of who is attacked, the race tick at which it begins for the
   *  computer's pigeons]. */
  function hearUse([id, n, kind, targets, at]) {
    const { me } = party;
    const by = withId(id);
    if (!by) return;
    const key = `${id} ${n}`;
    const mine = used.get(key);
    const waiting = unanswered.delete(key);
    if (kind === 'ghost') {
      if (by.remote) states.get(by).ghostUntil = now(by) + GHOST;
      else if (by !== me) {
        if (!heard.has(`${key} ghost`)) planned.push({ at, act: () => { if (used.get(key)?.kind !== 'ghost' && flying(by)) becomeGhost(by); } });
        heard.add(`${key} ghost`); // (an answer can come twice)
      }
      else if (mine && mine.kind !== 'ghost') { // (nobody could be attacked)
        mine.kind = 'ghost';
        if (flying(me) && clock - mine.at <= FRESH) becomeGhost(me);
      }
      return;
    }
    if (by === me && waiting) events.push({ type: 'launch', kind, by, to: withId(targets[0]), asked: true });
    if (heard.has(key)) return;
    heard.add(key);
    for (const target of targets) {
      const to = withId(target);
      if (!to || to.remote || to === by) continue;
      if (to === me) launch(kind, by, me, n, party.late());
      else planned.push({ at, act: () => launch(kind, by, to, n, false) });
    }
  }

  function launch(kind, by, to, n, late) {
    const spot = !late && opening(to, kind === 'uncle' ? THROW : CROW_CHASE, kind === 'uncle');
    if (spot) attack(kind, by, to, spot, n);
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
    const { kind, by, n, y, lands } = state.attack;
    if (party) report(racer, by, n, type ?? 'gone');
    if (type) events.push({ type, kind, by, to: racer });
    if (kind === 'crow') state.gone = { y, lands };
    state.attack = null;
  }

  function update(racer) {
    const { run } = racer;
    const state = states.get(racer);
    const at = now(racer);
    if (run.phase === 'dead') {
      if (state.down) return;
      // (whatever else was on its way is called off)
      if (state.attack) settle(racer, state.attack.kind === 'uncle' && run.cause === 'slipper' && at === state.attack.lands ? 'hit' : null);
      racer.slippers = racer.slippers.filter(({ size }, i) => i < racer.thrown || !size);
      state.ghostUntil = 0;
      state.down = true;
      return;
    }
    state.down = false;
    if (state.ghostUntil) {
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
    if (coming.kind === 'crow' && at < coming.lands - CROW_LOCK) coming.y += (run.y - coming.y) * FOLLOW;
    if (at < coming.lands) return;
    const touching = Math.abs(coming.y - run.y) <= hitRadius(run) + (coming.kind === 'uncle' ? SHOE_SIZE : CROW_SIZE);
    const solid = at >= run.shieldUntilTick;
    const saved = touching && !state.ghostUntil && (run.shield || !solid); // (by a helmet, here or in the engine's own step)
    settle(racer, !touching ? 'dodge' : saved ? 'saved' : solid ? 'hit' : 'through');
    if (saved && solid) {
      Object.assign(run, { shield: 0, shieldSaves: run.shieldSaves + 1, shieldUntilTick: at + HELMET });
      run.pickups.push({ type: 'shieldSaved', x: run.distance + PIGEON_X, y: run.y });
    }
    if (!touching || saved || !solid) return;
    knock(racer, coming.kind === 'uncle' ? 'slipper' : 'crow');
    update(racer);
  }

  /** The power-up this racer would get from the next box: a crow with nobody ahead to go after is a ghost. */
  function kindOf(racer, box) {
    const kind = box.kinds[racers.indexOf(racer)];
    return kind === 'crow' && !ahead(racer).length ? 'ghost' : kind;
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
      const due = planned.filter(({ at }) => at <= clock).sort((a, b) => a.at - b.at);
      planned.splice(0, Infinity, ...planned.filter(({ at }) => at > clock));
      for (const { act } of due) act();
      for (const racer of local) if (racer.finished === null) update(racer);
      const taken = [];
      for (const racer of local) {
        const state = states.get(racer);
        const box = boxes[state.box];
        if (!box || !flying(racer)) continue;
        const reach = hitRadius(racer.run) + POWER_REACH;
        const dx = racer.run.distance + PIGEON_X - box.x;
        if (dx > reach) state.box++;
        else if (Math.hypot(dx, racer.run.y - box.y) <= reach) {
          // (what a computer's pigeon in a party gets can't depend on where this phone thinks the others are)
          const kind = party && racer !== party.me ? box.kinds[racers.indexOf(racer)] : kindOf(racer, box);
          taken.push([kind, racer, state.box++]);
        }
      }
      taken.sort(([a], [b]) => ORDER[a] - ORDER[b]);
      for (const [kind, racer, n] of taken) party ? useInParty(kind, racer, n) : use(kind, racer);
      if (party) speak();
    },
    /** What the server says about power-ups (acted on in the next tick). */
    hear: news => inbox.push(news),
    /** How a computer's pigeon decides on a flap: it only sees some of what is coming. */
    pilot(racer) {
      const { attack: coming } = states.get(racer);
      const { run } = racer;
      const shoes = run.slippers;
      run.slippers = shoes.filter(({ size }) => !size || coming?.noticed);
      if (coming?.kind === 'crow' && coming.noticed && now(racer) >= coming.lands - CROW_LOCK) run.slippers.push(crowAsShoe(run, coming));
      const flap = autopilot(run, course.gateAt);
      run.slippers = shoes;
      return flap;
    },
    /** For drawing: the next box and what is happening to them, in their own flying time. */
    view(racer) {
      const { box, attack: coming, gone, ghostUntil } = states.get(racer);
      const next = boxes[box];
      return { box: next && { x: next.x, y: next.y, kind: kindOf(racer, next) }, ghostUntil: ghostUntil * TICK,
        crow: coming?.kind === 'crow' ? coming : gone, chased: coming?.kind === 'crow', by: coming?.by };
    },
  };
}

/** (the pilot only knows slippers: one that crosses the pigeon's way when the crow does) */
function crowAsShoe(run, { y, lands }) {
  const left = Math.max(0, lands * TICK - run.time);
  return { x: PIGEON_X + distanceAt(lands * TICK), vx: 0, y, vy: -SLIPPER_GRAVITY * (left + TICK) / 2 };
}

const pose = createPose();
/** Whether they're touching an obstacle (which only a ghost can be). */
function inside({ run, course }) {
  const radius = hitRadius(run) + 2;
  for (const index of [run.gateIndex, run.gateIndex + 1]) {
    const gate = course.gateAt(run.seed, index);
    for (const object of [gate.top, gate.bottom]) {
      if (!object) continue;
      const { x, parts } = obstaclePose(object, run.time, pose);
      const localX = run.distance + PIGEON_X - gate.x - x;
      for (const part of parts) {
        const dx = localX - Math.max(part.x, Math.min(part.x + part.w, localX));
        const dy = run.y - Math.max(part.y, Math.min(part.y + part.h, run.y));
        if (dx * dx + dy * dy <= radius ** 2) return true;
      }
    }
  }
  return false;
}
