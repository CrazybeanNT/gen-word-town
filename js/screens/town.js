import { esc, ic, nav } from '../ui.js';
import { scene, bname, groupLabel, isNight, AREAS } from '../map.js';
import { status, repairable } from '../scheduler.js';
import { unlock } from '../audio.js';
import { W, H, INK, PAPER, YELLOW, BLUE, RED, MUTED } from '../art.js';
import { C } from '../constants.js';
const ui = { view: 'area', area: -1, sel: '', night: null };
let RAIN = '';
for (let y = 16; y < 1400; y += 44) for (let x = 20 + (y % 88 ? 26 : 0); x < 600; x += 52) RAIN += 'M' + x + ' ' + y + 'l-5 12';

export function render(ctx) {
  const s = scene(ctx.state, ctx.data, ctx.today), mastered = ctx.data.words.filter(w => status(ctx.state.words[w.w]) === 'mastered').length;
  return `<div class="scr tabbed g12">
    <div class="row" style="height:48px;flex-shrink:0">
      <div class="grow" style="display:flex;flex-direction:column"><h1 style="font-size:22px;line-height:26px;font-weight:800">Word Town</h1>
        <div style="font-size:13px;line-height:16px;font-weight:700" class="muted">${mastered} words · ${s.vs.done} of 20 areas complete</div></div>
      <button class="btn sq" data-act="night" aria-label="Night view" aria-pressed="false">${ic('moon')}</button>
    </div>
    <div class="map" id="map">
      <div class="dim" hidden></div>
      <div class="world" id="world"><img src="${s.base}" alt=""><img class="nightimg" src="${s.night}" alt="" hidden><div id="hits"></div></div>
      ${s.alive ? '' : `<svg width="100%" height="100%" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none"><path d="${RAIN}"/></svg>`}
      <div id="pin" style="position:absolute;transform:translate(-50%,-100%);padding:0 10px;border:2px solid var(--paper);border-radius:14px;background:var(--ink);color:var(--g);font-size:13px;line-height:22px;font-weight:800;white-space:nowrap;pointer-events:none"></div>
      <div id="banner" style="position:absolute;left:8px;top:8px;max-width:calc(100% - 16px);padding:0 10px;border:2px solid var(--ink);border-radius:14px;background:var(--paper);font-size:12px;line-height:20px;font-weight:800;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>
      <div style="position:absolute;right:8px;bottom:12px;display:flex;gap:8px">
        <button class="btn" data-act="view" data-v="area" style="width:76px;height:44px;font-size:15px">Area</button>
        <button class="btn" data-act="view" data-v="island" style="width:76px;height:44px;font-size:15px">Island</button>
      </div>
    </div>
    <div class="card" id="info" style="flex-shrink:0;max-height:168px;overflow-y:auto;padding:10px 14px;display:flex;flex-direction:column;gap:3px" aria-live="polite"></div>
  </div>${nav('town')}`;
}
export function mount(ctx) {
  const map = document.getElementById('map');
  map.addEventListener('scroll', () => { map.scrollLeft = 0; map.scrollTop = 0; }); // a focused hit target must not scroll the clipped map
  update(ctx);
}

function update(ctx) {
  const { state, data, today } = ctx, s = scene(state, data, today), v = s.v, vs = s.vs, map = document.getElementById('map');
  if (!map) return;
  const VW = map.clientWidth, VH = map.clientHeight, island = ui.view === 'island', night = ui.night === null ? isNight() : ui.night;
  const picked = v.areas[ui.area] ? ui.area : v.cur, shown = v.areas[picked].state === 'fog' ? v.cur : picked, A = v.areas[shown];
  const sc = island ? Math.min(VW / W, VH / H) : 1;
  const tx = island ? Math.round((VW - W * sc) / 2) : Math.round(VW / 2 - A.x), ty = island ? Math.round((VH - H * sc) / 2) : Math.round(VH * 0.52 - A.y);
  const mine = v.plots.filter(p => p.a === shown);
  const secret = v.secrets.find(x => 's' + x.a === ui.sel && !x.found && x.a === shown);
  const sel = mine.find(p => p.id === ui.sel) || mine.find(p => p.n < C.LEVELS) || mine[0];
  const short = g => groupLabel(data, g);
  const hit = (x, y, w, h, on, mark, fs, lh, aria, bg, color, data) =>
    `<button class="hit" ${data} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" aria-label="${esc(aria)}" aria-pressed="${on}"><span style="background:${bg};color:${color};font-size:${fs}px;line-height:${lh}px">${esc(mark)}</span></button>`;
  let hits, info;
  if (island) {
    hits = v.areas.map(a => {
      const on = a.i === picked, bg = a.state === 'done' ? BLUE : a.state === 'cur' ? INK : PAPER, color = a.state === 'done' ? PAPER : a.state === 'cur' ? YELLOW : MUTED;
      return hit(a.x - 100, a.y - 75, 200, 124, on, on ? (a.i + 1) + ' · ' + AREAS[a.i].name : String(a.i + 1), 32, 44, 'Area ' + (a.i + 1) + ', ' + AREAS[a.i].name, bg, color, `data-act="area" data-a="${a.i}"`);
    }).join('');
    const st = v.areas[picked].state, ar = vs.area(picked), next = AREAS[picked + 1], left = ar.left;
    info = { title: (picked + 1) + ' · ' + AREAS[picked].name,
      chip: st === 'done' ? 'Complete' : st === 'cur' ? Math.min(ar.mastered, ar.need) + ' / ' + ar.need + ' words' : 'In the fog',
      chipBg: st === 'done' ? BLUE : st === 'cur' ? INK : PAPER, chipColor: st === 'done' ? PAPER : st === 'cur' ? YELLOW : INK,
      sub: 'Area ' + (picked + 1) + ' of 20' + (AREAS[picked].meaning ? ' · ' + AREAS[picked].meaning : ''),
      words: esc(data.areas[picked].map(short).join(' · ')),
      note: st === 'fog' ? 'Opens when ' + AREAS[picked - 1].name + ' is complete' : next ? (st === 'done' ? 'Lifted the fog on ' + next.name : left + ' more word' + (left === 1 ? '' : 's') + ' lift the fog on ' + next.name) : 'The last area on the island' };
  } else {
    hits = v.plots.map(p => {
      const b = vs.b[p.a][p.k], bg = !p.built ? PAPER : b.worn ? RED : p.done ? BLUE : INK, color = !p.built ? INK : b.worn || p.done ? PAPER : YELLOW;
      return hit(p.x - 28, p.y - 48, 56, 68, p === sel && !secret, !p.built ? '+' : b.worn ? '!' : b.mastered + '/' + b.size, 12, 18,
        bname(data, p.a, p.k) + ', ' + (data.groupById[p.group] ? data.groupById[p.group].name : '') + ', ' + b.mastered + ' of ' + b.size + ' words mastered', bg, color, `data-act="plot" data-id="${p.id}"`);
    }).join('') + v.secrets.filter(x => !x.found).map(x => hit(x.x - 28, x.y - 46, 56, 68, x === secret, '?', 12, 18, 'Secret lot', INK, YELLOW, `data-act="plot" data-id="s${x.a}"`)).join('');
    if (secret) info = { title: 'Secret lot', chip: 'Hidden', chipBg: INK, chipColor: YELLOW, sub: AREAS[shown].name, words: 'Something stands here once the area is complete', note: '' };
    else {
      const g = data.groupById[sel.group] || { name: sel.name }, b = vs.b[sel.a][sel.k], bn = bname(data, sel.a, sel.k);
      const words = (data.byGroup[sel.group] || []).map(w => `<span class="st-${status(state.words[w.w])[0]}">${esc(w.w)}</span>`).join(' · ');
      info = { title: bn[0].toUpperCase() + bn.slice(1), chip: b.mastered + '/' + b.size,
        chipBg: !sel.built ? PAPER : b.worn ? RED : sel.done ? BLUE : INK, chipColor: !sel.built ? INK : b.worn || sel.done ? PAPER : YELLOW,
        roots: roots(g.name), words, fix: fixHtml(state, data, sel.group, today) };
    }
  }
  const world = document.getElementById('world');
  world.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`;
  document.getElementById('hits').innerHTML = hits;
  // a long picked label can spill past the map edge; nudge it back in, again once the font has loaded and widened it
  const keepIn = () => {
    const lab = map.querySelector('.hit[aria-pressed="true"] span'); if (!lab) return;
    lab.style.transform = '';
    const m = map.getBoundingClientRect(), r = lab.getBoundingClientRect(), pad = 6;
    const dx = r.left < m.left + pad ? m.left + pad - r.left : r.right > m.right - pad ? m.right - pad - r.right : 0;
    if (dx) lab.style.transform = `translateX(${dx / sc}px)`;
  };
  keepIn(); if (document.fonts) document.fonts.ready.then(keepIn);
  world.querySelector('.nightimg').hidden = !night;
  map.querySelector('.dim').hidden = !night;
  const pin = document.getElementById('pin'), at = secret || sel;
  pin.hidden = island || !at;
  if (at && !island) {
    pin.style.left = (tx + at.x) + 'px';
    pin.style.top = (ty + at.y - (secret ? 30 : sel.built ? sel.stage * 16 + 44 : 34)) + 'px';
    pin.textContent = secret ? 'secret' : bname(data, sel.a, sel.k);
  }
  const ar = vs.area(vs.cur), left = ar.left;
  document.getElementById('banner').textContent = !s.alive ? 'Rain · play today to bring them back out' : night ? 'Night · lit windows were reviewed today' :
    vs.done >= data.areas.length ? 'All 20 areas complete' : 'Area ' + (vs.cur + 1) + ' of 20 · ' + left + ' word' + (left === 1 ? '' : 's') + ' to lift the fog';
  map.querySelectorAll('[data-act=view]').forEach(b => { const on = b.dataset.v === ui.view; b.classList.toggle('on', on); b.classList.toggle('blue', on); b.setAttribute('aria-pressed', on); });
  const nb = document.querySelector('[data-act=night]');
  nb.classList.toggle('on', night); nb.classList.toggle('blue', night); nb.setAttribute('aria-pressed', night);
  document.getElementById('info').innerHTML = `<div class="between" style="align-items:center"><div style="min-width:0;font-size:19px;line-height:24px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(info.title)}</div><div class="chip" style="background:${info.chipBg};color:${info.chipColor}">${esc(info.chip)}</div></div>
    ${info.fix || ''}
    ${info.sub ? `<div style="font-size:13px;line-height:17px;font-weight:700" class="muted">${esc(info.sub)}</div>` : ''}
    ${info.roots ? `<div style="font-size:13px;line-height:17px;font-weight:500;white-space:nowrap">${info.roots}</div>` : ''}
    <div style="font-size:14px;line-height:19px;font-weight:500">${info.words}</div>
    ${info.note ? `<div style="font-size:13px;line-height:17px;font-weight:700" class="muted">${esc(info.note)}</div>` : ''}`;
}
export function fixHtml(state, data, gid, today) {
  const ws = data.byGroup[gid] || [], rec = w => state.words[w.w], list = a => esc(a.map(w => w.w).join(' · '));
  const broken = ws.filter(w => rec(w) && rec(w).rl), gold = ws.filter(w => rec(w) && rec(w).gold), n = broken.filter(w => repairable(rec(w), today)).length;
  const line = (lbl, txt) => `<div style="font-size:14px;line-height:19px;font-weight:500"><b style="font-weight:800">${lbl}</b> ${txt}</div>`;
  let h = '';
  if (broken.length) h += line('Broken by', list(broken)) + (n ? `<button class="btn mid blue" data-act="repair" data-g="${esc(gid)}" style="padding:0 14px;align-self:flex-start">Repair · ${n} word${n === 1 ? '' : 's'}</button>`
    : `<div style="font-size:13px;line-height:17px;font-weight:700" class="muted">${broken.some(w => rec(w).rp) ? 'Scaffolding is up · finish the repair tomorrow' : 'Practised today · repair it tomorrow'}</div>`);
  if (gold.length) h += line('Won back', list(gold));
  return h;
}
// "grex · pecus · flock, cattle" -> grex flock · pecus cattle; names whose roots and glosses don't pair up stay as written
export function roots(name) {
  const p = name.split(' · '), r = p.slice(0, -1), gl = p.length > 1 ? p[p.length - 1].split(/,\s*/) : [];
  if (r.length === 1) return `<b style="font-weight:800">${esc(r[0])}</b> ${esc(p[1])}`;
  if (r.length > 1 && r.length === gl.length) return r.map((x, i) => `<b style="font-weight:800">${esc(x)}</b> ${esc(gl[i])}`).join(' · ');
  return esc(name);
}
export const act = {
  view: (ctx, d) => { ui.view = d.v; update(ctx); },
  night: ctx => { ui.night = !(ui.night === null ? isNight() : ui.night); update(ctx); },
  area: (ctx, d) => { ui.area = +d.a; ui.sel = ''; update(ctx); },
  repair: (ctx, d) => { unlock(); ctx.startSession(false, d.g); },
  plot: (ctx, d) => { ui.sel = d.id; ui.area = +d.id.replace('s', '').split('-')[0]; update(ctx); }
};
export const resize = update;
