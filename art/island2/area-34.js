var SAND = '#EBCB85', EARTH = '#B8834F', WOOD = '#D9A766', IRON = '#6E6A78';
function ant(g, x, y, s, leaf) {
  if (leaf) add(g, GRASS, pg(g, [x - s, y - 2 * s, x + 3 * s, y - 8 * s, x + 6 * s, y - 3 * s]));
  add(g, 'k', el(g, x - 2.6 * s, y, 1.8 * s, 1.5 * s) + el(g, x, y, 1.3 * s, 1.2 * s) + el(g, x + 2.4 * s, y - 0.3 * s, 1.5 * s, 1.4 * s));
  add(g, 'ln', pl(g, [x - 2 * s, y + 2.5 * s, x - 0.8 * s, y]) + pl(g, [x + s, y, x + 2 * s, y + 2.5 * s]));
}
ant = moving('drift', tagged(1, ant), 0, [5, 1.5]);

def('labor', 'anthill', grow([1.1, 1.15, 1.15, 1.1], function (g, T, R, lit) {
  var h = [36, 44, 52, 60][T - 1], w = [18, 20, 22, 23][T - 1];
  function mound(x, y, w, h) {
    add(g, EARTH, P(g, ['M', x - w, y, 'Q', x - w * 0.45, y - h * 0.5, x - 2.5, y - h, 'Q', x, y - h - 3, x + 2.5, y - h, 'Q', x + w * 0.45, y - h * 0.5, x + w, y, 'Q', x, y + w * 0.5, x - w, y, 'z'])); kind(g, 'w');
    add(g, 'sh', P(g, ['M', x + 2.5, y - h, 'Q', x + w * 0.45, y - h * 0.5, x + w, y, 'Q', x + w * 0.7, y + w * 0.16, x + w * 0.3, y + w * 0.2, 'Q', x + w * 0.3, y - h * 0.5, x + 2.5, y - h, 'z']));
  }
  function hole(x, y, r) { var d = el(g, x, y, r, r * 1.25); add(g, 'k', d); if (lit) g.lit += d; }
  function ramp(z, up) { add(g, WOOD, P(g, ['M', -w * 0.6 * up, 4 - h * z, 'Q', 0, 6 - h * (z - 0.1), w * 0.46 * up, 4 - h * (z + 0.16), 'L', w * 0.42 * up, 4 - h * (z + 0.22), 'Q', 0, 4 - h * (z - 0.02), -w * 0.56 * up, 4 - h * (z + 0.07), 'z'])); }
  if (T > 1) { mound(-15, 0, 10, h * 0.55); hole(-16, -h * 0.25, 2); }
  if (T > 2) { mound(16, -1, 11, h * 0.7); hole(17, -h * 0.34, 2); }
  mound(0, 4, w, h);
  if (T > 2) ramp(0.2, 1);
  if (T > 3) ramp(0.5, -0.7);
  hole(-3, 5, 3.4); hole(5, 4 - h * 0.42, 2.4); if (T > 1) hole(-4, 4 - h * 0.66, 2);
  ant(g, -w - 6, 9, 1.3, 1); ant(g, w + 3, 11, 1.3, 1); ant(g, -9, 13, 1.2, 0);
  if (T > 1) ant(g, w - 6, 15, 1.2, 1);
  if (T > 2) ant(g, 1, 3 - h * 0.2, 1.1, 1);
  if (T > 3) { // a tiny crane at the peak, lifting a leaf
    g.q = 2; var y = -h + 2; ln(g, [0, y, 0, y - 14]); ln(g, [-5, y - 13, 14, y - 13]); ln(g, [0, y - 5, 9, y - 13]); ln(g, [12, y - 13, 12, y - 6]);
    add(g, GRASS, pg(g, [9, y - 5, 12.5, y - 9, 16, y - 4, 12.5, y - 1])); g.q = 0; ant(g, -4, y - 15.5, 1.1, 0);
  }
}));

def('tex', 'weaver\'s loom', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var au = [13, 16, 18, 20][T - 1], h = [40, 46, 52, 58][T - 1], av = 1.8, cy = 2, c = cor(0, cy, au, av), cz = h * [0.42, 0.48, 0.52, 0.56][T - 1], n = T > 1 ? 7 : 4, i, s = '', cols = [RED, YELLOW, BLUE, PAPER];
  function wp(d, z) { return [c.Lx + d, c.Ly + d * K - z]; }
  function post(u) { var x = u, y = cy + u * K; if (T > 1) box(g, x, y, 2, 6.5, 2.2, DIRT); box(g, x, y, 1.8, 1.8, h, WOOD); }
  post(-au);
  g.q = 2;
  for (i = 0; i <= n; i++) { var d = 3 + (2 * au - 6) * i / n; s += pl(g, wp(d, cz).concat(wp(d, h - 3))); }
  add(g, 'ln', s);
  var k = T > 2 ? 6 : T > 1 ? 4 : 3, z0 = 5, dz = (cz - z0) / k;
  for (i = 0; i < k; i++) add(g, cols[i % (T > 1 ? 4 : 3)], lq(g, c, 3, 2 * au - 3, z0 + i * dz, z0 + (i + 1) * dz));
  if (T > 1) { s = ''; for (i = 0; i < 4; i++) { var m = 3 + (2 * au - 6) * (i + 0.5) / 4, z = z0 + dz * 1.5; s += pg(g, wp(m - 2.6, z).concat(wp(m, z + dz * 0.42), wp(m + 2.6, z), wp(m, z - dz * 0.42))); } add(g, 'k', s); }
  mv(g, 'bob', 0, 0, function () { add(g, 'ln', pl(g, wp(1, cz + 7).concat(wp(2 * au - 1, cz + 7)))); }, { far: [0, -4] });
  g.q = 0;
  box(g, 0, cy - h + 4, au, av, 4, WOOD); top(g, 0, cy - h + 4, au, av, 4, WOOD);
  box(g, 0, cy - 2.5, au, av, 3, WOOD);
  post(au);
  if (T > 3) { // the finished length runs out over the ground
    g.q = 2; var o = [[0, 0], [-5, 6], [-10, 9], [-15, 11]], a = wp(5, 0), b = wp(2 * au - 5, 0);
    for (i = 0; i < 3; i++) add(g, cols[i], pg(g, [a[0] + o[i][0], a[1] + o[i][1], b[0] + o[i][0], b[1] + o[i][1], b[0] + o[i + 1][0], b[1] + o[i + 1][1], a[0] + o[i + 1][0], a[1] + o[i + 1][1]]));
    g.q = 0;
  }
  if (T > 2) { // the shuttle flies across, trailing its thread
    g.q = 2; var p = wp(-7, cz + 3), e = wp(4, cz + 1); mv(g, 'drift', 0, 0, function () { add(g, 'ln', pl(g, [p[0] + 5, p[1] + 3, e[0], e[1]]) + pl(g, [p[0] - 9, p[1] - 6, p[0] - 13, p[1] - 8]) + pl(g, [p[0] - 8, p[1] - 2, p[0] - 13, p[1] - 4.5]));
    add(g, YELLOW, pg(g, [p[0] - 7, p[1] - 4, p[0] - 1, p[1] - 3, p[0] + 7, p[1] + 4, p[0] + 1, p[1] + 3])); }, { far: [16, 16 * K] });
    g.q = 1; add(g, RED, el(g, au + 6, cy + au * K + 4, 3.6, 3.6)); add(g, BLUE, el(g, au + 12, cy + au * K + 1, 3, 3)); g.q = 0;
  }
}));

def('fing', 'sandcastle', grow([1.1, 1.3, 1.3, 1.2], function (g, T, R, lit) {
  function tower(x, y, r, h, fc, shell) {
    var r2 = r * 0.74, d = '', j;
    cyl(g, x, y, r, r2, h, SAND); add(g, SAND, el(g, x, y - h, r2, r2 * K)); kind(g, 't');
    if (r > 6) { for (j = -1; j <= 1; j++) { var bx = x + j * r2 * 0.7, by = y - h + r2 * K * (1 - Math.abs(j) * 0.3); d += pg(g, [bx - r2 * 0.2, by, bx + r2 * 0.2, by, bx + r2 * 0.2, by - r2 * 0.42, bx - r2 * 0.2, by - r2 * 0.42]); }
    add(g, SAND, d); add(g, 'ln', ring(g, x, y - h * 0.78, r * 0.8)); }
    if (shell) { d = half(g, x - r * 0.1, y + r * K - h * 0.42, 2.6, 3.4, 1); add(g, PAPER, d); if (lit) g.lit += d; } // a shell pressed in for a window
    if (fc) { g.q = 2; ln(g, [x, y - h, x, y - h - 11]); mv(g, 'wave', x, y - h - 11, function () { add(g, fc, pg(g, [x, y - h - 11, x + 7.5, y - h - 8.5, x, y - h - 5.5])); }); g.q = 0; }
  }
  function gate(x, y, w, hh) { add(g, 'k', P(g, ['M', x - w, y, 'L', x - w, y - hh, 'Q', x, y - hh - w * 1.6, x + w, y - hh, 'L', x + w, y, 'z'])); }
  g.q = 1; // the bucket and spade that made it
  add(g, RED, pg(g, [-27, 6, -17, 6, -19, 15, -25, 15])); add(g, 'ln', P(g, ['M', -27, 6, 'Q', -22, -2, -17, 6]));
  ln(g, [22, 4, 28, 15]); add(g, BLUE, pg(g, [26, 13, 31, 11.5, 33, 18, 29.5, 19.5]));
  g.q = 0;
  if (T === 1) { tower(0, 2, 13, 26, PAPER); gate(0, 2 + 13 * K, 3, 5); return; }
  var a = T > 2 ? 11 : 10, cy = 2, c = cor(0, cy, a, a), wh = T > 2 ? 10 : 8, kh = [0, 22, 20, 22][T - 1];
  if (T > 3) { top(g, 0, cy, a + 6, a + 6, 0, WATER); top(g, 0, cy, a + 3, a + 3, 0, SAND); }
  if (T > 3) tower(c.Bx, c.By, 4.5, wh + 6);
  box(g, 0, cy, a, a, wh, SAND); teeth(g, 0, cy, a, a, wh, SAND); gate(c.Lx + a, c.Ly + a * K, 2.6, 3.5);
  tower(0, cy - wh + 2, 8, kh, T > 2 ? 0 : PAPER, T > 2);
  if (T > 2) tower(0, cy - wh + 2 - kh, 5, 12, PAPER, T > 3);
  tower(c.Lx, c.Ly, 4.5, wh + 6, T > 3 ? RED : 0); tower(c.Rx, c.Ry, 4.5, wh + 6, T > 3 ? BLUE : 0);
  if (T > 2) tower(c.Fx, c.Fy, 4.5, wh + 4, 0, 1);
  if (T > 3) { g.q = 2; add(g, DIRT, pg(g, [c.Lx + a - 3, c.Ly + a * K, c.Lx + a + 3, c.Ly + a * K + 3, c.Lx + a - 4, c.Ly + a * K + 10, c.Lx + a - 10, c.Ly + a * K + 7])); g.q = 0; } // a driftwood bridge over the moat
}));

def('tend', 'big top', grow([1.05, 1.1, 1.1, 1.05], function (g, T, R, lit) {
  var r = [15, 17, 18, 19][T - 1], h = [9, 10, 11, 12][T - 1], rh = [22, 25, 28, 31][T - 1];
  function rim(x, y, rr, z, i, n) { var t = Math.PI * (1 - i / n); return [x + rr * Math.cos(t), y - z + rr * K * Math.sin(t)]; }
  function pitch(x, y, r, h, rh, col, fc) {
    var n = 7, i, w = '', f = '', a, b;
    cyl(g, x, y, r, r, h, PAPER);
    for (i = 0; i < n; i += 2) { a = rim(x, y, r, 0, i, n); b = rim(x, y, r, 0, i + 1, n); w += pg(g, [a[0], a[1], b[0], b[1], b[0], b[1] - h, a[0], a[1] - h]); }
    add(g, col, w);
    a = rim(x, y, r, 0, 3, n); b = rim(x, y, r, 0, 4, n); w = pg(g, [a[0] + 0.5, a[1], b[0] - 0.5, b[1], (a[0] + b[0]) / 2, a[1] - h + 1.5]); add(g, 'k', w); if (lit) g.lit += w;
    cone(g, x, y, r + 2, h, rh, PAPER);
    for (i = 1; i < n; i += 2) { a = rim(x, y, r + 2, h, i, n); b = rim(x, y, r + 2, h, i + 1, n); f += pg(g, [a[0], a[1], b[0], b[1], x, y - h - rh]); }
    add(g, col, f);
    g.q = 2; ln(g, [x, y - h - rh, x, y - h - rh - 8]); mv(g, 'wave', x, y - h - rh - 8, function () { add(g, fc, pg(g, [x, y - h - rh - 8, x + 8, y - h - rh - 5.5, x, y - h - rh - 3])); });
    if (r > 10) add(g, 'ln', pl(g, [x - r - 2, y - h, x - r - 9, y + 4]) + pl(g, [x + r + 2, y - h, x + r + 9, y + 4]) + pl(g, [x - r * 0.5, y - h + r * K * 0.9, x - r * 0.5 - 4, y + r * K + 6]) + pl(g, [x + r * 0.5, y - h + r * K * 0.9, x + r * 0.5 + 4, y + r * K + 6])); g.q = 0; // guy ropes pull it taut
  }
  var py = -h - rh * 0.72, i;
  if (T > 2) { // king poles behind, strung with pennants
    g.q = 2; [-1, 1].forEach(function (d) {
      var x = d * (r + 8); add(g, WOOD, pg(g, [x - 1.3, 0, x + 1.3, 0, x + 1.3, py, x - 1.3, py])); ln(g, [x, py, 0, -h - rh - 2]);
      for (i = 1; i < 4; i++) { var fx = x - d * (r + 8) * i / 4, fy = py + (-h - rh - 2 - py) * i / 4; add(g, [YELLOW, BLUE, RED][i - 1], pg(g, [fx - 2.4, fy, fx + 2.4, fy, fx, fy + 5.5])); }
    }); g.q = 0;
  }
  pitch(0, -2, r, h, rh, RED, YELLOW);
  if (T > 1) pitch(-r - 3, 12, 7, 6, 11, BLUE, RED);
  if (T > 3) { // the high wire, and one who walks it
    g.q = 2; var x0 = -r - 14, x1 = r + 14, y0 = 14, wy = y0 - 36;
    [x0, x1].forEach(function (x) { add(g, WOOD, pg(g, [x - 1.5, y0, x + 1.5, y0, x + 1.5, wy - 3, x - 1.5, wy - 3])); add(g, RED, pg(g, [x - 4, wy, x + 4, wy, x + 4, wy + 2.5, x - 4, wy + 2.5])); });
    ln(g, [x0, wy, x1, wy]); ln(g, [x0 - 7, y0, x0, wy]); ln(g, [x1 + 7, y0, x1, wy]);
    at(g, 9, wy, 0.8, function (g) { person(g, BLUE); ln(g, [-11, -7, 11, -9]); }); g.q = 0;
  }
}));

def('lig', 'cooperage', grow([1.2, 1.15, 1.15, 1.1], function (g, T, R, lit) {
  var rx = [10, 11, 12, 13][T - 1], ry = [13, 14.5, 16, 17][T - 1], L = [20, 22, 24, 26][T - 1], fx = -L / 2 - 1, fy = 6 - ry + L * K / 2, bx = fx + L, by = fy - L * K, mx = (fx + bx) / 2, my = (fy + by) / 2;
  function hoop(t) { var x = fx + L * t, y = fy - L * K * t, q = ry + 1.6 * (1 - Math.abs(2 * t - 1)); add(g, IRON, P(g, ['M', x - 1.3, y - q, 'Q', x - 1.3 + 2 * rx, y, x - 1.3, y + q, 'L', x + 1.3, y + q, 'Q', x + 1.3 + 2 * rx, y, x + 1.3, y - q, 'z'])); }
  g.q = 1; [0.25, 0.8].forEach(function (t) { var x = fx + L * t + 2, y = fy - L * K * t + ry; add(g, DIRT, pg(g, [x - 6, y + 2.5, x + 9, y + 2.5, x + 6, y - 4, x - 3, y - 4])); }); g.q = 0; // chocks keep it from rolling
  add(g, WOOD, P(g, ['M', fx, fy - ry, 'Q', mx, my - ry - 3.2, bx, by - ry, 'Q', bx + 2 * rx, by, bx, by + ry, 'Q', mx, my + ry + 3.2, fx, fy + ry, 'z'])); kind(g, 'w');
  add(g, 'ln', P(g, ['M', fx + 4, fy - ry * 0.55, 'Q', mx + 5, my - ry * 0.55 - 2.5, bx + 6, by - ry * 0.55, 'M', fx + 6, fy + ry * 0.4, 'Q', mx + 8, my + ry * 0.4 + 1, bx + 7.5, by + ry * 0.4]));
  hoop(0.16); if (T > 1) hoop(0.5); hoop(0.84);
  if (T > 3) { chimney(g, mx + 4, my - ry + 1, 0, 13); smoke(g, mx + 2, my - ry - 18); }
  add(g, '#EFCB92', el(g, fx, fy, rx, ry)); kind(g, 'w');
  add(g, 'ln', pl(g, [fx - rx * 0.5, fy - ry * 0.86, fx - rx * 0.5, fy + ry * 0.86]) + pl(g, [fx + rx * 0.5, fy - ry * 0.86, fx + rx * 0.5, fy + ry * 0.86]));
  var d = P(g, ['M', fx - 3.6, fy + ry - 1.2, 'L', fx - 3.6, fy + 3, 'Q', fx, fy - 2.5, fx + 3.6, fy + 3, 'L', fx + 3.6, fy + ry - 1.2, 'z']); add(g, 'k', d);
  d = el(g, fx, fy - ry * 0.5, 2.4, 2.8); add(g, 'k', d); if (lit) g.lit += d;
  if (T > 1) { barrel(g, bx + rx + 8, 13, 0.85); barrel(g, bx + rx + 2, 20, 0.85); if (T > 2) barrel(g, bx + rx + 6, 6.5, 0.85); }
  if (T > 2) { // the rack of spare hoops
    g.q = 2; var hx = fx - rx - 9, hy = fy + ry + 3; ln(g, [hx, hy, hx, hy - 24]); ln(g, [hx - 7, hy - 22, hx + 7, hy - 22]);
    add(g, 'ln', el(g, hx - 4.5, hy - 16, 3.2, 5.5) + el(g, hx + 4.5, hy - 16, 3.2, 5.5) + el(g, hx, hy - 12, 3.2, 5.5)); g.q = 0;
  }
}));

ENV.P.terraceswall = function (g) { box(g, 0, 0, 20, 1.6, 4, '#CFC8B8'); top(g, 0, 0, 20, 1.6, 4, '#E4DED0'); var c = cor(0, 0, 20, 1.6), s = '', i; for (i = 1; i < 5; i++) s += pl(g, [c.Lx + i * 8, c.Ly + i * 8 * K, c.Lx + i * 8, c.Ly + i * 8 * K - 4]); add(g, 'ln', s); };
ENV.P.terracesrack = function (g) { ln(g, [-11, 0, -11, -16]); ln(g, [11, 6, 11, -10]); ln(g, [-11, -15, 11, -9]); [[-8, RED], [-1, YELLOW], [6, BLUE]].forEach(function (q) { var x = q[0], y = -15 + (x + 11) * 0.27; add(g, q[1], pg(g, [x - 2.6, y - 0.7, x + 2.6, y + 0.7, x + 2.6, y + 12.7, x - 2.6, y + 11.3])); }); };
ENV.P.terracestea = function (g) { var i; for (i = 0; i < 3; i++) { add(g, TREE, el(g, -10 + i * 10, -3 + i * 5.5, 5.5, 4.5)); add(g, GRASS, el(g, -11 + i * 10, -5.5 + i * 5.5, 2.2, 1.6)); } };
env('terraces', { ground: '#B9CC7E', speck: '#A4B96A', shape: '+', arms: ['u-', 'u+'], only: ['v-', 'v+'], hub: [0, 0, 30, 14],
  layers: [[INK, 36], ['#CFC8B8', 32], ['#A9A294', 32, ' stroke-dasharray="1.5 9" stroke-linecap="butt"'], ['#C99A63', 20], ['#B98A55', 20, ' stroke-dasharray="7 9" stroke-linecap="butt"']],
  bead: { kind: 'person', n: 3, dur: 32 },
  props: [[-0.66, -1.13, 'terraceswall'], [0.66, 1.13, 'terraceswall'], [0.7, -1.13, 'terraceswall'], [0.3, -0.42, 'terracesrack'], [-0.32, 0.4, 'terracesrack'], [1.15, 0.42, 'terracestea'], [-1.15, -0.42, 'terracestea'], [0.34, 0.36, 'terracestea'], [-0.36, -0.34, 'bush']] });

epic(34, 'The Gossamer Web', 'Woven, stretched and bound in one night of work, and shaped to fool a fly', EK.AT_R, function (g, c, dark, id) {
  g.s *= 0.76; // small enough to leave the neighbour behind it in view
  var H = 134, PX = 46, cx = 0, cy = -76, n = 12, k, s = '', nodes = [];
  function at2(k, f) { var a = (k + 0.5) * 2 * Math.PI / n; return [cx + 40 * f * Math.cos(a), cy + 50 * f * Math.sin(a)]; }
  function pole(x) {
    var d = x < 0 ? -1 : 1;
    ln(g, [x, -H, x + d * 19, 0]); add(g, 'k', pg(g, [x + d * 17, 0, x + d * 21, 0, x + d * 19, -5])); // guyed and pegged like a tent
    add(g, c(WOOD), pg(g, [x - 3.5, 0, x + 3.5, 0, x + 2.2, -H, x - 2.2, -H]));
    [0.18, 0.5, 0.82].forEach(function (t) { add(g, c(IRON), pg(g, [x - 3.6, -H * t, x + 3.6, -H * t, x + 3.4, -H * t - 3.5, x - 3.4, -H * t - 3.5])); });
    add(g, c(d < 0 ? RED : BLUE), pg(g, [x, -H, x, -H - 10, x + d * 11, -H - 6.5]));
  }
  pole(-PX); pole(PX);
  for (k = 0; k < n; k++) { var e = at2(k, 1); s += pl(g, [cx, cy, e[0], e[1]]); }
  [0.3, 0.55, 0.8, 1].forEach(function (f, j) { var a = []; for (k = 0; k < n; k++) { var p = at2(k, f); a.push(p[0], p[1]); if (j && (k + j) % 2) nodes.push(p); } s += pg(g, a); });
  [[-1, -H + 4, 7], [1, -H + 4, 10], [-1, -22, 4], [1, -22, 1], [-1, -76, 5], [-1, -76, 6], [1, -76, 0], [1, -76, 11]].forEach(function (q) { var p = at2(q[2], 1); s += pl(g, [q[0] * PX, q[1], p[0], p[1]]); });
  add(g, 'ln', s);
  EK.flicker(g, dark, id + 'd', 2.6, 3, function (h, j) { // dew, catching the light
    var d = ''; nodes.forEach(function (p, q) { if (q % 3 === j) d += el(h, p[0], p[1], 2.3, 2.3); });
    add(h, c('#BFE9FF'), d); if (!j) EK.light(g, dark, d);
  });
  var f = at2(9, 0.68); add(g, c(PAPER), el(g, f[0] - 3, f[1] - 2, 3, 2) + el(g, f[0] + 3, f[1] - 2, 3, 2)); add(g, 'k', el(g, f[0], f[1], 2.2, 2.8));
  EK.bob(g, dark, id + 's', 3.2, 3, 1, function (h) {
    var d = '', j; for (j = 0; j < 4; j++) { var yy = cy - 5 + j * 3.5, kx = 10 + (j % 2) * 2, ky = j < 2 ? -7 : 6; d += pl(h, [cx - 3, yy, cx - kx, yy + ky * 0.4, cx - kx - 4, yy + ky * 1.5]) + pl(h, [cx + 3, yy, cx + kx, yy + ky * 0.4, cx + kx + 4, yy + ky * 1.5]); }
    add(h, 'ln', d); add(h, 'k', el(h, cx, cy + 3, 6.5, 7.5) + el(h, cx, cy - 6, 3.8, 3.8)); add(h, c(RED), pg(h, [cx, cy - 1, cx + 2.6, cy + 3, cx, cy + 7, cx - 2.6, cy + 3]));
  });
  ln(g, [-PX, -22, -4, -26, at2(4, 1)[0], at2(4, 1)[1]]);
  EK.sway(g, dark, id + 'c', 3.4, 4, function (h) { // a woven length hung out on the lowest thread
    var x = -34, y = -24; [RED, YELLOW, BLUE].forEach(function (col, j) { add(h, c(col), pg(h, [x, y + j * 5, x + 14, y + j * 5, x + 14, y + j * 5 + 5, x, y + j * 5 + 5])); });
  });
  ant(g, -PX, -44, 1.5, 1); ant(g, -PX - 1, -64, 1.5, 0); ant(g, -PX - 12, 4, 1.5, 1);
  cyl(g, PX - 14, 6, 8, 6, 13, c(SAND)); add(g, c(SAND), el(g, PX - 14, -7, 6, 6 * K)); ln(g, [PX - 14, -7, PX - 14, -17]); add(g, c(PAPER), pg(g, [PX - 14, -17, PX - 7, -14.5, PX - 14, -12])); // a sand tower at its foot
});
