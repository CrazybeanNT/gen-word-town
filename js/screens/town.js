import { esc, ic, nav, edge } from '../ui.js?v=51';
import { plan } from '../session.js?v=51';
import { bossWords, bossOpen } from '../boss.js?v=51';
import { backupDue } from '../store.js?v=51';
import { exportSave, dueTomorrow } from './stats.js?v=51';
import { scene, place, bname, light, strip, clockMin, sunTimes, badge, epicName, live, actCount, cloudPath, fogRing, panZoom, zoomLimit, nearestArea, AREAS } from '../map.js?v=51';
import { ISLE, choices, fogRule, total, villageState, curArea } from '../village.js?v=51';
import { epicState, epicProgress, riddle, isRound, steps } from '../epic.js?v=51';
import { PEEK } from '../peek.js?v=51';
import { status } from '../scheduler.js?v=51';
import { W, H, INK, PAPER, YELLOW, BLUE, MUTED, EPICS } from '../art.js?v=51';
import { C } from '../constants.js?v=51';
import { pick } from '../fx.js?v=51';
import { streakChip, quillActs, pauseOffscreen } from '../quill.js?v=51';
const ui = { area: -1, sel: '', hop: '', words: '', phase: '', tour: -1, at: null, isle: -1, visit: null, help: false }; // sel: the picked plot's id, 's', 'e' or 'f' + area for its secret lot, epic or fog, or '' for nothing; hop: just tapped; words: the building whose word list is open; isle: the island sailed to, or -1 for the one being built on
const MOVE_MS = 1400; // a move and its fades, as in app.css
const far = state => state.open.some(a => a >= ISLE);
const view = ctx => scene(ctx.state, ctx.data, ctx.today, far(ctx.state) && ui.isle >= 0 ? { isle: ui.isle } : {});
let RAIN = '', tick, here = {};
for (let y = 16; y < 1400; y += 44) for (let x = 20 + (y % 88 ? 26 : 0); x < 600; x += 52) RAIN += 'M' + x + ' ' + y + 'l-5 12';

const layer = (id, inner = '') => `<svg id="${id}" width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;
export function render(ctx) {
  ui.isle = -1;
  if (ui.visit !== ctx.p) Object.assign(ui, { visit: ctx.p, sel: '', help: ctx.state.villageDay === ctx.today || (ctx.state.villageVisits || 0) < C.HELP_VISITS }); // ctx.p is new on each visit, and kept when the screen only draws again
  const s = view(ctx);
  return `<div class="scr tabbed full">
    <div class="map" id="map">
      <div class="world"><img src="${s.floor}" alt="" style="${place(s.v)}"><img src="${s.base}" alt="" style="${place(s.v)}">${layer('live')}</div>
      <div class="wash"></div>
      <div class="world" id="world"><img class="nightimg" src="${s.night}" alt="" style="${place(s.v)}"><div id="hits"></div></div>
      ${s.alive ? '' : `<svg width="100%" height="100%" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none"><path d="${RAIN}"/></svg>`}
    </div>
    <div class="mapchip">${streakChip(ctx.state, ctx.today)}</div>
    ${ui.help ? '<button class="btn mapbtn" data-act="tour" aria-label="How the village works" style="left:12px">?</button>' : ''}
    ${far(ctx.state) ? '<button class="btn mapbtn sail" data-act="sail" aria-label="Sail to the other island">Sail</button>' : ''}
    <div id="dock"><div id="go"></div><div class="card" id="info" aria-live="polite" hidden></div></div>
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
  const start = () => { g = pts.size ? { at: [here.ax, here.ay, here.z], ...fingers() } : null; };
  const settle = () => {
    map.classList.remove('pan');
    ui.area = nearestArea(here.areas, here.ax, here.ay); // where the next visit starts
    tour();
  };
  map.addEventListener('pointerdown', e => {
    if (e.isPrimary) { pts.clear(); dragged = false; } // a first finger starts afresh, even if a lift was never reported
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
  map.addEventListener('click', e => { if (ui.sel && !e.target.closest('[data-act]')) { ui.sel = ui.words = ''; update(ctx); } }); // open ground
  // a trackpad pinch arrives as ctrl+wheel
  map.addEventListener('wheel', e => {
    if (!e.ctrlKey) return;
    e.preventDefault(); map.classList.add('pan');
    const c = local(e.clientX, e.clientY);
    aim(map, panZoom(here.areas, [here.ax, here.ay], here.z, zoomLimit(here.z * Math.exp(-e.deltaY / 100), here.VW, here.VH, here.vb), c, c));
    clearTimeout(rest); rest = setTimeout(settle, 250);
  }, { passive: false });
  if ((!ctx.state.toured && Object.values(ctx.state.days).some(d => d.sessions)) || ctx.p.tour) ui.tour = 0; // a new player's first session comes before the tour
  ctx.p.tour = 0; // asked for once, on Stats
  if (ui.help && ctx.state.villageDay !== ctx.today) { ctx.state.villageVisits = (ctx.state.villageVisits || 0) + 1; ctx.state.villageDay = ctx.today; ctx.save(); } // counts days; a save from when it counted visits keeps its count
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
const look = () => light(clockMin(), sunTimes());
function sky() {
  const map = document.getElementById('map'); if (!map) return null;
  const L = look();
  map.querySelector('.wash').style.background = `linear-gradient(${L.top}, ${L.bottom} 40%)`; // the top colour stays high up, so the ground keeps its own colour
  map.querySelector('.nightimg').style.opacity = L.lamps;
  edge(strip(L.top));
  return L;
}

function update(ctx) {
  const { state, data, today } = ctx, s = view(ctx), v = s.v, vs = s.vs, map = document.getElementById('map'), B = v.vb;
  if (!map) return;
  map.querySelectorAll('.world > img').forEach((img, i) => { const u = [s.floor, s.base, s.night][i]; if (img.getAttribute('src') !== u) { img.src = u; img.style.cssText = place(v); } }); // after a sail
  ui.phase = look().phase;
  const home = v.areas[v.cur] ? v.cur : state.open.findLast(a => v.areas[a]); // on the other island: its last area opened
  const A = v.areas[v.areas[ui.area] && v.areas[ui.area].state !== 'fog' ? ui.area : home];
  const sel = v.plots.find(p => p.id === ui.sel), secret = v.secrets.find(x => 's' + x.a === ui.sel && !x.found), epic = v.epics.find(e => 'e' + e.a === ui.sel);
  const fogs = v.areas.filter(a => a.state === 'fog'), fog = fogs.find(a => 'f' + a.i === ui.sel);
  const at = sel || epic ? ui.sel : '', tap = !!ui.sel && ui.hop === ui.sel && !(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); ui.hop = '';
  const worn = epic ? epic.dark : !!(sel && sel.worn), lit = live(v, at, tap && v.parts[at] ? pick(at, actCount(v, at), worn) : '', here.z * devicePixelRatio), cloud = fog && fogRing(v, fog.i, tap);
  document.getElementById('live').innerHTML = lit.art + (cloud ? cloud.art : '');
  // while a building moves, the image has a hole where the live layer draws that corner again; a tap in between simply starts over
  const img = map.querySelectorAll('.world > img')[1], h = lit.hole; clearTimeout(ui.done);
  img.style.clipPath = h ? `path(evenodd, "M-9 -9H9999V9999H-9zM${h[0] - (v.isle ? B[0] : 0)} ${h[1] - (v.isle ? B[1] : 0)}h${h[2]}v${h[3]}h${-h[2]}z")` : '';
  document.getElementById('hits').classList.toggle('moving', !!h); // an epic's tag is ringed too, and lets go of it for the move
  if (h || cloud) ui.done = setTimeout(() => { const l = document.getElementById('live'); img.style.clipPath = ''; if (l) { l.innerHTML = ''; document.getElementById('hits').classList.remove('moving'); } }, MOVE_MS);
  const hit = (x, y, w, h, mark, fs, lh, aria, bg, color, data) =>
    `<button class="hit" ${data} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" aria-label="${esc(aria)}" aria-pressed="false">${mark ? `<span style="background:${bg};color:${color};font-size:${fs}px;line-height:${lh}px">${esc(mark)}</span>` : ''}</button>`;
  const near = v.plots.slice().sort((p, q) => p.y - q.y);
  // the fogs come first, so a building always wins a tap over one
  const hits = fogs.map(a => hit(a.x - 60, a.y - 44, 120, 60, '', 12, 18, 'Area in the fog', '', '', `data-act="fog" data-id="f${a.i}"`)).join('') +
    `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="#000" fill-opacity="0" stroke="none">` +
    fogs.map(a => `<path data-act="fog" data-id="f${a.i}" pointer-events="fill" d="${cloudPath(v, a.i)}"/>`).join('') + '</svg>' + v.plots.map(p => {
    const b = vs.b[p.a][p.k], bd = badge(b);
    return hit(p.x - 28, p.y - 48, 56, 68, '', 12, 18, // the number is on the building's own sign board
      !p.n ? 'Empty plot' : bname(data, p.a, p.k) + ', ' + (data.groupById[p.group] ? data.groupById[p.group].name : '') + ', ' + b.mastered + ' of ' + b.size + ' words mastered, ' + bd.state, bd.bg, bd.color, `data-act="plot" data-id="${p.id}"`) +
      (p.sign ? `<i class="tsign" style="position:absolute;pointer-events:none;left:${p.sign.face[0]}px;top:${p.sign.face[1]}px;width:${p.sign.face[2] - p.sign.face[0]}px;height:${p.sign.face[3] - p.sign.face[1]}px"></i>` : '');
  }).join('') + v.secrets.filter(x => !x.found).map(x => hit(x.x - 28, x.y - 46, 56, 68, '?', 12, 18, 'Secret lot', INK, YELLOW, `data-act="plot" data-id="s${x.a}"`)).join('') +
    v.epics.map(e => hit(e.x - 14, e.built ? e.y - 104 : e.y - 62, 28, e.built ? 82 : 50, e.built ? 'Epic' : '?', 12, 18, e.built ? epicName(state, e.a) : 'Mystery plot', e.dark ? MUTED : e.built ? BLUE : INK, e.built ? PAPER : YELLOW, `data-act="plot" data-id="e${e.a}"`)).join('') +
    // over the tap boxes: each building's own drawing with its sign, back to front, so a tap on what shows picks what shows
    `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="#000" fill-opacity="0" stroke="none">` +
    near.map(p => p.body ? `<path data-act="plot" data-id="${p.id}" pointer-events="fill" d="${p.body}"/>` : '').join('') + '</svg>' +
    // and over the tags: a sign board under an epic's tag still picks its building
    `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:4" fill="#000" fill-opacity="0" stroke="none">` +
    near.map(p => p.sign && p.sign.d ? `<path data-act="plot" data-id="${p.id}" pointer-events="fill" d="${p.sign.d}"/>` : '').join('') + '</svg>' +
    layer('ring'), ring = cloud ? cloud.ring : lit.ring || (!sel || sel.n ? '' : `<path d="M${sel.x} ${sel.y - 24}l45 24l-45 24l-45 -24z" stroke-width="7"/><path d="M${sel.x} ${sel.y - 24}l45 24l-45 24l-45 -24z" stroke="${YELLOW}" stroke-width="4"/>`);
  let info = null;
  if (fog) info = fogInfo(state, data, vs, fog.i);
  else if (epic) info = epicInfo(state, data, epic.a, today, epic.dark);
  else if (secret) info = { title: 'Secret lot', chip: 'Hidden', chipBg: INK, chipColor: YELLOW, sub: AREAS[secret.a].name, words: 'Something stands here once the area is complete', note: '' };
  else if (sel && !sel.n) info = { title: 'Empty plot', chip: 'Surprise', chipBg: PAPER, chipColor: INK, words: 'Building starts when you master a word that belongs here' };
  else if (sel) info = plotInfo(state, data, sel, vs.b[sel.a][sel.k], today, ui.words === sel.id);
  const box = document.getElementById('info');
  box.hidden = !info; box.innerHTML = info ? card(info) : '';
  const go = document.getElementById('go'); go.className = info ? 'small' : ''; go.innerHTML = goHtml(ctx, info);
  // a built epic towers over its area: the view starts a little higher
  const VW = map.clientWidth, VH = map.clientHeight, [ax, ay, z = 1] = ui.at || [A.x, A.y - (v.epics.some(e => e.a === A.i && e.built) ? VH * 0.06 : 0)];
  here = { areas: v.areas, VW, VH, vb: B };
  aim(map, [ax, ay, zoomLimit(z, VW, VH, B)]); // from here on the map stays put: a pick never moves it
  sky();
  const tags = document.getElementById('hits');
  if (tags.drawn !== hits) { tags.innerHTML = hits; tags.drawn = hits; } // most taps change only what is picked, and the rest is slow to build
  document.getElementById('ring').innerHTML = ring;
  tags.querySelectorAll('.hit').forEach(b => { const on = String(b.dataset.id === ui.sel); if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on); });
  tour(); if (document.fonts) document.fonts.ready.then(tour);
  map.querySelector('.world').addEventListener('transitionend', tour, { once: true }); // ring the map only where it has zoomed to
}
const TOUR = [
  ['.hit[data-act=plot]:not([data-id^=s]):not([data-id^=e])', 'Each building is a word family · tap it to see its words'],
  ['.tsign', 'Master its words and it grows'],
  ['.hit[data-act=plot][aria-label$=Damaged]', 'Miss a word and it cracks · a right answer mends it'],
  ['path[data-act=fog]', 'Master enough and a fog lifts · tap one for a hint'],
  ['#map', 'Drag to look around · pinch out to see the whole island'],
];
function tour() {
  const app = document.getElementById('app'); if (!app) return;
  app.querySelectorAll('.coach').forEach(e => e.remove());
  const M = document.getElementById('map').getBoundingClientRect(), floor = document.getElementById('dock').getBoundingClientRect().top, seen = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x > M.left && x < M.right && y > M.top && y < floor; };
  const steps = TOUR.map(([q, t]) => [[...document.querySelectorAll(q)].find(seen), t]).filter(x => x[0]); // a map thing counts only once it is on screen
  if (ui.tour < 0 || ui.tour >= steps.length) return;
  const [el, text] = steps[ui.tour], A = app.getBoundingClientRect(), r = el.getBoundingClientRect(), x = r.left - A.left - 6, y = r.top - A.top - 6, last = ui.tour === steps.length - 1;
  const below = r.top - A.top < A.height / 2;
  app.insertAdjacentHTML('beforeend', `<div class="coach" data-act="tnext" style="position:absolute;inset:0;z-index:20"></div>
    <div class="coach" style="position:absolute;left:${x}px;top:${y}px;width:${r.width + 12}px;height:${r.height + 12}px;z-index:21;border:3px solid var(--g);border-radius:16px;box-shadow:0 0 0 9999px rgba(23,21,59,.6);pointer-events:none"></div>
    <div class="coach card" role="dialog" aria-label="Village tour" style="position:absolute;left:16px;right:16px;${below ? 'top:' + Math.round(Math.min(r.bottom - A.top + 18, A.height - 190)) : 'bottom:' + Math.round(A.bottom - r.top + 18)}px;z-index:22;padding:16px;display:flex;flex-direction:column;gap:12px">
      <div style="font-size:20px;line-height:26px;font-weight:800">${text}</div>
      <div class="row"><span class="grow muted" style="font-size:14px;font-weight:700">${ui.tour + 1} of ${steps.length}</span><button class="btn mid blue" data-act="tnext" style="padding:0 22px">${last ? 'Got it' : 'Next'}</button></div></div>`);
  app.querySelector('.coach .btn').focus();
}
const CHOOSE = '<button class="btn mid blue" data-act="choose" style="padding:0 14px;align-self:flex-start">Choose</button>';
export function next({ state, data, today }) {
  if (choices(state, data).length) return { act: 'choose', icon: 'town', label: 'Pick the next area', sub: 'The next fog is yours to lift' };
  const { counts, capped } = plan(state, data, today, () => 0.5), n = counts.due + counts.fresh;
  if (n) return { act: 'start', icon: 'bolt', n, label: `Start · ${n} word${n === 1 ? '' : 's'}`, sub: `${counts.due} to review · ${capped ? 'new words done' : counts.fresh + ' new'}` };
  const boss = bossOpen(state, today) ? bossWords(state, data, today).length : 0;
  if (boss) return { act: 'boss', icon: 'rank', label: 'Weekly boss', sub: `${boss} tough words · +${C.BOSS.xp} XP` };
  const a = data.areas.findIndex((g, i) => isRound(i) && epicState(state, data, i, today) === 'ready');
  if (a >= 0) return { act: 'epic', a, icon: 'bolt', label: 'Mystery plot', sub: AREAS[a].name };
  const t = dueTomorrow(state, today);
  return { act: 'more', icon: 'check', done: true, label: 'Done for today', sub: `${t} review${t === 1 ? '' : 's'} tomorrow` };
}
export function goHtml(ctx, info) {
  const N = next(ctx), { state, data, today } = ctx, at = `data-act="${N.act}"${N.a == null ? '' : ` data-a="${N.a}"`}`, tone = N.act === 'boss' ? ' red' : N.done ? '' : ' blue';
  if (info) return N.done || (info.act || '').includes(at) ? '' : `<button class="btn mid${tone}" ${at} aria-label="${esc(N.label)}">${ic(N.icon, 18)}${N.n || esc(N.label)}</button>`;
  const dot = ctx.update || backupDue(state, today) || (N.n && bossOpen(state, today) && bossWords(state, data, today).length) ? '<i class="newdot"></i>' : '';
  return `<button class="btn main${tone}" ${at}>${ic(N.icon, 26)}<span><b>${esc(N.label)}</b><span>${esc(N.sub)}</span></span>${N.done ? dot : ''}</button>` +
    (N.done ? '' : `<button class="btn more" data-act="more" aria-label="More${dot ? ', something new' : ''}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>${dot}</button>`);
}
export function where(state, data) {
  const done = state.areasDone, of = total(state, data), left = villageState(state, data, 0).area(curArea(state)).left;
  return done >= data.areas.length ? `All ${done} areas complete` : choices(state, data).length ? `Area ${done} of ${of} complete · choose the next` : `Area ${done + 1} of ${of} · ${left} word${left === 1 ? '' : 's'} to lift the fog`;
}
export function moreHtml(ctx) {
  const { state, data, today } = ctx, N = next(ctx), a = data.areas.findIndex((g, i) => epicState(state, data, i, today) === 'ready'), n = bossOpen(state, today) ? bossWords(state, data, today).length : 0;
  const row = (title, sub, btn = '') => `<div class="card pad row"><div class="grow" style="display:flex;flex-direction:column;gap:2px"><div style="font-size:17px;line-height:22px;font-weight:800">${esc(title)}</div>${sub ? `<div class="muted" style="font-size:13px;line-height:17px;font-weight:600">${esc(sub)}</div>` : ''}</div>${btn}</div>`;
  const btn = (act, label, cls = ' blue') => `<button class="btn mid${cls}" data-act="${act}" style="flex-shrink:0;padding:0 14px">${label}</button>`;
  return `<div class="qwrap" data-act="qclose"><div class="sheet" role="dialog" aria-modal="true" aria-label="More">
    <div style="font-size:15px;line-height:20px;font-weight:700">${esc(where(state, data))}</div>
    ${!N.n && N.act !== 'choose' ? row('Practise more', '', btn('start', ic('bolt', 18) + 'Start')) : ''}
    ${!bossOpen(state, today) ? '' : n ? row('Weekly boss', `${n} tough words · win +${C.BOSS.xp} XP`, btn('boss', 'Fight', ' red')) : row('Weekly boss · resting', `Wakes at ${C.BOSS.min} missed or learning words`)}
    ${a < 0 ? '' : row('Mystery plot · ' + AREAS[a].name, '“' + riddle(state, a, today) + '”', isRound(a) ? btn('epic" data-a="' + a, 'Try') : '')}
    ${ctx.update ? row('New version ready', '', btn('update', 'Update')) : ''}
    ${backupDue(state, today) ? row('Back up your progress', '', btn('export', ic('down') + 'Export', '')) : ''}
    <div class="pb4"><button class="btn big" data-act="qclose">Close</button></div></div></div>`;
}
// never a name: that would spoil the surprise of lifting it
export function fogInfo(state, data, vs, a) {
  const rule = fogRule(state, data, a), left = vs.area(vs.cur).left;
  return { title: 'In the fog', chip: rule === 'pick' ? 'Ready' : '?', chipBg: rule === 'pick' ? BLUE : INK, chipColor: rule === 'pick' ? PAPER : YELLOW, words: esc(PEEK[a]),
    note: rule === 'pick' ? 'Ready to lift' : rule === 'next' ? left + ' word' + (left === 1 ? '' : 's') + ' to lift the fog · if you pick this one' : 'Lift a fog next to it first', act: rule === 'pick' ? CHOOSE : '' };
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
  tour: ctx => { ui.sel = ''; ui.tour = 0; ui.at = null; update(ctx); },
  tnext: ctx => { const b = document.querySelector('.coach .btn'); if (b && b.textContent !== 'Got it') ui.tour++; else { ui.tour = -1; ctx.state.toured = 1; ctx.save(); } tour(); },
  sail: ctx => { ui.isle = 1 - view(ctx).v.isle; ui.area = -1; ui.sel = ''; ui.at = null; update(ctx); },
  fog: (ctx, d) => { ui.words = ''; ui.sel = ui.hop = d.id; update(ctx); },
  choose: ctx => { const a = +ui.sel.slice(1); ctx.go('unlock', { n: ctx.state.areasDone, sel: ui.sel[0] === 'f' && choices(ctx.state, ctx.data).includes(a) ? a : -1 }); },
  start: ctx => { ctx.startSession(); },
  boss: ctx => { ctx.startSession(true); },
  more: ctx => { document.getElementById('app').insertAdjacentHTML('beforeend', moreHtml(ctx)); document.querySelector('.qwrap .btn.big').focus(); },
  export: async ctx => { await exportSave(ctx); quillActs.qclose(); update(ctx); },
  repair: (ctx, d) => { ctx.startSession(false, d.g); },
  words: (ctx, d) => { ui.words = ui.words === d.id ? '' : d.id; update(ctx); document.querySelector('.see').focus(); },
  plot: (ctx, d) => { if (ui.sel !== d.id) ui.words = ''; ui.sel = ui.hop = d.id; update(ctx); },
  epic: (ctx, d) => { ctx.startSession(false, null, +d.a); }
};
export const resize = update;
export const news = ctx => { if (!ui.sel) update(ctx); }; // a move in play is left alone: closing the card draws the button again
