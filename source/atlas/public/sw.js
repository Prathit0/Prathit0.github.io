// Opens the atlas without a signal: the finder and your trip at once, and every guide you have opened.
const NAME = 'atlas-v3', BASE = new URL('./', self.location).pathname, PAGES = ['', 'trip/'].map((p) => BASE + p);
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then(async (c) => { await c.addAll(PAGES); const html = (await Promise.all(PAGES.map(async (p) => (await c.match(p)).text()))).join('\n'), files = [...new Set([...html.matchAll(/["'(](\/[^"'()\s]*?_next\/static\/[^"'()\s\\]+)/g)].map((m) => m[1]))].filter((u) => u.startsWith(BASE)); await Promise.all(files.map(async (u) => { const r = await fetch(u); if (!r.ok) return; if (/\.css/.test(u)) { const css = await r.clone().text(); await Promise.all([...css.matchAll(/url\(([^)]+\.woff2)[^)]*\)/g)].map((m) => new URL(m[1].replace(/["']/g, ''), r.url).pathname).filter((p) => !/cyrillic|vietnamese/.test(p)).map((p) => c.add(p).catch(() => {}))); } await c.put(u, r); })); }).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => /^atlas-v/.test(x) && x !== NAME).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  const page = e.request.mode === 'navigate', key = page ? u.pathname : e.request, net = () => fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then((x) => x.put(key, c))); } return r; });
  e.respondWith(page ? net().catch(() => caches.match(key).then((r) => r || caches.match(BASE))) : caches.match(key).then((r) => r || net()));
});
