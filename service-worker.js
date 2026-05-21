// Bilal Kaata — Service Worker v1
// App: com.bilalkaata.app

const CACHE_NAME = 'bilal-kaata-v1';
const STATIC_ASSETS = [
  './bilals-all-records.html',
  './manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.2/babel.min.js',
];

// ===== INSTALL =====
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).catch(() => {
      // If CDN fails, still install
      return caches.open(CACHE_NAME);
    })
  );
  self.skipWaiting();
});

// ===== ACTIVATE =====
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// ===== FETCH — Cache First, Network Fallback =====
self.addEventListener('fetch', (event) => {
  // Skip non-GET and chrome-extension requests
  if (event.request.method !== 'GET') return;
  if (event.request.url.startsWith('chrome-extension')) return;
  if (event.request.url.includes('blob:')) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then((networkResponse) => {
        // Cache successful responses
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Offline fallback
        return caches.match('./bilals-all-records.html');
      });
    })
  );
});

// ===== BACKGROUND SYNC (future use) =====
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-data') {
    // Future: sync data when back online
  }
});

// ===== PUSH NOTIFICATIONS (future use) =====
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Bilal Kaata';
  const options = {
    body: data.body || 'نئی notification',
    icon: './icons/icon-192.png',
    badge: './icons/icon-72.png',
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
