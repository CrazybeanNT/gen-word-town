import { esc, ic, bar, hear, sheet, fit, autoBtn } from '../ui.js';
import { buildQuestion, answerItem, finish, checkTyped, norm } from '../session.js';
import { Grade } from '../scheduler.js';
import { prefetch, play, stop } from '../audio.js';
const WAVE = '<svg width="36" height="22" viewBox="0 0 32 20" fill="none" stroke="#17153B" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7c4-4 8 4 12 0s8-4 12 0M4 15c4-4 8 4 12 0s8-4 12 0"></path></svg>';
function item(ctx) {
  const run = ctx.run, it = run.items[run.i];
  if (!it.q) {
    it.q = buildQuestion(it, ctx.data);
    it.phase = it.type === 'intro' ? 'intro' : 'ask';
    it.sel = {};
    if (ctx.data.byW[it.w]) prefetch(it.w);
  }
  return it;
}
const top = (run, right) => `<div class="top"><button class="btn sq" data-act="quit" aria-label="End session">${ic('x')}</button>${bar(run.i / run.items.length * 100)}${run.boss ? '<div class="chip" style="padding:4px 12px;font-size:15px;line-height:22px;background:var(--wrong);color:var(--paper)">Boss</div>' : ''}${right}</div>`;
const pts = run => `<div class="pts">${run.pts} pts</div>`;
const fb = (ctx, it, ok, title, soft) => it.type === 'realfake' && !it.real ? sheet({ ok, title, fake: it.w }) :
  sheet({ ok, soft, title, word: ctx.data.byW[it.w], group: ctx.data.groupById[ctx.data.byW[it.w].group] });

export function render(ctx) {
  const run = ctx.run, it = item(ctx), w = ctx.data.byW[it.w];
  if (it.phase === 'intro') return intro(run, w, ctx.data.groupById[w.group], ctx.state.auto);
  if (it.type === 'intro' || it.type === 'quickfire' || it.type === 'realfake') return quick(ctx, run, it, w);
  if (it.type === 'pick') return pick(ctx, run, it, w);
  if (it.type === 'type') return typed(ctx, run, it, w);
  return gap(ctx, run, it, w);
}
function intro(run, w, g, auto) {
  return `<div class="scr">${top(run, pts(run))}
    <div class="lbl">New word</div>
    <div class="card" style="flex-grow:1;min-height:0;overflow-y:auto;padding:20px;display:flex;flex-direction:column;justify-content:center;gap:14px">
      <h1 class="stamp" style="align-self:flex-start;font-size:${fit(w.w, 36, 220)}px;line-height:1.25">${esc(w.w)}</h1>
      <div class="row" style="gap:8px"><div class="grow muted" style="font-size:14px;line-height:20px;font-weight:600">${esc(w.say)} · ${esc(w.pos)}</div>${hear(w.w, false, 'Hear ' + w.w)}${autoBtn(auto)}</div>
      <div style="font-size:22px;line-height:28px;font-weight:800">${esc(w.m)}</div>
      <div class="row"><div class="grow muted" style="font-size:16px;line-height:23px">“${esc(w.ex)}”</div>${hear(w.w, true, 'Hear the example')}</div>
      ${g ? `<div class="root"><div class="lbl">Root · ${esc(g.name)}</div><div>${esc(g.note)}</div></div>` : ''}
    </div>
    <div class="pb4"><button class="btn big blue" data-act="gotit">Got it</button></div></div>`;
}
function quick(ctx, run, it, w) {
  const q = it.q, rf = it.type === 'realfake', done = it.phase === 'done';
  const def = q.rel === 'def';
  const verdict = def ? (it.ok ? 'Correct' : 'Not quite') + (q.same ? ' · that’s the meaning' : ' · different meaning') : rf ? (it.ok ? (q.real ? 'Correct · it’s real' : 'Correct · made up') : (q.real ? 'Not quite · it’s real' : 'Not quite · made up'))
    : it.ok ? (q.same ? 'Correct · same meaning' : q.rel === 'ant' ? 'Correct · opposites' : 'Correct · different meanings')
      : (q.same ? 'Not quite · they match' : q.rel === 'ant' ? 'Not quite · opposites' : 'Not quite · different meanings');
  const big = done ? 24 : 32, stampPad = done ? '2px 12px' : '6px 16px';
  return `<div class="scr ${done ? 'g12 scroll' : 'g18'}">${top(run, pts(run))}
    <div style="display:flex;justify-content:center"><div class="chip" style="padding:4px 14px;font-size:15px;line-height:22px;${run.combo ? '' : 'background:var(--paper);color:var(--muted)'}">Combo × ${run.combo}</div></div>
    <div class="card" style="flex-grow:1;min-height:0;padding:${done ? '14px' : '24px'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${done ? 8 : 20}px;text-align:center">
      <div class="lbl">${rf ? 'Real word?' : def ? 'Means this?' : 'Same meaning?'}</div>
      <div style="display:flex;flex-direction:column;gap:${done ? 4 : 10}px;align-items:center"><h1 class="stamp" style="font-size:${fit(it.w, big, 260)}px;line-height:1.25;padding:${stampPad}">${esc(it.w)}</h1>${!done && !rf ? `<div class="row" style="gap:8px">${hear(it.w, false, 'Hear ' + it.w)}${autoBtn(ctx.state.auto)}</div>` : ''}${done && !rf ? `<div class="muted" style="font-size:14px;line-height:19px">${esc(w.m)}</div>` : ''}</div>
      ${rf ? '' : `${WAVE}<div style="display:flex;flex-direction:column;gap:${done ? 4 : 10}px;align-items:center"><div class="stamp y" style="${def ? (done ? 'font-size:16px;line-height:22px;padding:4px 12px' : 'font-size:20px;line-height:28px;padding:8px 14px') : 'font-size:' + fit(q.b, big, 260) + 'px;line-height:1.25;padding:' + stampPad}">${esc(q.b)}</div>${done && !def ? `<div class="muted" style="font-size:14px;line-height:19px">${esc(q.bm)}</div>` : ''}</div>`}
    </div>
    ${done ? fb(ctx, it, it.ok, verdict) : `<div class="grid2 pb4"><button class="btn huge" data-act="yn" data-v="0">No</button><button class="btn huge blue" data-act="yn" data-v="1">Yes</button></div>`}
  </div>`;
}
function pick(ctx, run, it, w) {
  const done = it.phase === 'done', tiles = it.q.tiles;
  const total = tiles.filter(t => t.ok).length, right = tiles.filter(t => t.ok && it.sel[t.w]).length, wrong = tiles.filter(t => !t.ok && it.sel[t.w]).length;
  const any = Object.values(it.sel).some(Boolean), perfect = right === total && !wrong;
  const html = tiles.map((t, i) => {
    const on = !!it.sel[t.w];
    let cls = on && !done ? 'sel' : '', tag = '';
    if (done) { if (t.ok && on) { cls = 'good'; tag = 'Got it'; } else if (t.ok) { cls = 'miss'; tag = 'Missed'; } else if (on) { cls = 'bad'; tag = 'Wrong'; } else return ''; }
    return `<button class="tile ${cls}${on || done ? ' flat' : ''}" data-act="tile" data-i="${i}" aria-pressed="${on}"><span class="w">${esc(t.w)}${tag ? `<span class="tag">${tag}</span>` : ''}</span>${done ? `<span class="m">${esc(t.m)}</span>` : ''}</button>`;
  }).join('');
  return `<div class="scr${done ? ' g12 scroll' : ''}">${top(run, `<div class="pts">${ic('flame')}${run.combo}</div>`)}
    <div class="head"><div style="font-size:15px;line-height:20px;font-weight:600" class="muted">Tap every word that means</div>
      <h1 class="stamp" style="font-size:${fit(w.w, done ? 26 : 38, 250)}px;line-height:1.2">${esc(w.w)}</h1>
      ${done ? '' : `<div class="row" style="gap:8px;align-self:stretch"><div class="grow muted" style="font-size:14px;line-height:20px;font-weight:600">${esc(w.say)}</div>${hear(w.w, false, 'Hear ' + w.w)}${autoBtn(ctx.state.auto)}</div>`}</div>
    <div class="grid2">${html}</div>
    ${done ? fb(ctx, it, perfect, perfect ? `Perfect · all ${total} found` : `${right} of ${total} found` + (wrong ? ` · ${wrong} wrong` : ''))
      : `<div class="pb4" style="margin-top:auto"><button class="btn big${any ? ' blue' : ''}" data-act="check"${any ? '' : ' disabled'}>Check</button></div>`}
  </div>`;
}
function gap(ctx, run, it, w) {
  const done = it.phase === 'done', q = it.q;
  const blank = `<span style="display:inline-block;min-width:116px;padding:0 10px;border:2px ${done ? 'solid' : 'dashed'} var(--ink);border-radius:14px;background:${!done ? 'var(--g)' : it.ok ? 'var(--right)' : 'var(--wrong)'};color:${done ? 'var(--paper)' : 'var(--ink)'};line-height:30px;font-weight:800;text-align:center;transform:rotate(${done ? '-2deg' : '0deg'})">${done ? esc(it.pick) : '&nbsp;'}</span>`;
  const opts = q.opts.map((o, i) => {
    if (done && !o.ok && o.w !== it.pick) return '';
    const cls = done && o.ok ? 'good' : done && o.w === it.pick ? 'bad' : '';
    return `<button class="tile ${cls}${done ? ' flat' : ''}" data-act="opt" data-i="${i}"><span class="w">${esc(o.w)}</span>${done ? `<span class="m">${esc(o.m)}</span>` : ''}</button>`;
  }).join('');
  return `<div class="scr${done ? ' g12 scroll' : ''}">${top(run, `<div class="chip" style="padding:4px 12px;font-size:15px;line-height:22px">Level ${w.lvl}</div>`)}
    <div style="font-size:15px;line-height:20px;font-weight:600" class="muted">Which word fits?</div>
    <div class="card" style="padding:${done ? '12px 14px' : '20px'}"><p style="font-size:${done ? '18px;line-height:34px' : '22px;line-height:38px'};font-weight:600">${esc(q.before)}${blank}${esc(q.after)}</p></div>
    <div class="grid2">${opts}</div>
    ${done ? fb(ctx, it, it.ok, it.ok ? 'Correct' : 'Not quite · it’s ' + w.w) : ''}
  </div>`;
}
const TYPED = { right: 'Correct', typo: 'Correct · it’s spelt ', close: 'Close · we wanted ', wrong: 'Not quite · it’s ' };
function typed(ctx, run, it, w) {
  const done = it.phase === 'done', q = it.q, res = it.res, good = res === 'right' || res === 'typo', any = !!(it.typed || '').trim();
  const shown = done ? (good ? w.w : it.typed) : it.typed || '';
  const blank = `<span id="tblank" style="display:inline-block;min-width:116px;padding:0 10px;border:2px ${done ? 'solid' : 'dashed'} var(--ink);border-radius:14px;background:${!done ? 'var(--g)' : good ? 'var(--right)' : res === 'close' ? 'var(--blue)' : 'var(--wrong)'};color:${done ? 'var(--paper)' : 'var(--ink)'};line-height:30px;font-weight:800;text-align:center;overflow-wrap:anywhere;transform:rotate(${done ? '-2deg' : '0deg'})">${esc(shown) || '&nbsp;'}</span>`;
  return `<div class="scr g12${done ? ' scroll' : ' typeq'}">${top(run, `<div class="chip" style="padding:4px 12px;font-size:15px;line-height:22px">Level ${w.lvl}</div>`)}
    <div style="font-size:15px;line-height:20px;font-weight:600;flex-shrink:0" class="muted">Finish the sentence</div>
    <div class="card" style="flex:0 1 auto;min-height:0;overflow-y:auto;padding:${done ? '12px 14px' : '16px'}"><p style="font-size:${done ? '18px;line-height:34px' : '20px;line-height:36px'};font-weight:600">${esc(q.before)}${blank}${esc(q.after)}</p>
      ${done ? '' : `<div class="muted" style="margin-top:6px;font-size:14px;line-height:19px;font-weight:600">${esc(w.m)} · starts with “${esc(w.w[0])}”, ${norm(w.w).length} letters</div>`}</div>
    ${done ? fb(ctx, it, good, TYPED[res] + (res === 'right' ? '' : w.w), res === 'close')
      : `<div class="row pb4" style="gap:10px"><input class="typein" data-in="type" type="text" value="${esc(it.typed || '')}" aria-label="Missing word" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">
        <button class="btn${any ? ' blue' : ''}" data-act="typed" style="flex-shrink:0;height:56px;padding:0 18px;font-size:18px"${any ? '' : ' disabled'}>Check</button></div>`}
  </div>`;
}
// iOS keeps the layout viewport full height under the keyboard: size the app to what is visible instead
const vv = globalThis.visualViewport;
function fitViewport() {
  const app = document.getElementById('app'), on = !!document.querySelector('.typeq');
  app.style.height = on ? vv.height + 'px' : '';
  app.style.transform = on && vv.offsetTop ? `translateY(${vv.offsetTop}px)` : '';
}
if (vv) { vv.addEventListener('resize', fitViewport); vv.addEventListener('scroll', fitViewport); }
export function input(ctx, e) {
  if (e.target.dataset.in !== 'type') return;
  const it = item(ctx), v = e.target.value;
  it.typed = v;
  document.getElementById('tblank').textContent = v || '\u00a0';
  const b = document.querySelector('[data-act="typed"]');
  b.disabled = !v.trim(); b.classList.toggle('blue', !b.disabled);
}
function answer(ctx, it, ok, g) {
  it.ok = ok; it.phase = 'done';
  answerItem(ctx.run, ctx.state, ok, g);
  ctx.save(); ctx.render();
}
// Autoplay once per screen; never on Fill the gap or Finish the sentence (gives the answer away) or Real-or-fake (a fake has no clip, so the voice would tell)
export function mount(ctx, app) {
  const run = ctx.run, it = run.items[run.i], key = run.i + it.phase;
  if (vv) fitViewport();
  const box = app.querySelector('.typein');
  if (box) { box.focus(); box.addEventListener('keydown', e => { if (e.key === 'Enter') act.typed(ctx); }); }
  if (run.heard === key) return;
  if (run.heardI !== run.i) { stop(); run.heardI = run.i; }
  run.heard = key;
  if (ctx.state.auto && (it.phase === 'intro' || (it.phase === 'ask' && it.type !== 'gap' && it.type !== 'type' && it.type !== 'realfake'))) play(it.w, false, it.w);
}
export function end(ctx) {
  stop();
  const run = ctx.run;
  ctx.run = null;
  if (!run.answers.length) { ctx.save(); return ctx.go('home'); }
  ctx.reward = finish(run, ctx.state, ctx.data, run.today);
  ctx.save();
  ctx.go(ctx.reward.boss ? 'bossEnd' : ctx.reward.quill ? 'quillUp' : 'titles');
}
export const act = {
  quit: end,
  gotit: ctx => { item(ctx).phase = 'ask'; ctx.render(); },
  yn: (ctx, d) => { const it = item(ctx); if (it.phase !== 'ask') return; const yes = d.v === '1'; answer(ctx, it, it.type === 'realfake' ? yes === it.q.real : yes === it.q.same); },
  tile: (ctx, d) => { const it = item(ctx); if (it.phase !== 'ask') return; const t = it.q.tiles[+d.i]; it.sel[t.w] = !it.sel[t.w]; ctx.render(); },
  check: ctx => {
    const it = item(ctx), t = it.q.tiles;
    const wrong = t.some(x => !x.ok && it.sel[x.w]), missed = t.some(x => x.ok && !it.sel[x.w]);
    answer(ctx, it, !wrong, wrong ? Grade.AGAIN : missed ? Grade.HARD : Grade.GOOD); // misses without wrong taps pass as Hard
  },
  typed: ctx => {
    const it = item(ctx);
    if (it.phase !== 'ask' || !(it.typed || '').trim()) return;
    it.res = checkTyped(it.typed, ctx.data.byW[it.w], ctx.data);
    answer(ctx, it, it.res === 'right' || it.res === 'typo', it.res === 'close' ? Grade.HARD : undefined);
  },
  opt: (ctx, d) => { const it = item(ctx); if (it.phase !== 'ask') return; const o = it.q.opts[+d.i]; it.pick = o.w; answer(ctx, it, o.ok); },
  next: ctx => { const run = ctx.run; run.i++; if (run.i >= run.items.length) end(ctx); else ctx.render(); }
};
