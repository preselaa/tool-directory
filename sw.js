// Always tries the newest page first. The saved copy is only used when there is no internet.
const SAVE = 'tool-directory', FILES = ['./', 'style.css', 'app.js', 'tools.json', 'outfit.woff2', 'icons/icon.svg'];
addEventListener('install', (e) => { skipWaiting(); e.waitUntil(caches.open(SAVE).then((c) => c.addAll(FILES))); });
addEventListener('activate', (e) => e.waitUntil(clients.claim()));
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(SAVE).then((c) => c.put(e.request, copy))); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
