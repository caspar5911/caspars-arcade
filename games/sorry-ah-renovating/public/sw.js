// Pages injects the version and asset URLs. The draft also works from a local server.
const BUILD = '__BUILD__';
const releases = /^\d+$/.test(BUILD);
const files = ['app.mjs', 'engine.mjs', 'progress.mjs', 'timeline.mjs', 'style.css'];
const FILES = releases ? __FILES__ : files;
const CACHE_PREFIX = 'sorry-ah-renovating-offline-';
const CACHE = CACHE_PREFIX + (releases ? BUILD : 'development-v1');
const PAGE = new URL('./', self.location);
const INDEX = new URL('index.html', PAGE);
const ASSETS = new Set(FILES.map((file) => new URL(file, PAGE).href));

async function matchesBuild(response) {
  const marker = 'name="sorry-ah-renovating-build" content="' + (releases ? BUILD : 'development') + '"';
  return response.ok && (await response.clone().text()).includes(marker);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const page = await fetch(new Request(INDEX, { cache: 'reload' }));
    if (!await matchesBuild(page)) throw new Error('Offline page does not match the worker build.');
    const cache = await caches.open(CACHE);
    await cache.addAll([...ASSETS]);
    await cache.put(PAGE, page);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(CACHE_PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== PAGE.origin) return;
  if (request.mode === 'navigate' && (url.pathname === PAGE.pathname || url.pathname === INDEX.pathname)) {
    event.respondWith(onlinePage(request));
  } else if (ASSETS.has(url.href)) {
    event.respondWith(keptAsset(request));
  }
});

async function onlinePage(request) {
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    const kept = await caches.match(PAGE, { cacheName: CACHE });
    if (kept) return kept;
    throw error;
  }
  try {
    if (await matchesBuild(response)) {
      const cache = await caches.open(CACHE);
      await cache.put(PAGE, response.clone());
    }
  } catch { /* A cache write failure must never block an online visit. */ }
  return response;
}

async function keptAsset(request) {
  try {
    const kept = await caches.match(request, { cacheName: CACHE });
    if (kept) return kept;
  } catch { /* The asset can still come from the network. */ }
  return fetch(request);
}
