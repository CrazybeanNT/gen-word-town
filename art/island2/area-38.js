// Area 38: custom, work, the way, the self, the same.
function bar(g, x, y, x1, y1, w, col) { var L = Math.sqrt((x1 - x) * (x1 - x) + (y1 - y) * (y1 - y)), nx = -(y1 - y) / L * w, ny = (x1 - x) / L * w; add(g, col, pg(g, [x - nx, y - ny, x1 - nx, y1 - ny, x1 + nx, y1 + ny, x + nx, y + ny])); }
function wheel(g, x, y, r) { var d = '', k; add(g, DIRT, el(g, x, y, r * 0.9, r)); add(g, PAPER, el(g, x, y, r * 0.68, r * 0.76)); for (k = 0; k < 4; k++) { var a = (k + 0.5) * Math.PI / 4; d += pl(g, [x - r * 0.9 * Math.cos(a), y - r * Math.sin(a), x + r * 0.9 * Math.cos(a), y + r * Math.sin(a)]); } add(g, 'ln', d); add(g, 'k', el(g, x, y, 1.6, 1.8)); }

wheel = moving('spin', wheel, 360);

def('nomos', 'metronome tower', grow([1, 1.05, 1.1, 1.08], function (g, T, R, lit) {
  var h = [36, 42, 42, 48][T - 1], a = 11, b = 3.4, z = T > 2 ? 11 : 3, f = cor(0, -z, a, a), t = cor(0, -z - h, b, b), WOOD = '#B9773F', i, s = '';
  function lf(u, q) { var x0 = f.Lx + (f.Fx - f.Lx) * u, y0 = f.Ly + (f.Fy - f.Ly) * u, x1 = t.Lx + (t.Fx - t.Lx) * u, y1 = t.Ly + (t.Fy - t.Ly) * u; return [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q]; }
  if (T > 2) { // the clock it stands on
    var cb = cor(0, 0, 13, 13), cx = cb.Lx + 13, cy = cb.Ly + 13 * K - 5.5, face = el(g, cx, cy, 3.8, 4.2);
    box(g, 0, 0, 13, 13, z, PAPER); add(g, PAPER, face); if (lit) g.lit += face; ln(g, [cx, cy, cx, cy - 3]); ln(g, [cx, cy, cx + 2.2, cy + 1.2]); add(g, 'k', el(g, cx, cy - 3.4, 0.5, 0.5) + el(g, cx + 3, cy, 0.5, 0.5) + el(g, cx, cy + 3.4, 0.5, 0.5) + el(g, cx - 3, cy, 0.5, 0.5)); top(g, 0, 0, 13, 13, z, DIRT);
  } else { box(g, 0, 0, 12.5, 12.5, z, DIRT); top(g, 0, 0, 12.5, 12.5, z, DIRT); }
  add(g, WOOD, pg(g, [f.Lx, f.Ly, f.Fx, f.Fy, t.Fx, t.Fy, t.Lx, t.Ly])); kind(g, 'w');
  var r = pg(g, [f.Fx, f.Fy, f.Rx, f.Ry, t.Rx, t.Ry, t.Fx, t.Fy]); add(g, WOOD, r); kind(g, 'w'); add(g, 'sh', r);
  hip(g, 0, -z, b, b, h, 6, R, 1);
  add(g, PAPER, pg(g, lf(0.3, 0.1).concat(lf(0.7, 0.1), lf(0.7, 0.9), lf(0.3, 0.9)))); // the scale the weight is set against
  for (i = 0; i < (T > 1 ? 5 : 3); i++) { var q = 0.3 + i * (T > 1 ? 0.13 : 0.22); s += pl(g, lf(0.4, q).concat(lf(0.6, q))); }
  add(g, 'ln', s);
  var p = lf(0.5, 0.14), e = lf(0.5, 1), tx = e[0] - 13, ty = e[1] - (T > 1 ? 9 : 5), wx = p[0] + (tx - p[0]) * 0.66, wy = p[1] + (ty - p[1]) * 0.66;
  g.q = 2;
  mv(g, 'tick', p[0], p[1], function () { bar(g, p[0], p[1], tx, ty, 0.8, 'k'); // the arm, caught mid-swing
  if (T > 1) add(g, YELLOW, pg(g, [wx - 4.5, wy - 2.5, wx + 2.5, wy - 4.5, wx + 4, wy + 2.5, wx - 3, wy + 4.5])); else add(g, MUTED, el(g, wx, wy, 2.6, 2.6));
  add(g, 'k', el(g, p[0], p[1], 1.5, 1.5)); }, { a: 40 });
  if (T > 3) { // the key that winds it, and the beat it gives out
    var k0 = [(f.Fx + f.Rx) / 2 + 1, (f.Fy + f.Ry) / 2 - 12];
    ln(g, [k0[0] - 3, k0[1] + 1.6, k0[0] + 5, k0[1] - 2.8]); add(g, YELLOW, el(g, k0[0] + 7.5, k0[1] - 6, 2.6, 3.2) + el(g, k0[0] + 8.5, k0[1] - 0.5, 2.6, 3.2));
    add(g, 'ln', P(g, ['M', tx - 5, ty - 3, 'Q', tx - 8, ty + 3, tx - 6, ty + 9]) + P(g, ['M', tx - 10, ty - 5, 'Q', tx - 14, ty + 3, tx - 11, ty + 12]));
  }
  g.q = 0;
}));

def('ergon', 'treadwheel', grow([1, 1.04, 1.08, 1.05], function (g, T, R, lit) {
  var r = 14, wx = -7, wy = -r - 2, jh = [32, 44, 46, 52][T - 1], mx = 16, my = 5, WOOD = '#B98A55';
  function frame(x, y) { add(g, WOOD, pg(g, [x - 9, y, x - 5.5, y, x, y - r - 1, x + 5.5, y, x + 9, y, x + 1, y - r - 5, x - 1, y - r - 5])); kind(g, 'w'); }
  if (T > 3) cab(g, -25, -9, 6, 5, 9, R, lit, 'g', 6); // the workshop
  box(g, -4, 2, 17, 8, 2, PAPER); top(g, -4, 2, 17, 8, 2, PAPER); lift(g, -2);
  frame(wx + 5, -2);
  if (T > 2) wheel(g, wx + 7, wy - 4, r); // a second wheel on the same axle
  wheel(g, wx, wy, r);
  g.q = 1; at(g, wx - 1, wy + r * 0.7, 0.85, function (g) { ln(g, [-1.5, -1, -3.5, 3]); ln(g, [1.5, -1, 3.5, 3]); person(g, BLUE); }); g.q = 0; // whoever walks it round
  frame(wx - 3, 4);
  box(g, mx, my, 1.8, 1.8, jh, WOOD); // the hoist it turns
  g.q = 2;
  bar(g, mx - 5, my - jh + 5, mx + 13, my - jh - 5, 1.4, WOOD);
  if (T > 1) ln(g, [mx, my - jh * 0.6, mx + 9, my - jh - 2.5]);
  ln(g, [wx, wy, mx - 5, my - jh + 5]); ln(g, [mx + 12, my - jh - 4, mx + 12, my - jh + 12]);
  add(g, PAPER, pg(g, [mx + 7.5, my - jh + 12, mx + 16.5, my - jh + 12, mx + 16.5, my - jh + 20, mx + 7.5, my - jh + 20]));
  g.q = 0;
  lift(g, 2);
  if (T > 1) { g.q = 1; box(g, mx + 11, my + 7, 4, 4, 4, PAPER); top(g, mx + 11, my + 7, 4, 4, 4, PAPER); if (T > 2) { box(g, mx + 10, my + 3, 3, 3, 4, PAPER); top(g, mx + 10, my + 3, 3, 3, 4, PAPER); } g.q = 0; } // blocks already lifted
}));

def('hodos', 'helter-skelter', grow([1, 1.05, 1.08, 1.08], function (g, T, R, lit) {
  var h = [36, 44, 50, 50][T - 1], r0 = 14, r1 = 6.5, n = [2, 3, 4, 4][T - 1], st = (h - 8) / n, ROAD = '#CFA36A', i;
  function rr(y) { return r0 + (r1 - r0) * -y / h; }
  cyl(g, 0, 0, r0, r1, h, PAPER);
  add(g, 'k', P(g, ['M', -7, 9, 'L', -7, 2, 'Q', -4.5, -2, -2, 3, 'L', -2, 10, 'z']));
  for (i = 0; i < n; i++) { // the road winds down: each turn crosses the front, high on the left and low on the right
    var ya = -h + 5 + i * st, yb = ya + st * 0.55, ra = rr(ya) + 4.5, rb = rr(yb) + 4.5, m = (ya + yb) / 2 + ra * K + 1.5, last = i === n - 1;
    add(g, ROAD, P(g, ['M', -ra, ya, 'Q', 0, m, rb, yb, 'L'].concat(last ? [r0 + 12, 5, 'L', r0 + 7, 9, 'L'] : [], [rb, yb + 5, 'Q', 0, m + 5, -ra, ya + 5, 'z']))); kind(g, 'r');
    add(g, 'p', P(g, ['M', -ra * 0.5, ya + 2 + (m - ya) * 0.75, 'L', 0, (ya + yb) / 2 + (m - (ya + yb) / 2) * 0.5 + 2.4]));
  }
  cone(g, 0, 0, r1 + 3, h, 9, R);
  if (T > 2) { g.q = 1; [[r0 + 13, 11], [-r0 - 7, 7], [r0 + 3, 15]].slice(0, T > 3 ? 3 : 2).forEach(function (q) { add(g, PAPER, P(g, ['M', q[0] - 2.5, q[1], 'L', q[0] - 2.5, q[1] - 5, 'Q', q[0], q[1] - 8.5, q[0] + 2.5, q[1] - 5, 'L', q[0] + 2.5, q[1], 'z'])); ln(g, [q[0] - 1, q[1] - 3.5, q[0] + 1, q[1] - 3.5]); }); g.q = 0; } // milestones
  g.q = 2; ln(g, [0, -h - 9, 0, -h - (T > 3 ? 24 : 13)]);
  if (T > 3) { var y = -h - 24; mv(g, 'flip', 0, y, function () { add(g, RED, pg(g, [0, y, 9, y, 12, y + 2.5, 9, y + 5, 0, y + 5])); add(g, BLUE, pg(g, [0, y + 6, -9, y + 6, -12, y + 8.5, -9, y + 11, 0, y + 11])); add(g, YELLOW, pg(g, [0, y + 12, 7, y + 12, 10, y + 14.5, 7, y + 17, 0, y + 17])); }); } // which way next
  else mv(g, 'beat', 0, -h - 13, function () { add(g, YELLOW, el(g, 0, -h - 13, 2, 2)); });
  g.q = 0;
}));

def('autos', 'robot house', grow([1, 1.04, 1.08, 1.05], function (g, T, R, lit) {
  var au = 11, av = 9, h = [17, 18, 19, 19][T - 1], hz = T > 3 ? 5 : 0, b = [0, -hz, au, av], c = cor(0, -hz, au, av), hh = 12, hb = [0, -hz - h, 8, 7], hc = cor(0, -hz - h, 8, 7), GREY = '#B9B4AE', ty = -hz - h - hh;
  function arm(sg, up) {
    var x = sg * (au + 2.8), y = -hz + sg * (au + 2.8) * K, z = up ? h - 5 : h - 13, len = up ? 13 : 9;
    box(g, x, y - z, 2.8, 3, len, BLUE); if (up) top(g, x, y - z, 2.8, 3, len, BLUE);
    if (up) { g.q = 2; add(g, RED, pg(g, [x - 5, y - z - len - 8, x - 2.5, y - z - len - 8, x - 2.5, y - z - len - 3.5, x + 2.5, y - z - len - 3.5, x + 2.5, y - z - len - 8, x + 5, y - z - len - 8, x + 5, y - z - len - 1, x - 5, y - z - len - 1])); g.q = 0; }
    else add(g, RED, el(g, x - 0.5, y - z + 1.5, 3, 2.4));
  }
  arm(-1, false);
  if (hz) [-6, 6].forEach(function (u) { box(g, u, u * K, 3.4, av - 2, hz + 1, MUTED); }); // it stands on two feet
  box(g, 0, -hz, au, av, h, GREY); wl(g, b, 0.5, 0, 6.5, 10); // the door in its chest
  if (T > 2) { add(g, PAPER, rq(g, c, 4, 14, h * 0.42, h * 0.42 + 6.5)); [RED, YELLOW, BLUE].forEach(function (col, i) { add(g, col, el(g, c.Fx + 6.2 + i * 2.8, c.Fy - (6.2 + i * 2.8) * K - h * 0.42 - 3.2, 1.2, 1.3)); }); }
  top(g, 0, -hz, au, av, h, GREY);
  box(g, hb[0], hb[1], hb[2], hb[3], hh, GREY); // its head is the attic: two round eyes and a grille
  var e = el(g, hc.Lx + 4.6, hc.Ly + 4.6 * K - 7.6, 2.7, 3) + el(g, hc.Lx + 11.4, hc.Ly + 11.4 * K - 7.6, 2.7, 3);
  add(g, T > 3 ? YELLOW : PAPER, e); if (lit || T > 3) g.lit += e; if (T > 3) g.on = (g.on || '') + e;
  add(g, 'k', el(g, hc.Lx + 5, hc.Ly + 5 * K - 7.4, 1, 1.1) + el(g, hc.Lx + 11.8, hc.Ly + 11.8 * K - 7.4, 1, 1.1));
  add(g, PAPER, lq(g, hc, 4, 12, 1.2, 3.6)); add(g, 'ln', pl(g, [hc.Lx + 6.7, hc.Ly + 6.7 * K - 1.2, hc.Lx + 6.7, hc.Ly + 6.7 * K - 3.6]) + pl(g, [hc.Lx + 9.3, hc.Ly + 9.3 * K - 1.2, hc.Lx + 9.3, hc.Ly + 9.3 * K - 3.6]));
  top(g, hb[0], hb[1], hb[2], hb[3], hh, R);
  if (T > 2) { box(g, hc.Lx - 0.5, hc.Ly - 5, 1.5, 1.5, 3.4, RED); box(g, hc.Rx - 1, hc.Ry - 5, 1.5, 1.5, 3.4, RED); } // ear bolts
  g.q = 2; ln(g, [0, ty, 0, ty - 8]); add(g, RED, el(g, 0, ty - 9.5, 2.2, 2.2));
  if (T > 3) { ln(g, [-4, ty + 1, -7, ty - 6]); ln(g, [4, ty + 1, 7, ty - 6]); add(g, YELLOW, el(g, -7.4, ty - 7, 1.7, 1.7) + el(g, 7.4, ty - 7, 1.7, 1.7)); }
  g.q = 0;
  mv(g, 'swing', au + 2.8, (au + 2.8) * K - hz - (T > 1 ? h - 5 : h - 13), function () { arm(1, T > 1); }, { a: 12 });
}));

def('homos', 'odd-one-out row', grow([1.05, 1.05, 1.05, 1.05], function (g, T, R, lit) {
  var n = [4, 5, 5, 5][T - 1], odd = [2, 1, 3, 2][T - 1], L = 22, st = 2 * L / n, a = st / 2 - 1.1, av = 6, h = T > 2 ? 16 : 10, i, drs = '';
  for (i = 0; i < n; i++) {
    var u0 = -L + st * (i + 0.5), x = u0 + 2, y = u0 * K - 3;
    function p(u, v, z) { return [x + u - v, y + (u + v) * K - z]; }
    if (i === odd) { // the one that will not match: round, blue and twice the height
      var r = 5.6, th = h + 13;
      cyl(g, x, y, r, r, th, BLUE); drs += pg(g, [x - 2, y + r * K, x + 2, y + r * K, x + 2, y - 5, x - 2, y - 5]);
      var w = el(g, x, y - 13, 2.4, 2.6) + (T > 2 ? el(g, x, y - 21, 2.4, 2.6) : ''); add(g, YELLOW, w); if (lit) g.lit += w;
      dome(g, x, y, r + 1.4, th, R === RED ? PAPER : RED); g.q = 2; ln(g, [x, y - th - 6, x, y - th - 13]);
      if (T > 1) mv(g, 'wave', x, y - th - 14, function () { add(g, BLUE, pg(g, [x, y - th - 14, x + 7, y - th - 11.5, x, y - th - 9])); }); else mv(g, 'beat', x, y - th - 13, function () { add(g, YELLOW, el(g, x, y - th - 13, 1.8, 1.8)); });
      g.q = 0;
    } else { // the same front, door and gable every time
      add(g, PAPER, pg(g, p(a, av, 0).concat(p(a, -av, 0), p(a, -av, h), p(a, av, h)))); kind(g, 'w');
      add(g, 'sh', pg(g, p(a, av, 0).concat(p(a, -av, 0), p(a, -av, h), p(a, av, h))));
      add(g, R, pg(g, p(a + 1, av + 1, h - 1.5).concat(p(a + 1, -av - 1, h - 1.5), p(0, -av - 1, h + 8), p(0, av + 1, h + 8)))); kind(g, 'r');
      add(g, PAPER, pg(g, p(-a, av, 0).concat(p(a, av, 0), p(a, av, h), p(0, av, h + 7), p(-a, av, h)))); kind(g, 'w');
      drs += pg(g, p(-1.6, av, 0).concat(p(1.6, av, 0), p(1.6, av, 6.5), p(-1.6, av, 6.5)));
      if (T > 2) { var q = pg(g, p(-1.6, av, 10).concat(p(1.6, av, 10), p(1.6, av, 14), p(-1.6, av, 14))); drs += q; if (lit) g.lit += q; } // a second floor, on all of them
    }
  }
  add(g, 'k', drs); // every door alike
  if (T > 3) { g.q = 1; add(g, 'ln', pl(g, [-L - 9, -L * K + 5, L - 9, L * K + 5]) + pl(g, [-L - 9, -L * K + 8, L - 9, L * K + 8]) + pl(g, [-L - 9, -L * K + 10, -L - 9, -L * K + 4]) + pl(g, [-9, 10, -9, 4]) + pl(g, [L - 9, L * K + 10, L - 9, L * K + 4])); g.q = 0; } // one fence for all of them
}));

ENV.P.plateaucypress = function (g) { ln(g, [0, 1, 0, -4]); add(g, '#3F6B45', P(g, ['M', -4, -3, 'Q', -5.5, -19, 0, -31, 'Q', 5.5, -19, 4, -3, 'z'])); add(g, 'sh', P(g, ['M', 0, -31, 'Q', 5.5, -19, 4, -3, 'L', 1, -3, 'z'])); };
ENV.P.plateauwall = function (g) { box(g, 0, 0, 13, 1.6, 3.6, '#E4D3A2'); top(g, 0, 0, 13, 1.6, 3.6, '#E4D3A2'); add(g, 'ln', pl(g, [-9, -2, -9, 1.5]) + pl(g, [-2, 1.8, -2, 5.3]) + pl(g, [5, 5.6, 5, 9.1])); };
ENV.P.plateaugrass = function (g) { add(g, '#F0D77A', pg(g, [-6, 1, -5, -6, -2.5, -1, 0, -8, 2.5, -1, 5, -6, 6, 1])); };
ENV.B.plateaudust = function () { return '<path d="M-6 -15h12M-4 -10h9M-3 -5h5M-1 0h2" fill="none" stroke="#F6E9BE" stroke-width="2.6" stroke-linecap="round"/>'; };
env('plateau', { ground: '#CDAE4C', speck: '#B39538', shape: '+', arms: ['u-', 'u+'], only: ['v-', 'v+'], hub: [0, 0, 30, 14],
  layers: [[INK, 36], ['#EBD49C', 32], ['#C29F5C', 32, ' stroke-dasharray="1.5 11" stroke-linecap="butt"']], // ochre flags and their joints
  foot: { col: '#EBD49C', edge: 1, joints: '#C29F5C' }, bead: { kind: 'plateaudust', n: 3, dur: 30 },
  props: [[0.3, -1.05, 'plateaucypress'], [0.2, 1.12, 'plateaucypress'], [-1.14, -0.36, 'plateaucypress'], [1.12, 0.4, 'plateauwall'], [0.34, 0.44, 'plateaugrass'], [-1.1, 0.36, 'plateaugrass']] });

function oval(g, r, y, n) { var a = [], i; for (i = 0; i < n; i++) a.push(r * Math.cos(i * 2 * Math.PI / n), y + r * K * Math.sin(i * 2 * Math.PI / n)); return pg(g, a); }
epic(38, 'The Plateau Labyrinth', 'Every way looks the same as the other; the rule is, you work it out yourself', EK.AT_R, function (g, c, dark, id) {
  var rs = [39, 28, 17], y = 0, top0 = -15, H = 86, ty = top0 - H;
  rs.forEach(function (r, k) { // ring inside ring, each a step higher, every gate like every other
    var a = [], i, n = k ? 12 : 16, d = '';
    for (i = 0; i <= n / 2; i++) a.push(r * Math.cos(i * 2 * Math.PI / n), y + r * K * Math.sin(i * 2 * Math.PI / n));
    for (i = n / 2; i >= 0; i--) a.push(r * Math.cos(i * 2 * Math.PI / n), y - 8 + r * K * Math.sin(i * 2 * Math.PI / n));
    add(g, c(PAPER), pg(g, a)); add(g, c(PAPER), oval(g, r, y - 8, n)); add(g, c('#B98A3C'), oval(g, r - 3.5, y - 5.5, n));
    [[-0.55, 0.1, 0.62], [-0.3, 0.45], [0.1]][k].forEach(function (t) { var x = t * r, yy = y + Math.sqrt(1 - t * t) * r * K - 0.5; add(g, 'k', P(g, ['M', x - 2.6, yy, 'L', x - 2.6, yy - 3.6, 'Q', x, yy - 7.4, x + 2.6, yy - 3.6, 'L', x + 2.6, yy, 'z'])); });
    [0.9, 2.4, 3.7, 5.3].forEach(function (t) { t += k; d += pl(g, [(r - 3.5) * Math.cos(t), y - 5.5 + (r - 3.5) * K * Math.sin(t), (r - 11) * Math.cos(t), y - 5.5 + (r - 11) * K * Math.sin(t)]); }); add(g, 'ln', d); // dead ends
    y -= 5;
  });
  EK.frames(g, dark, id + 'w', 4, 6, function (h, p) { var a = Math.PI * (0.2 + 0.6 * p); EK.folk(h, c, BLUE, 31.5 * Math.cos(a), -4.5 + 31.5 * K * Math.sin(a), 0.42); }); // still working it out
  EK.drum(g, c(PAPER), 7.5, 6, top0, H);
  [0, 1, 2].forEach(function (i) { var ya = ty + 14 + i * 20, yb = ya + 10, m = (ya + yb) / 2 + 5; add(g, c('#CFA36A'), P(g, ['M', -9.5, ya, 'Q', 0, m, 10, yb, 'L', 10, yb + 4, 'Q', 0, m + 4, -9.5, ya + 4, 'z'])); }); // the way up winds round it
  EK.slab(g, c(RED), 8, 8, ty, 3);
  ln(g, [6, ty + 8, 24, ty + 8]); ln(g, [6, ty + 16, 18, ty + 8]);
  EK.sway(g, dark, id + 'm', 2, 12, function (h) { ln(h, [22, ty + 8, 22, ty + 36]); add(h, c(YELLOW), el(h, 22, ty + 39, 4.5, 4.5)); }); // a beat to keep to
  EK.folk(g, c, RED, 0, ty - 3, 0.75); ln(g, [3, ty - 12, 9, ty - 22]); ln(g, [9, ty - 22, 9, ty - 34]);
  var lamp = el(g, 9, ty - 36, 3, 3); add(g, c(YELLOW), lamp); EK.light(g, dark, lamp);
});
