// Keeps CrowdPing on the phone: the finder, the party games and the bill splitter all open with no signal.
// Check-ins always go to the network; the page queues and retries them itself.
const CACHE = 'crowdping-e009dd8ddb';
const SHELL = ['./', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './shrikhand.woff2'];
const REST = ["./play/antakshari/","./play/bomb/","./play/charades/","./play/five/","./play/hacks/","./play/imposter/","./play/","./play/likely/","./play/mafia/","./play/never/","./play/pick/","./play/rather/","./play/rules/","./play/score/","./play/truth-or-dare/","./split/","./_next/static/chunks/0cz1d0mv5g_q7.js","./_next/static/chunks/0et-4bwpz52m6.css","./_next/static/chunks/12zzghlqdi8c5.js","./_next/static/chunks/1lxl7xoktiqy2.js","./_next/static/chunks/1slmijab0wfv8.js","./_next/static/chunks/1w998bag4a2ul.js","./_next/static/chunks/2-ue40fbvxqhl.js","./_next/static/chunks/2607_ksa6bfjp.js","./_next/static/chunks/2mq-pu4_mzyzw.js","./_next/static/chunks/2u033ds_jetqp.js","./_next/static/chunks/2wep6qot-48fm.js","./_next/static/chunks/3b2e2hlmp0878.js","./_next/static/chunks/3yvzftu_cpokv.js","./_next/static/chunks/turbopack-2lihmh2pdnr2x.js","./_next/static/media/poppins-latin-500-normal.26ehp2l38r92_.woff2","./_next/static/media/poppins-latin-700-normal.3nsedpc0xr74v.woff2","./_next/static/media/shrikhand-latin-400-normal.0r-_jwecvwdr5.woff2","./_next/static/pMxOUaYWUAMMCHW_QZrd8/_buildManifest.js","./_next/static/pMxOUaYWUAMMCHW_QZrd8/_clientMiddlewareManifest.js","./_next/static/pMxOUaYWUAMMCHW_QZrd8/_ssgManifest.js"]; // filled in by finish.mjs: the pages and files of Play and Split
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
