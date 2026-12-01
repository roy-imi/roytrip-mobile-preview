const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = 'travel-pages:' + SCOPE.pathname + ':';
const CACHE = CACHE_PREFIX + 'c164d8972347bb53';
const scoped = (path) => new URL('./' + path.replace(/^\//, ''), SCOPE).href;
const SHELL = ["/index.html","/","/trip-template.html","/manifest.webmanifest","/resources/icon-192.png","/resources/icon-512.png","/assets/admin-pdfW5Lwz.js","/assets/archive-DJW0xWGk.css","/assets/archive-DV8o4H3b.js","/assets/attachments-C3nAsgKB.css","/assets/booking-attachments-jZoFtSkv.js","/assets/booking-detail-DfOtXAIr.js","/assets/categories-DbbBQQVY.js","/assets/expenses-Cg-_5J-7.js","/assets/finance-DQxZUCJ9.js","/assets/finance-ui-C82rPIE5.css","/assets/index-Bgqy0tXD.css","/assets/index-Cdo8vCid.js","/assets/journey-map-C79XZYyC.css","/assets/journey-map-Cdb9qog8.js","/assets/preload-helper-DUTjbZNf.js","/assets/theme-CGv93iSx.js","/assets/theme-lRyuvSgW.css","/assets/transport-DCMid4h_.js","/assets/trip-document-BGVpV8pJ.js","/assets/trip-planning-C2OTVAyo.js","/assets/trip-share-CPgN854W.js","/assets/trip-view-D-5FHLlY.css","/assets/trip-view-DOtZ4YyG.js","/assets/trips-admin-DPhAPype.css","/assets/trips-admin-EzE9PEkX.js"];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL.map(scoped)))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith(CACHE_PREFIX) && key !== CACHE,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (!url.pathname.startsWith(SCOPE.pathname)) return;
  const path = '/' + url.pathname.slice(SCOPE.pathname.length);
  if (
    event.request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    path.startsWith('/api/') ||
    path.includes('__appdeploy') ||
    path === '/sw.js' ||
    path === '/version.json' ||
    path.startsWith('/pdfjs/')
  )
    return;
  if (path === '/trip-template.html') {
    event.respondWith(
      fetch(event.request).then(async response => {
        if (!response.ok) throw new Error('Template unavailable');
        try {
          const cache = await caches.open(CACHE);
          await cache.put(scoped('/trip-template.html'), response.clone());
        } catch { /* Cache limits must not block fresh online content. */ }
        return response;
      }).catch(async () => (await caches.open(CACHE).then(cache => cache.match(scoped('/trip-template.html')))) ?? new Response('请联网后重试。', { status: 503 })),
    );
  } else if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(
        async () =>
          (await caches.open(CACHE).then(cache => cache.match(scoped('/index.html')))) ??
          new Response('请联网后重新打开手册。', { status: 503 }),
      ),
    );
  } else if (SHELL.includes(path)) {
    event.respondWith(
      caches
        .open(CACHE)
        .then(
          async (cache) =>
            (await cache.match(event.request)) ?? fetch(event.request),
        ),
    );
  }
});

