import { edge } from './ui.js?v=95';
import { index, grow } from './data.js?v=95';
import * as Art from './art.js?v=95';
import { ISLE, bridged, updateAreas } from './village.js?v=95';
import { creditFar } from './placement.js?v=95';
import { load, save, saveRun, loadRun, runFits, deleteSave, undoDelete } from './store.js?v=95';
import { latest, isNewer, applyUpdate, justUpdated, drawUpd } from './update.js?v=95';
import { dayNum } from './days.js?v=95';
import { applyFreezes } from './streak.js?v=95';
import { daily, dress, dressRun, startGame } from './gear.js?v=95';
import { startRun, startRepair, plan } from './session.js?v=95';
import { startBoss } from './boss.js?v=95';
import { startEpic, epicState, readyAreas } from './epic.js?v=95';
import { play as playAudio, stop as stopAudio } from './audio.js?v=95';
import { vary } from './fx.js?v=95';
import { sound, outcome, play as playSound } from './sfx.js?v=95';
import { stop as stopSea } from './sea.js?v=95';
import * as town from './screens/town.js?v=95';
import * as bank from './screens/bank.js?v=95';
import * as stats from './screens/stats.js?v=95';
import * as play from './screens/play.js?v=95';
import { quillUp, titles, city, unlock, seal, bossEnd, epicEnd } from './screens/reward.js?v=95';
import * as collection from './screens/collection.js?v=95';
import * as sightings from './screens/sightings.js?v=95';
import * as gear from './screens/gear.js?v=95';
import { intro as placeIntro, test as place, done as placeDone } from './screens/placement.js?v=95';

const SCREENS = { quillUp, town, bank, stats, play, titles, city, unlock, seal, bossEnd, epicEnd, collection, sightings, gear, gearEnd: gear.gearEnd, gearBook: gear.gearBook, boxes: gear.boxes, placeIntro, place, placeDone };
const app = document.getElementById('app');
const getJson = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
let far; // the far side's words, families and art: asked for once, shortly before the bridge can be built
const fetchFar = () => far = far || Promise.all([getJson('data/words-b.json'), getJson('data/groups-b.json'), import('./art2.js?v=95').catch(() => null)]).catch(() => { far = null; });
const BACK = 'wordtown-stats'; // an update started in Stats comes back to Stats
const idle = () => ctx.screen === 'town' || ctx.screen === 'stats'; // an update reloads the page only here, never during a session
let freed = () => {}; // tells a downloaded update that one of those screens is open
const ctx = {
  state: null, data: null, base: null, today: dayNum(), screen: 'town', p: {},
  go(name, p = {}) {
    ctx.screen = SCREENS[name] ? name : 'town'; ctx.p = p;
    if (ctx.screen === 'town') updateAreas(ctx.state, ctx.data, ctx.today); // a save from before v55 may already have earned its next area
    ctx.render();
    const n = ctx.data.areas.length;
    if (name !== 'play') ctx.fit().then(() => { if (ctx.data.areas.length > n && ['town', 'unlock'].includes(ctx.screen)) ctx.render(); }); // the far side has just loaded: these screens show it
  },
  // false: the save already has areas over the bridge and they could not be loaded
  async fit() {
    const s = ctx.state, there = s.open.some(a => a >= ISLE);
    if (!bridged(s)) { ctx.data = ctx.base; if (s.areasDone >= ISLE - 2) fetchFar(); return true; } // another save, or none, may have had them loaded
    if (ctx.data.areas.length > ISLE) return true;
    const got = await fetchFar();
    if (!got) return !there;
    if (ctx.data.areas.length > ISLE) return true;
    if (got[2]) try { got[2].install(Art); } catch (e) { console.error(e); } // without its art the far side still plays, on plain buildings
    ctx.data = grow(ctx.data, got[0], got[1]);
    creditFar(ctx.state, ctx.data, ctx.today); save(ctx.state);
    return true;
  },
  render() {
    ctx.today = dayNum();
    if (!ctx.run && ctx.state.placement && daily(ctx.state, ctx.data, ctx.today)) ctx.save(); // never during a round: one that runs past 4am ends on its own day
    const S = SCREENS[ctx.screen];
    app.innerHTML = S.render(ctx, ctx.p);
    if (ctx.screen !== 'town') edge(); // the village sets its own, by the hour
    stopSea(); // the village starts it again
    if (ctx.undo && (ctx.screen === 'placeIntro' || ctx.screen === 'town'))
      app.insertAdjacentHTML('beforeend', '<div class="toast" role="status" style="bottom:110px;display:flex;align-items:center;justify-content:space-between;gap:12px">Progress deleted<button class="btn mid" data-act="undo" style="padding:0 14px">Undo</button></div>');
    if (S.mount) S.mount(ctx, app);
    drawUpd(ctx);
    if (idle()) freed();
  },
  save() { save(ctx.state); saveRun(ctx.run); },
  toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; app.appendChild(t); setTimeout(() => t.remove(), 2500); },
  deleteSave() { deleteSave(); ctx.state = load(); ctx.run = null; ctx.undo = true; ctx.go('placeIntro'); },
  async checkUpdate() { const v = await latest(); if (v !== null) { ctx.update = isNewer(v) ? v : 0; drawUpd(ctx); } return v; },
  async startUpdate() {
    if (ctx.updating) return;
    ctx.updating = true; ctx.updateFailed = false; drawUpd(ctx);
    const reload = () => { try { if (ctx.screen === 'stats') sessionStorage.setItem(BACK, '1'); } catch (e) {} location.reload(); };
    if (await applyUpdate(navigator.serviceWorker, reload, 60000, () => idle() || new Promise(ok => { freed = ok; }))) return;
    ctx.updating = false; ctx.updateFailed = true; drawUpd(ctx);
  },
  startSession(boss, gid, epic, extra) { // gid: repair that building's broken words; epic: an area's challenge round; extra: new words past the day's limit
    if (epic != null && epicState(ctx.state, ctx.data, epic, dayNum()) !== 'ready') return ctx.render(); // a screen left open past the day's attempt
    ctx.run = epic != null ? startEpic(ctx.state, ctx.data, epic, ctx.today) : gid ? startRepair(ctx.state, ctx.data, gid, ctx.today) : boss ? startBoss(ctx.state, ctx.data, ctx.today) : dressRun(startRun(ctx.state, ctx.data, ctx.today, Math.random, dress(ctx.state, ctx.data, ctx.today, plan(ctx.state, ctx.data, ctx.today, Math.random, extra).items)), ctx.state);
    if (!ctx.run.items.length) { ctx.run = null; return ctx.toast('Nothing to practise right now'); }
    if (epic == null) ctx.run.ready = readyAreas(ctx.state, ctx.data, ctx.today); // a challenge done in normal play counts only once its plot is open
    ctx.go('play');
  },
  startGame(id) { ctx.run = startGame(ctx.state, ctx.data, id, ctx.today); if (!ctx.run.items.length) { ctx.run = null; return; } ctx.go('play'); }
};
app.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || !app.contains(el)) { if (e.target.matches('label.btn, label.btn *:not(input)')) playSound('tap'); return; } // Import opens the file picker by itself
  const a = el.dataset.act, snd = sound(ctx, a);
  playSound(snd);
  if (a === 'tab') return ctx.go(el.dataset.to);
  if (a === 'auto') { ctx.state.auto = !ctx.state.auto; ctx.save(); if (!ctx.state.auto) stopAudio(); return ctx.render(); }
  if (a === 'update') return ctx.startUpdate();
  if (a === 'undo') { ctx.undo = false; ctx.state = undoDelete(); return ctx.go(ctx.state.placement ? 'town' : 'placeIntro'); }
  if (a === 'hear') { const w = ctx.data.byW[el.dataset.w]; return playAudio(el.dataset.w, !!el.dataset.ex, el.dataset.ex && w ? w.ex : el.dataset.w); }
  const S = SCREENS[ctx.screen];
  if (S.act && S.act[a]) S.act[a](ctx, el.dataset, el);
  if (snd === null) playSound(outcome(ctx, a));
  // the screen was drawn again under the finger: the new copy of the button springs back in the old one's place
  const key = JSON.stringify(el.dataset), copy = !el.isConnected && [...app.querySelectorAll('.btn,.tile')].find(b => JSON.stringify(b.dataset) === key);
  if (copy) copy.classList.add('sprung', copy.classList.contains('tile') ? 't' + vary('tile', 2) : 's' + vary('btn', 3));
});
document.addEventListener('touchstart', () => {}, { passive: true }); // iOS shows :active on a tap only when something listens for touches
app.addEventListener('input', e => { const S = SCREENS[ctx.screen]; if (S.input) S.input(ctx, e); });
app.addEventListener('change', e => { const S = SCREENS[ctx.screen]; if (S.change) S.change(ctx, e); });
// a new day while the app sat open in the background: refresh the tab screens
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !ctx.state) return;
  if (ctx.screen === 'town') ctx.checkUpdate(); // iOS keeps the app open for days: the map asks each time it comes back
  if (dayNum() === ctx.today) return;
  if (applyFreezes(ctx.state, dayNum())) ctx.save();
  if (['town', 'bank', 'gear', 'stats'].includes(ctx.screen)) ctx.render();
});
let resizeT;
addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { const S = SCREENS[ctx.screen]; if (S.resize) S.resize(ctx); }, 150); });

(async function boot() {
  // a failed or unfinished load is left to guard.js
  const [words, groups] = await Promise.all(['data/words.json', 'data/groups.json'].map(getJson));
  ctx.data = ctx.base = index(words, groups);
  ctx.state = load();
  if (!await ctx.fit()) throw new Error('the far side did not load');
  if (applyFreezes(ctx.state, ctx.today)) ctx.save();
  const run = ctx.state.placement && loadRun();
  ctx.run = runFits(run, ctx.data) ? run : null;
  ctx.updated = justUpdated(!!ctx.state.placement);
  let back = false;
  try { back = sessionStorage.getItem(BACK); sessionStorage.removeItem(BACK); } catch (e) {}
  ctx.go(ctx.run ? 'play' : !ctx.state.placement ? 'placeIntro' : back ? 'stats' : 'town');
  if (back && ctx.screen === 'stats') document.getElementById('upd').scrollIntoView({ block: 'center' });
  // asked once; the browser remembers the grant, so iOS/Chrome won't evict the save under storage pressure
  if (ctx.state.persist == null && navigator.storage && navigator.storage.persist) navigator.storage.persist().then(ok => { ctx.state.persist = ok; ctx.save(); }).catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  ctx.checkUpdate();
  window.__wordtown = ctx; // for debugging in the console
})();
