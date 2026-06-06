/* Sereno service worker — offline-friendly app shell.
   The API (index.php) is always network-first and never cached, so user data
   is never stale; static assets are cache-first for instant loads. */
const CACHE = 'sereno-v2';
const SHELL = [
  './index.html', './styles.css', './store.js',
  './js/api.js', './js/sync.js',
  './icons.jsx', './ui.jsx', './auth.jsx', './onboarding.jsx',
  './home.jsx', './calm.jsx', './companion.jsx', './journal.jsx',
  './insights.jsx', './app.jsx',
  './assets/favicon.png', './assets/sereno-mark.png', './manifest.webmanifest',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Never cache API or cross-origin (fonts/CDN handle their own caching).
  if (url.pathname.includes('index.php') || url.origin !== self.location.origin) {
    return; // default network behaviour
  }
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
