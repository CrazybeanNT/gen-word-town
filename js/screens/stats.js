import { isOpen } from '../village.js?v=58';
import { esc, ic, nav, fit } from '../ui.js?v=58';
import { status, isMastered } from '../scheduler.js?v=58';
import { streak } from '../streak.js?v=58';
import { weekday, isoDay } from '../days.js?v=58';
import { fmt, titleAt, titleName, titleSoft } from '../xp.js?v=58';
import { migrate, blank, parseSave } from '../store.js?v=58';
import { isOn, setOn, play } from '../sfx.js?v=58';
import { openTab } from './bank.js?v=58';
import { APP_VERSION } from '../constants.js?v=58';
const ui = { del: false };
// words mastered on each of the last 7 days, today last; before: the 7 days before that; from: the first day played
export function masteredWeek(state, data, today) {
  const mds = data.words.map(w => state.words[w.w]).filter(isMastered).map(r => r.md), on = d => mds.filter(x => x === d).length, week = end => Array.from({ length: 7 }, (_, i) => end - 6 + i).map(d => ({ d, n: on(d) })), sum = xs => xs.reduce((n, x) => n + x.n, 0);
  const days = week(today);
  return { days, sum: sum(days), before: sum(week(today - 7)), from: Math.min(today, ...Object.keys(state.days).map(Number)) };
}
export const dueTomorrow = (state, data, today) => data.words.filter(w => { const r = state.words[w.w]; return r && r.seen && r.due <= today + 1 && isOpen(state, data, w.group); }).length;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function weekBars({ days, sum, before, from }, today) {
  const max = Math.max(1, ...days.map(x => x.n)), name = d => d === today ? 'Today' : DAYS[weekday(d)], more = sum - before;
  return `<div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:36px;line-height:38px;font-weight:800">+${sum}</span><span style="font-size:15px;line-height:20px;font-weight:700">in the last 7 days</span></div>
      <div role="img" aria-label="Words mastered: ${days.map(x => name(x.d) + ' ' + x.n).join(', ')}" style="display:grid;grid-template-columns:repeat(7,1fr);margin-top:2px">
        ${days.map(x => `<div style="height:82px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;border-bottom:2px solid var(--ink)"><span style="font-size:14px;line-height:20px;font-weight:800${x.d < from ? ';color:var(--muted)' : ''}">${x.d < from ? '–' : x.n}</span>${x.n ? `<i style="width:24px;height:${Math.max(6, Math.round(x.n / max * 58))}px;border:2px solid var(--ink);border-bottom:0;border-radius:4px 4px 0 0;background:var(${x.d === today ? '--g' : '--blue'})"></i>` : ''}</div>`).join('')}
        ${days.map(x => `<span${x.d === today ? '' : ' class="muted"'} style="text-align:center;padding-top:5px;font-size:13px;line-height:17px;font-weight:${x.d === today ? 800 : 600}">${name(x.d)}</span>`).join('')}</div>
      ${from > today - 13 ? '' : `<div class="muted" style="font-size:14px;line-height:19px;font-weight:600">${more ? `${Math.abs(more)} ${more > 0 ? 'more' : 'fewer'} than` : 'Same as'} the 7 days before</div>`}`; // compared once both weeks are full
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
    <div class="card pad" style="display:flex;flex-direction:column;gap:10px;flex-shrink:0">
      <div style="font-size:17px;line-height:22px;font-weight:800">Words mastered</div>
      ${weekBars(masteredWeek(state, data, today), today)}
      <div style="font-size:15px;line-height:20px;font-weight:700">${due} review${due === 1 ? '' : 's'} due tomorrow</div>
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
    <div class="card pad row" style="flex-shrink:0"><div class="grow" style="font-size:15px;line-height:20px;font-weight:700">Version ${APP_VERSION}${ctx.update === 0 ? ' · Up to date' : ''}</div>
      ${ctx.update ? `<button class="btn mid blue" data-act="update" style="padding:0 14px">Update to ${ctx.update}</button>` : `<button class="btn sq" data-act="check" aria-label="Check for updates">${ic('refresh')}</button>`}</div>
    ${ui.del ? `<div class="sheet" id="delsheet" role="dialog" aria-label="Delete progress" style="flex-shrink:0">
      <div class="res no">${ic('x')}Delete progress?</div>
      <div style="font-size:15px;line-height:21px;font-weight:600" class="muted">This wipes every word, building, streak and XP saved on this device. Export first if you might want it back.</div>
      <div class="pb4"><button class="btn big" data-act="delyes" style="background:var(--wrong);color:var(--paper)">Delete everything</button></div>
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
export const act = {
  export: exportSave,
  seals: ctx => ctx.go('collection'),
  bank: (ctx, d) => { openTab(d.t); ctx.go('bank'); },
  check: async (ctx, d, el) => { el.disabled = true; if (await ctx.checkUpdate() === null) el.disabled = false; },
  // changed in place, so the page keeps its scroll
  sound: (ctx, d, el) => { const on = !isOn(); setOn(on); el.classList.toggle('on', on); el.classList.toggle('blue', on); el.setAttribute('aria-checked', on); el.textContent = on ? 'On' : 'Off'; play('tap'); },
  del: ctx => { ui.del = true; ctx.render(); document.getElementById('delsheet').scrollIntoView({ block: 'end' }); },
  delno: ctx => { ui.del = false; ctx.render(); },
  delyes: ctx => { ui.del = false; ctx.deleteSave(); }
};
export function mount() {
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
    if (!await ctx.fit()) { ctx.state = mine; return ctx.toast('This backup needs the second island · go online and try again'); }
    ctx.save(); ctx.render(); ctx.toast('Backup imported'); // after the render, which would wipe it
  } catch (err) { ctx.toast('That file is not a Word Town backup'); }
}
