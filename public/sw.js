const CACHE_NAME = 'acterra-shell-v3';
const SHELL_ASSETS = ['/manifest.webmanifest'];
const PUBLIC_CACHEABLE_PATHS = new Set(['/', '/missions', '/language-hub', '/teams', '/about']);

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => undefined),
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
        ),
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) {
        return;
    }

    // Never intercept Inertia JSON/XHR visits with HTML cache fallbacks
    if (request.headers.get('X-Inertia')) {
        return;
    }

    const url = new URL(request.url);
    const isPublicNavigate = request.mode === 'navigate' && PUBLIC_CACHEABLE_PATHS.has(url.pathname);
    const isStaticAsset =
        request.destination === 'style' ||
        request.destination === 'script' ||
        request.destination === 'font' ||
        request.destination === 'image';

    // Network-first strategy: cache static assets and guest public pages only.
    // Authenticated responses carry Cache-Control: no-store plus X-Acterra-Private: 1,
    // so per-user Inertia props never land in the shared cache.
    event.respondWith(
        fetch(request)
            .then((response) => {
                const cacheControl = (response.headers.get('cache-control') || '').toLowerCase();
                const isPrivate =
                    response.headers.get('x-acterra-private') === '1' || cacheControl.includes('no-store');

                if (response.ok && !isPrivate && (isStaticAsset || isPublicNavigate)) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
                }
                return response;
            })
            .catch(() => caches.match(request).then((cached) => cached || (isPublicNavigate ? caches.match('/') : Response.error()))),
    );
});
