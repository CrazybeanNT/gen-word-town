import { APP_VERSION } from './constants.js?v=30';
// null when offline or the file can't be read: callers then say nothing
export async function latest() {
  try { const r = await fetch('version.json', { cache: 'no-store' }); return r.ok ? (await r.json()).v : null; } catch (e) { return null; }
}
export const isNewer = v => typeof v === 'number' && v > APP_VERSION;
// Drops the app-file cache (audio stays; only wordtown- caches, since other github.io apps share the origin) and asks
// the worker to update, so the reload fetches every app file from the network. Progress lives in localStorage, untouched.
export async function applyUpdate() {
  try {
    for (const k of (await caches.keys()).filter(k => k.startsWith('wordtown-') && k !== 'wordtown-audio')) await caches.delete(k);
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) await reg.update();
  } catch (e) { /* offline or no Cache API: the reload still takes whatever the network gives */ }
  location.reload();
}
