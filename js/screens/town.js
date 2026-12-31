import { esc, ic, nav, edge } from '../ui.js?v=94';
import { plan, moreNew } from '../session.js?v=94';
import { bossWords, bossOpen } from '../boss.js?v=94';
import { backupDue } from '../store.js?v=94';
import { exportSave } from './stats.js?v=94';
import { scene, pics, torches, bname, light, strip, clockMin, sunTimes, badge, epicName, live, actCount, cloudPath, flockAt, baa, fogRing, panZoom, panBox, viewOf, shore, reachable, zoomLimit, nearestArea, AREAS } from '../map.js?v=94';
import { ISLE, bridged, choices, fogRule, fogText, total, villageState, curArea } from '../village.js?v=94';
import { epicState, epicProgress, riddle, isRound, steps, BRIDGE_TEST } from '../epic.js?v=94';
import { PEEK } from '../peek.js?v=94';
import { status } from '../scheduler.js?v=94';
import { W, H, INK, PAPER, YELLOW, BLUE, MUTED, EPICS, BRIDGE } from '../art.js?v=94';
import { C } from '../constants.js?v=94';
import { pick, deal, spray } from '../fx.js?v=94';
import { play } from '../sfx.js?v=94';
import { start as startSea, moved, aimed, under, afloat, spot, taken, clear, load, NAMES } from '../sea.js?v=94';
import { look as gearLook } from '../gear.js?v=94';
import { dock, minute, mapAct, onMap, door, tapped, arrived, sheepTalk, skimAt, flowers, festoon, plotButtons, names } from './gear.js?v=94';
import { streakChip, quillSheet } from '../quill.js?v=94';
const ui = { area: -1, sel: '', hop: '', words: '', phase: '', at: null, side: -1, visit: null }; // sel: the picked plot's id, 's', 'e' or 'f' + area for its secret lot, epic or fog, 'bridge' or 'fbridge' for the bridge or its fog, or '' for nothing; hop: just tapped; words: the building whose word list is open; side: which side of the bridge was being built on at the last visit
const MOVE_MS = 1400; // a move and its fades, as in app.css
const view = ctx => scene(ctx.state, ctx.data, ctx.today);
let RAIN = '', tick, here = {};
for (let y = 16; y < 1400; y += 44) for (let x = 20 + (y % 88 ? 26 : 0); x < 600; x += 52) RAIN += 'M' + x + ' ' + y + 'l-5 12';

const layer = (id, inner = '') => `<svg id="${id}" width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;
export function render(ctx) {
  const side = AREAS[curArea(ctx.state)].isle;
  if (ui.side !== side) { ui.side = side; ui.area = -1; } // the first visit after crossing the bridge starts over there
  if (ui.visit !== ctx.p) Object.assign(ui, { visit: ctx.p, sel: '' }); // ctx.p is new on each visit, and kept when the screen only draws again
  const s = view(ctx);
  return `<div class="scr tabbed full">
    <div class="map" id="map">
      <div id="waves"><i></i><i></i><i></i></div>
      <div class="world">${s.halves.map(h => pics({ halves: [h] }, 'floor') + pics({ halves: [h] }, 'base')).join('')}${layer('live')}<div id="sea"></div></div>
      <div class="wash"></div>
      <div class="world" id="world">${pics(s, 'night', 'nightimg')}<div id="torches" class="nightimg">${torches(s)}</div><div id="sealit" class="nightimg"></div><div id="hits"></div><div id="spray"></div></div><div id="festoon"></div>
      ${s.alive ? '' : `<svg width="100%" height="100%" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none"><path d="${RAIN}"/></svg>`}
    </div>
    <button class="btn sq" id="point" data-act="point" aria-label="Something to see: go there" hidden>${ic('arrow')}</button>
    <div id="dock"><div id="gear"></div><div id="upd" aria-live="polite"></div><div id="go"></div><div class="card" id="info" aria-live="polite" hidden></div></div>
  </div>${nav('town')}`;
}
export function mount(ctx) {
  const map = document.getElementById('map');
  map.addEventListener('scroll', () => { map.scrollLeft = 0; map.scrollTop = 0; }); // a focused hit target must not scroll the clipped map
  map.addEventListener('dragstart', e => e.preventDefault()); // a mouse must not pick a map picture up mid-drag
  const pts = new Map();
  let g = null, dragged = false, rest, up = null, sea = []; // sea: what was right under the finger as it came down, and what was near it
  const local = (x, y) => { const r = map.getBoundingClientRect(); return [x - r.left - map.clientLeft - here.VW / 2, y - r.top - map.clientTop - here.VH * 0.52]; };
  const fingers = () => { const [a, b = a] = [...pts.values()]; return { c: local((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; };
  // each finger that lands or lifts restarts the gesture from where the map is, so the fingers still down keep their hold
  const start = () => { g = pts.size ? { at: [here.ax, here.ay, here.z], ...fingers() } : null; };
  const settle = () => {
    map.classList.remove('pan');
    ui.area = nearestArea(here.areas, here.ax, here.ay); // where the next visit starts
  };
  map.addEventListener('pointerdown', e => {
    if (e.isPrimary) { pts.clear(); dragged = false; sea = [under(e.clientX, e.clientY, true), under(e.clientX, e.clientY)]; } // a first finger starts afresh, even if a lift was never reported
    pts.set(e.pointerId, [e.clientX, e.clientY]); start();
    if (pts.size > 1) dragged = true; // a pinch is never a tap
  });
  map.addEventListener('pointermove', e => {
    if (!g || !pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    const f = fingers(), z = g.at[2];
    if (!dragged && Math.hypot(f.c[0] - g.c[0], f.c[1] - g.c[1]) < 8) return;
    dragged = true; map.setPointerCapture(e.pointerId); map.classList.add('pan');
    const to = g.d ? zoomLimit(z * f.d / g.d, here.VW, here.VH, here.vb) : z;
    aim(map, panZoom(panBox(to, here.VW, here.VH, here.vb), g.at, z, to, g.c, f.c));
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
    const p = at || [e.clientX, e.clientY], on = sea[0] || under(...p, true);
    if (e.isTrusted && e.detail && (!on && tapSheep(ctx, ...p) || tapSea(ctx, on, sea[1], ...p))) { e.stopPropagation(); return; }
    // the browser can nudge a tap's click onto a neighbour's larger tap box, which zoomed out is a near miss; pick what is under the finger
    const t = at && e.isTrusted && document.elementFromPoint(...at);
    if (t && t !== e.target) { e.stopPropagation(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  }, true);
  map.addEventListener('click', e => { if (ui.sel && !e.target.closest('[data-act]')) { ui.sel = ui.words = ''; update(ctx); } }); // open ground
  // a trackpad pinch arrives as ctrl+wheel
  map.addEventListener('wheel', e => {
    if (!e.ctrlKey) return;
    e.preventDefault(); map.classList.add('pan');
    const c = local(e.clientX, e.clientY), to = zoomLimit(here.z * Math.exp(-e.deltaY / 100), here.VW, here.VH, here.vb);
    aim(map, panZoom(panBox(to, here.VW, here.VH, here.vb), [here.ax, here.ay], here.z, to, c, c));
    clearTimeout(rest); rest = setTimeout(settle, 250);
  }, { passive: false });
  ui.at = null; ui.words = ''; onMap(update);
  update(ctx); arrived(ctx);
  if (Object.keys(ctx.state.gear.own).length) load().then(() => { if (ctx.screen === 'town') update(ctx); }); // some of what is owned looks through every sighting
  clearInterval(tick); // a minute timer, not animation frames: the light moves slowly and the battery lasts
  tick = setInterval(() => { const L = sky(); if (!L) clearInterval(tick); else if (L.phase !== ui.phase) update(ctx); }, 60000);
  startSea(() => ({ halves: view(ctx).halves, box: open(map), upper: open(map, true), px: (x, y) => { const [tx, ty] = origin(here, [here.ax, here.ay, here.z]); return [tx + x * here.z, ty + y * here.z]; }, go: (x, y, up) => viewOf(here, open(map, up), x, y), dark: look().lamps > 0, deep: look().lamps === 1, shade: look().bottom, words: () => met(ctx), gear: gearLook(ctx.state, ctx.data, ctx.today, () => ctx.save()), plot: g => { const p = view(ctx).v.plots.find(p => p.group === g); return p && [p.x, p.y]; }, kept: ctx.state.seaDue, keep: ids => { if (ids.join() !== ctx.state.seaDue.join()) { ctx.state.seaDue = ids; ctx.save(); } } }));
}
function aim(map, at) {
  ui.at = at = reachable(here.areas, at, here.VW, here.VH, here.vb); [here.ax, here.ay, here.z] = at;
  const [tx, ty] = origin(here, at);
  map.querySelectorAll('.world').forEach(w => { w.style.transform = `translate(${tx}px, ${ty}px) scale(${at[2]})`; });
  const t = 480 * at[2], s = t / Math.ceil(at[2] / 2), w = document.getElementById('waves').style, m = (n, d) => (n % d + d) % d - d; // the sheets only ever move within a tile, or past 2x a part of one, so they need be little larger than the screen and never outgrow a phone's memory
  const x = m(tx, s), y = m(ty, s / 2);
  w.setProperty('--t', t + 'px'); w.setProperty('--s', s + 'px'); w.setProperty('--at', `${m(tx - x, t)}px ${m(ty - y, t / 2)}px`); w.transform = `translate(${x}px, ${y - t * .04}px)`;
  map.style.setProperty('--k', 1 / at[2]);
  moved();
}
// the part of the map in view between the phone's clock and the buttons or card at the bottom, [left, top, right, bottom] in map pixels. up: without the lowest 40% of the screen, where ???'s own layers rise
function open(map, up) {
  const [tx, ty] = origin(here, [here.ax, here.ay, here.z]), y = map.getBoundingClientRect().top + ty, at = q => document.querySelector(q).getBoundingClientRect();
  return [-tx / here.z, (parseFloat(getComputedStyle(map).paddingTop) * 1.35 + 18 - ty) / here.z, (here.VW - tx) / here.z, (Math.min(at('#dock').top - 6, up ? innerHeight * 0.6 : 1e9) - y) / here.z];
}
const origin = ({ VW, VH }, [ax, ay, z]) => [Math.round(VW / 2 - ax * z), Math.round(VH * 0.52 - ay * z)];
const look = () => light(ui.min == null ? clockMin() : ui.min, sunTimes());
function sky() {
  const map = document.getElementById('map'); if (!map) return null;
  const L = look();
  map.querySelector('.wash').style.background = `linear-gradient(${L.top}, ${L.bottom} 40%)`; // the top colour stays high up, so the ground keeps its own colour
  map.querySelectorAll('.nightimg').forEach(i => { i.style.opacity = L.lamps; });
  edge(strip(L.top));
  return L;
}

const drawn = (x, y) => document.elementFromPoint(x, y)?.closest('path[data-act], .hit span');
const met = ({ state, data }) => ['mastered', 'learning'].flatMap(s => data.words.filter(w => status(state.words[w.w]) === s)).slice(0, 14).map(w => w.w);
// on: the one right under it, which is drawn in front of any building or sheep; was: the one it was near as it came down, which may have moved off since
function tapSea(ctx, on, was, x, y) {
  const w = document.getElementById('world').getBoundingClientRect(), hit = on || !drawn(x, y) && (was || under(x, y) || afloat((x - w.left) / here.z, (y - w.top) / here.z)); if (!hit) return stone(ctx, x, y, (x - w.left) / here.z, (y - w.top) / here.z);
  if (hit.k.boat) { play('plop'); return hit.spotted ? true : tapped(ctx, hit); }
  const fresh = !hit.spotted, first = spot(ctx.state, hit, ctx.today);
  if (fresh) ctx.save();
  play(first ? 'spot' : hit.k.on ? 'poof' : 'plop');
  // a small picture of its own, gone once it has played: drawn in one as large as the map it could fill a phone's memory far out at 4x, and iOS then opens the page again
  const drops = document.getElementById('spray'); drops.style.color = INK; drops.innerHTML = spray((x - w.left) / here.z, (y - w.top) / here.z, 1 / here.z, first, hit.k.on === 'ground'); setTimeout(e => e.remove(), 1000, drops.lastChild);
  document.querySelectorAll('.sea').forEach(s => { s.classList.remove('hop'); s.getBoundingClientRect(); s.classList.add('hop'); });
  if (first) {
    document.querySelectorAll('.find').forEach(e => e.remove());
    const c = document.createElement('div'); c.className = 'card find'; c.setAttribute('role', 'status');
    c.innerHTML = `<div class="grow"><div class="lbl s">New sighting</div>${hit.k.tier === 'secret' ? `<div class="s">${esc(hit.k.fact)}</div>` : `<div style="font-size:20px;line-height:25px;font-weight:800">${esc(hit.k.name)}</div>`}</div><span class="chip">${NAMES[hit.k.tier]}</span>`;
    document.getElementById('app').appendChild(c); setTimeout(() => c.remove(), 3000);
  }
  tapped(ctx, hit, fresh, first);
  return true;
}
function stone(ctx, x, y, X, Y) { // open water, with something to throw
  if (drawn(x, y) || !clear(taken(view(ctx).halves), [X, Y, X, Y])) return false;
  const art = skimAt(ctx, X, Y, 1 / here.z); if (!art) return false; document.getElementById('spray').innerHTML = art; update(ctx); return true;
}
// a sheep under the finger, or near enough to it, does something. What is drawn there of a building, sign, tag or fog has the tap instead
function tapSheep(ctx, x, y) {
  const s = view(ctx).halves[0];
  if (!s.clock || drawn(x, y)) return false;
  const w = document.getElementById('world').getBoundingClientRect(), z = here.z, clock = s.clock(), near = Math.min(30, Math.max(12, 22 / z)); // in map pixels: 44 across on screen from the opening zoom up, and no more ground than that zoomed further out
  const off = f => Math.hypot(w.left + f.x * z - x, w.top + (f.y - 7) * z - y) / z;
  const one = flockAt(s.v, clock).filter(f => off(f) <= near).sort((a, b) => off(a) - off(b))[0]; if (!one) return false;
  const over = drawn(w.left + one.x * z, w.top + (one.y - 7) * z), p = over && s.v.plots.find(p => p.id === over.dataset.id);
  if (p && p.y > one.y) return false; // it is behind that
  if (ui.ewe === one.sheep.id || document.getElementById('hits').classList.contains('moving')) return true; // at it already, or a building is
  const { hole, art, act } = baa(s.v, one, deal('sheep', 4), z * devicePixelRatio, clock);
  play(act.say); sheepTalk(ctx);
  document.getElementById('live').innerHTML = art; punch(s, hole); ui.ewe = one.sheep.id;
  ui.done = setTimeout(rest, act.ms);
  return true;
}
// a hole in a side's image where the live layer draws that corner again, or none
function punch(s, h) {
  clearTimeout(ui.done); ui.ewe = '';
  document.querySelectorAll('#map .world > img').forEach(i => { i.style.clipPath = h && i.getAttribute('src') === s.base ? `path(evenodd, "M-9 -9H9999V9999H-9zM${h[0] - s.v.vb[0]} ${h[1] - s.v.vb[1]}h${h[2]}v${h[3]}h${-h[2]}z")` : ''; });
}
function rest() {
  const l = document.getElementById('live'); if (!l) return;
  punch(); l.innerHTML = ''; document.getElementById('hits').classList.remove('moving');
}

function update(ctx) {
  const { state, data, today } = ctx, s = view(ctx), v = s.v, vs = s.vs, map = document.getElementById('map');
  if (!map) return;
  const urls = [...s.halves.flatMap(h => [h.floor, h.base]), ...s.halves.map(h => h.night)];
  map.querySelectorAll('.world > img').forEach((img, i) => { if (img.getAttribute('src') !== urls[i]) img.src = urls[i]; });
  const carried = document.getElementById('torches'), now = torches(s); if (carried.shows !== now) carried.innerHTML = carried.shows = now; // kept as written: the page writes it back differently
  ui.min = minute(state); ui.phase = look().phase;
  const A = v.areas[v.areas[ui.area] && v.areas[ui.area].state !== 'fog' ? ui.area : v.cur];
  const sel = v.plots.find(p => p.id === ui.sel), secret = v.secrets.find(x => 's' + x.a === ui.sel && !x.found), epic = v.epics.find(e => 'e' + e.a === ui.sel), bridge = v.bridge && ui.sel === 'bridge';
  const fogs = v.pan.filter(a => a.state === 'fog'), fog = v.bridge ? fogs.find(a => 'f' + a.i === ui.sel) : [...fogs, { i: 'bridge' }].find(a => 'f' + a.i === ui.sel);
  const at = sel || epic || bridge ? ui.sel : '', tap = !!ui.sel && ui.hop === ui.sel && !(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); ui.hop = '';
  const worn = epic ? epic.dark : !!(sel && sel.worn), n = Math.max(0, s.halves.findIndex(h => h.v.parts[at])), half = s.halves[n], side = half.v, lit = live(side, at, tap && side.parts[at] ? pick(at, actCount(side, at), worn) : '', here.z * devicePixelRatio, half.clock && half.clock()), cloud = fog && fogRing(v, fog.i, tap);
  document.getElementById('live').innerHTML = lit.art + (cloud ? cloud.art : '');
  // while a building moves, the image has a hole where the live layer draws that corner again; a tap in between simply starts over
  const h = lit.hole; punch(half, h);
  document.getElementById('hits').classList.toggle('moving', !!h); // an epic's tag is ringed too, and lets go of it for the move
  if (h || cloud) ui.done = setTimeout(rest, MOVE_MS);
  const hit = (x, y, w, h, mark, fs, lh, aria, bg, color, data) =>
    `<button class="hit" ${data} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" aria-label="${esc(aria)}" aria-pressed="false">${mark ? `<span style="background:${bg};color:${color};font-size:${fs}px;line-height:${lh}px">${esc(mark)}</span>` : ''}</button>`;
  const near = v.plots.slice().sort((p, q) => p.y - q.y);
  // the fogs come first, so a building always wins a tap over one
  const hits = fogs.map(a => hit(a.x - 60, a.y - 44, 120, 60, '', 12, 18, 'Area in the fog', '', '', `data-act="fog" data-id="f${a.i}"`)).join('') + (v.bridge ? '' : hit(v.mist[4][0] - 60, v.mist[4][1] - 30, 120, 60, '', 12, 18, 'Fog over the water', '', '', 'data-act="fog" data-id="fbridge"')) +
    `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="#000" fill-opacity="0" stroke="none">` +
    fogs.map(a => `<path data-act="fog" data-id="f${a.i}" pointer-events="fill" d="${cloudPath(v, a.i)}"/>`).join('') + (v.bridge ? '' : `<path data-act="fog" data-id="fbridge" pointer-events="fill" d="${cloudPath(v, 'bridge')}"/>`) + '</svg>' + v.plots.map(p => {
    const b = vs.b[p.a][p.k], bd = badge(b);
    return hit(p.x - 28, p.y - 48, 56, 68, '', 12, 18, // the number is on the building's own sign board
      !p.n ? 'Empty plot' : bname(data, p.a, p.k, names(state)) + ', ' + (data.groupById[p.group] ? data.groupById[p.group].name : '') + ', ' + b.mastered + ' of ' + b.size + ' words mastered, ' + bd.state, bd.bg, bd.color, `data-act="plot" data-id="${p.id}"`) +
      (p.sign ? `<i class="tsign" style="position:absolute;pointer-events:none;left:${p.sign.face[0]}px;top:${p.sign.face[1]}px;width:${p.sign.face[2] - p.sign.face[0]}px;height:${p.sign.face[3] - p.sign.face[1]}px"></i>` : '');
  }).join('') + flowers(ctx, v) + v.secrets.filter(x => !x.found).map(x => hit(x.x - 28, x.y - 46, 56, 68, '?', 12, 18, 'Secret lot', INK, YELLOW, `data-act="plot" data-id="s${x.a}"`)).join('') +
    v.epics.map(e => hit(e.x - 14, e.built ? e.y - 104 : e.y - 18, 28, e.built ? 82 : 34, e.built ? 'Epic' : '?', 12, 18, e.built ? epicName(state, e.a) : 'Mystery plot', e.dark ? MUTED : e.built ? BLUE : INK, e.built ? PAPER : YELLOW, `data-act="plot" data-id="e${e.a}"`)).join('') +
    (v.bridge ? hit(v.bridge.x - 45, v.bridge.y - 48, 90, 68, 'Epic', 12, 18, BRIDGE.name, BLUE, PAPER, 'data-act="plot" data-id="bridge"') : '') +
    // over the tap boxes: each building's own drawing with its sign, back to front, so a tap on what shows picks what shows
    `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="#000" fill-opacity="0" stroke="none">${v.bridge ? `<path data-act="plot" data-id="bridge" pointer-events="fill" d="${bodyOf(s.halves[1].v)}"/>` : ''}` +
    near.map(p => p.body ? `<path data-act="plot" data-id="${p.id}" pointer-events="fill" d="${p.body}"/>` : '').join('') + '</svg>' +
    // and over the tags: a sign board under an epic's tag still picks its building
    `<svg width="${W}" height="${H}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:4" fill="#000" fill-opacity="0" stroke="none">` +
    near.map(p => p.sign && p.sign.d ? `<path data-act="plot" data-id="${p.id}" pointer-events="fill" d="${p.sign.d}"/>` : '').join('') + '</svg>' +
    layer('ring'), ring = cloud ? cloud.ring : lit.ring || (!sel || sel.n ? '' : `<path d="M${sel.x} ${sel.y - 24}l45 24l-45 24l-45 -24z" stroke-width="7"/><path d="M${sel.x} ${sel.y - 24}l45 24l-45 24l-45 -24z" stroke="${YELLOW}" stroke-width="4"/>`);
  let info = null;
  if (fog && fog.i === 'bridge') info = bridgeFog(state, data, today);
  else if (fog) info = fogInfo(state, data, vs, fog.i);
  else if (epic) info = epicInfo(state, data, epic.a, today, epic.dark);
  else if (bridge) info = { title: BRIDGE.name, chip: 'Epic', chipBg: BLUE, chipColor: PAPER, words: esc(BRIDGE.line) };
  else if (secret) info = { title: 'Secret lot', chip: 'Hidden', chipBg: INK, chipColor: YELLOW, sub: AREAS[secret.a].name, words: 'Something stands here once every word in the area is mastered', note: '' };
  else if (sel && !sel.n) info = { title: 'Empty plot', chip: 'Surprise', chipBg: PAPER, chipColor: INK, words: 'Building starts when you master a word that belongs here' };
  else if (sel) info = plotInfo(state, data, sel, vs.b[sel.a][sel.k], ui.words === sel.id);
  const box = document.getElementById('info');
  box.hidden = !info; box.innerHTML = info ? card(info) : '';
  const go = document.getElementById('go'); go.innerHTML = info ? '' : goHtml(ctx); // an open card has the space to itself
  document.getElementById('gear').innerHTML = info ? '' : dock(ctx); document.getElementById('festoon').innerHTML = festoon(ctx, look().lamps > 0.5);
  // a built epic towers over its area: the view starts a little higher
  const VW = map.clientWidth, VH = map.clientHeight, [ax, ay, z = 0.75] = ui.at || [A.x, A.y - (v.epics.some(e => e.a === A.i && e.built) ? VH * 0.06 : 0)];
  here = { areas: v.pan, VW, VH, vb: v.vb };
  const to = [ax, ay, zoomLimit(z, VW, VH, v.vb)]; aim(map, ui.at ? to : shore(v.pan, to, VW, VH)); // from here on the map stays put: a pick never moves it
  sky();
  const tags = document.getElementById('hits');
  if (tags.drawn !== hits) { tags.innerHTML = hits; tags.drawn = hits; } // most taps change only what is picked, and the rest is slow to build
  document.getElementById('ring').innerHTML = ring;
  tags.querySelectorAll('.hit').forEach(b => { const on = String(b.dataset.id === ui.sel); if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on); });
}
const bodyOf = v => v.depth[v.parts.bridge.at].body;
const CHOOSE = '<button class="btn mid blue" data-act="choose" style="padding:0 14px;align-self:flex-start">Choose</button>';
export function next({ state, data, today }) {
  if (choices(state, data).length) return { act: 'choose', icon: 'town', blue: true, label: 'Pick the next area', sub: 'The next fog is yours to lift' };
  const { items, counts, capped } = plan(state, data, today, () => 0.5), n = items.filter(it => it.type !== 'realfake').length, done = 'Done today · optional';
  if (n && !(state.days[today] || {}).sessions) return { act: 'start', icon: 'bolt', blue: true, n, label: `Start · ${n} word${n === 1 ? '' : 's'}`, sub: `${n - counts.fresh} to review · ${capped ? 'new words done' : counts.fresh + ' new'}` };
  if (epicState(state, data, 'bridge', today) === 'ready') return { act: 'epic', a: 'bridge', icon: 'bolt', label: 'Bridge test', sub: `${BRIDGE_TEST.words} words · ${BRIDGE_TEST.pass} right lifts the fog` };
  if (counts.due + counts.fresh) return { act: 'start', icon: 'bolt', n, label: 'Keep going', sub: done };
  const boss = bossOpen(state, today) ? bossWords(state, data, today).length : 0;
  if (boss) return { act: 'boss', icon: 'rank', label: 'Weekly boss', sub: `${boss} tough words · +${C.BOSS.xp} XP` };
  const a = data.areas.findIndex((g, i) => isRound(i) && epicState(state, data, i, today) === 'ready');
  if (a >= 0) return { act: 'epic', a, icon: 'bolt', label: 'Mystery plot', sub: AREAS[a].name };
  const more = moreNew(state, data, today);
  if (more) return { act: 'more', icon: 'bolt', more, label: `Learn ${more} more`, sub: done };
  return { act: 'start', icon: 'bolt', label: 'Practise more', sub: done };
}
export function goHtml(ctx) {
  const N = next(ctx), { state, data, today } = ctx, at = `data-act="${N.act}"${N.a == null ? '' : ` data-a="${N.a}"`}`, tone = N.act === 'boss' ? ' red' : N.blue ? ' blue' : '';
  const news = backupDue(state, today) || (N.n && bossOpen(state, today) && bossWords(state, data, today).length);
  return `<button class="btn main${tone}" ${at}>${ic(N.icon, 26)}<span><b>${esc(N.label)}</b><span>${esc(N.sub)}</span></span></button>` + streakChip(state, today, !!news);
}
export function where(state, data, today = 0) {
  const done = state.areasDone, of = total(state, data);
  if (done >= ISLE && !bridged(state)) return `All ${ISLE} areas open · bridge test ${epicState(state, data, 'bridge', today) === 'ready' ? 'ready' : 'again tomorrow'}`;
  if (bridged(state) && data.areas.length <= ISLE) return 'Go online once to load the next areas';
  return done >= data.areas.length ? `All ${done} areas complete` : choices(state, data).length ? `Area ${done} of ${of} · choose the next` : `Area ${done + 1} of ${of} · ${fogText(villageState(state, data, 0).area(curArea(state)))}`;
}
export function streakSheetRows(ctx) {
  const { state, data, today } = ctx, N = next(ctx), more = moreNew(state, data, today), a = data.areas.findIndex((g, i) => epicState(state, data, i, today) === 'ready'), n = bossOpen(state, today) ? bossWords(state, data, today).length : 0;
  const row = (title, sub, btn = '') => `<div class="card pad row"><div class="grow" style="display:flex;flex-direction:column;gap:2px"><div style="font-size:17px;line-height:22px;font-weight:800">${esc(title)}</div>${sub ? `<div class="muted" style="font-size:13px;line-height:17px;font-weight:600">${esc(sub)}</div>` : ''}</div>${btn}</div>`;
  const btn = (act, label, cls = ' blue') => `<button class="btn mid${cls}" data-act="${act}" style="flex-shrink:0;padding:0 14px">${label}</button>`;
  return `<div style="font-size:15px;line-height:20px;font-weight:700">${esc(where(state, data, today))}</div>
    ${more && !N.more ? row(`Learn ${more} more`, '', btn('more', ic('bolt', 18) + 'Start')) : ''}
    ${!['start', 'choose'].includes(N.act) ? row('Practise more', '', btn('start', ic('bolt', 18) + 'Start')) : ''}
    ${!bossOpen(state, today) ? '' : n ? row('Weekly boss', `${n} tough words · win +${C.BOSS.xp} XP`, btn('boss', 'Fight', ' red')) : row('Weekly boss · resting', `Wakes at ${C.BOSS.min} missed or learning words`)}
    ${a < 0 ? '' : row('Mystery plot · ' + AREAS[a].name, '“' + riddle(state, a, today) + '”', isRound(a) ? btn('epic" data-a="' + a, 'Try') : '')}
    ${backupDue(state, today) ? row('Back up your progress', '', btn('export', ic('down') + 'Export', '')) : ''}`;
}
// never a name: that would spoil the surprise of lifting it
export function fogInfo(state, data, vs, a) {
  const rule = a >= ISLE && !bridged(state) ? 'far' : fogRule(state, data, a);
  return { title: 'In the fog', chip: rule === 'pick' ? 'Ready' : '?', chipBg: rule === 'pick' ? BLUE : INK, chipColor: rule === 'pick' ? PAPER : YELLOW, words: esc(PEEK[a]),
    note: rule === 'pick' ? 'Ready to lift' : rule === 'next' ? fogText(vs.area(vs.cur)) : rule === 'far' ? 'Build the bridge first' : 'Lift a fog next to it first', act: rule === 'pick' ? CHOOSE : '' };
}
// a building's card; its word list stays closed until See words is tapped
export function plotInfo(state, data, p, b, open) {
  const g = data.groupById[p.group] || { name: p.name }, bn = bname(data, p.a, p.k, names(state)), bd = badge(b), more = repairHtml(state, data, p.group) + plotButtons(state, data, p.group, b);
  return { id: p.id, title: bn[0].toUpperCase() + bn.slice(1), chip: bd.text, chipBg: bd.bg, chipColor: bd.color, state: b.worn ? bd.state : '',
    roots: roots(g.name), learned: b.mastered, open, fix: fixHtml(state, data, p.group), act: more && `<div class="row" style="gap:8px;flex-wrap:wrap">${more}</div>`,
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
    act: st === 'ready' && isRound(a) ? TRY(a) : '' };
}
// the fog over the bridge: what it takes to lift it, and nothing of what lies past it
export function bridgeFog(state, data, today) {
  const st = epicState(state, data, 'bridge', today), n = state.open.length, T = BRIDGE_TEST, ready = st === 'ready';
  return { title: 'In the fog', chip: ready ? 'Ready' : '?', chipBg: ready ? BLUE : INK, chipColor: ready ? PAPER : YELLOW, words: 'Waves lap · the road runs on into the mist',
    note: st !== 'locked' ? `Bridge test · ${T.pass} of ${T.words} right lifts it` + (ready ? '' : ' · tried today, again tomorrow') : n < ISLE ? `${n} of ${ISLE} areas open · open them all for the bridge test` : fogText(villageState(state, data, today).area(state.open[ISLE - 1])),
    act: ready ? TRY('bridge') : '' };
}
const TRY = a => `<button class="btn mid blue" data-act="epic" data-a="${a}" style="padding:0 14px;align-self:flex-start">Try</button>`;
const brokenBy = (state, data, gid) => (data.byGroup[gid] || []).filter(w => (state.words[w.w] || {}).rl);
export function fixHtml(state, data, gid) {
  const broken = brokenBy(state, data, gid);
  return !broken.length ? '' : `<div style="font-size:14px;line-height:19px;font-weight:500"><b style="font-weight:800">Broken by</b> ${esc(broken.map(w => w.w).join(' · '))}</div>`;
}
export function repairHtml(state, data, gid) {
  const n = brokenBy(state, data, gid).length;
  return !n ? '' : `<button class="btn mid blue" data-act="repair" data-g="${esc(gid)}" style="margin-top:6px">Repair · ${n} word${n === 1 ? '' : 's'}</button>`;
}
// "grex · pecus · flock, cattle" -> grex flock · pecus cattle; names whose roots and glosses don't pair up stay as written
export function roots(name) {
  const p = name.split(' · '), r = p.slice(0, -1), gl = p.length > 1 ? p[p.length - 1].split(/,\s*/) : [];
  if (r.length === 1) return `<b style="font-weight:800">${esc(r[0])}</b> ${esc(p[1])}`;
  if (r.length > 1 && r.length === gl.length) return r.map((x, i) => `<b style="font-weight:800">${esc(x)}</b> ${esc(gl[i])}`).join(' · ');
  return esc(name);
}
export const act = {
  point: () => { const to = aimed(), map = document.getElementById('map'); if (to) { aim(map, viewOf(here, open(map, to[2]), to[0], to[1]).at); ui.area = nearestArea(here.areas, here.ax, here.ay); } },
  fog: (ctx, d) => { ui.words = ''; ui.sel = ui.hop = d.id; update(ctx); },
  choose: ctx => { const a = +ui.sel.slice(1); ctx.go('unlock', { n: ctx.state.areasDone, sel: ui.sel[0] === 'f' && choices(ctx.state, ctx.data).includes(a) ? a : -1 }); },
  start: ctx => { ctx.startSession(); },
  more: ctx => { ctx.startSession(false, null, null, C.NEW_EXTRA.step); },
  boss: ctx => { ctx.startSession(true); },
  quill: ctx => { document.getElementById('app').insertAdjacentHTML('beforeend', quillSheet(ctx.state, ctx.today, streakSheetRows(ctx))); document.querySelector('.qwrap .btn.big').focus({ preventScroll: true }); },
  qclose: () => document.querySelectorAll('.qwrap').forEach(e => e.remove()),
  export: async ctx => { await exportSave(ctx); act.qclose(); update(ctx); },
  repair: (ctx, d) => { ctx.startSession(false, d.g); },
  words: (ctx, d) => { ui.words = ui.words === d.id ? '' : d.id; update(ctx); document.querySelector('.see').focus(); },
  ...mapAct,
  plot: (ctx, d) => { if (door(ctx, (view(ctx).v.plots.find(p => p.id === d.id) || {}).group, g => { const p = view(ctx).v.plots.find(p => p.group === g); if (p) { ui.sel = ui.hop = p.id; update(ctx); } })) return; if (ui.sel !== d.id) ui.words = ''; ui.sel = ui.hop = d.id; update(ctx); },
  epic: (ctx, d) => { ctx.startSession(false, null, d.a === 'bridge' ? d.a : +d.a); }
};
export const resize = update;
