// Opens LifePad without a signal, and catches text shared from other apps before it could reach a server.
const NAME = 'lifepad-v5', BASE = new URL('./', self.location).pathname;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.add(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => /^lifepad-v/.test(x) && x !== NAME).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  if (e.request.method === 'POST' && u.pathname.startsWith(BASE + 'share')) {
    e.respondWith((async () => {
      const f = await e.request.formData().catch(() => null), text = f ? [f.get('title'), f.get('text'), f.get('url')].filter(Boolean).filter((x, i, a) => a.findIndex((y) => String(y).includes(x)) === i).join('\n') : '';
      if (text) await (await caches.open('lifepad-shared')).put('text', new Response(text));
      return Response.redirect(BASE + '?shared', 303);
    })()); return;
  }
  if (e.request.method !== 'GET') return;
  // Pages: the newest when online, the saved one when not. Everything else has its version in its name, so the saved copy is right.
  const page = e.request.mode === 'navigate', key = page && u.pathname === BASE ? BASE : e.request;
  const net = () => fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then((x) => x.put(key, c))); } return r; });
  e.respondWith(page ? net().catch(() => caches.match(key).then((r) => r || caches.match(BASE))) : caches.match(key).then((r) => r || net()));
});
