'use strict';
// Red primero; la caché solo respalda cuando no hay conexión.
const CACHE = 'madurac';
const ARCHIVOS = ['./', 'index.html', 'app.js', 'styles.css', 'manifest.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'icons/icon-maskable-640.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c =>
    Promise.all(ARCHIVOS.map(a => c.add(new Request(a, {cache: 'reload'})).catch(() => {})))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await Promise.race([
        fetch(req, {cache: 'no-cache'}),
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))
      ]);
      if (res && res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    } catch (_) {
      return (await caches.match(req)) ||
        (req.mode === 'navigate' ? await caches.match('index.html') : Response.error());
    }
  })());
});
