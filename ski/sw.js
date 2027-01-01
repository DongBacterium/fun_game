// 오프라인에서도 실행되게 한다. 온라인이면 항상 새 버전을 먼저 받는다.
const CACHE = 'ski-v1';
const FILES = ['./', './index.html', './style.css', './manifest.webmanifest', './js/main.js', './js/sim.js', './js/view.js', './js/world.js', './js/draw.js', './js/terrain.js', './js/data.js', './js/audio.js', './vendor/three.module.min.js', './vendor/three.core.min.js', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ski-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (!font && u.origin !== location.origin) return;
  const keep = r => { if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return r; };
  e.respondWith(font ? caches.match(e.request).then(h => h || fetch(e.request).then(keep)) : fetch(e.request).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
