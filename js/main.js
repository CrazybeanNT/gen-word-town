import { index } from './data.js';
import { load, save } from './store.js';
import { dayNum } from './days.js';
import { applyFreezes } from './streak.js';
import { startRun } from './session.js';
import { play as playAudio } from './audio.js';
import * as home from './screens/home.js';
import * as town from './screens/town.js';
import * as bank from './screens/bank.js';
import * as stats from './screens/stats.js';
import * as play from './screens/play.js';
import { titles, city, unlock } from './screens/reward.js';
import { intro as placeIntro, test as place, done as placeDone } from './screens/placement.js';

const SCREENS = { home, town, bank, stats, play, titles, city, unlock, placeIntro, place, placeDone };
const app = document.getElementById('app');
const ctx = {
  state: null, data: null, today: dayNum(), screen: 'home', p: {},
  go(name, p = {}) { ctx.screen = name; ctx.p = p; ctx.render(); },
  render() {
    ctx.today = dayNum();
    const S = SCREENS[ctx.screen];
    app.innerHTML = S.render(ctx, ctx.p);
    if (S.mount) S.mount(ctx, app);
  },
  save() { save(ctx.state); },
  toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; app.appendChild(t); setTimeout(() => t.remove(), 2500); },
  startSession() {
    ctx.run = startRun(ctx.state, ctx.data, ctx.today);
    if (!ctx.run.items.length) { ctx.run = null; return ctx.toast('Nothing to practise right now'); }
    ctx.go('play');
  }
};
app.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || !app.contains(el)) return;
  const a = el.dataset.act;
  if (a === 'tab') return ctx.go(el.dataset.to);
  if (a === 'hear') { const w = ctx.data.byW[el.dataset.w]; return playAudio(el.dataset.w, !!el.dataset.ex, el.dataset.ex && w ? w.ex : el.dataset.w); }
  const S = SCREENS[ctx.screen];
  if (S.act && S.act[a]) S.act[a](ctx, el.dataset, el);
});
app.addEventListener('input', e => { const S = SCREENS[ctx.screen]; if (S.input) S.input(ctx, e); });
app.addEventListener('change', e => { const S = SCREENS[ctx.screen]; if (S.change) S.change(ctx, e); });
// a new day while the app sat open in the background: refresh the tab screens
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !ctx.state || dayNum() === ctx.today) return;
  if (applyFreezes(ctx.state, dayNum())) ctx.save();
  if (['home', 'town', 'bank', 'stats'].includes(ctx.screen)) ctx.render();
});
let resizeT;
addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { const S = SCREENS[ctx.screen]; if (S.resize) S.resize(ctx); }, 150); });

(async function boot() {
  try {
    const [words, groups] = await Promise.all(['data/words.json', 'data/groups.json'].map(u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); })));
    ctx.data = index(words, groups);
  } catch (e) {
    app.innerHTML = `<div class="scr"><h1 style="font-size:26px;font-weight:800">Word Town</h1><div class="card pad">Could not load the word list. Open the app once while online.</div></div>`;
    return;
  }
  ctx.state = load();
  if (applyFreezes(ctx.state, ctx.today)) ctx.save();
  ctx.go(ctx.state.placement ? 'home' : 'placeIntro');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__wordtown = ctx; // for debugging in the console
})();
