import { createReplay, ENGINE_VERSION } from './engine.mjs';

const key = 'shoo-daily-ghost';
let latest;

function readFlight(day, seed) {
  let stored;
  try { stored = JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { /* Storage is optional. */ }
  const valid = entry => entry?.engine === ENGINE_VERSION && entry.day === day && entry.seed === seed &&
    Number.isSafeInteger(entry.score) && entry.score >= 0 && createReplay(entry.seed, entry.taps, entry.drops);
  if (valid(stored) && (!valid(latest) || stored.score > latest.score)) return stored;
  return valid(latest) ? latest : null;
}

export function dailyGhost(day, seed) {
  const entry = readFlight(day, seed);
  return entry && createReplay(seed, entry.taps, entry.drops);
}

export function rememberGhost(day, { seed, taps, drops, score }) {
  if ((readFlight(day, seed)?.score ?? -1) >= score) return;
  latest = { engine: ENGINE_VERSION, day, seed, taps, drops, score };
  try { localStorage.setItem(key, JSON.stringify(latest)); } catch { /* Keep it for this visit. */ }
}
