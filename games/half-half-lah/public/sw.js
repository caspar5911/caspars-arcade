// Pages replaces the build and file list. The same worker supports a local preview.
const BUILD = '__BUILD__';
const RELEASE = /^\d+$/.test(BUILD);
const FILES = RELEASE ? __FILES__ : ['./app.mjs', './controls.mjs', './engine.mjs', './progress.mjs', './style.css'];
const PREFIX = 'half-half-lah-offline-';
const CACHE = PREFIX + (RELEASE ? BUILD : 'dev-v1');
const PAGE = new URL('./', self.location);
const INDEX = new URL('./index.html', PAGE);
const assets = new Set(FILES.map(file => new URL(file, PAGE).href));

async function matchesBuild(response) {
  if (!response?.ok) return false;
  const html = await response.clone().text();
  return html.match(/name="half-half-lah-build" content="([^"]+)"/)?.[1] === (RELEASE ? BUILD : 'development');
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const index = await fetch(new Request(INDEX, { cache: 'reload' }));
    if (!await matchesBuild(index)) throw new Error('Half Half Lah index does not match the worker build');
    const cache = await caches.open(CACHE);
    await cache.addAll([...assets]);
    await cache.put(PAGE, index);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== PAGE.origin) return;
  if (request.mode === 'navigate' && [PAGE.pathname, INDEX.pathname].includes(url.pathname)) {
    event.respondWith(pageFirst(request));
  } else if (assets.has(url.href)) {
    event.respondWith(assetResponse(request));
  }
});

async function pageFirst(request) {
  try {
    const response = await fetch(request);
    if (await matchesBuild(response)) {
      const cache = await caches.open(CACHE);
      await cache.put(PAGE, response.clone()).catch(() => {});
    }
    return response;
  } catch (error) {
    const kept = await (await caches.open(CACHE)).match(PAGE);
    if (kept) return kept;
    throw error;
  }
}

async function assetResponse(request) {
  const cache = await caches.open(CACHE);
  if (RELEASE) return await cache.match(request) ?? fetch(request);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone()).catch(() => {});
    return response;
  } catch (error) {
    const kept = await cache.match(request);
    if (kept) return kept;
    throw error;
  }
}
