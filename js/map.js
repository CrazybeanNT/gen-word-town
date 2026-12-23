import { hamlet, opsSvg, W, H, INK, PAPER, YELLOW, WATER, AREAS, KIND, HOME, BNAME } from './art.js';
import { villageState } from './village.js';
import { alive } from './streak.js';
// Renders the island once per progress state into SVG blob images (cached), so panning and zooming stay smooth.
const GRASS = '#8BCB5E', TREE = '#3D9A50', DIRT = '#E3C084';
const ground = v => `<path d="${v.ripple}" stroke="${PAPER}"/><path d="${v.land}" stroke-width="40"/><path d="${v.land}" stroke="${DIRT}" stroke-width="34"/>` +
  `<path d="${v.land}" fill="${GRASS}" stroke="${GRASS}" stroke-width="14"/>${v.env}<path d="${v.tuft}" stroke="${TREE}"/><path d="${v.flowerY}" fill="${YELLOW}" stroke="none"/>` +
  `<path d="${v.flowerP}" fill="${PAPER}" stroke="none"/><path d="${v.road}" stroke-width="12"/><path d="${v.road}" stroke="${DIRT}" stroke-width="8"/>` +
  `<path d="${v.marks}" stroke-dasharray="4 4"/><path d="${v.shadow}" fill="${INK}" fill-opacity="0.16" stroke="none"/>`;
const paths = opsSvg;
const svg = (inner, { vb = `0 0 ${W} ${H}`, w = W, h = H, sw = 2, water = false } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">` +
  (water ? `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="${WATER}" stroke="none"/>` : '') + inner + '</svg>';
const blobUrl = s => URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
// a lamp post at each edge of an open area, unless a fog cloud in front would cover it
function posts(v) {
  const at = {};
  v.areas.forEach(a => [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => { const k = Math.round(a.x + sx * 77.5) + ' ' + Math.round(a.y + sy * 42.5); (at[k] = at[k] || []).push(a); }));
  return Object.entries(at).filter(([, as]) => as.some(a => a.state !== 'fog') && !as.some(f => f.state === 'fog' && as.some(a => a.state !== 'fog' && f.y > a.y)))
    .map(([k]) => k.split(' ').map(Number));
}
const POST = p => p.map(([x, y]) => `M${x} ${y + 4}v-14`).join('');
const HEAD = (p, r) => p.map(([x, y]) => `M${x - r} ${y - 12}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`).join('');
const box = d => { // rough bounds from the M/L points, padded for arcs and the halo
  const b = [1e9, 1e9, -1e9, -1e9];
  d.replace(/[ML](-?[\d.]+)[ ,](-?[\d.]+)/g, (m, x, y) => { x = +x; y = +y; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; return m; });
  return [b[0] - 10, b[1] - 10, b[2] + 10, b[3] + 10];
};
const meets = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const shine = d => `<path d="${d}" fill="${YELLOW}" stroke="none" filter="url(#halo)"/><path d="${d}" fill="${YELLOW}" stroke="none"/>`;
function glowLayer(v, p) {
  const things = v.depth, near = (a, b) => b.body && Math.abs(b.x - a.x) < 160 && b.y - a.y < 220; // only bodies close in front are measured
  let free = v.lamps.replace(/M[-\d.]+ [-\d.]+a2\.5 2\.5 0 1 0 5 0a2\.5 2\.5 0 1 0 -5 0z/g, '') + HEAD(p, 3.5), masks = '', hidden = '';
  things.forEach((t, i) => {
    if (!t.lit) return;
    const lb = box(t.lit); let front = '';
    for (let j = i + 1; j < things.length && things[j].y - t.y < 220; j++) { const f = things[j]; if (near(t, f) && meets(lb, f.b || (f.b = box(f.body)))) front += f.body; }
    if (!front) { free += t.lit; return; }
    masks += `<mask id="m${i}" maskUnits="userSpaceOnUse" x="${lb[0]}" y="${lb[1]}" width="${lb[2] - lb[0]}" height="${lb[3] - lb[1]}"><rect x="${lb[0]}" y="${lb[1]}" width="${lb[2] - lb[0]}" height="${lb[3] - lb[1]}" fill="#fff" stroke="none"/><path d="${front}" fill="#000" stroke="none"/></mask>`;
    hidden += `<g mask="url(#m${i})">${shine(t.lit)}</g>`;
  });
  return `<defs><radialGradient id="pool"><stop offset="0" stop-color="#FFD66B" stop-opacity=".8"/><stop offset="1" stop-color="#FFD66B" stop-opacity="0"/></radialGradient>` +
    `<filter id="halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>${masks}</defs>` +
    p.map(([x, y]) => `<ellipse cx="${x}" cy="${y + 4}" rx="30" ry="15" fill="url(#pool)" stroke="none"/>`).join('') +
    `<path d="${HEAD(p, 7)}" fill="${YELLOW}" stroke="none" filter="url(#halo)"/>` + shine(free) + hidden;
}

const cache = new Map();
// opts: { fresh: {id: 1}, jump: id, lift: true } for the reward screens
export function scene(state, data, today, opts = {}) {
  const vs = villageState(state, data, today);
  const st = { done: state.areasDone, lv: vs.b.map(a => a.map(b => b.level)), groups: data.areas, alive: alive(state, today),
    worn: {}, scaf: {}, gold: {}, lit: {}, fresh: opts.fresh || {}, jump: opts.jump, lift: !!opts.lift };
  vs.b.forEach((a, i) => a.forEach((b, k) => { const id = i + '-' + k; if (b.worn) st.worn[id] = b.worn; if (b.scaf) st.scaf[id] = b.scaf; if (b.gold) st.gold[id] = b.gold; if (b.lit) st.lit[id] = 1; }));
  const key = JSON.stringify(st);
  if (cache.has(key)) return cache.get(key);
  const v = hamlet(st), A = v.areas[v.cur], lp = posts(v);
  const s = {
    v, vs, alive: st.alive,
    base: blobUrl(svg(ground(v) + paths(v.ops) + `<path d="${POST(lp)}" stroke-width="2.5"/><path d="${HEAD(lp, 3.5)}" fill="${PAPER}"/>` + v.air, { water: true })),
    night: blobUrl(svg(glowLayer(v, lp))),
    rise: v.rise.length ? blobUrl(svg(paths(v.rise))) : '',
    lift: v.lift.length ? blobUrl(svg(`<path d="${v.lift[0].d}" fill="${INK}" stroke="none"/><path d="${v.lift[1].d}" fill="${PAPER}" stroke="none"/>`)) : '',
    thumb: blobUrl(svg(ground(v) + paths(v.ops), { vb: `${A.x - 190} ${A.y - 175} 380 314`, w: 92, h: 76, sw: 5, water: true }))
  };
  cache.set(key, s);
  if (cache.size > 4) { const [k, old] = cache.entries().next().value; cache.delete(k); ['base', 'night', 'rise', 'lift', 'thumb'].forEach(n => old[n] && URL.revokeObjectURL(old[n])); }
  return s;
}
export const layers = (s, extra = '') => `<img src="${s.base}" alt="">${extra}`;
// a group's label: its root ("pend"), or for theme groups (no single root) the groups.json name ("French · the table")
export function groupLabel(data, gid) {
  const g = data.groupById[gid];
  return !g ? gid : /^Themed/.test(g.note) ? g.name : g.name.split(' · ')[0];
}
export const bname = (data, a, k) => BNAME[data.areas[a][k]] || KIND[AREAS[a].plots[k].type] || HOME[AREAS[a].sec];
export function areaWords(data, a) { return data.areas[a].reduce((n, g) => n + (data.byGroup[g] || []).length, 0); }
// the town's light by the phone's clock. Each key: [minute, phase, wash at the top, wash at the bottom, sun glow, glow strength, lamps, stars];
// the wash multiplies, so white leaves the day exactly as drawn and every environment keeps its own colours
const SKY = [[0, 'night', '#5A56BE', '#6C68D2', '#000000', 0, 1, 1], [330, 'night', '#5A56BE', '#6C68D2', '#000000', 0, 1, 1],
  [390, 'dawn', '#C2D2FF', '#F4C4E4', '#FFC6DC', 0.4, 0.35, 0.25], [480, 'day', '#FFFFFF', '#FFFFFF', '#FFFFFF', 0, 0, 0],
  [1050, 'day', '#FFFFFF', '#FFFFFF', '#FFFFFF', 0, 0, 0], [1110, 'sunset', '#EC94CE', '#FFB06A', '#FF8A2A', 0.6, 0.75, 0],
  [1170, 'night', '#5A56BE', '#6C68D2', '#000000', 0, 1, 1], [1440, 'night', '#5A56BE', '#6C68D2', '#000000', 0, 1, 1]];
const UP = 360, DOWN = 1140; // the sun's arc; the moon has the rest
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
export const clockMin = (d = new Date()) => d.getHours() * 60 + d.getMinutes();
export function light(min) {
  let i = 0; while (SKY[i + 1][0] <= min && i < SKY.length - 2) i++;
  const a = SKY[i], b = SKY[i + 1], f = (min - a[0]) / (b[0] - a[0]), t = f * f * (3 - 2 * f), n = k => +(a[k] + (b[k] - a[k]) * t).toFixed(3);
  const sun = min >= UP && min < DOWN, arc = sun ? (min - UP) / (DOWN - UP) : ((min - DOWN + 1440) % 1440) / (1440 - DOWN + UP), alt = +Math.sin(Math.PI * arc).toFixed(3);
  return { phase: f < 0.5 ? a[1] : b[1], top: mix(a[2], b[2], t), bottom: mix(a[3], b[3], t), glow: mix(a[4], b[4], t), ga: n(5), lamps: n(6), stars: n(7),
    body: sun ? 'sun' : 'moon', arc: +arc.toFixed(3), alt, color: sun ? mix(YELLOW, '#FF7A1A', 1 - alt) : PAPER };
}
export { AREAS };
