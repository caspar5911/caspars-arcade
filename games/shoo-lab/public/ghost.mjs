import { createReplay, replay, ENGINE_VERSION, MAX_REPLAY_TAPS } from './engine.mjs';

const key = 'shoo-lab-daily-ghost';
let latest;
let checkedRaw;
let checkedFlight;
const validated = new WeakSet();

// Copy before replaying so a validated flight can be shared safely by both consumers.
export function validateReplay(flight) {
  if (validated.has(flight)) return flight;
  const { seed, taps, drops } = flight;
  if (!Array.isArray(taps) || taps.length > MAX_REPLAY_TAPS ||
      (drops !== undefined && (!Array.isArray(drops) || drops.length > MAX_REPLAY_TAPS))) return null;
  const inputs = Object.freeze(taps.slice());
  const presents = drops === undefined ? undefined : Object.freeze(drops.slice());
  const score = replay(seed, inputs, presents);
  if (score === null) return null;
  const result = Object.freeze({ ...flight, taps: inputs, drops: presents, score });
  validated.add(result);
  return result;
}

function readFlight(day, seed) {
  let stored;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null && raw !== checkedRaw) {
      let entry;
      try { entry = JSON.parse(raw); } catch { /* Drop malformed records below. */ }
      if (entry?.engine !== ENGINE_VERSION || !/^\d{4}-\d{2}-\d{2}$/.test(entry.day) ||
          !Number.isInteger(entry.seed) || entry.seed < 0 || entry.seed > 0xffffffff) {
        localStorage.removeItem(key);
      } else if (entry.day === day && entry.seed === seed) {
        checkedFlight = validateReplay(entry);
        checkedRaw = raw;
        if (!checkedFlight) localStorage.removeItem(key);
      }
    }
    if (raw === checkedRaw && checkedFlight?.day === day && checkedFlight.seed === seed) stored = checkedFlight;
  } catch { /* Storage is optional. */ }
  const memory = latest?.day === day && latest.seed === seed ? latest : null;
  if (stored && (!memory || stored.score > memory.score)) return latest = stored;
  return memory;
}

export function dailyGhost(day, seed) {
  const entry = readFlight(day, seed);
  return entry && { ...createReplay(seed, entry.taps.slice(), entry.drops?.slice()), finalScore: entry.score };
}

export function rememberGhost(day, flight) {
  const checked = validateReplay(flight);
  if (!checked || (readFlight(day, checked.seed)?.score ?? -1) >= checked.score) return;
  const { seed, taps, drops, score } = checked;
  latest = Object.freeze({ engine: ENGINE_VERSION, day, seed, taps, drops, score });
  checkedFlight = latest;
  checkedRaw = JSON.stringify(latest);
  try { localStorage.setItem(key, checkedRaw); } catch { /* Keep it for this visit. */ }
}
