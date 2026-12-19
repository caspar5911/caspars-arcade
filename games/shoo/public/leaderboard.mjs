// 🏆 The shared leaderboard. The server's address comes from the site build (arcade-config.json); without it, or if
// the server can't be reached, the game simply plays without a leaderboard.
// Fair play: each run's course comes from the server (a one-use ticket), and saving sends the exact taps and drops, which the
// server replays with the same rules to check the score.

import { ENGINE_VERSION } from './engine.mjs';
const nameKey = 'shoo-name';
const pendingKey = `shoo-pending-v${ENGINE_VERSION}`; // a finished run not saved yet (the server was unreachable)
let server = null;
let waiting = null;

/** Find the leaderboard server (once). Returns whether there is one. */
export async function connect() {
  try {
    const r = await fetch('../../arcade-config.json', { cache: 'no-store' });
    if (!r.ok) return false;
    const config = await r.json();
    if (typeof config.server === 'string' && config.server.startsWith('https://')) server = config.server;
  } catch {
    server = null;
  }
  return server !== null;
}

export function available() {
  return server !== null;
}

async function call(path, body, timeout = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const r = await fetch(server + '/ai/arcade/shoo/' + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body ?? {}),
      signal: controller.signal,
    });
    let data = null;
    try {
      data = await r.json();
    } catch {
      data = null;
    }
    if (!r.ok) {
      const error = new Error(data?.detail ?? (r.status === 429 ? 'Too many tries. Wait a moment.' : "Can't reach the leaderboard right now."));
      error.offline = r.status >= 500 || r.status === 429 || !data?.detail; // (worth trying again later)
      throw error;
    }
    return data;
  } catch (error) {
    if (error.name === 'AbortError' || error instanceof TypeError) {
      const offline = new Error("Can't reach the leaderboard right now.");
      offline.offline = true;
      throw offline;
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/** A ticket for the next run's course ({seed, ticket, engine}), or null (offline: the run can't be saved). */
export async function ticket() {
  if (!server) return null;
  try {
    const t = await call('ticket', {}, 5000);
    return t && Number.isInteger(t.seed) && t.seed >= 0 && t.seed <= 0xffffffff &&
      typeof t.ticket === 'string' && t.ticket.length > 0 && t.engine === ENGINE_VERSION ? t : null;
  } catch {
    return null;
  }
}

/** Save a run; returns the board ({week, all, name}), or throws with a friendly reason. */
export function save({ ticket: t, seed, taps, drops, score, name }) {
  return call('score', { ticket: t, seed, taps, drops, score, name, engine: ENGINE_VERSION }, 15000);
}

/** The board: this week's and all-time top 10. */
export function top(name = '') {
  return call('top', { name });
}

export function savedName() {
  try {
    return localStorage.getItem(nameKey) ?? '';
  } catch {
    return '';
  }
}

export function rememberName(name) {
  try {
    localStorage.setItem(nameKey, name);
  } catch {
    // (private browsing: typed again next time)
  }
}

/** Keep the best finished run for retry, including when storage is unavailable. */
export function keepPending(run) {
  if ((pending()?.score ?? 0) >= run.score) return;
  waiting = run;
  try {
    localStorage.setItem(pendingKey, JSON.stringify(run));
  } catch {
    // Kept in memory for this visit.
  }
}

export function pending() {
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(pendingKey) ?? 'null');
  } catch {
    return waiting;
  }
  if (typeof stored?.ticket === 'string' && Number.isInteger(stored.seed) &&
      Number.isInteger(stored.score) && stored.score > (waiting?.score ?? 0) && Array.isArray(stored.taps) && Array.isArray(stored.drops)) {
    return stored;
  }
  return waiting;
}

export function clearPending(run) {
  if (waiting?.ticket === run.ticket) waiting = null;
  try {
    const stored = JSON.parse(localStorage.getItem(pendingKey) ?? 'null');
    if (stored?.ticket === run.ticket) localStorage.removeItem(pendingKey);
  } catch {
    // Storage can be unavailable.
  }
}
