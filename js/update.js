import { APP_VERSION } from './constants.js?v=80';
import { ic } from './ui.js?v=80';
// null when offline or the file can't be read: callers then say nothing
export async function latest() {
  try { const r = await fetch('version.json', { cache: 'no-store' }); return r.ok ? (await r.json()).v : null; } catch (e) { return null; }
}
export const isNewer = v => typeof v === 'number' && v > APP_VERSION;
const STATES = ['installing', 'installed', 'activating', 'activated'];
const reach = (w, state) => new Promise((ok, no) => {
  const look = () => { if (w.state === 'redundant') no(new Error('install failed')); else if (STATES.indexOf(w.state) >= STATES.indexOf(state)) ok(); };
  w.addEventListener('statechange', look);
  look();
});
const within = (ms, p) => { let t; return Promise.race([p, new Promise((ok, no) => { t = setTimeout(() => no(new Error('timed out')), ms); })]).finally(() => clearTimeout(t)); };
async function download(sw) {
  const reg = sw && await sw.getRegistration();
  if (!reg) return null;
  const failed = await reg.update().then(() => null, e => e), w = reg.installing || reg.waiting;
  if (w) await reach(w, 'installed'); else if (failed) throw failed;
  return w;
}
// Reloads only after the new version is fully downloaded and in charge, so the reload never races the worker swap.
// free() resolves when no session is under way; the wait for it has no time limit.
// Returns false, with the old version untouched, when it could not be downloaded.
export async function applyUpdate(sw = navigator.serviceWorker, reload = () => location.reload(), wait = 60000, free = () => {}) {
  try {
    const w = await within(wait, download(sw));
    await free();
    if (w) { if (w.state === 'installed') w.postMessage('activate'); await within(wait, reach(w, 'activated')); await free(); }
  } catch (e) { return false; }
  reload();
  return true;
}
// True on the first start of a newer version, once. Told from the version that last ran here, not from a note left by Update:
// the version updated from runs its own older code. Before v77 none was kept, so a save without one came from an older version.
export function justUpdated(hasSave, ls = globalThis.localStorage) {
  try {
    const was = ls.getItem('wordtown.version');
    ls.setItem('wordtown.version', APP_VERSION);
    return hasSave && (was === null || +was < APP_VERSION);
  } catch (e) { return false; }
}
const updState = ctx => ctx.updating ? 'busy' : ctx.updated ? 'done' : !ctx.update ? '' : ctx.updateFailed ? 'fail' : 'wait';
// the same button on the village, above Start, and in Stats, which has less room
export function updHtml(ctx) {
  const st = updState(ctx), stats = ctx.screen === 'stats', tap = (cls, icon, label) => `<button class="btn mid${cls}" data-act="update">${ic(icon, 20)}${label}</button>`;
  return st === 'busy' ? `<button class="btn mid busy" disabled>${ic('refresh', 20)}Updating…</button>`
    : st === 'done' ? `<div class="btn mid on done">${ic('check', 20)}Updated${stats ? '' : ' · version ' + APP_VERSION}</div>`
    : st === 'fail' ? tap(' fail', 'x', stats ? 'Try again' : 'No connection · try again')
    : st ? tap(stats ? ' blue' : '', 'refresh', stats ? 'Update' : 'Update · version ' + ctx.update)
    : stats ? `<button class="btn sq" data-act="check" aria-label="Check for updates" style="width:64px">${ic('refresh')}</button>` : '';
}
const DONE_MS = 3000; // as in app.css
let onMap = false, timer; // onMap: the village already shows it, so it does not slide up again
// draws only the button, so a building's move, an open card and the page's scroll are left alone
export function drawUpd(ctx) {
  const el = document.getElementById('upd');
  if (!el) return;
  const html = updHtml(ctx);
  if (ctx.updated && !ctx.updating && !timer) timer = setTimeout(() => { ctx.updated = false; drawUpd(ctx); }, DONE_MS);
  if (el.drawn === html) return;
  el.innerHTML = el.drawn = html;
  if (ctx.screen !== 'town') return;
  if (html && !onMap) el.firstChild.classList.add('rise');
  onMap = !!html;
}
