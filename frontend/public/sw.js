/*
 * Saarathi service worker (user decision 2026-12-09): the app and every book text
 * you have opened keep working offline. Hand-written, no build step.
 *
 * - Pages: network first, the saved app shell when offline.
 * - /assets/* and fonts (hashed file names): cache first.
 * - Book texts (/v1/* except the personal routes below): network first; every OK
 *   answer is saved on the device; offline, the saved copy is served with an
 *   "x-saarathi-offline: 1" header so the app shows its Offline badge.
 * - /v1/sankalpam, /v1/panchangam, /v1/pravara: never saved (online only, and they
 *   carry the user's place, name and gotra).
 * - /docs, /openapi.json, /health: straight to the network, never saved as the app shell.
 * - Errors are never saved.
 */
const SHELL = "saarathi-shell-v2";
const TEXTS = "saarathi-texts-v1";
const ASSETS = "saarathi-assets-v1";
const KEEP = [SHELL, TEXTS, ASSETS];
const PERSONAL = /^\/v1\/(sankalpam|panchangam|pravara)\b/;
const MAX_ASSETS = 80;
const BACKEND_PAGES = /^\/(docs|redoc|openapi\.json|health)\b/;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(["/", "/manifest.webmanifest", "/favicon-48.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // The API's own pages are never the app: opening /docs once must not become the offline start page.
  if (BACKEND_PAGES.test(url.pathname)) return;

  if (req.mode === "navigate") return e.respondWith(page(req));
  if (url.pathname.startsWith("/v1/")) {
    if (PERSONAL.test(url.pathname)) return; // straight to the network
    return e.respondWith(text(req));
  }
  if (url.pathname.startsWith("/assets/")) return e.respondWith(asset(req));
});

async function page(req) {
  try {
    const res = await fetch(req);
    if (res.ok) (await caches.open(SHELL)).put("/", res.clone());
    return res;
  } catch {
    return (await caches.match("/")) || Response.error();
  }
}

async function text(req) {
  const cache = await caches.open(TEXTS);
  try {
    const res = await fetch(req);
    if (res.ok) await cache.put(req, res.clone());
    if (res.status < 500) return res;
    return (await saved(cache, req)) || res;
  } catch {
    return (await saved(cache, req)) || Response.error();
  }
}

async function saved(cache, req) {
  const hit = await cache.match(req);
  if (!hit) return null;
  const headers = new Headers(hit.headers);
  headers.set("x-saarathi-offline", "1");
  return new Response(await hit.blob(), { status: 200, headers });
}

async function asset(req) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) {
    await cache.put(req, res.clone());
    const keys = await cache.keys();
    for (const k of keys.slice(0, Math.max(0, keys.length - MAX_ASSETS))) await cache.delete(k);
  }
  return res;
}
