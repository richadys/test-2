const CACHE_NAME = 'rideon-cache-v1';
const ASSETS = [
  '/',
  '/splash.html',
  '/login.html',
  '/home.html',
  '/advertise.html',
  '/style.css',
  '/app.js',
  '/buses.json',
  '/manifest.json',
  '/logo.png'
];

// Install: cache all assets
self.addEventListener('install', evt => {
  evt.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .catch(() => {})
  );
  self.skipWaiting();
});

// Activate: remove old caches if any
self.addEventListener('activate', evt => {
  evt.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(key => key !== CACHE_NAME ? caches.delete(key) : null))
    )
  );
  self.clients.claim();
});

// Fetch: respond from cache first, fallback to network
self.addEventListener('fetch', evt => {
  evt.respondWith(
    caches.match(evt.request).then(res => res || fetch(evt.request))
  );
});
