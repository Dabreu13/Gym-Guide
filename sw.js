// Gym Guide v4.5: self-contained shell, scoped to its GitHub Pages project.
const ROOT = self.registration.scope;
const PREFIX = 'recomp-shell:' + ROOT + ':';
const CACHE = PREFIX + '1189998a70be';
const SHELL = new URL('index.html', ROOT).href;
const ASSETS = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'].map(path => new URL(path, ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(url => new Request(url,{cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !req.url.startsWith(ROOT)) return;
  const root = new URL(ROOT);
  // Serve the version-matched, pre-cached page, including all embedded GIFs.
  if (req.mode === 'navigate' && (url.pathname === root.pathname || url.pathname === new URL(SHELL).pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(SHELL)).then(cached => cached || fetch(req)));
  } else if (ASSETS.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(url.href)).then(cached => cached || fetch(req)));
  }
});
