import { esc, ic, bar, hear, sheet, fit, autoBtn, WAVE } from '../ui.js?v=92';
import { buildQuestion, answerItem, finish } from '../session.js?v=92';
import { vary } from '../fx.js?v=92';
import { settle } from '../epic.js?v=92';
import { Grade } from '../scheduler.js?v=92';
import { prefetch, play, stop } from '../audio.js?v=92';
import { familyLandmarkPicture } from '../art.js?v=92';
import { buildingInfo, isOpen } from '../village.js?v=92';
import { bname } from '../map.js?v=92';
import { rootParts } from '../seals.js?v=92';
import { C } from '../constants.js?v=92';
import { canSave, pair, saveRunOf, endGame, usual } from '../gear.js?v=92';
import { BET_ROW, answerNote, stoneCard, stair } from './gear.js?v=92';
import { play as sound } from '../sfx.js?v=92';
const chipFirst = q => C.ROOT_CHIP !== 'after' || !q.clue; // a question saved before clues always shows its root
const cheers = new WeakMap(), cheer = it => { if (!cheers.has(it)) cheers.set(it, vary('yay', 4)); return cheers.get(it); }; // one celebration an answer, on the tile and on the card
const fetched = new WeakSet(); // runs whose audio is loading; a run restored after a reload is a new object, so it loads again
const wearing = (run, id) => (run.gear || []).some(w => w.id === id);
function item(ctx) {
  const run = ctx.run, it = run.items[run.i];
  if (!it.phase) { // a challenge round can bring its own question
    it.q = it.q || buildQuestion(it, ctx.data, Math.random, ctx.state.words);
    it.phase = it.type === 'intro' ? 'intro' : 'ask';
    it.sel = {};
    if (wearing(run, 'h4') && !run.uncalled && (run.calls || 0) < 5 && !it.retry && !it.free && ['gap', 'root', 'listen', 'pick'].includes(it.type)) it.cover = 1; // the choices wait until they are asked for
  }
  // load the whole session's audio up front: a clip that loads after the tap's grace period is blocked on iOS
  if (!fetched.has(run)) { fetched.add(run); run.items.forEach(x => { if (ctx.data.byW[x.w]) prefetch(x.w); }); }
  return it;
}
// how far the round is; with the right boots on, as stairs, or as a race against the usual score
function track(run) {
  const n = run.items.length, pct = run.i / n * 100, body = wearing(run, 'b7') ? stair(pct) : bar(pct); if (run.usual == null) return body;
  const at = (x, c) => `<i class="${c}" style="left:${Math.min(100, x)}%"></i>`;
  return `<div class="race">${body}${at(run.usual * pct, 'ghost')}${at(run.answers.slice(0, run.i).filter((a, i) => a.ok && !run.items[i].retry).length / n * 100, 'me')}</div>`;
}
const top = (run, right) => `<div class="top"><button class="btn sq" data-act="quit" aria-label="End session">${ic('x')}</button>${track(run)}${run.game || (run.items[run.i] || {}).fin ? `<div class="chip" style="padding:4px 12px;font-size:15px;line-height:22px;background:var(--blue);color:var(--paper)">${run.game ? (run.game === 't3' ? 'Champion' : 'Rally') : 'Finale'}</div>` : run.boss ? '<div class="chip" style="padding:4px 12px;font-size:15px;line-height:22px;background:var(--wrong);color:var(--paper)">Boss</div>' : run.repair ? '<div class="chip" style="padding:4px 12px;font-size:15px;line-height:22px">Repair</div>' : run.epic != null ? '<div class="chip" style="padding:4px 12px;font-size:15px;line-height:22px;background:var(--blue);color:var(--paper)">Epic</div>' : ''}${right}</div>${BET_ROW(run)}`;
const pts = run => `<div class="pts">${run.pts} pts</div>`;
const fb = (ctx, it, ok, title) => it.type === 'realfake' && !it.real ? sheet({ ok, title, fake: it.w }) :
  sheet({ ok, title, word: ctx.data.byW[it.w], group: ctx.data.groupById[ctx.data.byW[it.w].group], note: bldNote(ctx, it) + answerNote(ctx, it), yay: ok && !it.pick, cheer: ok ? cheer(it) : 0,
    ...(it.type === 'root' && it.q.clue && chipFirst(it.q) ? { chip: '' } : {}) }); // that question already showed the root
function bldNote(ctx, it) {
  const { data } = ctx, g = data.byW[it.w].group;
  if (!it.bld || !isOpen(ctx.state, data, g)) return ''; // a building still in the fog stays a secret
  const b = buildingInfo(ctx.state, data, g, ctx.run.today), a = data.areaOf[g], bn = bname(data, a, data.areas[a].indexOf(g), (ctx.state.gear.st.t8 || {}).names);
  const t = { crack: `Your ${bn} cracked`, mend: b.worn ? `A crack in your ${bn} is mended · ${b.worn} left` : `Your ${bn} is mended` }[it.bld]; // other broken words keep it damaged
  return `<div class="bld ${it.bld}">${familyLandmarkPicture(g, { lv: b.level, worn: b.worn, vb: '70 4 160 124' })}<div>${esc(t)}</div></div>`;
}

export function render(ctx) {
  const run = ctx.run, it = item(ctx), w = ctx.data.byW[it.w];
  if (it.two) return `<div class="scr scroll">${top(run, pts(run))}${stoneCard(it)}</div>`;
  if (it.phase === 'intro') return intro(run, w, ctx.data.groupById[w.group], ctx.state.auto, isOpen(ctx.state, ctx.data, w.group) && buildingInfo(ctx.state, ctx.data, w.group, run.today).level > 0);
  if (it.type === 'intro' || it.type === 'quickfire' || it.type === 'realfake') return quick(ctx, run, it, w);
  if (it.type === 'pick') return pick(ctx, run, it, w);
  return choose(ctx, run, it, w);
}
function intro(run, w, g, auto, begun) { // begun: the family's building has started; until then nothing shows what it will be
  const { root, meaning: mean } = g ? rootParts(g.name) : {};
  return `<div class="scr">${top(run, pts(run))}
    <div class="lbl">New word</div>
    <div class="card" style="flex-grow:1;min-height:0;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px">
      ${g && begun ? familyLandmarkPicture(g.id) : ''}
      <h1 class="stamp" style="align-self:flex-start;font-size:${fit(w.w, 34, 220)}px;line-height:1.25${g && begun ? ';margin:-30px 0 0 8px' : ''}">${esc(w.w)}</h1>
      <div style="font-size:24px;line-height:30px;font-weight:800">${esc(w.m)}</div>
      <div class="row" style="gap:8px"><div class="grow muted" style="font-size:14px;line-height:20px;font-weight:600">${esc(w.say)} · ${esc(w.pos)}</div>${hear(w.w, false, 'Hear ' + w.w)}${autoBtn(auto)}</div>
      <div class="row"><div class="grow muted" style="font-size:16px;line-height:23px">“${esc(w.ex)}”</div>${hear(w.w, true, 'Hear the example')}</div>
      ${g ? `<div style="margin-top:auto;border-top:2px dashed #D8D0B8;padding-top:12px">
        <div style="font-size:15px;line-height:21px;font-weight:700"><b style="font-size:17px;font-weight:800">${esc(root)}</b>${mean ? ' · ' + esc(mean) : ''}</div>
        ${g.pic && begun ? `<div class="muted" style="font-size:15px;line-height:21px;font-weight:600">${esc(g.pic)}</div>` : ''}
      </div>` : ''}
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
const HIDDEN = n => '<div class="tile flat" role="img" aria-label="Covered"><span class="w" style="justify-content:center">?</span></div>'.repeat(n), CALL = '<div class="grid2 pb4" style="margin-top:auto"><button class="btn big" data-act="uncover" data-v="0">Show me</button><button class="btn big blue" data-act="uncover" data-v="1">I know it</button></div>';
function pick(ctx, run, it, w) {
  const done = it.phase === 'done', tiles = it.q.tiles;
  const total = tiles.filter(t => t.ok).length, right = tiles.filter(t => t.ok && it.sel[t.w]).length, wrong = tiles.filter(t => !t.ok && it.sel[t.w]).length;
  const any = Object.values(it.sel).some(Boolean), perfect = right === total && !wrong;
  const html = it.cover ? HIDDEN(4) : tiles.map((t, i) => {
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
      : it.cover ? CALL : `<div class="pb4" style="margin-top:auto"><button class="btn big${any ? ' blue' : ''}" data-act="check"${any ? '' : ' disabled'}>Check</button></div>`}
  </div>`;
}
function choose(ctx, run, it, w) {
  const done = it.phase === 'done', q = it.q, listen = it.type === 'listen', root = it.type === 'root';
  const blank = `<span style="display:inline-block;min-width:116px;padding:0 10px;border:2px ${done ? 'solid' : 'dashed'} var(--ink);border-radius:14px;background:${!done ? 'var(--g)' : it.ok ? 'var(--right)' : 'var(--wrong)'};color:${done ? 'var(--paper)' : 'var(--ink)'};line-height:30px;font-weight:800;text-align:center;transform:rotate(${done ? '-2deg' : '0deg'})">${done ? esc(it.pick) : '&nbsp;'}</span>`;
  const opts = it.cover ? HIDDEN(q.opts.length) : q.opts.map((o, i) => {
    if (done && !o.ok && o.w !== it.pick) return '';
    const cls = done && o.ok ? (it.ok ? 'good yay y' + cheer(it) : 'good') : done && o.w === it.pick ? 'bad' : '';
    return `<button class="tile ${cls}${done ? ' flat' : ''}" data-act="opt" data-i="${i}"><span class="w">${esc(listen && !done ? o.m : o.w)}</span>${done ? `<span class="m">${esc(o.m)}</span>` : ''}</button>`;
  }).join('');
  return `<div class="scr${done ? ' g12 scroll' : ''}">${top(run, `<div class="chip" style="padding:4px 12px;font-size:15px;line-height:22px">Level ${w.lvl}</div>`)}
    <div style="font-size:15px;line-height:20px;font-weight:600" class="muted">${listen ? 'What does this word mean?' : root ? (q.clue ? 'Which word fits this clue?' : 'Which word comes from') : q.back ? 'Which word means this?' : 'Which word fits?'}</div>
    ${listen ? `<div class="card" style="padding:${done ? '12px 14px' : '20px'};display:flex;align-items:center;justify-content:center;gap:12px">${done ? `<h1 class="stamp" style="font-size:${fit(w.w, 26, 250)}px;line-height:1.2">${esc(w.w)}</h1>`
      : `<button class="btn big blue" data-act="hear" data-w="${esc(w.w)}" style="width:auto;flex-grow:1">${ic('sound', 28)}Play</button>${autoBtn(ctx.state.auto)}`}</div>`
    : root ? `<div class="card" style="padding:${done ? '10px 14px' : '20px'};display:flex;flex-direction:column;align-items:flex-start;gap:${done ? 4 : 12}px">${chipFirst(q) ? `<div class="row" style="gap:12px;flex-wrap:wrap"><h1 class="stamp" style="font-size:${fit(q.root, done ? 22 : 34, 200)}px;line-height:${done ? 1.2 : 1.25}">${esc(q.root)}</h1>${q.meaning ? `<div style="font-size:18px;line-height:24px;font-weight:700">${esc(q.meaning)}</div>` : ''}</div>` : ''}${q.clue ? `<div style="font-size:${done ? '14px;line-height:18px' : '18px;line-height:25px'};font-weight:600">${esc(q.clue)}</div>` : ''}</div>`
    : `<div class="card" style="padding:${done ? '12px 14px' : '20px'}"><p style="font-size:${done ? '18px;line-height:34px' : '22px;line-height:38px'};font-weight:600">${esc(q.before)}${q.back ? '' : blank}${esc(q.after)}</p></div>`}
    <div class="${listen ? 'g12' : 'grid2'}"${listen ? ' style="display:flex;flex-direction:column"' : ''}>${opts}</div>
    ${done ? fb(ctx, it, it.ok, it.ok ? 'Correct' : 'Not quite · it’s ' + w.w) : it.cover ? CALL : ''}
  </div>`;
}
function answer(ctx, it, ok, g) {
  it.ok = ok; it.phase = 'done';
  answerItem(ctx.run, ctx.state, ok, g);
  if (it.call) { if (ok) ctx.run.calls = (ctx.run.calls || 0) + 1; else ctx.run.uncalled = 1; }
  ctx.save(); ctx.render();
}
// What autoplay says on a screen. Asking Fill the gap or Root would give the answer away, and asking Real-or-fake would
// tell a fake by its synthetic voice, so those two speak only once answered (and a fake never does).
export function autoClips(it) {
  if (it.phase === 'intro') return ['word', 'ex'];
  if (it.type === 'realfake') return it.phase === 'done' && it.q.real ? ['word'] : [];
  if (it.type === 'gap' || it.type === 'root') return it.phase === 'done' ? ['word'] : [];
  return ['word'];
}
export function mount(ctx) {
  const run = ctx.run, it = run.items[run.i], key = run.i + it.phase;
  if (run.heard === key) return;
  if (run.heardI !== run.i) { stop(); run.heardI = run.i; }
  run.heard = key;
  const say = ctx.state.auto ? autoClips(it) : [], w = ctx.data.byW[it.w];
  if (say.length) play(it.w, false, it.w, say[1] && w ? () => play(it.w, true, w.ex) : null);
}
export function end(ctx) {
  stop();
  const run = ctx.run;
  ctx.run = null;
  if (!run.answers.length) { ctx.save(); return ctx.go('town'); }
  if (run.game) { ctx.reward = { gear: endGame(run, ctx.state, ctx.today) }; ctx.save(); return ctx.go('gearEnd'); }
  ctx.reward = finish(run, ctx.state, ctx.data, run.today);
  ctx.reward.epic = settle(run, ctx.state, ctx.data, run.today);
  ctx.save();
  ctx.go(ctx.reward.boss ? 'bossEnd' : ctx.reward.epic ? 'epicEnd' : ctx.reward.quill ? 'quillUp' : 'titles');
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
  opt: (ctx, d) => { const it = item(ctx); if (it.phase !== 'ask') return; const o = it.q.opts[+d.i]; it.pick = o.w; answer(ctx, it, o.ok); },
  uncover: (ctx, d) => { const it = item(ctx); if (!it.cover) return; it.cover = 0; it.call = +d.v; ctx.save(); ctx.render(); },
  bet: (ctx, d) => { const run = ctx.run; if (!run.canBet || run.answers.length) return; run.bet = run.bet === +d.v ? null : +d.v; ctx.save(); ctx.render(); },
  stone: (ctx, d) => { const it = item(ctx); if (it.phase !== 'stone') return; it.took = +d.v; it.phase = 'stoned'; saveRunOf(ctx.run, ctx.state, it.two[it.took].ok); sound(it.two[it.took].ok ? 'right' : 'wrong'); ctx.save(); ctx.render(); },
  next: ctx => {
    const run = ctx.run, it = run.items[run.i]; if (it.phase === 'ask' || it.phase === 'stone') return;
    if (it.phase === 'done' && canSave(run, it)) { it.two = pair(ctx.data.byW[it.w], ctx.data, run); it.phase = 'stone'; ctx.save(); return ctx.render(); }
    run.i++; if (run.i >= run.items.length) end(ctx); else { ctx.render(); if (run.items[run.i].fin) sound('drum'); }
  }
};
