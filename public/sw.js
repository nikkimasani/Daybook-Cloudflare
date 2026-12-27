// Made by scripts/release.mjs. Paths are relative because the Toolbox also serves Daybook at /daybook/.
const CACHE = 'daybook-00e0f3bed847';
const FILES = [
  "./",
  "agenda-worker.js",
  "app.js",
  "apple.webp",
  "ball.webp",
  "blossom.webp",
  "bolt.webp",
  "book.css",
  "book.js",
  "bow.webp",
  "calendar-feed.js",
  "cherry.webp",
  "cloud.webp",
  "core.js",
  "cup.webp",
  "dash.css",
  "dash.js",
  "f-architects-daughter.woff2",
  "f-kalam.woff2",
  "f-lora.woff2",
  "f-patrick-hand.woff2",
  "f-shadows-into-light.woff2",
  "flame.webp",
  "gfx.js",
  "hand.woff2",
  "heart.webp",
  "ical.min.js",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "icon.svg",
  "lan0.webp",
  "lan1.webp",
  "life.css",
  "life.js",
  "linen.webp",
  "manifest.webmanifest",
  "moon.webp",
  "mountain.webp",
  "pdf.min.js",
  "pdf.worker.min.js",
  "plant.webp",
  "sans.woff2",
  "scene.js",
  "serif.woff2",
  "snap.min.js",
  "star.webp",
  "studio.css",
  "studio.js",
  "sun.webp",
  "sync.js",
  "target.webp",
  "tulip.webp"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('daybook-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// The saved copy opens first, with or without internet. A new version downloads in the background and shows next time.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : u.origin + u.pathname;
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
