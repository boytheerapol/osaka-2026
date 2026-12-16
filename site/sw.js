/* Offline support: shell stale-while-revalidate, trip.json network-first, Wikimedia photos cached on first view. */
const VERSION = "osaka26-v24";
const SHELL = ["./", "index.html", "styles.css", "app.js", "manifest.webmanifest", "data/trip.json", "private.css", "icons/icon.svg", "icons/cheer-logo.webp", "icons/cheer-logo-dark.webp", "icons/icon-192.png", "qr.svg"];

self.addEventListener("install", (e) => {
  // cache: "reload" skips the browser cache, so a new version never stores an older copy of a file.
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  const photo = /(^|\.)wikimedia\.org$/.test(url.hostname);
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !photo && !font) return;
  // Video streams in byte ranges; the cache can't store those, and 16 MB shouldn't be saved offline anyway.
  if (same && url.pathname.endsWith(".mp4")) return;
  if (same && /\/data\/(trip|private)\.json$/.test(url.pathname)) {
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(VERSION).then((x) => x.put(req, c)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((r) => {
      if (r && (r.ok || r.type === "opaque")) { const c = r.clone(); caches.open(VERSION).then((x) => x.put(req, c)); }
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
