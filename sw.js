// Bump this version number every time you push an update.
// Doing so forces old caches to be deleted and fresh files to be fetched.
const CACHE_VERSION = "v9";
const CACHE = "ghostsharing-" + CACHE_VERSION;
const ASSETS = ["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first: always try to fetch the latest version first.
// Only fall back to cache if the network request fails (offline).
self.addEventListener("fetch", e => {
  if (e.request.url.includes("groq.com") || e.request.url.includes("googleapis.com")) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const resClone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, resClone));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
