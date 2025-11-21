const CACHE_NAME = "rideon-cache-v1";
const FILES_TO_CACHE = [
  "/",
  "/splash.html",
  "/login.html",
  "/home.html",
  "/advertise.html",
  "/style.css",
  "/app.js",
  "/buses.json",
  "/manifest.json",
  "/logo.png"
];

// Install event: cache all files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate event: remove old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => 
      Promise.all(
        keys.map((key) => key !== CACHE_NAME ? caches.delete(key) : null)
      )
    )
  );
  self.clients.claim();
});

// Fetch event: respond from cache first, fallback to network
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});

