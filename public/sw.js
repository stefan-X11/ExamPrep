/* Offline support for ExamReady NG.
 *
 * - Pages are saved on first install, so the app opens with no internet.
 * - Public subject metadata (/data/index.json) is served from the saved copy.
 * - Issued question sessions stay in the app's local session store for offline completion.
 * - Bump VERSION when you deploy a new build so students get the update.
 */
const VERSION = "v2";
const SHELL = `shell-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;
const PAGES = ["/", "/session", "/results"];
const EXTRA = ["/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/data/index.json"];
const NEVER_CACHE_NAVIGATION = ["/login", "/dashboard", "/admin", "/subscription", "/auth"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL);
      const runtime = await caches.open(RUNTIME);
      const assets = new Set();

      for (const url of PAGES) {
        try {
          const res = await fetch(url, { cache: "reload" });
          if (!res.ok) continue;
          await shell.put(url, res.clone());
          // Also save the scripts and styles this page needs, so it runs offline.
          const html = await res.text();
          for (const m of html.matchAll(/\/_next\/static\/[^"'\\\s)<>]+/g)) assets.add(m[0]);
        } catch (_) {
          /* skip: the page will be saved the first time it is opened online */
        }
      }

      await Promise.all(
        [...assets].map((u) => runtime.add(u).catch(() => null)),
      );
      await Promise.all(EXTRA.map((u) => shell.add(u).catch(() => null)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== SHELL && k !== RUNTIME).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}

// Pages: try the network briefly, otherwise use the saved copy.
async function pageStrategy(request) {
  const cache = await caches.open(SHELL);
  try {
    const res = await Promise.race([fetch(request), timeout(4000)]);
    if (res && res.ok) cache.put(request, res.clone());
    return res;
  } catch (_) {
    const cached = (await cache.match(request, { ignoreSearch: true })) || (await cache.match("/"));
    return cached || Response.error();
  }
}

// Question files: show the saved copy straight away and refresh it in the background.
async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(request);
  const refresh = fetch(request)
    .then((res) => {
      if (res && res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => null);
  return cached || (await refresh) || Response.error();
}

// Built scripts, styles and icons never change for a given URL, so the saved copy always wins.
async function cacheFirst(request) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.ok) cache.put(request, res.clone());
  return res;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;

  if (request.mode === "navigate") {
    if (NEVER_CACHE_NAVIGATION.some((path) => url.pathname === path || url.pathname.startsWith(`${path}/`))) {
      event.respondWith(fetch(request));
    } else {
      event.respondWith(pageStrategy(request));
    }
  } else if (url.pathname.startsWith("/data/")) {
    event.respondWith(staleWhileRevalidate(request));
  } else if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request));
  } else if (url.pathname === "/manifest.webmanifest") {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request)));
  }
  // Everything else goes straight to the network.
});
