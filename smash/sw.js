// 오프라인 실행용 캐시. 새 버전을 올리면 네트워크 것을 먼저 쓰고, 끊겼을 때만 캐시를 쓴다.
const NAME = 'smash-v7';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'vendor/three.module.min.js', 'fonts/Galmuri11.woff2', 'fonts/Galmuri11-Bold.woff2', 'fonts/BlackHanSans.woff2', 'icons/icon-192.png', 'icons/icon-512.png', ...['main', 'stage', 'inside', 'damage', 'os', 'apps', 'art', 'weapons', 'hamster', 'gags', 'audio', 'models', 'mine', 'rush', 'keep', 'photo'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('smash-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(NAME).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
