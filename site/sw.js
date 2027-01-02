/* Iron House PT: opens without internet, and shows notifications.
   Made by scripts/build-sw.js on every build. Edit scripts/sw-template.js, not sw.js. */
var VERSION = 'fd1c46811bd0';
var FILES = ["/","/app","/join","/pin","/demo","/privacy","/theme.js","/floor.png","/manifest.webmanifest","/icon-192.png","/icon.svg","/badge.png","/favicon.ico","/apple-touch-icon.png","/fonts/anybody-rupee.woff2","/fonts/anybody.woff2","/fonts/archivo-rupee.woff2","/fonts/archivo.woff2","/_next/static/MW0XQxk-07rbcEzPFp0X3/_buildManifest.js","/_next/static/MW0XQxk-07rbcEzPFp0X3/_ssgManifest.js","/_next/static/chunks/339.23a142cc3ddd06ce.js","/_next/static/chunks/668.ad1d485f15acb0f6.js","/_next/static/chunks/6e8d85aa.1f1acee780467c3b.js","/_next/static/chunks/821-d703e827d2996fb9.js","/_next/static/chunks/830.f2753acc849a86ce.js","/_next/static/chunks/988-ab9b7534c2aaa018.js","/_next/static/chunks/framework-64ad27b21261a9ce.js","/_next/static/chunks/main-d979f5fb3aa68004.js","/_next/static/chunks/pages/404-d18c7ffa08b790ad.js","/_next/static/chunks/pages/_app-87795d6d10abada6.js","/_next/static/chunks/pages/_error-7a92967bea80186d.js","/_next/static/chunks/pages/app-6f34280c785291ec.js","/_next/static/chunks/pages/demo-1abe7a2ea4236609.js","/_next/static/chunks/pages/index-90848b2aab579cdd.js","/_next/static/chunks/pages/join-2c5bbb1389255882.js","/_next/static/chunks/pages/pin-901c910d29cdb857.js","/_next/static/chunks/pages/privacy-a9fa57a5fff6d42e.js","/_next/static/chunks/polyfills-42372ed130431b0a.js","/_next/static/chunks/webpack-90de4f595865c26a.js","/_next/static/css/363bdd75f21f7b52.css"];
var SHELL = 'ih-shell-' + VERSION;
var PAGES = { '/': 1, '/app': 1, '/join': 1, '/pin': 1, '/demo': 1, '/privacy': 1 };
var FIRST = { '/app': 1 }; // opens from the phone at once. Other pages ask the internet first.

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (cache) {
    return Promise.all(FILES.map(function (url) {
      var hashed = url.indexOf('/_next/static/') === 0 || url.indexOf('/fonts/') === 0;
      // files with a fingerprint in their name never change: reuse the copy we have
      return (hashed ? caches.match(url) : Promise.resolve(null)).then(function (have) {
        if (have) return cache.put(url, have);
        return fetch(new Request(url, { cache: hashed ? 'default' : 'reload', credentials: 'same-origin' })).then(function (r) {
          if (!r.ok || r.redirected) throw new Error(url + ' ' + r.status);
          return cache.put(url, r);
        });
      });
    }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k.indexOf('ih-shell-') === 0 && k !== SHELL ? caches.delete(k) : null; }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (e) { if (e.data === 'now') self.skipWaiting(); });

function saved(url) { return caches.open(SHELL).then(function (c) { return c.match(url); }); }
function plain(path) { return path.replace(/\.html$/, '').replace(/^\/index$/, '/').replace(/(.)\/$/, '$1'); }

self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url); if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    var page = plain(url.pathname); if (!PAGES[page]) return;
    if (FIRST[page]) { e.respondWith(saved(page).then(function (r) { return r || fetch(req); })); return; }
    e.respondWith(new Promise(function (ok, no) {
      var done = false; var give = function (r) { if (!done && r) { done = true; ok(r); } return !!r; };
      var t = setTimeout(function () { saved(page).then(give); }, 3500);
      fetch(req).then(function (r) { clearTimeout(t); give(r); }, function (err) { clearTimeout(t); saved(page).then(function (r) { if (!give(r) && !done) no(err); }); });
    }));
    return;
  }
  if (url.search) return;
  if (FILES.indexOf(url.pathname) >= 0 && !PAGES[url.pathname]) e.respondWith(saved(url.pathname).then(function (r) { return r || fetch(req); }));
});

// ---- notifications ----
function link(x) { return typeof x === 'string' && x.slice(0, 2) === '#/' ? x : '#/'; }
self.addEventListener('push', function (e) {
  var d = {}; try { d = (e.data && e.data.json()) || {}; } catch (err) { d = {}; }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'Iron House', { body: d.body || '', icon: '/icon-192.png', badge: '/badge.png', tag: d.id || undefined, data: { link: link(d.link) }, vibrate: d.kind === 'remind' ? [180, 90, 180] : [140] }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) { list.forEach(function (c) { c.postMessage({ type: 'push' }); }); }),
    self.navigator && self.navigator.setAppBadge && d.unread ? self.navigator.setAppBadge(d.unread).catch(function () {}) : null
  ]));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var to = link(e.notification.data && e.notification.data.link);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (plain(new URL(list[i].url).pathname) === '/app' && list[i].focus) { list[i].postMessage({ type: 'go', link: to }); return list[i].focus(); }
    }
    return self.clients.openWindow('/app' + to);
  }));
});
