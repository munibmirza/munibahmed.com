/* CA Tracker — offline service worker.
   Only runs when the app is served over http(s); it is ignored from file://.

   The page itself: network first, so a signed-in app and its sign-in gate are
   never served stale; the cached copy is the fallback when there is no
   connection, or when the network stalls for more than a few seconds.
   CDN libraries (Tailwind, Chart.js, Lucide, fonts): cached on first use, so the
   tracker keeps its layout and charts with no connection afterwards.
   Everything else: network first, cache as a fallback. */

const VERSION = 'ca-tracker-v10';
const SHELL = VERSION + '-shell';
const LIB   = VERSION + '-lib';

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

/* Hosts whose files are worth keeping for offline use. */
const LIB_HOSTS = [
  'cdn.tailwindcss.com',
  'cdn.jsdelivr.net',
  'cdnjs.cloudflare.com',
  'unpkg.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'www.gstatic.com'        // Firebase SDK — version-pinned URLs, safe to keep
];

/* Never cache a live auth or database call. */
const NEVER_CACHE = /identitytoolkit|securetoken|firestore\.googleapis|google-analytics/;

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(SHELL)
      // One at a time: addAll would fail the whole install over one missing file.
      // cache: 'reload' so the shell we store is the freshly deployed one and not
      // whatever the browser happened to be holding.
      .then(c => Promise.all(SHELL_FILES.map(f =>
        fetch(f, { cache: 'reload', credentials: 'same-origin' })
          .then(res => (res && res.ok) ? c.put(f, res) : null)
          .catch(() => null)
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== SHELL && k !== LIB).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (!/^https?:$/.test(url.protocol)) return;

  if (NEVER_CACHE.test(url.href)) return;          // let Firebase talk to its servers directly

  const sameOrigin = url.origin === self.location.origin;

  // The page itself: network first. This page carries the sign-in gate, so an old
  // copy must never win - a stale shell could be one from before a security fix.
  // If the network is slow or absent, the cached copy takes over so the tracker
  // still opens on a train or a dead connection.
  if (req.mode === 'navigate' || (sameOrigin && url.pathname.endsWith('.html'))) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(hit => {
        // cache: 'reload' goes past the browser's own HTTP cache. GitHub Pages
        // sends max-age=600 and will not let us change that, so without this a
        // returning visitor could replay a ten-minute-old page - and this page
        // is the lock on the door.
        const live = fetch(req.url, { cache: 'reload', credentials: 'same-origin' }).then(res => {
          if (res && res.ok) caches.open(SHELL).then(c => c.put(req, res.clone()));
          return res;
        });
        if (!hit) return live;                         // nothing cached: wait for the network
        const slow = new Promise(r => setTimeout(() => r(hit), 4000));
        return Promise.race([live.catch(() => hit), slow]);
      })
    );
    return;
  }

  // Libraries and fonts: cache first, fetch once, keep forever.
  if (LIB_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        // opaque responses are fine here — they replay correctly
        caches.open(LIB).then(c => c.put(req, res.clone()));
        return res;
      }).catch(() => hit))
    );
    return;
  }

  // Everything else: try the network, fall back to whatever was cached.
  e.respondWith(
    fetch(req)
      .then(res => {
        if (sameOrigin && res && res.ok) {
          const copy = res.clone();
          caches.open(SHELL).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
