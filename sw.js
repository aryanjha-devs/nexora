// Offline support: use the network first, fall back to the saved copy
const CACHE = "nexora-v2";
const FILES = ['./', 'index.html', 'manifest.json', 'css/style.css', 'css/responsive.css', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'js/analytics.js', 'js/app.js', 'js/backup.js', 'js/calendar.js', 'js/goals.js', 'js/phase14.js', 'js/settings.js', 'js/shortcuts.js', 'js/storage.js', 'js/tasks.js', 'js/timer.js', 'js/ui.js'];

self.addEventListener("install", event => {
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
    event.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(key => key.startsWith("nexora-") && key !== CACHE).map(key => caches.delete(key))))
        .then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
    const request = event.request;
    if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;

    event.respondWith(fetch(request).then(response => {
        if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
    }).catch(() => caches.match(request, { ignoreSearch: true })));
});
