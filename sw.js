// Macht die Seite als App installierbar und ohne Internet nutzbar.
const C = 'rauhnaechte-v2';
const FILES = ['./', 'manifest.webmanifest', 'laterne-192.png', 'laterne-512.png', 'laterne-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rauhnaechte-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Zuerst das Neueste aus dem Netz, ohne Netz die gespeicherte Fassung.
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  const own = r.url.startsWith(self.registration.scope), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (r.method !== 'GET' || !(own || font)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    if (font) { const hit = await c.match(r); if (hit) return hit; }
    try {
      const res = await fetch(r);
      if (res.ok || res.type === 'opaque') e.waitUntil(c.put(r, res.clone()));
      return res;
    } catch (err) {
      const hit = await c.match(r, {ignoreSearch: true}) || (r.mode === 'navigate' && await c.match('./'));
      return hit || Response.error();
    }
  })());
});
