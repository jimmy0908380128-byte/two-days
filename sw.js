// 離線可以打開、有新版自動更新、收手機通知。改了程式就把 V 加 1。
const V = 'td-9';
const FILES = ['./', 'index.html', 'app.js', 'cloud.js', 'repeat.js', 'questions.js', 'config.js', 'manifest.json', 'lib/firebase-app.js', 'lib/firebase-firestore.js',
  'eat/index.html', 'eat/app.js', 'eat/store.js', 'eat/hours.js', 'eat/google.js', 'eat/style.css',
  'pet/index.html', 'pet/art.js', 'pet/wear.js', 'pet/app.js', 'trip/index.html', 'trip/trip.js', 'icons/pd-192.png', 'icons/pd-180.png', 'icons/pd-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// 同一個網域還有別的 App，只清自己的快取
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('td-') && x != V && x != 'td-font').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method != 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open('td-font').then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; })));
    return;
  }
  if (u.origin != location.origin) return;
  // 先拿新版；三秒內沒回應或沒網路，就用手機裡的
  e.respondWith((async () => {
    const c = await caches.open(V), net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    const old = await c.match(e.request, { ignoreSearch: true });
    if (!old) return net;
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]);
  })());
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || '豬狗不如', { body: d.body || '有新的動態', icon: 'icons/pd-192.png', badge: 'icons/badge.png', tag: d.tag, lang: 'zh-Hant' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const w = l.find(x => x.url.startsWith(self.registration.scope) && new URL(x.url).pathname == new URL(self.registration.scope).pathname);
    if (w) { w.postMessage('bell'); return w.focus(); }
    return self.clients.openWindow('./#bell');
  }));
});
