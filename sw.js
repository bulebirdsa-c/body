/* 인터넷이 없어도 열리게 하는 부분. 인터넷이 되면 항상 새 파일을 먼저 받습니다. */
const CACHE = 'gmz-body-11';
const FILES = ['./', 'index.html', 'css/app.css', 'js/exercises.js', 'js/figure.js', 'js/store.js', 'js/export.js', 'js/sync.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('gmz-body-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = u.pathname;
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    const slow = new Promise(ok => setTimeout(ok, 2500));
    try { const r = await Promise.race([net, slow]); if (r) return r; } catch (x) { }
    return (await caches.match(e.request, { ignoreSearch: true })) || net;
  })());
});
