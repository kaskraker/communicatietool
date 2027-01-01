/* Laat de app openen zonder verbinding. Altijd eerst het internet, zodat niemand een oude versie ziet; enkel eigen bestanden, nooit ledengegevens. */
const K = 'kv-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== K).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/inschrijven')) return;
  const sleutel = u.origin + u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(K);
    try {
      const a = await fetch(r);
      if (a.ok && a.status === 200 && !a.redirected) e.waitUntil(c.put(sleutel, a.clone()).catch(() => {}));
      return a;
    } catch (f) { const b = await c.match(sleutel); if (b) return b; throw f }
  })());
});
