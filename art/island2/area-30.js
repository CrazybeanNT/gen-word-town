var STONE = '#B9B4AE', ROCK = '#8E8A98', ICE = '#7FE0F0';
function rev(a) { var r = [], i; for (i = a.length - 2; i >= 0; i -= 2) r.push(a[i], a[i + 1]); return r; }
function gem(g, x, y, s, col) { add(g, col, pg(g, [x - 5 * s, y - 6 * s, x - 2.5 * s, y - 10 * s, x + 2.5 * s, y - 10 * s, x + 5 * s, y - 6 * s, x, y])); add(g, 'ln', pl(g, [x - 5 * s, y - 6 * s, x + 5 * s, y - 6 * s]) + pl(g, [x - 2 * s, y - 6 * s, x, y, x + 2 * s, y - 6 * s])); }
function crystal(g, x, y, s, col) { add(g, col, pg(g, [x - 2.5 * s, y, x - 3 * s, y - 8 * s, x, y - 13 * s, x + 3 * s, y - 8 * s, x + 2.5 * s, y])); add(g, 'sh', pg(g, [x, y - 13 * s, x + 3 * s, y - 8 * s, x + 2.5 * s, y, x, y])); }
function beam(g, x0, y0, x1, y1, w, col) { add(g, col, pg(g, [x0 - w, y0, x0 + w, y0, x1 + w, y1, x1 - w, y1])); }

def('fort', 'martello tower', grow([1.15, 1.15, 1.1, 1.08], function (g, T, R, lit) {
  var r = [17, 18, 18, 19][T - 1], r2 = r - 4, h = [18, 22, 25, 27][T - 1], f = r * K, d = '', i, n = 14;
  function teethAt(from, to) { for (i = from; i < to; i++) { var a = (i + 0.5) * 2 * Math.PI / n, x = (r2 + 0.5) * Math.cos(a), y = (r2 + 0.5) * K * Math.sin(a) - h - 3, w = 1.1 + 1.5 * Math.abs(Math.sin(a)); add(g, STONE, pg(g, [x - w, y + 0.5, x + w, y + 0.5, x + w, y - 4.5, x - w, y - 4.5])); kind(g, 'w'); } } // the gapped wall round the gun floor
  function gun(x, y, s) { // a big gun on its wheel, run out over the wall
    at(g, x, y, s, function (g) { add(g, MUTED, pg(g, [-4, -6.5, 11, -11, 11.5, -6.5, -3, -1])); add(g, MUTED, pg(g, [10, -11.8, 13, -12.6, 13.6, -5.8, 10.6, -5.2])); disc(g, DIRT, 0, -1.5, 3.4); disc(g, 'k', 0, -1.5, 0.8); });
  }
  if (T > 2) { g.q = 1; add(g, WATER, el(g, 0, 1, r + 7, (r + 7) * K)); add(g, GRASS, el(g, 0, 0.5, r + 2.5, (r + 2.5) * K)); g.q = 0; } // the moat round it
  cyl(g, 0, 0, r, r2, h, STONE);
  if (T > 1) { band(g, 0, -h * 0.72, r - 2.9, r - 3.3, 2.5, R); }
  add(g, 'k', P(g, ['M', -3.4, f - 0.5, 'L', -3.4, f - 8, 'Q', 0, f - 13, 3.4, f - 8, 'L', 3.4, f - 0.5, 'z']));
  [-9.5, 9.5].forEach(function (x) { i = pg(g, [x - 1.2, 1, x + 1.2, 1, x + 1.2, -6, x - 1.2, -6]); add(g, 'k', i); if (lit) g.lit += i; }); // slits, too narrow to climb in by
  if (T > 2) { g.q = 2; add(g, DIRT, pg(g, [-3.5, f - 0.5, 3.5, f - 0.5, 4.5, f + 7 * K + 2, -4.5, f + 7 * K + 2])); g.q = 0; }
  cyl(g, 0, -h, r2 + 1.5, r2 + 1.5, 3, STONE); add(g, ROCK, el(g, 0, -h - 3, r2 + 1.5, (r2 + 1.5) * K)); kind(g, 't');
  teethAt(n / 2, n);
  g.q = 2;
  if (T > 1) { i = [0, 26, 28, 38][T - 1]; ln(g, [-4, -h - (T > 3 ? 12 : 7), -4, -h - i]); mv(g, 'wave', -4, -h - i, function () { add(g, RED, pg(g, [-4, -h - i, -17, -h - i + 4.5, -4, -h - i + 9])); }); } // the flag they never took
  if (T > 3) { g.q = 0; cyl(g, 0, -h - 1, 7.5, 7, 9, STONE); add(g, ROCK, el(g, 0, -h - 10, 7, 7 * K)); kind(g, 't'); g.q = 2; } // the gun is raised on a turret of its own
  mv(g, 'boom', 0, 0, function () { gun(-1, -h - (T > 3 ? 9 : 2), 1.7); }, { far: [-4, 2], shot: [21, -h - (T > 3 ? 9 : 2) - 16, 24, 14, 10, 2] });
  g.q = 0; teethAt(0, n / 2);
  if (T > 3) { g.q = 1; add(g, MUTED, el(g, -31, 13, 3, 3) + el(g, -25, 15.5, 3, 3) + el(g, -28, 10, 3, 3)); g.q = 0; }
}));

def('val', 'treasure house', grow([1.3, 1.35, 1.4, 1.4], function (g, T, R, lit) {
  var au = [13, 14, 15, 16][T - 1], av = 9, h = [11, 12, 13, 14][T - 1], rh = 8, open = T > 3 ? 10 : T > 2 ? 6 : 0, c = cor(0, 0, au, av), n = 8, i, lid = '#A8622E';
  function arc(dx) { var a = [], t, s; for (i = 0; i <= n; i++) { t = i / n; s = t * 2 * av; a.push(c.Fx + s + dx, c.Fy - s * K + dx * K - h - rh * Math.sin(Math.PI * t) - open * (1 - t)); } return a; } // the lid's curve, hinged along the back
  function strap(d) { add(g, MUTED, lq(g, c, d - 1.5, d + 1.5, 0, h)); return d; }
  if (T > 1) { box(g, 0, 0, au + 2.5, av + 2.5, 2, STONE); top(g, 0, 0, au + 2.5, av + 2.5, 2, STONE); lift(g, -2); }
  if (T > 3) { g.q = 2; [-au - av - 3, au + av + 3].forEach(function (x) { ln(g, [x, 3, x, -16, x + (x < 0 ? 4 : -4), -16]); lantern(g, x + (x < 0 ? 4 : -4), -16, lit); }); g.q = 0; }
  box(g, 0, 0, au, av, h, DIRT); var ds = [strap(3), strap(2 * au - 3)]; wr(g, [0, 0, au, av], 0.5, 0, 6, 8.5);
  add(g, YELLOW, lq(g, c, au - 3, au + 3, h - 7, h - 1)); add(g, 'k', el(g, c.Lx + au, c.Ly + au * K - h + 4, 1.1, 1.6));
  if (T > 1) { add(g, MUTED, lq(g, c, au - 1.5, au + 1.5, 0, h - 7)); wl(g, [0, 0, au, av], 0.28, 3, 3.5, 4, lit); wl(g, [0, 0, au, av], 0.72, 3, 3.5, 4, lit); }
  if (open) { // the gold shows under the raised lid
    add(g, 'k', pg(g, [c.Lx, c.Ly - h, c.Fx, c.Fy - h, c.Rx, c.Ry - h, c.Fx, c.Fy - h - open, c.Lx, c.Ly - h - open]));
    var coins = ''; for (i = 0; i < 5; i++) coins += el(g, c.Lx + (i + 0.6) * 2 * au / 5.2, c.Ly + (i + 0.6) * 2 * au / 5.2 * K - h - 2 - (i % 2) * 1.5, 3.3, 3);
    add(g, YELLOW, coins); if (lit) g.lit += coins;
    if (T > 3) { disc(g, RED, c.Lx + au - 4, c.Ly + (au - 4) * K - h - 6, 2.2); disc(g, ICE, c.Lx + au + 5, c.Ly + (au + 5) * K - h - 6.5, 2.2); }
  }
  var f = arc(0);
  mv(g, 'bob', 0, 0, function () { add(g, lid, pg(g, arc(-2 * au).concat(rev(f)))); kind(g, 'r');
  ds.concat(T > 1 ? [au] : []).forEach(function (d) { add(g, MUTED, pg(g, arc(d - 1.5 - 2 * au).concat(rev(arc(d + 1.5 - 2 * au))))); });
  add(g, lid, pg(g, f)); add(g, 'sh', pg(g, f)); }, { far: [0, open ? -4 : -2] });
  if (T > 1) lift(g, 2);
}));

def('dur', 'diamond mine', grow([1.25, 1.3, 1.35, 1.35], function (g, T, R, lit) {
  if (T > 2) { // the headframe stands behind the rock
    var hy = T > 3 ? -56 : -48; g.q = 2;
    beam(g, 3, -16, 12, hy, 1.4, DIRT); beam(g, 22, -6, 14, hy, 1.4, DIRT); add(g, 'ln', pl(g, [6, -26, 19, -22]) + pl(g, [9, -38, 16, -36]) + pl(g, [9, hy, -4, -20]));
    add(g, DIRT, el(g, 12, hy, 6, 6)); add(g, PAPER, el(g, 12, hy, 3.6, 3.6)); add(g, 'k', el(g, 12, hy, 1.2, 1.2)); g.q = 0;
  }
  if (T > 3) { crystal(g, -19, -6, 1.3, ICE); crystal(g, 19, -4, 1.1, '#B79BE8'); }
  add(g, ROCK, pg(g, [-24, 8, -20, -8, -10, -20, 3, -24, 15, -15, 23, 6, 12, 11, -12, 11])); kind(g, 'w'); add(g, 'sh', pg(g, [3, -24, 15, -15, 23, 6, 12, 11, 8, -6]));
  var m = pg(g, [-7, 11, -7, -6, 5, -6, 5, 11]); add(g, 'k', m); if (lit) g.lit += pg(g, [-3, 4, 1, 4, 1, -1, -3, -1]);
  add(g, DIRT, pg(g, [-10, 11, -7, 11, -7, -7, -10, -7]) + pg(g, [5, 11, 8, 11, 8, -7, 5, -7]) + pg(g, [-12, -7, 10, -7, 10, -10.5, -12, -10.5]));
  mv(g, 'beat', -1, T > 1 ? -23 : -22, function () { gem(g, -1, T > 1 ? -15 : -14, T > 2 ? 1.45 : 1.25, ICE); }); g.q = 2; star(g, PAPER, 7, -30, 3.6, 1.2, 4); g.q = 0;
  if (T > 1) {
    add(g, 'ln', pl(g, [-4, 11, -20, 20]) + pl(g, [2, 11, -14, 20]) + pl(g, [-9, 13, -3, 13]) + pl(g, [-15, 16.5, -9, 16.5]));
    mv(g, 'drift', 0, 0, function () { box(g, -11, 14, 4, 3, 4, MUTED); top(g, -11, 14, 4, 3, 4, 'k'); add(g, ICE, pg(g, [-14, 10, -11, 6, -8, 10])); }, { far: [-5, 2.8] });
  }
  if (T > 2) { crystal(g, 15, 10, 0.8, ICE); crystal(g, 19, 11, 0.55, PAPER); }
  if (T > 3) { crystal(g, -20, 10, 0.7, '#B79BE8'); gem(g, 11, -18, 0.7, '#B79BE8'); }
}));

def('vinc', 'triumphal arch', grow([1.5, 1.5, 1.35, 1.35], function (g, T, R, lit) {
  var au = [12, 13, 19, 20][T - 1], av = 5, h = [23, 26, 27, 29][T - 1], ah = [6, 7, 7, 8][T - 1], c = cor(0, 0, au, av), w = 5.5, y, x;
  if (T > 3) { box(g, 0, 0, au + 3, av + 3, 2, STONE); top(g, 0, 0, au + 3, av + 3, 2, STONE); lift(g, -2); }
  box(g, 0, 0, au, av, h, PAPER);
  archL(g, c, au - w, au + w, h - 11);
  if (T > 2) { archL(g, c, 2.5, 8.5, h * 0.36); archL(g, c, 2 * au - 8.5, 2 * au - 2.5, h * 0.36); add(g, STONE, lq(g, c, 2.5, 8.5, h * 0.66, h - 3) + lq(g, c, 2 * au - 8.5, 2 * au - 2.5, h * 0.66, h - 3)); }
  if (T > 1) { [au - w - 2.6, au + w + 0.6].forEach(function (d) { add(g, STONE, lq(g, c, d, d + 2, 0, h - 2) + lq(g, c, d - 0.8, d + 2.8, h - 2, h)); }); add(g, R, lq(g, c, au - 1.5, au + 1.5, h - 5.5, h - 1.5)); }
  if (T > 3) add(g, 'ln', pl(g, [c.Lx + 4, c.Ly + 4 * K - h * 0.8, c.Lx + 7, c.Ly + 7 * K - h * 0.8]) + pl(g, [c.Lx + 2 * au - 7, c.Ly + (2 * au - 7) * K - h * 0.8, c.Lx + 2 * au - 4, c.Ly + (2 * au - 4) * K - h * 0.8]));
  box(g, 0, -h, au + 1.5, av + 1.5, 2, STONE); top(g, 0, -h, au + 1.5, av + 1.5, 2, STONE);
  y = -h - 2; box(g, 0, y, au - 1, av - 1, ah, PAPER); top(g, 0, y, au - 1, av - 1, ah, T > 1 ? STONE : PAPER);
  x = -av + 1; y += (av - 1) * K - ah / 2; mv(g, 'beat', x, y, function () { add(g, TREE, el(g, x, y, 3.6, 3.6)); add(g, PAPER, el(g, x, y, 1.5, 1.5)); });
  if (T > 1) add(g, RED, pg(g, [x - 1.5, y + 3, x + 1.5, y + 3, x + 3, y + 7, x, y + 5, x - 3, y + 7]));
  if (T > 3) {
    var BZ = '#6FA58C', t = -h - 2 - ah; g.q = 2;
    [[-9, 1], [-5, 4]].forEach(function (p) { var hx = p[0], hy = t + p[1]; add(g, 'ln', pl(g, [hx - 3, hy - 5, hx - 4, hy]) + pl(g, [hx + 3, hy - 5, hx + 2, hy])); add(g, BZ, el(g, hx, hy - 7, 5, 3) + pg(g, [hx - 5, hy - 7, hx - 8, hy - 14, hx - 4.5, hy - 13, hx - 2, hy - 8]) + el(g, hx - 8, hy - 14, 2.6, 1.8)); });
    add(g, BZ, el(g, 6, t - 1, 4, 4)); add(g, 'k', el(g, 6, t - 1, 1.2, 1.2)); add(g, BZ, pg(g, [2, t - 4, 11, t - 4, 11, t - 9, 4, t - 9])); ln(g, [2, t - 6, -2, t - 5]);
    add(g, BZ, el(g, 7.5, t - 12, 2.6, 4) + el(g, 7.5, t - 18, 2.3, 2.3)); ln(g, [9, t - 13, 13, t - 21]);
    g.q = 0;
  }
  if (T > 3) lift(g, 2);
}));

def('stru', 'beaver lodge', grow([1.25, 1.3, 1.3, 1.3], function (g, T, R, lit) {
  var BR = '#9A6B3F', DK = '#6E4526', rx = [15, 17, 14, 15][T - 1], ry = [14, 16, 15, 16][T - 1], L = [20, 22, 26, 27][T - 1], pr = [20, 23, 26, 27][T - 1], i, s;
  function mound(x, y, rx, ry) {
    g.q = 2; add(g, 'ln', pl(g, [x - 2, y - ry + 2, x - 6, y - ry - 5]) + pl(g, [x + 1, y - ry + 2, x + 3, y - ry - 6]) + pl(g, [x + 4, y - ry + 3, x + 9, y - ry - 2])); g.q = 0;
    add(g, BR, half(g, x, y, rx, ry, 1)); kind(g, 'r');
    s = ''; [[-0.7, -0.2, -0.4, -0.5], [-0.25, -0.35, 0.15, -0.6], [0.3, -0.2, 0.7, -0.4], [-0.4, -0.72, -0.05, -0.9], [0.2, -0.82, 0.5, -0.62], [-0.8, -0.05, -0.5, -0.12]].forEach(function (q) { s += pl(g, [x + q[0] * rx, y + q[1] * ry, x + q[2] * rx, y + q[3] * ry]); }); add(g, 'ln', s);
  }
  function keep(x, y, r, h) { cyl(g, x, y, r, r - 1, h, BR); add(g, 'ln', pl(g, [x - r + 2, y - h * 0.3, x - 1, y - h * 0.45]) + pl(g, [x, y - h * 0.7, x + r - 2, y - h * 0.55])); cone(g, x, y, r + 1.5, h - 1, 9, DK); }
  g.q = 1; var ph = pr * 0.46; add(g, WATER, P(g, ['M', -pr, 7, 'Q', -pr, 7 - ph, 0, 7 - ph, 'Q', pr, 7 - ph, pr, 7, 'Q', pr, 7 + ph, 0, 7 + ph, 'Q', -pr, 7 + ph, -pr, 7, 'z'])); add(g, 'p', pl(g, [10, 2, 17, 2]) + pl(g, [-18, 5, -13, 5])); g.q = 0;
  if (T > 2) { keep(-13, -2, 6, 20); keep(14, -3, 5.5, T > 3 ? 30 : 24); }
  if (T === 2) mound(-15, 2, 8, 9);
  mound(0, 5, rx, ry);
  if (T > 3) keep(0, -9, 6, 18);
  add(g, 'k', half(g, 1, 5, 4, 6.5, 1)); { var w = el(g, -7, -4, 2.2, 2.2) + (T > 2 ? el(g, 8, -3, 2.2, 2.2) : ''); add(g, 'k', w); if (lit) g.lit += w; }
  var x0 = -L + 2, y0 = 8, x1 = x0 + L, y1 = y0 + L * K * 0.75;
  add(g, DK, pg(g, [x0, y0 - 5, x1, y1 - 5, x1, y1, x0, y0])); kind(g, 'w');
  s = ''; for (i = 1; i < L / 4; i++) s += pl(g, [x0 + i * 4, y0 + i * 4 * K * 0.75 - 6.5, x0 + i * 4, y0 + i * 4 * K * 0.75]); add(g, 'ln', s);
  add(g, BR, el(g, x0, y0 - 2.5, 2.2, 2.8) + el(g, x1, y1 - 2.5, 2.2, 2.8));
  if (T > 3) { // the sluice lets the pond through the dam
    var mx = (x0 + x1) / 2, my = (y0 + y1) / 2; g.q = 1; add(g, WATER, pg(g, [mx - 3, my - 1, mx + 3, my + 1, mx + 1, my + 9, mx - 7, my + 7])); g.q = 0;
    add(g, BR, pg(g, [mx - 5, my + 1, mx - 3, my + 1, mx - 3, my - 13, mx - 5, my - 13]) + pg(g, [mx + 3, my + 3, mx + 5, my + 3, mx + 5, my - 11, mx + 3, my - 11]) + pg(g, [mx - 6, my - 13, mx + 6, my - 10.5, mx + 6, my - 13.5, mx - 6, my - 16])); add(g, MUTED, pg(g, [mx - 3, my - 9, mx + 3, my - 7.5, mx + 3, my - 2.5, mx - 3, my - 4]));
  }
  g.q = 1; mv(g, 'swing', 7, 16.5, function () { add(g, '#4A3020', pg(g, [6, 15.5, 0, 17, 1, 19.5, 7, 17.5])); }, { a: 24 }); add(g, DK, el(g, 11, 14, 5, 3.6) + el(g, 16, 11.5, 2.7, 2.5)); add(g, 'k', el(g, 17, 11, 0.7, 0.7)); g.q = 0;
}));

ENV.P.cragheather = function (g) { add(g, '#5E7A4A', pg(g, [-7, 1, -4, -5, 0, 0, 4, -6, 7, 1])); add(g, '#C27AD0', el(g, -4, -6, 2.2, 2.6) + el(g, 4, -7, 2.2, 2.6) + el(g, 0, -3, 2, 2.2)); };
ENV.P.cragblocks = function (g) { box(g, 0, 0, 7, 4.5, 4, STONE); top(g, 0, 0, 7, 4.5, 4, STONE); box(g, 1, -4, 4, 3.5, 4, '#CFCAC2'); top(g, 1, -4, 4, 3.5, 4, '#CFCAC2'); };
ENV.P.cragring = function (g) { add(g, ROCK, pg(g, [-9, 2, -6, -8, 4, -10, 10, -3, 8, 2])); add(g, 'sh', pg(g, [4, -10, 10, -3, 8, 2, 2, 2])); add(g, 'ln', el(g, -1, -1, 2.8, 3.4)); };
env('crag', { ground: '#6F6B7C', speck: '#5D596A', shape: '+', arms: ['v-', 'v+'], only: ['u-', 'u+'],
  layers: [[INK, 32], [STONE, 28], ['#8E8A98', 28, ' stroke-dasharray="1.5 12" stroke-linecap="butt"'], ['#CFCAC2', 10]],
  foot: { col: STONE, edge: 1, joints: '#8E8A98' },
  props: [[0.3, 0.42, 'cragheather'], [-1.12, -0.3, 'bigrock'], [-0.8, 0.36, 'cragheather'], [0.3, -1.0, 'bird'], [-0.3, 1.0, 'cragring'], [1.14, -0.3, 'cragblocks'], [-0.34, 0.4, 'bird']] });

epic(30, 'The Great Buttress', 'Strong, hard and worth its weight, it holds up the crag it conquered', EK.AT_R, function (g, c, dark, id) {
  g.s *= 0.76; // small enough to leave the neighbour behind it in view
  var n = 8, i, st = [-52, -46], w;
  add(g, c(ROCK), pg(g, [6, 8, 14, -40, 10, -84, 20, -120, 38, -130, 54, -110, 58, -60, 66, 4, 40, 13])); add(g, 'sh', pg(g, [38, -130, 54, -110, 58, -60, 66, 4, 40, 13, 44, -60]));
  add(g, 'ln', pl(g, [14, -40, 30, -44]) + pl(g, [10, -84, 28, -80]) + pl(g, [34, -20, 50, -24]));
  add(g, c('#C27AD0'), el(g, 20, -45, 4, 2.6) + el(g, 50, -64, 4.5, 2.8) + el(g, 16, -88, 3.5, 2.4));
  crystal(g, 30, -6, 1.2, c(ICE)); crystal(g, 37, -4, 0.8, c('#B79BE8'));
  EK.flicker(g, dark, id + 'g', 2.4, 1, function (h) { EK.star(h, c(PAPER), 31, -24, 4.5, 1.4, 4); });
  box(g, -44, 8, 10, 8, 52, c(STONE)); w = lq(g, cor(-44, 8, 10, 8), 7.5, 12.5, 26, 36); add(g, 'k', w); EK.light(g, dark, w); add(g, 'k', lq(g, cor(-44, 8, 10, 8), 6.5, 13.5, 0, 12));
  top(g, -44, 8, 10, 8, 52, c(STONE)); teeth(g, -44, 8, 10, 8, 52, c(STONE));
  add(g, c(PAPER), P(g, ['M', -34, -34, 'Q', -6, -44, 13, -78, 'L', 18, -114, 'L', -52, -46, 'z']));
  add(g, 'sh', P(g, ['M', -34, -34, 'Q', -6, -44, 13, -78, 'L', 15, -92, 'Q', -8, -54, -40, -40, 'z']));
  for (i = 0; i < n; i++) st.push(-52 + (i + 1) * 70 / n, -46 - i * 68 / n, -52 + (i + 1) * 70 / n, -46 - (i + 1) * 68 / n);
  add(g, c(STONE), pg(g, st));
  add(g, c(TREE), el(g, -8, -62, 5, 5)); add(g, c(PAPER), el(g, -8, -62, 2.2, 2.2));
  EK.folk(g, c, BLUE, -20, -76, 0.5); EK.folk(g, c, RED, 4, -100, 0.5);
  add(g, c(DIRT), el(g, -18, 12, 4, 4) + el(g, -10, 13, 4, 4) + el(g, -14, 6, 4, 4)); add(g, 'ln', el(g, -18, 12, 1.5, 1.5) + el(g, -10, 13, 1.5, 1.5) + el(g, -14, 6, 1.5, 1.5));
  beam(g, 40, -128, 40, -150, 1.6, c(DIRT)); add(g, c(DIRT), pg(g, [42, -147, 43, -150, 14, -143, 14, -141])); ln(g, [40, -150, 52, -128]);
  EK.sway(g, dark, id + 'c', 3.2, 6, function (h) { ln(h, [16, -142, 16, -126]); add(h, c('#A8622E'), pg(h, [10, -126, 22, -126, 22, -117, 10, -117])); add(h, c(YELLOW), pg(h, [14.5, -124, 17.5, -124, 17.5, -120, 14.5, -120])); });
  EK.bob(g, dark, id + 'd', 2.8, -4, 1, function (h) { add(h, c(PAPER), el(h, -30, -104, 4, 2.4) + pg(h, [-31, -105, -28, -112, -26, -105]) + el(h, -58, -84, 4, 2.4) + pg(h, [-59, -85, -56, -92, -54, -85])); });
});
