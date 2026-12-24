// 🏆 The shared leaderboard. The server's address comes from the site build (arcade-config.json); without it, or if
// the server can't be reached, the game simply plays without a leaderboard.
// Fair play: each run's course comes from the server (a one-use ticket), and saving sends the exact taps and drops, which the
// server replays with the same rules to check the score.

import { ENGINE_VERSION } from './engine.mjs';
import { validateReplay } from './ghost.mjs';
const nameKey = 'shoo-name';
const pendingKey = `shoo-pending-v${ENGINE_VERSION}`; // a finished run not saved yet (the server was unreachable)
let server = null;
const waiting = new Map();
const checkedStorage = new Map();
const deviceKey = 'shoo-device';
let installation;

export function device() {
  if (installation) return installation;
  try {
    const stored = localStorage.getItem(deviceKey);
    if (/^[a-f0-9]{32}$/.test(stored ?? '')) return installation = stored;
  } catch { /* Keep the installation in memory when storage is unavailable. */ }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  installation = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  try { localStorage.setItem(deviceKey, installation); } catch { /* Storage is optional. */ }
  return installation;
}

export function singaporeDay(now = Date.now()) {
  return new Date(now + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Find the leaderboard server (once). Returns whether there is one. */
export async function connect() {
  try {
    const r = await fetch('../../arcade-config.json', { cache: 'no-store' });
    if (!r.ok) return false;
    const config = await r.json();
    if (typeof config.server === 'string' && config.server.startsWith('https://')) server = config.server.replace(/\/+$/, '');
  } catch {
    server = null;
  }
  return server !== null;
}

/** The arcade server's address, or null (see connect). */
export const address = () => server;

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
      error.status = r.status;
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
export async function ticket(mode = 'endless') {
  if (!server) return null;
  try {
    const t = await call(mode === 'daily' ? 'daily' : 'ticket', { device: device() }, 5000);
    return t && Number.isInteger(t.seed) && t.seed >= 0 && t.seed <= 0xffffffff &&
      typeof t.ticket === 'string' && t.ticket.length > 0 && t.engine === ENGINE_VERSION && t.mode === mode &&
      (t.day === undefined ? mode !== 'daily' : t.day === singaporeDay()) ? t : null; // (a dated ticket is today's course)
  } catch {
    return null;
  }
}

/** Save a run; returns the board ({week, all, name}), or throws with a friendly reason. */
export function save({ mode, ticket: t, seed, taps, drops, score, name }) {
  return call('score', { mode, ticket: t, seed, taps, drops, score, name, engine: ENGINE_VERSION, device: device() }, 15000);
}

/** The new name on the scores this phone has saved; returns {name}. */
export const rename = name => call('name', { device: device(), name });

/** The board: this week's and all-time top 10. */
export function top(name = '') {
  return call('top', { ...(name ? { name } : {}), device: device() });
}

/** One page of the leaderboard screen: a day (null: today) or everyone's best ever. */
export async function standings(scope, day = null) {
  if (!server && !await connect()) {
    const offline = new Error("Can't reach the leaderboard right now.");
    offline.offline = true;
    throw offline;
  }
  return call('standings', { scope, ...(day ? { day } : {}), device: device() });
}

/** A pigeon's record: 'save' it (merged with what's kept) or 'load' it by its code. */
export const pigeon = (what, body) => call('pigeon/' + what, body);

/** A note for the maker: { id, kind, note, stage? } (see ideas.mjs). */
export async function idea(note) {
  if (!server && !await connect()) throw new Error("Can't reach the maker right now.");
  const build = Number(document.querySelector('meta[name="shoo-build"]')?.content);
  return call('feedback', { ...note, device: device(), build: Number.isInteger(build) ? build : 0 });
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

// One retry candidate per mode so a higher endless score cannot hide a daily run.
function validPending(entry, mode) {
  return entry?.mode === mode && entry.device === device() &&
    (mode !== 'daily' || entry.day === singaporeDay()) && typeof entry.ticket === 'string' && entry.ticket.length > 0 &&
    Number.isSafeInteger(entry.score) && entry.score > 0;
}

export function keepPending(run) {
  const checked = validateReplay(run);
  if (!checked || checked.score !== run.score) return;
  const entry = Object.freeze({ ...checked, device: device() });
  if (!validPending(entry, run.mode) || (pending(run.mode)?.score ?? 0) >= run.score) return;
  waiting.set(run.mode, entry);
  const raw = JSON.stringify(entry);
  checkedStorage.set(run.mode, { raw, entry });
  try {
    localStorage.setItem(pendingKey + '-' + run.mode, raw);
  } catch { /* Kept in memory for this visit. */ }
}

export function pending(mode) {
  let stored;
  const key = pendingKey + '-' + mode;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const cached = checkedStorage.get(mode);
      if (raw === cached?.raw) stored = cached.entry;
      else {
        let entry;
        try { entry = JSON.parse(raw); } catch { /* Drop malformed records below. */ }
        const checked = validPending(entry, mode) ? validateReplay(entry) : null;
        if (checked && checked.score === entry.score) {
          stored = checked;
          checkedStorage.set(mode, { raw, entry: stored });
        }
      }
      if (!validPending(stored, mode)) {
        stored = null;
        localStorage.removeItem(key);
      }
    }
  } catch { /* Check memory too. */ }
  let memory = waiting.get(mode);
  if (memory && !validPending(memory, mode)) {
    waiting.delete(mode);
    memory = null;
  }
  return stored && (!memory || stored.score > memory.score) ? stored : memory ?? null;
}

export function clearPending(run) {
  if (waiting.get(run.mode)?.ticket === run.ticket) waiting.delete(run.mode);
  try {
    const key = pendingKey + '-' + run.mode;
    if (JSON.parse(localStorage.getItem(key) ?? 'null')?.ticket === run.ticket) localStorage.removeItem(key);
  } catch { /* Storage is optional. */ }
}
