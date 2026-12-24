import { esc, ic, nav } from '../ui.js?v=28';
import { plan } from '../session.js?v=28';
import { bossWords, bossOpen } from '../boss.js?v=28';
import { C } from '../constants.js?v=28';
import { status } from '../scheduler.js?v=28';
import { streak } from '../streak.js?v=28';
import { weekday } from '../days.js?v=28';
import { titleAt, titleName } from '../xp.js?v=28';
import { scene, AREAS } from '../map.js?v=28';
import { epicState, riddle, isRound } from '../epic.js?v=28';
import { choices } from '../village.js?v=28';
import { backupDue } from '../store.js?v=28';
import { exportSave } from './stats.js?v=28';
import { openTab } from './bank.js?v=28';
import { unlock } from '../audio.js?v=28';
import { shownLevel, nextText, quillName, quillHtml, pauseOffscreen } from '../quill.js?v=28';

export function counts(state, data) {
  const c = { mastered: 0, learning: 0, known: 0, new: 0 };
  data.words.forEach(w => { c[status(state.words[w.w])]++; });
  return c;
}
export function render(ctx) {
  const { state, data, today } = ctx, p = plan(state, data, today, () => 0.5), c = counts(state, data);
  const n = streak(state, today), q = shownLevel(state, n), mon = today - weekday(today), s = scene(state, data, today), cur = s.vs.cur, a = s.vs.area(cur);
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => {
    const d = mon + i, done = !!(state.days[d] && state.days[d].sessions), isToday = d === today;
    return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="font-size:12px;line-height:14px;font-weight:700" class="muted">${l}</div>
      <div role="img" aria-label="${done ? 'Done' : isToday ? 'Today, not done yet' : d < today ? 'Missed' : 'Coming up'}" style="width:36px;height:36px;border:2px ${isToday && !done ? 'dashed' : 'solid'} var(--ink);border-radius:14px;background:${done ? 'var(--blue)' : 'transparent'};color:var(--paper);display:flex;align-items:center;justify-content:center">${done ? ic('check', 18) : ''}</div></div>`;
  }).join('');
  const t = titleAt(state.xp), left = a.left, pick = choices(state).length;
  const where = s.vs.done >= data.areas.length ? 'All 20 areas complete' : pick ? `Area ${s.vs.done} of 20 complete · choose the next` : `Area ${s.vs.done + 1} of 20 · ${left} word${left === 1 ? '' : 's'} to lift the fog`;
  return `<div class="scr tabbed scroll">
    <div class="between" style="align-items:center"><h1 style="font-size:26px;line-height:32px;font-weight:800">Today</h1>${data.stub ? '<span class="chip" style="background:var(--wrong);color:var(--paper)">Stub word data</span>' : ''}</div>
    <div class="card" style="flex-grow:1;padding:20px;display:flex;flex-direction:column;justify-content:center;gap:18px">
      <div class="lbl">Today's session</div>
      <div class="row" style="gap:18px">
        <div style="flex-shrink:0;padding:2px 18px;border:2px solid var(--ink);border-radius:14px;background:var(--blue);color:var(--paper);font-size:68px;line-height:76px;font-weight:800;transform:rotate(-2deg)">${p.counts.due + p.counts.fresh}</div>
        <div style="display:flex;flex-direction:column;gap:4px"><div style="font-size:24px;line-height:28px;font-weight:800">words due</div>
        <div style="font-size:15px;line-height:20px;font-weight:600" class="muted">${p.counts.due} to review · ${p.capped ? 'New words done for today' : p.counts.fresh + ' new'}</div></div>
      </div>
      <div class="pb4"><button class="btn huge blue" data-act="start" style="height:72px;font-size:24px">${ic('bolt', 24)}Start</button></div>
    </div>
    ${epicCard(state, data.areas.findIndex((g, a) => epicState(state, data, a, today) === 'ready'), today)}
    ${bossOpen(state, today) ? bossCard(bossWords(state, data, today).length) : ''}
    <div class="grid2" style="gap:10px">
      <button class="card" data-act="bank" data-t="mastered" style="padding:10px 14px;display:flex;align-items:baseline;gap:8px"><span style="font-size:30px;line-height:34px;font-weight:800">${c.mastered}</span><span style="font-size:14px;line-height:18px;font-weight:700" class="muted">mastered</span></button>
      <button class="card" data-act="bank" data-t="learning" style="padding:10px 14px;display:flex;align-items:baseline;gap:8px"><span style="font-size:30px;line-height:34px;font-weight:800">${c.learning}</span><span style="font-size:14px;line-height:18px;font-weight:700" class="muted">learning</span></button>
    </div>
    <div class="card" style="padding:12px 14px 14px;display:flex;flex-direction:column;gap:10px">
      <div class="row" style="gap:10px"><button data-act="quill" aria-label="Streak quill${q ? ', level ' + q + ' of 100' : ''}" style="flex-shrink:0;border:0;background:none;padding:0;border-radius:10px">${quillHtml(q, true)}</button>
        <div class="grow" style="display:flex;flex-direction:column"><div style="font-size:17px;line-height:22px;font-weight:800">${n ? n + '-day streak' : 'No streak yet'}</div><div class="muted" style="font-size:13px;line-height:17px;font-weight:600">${esc(nextText(q, n))}</div></div>
        ${state.freezes ? `<span class="muted" style="display:flex;align-items:center;gap:4px;font-size:14px;font-weight:800" aria-label="${state.freezes} streak freeze">${ic('freeze', 18)}${state.freezes}</span>` : ''}</div>
      <div style="display:flex;justify-content:space-between">${days}</div>
    </div>
    ${ctx.update ? `<div class="card pad row"><div class="grow" style="font-size:17px;line-height:22px;font-weight:800">New version ready</div><button class="btn mid blue" data-act="update" style="padding:0 14px">Update</button></div>` : ''}
    ${backupDue(state, today) ? `<div class="card pad row"><div class="grow" style="font-size:17px;line-height:22px;font-weight:800">Back up your progress</div><button class="btn mid" data-act="export" style="padding:0 14px">${ic('down')}Export</button></div>` : ''}
    <div class="pb4"><button class="btn" data-act="${pick ? 'choose' : 'tab'}" data-to="town" style="width:100%;padding:10px 14px;justify-content:flex-start;gap:14px;text-align:left">
      <span style="flex-shrink:0;width:96px;height:80px;border:2px solid var(--ink);border-radius:14px;overflow:hidden;display:block"><img src="${s.thumb}" alt="" width="92" height="76" style="display:block"></span>
      <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:4px;align-items:flex-start">
        <span style="font-size:17px;line-height:22px;font-weight:800">Word Town</span>
        <span style="font-size:13px;line-height:18px;font-weight:700" class="muted">${esc(where)}</span>
        <span class="chip">Title · ${esc(titleName(t))}</span></span></button></div>
  </div>${nav('home')}${ui.quill ? quillSheet(state, q, n) : ''}`;
}
const epicCard = (state, a, today) => a < 0 ? '' : `<div class="card pad row"><div class="grow" style="display:flex;flex-direction:column;gap:2px"><div style="font-size:17px;line-height:22px;font-weight:800">Mystery plot · ${esc(AREAS[a].name)}</div>
      <div class="muted" style="font-size:13px;line-height:17px;font-weight:600">“${esc(riddle(state, a, today))}”</div></div>${isRound(a) ? `<button class="btn mid blue" data-act="epic" data-a="${a}" style="padding:0 14px">Try</button>` : ''}</div>`;
const bossCard = n => n ? `<div class="card pad row"><div class="grow" style="display:flex;flex-direction:column;gap:2px"><div style="font-size:17px;line-height:22px;font-weight:800">Weekly boss · ${n} tough words</div>
      <div class="muted" style="font-size:13px;line-height:17px;font-weight:600">Win: +${C.BOSS.xp} XP</div></div><button class="btn mid" data-act="boss" style="padding:0 14px;background:var(--wrong);color:var(--paper)">Fight</button></div>`
  : `<div class="card pad" style="display:flex;flex-direction:column;gap:2px"><div style="font-size:17px;line-height:22px;font-weight:800">Weekly boss · resting</div>
      <div class="muted" style="font-size:13px;line-height:17px;font-weight:600">Wakes at ${C.BOSS.min} missed or learning words</div></div>`;
const quillSheet = (state, q, n) => `<div class="qwrap" data-act="qclose"><div class="sheet" role="dialog" aria-modal="true" aria-label="Streak quill">
    <div class="qbox" style="width:min(240px,64vw);align-self:center">${quillHtml(q)}</div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center">
      <div style="font-size:24px;line-height:30px;font-weight:800">${q ? esc(quillName(q)) : 'No streak yet'}</div>
      <div class="lbl s">Level ${q} of 100</div>
      <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">${esc(nextText(q, n))}</div>
      ${state.quillBest > q ? `<div class="muted" style="font-size:13px;line-height:18px;font-weight:600">Best: Level ${state.quillBest}</div>` : ''}</div>
    <div class="pb4"><button class="btn big">Close</button></div></div></div>`;
export function mount(ctx, app) { pauseOffscreen(app); if (ui.quill) app.querySelector('.qwrap .btn').focus(); }
const ui = { quill: false };
const choose = ctx => ctx.go('unlock', { n: ctx.state.areasDone });
// new words come from the chosen area, so a waiting pick comes before the session
export const act = { choose, quill: ctx => { ui.quill = true; ctx.render(); }, qclose: ctx => { ui.quill = false; ctx.render(); }, start: ctx => { unlock(); if (choices(ctx.state).length) choose(ctx); else ctx.startSession(); }, boss: ctx => { unlock(); ctx.startSession(true); }, epic: (ctx, d) => { unlock(); ctx.startSession(false, null, +d.a); }, bank: (ctx, d) => { openTab(d.t); ctx.go('bank'); }, export: async ctx => { await exportSave(ctx); ctx.render(); } };
