/* Offline-Betrieb: Beim ersten Besuch wird alles gespeichert. Danach kommt die App sofort aus dem
   Speicher und holt sich im Hintergrund neue Fassungen, die beim nächsten Öffnen erscheinen. */
const CACHE = 'flip7-zaehler-1';
const FILES = ['./', 'style.css', 'rahmen.svg', 'logic.js', 'art.js', 'app.js', 'manifest.webmanifest',
  'fonts/faecher-fett.ttf', 'fonts/faecher.ttf', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Nur eigene alte Speicher löschen: andere Apps können auf derselben Adresse liegen
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('flip7-zaehler-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? new URL('./', self.registration.scope).href : url.origin + url.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(key);
    const net = fetch(key, { cache: 'no-cache' }).then(async r => { if (r.ok && !r.redirected && (hit || e.request.mode === 'navigate')) await cache.put(key, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
