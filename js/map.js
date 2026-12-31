import { hamlet, opsSvg, INK, PAPER, YELLOW, BLUE, RED, WATER, AREAS, HOME, BNAME, EPICS, BRIDGE, ACTS, staged, shapes, KIT } from './art.js?v=94';
import { villageState, bridged, curArea, ISLE } from './village.js?v=94';
import { alive } from './streak.js?v=94';
import { C } from './constants.js?v=94';
import { SAD, dust } from './fx.js?v=94';
import { beach } from './beach.js?v=94';
// Renders each side of the bridge once per progress state into SVG blob images (cached), so panning and zooming stay smooth.
// The two lie on one map, the far side over the near one, with nothing painted where there is only water: the page's own blue shows there.
const GRASS = '#8BCB5E', TREE = '#3D9A50', DIRT = '#E3C084';
// reduced motion: the map's CSS animations (sheep, flowing water, an epic's moving parts, what crosses the bridge) are left out, as an image's own media queries may not see the setting
export const still = () => !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ground = (v, b = beach(v)) => `<path d="${v.coast.sand}" stroke-width="6"/>${b.edge}<path d="${v.coast.sand}" fill="${DIRT}" stroke="none"/>${b.sand}` +
  `<clipPath id="turf"><path d="${v.coast.turf}"/></clipPath><path d="${v.coast.turf}" fill="${GRASS}" stroke="none"/>${v.env}<path d="${v.tuft}" stroke="${TREE}"/><path d="${v.flowerY}" fill="${YELLOW}" stroke="none"/>` +
  `<path d="${v.flowerP}" fill="${PAPER}" stroke="none"/>${b.small}${v.trails.svg}${v.links}` +
  `<path d="${v.marks}" stroke-dasharray="4 4"/>`;
const paths = opsSvg;
// --clock: the sheep's walk keeps to the time of day, so a redraw finds them where they were
const dayClock = () => Date.now() / 1000 % 86400;
const svg = (inner, box, clock = dayClock()) =>
  `<svg xmlns="http://www.w3.org/2000/svg" style="--clock:-${clock.toFixed(2)}s" width="${box[2]}" height="${box[3]}" viewBox="${box.join(' ')}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">` + (still() ? inner.replace(/<style>[\s\S]*?<\/style>/g, '') : inner) + '</svg>';
const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const place = v => `left:${v.vb[0]}px;top:${v.vb[1]}px;width:${v.vb[2]}px;height:${v.vb[3]}px`;
// one kind of a scene's images, 'base', 'night', 'rise' or 'lift': those of the near side first. at: the map point they grow from, which each image counts from its own corner
// the lines on the water of the small, still maps; the village map has its own that move (#waves)
export const water = s => `<svg width="1" height="1" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible" fill="none" stroke="${PAPER}" stroke-width="2" stroke-linecap="round"><path d="${s.halves.map(h => h.v.ripple).join('')}"/></svg>`;
export const pics = (s, kind, cls = '', at) => s.halves.map(h => h[kind] ? `<img${cls ? ` class="${cls}"` : ''} src="${h[kind]}" alt="" style="${place(h.v)}${at ? `;transform-origin:${at[0] - h.v.vb[0]}px ${at[1] - h.v.vb[1]}px` : ''}">` : '').join('');
const blobUrl = s => URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
const POST = p => p.map(([x, y]) => `M${x} ${y + 4}v-14`).join('');
const HEAD = (p, r) => p.map(([x, y]) => `M${x - r} ${y - 12}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`).join('');
// the bounds, arcs and curves included: a cloud's rings each start at their left edge
export function reach(d) {
  const b = [1e9, 1e9, -1e9, -1e9], p = (x, y) => { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; };
  let x = 0, y = 0;
  for (const [, c, rest] of d.matchAll(/([MLQAa])([^a-zA-Z]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) || []).map(Number);
    if (c > 'A' && c !== 'a') { for (let i = 0; i < n.length; i += 2) p(x = n[i], y = n[i + 1]); continue; }
    for (let i = 0; i < n.length; i += 7) { // an arc: half an ellipse or less stays within half its chord of the chord's middle, more within a diameter of its ends
      const X = n[i + 5] + (c === 'a' ? x : 0), Y = n[i + 6] + (c === 'a' ? y : 0), half = Math.hypot((X - x) / n[i], (Y - y) / n[i + 1]) / 2, short = !n[i + 3] || half > 0.99, k = short ? half : 2, turned = n[i + 2] % 180, rx = k * (turned ? Math.max(n[i], n[i + 1]) : n[i]), ry = k * (turned ? Math.max(n[i], n[i + 1]) : n[i + 1]);
      if (short) { x = (x + X) / 2; y = (y + Y) / 2; }
      p(x - rx, y - ry); p(x + rx, y + ry); p(x = X, y = Y);
    }
  }
  return b;
}
const boxes = new WeakMap(), boxOf = (o, d) => { let b = boxes.get(o); if (!b) boxes.set(o, b = reach(d)); return b; };
const meets = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const shine = (d, col = YELLOW, halo = 'halo') => `<path d="${d}" fill="${col}" stroke="none" filter="url(#${halo})"/><path d="${d}" fill="${col}" stroke="none"/>`;
const HOT = '#FF6A1A', solid = o => typeof o.d === 'string' && !['sh', 'ln', 'lb', 'raw', 'end'].includes(o.st);
// the lit parts of a drawing, each with what is drawn over it later in the same drawing: a roof over a window, a sign over a lamp. A flame or a glow inside it is the light itself
export function lights(t, ops = []) {
  return t.lit.match(/M[^M]*/g).map(d => {
    const b = reach(d), k = ops.findIndex(o => typeof o.d === 'string' && o.d.includes(d)), inside = c => c[0] >= b[0] - 1 && c[1] >= b[1] - 1 && c[2] <= b[2] + 1 && c[3] <= b[3] + 1;
    const over = k < 0 ? [] : ops.slice(k + 1).filter(o => solid(o) && meets(b, boxOf(o, o.d)) && !([YELLOW, HOT, RED].includes(o.st) && inside(boxOf(o, o.d))));
    return { d, b, col: k >= 0 && ops[k].st === HOT ? HOT : YELLOW, over: over.map(o => o.d) };
  });
}
const POOL = '<radialGradient id="pool"><stop offset="0" stop-color="#FFD66B" stop-opacity=".8"/><stop offset="1" stop-color="#FFD66B" stop-opacity="0"/></radialGradient>';
function glowLayer(v, p, over) {
  const things = v.depth.concat(over), ops = {}, sign = {}; let masks = '', hidden = '', n = 0; const free = { [YELLOW]: HEAD(p, 3.5), [HOT]: '' };
  for (const id in v.parts) ops[v.parts[id].at] = v.parts[id].ops;
  v.plots.forEach(q => { if (q.sign && v.parts[q.id]) sign[v.parts[q.id].at] = q.sign.d; });
  const cut = new Map(), pieces = f => { let q = cut.get(f); if (!q) cut.set(f, q = (f.body + (sign[things.indexOf(f)] || '')).split(/(?=M)/).map(d => ({ d, b: reach(d) }))); return q; }; // each measured once
  const front = (b, i, x, y) => things.slice(i).flatMap(f => !f.body || Math.abs(f.x - x) > 260 || f.y - y > 260 ? [] : pieces(f).filter(q => meets(b, q.b)).map(q => q.d));
  const mask = ([x0, y0, x1, y1], ds, inner) => { const at = `x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"`; masks += `<mask id="m${n}" maskUnits="userSpaceOnUse" ${at}><rect ${at} fill="#fff" stroke="none"/><g fill="#000" stroke="none">${ds.map(d => `<path d="${d}"/>`).join('')}</g></mask>`; hidden += `<g mask="url(#m${n++})">${inner}</g>`; };
  v.glows.forEach(g => { const [x, y] = g.c, r = reach(g.at), b = [r[0] - 45, r[1] - 45, r[2] + 45, r[3] + 45]; mask(b, front(b, 0, x, y), g.s); }); // under all that stands; its light runs 45 past its line
  v.depth.forEach((t, i) => {
    if (!t.lit) return;
    const some = new Map();
    for (const l of lights(t, ops[i])) { const b = [l.b[0] - 10, l.b[1] - 10, l.b[2] + 10, l.b[3] + 10], ds = l.over.concat(front(l.b, i + 1, t.x, t.y)); if (!ds.length) { free[l.col] += l.d; continue; } const k = l.col + ds.join(), o = some.get(k); if (!o) some.set(k, { b, ds, l, d: l.d }); else { o.d += l.d; o.b = [Math.min(o.b[0], b[0]), Math.min(o.b[1], b[1]), Math.max(o.b[2], b[2]), Math.max(o.b[3], b[3])]; } }
    some.forEach(o => mask(o.b, o.ds, shine(o.d, o.l.col, 'small')));
  });
  return `<defs>${POOL}` +
    `<filter id="halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="small" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="3"/></filter><filter id="spread" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="8"/></filter>${masks}</defs>` +
    p.map(([x, y]) => `<ellipse cx="${x}" cy="${y + 4}" rx="30" ry="15" fill="url(#pool)" stroke="none"/>`).join('') +
    `<path d="${HEAD(p, 7)}" fill="${YELLOW}" stroke="none" filter="url(#halo)"/>` + hidden + shine(free[YELLOW]) + (free[HOT] && shine(free[HOT], HOT));
}

// its own small image, as it moves and the rest of the night stands still
function torchImg(v, t, over) {
  const [x, y] = t.c, box = [x - 90, y - 70, 180, 140], things = v.depth.concat(over).filter(f => f.body && Math.abs(f.x - x) < 260 && Math.abs(f.y - y) < 260), at = `x="${box[0]}" y="${box[1]}" width="180" height="140"`; let masks = '', s = '';
  t.flames.forEach((f, i) => {
    const front = things.filter(q => q.y >= f.y - 0.005).map(q => q.body).concat(v.plots.filter(p => p.sign && p.y >= f.y - 0.005).map(p => p.sign.d));
    masks += `<mask id="t${i}" maskUnits="userSpaceOnUse" ${at}><rect ${at} fill="#fff" stroke="none"/><g fill="#000" stroke="none">${front.map(d => `<path d="${d}"/>`).join('')}</g></mask>`; s += `<g mask="url(#t${i})">${f.d}</g>`;
  });
  return { vb: box, src: blobUrl(svg(`<defs>${POOL}${masks}</defs>${t.css}${s}`, box)) };
}
export const torches = s => s.halves.flatMap(h => h.torches.map(t => `<img src="${t.src}" alt="" style="${place(t)}">`)).join('');
const cache = new Map();
// the villagers: who has moved in, by side of the bridge, since the app was opened. The last new one, and when it is first due out of its door
const moved = [{}, {}];
function newcomer(m, full) {
  const id = m.full && full.find(x => !m.full.includes(x)); m.full = full;
  if (id) m.born = [id, Math.round(dayClock()) + 6];
  return m.born;
}
// they come once the map shows, worked out a few milliseconds at a time, one side after the other; a map no longer on the page waits until it is shown again
const wait = ms => new Promise(r => setTimeout(r, ms)), idle = () => new Promise(r => globalThis.requestIdleCallback ? requestIdleCallback(r, { timeout: 300 }) : setTimeout(r, 12));
const shown = s => [...document.querySelectorAll('img')].filter(i => i.getAttribute('src') === s.base);
const panning = () => !!document.querySelector('#map.pan');
// each side's last walks, kept so that the next launch has them in its first drawing
const HOUSED = 'wordtown-folk-', WALKED = new URL(import.meta.url).search;
function housed(isle, key) { try { const [k, out] = JSON.parse(localStorage.getItem(HOUSED + isle)); return k === key ? out : null; } catch { return null; } }
let turn = Promise.resolve();
function moveIn(s) {
  if (!globalThis.Image || !s.v.people || s.busy) return;
  s.busy = true; turn = turn.then(() => arrive(s)).catch(() => {}).then(() => { s.busy = false; });
}
async function arrive(s) {
  const v = s.v; let out; await wait(400);
  for (let r; !(r && r.done);) {
    if (!shown(s).length) return;
    await idle(); if (panning()) continue; const t0 = performance.now();
    do r = v.people.next(); while (!r.done && performance.now() - t0 < 24);
    if (r.done) out = r.value;
  }
  v.people = null; if (!out || !v.folk.length) return;
  try { localStorage.setItem(HOUSED + v.isle, JSON.stringify([s.key, { css: out.css, layers: out.layers, who: out.who.map(f => ({ id: f.id })) }])); } catch { /* no room: worked out again next time */ }
  await idle(); const next = s.draw(); await next.pic.decode().catch(() => {});
  while (panning() || document.querySelector('#hits.moving') || (document.getElementById('live') || {}).innerHTML) await wait(200); // a building or a sheep is at its act, over a hole in the old image
  const old = s.base, on = shown(s); Object.assign(s, next); on.forEach(i => { i.src = s.base; }); URL.revokeObjectURL(old);
}
// opts: { fresh: {id: 1}, jump: id, lift: true, epicRise: area or 'bridge' } for the reward screens
export function scene(state, data, today, opts = {}) {
  const vs = villageState(state, data, today), built = bridged(state), up = alive(state, today), sideOf = id => id === 'bridge' || parseInt(id, 10) >= ISLE ? 1 : 0;
  let far; // drawn first: the bridge, or its fog, stands in front of the near shore's windows and outlines
  const halves = [1, 0].map(isle => { // each side is drawn again only when something on it has changed
    const mine = i => (i < ISLE ? 0 : 1) === isle;
    const st = { isle, done: isle ? state.areasDone : Math.min(state.areasDone, ISLE), open: isle ? state.open : state.open.slice(0, ISLE), lv: [], alive: up, worn: {}, lit: {}, fresh: {}, epics: {}, sign: {} };
    vs.b.forEach((a, i) => {
      if (!mine(i)) return;
      st.lv[i] = a.map(b => b.level);
      a.forEach((b, k) => { const id = i + '-' + k, bd = badge(b); if (b.worn) st.worn[id] = b.worn; if (b.lit) st.lit[id] = 1; if ((opts.fresh || {})[id]) st.fresh[id] = 1; st.sign[id] = [String(b.mastered), bd.bg, bd.color]; });
      if (epicBuilt(state, i)) st.epics[i] = a.some(b => b.worn) ? 'dark' : 'lit'; // dark until every building there is mended
    });
    if (opts.jump != null && sideOf(opts.jump) === isle) st.jump = opts.jump;
    if (opts.epicRise != null && sideOf(opts.epicRise) === isle) st.epicRise = opts.epicRise;
    if (opts.lift && mine(state.open[state.areasDone])) st.lift = true;
    st.bridge = built ? 'built' : 'fog';
    const full = Object.keys(st.sign).filter(id => { const [a, k] = id.split('-'), b = vs.b[a][k]; return b.level >= C.LEVELS && !b.worn; });
    st.folk = full.length > 20 ? today : 0; // another set of villagers is out each day, when there are more than the map holds
    const born = Object.keys(opts).length ? 0 : newcomer(moved[isle], full); if (born) st.born = born;
    const s = half(st, data, isle ? [] : far.depth.filter(d => d.y < 1060)); // nothing else over there reaches this far up
    if (isle) far = s.v; else s.v.over = far;
    return s;
  }).reverse();
  const [n, f] = halves.map(h => h.v), all = k => n[k].concat(f[k]), [x, y, w, h] = f.vb;
  // both sides as one: what the screens place things by. areas: those that can be picked, so none of the far side until the bridge is built; pan and sky: every area and every fog, for moving the map and tapping a fog; mist: the fog over the bridge
  const pan = Object.assign(n.areas.slice(), f.areas), v = { pan, areas: built ? pan : n.areas, clouds: built ? all('clouds') : n.clouds, sky: all('clouds'), plots: all('plots'), secrets: all('secrets'), epics: all('epics'), bridge: f.bridge, mist: f.mist, cur: curArea(state),
    vb: [x, 0, n.vb[2] - x, y + h] };
  return { halves, v, vs, alive: up };
}
function half(st, data, over) {
  const key = JSON.stringify(st) + still();
  if (cache.has(key)) { const s = cache.get(key); moveIn(s); return s; }
  const v = hamlet(Object.assign({ groups: data.areas, housed: st.folk == null ? null : housed(st.isle, WALKED + key) }, st)), lp = v.posts, B = v.vb; // a lamp post at each edge of an open area, unless a fog cloud in front would cover it; the signs keep off the same list
  // the image runs on its own clock from when it loads, and keeps it for as long as something holds it: a sheep, or what crosses the bridge, is found by that, not by the time of day
  const draw = () => {
    const clock = dayClock(), o = { base: blobUrl(svg(ground(v) + paths(v.ops) + `<path d="${POST(lp)}" stroke-width="2.5"/><path d="${HEAD(lp, 3.5)}" fill="${PAPER}"/>` + v.air, B, clock)) };
    if (globalThis.Image && (v.flock.length || v.bridge || v.people || v.folk.length)) { o.pic = new Image(); o.pic.onload = () => { const t0 = performance.now(); o.clock = () => clock + (performance.now() - t0) / 1000; if (s && s.pic === o.pic) s.clock = o.clock; }; o.pic.src = o.base; }
    return o;
  };
  let s; s = {
    v, key: WALKED + key, draw, ...draw(),
    floor: blobUrl(svg(ground(v), B)), // the ground alone, under the town map: what a tapped building's patch stands on
    night: blobUrl(svg(glowLayer(v, lp, over), B)),
    torches: v.torches.map(t => torchImg(v, t, over)),
    rise: v.rise.length ? blobUrl(svg(paths(v.rise), B)) : '',
    lift: v.lift.length ? blobUrl(svg(`<path d="${v.lift[0].d}" fill="${INK}" stroke="none"/><path d="${v.lift[1].d}" fill="${PAPER}" stroke="none"/>`, B)) : ''
  };
  cache.set(key, s); moveIn(s);
  if (cache.size > 8) { const [k, old] = cache.entries().next().value; cache.delete(k); ['base', 'floor', 'night', 'rise', 'lift'].forEach(n => old[n] && URL.revokeObjectURL(old[n])); old.torches.forEach(t => URL.revokeObjectURL(t.src)); }
  return s;
}
export const epicBuilt = (state, a) => !!(EPICS[a] && state.epics[a] && state.epics[a].won);
export const epicName = (state, a) => a === 'bridge' ? BRIDGE.name : epicBuilt(state, a) ? EPICS[a].name : '';
// a group's label: its root ("pend"), or for theme groups (no single root) the groups.json name ("French · the table")
export function groupLabel(data, gid) {
  const g = data.groupById[gid];
  return !g ? gid : /^Themed/.test(g.note) ? g.name : g.name.split(' · ')[0];
}
const within = (as, k, n) => Math.min(Math.max(n, Math.min(...as.map(a => a[k]))), Math.max(...as.map(a => a[k])));
export const clampPan = (areas, x, y) => { const as = areas.filter(Boolean); return [within(as, 'x', x), within(as, 'y', y)]; }; // the list can have gaps
export const zoomLimit = (z, VW, VH, vb) => Math.min(4, Math.max(Math.min(VW / vb[2], VH / vb[3]), z)); // out to the whole map
// where the middle of the screen may go: any corner of the map from twice the whole-map zoom up, drawing in to the map's own middle as all of it fits. A tall screen shows sea past the map's edge then, and the edge of the screen can go that far at any zoom
export function panBox(z, VW, VH, [x, y, w, h]) {
  const all = Math.min(VW / w, VH / h), k = Math.min(1, Math.max(0, z / all - 1)) / 2, cx = x + w / 2, cy = y + h / 2;
  const past = V => Math.max(0, V / all - V / z), dx = Math.max(w * k, past(VW) / 2), dy = Math.max(h * k, past(VH)); // up and down reachable() has the last word
  return [{ x: cx - dx, y: cy - dy }, { x: cx + dx, y: cy + dy }];
}
// where the map opens: keeps the open sea above and below the land in view down to a strip: room for the clock at the top, and at the bottom for the card of a building on the shore. Between the two sides the limits slope from one shore's to the other's.
export function shore(areas, [x, y, z], VW, VH) {
  const side = far => areas.filter(a => a && a.i >= ISLE === far).map(a => a.y), n = side(false), f = side(true).length ? side(true) : n;
  const at = (X, e) => { const t = Math.min(1, Math.max(0, (100 - X) / 500)); return e(...n) * (1 - t) + e(...f) * t; };
  const land = (x, z) => { const ends = [x - VW / 2 / z, x + VW / 2 / z]; return [Math.min(...ends.map(X => at(X, Math.min))) - 105 + (VH * 0.52 - 75) / z, Math.max(...ends.map(X => at(X, Math.max))) + 105 - (VH * 0.48 - 200) / z]; }; // an area reaches 105 from its middle
  const [lo, hi] = land(x, z);
  return [x, lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, y)), z];
}
// where the map may be moved to: at any zoom the screen can go up and down to the edge of what shows with the whole map in view. A pinch comes in several goes, so no zoom on the way in may pull it back to the land
export function reachable(areas, [x, y, z], VW, VH, vb) {
  const all = Math.min(VW / vb[2], VH / vb[3]), mid = shore(areas, [vb[0] + vb[2] / 2, vb[1] + vb[3] / 2, all], VW, VH)[1], past = Math.max(0, VH / all - VH / z);
  return [x, Math.min(mid + past * 0.48, Math.max(mid - past * 0.52, y)), z];
}
// p and q: the gesture's centre at its start and now, in screen px from the view's anchor; the map point under p ends up under q
export const panZoom = (areas, [ax, ay], z0, z1, [px, py], [qx, qy]) => [...clampPan(areas, ax + px / z0 - qx / z1, ay + py / z0 - qy / z1), z1];
// where the map stands with x, y as near the middle of b, the part in view, as it can be moved, and what is then in view
export function viewOf({ areas, ax, ay, z, VW, VH, vb }, b, x, y) {
  const at = reachable(areas, [...clampPan(panBox(z, VW, VH, vb), x - (b[0] + b[2]) / 2 + ax, y - (b[1] + b[3]) / 2 + ay), z], VW, VH, vb), dx = at[0] - ax, dy = at[1] - ay;
  return { at, box: [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy] };
}
export const nearestArea = (areas, x, y) => areas.filter(a => a.state !== 'fog').reduce((b, a) => Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b).i;
// names: those given by hand, by family
export const bname = (data, a, k, names = {}) => names[data.areas[a][k]] || BNAME[data.areas[a][k]] || HOME[AREAS[a].sec];
export function badge(b) {
  const [state, bg, color] = b.worn ? ['Damaged', RED, PAPER] : b.mastered >= b.size ? ['Complete', BLUE, PAPER] : b.level ? ['Growing', INK, YELLOW] : ['Not started', PAPER, INK];
  return { text: b.mastered + '/' + b.size, state, bg, color };
}
// The town map's live layer. The map is an image, so what moves on a tap is a patch: that corner is drawn again over a hole in the image, in its own order. The building itself plays on top of it all, clouds too: it comes forward as its outline fades and drops back when it is done.
const shape = o => `<path d="${o.d}"${o.st === 'ln' || o.st === 'lb' ? ' fill="none"' : ''}/>`;
const plain = ops => { let n = 0; return ops.filter(o => o.st === 'clip' ? (n++, false) : o.st === 'end' ? (n--, false) : !n && o.st !== 'raw'); }; // without crack marks and moving parts
const bounds = ops => reach(ops.filter(o => typeof o.d === 'string').map(o => o.d).join(''));
function inFront(v, id) { // what stands in front of a building hides its outline too; v.over: the far side, drawn over the near one
  const P = v.parts[id], [x0, y0, x1, y1] = bounds(P.ops), b = [x0 - 10, y0 - 10, x1 + 10, y1 + 10]; // with its outline
  return v.depth.slice(P.at + 1).concat(v.over ? v.over.depth : []).filter(d => d.body && meets(b, boxOf(d, d.body))).flatMap(d => d.body.split(/(?=M)/)) // each shape its own path: in one, two that overlap can cancel out and let the outline through
    .concat(v.plots.filter(p => p.sign && p.id !== id && v.parts[p.id] && v.parts[p.id].at > P.at).map(p => p.sign.d)).map(d => `<path d="${d}"/>`).join('');
}
const cut = (id, hide) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-3000" y="-500" width="5000" height="3500"><rect x="-3000" y="-500" width="5000" height="3500" fill="#fff" stroke="none"/><g fill="#000" stroke="#000">${hide}</g></mask>`;
// how many acts a building has: three of its own, or the one its drawing's moving parts play together until those are made
export const actCount = (v, id) => ACTS[idOf(v, id)] ? 3 : 1;
const idOf = (v, id) => (v.plots.find(p => p.id === id) || { group: id }).group;
const turned = (o, m) => { // a wheel is drawn squashed into its plane: unsquash it, turn it, squash it back
  const [a, b, c, d] = m.skew, k = a * d - b * c; return `--p:matrix(${m.skew},0,0);--q:matrix(${[d / k, -b / k, -c / k, a / k].map(n => +n.toFixed(4))},0,0);`; };
function parts(ops, moves) { // the building with each part that moves in a group of its own; moves: which kinds, 1 for the rule in app.css or an animation
  let s = '', i = 0;
  while (i < ops.length) {
    const m = ops[i].m, w = m && moves[m.k]; let j = i; while (j < ops.length && ops[j].m === m) j++;
    const inner = opsSvg(ops.slice(i, j)); i = j;
    s += w ? `<g class="${w === 1 ? 'm m-' + m.k : 'act'}" style="transform-origin:${m.x}px ${m.y}px;${w === 1 ? '' : `animation:${w};`}${m.a ? `--a:${m.k === 'reel' ? +m.a.toFixed(3) : m.a + 'deg'};` : ''}${m.far ? `--x:${m.far[0]}px;--y:${m.far[1]}px;` : ''}${m.skew ? turned(ops, m) : ''}${m.orbit ? ['ox', 'oy', 'oa', 'ob'].map((k, n) => `--${k}:${m.orbit[n]}px;`).join('') : ''}">${inner}</g>` : inner;
  }
  return s;
}
const thrown = ({ x, y, dx, dy, up, r }) => `<g class="m-over" style="--x:${dx}px"><g class="m-arc" style="--y:${dy}px;--u:${-up}px"><path class="m-shot" d="${ring(x, y, r)}" fill="${PAPER}"/></g></g>`;
// its own moving parts (an epic's) under new names, so the copy in front can run faster than the one in place
const renamed = d => { const names = [...d.matchAll(/@keyframes ([\w-]+)/g)].map(m => m[1]); return names.length ? d.replace(new RegExp('\\b(' + names.join('|') + ')\\b', 'g'), '$1f') : d; };
const ALL = new Proxy({}, { get: () => 1 });
// sel: the picked building (a plot id, 'e' + area, or 'bridge'); fx: what it plays: '' at rest, an act's number, or what a damaged building does. hole: the corner of the image the patch stands in for
// how many of a building's first shapes are the ground it stands on: that never comes forward, or it would lie over the clouds and trees at its edge
export function footing(ops, epic) {
  const flat = o => { if (o.m || !o.d || o.st === 'raw' || o.st === 'clip') return false; const b = reach(o.d), w = b[2] - b[0]; return w >= (epic ? 36 : o.q === 1 ? 50 : 72) && b[3] - b[1] < w * (epic ? 0.75 : 0.56); };
  let n = 0; while (n < ops.length && (flat(ops[n]) || n && ops[n].st === 'sh' && !ops[n].m)) n++;
  return n;
}
// that corner drawn again. all(by): the drawing, by() giving what of some shapes reaches into it
function corner(v, [x, y, w, h], px, clock, all) {
  const near = [x - 6, y - 6, x + w + 6, y + h + 6], lp = v.posts, by = ops => opsSvg(ops.filter(o => typeof o.d !== 'string' || !o.d || o.st === 'raw' || meets(near, boxOf(o, o.d))));
  // the clip sits on whole pixels: anywhere else it softens the edge of each layer by itself, and a hairline of what is under the clouds shows through. It overlaps the hole by a pixel even zoomed right out
  const snap = n => Math.round(n * px) / px, L = snap(x - 4), T = snap(y - 4);
  return `<clipPath id="patch"><rect x="${L}" y="${T}" width="${snap(x + w + 4) - L}" height="${snap(y + h + 4) - T}"/></clipPath><g clip-path="url(#patch)" style="--clock:-${clock.toFixed(2)}s">${(v.env.match(/<style>[\s\S]*?<\/style>/g) || []).join('')}` +
    `${all(by)}<path d="${POST(lp)}" stroke-width="2.5"/><path d="${HEAD(lp, 3.5)}" fill="${PAPER}"/>${v.air}${v.over ? by(v.over.ops) : ''}</g>`;
}
// the sheep and where each is now; asked for less motion they stand where their walk begins
export const flockAt = (v, clock) => v.flock.map(sheep => { const [x, y] = sheep.at(still() ? -sheep.late : clock); return { sheep, x, y }; });
// a tapped sheep: the corner it is in, with what it does in place of its own drawing, so its walk and what stands before it stay as they are
export function baa(v, { sheep, x, y }, n, px, clock) {
  const { EWE } = KIT.env, act = EWE[n], hole = [x - 46, y - 46, 92, 64].map(Math.round), one = `<g class="ewe">${still() ? EWE.still : act.art}</g>`;
  return { hole, act, art: corner(v, hole, px, clock, by => by(v.ops).split(sheep.body).join(one)) };
}
// the gaps between a building's parts too narrow for the ring's line, as squares to leave out of it: filled, they read as yellow bits inside the drawing
export function pockets(ops) {
  const all = ops.map(o => shapes(o.d)), at = i => all.flat().flatMap(s => s.p.map(p => p[i])), [x0, y0, x1, y1] = [Math.min(...at(0)), Math.min(...at(1)), Math.max(...at(0)), Math.max(...at(1))].map((n, i) => Math.round(n) + (i < 2 ? -12 : 12)), W = x1 - x0, H = y1 - y0, R = 3, full = new Uint8Array(W * H), wide = new Uint8Array(W * H), out = new Uint8Array(W * H);
  const disc = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R + 1) disc.push(j * W + i);
  ops.forEach((o, n) => {
    for (const s of all[n]) s.p.forEach((p, i) => { const q = s.p[i + 1] || (s.z ? s.p[0] : p), n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])) || 1; for (let k = 0; k <= n; k++) full[Math.round(p[1] + (q[1] - p[1]) * k / n - y0) * W + Math.round(p[0] + (q[0] - p[0]) * k / n - x0)] = 1; });
    if (o.st === 'ln' || o.st === 'lb') return;
    for (let y = y0 + 12; y <= y1 - 12; y++) { // all of a part's shapes at once, so the hole in a hoop stays a hole
      const xs = []; for (const s of all[n]) s.p.forEach((p, i) => { const q = s.p[(i + 1) % s.p.length]; if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); });
      xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) full.fill(1, (y - y0) * W + Math.round(xs[i] - x0), (y - y0) * W + Math.round(xs[i + 1] - x0) + 1);
    }
  });
  full.forEach((f, i) => { if (f) for (const d of disc) wide[i + d] = 1; });
  const todo = [0]; wide[0] = 2; // from the corner, wherever a disc of the ring's size can go
  while (todo.length) { const i = todo.pop(), x = i % W; for (const j of [x && i - 1, x < W - 1 && i + 1, i - W, i + W]) if (j > 0 && j < W * H && !wide[j]) { wide[j] = 2; todo.push(j); } }
  wide.forEach((w, i) => { if (w === 2) for (const d of disc) out[i + d] = 1; });
  let d = ''; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let n = 0; while (x + n < W && !full[y * W + x + n] && !out[y * W + x + n]) n++; if (n) d += `M${x + x0} ${y + y0}h${n}`; x += n; }
  return d;
}
export function live(v, sel, fx, px = 1, clock = dayClock()) { // px: screen pixels to a map unit; clock: the image's
  const P = v.parts[sel];
  if (!P) return { art: '', ring: '', hole: null };
  const t = v.depth[P.at], foot = `transform-origin:${t.x}px ${t.y + 8}px`, sad = SAD.includes(fx), rest = fx === '', own = plain(P.ops), b = bounds(P.ops), base = footing(P.ops, sel[0] === 'e');
  let art = '', hole = null, moves = {};
  if (!rest) {
    const q = v.plots.find(p => p.id === sel), mine = !sad && ACTS[q ? q.group : sel];
    const act = mine ? staged(mine[fx], t.x, t.y, q ? q.n >= 15 ? 4 : q.n >= 10 ? 3 : q.n >= 5 ? 2 : 1 : 4, P.ops, P.holes) : null;
    moves = act ? act.moves : sad ? {} : ALL;
    hole = [b[0] - 50, b[1] - 55, b[2] - b[0] + 130, b[3] - b[1] + 75].map(Math.round);
    const n0 = v.ops.indexOf(P.ops[0]), n1 = v.ops.indexOf(P.ops[P.ops.length - 1]) + 1, shots = P.ops.filter(o => o.m && o.m.shot && moves[o.m.k]).map(o => thrown(o.m.shot)).join('');
    const body = P.ops.map(o => o.st === 'raw' ? { ...o, d: renamed(o.d) } : o);
    art = `${act ? `<style>${act.css}</style>` : ''}${corner(v, hole, px, clock, by => `${by(v.ops.slice(0, n0))}${opsSvg(P.ops.slice(0, base))}<g class="inplace">${opsSvg(P.ops.slice(base))}</g>${by(v.ops.slice(n1))}`)}` +
      `<g style="--clock:-${clock.toFixed(2)}s"><g class="infront">${act ? act.back : ''}<g class="b-${sad ? fx : 'nudge'}" style="${foot}">${parts(body.slice(base), moves)}${act ? act.front : ''}</g>${shots}${fx === 'dust' ? dust(Math.round((b[0] + b[2]) / 2), Math.round(b[1] + 12)) : ''}</g></g>`;
  }
  const line = own.map(shape).join('');
  return { art, hole, ring: `${cut('ringcut', line + `<path d="${pockets(own)}"/>` + inFront(v, sel) + (sel === 'bridge' ? `<path d="${v.bridge.hollow}"/>` : ''))}<g class="ring1${rest ? '' : ' away'}" fill="none"><g mask="url(#ringcut)"><g stroke="${INK}" stroke-width="10">${line}</g><g stroke="${YELLOW}" stroke-width="7">${line}</g></g></g>` };
}
// the puffs of every fog, area after area. a: an area, or 'bridge'
const puffs = (v, a) => { if (a === 'bridge') return v.mist; const f = (v.pan || v.areas).filter(x => x.state === 'fog'), sky = v.sky || v.clouds, n = sky.length / f.length, i = f.findIndex(x => x.i === a); return sky.slice(i * n, i * n + n); };
export const ringsOf = (ps, by = 0) => ps.map(([x, y, r]) => ring(x, y, r + by)).join('');
export const cloudPath = (v, a, by = 0) => ringsOf(puffs(v, a), by);
export function fogRing(v, a, hop) {
  const wide = n => `stroke-width:calc(${n}px*max(1,var(--k,1)))`; // zoomed out it stays as wide on screen
  const A = a === 'bridge' ? { x: v.mist[4][0], y: v.mist[4][1] } : (v.pan || v.areas)[a], d = cloudPath(v, a), foot = `transform-origin:${A.x}px ${A.y + 45}px`;
  return { art: hop ? `<g class="puff" style="${foot}" stroke="none"><path d="${d}" fill="${INK}"/><path d="${cloudPath(v, a, -2.5)}" fill="${PAPER}"/></g>` : '',
    ring: `${cut('ringcut', `<path d="${d}"/>`)}<g class="ring1${hop ? ' puff' : ''}" style="${foot}" fill="none"><g mask="url(#ringcut)"><path d="${d}" stroke="${INK}" style="${wide(12)}"/><path class="fogline" d="${d}" stroke="${YELLOW}" style="${wide(9)}"/></g></g>` };
}
// Melbourne's sunrise and sunset for a date, in minutes on its own clock (daylight saving from the first Sunday of
// October to the first Sunday of April): the NOAA approximation, close to a minute or two
const LAT = -37.81, LON = 144.96, RAD = Math.PI / 180;
const firstSunday = (y, m) => { const d = new Date(y, m, 1); return 1 + (7 - d.getDay()) % 7; };
export function sunTimes(d = new Date()) {
  const y = d.getFullYear(), m = d.getMonth(), day = d.getDate(), n = Math.round((new Date(y, m, day) - new Date(y, 0, 1)) / 864e5);
  const g = 2 * Math.PI / 365 * n, eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * RAD) / (Math.cos(LAT * RAD) * Math.cos(dec)) - Math.tan(LAT * RAD) * Math.tan(dec)) / RAD;
  const dst = m > 9 || m < 3 || (m === 9 && day >= firstSunday(y, 9)) || (m === 3 && day < firstSunday(y, 3));
  const clock = 600 + (dst ? 60 : 0) - eq + 720 - 4 * LON;
  return { rise: Math.round(clock - 4 * ha), set: Math.round(clock + 4 * ha) };
}
// the town's light by the phone's clock. Each key: [minutes from sunrise or sunset, phase, wash at the top, wash at the bottom, lamps];
// the wash multiplies, so white leaves the day exactly as drawn and every environment keeps its own colours
const NIGHT = ['night', '#5A56BE', '#6C68D2', 1], DAY = ['day', '#FFFFFF', '#FFFFFF', 0];
const sky = ({ rise, set }) => [[0, ...NIGHT], [rise - 30, ...NIGHT], [rise + 30, 'dawn', '#C2D2FF', '#F4C4E4', 0.35], [rise + 120, ...DAY],
  [set - 60, ...DAY], [set, 'sunset', '#EC94CE', '#FFE2B8', 0.75], [set + 60, ...NIGHT], [1440, ...NIGHT]];
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
// the sea in that light, for the strip behind the phone's clock; no darker than black text can be read on (4.5 to 1), which white can be too
export function strip(top) {
  const at = (h, i) => parseInt(h.substr(i, 2), 16), lin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const sea = [1, 3, 5].map(i => at(WATER, i) * at(top, i) / 255), bright = c => 0.2126 * lin(c[0] / 255) + 0.7152 * lin(c[1] / 255) + 0.0722 * lin(c[2] / 255);
  let c = sea, k = 0; while (bright(c) < 0.178) { k += 0.01; c = sea.map(n => n + (255 - n) * k); }
  return '#' + c.map(n => Math.round(n).toString(16).padStart(2, '0')).join('');
}
export const clockMin = (d = new Date()) => d.getHours() * 60 + d.getMinutes();
export function light(min, sun0 = { rise: 360, set: 1110 }) {
  const SKY = sky(sun0);
  let i = 0; while (SKY[i + 1][0] <= min && i < SKY.length - 2) i++;
  const a = SKY[i], b = SKY[i + 1], f = (min - a[0]) / (b[0] - a[0]), t = f * f * (3 - 2 * f);
  return { phase: f < 0.5 ? a[1] : b[1], top: mix(a[2], b[2], t), bottom: mix(a[3], b[3], t), lamps: +(a[4] + (b[4] - a[4]) * t).toFixed(3) };
}
export { AREAS };
