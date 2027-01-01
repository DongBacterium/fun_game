// 네트워크 우선, 끊기면 캐시. 자기 캐시(bungee2-)만 지운다.
const NAME = 'bungee2-v2';
const FILES = ['./', './style.css', './manifest.webmanifest', './js/main.js', './js/character.js', './js/places.js', './js/customers.js', './js/days.js', './js/audio.js', './vendor/three.js', './fonts/bhs.woff2', './fonts/dh.woff2', './fonts/bhs-latin.woff2', './fonts/dh-latin.woff2', './icons/192.png', './icons/512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bungee2-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(NAME).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
