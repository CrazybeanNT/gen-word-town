import { esc, ic, bar, fit, hear, autoBtn } from '../ui.js';
import { play, stop, unlock } from '../audio.js';
import { createPlacement, nextItem, answer, result, applyResult } from '../placement.js';
import { C } from '../constants.js';
const WAVE = '<svg width="36" height="22" viewBox="0 0 32 20" fill="none" stroke="#17153B" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7c4-4 8 4 12 0s8-4 12 0M4 15c4-4 8 4 12 0s8-4 12 0"></path></svg>';
export const intro = {
  render: () => `<div class="scr">
    <div class="head" style="margin-top:auto"><div class="lbl">Word Town</div><h1 class="stamp" style="font-size:38px;line-height:46px">Find your level</h1></div>
    <div class="card" style="padding:20px;display:flex;flex-direction:column;gap:8px">
      <div style="font-size:22px;line-height:28px;font-weight:800">${C.PLACEMENT.items} quick questions</div>
      <div style="font-size:15px;line-height:21px;font-weight:600" class="muted">Yes or no · it gets harder as you get them right</div></div>
    <div class="grid2 pb4" style="margin-top:auto"><button class="btn huge" data-act="skip">Skip</button><button class="btn huge blue" data-act="go">Start</button></div></div>`,
  act: {
    go: ctx => { unlock(); ctx.place = { p: createPlacement() }; ctx.place.item = nextItem(ctx.place.p, ctx.data); ctx.go('place'); },
    skip: ctx => { ctx.state.placement = { level: 0, known: 0, skipped: true, day: ctx.today }; ctx.save(); ctx.go('home'); }
  }
};
export const test = {
  render(ctx) {
    const { p, item } = ctx.place, i = p.log.length, pair = item.kind === 'pair';
    return `<div class="scr g18">
      <div class="top"><button class="btn sq" data-act="stop" aria-label="Stop the test">${ic('x')}</button>${bar(i / C.PLACEMENT.items * 100)}<div class="pts">${i + 1} / ${C.PLACEMENT.items}</div></div>
      <div class="card" style="flex-grow:1;padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;text-align:center">
        <div class="lbl">${pair ? 'Same meaning?' : 'Real word?'}</div>
        <h1 class="stamp" style="font-size:${fit(item.w, 32, 260)}px;line-height:1.25;padding:6px 16px">${esc(item.w)}</h1>
        ${pair ? `<div class="row" style="gap:8px">${hear(item.w, false, 'Hear ' + item.w)}${autoBtn(ctx.state.auto)}</div>` : ''}
        ${pair ? `${WAVE}<div class="stamp y" style="font-size:${fit(item.b, 32, 260)}px;line-height:1.25;padding:6px 16px">${esc(item.b)}</div>` : ''}
      </div>
      <div class="grid2 pb4"><button class="btn huge" data-act="ans" data-v="0">No</button><button class="btn huge blue" data-act="ans" data-v="1">Yes</button></div></div>`;
  },
  // never on Real-or-fake: a fake has no clip, so the voice would tell
  mount(ctx) {
    const pl = ctx.place, i = pl.p.log.length;
    if (pl.heard === i) return;
    pl.heard = i; stop();
    if (ctx.state.auto && pl.item.kind === 'pair') play(pl.item.w, false, pl.item.w);
  },
  act: {
    ans: (ctx, d) => {
      const pl = ctx.place;
      answer(pl.p, pl.item, d.v === '1');
      pl.item = nextItem(pl.p, ctx.data);
      if (pl.item) return ctx.render();
      pl.res = result(pl.p, ctx.data, ctx.today);
      applyResult(ctx.state, ctx.data, pl.res, ctx.today); ctx.save();
      ctx.go('placeDone');
    },
    stop: ctx => { ctx.place = null; ctx.go('placeIntro'); }
  }
};
export const done = {
  render(ctx) {
    const r = ctx.place.res;
    return `<div class="scr">
      <div class="head" style="margin-top:auto"><div class="lbl">Your level</div><h1 class="stamp" style="font-size:38px;line-height:46px">Level ${r.level} of 5</h1></div>
      <div class="card" style="padding:20px;display:flex;flex-direction:column;gap:8px">
        <div style="font-size:22px;line-height:28px;font-weight:800">${r.known.length} words marked known</div>
        <div style="font-size:15px;line-height:21px;font-weight:600" class="muted">${r.known.length ? 'Each gets one check as its area opens · passing builds the village' : 'Everything starts fresh'}</div></div>
      <div class="pb4" style="margin-top:auto"><button class="btn huge blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { cont: ctx => { ctx.place = null; ctx.go('home'); } }
};
