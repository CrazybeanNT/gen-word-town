import { esc, ic } from '../ui.js?v=56';
import { rootParts } from '../seals.js?v=56';
import { isOpen } from '../village.js?v=56';
import { streak } from '../streak.js?v=56';
import { quillLevel, quillName, quillHtml, pauseOffscreen } from '../quill.js?v=56';
export const sealHtml = (g, size) => {
  const parts = rootParts(g.name).root.split(' · '), long = Math.max(...parts.join(' ').split(' ').map(x => x.length));
  const px = Math.floor(Math.min(size / 4, size * 0.66 / (long * 0.62))); // one root a line, the longest word fits the circle
  return `<div class="seal" style="width:${size}px;height:${size}px"><span style="width:${Math.round(size * 0.74)}px;font-size:${px}px;line-height:1.1">${parts.map(esc).join('<br>')}</span></div>`;
};
// pic: an optional picture line in groups.json
// open: its area is; until then the picture line would give the building away
export const sealText = (g, open) => { const { meaning } = rootParts(g.name); return `${meaning ? `<div style="font-size:15px;line-height:19px;font-weight:800">${esc(meaning)}</div>` : `<div class="muted" style="font-size:13px;line-height:17px;font-weight:600">${esc(g.note)}</div>`}${g.pic && open ? `<div class="muted" style="font-size:13px;line-height:17px;font-weight:600">${esc(g.pic)}</div>` : ''}`; };
export function render(ctx) {
  const { state, data, today } = ctx, got = data.groups.filter(g => state.seals[g.id]).length;
  const best = Math.max(+state.quillBest || 0, quillLevel(streak(state, today))); // only levels already reached: nothing ahead is shown
  const quills = Array.from({ length: best }, (_, i) => best - i).map(L => `<div class="card" style="padding:8px;display:flex;flex-direction:column;gap:6px;text-align:center"><div class="qbox">${quillHtml(L)}</div><div style="font-size:12px;line-height:15px;font-weight:800">Level ${L}</div><div class="muted" style="font-size:12px;line-height:15px;font-weight:600">${esc(quillName(L))}</div></div>`).join('');
  const cards = data.groups.map(g => state.seals[g.id]
    ? `<div class="card" style="padding:12px 10px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">${sealHtml(g, 96)}${sealText(g, isOpen(state, data, g.id))}</div>`
    : `<div class="card" role="img" aria-label="Seal not earned yet" style="padding:12px 10px;display:flex;align-items:center;justify-content:center;border-style:dashed;background:transparent;min-height:150px"><div class="seal off" style="width:96px;height:96px"><span style="font-size:30px">?</span></div></div>`).join('');
  return `<div class="scr g14 scroll">
    <div class="row"><button class="btn sq" data-act="back" aria-label="Back">${ic('back')}</button><h1 class="grow" style="font-size:26px;line-height:32px;font-weight:800">Collection</h1></div>
    <div class="row"><h2 class="grow" style="font-size:20px;line-height:26px;font-weight:800">Streak quills</h2><span class="chip">${best} of 100</span></div>
    ${best ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${quills}</div>` : '<div class="muted" style="font-size:15px;line-height:20px;font-weight:600">Keep a streak going to earn your first quill.</div>'}
    <div class="row"><h2 class="grow" style="font-size:20px;line-height:26px;font-weight:800">Root seals</h2><span class="chip">${got} of ${data.groups.length}</span></div>
    <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">Master every word in a root family to win its seal.</div>
    <div class="grid2 pb4" style="gap:10px">${cards}</div></div>`;
}
export function mount(ctx, app) { pauseOffscreen(app); }
export const act = { back: ctx => ctx.go('stats') };
