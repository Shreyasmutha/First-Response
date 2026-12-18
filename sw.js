/**
 * sw.js — Service Worker
 * -----------------------------------------------------------------------
 * The whole point of this file: the FIRST time someone opens the site
 * (even briefly, even on a weak connection), every file the app needs
 * gets copied into a local cache. Every visit after that — including
 * with zero signal — is served straight from that cache, so the app
 * still opens and still works.
 *
 * Bump CACHE_NAME whenever you change any cached file, so returning
 * visitors pick up the update instead of being stuck on the old cache.
 * -----------------------------------------------------------------------
 */

const CACHE_NAME = 'first-response-v1.0.1';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/data.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/favicon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
      return Promise.allSettled(
        APP_SHELL.map(function (url) {
          return cache.add(new Request(url, { cache: 'reload' }));
          })
      );
    })
  );
  self.skipWaiting();
});

.filter(function (name) {
  return name.indexOf(CACHE_PREFIX) === 0 && name !== CACHE_NAME;
  })
.map(function (name) {
  return caches.delete(name);
  })
    caches.keys().then(function (names) {
      return Promise.all(
        names
          .filter(function (name) { return name !== CACHE_NAME; })
          .map(function (name) { return caches.delete(name); })
      );
    })
  );
  self.clients.claim();
});

// Cache-first: serve instantly from cache when we have it (this is what
// makes the app feel fast even offline), fall back to the network for
// anything not yet cached, and quietly refresh the cached copy in the
// background when the network *does* succeed, so the next offline visit
// has the latest version too.
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      const networkFetch = fetch(event.request)
        .then(function (response) {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(event.request, clone);
            });
          }
          return response;
        })
        .catch(function () {
          // Offline and not cached — for navigations, fall back to the
          // cached app shell so the user still lands on a working app.
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return cached;
        });

      return cached || networkFetch;
    })
  );
});
