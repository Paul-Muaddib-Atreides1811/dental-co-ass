/* Dental co-ass offline worker: serves the app's own files from the device.
   It never sees or sends your data: patients, logbook and photos stay in the app's storage. */
const CACHE = 'dental-co-ass-b014babb0e';
const FILES = ["./", "app.css", "fonts.css", "fonts/pjs-latin-1.woff2", "fonts/pjs-latin-ext-0.woff2", "icons/apple-touch-icon.png", "icons/favicon-64.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/icon.svg", "index.html", "js/calsync.js", "js/core.js", "js/domain.js", "js/forms.js", "js/i18n.js", "js/main.js", "js/odo.js", "js/ptexport.js", "js/pwa.js", "js/ref.js", "js/shell.js", "js/sync.js", "js/views.js", "manifest.webmanifest"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./index.html#calendar')));
});
