const CACHE_NAME = 'trip-shield-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/App.tsx',
  '/src/index.css',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching app shell assets');
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.warn('[Service Worker] Cache prefill failed, likely in dev mode:', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) {
          console.log('[Service Worker] Removing old cache', key);
          return caches.delete(key);
        }
      }));
    })
  );
  return self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Let local API calls bypass the offline cache or handle offline mock responses
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request).catch(() => {
        // Mock offline response for emergency APIs when completely offline
        if (event.request.url.includes('/api/contacts')) {
          return new Response(JSON.stringify([
            { id: 'offline-1', name: 'Offline Contacts (Cached)', relation: 'Local Cache', phone: 'Check Local Device Storage', email: '', isPrimary: true }
          ]), { headers: { 'Content-Type': 'application/json' } });
        }
        return new Response(JSON.stringify({ error: 'You are currently offline. Trip Shield local cached engine is active.' }), { status: 503 });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).then((networkResponse) => {
        return caches.open(CACHE_NAME).then((cache) => {
          // Cache newly requested assets dynamically
          if (event.request.method === 'GET' && !event.request.url.startsWith('chrome-extension:')) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        });
      });
    }).catch(() => {
      // Offline fallback
      return caches.match('/');
    })
  );
});
