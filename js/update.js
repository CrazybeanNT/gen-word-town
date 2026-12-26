import { APP_VERSION } from './constants.js?v=73';
// null when offline or the file can't be read: callers then say nothing
export async function latest() {
  try { const r = await fetch('version.json', { cache: 'no-store' }); return r.ok ? (await r.json()).v : null; } catch (e) { return null; }
}
export const isNewer = v => typeof v === 'number' && v > APP_VERSION;
// Resolves once the new worker has every file and has taken over; rejects if its install failed.
const takeOver = w => new Promise((ok, no) => {
  const look = () => { if (w.state === 'installed') w.postMessage('activate'); else if (w.state === 'activated') ok(); else if (w.state === 'redundant') no(new Error('install failed')); };
  w.addEventListener('statechange', look);
  look();
});
// Reloads only after the new version is fully downloaded and in charge, so the reload never races the worker swap.
// Returns false, with the old version untouched, when it could not be downloaded.
export async function applyUpdate(sw = navigator.serviceWorker, reload = () => location.reload(), wait = 60000) {
  let timer;
  try {
    await Promise.race([new Promise((ok, no) => { timer = setTimeout(() => no(new Error('timed out')), wait); }), (async () => {
      const reg = sw && await sw.getRegistration();
      if (!reg) return;
      const failed = await reg.update().then(() => null, e => e), w = reg.installing || reg.waiting;
      if (w) await takeOver(w); else if (failed) throw failed;
    })()]);
  } catch (e) { return false; } finally { clearTimeout(timer); }
  reload();
  return true;
}
