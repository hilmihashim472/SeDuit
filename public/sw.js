// Lets SeDuit open with no signal. Only the app's own files are kept here, never records or anything from /api.
const CACHE = 'seduit-app-1';
const EXTRAS = ['/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-180.png', '/icons/icon-192.png'];

/** Keep this page and the files it names, and drop files from older versions. */
async function keep(page) {
  const cache = await caches.open(CACHE), html = await page.clone().text();
  const files = [...new Set(html.match(/\/assets\/[^"']+/g) || []), ...EXTRAS];
  const have = new Set((await cache.keys()).map(r => new URL(r.url).pathname));
  await cache.addAll(files.filter(f => !have.has(f)));
  await cache.put('/', page);
  for (const f of have) if (f !== '/' && !files.includes(f)) await cache.delete(f);
}

self.addEventListener('install', e => e.waitUntil(fetch('/', { cache: 'no-cache' }).then(res => { if (!res.ok) throw new Error('No page'); return keep(res); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(names => Promise.all(names.filter(n => n.startsWith('seduit-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api')) return;
  if (e.request.mode === 'navigate') {
    if (url.pathname !== '/') return;
    // Newest page when there is a connection, the kept one otherwise.
    e.respondWith(fetch(e.request, { signal: AbortSignal.timeout(4000) }).then(res => {
      if (res.ok) e.waitUntil(keep(res.clone()).catch(() => {}));
      return res.status < 500 ? res : caches.match('/').then(kept => kept || res);
    }).catch(async () => await caches.match('/') || Response.error()));
  } else {
    e.respondWith(caches.match(e.request).then(kept => kept || fetch(e.request)));
  }
});
