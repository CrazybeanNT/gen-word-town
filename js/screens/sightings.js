import { esc, ic } from '../ui.js?v=93';
import { dm } from './stats.js?v=93';
import { still } from '../map.js?v=93';
import { TIERS, NAMES, things, side, load, picture, pose, freeze, replay } from '../sea.js?v=93';
import { C } from '../constants.js?v=93';
import { has, kit, wish } from '../gear.js?v=93';
import { callBack } from './gear.js?v=93';
const ui = { tier: 'common', land: false, p: null };
let io;
const seen = (state, t) => side(ui.land).filter(k => k.tier === t && state.sea[k.id]).sort((a, b) => state.sea[a.id].d - state.sea[b.id].d);
const count = t => side(ui.land).filter(k => k.tier === t).length;
const date = d => dm(d) + ' ' + new Date(d * 864e5).getUTCFullYear();
// 1 time in this many of its side's for each single one: the top rarities have it set, the other four share theirs out
export const chance = t => C.SEA.each[t] || Math.round(count(t) * 100 / C.SEA.odds[TIERS.indexOf(t)]);
export function wordRange(fact, word) {
  const w = word.toLowerCase().replace(/-/g, '[- ]'), end = w[w.length - 1], m = new RegExp('\\b(?:' + [w + '(?:s|es|d|ed|r|ing|ly|n?ess)?', w.replace(/e$/, '') + '(?:ing|ed|es|y)', w.replace(/y$/, 'i') + '(?:es|ed|ly|er|est|ness)', w + end + '(?:ed|ing)', w.replace(/le$/, 'ly')].join('|') + ')\\b', 'i').exec(fact);
  return m && [m.index, m.index + m[0].length];
}
function fact(ctx, k) {
  const at = k.word && wordRange(k.fact, k.word), w = ctx.data.byW[k.word]; if (!at || !w) return esc(k.fact);
  return esc(k.fact.slice(0, at[0])) + `<button class="hi mean" data-act="mean" aria-expanded="false">${esc(k.fact.slice(...at))}</button>` + esc(k.fact.slice(at[1]))
    + `<div class="muted" hidden style="padding-top:3px">${esc(k.word)} · ${esc(w.m)}</div>`;
}
export function render(ctx) {
  const { state } = ctx;
  if (ui.p !== ctx.p) Object.assign(ui, { p: ctx.p, tier: 'common', land: false }); // each visit opens on the first
  const got = seen(state, ui.tier), of = count(ui.tier), gilt = (state.gear.st.t6 || { ids: [] }).ids, blow = has(state, 't5') && kit(state, 't5').n, can = has(state, 'p9') && TIERS.indexOf(ui.tier) < 4 && kit(state, 'p9'), gold = got.filter(k => gilt.includes(k.id)).length;
  const card = k => { const r = state.sea[k.id]; return `<div class="card${gilt.includes(k.id) ? ' gilt' : ''}"><div class="water${k.on ? ' soil' : ''}" data-id="${k.id}"></div><div class="pad" style="padding-top:8px">
      <div style="font-size:19px;line-height:24px;font-weight:800">${esc(k.name)}</div>
      <div style="font-size:15px;line-height:20px;font-weight:600">${fact(ctx, k)}</div>
      <div class="muted" style="font-size:13px;line-height:18px;font-weight:700;padding-top:3px">Seen ${esc(r.n)} time${r.n === 1 ? '' : 's'} · first on ${date(r.d)}</div>${k.tier === 'secret' ? `<button class="btn big blue" style="margin:10px 0 4px" data-act="replay" data-id="${k.id}">Play again</button>` : blow ? `<button class="btn mid blue" style="margin:10px 0 4px;padding:0 14px" data-act="whistle" data-id="${k.id}">Call it back · ${blow} left</button>` : ''}</div></div>`; };
  return `<div class="scr g14 scroll">
    <div class="row"><button class="btn sq" data-act="back" aria-label="Back">${ic('back')}</button><h1 class="grow" style="font-size:26px;line-height:32px;font-weight:800">Sightings</h1></div>
    <div class="tiers two">${['Sea', 'Land'].map((n, i) => `<button class="btn${ui.land === !!i ? ' on blue' : ''}" data-act="side" data-i="${i}" aria-pressed="${ui.land === !!i}">${n}<span>${side(!!i).filter(k => state.sea[k.id]).length} of ${C.SEA.count}</span></button>`).join('')}</div>
    <div class="tiers">${TIERS.filter(count).map(t => `<button class="btn${t === ui.tier ? ' on blue' : ''}" data-act="tier" data-t="${t}" aria-pressed="${t === ui.tier}">${NAMES[t]}<span>${seen(state, t).length} of ${count(t)}</span></button>`).join('')}</div>
    ${of && (ui.tier !== 'secret' || got.length) ? `<div style="font-size:15px;line-height:20px;font-weight:700">Each one turns up 1 time in ${chance(ui.tier).toLocaleString('en')} ${ui.land ? 'land' : 'sea'} sightings${Object.keys(state.gear.on).length ? ', before equipment' : ''}</div>` : ''}
    ${gold ? `<div style="font-size:15px;line-height:20px;font-weight:700">${gold} in gold</div>` : ''}${can ? `<div style="font-size:15px;line-height:20px;font-weight:700">${can.id ? 'A wish is out on one blank page' : can.d === ctx.today ? 'You can wish again tomorrow' : 'Tap a blank to wish for it'}</div>` : ''}
    ${got.length ? '' : `<div class="muted" style="font-size:15px;line-height:20px;font-weight:600">Tap things ${ui.land ? 'in the village' : 'out on the sea'} to add them here.</div>`}
    ${got.map(card).join('')}
    ${of > got.length ? `<div class="slots pb4">${(can && !can.id && can.d !== ctx.today ? `<button data-act="wish" aria-label="${NAMES[ui.tier]}, not seen yet: wish for it">${NAMES[ui.tier]}</button>` : `<div role="img" aria-label="${NAMES[ui.tier]}, not seen yet">${NAMES[ui.tier]}</div>`).repeat(of - got.length)}</div>` : ''}</div>`;
}
// posed: starts at its best moment, so a card never scrolls in empty
function live(el, posed) {
  if (!el.isConnected) return;
  const k = things.find(k => k.id === el.dataset.id), rest = still(), from = posed ? pose(k) : 0; el.innerHTML = picture(k);
  if (el.getAnimations) for (const a of el.getAnimations({ subtree: true })) { if (from) a.currentTime = from; }
  if (rest) freeze(el, k);
  if (!rest) el.timer = setTimeout(live, k.ms - from + 900, el, false);
}
export function mount(ctx, app) {
  if (io) io.disconnect();
  // only what is on the screen is drawn: a full book has 400 of them
  io = new IntersectionObserver(es => es.forEach(({ target: el, isIntersecting: on }) => { clearTimeout(el.timer); if (on) live(el, true); else el.innerHTML = ''; }), { rootMargin: '60px' });
  app.querySelectorAll('.water').forEach(el => io.observe(el));
  const n = things.length; load().then(() => { if (things.length > n && ctx.screen === 'sightings') ctx.render(); });
}
export const act = {
  back: ctx => ctx.go('stats'),
  mean: (ctx, d, el) => { const m = el.nextElementSibling; m.hidden = !m.hidden; el.setAttribute('aria-expanded', !m.hidden); } , // in place, so the page keeps its scroll
  replay: (ctx, d) => { replay(d.id); ctx.go('town'); },
  whistle: (ctx, d) => { if (!callBack(ctx, d.id)) return; replay(d.id); ctx.go('town'); },
  wish: ctx => { load().then(() => { if (!wish(ctx.state, ui.tier, ui.land, ctx.today)) return; ctx.save(); ctx.render(); ctx.toast('Wish made'); }); },
  side: (ctx, d) => { ui.land = d.i === '1'; ui.tier = 'common'; ctx.render(); },
  tier: (ctx, d) => { ui.tier = d.t; ctx.render(); }
};
