// Offline support. Each version's app files are cached whole when its worker installs, and always served from there.
// Audio: cached the first time it plays, then served from cache.
// The cache name has an underscore because v33's Update button deletes every "wordtown-" cache except the audio.
const CACHE = 'wordtown_v94', AUDIO = 'wordtown-audio', V = CACHE.split('_v')[1];
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'fonts/bricolage-latin.woff2', 'fonts/bricolage-latin-ext.woff2',
  'data/words.json', 'data/groups.json', 'icons/icon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
  'js/guard.js', 'js/main.js', 'js/art.js', 'js/audio.js', 'js/beach.js', 'js/sfx.js', 'js/fx.js', 'js/constants.js', 'js/data.js', 'js/days.js', 'js/map.js', 'js/peek.js', 'js/placement.js', 'js/scheduler.js', 'js/sea.js', 'js/sea/a.js', 'js/sea/b.js', 'js/sea/c.js', 'js/sea/d.js', 'js/sea/ultra.js', 'js/land/a.js', 'js/land/b.js', 'js/land/c.js', 'js/land/d.js', 'js/land/ultra.js',
  'js/session.js', 'js/update.js', 'js/store.js', 'js/streak.js', 'js/ui.js', 'js/village.js', 'js/xp.js', 'js/quill.js', 'js/seals.js', 'js/boss.js', 'js/epic.js', 'js/vendor/femto-fsrs.js',
  'js/gear.js', 'js/gear-items.js', 'js/gear-words.js', 'js/screens/bank.js', 'js/screens/collection.js', 'js/screens/gear.js', 'js/screens/placement.js', 'js/screens/play.js', 'js/screens/reward.js', 'js/screens/sightings.js', 'js/screens/stats.js', 'js/screens/town.js'];
// the far side's files, areas 21 to 40: cached the first time they are fetched, and kept by an update once a cache holds them
const FAR = ['data/words-b.json', 'data/groups-b.json', 'js/art2.js'];
// Safari kills the old worker's unfinished requests when a new one takes over, which left a loading page blank. So a new
// worker waits until the app is closed or the Update button asks for it. One missing file fails the install: the old version stays.
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    // ?v= also gets past GitHub's edge cache, which can hold an old file for ten minutes after a release
    const had = (await Promise.all((await caches.keys()).map(async k => (await caches.open(k)).match(FAR[0], { ignoreSearch: true })))).some(Boolean);
    await (await caches.open(CACHE)).addAll(SHELL.concat(had ? FAR : []).map(u => new Request(u + '?v=' + V, { cache: 'reload' })));
    // v33 and older reload without asking a waiting worker. Their cache still holding index.html means Update has not been
    // pressed, so nothing is loading: take over now, and the press then loads everything from this cache.
    for (const k of await caches.keys()) if (k.startsWith('wordtown-v') && await (await caches.open(k)).match('index.html')) return self.skipWaiting();
  })());
});
self.addEventListener('message', e => { if (e.data === 'activate') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^wordtown[-_]v\d/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/version.json')) return; // the update check always asks the network
  if (url.pathname.includes('/audio/')) {
    e.respondWith(caches.open(AUDIO).then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  const v = url.searchParams.get('v'), net = () => fetch(req.url, { cache: 'no-cache' });
  if (v && v !== V) return e.respondWith(net()); // a page of another version never gets this version's files
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || net().then(res => {
    if (res.ok && FAR.some(f => url.pathname.endsWith('/' + f))) c.put(req, res.clone());
    return res;
  }))));
});
