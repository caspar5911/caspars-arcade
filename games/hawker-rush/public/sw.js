// 📴 Hawker Rush offline: the phone keeps a copy of the game, so it opens and plays without internet.
// Online, nothing changes: the page always comes from the internet first (so a new release arrives as before), and
// the game server (leaderboards, parties, friends, accounts) is never touched here. Offline, the last page that
// loaded is used, with its files (each release's files have their own addresses, so they never change: kept as is).
// build-pages.mjs fills in the release and its files.
const BUILD = '__BUILD__';
const FILES = __FILES__;
const CACHE = 'hawker-rush-offline';
const FONTS = 'hawker-rush-fonts';
const PAGE = new URL('./', self.location).href;
const ASSETS = new URL('./assets/', self.location).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // (this release's files; the page too, unless one is kept already: a page that loads online replaces it)
    await cache.addAll(FILES.map(file => new URL(file, self.location).href));
    if (!(await cache.match(PAGE))) await cache.add(new Request(PAGE, { cache: 'reload' }));
    await self.skipWaiting();
  })());
});

// (old releases' files go, except the ones the kept page uses)
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await cache.match(PAGE);
    const pageBuild = page ? (await page.clone().text()).match(/hawker-rush-build" content="(\d+)"/)?.[1] : null;
    const keep = new Set([BUILD, pageBuild].filter(Boolean).map(b => ASSETS + b + '/'));
    for (const request of await cache.keys()) {
      if (request.url.startsWith(ASSETS) && ![...keep].some(prefix => request.url.startsWith(prefix))) await cache.delete(request);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // the title font: kept once it has loaded (offline, the game uses it from here)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(keptFirst(request, FONTS));
    return;
  }
  if (url.origin !== self.location.origin) return; // (the game server: straight through, untouched)
  if (request.mode === 'navigate' && url.href.startsWith(PAGE) && url.pathname === new URL(PAGE).pathname) {
    event.respondWith(pageFirst(request));
    return;
  }
  if (url.href.startsWith(ASSETS)) {
    event.respondWith(keptFirst(request, CACHE));
    return;
  }
  // (icons and the app manifest: from the internet when there is one, else the kept copy)
  if (url.href.startsWith(PAGE) && /\.(png|webmanifest)$/.test(url.pathname)) event.respondWith(internetFirst(request));
});

/** The game's page: from the internet (and kept), or the kept one when there's no internet. */
async function pageFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(PAGE, response.clone());
    return response;
  } catch (error) {
    const kept = await cache.match(PAGE);
    if (kept) return kept;
    throw error;
  }
}

/** A file that never changes at its address: the kept copy, else from the internet (and kept). */
async function keptFirst(request, name) {
  const cache = await caches.open(name);
  const kept = await cache.match(request);
  if (kept) return kept;
  const response = await fetch(request);
  // (the font's stylesheet comes without CORS: kept all the same)
  if (response.ok || (name === FONTS && response.type === 'opaque')) await cache.put(request, response.clone());
  return response;
}

async function internetFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const kept = await cache.match(request, { ignoreSearch: true });
    if (kept) return kept;
    throw error;
  }
}
