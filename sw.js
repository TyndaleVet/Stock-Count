/* Tyndale Stock Count: lets the app install on phones and open quickly.
   Change VERSION whenever index.html changes, so phones pick up the new copy. */
const VERSION = 'stock-count-1.9';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icon.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './logo.png'];
const LIBS = ['https://cdn.jsdelivr.net/npm/@azure/msal-browser@3.28.1/lib/msal-browser.min.js', 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.allSettled([...SHELL, ...LIBS].map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // The app's own files: use the latest copy when online, the saved copy when not.
  if (url.origin === self.location.origin){
    e.respondWith(fetch(req).then(res => {
      if (res.ok){ const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  // Fixed-version libraries: saved copy first.
  if (LIBS.includes(req.url)){
    e.respondWith(caches.match(req).then(r => r || fetch(req)));
  }
  // Everything else (Microsoft sign-in, SharePoint, fonts) goes straight to the network.
});
