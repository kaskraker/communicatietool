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
      /* GitHub laat de browser bestanden tien minuten bijhouden. Voor de app zelf vragen we telkens na of er iets nieuws is */
      const a = r.mode === 'navigate' ? await fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : /\.(js|css|html)$/.test(u.pathname) ? await fetch(r, { cache: 'no-cache' }) : await fetch(r);
      if (a.ok && a.status === 200 && !a.redirected) e.waitUntil(c.put(sleutel, a.clone()).catch(() => {}));
      return a;
    } catch (f) { const b = await c.match(sleutel); if (b) return b; throw f }
  })());
});
/* meldingen */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() } catch {}
  e.waitUntil(self.registration.showNotification(d.titel || 'Kunst Veredelt', { body: d.tekst || '', icon: '/app-192.png', badge: '/symbool-48.png', lang: 'nl', data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const u = new URL(e.notification.data?.url || '/', location.origin).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const c = l.find(c => c.url.startsWith(u)); return c ? c.focus() : clients.openWindow(u) }));
});
