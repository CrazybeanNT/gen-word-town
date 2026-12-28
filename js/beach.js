import { INK, PAPER, RED, BLUE, YELLOW, shapes, inside } from './art.js?v=93';
// The first side's wider beaches. The land's own shore runs 17 px out from its border as a stroke, and these take the same stroke, so sand and outline run on into it with no seam.
const DIRT = '#E3C084', WET = '#CFA36A', WOOD = '#B98A55', PINK = '#F28CB8', EX = 0.877, EY = 0.481; // EX, EY: one px along an area's edge
const r1 = n => Math.round(n * 10) / 10;
// x, y: the inner corner of the coast between two areas; s: -1 on the west coast, 1 on the east. k: how full the bay is
const bay = (x, y, s, k) => { const p = (a, q) => `${r1(x + s * EX * a)} ${r1(y + q * EY * a)}`; return `M${x} ${y}L${p(62, 1)}C${p(62 * k, 1)} ${p(62 * k, -1)} ${p(62, -1)}z`; };
// all along the lower area's edge, d out from it, then into the corner; short of the middle of the upper area's edge, where a jetty or a river can be
function long(x, y, s, d) {
  const p = (a, o) => `${r1(x + s * (EX * a + EY * o))} ${r1(y + EY * a - EX * o)}`;
  return `M${x} ${y}L${p(174, 0)}C${p(140, 0)} ${p(136, d)} ${p(94, d)}L${p(76, d)}C${p(46, d)} ${r1(x + s * 30)} ${r1(y - 16.5)} ${r1(x + s * EX * 62)} ${r1(y - EY * 62)}z`;
}
const BAYS = [[200, 290, -1], [200, 630, -1], [665, 375, 1], [665, 715, 1]], LONG = [[200, 460, -1], [665, 545, 1], [665, 885, 1]];
const made = (k, d) => BAYS.map(b => bay(...b, k)).concat(LONG.map(b => long(...b, d))).join(''), SAND = made(0.5, 34), DRY = made(0.35, 28); // the damp edge is what the drier sand leaves showing
export const SANDS = shapes(SAND).map(s => s.p);
// is this spot on the sand of a beach, or within r of it
export const onSand = (x, y, r, sands = SANDS) => sands.some(p => inside(p, x, y) || p.some(([a, b], i) => {
  const [c, d] = p[(i + 1) % p.length], X = c - a, Y = d - b, t = Math.min(1, Math.max(0, ((x - a) * X + (y - b) * Y) / (X * X + Y * Y || 1)));
  return (a + X * t - x) ** 2 + (b + Y * t - y) ** 2 <= r * r;
}));
const f = (d, c, w = 1.6) => `<path d="${d}" fill="${c}" stroke-width="${w}"/>`, l = (d, w = 1.4, c = INK) => `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
const shell = c => f('M0 3L-5 -1Q-4 -6 0 -6Q4 -6 5 -1z', c, 1.4) + l('M0 2V-5M0 2L-3 -4M0 2L3 -4', 0.8), SHELL = [-6, -7, 6, 4];
const towel = f('M-13 0L3 -8.8L13 -3.3L-3 5.5z', PAPER) + `<path d="M-9 -2.2L1 3.3L5 1.1L-5 -4.4zM-1 -6.6L9 -1.1L6.5 .3L-3.5 -5.2z" fill="${RED}" stroke="none"/>` + l('M-13 0L3 -8.8L13 -3.3L-3 5.5z', 1.6);
const brolly = `<ellipse cx="3" cy="1" rx="13" ry="5.5" fill="${INK}" fill-opacity=".16" stroke="none"/>` + l('M0 0V-22', 2) + f('M-15 -15Q-12 -28 0 -28Q12 -28 15 -15Q10 -18 5 -14.5Q0 -17.5 -5 -14.5Q-10 -18 -15 -15z', PAPER) + f('M-5 -14.5Q-6 -25 0 -28Q6 -25 5 -14.5Q0 -17.5 -5 -14.5z', RED, 1.4);
const ball = f('M-4 -3a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z', YELLOW, 1.4) + l('M-3 -5.5Q0 -3 -1 .8', 1), pail = f('M-4 -6L4 -6L3 1Q0 2.4 -3 1z', BLUE, 1.4) + l('M-4 -6Q0 -12 4 -6', 1.1);
// what lies on the second area's beaches once its fog has lifted: x, y, size, drawing, what it covers
const LIES = [[112, 478, 1, towel, [-14, -10, 14, 6]], [128, 472, 0.95, brolly, [-16, -29, 16, 6]], [92, 484, 1, ball, [-5, -8, 5, 2]], [152, 456, 0.9, pail, [-5, -12, 5, 3]], [158, 631, 0.8, shell(PINK), SHELL], [169, 623, 0.7, shell(PAPER), SHELL]];
const STEPS = [[74, 512], [79, 507], [84, 502], [90, 498], [96, 494], [101, 489]].map(([x, y], i) => `M${x + (i % 2 ? 1.6 : -1.6)} ${y + (i % 2 ? 1.4 : -1.4)}l1.8 -1`).join('');
const GRAINS = [[78, 505], [97, 480], [139, 463], [88, 512], [126, 475]].map(([x, y]) => `M${x} ${y}h.01`).join('');
const SMALL = l(GRAINS, 2.2, WET) + l(STEPS, 2, WOOD) + LIES.map(([x, y, k, art]) => `<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`).join('');
const open = v => !v.isle && !!v.areas[1] && v.areas[1].state !== 'fog';
export const lies = v => open(v) ? LIES.map(([x, y, k, , b]) => b.map((n, i) => (i % 2 ? y : x) + n * k)) : [];
const coat = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${w}"/>`;
// edge goes under the land's sand, sand over it, small over the road
export const beach = v => v.isle ? { edge: '', sand: '', small: '' } : { edge: coat(SAND, INK, 40) + coat(SAND, WET, 34), sand: coat(DRY, DIRT, 34), small: open(v) ? SMALL : '' };
