// service worker بسيط: تخزين هيكل التطبيق والرد منه وقت انقطاع الشبكة.
const CACHE = 'ghiz-shell-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg'];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    // التنقل network-first: النسخة الجديدة أولًا، والكاش وقت انقطاع الشبكة بس.
    const isNavigation = event.request.mode === 'navigate'
        || (event.request.headers.get('accept') || '').includes('text/html');
    if (isNavigation) {
        event.respondWith(
            fetch(event.request).then((response) => {
                const copy = response.clone();
                caches.open(CACHE).then((cache) => cache.put('./index.html', copy)).catch(() => {});
                return response;
            }).catch(() => caches.match(event.request).then((hit) => hit || caches.match('./index.html'))),
        );
        return;
    }
    event.respondWith(
        caches.match(event.request).then((hit) => hit || fetch(event.request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
            return response;
        }).catch(() => caches.match('./index.html'))),
    );
});
