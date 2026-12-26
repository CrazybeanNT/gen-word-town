import { SEA, shapes, INK, YELLOW } from './art.js?v=80';
import { C } from './constants.js?v=80';
import { still } from './map.js?v=80';
import { play as sound } from './sfx.js?v=80';
export const TIERS = ['common', 'uncommon', 'rare', 'legendary', 'epic1000', 'epic5000', 'epic10000', 'secret'];
export const NAMES = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary', epic1000: 'Mythic', epic5000: 'Fabled', epic10000: 'Impossible', secret: '???' };
// each file here must be in SHELL in sw.js too
const LATE = [() => import('./sea/a.js?v=80'), () => import('./sea/b.js?v=80'), () => import('./sea/c.js?v=80'), () => import('./sea/d.js?v=80'), () => import('./sea/ultra.js?v=80')];
export const things = SEA.slice();
let loading;
// a file that does not come is asked for again next time
export const load = () => loading = Promise.all([loading, ...LATE.splice(0).map(f => f().then(m => m.default, () => { LATE.push(f); return []; }))]).then(([, ...got]) => { things.push(...got.flat()); });
const S = 8; // map pixels to a cell
const SIZES = [1, 0.8, 0.6, 0.45]; // farther out, so smaller, where there is no room for it whole: a big thing must not keep the sea empty
let last = '', grid = null, look = null, timer, asked = false, due = [], goal = null, out = null, cues = [], again = ''; // due: drawn and not yet played out, each { id, tries }, kept in the save; goal: placed out of view, with the arrow to it; again: one asked for from the book; out: what is on the water now

// r: 0 to 1. The top tier whose turn it is, the rarest first, or '' for none
export function top(r, all = things) { for (const t of TIERS.slice(4).reverse()) if ((r -= all.filter(k => k.tier === t).length / C.SEA.each[t]) < 0) return t; return ''; }
export function roll(r) { let t = 0; r *= C.SEA.odds.reduce((a, b) => a + b); while (t < 3 && (r -= C.SEA.odds[t]) >= 0) t++; return t; }

// the cells that are not open water: land with its beach, all that stands or lies out past it, the fog, the bridge. Past the grid's edge there is only sea
export function taken(halves) {
  const vs = halves.map(h => h.v);
  if (grid && grid.vs.every((v, i) => v === vs[i])) return grid;
  const [x0, y0, x1, y1] = vs.reduce((b, { vb }) => [Math.min(b[0], vb[0] - 80), Math.min(b[1], vb[1] - 80), Math.max(b[2], vb[0] + vb[2] + 80), Math.max(b[3], vb[1] + vb[3] + 80)], [1e9, 1e9, -1e9, -1e9]);
  const w = Math.ceil((x1 - x0) / S), h = Math.ceil((y1 - y0) / S), on = new Uint8Array(w * h);
  const fill = (a, b, c, d) => { // all cells the box a, b, c, d touches
    const i1 = Math.min(w - 1, Math.floor((c - x0) / S)), j1 = Math.min(h - 1, Math.floor((d - y0) / S));
    for (let j = Math.max(0, Math.floor((b - y0) / S)); j <= j1; j++) for (let i = Math.max(0, Math.floor((a - x0) / S)); i <= i1; i++) on[j * w + i] = 1;
  };
  const cover = d => { // a drawing, column by column from its top to its foot, with room for its outline and what flutters on it
    const top = {}, foot = {}, put = (x, y) => { const c = Math.floor(x / S); if (!(top[c] <= y)) top[c] = y; if (!(foot[c] >= y)) foot[c] = y; };
    for (const { p } of shapes(d)) p.forEach(([x, y], i) => { const [a, b] = p[i ? i - 1 : p.length - 1], n = Math.ceil(Math.abs(x - a) / S) || 1; for (let k = 1; k <= n; k++) put(a + (x - a) * k / n, b + (y - b) * k / n); });
    for (const c in top) fill(c * S - 14, top[c] - 14, c * S + S + 14, foot[c] + 14);
  };
  for (const v of vs) {
    for (const A of v.areas) if (A) for (let y = -120; y <= 120; y += S) { const r = 210 * (1 - Math.abs(y) / 120); fill(A.x - r, A.y + y, A.x + r, A.y + y); } // 25 px past the border, where the beach ends
    for (const [x, y, r] of v.clouds.concat(v.mist)) for (let q = -r - 4; q <= r + 4; q += S) { const n = Math.sqrt((r + 4) ** 2 - q * q); fill(x - n, y + q, x + n, y + q); }
    v.depth.forEach(t => t.body && cover(t.body));
    for (const [, d] of v.links.matchAll(/<clipPath[^>]*><path d="([^"]+)"/g)) cover(d); // piers
    for (const [, s] of v.links.matchAll(/type="translate"[^>]* values="([^"]+)"/g)) for (const q of s.split(';')) { const [x, y] = q.split(' ').map(Number); fill(x - 34, y - 54, x + 34, y + 16); } // the ship that calls at a pier, and what drops off its end
  }
  return grid = { vs, on, w, h, x0, y0 };
}
export function clear({ on, w, h, x0, y0 }, [a, b, c, d]) {
  const i1 = Math.min(w - 1, Math.floor((c - x0) / S)), j1 = Math.min(h - 1, Math.floor((d - y0) / S));
  for (let j = Math.max(0, Math.floor((b - y0) / S)); j <= j1; j++) for (let i = Math.max(0, Math.floor((a - x0) / S)); i <= i1; i++) if (on[j * w + i]) return false;
  return true;
}
function draw(rnd) {
  const e = top(rnd()), any = ks => ks[Math.floor(rnd() * ks.length)]; if (e) return any(things.filter(k => k.tier === e));
  for (let t = roll(rnd()); t >= 0; t--) { const ks = things.filter(k => k.tier === TIERS[t] && k.id !== last && !due.some(q => q.id === k.id)); if (ks.length) return any(ks); }
}
// the secret tier always fits whole in the view: only its drawing can be tapped
const sizes = (k, [x0, y0, x1, y1]) => { const [l, u, r, d] = k.box, f = Math.min(1, (x1 - x0) / (r - l + 4), (y1 - y0) / (d - u + 4)); return k.tier === 'secret' ? SIZES.map(s => s * f) : SIZES; };
export function choose({ halves, box: all, upper }, rnd, k) {
  const whole = k.tier === 'secret', box = whole ? upper : all, G = taken(halves), [x0, y0, x1, y1] = box;
  for (const f of whole ? sizes(k, box).slice(0, 2) : SIZES) {
    const [l, u, r, d] = k.box.map(n => n * f), wide = x1 - x0 - (r - l), high = y1 - y0 - (d - u);
    const within = (from, len, part) => from - part + rnd() * (len + 2 * part), half = [(r - l) / 2, (d - u) / 2];
    for (let i = wide < 0 || high < 0 ? 100 : 0; i < 300; i++) { // all of it in view if that can be, else its middle, else a good part
      const s = i < 200 ? 0 : 0.2, all = i < 100 || whole;
      const x = all ? x0 - l + rnd() * wide : within(x0, x1 - x0, s * half[0]) - half[0] - l, y = all ? y0 - u + rnd() * high : within(y0, y1 - y0, s * half[1]) - half[1] - u;
      if (clear(G, [x + l, y + u, x + r, y + d])) return { k, x, y, f };
    }
  }
  return null;
}
export function near({ halves, box: whole, upper, go }, rnd, k) {
  const high = k.tier === 'secret', box = high ? upper : whole, G = taken(halves), cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, all = sizes(k, box);
  for (const fs of [all.slice(0, 2), all.slice(2)]) {
    const found = [];
    for (let i = 0; i < 6000; i++) {
      const f = fs[i % 2], [l, u, r, d] = k.box.map(n => n * f), x = G.x0 + rnd() * G.w * S, y = G.y0 + rnd() * G.h * S;
      if (clear(G, [x + l, y + u, x + r, y + d])) found.push({ k, x, y, f, mid: [x + (l + r) / 2, y + (u + d) / 2], size: [r - l, d - u] });
    }
    found.sort((a, b) => Math.hypot(a.mid[0] - cx, a.mid[1] - cy) - Math.hypot(b.mid[0] - cx, b.mid[1] - cy));
    for (const n of found) { const to = go(...n.mid, high); if (inView(n, to.box)) return Object.assign(n, { at: to.at }); }
  }
  return null;
}
const inView = ({ mid, size }, b) => [0, 1].every(i => { const h = Math.min(size[i], b[i + 2] - b[i]) / 2 - 1; return mid[i] - h >= b[i] && mid[i] + h <= b[i + 2]; });
// every draw is played, once, or the odds would bend: what finds no room lets others play, and the third time goes on the nearest water
export function turn(now, rnd = Math.random) {
  for (const q of due) {
    const k = !q.done && things.find(k => k.id === q.id), n = k && (choose(now, rnd, k) || (++q.tries > 2 && near(now, rnd, k)));
    if (n) return Object.assign(n, { q });
  }
  const k = draw(rnd), q = { id: k.id, tries: 0 }, n = choose(now, rnd, k); due.push(q); if (!n) q.tries++;
  now.keep(due.map(q => q.id)); return n && Object.assign(n, { q });
}
function played(q, now) { const i = due.indexOf(q); if (i >= 0) { due.splice(i, 1); now.keep(due.map(q => q.id)); } }
const svg = ({ k: { box: [l, u, r, d] }, x, y, f }, flip, art) => `<svg class="sea" aria-hidden="true" width="${(r - l) * f}" height="${(d - u) * f}" viewBox="${l} ${u} ${r - l} ${d - u}" style="left:${x + l * f}px;top:${y + u * f}px${flip ? ';transform:scaleX(-1)' : ''}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;
// goes over the night's shade
export function lights(art) {
  let s = art.replace(/<style>.*?<\/style>/s, '').replace(/<(path|circle|ellipse|rect|line|polygon|polyline)\b(?![^>]*class="lit")[^>]*\/>(?!<\/clipPath>)/g, '').replace(/class="lit"([^>]*?) fill="[^"]*"/g, `$1 fill="${YELLOW}" stroke="${YELLOW}" stroke-width="9" stroke-opacity=".35"`);
  for (let was; was !== s;) { was = s; s = s.replace(/<g\b[^>]*><\/g>/g, ''); }
  return /<(path|circle|ellipse|rect|line|poly)/.test(s.replace(/<clipPath.*?<\/clipPath>/gs, '')) ? s : '';
}
function show(day, night) { const put = (id, s) => { const e = document.getElementById(id); if (e) e.innerHTML = s; }; put('sea', day); put('sealit', night); }
function wait(s) { const [a, b] = C.SEA.pause; timer = setTimeout(play, 1000 * (s || a + Math.random() * (b - a))); }
function play() {
  if (LATE.length && !asked) { asked = true; const t = timer; load().then(() => { if (t === timer) play(); }); return; } // the map has long been drawn by now
  if (document.getElementById('map').classList.contains('pan')) return wait(1); // not while a finger moves the map
  const now = look(), k = things.find(k => k.id === again);
  const n = k ? choose(now, Math.random, k) || near(now, Math.random, k) : turn(now); if (!n) return wait();
  if (k) { again = ''; n.spotted = true; }
  goal = n.at ? n : null;
  if (goal && n.k.tier !== 'secret') timer = setTimeout(begin, 60000, n); else begin(n);
  moved();
}
function begin(n) {
  clearTimeout(timer); const now = look(), { k, q } = n; last = k.id; if (q && !C.SEA.each[k.tier]) played(q, now);
  const art = k.draw(), flip = !k.noFlip && Math.random() < 0.5, lit = now.dark || k.tier === 'secret' ? lights(art) : '';
  out = n; show(svg(n, flip, art), lit && svg(n, flip, lit));
  if (still()) document.querySelectorAll('.sea').forEach(e => { freeze(e, k); e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], k.ms); });
  if (k.map) stage(n, flip, now);
  timer = setTimeout(() => { if (q && (k.tier === 'secret' || C.SEA.each[k.tier] && goal === n)) q.done = true; else if (q) played(q, look()); clean(); wait(); }, k.ms);
}
export function moved() {
  const now = goal && look(), top = goal && goal.k.tier === 'secret', b = goal && (top ? now.upper : now.box);
  if (goal) { const n = goal, [x, y] = n.mid; if (top ? inView(n, b) : x > b[0] && x < b[2] && y > b[1] && y < b[3]) { goal = null; if (out !== n) begin(n); } }
  const e = document.getElementById('point'); if (!e) return;
  e.hidden = !goal; if (!goal) return;
  const { px } = now, [l, t] = px(b[0], b[1]), [r, d] = px(b[2], b[3]), [x, y] = px(...goal.mid), X = Math.min(r - 34, Math.max(l + 34, x)), Y = Math.min(d - 34, Math.max(t + 34, y));
  e.style.left = X - 22 + 'px'; e.style.top = Y - 22 + 'px'; e.style.setProperty('--a', Math.atan2(y - Y, x - X) + 'rad');
}
export const aimed = () => goal && [...goal.mid, goal.k.tier === 'secret'];
function clean() { out = goal = null; moved(); show('', ''); hush(); document.querySelectorAll('.stage').forEach(e => e.remove()); document.getElementById('map').classList.remove('secret'); }
function hush() { cues.forEach(clearTimeout); cues = []; }
// a thing with a map field has the whole map play along: its layers go under the land, over the light and over it all, its css reacts to #map.secret
function stage({ k, x, y, f }, flip, { halves, words }) {
  const map = document.getElementById('map'), world = document.getElementById('world');
  const { css, low, tint, high, sky } = k[still() ? 'calm' : 'map']({ x, y, scale: f, flip, areas: halves.flatMap(h => h.v.areas).filter(a => a && a.state !== 'fog').map(a => ({ x: a.x, y: a.y })), words: words() });
  const put = (after, html, cls) => { if (!html) return; const e = document.createElement('div'); e.className = 'stage ' + cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; after.after(e); return e; };
  put(document.getElementById('waves'), low, 'fixed'); put(map.querySelector('.wash'), tint, 'fixed'); put(map.lastElementChild, sky, 'fixed');
  const e = put(world, high, 'world'); if (e) e.style.transform = world.style.transform;
  const s = document.createElement('style'); s.className = 'stage'; s.textContent = css; map.append(s); map.classList.add('secret');
  cues = (k.cues || []).map(([at, name]) => setTimeout(sound, at * 1000, name));
}
export const pose = k => k.still ? k.still * 1000 : k.ms * 0.4;
export function freeze(el, k) { if (el.getAnimations) for (const a of el.getAnimations({ subtree: true })) { a.pause(); a.currentTime = pose(k); } }
// what is on the water within 22 px of a finger on the screen, by where its parts are at this moment: { k, x, y }, or null
export function under(x, y) {
  if (!out) return null;
  const shown = e => { for (; e.id !== 'sea'; e = e.parentNode) if (getComputedStyle(e).opacity < 0.2) return false; return true; };
  return [...document.querySelectorAll('#sea svg :is(path,circle,ellipse,rect,line,polygon,polyline)')].some(e => {
    if (e.closest('clipPath,defs,mask')) return false;
    const r = e.getBoundingClientRect(); return r.width + r.height > 2 && Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) <= 22 && shown(e);
  }) ? out : null;
}
// its own layers can cover it, so open water counts as well
export const afloat = (x, y) => out && out.k.tier === 'secret' && !out.spotted && !goal && clear(taken(look().halves), [x, y, x, y]) ? out : null;
export function spot(state, hit, today) {
  if (hit.spotted) return false;
  hit.spotted = true; if (hit.q) played(hit.q, look());
  const r = state.sea[hit.k.id];
  if (r) { r.n++; return false; }
  state.sea[hit.k.id] = { n: 1, d: today }; return true;
}
export const picture = k => `<svg aria-hidden="true" width="100%" height="100%" viewBox="${k.box[0]} ${k.box[1]} ${k.box[2] - k.box[0]} ${k.box[3] - k.box[1]}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${k.draw()}</svg>`;
function wake() { clearTimeout(timer); clean(); due = look().kept.map(id => ({ id, tries: 2 })); if (!document.hidden) wait(again && 0.8); }
export function replay(id) { again = id; }
export function start(now) {
  stop();
  look = now; asked = false; document.addEventListener('visibilitychange', wake); wake();
}
export function stop() { clearTimeout(timer); timer = 0; out = goal = null; hush(); document.removeEventListener('visibilitychange', wake); }
