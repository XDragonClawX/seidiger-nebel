// Netz zuerst, damit Änderungen sofort ankommen; ohne Netz läuft die gespeicherte Fassung.
const LAGER = 'nebel-2';
const DATEIEN = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'stimmungen.webp'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('nebel-') && n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), schrift = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !schrift)) return;
  e.respondWith(fetch(e.request).then(a => {
    if (a.ok) { const k = a.clone(); e.waitUntil(caches.open(LAGER).then(c => c.put(e.request, k))); }
    return a;
  }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
