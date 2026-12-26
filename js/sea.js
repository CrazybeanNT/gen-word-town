import { SEA, shapes, INK, YELLOW } from './art.js?v=65';
import { C } from './constants.js?v=65';
import { still } from './map.js?v=65';
// What turns up on the open sea (drawn in art/sea.js): one thing at a time, on water all the way, while the village is open.
const S = 8; // map pixels to a cell
let last = '', grid = null, look = null, timer;

// a tier by its odds
export function roll(rnd) { let r = rnd() * 100, t = 0; while (t < 3 && (r -= C.SEA.odds[t]) >= 0) t++; return t; }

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
// what comes next and where: { k: its kind, x, y } in map pixels, or null when no water in view has room. A tier with nothing that fits gives way to the one below
export function choose({ halves, box: [x0, y0, x1, y1] }, rnd = Math.random) {
  const G = taken(halves);
  for (let t = roll(rnd); t >= 0; t--) {
    const ks = SEA.filter(k => k.tier === t && k.name !== last).map(k => [rnd(), k]).sort((a, b) => a[0] - b[0]);
    for (const [, k] of ks) {
      const [l, u, r, d] = k.box, room = y1 - y0 - (d - u), wide = x1 - x0 - (r - l); if (room < 0) continue;
      for (let i = 0; i < 120; i++) { // all of it in view if that can be, else at least its middle
        const x = Math.round(i < 80 && wide > 0 ? x0 - l + rnd() * wide : x0 + rnd() * (x1 - x0) - (l + r) / 2), y = Math.round(y0 - u + rnd() * room);
        if (clear(G, [x + l, y + u, x + r, y + d])) { last = k.name; return { k, x, y }; }
      }
    }
  }
  return null;
}
const svg = ({ k: { box: [l, u, r, d] }, x, y }, flip, art) => `<svg class="sea" aria-hidden="true" width="${r - l}" height="${d - u}" viewBox="${l} ${u} ${r - l} ${d - u}" style="left:${x + l}px;top:${y + u}px${flip ? ';transform:scaleX(-1)' : ''}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;
// what shines at night, alone, with its glow: it goes over the night's shade, moving along with the rest
const lights = art => art.replace(/<style>.*?<\/style>/s, '').replace(/<(path|circle|ellipse)\b(?![^>]*class="lit")[^>]*\/>(?!<\/clipPath>)/g, '').replace(/class="lit"([^>]*?) fill="[^"]*"/g, `$1 fill="${YELLOW}" stroke="${YELLOW}" stroke-width="9" stroke-opacity=".35"`);
function show(day, night) { const put = (id, s) => { const e = document.getElementById(id); if (e) e.innerHTML = s; }; put('sea', day); put('sealit', night); }
function wait(s) { const [a, b] = C.SEA.pause; timer = setTimeout(play, 1000 * (s || a + Math.random() * (b - a))); }
function play() {
  if (document.getElementById('map').classList.contains('pan')) return wait(1); // not while a finger moves the map
  const n = choose(look()); if (!n) return wait();
  const art = n.k.draw(), flip = Math.random() < 0.5;
  show(svg(n, flip, art), art.includes('class="lit"') ? svg(n, flip, lights(art)) : '');
  timer = setTimeout(() => { show('', ''); wait(); }, n.k.ms);
}
function wake() { clearTimeout(timer); show('', ''); if (!document.hidden) wait(); }
// now: gives the scene's halves and the box in view
export function start(now) {
  stop(); if (still()) return;
  look = now; document.addEventListener('visibilitychange', wake); wake();
}
export function stop() { clearTimeout(timer); document.removeEventListener('visibilitychange', wake); }
