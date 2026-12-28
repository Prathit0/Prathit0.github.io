// Keeps CrowdPing on the phone: the finder, the party games and the bill splitter all open with no signal.
// Check-ins always go to the network; the page queues and retries them itself.
const CACHE = 'crowdping-BUILD';
const SHELL = ['./', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './shrikhand.woff2'];
const REST = []; // filled in by finish.mjs: the pages and files of Play and Split
const at = (p) => new URL(p, self.location).pathname, HOME = at('./');
// Other sites can live in folders beside this one, so this worker answers only for CrowdPing's own files.
const mine = (p) => p === HOME || p === at('./index.html') || SHELL.some((x) => at(x) === p) || ['play/', 'split/', '_next/'].some((x) => p.startsWith(HOME + x));

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('crowdping-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())
    // Version 2 could show CrowdPing in place of a neighbouring site. Put those tabs right.
    .then(() => self.clients.matchAll({ type: 'window' })).then((tabs) => Promise.all(tabs.filter((t) => !mine(new URL(t.url).pathname)).map((t) => t.navigate(t.url).catch(() => {}))))
    // Then fetch the games and the splitter, a few at a time so a weak signal is never blocked.
    .then(async () => { const c = await caches.open(CACHE); for (let i = 0; i < REST.length; i += 4) await Promise.all(REST.slice(i, i + 4).map(async (p) => { if (!(await c.match(p))) await c.add(p).catch(() => {}); })); }));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, u = new URL(req.url); if (req.method !== 'GET' || u.origin !== location.origin || !mine(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), page = req.mode === 'navigate', have = (await c.match(req, { ignoreSearch: page })) || (page && u.pathname.endsWith('index.html') ? await c.match(HOME) : undefined);
    const net = () => fetch(req).then((r) => { if (r.ok && r.type === 'basic') c.put(page ? u.pathname : req, r.clone()); return r; });
    // Built files carry their version in the name, so the saved copy is always right. Pages open at once and refresh behind.
    if (have) { if (!u.pathname.includes('/_next/static/')) e.waitUntil(net().catch(() => {})); return have; }
    return net().catch(async () => (page ? (await c.match(HOME)) : undefined) || Response.error());
  })());
});
