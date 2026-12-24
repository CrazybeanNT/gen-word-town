// Safety net for a page that never draws: #late sits in #app until the first screen replaces it.
// A plain script, not a module, so it still runs when a module fails to load.
(() => {
  const FLAG = 'wordtown-reloaded', late = () => document.getElementById('late');
  let done = false;
  // reloads by itself once, then shows "Tap to reload"; the flag clears once a page draws
  const recover = () => {
    if (done || !late()) return;
    done = true;
    let tried = true; // no sessionStorage: a second try could not be told from the first, so never reload
    try { tried = sessionStorage.getItem(FLAG); sessionStorage.setItem(FLAG, '1'); } catch (e) {}
    if (!tried && navigator.onLine) location.reload(); else late().classList.add('on');
  };
  addEventListener('error', e => { if (e.target.tagName !== 'LINK') recover(); }, true); // a failed preload is asked for again by its import
  addEventListener('unhandledrejection', recover);
  setTimeout(() => { if (late()) recover(); else try { sessionStorage.removeItem(FLAG); } catch (e) {} }, 6000);
  // A tap also drops the cached app files, in case they are the fault, but only when the network can replace them. Progress is never touched.
  addEventListener('click', async e => {
    if (!e.target.closest('#late a')) return;
    e.preventDefault();
    try {
      if ((await fetch('version.json', { cache: 'no-store', signal: AbortSignal.timeout(4000) })).ok && late()) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.unregister();
        for (const k of await caches.keys()) if (/^wordtown[-_]v\d/.test(k)) await caches.delete(k);
      }
    } catch (e) {}
    location.reload();
  });
})();
