// Service Worker за офлайн функционалност
const CACHE_NAME = 'calculator-warehouse-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/warehouse.html',
  '/shop.html',
  '/styles.css',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/sw.js'
];

// Инсталиране на Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('✅ Service Worker: Кешът е отворен');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.error('❌ Service Worker: Грешка при кеширане:', error);
      })
  );
  self.skipWaiting();
});

// Активиране на Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Service Worker: Изтриване на стар кеш:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Fetch event - използва кеш за офлайн достъп
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Връща кеширан отговор ако съществува
        if (response) {
          return response;
        }
        // Иначе прави мрежово заявка
        return fetch(event.request).then((response) => {
          // Проверява дали отговорът е валиден
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          // Клонира отговора за кеширане
          const responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });
          return response;
        });
      })
      .catch(() => {
        // Ако няма мрежа и няма кеш, връща офлайн страница
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      })
  );
});

