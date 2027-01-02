// 오프라인 실행용. 자기 폴더의 캐시(cat-)만 건드린다.
const CACHE = 'cat-v12';
const SCENES = ['01-cake', '02-rank', '03-class', '03b-speech', '04-elevator', '05-boss', '05b-text', '06-truth', '07-zoom', '08-cafe', '09-box', '09b-drum', '10-art', '11-court', '12-nobel', '13-press', '14-rocket', '15-moon', '16-cat'];
const FILES = ['./', './index.html', './manifest.webmanifest', './css/style.css', ...['ink', 'audio', 'chars', 'props', 'paper', 'game'].map(f => `./js/${f}.js`), ...SCENES.map(f => `./js/scenes/${f}.js`), './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cat-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const keep = r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; };
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(keep)));
  else if (u.origin === location.origin) e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
