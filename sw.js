// ADAPT offline cache. Bump VERSION on every release so phones pick up the new files.
const VERSION = "adapt-v96";
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-logo-maskable-512.png",
  "img/hip-v2/journey.jpg","img/mountain-start.jpg","img/mountain-10.jpg","img/mountain-11.jpg","img/hip-v2/five-movements-phone.jpg","img/hip-v2/continuum.jpg","img/before-after.jpg",
  "img/adapt-mark.svg","img/hip-v2/step1.jpg","img/hip-v2/step2.jpg","img/hip-v2/step3.jpg","img/hip-v2/step4.jpg","img/hip-v2/step5.jpg",
  "img/psfs-scale.jpg","img/hip/ex-load.jpg","img/hip/ex-replace.jpg","img/vc-push.jpg","img/vc-avoid.jpg","img/vc-fix.jpg",
  "fonts/jost-latin-600-normal.woff2","fonts/jost-latin-800-normal.woff2","fonts/figtree-latin-400-normal.woff2","fonts/figtree-latin-600-normal.woff2","fonts/figtree-latin-700-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  if (new URL(req.url).pathname.startsWith("/preview/")) return; // the preview copy is never cached or served from here
  if (req.mode === "navigate") { // network first for the page, fall back to cache offline
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put("index.html", c)); return r; }).catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { // cache other files as they load
    if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return r; }).catch(() => hit)));
});
