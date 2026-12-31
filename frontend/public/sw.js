// Chrono service worker: lets the installed app open and work without a network.
// Data offline is TanStack Query's job (saved in localStorage); /api is never cached here.
// shortcut: one cache that only grows with each deploy's hashed files; prune old ones when it matters.
const CACHE = "chrono-v1";
const PAGES = ["/", "/entries", "/plan", "/people", "/account",
  "/account/categories",
  "/account/saved",
  "/account/look",
  "/account/data",
  "/account/help",
  "/account/install",
];
// Static files named in HTML, and chunks named inside other chunks ("static/chunks/…").
const ASSET = /(?:\/_next\/)?static\/(?:chunks|media)\/[^"'\s)\\]+/g;
const assetsIn = (text) =>
  (text.match(ASSET) ?? []).map((path) =>
    path.startsWith("/_next/") ? path : `/_next/${path}`,
  );

// Each page, and every static file it may load, lazy screen chunks included.
const cachePages = async () => {
  const cache = await caches.open(CACHE);
  const queue = [];
  await Promise.all(
    PAGES.map(async (page) => {
      const response = await fetch(page, { cache: "no-store" });
      if (!response.ok) return;
      queue.push(...assetsIn(await response.clone().text()));
      await cache.put(page, response);
    }),
  );
  const seen = new Set();
  while (queue.length > 0) {
    const url = queue.pop();
    if (seen.has(url)) continue;
    seen.add(url);
    const response = await fetch(url);
    if (!response.ok) continue;
    if (url.endsWith(".js")) queue.push(...assetsIn(await response.clone().text()));
    await cache.put(url, response);
  }
};

self.addEventListener("install", (event) => {
  event.waitUntil(cachePages().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Hashed files never change: cache first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ??
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
            return response;
          }),
      ),
    );
    return;
  }

  // Pages: the network for fresh code and language, the saved copy offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && PAGES.includes(url.pathname)) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(url.pathname, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(url.pathname)) ?? caches.match("/")),
    );
    return;
  }

  // Icons, manifest and the rest: saved copy only when the network fails.
  event.respondWith(fetch(request).catch(() => caches.match(request)));
});
