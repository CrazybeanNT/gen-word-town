import { esc, nav } from '../ui.js';
import { scene, bname, groupLabel, light, clockMin, sunTimes, badge, tagSpot, AREAS } from '../map.js';
import { status, repairable } from '../scheduler.js';
import { unlock } from '../audio.js';
import { W, H, INK, PAPER, YELLOW, BLUE, MUTED } from '../art.js';
import { C } from '../constants.js';
const ui = { view: 'area', area: -1, sel: '', phase: '' };
let RAIN = '', tick;
const STARS = [[18, 52, 1.6], [31, 96, 1.2], [44, 44, 1.2], [57, 80, 1.8], [69, 40, 1.2], [80, 112, 1.4], [92, 62, 1.6], [8, 128, 1.2], [63, 132, 1.2]].map(([x, y, r]) => `<circle cx="${x}%" cy="${y}" r="${r}"/>`).join('');
for (let y = 16; y < 1400; y += 44) for (let x = 20 + (y % 88 ? 26 : 0); x < 600; x += 52) RAIN += 'M' + x + ' ' + y + 'l-5 12';

export function render(ctx) {
  const s = scene(ctx.state, ctx.data, ctx.today), mastered = ctx.data.words.filter(w => status(ctx.state.words[w.w]) === 'mastered').length;
  return `<div class="scr tabbed g12">
    <div class="row" style="height:48px;flex-shrink:0">
      <div class="grow" style="display:flex;flex-direction:column"><h1 style="font-size:22px;line-height:26px;font-weight:800">Word Town</h1>
        <div style="font-size:13px;line-height:16px;font-weight:700" class="muted">${mastered} words · ${s.vs.done} of 20 areas complete</div></div>
    </div>
    <div class="map" id="map">
      <div class="world"><img src="${s.base}" alt=""></div>
      <div class="wash"></div><div class="wash glow"></div>
      <svg id="stars" width="100%" height="150" fill="${PAPER}" aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none">${STARS}</svg>
      <div class="world" id="world"><img class="nightimg" src="${s.night}" alt=""><div id="hits"></div></div>
      <svg id="sky" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="position:absolute;pointer-events:none;overflow:visible"></svg>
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
  clearInterval(tick); // a minute timer, not animation frames: the light moves slowly and the battery lasts
  tick = setInterval(() => { const L = sky(); if (!L) clearInterval(tick); else if (L.phase !== ui.phase) update(ctx); }, 60000);
}
const SUN = c => `<circle cx="16" cy="16" r="7" fill="${c}"/><path d="M16 2.5v3.5M16 26v3.5M2.5 16H6M26 16h3.5M6.5 6.5L9 9M23 23l2.5 2.5M6.5 25.5L9 23M23 9l2.5-2.5"/>`;
const MOON = `<path d="M19 4.5A11.5 11.5 0 1 0 27.5 21A9.5 9.5 0 0 1 19 4.5z" fill="${PAPER}"/>`;
const look = () => light(clockMin(), sunTimes());
function sky(VW = 0, VH = 0) {
  const map = document.getElementById('map'); if (!map) return null;
  const L = look(), body = document.getElementById('sky'), [wash, glow] = map.querySelectorAll('.wash');
  VW = VW || map.clientWidth; VH = VH || map.clientHeight;
  const x = Math.round(VW * (0.1 + 0.8 * L.arc)), y = Math.round(50 + Math.min(76, VH * 0.18) * (1 - L.alt)), low = 1 - L.alt;
  wash.style.background = `linear-gradient(${L.top}, ${L.bottom} 40%)`; // the top colour stays in the sky, so the ground keeps its own colour
  glow.style.background = L.ga ? `radial-gradient(circle at ${x}px ${y}px, ${L.glow}${Math.round(L.ga * 255).toString(16).padStart(2, '0')}, ${L.glow}00 80%)` : 'none';
  map.querySelector('.nightimg').style.opacity = L.lamps;
  document.getElementById('stars').style.opacity = L.stars;
  body.innerHTML = L.body === 'sun' ? SUN(L.color) : MOON;
  body.style.left = x - 16 + 'px'; body.style.top = y - 16 + 'px';
  body.style.transform = L.body === 'sun' ? `scale(${(1 + 0.5 * low).toFixed(2)})` : '';
  body.style.filter = `drop-shadow(0 0 ${Math.round(L.body === 'sun' ? 3 + 9 * low : 6)}px ${L.color})`;
  return L;
}

function update(ctx) {
  const { state, data, today } = ctx, s = scene(state, data, today), v = s.v, vs = s.vs, map = document.getElementById('map');
  if (!map) return;
  const island = ui.view === 'island', L = look(), night = L.phase === 'night';
  ui.phase = L.phase;
  const picked = v.areas[ui.area] ? ui.area : v.cur, shown = v.areas[picked].state === 'fog' ? v.cur : picked, A = v.areas[shown];
  const mine = v.plots.filter(p => p.a === shown);
  const secret = v.secrets.find(x => 's' + x.a === ui.sel && !x.found && x.a === shown);
  const sel = mine.find(p => p.id === ui.sel) || mine.find(p => p.n < C.LEVELS) || mine[0];
  const short = g => groupLabel(data, g);
  const hit = (x, y, w, h, on, mark, fs, lh, aria, bg, color, data) =>
    `<button class="hit" ${data} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" aria-label="${esc(aria)}" aria-pressed="${on}">${mark ? `<span style="background:${bg};color:${color};font-size:${fs}px;line-height:${lh}px">${esc(mark)}</span>` : ''}</button>`;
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
    const near = v.plots.slice().sort((p, q) => p.y - q.y);
    hits = v.plots.map(p => {
      const b = vs.b[p.a][p.k], bd = badge(b);
      return hit(p.x - 28, p.y - 48, 56, 68, p === sel && !secret, '', 12, 18, // the number is on the building's own sign board
        bname(data, p.a, p.k) + ', ' + (data.groupById[p.group] ? data.groupById[p.group].name : '') + ', ' + b.mastered + ' of ' + b.size + ' words mastered, ' + bd.state, bd.bg, bd.color, `data-act="plot" data-id="${p.id}"`);
    }).join('') + v.secrets.filter(x => !x.found).map(x => hit(x.x - 28, x.y - 46, 56, 68, x === secret, '?', 12, 18, 'Secret lot', INK, YELLOW, `data-act="plot" data-id="s${x.a}"`)).join('') +
      // over the tap boxes: each building's own drawing, back to front, then the sign boards, so a tap on what shows picks what shows
      `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="#000" fill-opacity="0" stroke="none">` +
      near.map(p => p.body ? `<path data-act="plot" data-id="${p.id}" pointer-events="fill" d="${p.body}"/>` : '').join('') +
      near.map(p => p.sign ? `<path data-act="plot" data-id="${p.id}" pointer-events="fill" d="${p.sign.d}"/>` : '').join('') + '</svg>' +
      // the boards themselves: over the night wash, so they read the same at any hour, and each can hide under a name tag
      `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round">` +
      near.map(p => p.sign ? `<g class="sgn" data-act="plot" data-id="${p.id}" pointer-events="visiblePainted">${p.sign.svg}</g>` : '').join('') + '</svg>';
    if (secret) info = { title: 'Secret lot', chip: 'Hidden', chipBg: INK, chipColor: YELLOW, sub: AREAS[shown].name, words: 'Something stands here once the area is complete', note: '' };
    else {
      const g = data.groupById[sel.group] || { name: sel.name }, b = vs.b[sel.a][sel.k], bn = bname(data, sel.a, sel.k);
      const words = (data.byGroup[sel.group] || []).map(w => `<span class="st-${status(state.words[w.w])[0]}">${esc(w.w)}</span>`).join(' · ');
      const bd = badge(b);
      info = { title: bn[0].toUpperCase() + bn.slice(1), chip: bd.text, chipBg: bd.bg, chipColor: bd.color, state: bd.state,
        roots: roots(g.name), words, fix: fixHtml(state, data, sel.group, today) };
    }
  }
  document.getElementById('info').innerHTML = `<div class="between" style="align-items:center"><div style="min-width:0;display:flex;align-items:baseline;gap:8px"><div style="min-width:0;font-size:19px;line-height:24px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(info.title)}</div>${info.state ? `<div class="muted" style="flex-shrink:0;font-size:13px;line-height:17px;font-weight:700">${esc(info.state)}</div>` : ''}</div><div class="chip" style="background:${info.chipBg};color:${info.chipColor}">${esc(info.chip)}</div></div>
    ${info.fix || ''}
    ${info.sub ? `<div style="font-size:13px;line-height:17px;font-weight:700" class="muted">${esc(info.sub)}</div>` : ''}
    ${info.roots ? `<div style="font-size:13px;line-height:17px;font-weight:500;white-space:nowrap">${info.roots}</div>` : ''}
    <div style="font-size:14px;line-height:19px;font-weight:500">${info.words}</div>
    ${info.note ? `<div style="font-size:13px;line-height:17px;font-weight:700" class="muted">${esc(info.note)}</div>` : ''}`;
  // measure after #info is filled: a tall card shrinks the map
  const VW = map.clientWidth, VH = map.clientHeight, sc = island ? Math.min(VW / W, VH / H) : 1;
  const tx = island ? Math.round((VW - W * sc) / 2) : Math.round(VW / 2 - A.x), ty = island ? Math.round((VH - H * sc) / 2) : Math.round(VH * 0.52 - A.y);
  map.querySelectorAll('.world').forEach(w => { w.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`; });
  sky(VW, VH);
  document.getElementById('hits').innerHTML = hits;
  // a long picked label can spill past the map edge; nudge it back in, again once the font has loaded and widened it
  const keepIn = () => {
    const lab = map.querySelector('.hit[aria-pressed="true"] span'); if (!lab) return;
    lab.style.transform = '';
    // measured where the world is heading, not where its transition has got to
    const m = map.getBoundingClientRect(), r = lab.getBoundingClientRect(), w = document.getElementById('world').getBoundingClientRect(), k = sc * W / w.width, pad = 6;
    const left = m.left + tx + (r.left - w.left) * k, right = left + r.width * k;
    const dx = left < m.left + pad ? m.left + pad - left : right > m.right - pad ? m.right - pad - right : 0;
    if (dx) lab.style.transform = `translateX(${dx / sc}px)`;
  };
  keepIn(); if (document.fonts) document.fonts.ready.then(keepIn);
  const pin = document.getElementById('pin'), at = secret || sel;
  pin.hidden = island || !at;
  if (at && !island) {
    pin.textContent = secret ? 'secret' : bname(data, sel.a, sel.k);
    const place = () => {
      const pr = pin.getBoundingClientRect(), memo = s.tagAt || (s.tagAt = new Map()), key = (secret ? 's' + secret.a : sel.id) + '|' + Math.round(pr.width / sc);
      if (!memo.has(key)) {
        const tags = v.secrets.filter(x => !x.found && x !== secret).map(x => ({ id: 's' + x.a, x0: x.x - 14, x1: x.x + 14, y0: x.y, y1: x.y + 22 }))
          .concat(v.plots.filter(p => p.sign).map(p => ({ id: p.id, cost: p === at ? 1e8 : 1000, x0: p.sign.face[0], y0: p.sign.face[1], x1: p.sign.face[2], y1: p.sign.box[3] + 1, P: p.sign.P, post: p.sign.post })));
        const t = tagSpot(secret ? [at.x - 14, at.y - 22, at.x + 14, at.y + 22] : sel.box, pr.width / sc, pr.height / sc, tags);
        memo.set(key, { x: t.x, y: t.y, hide: t.hide.map(h => h.id) });
      }
      const spot = memo.get(key);
      pin.style.left = (tx + spot.x) + 'px'; pin.style.top = (ty + spot.y) + 'px';
      map.querySelectorAll('.hit[data-act=plot], .sgn').forEach(e => e.classList.toggle('under', spot.hide.includes(e.dataset.id)));
    };
    place(); if (document.fonts) document.fonts.ready.then(place);
  }
  const ar = vs.area(vs.cur), left = ar.left;
  document.getElementById('banner').textContent = !s.alive ? 'Rain · play today to bring them back out' : night ? 'Night · lit windows were reviewed today' :
    vs.done >= data.areas.length ? 'All 20 areas complete' : 'Area ' + (vs.cur + 1) + ' of 20 · ' + left + ' word' + (left === 1 ? '' : 's') + ' to lift the fog';
  map.querySelectorAll('[data-act=view]').forEach(b => { const on = b.dataset.v === ui.view; b.classList.toggle('on', on); b.classList.toggle('blue', on); b.setAttribute('aria-pressed', on); });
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
  area: (ctx, d) => { ui.area = +d.a; ui.sel = ''; update(ctx); },
  repair: (ctx, d) => { unlock(); ctx.startSession(false, d.g); },
  plot: (ctx, d) => { ui.sel = d.id; ui.area = +d.id.replace('s', '').split('-')[0]; update(ctx); }
};
export const resize = update;
