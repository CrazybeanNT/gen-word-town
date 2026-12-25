import { esc, nav } from '../ui.js?v=44';
import { scene, place, bname, groupLabel, light, clockMin, sunTimes, badge, epicName, live, hasOwn, panZoom, zoomLimit, nearestArea, AREAS } from '../map.js?v=44';
import { ISLE, total } from '../village.js?v=44';
import { epicState, epicProgress, riddle, isRound, steps } from '../epic.js?v=44';
import { status } from '../scheduler.js?v=44';
import { unlock } from '../audio.js?v=44';
import { W, H, INK, PAPER, YELLOW, BLUE, MUTED, EPICS } from '../art.js?v=44';
import { C } from '../constants.js?v=44';
import { pick, vary } from '../fx.js?v=44';
import { streakChip, quillActs, pauseOffscreen } from '../quill.js?v=44';
const ui = { view: 'area', area: -1, sel: '', hop: '', words: '', phase: '', tour: -1, at: null, isle: -1 }; // hop: just tapped; words: the building whose word list is open; isle: the island sailed to, or -1 for the one being built on
const far = state => state.open.some(a => a >= ISLE);
const view = ctx => scene(ctx.state, ctx.data, ctx.today, far(ctx.state) && ui.isle >= 0 ? { isle: ui.isle } : {});
let RAIN = '', tick, here = {};
const STARS = [[18, 52, 1.6], [31, 96, 1.2], [44, 44, 1.2], [57, 80, 1.8], [69, 40, 1.2], [80, 112, 1.4], [92, 62, 1.6], [8, 128, 1.2], [63, 132, 1.2]].map(([x, y, r]) => `<circle cx="${x}%" cy="${y}" r="${r}"/>`).join('');
for (let y = 16; y < 1400; y += 44) for (let x = 20 + (y % 88 ? 26 : 0); x < 600; x += 52) RAIN += 'M' + x + ' ' + y + 'l-5 12';

const layer = (id, inner = '') => `<svg id="${id}" width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;
export function render(ctx) {
  ui.isle = -1;
  const s = view(ctx), mastered = ctx.data.words.filter(w => status(ctx.state.words[w.w]) === 'mastered').length;
  return `<div class="scr tabbed g12">
    <div class="row" style="height:48px;flex-shrink:0">
      <div class="grow" style="display:flex;flex-direction:column"><h1 style="font-size:22px;line-height:26px;font-weight:800;white-space:nowrap">Word Town</h1>
        <div style="font-size:13px;line-height:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" class="muted">${mastered} words · ${s.vs.done} of ${total(ctx.state, ctx.data)} areas complete</div></div>
      ${streakChip(ctx.state, ctx.today)}
    </div>
    <div class="map" id="map">
      <div class="world"><img src="${s.floor}" alt="" style="${place(s.v)}"><img src="${s.base}" alt="" style="${place(s.v)}">${layer('live')}</div>
      <div class="wash"></div><div class="wash glow"></div>
      <svg id="stars" width="100%" height="150" fill="${PAPER}" aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none">${STARS}</svg>
      <div class="world" id="world"><img class="nightimg" src="${s.night}" alt="" style="${place(s.v)}"><div id="hits"></div></div>
      <svg id="sky" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="position:absolute;pointer-events:none;overflow:visible"></svg>
      ${s.alive ? '' : `<svg width="100%" height="100%" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none"><path d="${RAIN}"/></svg>`}
      <div id="banner" style="position:absolute;left:8px;top:8px;max-width:calc(100% - 64px);padding:0 10px;border:2px solid var(--ink);border-radius:14px;background:var(--paper);font-size:12px;line-height:20px;font-weight:800;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>
      <button class="btn" data-act="tour" aria-label="How the village works" style="position:absolute;right:8px;top:8px;width:40px;height:40px;font-size:18px">?</button>
      <div style="position:absolute;right:8px;bottom:12px;display:flex;gap:8px">
        ${far(ctx.state) ? '<button class="btn" data-act="sail" aria-label="Sail to the other island" style="width:76px;height:44px;font-size:15px">Sail</button>' : ''}
        <button class="btn" data-act="view" data-v="area" style="width:76px;height:44px;font-size:15px">Area</button>
        <button class="btn" data-act="view" data-v="island" style="width:76px;height:44px;font-size:15px">Island</button>
      </div>
    </div>
    <div class="card" id="info" style="flex-shrink:0;max-height:168px;overflow-y:auto;padding:10px 14px;display:flex;flex-direction:column;gap:3px" aria-live="polite"></div>
  </div>${nav('town')}`;
}
export function mount(ctx, app) {
  pauseOffscreen(app);
  const map = document.getElementById('map');
  map.addEventListener('scroll', () => { map.scrollLeft = 0; map.scrollTop = 0; }); // a focused hit target must not scroll the clipped map
  const pts = new Map();
  let g = null, dragged = false, rest, up = null;
  const local = (x, y) => { const r = map.getBoundingClientRect(); return [x - r.left - map.clientLeft - here.VW / 2, y - r.top - map.clientTop - here.VH * 0.52]; };
  const fingers = () => { const [a, b = a] = [...pts.values()]; return { c: local((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; };
  // each finger that lands or lifts restarts the gesture from where the map is, so the fingers still down keep their hold
  const start = () => { g = pts.size && ui.view === 'area' ? { at: [here.ax, here.ay, here.z], ...fingers() } : null; };
  const settle = () => {
    map.classList.remove('pan');
    const a = nearestArea(here.areas, here.ax, here.ay);
    if (a !== here.shown) { ui.area = a; ui.sel = ''; }
    update(ctx);
  };
  map.addEventListener('pointerdown', e => {
    if (e.isPrimary) { pts.clear(); dragged = false; } // a first finger starts afresh, even if a lift was never reported
    if (ui.view !== 'area') return;
    pts.set(e.pointerId, [e.clientX, e.clientY]); start();
    if (pts.size > 1) dragged = true; // a pinch is never a tap
  });
  map.addEventListener('pointermove', e => {
    if (!g || !pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    const f = fingers(), z = g.at[2];
    if (!dragged && Math.hypot(f.c[0] - g.c[0], f.c[1] - g.c[1]) < 8) return;
    dragged = true; map.setPointerCapture(e.pointerId); map.classList.add('pan');
    aim(map, panZoom(here.areas, g.at, z, g.d ? zoomLimit(z * f.d / g.d, here.VW, here.VH, here.vb) : z, g.c, f.c));
  });
  const drop = e => {
    if (!pts.delete(e.pointerId)) return;
    start();
    if (!pts.size && dragged) settle();
  };
  map.addEventListener('pointerup', e => { up = e.pointerType === 'touch' ? [e.clientX, e.clientY] : null; drop(e); }); map.addEventListener('pointercancel', drop);
  map.addEventListener('click', e => {
    const at = up; up = null;
    if (dragged) { dragged = false; e.stopPropagation(); return; } // a drag is never a tap
    // the browser can nudge a tap's click onto a neighbour's larger tap box, which zoomed out is a near miss; pick what is under the finger
    const t = at && e.isTrusted && document.elementFromPoint(...at);
    if (t && t !== e.target) { e.stopPropagation(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  }, true);
  // a trackpad pinch arrives as ctrl+wheel
  map.addEventListener('wheel', e => {
    if (!e.ctrlKey || ui.view !== 'area') return;
    e.preventDefault(); map.classList.add('pan');
    const c = local(e.clientX, e.clientY);
    aim(map, panZoom(here.areas, [here.ax, here.ay], here.z, zoomLimit(here.z * Math.exp(-e.deltaY / 100), here.VW, here.VH, here.vb), c, c));
    clearTimeout(rest); rest = setTimeout(settle, 250);
  }, { passive: false });
  if (!ctx.state.toured) ui.tour = 0;
  ui.at = null; ui.words = '';
  update(ctx);
  clearInterval(tick); // a minute timer, not animation frames: the light moves slowly and the battery lasts
  tick = setInterval(() => { const L = sky(); if (!L) clearInterval(tick); else if (L.phase !== ui.phase) update(ctx); }, 60000);
}
function aim(map, at) {
  ui.at = at; [here.ax, here.ay, here.z] = at;
  const [tx, ty] = origin(here, at);
  map.querySelectorAll('.world').forEach(w => { w.style.transform = `translate(${tx}px, ${ty}px) scale(${at[2]})`; });
  map.style.setProperty('--k', 1 / at[2]);
}
const origin = ({ VW, VH }, [ax, ay, z]) => [Math.round(VW / 2 - ax * z), Math.round(VH * 0.52 - ay * z)];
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
  const { state, data, today } = ctx, s = view(ctx), v = s.v, vs = s.vs, map = document.getElementById('map'), B = v.vb;
  if (!map) return;
  map.querySelectorAll('.world > img').forEach((img, i) => { const u = [s.floor, s.base, s.night][i]; if (img.getAttribute('src') !== u) { img.src = u; img.style.cssText = place(v); } }); // after a sail
  const island = ui.view === 'island', L = look(), night = L.phase === 'night';
  ui.phase = L.phase;
  const home = v.areas[v.cur] ? v.cur : state.open.findLast(a => v.areas[a]); // on the other island: its last area opened
  const picked = v.areas[ui.area] ? ui.area : home, shown = v.areas[picked].state === 'fog' ? home : picked, A = v.areas[shown];
  const mine = v.plots.filter(p => p.a === shown);
  const secret = v.secrets.find(x => 's' + x.a === ui.sel && !x.found && x.a === shown), epic = v.epics.find(e => 'e' + e.a === ui.sel && e.a === shown);
  const sel = mine.find(p => p.id === ui.sel) || mine.find(p => p.n < C.LEVELS) || mine[0];
  const at = secret ? '' : epic ? ui.sel : sel.id, P = v.parts[at], tap = ui.hop === at && !island && P && !(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); ui.hop = '';
  const worn = epic ? epic.dark : !!(sel.worn), lit = live(v, island ? '' : at, tap ? pick(at, epic ? 'epic' : sel.group, hasOwn(v, at), worn) : '');
  document.getElementById('live').innerHTML = lit.art;
  // while a building moves, the image has a hole where the live layer draws that corner again; a tap in between simply starts over
  const img = map.querySelectorAll('.world > img')[1], h = lit.hole; clearTimeout(ui.done);
  img.style.clipPath = h ? `path(evenodd, "M-9 -9H9999V9999H-9zM${h[0] - (v.isle ? B[0] : 0)} ${h[1] - (v.isle ? B[1] : 0)}h${h[2]}v${h[3]}h${-h[2]}z")` : '';
  if (h) ui.done = setTimeout(() => { const l = document.getElementById('live'); img.style.clipPath = ''; if (l) l.innerHTML = ''; }, 1250);
  const short = g => groupLabel(data, g);
  const hit = (x, y, w, h, on, mark, fs, lh, aria, bg, color, data) =>
    `<button class="hit" ${data} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" aria-label="${esc(aria)}" aria-pressed="${on}">${mark ? `<span style="background:${bg};color:${color};font-size:${fs}px;line-height:${lh}px">${esc(mark)}</span>` : ''}</button>`;
  let hits, info;
  if (island) {
    hits = v.areas.map(a => {
      const on = a.i === picked, bg = a.state === 'done' ? BLUE : a.state === 'cur' ? INK : PAPER, color = a.state === 'done' ? PAPER : a.state === 'cur' ? YELLOW : MUTED;
      return hit(a.x - 100, a.y - 75, 200, 124, on, on && a.state !== 'fog' ? AREAS[a.i].name : '', 32, 44, a.state === 'fog' ? 'Area in the fog' : AREAS[a.i].name, bg, color, `data-act="area" data-a="${a.i}"`);
    }).join('');
    const st = v.areas[picked].state, ar = vs.area(picked), r = state.open.indexOf(picked), next = AREAS[state.open[r + 1]], left = ar.left;
    info = st === 'fog' ? { title: 'In the fog', chip: 'Surprise', chipBg: PAPER, chipColor: INK, words: '', note: 'Nobody knows what waits here' } : { title: AREAS[picked].name,
      chip: st === 'done' ? 'Complete' : st === 'cur' ? Math.min(ar.mastered, ar.need) + ' / ' + ar.need + ' words' : 'In the fog',
      chipBg: st === 'done' ? BLUE : st === 'cur' ? INK : PAPER, chipColor: st === 'done' ? PAPER : st === 'cur' ? YELLOW : INK,
      sub: AREAS[picked].meaning || '',
      words: esc(data.areas[picked].map(short).join(' · ')),
      note: (r + 1) % ISLE === 0 ? 'The last area on the island' : st === 'done' ? (next ? 'Lifted the fog on ' + next.name : 'The next fog is yours to choose') : left + ' more word' + (left === 1 ? '' : 's') + ' lift the next fog' };
  } else {
    const near = v.plots.slice().sort((p, q) => p.y - q.y);
    hits = v.plots.map(p => {
      const b = vs.b[p.a][p.k], bd = badge(b);
      return hit(p.x - 28, p.y - 48, 56, 68, p === sel && !secret && !epic, '', 12, 18, // the number is on the building's own sign board
        !p.n ? 'Empty plot' : bname(data, p.a, p.k) + ', ' + (data.groupById[p.group] ? data.groupById[p.group].name : '') + ', ' + b.mastered + ' of ' + b.size + ' words mastered, ' + bd.state, bd.bg, bd.color, `data-act="plot" data-id="${p.id}"`) +
        (p.sign ? `<i class="tsign" style="position:absolute;pointer-events:none;left:${p.sign.face[0]}px;top:${p.sign.face[1]}px;width:${p.sign.face[2] - p.sign.face[0]}px;height:${p.sign.face[3] - p.sign.face[1]}px"></i>` : '');
    }).join('') + v.secrets.filter(x => !x.found).map(x => hit(x.x - 28, x.y - 46, 56, 68, x === secret, '?', 12, 18, 'Secret lot', INK, YELLOW, `data-act="plot" data-id="s${x.a}"`)).join('') +
      v.epics.map(e => hit(e.x - 14, e.built ? e.y - 104 : e.y - 62, 28, e.built ? 82 : 50, e === epic, e.built ? 'Epic' : '?', 12, 18, e.built ? epicName(state, e.a) : 'Mystery plot', e.dark ? MUTED : e.built ? BLUE : INK, e.built ? PAPER : YELLOW, `data-act="plot" data-id="e${e.a}"`)).join('') +
      // over the tap boxes: each building's own drawing with its sign, back to front, so a tap on what shows picks what shows
      `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="#000" fill-opacity="0" stroke="none">` +
      near.map(p => p.body ? `<path data-act="plot" data-id="${p.id}" pointer-events="fill" d="${p.body}"/>` : '').join('') + '</svg>' +
      // and over the tags: a sign board under an epic's tag still picks its building
      `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:4" fill="#000" fill-opacity="0" stroke="none">` +
      near.map(p => p.sign && p.sign.d ? `<path data-act="plot" data-id="${p.id}" pointer-events="fill" d="${p.sign.d}"/>` : '').join('') + '</svg>' +
      layer('ring', lit.ring || (secret || epic || sel.n ? '' : `<path d="M${sel.x} ${sel.y - 24}l45 24l-45 24l-45 -24z" stroke-width="7"/><path d="M${sel.x} ${sel.y - 24}l45 24l-45 24l-45 -24z" stroke="${YELLOW}" stroke-width="4"/>`));
    if (epic) info = epicInfo(state, data, epic.a, today, epic.dark);
    else if (secret) info = { title: 'Secret lot', chip: 'Hidden', chipBg: INK, chipColor: YELLOW, sub: AREAS[shown].name, words: 'Something stands here once the area is complete', note: '' };
    else if (!sel.n) info = { title: 'Empty plot', chip: 'Surprise', chipBg: PAPER, chipColor: INK, words: 'Building starts when you master a word that belongs here' };
    else info = plotInfo(state, data, sel, vs.b[sel.a][sel.k], today, ui.words === sel.id);
  }
  document.getElementById('info').innerHTML = card(info);
  // measure after #info is filled: a tall card shrinks the map
  // a built epic towers over its area: the view starts a little higher
  const VW = map.clientWidth, VH = map.clientHeight, [ax, ay, z = 1] = ui.at || [A.x, A.y - (v.epics.some(e => e.a === shown && e.built) ? VH * 0.06 : 0)], sc = island ? Math.min(VW / B[2], VH / B[3]) : zoomLimit(z, VW, VH, B);
  here = { areas: v.areas, shown, ax, ay, z: sc, VW, VH, vb: B };
  const [tx, ty] = island ? [Math.round((VW - B[2] * sc) / 2 - B[0] * sc), Math.round((VH - B[3] * sc) / 2 - B[1] * sc)] : origin(here, [ax, ay, sc]);
  map.querySelectorAll('.world').forEach(w => { w.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`; });
  map.style.setProperty('--k', island ? 1 : 1 / sc);
  sky(VW, VH);
  document.getElementById('hits').innerHTML = hits;
  // a long picked label can spill past the map edge; nudge it back in, again once the font has loaded and widened it
  const keepIn = () => {
    const lab = map.querySelector('.hit[aria-pressed="true"] span'); if (!lab) return;
    lab.style.translate = '';
    // measured where the world is heading, not where its transition has got to
    const m = map.getBoundingClientRect(), r = lab.getBoundingClientRect(), w = document.getElementById('world').getBoundingClientRect(), k = sc * W / w.width, pad = 6;
    const left = m.left + tx + (r.left - w.left) * k, right = left + r.width * k;
    const dx = left < m.left + pad ? m.left + pad - left : right > m.right - pad ? m.right - pad - right : 0;
    if (dx) lab.style.translate = `${dx / sc}px`;
  };
  keepIn(); if (document.fonts) document.fonts.ready.then(keepIn);
  const ar = vs.area(vs.cur), left = ar.left;
  document.getElementById('banner').textContent = !s.alive ? 'Rain · play today to bring them back out' : night ? 'Night · lit windows were reviewed today' :
    vs.done >= data.areas.length ? 'All ' + vs.done + ' areas complete' : vs.done === state.open.length ? 'Pick the next area on the Practice tab' : 'Area ' + (vs.done + 1) + ' of ' + total(state, data) + ' · ' + left + ' word' + (left === 1 ? '' : 's') + ' to lift the fog';
  const was = map.querySelector('.slide');
  map.querySelectorAll('[data-act=view]').forEach(b => { const on = b.dataset.v === ui.view; if (b !== was || !on) b.classList.toggle('go', on && !!was); b.classList.toggle('g1', on && !!vary('view', 2)); b.classList.toggle('on', on); b.classList.toggle('slide', on); b.setAttribute('aria-pressed', on); });
  tour(); if (document.fonts) document.fonts.ready.then(tour);
  map.querySelector('.world').addEventListener('transitionend', tour, { once: true }); // ring the map only where it has zoomed to
}
const TOUR = [
  ['.hit[data-act=plot]:not([data-id^=s]):not([data-id^=e])', 'Each building is a word family'],
  ['.tsign', 'Master its words and it grows'],
  ['.hit[data-act=plot][aria-label$=Damaged]', 'Miss a word and it cracks · a right answer mends it'],
  ['#banner', 'Master enough and the fog lifts'],
  ['[data-act=view][data-v=island]', 'Island shows every area'],
  ['#info', 'Tap a building to see its words'],
  ['#map', 'Drag to look around'],
];
function tour() {
  const app = document.getElementById('app'); if (!app) return;
  app.querySelectorAll('.coach').forEach(e => e.remove());
  const M = document.getElementById('map').getBoundingClientRect(), seen = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x > M.left && x < M.right && y > M.top && y < M.bottom; };
  const steps = ui.view === 'area' ? TOUR.map(([q, t]) => [[...document.querySelectorAll(q)].find(e => q[0] !== '.' || seen(e)), t]).filter(x => x[0]) : []; // a map thing counts only once it is on screen
  if (ui.tour < 0 || ui.tour >= steps.length) return;
  const [el, text] = steps[ui.tour], A = app.getBoundingClientRect(), r = el.getBoundingClientRect(), x = r.left - A.left - 6, y = r.top - A.top - 6, last = ui.tour === steps.length - 1;
  const below = r.top - A.top < A.height / 2;
  app.insertAdjacentHTML('beforeend', `<div class="coach" data-act="tnext" style="position:absolute;inset:0;z-index:20"></div>
    <div class="coach" style="position:absolute;left:${x}px;top:${y}px;width:${r.width + 12}px;height:${r.height + 12}px;z-index:21;border:3px solid var(--g);border-radius:16px;box-shadow:0 0 0 9999px rgba(23,21,59,.6);pointer-events:none"></div>
    <div class="coach card" role="dialog" aria-label="Village tour" style="position:absolute;left:16px;right:16px;${below ? 'top:' + Math.round(r.bottom - A.top + 18) : 'bottom:' + Math.round(A.bottom - r.top + 18)}px;z-index:22;padding:16px;display:flex;flex-direction:column;gap:12px">
      <div style="font-size:20px;line-height:26px;font-weight:800">${text}</div>
      <div class="row"><span class="grow muted" style="font-size:14px;font-weight:700">${ui.tour + 1} of ${steps.length}</span><button class="btn mid blue" data-act="tnext" style="padding:0 22px">${last ? 'Got it' : 'Next'}</button></div></div>`);
  app.querySelector('.coach .btn').focus();
}
// a building's card; its word list stays closed until See words is tapped
export function plotInfo(state, data, p, b, today, open) {
  const g = data.groupById[p.group] || { name: p.name }, bn = bname(data, p.a, p.k), bd = badge(b);
  return { id: p.id, title: bn[0].toUpperCase() + bn.slice(1), chip: bd.text, chipBg: bd.bg, chipColor: bd.color, state: b.worn ? bd.state : '',
    roots: roots(g.name), learned: b.mastered, open, fix: fixHtml(state, data, p.group, today),
    words: (data.byGroup[p.group] || []).map(w => `<span class="st-${status(state.words[w.w])[0]}">${esc(w.w)}</span>`).join(' · ') };
}
export const card = info => `<div class="between" style="align-items:center"><div style="min-width:0;display:flex;align-items:baseline;gap:8px"><div style="min-width:0;font-size:19px;line-height:24px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(info.title)}</div>${info.state ? `<div class="muted" style="flex-shrink:0;font-size:13px;line-height:17px;font-weight:700">${esc(info.state)}</div>` : ''}</div><div class="chip" style="background:${info.chipBg};color:${info.chipColor}">${esc(info.chip)}</div></div>
    ${info.fix || ''}
    ${info.sub ? `<div style="font-size:13px;line-height:17px;font-weight:700" class="muted">${esc(info.sub)}</div>` : ''}
    ${info.roots ? `<div style="font-size:13px;line-height:17px;font-weight:500">${info.roots}</div>` : ''}
    ${info.open == null ? '' : `<div style="font-size:14px;line-height:19px;font-weight:700">${info.learned} word${info.learned === 1 ? '' : 's'} learned · <button class="see" data-act="words" data-id="${info.id}" aria-expanded="${info.open}" aria-controls="famwords">${info.open ? 'Hide words' : 'See words'}</button></div>`}
    <div id="famwords"${info.open === false ? ' hidden' : ''} style="font-size:14px;line-height:19px;font-weight:500">${info.words}</div>
    ${info.note ? `<div style="font-size:13px;line-height:17px;font-weight:700" class="muted">${esc(info.note)}</div>` : ''}${info.act || ''}`;
// the "?" plot shows only what opens it: no name, picture or hint of what stands there until it is built
export function epicInfo(state, data, a, today, dark) {
  const st = epicState(state, data, a, today), sub = AREAS[a].name;
  if (st === 'built') return { title: epicName(state, a), chip: dark ? 'Dark' : 'Epic', chipBg: dark ? MUTED : BLUE, chipColor: PAPER, sub,
    words: esc(dark ? 'Dark until every building here is repaired' : EPICS[a].line) };
  const p = epicProgress(state, data, a);
  if (st === 'locked') return { title: 'Mystery plot', chip: '?', chipBg: INK, chipColor: YELLOW, sub,
    words: `Master all ${p.n} words here, with no building damaged, to open it. Then solve its riddle to build what’s hidden here`, note: p.mastered + ' of ' + p.n + ' mastered' };
  return { title: 'Mystery plot', chip: 'Riddle', chipBg: INK, chipColor: YELLOW, sub, words: '“' + esc(riddle(state, a, today)) + '”',
    note: [steps(state, a), st === 'wait' ? 'Tried today · again the next game day' : ''].filter(Boolean).join(' · '),
    act: st === 'ready' && isRound(a) ? `<button class="btn mid blue" data-act="epic" data-a="${a}" style="padding:0 14px;align-self:flex-start">Try</button>` : '' };
}
export function fixHtml(state, data, gid, today) {
  const ws = data.byGroup[gid] || [], rec = w => state.words[w.w];
  const broken = ws.filter(w => rec(w) && rec(w).rl), n = broken.length;
  return !n ? '' : `<div style="font-size:14px;line-height:19px;font-weight:500"><b style="font-weight:800">Broken by</b> ${esc(broken.map(w => w.w).join(' · '))}</div><button class="btn mid blue" data-act="repair" data-g="${esc(gid)}" style="padding:0 14px;align-self:flex-start">Repair · ${n} word${n === 1 ? '' : 's'}</button>`;
}
// "grex · pecus · flock, cattle" -> grex flock · pecus cattle; names whose roots and glosses don't pair up stay as written
export function roots(name) {
  const p = name.split(' · '), r = p.slice(0, -1), gl = p.length > 1 ? p[p.length - 1].split(/,\s*/) : [];
  if (r.length === 1) return `<b style="font-weight:800">${esc(r[0])}</b> ${esc(p[1])}`;
  if (r.length > 1 && r.length === gl.length) return r.map((x, i) => `<b style="font-weight:800">${esc(x)}</b> ${esc(gl[i])}`).join(' · ');
  return esc(name);
}
export const act = {
  ...quillActs,
  tour: ctx => { ui.view = 'area'; ui.tour = 0; ui.at = null; update(ctx); },
  tnext: ctx => { const b = document.querySelector('.coach .btn'); if (b && b.textContent !== 'Got it') ui.tour++; else { ui.tour = -1; ctx.state.toured = 1; ctx.save(); } tour(); },
  view: (ctx, d) => { ui.view = d.v; ui.at = null; update(ctx); },
  sail: ctx => { ui.isle = 1 - view(ctx).v.isle; ui.area = -1; ui.sel = ''; ui.at = null; update(ctx); },
  area: (ctx, d) => { ui.area = +d.a; ui.sel = ''; ui.at = null; update(ctx); },
  repair: (ctx, d) => { unlock(); ctx.startSession(false, d.g); },
  words: (ctx, d) => { ui.words = ui.words === d.id ? '' : d.id; update(ctx); document.querySelector('.see').focus(); },
  plot: (ctx, d) => { if (ui.sel !== d.id) ui.words = ''; ui.sel = ui.hop = d.id; ui.area = +d.id.replace(/^[se]/, '').split('-')[0]; update(ctx); },
  epic: (ctx, d) => { unlock(); ctx.startSession(false, null, +d.a); }
};
export const resize = update;
