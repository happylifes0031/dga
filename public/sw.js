// public/sw.js

const CACHE_NAME = 'dga-pwa-v1';
const OFFLINE_URL = '/offline.html';

// Bestanden die we vooraf cachen (app-shell)
const PRECACHE_ASSETS = [
  '/',
  OFFLINE_URL,
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

// Install: cache de app-shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

// Activate: opruimen oude caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null)))
    )
  );
  self.clients.claim();
});

// Fetch-strategie: network-first voor HTML, cache-first voor overige assets
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // HTML-pagina's → network-first met offline fallback
  if (request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          // Optioneel: pagina in runtime cache stoppen
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, resClone));
          return res;
        })
        .catch(async () => {
          // Probeer cache
          const cached = await caches.match(request);
          if (cached) return cached;
          // Als niets cached → offline pagina
          return caches.match(OFFLINE_URL);
        })
    );
    return;
  }

  // Overige requests (CSS/JS/icoontjes) → cache-first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        const resClone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, resClone));
        return res;
      }).catch(() => cached); // laatste redmiddel
    })
  );
});
