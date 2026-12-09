/* Pulso — service worker: app offline */
const CACHE = 'pulso-v18';
const ASSETS = [
  './',
  './index.html',
  './privacidad.html',
  './manifest.webmanifest',
  './assets/styles.css',
  './assets/app.js',
  './assets/data.js',
  './assets/library.js',
  './assets/planner.js',
  './assets/fonts/fredoka-latin.woff2',
  './assets/fonts/fredoka-latin-ext.woff2',
  './assets/fonts/nunito-latin.woff2',
  './assets/fonts/nunito-latin-ext.woff2',
  './icons/momo-face.svg',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

/* Demos de movimiento (2 fases por ejercicio) */
ASSETS.push(
  './assets/img/exercises/aduccion-cadera-0.jpg',
  './assets/img/exercises/aduccion-cadera-1.jpg',
  './assets/img/exercises/bird-dog-0.jpg',
  './assets/img/exercises/bird-dog-1.jpg',
  './assets/img/exercises/caminata-0.jpg',
  './assets/img/exercises/caminata-1.jpg',
  './assets/img/exercises/caminata-lateral-0.jpg',
  './assets/img/exercises/caminata-lateral-1.jpg',
  './assets/img/exercises/cardio-suave-0.jpg',
  './assets/img/exercises/cardio-suave-1.jpg',
  './assets/img/exercises/curl-banda-0.jpg',
  './assets/img/exercises/curl-banda-1.jpg',
  './assets/img/exercises/curl-banda-2-0.jpg',
  './assets/img/exercises/curl-banda-2-1.jpg',
  './assets/img/exercises/dead-bug-0.jpg',
  './assets/img/exercises/dead-bug-1.jpg',
  './assets/img/exercises/elevacion-lateral-0.jpg',
  './assets/img/exercises/elevacion-lateral-1.jpg',
  './assets/img/exercises/flexiones-0.jpg',
  './assets/img/exercises/flexiones-1.jpg',
  './assets/img/exercises/flexiones-inclinadas-0.jpg',
  './assets/img/exercises/flexiones-inclinadas-1.jpg',
  './assets/img/exercises/movilidad-0.jpg',
  './assets/img/exercises/movilidad-1.jpg',
  './assets/img/exercises/patada-triceps-0.jpg',
  './assets/img/exercises/patada-triceps-1.jpg',
  './assets/img/exercises/peso-muerto-rumano-0.jpg',
  './assets/img/exercises/peso-muerto-rumano-1.jpg',
  './assets/img/exercises/plancha-0.jpg',
  './assets/img/exercises/plancha-1.jpg',
  './assets/img/exercises/plancha-lateral-0.jpg',
  './assets/img/exercises/plancha-lateral-1.jpg',
  './assets/img/exercises/puente-gluteos-0.jpg',
  './assets/img/exercises/puente-gluteos-1.jpg',
  './assets/img/exercises/puente-gluteos-2-0.jpg',
  './assets/img/exercises/puente-gluteos-2-1.jpg',
  './assets/img/exercises/pull-apart-0.jpg',
  './assets/img/exercises/pull-apart-1.jpg',
  './assets/img/exercises/remo-banda-0.jpg',
  './assets/img/exercises/remo-banda-1.jpg',
  './assets/img/exercises/remo-barra-0.jpg',
  './assets/img/exercises/remo-barra-1.jpg',
  './assets/img/exercises/sentadilla-0.jpg',
  './assets/img/exercises/sentadilla-1.jpg',
  './assets/img/exercises/stepper-0.jpg',
  './assets/img/exercises/stepper-1.jpg',
  './assets/img/exercises/superman-0.jpg',
  './assets/img/exercises/superman-1.jpg',
  './assets/img/exercises/triceps-banda-0.jpg',
  './assets/img/exercises/triceps-banda-1.jpg',
  './assets/img/exercises/zancada-atras-0.jpg',
  './assets/img/exercises/zancada-atras-1.jpg'
);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req)
            .then((r) => r || caches.match('./index.html'))
            .then((r) => r || caches.match('./'))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL('./', self.location).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.indexOf(self.location.origin) === 0 && 'focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});
