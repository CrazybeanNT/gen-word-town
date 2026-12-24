// Offline support. App files and data: served from cache, refreshed in the background (new versions show on next launch).
// Audio: cached the first time it plays, then served from cache.
const CACHE = 'wordtown-v29', AUDIO = 'wordtown-audio';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'fonts/bricolage-latin.woff2', 'fonts/bricolage-latin-ext.woff2',
  'data/words.json', 'data/groups.json', 'icons/icon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
  'js/main.js', 'js/art.js', 'js/audio.js', 'js/constants.js', 'js/data.js', 'js/days.js', 'js/map.js', 'js/placement.js', 'js/scheduler.js',
  'js/session.js', 'js/update.js', 'js/store.js', 'js/streak.js', 'js/ui.js', 'js/village.js', 'js/xp.js', 'js/quill.js', 'js/seals.js', 'js/boss.js', 'js/epic.js', 'js/vendor/femto-fsrs.js',
  'js/screens/bank.js', 'js/screens/collection.js', 'js/screens/home.js', 'js/screens/placement.js', 'js/screens/play.js', 'js/screens/reward.js', 'js/screens/stats.js', 'js/screens/town.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('wordtown-') && k !== CACHE && k !== AUDIO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/version.json')) return; // the update check always asks the network
  if (url.pathname.includes('/audio/')) {
    e.respondWith(caches.open(AUDIO).then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(hit => {
    // revalidate past the HTTP cache, so the Update button's reload gets the new files at once
    const net = fetch(req.url, { cache: 'no-cache' }).then(res => { if (res.ok) c.put(req, res.clone()); return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })));
});
