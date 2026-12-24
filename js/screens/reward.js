import { esc, fit, ICON_PATH } from '../ui.js?v=29';
import { TIERS, need, titleName, fmt } from '../xp.js?v=29';
import { C } from '../constants.js?v=29';
import { scene, bname, epicName, AREAS } from '../map.js?v=29';
import { EPICS } from '../art.js?v=29';
import { status } from '../scheduler.js?v=29';
import { choices, chooseArea } from '../village.js?v=29';
import { INK, PAPER, YELLOW, BLUE } from '../art.js?v=29';
import { sealHtml, sealText } from './collection.js?v=29';
import { quillHtml, unlockHtml, isMilestone, quillName, nextText, pauseOffscreen } from '../quill.js?v=29';
const tabsUi = { tab: 'next', open: -1 };
const icon = k => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0"><path d="${ICON_PATH[k]}"></path></svg>`;
const head = (label, title, size = 34) => `<div class="head"><div class="lbl">${esc(label)}</div><h1 class="stamp" style="font-size:${size}px;line-height:${size + 10}px">${esc(title)}</h1></div>`;
const pair = (l, r) => `<div class="between" style="font-size:15px;line-height:20px;font-weight:800"><span style="flex-shrink:0;white-space:nowrap">${esc(l)}</span><span style="font-weight:600;text-align:right">${esc(r)}</span></div>`;

export const bossEnd = {
  render(ctx) {
    const b = ctx.reward.boss;
    return `<div class="scr g14">${head('Weekly boss · ' + b.correct + ' of ' + b.n + ' right', b.won ? 'Boss beaten' : 'The boss held on', 34)}
      <div class="card pad" style="flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center">
        <div class="stamp${b.won ? '' : ' y'}" style="font-size:64px;line-height:76px">${b.correct}/${b.n}</div>
        ${b.won ? `<span class="chip" style="font-size:17px;line-height:28px;padding:0 14px">+${C.BOSS.xp} XP</span>` : `<div style="font-size:17px;line-height:22px;font-weight:800">${Math.ceil(b.n * C.BOSS.winAcc)} right wins it</div>`}
        <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">${b.won ? 'Your trickiest words, tamed · a' : 'A'} new boss on Monday</div></div>
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { cont: ctx => ctx.go(ctx.reward.quill ? 'quillUp' : 'titles') }
};

export const epicEnd = {
  render(ctx) {
    const { state, data, today, reward: { epic: e } } = ctx, a = e.a;
    const label = (e.won ? 'Epic built · ' : 'Mystery plot · ') + AREAS[a].name;
    if (!e.won) return `<div class="scr g14">${head(label, e.steps ? 'The plot stirs' : 'Not this time', 34)}
      <div class="card pad" style="flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center">
        <div class="stamp y" style="font-size:${e.steps ? 40 : 64}px;line-height:76px">${e.steps || '?'}</div>
        <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">${e.steps ? 'Come back tomorrow' : 'Nothing was damaged · try again tomorrow'}</div></div>
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
    const s = scene(state, data, today, { epicRise: a });
    return `<div class="scr g14 scroll">${head(label, epicName(state, a), 34)}
      <div class="card pad" style="display:flex;flex-direction:column;gap:8px">
        <div class="between" style="align-items:center"><div style="font-size:17px;line-height:22px;font-weight:800">${esc(AREAS[a].name)}</div><div class="chip">Epic · area ${state.open.indexOf(a) + 1}</div></div>
        ${mapBox(s, a, 330, 240, 'e' + a)}
        <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">${esc(EPICS[a].line)}</div></div>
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

export const titles = {
  render(ctx) {
    const r = ctx.reward, n = r.titleAfter, lo = need(n), hi = n < 100 ? need(n + 1) : lo + 1, x = r.xp;
    const blue = Math.max(0, r.xpBefore - lo) / (hi - lo) * 100, gain = Math.min(100 - blue, (r.xpAfter - Math.max(r.xpBefore, lo)) / (hi - lo) * 100);
    const rows = [];
    for (let t = r.titleBefore + 1; t <= r.titleAfter; t++) rows.push({ xp: need(t), kind: 'rank', title: titleName(t), sub: 'Title ' + t + ' of 100', isNew: true });
    if (r.freezes) rows.push({ xp: Math.floor(r.xpAfter / C.FREEZE_EVERY_XP) * C.FREEZE_EVERY_XP, kind: 'freeze', title: 'Streak freeze token' + (r.freezes > 1 ? ' × ' + r.freezes : ''), sub: 'Covers a missed day so the streak and village stay out', isNew: true });
    for (let t = n + 1; t <= Math.min(100, n + 4); t++) rows.push({ xp: need(t), kind: 'rank', title: titleName(t), sub: 'Title ' + t + ' of 100' });
    if (ctx.state.freezes < C.FREEZE_MAX) rows.push({ xp: (Math.floor(r.xpAfter / C.FREEZE_EVERY_XP) + 1) * C.FREEZE_EVERY_XP, kind: 'freeze', title: 'Streak freeze token', sub: 'One every ' + C.FREEZE_EVERY_XP + ' XP · hold up to ' + C.FREEZE_MAX });
    rows.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || a.xp - b.xp);
    let seenNext = false;
    const track = rows.map((row, i) => {
      let h = '';
      if (i === 0 && row.isNew) h = 'Earned today'; else if (!row.isNew && !seenNext) { h = 'Up next'; seenNext = true; }
      const bg = row.isNew ? BLUE : row.kind === 'rank' ? YELLOW : 'transparent', color = row.isNew ? PAPER : INK, sub = row.isNew ? PAPER : row.kind === 'rank' ? INK : 'var(--muted)';
      return `<div>${h ? `<div class="lbl s" style="padding:8px 14px 4px;border-top:2px solid ${i ? INK : 'transparent'}">${h}</div>` : ''}
        <div style="min-height:48px;padding:6px 14px;border-top:2px solid ${h ? 'transparent' : INK};background:${bg};color:${color};display:flex;align-items:center;gap:12px">${icon(row.kind)}
        <div class="grow" style="min-width:0;display:flex;flex-direction:column"><div style="font-size:16px;line-height:20px;font-weight:800;overflow-wrap:anywhere">${esc(row.title)}</div><div style="font-size:13px;line-height:17px;font-weight:600;color:${sub}">${esc(row.sub)}</div></div>
        <div style="flex-shrink:0;font-size:14px;line-height:20px;font-weight:800">${fmt(row.xp)} XP</div></div></div>`;
    }).join('');
    const tiers = TIERS.map((t, i) => {
      const first = i * 10 + 1, done = n > first + 9, here = n >= first && n <= first + 9, open = tabsUi.open === i || (tabsUi.open === -1 && here);
      return `<div><button data-act="tier" data-i="${i}" aria-expanded="${open}" style="width:100%;min-height:52px;border:0;border-top:2px solid ${i ? INK : 'transparent'};background:${here ? INK : 'transparent'};color:${here ? YELLOW : done ? INK : 'var(--muted)'};padding:6px 14px;text-align:left;display:flex;align-items:center;gap:12px">
        <span style="flex-shrink:0;width:52px;font-size:13px;line-height:18px;font-weight:800">${first}–${first + 9}</span><span class="grow" style="font-size:16px;line-height:20px;font-weight:800">${esc(t.name)}</span>
        <span style="flex-shrink:0;font-size:13px;line-height:18px;font-weight:800">${done ? 'Done' : here ? (n - first + 1) + ' of 10' : fmt(need(first)) + ' XP'}</span></button>
        ${open ? t.titles.map((name, j) => { const no = first + j, cur = no === n; return `<div style="min-height:36px;padding:6px 14px;border-top:2px solid ${INK};background:${cur ? BLUE : 'transparent'};color:${cur ? PAPER : no < n ? INK : 'var(--muted)'};display:flex;align-items:center;gap:12px;font-size:15px;line-height:20px"><span style="flex-shrink:0;width:52px;font-weight:700">${no}</span><span class="grow" style="font-weight:800;overflow-wrap:anywhere">${esc(name)}</span><span style="flex-shrink:0;font-size:13px;font-weight:700">${no < n ? 'Earned' : cur ? 'You' : fmt(need(no)) + ' XP'}</span></div>`; }).join('') : ''}</div>`;
    }).join('');
    const tab = (id, label) => `<button class="btn mid${tabsUi.tab === id ? ' on blue' : ''}" data-act="rtab" data-t="${id}" aria-pressed="${tabsUi.tab === id}">${label}</button>`;
    return `<div class="scr g14">${head('Session done · title ' + n + ' of 100', titleName(n), fit(titleName(n).split(/[ -]/).sort((a, b) => b.length - a.length)[0], 38, 300))}
      <div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px">
        <div class="between"><div style="flex-shrink:0;font-size:30px;line-height:34px;font-weight:800">+${fmt(x.total)} XP</div>
          <div style="font-size:13px;line-height:17px;font-weight:700;text-align:right" class="muted">${x.n} correct +${x.correct}<br>combo +${x.combo} · streak +${x.streak}${x.seal ? ' · seal +' + x.seal : ''}${x.boss ? ' · boss +' + x.boss : ''}</div></div>
        <div class="bar" role="img" aria-label="${fmt(r.xpAfter)}${n < 100 ? ' of ' + fmt(hi) : ''} XP, ${x.total} gained today" style="height:24px"><i style="width:${blue}%"></i><i class="y growx${gain > 0 ? '' : ' z'}" style="width:${Math.max(0, gain)}%"></i></div>
        <div class="between" style="font-size:14px;line-height:20px;font-weight:700"><span>${fmt(r.xpAfter)}${n < 100 ? ' / ' + fmt(hi) : ''} XP</span><span class="muted">${n < 100 ? fmt(hi - r.xpAfter) + ' XP to ' + esc(titleName(n + 1)) : 'Top title'}</span></div>
      </div>
      <div class="grid2 pb4" style="gap:10px">${tab('next', 'Next up')}${tab('all', 'All 100 titles')}</div>
      <div class="card list scrollbar-none" style="flex:1 1 auto">${tabsUi.tab === 'next' ? track : tiers}</div>
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: {
    rtab: (ctx, d) => { tabsUi.tab = d.t; ctx.render(); },
    tier: (ctx, d) => { tabsUi.open = tabsUi.open === +d.i ? -2 : +d.i; ctx.render(); },
    // a challenge round grades no words, so the town screen would show the area being built with nothing gained; its own end screen has said what happened
    cont: ctx => { tabsUi.tab = 'next'; tabsUi.open = -1; if (ctx.reward.round) leave(ctx); else ctx.go('city'); }
  }
};

// added: plot id -> words mastered there this session
function mapBox(s, a, h, cy, jump, added = {}) {
  const v = s.v, A = v.areas[a], mine = v.plots.filter(p => p.a === a);
  const badges = mine.filter(p => added[p.id] && p.sign).map(p => `<div class="badge drop" style="left:${p.sign.x}px;top:${p.sign.y - 9}px;background:${BLUE};color:${PAPER}">+${added[p.id]}</div>`).join(''); // the session's gain, over the sign board
  const hot = (!s.lift && (mine.find(p => p.id === jump) || v.epics.find(e => 'e' + e.a === jump))) || A, origin = hot.x + 'px ' + (hot.y + 6) + 'px';
  return `<div style="position:relative;height:${h}px;border:2px solid var(--ink);border-radius:14px;overflow:hidden;background:#5DB8EA">
    <div class="world" style="left:50%;top:${cy}px;transform:translate(${-A.x}px, ${-A.y}px);transition:none"><img src="${s.base}" alt="">
      ${s.rise ? `<img class="rise${/^e/.test(jump) ? ' epic' : ''}" src="${s.rise}" alt="" style="transform-origin:${origin}">` : ''}${s.lift ? `<img class="lift" src="${s.lift}" alt="" style="transform-origin:${origin}">` : ''}${badges}</div></div>`;
}
export const city = {
  render(ctx) {
    const { state, data, today, reward: r } = ctx, a = r.area, rp = r.repair, ids = {}, fresh = {};
    data.areas.forEach((gs, i) => gs.forEach((g, k) => { ids[g] = i + '-' + k; }));
    r.levelUps.forEach(u => { fresh[ids[u.gid]] = 1; });
    const built = byBuilding(r.mastered, data), added = {};
    built.forEach(x => { added[ids[x.gid]] = x.words.length; });
    const inArea = built.find(x => data.areaOf[x.gid] === a), jump = rp ? ids[rp.gid] : inArea ? ids[inArea.gid] : undefined, s = scene(state, data, today, { fresh, jump });
    const n = r.mastered.length, ar = s.vs.area(a), left = ar.left;
    const got = Math.min(ar.mastered, ar.need), gained = Math.min(got, r.mastered.filter(w => data.areas[a].includes(data.byW[w].group)).length), before = got - gained;
    const row = (name, count, words) => `<div style="display:flex;align-items:baseline;gap:8px;font-size:15px;line-height:20px;min-width:0"><span style="flex-shrink:0;font-weight:800">${esc(name)}</span>
        ${count ? `<span style="flex-shrink:0;font-size:13px;font-weight:800" class="muted">${count}</span>` : ''}<span class="grow" style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(words.join(' · '))}</span></div>`;
    const plot = gid => { const [ai, k] = ids[gid].split('-').map(Number), b = s.vs.b[ai][k], bn = bname(data, ai, k); return [bn[0].toUpperCase() + bn.slice(1), b.mastered + '/' + b.size]; };
    const rows = rp ? row(...plot(rp.gid), r.mended) + (rp.left.length ? row('Still broken', '', rp.left) : '') : built.slice(0, 4).map(x => row(...plot(x.gid), x.words)).join('') + (built.length > 4 ? `<div style="font-size:15px;line-height:20px;font-weight:800">+${built.length - 4} more</div>` : '')
      + (r.mended.length ? row('Mended', '', r.mended) : '') + (r.cracked.length ? row('Cracked', '', r.cracked) : ''); // a session that only mended or cracked is not "no new buildings"
    const learning = data.words.filter(w => status(state.words[w.w]) === 'learning').length;
    return `<div class="scr g14 scroll">${rp ? head('Repair done · Word Town', rp.left.length ? (r.mended.length ? r.mended.length + ' mended' : 'Not mended yet') : 'Mended with gold') : head('Session done · Word Town', '+' + n + ' word' + (n === 1 ? '' : 's'))}
      <div class="card pad" style="display:flex;flex-direction:column;gap:8px">
        <div class="between" style="align-items:center"><div style="font-size:17px;line-height:22px;font-weight:800">${esc(AREAS[a].name)}</div><div class="chip">Area ${state.open.indexOf(a) + 1} of 20</div></div>
        ${mapBox(s, a, 268, 150, jump, added)}
      </div>
      <div class="card pad" style="display:flex;flex-direction:column;gap:5px"><div class="lbl s">Today</div>
        ${rows || `<div style="font-size:15px;line-height:20px;font-weight:600">No new buildings yet · ${learning} word${learning === 1 ? '' : 's'} on the way</div>`}</div>
      <div class="card pad" style="display:flex;flex-direction:column;gap:6px">
        <div class="between"><div style="font-size:17px;line-height:22px;font-weight:800">${!left ? 'Area complete' : left + ' word' + (left === 1 ? '' : 's') + ' to lift the fog'}</div><div style="font-size:14px;line-height:20px;font-weight:700" class="muted">${got} / ${ar.need}</div></div>
        <div class="bar" role="img" aria-label="${got} of ${ar.need} words in ${esc(AREAS[a].name)}"><i style="width:${before / ar.need * 100}%"></i><i class="y growx${gained ? '' : ' z'}" style="width:${gained / ar.need * 100}%;${gained ? 'min-width:8px' : ''}"></i></div>
      </div>
      <div class="grid2 pb4" style="margin-top:auto"><button class="btn big" data-act="see">See village</button><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: {
    see: ctx => leave(ctx, 'town'), // a seal won this session still shows on the way to the village
    cont: ctx => leave(ctx)
  }
};
export function byBuilding(mastered, data) {
  const m = {};
  mastered.forEach(w => { const g = data.byW[w].group; (m[g] = m[g] || []).push(w); });
  return Object.keys(m).map(gid => ({ gid, words: m[gid] })).sort((x, y) => y.words.length - x.words.length);
}
// to 'town': the area choice is not queued; Home still asks for it
function leave(ctx, to = 'home') { const st = ctx.state; ctx.unlockTo = to; ctx.unlockQueue = [...ctx.reward.seals.map(seal => ({ seal })), ...(to === 'home' && (ctx.reward.opened.length || choices(st).length) ? [{ n: st.areasDone }] : [])]; nextUnlock(ctx); }
function nextUnlock(ctx) { const p = ctx.unlockQueue && ctx.unlockQueue.shift(); if (p) return ctx.go(p.seal ? 'seal' : 'unlock', p); const to = ctx.unlockTo || 'home'; ctx.unlockTo = null; ctx.go(to); }
export const seal = {
  render(ctx, p) {
    const { state, data } = ctx, g = data.groupById[p.seal], got = data.groups.filter(x => state.seals[x.id]).length - (ctx.unlockQueue || []).filter(x => x.seal).length; // seals still to show are not counted yet
    return `<div class="scr g14 scroll">${head('Root seal · ' + got + ' of ' + data.groups.length, 'Family complete')}
      <div class="card pad" style="flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center">
        ${sealHtml(g, 180)}${sealText(g)}
        <div class="muted" style="font-size:14px;line-height:19px;font-weight:600">All ${(data.byGroup[g.id] || []).length} words in this family mastered</div>
        <span class="chip" style="font-size:15px;line-height:24px">+${C.SEAL_XP} XP</span></div>
      <div class="pb4"><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { cont: nextUnlock }
};
export const unlock = {
  render(ctx, p) {
    const { state, data, today } = ctx, n = p.n, all = n >= 20, a = state.open[all ? 19 : n], pick = choices(state);
    const mastered = data.words.filter(w => status(state.words[w.w]) === 'mastered').length;
    if (pick.length) {
      const b = state.open[n - 1];
      return `<div class="scr g14 scroll">${head('Area ' + n + ' of 20 complete · ' + mastered + ' words', 'Where next?')}
      <div class="card pad" style="display:flex;flex-direction:column;gap:8px"><div style="font-size:17px;line-height:22px;font-weight:800">${esc(AREAS[b].name)}</div>${mapBox(scene(state, data, today), b, 200, 110)}</div>
      <div class="card pad" style="display:flex;flex-direction:column;gap:10px"><div class="lbl s">Choose the fog to lift</div>
        ${pick.map(i => `<button class="btn" data-act="pick" data-a="${i}" style="min-height:52px;padding:8px 14px;justify-content:flex-start;text-align:left;font-size:16px;line-height:21px">${esc(AREAS[i].hint)}</button>`).join('')}</div>
      <div class="pb4" style="margin-top:auto"><button class="btn big" data-act="see">See village</button></div></div>`;
    }
    // the chosen area's fog is drawn still lifting, then animated away
    const s = scene(Object.assign({}, state, { areasDone: all ? 19 : n }), data, today, { lift: !all });
    const names = [0, 1, 2, 3, 4].map(k => bname(data, a, k));
    return `<div class="scr g14 scroll">${head('Area ' + n + ' of 20 complete · ' + mastered + ' words', all ? 'Island complete' : 'Fog lifted')}
      <div class="card pad" style="display:flex;flex-direction:column;gap:8px">
        <div class="between" style="align-items:center"><div style="min-width:0"><div style="font-size:17px;line-height:22px;font-weight:800">${esc(AREAS[a].name)}</div>
          ${AREAS[a].meaning ? `<div class="muted" style="font-size:13px;line-height:17px;font-weight:700">${esc(AREAS[a].meaning)}</div>` : ''}</div><div class="chip">${all ? 'All 20 areas' : 'Area ' + (n + 1) + ' · 5 new plots'}</div></div>
        ${mapBox(s, a, 330, 185)}
      </div>
      ${all ? '' : `<div class="card pad" style="display:flex;flex-direction:column;gap:5px"><div class="lbl s">Now open to build</div>
        <div style="font-size:15px;line-height:20px;font-weight:800">${esc(names.slice(0, 2).join(' · ') + ' · 3 more')}</div>
        ${n === 19 ? pair('The last area', 'on the island') : ''}</div>`}
      <div class="grid2 pb4" style="margin-top:auto"><button class="btn big" data-act="see">See village</button><button class="btn big blue" data-act="cont">Continue</button></div></div>`;
  },
  act: { see: ctx => ctx.go('town'), cont: nextUnlock, pick: (ctx, d) => { chooseArea(ctx.state, +d.a); ctx.save(); ctx.render(); } }
};
