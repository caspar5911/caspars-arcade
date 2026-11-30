// 📊 Anonymous play stats, to balance the game from real play: which stall and day you reach, stars, customers served
// and lost, how long you play, what you buy in the shop (with the game's coins), and where the game runs (web, or an
// app: an app wrapper sets `globalThis.HR_PLATFORM`). A random id made on this phone (no name, account or address), sent in the background (never in
// the way of a shift), skipped on a local copy of the game, and off if the player says "Don't" in More settings.
import { arcadeServer } from './competition.mjs';

const OPT_KEY = 'hawker-rush-stats';
// (the game's owner can mark their own phones, by opening the game once with ?owner=1: their play is still sent, marked,
// and left out of the numbers on the owner's page; ?owner=0 unmarks)
const OWNER_KEY = 'hawker-rush-owner';
const ID_KEY = 'hawker-rush-anon-id';

export function statsOn() {
  try {
    return localStorage.getItem(OPT_KEY) !== 'off';
  } catch {
    return false;
  }
}

export function setStats(on) {
  try {
    localStorage.setItem(OPT_KEY, on ? 'on' : 'off');
    if (!on) localStorage.removeItem(ID_KEY); // (switching off forgets this phone's id too)
  } catch {
    // (nothing kept)
  }
}

export function isOwner() {
  try {
    return localStorage.getItem(OWNER_KEY) === '1';
  } catch {
    return false;
  }
}

export function markOwner(on) {
  try {
    if (on) localStorage.setItem(OWNER_KEY, '1');
    else localStorage.removeItem(OWNER_KEY);
  } catch {
    // (just for now)
  }
}

function phoneId() {
  let id = localStorage.getItem(ID_KEY);
  if (!/^[A-Za-z0-9_-]{16,40}$/.test(id ?? '')) {
    const bytes = crypto.getRandomValues(new Uint8Array(18));
    id = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    localStorage.setItem(ID_KEY, id);
  }
  return id;
}

const build = () => Number(document.querySelector('meta[name="hawker-rush-build"]')?.content);
const PLATFORMS = ['android', 'ios', 'steam', 'desktop'];
const platform = () => (PLATFORMS.includes(globalThis.HR_PLATFORM) ? globalThis.HR_PLATFORM : 'web');

/** Sends one event: { event: 'open' | 'shift' | 'buy', level, theme, ...for a shift: mode, stall, stars, served, lost, seconds,
 * quit, players, local; for a purchase: item, cat, cost }. */
export async function sendStat(event) {
  try {
    if (!statsOn() || !Number.isSafeInteger(build()) || build() <= 0) return; // (a local copy: never counted)
    const server = await arcadeServer();
    if (!server) return;
    await fetch(server + '/ai/arcade/hawker-rush/stats', {
      method: 'POST', headers: { 'content-type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ id: phoneId(), build: build(), platform: platform(), ...(isOwner() ? { owner: true } : {}), ...event }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // (offline, or the server's busy: it doesn't matter)
  }
}
