import { createReplay, replay, ENGINE_VERSION } from './engine.mjs';

const key = 'shoo-daily-ghost';
let latest;

function readFlight(day, seed) {
  let stored;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      try { stored = JSON.parse(raw); } catch { /* Drop malformed records below. */ }
      if (stored?.engine !== ENGINE_VERSION || !/^\d{4}-\d{2}-\d{2}$/.test(stored.day) ||
          !Number.isInteger(stored.seed) || stored.seed < 0 || stored.seed > 0xffffffff) {
        stored = null;
        localStorage.removeItem(key);
      } else if (stored.day !== day || stored.seed !== seed) {
        stored = null;
      } else {
        const score = replay(seed, stored.taps, stored.drops);
        stored = score === null ? null : { ...stored, score };
        if (!stored) localStorage.removeItem(key);
      }
    }
  } catch { /* Storage is optional. */ }
  const memory = latest?.day === day && latest.seed === seed ? latest : null;
  if (stored && (!memory || stored.score > memory.score)) return latest = stored;
  return memory;
}

export function dailyGhost(day, seed) {
  const entry = readFlight(day, seed);
  return entry && { ...createReplay(seed, entry.taps.slice(), entry.drops?.slice()), finalScore: entry.score };
}

export function rememberGhost(day, { seed, taps, drops }) {
  const score = replay(seed, taps, drops);
  if (score === null || (readFlight(day, seed)?.score ?? -1) >= score) return;
  latest = { engine: ENGINE_VERSION, day, seed, taps: taps.slice(), drops: drops?.slice(), score };
  try { localStorage.setItem(key, JSON.stringify(latest)); } catch { /* Keep it for this visit. */ }
}
