const CACHE = 'campus-6fc7c3b0a8fc';
const FILES = ["./","./assets/atkinson-hyperlegible-next-latin-wght-normal-C_xdwKcO.woff2","./assets/index-CdadJhYU.js","./assets/index-FVvYCaRG.css","./assets/jersey-15-latin-400-normal-aNWaXnCO.woff2","./assets/st-DxN31emS.js","./assets/zu-BcQzfSW4.js"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('campus-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const { origin, pathname } = new URL(e.request.url);
  // The page with the automatic counts, and the counts themselves, always come from the web.
  if (e.request.method !== 'GET' || origin !== location.origin || /[/]counts?$/.test(pathname)) return;
  // The page itself comes fresh when there is a connection, so corrections reach players. Everything else has a versioned name.
  // Wi-Fi that is connected but not working gets 2.5 seconds before the saved copy opens.
  if (e.request.mode === 'navigate') {
    const late = new Promise((_, no) => setTimeout(no, 2500));
    e.respondWith(Promise.race([fetch(e.request), late]).then((r) => (r.ok ? r : Promise.reject(r))).catch(() => caches.match('./', { ignoreVary: true })));
  } else if (e.request.url.endsWith('.webp')) {
    // Photos cost data only when somebody looks at one, and then they are kept.
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((fresh) => {
      if (!fresh.ok) return fresh;
      const copy = fresh.clone();
      e.waitUntil(caches.open('photos').then((c) => c.put(e.request, copy)));
      return fresh;
    })));
  } else {
    e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((r) => r || fetch(e.request)));
  }
});
