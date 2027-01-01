// 오프라인 실행용. 자기 폴더의 캐시(cat-)만 건드린다.
const CACHE = 'cat-v5';
const SCENES = ['01-cake', '02-rank', '03-class', '04-elevator', '05-boss', '06-zoom', '07-cafe', '08-box', '09-art', '10-court', '11-nobel', '12-rocket', '13-moon', '14-cat'];
const FILES = ['./', './index.html', './manifest.webmanifest', './css/style.css', ...['ink', 'audio', 'chars', 'props', 'game'].map(f => `./js/${f}.js`), ...SCENES.map(f => `./js/scenes/${f}.js`), './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cat-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const keep = r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; };
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(keep)));
  else if (u.origin === location.origin) e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
