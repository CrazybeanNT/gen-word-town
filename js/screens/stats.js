import { isOpen } from '../village.js?v=88';
import { esc, ic, nav, fit } from '../ui.js?v=88';
import { status, isMastered } from '../scheduler.js?v=88';
import { streak } from '../streak.js?v=88';
import { weekday, isoDay } from '../days.js?v=88';
import { fmt, titleAt, titleName, titleSoft } from '../xp.js?v=88';
import { migrate, blank, parseSave } from '../store.js?v=88';
import { isOn, setOn, play } from '../sfx.js?v=88';
import { openTab } from './bank.js?v=88';
import { APP_VERSION, C } from '../constants.js?v=88';
const ui = { del: 0 }; // 1: asked once, 2: asked twice
// words mastered on each of the 7 days up to today (or an earlier day); before: the 7 days before that; from: the first day played
export function masteredWeek(state, data, today) {
  const mds = data.words.map(w => state.words[w.w]).filter(isMastered).map(r => r.md), on = d => mds.filter(x => x === d).length, week = end => Array.from({ length: 7 }, (_, i) => end - 6 + i).map(d => ({ d, n: on(d) })), sum = xs => xs.reduce((n, x) => n + x.n, 0);
  const days = week(today);
  return { days, sum: sum(days), before: sum(week(today - 7)), from: Math.min(today, ...Object.keys(state.days).map(Number)) };
}
export const dueTomorrow = (state, data, today) => data.words.filter(w => { const r = state.words[w.w]; return r && r.seen && r.due <= today + 1 && isOpen(state, data, w.group); }).length;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const dm = d => new Date(d * 864e5).getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][new Date(d * 864e5).getUTCMonth()];
// one page per 7 days back to the first day played; reversed, so it opens on the newest and older weeks sit to the left
function weeks(state, data, today) {
  const n = Math.floor((today - masteredWeek(state, data, today).from) / 7) + 1, arrow = (k, l, off) => `<button class="btn sq" data-act="week" data-k="${k}" aria-label="${l}"${off ? ' disabled' : ''}>${ic('back')}</button>`;
  return `<div class="row" style="gap:8px"><span class="grow" style="font-size:17px;line-height:22px;font-weight:800">Words mastered</span>${n > 1 ? arrow(-1, 'Earlier 7 days') + `<span style="display:flex;transform:scaleX(-1)">${arrow(1, 'Later 7 days', true)}</span>` : ''}</div>
      <div id="weeks" class="scrollbar-none" style="display:flex;flex-direction:row-reverse;gap:16px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;flex-shrink:0">${Array.from({ length: n }, (_, i) => `<div style="flex:0 0 100%;scroll-snap-align:center;display:flex;flex-direction:column;gap:10px">${weekBars(masteredWeek(state, data, today - 7 * i), today)}</div>`).join('')}</div>`;
}
function weekBars({ days, sum, before, from }, today) {
  const max = Math.max(1, ...days.map(x => x.n)), end = days[6].d, name = d => d === today ? 'Today' : d > today - 7 ? DAYS[weekday(d)] : dm(d), more = sum - before;
  return `<div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:36px;line-height:38px;font-weight:800">+${sum}</span><span style="font-size:15px;line-height:20px;font-weight:700">${end === today ? 'in the last 7 days' : dm(days[0].d) + ' – ' + dm(end)}</span></div>
      <div role="img" aria-label="Words mastered: ${days.map(x => name(x.d) + ' ' + x.n).join(', ')}" style="display:grid;grid-template-columns:repeat(7,1fr);margin-top:2px">
        ${days.map(x => `<div style="height:82px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;border-bottom:2px solid var(--ink)"><span style="font-size:14px;line-height:20px;font-weight:800${x.d < from ? ';color:var(--muted)' : ''}">${x.d < from ? '–' : x.n}</span>${x.n ? `<i style="width:24px;height:${Math.max(6, Math.round(x.n / max * 58))}px;border:2px solid var(--ink);border-bottom:0;border-radius:4px 4px 0 0;background:var(${x.d === today ? '--g' : '--blue'})"></i>` : ''}</div>`).join('')}
        ${days.map(x => `<span${x.d === today ? '' : ' class="muted"'} style="text-align:center;padding-top:5px;font-size:13px;line-height:17px;white-space:nowrap;font-weight:${x.d === today ? 800 : 600}">${name(x.d)}</span>`).join('')}</div>
      ${from > end - 13 ? '' : `<div class="muted" style="font-size:14px;line-height:19px;font-weight:600">${more ? `${Math.abs(more)} ${more > 0 ? 'more' : 'fewer'} than` : 'Same as'} the 7 days before</div>`}`; // compared once both weeks are full
}
// iOS can clear a home-screen app's storage, so export/import is the safety net.
export function render(ctx) {
  const { state, data, today } = ctx, days = Object.values(state.days);
  const answers = days.reduce((n, d) => n + (d.answers || 0), 0), correct = days.reduce((n, d) => n + (d.correct || 0), 0);
  const due = dueTomorrow(state, data, today), n = s => data.words.filter(w => status(state.words[w.w]) === s).length, title = titleSoft(titleName(titleAt(state.xp)));
  const tile = (n, l, tab = '') => `<${tab ? `button data-act="bank" data-t="${tab}"` : 'div'} class="card" style="padding:10px 14px;display:flex;flex-direction:column;text-align:left"><div style="font-size:30px;line-height:34px;font-weight:800">${n}</div><div style="font-size:14px;line-height:18px;font-weight:700" class="muted">${l}</div></${tab ? 'button' : 'div'}>`;
  return `<div class="scr tabbed g14" style="overflow-y:auto">
    <h1 lang="en" style="font-size:${fit(title.split(/[ \u00AD-]/).sort((a, b) => b.length - a.length)[0], 26, 300)}px;line-height:1.2;font-weight:800;overflow-wrap:anywhere">${esc(title)}</h1>${data.stub ? '<span class="chip" style="align-self:flex-start;background:var(--wrong);color:var(--paper)">Stub word data</span>' : ''}
    <div class="grid2" style="gap:10px">${tile(streak(state, today), 'day streak')}${tile(answers ? Math.round(correct / answers * 100) + '%' : '–', 'accuracy')}${tile(fmt(state.xp), 'total XP')}${tile(state.freezes, 'streak freeze' + (state.freezes === 1 ? '' : 's'))}${tile(n('mastered'), 'mastered', 'mastered')}${tile(n('learning'), 'learning', 'learning')}</div>
    <button class="card pad row" data-act="seals" style="flex-shrink:0;text-align:left"><span class="grow" style="font-size:17px;line-height:22px;font-weight:800">Quills and root seals</span><span class="chip">${data.groups.filter(g => state.seals[g.id]).length} of ${data.groups.length}</span></button>
    <button class="card pad row" data-act="sightings" style="flex-shrink:0;text-align:left">${ic('scope', 26)}<span class="grow" style="font-size:17px;line-height:22px;font-weight:800">Sightings</span><span class="chip">${Object.keys(state.sea).length} of ${C.SEA.count * 2}</span></button>
    <div class="card pad" style="display:flex;flex-direction:column;gap:10px;flex-shrink:0">
      ${weeks(state, data, today)}
      <div style="font-size:15px;line-height:20px;font-weight:700">${due} review${due === 1 ? '' : 's'} due tomorrow · one round is enough</div>
    </div>
    <div class="card pad" style="display:flex;flex-direction:column;gap:10px;flex-shrink:0">
      <div style="font-size:17px;line-height:22px;font-weight:800">Backup</div>
      <div style="font-size:14px;line-height:20px;font-weight:600" class="muted">iPhone can clear this app's storage: export a backup now and then.</div>
      <div id="locked" style="font-size:14px;line-height:20px;font-weight:700">Storage: not locked · export to be safe</div>
      <div class="grid2 pb4"><button class="btn big" data-act="export">${ic('down')}Export</button>
        <label class="btn big" style="cursor:pointer">${ic('up')}Import<input type="file" accept="application/json,.json" data-in="import" hidden></label></div>
    </div>
    <div class="card pad row" style="flex-shrink:0"><div class="grow" style="font-size:17px;line-height:22px;font-weight:800">Sound</div>
      <button class="btn mid${isOn() ? ' on blue' : ''}" data-act="sound" role="switch" aria-checked="${isOn()}" aria-label="Button sounds" style="width:64px">${isOn() ? 'On' : 'Off'}</button></div>
    <div class="card pad row" style="flex-shrink:0"><div class="grow" style="font-size:17px;line-height:22px;font-weight:800">Version ${APP_VERSION}</div>
      <div id="upd" class="ver" aria-live="polite"></div></div>
    ${ui.del === 2 ? `<div class="sheet" id="delsheet" role="dialog" aria-label="Delete progress, last check" style="flex-shrink:0">
      <div class="res no">${ic('x')}Are you sure?</div>
      <div style="font-size:15px;line-height:21px;font-weight:600">You will lose ${fmt(n('mastered') + n('learning'))} words, ${fmt(state.xp)} XP and your ${streak(state, today)}-day streak.</div>
      <div class="pb4"><button class="btn big blue" data-act="delno">Keep my progress</button></div>
      <div class="pb4"><button class="btn big" data-act="delyes" style="color:var(--wrong)">Yes, delete it all</button></div></div>`
    : ui.del ? `<div class="sheet" id="delsheet" role="dialog" aria-label="Delete progress" style="flex-shrink:0">
      <div class="res no">${ic('x')}Delete progress?</div>
      <div style="font-size:15px;line-height:21px;font-weight:600" class="muted">This wipes every word, building, streak and XP saved on this device. Export first if you might want it back.</div>
      <div class="pb4"><button class="btn big" data-act="delsure" style="background:var(--wrong);color:var(--paper)">Delete everything</button></div>
      <div class="pb4"><button class="btn big" data-act="delno">Cancel</button></div></div>`
    : '<div class="pb4"><button class="btn big" data-act="del" style="color:var(--wrong)">Delete progress</button></div>'}
  </div>${nav('stats')}`;
}
// On iPhone the share sheet saves the file to Files or iCloud Drive.
export async function exportSave(ctx) {
  const name = 'word-town-' + isoDay(ctx.today) + '.json', file = new File([JSON.stringify(ctx.state)], name, { type: 'application/json' });
  const done = () => { ctx.state.exported = ctx.today; ctx.save(); };
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); return done(); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  done();
}
const ask = (ctx, step) => { ui.del = step; ctx.render(); document.getElementById('delsheet').scrollIntoView({ block: 'end' }); };
export const act = {
  export: exportSave,
  seals: ctx => ctx.go('collection'),
  sightings: ctx => ctx.go('sightings'),
  week: (ctx, d) => { const el = document.getElementById('weeks'); el.scrollBy({ left: d.k * (el.clientWidth + 16), behavior: 'smooth' }); },
  bank: (ctx, d) => { openTab(d.t); ctx.go('bank'); },
  check: async (ctx, d, el) => { el.disabled = true; const v = await ctx.checkUpdate(); el.disabled = false; if (v !== null && !ctx.update) ctx.toast('This is the latest version'); },
  // changed in place, so the page keeps its scroll
  sound: (ctx, d, el) => { const on = !isOn(); setOn(on); el.classList.toggle('on', on); el.classList.toggle('blue', on); el.setAttribute('aria-checked', on); el.textContent = on ? 'On' : 'Off'; play('tap'); },
  del: ctx => ask(ctx, 1),
  delsure: ctx => ask(ctx, 2), // its button to keep sits where the first one to delete was, so a double tap deletes nothing
  delno: ctx => { ui.del = 0; ctx.render(); },
  delyes: ctx => { ui.del = 0; ctx.deleteSave(); }
};
export function mount() {
  const el = document.getElementById('weeks'), [older, newer] = document.querySelectorAll('[data-act=week]');
  if (newer) el.onscroll = () => { const x = -el.scrollLeft; newer.disabled = x < 8; older.disabled = x > el.scrollWidth - el.clientWidth - 8; }; // reversed: scrollLeft runs from 0 down
  if (!navigator.storage || !navigator.storage.persisted) return;
  navigator.storage.persisted().then(on => { const el = document.getElementById('locked'); if (el && on) el.textContent = 'Storage: locked ✓'; }).catch(() => {});
}
export async function change(ctx, e) {
  if (e.target.dataset.in !== 'import' || !e.target.files[0]) return;
  try {
    const s = migrate(parseSave(await e.target.files[0].text()));
    if (!confirm('Replace your progress with this backup?')) return;
    localStorage.setItem('wordtown.beforeimport', JSON.stringify(ctx.state)); // one level of undo, by hand
    const mine = ctx.state; ctx.state = s;
    if (!await ctx.fit()) { ctx.state = mine; return ctx.toast('This backup needs words not on this phone yet · go online and try again'); }
    ctx.save(); ctx.render(); ctx.toast('Backup imported'); // after the render, which would wipe it
  } catch (err) { ctx.toast('That file is not a Word Town backup'); }
}
