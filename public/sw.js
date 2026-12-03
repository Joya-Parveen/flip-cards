// Minimal service worker: makes the game installable. Network-first, so updates always load.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && !e.request.url.includes('/events')) e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); });
