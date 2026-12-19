// The Pages build fills in the release and its own files, as for Shoo!.
const BUILD = '__BUILD__';
const FILES = __FILES__;
const PREFIX = 'one-trip-only-offline-';
const CACHE = PREFIX + BUILD;
const PAGE = new URL('./', self.location).href;
const INDEX = new URL('index.html', PAGE).href;
const ASSETS = new Set(FILES.map(file => new URL(file, PAGE).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([PAGE, ...ASSETS].map(url => new Request(url, { cache: 'reload' })));
    const page = await cache.match(PAGE);
    if (!(await page.text()).includes(`name="one-trip-only-build" content="${BUILD}"`)) {
      throw new Error('The game page is from a different build.');
    }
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
  url.search = '';
  url.hash = '';
  if (request.mode === 'navigate' && (url.href === PAGE || url.href === INDEX)) {
    // A dated URL loads the same page. The game reads the date from the address bar.
    event.respondWith(fetch(request).catch(async error => {
      const page = await caches.match(PAGE, { cacheName: CACHE });
      if (page) return page;
      throw error;
    }));
  } else if (ASSETS.has(url.href)) {
    event.respondWith((async () => (await caches.match(url.href, { cacheName: CACHE })) ?? fetch(request))());
  }
});
