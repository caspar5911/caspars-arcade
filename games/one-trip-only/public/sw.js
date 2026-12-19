// The Pages build fills in the release and its own files, as for Shoo!.
const BUILD = '__BUILD__';
const FILES = __FILES__;
const PREFIX = 'one-trip-only-offline-';
const CACHE = PREFIX + BUILD;
const PAGE = new URL('./', self.location).href;
const INDEX = new URL('index.html', PAGE).href;
const ASSETS = new Set(FILES.map(file => new URL(file, PAGE).href));

async function matchesBuild(response) {
  if (!response?.ok) return false;
  const html = await response.clone().text();
  return html.match(/<meta name="one-trip-only-build" content="(\d+)">/)?.[1] === BUILD;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const page = await fetch(INDEX, { cache: 'reload' });
    if (!(await matchesBuild(page))) throw new Error('The game page is from a different build.');
    const cache = await caches.open(CACHE);
    await cache.addAll([...ASSETS].map(url => new Request(url, { cache: 'reload' })));
    await cache.put(PAGE, page);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const [page, ...assets] = await Promise.all([PAGE, ...ASSETS].map(url => cache.match(url)));
    if (!(await matchesBuild(page)) || assets.some(asset => !asset)) {
      throw new Error('The game cache is incomplete.');
    }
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
  url.search = '';
  url.hash = '';
  if (request.mode === 'navigate' && (url.href === PAGE || url.href === INDEX)) {
    // A dated URL loads the same page. The game reads the date from the address bar.
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (await matchesBuild(response)) return response;
      } catch { /* use the cached release */ }
      const page = await caches.match(PAGE, { cacheName: CACHE });
      if (page) return page;
      return Response.error();
    })());
  } else if (ASSETS.has(url.href)) {
    event.respondWith((async () => (await caches.match(url.href, { cacheName: CACHE })) ?? fetch(request))());
  }
});
