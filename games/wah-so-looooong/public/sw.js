// The Pages build replaces these placeholders with the release and its own files.
const BUILD = '__BUILD__';
const FILES = __FILES__;
const CACHE_PREFIX = 'wah-so-looooong-offline-';
const CACHE = CACHE_PREFIX + BUILD;
const PAGE = new URL('./', self.location).href;
const INDEX = new URL('index.html', PAGE);
const ASSETS = new Set(FILES.map(file => new URL(file, PAGE).href));

async function pageBuild(response) {
  if (!response?.ok) return null;
  const html = (await response.clone().text()).replace(/<!--[\s\S]*?-->/g, '');
  return html.match(/<meta\s+name="wah-so-looooong-build"\s+content="(\d+)"\s*\/?\s*>/i)?.[1] ?? null;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const page = await fetch(INDEX.href, { cache: 'reload' });
    if (await pageBuild(page) !== BUILD) throw new Error('The page and worker builds differ');
    const cache = await caches.open(CACHE);
    await cache.addAll([...ASSETS]);
    await cache.put(PAGE, page);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const complete = await Promise.all([...ASSETS].map(asset => cache.match(asset)));
    if (await pageBuild(await cache.match(PAGE)) !== BUILD || complete.some(asset => !asset?.ok)) {
      throw new Error('The offline build is incomplete');
    }
    for (const name of await caches.keys()) {
      if (name.startsWith(CACHE_PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function pageFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const page = await fetch(request);
    const build = await pageBuild(page);
    if (build === BUILD) {
      await cache.put(PAGE, page.clone());
      return page;
    }
    // A newer page can load online while its worker installs. An older page
    // may refer to assets already removed during activation.
    if (build !== null && BigInt(build) > BigInt(BUILD)) return page;
    return await cache.match(PAGE) ?? page;
  } catch (error) {
    const page = await cache.match(PAGE);
    if (page) return page;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && (url.pathname === new URL(PAGE).pathname || url.pathname === INDEX.pathname)) {
    event.respondWith(pageFirst(request));
  } else if (ASSETS.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => await cache.match(request) ?? fetch(request)));
  }
});
