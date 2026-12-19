export const HZ = 60;
export const TRIPS = Object.freeze([
  Object.freeze({ items: 8, loadSeconds: 8, walkSeconds: 11, slackTicks: 117, force: 0.85 }),
  Object.freeze({ items: 10, loadSeconds: 9, walkSeconds: 12, slackTicks: 144, force: 1 }),
  Object.freeze({ items: 12, loadSeconds: 10, walkSeconds: 13, slackTicks: 144, force: 1.17 }),
]);

const item = (name, icon, kg, value, extra = {}) => Object.freeze({ name, icon, kg, value, ...extra });
export const ITEMS = Object.freeze({
  watermelon: item('Watermelon', '🍉', 5, 16),
  eggs: item('Eggs', '🥚', 1, 12, { fragile: true, units: 6 }),
  rolls: item('Toilet rolls', '🧻', 1, 6, { bulky: true }),
  chicken: item('Frozen chicken', '🍗', 4, 14),
  rice: item('Rice bag', '🍚', 7, 21),
  bread: item('Bread', '🍞', 1, 9, { fragile: true }),
  durian: item('Durian', '🟢', 5, 17, { spiky: true }),
  oranges: item('Oranges', '🍊', 2, 10, { rolls: true }),
});

const BASKETS = [
  ['watermelon', 'chicken', 'eggs', 'rolls', 'bread', 'oranges', 'durian', 'rolls'],
  ['watermelon', 'chicken', 'eggs', 'rolls', 'bread', 'oranges', 'durian', 'rolls', 'rice', 'chicken'],
  ['watermelon', 'chicken', 'eggs', 'rolls', 'bread', 'oranges', 'durian', 'rice', 'rice', 'durian', 'watermelon', 'eggs'],
];
export const HAZARDS = Object.freeze([
  Object.freeze({ id: 'kerb', name: 'Kerb ahead!', hint: 'Counter the bump to protect fragile items', at: 0.19 }),
  Object.freeze({ id: 'gust', name: 'Gust incoming!', hint: 'Lean against the wind', at: 0.35 }),
  Object.freeze({ id: 'scooter', name: 'Scooter coming!', hint: 'Lean against the push as the scooter passes', at: 0.51 }),
  Object.freeze({ id: 'lift', name: 'Lift doors closing!', hint: 'Wait for DASH NOW', at: 0.73 }),
  Object.freeze({ id: 'auntie', name: 'Auntie wants to chat!', hint: 'Stay centred and wave on the way', at: 0.90 }),
]);
// The last two events stay in the lobby and corridor. The approach hazards
// can trade places, and the route sets the side from which each push arrives.
export const ROUTES = Object.freeze([
  ['Sheltered walkway', 'kerb gust scooter', [0.19, 0.35, 0.51, 0.73, 0.90], [-1, -1, 1]],
  ['Car park loop', 'scooter gust kerb', [0.18, 0.35, 0.53, 0.72, 0.89], [-1, 1, -1]],
  ['Wind tunnel', 'gust kerb scooter', [0.18, 0.36, 0.51, 0.74, 0.91], [1, 1, -1]],
  ['Back lane', 'kerb scooter gust', [0.19, 0.34, 0.52, 0.73, 0.90], [-1, 1, -1]],
  ['Drop-off bay', 'scooter kerb gust', [0.20, 0.36, 0.52, 0.74, 0.90], [1, -1, -1]],
  ['Service ramp', 'gust scooter kerb', [0.19, 0.35, 0.52, 0.73, 0.89], [-1, -1, 1]],
].map(([name, order, positions, directions]) => Object.freeze({
  name,
  hazards: Object.freeze([...order.split(' '), 'lift', 'auntie'].map((id, index) => Object.freeze({
    ...HAZARDS.find(hazard => hazard.id === id),
    at: positions[index],
    direction: directions[index] ?? 0,
  }))),
})));
export const WARNING = 66;
const DASH_WINDOW = 29;
const DROP_TILT = 1;
const RECOVERY_TICKS = 36;
export const STUMBLE_TILT = 0.5;
export const HEAVY_LOAD = 15;
const BETWEEN_TRIPS = 1.25 * HZ;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

function nextSeed(seed) {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0;
}

function prepareTrip(run, trip) {
  let rng = run.rng;
  const queue = BASKETS[trip].slice();
  // Start with two useful counterweights, then shuffle the rest of the boot.
  for (let index = queue.length - 1; index > 2; index--) {
    rng = nextSeed(rng);
    const other = 2 + Math.floor(rng / 2 ** 32 * (index - 1));
    [queue[index], queue[other]] = [queue[other], queue[index]];
  }
  const route = ROUTES[(run.seed % ROUTES.length + ROUTES.length - 1 + trip) % ROUTES.length];
  const hazards = route.hazards.map(hazard => ({
    ...hazard, tick: Math.round(hazard.at * TRIPS[trip].walkSeconds * HZ),
  }));
  return {
    ...run, rng, trip, route: route.name, phase: 'loading', elapsed: 0, distance: 0, stall: 0, queue, hazards,
    cursor: 0, hands: { left: [], right: [] }, tilt: 0, grip: 0, dash: '', multiplier: 1,
    departureCount: 0, lastPoints: 0, tripLosses: {}, lossCount: 0, reason: '', cues: [],
  };
}

export function createRun(seed = 1, { mode = 'standard', date = null } = {}) {
  seed >>>= 0;
  return prepareTrip({
    seed, rng: seed, mode, date, tripCount: mode === 'practice' ? 1 : TRIPS.length,
    score: 0, delivered: 0, bestTrip: 0, losses: {}, receipts: [],
  }, 0);
}

export function handWeight(stack) {
  return stack.reduce((sum, id) => sum + ITEMS[id].kg, 0);
}

export function crushIndex(stack) {
  let pressure = 0;
  for (let index = stack.length - 1; index >= 0; index--) {
    const grocery = ITEMS[stack[index]];
    if (grocery.fragile && pressure >= 4) return index;
    pressure += grocery.kg + Number(Boolean(grocery.spiky));
  }
  return -1;
}

export function multiplierFor(count) {
  return (10 + count) / 10;
}

function intactMultiplier(departureCount, remaining) {
  return multiplierFor(remaining * 0.75 + departureCount * 0.25);
}

export function loadOptions(state, offer) {
  const { left, right } = state.hands;
  const balance = handWeight(right) - handWeight(left);
  return {
    left: { balance: balance - ITEMS[offer].kg, crush: crushIndex([...left, offer]) >= 0 },
    right: { balance: balance + ITEMS[offer].kg, crush: crushIndex([...right, offer]) >= 0 },
  };
}

export function scoreDelivery(hands, multiplier) {
  const value = [...hands.left, ...hands.right].reduce((sum, id) => sum + ITEMS[id].value, 0);
  return Math.round(value * multiplier);
}

export function secondsLeft(state) {
  const trip = TRIPS[state.trip];
  const ticks = state.phase === 'loading' ? trip.loadSeconds * HZ : trip.walkSeconds * HZ + trip.slackTicks;
  return Math.max(0, Math.ceil((ticks - state.elapsed) / HZ));
}

export function currentOffer(state) {
  return state.queue[state.cursor];
}

export function warningFor(state) {
  if (state.phase !== 'walking' || state.stall) return null;
  const hazard = state.hazards.find(event => state.distance >= event.tick - WARNING && state.distance < event.tick);
  return hazard && { ...hazard, remaining: hazard.tick - state.distance, ready: hazard.id === 'lift' && hazard.tick - state.distance <= DASH_WINDOW };
}

export function windFor(state) {
  if (state.phase !== 'walking') return null;
  const gust = state.hazards.find(event => event.id === 'gust');
  return state.distance >= gust.tick && state.distance < gust.tick + 45 ? gust : null;
}

function lose(state, side, index, reason) {
  const stack = state.hands[side].slice();
  const [id] = stack.splice(index, 1);
  const grocery = ITEMS[id];
  state.hands = { ...state.hands, [side]: stack };
  const units = grocery.units ?? 1;
  state.losses = { ...state.losses, [id]: (state.losses[id] ?? 0) + units };
  state.tripLosses = { ...state.tripLosses, [id]: (state.tripLosses[id] ?? 0) + units };
  state.lossCount++;
  state.grip = RECOVERY_TICKS;
  state.multiplier = intactMultiplier(state.departureCount, state.hands.left.length + state.hands.right.length);
  const cause = reason === 'crush' ? 'Crushed in the stack!' : reason === 'roll' ? 'Rolled out!' : 'Lost your balance!';
  const impact = { watermelon: 'Splat!', eggs: 'Crack!', oranges: 'There they go!', bread: 'Squish!' }[id];
  state.cues.push({ kind: 'loss', id, side, text: `${impact ? impact + ' ' : ''}${grocery.name} · ${cause}` });
}

function beginWalk(state) {
  const count = state.hands.left.length + state.hands.right.length;
  state.departureCount = count;
  state.multiplier = multiplierFor(count);
  state.elapsed = 0;
  state.phase = count ? 'walking' : 'results';
  state.reason = count ? '' : 'empty';
  if (!count) addReceipt(state);
  state.cues.push({ kind: 'go', text: count ? 'One trip can lah!' : 'Empty hands, empty score.' });
}

function addReceipt(state) {
  const delivered = state.reason === 'delivered' ? state.departureCount - state.lossCount : 0;
  state.receipts = [...state.receipts, {
    loaded: state.departureCount, delivered, lost: state.lossCount,
    undelivered: state.departureCount - delivered - state.lossCount,
    points: state.lastPoints, losses: state.tripLosses, reason: state.reason,
  }];
}

function finishTrip(state) {
  const count = state.hands.left.length + state.hands.right.length;
  state.lastPoints = scoreDelivery(state.hands, state.multiplier);
  state.score += state.lastPoints;
  state.delivered += count;
  state.bestTrip = Math.max(state.bestTrip, count);
  state.phase = state.trip === state.tripCount - 1 ? 'results' : 'between';
  state.reason = 'delivered';
  addReceipt(state);
  state.elapsed = 0;
  state.cues.push({ kind: 'score', text: 'Doorstep! +' + state.lastPoints });
}

function applyHazard(state, hazard, heavier) {
  const force = TRIPS[state.trip].force;
  switch (hazard.id) {
    case 'kerb':
    case 'scooter': {
      const scooter = hazard.id === 'scooter';
      state.tilt += hazard.direction * (scooter ? 0.52 : 0.38) * force;
      const top = state.hands[heavier].length - 1;
      if (!state.grip && scooter && Math.abs(state.tilt) > 0.48 && state.hands[heavier][top] === 'oranges') {
        lose(state, heavier, top, 'roll');
      }
      if (state.grip || Math.abs(state.tilt) < (scooter ? 0.40 : 0.36)) break;
      const crushed = crushIndex(state.hands[heavier]);
      const other = heavier === 'left' ? 'right' : 'left';
      const otherCrushed = crushIndex(state.hands[other]);
      if (crushed >= 0) lose(state, heavier, crushed, 'crush');
      else if (otherCrushed >= 0) lose(state, other, otherCrushed, 'crush');
      break;
    }
    case 'lift':
      if (state.dash !== 'hit') {
        state.stall = Math.round(1.75 * HZ);
        state.cues.push({ kind: 'hazard', text: 'Doors shut! Wait for the lift.' });
      }
      return;
    case 'auntie':
      if (Math.abs(state.tilt) > 0.34) {
        state.stall = Math.round(0.95 * HZ);
        state.cues.push({ kind: 'hazard', text: 'Auntie says “Eh, you okay or not?”' });
      } else {
        state.cues.push({ kind: 'go', text: 'Wave only, Auntie! Hands full!' });
      }
      return;
    default:
      state.tilt += hazard.direction * 0.28 * force;
  }
  state.cues.push({
    kind: 'hazard', impact: hazard.id !== 'gust',
    text: { kerb: 'BUMP!', gust: 'WHOOSH!', scooter: 'Eee, so fast!' }[hazard.id],
  });
}

function walk(state, input, trip) {
  const warning = warningFor(state);
  if (input.action === 'dash' && warning?.id === 'lift' && !state.dash) {
    state.dash = warning.ready ? 'hit' : 'early';
    state.cues.push({ kind: warning.ready ? 'go' : 'hazard', text: warning.ready ? 'CHIONG! Made it!' : 'Too early, lah!' });
  }

  const left = handWeight(state.hands.left);
  const right = handWeight(state.hands.right);
  const heavier = right > left || (right === left && state.tilt > 0 && right > 0) ? 'right' : 'left';
  const wind = (windFor(state)?.direction ?? 0) * 1.20;
  const steer = input.lean === -1 || input.lean === 1 ? input.lean : 0;
  const load = left + right;
  const wobble = Math.sin(state.elapsed * (0.039 + state.trip * 0.006))
    * (0.17 + load * 0.038 + Math.max(0, load - HEAVY_LOAD) * 0.12);
  const pressure = (clamp((right - left) * 0.21, -2.75, 2.75) + wobble + wind) * trip.force;
  state.tilt += (pressure + steer * 5.8 - state.tilt * 1.35) / HZ;
  state.grip = Math.max(0, state.grip - 1);

  if (state.stall) state.stall--;
  else if (Math.abs(state.tilt) < STUMBLE_TILT || state.elapsed % 2 === 0) {
    state.distance++;
    const hazard = state.hazards.find(event => event.tick === state.distance);
    if (hazard) applyHazard(state, hazard, heavier);
  }

  if (Math.abs(state.tilt) >= DROP_TILT && !state.grip && state.hands[heavier].length) {
    lose(state, heavier, state.hands[heavier].length - 1, 'tilt');
    state.tilt = Math.sign(state.tilt) * 0.38;
  }
  state.tilt = clamp(state.tilt, -1.15, 1.15);

  if (!state.hands.left.length && !state.hands.right.length) {
    state.phase = 'results';
    state.reason = 'dropped';
    addReceipt(state);
  } else if (state.distance >= trip.walkSeconds * HZ) {
    finishTrip(state);
  } else if (state.elapsed >= trip.walkSeconds * HZ + trip.slackTicks) {
    state.phase = 'results';
    state.reason = 'timeout';
    addReceipt(state);
  }
}

// One 1/60-second transition. Input and all previous snapshots remain untouched.
export function step(state, input = {}) {
  if (state.phase === 'results') return state.cues.length ? { ...state, cues: [] } : state;
  const next = { ...state, elapsed: state.elapsed + 1, cues: [] };
  const trip = TRIPS[state.trip];
  if (state.phase === 'loading') {
    const { action } = input;
    if (action === 'go') beginWalk(next);
    else {
      const id = currentOffer(state);
      if (id && next.elapsed < trip.loadSeconds * HZ && ['left', 'right', 'skip'].includes(action)) {
        next.cursor++;
        if (action === 'skip') next.cues.push({ kind: 'skip', text: 'Leave it for later!' });
        else {
          const stack = [...state.hands[action], id];
          next.hands = { ...state.hands, [action]: stack };
          const risk = crushIndex(stack) >= 0;
          next.cues.push({ kind: 'pick', id, side: action, text: risk ? 'Careful! Fragile underneath!' : '+ ' + ITEMS[id].name });
        }
      }
      if (next.elapsed >= trip.loadSeconds * HZ) beginWalk(next);
    }
  } else if (state.phase === 'walking') walk(next, input, trip);
  else if (next.elapsed >= BETWEEN_TRIPS) return prepareTrip(next, next.trip + 1);
  return next;
}

export function casualtyText(losses) {
  const names = { watermelon: 'watermelon', eggs: 'egg', rolls: 'toilet roll', chicken: 'frozen chicken', rice: 'rice bag', bread: 'loaf', durian: 'durian', oranges: 'bag of oranges' };
  const plurals = { bread: 'loaves', oranges: 'bags of oranges' };
  return Object.keys(ITEMS).filter(id => losses[id]).map(id => {
    const count = losses[id];
    return count + ' ' + (count === 1 ? names[id] : plurals[id] ?? names[id] + 's');
  }).join(', ') || 'none';
}

export function shareText(state, gameUrl) {
  const count = state.bestTrip;
  const mode = state.mode === 'daily' ? ` · Daily Shopping List ${state.date}`
    : state.mode === 'practice' ? ' · Single-trip practice' : '';
  const delivery = count ? `Carried ${count} ${count === 1 ? 'item' : 'items'} in ONE trip.` : 'No groceries reached the doorstep.';
  const pride = state.reason === 'delivered' ? 'intact' : 'bruised';
  return `One Trip Only!${mode} ${state.score} pts. ${delivery} Casualties: ${casualtyText(state.losses)}. Pride: ${pride}.${gameUrl ? '\n' + gameUrl : ''}`;
}
