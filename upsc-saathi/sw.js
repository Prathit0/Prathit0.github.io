// Lets the app open without internet. Pages come from the network first; built files never change, so they come from the phone.
const B = new URL('./', self.location).pathname, C = 'upsc-saathi-5';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll([B, B + 'icon-192.png']))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('upsc-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(B)) return;
  const keep = (r) => { if (r.ok) { const copy = r.clone(); caches.open(C).then((c) => c.put(e.request, copy)); } return r; };
  if (u.pathname.startsWith(B + '_next/static/')) e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request).then((m) => m || caches.match(B))));
});
