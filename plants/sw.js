// עבודה בלי אינטרנט. בכל עדכון של האפליקציה צריך להעלות את המספר.
const PREFIX = "plants-app-", CACHE = PREFIX + "1";
const FILES = ["./", "app.js", "logic.js", "catalog.js", "store.js", "guide.js", "leaves.js", "art.js", "style.css", "fonts/frank-hebrew.woff2", "manifest.webmanifest", "icons/180.png", "icons/192.png", "icons/512.png"];

self.addEventListener("install", (e) => e.waitUntil(
  caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key)).then((r) => r || fetch(e.request)));
});
