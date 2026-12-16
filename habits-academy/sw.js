// Service worker: يخلي الموقع يشتغل بدون إنترنت بعد أول زيارة
const CACHE = 'habits-5152700b';
const PRECACHE = ["index.html", "first-law.html", "second-law.html", "third-law.html", "fourth-law.html", "advanced-tactics.html", "summary.html", "my-habits.html", "about.html", "./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "og.png"];
const CDN = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('habits-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin === self.location.origin) {
        // الصفحات: الشبكة أول (عشان التحديثات توصل)، وإذا ما في نت نرجع للنسخة المحفوظة
        e.respondWith(
            fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
                .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match(url.pathname.endsWith('/') ? './' : url.pathname.replace(/^\/([^.]+)$/, '/$1.html')) || caches.match('index.html')))
        );
    } else if (CDN.includes(url.hostname)) {
        // الخطوط والأيقونات: من الكاش أول
        e.respondWith(
            caches.match(req).then((hit) => hit || fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; }))
        );
    }
});
