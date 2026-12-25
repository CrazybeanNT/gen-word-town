// Area 23: the mind at work: feeling, believing, reckoning, remembering, warning.
function uv(u, v) { return [u + v, (u - v) * K]; }
function slab(g, x, y, a, b, h, col, tc) { box(g, x, y, a, b, h, col); top(g, x, y, a, b, h, tc || col); }
function bowRoof(g, cx, cy, au, av, h, rh, col, cap) {
  var c = cor(cx, cy - h, au, av), mx = (c.Fx + c.Rx) / 2, my = (c.Fy + c.Ry) / 2, tt = Math.min(0.9, (1 + av * K / rh) / 2), a = [c.Lx, c.Ly, c.Fx, c.Fy], b = [], t, p;
  function q(t) { var u = 1 - t; return [u * u * c.Fx + 2 * u * t * mx + t * t * c.Rx, u * u * c.Fy + 2 * u * t * (my - 2 * rh) + t * t * c.Ry]; }
  for (t = 1; t <= 4; t++) { p = q(tt * t / 4); a.push(p[0], p[1]); b.unshift(p[0] - 2 * au, p[1] - 2 * au * K); }
  add(g, col, pg(g, a.concat(b))); kind(g, 'r');
  add(g, cap, P(g, ['M', c.Fx, c.Fy, 'Q', mx, my - 2 * rh, c.Rx, c.Ry, 'z'])); kind(g, 'w');
}
function cog(g, x, y, r, n, ph, col) { var a = [], i; for (i = 0; i < 4 * n; i++) { var rr = i % 4 < 2 ? r : r * 0.72, t = (i / (4 * n) + ph / n) * 2 * Math.PI; a.push(x + rr * Math.cos(t), y + rr * Math.sin(t)); } add(g, col, pg(g, a)); add(g, 'k', el(g, x, y, r * 0.25, r * 0.25)); }

def('sent', 'sentry box', grow([1.15, 1.08, 1, 0.96], function (g, T, R, lit) {
  function sentry(x, y, h, col) {
    var a = 5.5, c = cor(x, y, a, a), s = rq(g, c, 1.2, 4, 0, h) + rq(g, c, 7, 9.8, 0, h);
    box(g, x, y, a, a, h, PAPER); add(g, R, s); add(g, R, lq(g, c, 0, 1.7, 0, h) + lq(g, c, 9.3, 11, 0, h));
    archL(g, c, 2.6, 8.4, h - 10);
    g.q = 1; at(g, c.Lx + 5.5, c.Ly + 5.5 * K + 0.5, 0.82, function (g) { person(g, col); }); g.q = 0;
    hip(g, x, y, a, a, h, 10, R, 1.8); g.q = 2; disc(g, YELLOW, x, y - h - 10.5, 1.7);
    ln(g, [c.Lx + 1, c.Ly + 4, c.Lx - 4, c.Ly - h - 3]); add(g, MUTED, pg(g, [c.Lx - 6, c.Ly - h - 2, c.Lx - 2.4, c.Ly - h - 2.6, c.Lx - 4.8, c.Ly - h - 9])); g.q = 0;
  }
  var x0 = T > 1 ? -14 : 0, y0 = T > 1 ? 3 : 3, bx = x0 + 9, by = y0 + 6, L = 26, i;
  if (T > 3) { // the watch platform stands behind, above both boxes
    var c = cor(8, -14, 6, 6);
    add(g, 'ln', pl(g, [c.Bx, c.By, c.Bx, c.By - 26]) + pl(g, [c.Lx - 2, c.Ly, c.Lx, c.Ly - 26]) + pl(g, [c.Rx + 2, c.Ry, c.Rx, c.Ry - 26]) + pl(g, [c.Fx, c.Fy + 1, c.Fx, c.Fy - 26]));
    slab(g, 8, -40, 8, 8, 2.5, DIRT); lift(g, -28.5);
    shelter(g, 8, -14, 7.5, 7.5, 11, R);
    lantern(g, 8 - 13, -14 - 11, lit); lift(g, 28.5);
  }
  if (T > 2) sentry(x0 + L + 4, y0 - L * K - 3, 21, RED);
  sentry(x0, y0, T > 1 ? 23 : 24, BLUE);
  if (T > 1) { // the barrier across the way
    g.q = 2; slab(g, bx, by, 1.8, 1.8, 9, MUTED);
    mv(g, 'pour', bx, by - 10.8, function () { for (i = 0; i < 4; i++) add(g, i % 2 ? PAPER : R, pg(g, [bx + L * i / 4, by - 9 - L * K * i / 4, bx + L * (i + 1) / 4, by - 9 - L * K * (i + 1) / 4, bx + L * (i + 1) / 4, by - 12.6 - L * K * (i + 1) / 4, bx + L * i / 4, by - 12.6 - L * K * i / 4])); }, { a: -32 });
    ln(g, [bx + L - 1, by - L * K + 1, bx + L - 1, by - L * K - 8]); g.q = 0;
  }
}));

def('cred', 'fortune-teller\'s wagon', grow([1.05, 1.1, 1.1, 1.1], function (g, T, R, lit) {
  var au = 12, av = 6.5, z = 5, h = 11, rh = 8, y = 2 - z, b = [0, y, au, av], c = cor(0, y, au, av), mx = c.Lx + au, my = c.Ly + au * K, ex = (c.Fx + c.Rx) / 2, ey = (c.Fy + c.Ry) / 2, d, p;
  function wheel(d0, r) { var x = c.Lx + d0 - 1.5, yy = c.Ly + d0 * K + z - r + 2; add(g, YELLOW, el(g, x, yy, r * 0.82, r)); add(g, R, el(g, x, yy, r * 0.42, r * 0.52)); add(g, 'k', el(g, x, yy, 1.1, 1.3)); }
  g.q = 2; ln(g, [c.Lx + 1, c.Ly + z - 3, c.Lx - 10, c.Ly + z + 2]); g.q = 0;
  box(g, 0, y, au, av, h, TREE);
  add(g, YELLOW, lq(g, c, 0, 2 * au, 0, 1.8)); if (T > 1) add(g, YELLOW, lq(g, c, 0, 2 * au, h - 1.8, h) + rq(g, c, 0, 2 * av, h - 1.8, h));
  wl(g, b, 0.5, 3.6, 8, 6, lit);
  d = el(g, mx, my - 6.2, 2.4, 2.4); mv(g, 'beat', mx, my - 6.2, function () { add(g, '#BFE0FF', d); }); add(g, 'k', pg(g, [mx - 2.2, my - 3.4, mx + 2.2, my - 3.4 + 0.5, mx + 2.6, my - 2.4, mx - 2.6, my - 2.9])); if (lit) g.lit += d;
  if (T > 2) { g.q = 2; star(g, YELLOW, c.Lx + 4, c.Ly + 4 * K - 6, 2.8, 1.2, 5); star(g, YELLOW, c.Fx - 4, c.Fy - 4 * K - 6, 2.8, 1.2, 5); g.q = 0; }
  wr(g, b, 0.5, 0, 5, 9);
  bowRoof(g, 0, y, au, av, h, rh, R, T > 1 ? YELLOW : PAPER);
  if (T > 1) { g.q = 2; ln(g, [-5, y - h - rh - 1, -5, y - h - rh - 8]); smoke(g, -7, y - h - rh - 12); g.q = 0; }
  if (T > 1) { p = [ex + 3, ey + z + 3 * K]; slab(g, p[0], p[1] - 1, 2.4, 3.2, 3.4, DIRT); slab(g, p[0] + 4, p[1] - 1 + 4 * K, 2.4, 3.2, 1.6, DIRT); }
  wheel(5.5, T > 2 ? 6 : 5.4); wheel(2 * au - 4.5, T > 2 ? 6 : 5.4);
  if (T > 2) { // star banners strung from the roof to a pole
    g.q = 2; var px = c.Rx + 9, py = c.Ry + z + 2, tx = au - 2, ty = y + (au - 2) * K - h - rh + 1;
    ln(g, [px, py, px, py - 30]); ln(g, [tx, ty, px, py - 30]);
    [0.25, 0.5, 0.75].forEach(function (f, i) { var x = tx + (px - tx) * f, yy = ty + (py - 30 - ty) * f; add(g, [BLUE, YELLOW, BLUE][i], pg(g, [x - 2.6, yy - 0.6, x + 2.6, yy + 0.6, x, yy + 6.5])); });
    add(g, YELLOW, P(g, ['M', px, py - 39, 'Q', px + 8, py - 34.5, px, py - 30, 'Q', px + 3.4, py - 34.5, px, py - 39, 'z'])); g.q = 0;
  }
  if (T > 3) { g.q = 2; p = [0, y - h - rh + 1]; add(g, MUTED, pg(g, [p[0] - 2.4, p[1], p[0] + 2.4, p[1], p[0] + 1.6, p[1] - 3, p[0] - 1.6, p[1] - 3])); d = el(g, p[0], p[1] - 6.4, 3.6, 3.6); mv(g, 'blink', 0, 0, function () { add(g, YELLOW, d); g.lit += d; g.on = (g.on || '') + d; }); g.q = 0; }
}));

def('put', 'abacus hall', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var au = [12, 13, 15, 15][T - 1], av = 3, n = T + 2, gap = 7.5, h = n * gap + 5, W = '#8A5A3C', COL = [RED, BLUE, YELLOW, TREE], i, j, p;
  function on(d, z) { return [d - au, (d - au) * K - z]; }
  function post(d) { var q = on(d, 3); add(g, W, pg(g, [q[0] - 1.8, q[1], q[0] + 1.8, q[1], q[0] + 1.8, q[1] - h, q[0] - 1.8, q[1] - h])); kind(g, 'w'); }
  slab(g, 0, 0, au + 2, av + 2.5, 3, DIRT);
  post(1.5);
  if (T > 2) { p = on(au, 0); g.q = 2; ln(g, [p[0], p[1] - 3, p[0], p[1] - h - 3]); g.q = 0; }
  g.q = 2;
  for (i = n - 1; i >= 0; i--) { // each rod's beads are pushed to its two ends, a different sum on every rod
    var z = 3 + 5.5 + i * gap, a = on(2, z), e = on(2 * au - 2, z), k = 1 + (i * 2 + 1) % 4, s = '', m = T > 2 ? 5 : 4;
    ln(g, [a[0], a[1], e[0], e[1]]);
    for (j = 0; j < m; j++) { p = on(j < k ? 5 + j * 3.8 : 2 * au - 5 - (m - 1 - j) * 3.8, z); s += el(g, p[0], p[1], 2, 3.1); }
    mv(g, 'drift', 0, 0, function () { add(g, COL[i % 4], s); }, { far: [3.5, 3.5 * K] });
  }
  g.q = 0;
  post(2 * au - 1.5);
  slab(g, 0, -3 - h, au, av, 3, W);
  if (T > 1) { g.q = 2; disc(g, YELLOW, on(1.5, 0)[0], on(1.5, 0)[1] - h - 8.5, 2.2); disc(g, YELLOW, on(2 * au - 1.5, 0)[0], on(2 * au - 1.5, 0)[1] - h - 8.5, 2.2); g.q = 0; }
  if (T > 3) gable(g, 0, -3, au, av + 2, h + 3, 7, R, W, 2);
  if (T > 1) { g.q = 1; at(g, -au - 9, 4, 0.9, function (g) { person(g, BLUE); }); g.q = 2; ln(g, [-au - 6.5, -3, -au + 1, -9]); g.q = 0; }
}));

def('memor', 'elephant house', grow([1.1, 1.1, 1.08, 1.02], function (g, T, R, lit) {
  var E = '#B9B4AE', D = '#8F8AA3', au = 11, av = 8, h = 22, cx = -6, cy = -2, c = cor(cx, cy, au, av), hu = au + 4.5, hx = cx + hu, hy = cy + hu * K, hz = 7, hh = 15, hc = cor(hx, hy - hz, 6, 5.5), mx = (hc.Fx + hc.Rx) / 2, my = (hc.Fy + hc.Ry) / 2 - 5, d;
  g.q = 2; mv(g, 'swing', c.Lx, c.Ly - h + 4, function () { ln(g, [c.Lx, c.Ly - h + 4, c.Lx - 4, c.Ly - h + 13]); }, { a: 24 }); g.q = 0;
  box(g, cx, cy, au, av, h, E);
  d = archL(g, c, 5, 2 * au - 6, 7); if (lit) g.lit += d; // the door is the gap between its legs
  add(g, 'k', rq(g, c, 4.5, 2 * av - 4.5, 0, 7));
  top(g, cx, cy, au, av, h, E);
  if (T > 1) { add(g, R, lq(g, c, 6, 2 * au - 6, h - 7, h)); add(g, R, pg(g, [c.Lx + 6, c.Ly + 6 * K - h, c.Lx + 2 * au - 6, c.Ly + (2 * au - 6) * K - h, c.Lx + 2 * au - 6 + 2 * av, c.Ly + (2 * au - 6 - 2 * av) * K - h, c.Lx + 6 + 2 * av, c.Ly + (6 - 2 * av) * K - h])); kind(g, 't'); add(g, YELLOW, lq(g, c, 6, 2 * au - 6, h - 8.6, h - 7)); }
  if (T > 2) { // the howdah on its back
    slab(g, cx, cy - h, 6.5, 5.5, 3.5, YELLOW); lift(g, -h - 3.5); shelter(g, cx, cy, 6.5, 5.5, 9, R); lift(g, h + 3.5);
  }
  box(g, hx, hy - hz, 6, 5.5, hh, E); top(g, hx, hy - hz, 6, 5.5, hh, E);
  add(g, D, el(g, hc.Lx + 2, hc.Ly + 2 * K - hh * 0.5, 5.6, 8.5)); add(g, 'k', el(g, hc.Lx + 10, hc.Ly + 10 * K - hh * 0.62, 1.3, 1.5));
  if (T > 3) { // the trunk is raised and plays a fountain
    add(g, E, P(g, ['M', mx - 3.5, my + 3, 'L', mx + 4, my + 1, 'Q', mx + 12, my - 1, mx + 12, my - 19, 'L', mx + 7.5, my - 19, 'Q', mx + 7.5, my - 6, mx - 3.5, my - 4, 'z'])); kind(g, 'w');
    g.q = 1; add(g, WATER, el(g, mx + 17, my + 18, 9, 4.5)); g.q = 2;
    add(g, 'ln', P(g, ['M', mx + 9.7, my - 21, 'Q', mx + 12, my - 34, mx + 17, my + 14]) + P(g, ['M', mx + 9.7, my - 21, 'Q', mx + 20, my - 30, mx + 22, my + 15]));
    mv(g, 'spray', mx + 9.7, my - 20, function () { add(g, WATER, el(g, mx + 9.7, my - 23, 2.4, 3) + el(g, mx + 15, my - 26, 1.8, 2.2)); }); g.q = 0;
  } else { mv(g, 'swing', mx, my - 5, function () { add(g, E, P(g, ['M', mx - 3.5, my - 5, 'L', mx + 3.5, my - 7, 'Q', mx + 5, my + 8, mx + 10, my + 11, 'L', mx + 7, my + 14.5, 'Q', mx - 2, my + 11, mx - 3.5, my - 5, 'z'])); }, { a: 14 }); kind(g, 'w'); }
  add(g, PAPER, P(g, ['M', mx - 6.5, my + 1, 'L', mx - 3.4, my, 'Q', mx - 4, my + 8, mx - 10.5, my + 11.5, 'Q', mx - 7, my + 6, mx - 6.5, my + 1, 'z']) + P(g, ['M', mx + 4, my - 2.6, 'L', mx + 7, my - 3.8, 'Q', mx + 9, my + 3, mx + 15, my + 4.5, 'Q', mx + 6, my + 5, mx + 4, my - 2.6, 'z']));
}));

def('mon', 'storm-flag mast', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var m = [30, 42, 52, 60][T - 1], yd = [12, 14, 16, 18][T - 1], t = -5 - m, yz = -5 - m * 0.68, d;
  function cone(x, y, up) { ln(g, [x, y, x, y + 2]); add(g, 'k', up ? pg(g, [x - 4, y + 10, x + 4, y + 10, x, y + 2]) : pg(g, [x - 4, y + 2, x + 4, y + 2, x, y + 10])); return y + 10; }
  function sq(x, y) { mv(g, 'wave', x < 0 ? x + 11 : x, y, function () { add(g, RED, pg(g, [x, y, x + 11, y + 1.2, x + 11, y + 10.2, x, y + 9])); add(g, 'k', pg(g, [x + 3.5, y + 3.4, x + 7.5, y + 3.9, x + 7.5, y + 7.3, x + 3.5, y + 6.8])); }); }
  if (T > 3) cab(g, 17, 6, 7, 6, 11, R, lit, 'g'); // the keeper's hut
  cyl(g, 0, 2, 8, 6.5, 6, '#B9B4AE'); add(g, '#B9B4AE', el(g, 0, -4, 6.5, 6.5 * K)); kind(g, 't');
  g.q = 2;
  add(g, 'ln', pl(g, [-yd - 6, 7, 0, t + 8]) + pl(g, [yd + 6, 7, 0, t + 8]));
  add(g, PAPER, pg(g, [-1.9, -4, 1.9, -4, 1.1, t, -1.1, t]));
  add(g, MUTED, pg(g, [-yd, yz - 1.3, yd, yz - 1.3, yd, yz + 1.3, -yd, yz + 1.3]));
  sq(1.4, t + 1.5);
  d = cone(-yd + 3, yz + 1.3, 1); if (T > 1) cone(-yd + 3, d, 0);
  ln(g, [yd - 3, yz + 1.3, yd - 3, yz + 4]); add(g, 'k', el(g, yd - 3, yz + 8, 4, 4));
  if (T > 1) { sq(-12.4, t + 1.5); cone(yd - 3, yz + 12, 1); }
  if (T > 2) { // a second yard, and the night lamp at the masthead
    var y2 = yz + 20; add(g, MUTED, pg(g, [-yd + 5, y2 - 1.2, yd - 5, y2 - 1.2, yd - 5, y2 + 1.2, -yd + 5, y2 + 1.2]));
    add(g, YELLOW, pg(g, [2, y2 + 1.2, 9, y2 + 1.2, 5.5, y2 + 13])); add(g, BLUE, pg(g, [-9, y2 + 1.2, -2, y2 + 1.2, -5.5, y2 + 13]));
    d = el(g, 0, t - 3, 3.2, 3.2); add(g, YELLOW, d); g.lit += d; g.on = (g.on || '') + d;
  }
  if (T > 3) { cone(-yd + 9, yz + 1.3, 0); cone(yd - 9, yz + 1.3, 0); }
  g.q = 0;
}));

ENV.P.spinneybirch = function (g) { add(g, PAPER, pg(g, [-2, 1, 2, 1, 1.3, -20, -1.3, -20])); add(g, 'ln', pl(g, [-1.8, -5, 0.4, -5]) + pl(g, [-0.3, -12, 1.5, -12])); add(g, '#BFD96A', el(g, -5, -22, 6, 6) + el(g, 5, -23, 6, 6) + el(g, 0, -29, 8, 8)); };
ENV.P.spinneylamp = function (g) { ENV.P.spinneybirch(g); ln(g, [7, -20, 7, -15]); var d = el(g, 7, -12.4, 2.5, 2.9); add(g, YELLOW, d); g.lit += d; };
ENV.P.spinneystone = function (g) { add(g, '#D8D2C8', el(g, 0, -4.5, 6.5, 5)); add(g, '#D8D2C8', el(g, 8, -2.5, 3.6, 2.8)); };
env('spinney', { ground: '#7FB08F', speck: '#EDE6B0', hub: [0, 0, 26, 12], glow: true,
  lines: [[[0.04, -ENV.E], [-0.07, -0.72], [0.07, -0.36], [0, 0], [-0.07, 0.36], [0.07, 0.72], [-0.02, ENV.E]]].concat(ENV.LINES['-']), arms: ['v-', 'v+'], only: ['u-', 'u+'],
  layers: [[INK, 28], ['#EFE3B4', 24], ['#CDB96F', 24, ' stroke-dasharray="2 11" stroke-linecap="round"']], // a leaf-strewn path
  foot: { col: '#EFE3B4', edge: 1 }, bead: { kind: 'firefly', n: 6, dur: 26 },
  props: [[0.3, -1.04, 'spinneybirch'], [0.32, 0.42, 'spinneystone'], [-1.1, -0.32, 'spinneylamp'], [1.1, 0.36, 'spinneybirch'], [-0.36, 0.38, 'spinneystone']] });

epic(23, 'The Thinking Cap', 'Set on the spinney, it feels, believes, reckons, remembers and warns', EK.AT_R, function (g, c, dark, id) {
  var R0 = 32, H = 112, i, s = '', beads = [RED, YELLOW, PAPER, TREE];
  function rad(z) { return R0 - (R0 - 3) * z / H; }
  function porthole(z, r, x, name, sec) {
    var d = el(g, x, -4 - z, r, r); add(g, 'k', d);
    EK.frames(g, dark, id + name, 3, sec, function (h, p) { cog(h, x - r * 0.2, -4 - z + r * 0.12, r * 0.66, 5, p, c(YELLOW)); });
    add(g, 'ln', d); EK.light(g, dark, d);
  }
  [0, -4].forEach(function (y) { var a = [], k; for (k = 0; k < 16; k++) a.push(42 * Math.cos(k * Math.PI / 8), y + 42 * K * Math.sin(k * Math.PI / 8)); add(g, c(MUTED), pg(g, a)); });
  cyl(g, 0, -4, R0, 3, H, c(BLUE)); band(g, 0, -4, R0, rad(9), 9, c(RED));
  for (i = 0; i < 7; i++) { var t = Math.PI * (0.12 + 0.76 * i / 6), x = (R0 - 1) * Math.cos(t), y = -8.5 + (R0 - 1) * K * Math.sin(t); add(g, c(beads[i % 4]), el(g, x, y, 2.6, 3.4)); } // beads strung round the band
  add(g, 'k', pg(g, [-19, 8.5, -11, 12.5, -11, 1.5, -15, -3.5, -19, -2.5]));
  porthole(30, 9.5, 2, 'a', 2.4); porthole(60, 6.5, -1, 'b', 1.6);
  add(g, c(PAPER), P(g, ['M', -5.5, -90, 'Q', 0, -95.5, 5.5, -90, 'Q', 0, -84.5, -5.5, -90, 'z'])); add(g, 'k', el(g, 0, -90, 2, 2.4)); // an eye that feels what is coming
  EK.star(g, c(YELLOW), -15, -38, 4.5, 1.9, 5); EK.star(g, c(YELLOW), 13, -52, 3.6, 1.5, 5); EK.star(g, c(YELLOW), 16, -20, 3.6, 1.5, 5);
  add(g, c(BLUE), el(g, 0, -4 - H, 3, 3 * K + 1));
  ln(g, [0, -4 - H, 0, -4 - H - 14]); add(g, c(RED), pg(g, [0, -4 - H - 14, 12, -4 - H - 10.5, 0, -4 - H - 7]));
  var bulb = el(g, 22, -4 - H + 33, 3.4, 4);
  EK.sway(g, dark, id + 't', 3.4, 6, function (h) {
    add(h, 'ln', P(h, ['M', 0, -4 - H, 'Q', 20, -4 - H - 6, 22, -4 - H + 14])); add(h, c(PAPER), el(h, 22, -4 - H + 15.5, 2.6, 2.2)); // a knot, so as not to forget
    add(h, c(YELLOW), pg(h, [19.6, -4 - H + 17.5, 24.4, -4 - H + 17.5, 26.5, -4 - H + 30, 17.5, -4 - H + 30])); add(h, c(YELLOW), el(h, 22, -4 - H + 33, 3.4, 4));
  });
  EK.light(g, dark, bulb);
});
