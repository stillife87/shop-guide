/*
  Offline support. When you change any file, raise the version number below
  so phones download the new files.
*/
var VERSION = 'shop-guide-v5';
var FILES = [
  './',
  'index.html',
  'app.css',
  'app.js',
  'data/chapters.js',
  'data/chapters/ch01.js',
  'data/chapters/ch02.js',
  'data/chapters/ch03.js',
  'data/chapters/ch04.js',
  'data/chapters/ch05.js',
  'data/chapters/ch06.js',
  'data/chapters/ch07.js',
  'data/chapters/ch08.js',
  'data/chapters/ch09.js',
  'data/chapters/ch10.js',
  'data/chapters/ch11.js',
  'data/chapters/ch12.js',
  'data/chapters/ch13.js',
  'data/chapters/ch14.js',
  'data/chapters/ch15.js',
  'data/chapters/ch16.js',
  'data/chapters/ch17.js',
  'data/chapters/ch18.js',
  'data/chapters/ch19.js',
  'data/chapters/ch20.js',
  'data/chapters/ch21.js',
  'data/chapters/ch22.js',
  'data/chapters/ch23.js',
  'data/chapters/ch24.js',
  'data/chapters/ch25.js',
  'data/chapters/ch26.js',
  'data/tools.js',
  'data/drawings.js',
  'drawings/ch02.webp',
  'drawings/ch03.webp',
  'drawings/ch04.webp',
  'drawings/ch05.webp',
  'drawings/ch06.webp',
  'drawings/ch07.webp',
  'drawings/ch08.webp',
  'drawings/ch09.webp',
  'drawings/ch10.webp',
  'drawings/ch11.webp',
  'drawings/ch12.webp',
  'drawings/ch13.webp',
  'drawings/ch14.webp',
  'drawings/ch15.webp',
  'drawings/ch16.webp',
  'drawings/ch17.webp',
  'drawings/ch19.webp',
  'drawings/ch20.webp',
  'manifest.webmanifest',
  'fonts/ShopDraft-Bold.woff2',
  'fonts/ShopDraftHatched-Bold.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Serve from the cache first so the app works with no signal; refresh the cache in the background.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(function (cache) {
      return cache.match(e.request, { ignoreSearch: true }).then(function (hit) {
        var net = fetch(e.request).then(function (res) {
          if (res && res.ok) cache.put(e.request, res.clone());
          return res;
        }).catch(function () {
          return hit || (e.request.mode === 'navigate' ? cache.match('index.html') : undefined);
        });
        return hit || net;
      });
    })
  );
});
