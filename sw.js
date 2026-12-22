// Keeps SeDuit working with no signal. Records are not stored here: see js/store.js.
// Change the number when files are added or removed.
const CACHE = 'seduit-5';
const FILES = ['./', 'css/style.css', 'js/app.js', 'js/logic.js', 'js/store.js', 'js/art.js', 'js/logo.js', 'logo/seduit-mark.svg', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/mochiy-pop-one-latin-400-normal.woff2', 'fonts/m-plus-rounded-1c-latin-500-normal.woff2',
  'fonts/m-plus-rounded-1c-latin-700-normal.woff2', 'fonts/m-plus-rounded-1c-latin-800-normal.woff2'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('seduit-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

// Newest version from the network when there is one, the saved copy otherwise.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = () => cache.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    try {
      const res = await fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(4000) });
      const page = e.request.mode === 'navigate';
      if (res.ok && (!page || /\/(index\.html)?$/.test(new URL(e.request.url).pathname))) cache.put(page ? './' : e.request, res.clone());
      return res;
    } catch { return (await saved()) || Response.error(); }
  })());
});
