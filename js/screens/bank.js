import { esc, ic, nav, hear } from '../ui.js?v=37';
import { status, isMastered } from '../scheduler.js?v=37';
import { streak } from '../streak.js?v=37';
import { C } from '../constants.js?v=37';
import { troubleWords, startTrouble } from '../session.js?v=37';
import { unlock } from '../audio.js?v=37';
const ui = { tab: 'mastered', open: null, q: '' };
const TABS = [['mastered', 'Mastered'], ['learning', 'Learning'], ['new', 'New']];
export function openTab(t) { ui.tab = t; ui.open = null; ui.q = ''; } // from Home's counts: the whole tab, unfiltered
const pips = r => !r || !r.seen ? 0 : isMastered(r) ? 5 : 1 + Math.min(3, r.s || 0);
function rows(ctx) {
  const { state, data } = ctx, q = ui.q.trim().toLowerCase();
  const list = data.words.filter(w => {
    const st = status(state.words[w.w]), tab = st === 'known' ? 'learning' : st;
    return tab === ui.tab && (!q || w.w.toLowerCase().includes(q) || w.m.toLowerCase().includes(q));
  });
  if (!list.length) return `<div style="padding:16px 14px;font-size:15px;line-height:20px;font-weight:600" class="muted">${q ? 'No words match that search' : 'Nothing here yet'}</div>`;
  return list.map((w, i) => {
    const r = state.words[w.w], known = status(r) === 'known', n = pips(r), open = ui.open === w.w, g = data.groupById[w.group];
    return `<div style="border-top:2px solid ${i ? 'var(--ink)' : 'transparent'};display:flex;flex-direction:column">
      <button data-act="row" data-w="${esc(w.w)}" aria-expanded="${open}" style="min-height:52px;border:0;background:transparent;padding:8px 14px;text-align:left;display:flex;align-items:center;gap:10px">
        <span class="grow" style="display:flex;flex-direction:column"><span style="font-size:17px;line-height:20px;font-weight:800">${esc(w.w)}</span><span style="font-size:13px;line-height:16px;font-weight:500" class="muted">${esc(w.m)}</span></span>
        ${known ? '<span class="chip" style="background:var(--paper);color:var(--ink)">Known · check due</span>' : `<span role="img" aria-label="Level ${n} of 5" style="flex-shrink:0;display:flex;gap:3px">${[1, 2, 3, 4, 5].map(k => `<span style="width:10px;height:10px;border:2px solid var(--ink);border-radius:14px;background:${k <= n ? 'var(--ink)' : 'transparent'}"></span>`).join('')}</span>`}
      </button>
      ${open ? `<div style="padding:0 14px 14px;display:flex;align-items:center;gap:12px"><div class="grow" style="display:flex;flex-direction:column;gap:4px">
        <div style="font-size:14px;line-height:20px">“${esc(w.ex)}”</div><div style="font-size:13px;line-height:18px;font-weight:700" class="muted">${esc(g ? g.name + ' · ' + g.note : '')}</div></div>${hear(w.w, false, 'Hear ' + w.w)}</div>` : ''}
    </div>`;
  }).join('');
}
export function render(ctx) {
  const { state, data, today } = ctx, mastered = data.words.filter(w => status(state.words[w.w]) === 'mastered').length;
  const trouble = troubleWords(state, data);
  const tile = (n, l, on) => `<div class="card" style="padding:10px 8px;display:flex;flex-direction:column;gap:2px;align-items:center;${on ? 'background:var(--blue);color:var(--paper);transform:rotate(-2deg)' : ''}"><div style="font-size:30px;line-height:34px;font-weight:800">${n}</div><div style="font-size:12px;line-height:16px;font-weight:700;text-align:center"${on ? '' : ' class="muted"'}>${l}</div></div>`;
  return `<div class="scr tabbed g14">
    <h1 style="font-size:26px;line-height:32px;font-weight:800">Word bank</h1>
    <div class="grid3">${tile(mastered, 'mastered', true)}${tile(streak(state, today), 'day streak')}${tile(Math.round(mastered / data.words.length * 100) + '%', 'of ' + data.words.length + ' learned')}</div>
    ${trouble.length ? `<div class="card pad" style="flex-shrink:0;display:flex;flex-direction:column;gap:8px">
      <div class="row"><div class="grow" style="font-size:17px;line-height:22px;font-weight:800">Trouble words</div><button class="btn mid blue" data-act="trouble" style="padding:0 14px">Practise these</button></div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">${trouble.map(w => `<span class="chip" style="background:var(--paper);color:var(--ink)">${esc(w.w)} · ${state.words[w.w].wr}×</span>`).join('')}</div>
    </div>` : ''}
    <label class="card" style="height:48px;flex-shrink:0;padding:0 14px;display:flex;align-items:center;gap:10px">${ic('search')}<input type="search" aria-label="Search your words" placeholder="Search your words" value="${esc(ui.q)}" data-in="q" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
    <div class="grid3 pb4">${TABS.map(([id, l]) => `<button class="btn mid${ui.tab === id ? ' on blue' : ''}" data-act="btab" data-t="${id}" aria-pressed="${ui.tab === id}">${l}</button>`).join('')}</div>
    <div class="card list" id="rows">${rows(ctx)}</div>
  </div>${nav('bank')}`;
}
export const act = {
  trouble: ctx => { unlock(); ctx.run = startTrouble(ctx.state, ctx.data, ctx.today); ctx.go('play'); },
  btab: (ctx, d) => { ui.tab = d.t; ui.open = null; ctx.render(); },
  row: (ctx, d) => { ui.open = ui.open === d.w ? null : d.w; document.getElementById('rows').innerHTML = rows(ctx); }
};
export function input(ctx, e) { if (e.target.dataset.in === 'q') { ui.q = e.target.value; document.getElementById('rows').innerHTML = rows(ctx); } }
