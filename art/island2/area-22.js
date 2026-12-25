// Area 22: standing, sitting, placing, shutting, joining.
var STONE = '#B9B4AE';
function uv(u, v) { return [u + v, (u - v) * K]; }
function slab(g, x, y, a, b, h, col, tc) { box(g, x, y, a, b, h, col); top(g, x, y, a, b, h, tc || col); }
function needle(g, x, y, foot, tip, h, col) {
  var r = pg(g, [x, y + 2 * foot * K, x + 2 * foot, y, x + 2 * tip, y - h, x, y + 2 * tip * K - h]);
  add(g, col, pg(g, [x - 2 * foot, y, x, y + 2 * foot * K, x, y + 2 * tip * K - h, x - 2 * tip, y - h])); kind(g, 'w'); add(g, col, r); kind(g, 'w'); add(g, 'sh', r);
}
function rockAt(g, x, y, r, col) { add(g, col, pg(g, [x - r, y, x - r * 0.7, y - r * 0.85, x + r * 0.6, y - r, x + r, y - r * 0.1, x + r * 0.6, y + r * 0.4, x - r * 0.6, y + r * 0.45])); kind(g, 'w'); }
function lionHead(g, x, y) { g.q = 1; add(g, YELLOW, el(g, x, y, 4.6, 4.6)); add(g, PAPER, el(g, x, y + 0.6, 2.7, 2.7)); add(g, 'k', el(g, x - 1.1, y, 0.6, 0.6) + el(g, x + 1.1, y, 0.6, 0.6)); g.q = 0; }
function haspArch(g, x0, y0, x1, y1, w, L, r, col) {
  add(g, col, P(g, ['M', x0 - w, y0, 'L', x0 - w, y0 - L, 'C', x0 - w, y0 - L - r, x1 + w, y1 - L - r, x1 + w, y1 - L, 'L', x1 + w, y1, 'L', x1 - w, y1, 'L', x1 - w, y1 - L, 'C', x1 - w, y1 - L - r + 7, x0 + w, y0 - L - r + 7, x0 + w, y0 - L, 'L', x0 + w, y0, 'z'])); kind(g, 'r');
}

lionHead = moving('beat', lionHead);
var tipRock = moving('swing', rockAt, 12, 0, 2);

def('stare', 'obelisk', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var a = [5, 5.5, 6, 6.5][T - 1], b = a * 0.55, h = [32, 44, 54, 62][T - 1], y = 2, tip = 6 + T;
  function w(z) { return 2 * (a + (b - a) * z / h); }
  function ringAt(z0, z1, col) { add(g, col, pg(g, [-w(z0), y - z0, 0, y + w(z0) * K - z0, w(z0), y - z0, w(z1), y - z1, 0, y + w(z1) * K - z1, -w(z1), y - z1])); add(g, 'sh', pg(g, [0, y + w(z0) * K - z0, w(z0), y - z0, w(z1), y - z1, 0, y + w(z1) * K - z1])); }
  if (T > 2) { slab(g, 0, y, a + 9, a + 9, 2.5, STONE); y -= 2.5; }
  if (T > 1) { slab(g, 0, y, a + 6, a + 6, 2.5, STONE); y -= 2.5; }
  slab(g, 0, y, a + 2.5, a + 2.5, 5, PAPER, STONE); y -= 5;
  needle(g, 0, y, a, b, h, PAPER);
  if (T > 1) ringAt(h * 0.18, h * 0.18 + 4, R);
  if (T > 2) ringAt(h * 0.5, h * 0.5 + 3.5, BLUE);
  if (T > 3) ringAt(h * 0.78, h * 0.78 + 3, R);
  if (T > 2) add(g, 'ln', pl(g, [-w(h * 0.3) + 3, y - h * 0.3 + 1.5, -2.5, y - h * 0.3 + 5.5]) + pl(g, [-w(h * 0.4) + 3, y - h * 0.4 + 1.5, -2.5, y - h * 0.4 + 5.5]) + pl(g, [-w(h * 0.66) + 2.5, y - h * 0.66 + 1.5, -2, y - h * 0.66 + 4.5]));
  hip(g, 0, y, b, b, h, tip, T > 3 ? YELLOW : STONE, 0);
  if (T > 3) {
    var q = [[-22, 6], [-11, 13], [0, 19], [11, 13], [22, 6]], s = '';
    g.q = 2; q.forEach(function (p, i) { if (i) s += P(g, ['M', q[i - 1][0], q[i - 1][1] - 6, 'Q', (q[i - 1][0] + p[0]) / 2, (q[i - 1][1] + p[1]) / 2 - 1, p[0], p[1] - 6]); }); add(g, 'ln', s);
    q.forEach(function (p) { add(g, STONE, pg(g, [p[0] - 1.6, p[1], p[0] + 1.6, p[1], p[0] + 1.6, p[1] - 7, p[0] - 1.6, p[1] - 7])); }); g.q = 0;
  }
}));

def('sed', 'stone throne', grow([1.05, 1.08, 1.1, 1.04], function (g, T, R, lit) {
  var a = 10, hb = [30, 35, 38, 44][T - 1], hs = 9, ha = 14, p, c;
  p = uv(0, 8); slab(g, p[0], p[1], a, 2.5, hb, STONE);
  if (T > 1) { hip(g, p[0], p[1], a, 2.5, hb, 7, STONE, 0); add(g, R, el(g, p[0] - 2.5, p[1] + 2.5 * K - hb + 7, 3, 3.6)); }
  p = uv(-7.8, -1); slab(g, p[0], p[1], 2.2, 7.5, ha, STONE);
  if (T > 2) lionHead(g, p[0] - 7.5, p[1] + 7.5 * K - ha - 3);
  p = uv(0, -1.5); slab(g, p[0], p[1], 5.6, 8, hs, PAPER, R);
  p = uv(7.8, -1); slab(g, p[0], p[1], 2.2, 7.5, ha, STONE);
  if (T > 2) lionHead(g, p[0] - 7.5, p[1] + 7.5 * K - ha - 3);
  if (T > 1) { p = uv(0, -12.5); slab(g, p[0], p[1], 9, 2.5, 6, PAPER, STONE); p = uv(0, -17); slab(g, p[0], p[1], 9, 2.5, 3, PAPER, STONE); }
  if (T > 3) { // the canopy hangs out over the seat from the top of the back
    p = uv(0, 1); c = cor(p[0], p[1] - hb - 4, a + 1, 9);
    ln(g, [c.Lx + 1, c.Ly, c.Lx + 1, c.Ly + hb + 4 - 6]); ln(g, [c.Fx, c.Fy, c.Fx, c.Fy + hb + 4 - ha - 2]);
    slab(g, p[0], p[1] - hb - 4, a + 1, 9, 3, R, R); hip(g, p[0], p[1], a + 1, 9, hb + 7, 8, R, 0);
    add(g, YELLOW, pg(g, [c.Lx, c.Ly, c.Lx + 5.5, c.Ly + 5.5 * K, c.Lx + 2.7, c.Ly + 2.7 * K + 5]) + pg(g, [c.Lx + 5.5, c.Ly + 5.5 * K, c.Lx + 11, c.Ly + 11 * K, c.Lx + 8.2, c.Ly + 8.2 * K + 5]) + pg(g, [c.Lx + 11, c.Ly + 11 * K, c.Lx + 16.5, c.Ly + 16.5 * K, c.Lx + 13.7, c.Ly + 13.7 * K + 5]) + pg(g, [c.Lx + 16.5, c.Ly + 16.5 * K, c.Fx, c.Fy, c.Lx + 19.2, c.Ly + 19.2 * K + 5]));
  }
}));

def('pon', 'cairn', grow([1.4, 1.3, 1.2, 1.12], function (g, T, R, lit) {
  var C = [STONE, PAPER, '#D8D2C8'], n = T + 2, r = 5.4;
  function pile(x, y, n, r) { var i, j; for (i = 0; i < n; i++) for (j = 0; j < n - i; j++) (i === n - 1 ? tipRock : rockAt)(g, x + (j - (n - i - 1) / 2) * r * 1.5, y - i * r * 1.12 + (j % 2) * 0.9, r, C[(i + j * 2) % 3]); return y - n * r * 1.12; }
  if (T > 2) pile(-25, 2, 2, 3.6);
  if (T > 3) pile(21, -7, 2, 3.6);
  var t = pile(0, 8, n, r);
  if (T > 1) { g.q = 2; pflag(g, 0.5, t + 2, 13, R); g.q = 0; }
  if (T > 2) pile(24, 12, 2, 3.6);
  if (T > 3) {
    g.q = 2; ln(g, [0.5, t - 3, -30, 14]); ln(g, [-30, 17, -30, 9]);
    [0.25, 0.45, 0.65, 0.85].forEach(function (f, i) { var x = 0.5 - 30.5 * f, y = t - 3 + (17 - t) * f; mv(g, 'swing', x, y - 2, function () { add(g, [BLUE, YELLOW, R, PAPER][i], pg(g, [x - 2.5, y - 1, x + 2.5, y - 4, x + 1, y + 4.5])); }, { a: 20 }); }); g.q = 0;
  }
}));

def('claud', 'padlock vault', grow([0.84, 0.94, 1, 1.04], function (g, T, R, lit) {
  var au = 13, av = 8, h = [18, 20, 22, 22][T - 1], c = cor(0, 0, au, av), w = 2.6, mx = c.Lx + au, my = c.Ly + au * K, d, i, s = '';
  if (T > 1) slab(g, 0, 0, au + 3, av + 3, 2, STONE);
  box(g, 0, 0, au, av, h, YELLOW); top(g, 0, 0, au, av, h, YELLOW);
  if (T > 2) { add(g, R, lq(g, c, 0, 2 * au, h - 5.5, h - 3.5) + lq(g, c, 0, 2 * au, 3.5, 5.5)); add(g, R, rq(g, c, 0, 2 * av, h - 5.5, h - 3.5) + rq(g, c, 0, 2 * av, 3.5, 5.5)); }
  mv(g, 'hoist', 0, 0, function () { haspArch(g, -7, -7 * K - h, 7, 7 * K - h, w, 4, [15, 17, 19, 20][T - 1], STONE); }, { far: [0, -5] });
  if (T > 1) d = el(g, mx, my - 11, 3.6, 3.9) + pg(g, [mx - 1.6, my - 9, mx + 1.6, my - 9, mx + 3, my + 3 * K, mx - 3, my - 3 * K]);
  else d = el(g, mx, my - 10.5, 2.5, 2.7) + pg(g, [mx - 1, my - 9, mx + 1, my - 9, mx + 2, my - 4, mx - 2, my - 4]);
  add(g, 'k', d); if (lit) g.lit += d;
  if (T > 2) { [2.5, 8, 18, 23.5].forEach(function (q) { s += el(g, c.Lx + q, c.Ly + q * K - h + 1.8, 1.1, 1.1) + el(g, c.Lx + q, c.Ly + q * K - 1.8, 1.1, 1.1); }); add(g, 'k', s); }
  if (T > 3) {
    g.q = 2; s = '';
    [[-7 - w - 1, -7 * K - h - 10, c.Lx - 8, c.Ly + 4], [7 + w + 1, 7 * K - h - 10, c.Rx + 8, c.Ry + 4]].forEach(function (q) {
      for (i = 0; i < 6; i++) s += el(g, q[0] + (q[2] - q[0]) * (i + 0.5) / 6, q[1] + (q[3] - q[1]) * (i + 0.5) / 6, 1.7, 2.6);
      add(g, MUTED, pg(g, [q[2] - 2, q[3] + 2, q[2] + 2, q[3] + 2, q[2] + 1.4, q[3] - 5, q[2] - 1.4, q[3] - 5]));
    });
    add(g, 'ln', s);
    var kx = c.Fx - 15, ky = c.Fy + 3; add(g, STONE, el(g, kx, ky, 3.6, 2.6)); add(g, STONE, pg(g, [kx + 3, ky - 0.8, kx + 14, ky + 2.6, kx + 14, ky + 4.4, kx + 11.5, ky + 6, kx + 10, ky + 3.4, kx + 3, ky + 1.2])); add(g, 'k', el(g, kx, ky, 1.3, 0.9));
    g.q = 0;
  }
}));

def('jung', 'covered bridge', grow([1.05, 1.05, 1.05, 1], function (g, T, R, lit) {
  var au = [13, 15, 16, 17][T - 1], av = 5.5, z0 = 10, h = 12, W = '#B98A55', E = 22.5, c = cor(0, -z0, au, av), b = [0, -z0, au, av], gw = au - 5, d, s = '', p, sp;
  function q(u, v, z) { return [u + v, (u - v) * K - z]; }
  function quad(a) { return pg(g, [].concat.apply([], a)); }
  function leg(u, a) { p = q(u, 0, 0); box(g, p[0], p[1], a, av, z0, STONE); }
  g.q = 1; add(g, WATER, quad([q(-gw, 19, 0), q(gw, 19, 0), q(gw, -19, 0), q(-gw, -19, 0)])); // the stream runs clear under it
  add(g, 'sh', quad([q(-gw, av, 0), q(gw, av, 0), q(gw, -av, 0), q(-gw, -av, 0)]));
  mv(g, 'drift', 0, 0, function () { add(g, 'p', pl(g, q(-gw + 4, -14, 0).concat(q(-gw + 4, -10, 0))) + pl(g, q(gw - 4, 17, 0).concat(q(gw - 4, 13, 0)))); }, { far: [6, -6 * K] }); g.q = 0;
  add(g, DIRT, quad([q(-E, -av, 0), q(-au, -av, 0), q(-au, -av, z0)])); // the way up on the far bank
  leg(-au + 2.5, 2.5); if (T > 2) leg(0, 2); leg(au - 2.5, 2.5);
  box(g, 0, -z0, au, av, h, W);
  sp = T > 2 ? [[2.5, au - 1.5], [au + 1.5, 2 * au - 2.5]] : [[2.5, 2 * au - 2.5]];
  sp.forEach(function (e) { d = lq(g, c, e[0], e[1], 4, 9.5); add(g, 'k', d); if (lit) g.lit += d; }); // open sides, posts between
  for (d = 1; d < 4; d++) s += lq(g, c, au * d / 2 - 1.2, au * d / 2 + 1.2, 4, 9.5);
  add(g, W, s);
  add(g, 'k', rq(g, c, 2, 2 * av - 2, 0, 9.5));
  gable(g, 0, -z0, au, av, h, 8, R, W, 2.5);
  add(g, DIRT, quad([q(au, -av, z0), q(E, -av, 0), q(au, -av, 0)])); kind(g, 'w'); // and down on the near one
  add(g, '#E9CFA0', quad([q(au, -av, z0), q(au, av, z0), q(E, av, 0), q(E, -av, 0)])); kind(g, 't');
  if (T > 1) { lantern(g, c.Fx - 1, c.Fy - h + 1, lit); lantern(g, c.Rx + 1.5, c.Ry - h - 1, lit); }
  if (T > 3) { p = -z0 - h - 3; b = [0, p, 4, 4]; box(g, 0, p, 4, 4, 12, W); wl(g, b, 0.5, 5, 3, 4.5, lit); wr(g, b, 0.5, 5, 3, 4.5, lit); gable(g, 0, p, 4, 4, 12, 6, R, W, 1.5); pflag(g, 0, p - 17, 10, BLUE); }
}));

ENV.P.bluffblock = function (g) { box(g, 0, 0, 6, 5, 7, PAPER); top(g, 0, 0, 6, 5, 7, '#ECE7DA'); };
ENV.P.bluffslab = function (g) { box(g, 0, 0, 4, 7, 4, PAPER); top(g, 0, 0, 4, 7, 4, '#ECE7DA'); box(g, 1, -4, 3, 3, 5, '#D8D2C8'); top(g, 1, -4, 3, 3, 5, '#ECE7DA'); };
ENV.P.bluffwall = function (g) { box(g, 0, 0, 13, 2, 5, STONE); top(g, 0, 0, 13, 2, 5, '#D8D2C8'); add(g, 'ln', pl(g, [-9, -2.5 - 4 * K, -9, 0.5 - 4 * K]) + pl(g, [-3, -5 + 2 * K, -3, -2.5 + 2 * K]) + pl(g, [3, -2.5 + 8 * K, 3, 0.5 + 8 * K])); };
env('bluff', { ground: '#93A593', speck: '#7F927F', shape: '+', arms: ['v-', 'v+'], only: ['u-', 'u+'], hub: [0, 0, 28, 13],
  layers: [[INK, 34], [STONE, 30], ['#8E8B86', 30, ' stroke-dasharray="1.5 8" stroke-linecap="butt"'], ['#F7F4EA', 18]],
  foot: { col: '#F7F4EA', edge: 1 },
  props: [[-0.3, 1.04, 'bluffslab'], [0.32, 0.42, 'bluffblock'], [-1.1, -0.32, 'bluffwall'], [1.1, 0.36, 'bluffwall'], [1.14, -0.3, 'bluffblock']] });

epic(22, 'The Keystone Arch', 'Stones set, joined and shut fast: it has stood here since before the bluff', EK.AT_R, function (g, c, dark, id) {
  g.s *= 0.76; // small enough to leave the neighbour behind it in view
  var HW = 36, IW = 18, SP = 58, RISE = 24, TZ = 104, D = 8, i, s = '', p, q, keystone;
  function pt(d, z, v) { v = v || 0; return [d + v, (d - v) * K - z]; }
  function poly(a) { var o = []; a.forEach(function (p) { o.push(p[0], p[1]); }); return pg(g, o); }
  function shape(v) { var a = [pt(-HW, 0, v), pt(-HW, TZ, v), pt(HW, TZ, v), pt(HW, 0, v), pt(IW, 0, v)], t; for (t = 0; t <= 8; t++) a.push(pt(IW * Math.cos(t * Math.PI / 8), SP + RISE * Math.sin(t * Math.PI / 8), v)); a.push(pt(-IW, 0, v)); return poly(a); }
  add(g, c(STONE), shape(D)); // the far face: seen through the opening it is the inside of the arch
  for (i = -15; i <= 15; i += 6) { p = pt(i, 0); q = pt(i, 50); s += pl(g, [p[0], p[1], q[0], q[1]]); }
  [12, 44].forEach(function (z) { p = pt(-IW, z); q = pt(IW, z); s += pl(g, [p[0], p[1], q[0], q[1]]); }); add(g, 'ln', s);
  p = pt(0, 22);
  EK.sway(g, dark, id + 'l', 3.2, 7, function (h) { add(h, 'ln', P(h, ['M', p[0] - 3, p[1] - 6, 'Q', p[0] - 3, p[1] - 13, p[0], p[1] - 13, 'Q', p[0] + 3, p[1] - 13, p[0] + 3, p[1] - 6])); add(h, c(YELLOW), pg(h, [p[0] - 5.5, p[1] - 6, p[0] + 5.5, p[1] - 6, p[0] + 5.5, p[1] + 3, p[0] - 5.5, p[1] + 3])); add(h, 'k', el(h, p[0], p[1] - 2, 1.4, 1.6)); });
  q = poly([pt(HW, 0, -D), pt(HW, 0, D), pt(HW, TZ, D), pt(HW, TZ, -D)]); add(g, c(PAPER), q); add(g, 'sh', q);
  add(g, c(PAPER), poly([pt(-HW, TZ, -D), pt(HW, TZ, -D), pt(HW, TZ, D), pt(-HW, TZ, D)]));
  [-27, 27].forEach(function (d) { p = pt(d, TZ); slab(g, p[0], p[1], 5, 5, 3, c(STONE)); needle(g, p[0], p[1] - 3, 3.2, 1.8, 16, c(PAPER)); hip(g, p[0], p[1] - 3, 1.8, 1.8, 16, 5, c(BLUE), 0); });
  add(g, c(PAPER), shape(-D)); s = '';
  for (i = 1; i < 8; i++) if (i < 3 || i > 5) { var co = Math.cos(i * Math.PI / 8), si = Math.sin(i * Math.PI / 8); p = pt(IW * co, SP + RISE * si, -D); q = pt((IW + 9) * co, SP + (RISE + 9) * si, -D); s += pl(g, [p[0], p[1], q[0], q[1]]); }
  [[-HW, -IW], [IW, HW]].forEach(function (e) { p = pt(e[0], SP, -D); q = pt(e[1], SP, -D); s += pl(g, [p[0], p[1], q[0], q[1]]); p = pt(e[0], SP - 5, -D); q = pt(e[1], SP - 5, -D); s += pl(g, [p[0], p[1], q[0], q[1]]); });
  add(g, 'ln', s);
  // deliberately too big for the arch
  keystone = poly([pt(9.5, TZ + 8, -D), pt(9.5, TZ + 8, D), pt(8.6, TZ, D), pt(8.6, TZ, -D)]); add(g, c(RED), keystone); add(g, 'sh', keystone);
  add(g, c(RED), poly([pt(-9.5, TZ + 8, -D), pt(9.5, TZ + 8, -D), pt(9.5, TZ + 8, D), pt(-9.5, TZ + 8, D)]));
  add(g, c(RED), poly([pt(-5.5, SP + RISE - 5, -D), pt(-9.5, TZ + 8, -D), pt(9.5, TZ + 8, -D), pt(5.5, SP + RISE - 5, -D)]));
  var lamps = ''; [-27, 27].forEach(function (d) { p = pt(d, 36, -D); lamps += el(g, p[0], p[1], 3, 3.6); });
  EK.flicker(g, dark, id + 'f', 2.6, 1, function (h) { add(h, c(YELLOW), lamps); }); EK.light(g, dark, lamps);
  p = pt(-27, 0, -D - 6); slab(g, p[0], p[1], 8, 3, 5, c(STONE), c(PAPER)); EK.folk(g, c, BLUE, p[0] - 2, p[1] - 3, 0.6);
  p = pt(27, 0, -D - 6); slab(g, p[0], p[1], 8, 3, 5, c(STONE), c(PAPER));
  p = pt(46, 0, -4); rockAt(g, p[0] - 5, p[1] + 1, 4.5, c(STONE)); rockAt(g, p[0] + 3, p[1] + 2, 4.5, c('#D8D2C8')); rockAt(g, p[0] - 1, p[1] - 4, 4, c(PAPER)); rockAt(g, p[0] - 1, p[1] - 9, 2.8, c(STONE));
});
