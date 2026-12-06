// 修改 index.html 後，把版本號 +1，員工下次開啟就會自動更新
const VER = 'checkin-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const STATIC_HOSTS = ['www.gstatic.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const same = url.origin === location.origin;
  if (!same && !STATIC_HOSTS.includes(url.hostname)) return;   // Firebase 資料與登入一律走網路，不快取

  if (req.mode === 'navigate' || (same && url.pathname.endsWith('.html'))) {
    // 頁面：優先抓最新，沒網路才用快取
    e.respondWith(fetch(req).then(r => { caches.open(VER).then(c => c.put(req, r.clone())); return r })
      .catch(() => caches.match(req).then(m => m || caches.match('index.html'))));
    return;
  }
  // 靜態資源：先用快取，同時背景更新
  e.respondWith(caches.match(req).then(m => {
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') caches.open(VER).then(c => c.put(req, r.clone())); return r }).catch(() => m);
    return m || net;
  }));
});
