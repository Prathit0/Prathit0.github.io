// CrowdPing service worker: keeps the app itself on the phone so it opens with zero signal.
// Check-ins always go to the network; the page queues and retries them itself.
const CACHE = 'crowdping-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
// The other sites live in folders beside this one. This worker answers only for CrowdPing's own files.
const MINE = new Set(SHELL.map(p => new URL(p, self.location).pathname));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('crowdping-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      // Version 2 could show CrowdPing in place of a neighbouring site. Put those tabs right.
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(tabs => Promise.all(tabs.filter(t => !MINE.has(new URL(t.url).pathname)).map(t => t.navigate(t.url).catch(() => {}))))
  );
});

// Cache first (instant, works offline), then refresh the cached copy in the background.
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !MINE.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = (await cache.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? await cache.match('./index.html') : undefined);
    const network = fetch(req).then(res => {
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    });
    if (cached) {
      event.waitUntil(network.catch(() => {}));
      return cached;
    }
    return network;
  })());
});
