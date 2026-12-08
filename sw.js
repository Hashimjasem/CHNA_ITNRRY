// App-shell service worker: NETWORK-FIRST, cache as the offline fallback.
const CACHE = "china-trip-v71";
const ASSETS = [
  "./", "./index.html", "./styles.css", "./data.js", "./config.js", "./art.js", "./app.js", "./scan.js",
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
  const url = new URL(req.url);
  // Only handle our own origin; map / deep links go straight to the network.
  if (url.origin !== location.origin) return;
  // Working tools: bypass entirely.
  if (url.pathname.endsWith("cull.html")) return;

  // NETWORK-FIRST for everything of ours, cache as the offline fallback.
  // A cache-first shell means an installed PWA keeps serving the old build
  // and edits never show up — that bit us. Online you always get the latest.
  // cache:"reload" bypasses the browser HTTP cache too — without it the worker
  // "fetches fresh" and still gets a 10-minute-old file off disk.
  e.respondWith(
    fetch(req, { cache: "reload" }).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(req).then(hit =>
        hit || (req.mode === "navigate" ? caches.match("./index.html") : new Response("", { status: 504 }))
      )
    )
  );
});
