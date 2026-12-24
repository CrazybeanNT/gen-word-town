import { esc, ic, nav } from '../ui.js';
import { status } from '../scheduler.js';
import { streak } from '../streak.js';
import { weekday, isoDay } from '../days.js';
import { fmt } from '../xp.js';
import { migrate, blank, parseSave } from '../store.js';
import { APP_VERSION } from '../constants.js';
const ui = { del: false };
// iOS can clear a home-screen app's storage, so export/import is the safety net.
export function render(ctx) {
  const { state, data, today } = ctx, days = Object.values(state.days);
  const answers = days.reduce((n, d) => n + (d.answers || 0), 0), correct = days.reduce((n, d) => n + (d.correct || 0), 0);
  const mon = today - weekday(today), weeks = Array.from({ length: 8 }, (_, i) => mon - (7 - i) * 7);
  const per = weeks.map(s => data.words.filter(w => { const r = state.words[w.w]; return r && r.md >= s && r.md < s + 7; }).length);
  const max = Math.max(1, ...per), mastered = data.words.filter(w => status(state.words[w.w]) === 'mastered').length;
  const tile = (n, l) => `<div class="card" style="padding:10px 14px;display:flex;flex-direction:column"><div style="font-size:30px;line-height:34px;font-weight:800">${n}</div><div style="font-size:14px;line-height:18px;font-weight:700" class="muted">${l}</div></div>`;
  return `<div class="scr tabbed g14" style="overflow-y:auto">
    <h1 style="font-size:26px;line-height:32px;font-weight:800">Stats</h1>
    <div class="grid2" style="gap:10px">${tile(streak(state, today), 'day streak')}${tile(answers ? Math.round(correct / answers * 100) + '%' : '–', 'accuracy')}${tile(fmt(state.xp), 'total XP')}${tile(mastered, 'mastered')}</div>
    <button class="card pad row" data-act="seals" style="flex-shrink:0;text-align:left"><span class="grow" style="font-size:17px;line-height:22px;font-weight:800">Quills and root seals</span><span class="chip">${data.groups.filter(g => state.seals[g.id]).length} of ${data.groups.length}</span></button>
    <div class="card pad" style="display:flex;flex-direction:column;gap:10px;flex-shrink:0">
      <div style="font-size:17px;line-height:22px;font-weight:800">Words mastered per week</div>
      <div role="img" aria-label="Mastered per week, last 8 weeks: ${per.join(', ')}" style="height:120px;display:flex;align-items:flex-end;gap:8px">
        ${per.map((n, i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><div style="font-size:12px;font-weight:800">${n || ''}</div><div style="width:100%;height:${Math.max(4, n / max * 84)}px;border:2px solid var(--ink);border-radius:8px;background:${i === 7 ? 'var(--g)' : 'var(--blue)'}"></div></div>`).join('')}
      </div>
      <div class="between muted" style="font-size:12px;font-weight:700"><span>${isoDay(weeks[0]).slice(5)}</span><span>this week</span></div>
    </div>
    <div class="card pad" style="display:flex;flex-direction:column;gap:10px;flex-shrink:0">
      <div style="font-size:17px;line-height:22px;font-weight:800">Backup</div>
      <div style="font-size:14px;line-height:20px;font-weight:600" class="muted">iPhone can clear this app's storage: export a backup now and then.</div>
      <div id="locked" style="font-size:14px;line-height:20px;font-weight:700">Storage: not locked · export to be safe</div>
      <div class="grid2 pb4"><button class="btn big" data-act="export">${ic('down')}Export</button>
        <label class="btn big" style="cursor:pointer">${ic('up')}Import<input type="file" accept="application/json,.json" data-in="import" hidden></label></div>
    </div>
    <div class="card pad row" style="flex-shrink:0"><div class="grow" style="font-size:15px;line-height:20px;font-weight:700">Version ${APP_VERSION}${ctx.update === 0 ? ' · Up to date' : ''}</div>
      ${ctx.update ? `<button class="btn mid blue" data-act="update" style="padding:0 14px">Update to ${ctx.update}</button>` : ctx.update === 0 ? '' : '<button class="btn mid" data-act="check" style="padding:0 14px">Check for updates</button>'}</div>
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
  check: async (ctx, d, el) => { el.disabled = true; if (await ctx.checkUpdate() === null) el.disabled = false; },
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
    ctx.state = s; ctx.save(); ctx.toast('Backup imported'); ctx.render();
  } catch (err) { ctx.toast('That file is not a Word Town backup'); }
}
