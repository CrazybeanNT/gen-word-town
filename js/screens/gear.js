// Equipment on screen: the tab, a win's boxes, the end of a round, the books some items keep, and the cards on the map
import { esc, ic, nav } from '../ui.js?v=95';
import { ITEMS, SETS, GROUPS } from '../gear-items.js?v=95';
import { SERIAL, DIARY, STOPS } from '../gear-words.js?v=95';
import * as G from '../gear.js?v=95';
import { titleAt, titleName } from '../xp.js?v=95';
import { isMastered } from '../scheduler.js?v=95';
import { rootParts } from '../seals.js?v=95';
import { streak } from '../streak.js?v=95';
import { play, stop, prefetch } from '../audio.js?v=95';
import { play as sound } from '../sfx.js?v=95';
import { soon, things, load, picture } from '../sea.js?v=95';
import { still, bname, sunTimes } from '../map.js?v=95';
import { dm } from './stats.js?v=95';
const INK = '#17153B', p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, sh = d => p(d, INK, 'fill-opacity=".2" stroke="none"');
const svg = (inner, vb = '0 0 64 64') => `<svg viewBox="${vb}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" style="display:block;width:100%;height:100%;overflow:visible">${inner}</svg>`;
// a box on the map's own slant
const WALLS = p('M6 32l26 14v26L6 58z', '#2A3FDB') + p('M58 32L32 46v26l26-14z', '#2A3FDB') + sh('M58 32L32 46v26l26-14z') + p('M15 37l8 4.3v26L15 63z', '#FFC72C') + p('M49 37l-8 4.3v26L49 63z', '#FFC72C') + sh('M49 37l-8 4.3v26L49 63z');
const CLOSED = svg(WALLS + p('M3 25l29 15.5v9L3 34z', '#2A3FDB') + p('M61 25L32 40.5v9L61 34z', '#2A3FDB') + sh('M61 25L32 40.5v9L61 34z') + p('M32 9.5L61 25 32 40.5 3 25z', '#4A5DEB')
  + p('M13 30.3l9 4.9v9l-9-4.9zM51 30.3l-9 4.9v9l9-4.9z', '#FFC72C') + p('M13 30.3L42 14.9l9 4.8L22 35.2zM51 30.3L22 14.9l-9 4.8L42 35.2z', '#FFC72C')
  + p('M32 25C22 24 15 16 19 11s12 3 13 14z', '#FFC72C') + p('M32 25c10-1 17-9 13-14s-12 3-13 14z', '#FFC72C') + '<circle cx="32" cy="24" r="3.6" fill="#FFC72C"/>', '0 4 64 72');
const opened = id => svg(p('M32 34L58 48 32 62 6 48z', '#1B2A9E') + p('M6 48L32 34l-7-10L-3 38zM58 48L32 34l7-10 28 14z', '#4A5DEB') + `<g transform="translate(5 1) scale(.84)">${ITEMS[id].art}</g><g transform="translate(0 16)">${WALLS}</g>`, '-6 -2 76 92');
const pic = (id, size, st = '') => `<div class="gpic" style="width:${size}px;height:${size}px;${st}">${svg(ITEMS[id].art)}</div>`;
const T = (s, l, w, t, c = '') => `<div${c ? ` class="${c}"` : ''} style="font-size:${s}px;line-height:${l}px;font-weight:${w};min-width:0;overflow-wrap:break-word">${t}</div>`;
const chip = t => `<span class="chip">${t}</span>`, head = (l, t) => `<div class="head"><div class="lbl">${esc(l)}</div><h1 class="stamp">${esc(t)}</h1></div>`;
const btn = (act, label, cls = '', data = '') => `<button class="btn mid${cls}" data-act="${act}"${data} style="flex-shrink:0;padding:0 14px;margin-bottom:4px">${label}</button>`;
const lines = (id, s = 14) => T(s, s + 4, 600, esc(ITEMS[id].joke)) + (ITEMS[id].plain ? T(s - 1, s + 3, 500, esc(ITEMS[id].plain), 'muted') : '');
const NTH = ['', 'One box', 'Two boxes', 'Three boxes'], KEEP = ['', 'Open it: the last piece is yours', 'Open both and keep one', 'Open all three and keep one'];

// ---- boxes. On the boss's end screen they are closed; opening the first goes to their own screen
export const boxRow = state => { const n = state.gear.box.ids.length; return `<div style="flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:14px"><div style="text-align:center">${T(24, 30, 800, NTH[n] + ' for you')}${T(15, 20, 600, KEEP[n])}</div>
    <div class="pb4" style="display:flex;flex-wrap:wrap;justify-content:center;gap:16px 12px">${state.gear.box.ids.map((id, i) => `<button class="btn gbox" data-act="open" data-i="${i}" aria-label="Box ${i + 1}">${`<div style="width:120px;max-width:100%;aspect-ratio:8/9">${CLOSED}</div>`}<span style="font-size:18px;line-height:24px">Open</span></button>`).join('')}</div></div>`; };
let choice = '', kept = '', from = null; // the box picked, the piece just kept
export function openBox(ctx, d) { const b = ctx.state.gear.box; if (!b || b.open[d.i]) return; b.open[d.i] = 1; ctx.save(); sound(ITEMS[b.ids[d.i]].rare ? 'peak' : 'page'); if (ctx.screen !== 'boxes') return ctx.go('boxes', { then: 'reward' }); ctx.render(); }
export const boxes = {
  render(ctx, q) {
    if (from !== q) { from = q; choice = kept = ''; }
    const b = ctx.state.gear.box;
    if (kept) return `<div class="scr g14">${head('Yours to keep', ITEMS[kept].name)}
      <div class="card pad" style="flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:14px;text-align:center">${pic(kept, 190, 'flex-shrink:1')}${T(13, 18, 700, GROUPS[ITEMS[kept].g].toUpperCase(), 'muted')}<div style="display:flex;flex-direction:column;gap:6px">${lines(kept, 16)}</div></div>
      <div class="grid2 pb4"><button class="btn big" data-act="later">Later</button><button class="btn big blue" data-act="put">Put it on</button></div></div>`;
    if (!b) return `<div class="scr g14">${head('Equipment', 'No boxes waiting')}<div class="pb4" style="margin-top:auto"><button class="btn big blue" data-act="later">Continue</button></div></div>`;
    const all = b.open.every(Boolean), n = b.ids.length; if (!b.ids.includes(choice) || !all) choice = all && n === 1 ? b.ids[0] : '';
    return `<div class="scr g14">${head('Boss beaten · ' + NTH[n].toLowerCase(), n === 1 ? 'Yours' : 'Keep one')}
      <div class="scrollbar-none" style="flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:14px;padding-bottom:4px;overflow-y:auto">${b.ids.map((id, i) => { const on = id === choice, x = ITEMS[id]; return b.open[i] ? `<button class="tile grow1${on ? ' sel on' : ''}" data-act="pick" data-id="${id}" aria-pressed="${on}">
        <div class="gshow${x.rare ? ' rare' : ''}">${opened(id)}</div><div class="grow" style="display:flex;flex-direction:column;gap:3px">${T(13, 18, 700, GROUPS[x.g].toUpperCase() + (x.rare ? ' · RARE' : ''), on ? '' : 'muted')}${T(20, 23, 800, esc(x.name))}${T(14, 17, 600, esc(x.joke))}${x.plain ? T(13, 16, 500, esc(x.plain), on ? '' : 'muted') : ''}</div>
        ${on ? `<span class="gtick">${ic('check', 20)}</span>` : ''}</button>` : `<button class="tile grow1" data-act="open" data-i="${i}" aria-label="Box ${i + 1}"><div class="gshow shut">${CLOSED}</div>${T(20, 26, 800, 'Open')}</button>`; }).join('')}</div>
      <div class="pb4"><button class="btn big${choice ? ' blue' : ''}" data-act="keep"${choice ? '' : ' disabled'}>${choice ? 'Keep it' : all ? 'Pick one to keep' : n > 1 ? 'Open them all first' : 'Open it first'}</button></div></div>`;
  },
  act: {
    open: openBox,
    pick: (ctx, d) => { if (!ctx.state.gear.box.open.every(Boolean)) return; choice = d.id; ctx.render(); },
    keep: ctx => { if (!G.keep(ctx.state, choice, ctx.today)) return; kept = choice; ctx.save(); ctx.render(); },
    put: ctx => { const set = G.wear(ctx.state, ctx.data, kept, ctx.today); ctx.save(); done(ctx); if (set) reveal(set); },
    later: ctx => done(ctx)
  }
};
const done = ctx => { kept = ''; const q = ctx.p.then, r = ctx.reward; ctx.go(q === 'reward' && r && r.boss ? r.quill ? 'quillUp' : 'titles' : q === 'gear' ? 'gear' : 'town'); };

// ---- the tab
const ui = { group: 'hat', p: null };
const BOOKS = { h2: 'Read', h7: 'The wall', b4: 'The road', p3: 'Read', p10: 'Read', p13: 'Pets' };
const NEED = 'Beat the weekly boss to win a piece';
export function render(ctx) {
  const { state } = ctx, g = state.gear, own = G.owned(state), on = G.worn(state), sewn = G.stitched(state), locked = g.day.done && Object.keys(g.on).length, sets = Object.keys(SETS).filter(k => g.sets[k]);
  if (ui.p !== ctx.p) Object.assign(ui, { p: ctx.p, group: ctx.p.group || Object.keys(GROUPS).find(s => own.some(id => ITEMS[id].g === s)) || 'hat' });
  const mine = own.filter(id => ITEMS[id].g === ui.group).sort((a, b) => (g.on[ui.group] === b) - (g.on[ui.group] === a) || g.own[b] - g.own[a]), count = s => Object.values(ITEMS).filter(x => x.g === s).length;
  const slot = s => { const id = g.on[s]; return id ? `<button class="card gslot" data-act="group" data-s="${s}"><div class="row" style="gap:10px;width:100%">${pic(id, 46)}<div class="grow">${T(13, 17, 700, GROUPS[s].toUpperCase(), 'muted')}${T(14, 17, 800, esc(ITEMS[id].name))}</div></div>${sewn.includes(id) ? '<i class="stitch"></i>' : ''}${T(13, 17, 600, esc(ITEMS[id].joke))}</button>`
    : `<button class="card gslot none" data-act="group" data-s="${s}">${T(13, 17, 700, GROUPS[s].toUpperCase(), 'muted')}${T(15, 20, 700, own.some(id => ITEMS[id].g === s) ? 'Nothing on' : 'Empty')}</button>`; };
  const item = id => { const w = g.on[ui.group] === id, as = on.filter(x => x.slot === ui.group && x.id !== id && (id === 'b3' || id === 'p2')).map(x => ITEMS[x.id].name); return `<div class="card" style="padding:10px;display:flex;flex-direction:column;gap:8px"><div class="row" style="align-items:flex-start">${pic(id, 64)}<div class="grow" style="display:flex;flex-direction:column;gap:2px">${T(17, 21, 800, esc(ITEMS[id].name))}${lines(id)}${w && as.length ? T(14, 18, 700, 'Today: ' + esc(as.join(' and '))) : ''}</div></div>
      <div class="row" style="justify-content:flex-end;gap:8px">${BOOKS[id] ? btn('book', BOOKS[id], '', ` data-id="${id}"`) : ''}${w ? (g.day.done ? chip('Wearing') : btn('off', 'Take off', '', ` data-s="${ui.group}"`)) : G.canWear(state, id, ctx.today) ? btn('wear', 'Wear', ' blue', ` data-id="${id}"`) : ''}</div></div>`; };
  return `<div class="scr tabbed g12 scroll"><h1 style="font-size:26px;line-height:32px;font-weight:800">Equipment</h1>
    ${g.box ? '<button class="btn big blue" data-act="boxes">Your boxes are waiting</button>' : ''}
    ${own.length ? (locked ? T(15, 20, 700, 'Dressed for today. Change again tomorrow.') : '') : T(15, 20, 700, NEED + '. You can wear one of each at a time.')}
    <div class="grid2" style="gap:10px">${Object.keys(GROUPS).map(slot).join('')}</div>
    <div class="row"><h2 class="grow" style="font-size:20px;line-height:26px;font-weight:800">Collection</h2>${chip(`${own.length} of ${G.total}`)}</div>
    <div class="tiers">${Object.entries(GROUPS).map(([s, name]) => `<button class="btn${s === ui.group ? ' on blue' : ''}" data-act="group" data-s="${s}" aria-pressed="${s === ui.group}">${name}<span>${own.filter(id => ITEMS[id].g === s).length} of ${count(s)}</span></button>`).join('')}</div>
    ${mine.map(item).join('')}
    ${count(ui.group) > mine.length ? `<div class="slots">${`<div role="img" aria-label="${GROUPS[ui.group]}, not found yet" style="font-size:20px;font-weight:800">?</div>`.repeat(count(ui.group) - mine.length)}</div>` : ''}
    ${sets.length ? `<h2 style="font-size:20px;line-height:26px;font-weight:800">Matching sets found</h2>${sets.map(k => `<div class="card row" style="padding:8px 10px;flex-wrap:wrap">${T(17, 22, 800, esc(SETS[k][0]), 'grow')}${SETS[k].slice(1).map(id => pic(id, 44)).join('')}</div>`).join('')}` : ''}<div class="pb4"></div></div>${nav('gear')}`;
}
export const act = {
  group: (ctx, d) => { ui.group = d.s; again(ctx); },
  wear: (ctx, d) => { const set = G.wear(ctx.state, ctx.data, d.id, ctx.today); ctx.save(); again(ctx); if (set) reveal(set); },
  off: (ctx, d) => { G.takeOff(ctx.state, d.s); ctx.save(); again(ctx); },
  book: (ctx, d) => ctx.go('gearBook', { id: d.id }), boxes: ctx => ctx.go('boxes', { then: 'gear' }), gclose: () => shut()
};
function again(ctx) { const at = document.querySelector('.scr').scrollTop; ctx.render(); document.querySelector('.scr').scrollTop = at; }

// ---- the end of a round
export const storyLine = (state, i, hide) => esc(SERIAL[Math.floor(i / 20)][i % 20 + 1]).replace(/\[([^\]]+)\]/, (s, w) => w === hide || !isMastered(state.words[w]) ? '<span class="smudge" role="img" aria-label="smudged word">▇▇▇▇▇</span>' : `<b style="font-weight:800">${w}</b>`);
const verse = x => x.l.map(l => T(17, 24, 700, esc(l))).join('');
const SHOW = {
  hand: x => `<div class="gcards">${x.map(([w, root, lvl]) => `<div>${T(11, 13, 700, esc(root.split(' · ')[0]))}${T(10, 14, 800, esc(w))}${T(11, 13, 700, '●'.repeat(lvl))}</div>`).join('')}</div>`,
  poem: x => `<div class="gpoem${x.g ? ' gold' : ''}">${verse(x)}</div>`,
  tray: x => `<div class="gtray">${[...'abcdefghijklmnopqrstuvwxyz'].map(c => `<i class="${x.includes(c) ? 'in' : ''}${G.HARD_LETTERS.includes(c) ? ' gem' : ''}">${c.toUpperCase()}</i>`).join('')}</div>`,
  news: x => x ? `<div class="gpoem">${verse(x)}</div>` : ''
};
export const gearEnd = {
  render(ctx) {
    const r = ctx.reward, game = r.gear.game, rows = game ? r.gear.rows : r.gear, xp = rows.reduce((n, x) => n + x.xp, 0);
    const row = x => `<div class="card" style="padding:10px;display:flex;flex-direction:column;gap:8px"><div class="row">${pic(x.id, 46)}<div class="grow">${x.show === 'news' ? T(19, 23, 800, esc(x.t)) : x.show === 'story' ? T(16, 22, 600, storyLine(ctx.state, x.x)) : T(17, 21, 800, esc(x.t))}${x.s ? T(14, 18, 600, esc(x.s), 'muted') : ''}</div>${x.xp ? `<span class="chip">+${x.xp} XP</span>` : ''}</div>${SHOW[x.show] ? SHOW[x.show](x.x) : ''}</div>`;
    return `<div class="scr g12 scroll">${head(game ? (game === 't3' ? 'The champion' : 'One rally a day') : 'Equipment', game ? r.gear.title : xp ? `+${xp} XP` : 'What it did')}${rows.map(row).join('')}
      <div class="pin" style="margin-top:auto"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { cont: ctx => ctx.go(ctx.reward.gear.game ? 'town' : 'city') }
};

// ---- the books
const day = d => dm(d) + ' ' + new Date(d * 864e5).getUTCFullYear();
const flat = s => s.replace(/-/g, ' ');
export function diary(state, data, today) { // [{ d, l }], the newest first
  const s = state.gear.st.p10 || { from: today, w: {}, ev: {} }, md = {}, sea = {}, seal = {}, put = (o, d, x) => (o[d] = o[d] || []).push(x), name = g => { const a = data.areaOf[g]; return a == null ? 'something' : 'the ' + bname(data, a, data.areas[a].indexOf(g)); }, mine = names(state);
  for (const [w, r] of Object.entries(state.words)) if (r.md) put(md, r.md, w); for (const [id, r] of Object.entries(state.sea)) put(sea, r.d, id); for (const [g, d] of Object.entries(state.seals)) put(seal, d, g);
  return Object.keys(state.days).map(Number).filter(d => state.days[d].sessions).sort((a, b) => b - a).map(d => {
    if (d >= s.from && s.w[d] == null && !s.ev[d]) return { d, l: ['Left at home.'] };
    const say = (k, x) => DIARY[k][d % DIARY[k].length].replace(/{(\w)}/g, (_, c) => x[c]), l = [], place = g => mine[g] ? mine[g] : name(g), n = streak(state, d);
    if (md[d]) l.push(say('mastered', { n: md[d].length, w: flat(md[d][d % md[d].length]) }));
    const k = sea[d] && things.find(k => k.id === sea[d][0]); if (k) l.push(say('found', { k: k.tier === 'secret' ? 'something I can not name' : k.name }));
    for (const e of (s.ev[d] || []).slice(0, 2)) { const [t, x] = e.split(':'); l.push(say(t, { b: x && t !== 'case' ? place(x) : '', w: t === 'case' ? flat(x) : '' })); }
    if (seal[d]) l.push(say('seal', {})); if (n && n % 10 === 0) l.push(say('streak', { n }));
    if (s.w[d] && data.byW[s.w[d]]) l.push(say('quote', { q: data.byW[s.w[d]].ex }));
    return { d, l: (l.length ? l : [say('none', {})]).map(x => x[0].toUpperCase() + x.slice(1)) };
  });
}
const PAGE = {
  h2: s => (s.gear.st.h2 || { poems: [] }).poems.slice().reverse().map(x => `<div class="gpoem${x.g ? ' gold' : ''}">${verse(x)}${T(12, 16, 600, day(x.d), 'muted')}</div>`),
  h7: s => { const got = (s.gear.st.h7 || { got: [] }).got; return got.length ? [T(15, 20, 700, `Not fooled by ${got.length}`), `<div class="grogues">${got.map(w => `<span>${esc(w)}</span>`).join('')}</div>`] : []; },
  b4: s => { const m = (s.gear.st.b4 || { m: 0 }).m, end = STOPS[STOPS.length - 1][0], met = STOPS.filter(x => x[0] <= m), next = STOPS.find(x => x[0] > m); return [T(17, 22, 800, m.toLocaleString('en') + ' miles so far'), ...met.reverse().map(x => `<div class="card pad${m >= end + x[0] ? ' gilt' : ''}">${T(13, 17, 700, x[0].toLocaleString('en') + ' miles', 'muted')}${T(18, 22, 800, esc(x[1]))}${T(15, 20, 600, esc(x[2]))}</div>`), next ? T(15, 20, 700, `${next[0] - m} miles to the next place`, 'muted') : T(15, 20, 700, 'Now for the long way home', 'muted')]; },
  p3: s => { const n = (s.gear.st.p3 || { n: 0 }).n; return SERIAL.map((x, i) => n > i * 20 ? `<div class="card pad" style="display:flex;flex-direction:column;gap:8px">${T(20, 25, 800, esc(x[0]))}${Array.from({ length: Math.min(20, n - i * 20) }, (_, k) => T(16, 23, 500, storyLine(s, i * 20 + k))).join('')}</div>` : '').filter(Boolean).reverse(); },
  p10: (s, ctx) => diary(s, ctx.data, ctx.today).map(e => `<div class="card pad">${T(13, 17, 700, day(e.d), 'muted')}${e.l.map(l => T(16, 22, 500, esc(l))).join('')}</div>`),
  p13: s => { const x = s.gear.st.p13 || { pets: [] }; return x.pets.length ? [T(15, 20, 600, 'Pick who sits by the Start button'), `<div class="grid3">${x.pets.map(id => { const k = things.find(k => k.id === id); return k ? `<button class="btn gpet${x.sit === id ? ' on blue' : ''}" data-act="sit" data-id="${id}" aria-pressed="${x.sit === id}"><div>${picture(k)}</div>${esc(k.name)}</button>` : ''; }).join('')}</div>`] : []; }
};
export const gearBook = {
  render(ctx, { id }) { const x = PAGE[id](ctx.state, ctx); return `<div class="scr g12 scroll"><div class="row"><button class="btn sq" data-act="back" aria-label="Back">${ic('back')}</button>${pic(id, 44)}<h1 class="grow" style="font-size:24px;line-height:28px;font-weight:800">${esc(ITEMS[id].name)}</h1></div>${x.length ? x.join('') : T(16, 22, 600, 'Nothing here yet', 'muted')}<div class="pb4"></div></div>`; },
  mount(ctx) { const n = things.length; load().then(() => { if (things.length > n && ctx.screen === 'gearBook') ctx.render(); }); },
  act: { back: ctx => ctx.go('gear', { group: ITEMS[ctx.p.id].g }), sit: (ctx, d) => { ctx.state.gear.st.p13.sit = d.id; ctx.save(); ctx.render(); } }
};
export const names = state => (state.gear.st.t8 || {}).names || {};

// ---- cards on the map: one at a time, no timer; the village drawn again closes it, and nothing is spent until it is answered
let P = null, held = null; // held: a sighting's card, waiting for the open one to close
const close = ctx => { shut(); refresh(ctx); const show = held; held = null; if (show) show(); };
const shut = () => { if (P && P.id === 'p14') stop(); P = null; document.querySelectorAll('.gcard').forEach(e => e.remove()); };
function pop(id, title, body, low) {
  document.querySelectorAll('.gcard').forEach(e => e.remove());
  document.getElementById('app').insertAdjacentHTML('beforeend', `<div class="card gcard${low ? ' low' : ''}" role="dialog" aria-label="${esc(title)}"><div class="row" style="gap:10px">${id ? pic(id, 40) : ''}${T(17, 21, 800, esc(title), 'grow')}<button class="btn sq" data-act="gclose" aria-label="Close">${ic('x')}</button></div>${body}</div>`);
}
const reveal = name => { const k = Object.keys(SETS).find(k => SETS[k][0] === name); pop('', 'A matching set', `<div class="row" style="justify-content:center;flex-wrap:wrap">${SETS[k].slice(1).map(id => pic(id, 64)).join('')}</div><div style="text-align:center">${T(24, 30, 800, esc(name))}${T(14, 18, 600, 'They do a little more together')}</div>`); sound('peak'); };
const opt = (label, v, cls = '') => `<button class="tile${cls}" data-act="gpick" data-v="${v}"${cls ? ' disabled' : ''}><span class="w">${esc(label)}</span></button>`;
const says = (ok, t) => `<div class="res ${ok ? 'ok' : 'no'}">${ic(ok ? 'check' : 'x')}${esc(t)}</div>`;
// a payment made on the map: XP, and a title if it won one
function paid(ctx, was, xp) { const n = titleAt(ctx.state.xp); if (xp) ctx.toast(`+${xp} XP${n > titleAt(was) ? ' · new title: ' + titleName(n) : ''}`); }
// the small buttons over Start: whatever is worn has something waiting
export function waiting(ctx) {
  const { state, data, today } = ctx, d = state.gear.day, out = [], on = id => G.has(state, id), add = (id, label) => out.push([id, label]);
  if (!Object.keys(state.gear.on).length) return out;
  if (on('h12') && !d.used.h12) add('h12', 'Today’s recipe');
  if (on('t12')) add('t12', 'Wanted words');
  if (on('b10') && !d.used.b10) add('b10', 'A note about tonight’s visitor');
  if (!d.done) return out;
  if (on('t2')) add('t2', 'Set the light');
  for (const id of ['t3', 'b11']) if (G.gameOpen(state, data, id, today)) add(id, id === 't3' ? 'Face the champion' : 'Start a rally');
  if (G.unused(state, 'h8') && G.fib(state, data)) add('h8', 'Spot the wrong meaning');
  if (G.unused(state, 't11') && G.cipher(state, data)) add('t11', 'Spell a word');
  if (G.unused(state, 'b1') && G.parcels(state, data, today).length) add('b1', 'Deliver a parcel');
  if (on('p1') && G.launchable(state, data, today).length) add('p1', 'Send a word off');
  if (G.unused(state, 'p14') && G.shellWords(state, data).length) add('p14', 'Listen to today’s words');
  if (on('p8') && d.given < d.stones) add('p8', 'Throw at the water');
  if (G.smudge(state, data, today)) add('p3', 'Fill in the smudged word');
  return out;
}
export function dock(ctx) {
  const { state } = ctx, s = state.gear.st.p13, pet = s && s.pets.length && things.find(k => k.id === s.sit), w = waiting(ctx);
  return (state.gear.box ? '<button class="btn mid blue" data-act="gboxes" style="width:100%">Your boxes are waiting</button>' : '')
    + (w.length || pet ? `<div class="gdock scrollbar-none">${pet ? `<button class="pet" data-act="gpet" aria-label="${esc(pet.name)}">${picture(pet)}</button>` : ''}${w.map(([id, l]) => `<button class="btn" data-act="gear" data-id="${id}" aria-label="${esc(l)}"><div>${svg(ITEMS[id].art)}</div></button>`).join('')}</div>` : '');
}
const LIGHT = { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };
export function minute(state) { const l = G.has(state, 't2') && state.gear.day.dial, s = l && sunTimes(); return l ? { dawn: s.rise + 30, day: 720, dusk: s.set, night: 0 }[l] : null; }
const parcel = ctx => { const { state, data } = ctx, d = state.gear.day, w = data.byW[d.mail[d.mailAt]]; pop('b1', `Parcel ${d.mailAt + 1} of ${G.mailCount(state)}`, T(17, 23, 700, 'For: ' + esc(w.m)) + T(14, 18, 600, P.note || 'Tap the building where this word lives', 'muted')); };
const spell = ctx => { const w = P.w, set = i => w.length > 10 && (i === 0 || i === w.length - 1), got = [...w].map((c, i) => set(i) ? c : null); let k = 0; got.forEach((c, i) => { if (c == null && k < P.at.length) got[i] = P.mix[P.at[k++]]; }); P.full = got.every(c => c != null); P.made = got.join('');
  pop('t11', 'Spell it', T(16, 21, 700, esc(ctx.data.byW[w].m)) + `<div class="gspell">${got.map(c => `<i>${c || ''}</i>`).join('')}</div><div class="gspell">${P.mix.map((c, i) => `<button class="btn" data-act="gpick" data-v="${i}"${P.at.includes(i) ? ' disabled' : ''}>${c}</button>`).join('')}</div><div class="grid2">${btn('gpick', 'Undo', '', ' data-v="undo"')}${btn('gpick', 'Check', P.full ? ' blue' : '', ` data-v="check"${P.full ? '' : ' disabled'}`)}</div>`); };
const OPEN = {
  h12: ctx => { const k = G.recipe(ctx.today), got = G.cook(k, ctx.state.gear.day.right, ctx.data); pop('h12', 'Today’s recipe', k.map((x, i) => `<div class="row">${T(16, 21, 700, esc(x[0][0].toUpperCase() + x[0].slice(1)), 'grow')}${got[i] ? chip(esc(got[i])) : ''}</div>`).join('')); },
  t12: ctx => { const s = G.wantedNow(ctx.state, ctx.data, ctx.today); ctx.save(); pop('t12', 'Wanted this week', s.ids.map(w => `<div class="row">${T(18, 23, 800, esc(w), 'grow')}${s.got.includes(w) ? '<span class="chip" style="background:var(--right);color:var(--paper)">Caught</span>' : ''}</div>`).join('')); },
  b10: ctx => { P.busy = true; load().then(() => { if (!P || P.id !== 'b10') return; const k = things.find(k => k.id === G.caller(ctx.state, ctx.data, ctx.today, Math.random, () => ctx.save())); pop('b10', 'A note in the toe', T(16, 22, 600, k ? esc(k.tier === 'secret' ? 'It would not give a name' : G.clue(k, ctx.data, G.safe(ctx.state, ctx.data, ctx.today))) : '') + T(14, 18, 600, ctx.state.gear.day.done ? 'On the way now' : 'Coming after today’s round', 'muted')); }); },
  t2: ctx => pop('t2', 'Set the light', `<div class="grid2" style="gap:10px">${Object.entries(LIGHT).map(([k, l]) => btn('gpick', l, ctx.state.gear.day.dial === k ? ' on blue' : '', ` data-v="${k}"`)).join('')}</div>${ctx.state.gear.day.dial ? btn('gpick', 'Back to the real time', '', ' data-v=""') : ''}`),
  t3: ctx => pop('t3', 'The champion', T(15, 20, 600, 'Ten of your hardest words. One miss ends it. One try a day.') + btn('gpick', 'Begin', ' blue')),
  b11: ctx => pop('b11', 'One rally a day', T(15, 20, 600, `Answer until you miss${G.lap(ctx.state, ctx.today) ? ' twice' : ''}. Your record: ${(ctx.state.gear.st.b11 || { best: 0 }).best}`) + btn('gpick', 'Begin', ' blue')),
  h8: ctx => { P.f = G.fib(ctx.state, ctx.data); ctx.save(); pop('h8', 'Which one is wrong?', P.f.map((x, i) => opt(`${x.w}: ${x.m}`, i)).join('')); },
  t11: ctx => { const w = P.w = G.cipher(ctx.state, ctx.data).w; ctx.save(); let mix = [...(w.length > 10 ? w.slice(1, -1) : w)], n = 0; do mix.sort(() => Math.random() - 0.5); while (mix.join('') === (w.length > 10 ? w.slice(1, -1) : w) && ++n < 20); Object.assign(P, { mix, at: [] }); spell(ctx); },
  b1: ctx => { G.parcels(ctx.state, ctx.data, ctx.today); ctx.save(); parcel(ctx); },
  p1: ctx => pop('p1', 'Which word sails today?', T(14, 18, 600, 'It comes back in a week to ask what it means', 'muted') + `<div class="gscroll grid2" style="gap:10px">${G.launchable(ctx.state, ctx.data, ctx.today).slice(0, 16).map(w => opt(w, w)).join('')}</div>`),
  p14: ctx => { P.ws = G.shellWords(ctx.state, ctx.data); P.i = 0; P.ws.forEach(w => prefetch(w)); listen(ctx); },
  p8: () => pop('p8', 'One throw', T(15, 20, 600, 'Tap open water to skim it')),
  p3: ctx => { P.q = G.smudge(ctx.state, ctx.data, ctx.today); pop('p3', 'A word has smudged', T(16, 22, 600, esc(P.q.line).replace(/\[[^\]]+\]/, '<span class="smudge">▇▇▇▇▇</span>')) + `<div class="grid2" style="gap:10px">${P.q.opts.map((o, i) => opt(o.w, i)).join('')}</div>`); }
};
function listen(ctx) {
  const w = P.ws[P.i], q = P; if (!w) { const was = ctx.state.xp, xp = G.shellDone(ctx.state, ctx.today); ctx.save(); soon(); paid(ctx, was, xp); return close(ctx); }
  pop('p14', `${P.i + 1} of ${P.ws.length}`, T(24, 30, 800, esc(w)) + T(15, 21, 600, '“' + esc(ctx.data.byW[w].ex) + '”'));
  play(w, false, w, () => { if (P === q) play(w, true, ctx.data.byW[w].ex, () => { if (P === q && document.querySelector('.gcard')) { P.i++; listen(ctx); } }); });
}
let refresh = () => {}; // the village's own update, given by town.js
export const onMap = f => { refresh = f; };
const end = (ctx, id, ok, title, xp, was, more = '') => { sound(ok ? 'right' : 'wrong'); pop(id, title, says(ok, ok ? 'Correct' : 'Not quite') + more); P = { id: 'end' }; ctx.save(); paid(ctx, was, xp); refresh(ctx); };
const means = (ctx, w) => T(15, 20, 600, `<b style="font-weight:800">${esc(w)}</b> · ${esc(ctx.data.byW[w].m)}`);
const PICK = {
  t2: (ctx, v) => { ctx.state.gear.day.dial = LIGHT[v] ? v : ''; ctx.save(); refresh(ctx); OPEN.t2(ctx); },
  t3: ctx => ctx.startGame('t3'), b11: ctx => ctx.startGame('b11'),
  h8: (ctx, v) => { const x = P.f, ok = x[v].fib, was = ctx.state.xp, bad = x.find(q => q.fib); end(ctx, 'h8', ok, 'Which one is wrong?', G.fibDone(ctx.state, ctx.today, ok), was, means(ctx, bad.w)); },
  t11: (ctx, v) => { if (v === 'undo') { P.at.pop(); return spell(ctx); } if (v !== 'check') { if (!P.full) P.at.push(+v); return spell(ctx); }
    const ok = P.made === P.w, was = ctx.state.xp, w = P.w, xp = G.spelt(ctx.state, ctx.today, ok); if (ok) return end(ctx, 't11', true, 'Spelt it', xp, was, means(ctx, w)); ctx.save(); sound('wrong'); P.at = []; spell(ctx); ctx.toast('Not quite · try again'); },
  p1: (ctx, v) => { G.launch(ctx.state, ctx.data, ctx.today, v); ctx.save(); sound('plop'); ctx.toast('Off it goes'); close(ctx); },
  p3: (ctx, v) => { const ok = P.q.opts[v].ok, w = P.q.w, was = ctx.state.xp; end(ctx, 'p3', ok, 'A word had smudged', G.smudgeDone(ctx.state, ctx.today, ok), was, means(ctx, w)); },
  t1: (ctx, v) => { const q = P.q, ok = (v === '1') === q.same, was = ctx.state.xp; ctx.state.gear.day.asks++; if (ok) soon(); end(ctx, 't1', ok, 'Ticket, please', ok ? G.payNow(ctx.state, ctx.today, 't1', 1) : 0, was, ok ? '' : means(ctx, q.w)); },
  boat: (ctx, v) => { const ok = P.o[v].ok, w = P.w, was = ctx.state.xp; end(ctx, 'p1', ok, 'Home again', G.boatHome(ctx.state, ctx.today, w, ok), was, means(ctx, w) + (ok ? '' : T(14, 18, 600, 'It sails again for three days', 'muted'))); },
  t8: (ctx, v) => { const el = document.querySelector('.gcard input'), s = (el ? el.value : '').trim().slice(0, 24), n = G.kit(ctx.state, 't8').names; if (s) n[P.gid] = s; else delete n[P.gid]; ctx.save(); close(ctx); }
};
// what town.js answers for the cards; the building card's two buttons as well
export const mapAct = {
  gear: (ctx, d) => { shut(); P = { id: d.id }; OPEN[d.id](ctx); },
  gpick: (ctx, d) => { if (P && PICK[P.id]) PICK[P.id](ctx, d.v); },
  gclose: close,
  gboxes: ctx => ctx.go('boxes', { then: 'town' }),
  gpet: (ctx, d, el) => { el.classList.remove('hop'); el.getBoundingClientRect(); el.classList.add('hop'); sound('poof'); },
  gcall: (ctx, d) => { ctx.state.gear.day.call = ctx.state.gear.day.call === d.g ? '' : d.g; ctx.save(); refresh(ctx); },
  gname: (ctx, d) => { shut(); P = { id: 't8', gid: d.g }; pop('t8', 'Name this building', `<input type="text" maxlength="24" aria-label="Name" value="${esc(names(ctx.state)[d.g] || '')}" placeholder="Up to 24 letters">${btn('gpick', 'Carve it', ' blue')}`); document.querySelector('.gcard input').focus(); }
};
export const plotButtons = (state, data, gid, b) => (G.has(state, 'b5') && !state.gear.day.used.b5 && b.level > 0 ? btn('gcall', state.gear.day.call === gid ? 'Calling here today' : 'Call here today', state.gear.day.call === gid ? ' on blue' : ' blue', ` data-g="${esc(gid)}"`) : '') + (G.has(state, 't8') && b.size && b.mastered === b.size && !b.worn ? btn('gname', 'Name it', '', ` data-g="${esc(gid)}"`) : '');
// a building tapped while a parcel is out: true, and nothing else happens
export function door(ctx, gid, show) {
  if (!P || P.id !== 'b1' || !gid) return false;
  const was = ctx.state.xp, r = G.deliver(ctx.state, ctx.data, ctx.today, gid); ctx.save(); sound(r.ok ? 'right' : 'wrong'); paid(ctx, was, r.xp);
  if (!r.ok && r.right) show(r.right); P.note = r.ok ? 'Delivered. Now the next one' : r.right ? 'It lived here. Now the next one' : 'Not this door. Try another';
  if (r.done) { const all = ctx.state.gear.day.mailOne; pop('b1', 'All delivered', T(15, 20, 600, `${all} at the first door`)); P = { id: 'end' }; refresh(ctx); } else parcel(ctx);
  return true;
}
// a sighting tapped: hit from sea.js, fresh: for the first time as it is out, first: new in the book. True for a boat, which is not a sighting
export function tapped(ctx, hit, fresh, first) {
  const { state, data, today } = ctx, k = hit.k;
  if (k.boat) { shut(); P = { id: 'boat', w: k.word, o: G.four(data.byW[k.word], data) }; hit.spotted = true; pop('p1', `What does “${k.word}” mean?`, P.o.map((o, i) => opt(o.m, i)).join('')); return true; }
  if (!fresh) return false;
  const was = state.xp, r = G.tapped(state, k, today), q = G.ticket(state, data, today), ok = G.safe(state, data, today), talk = G.has(state, 't4') && data.words.filter(w => ok(w.w)); let body = '';
  if (r.heard) body += T(15, 20, 700, `Heard you say “${esc(r.heard)}”`);
  if (r.letter) body += T(15, 20, 700, `That is your ${r.letter.toUpperCase()}`); if (r.knot != null) body += T(15, 20, 800, 'All three letters: a knot');
  if (r.wish) body += T(15, 20, 800, 'This is the one you wished for');
  if (talk && talk.length) body += T(16, 22, 600, '“' + esc(talk[Math.floor(Math.random() * talk.length)].ex) + '”');
  if (q) body += T(16, 22, 700, `Does “${esc(q.w)}” mean “${esc(q.m)}”?`) + `<div class="grid2">${btn('gpick', 'No', '', ' data-v="0"')}${btn('gpick', 'Yes', ' blue', ' data-v="1"')}</div>`;
  ctx.save(); paid(ctx, was, r.knot || 0); if (!body) return false;
  const show = () => { shut(); P = { id: q ? 't1' : 'end', q }; pop(q ? 't1' : r.wish ? 'p9' : r.letter || r.knot != null ? 'p7' : talk && talk.length ? 't4' : 't9', q ? 'Ticket, please' : k.tier === 'secret' ? 'Someone' : k.name, body, first); };
  if (P && !['end', 't1', 't5'].includes(P.id)) held = show; else show(); // what it does is done by now: only its card waits
  return false;
}
export function sheepTalk(ctx) { if (!G.has(ctx.state, 't4')) return; const d = ctx.state.gear.day, ws = [...d.miss, ...d.right].filter(w => ctx.data.byW[w]); if (!ws.length) return; const w = ws[Math.floor(Math.random() * ws.length)]; prefetch(w); setTimeout(() => { if (ctx.screen === 'town') play(w, false, w); }, 650); }
// called back from the book: it crosses, and its fact goes with it
let called = null;
export function callBack(ctx, id) { const r = G.whistle(ctx.state, id, ctx.today); if (!r) return false; ctx.save(); called = { id, r }; return true; }
export function arrived(ctx) { P = held = null; if (!called) return; const k = things.find(k => k.id === called.id), r = called.r; called = null; if (!k) return; P = { id: 't5' }; pop('t5', k.tier === 'secret' ? 'Someone' : k.name, T(15, 20, 600, esc(k.fact)) + (r.letter ? T(15, 20, 700, `That is your ${r.letter.toUpperCase()}`) : r.knot != null ? T(15, 20, 800, 'All three letters: a knot') : '')); if (r.knot) paid(ctx, ctx.state.xp - r.knot, r.knot); }
// a stone over the water: rings along a line, one a bounce
export function skimAt(ctx, x, y, k) {
  const n = G.skim(ctx.state, ctx.today); if (!n) return ''; ctx.save(); if (n >= 10) soon(); sound('skim'); ctx.toast(`${n} bounce${n === 1 ? '' : 's'} · record ${G.kit(ctx.state, 'p8').best}`);
  const at = i => [i * 26 * Math.pow(0.985, i), -i * 13 * Math.pow(0.985, i)];
  return `<svg width="10" height="10" aria-hidden="true" style="position:absolute;left:${x}px;top:${y}px;overflow:visible;transform:scale(${k});pointer-events:none" fill="none" stroke="#FFF9E8" stroke-width="2">${Array.from({ length: n }, (_, i) => { const [a, b] = at(i); return `<ellipse class="skim" style="--t:${i * 90}ms" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="11" ry="5"/>`; }).join('')}</svg>`;
}
// flowers by the signs, and what hangs over the village
const PETAL = { latin: '#C2361B', greek: '#2A3FDB', french: '#F2A0A8', germanic: '#FFC72C', other: '#7A4FB5' };
// by the sign, on the first side of it that is clear of every sign, and of every epic if one is
export function beside(p, { plots, epics }) {
  const [l, u, r, d] = p.sign.box, x = (l + r) / 2 - 11, y = (u + d) / 2 - 11, signs = plots.filter(q => q.sign).map(q => q.sign.box), tall = epics.map(e => [e.x - 14, e.y - 104, e.x + 14, e.y - 22]);
  const spots = [[r, y], [l - 22, y], [x, d], [x, u - 22], [r, u - 22], [l - 22, u - 22], [r, d], [l - 22, d]];
  const clear = not => spots.find(([a, b]) => !not.some(n => a < n[2] && a + 22 > n[0] && b < n[3] && b + 22 > n[1]));
  return clear([...signs, ...tall]) || clear(signs) || spots[0];
}
export function flowers(ctx, v) {
  const up = G.blooms(ctx.state, ctx.data, ctx.today); if (!up.length) return '';
  return v.plots.filter(p => p.sign && up.includes(p.group)).map(p => { const [x, y] = beside(p, v); return `<svg width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true" style="position:absolute;left:${x}px;top:${y}px;pointer-events:none" stroke="${INK}" stroke-width="1.6">${[0, 72, 144, 216, 288].map(a => `<circle r="4.2" cy="-5" transform="rotate(${a})" fill="${PETAL[ctx.data.groupById[p.group].origin] || PETAL.other}"/>`).join('')}<circle r="3" fill="#FFF9E8"/></svg>`; }).join('');
}
export function festoon(ctx, dark) {
  const s = G.parties(ctx.state, ctx.today), wreath = G.blooms(ctx.state, ctx.data, ctx.today).length >= 8, C6 = ['#C2361B', '#FFC72C', '#2A3FDB', '#FFF9E8', '#4DB15F'];
  return (s.bunting ? `<svg class="hang" viewBox="0 0 390 46" preserveAspectRatio="xMidYMin slice" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M-5 4Q95 34 195 12T395 4"/>${Array.from({ length: 14 }, (_, i) => { const x = 12 + i * 27, y = 12 + 9 * Math.sin(i / 13 * Math.PI * 2 - 0.3) + 4; return `<path d="M${x - 9} ${y}h18l-9 19z" fill="${C6[i % 5]}"/>`; }).join('')}</svg>` : '')
    + (wreath ? `<svg class="hang wreath" viewBox="-30 -30 60 60" stroke="${INK}" stroke-width="2">${Array.from({ length: 12 }, (_, i) => `<circle r="7" cy="-19" transform="rotate(${i * 30})" fill="${C6[i % 5]}"/>`).join('')}</svg>` : '')
    + (s.sparks ? `<div class="works${dark ? '' : ' pale'}${still() ? ' rest' : ''}">${[[22, 20], [70, 14], [48, 30], [84, 34], [12, 38]].map(([x, y], i) => `<svg viewBox="-50 -50 100 100" style="left:${x}%;top:${y}%;--t:${i * 1.1}s" stroke="${dark ? C6[i % 4] : '#FFF9E8'}" stroke-width="4" stroke-linecap="round">${Array.from({ length: 12 }, (_, k) => `<path d="M0-16V-40" transform="rotate(${k * 30})"/>`).join('')}</svg>`).join('')}</div>` : '');
}

// ---- in a round
export const BET_ROW = run => !run.canBet || run.answers.length || run.i ? '' : `<div class="gbet"><div class="grow">${T(13, 16, 700, 'How many will you miss, at most?')}</div>${G.BETS.map((xp, n) => `<button class="btn${run.bet === n ? ' on blue' : ''}" data-act="bet" data-v="${n}" aria-pressed="${run.bet === n}">${n || 'None'}<span>+${xp}</span></button>`).join('')}</div>`;
export function answerNote(ctx, it) {
  const { run, state } = ctx, on = id => (run.gear || []).some(w => w.id === id), t = []; if (it.retry || !run.gear) return '';
  const n = it.ok && on('h11') ? G.steeped(it, run.today) : 0; if (n) t.push(`Steeped ${run.today - it.was.last} days`);
  if (it.ok && on('t12') && it.type !== 'realfake' && G.kit(state, 't12').ids.includes(it.w) && !G.kit(state, 't12').got.includes(it.w)) t.push('Caught');
  if (it.call) t.push(it.ok ? 'You knew it' : 'No more calls this round');
  return t.length ? `<div class="row" style="gap:8px;flex-wrap:wrap">${t.map(chip).join('')}</div>` : '';
}
export const stoneCard = it => `<div class="sheet" style="margin:auto 0"><div class="row">${pic('p5', 46)}<div class="grow">${T(18, 23, 800, it.phase === 'stone' ? `Which one uses “${esc(it.w)}” well?` : it.two[it.took].ok ? 'Smoothed over' : 'No, it still stings')}${T(14, 18, 600, it.phase === 'stone' ? 'Get it right and your run is saved' : it.two[it.took].ok ? 'Your run goes on' : 'Your run starts again', 'muted')}</div></div>
  ${it.two.map((x, i) => `<button class="tile${it.phase === 'stone' ? '' : x.ok ? ' good flat' : it.took === i ? ' bad flat' : ' flat'}" data-act="stone" data-v="${i}"><span class="w" style="font-weight:600">${esc(x.t)}</span></button>`).join('')}</div>${it.phase === 'stone' ? '' : '<div class="pin"><button class="btn big blue" data-act="next">Continue</button></div>'}`;
export const stair = pct => `<svg class="stair" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="stair"><rect width="${pct}" height="24"/></clipPath></defs><path d="M1 23V17H25V12H50V7H75V2H99V23z" fill="var(--paper)"/><path d="M1 23V17H25V12H50V7H75V2H99V23z" fill="var(--blue)" clip-path="url(#stair)"/><path d="M1 23V17H25V12H50V7H75V2H99V23z" fill="none" stroke="${INK}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
