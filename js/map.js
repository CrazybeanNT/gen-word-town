import { hamlet, opsSvg, W, H, INK, PAPER, YELLOW, WATER, AREAS, KIND, HOME, BNAME } from './art.js';
import { villageState } from './village.js';
import { alive } from './streak.js';
import { C } from './constants.js';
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

const cache = new Map();
// opts: { fresh: {id: 1}, jump: id, lift: true } for the reward screens
export function scene(state, data, today, opts = {}) {
  const vs = villageState(state, data, today);
  const st = { done: state.areasDone, lv: vs.b.map(a => a.map(b => b.level)), groups: data.areas, alive: alive(state, today),
    worn: {}, scaf: {}, gold: {}, lit: {}, fresh: opts.fresh || {}, jump: opts.jump, lift: !!opts.lift };
  vs.b.forEach((a, i) => a.forEach((b, k) => { const id = i + '-' + k; if (b.worn) st.worn[id] = b.worn; if (b.scaf) st.scaf[id] = b.scaf; if (b.gold) st.gold[id] = b.gold; if (b.lit) st.lit[id] = 1; }));
  const key = JSON.stringify(st);
  if (cache.has(key)) return cache.get(key);
  const v = hamlet(st), A = v.areas[v.cur];
  const s = {
    v, vs, alive: st.alive,
    base: blobUrl(svg(ground(v) + paths(v.ops) + v.air, { water: true })),
    night: blobUrl(svg(`<path d="M-50 -50h${W + 100}v${H + 100}h-${W + 100}z" fill="${INK}" fill-opacity="0.55" stroke="none"/><path d="${v.lit}${v.lamps}" fill="${YELLOW}" stroke="none"/>`)),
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
export const isNight = () => { const h = new Date().getHours(); return h >= C.NIGHT_HOUR || h < 5; };
export { AREAS };
