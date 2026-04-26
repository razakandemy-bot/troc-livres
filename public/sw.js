// Service worker minimaliste : cache navigation + assets statiques + photos
// Stratégie : network-first pour les pages, stale-while-revalidate pour les images.

const VERSION = "v1";
const STATIC_CACHE = `static-${VERSION}`;
const PAGES_CACHE = `pages-${VERSION}`;
const IMAGE_CACHE = `images-${VERSION}`;

const PRECACHE = ["/", "/recherche", "/connexion", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => ![STATIC_CACHE, PAGES_CACHE, IMAGE_CACHE].includes(k))
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Ne pas intercepter les requêtes Supabase (auth/realtime)
  if (url.hostname.includes("supabase.co") && !url.pathname.includes("/storage/")) return;

  // Images du bucket Supabase → stale-while-revalidate
  if (url.pathname.includes("/storage/v1/object/public/book-photos/")) {
    event.respondWith(staleWhileRevalidate(req, IMAGE_CACHE));
    return;
  }

  // Pages HTML → network-first avec fallback cache
  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req, PAGES_CACHE));
    return;
  }

  // Assets _next/static → cache-first
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(req, STATIC_CACHE));
  }
});

async function networkFirst(req, cacheName) {
  try {
    const res = await fetch(req);
    const cache = await caches.open(cacheName);
    cache.put(req, res.clone());
    return res;
  } catch {
    const cached = await caches.match(req);
    if (cached) return cached;
    return new Response(
      "<h1>Hors ligne</h1><p>Cette page n'a pas encore été chargée. Réessayez quand vous aurez du réseau.</p>",
      { headers: { "Content-Type": "text/html; charset=utf-8" }, status: 503 }
    );
  }
}

async function cacheFirst(req, cacheName) {
  const cached = await caches.match(req);
  if (cached) return cached;
  const res = await fetch(req);
  const cache = await caches.open(cacheName);
  cache.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  const fetchPromise = fetch(req).then((res) => { cache.put(req, res.clone()); return res; }).catch(() => cached);
  return cached || fetchPromise;
}
