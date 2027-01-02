import { esc, fit, ICON_PATH } from '../ui.js?v=96';
import { TIERS, TITLES, need, titleName, titleSoft, fmt } from '../xp.js?v=96';
import { C } from '../constants.js?v=96';
import { scene, pics, water, bname, epicName, AREAS } from '../map.js?v=96';
import { EPICS, BRIDGE } from '../art.js?v=96';
import { status } from '../scheduler.js?v=96';
import { epicState, BRIDGE_TEST } from '../epic.js?v=96';
import { isOpen, choices, chooseArea, areaLevel, fogText, total, ISLE, PORT } from '../village.js?v=96';
import { INK, PAPER, YELLOW, BLUE } from '../art.js?v=96';
import { boxRow, openBox, names } from './gear.js?v=96';
import { sealHtml, sealText } from './collection.js?v=96';
import { quillHtml, unlockHtml, isMilestone, quillName, nextText, pauseOffscreen } from '../quill.js?v=96';
const tabsUi = { tab: 'next', open: -1 };
const icon = (k, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0"><path d="${ICON_PATH[k]}"></path></svg>`;
const head = (label, title, size = 34) => `<div class="head"><div class="lbl">${esc(label)}</div><h1 class="stamp" style="font-size:${size}px;line-height:${size + 10}px">${esc(title)}</h1></div>`;
const pair = (l, r) => `<div class="between" style="font-size:15px;line-height:20px;font-weight:800"><span style="flex-shrink:0;white-space:nowrap">${esc(l)}</span><span style="font-weight:600;text-align:right">${esc(r)}</span></div>`;

export const bossEnd = {
  render(ctx) {
    const b = ctx.reward.boss, box = b.boxes && ctx.state.gear.box;
    if (box) return `<div class="scr g14 scroll">${head('Weekly boss · ' + b.correct + ' of ' + b.n + ' right', 'Boss beaten')}
      <div class="card pad" style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center">
        <div class="row" style="gap:16px"><div class="stamp" style="font-size:44px;line-height:54px">${b.correct}/${b.n}</div><span class="chip" style="font-size:17px;line-height:28px;padding:0 14px">+${C.BOSS.xp} XP</span></div>
        <div class="muted" style="font-size:15px;line-height:20px;font-weight:600;text-wrap:balance">Your trickiest words, tamed · a new boss on Monday</div></div>
      ${boxRow(ctx.state)}</div>`;
    return `<div class="scr g14">${head('Weekly boss · ' + b.correct + ' of ' + b.n + ' right', b.won ? 'Boss beaten' : 'The boss held on', 34)}
      <div class="card pad" style="flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center">
        <div class="stamp${b.won ? '' : ' y'}" style="font-size:64px;line-height:76px">${b.correct}/${b.n}</div>
        ${b.won ? `<span class="chip" style="font-size:17px;line-height:28px;padding:0 14px">+${C.BOSS.xp} XP</span>` : `<div style="font-size:17px;line-height:22px;font-weight:800">${Math.ceil(b.n * C.BOSS.winAcc)} right wins it</div>`}
        <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">${b.won ? 'Your trickiest words, tamed · a' : 'A'} new boss on Monday${b.won && !b.boxes ? '<br>You own every piece of equipment, so there are no boxes to open' : ''}</div></div>
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { open: openBox, cont: ctx => ctx.go(ctx.reward.quill ? 'quillUp' : 'titles') }
};

export const epicEnd = {
  render(ctx) {
    const { state, data, today, reward: { epic: e } } = ctx, a = e.a, bridge = a === 'bridge';
    const label = bridge ? (e.won ? 'Epic built · the bridge' : 'Bridge test') : (e.won ? 'Epic built · ' : 'Mystery plot · ') + AREAS[a].name;
    if (!e.won) return `<div class="scr g14">${head(label, e.steps ? 'The plot stirs' : 'Not this time', 34)}
      <div class="card pad" style="flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center">
        <div class="stamp y" style="font-size:${e.steps ? 40 : 64}px;line-height:76px">${e.steps || '?'}</div>
        <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">${e.steps ? 'Come back tomorrow' : bridge ? BRIDGE_TEST.pass + ' of ' + BRIDGE_TEST.words + ' right lifts the fog · try again tomorrow' : 'Nothing was damaged · try again tomorrow'}</div></div>
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
    const s = scene(state, data, today, { epicRise: a });
    return `<div class="scr g14 scroll">${head(label, epicName(state, a), 34)}
      <div class="card pad" style="display:flex;flex-direction:column;gap:8px">
        <div class="between" style="align-items:center"><div style="font-size:17px;line-height:22px;font-weight:800">${bridge ? 'The fog has lifted here' : esc(AREAS[a].name)}</div><div class="chip">Epic${bridge ? '' : ' · area ' + (state.open.indexOf(a) + 1)}</div></div>
        ${bridge ? mapBox(s, a, 330, 200, a) : mapBox(s, a, 330, 240, 'e' + a)}
        <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">${esc((bridge ? BRIDGE : EPICS[a]).line)}</div></div>
      <div class="pb4" style="margin-top:auto"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { cont: ctx => { const more = ctx.reward.epic.more; if (more && more.length) { ctx.reward.epic = Object.assign(more.shift(), { more }); return ctx.render(); } ctx.go(ctx.reward.quill ? 'quillUp' : 'titles'); } }
};

export const quillUp = {
  render(ctx) {
    const r = ctx.reward, { from, to } = r.quill;
    const still = globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    return `<div class="scr g14">${head('Session done · ' + r.streak + '-day streak', 'Quill upgraded · ' + quillName(to), 30)}
      <div class="card pad" style="flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
        <div class="qbox" style="width:min(260px,100%)">${isMilestone(to) && !still ? unlockHtml(from, to) : quillHtml(to)}</div>
        <div class="lbl s">Level ${to} of 100</div>
        <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">${esc(nextText(to, r.streak))}</div></div>
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  mount: (ctx, app) => pauseOffscreen(app),
  act: { cont: ctx => ctx.go('titles') }
};

const fitTitle = (t, max, width) => {
  const soft = titleSoft(t), one = Math.min(max, Math.floor(width / (t.length * 0.5)));
  const size = one >= 24 ? one : fit(soft.split(/[ \-\u00AD]/).sort((a, b) => b.length - a.length)[0], Math.min(max, 32), width);
  return `<div style="font-size:${size}px;line-height:${Math.round(size * 1.18)}px;font-weight:800;overflow-wrap:anywhere;text-wrap:balance">${esc(one >= 24 ? t : soft)}</div>`;
};
export const titles = {
  render(ctx) {
    if (tabsUi.tab === 'all') return allTitles(ctx);
    const r = ctx.reward, n = r.titleAfter, last = n === TITLES, x = r.xp, lo = need(n), hi = last ? lo + 1 : need(n + 1), togo = fmt(hi - r.xpAfter) + ' XP to go';
    const before = Math.max(0, r.xpBefore - lo) / (hi - lo) * 100, now = (r.xpAfter - lo) / (hi - lo) * 100, gained = [];
    for (let t = n; t > r.titleBefore; t--) gained.push(titleName(t));
    const bar = h => `<div class="bar" role="img" aria-label="${fmt(r.xpAfter)} of ${fmt(hi)} XP, ${fmt(x.total)} gained this session" style="width:100%;height:${h}px;flex-shrink:0"><i style="width:${before}%"></i><i class="growx" style="width:${now - before}%${now ? ';border-right:2px solid var(--ink)' : ''}"></i></div>`;
    const token = r.freezes ? `<div style="flex-shrink:0;display:flex;align-items:center;gap:8px;font-size:14px;line-height:18px;font-weight:700;text-align:left">${icon('freeze')}<span>Streak freeze token${r.freezes > 1 ? ' × ' + r.freezes : ''} earned<br>Covers a missed day</span></div>` : '';
    const why = [x.n + ' correct +' + x.correct, 'combo +' + x.combo, 'streak +' + x.streak, x.seal && 'seal +' + x.seal, x.boss && 'boss +' + x.boss, x.gear && 'equipment +' + x.gear].filter(Boolean).map(w => `<span style="white-space:nowrap">${w}</span>`).join(' · ');
    // on a short phone the picture shrinks first, then the card scrolls, so Continue stays on screen
    const hero = (bg, color, pic, line, body) => `<div class="card scrollbar-none" style="flex:1 1 0;min-height:0;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:12px;text-align:center;background:${bg};color:${color}">
        <div style="flex:0 1 88px;min-height:36px;aspect-ratio:1;border:2px solid ${INK};border-radius:50%;background:${pic === 'rank' ? YELLOW : PAPER};color:${INK};display:flex;align-items:center;justify-content:center">${icon(pic, '56%')}</div>
        <div style="flex-shrink:0;font-size:20px;line-height:26px;font-weight:800">${line}</div>${body}</div>`;
    const stamp = `<div class="stamp y" style="flex-shrink:0;max-width:100%;padding:8px 16px">${fitTitle(titleName(n), 38, 280)}</div>`, every = `You have all ${TITLES} titles`;
    const main = gained.length ? hero(BLUE, PAPER, 'rank', gained.length > 1 ? `You earned ${gained.length} new titles!` : 'You earned a new title!', stamp + (gained.length > 1 ? `<div style="flex-shrink:0;font-size:15px;line-height:20px;font-weight:700">Also earned: ${esc(gained.slice(1).join(', '))}</div>` : '') + token)
        + `<div class="card pad" style="flex-shrink:0;display:flex;flex-direction:column;gap:8px">${last ? `<div style="font-size:18px;line-height:24px;font-weight:800">${every}</div>` : `<div class="between"><div class="grow"><div class="lbl s">Next title</div>${fitTitle(titleName(n + 1), 22, 190)}</div><div style="flex-shrink:0;font-size:18px;line-height:24px;font-weight:800">${togo}</div></div>${bar(20)}`}</div>`
      : last ? hero(BLUE, PAPER, 'rank', 'Your title', stamp + `<div style="flex-shrink:0;font-size:17px;line-height:22px;font-weight:800">${every}</div>`)
      : `<div class="card row" style="flex-shrink:0;padding:10px 14px;background:${BLUE};color:${PAPER}">${icon('rank', 30)}<div class="grow"><div class="lbl s" style="color:inherit">Your title</div>${fitTitle(titleName(n), 24, 280)}</div></div>`
        + hero(PAPER, INK, 'lock', 'Your next title', `<div style="flex-shrink:0;max-width:100%">${fitTitle(titleName(n + 1), 44, 300)}</div>${bar(28)}<div style="flex-shrink:0;font-size:26px;line-height:30px;font-weight:800">${togo}</div>`);
    return `<div class="scr g14"><div class="head" style="flex-shrink:0;gap:4px"><div class="lbl">${r.left ? 'Left early' : 'Session done'}</div><h1 style="font-size:38px;line-height:42px;font-weight:800">+${fmt(x.total)} XP</h1><div style="font-size:14px;line-height:18px;font-weight:700">${why}</div>${gained.length ? '' : token}</div>
      ${main}
      <div class="pb4"><button class="btn mid" data-act="rtab" data-t="all" style="width:100%">See all titles</button></div>
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  mount(ctx, app) {
    const list = app.querySelector('.list'), open = list && list.querySelector('[aria-expanded=true]');
    if (open) list.scrollTop = open.offsetTop - list.offsetTop;
  },
  act: {
    rtab: (ctx, d) => { tabsUi.tab = d.t; tabsUi.open = -1; ctx.render(); },
    tier: (ctx, d) => { tabsUi.open = tabsUi.open === +d.i ? -2 : +d.i; ctx.render(); },
    // a challenge round grades no words, so the town screen would show the area being built with nothing gained; its own end screen has said what happened
    cont: ctx => { tabsUi.tab = 'next'; tabsUi.open = -1; if (ctx.reward.round) leave(ctx); else ctx.go(ctx.reward.gear && ctx.reward.gear.length ? 'gearEnd' : 'city'); }
  }
};
function allTitles(ctx) {
  const { xpAfter: xp, titleAfter: n } = ctx.reward, togo = at => fmt(at - xp) + ' XP to go', end = t => `<span style="flex-shrink:0;font-size:13px;line-height:18px;font-weight:700">${t}</span>`;
  const tiers = TIERS.map((t, i) => {
    const first = i * 10 + 1, done = n >= first + 9, here = n >= first && n <= first + 9, open = tabsUi.open === i || (tabsUi.open === -1 && here);
    return `<div><button data-act="tier" data-i="${i}" aria-expanded="${open}" style="width:100%;min-height:52px;border:0;border-top:2px solid ${i ? INK : 'transparent'};background:${here ? INK : 'transparent'};color:${here ? YELLOW : done ? INK : 'var(--muted)'};padding:6px 14px;text-align:left;display:flex;align-items:center;gap:12px">
        ${icon(done ? 'check' : here ? 'rank' : 'lock')}<span class="grow" style="font-size:16px;line-height:20px;font-weight:800">${esc(t.name)}</span>${end(done ? 'All 10 earned' : here ? n - first + 1 + ' of 10 earned' : togo(need(first)))}</button>
        ${open ? t.titles.map((name, j) => { const no = first + j, cur = no === n; return `<div${cur ? ' aria-current="true"' : ''} style="min-height:44px;padding:6px 14px;border-top:2px solid ${INK};background:${cur ? BLUE : no === n + 1 ? YELLOW : 'transparent'};color:${cur ? PAPER : no <= n + 1 ? INK : 'var(--muted)'};display:flex;align-items:center;gap:12px;font-size:15px;line-height:20px">${icon(cur ? 'rank' : no < n ? 'check' : 'lock')}<span class="grow" style="font-weight:800;overflow-wrap:anywhere">${esc(titleSoft(name))}</span>${end(cur ? 'Your title' : no < n ? 'Earned' : togo(need(no)))}</div>`; }).join('') : ''}</div>`;
  }).join('');
  return `<div class="scr g14"><div class="row"><button class="btn sq" data-act="rtab" data-t="next" aria-label="Back">${icon('back')}</button><div class="grow"><h1 style="font-size:26px;line-height:30px;font-weight:800">All titles</h1><div class="lbl s">${n} of ${TITLES} earned · ${fmt(xp)} XP</div></div></div>
      <div class="card list scrollbar-none" style="flex:1 1 auto">${tiers}</div>
      ${ctx.state.freezes < C.FREEZE_MAX ? `<div class="card row" style="flex-shrink:0;padding:8px 14px">${icon('freeze')}<div class="grow"><div style="font-size:15px;line-height:20px;font-weight:800">Next streak freeze token</div><div class="muted" style="font-size:13px;line-height:17px;font-weight:600">One every ${C.FREEZE_EVERY_XP} XP · hold up to ${C.FREEZE_MAX}</div></div>${end(togo((Math.floor(xp / C.FREEZE_EVERY_XP) + 1) * C.FREEZE_EVERY_XP))}</div>` : ''}
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
}

// added: plot id -> words mastered there this session
function mapBox(s, a, h, cy, jump, added = {}) {
  const v = s.v, bridge = a === 'bridge', A = bridge ? v.bridge : v.areas[a], mine = v.plots.filter(p => p.a === a);
  const badges = mine.filter(p => added[p.id] && p.sign).map(p => `<div class="badge drop" style="left:${p.sign.x}px;top:${p.sign.y - 9}px;background:${BLUE};color:${PAPER}">+${added[p.id]}</div>`).join(''); // the session's gain, over the sign board
  const hot = (!s.halves.some(h => h.lift) && (mine.find(p => p.id === jump) || v.epics.find(e => 'e' + e.a === jump))) || A, origin = [hot.x, hot.y + 6];
  return `<div style="position:relative;height:${h}px;border:2px solid var(--ink);border-radius:14px;overflow:hidden;background:#5DB8EA">
    <div class="world" style="left:50%;top:${cy}px;transform:${bridge ? 'scale(.8) ' : ''}translate(${-A.x}px, ${-A.y}px);transition:none">${water(s)}${pics(s, 'base')}
      ${pics(s, 'rise', bridge ? 'rise epic span' : /^e/.test(jump) ? 'rise epic' : 'rise', origin)}${pics(s, 'lift', 'lift', origin)}${badges}</div></div>`;
}
export const city = {
  render(ctx) {
    const { state, data, today, reward: r } = ctx, a = r.area, rp = r.repair, ids = {}, fresh = {};
    data.areas.forEach((gs, i) => gs.forEach((g, k) => { ids[g] = i + '-' + k; }));
    r.levelUps.forEach(u => { fresh[ids[u.gid]] = 1; });
    const shown = w => isOpen(state, data, data.byW[w].group), mended = r.mended.filter(shown), cracked = r.cracked.filter(shown), hidden = r.mastered.filter(w => !shown(w));
    const built = byBuilding(r.mastered.filter(shown), data), added = {};
    built.forEach(x => { added[ids[x.gid]] = x.words.length; });
    const inArea = built.find(x => data.areaOf[x.gid] === a), jump = rp ? ids[rp.gid] : inArea ? ids[inArea.gid] : undefined, s = scene(state, data, today, { fresh, jump });
    const n = r.mastered.length, ar = s.vs.area(a), ready = a === s.vs.cur && choices(state, data).length > 0, test = ar.gate && epicState(state, data, 'bridge', today) === 'ready';
    // the way to the next fog, then the way to every word mastered
    const fog = ready || test || state.open.indexOf(a) >= state.areasDone, need = fog ? ar.need : ar.words, got = fog ? ar.got : ar.mastered, of = fog ? ar.of : [a];
    const gained = Math.min(got, (fog && ar.by === 'started' ? r.started : r.mastered).filter(w => of.includes(data.areaOf[data.byW[w].group])).length), before = got - gained;
    const way = ready ? 'Next area ready to open' : test ? 'Bridge test ready' : fog ? fogText(ar) : got < need ? need - got + ' word' + (need - got === 1 ? '' : 's') + ' to master' : 'Area complete';
    const row = (name, count, words) => `<div style="display:flex;align-items:baseline;gap:8px;font-size:15px;line-height:20px;min-width:0"><span style="flex-shrink:0;font-weight:800">${esc(name)}</span>
        ${count ? `<span style="flex-shrink:0;font-size:13px;font-weight:800" class="muted">${count}</span>` : ''}<span class="grow" style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(words.join(' · '))}</span></div>`;
    const plot = gid => { const [ai, k] = ids[gid].split('-').map(Number), b = s.vs.b[ai][k], bn = bname(data, ai, k, names(state)); return [bn[0].toUpperCase() + bn.slice(1), b.mastered + '/' + b.size]; };
    const rows = rp ? row(...plot(rp.gid), r.mended) + (rp.left.length ? row('Still broken', '', rp.left) : '') : built.slice(0, 4).map(x => row(...plot(x.gid), x.words)).join('') + (built.length > 4 ? `<div style="font-size:15px;line-height:20px;font-weight:800">+${built.length - 4} more</div>` : '')
      + (hidden.length ? row('In the fog', '', hidden) : '') + (mended.length ? row('Mended', '', mended) : '') + (cracked.length ? row('Cracked', '', cracked) : ''); // a session that only mended or cracked is not "no new buildings"
    const learning = data.words.filter(w => status(state.words[w.w]) === 'learning').length;
    return `<div class="scr g14 scroll">${rp ? head('Repair done · Word Town', rp.left.length ? (r.mended.length ? r.mended.length + ' mended' : 'Not mended yet') : 'Mended') : head((r.left ? 'Left early' : 'Session done') + ' · Word Town', '+' + n + ' word' + (n === 1 ? '' : 's'))}
      <div class="card pad" style="display:flex;flex-direction:column;gap:8px">
        <div class="between" style="align-items:center"><div style="font-size:17px;line-height:22px;font-weight:800">${esc(AREAS[a].name)}</div><div class="chip">Area ${state.open.indexOf(a) + 1} of ${total(state, data)}</div></div>
        ${mapBox(s, a, 268, 150, jump, added)}
      </div>
      <div class="card pad" style="display:flex;flex-direction:column;gap:5px"><div class="lbl s">Today</div>
        ${rows || `<div style="font-size:15px;line-height:20px;font-weight:600">No new buildings yet · ${learning} word${learning === 1 ? '' : 's'} on the way</div>`}</div>
      <div class="card pad" style="display:flex;flex-direction:column;gap:6px">
        <div class="between"><div style="font-size:17px;line-height:22px;font-weight:800">${way}</div><div style="font-size:14px;line-height:20px;font-weight:700" class="muted">${got} / ${need}</div></div>
        <div class="bar" role="img" aria-label="${got} of ${need} words"><i style="width:${before / need * 100}%"></i><i class="y growx${gained ? '' : ' z'}" style="width:${gained / need * 100}%;${gained ? 'min-width:8px' : ''}"></i></div>
      </div>
      <div class="pb4" style="margin-top:auto"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { cont: ctx => leave(ctx) }
};
export function byBuilding(mastered, data) {
  const m = {};
  mastered.forEach(w => { const g = data.byW[w].group; (m[g] = m[g] || []).push(w); });
  return Object.keys(m).map(gid => ({ gid, words: m[gid] })).sort((x, y) => y.words.length - x.words.length);
}
function leave(ctx) { const st = ctx.state; ctx.unlockQueue = [...ctx.reward.seals.map(seal => ({ seal })), ...(choices(st, ctx.data).length || ctx.reward.opened.includes(2 * ISLE) ? [{ n: st.areasDone }] : [])]; nextUnlock(ctx); }
function nextUnlock(ctx) { const p = ctx.unlockQueue && ctx.unlockQueue.shift(); if (p) return ctx.go(p.seal ? 'seal' : 'unlock', p); ctx.go('town'); }
export const seal = {
  render(ctx, p) {
    const { state, data } = ctx, g = data.groupById[p.seal], got = data.groups.filter(x => state.seals[x.id]).length - (ctx.unlockQueue || []).filter(x => x.seal).length; // seals still to show are not counted yet
    return `<div class="scr g14 scroll">${head('Root seal · ' + got + ' of ' + data.groups.length, 'Family complete')}
      <div class="card pad" style="flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center">
        ${sealHtml(g, 180)}${sealText(g, isOpen(state, data, g.id))}
        <div class="muted" style="font-size:14px;line-height:19px;font-weight:600">All ${(data.byGroup[g.id] || []).length} words in this family mastered</div>
        <span class="chip" style="font-size:15px;line-height:24px">+${C.SEAL_XP} XP</span></div>
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { cont: nextUnlock }
};
// the map's place on the choice screen: all the choices in view, or closer in on the one picked. Pins keep their size, so they sit outside the scaled map
const pickNote = n => n === ISLE - 1 ? 'Start every word here to ready the bridge test' : 'Start every word here and master half to move on';
export function choiceView(areas, pick, home, sel) {
  const xs = [home, ...pick].map(i => areas[i].x), ys = [home, ...pick].map(i => areas[i].y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const on = pick.includes(sel), z = on ? 0.72 : Math.min(0.56, 270 / Math.max(1, x1 - x0), 180 / Math.max(1, y1 - y0));
  const cx = on ? areas[sel].x : (x0 + x1) / 2, cy = on ? areas[sel].y : (y0 + y1) / 2, r = v => +v.toFixed(1);
  return { world: `scale(${+z.toFixed(3)}) translate(${r(-cx)}px, ${r(-cy)}px)`, pins: pick.map(i => `translate(${r((areas[i].x - cx) * z)}px, ${r((areas[i].y - cy) * z)}px)`) };
}
// home: the area the view starts from: the last one opened, or the one the bridge leaves from
function choiceMap(ctx, pick) {
  return { s: scene(ctx.state, ctx.data, ctx.today), home: pick[0] === PORT ? BRIDGE.from : ctx.state.open[ctx.p.n - 1] };
}
function choiceScreen(ctx, p, pick) {
  const { state, data } = ctx, { s, home } = choiceMap(ctx, pick), sel = pick.includes(p.sel) ? p.sel : -1, view = choiceView(s.v.areas, pick, home, sel);
  const mastered = data.words.filter(w => status(state.words[w.w]) === 'mastered').length;
  return `<div class="scr g14 scroll">${head('Area ' + p.n + ' of ' + total(state, data) + ' · ' + mastered + ' words mastered', 'Where next?')}
      <div class="choicemap"><div class="world" style="transform:${view.world}">${water(s)}${pics(s, 'base')}
        ${pick.map(i => `<svg class="ring${i === sel ? ' on' : ''}" data-a="${i}" style="left:${s.v.areas[i].x}px;top:${s.v.areas[i].y}px" viewBox="0 0 310 170" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="M155 6L304 85L155 164L6 85z" stroke="${INK}" stroke-width="12"/><path d="M155 6L304 85L155 164L6 85z" stroke="${YELLOW}" stroke-width="7"/></svg>`).join('')}</div>
        ${pick.map((i, k) => `<button class="cpin${i === sel ? ' on' : ''}" data-act="look" data-a="${i}" aria-label="Choice ${k + 1}" style="transform:${view.pins[k]}"><span>${k + 1}</span></button>`).join('')}</div>
      <div style="display:flex;flex-direction:column;gap:12px">${pick.map((i, k) => { const l = areaLevel(data, i);
        return `<button class="btn choice${i === sel ? ' on blue' : ''}" data-act="look" data-a="${i}" aria-pressed="${i === sel}"><span class="cnum">${k + 1}</span><span class="grow"><span style="display:block;font-size:16px;line-height:21px">${esc(AREAS[i].hint)}</span>
          <span class="clv"><span class="dots" aria-hidden="true">${[1, 2, 3].map(d => `<i${d <= l.dots ? ' class="f"' : ''}></i>`).join('')}</span>${l.name} · ${l.hard} of ${l.of} words are harder</span>
          <span class="cmix" aria-hidden="true"><i style="width:${100 * l.hard / l.of}%"></i></span></span></button>`; }).join('')}</div>
      <div class="pin" style="margin-top:auto"><div data-note role="status" style="font-size:14px;line-height:19px;font-weight:700;text-align:center;margin-bottom:8px">${sel < 0 ? 'Tap an area to look at it first' : pickNote(p.n)}</div>
        <div class="grid2"><button class="btn big" data-act="see">See village</button><button class="btn big${sel < 0 ? '' : ' blue'}" data-act="pick"${sel < 0 ? ' disabled' : ''}>Lift this fog</button></div></div></div>`;
}
export const unlock = {
  render(ctx, p) {
    const { state, data, today } = ctx, n = p.n, all = n >= data.areas.length, a = state.open[all ? n - 1 : n], pick = choices(state, data);
    const mastered = data.words.filter(w => status(state.words[w.w]) === 'mastered').length;
    if (pick.length) {
      return choiceScreen(ctx, p, pick);
    }
    // the chosen area's fog is drawn still lifting, then animated away
    const s = scene(Object.assign({}, state, { areasDone: all ? n - 1 : n }), data, today, { lift: !all });
    return `<div class="scr g14 scroll">${head('Area ' + n + ' of ' + total(state, data) + ' · ' + mastered + ' words mastered', all ? 'Village complete' : 'Fog lifted')}
      <div class="card pad" style="display:flex;flex-direction:column;gap:8px">
        <div class="between" style="align-items:center"><div style="min-width:0"><div style="font-size:17px;line-height:22px;font-weight:800">${esc(AREAS[a].name)}</div>
          ${AREAS[a].meaning ? `<div class="muted" style="font-size:13px;line-height:17px;font-weight:700">${esc(AREAS[a].meaning)}</div>` : ''}</div><div class="chip">${all ? 'All ' + n + ' areas' : 'Area ' + (n + 1) + ' · 5 new plots'}</div></div>
        ${mapBox(s, a, 330, 185)}
      </div>
      ${all ? '' : `<div class="card pad" style="display:flex;flex-direction:column;gap:5px"><div class="lbl s">Now open to build</div>
        <div style="font-size:15px;line-height:20px;font-weight:800">5 plots · each a surprise until you start it</div>
        ${n + 1 === ISLE ? pair('The last area', 'before the bridge') : n + 1 === 2 * ISLE ? pair('The last area', 'in the village') : n === ISLE ? pair('Over the bridge', ISLE + ' more areas') : ''}</div>`}
      <div class="pb4" style="margin-top:auto"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { see: ctx => ctx.go('town'), cont: nextUnlock, 
    // changed in place, so the map glides and the list keeps its scroll
    look: (ctx, d, el) => {
      const pick = choices(ctx.state, ctx.data), scr = el.closest('.scr'), { s, home } = choiceMap(ctx, pick), view = choiceView(s.v.areas, pick, home, ctx.p.sel = +d.a);
      scr.querySelector('.world').style.transform = view.world;
      scr.querySelectorAll('.cpin').forEach((e, k) => { e.style.transform = view.pins[k]; });
      scr.querySelectorAll('[data-a]').forEach(e => { const on = +e.dataset.a === ctx.p.sel; e.classList.toggle('on', on); if (e.matches('.choice')) { e.classList.toggle('blue', on); e.setAttribute('aria-pressed', on); } });
      const go = scr.querySelector('[data-act=pick]'); go.disabled = false; go.classList.add('blue');
      scr.querySelector('[data-note]').textContent = pickNote(ctx.p.n);
    },
    pick: ctx => { if (!choices(ctx.state, ctx.data).includes(ctx.p.sel)) return; chooseArea(ctx.state, ctx.p.sel, ctx.data); ctx.save(); ctx.render(); } }
};
