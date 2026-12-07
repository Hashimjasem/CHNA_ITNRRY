// App-shell service worker: cache-first, network fallback.
const CACHE = "china-trip-v30";
const ASSETS = [
  "./", "./index.html", "./styles.css", "./data.js", "./config.js", "./art.js", "./app.js",
  "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  // Only handle our own origin; map / deep links go straight to the network.
  if (new URL(req.url).origin !== location.origin) return;
  // The cull/triage page is a working tool — always take it from the network.
  if (new URL(req.url).pathname.endsWith("cull.html")) return;
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
