/* Four Pillars service worker — offline app shell cache (four-pillars-v4).
   Strategy: network-first for page navigations (a fresh deploy is picked up
   right away, with the cached page as the offline fallback), and
   stale-while-revalidate for same-origin app files. Cross-origin requests
   (Google Fonts, the Gumroad license API) are never intercepted. */

var CACHE_NAME = 'four-pillars-v4';
var APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(APP_SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // fonts + Gumroad go straight to the network

  if (req.mode === 'navigate') {
    event.respondWith((async function () {
      var cache = await caches.open(CACHE_NAME);
      try {
        var res = await fetch(req);
        if (res && res.status === 200) {
          var copy = res.clone();
          cache.put('./index.html', copy.clone());
          cache.put('./', copy);
        }
        return res;
      } catch (err) {
        var fallback = (await cache.match('./index.html')) || (await cache.match('./'));
        if (fallback) return fallback;
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      }
    })());
    return;
  }

  event.respondWith((async function () {
    var cache = await caches.open(CACHE_NAME);
    var cached = await cache.match(req, { ignoreSearch: true });

    var network = fetch(req).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        cache.put(req, res.clone());
      }
      return res;
    });

    if (cached) {
      network.catch(function () {});
      return cached;
    }
    return network;
  })());
});
