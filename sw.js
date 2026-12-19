const CACHE_NAME = 'tim-tat-ca-v2026-12-19-cf';
const SHELL_ASSETS = [
  './',
  './index.html',
  './prompt_manager.html',
  './logo.png',
  './manifest.json',
  './css/main.css',
  './css/studio-2026.css',
  './js/gemini.js',
  './js/core.js',
  './js/cf-sync.js',
  './js/create-studio.js',
  './js/yt-audio.js',
  './js/vision-reverse.js',
  './js/director.js',
  './js/app-init.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first for same-origin app assets so updates show immediately
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
