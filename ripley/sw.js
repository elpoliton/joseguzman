/* sw.js — Mi contador Ripley sin conexión. Primero la red (siempre la última versión); si no hay internet, la copia guardada.
   Los datos no pasan por aquí: Firebase los guarda en el celular y los sube al volver el internet. */
var CACHE = 'contador-ripley-v13';
var BASE = ['./', 'index.html', 'app.js?v=9', 'candado.js?v=1', 'app.css?v=7', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'firebase.js?v=3'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BASE); }).catch(function () { })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('contador-ripley-') === 0 && x !== CACHE; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var propio = url.origin === self.location.origin;
  var libs = /^(https:\/\/(www\.gstatic\.com\/firebasejs|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com))/.test(req.url);
  if (!propio && !libs) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    if (libs) return c.match(req).then(function (h) { return h || fetch(req).then(function (r) { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }); });
    return fetch(req).then(function (r) { if (r.ok) c.put(req, r.clone()); return r; })
      .catch(function () { return c.match(req).then(function (h) { return h || c.match('index.html'); }); });
  }));
});
