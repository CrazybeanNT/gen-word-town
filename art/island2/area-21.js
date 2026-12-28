// Area 21: things led, sent, carried, pulled, pushed.
function bar(g, x, y, a, L, w, col) { var dx = Math.cos(a), dy = -Math.sin(a), nx = -dy * w, ny = dx * w, x1 = x + dx * L, y1 = y + dy * L; add(g, col, pg(g, [x - nx, y - ny, x1 - nx, y1 - ny, x1 + nx, y1 + ny, x + nx, y + ny])); return [x1, y1]; }
function spokes(g, x, y, rx, ry, n, p) { var d = '', k; for (k = 0; k < n; k++) { var a = (k + (p || 0)) * Math.PI / n; d += pl(g, [x - rx * Math.cos(a), y - ry * Math.sin(a), x + rx * Math.cos(a), y + ry * Math.sin(a)]); } add(g, 'ln', d); }

def('duc', 'aqueduct', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var au = [15, 19, 21, 18][T - 1], av = 4.5, tiers = T > 3 ? 3 : T > 2 ? 2 : 1, hs = T > 2 ? [17, 12, 10] : [T > 1 ? 21 : 17], z = 0, t, i, c;
  for (t = 0; t < tiers; t++) { // each tier is a wall of open arches, more and smaller as it climbs
    var h = hs[t], n = (T > 1 ? 3 : 2) + t, w = 2 * au / n, aw = w * 0.64;
    box(g, 0, -z, au, av, h, PAPER); c = cor(0, -z, au, av);
    for (i = 0; i < n; i++) archL(g, c, i * w + (w - aw) / 2, i * w + (w + aw) / 2, h - 3 - aw * 0.45);
    top(g, 0, -z, au, av, h, t < tiers - 1 ? '#B9B4AE' : PAPER); z += h;
  }
  if (g.w < 4) top(g, 0, -z, au, av - 1.6, 0, WATER); // the channel it leads the water along
  var x = au + 1, y = au * K + 1; g.q = 2; if (g.w < 4) mv(g, 'gush', x, y - z - 1, function () { add(g, WATER, pg(g, [x - 2.5, y - z - 1, x + 1.5, y - z - 2.5, x + 3.5, y + 2, x - 1.5, y + 2])); }); g.q = 1; // and spills from its low end
  if (T > 3) cyl(g, x + 1, y + 4, 7, 7, 3, '#B9B4AE'); add(g, WATER, el(g, x + 1, y + (T > 3 ? 1 : 3), T > 3 ? 5.5 : 7, T > 3 ? 3 : 3.5)); g.q = 0;
  if (T > 1) { g.q = 1; tr(g, -au - 2, 6, 0.55); g.q = 0; }
}));

def('mitt', 'semaphore tower', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var h = [16, 24, 28, 30][T - 1], m = [20, 22, 34, 44][T - 1], beams = T > 3 ? 3 : T > 2 ? 2 : 1, k;
  cyl(g, 0, 0, 9, 6.5, h, PAPER); band(g, 0, -h * 0.55, 7.6, 7.2, 3, R);
  add(g, 'k', pg(g, [-2.5, 4.5, 2.5, 4.5, 2.5, -5, -2.5, -5]));
  if (T > 1) { var w = pg(g, [-1.5, -h + 8, 1.5, -h + 8, 1.5, -h + 3.5, -1.5, -h + 3.5]); add(g, 'k', w); if (lit) g.lit += w; }
  add(g, DIRT, el(g, 0, -h, 10, 10 * K)); kind(g, 't');
  if (T > 1) add(g, 'ln', ring(g, 0, -h - 3.5, 10) + pl(g, [-10, -h, -10, -h - 3.5]) + pl(g, [10, -h, 10, -h - 3.5]) + pl(g, [0, -h + 5.5, 0, -h + 2]));
  g.q = 2;
  add(g, MUTED, pg(g, [-1.6, -h, 1.6, -h, 1.2, -h - m, -1.2, -h - m]));
  for (k = beams - 1; k >= 0; k--) { // each beam and its two end arms are set to a different sign
    var y = -h - m + 2 + k * 14, A = [[0.45, 1.9, -1.2], [-0.5, 0.9, 2.4], [0.15, -1.6, 1.6]][k], L = 13 - k, e0 = [-L * Math.cos(A[0]), L * Math.sin(A[0])], e1 = [-e0[0], -e0[1]];
    mv(g, 'swing', e0[0], y + e0[1], function () { bar(g, e0[0], y + e0[1], A[1], 7, 1.5, RED); }, { a: 40 }); mv(g, 'swing', e1[0], y + e1[1], function () { bar(g, e1[0], y + e1[1], A[2], 7, 1.5, RED); }, { a: -40 });
    bar(g, e0[0], y + e0[1], A[0], 2 * L, 1.7, 'k'); disc(g, YELLOW, 0, y, 2.4);
  }
  if (T > 2) { ln(g, [0, -h - m, 14, -h - 2]); [[0.4, BLUE], [0.6, YELLOW], [0.8, RED]].forEach(function (q) { var x = 14 * q[0], y = -h - m + (m - 2) * q[0]; add(g, q[1], pg(g, [x, y, x + 5.5, y + 1.5, x + 1.2, y + 5.5])); }); } // signal flags down the halyard
  if (T > 3) { var lamp = el(g, 0, -h - m - 2.5, 3, 3); add(g, YELLOW, lamp); g.lit += lamp; g.on = (g.on || '') + lamp; }
  g.q = 0;
}));

def('ferre', 'cable-car station', grow([0.95, 1, 1, 1], function (g, T, R, lit) {
  var hA = [17, 20, 22, 26][T - 1], hB = [32, 38, 42, 50][T - 1], ax = -24, ay = 8, bx = 21, by = -9, sag = 8, i;
  function pylon(x, y, h) {
    add(g, PAPER, pg(g, [x - 4.5, y, x + 4.5, y, x + 1.6, y - h, x - 1.6, y - h])); kind(g, 'w');
    add(g, 'ln', pl(g, [x - 3.6, y - h * 0.3, x + 2.7, y - h * 0.6]) + pl(g, [x + 3.6, y - h * 0.3, x - 2.7, y - h * 0.6]) + pl(g, [x - 2.6, y - h * 0.62, x + 2.6, y - h * 0.62]));
    add(g, MUTED, pg(g, [x - 5, y - h, x + 5, y - h, x + 5, y - h - 2.5, x - 5, y - h - 2.5])); add(g, YELLOW, el(g, x - 4, y - h - 3.5, 1.8, 1.8) + el(g, x + 4, y - h - 3.5, 1.8, 1.8));
  }
  function on(t) { var u = 1 - t, y0 = ay - hA - 4, y1 = by - hB - 4; return [u * u * ax + 2 * u * t * (ax + bx) / 2 + t * t * bx, u * u * y0 + 2 * u * t * ((y0 + y1) / 2 + sag) + t * t * y1]; }
  function car(t, col) { mv(g, 'drift', 0, 0, function () { var p = on(t), x = p[0], y = p[1]; ln(g, [x, y, x, y + 4]); add(g, col, pg(g, [x - 6, y + 4, x + 6, y + 4, x + 6.5, y + 14, x - 6.5, y + 14])); var w = pg(g, [x - 4.4, y + 6.5, x + 4.4, y + 6.5, x + 4.4, y + 10, x - 4.4, y + 10]); add(g, PAPER, w); if (lit) g.lit += w; }, { far: [on(t + 0.1)[0] - on(t)[0], on(t + 0.1)[1] - on(t)[1]] }); }
  pylon(bx, by, hB);
  g.q = 2; if (!(g.w > 3)) add(g, 'ln', P(g, ['M', ax - 8, ay + 3, 'L', ax, ay - hA - 4, 'Q', (ax + bx) / 2, (ay - hA + by - hB) / 2 - 4 + sag, bx, by - hB - 4, 'L', bx + 7, by - 4]));
  [[0.5], [0.3, 0.72], [0.34, 0.74], [0.24, 0.52, 0.8]][T - 1].forEach(function (t, i) { if (!(g.w > 3)) car(t, [RED, YELLOW, BLUE][i]); }); g.q = 0; // no cable, no cars
  pylon(ax, ay, hA);
  if (T > 2) { // the platform the cars come down to, under its own roof
    box(g, -6, 14, 11, 6, 3, DIRT); top(g, -6, 14, 11, 6, 3, DIRT); lift(g, -3);
    shelter(g, -6, 14, 10, 5, 10, R, function (g) { if (T > 3) crowd(g, [-10, 14, -3, 17], BLUE); }, 'g'); lift(g, 3);
  }
}));

def('trah', 'drawbridge', grow([1.1, 1.05, 1, 1], function (g, T, R, lit) {
  var au = [10, 14, 14, 15][T - 1], V = 13, h = [24, 21, 23, 24][T - 1], c = cor(V, -V * K, au, 4), w = 6.5, th = h + 9, FAR = -10, i;
  function q(u, v, z) { return [u + v, (u - v) * K - z]; }
  function quad(a) { return pg(g, [].concat.apply([], a)); }
  function tower(t) { var p = q(t, V, 0); box(g, p[0], p[1], 5, 5, th, PAPER); wl(g, [p[0], p[1], 5, 5], 0.5, th * 0.55, 3, 6, lit); if (T > 3) hip(g, p[0], p[1], 5, 5, th, 9, R, 1.5); else teeth(g, p[0], p[1], 5, 5, th, PAPER); }
  g.q = 1; add(g, WATER, quad([q(-au - 4, 8, 0), q(au + 4, 8, 0), q(au + 4, FAR, 0), q(-au - 4, FAR, 0)])); // the ditch, bank to bank
  add(g, 'p', pl(g, q(-au, 1, 0).concat(q(-au + 4, 1, 0))) + pl(g, q(au - 2, -3, 0).concat(q(au + 1, -3, 0))));
  i = q(0, FAR - 4, 0); box(g, i[0], i[1], w + 2, 3, 2, '#B9B4AE'); top(g, i[0], i[1], w + 2, 3, 2, '#B9B4AE'); g.q = 0; // the landing on the far side
  if (T > 2) tower(-au + 2);
  if (T > 1) { i = q(0, V, 0); box(g, i[0], i[1], au, 4, h, PAPER); archL(g, c, au - w, au + w, h * 0.42); teeth(g, i[0], i[1], au, 4, h, PAPER); }
  else {
    [-w - 2.5, w + 2.5].forEach(function (u) { var p = q(u, V - 1.5, 0); box(g, p[0], p[1], 2.8, 2.8, h, PAPER); top(g, p[0], p[1], 2.8, 2.8, h, PAPER); });
    i = q(0, V - 1.5, h - 5); box(g, i[0], i[1], w + 6, 1.8, 4, DIRT); top(g, i[0], i[1], w + 6, 1.8, 4, DIRT); // the beam the chains run over
  }
  if (T > 2) tower(au - 2);
  if (T > 3) { var wy = V * -K - h - 9; g.q = 2; mv(g, 'spin', V - 4, wy, function () { add(g, DIRT, el(g, V - 4, wy, 10, 11)); add(g, PAPER, el(g, V - 4, wy, 7, 8)); spokes(g, V - 4, wy, 10, 11, 3, 0.5); add(g, 'k', el(g, V - 4, wy, 1.8, 2)); }, { a: 360 }); g.q = 0; } // the winding wheel over the gate
  var A = q(-w, 9, 1), B = q(w, 9, 1), C = q(w, FAR, 5), D = q(-w, FAR, 5), seam = '';
  g.q = 1; add(g, 'sh', quad([q(-w, 7, 0), q(w, 7, 0), q(w, FAR, 0), q(-w, FAR, 0)])); g.q = 0; // its shadow on the water shows it is off the far bank
  mv(g, 'tilt', A[0], A[1], function () { add(g, '#8A5A32', quad([D, C, [C[0], C[1] + 2.5], [D[0], D[1] + 2.5]]) + quad([C, B, [B[0], B[1] + 2.5], [C[0], C[1] + 2.5]]));
  add(g, '#D9A866', quad([A, B, C, D])); kind(g, 't');
  [0.5].forEach(function (t) { seam += pl(g, [A[0] + (D[0] - A[0]) * t, A[1] + (D[1] - A[1]) * t, B[0] + (C[0] - B[0]) * t, B[1] + (C[1] - B[1]) * t]); }); add(g, 'ln', seam); }, { skew: [1, 0.2, 0, 1 - 0.2 / K] });
  g.q = 2; [[-w, D], [w, C]].forEach(function (e) { var p = q(e[0], 9, h - 3); mv(g, 'tilt', p[0], p[1], function () { ln(g, p.concat(e[1])); }, { skew: [1, 0.4, 0, 1] }); }); g.q = 0; // the chains
}));

def('pell', 'paddle steamer', function (g, T, R, lit) {
  at(g, 0, 0, [0.84, 0.92, 1, 1.06][T - 1], function (g) {
    var L = [14, 17, 19, 20][T - 1], av = 5, cx = -3, cy = 0, hh = 5, c = cor(cx, cy, L, av), tx = (c.Fx + c.Rx) / 2 + 8, ty = (c.Fy + c.Ry) / 2 + 8 * K, i;
    function on(t, z) { return [cx + t, cy + t * K - hh - (z || 0)]; }
    function funnel(t) { var p = on(t, 5); add(g, RED, pg(g, [p[0] - 2.6, p[1] + 0.7, p[0] + 2.6, p[1] + 0.7, p[0] + 2.6, p[1] - 9, p[0] - 2.6, p[1] - 9])); kind(g, 'w'); add(g, 'k', el(g, p[0], p[1] - 12, 2.6, 2.6 * K) + pg(g, [p[0] - 2.6, p[1] - 9, p[0] + 2.6, p[1] - 9, p[0] + 2.6, p[1] - 12, p[0] - 2.6, p[1] - 12])); smoke(g, p[0] - 3, p[1] - 19); }
    g.q = 1; add(g, WATER, P(g, ['M', -42, 5, 'Q', 0, -14, 44, 7, 'Q', 2, 27, -42, 5, 'z'])); add(g, 'p', pl(g, [-34, 10, -24, 10]) + pl(g, [20, 15, 32, 15])); g.q = 0;
    add(g, PAPER, lq(g, c, 0, 2 * L, 0, hh) + pg(g, [c.Fx, c.Fy, c.Fx, c.Fy - hh, c.Rx, c.Ry - hh, tx, ty - hh - 1, tx - 1.5, ty - 1])); kind(g, 'w'); add(g, RED, lq(g, c, 0, 2 * L, 0, 1.8)); add(g, 'sh', pg(g, [c.Rx, c.Ry - hh, tx, ty - hh - 1, tx - 1.5, ty - 1, (c.Fx + c.Rx) / 2, (c.Fy + c.Ry) / 2]));
    add(g, DIRT, pg(g, [c.Lx, c.Ly - hh, c.Fx, c.Fy - hh, tx, ty - hh - 1, c.Rx, c.Ry - hh, c.Bx, c.By - hh])); kind(g, 't');
    var p = on(-2), b = [p[0], p[1], L - 6, av - 1.5]; g.t = 1;
    box(g, b[0], b[1], b[2], b[3], 5, PAPER); for (i = T > 1 ? 1 : 2; i < (T > 1 ? 4 : 3); i++) wl(g, b, i / 4, 1.5, 3, 2.5, lit); top(g, b[0], b[1], b[2], b[3], 5, T > 1 ? PAPER : R); if (lit && T === 1) g.lit = rq(g, cor(b[0], b[1], b[2], b[3]), 2, 5, 1.2, 4); // the wheel hides the first
    if (T > 1) { p = on(-3, 5); b = [p[0], p[1], L - 10, av - 2.2]; box(g, b[0], b[1], b[2], b[3], 5, PAPER); wl(g, b, 0.3, 1.5, 3, 2.5, lit); wl(g, b, 0.7, 1.5, 3, 2.5, lit); top(g, b[0], b[1], b[2], b[3], 5, R); } // a second deck
    funnel(T > 1 ? -5 : -3); if (T > 2) funnel(1);
    if (T > 2) { p = on(L - 9, 5); box(g, p[0], p[1], 2.6, 2.6, 5, PAPER); wl(g, [p[0], p[1], 2.6, 2.6], 0.5, 1.5, 3, 2.5, lit); top(g, p[0], p[1], 2.6, 2.6, 5, BLUE); } // the wheelhouse
    g.t = 0; var wx = c.Lx + L + 2, wy = c.Ly + (L + 2) * K - 2, r = [9, 10, 11, 11][T - 1]; // the wheel that pushes it, on the near side
    mv(g, 'spin', wx, wy, function () { add(g, DIRT, el(g, wx, wy, r * 0.9, r)); add(g, PAPER, el(g, wx, wy, r * 0.62, r * 0.7)); spokes(g, wx, wy, r * 0.9, r, 4, 0.5); }, { a: 360 });
    add(g, R, half(g, wx, wy - 2, r * 0.9 + 2.5, r + 2.5, 1)); kind(g, 'r');
    if (T > 3) { // bunting from stern to funnel to bow
      g.q = 2; g.t = 1; var a = on(-L + 1, 0), m = on(-5, 21), e = [tx - 2, ty - hh - 1], fl = ['', '', ''];
      ln(g, [a[0], a[1], a[0], a[1] - 12]); ln(g, [a[0], a[1] - 12, m[0], m[1], e[0], e[1]]);
      [[a[0], a[1] - 12, m[0], m[1]], [m[0], m[1], e[0], e[1]]].forEach(function (q, j) { for (i = 1; i < 5; i++) { var x = q[0] + (q[2] - q[0]) * i / 5, y = q[1] + (q[3] - q[1]) * i / 5; fl[(i + j) % 3] += pg(g, [x - 2, y, x + 2, y, x, y + 4.5]); } });
      [RED, YELLOW, BLUE].forEach(function (col, k) { add(g, col, fl[k]); });
      g.q = g.t = 0;
    }
  });
});

ENV.P.causewaylavender = function (g) { add(g, TREE, pg(g, [-6, 1, -3, -7, 0, 0, 3, -8, 6, 1])); add(g, '#9B7BD0', el(g, -3, -8, 2, 2.6) + el(g, 3, -9, 2, 2.6) + el(g, 0, -4, 1.8, 2.2)); };
ENV.P.causewaypool = function (g) { add(g, '#7FB6C4', el(g, 0, 0, 13, 5.5)); add(g, 'p', pl(g, [-5, 0, 3, 0])); };
ENV.P.causewaywader = function (g) { ln(g, [-1.5, 0, -1.5, -8]); ln(g, [1.5, 0, 2.5, -8]); add(g, PAPER, el(g, 0, -11, 5, 3.6)); ln(g, [4, -12, 6, -18]); add(g, PAPER, el(g, 6.5, -19, 2, 2)); add(g, YELLOW, pg(g, [8, -19.5, 13, -17, 8, -18])); };
ENV.B.handcart = function (i) { return '<path d="M-8 -7h11l-1.5 5h-8z" fill="' + [DIRT, RED, BLUE][i % 3] + '"/><circle cx="-2.5" cy="0" r="2.8" fill="' + PAPER + '"/><path d="M3 -6l5 -2"/><ellipse cx="10.5" cy="-5" rx="3" ry="4.4" fill="' + [YELLOW, PAPER, RED][i % 3] + '"/><circle cx="10.5" cy="-12" r="2.8" fill="' + PAPER + '"/>'; };
env('causeway', { ground: '#8E8672', speck: '#7B735F', shape: '+', arms: ['v-', 'v+'], only: ['u-', 'u+'], hub: [0, 0, 30, 14],
  layers: [[INK, 38], ['#EFE8D6', 34], ['#CFC6AE', 34, ' stroke-dasharray="1.5 13" stroke-linecap="butt"'], ['#C2B89E', 15], ['#EFE8D6', 11]], // pale flags, their joints, and two wheel ruts
  foot: { col: '#EFE8D6' }, bead: { kind: 'handcart', n: 4, dur: 34 },
  pair: 'causewaylavender' });

epic(21, 'The Rolling Tower', 'Led, pulled and pushed along the causeway, it carries whatever is sent', function (g, c, dark, id) {
  var cc = cor(0, -13, 21, 13), y = -19, i, tops = [];
  function wheel(h, x, y0, p) { add(h, c(DIRT), el(h, x, y0, 10.5, 13)); add(h, c(PAPER), el(h, x, y0, 7.4, 9.4)); spokes(h, x, y0, 10.5, 13, 4, p); add(h, 'k', el(h, x, y0, 1.8, 2.2)); }
  ln(g, [cc.Lx + 2, cc.Ly - 2, -58, -24]); EK.folk(g, c, BLUE, -60, -14, 0.6); EK.folk(g, c, RED, -52, -8, 0.6); // the beam and the two who push
  EK.slab(g, c(DIRT), 21, 13, -13, 6);
  [15, 13, 11, 9].forEach(function (a, k) { // four storeys, each smaller, each under its own eave
    var b = a * 0.8, h = 24 - 2 * k, q = cor(0, y, a, b), w = lq(g, q, a - 2.5, a + 2.5, h * 0.35, h * 0.35 + 7);
    box(g, 0, y, a, b, h, c(PAPER)); add(g, 'k', w); EK.light(g, dark, w);
    if (!k) add(g, 'k', rq(g, q, b - 3, b + 3, 0, 10));
    y -= h; EK.slab(g, c(k % 2 ? BLUE : RED), a + 2.5, b + 2.5, y, 2.5); tops.push([cor(0, y, a + 2.5, b + 2.5), y]); y -= 2.5;
  });
  hip(g, 0, y + 2.5, 9, 7.2, 0, 15, c(YELLOW), 0); ln(g, [0, y - 12, 0, y - 28]); add(g, c(RED), pg(g, [0, y - 28, 14, y - 24.5, 0, y - 21]));
  tops.slice(0, 3).forEach(function (t, k) { // parcels swing from the eaves
    var x = k % 2 ? t[0].Rx - 1 : t[0].Lx + 1, y0 = k % 2 ? t[0].Ry : t[0].Ly;
    EK.sway(g, dark, id + 'p' + k, 2.6 + k * 0.5, 7, function (h) { ln(h, [x, y0, x, y0 + 8]); add(h, c(k === 1 ? YELLOW : DIRT), pg(h, [x - 3.5, y0 + 8, x + 3.5, y0 + 8, x + 3.5, y0 + 14, x - 3.5, y0 + 14])); ln(h, [x - 3.5, y0 + 11, x + 3.5, y0 + 11]); });
  });
  EK.frames(g, dark, id + 'w', 3, 0.9, function (h, p) { wheel(h, cc.Lx + 9, cc.Ly + 9 * K + 4, p); wheel(h, cc.Lx + 34, cc.Ly + 34 * K + 4, p); });
  ln(g, [cc.Fx, cc.Fy - 3, 38, 12]); ln(g, [cc.Fx + 6, cc.Fy - 6, 52, 14]); EK.folk(g, c, YELLOW, 40, 24, 0.6); EK.folk(g, c, PAPER, 54, 26, 0.6); // the ropes and the two who lead and pull
});
