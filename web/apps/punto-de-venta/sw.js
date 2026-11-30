/* Abarrotes Lupita · service worker: abre sin internet.
   Estrategia: primero la red (para ver siempre la última versión) y, si no hay conexión, la copia guardada. */
var CACHE = 'abarrotes-v1';
var SHELL = ['./', './index.html', './app.css', './app.js', './manifest.webmanifest', './icono-192.png', './icono-512.png',
  '../_base/base.css', '../_base/base.js', '../_base/vendor/qrcode.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copy); });
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
  }));
});
