import { hamlet, opsSvg, W, H, INK, PAPER, YELLOW, BLUE, RED, WATER, AREAS, HOME, BNAME, EPICS } from './art.js?v=43';
import { villageState, ISLE } from './village.js?v=43';
import { alive } from './streak.js?v=43';
// Renders the island once per progress state into SVG blob images (cached), so panning and zooming stay smooth.
const GRASS = '#8BCB5E', TREE = '#3D9A50', DIRT = '#E3C084';
// reduced motion: the map's CSS animations (sheep, flowing water) are left out, as an image's own media queries may not see the setting
const still = () => !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ground = v => `<path d="${v.ripple}" stroke="${PAPER}"/><path d="${v.land}" stroke-width="40"/><path d="${v.land}" stroke="${DIRT}" stroke-width="34"/>` +
  `<path d="${v.land}" fill="${GRASS}" stroke="${GRASS}" stroke-width="12"/>${still() ? v.env.replace(/<style>[\s\S]*?<\/style>/g, '') : v.env}<path d="${v.tuft}" stroke="${TREE}"/><path d="${v.flowerY}" fill="${YELLOW}" stroke="none"/>` +
  `<path d="${v.flowerP}" fill="${PAPER}" stroke="none"/><path d="${v.road}" stroke-width="12"/><path d="${v.road}" stroke="${DIRT}" stroke-width="8"/>${v.links}` +
  `<path d="${v.marks}" stroke-dasharray="4 4"/>`;
const paths = opsSvg;
// --clock: the sheep's walk keeps to the time of day, so a redraw finds them where they were
const svg = (inner, box, { w = box[2], h = box[3], sw = 2, water = false } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" style="--clock:-${(Date.now() / 1000 % 86400).toFixed(2)}s" width="${w}" height="${h}" viewBox="${box.join(' ')}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">` +
  (water ? `<rect x="${box[0] - 50}" y="${box[1] - 50}" width="${box[2] + 100}" height="${box[3] + 100}" fill="${WATER}" stroke="none"/>` : '') + inner + '</svg>';
// [x, y, radius]
const FAR = [[52, 1048, 30], [88, 1034, 34], [128, 1050, 30], [74, 1066, 28], [112, 1070, 26]];
const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const farFog = `<path d="${FAR.map(([x, y, r]) => ring(x, y, r + 2.5)).join('')}" fill="${INK}" stroke="none"/><path d="${FAR.map(([x, y, r]) => ring(x, y, r)).join('')}" fill="${PAPER}" stroke="none"/>`;
export const place = v => v.isle ? `left:${v.vb[0]}px;top:${v.vb[1]}px;width:${v.vb[2]}px;height:${v.vb[3]}px` : '';
const blobUrl = s => URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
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
// opts: { fresh: {id: 1}, jump: id, lift: true } for the reward screens; isle: which island (default: the one being built on)
export function scene(state, data, today, opts = {}) {
  const vs = villageState(state, data, today);
  const st = { isle: opts.isle ?? (vs.cur < ISLE ? 0 : 1), done: state.areasDone, open: state.open, lv: vs.b.map(a => a.map(b => b.level)), groups: data.areas, alive: alive(state, today),
    worn: {}, lit: {}, fresh: opts.fresh || {}, jump: opts.jump, lift: !!opts.lift, epics: {}, epicRise: opts.epicRise };
  vs.b.forEach((a, i) => a.forEach((b, k) => { const id = i + '-' + k; if (b.worn) st.worn[id] = b.worn; if (b.lit) st.lit[id] = 1; }));
  vs.b.forEach((a, i) => { if (epicBuilt(state, i)) st.epics[i] = a.some(b => b.worn) ? 'dark' : 'lit'; }); // dark until every building there is mended
  st.sign = {}; vs.b.forEach((a, i) => a.forEach((b, k) => { const bd = badge(b); st.sign[i + '-' + k] = [String(b.mastered), bd.bg, bd.color]; }));
  const key = JSON.stringify(st) + still();
  if (cache.has(key)) return cache.get(key);
  const v = hamlet(st), A = v.areas[v.cur] || v.areas[state.open.findLast(a => v.areas[a])] || v.areas.find(Boolean), lp = v.posts, B = v.vb; // a lamp post at each edge of an open area, unless a fog cloud in front would cover it; the signs keep off the same list
  const turning = Object.values(v.parts).flatMap(p => p.turn ? p.turn.ops : []);
  const map = ops => blobUrl(svg(ground(v) + paths(ops) + `<path d="${POST(lp)}" stroke-width="2.5"/><path d="${HEAD(lp, 3.5)}" fill="${PAPER}"/>` + v.air + (v.isle ? '' : farFog), B, { water: true }));
  const s = {
    v, vs, alive: st.alive, base: map(v.ops),
    still: turning.length ? map(v.ops.filter(o => !turning.includes(o))) : '', // for the town map, whose live layer draws what can turn
    night: blobUrl(svg(glowLayer(v, lp), B)),
    rise: v.rise.length ? blobUrl(svg(paths(v.rise), B)) : '',
    lift: v.lift.length ? blobUrl(svg(`<path d="${v.lift[0].d}" fill="${INK}" stroke="none"/><path d="${v.lift[1].d}" fill="${PAPER}" stroke="none"/>`, B)) : '',
    thumb: blobUrl(svg(ground(v) + paths(v.ops), [A.x - 190, A.y - 175, 380, 314], { w: 92, h: 76, sw: 5, water: true }))
  };
  cache.set(key, s);
  if (cache.size > 4) { const [k, old] = cache.entries().next().value; cache.delete(k); ['base', 'still', 'night', 'rise', 'lift', 'thumb'].forEach(n => old[n] && URL.revokeObjectURL(old[n])); }
  return s;
}
export const epicBuilt = (state, a) => !!(EPICS[a] && state.epics[a] && state.epics[a].won);
export const epicName = (state, a) => epicBuilt(state, a) ? EPICS[a].name : '';
// a group's label: its root ("pend"), or for theme groups (no single root) the groups.json name ("French · the table")
export function groupLabel(data, gid) {
  const g = data.groupById[gid];
  return !g ? gid : /^Themed/.test(g.note) ? g.name : g.name.split(' · ')[0];
}
const within = (as, k, n) => Math.min(Math.max(n, Math.min(...as.map(a => a[k]))), Math.max(...as.map(a => a[k])));
export const clampPan = (areas, x, y) => { const as = areas.filter(Boolean); return [within(as, 'x', x), within(as, 'y', y)]; }; // an island's areas keep their own numbers, so the list has gaps
export const zoomLimit = (z, VW, VH, vb = [0, 0, W, H]) => Math.min(2, Math.max(Math.min(VW / vb[2], VH / vb[3]), z));
// p and q: the gesture's centre at its start and now, in screen px from the view's anchor; the map point under p ends up under q
export const panZoom = (areas, [ax, ay], z0, z1, [px, py], [qx, qy]) => [...clampPan(areas, ax + px / z0 - qx / z1, ay + py / z0 - qy / z1), z1];
export const nearestArea = (areas, x, y) => areas.filter(a => a.state !== 'fog').reduce((b, a) => Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b).i;
export const bname = (data, a, k) => BNAME[data.areas[a][k]] || HOME[AREAS[a].sec];
export function badge(b) {
  const [state, bg, color] = b.worn ? ['Damaged', RED, PAPER] : b.mastered >= b.size ? ['Complete', BLUE, PAPER] : b.level ? ['Growing', INK, YELLOW] : ['Not started', PAPER, INK];
  return { text: b.mastered + '/' + b.size, state, bg, color };
}
// The town map's live layer. The map is an image, so what moves on a tap is drawn again over it: `art` for under the light, `ring` over it.
const shape = o => `<path d="${o.d}"${o.st === 'ln' || o.st === 'lb' ? ' fill="none"' : ''}/>`;
const plain = ops => { let n = 0; return ops.filter(o => o.st === 'clip' ? (n++, false) : o.st === 'end' ? (n--, false) : !n && o.st !== 'raw'); }; // without crack marks and moving parts
function inFront(v, id) { // what stands in front of a building hides it here too
  const P = v.parts[id], t = v.depth[P.at], b = box(P.ops.filter(o => typeof o.d === 'string').map(o => o.d).join(''));
  return v.depth.slice(P.at + 1).filter(d => d.body && Math.abs(d.x - t.x) < 160 && d.y - t.y < 220 && meets(b, box(d.body))).map(d => d.body)
    .concat(v.plots.filter(p => p.sign && p.id !== id && v.parts[p.id] && v.parts[p.id].at > P.at).map(p => p.sign.d)).map(d => `<path d="${d}"/>`).join('');
}
const cut = (id, hide) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-3000" y="-500" width="5000" height="3500"><rect x="-3000" y="-500" width="5000" height="3500" fill="#fff" stroke="none"/><g fill="#000" stroke="#000">${hide}</g></mask>`;
// sel: the picked building (a plot id, or 'e' + area); hop: it was just tapped
export function live(v, sel, hop) {
  const foot = id => { const t = v.depth[v.parts[id].at]; return `transform-origin:${t.x}px ${t.y + 8}px`; }, P = v.parts[sel];
  let art = '', ring = '';
  if (P && hop) art = `${cut('hopcut', inFront(v, sel))}<g mask="url(#hopcut)"><g class="hop" style="${foot(sel)}">${opsSvg(P.turn ? P.ops.filter(o => !P.turn.ops.includes(o)) : P.ops)}</g></g>`;
  Object.keys(v.parts).forEach(id => {
    const { turn, ops } = v.parts[id], go = hop && id === sel; if (!turn) return;
    const over = ops.slice(ops.indexOf(turn.ops[turn.ops.length - 1]) + 2); // drawn after the sails and their hub
    art += `${cut('cut' + id, inFront(v, id) + over.map(shape).join(''))}<g mask="url(#cut${id})"><g${go ? ` class="hop stay" style="${foot(id)}"` : ''}><g${go ? ' class="turn"' : ''} style="transform-origin:${turn.x}px ${turn.y}px">${opsSvg(turn.ops.concat({ st: 'k', d: turn.hub }))}</g></g></g>`;
  });
  if (P) {
    const own = plain(P.ops), sails = P.turn ? P.turn.ops : [], line = ops => ops.map(shape).join('');
    const pair = ops => `<g stroke="${INK}" stroke-width="10">${line(ops)}</g><g stroke="${YELLOW}" stroke-width="7">${line(ops)}</g>`;
    ring = `${cut('ringcut', own.map(shape).join('') + inFront(v, sel))}<g class="ring1${hop ? ' hop stay' : ''}" style="${foot(sel)}" fill="none"><g mask="url(#ringcut)">${sails.length ? `<g${hop ? ' class="late"' : ''}>${pair(sails)}</g>` : ''}${pair(own.filter(o => !sails.includes(o)))}</g></g>`;
  }
  return { art, ring };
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
// the town's light by the phone's clock. Each key: [minutes from sunrise or sunset, phase, wash at the top, wash at the bottom, sun glow, glow strength, lamps, stars];
// the wash multiplies, so white leaves the day exactly as drawn and every environment keeps its own colours
const NIGHT = ['night', '#5A56BE', '#6C68D2', '#000000', 0, 1, 1], DAY = ['day', '#FFFFFF', '#FFFFFF', '#FFFFFF', 0, 0, 0];
const sky = ({ rise, set }) => [[0, ...NIGHT], [rise - 30, ...NIGHT], [rise + 30, 'dawn', '#C2D2FF', '#F4C4E4', '#FFC6DC', 0.4, 0.35, 0.25], [rise + 120, ...DAY],
  [set - 60, ...DAY], [set, 'sunset', '#EC94CE', '#FFE2B8', '#FF9A30', 0.45, 0.75, 0], [set + 60, ...NIGHT], [1440, ...NIGHT]];
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
export const clockMin = (d = new Date()) => d.getHours() * 60 + d.getMinutes();
export function light(min, sun0 = { rise: 360, set: 1110 }) {
  const SKY = sky(sun0), UP = sun0.rise, DOWN = sun0.set + 30; // the sun's arc; the moon has the rest
  let i = 0; while (SKY[i + 1][0] <= min && i < SKY.length - 2) i++;
  const a = SKY[i], b = SKY[i + 1], f = (min - a[0]) / (b[0] - a[0]), t = f * f * (3 - 2 * f), n = k => +(a[k] + (b[k] - a[k]) * t).toFixed(3);
  const sun = min >= UP && min < DOWN, arc = sun ? (min - UP) / (DOWN - UP) : ((min - DOWN + 1440) % 1440) / (1440 - DOWN + UP), alt = +Math.sin(Math.PI * arc).toFixed(3);
  return { phase: f < 0.5 ? a[1] : b[1], top: mix(a[2], b[2], t), bottom: mix(a[3], b[3], t), glow: mix(a[4], b[4], t), ga: n(5), lamps: n(6), stars: n(7),
    body: sun ? 'sun' : 'moon', arc: +arc.toFixed(3), alt, color: sun ? mix(YELLOW, '#FF7A1A', 1 - alt) : PAPER };
}
export { AREAS };
