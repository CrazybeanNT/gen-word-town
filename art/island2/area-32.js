function drop(g, x, y, r, col) { add(g, col, P(g, ['M', x, y - 2.5 * r, 'Q', x - r, y - 1.1 * r, x - r, y, 'Q', x - r, y + r, x, y + r, 'Q', x + r, y + r, x + r, y, 'Q', x + r, y - 1.1 * r, x, y - 2.5 * r, 'z'])); }
function ghost(g, x, y, r) {
  add(g, PAPER, P(g, ['M', x - r, y + r * 1.3, 'L', x - r, y, 'Q', x - r, y - r * 1.3, x, y - r * 1.3, 'Q', x + r, y - r * 1.3, x + r, y, 'L', x + r, y + r * 1.3, 'L', x + r * 0.35, y + r * 0.8, 'L', x - r * 0.3, y + r * 1.3, 'L', x - r * 0.6, y + r * 0.8, 'z']));
  add(g, 'k', el(g, x - r * 0.4, y - r * 0.3, r * 0.2, r * 0.3) + el(g, x + r * 0.4, y - r * 0.3, r * 0.2, r * 0.3));
}
function arch(g, x, y, w, h, t, col) { var q = w - t; add(g, col, P(g, ['M', x - w, y, 'L', x - w, y - h, 'Q', x - w, y - h - w, x, y - h - w, 'Q', x + w, y - h - w, x + w, y - h, 'L', x + w, y, 'L', x + q, y, 'L', x + q, y - h, 'Q', x + q, y - h - q, x, y - h - q, 'Q', x - q, y - h - q, x - q, y - h, 'L', x - q, y, 'z'])); kind(g, 'w'); }

def('am', 'rose arbour', grow([1.1, 1.1, 1.15, 1.15], function (g, T, R, lit) {
  var n = T > 2 ? 3 : T, w = [14, 14, 15, 16][T - 1], h = [13, 16, 18, 20][T - 1], k, i;
  for (k = n - 1; k >= 0; k--) {
    var x = (k - (n - 1) / 2) * 9, y = 8 - (k - (n - 1) / 2) * 5, d = '', m = w - 2.5;
    if (!k) { // the seat for two sits under the nearest arch, so it is drawn before it
      add(g, PAPER, pg(g, [x - 9, y - 12, x + 9, y - 12, x + 9, y - 8, x - 9, y - 8])); add(g, DIRT, pg(g, [x - 10, y - 6, x + 10, y - 6, x + 10, y - 3, x - 10, y - 3])); ln(g, [x - 8, y - 3, x - 8, y + 1]); ln(g, [x + 8, y - 3, x + 8, y + 1]);
      if (T > 1) { crowd(g, [x - 4, y - 5], BLUE); crowd(g, [x + 4, y - 5], YELLOW); }
    }
    arch(g, x, y, w, h, 5, TREE);
    for (i = 0; i < 5; i++) { var a = Math.PI * (i + 0.5) / 5; d += el(g, x + m * Math.cos(a), y - h - m * 0.86 * Math.sin(a), 3, 3); }
    d += el(g, x - m, y - h * 0.4, 3, 3) + el(g, x + m, y - h * 0.4, 3, 3);
    g.q = 2; add(g, k % 2 ? '#F29BB4' : RED, d); g.q = 0;
  }
  if (T > 2) {
    g.q = 2; ln(g, [-22, 22, -22, 10]); ln(g, [-8, 27, -8, 15]); ln(g, [-22, 18, -8, 23]); heart(g, -15, 20, 0.8, RED); heart(g, -15, 17, 0.4, PAPER); g.q = 0;
  }
  if (T > 3) {
    var z = h + w - 6, b = '';
    dome(g, 0, 8, 12, z, TREE);
    [[-7, 3], [0, 2], [7, 3], [-4, 8], [4, 8], [0, 11.5]].forEach(function (q) { b += el(g, q[0], 8 - z - q[1], 2.4, 2.4); });
    g.q = 2; add(g, RED, b); heart(g, 0, 8 - z - 12, 0.5, RED); g.q = 0;
  }
}));

function lean(g, cx, cy, au, av, h, dx, col) { // box() cannot lean: this one's top has slid dx sideways
  var c = cor(cx, cy, au, av);
  function p(x, y, z) { return [x + dx * z / h, y - z]; }
  function q(x0, y0, x1, y1, z0, z1) { return pg(g, p(x0, y0, z0).concat(p(x1, y1, z0), p(x1, y1, z1), p(x0, y0, z1))); }
  var o = { l: function (d0, d1, z0, z1) { return q(c.Lx + d0, c.Ly + d0 * K, c.Lx + d1, c.Ly + d1 * K, z0, z1); }, r: function (d0, d1, z0, z1) { return q(c.Fx + d0, c.Fy - d0 * K, c.Fx + d1, c.Fy - d1 * K, z0, z1); }, at: function (d, z) { return p(c.Lx + d, c.Ly + d * K, z); } };
  var r = o.r(0, 2 * av, 0, h); add(g, col, o.l(0, 2 * au, 0, h) + r); kind(g, 'w'); add(g, 'sh', r);
  return o;
}
function bat(g, x, y) { add(g, 'k', pg(g, [x - 6, y - 1, x - 2.5, y - 3.5, x, y - 1, x + 2.5, y - 3.5, x + 6, y - 1, x + 2.5, y + 0.5, x, y + 2.5, x - 2.5, y + 0.5])); }
ghost = moving('bob', ghost, 0, [0, -5]); bat = moving('wave', bat);
def('tim', 'haunted house', grow([1.1, 1.1, 1.15, 1.15], function (g, T, R, lit) {
  var au = [9, 10, 11, 11][T - 1], av = [8, 9, 9, 10][T - 1], h = [19, 21, 24, 27][T - 1], dx = -5 - T, WALL = '#6A6385', DARK = '#3B3552', w, e;
  if (T > 1) {
    var th = h + 11, t = lean(g, 15, -6, 4.5, 4.5, th, 5, WALL); w = t.l(2.5, 6.5, th * 0.62, th * 0.62 + 6); add(g, YELLOW, w); if (lit) g.lit += w;
    hip(g, 20, -6, 4.5, 4.5, th, 15, DARK, 2.5);
    if (T > 2) { g.q = 2; ghost(g, 31, -th + 2, 4.5); g.q = 0; }
  }
  var m = lean(g, -3, 5, au, av, h, dx, WALL);
    w = m.l(3, 14, h * 0.3, h * 0.3 + 11); add(g, YELLOW, w); if (lit) g.lit += w;
  e = m.at(8.5, h * 0.3 + 5); g.q = 2; ghost(g, e[0], e[1] + 0.5, 3.7);
  e = m.at(14, h * 0.3 + 11); add(g, DIRT, pg(g, [e[0], e[1] + 1, e[0] + 4, e[1] + 4.5, e[0] + 1.5, e[1] + 12, e[0] - 2.5, e[1] + 8.5])); g.q = 0;
  add(g, 'k', m.r(av - 3, av + 3, 0, 11)); add(g, DIRT, m.r(av - 4.5, av + 4.5, 5, 7.5));
  hip(g, -3 + dx, 5, au, av, h, 12 + T, DARK, 2.5);
  g.q = 2; bat(g, -3 + dx + 13, -h - 14);
  if (T > 2) { ghost(g, -27, -h + 2, 4); bat(g, -16, -h - 22); }
  if (T > 3) {
    [[6, 23], [25, 13]].forEach(function (q) { add(g, MUTED, pg(g, [q[0] - 1.8, q[1], q[0] + 1.8, q[1], q[0] + 1.8, q[1] - 12, q[0], q[1] - 15.5, q[0] - 1.8, q[1] - 12])); });
    add(g, 'ln', pl(g, [8, 11.5, 17, 7.5, 17, 16.5, 8, 21.5]) + pl(g, [11, 10.2, 11, 20]) + pl(g, [14, 8.9, 14, 18.4]));
    ghost(g, 33, 4, 3.6);
  }
  g.q = 1;
  if (T > 2) { add(g, 'k', pg(g, [-31, 16, -27.5, 16, -28, 2, -30, 2])); add(g, 'ln', pl(g, [-29, 2, -34, -7]) + pl(g, [-29, 3, -24, -5]) + pl(g, [-32, -3, -36, -3])); }
  g.q = 0;
}));

def('dol', 'teardrop fountain', grow([1.1, 1.15, 1.15, 1.2], function (g, T, R, lit) {
  var S = '#B9B4AE', r = [14, 14, 15, 16][T - 1], dr = [6, 7, 8, 9][T - 1], H = [38, 42, 46, 50][T - 1], by = T > 1 ? -4 : 4, top = by - H, a = r - 2;
  function willow(x, y) { add(g, DIRT, pg(g, [x - 1.8, y, x + 1.8, y, x + 1.4, y - 14, x - 1.4, y - 14])); add(g, '#7FB069', P(g, ['M', x - 10, y - 6, 'Q', x - 13, y - 31, x, y - 31, 'Q', x + 13, y - 31, x + 10, y - 6, 'L', x + 7, y - 15, 'L', x + 4, y - 5, 'L', x + 1.5, y - 15, 'L', x - 1.5, y - 5, 'L', x - 4.5, y - 15, 'L', x - 7.5, y - 5, 'z'])); }
  if (T > 3) { g.q = 1; willow(-23, 0); willow(24, -3); g.q = 0; }
  if (T > 1) { cyl(g, 0, 3, r + 5, r + 5, 3.5, S); g.q = 1; add(g, WATER, el(g, 0, -0.5, r + 3, (r + 3) * K)); g.q = 0; }
  cyl(g, 0, by + 1, r * 0.5, r, 8, S); g.q = 1; add(g, WATER, el(g, 0, by - 7, r - 2, (r - 2) * K)); add(g, 'p', pl(g, [-4, by - 6, 4, by - 6])); g.q = 0;
  add(g, S, P(g, ['M', a, by - 7, 'L', a, top + 10, 'Q', a, top, a - 10, top, 'L', -3, top, 'L', -3, top + 4, 'L', a - 10, top + 4, 'Q', a - 4, top + 4, a - 4, top + 10, 'L', a - 4, by - 7, 'z'])); kind(g, 'w');
  g.q = 2; mv(g, 'bob', 0, 0, function () { ln(g, [0, top + 4, 0, top + 6]); drop(g, 0, top + 5.5 + 2.5 * dr, dr, WATER); add(g, 'p', pl(g, [-dr * 0.45, top + 5.5 + 2.2 * dr, -dr * 0.45, top + 5.5 + 2.9 * dr])); }, { far: [0, 4] });
  if (T > 1) { drop(g, r + 1, -1, 1.8, WATER); drop(g, -r - 1, 0, 1.8, WATER); }
  g.q = 0;
  if (T > 2) {
    var x = -r + 1, y = by - 6; add(g, S, pg(g, [x - 4.5, y, x + 4.5, y, x + 3, y - 11, x - 3, y - 11])); kind(g, 'w'); add(g, S, el(g, x + 1.5, y - 13.5, 3.4, 3.4)); ln(g, [x - 2, y - 9, x + 3, y - 12]);
    g.q = 2; drop(g, x + 5.5, y - 8, 1.5, WATER); g.q = 0;
  }
}));

def('rid', 'jack-in-the-box', grow([1, 1.05, 1.05, 1.05], function (g, T, R, lit) {
  var a = [10, 11, 12, 13][T - 1], h = [13, 15, 16, 18][T - 1], L = [11, 15, 19, 23][T - 1], f = [6.5, 7.5, 8.5, 9.5][T - 1], cy = T > 2 ? 4 : 7, c, i, s = [], x = 0;
  if (T > 2) { box(g, 0, 9, a + 5, a + 5, 3, DIRT); top(g, 0, 9, a + 5, a + 5, 3, DIRT); }
  c = cor(0, cy, a, a); box(g, 0, cy, a, a, h, RED);
  if (T > 1) { for (i = 0; i < 3; i++) { add(g, YELLOW, lq(g, c, (2 * i + 1) * 2 * a / 7, (2 * i + 2) * 2 * a / 7, 0, h)); add(g, YELLOW, rq(g, c, (2 * i + 1) * 2 * a / 7, (2 * i + 2) * 2 * a / 7, 0, h)); } add(g, 'sh', rq(g, c, 0, 2 * a, 0, h)); }
  else star(g, YELLOW, c.Lx + a, c.Ly + a * K - h / 2, 4.5, 2, 5);
  top(g, 0, cy, a, a, h, MUTED);
  add(g, YELLOW, pg(g, [c.Bx, c.By - h, c.Rx, c.Ry - h, c.Rx + 5, c.Ry - h - a * 1.5, c.Bx + 5, c.By - h - a * 1.5]));
  g.q = 2; ln(g, [c.Fx + a, c.Fy - a * K - h / 2, c.Fx + a + 5, c.Fy - a * K - h / 2 - 1, c.Fx + a + 5, c.Fy - a * K - h / 2 - 6]); disc(g, PAPER, c.Fx + a + 5, c.Fy - a * K - h / 2 - 7, 2);
  var y0 = cy - h, n = Math.round(L / 3.2), y = y0 - L - f; s.push(0, y0 + 1);
  for (i = 1; i <= n; i++) s.push(i % 2 ? -4 : 4, y0 - (i - 0.5) * L / n);
  s.push(0, y0 - L); mv(g, 'reel', 0, y0, function () { ln(g, s); }, { a: 1.3 });
  mv(g, 'hoist', 0, 0, function () { if (T > 1) { ln(g, [x - 3, y + f + 3, x - f - 7, y + f - 3]); ln(g, [x + 3, y + f + 3, x + f + 7, y + f - 3]); disc(g, PAPER, x - f - 8, y + f - 4, 2.2); disc(g, PAPER, x + f + 8, y + f - 4, 2.2); }
  add(g, YELLOW, pg(g, [x - f - 3, y + f + 4, x - f * 0.6, y + f - 2, x - f * 0.3, y + f + 4, x, y + f - 1, x + f * 0.3, y + f + 4, x + f * 0.6, y + f - 2, x + f + 3, y + f + 4]));
  add(g, BLUE, pg(g, [x - f * 0.95, y - f * 0.3, x, y - f, x - f * 1.9, y - f * 1.9])); add(g, RED, pg(g, [x + f * 0.95, y - f * 0.3, x, y - f, x + f * 1.9, y - f * 1.9]));
  if (T > 3) add(g, YELLOW, pg(g, [x - f * 0.55, y - f * 0.8, x + f * 0.55, y - f * 0.8, x, y - f * 2.4]));
  face(g, x, y, f, PAPER, true); add(g, RED, el(g, x, y + f * 0.05, f * 0.18, f * 0.18));
  add(g, YELLOW, el(g, x - f * 1.9, y - f * 1.9, 2, 2) + el(g, x + f * 1.9, y - f * 1.9, 2, 2) + (T > 3 ? el(g, x, y - f * 2.4, 2, 2) : '')); }, { far: [0, -0.3 * L] });
  if (T > 2) { pflag(g, c.Lx - 2, c.Ly + 4, h + 10, BLUE); pflag(g, c.Rx + 3, c.Ry + 4, h + 10, YELLOW); }
  if (T > 3) { star(g, YELLOW, -22, y + 6, 4, 1.7, 4); star(g, PAPER, 24, y + 12, 3.5, 1.5, 4); star(g, RED, -17, y - 12, 3, 1.3, 4); }
  g.q = 0;
}));

def('pax', 'hammock house', grow([1.05, 1.1, 1.1, 1.1], function (g, T, R, lit) {
  var w = [15, 17, 18, 19][T - 1], h = [23, 25, 25, 26][T - 1], up = T > 2 ? 19 : 0, TH = '#D8B56A', y0 = 9, yr = y0 - h - up, i;
  function post(x) { add(g, DIRT, pg(g, [x - 1.8, y0, x + 1.8, y0, x + 1.8, yr, x - 1.8, yr])); kind(g, 'w'); }
  function ham(y, col, who) {
    g.q = 2; mv(g, 'sag', 0, y, function () { add(g, col, P(g, ['M', -w, y, 'Q', 0, y + 17, w, y, 'Q', 0, y + 5, -w, y, 'z']));
    if (who) { add(g, who, P(g, ['M', -w * 0.5, y + 3.4, 'Q', 0, y - 3, w * 0.55, y + 3.2, 'Q', 0, y + 7, -w * 0.5, y + 3.4, 'z'])); add(g, PAPER, el(g, -w * 0.5, y + 1, 3, 3)); } });
    g.q = 0;
  }
  g.q = 1; add(g, '#CDBE8A', el(g, 0, y0 + 1, w + 5, 7)); g.q = 0;
  post(-w); post(w);
  ham(y0 - h * 0.62, PAPER, T > 1 ? BLUE : 0);
  if (T > 2) {
    add(g, DIRT, pg(g, [-w - 4, y0 - h, w + 4, y0 - h, w + 4, y0 - h + 3, -w - 4, y0 - h + 3])); kind(g, 't');
    ham(y0 - h - up * 0.72, '#BFE3D0', T > 3 ? RED : 0);
    var s = pl(g, [w + 5, y0, w + 5, y0 - h]) + pl(g, [w + 10, y0, w + 10, y0 - h]); for (i = 1; i < 5; i++) s += pl(g, [w + 5, y0 - i * h / 5, w + 10, y0 - i * h / 5]); g.q = 2; add(g, 'ln', s); g.q = 0;
  }
  add(g, TH, pg(g, [-w - 6, yr + 1, w + 6, yr + 1, w - 5, yr - 11, -w + 5, yr - 11])); kind(g, 'r');
  add(g, 'ln', pl(g, [-w - 1, yr - 3, w + 1, yr - 3]) + pl(g, [-w + 2, yr - 7, w - 2, yr - 7]));
  if (T > 1) lantern(g, w - 5, yr + 1, lit);
  if (T > 3) {
    g.q = 2; pflag(g, 0, yr - 11, 13, PAPER);
    ln(g, [-w - 3, yr + 1, -w - 3, yr + 4]); ln(g, [-w - 6, yr + 4, -w, yr + 4]);
    add(g, MUTED, pg(g, [-w - 6.5, yr + 4, -w - 4.5, yr + 4, -w - 4.5, yr + 11, -w - 6.5, yr + 11]) + pg(g, [-w - 4, yr + 4, -w - 2, yr + 4, -w - 2, yr + 14, -w - 4, yr + 14]) + pg(g, [-w - 1.5, yr + 4, -w + 0.5, yr + 4, -w + 0.5, yr + 9, -w - 1.5, yr + 9]));
    g.q = 0;
  }
}));

ENV.P.moorheather = function (g) { add(g, '#6F8F4A', pg(g, [-8, 1, -5, -6, -1, 0, 4, -7, 8, 1])); add(g, '#B26BC2', el(g, -5, -7, 2.4, 2.8) + el(g, 4, -8, 2.4, 2.8) + el(g, 0, -3, 2, 2.4)); };
ENV.P.moorrain = function (g) { cloud(g, 0, -30, 0.85, '#A9A8BE'); add(g, 'ln', pl(g, [-8, -22, -11, -14]) + pl(g, [-1, -22, -4, -12]) + pl(g, [6, -22, 3, -14])); };
ENV.P.moormist = function (g) { add(g, '#ECE7DA', el(g, -5, -4, 13, 3.2)); add(g, '#ECE7DA', el(g, 6, -9, 10, 2.8)); };
ENV.P.moorsun = function (g) { add(g, '#EBD77C', el(g, 0, 0, 15, 6.5)); add(g, '#B26BC2', el(g, -5, -1, 2, 2.2) + el(g, 5, 1, 2, 2.2)); };
ENV.P.moorbow = function (g) { add(g, RED, half(g, 0, 0, 17, 17, 1)); add(g, YELLOW, half(g, 0, 0, 13, 13, 1)); add(g, BLUE, half(g, 0, 0, 9, 9, 1)); add(g, '#C2A25C', half(g, 0, 0, 5, 5, 1)); };
env('moor', { ground: '#C2A25C', speck: '#9A62A8', lines: [[[0.06, -ENV.E], [-0.1, -0.7], [0.1, -0.35], [0, 0], [-0.1, 0.35], [0.1, 0.7], [-0.06, ENV.E]]].concat(ENV.LINES['-']), arms: ['v-', 'v+'], only: ['u-', 'u+'],
  layers: [[INK, 22], ['#7A5C44', 18], ['#DDD2BC', 9, ' stroke-dasharray="7 7" stroke-linecap="round"']],
  props: [[1.12, -0.32, 'moorsun'], [-1.1, 0.3, 'moorrain'], [-1.12, -0.3, 'moormist'], [1.1, 0.36, 'moorbow'], [0.34, 0.36, 'moorheather'], [-0.34, -0.38, 'moorheather'], [0.3, -1.05, 'moorheather'], [-0.3, 1.05, 'moorheather'], [-0.36, 0.3, 'sheep'], [0.38, -0.3, 'gorse']] });

epic(32, 'The Heart\'s Barometer', 'Its needle swings from fear to laughter, from grief to love, and rests at fair', EK.AT_R, function (g, c, dark, id) {
  var cy = -84, r = 37, S = '#B9B4AE', m = r - 13;
  function spot(k) { var a = (-160 + 35 * k) * Math.PI / 180; return [m * Math.cos(a), cy + m * Math.sin(a)]; }
  EK.slab(g, c(S), 22, 15, 0, 6);
  add(g, c(DIRT), pg(g, [-20, -6, -13, -6, -3, -34, -6, -36]) + pg(g, [20, -6, 13, -6, 3, -34, 6, -36]));
  add(g, c(DIRT), pg(g, [-8, -6, 8, -6, 5, cy + r - 3, -5, cy + r - 3]));
  add(g, c(MUTED), el(g, 3, cy + 2.5, r, r)); add(g, c(YELLOW), el(g, 0, cy, r, r)); add(g, c(PAPER), el(g, 0, cy, r - 5, r - 5));
  var p = spot(0); add(g, c(MUTED), el(g, p[0], p[1], 7, 7)); ghost(g, p[0], p[1], 3.8);
  p = spot(1); drop(g, p[0], p[1] + 3, 4.2, c(WATER));
  p = spot(2); var sun = el(g, p[0], p[1], 5, 5); star(g, c(YELLOW), p[0], p[1], 9, 5.5, 8); add(g, c(PAPER), sun); EK.light(g, dark, sun);
  p = spot(3); heart(g, p[0], p[1] + 7, 0.72, c(RED));
  p = spot(4); face(g, p[0], p[1], 6.5, c(YELLOW), true);
  add(g, 'ln', pl(g, [-r + 6, cy + 10, -r + 12, cy + 8]) + pl(g, [r - 6, cy + 10, r - 12, cy + 8]) + pl(g, [-14, cy + 30, 14, cy + 30]));
  EK.frames(g, dark, id + 'n', 8, 9, function (h, q) { // pose 0 is the one a dark area shows: straight up, at fair
    var a = Math.sin(q * 2 * Math.PI) * 1.2, s = Math.sin(a), k = Math.cos(a);
    add(h, c(RED), pg(h, [-3 * k, cy - 3 * s, 17 * s, cy - 17 * k, 3 * k, cy + 3 * s, -7 * s, cy + 7 * k]));
  });
  add(g, 'k', el(g, 0, cy, 3, 3));
  EK.sway(g, dark, id + 's', 3.2, 9, function (h) { ln(h, [0, cy + r, 0, cy + r + 16]); heart(h, 0, cy + r + 27, 0.6, c(RED)); });
  ln(g, [0, cy - r, 0, cy - r - 14]); add(g, c(PAPER), pg(g, [0, cy - r - 14, 12, cy - r - 10.5, 0, cy - r - 7]));
});
