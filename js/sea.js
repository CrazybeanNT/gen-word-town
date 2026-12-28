import { SEA, shapes, SIDES, INK, YELLOW } from './art.js?v=94';
import { C } from './constants.js?v=94';
import { still } from './map.js?v=94';
import { SANDS, onSand, lies } from './beach.js?v=94';
import { play as sound } from './sfx.js?v=94';
export const TIERS = ['common', 'uncommon', 'rare', 'legendary', 'epic1000', 'epic5000', 'epic10000', 'secret'];
export const NAMES = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary', epic1000: 'Mythic', epic5000: 'Fabled', epic10000: 'Impossible', secret: '???' };
// each file here must be in SHELL in sw.js too
const LATE = [() => import('./sea/a.js?v=94'), () => import('./sea/b.js?v=94'), () => import('./sea/c.js?v=94'), () => import('./sea/d.js?v=94'), () => import('./sea/ultra.js?v=94'),
  () => import('./land/a.js?v=94'), () => import('./land/b.js?v=94'), () => import('./land/c.js?v=94'), () => import('./land/d.js?v=94'), () => import('./land/ultra.js?v=94')];
export const things = SEA.slice(); // those with on, 'ground' or 'air', are seen on land, the rest at sea
export const side = land => things.filter(k => !k.on !== land);
let loading;
// a file that does not come is asked for again next time
export const load = () => loading = Promise.all([loading, ...LATE.splice(0).map(f => f().then(m => m.default, () => { LATE.push(f); return []; }))]).then(([, ...got]) => { things.push(...got.flat()); });
const SIZES = [1, 0.8, 0.6, 0.45]; // farther out, so smaller, where there is no room for it whole: a big thing must not keep the sea empty
const SMALL = [...SIZES, 0.35, 0.28]; // a town with all its buildings up has little open ground
let last = '', grid = null, soil = null, look = null, timer, asked = false, due = [], goal = null, out = null, cues = [], again = [], hurry = false, idle = false; // due: drawn and not yet played out, each { id, tries }, kept in the save; goal: placed out of view, with the arrow to it; again: those asked for from the book; hurry: the next wait is short; idle: waiting; out: what is there now

// r: 0 to 1. The top tier whose turn it is, the rarest first, or '' for none
export function top(r, all) { for (const t of TIERS.slice(4).reverse()) if ((r -= all.filter(k => k.tier === t).length / C.SEA.each[t]) < 0) return t; return ''; }
export function roll(r, odds = C.SEA.odds) { let t = 0; r *= odds.reduce((a, b) => a + b); while (t < 3 && (r -= odds[t]) >= 0) t++; return t; }

// a map in cells of S pixels, 0 where it is free. fill: all cells the box a, b, c, d touches, to n or what is there if more; cover: a drawing, column by column from its top to its foot, with room for its outline and what flutters on it
function board(vs, S) {
  const [x0, y0, x1, y1] = vs.reduce((b, { vb }) => [Math.min(b[0], vb[0] - 80), Math.min(b[1], vb[1] - 80), Math.max(b[2], vb[0] + vb[2] + 80), Math.max(b[3], vb[1] + vb[3] + 80)], [1e9, 1e9, -1e9, -1e9]);
  const w = Math.ceil((x1 - x0) / S), h = Math.ceil((y1 - y0) / S), on = new Int16Array(w * h);
  const fill = (a, b, c, d, n = 1) => {
    const i1 = Math.min(w - 1, Math.floor((c - x0) / S)), j1 = Math.min(h - 1, Math.floor((d - y0) / S));
    for (let j = Math.max(0, Math.floor((b - y0) / S)); j <= j1; j++) for (let i = Math.max(0, Math.floor((a - x0) / S)); i <= i1; i++) if (on[j * w + i] < n) on[j * w + i] = n;
  };
  const cover = (d, room, to = fill) => {
    const top = {}, foot = {}, put = (x, y) => { const c = Math.floor(x / S); if (!(top[c] <= y)) top[c] = y; if (!(foot[c] >= y)) foot[c] = y; };
    for (const { p } of shapes(d)) p.forEach(([x, y], i) => { const [a, b] = p[i ? i - 1 : p.length - 1], n = Math.ceil(Math.abs(x - a) / S) || 1; for (let k = 1; k <= n; k++) put(a + (x - a) * k / n, b + (y - b) * k / n); });
    for (const c in top) to(c * S - room, top[c] - room, c * S + S + room, foot[c] + room);
  };
  const round = (x, y, rx, ry, n) => { for (let q = -ry; q <= ry; q += S) { const r = rx * Math.sqrt(1 - (Math.max(0, Math.abs(q) - S) / ry) ** 2); fill(x - r, y + q, x + r, y + q, n); } };
  const line = (p, r, n) => { for (let i = 1; i < p.length; i++) { const [[x, y], [X, Y]] = [p[i - 1], p[i]], m = Math.ceil(Math.hypot(X - x, Y - y) / S) || 1; for (let k = 0; k <= m; k++) { const a = x + (X - x) * k / m, b = y + (Y - y) * k / m; fill(a - r, b - r, a + r, b + r, n); } } };
  return { vs, S, on, w, h, x0, y0, fill, cover, round, line };
}
const kept = (g, halves) => g && halves.every((h, i) => g.vs[i] === h.v);
const PIER = /<clipPath[^>]*><path d="([^"]+)"/g;
// the cells that are not open water: land with its beach, all that stands or lies out past it, the fog, the bridge. Past the grid's edge there is only sea
export function taken(halves) {
  if (kept(grid, halves)) return grid;
  const g = board(halves.map(h => h.v), 8), { fill, cover } = g;
  SANDS.forEach(p => g.line([...p, p[0]], 24, 1)); // as far past a wider beach's edge
  for (const v of g.vs) {
    for (const A of v.areas) if (A) for (let y = -120; y <= 120; y += g.S) { const r = 210 * (1 - Math.abs(y) / 120); fill(A.x - r, A.y + y, A.x + r, A.y + y); } // 25 px past the border, where the beach ends
    for (const [x, y, r] of v.clouds.concat(v.mist)) g.round(x, y, r + 4, r + 4);
    v.depth.forEach(t => t.body && cover(t.body, 14));
    for (const [, d] of v.links.matchAll(PIER)) cover(d, 14);
    for (const [, s] of v.links.matchAll(/type="translate"[^>]* values="([^"]+)"/g)) for (const q of s.split(';')) { const [x, y] = q.split(' ').map(Number); fill(x - 34, y - 54, x + 34, y + 16); } // the ship that calls at a pier, and what drops off its end
  }
  return grid = g;
}
const HARD = 9999;
// foot: 2 where a thing on land can not stand, 1 where it would be in the way; tall: HARD where nothing may be covered
export function ground(halves) {
  if (kept(soil, halves)) return soil;
  const vs = halves.map(h => h.v), foot = board(vs, 2), tall = board(vs, 2), sky = board(vs, 8);
  const never = (...b) => foot.fill(...b, 2);
  foot.on.fill(2); sky.on.fill(1);
  const each = (g, k, f, fog = 0) => { for (const v of vs) for (const A of v.areas) if (A && +(A.state === 'fog') === fog) { const nb = v.beside(A.i); for (let y = A.y - 85 * k; y <= A.y + 85 * k; y += g.S) for (let x = A.x - 155 * k; x <= A.x + 155 * k; x += g.S) { const p = (x - A.x) / 155, q = (y - A.y) / 85; if (Math.abs(p) + Math.abs(q) <= k && f(p, q, nb)) g.on[Math.floor((y - g.y0) / g.S) * g.w + Math.floor((x - g.x0) / g.S)] = fog; } } };
  // the ground of an area ends 1 from its middle, and its beach goes on where there is sea
  each(foot, 1.16, (p, q, nb) => Math.abs(p) + Math.abs(q) <= 1 || Object.keys(SIDES).every(s => (SIDES[s][2] ? q - p : q + p) * SIDES[s][3] <= (nb[s] === 'sea' ? 1.16 : 1)));
  // a wider beach is open where the nearest area is
  const areas = vs.flatMap(v => v.areas.filter(Boolean)), off = (A, x, y) => Math.abs(x - A.x) / 155 + Math.abs(y - A.y) / 85, M = 12;
  for (const p of SANDS) {
    const near = areas.filter(A => Math.abs(A.x - p[0][0]) < 160 && Math.abs(A.y - p[0][1]) < 90), xs = p.map(q => q[0]), ys = p.map(q => q[1]); if (near.every(A => A.state === 'fog')) continue; // those that meet at its corner
    for (let y = Math.min(...ys) - M; y <= Math.max(...ys) + M; y += foot.S) for (let x = Math.min(...xs) - M; x <= Math.max(...xs) + M; x += foot.S)
      if (onSand(x, y, M, [p]) && near.reduce((b, A) => off(A, x, y) < off(b, x, y) ? A : b).state !== 'fog') foot.on[Math.floor((y - foot.y0) / foot.S) * foot.w + Math.floor((x - foot.x0) / foot.S)] = 0;
  }
  each(sky, 1.4, () => true);
  each(sky, 1, () => true, 1);
  for (const v of vs) {
    for (const [x, y, r] of v.clouds.concat(v.mist)) { foot.round(x, y, r + 4, r + 4, 2); tall.round(x, y, r + 4, r + 4, HARD); sky.round(x, y, r + 8, r + 8); }
    v.depth.forEach(t => t.body && foot.cover(t.body, 1, (...b) => { foot.fill(...b, 2); tall.fill(...b, Math.round(t.y)); }));
    for (const p of v.plots) {
      if (!p.n) foot.cover(`M${p.x - 34} ${p.y}L${p.x} ${p.y - 19}L${p.x + 34} ${p.y}L${p.x} ${p.y + 19}z`, 0, never);
      if (p.sign) { const [a, b, c, d] = p.sign.box; foot.fill(a, b, c, d, 2); tall.fill(a - 2, b - 2, c + 2, d + 2, HARD); }
    }
    for (const [a, b, c, d] of lies(v)) { foot.fill(a, b, c, d, 2); tall.fill(a, b, c, d, Math.round(d)); }
    for (const e of v.epics) if (!e.built) { foot.fill(e.x - 11, e.y - 36, e.x + 11, e.y + 8, 2); tall.fill(e.x - 14, e.y - 62, e.x + 14, e.y - 10, HARD); }
    for (const x of v.secrets) if (!x.found) tall.fill(x.x - 14, x.y - 50, x.x + 14, x.y + 4, HARD);
    for (const [x, y] of v.posts) { foot.fill(x - 5, y - 4, x + 5, y + 5, 2); tall.fill(x - 5, y - 17, x + 5, y + 5, Math.round(y + 4)); }
    for (const [, d] of v.links.matchAll(PIER)) foot.cover(d, 2, never);
    const G = v.ground(), seg = n => ([x, y, X, Y, r]) => foot.line([[x, y], [x + X, y + Y]], r + 2, n);
    for (const g of Object.values(G.geo)) { g.wet.forEach(seg(2)); g.yards.forEach(q => foot.round(...q, 2)); g.dry.forEach(seg(1)); }
    G.crates.forEach(([x, y, X, Y]) => foot.line([[x, y], [x + X, y + Y]], 10, 2));
    for (const { at, late } of v.flock) for (let t = 0; t < 320; t += 2) { const [x, y] = at(t - late); foot.fill(x - 8, y - 2, x + 8, y + 2); }
    v.ways.forEach(({ p }) => foot.line(p, 3, 1));
  }
  for (const g of [foot, sky]) { g.free = []; g.on.forEach((n, c) => { if (n < (g === foot ? 2 : 1)) g.free.push(c); }); }
  return soil = { vs, foot, tall, sky };
}
export function clear({ S, on, w, h, x0, y0 }, [a, b, c, d], n = 0) {
  const i1 = Math.min(w - 1, Math.floor((c - x0) / S)), j1 = Math.min(h - 1, Math.floor((d - y0) / S));
  for (let j = Math.max(0, Math.floor((b - y0) / S)); j <= j1; j++) for (let i = Math.max(0, Math.floor((a - x0) / S)); i <= i1; i++) if (on[j * w + i] > n) return false;
  return true;
}
// every place in the box where a thing on land fits whole: one in the air over nothing but open areas, one on the ground with its lowest 8 px (at full size) on open ground and the rest over nothing but what is behind it. road: also in the way
export function places(halves, k, f, [x0, y0, x1, y1], road) {
  const { foot, tall, sky } = ground(halves), air = k.on === 'air', g = air ? sky : foot, [l, u, r, d] = k.box.map(n => n * f), found = [];
  for (const c of g.free) { // its lower left corner is in this cell
    const X = g.x0 + c % g.w * g.S, Y = g.y0 + Math.floor(c / g.w) * g.S, all = [X, Y - d + u, X + r - l, Y]; if (X < x0 || all[1] < y0 || all[2] > x1 || Y > y1) continue;
    if (air ? clear(sky, all) : clear(foot, [X, Y - 8 * f, all[2], Y], road) && clear(tall, all, Y)) found.push([X - l, Y - d]);
  }
  return found;
}
// largest first, off the roads first; only what finds no room so is drawn very small
const fits = fs => [fs.slice(0, 4), fs.slice(4)].flatMap(some => [0, 1].flatMap(road => some.map(f => [f, road])));
// gear: what is worn, from look() in gear.js: the odds of the lower four, the share on land, and pick(things, 0 to 1) within one of those four
export function draw(rnd, { odds, land: share = 0.5, pick } = {}) {
  const land = side(true), all = rnd() < share && land.length ? land : side(false); // land or sea first, one time in two each, and then within that
  const e = top(rnd(), all), any = ks => ks[Math.floor(rnd() * ks.length)]; if (e) return any(all.filter(k => k.tier === e));
  for (let t = roll(rnd(), odds); t >= 0; t--) { const ks = all.filter(k => k.tier === TIERS[t] && k.id !== last && !due.some(q => q.id === k.id)); if (ks.length) return pick ? pick(ks, rnd()) : any(ks); }
  return any(all); // an art file has not come
}
// the secret tier always fits whole in the view: only its drawing can be tapped
const sizes = (k, [x0, y0, x1, y1]) => { const [l, u, r, d] = k.box, f = Math.min(1, (x1 - x0) / (r - l + 4), (y1 - y0) / (d - u + 4)), fs = k.on ? SMALL : SIZES; return k.tier === 'secret' ? fs.map(s => s * f) : fs; };
export function choose({ halves, box: all, upper }, rnd, k) {
  const whole = k.tier === 'secret', box = whole ? upper : all, [x0, y0, x1, y1] = box;
  if (k.on) {
    let hit = null;
    for (const [f, road] of fits(sizes(k, box))) { const at = places(halves, k, f, box, road), [x, y] = at[Math.floor(rnd() * at.length)] || []; if (at.length && !hit) hit = { k, x, y, f }; if (at.length > 20) return { k, x, y, f }; } // not always on the one spot where it fits large
    return hit;
  }
  const G = taken(halves);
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
  const high = k.tier === 'secret', box = high ? upper : whole, cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, all = sizes(k, box);
  for (const fs of k.on ? fits(all) : [all.slice(0, 2), all.slice(2)]) {
    const found = [], G = k.on ? 0 : taken(halves);
    if (k.on) { const [f, road] = fs, [l, u, r, d] = k.box.map(n => n * f); for (const [x, y] of places(halves, k, f, [-1e9, -1e9, 1e9, 1e9], road)) found.push({ k, x, y, f, mid: [x + (l + r) / 2, y + (u + d) / 2], size: [r - l, d - u] }); }
    else for (let i = 0; i < 6000; i++) {
      const f = fs[i % 2], [l, u, r, d] = k.box.map(n => n * f), x = G.x0 + rnd() * G.w * G.S, y = G.y0 + rnd() * G.h * G.S;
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
  const { gear } = now, g = gear && gear.guest && gear.guest(rnd); // one sent for: { k, key, group: turns up by that building, spotted }
  if (g) {
    const at = g.group && now.plot(g.group), [a, b, c, d] = now.box, w = (c - a) / 2, h = (d - b) / 2, box = at && [at[0] - w, at[1] - h, at[0] + w, at[1] + h];
    const n = at ? near({ ...now, box, upper: box }, rnd, g.k) : choose(now, rnd, g.k) || near(now, rnd, g.k);
    if (n) return Object.assign(n, { q: { id: g.k.id, guest: g.key }, spotted: g.spotted }); gear.gone(g.key);
  }
  for (const q of due) {
    const k = !q.done && things.find(k => k.id === q.id), n = k && (choose(now, rnd, k) || (++q.tries > 2 && near(now, rnd, k)));
    if (n) return Object.assign(n, { q });
  }
  const k = draw(rnd, gear), q = { id: k.id, tries: 0 }, n = choose(now, rnd, k); due.push(q); if (gear && gear.drew) gear.drew(); if (!n) q.tries++;
  now.keep(due.map(q => q.id)); return n && Object.assign(n, { q });
}
function played(q, now) { if (q.guest) { if (!q.gone) { q.gone = true; now.gear.gone(q.guest); } return; } const i = due.indexOf(q); if (i >= 0) { due.splice(i, 1); now.keep(due.map(q => q.id)); } }
// one on land may reach a little past its box, so it is cut off that much further out
const reach = ({ on, box: [l, u, r, d] }) => on ? [l - 6, u - 6, r + 6, d + 6] : [l, u, r, d];
const svg = ({ k, x, y, f }, flip, art, [l, u, r, d] = reach(k)) => `<svg class="sea" aria-hidden="true" width="${(r - l) * f}" height="${(d - u) * f}" viewBox="${l} ${u} ${r - l} ${d - u}" style="left:${x + l * f}px;top:${y + u * f}px${flip ? ';transform:scaleX(-1)' : ''}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;
const glow = art => art.replace(/class="lit"([^>]*?) fill="[^"]*"/g, `$1 fill="${YELLOW}" stroke="${YELLOW}" stroke-width="9" stroke-opacity=".35"`);
// goes over the night's shade
export function lights(art) {
  let s = glow(art.replace(/<style>.*?<\/style>/s, '').replace(/<(path|circle|ellipse|rect|line|polygon|polyline)\b(?![^>]*class="lit")[^>]*\/>(?!<\/clipPath>)/g, ''));
  for (let was; was !== s;) { was = s; s = s.replace(/<g\b[^>]*><\/g>/g, ''); }
  return /<(path|circle|ellipse|rect|line|poly)/.test(s.replace(/<clipPath.*?<\/clipPath>/gs, '')) ? s : '';
}
// one on land can be over a lit window, so by night it is drawn over the windows: what is lit as above, what is written <path ...></path> in its own colours, as lights() keeps it, the rest in the colours the night's shade gives it. whole: its shadow too, as in the deep of night this is the only drawing of it
export function dim(art, shade, whole) {
  const at = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * parseInt(shade.substr(i, 2), 16) / 255).toString(16).padStart(2, '0')).join('');
  if (!whole) art = art.replace(/<style>.*?<\/style>/s, '').replace(/<(path|circle|ellipse|rect|line|polygon|polyline)\b[^>]*class="shade"[^>]*\/>/g, '');
  return `<g stroke="${at(INK)}">${art.replace(/<[^>]+>(?:<\/(?:path|circle|ellipse|rect|line|polygon|polyline)>)?/g, tag => / class="lit"/.test(tag) ? glow(tag) : /.<\/\w+>$/.test(tag) ? tag : tag.replace(/(\(?)(#[\da-f]{6})\b/gi, (m, id, h) => id ? m : at(h)))}</g>`;
}
function show(day, night) { const put = (id, s) => { const e = document.getElementById(id); if (e) e.innerHTML = s; }; put('sea', day); put('sealit', night); }
function wait(s) { const [a, b] = C.SEA.pause, { gear } = look(), half = gear && gear.half ? 0.5 : 1; idle = true; timer = setTimeout(play, 1000 * (s || (hurry ? 3 : Math.max(3, half * (a + Math.random() * (b - a)))))); if (!s) hurry = false; }
// the next one comes 3 seconds after this one has gone, or from now
export function soon() { hurry = true; if (idle && look) { clearTimeout(timer); wait(); } }
function play() {
  idle = false;
  if (LATE.length && !asked) { asked = true; const t = timer; load().then(() => { if (t === timer) play(); }); return; } // the map has long been drawn by now
  if (document.getElementById('map').classList.contains('pan')) return wait(1); // not while a finger moves the map
  const now = look(), k = things.find(k => k.id === again[0]);
  const n = k ? choose(now, Math.random, k) || near(now, Math.random, k) : turn(now); if (!n) return wait();
  if (k) { again.shift(); n.spotted = true; }
  goal = n.at ? n : null;
  if (goal && n.k.tier !== 'secret') timer = setTimeout(begin, 60000, n); else begin(n);
  moved();
}
function begin(n) {
  clearTimeout(timer); const now = look(), { k, q } = n; last = k.id; if (q && !C.SEA.each[k.tier]) played(q, now);
  const art = k.draw(), flip = !k.noFlip && Math.random() < 0.5, lit = k.on && now.dark ? dim(art, now.shade, now.deep) : now.dark || k.tier === 'secret' ? lights(art) : '';
  out = n; n.in = k.on && now.deep ? 'sealit' : 'sea'; show(n.in === 'sea' ? svg(n, flip, art) : '', lit && svg(n, flip, lit));
  if (still()) document.querySelectorAll('.sea').forEach(e => { freeze(e, k); e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], k.ms); });
  if (k.map) stage(n, flip, now);
  timer = setTimeout(() => { if (q && !q.guest && (k.tier === 'secret' || C.SEA.each[k.tier] && goal === n)) q.done = true; else if (q) played(q, look()); clean(); wait(); }, k.ms);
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
// what is out within 22 px of a finger on the screen, by where its parts are at this moment, as far as they are inside its drawing and so can be seen: { k, x, y }, or null. on: only one on land right under it
export function under(x, y, on) {
  if (!out || on && !out.k.on) return null;
  const shown = e => { for (; e.id !== out.in; e = e.parentNode) if (getComputedStyle(e).opacity < 0.2) return false; return true; };
  return [...document.querySelectorAll('#' + out.in + ' svg :is(path,circle,ellipse,rect,line,polygon,polyline)')].some(e => {
    if (e.closest('clipPath,defs,mask,.shade')) return false;
    const r = e.getBoundingClientRect(), b = e.ownerSVGElement.getBoundingClientRect(), left = Math.max(r.left, b.left), top = Math.max(r.top, b.top), right = Math.min(r.right, b.right), bottom = Math.min(r.bottom, b.bottom);
    return r.width + r.height > 2 && left <= right && top <= bottom && Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)) <= (on ? 0 : 22) && shown(e);
  }) ? out : null;
}
// its own layers can cover it, so open water, or the open areas, count as well
export const afloat = (x, y) => out && out.k.tier === 'secret' && !out.spotted && !goal && clear(out.k.on ? ground(look().halves).sky : taken(look().halves), [x, y, x, y]) ? out : null;
export function spot(state, hit, today) {
  if (hit.spotted) return false;
  hit.spotted = true; if (hit.q) played(hit.q, look());
  const r = state.sea[hit.k.id];
  if (r) { r.n++; return false; }
  state.sea[hit.k.id] = { n: 1, d: today }; return true;
}
export const picture = (k, [l, u, r, d] = reach(k)) => `<svg aria-hidden="true" width="100%" height="100%" viewBox="${l} ${u} ${r - l} ${d - u}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${k.draw()}</svg>`;
function wake() { clearTimeout(timer); clean(); due = look().kept.map(id => ({ id, tries: 2 })); if (!document.hidden) wait(again.length && 0.8); }
export function replay(id) { again.push(id); }
export function start(now) {
  stop();
  look = now; asked = false; document.addEventListener('visibilitychange', wake); wake();
}
export function stop() { clearTimeout(timer); timer = 0; idle = false; out = goal = null; hush(); document.removeEventListener('visibilitychange', wake); }
