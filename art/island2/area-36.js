// a true ring: the inner ellipse runs the other way round, so it stays see-through
function hoop(g, x, y, rx, ry, w, col) { var a = n1((rx - w) * g.s), b = n1((ry - w) * g.s); add(g, col, el(g, x, y, rx, ry) + 'M' + X(g, x - rx + w) + ' ' + Y(g, y) + 'a' + a + ' ' + b + ' 0 1 1 ' + n1(2 * a) + ' 0a' + a + ' ' + b + ' 0 1 1 ' + n1(-2 * a) + ' 0z'); }
function beam(g, x0, y0, x1, y1, w, col) { add(g, col, pg(g, [x0 - w, y0, x0 + w, y0, x1 + w, y1, x1 - w, y1])); }
function ladder(g, x0, y0, x1, y1, n) { var s = pl(g, [x0 - 1.8, y0, x1 - 1.8, y1]) + pl(g, [x0 + 1.8, y0, x1 + 1.8, y1]), i; for (i = 1; i < n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; s += pl(g, [x - 1.8, y, x + 1.8, y]); } add(g, 'ln', s); }
function petals(g, x, y, r, n, col) { var a = [], i; for (i = 0; i < 2 * n; i++) { var q = i % 2 ? r * 0.66 : r, t = i * Math.PI / n; a.push(x + q * Math.cos(t), y + q * Math.sin(t)); } add(g, col, pg(g, a)); }
function lift2(g, x, y) { lift(g, y, x); return g; }

def('thesis', 'shelf tower', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var au = [13, 14, 15, 16][T - 1], av = 6, rows = T + 1, sh = 14, H = rows * sh, c = cor(0, 0, au, av), i, k;
  function side(t) { box(g, t, t * K, 1.2, av, H, PAPER); }
  function jar(t, z, n) {
    var x = 0, y = 0, col = [RED, BLUE, YELLOW, PAPER][n % 4]; lift(g, t * K - z, t); g.s *= 1.6;
    if (n % 2) add(g, col, pg(g, [x - 2.8, y, x + 2.8, y, x + 2.8, y - 4, x + 1.2, y - 5.5, x + 1.2, y - 7.5, x - 1.2, y - 7.5, x - 1.2, y - 5.5, x - 2.8, y - 4]));
    else add(g, col, pg(g, [x - 2.4, y, x + 2.4, y, x + 3.2, y - 5, x - 3.2, y - 5]));
    g.s /= 1.6; lift(g, z - t * K, -t);
  }
  add(g, DIRT, lq(g, cor(av, -K * av, au, 0), 0, 2 * au, 0, H)); kind(g, 'w'); // the back board; the front stands open
  side(-au + 1.2);
  for (i = 0; i < rows; i++) {
    box(g, 0, -i * sh, au - 2, av, 1.5, PAPER); top(g, 0, -i * sh, au - 2, av, 1.5, PAPER);
    g.q = 2; for (k = 0; k < 2; k++) if ((i + k) % 5 !== 4) jar((k + 0.5) * (au - 3) - au + 3, i * sh + 1.5, i * 2 + k); g.q = 0;
  }
  side(au - 1.2);
  box(g, 0, -H, au + 1, av + 1, 2.5, R); top(g, 0, -H, au + 1, av + 1, 2.5, R);
  if (T > 3) { add(g, R, pg(g, [c.Lx - 1, c.Ly - H - 2.5, c.Fx - 1, c.Fy - H - 2.5, (c.Lx + c.Fx) / 2 - 1, (c.Ly + c.Fy) / 2 - H - 13])); kind(g, 'r'); }
  g.q = 2;
  if (T > 1) mv(g, 'drift', 0, 0, function () { ladder(g, c.Lx + 3, c.Ly + 9, c.Lx + 8, c.Ly + 8 * K - H * 0.62, T + 3); }, { far: [au * 0.7, au * 0.7 * K] });
  if (T > 3) ladder(g, c.Fx - 9, c.Fy + 4, c.Fx - 5, c.Fy - 5 * K - H * 0.4, 5);
  if (T > 2) amphora(g, c.Fx + 7, c.Fy - 1, 11);
  g.q = 0;
}));

def('agog', 'schoolhouse', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var au = 14, av = 8, h = [20, 20, 21, 22][T - 1], rh = 7, cx = -1, cy = -4, b = [cx, cy, au, av], c = cor(cx, cy, au, av), ph = h + [5, 8, 10, 12][T - 1], i, s = '';
  function bell(x, y) { g.q = 2; mv(g, 'swing', x, y - 6.5, function () { add(g, YELLOW, P(g, ['M', x - 3, y, 'Q', x - 2.6, y - 6, x, y - 6.5, 'Q', x + 2.6, y - 6, x + 3, y, 'z'])); add(g, 'k', el(g, x, y + 0.8, 1.1, 1.1)); }, { a: 24 }); g.q = 0; }
  function pencil(x, y, col) { // the end posts are giant pencils, points up
    add(g, col, pg(g, [x - 4.2, y - 1, x, y + 1.2, x + 4.2, y - 1, x + 4.2, y - ph, x - 4.2, y - ph])); kind(g, 'w'); ln(g, [x, y, x, y - ph + 1]);
    add(g, '#F3D9A8', pg(g, [x - 4.2, y - ph, x - 2.1, y - ph + 1.5, x, y - ph, x + 2.1, y - ph + 1.5, x + 4.2, y - ph, x, y - ph - 13])); add(g, 'k', pg(g, [x - 1.8, y - ph - 7.5, x + 1.8, y - ph - 7.5, x, y - ph - 13]));
  }
  if (T > 1) { // the belfry stands behind the hall and over it
    var tx = cx - 1, ty = cy - 11, th = h + rh + (T > 2 ? 16 : 10), tb = cor(tx, ty, 5, 5);
    box(g, tx, ty, 5, 5, th, PAPER); add(g, 'k', lq(g, tb, 2, 8, th - 10, th - 2)); bell(tb.Lx + 5, tb.Ly + 5 * K - th + 9.5); hip(g, tx, ty, 5, 5, th, 8, R, 1.5);
  }
  box(g, cx, cy, au, av, h, PAPER); wr(g, b, 0.5, 0, 6, 10);
  gable(g, cx, cy, au, av, h, rh, R, PAPER, 1.5);
  add(g, DIRT, lq(g, c, 5.5, 26, 1, h - 2)); add(g, '#2F5D4A', lq(g, c, 7, 24.5, 3, h - 4)); // the long wall is the blackboard
  function bd(d, z) { return [c.Lx + d, c.Ly + d * K - z]; }
  add(g, 'p', pg(g, bd(9, 5).concat(bd(9, 9.5), bd(11.5, 13), bd(14, 9.5), bd(14, 5))) + pg(g, bd(16.5, 12).concat(bd(22.5, 12), bd(22.5, 10.4), bd(16.5, 10.4))) + pg(g, bd(16.5, 7.5).concat(bd(21, 7.5), bd(21, 5.9), bd(16.5, 5.9)))); // a chalk house and two chalk lines
  if (T < 2) { // a bell cot on the ridge
    var x = cx, y = cy - h - rh;
    ln(g, [x - 4.5, y - 2, x - 4.5, y - 11]); ln(g, [x + 4.5, y + 2.5, x + 4.5, y - 11]); bell(x, y - 2.5); add(g, R, pg(g, [x - 7.5, y - 10.5, x + 7.5, y - 10.5, x, y - 17])); kind(g, 'r');
  }
  pencil(c.Lx, c.Ly, RED); pencil(c.Rx, c.Ry, BLUE);
  for (i = 1; i < 4; i++) s += el(g, c.Fx + av + 3 + i * 4, c.Fy - av * K + (3 + i * 4) * K + (i % 2 ? 2 : -1.6), 2, 1.2); // small feet, all led the same way
  g.q = 1; add(g, 'k', s);
  if (T > 2) { [[-14, 9], [-6, 13]].slice(0, T - 1).forEach(function (q) { box(g, q[0], q[1], 3.5, 2, 3.5, DIRT); top(g, q[0], q[1], 3.5, 2, 3.5, DIRT); }); } // desks set out for a lesson
  g.q = 0;
  if (T > 3) { pflag(g, 14, 15, 26, RED); person(lift2(g, 8, 17), BLUE); lift2(g, -8, -17); }
}));

def('pher', 'ferris wheel', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var r = [14, 19, 23, 26][T - 1], n = [4, 6, 8, 8][T - 1], hy = -r - 8, i, s = '', lamps = '';
  box(g, 0, 3, 14, 6, 3, '#B9B4AE'); top(g, 0, 3, 14, 6, 3, '#B9B4AE');
  beam(g, -r * 0.55 + 4, -2, 3, hy - 2, 1.5, MUTED); beam(g, r * 0.55 + 4, -2, 3, hy - 2, 1.5, MUTED); // the far frame
  mv(g, 'turn', 0, hy, function () { hoop(g, 0, hy, r, r, 2.4, RED);
  if (T > 1) add(g, 'ln', el(g, 0, hy, r * 0.5, r * 0.5));
  for (i = 0; i < n; i++) { var a = (i + 0.5) * 2 * Math.PI / n; s += pl(g, [0, hy, (r - 2) * Math.cos(a), hy + (r - 2) * Math.sin(a)]); }
  add(g, 'ln', s); }, { a: 360 });
  g.q = 2;
  for (i = 0; i < n; i++) { // each car hangs level wherever the wheel has carried it
    var t = (i + 0.5) * 2 * Math.PI / n, x = r * Math.cos(t), y = hy + r * Math.sin(t), col = [BLUE, YELLOW, RED, PAPER][i % 4];
    mv(g, 'orbit', 0, 0, function () { ln(g, [x, y, x, y + 2.5]); add(g, col, pg(g, [x - 4, y + 2.5, x + 4, y + 2.5, x + 4, y + 5, x + 3, y + 5, x + 3, y + 10, x - 3, y + 10, x - 3, y + 5, x - 4, y + 5])); }, { orbit: [r * Math.cos(t), r * Math.sin(t), r * Math.sin(t), r * Math.cos(t)] });

    if (T > 3) lamps += el(g, r * Math.cos(t + Math.PI / n), hy + r * Math.sin(t + Math.PI / n), 1.8, 1.8);
  }
  if (T > 3) { mv(g, 'turn', 0, hy, function () { add(g, YELLOW, lamps); }, { a: 360 }); g.lit += lamps; g.on = (g.on || '') + lamps; }
  g.q = 0;
  beam(g, -r * 0.55, 3, 0, hy, 1.7, PAPER); kind(g, 'w'); beam(g, r * 0.55, 3, 0, hy, 1.7, PAPER); kind(g, 'w');
  disc(g, YELLOW, 0, hy, 3);
  if (T > 2) cab(g, 19, 7, 4, 4, 8, R, lit, 'h', 5);
  if (T > 3) crowd(g, [-14, 13, -8, 15], BLUE);
}));

def('trop', 'sunflower tower', grow([1.15, 1.1, 1.05, 1], function (g, T, R, lit) {
  var h = [28, 38, 46, 52][T - 1], hr = [11, 12, 13, 14][T - 1], LEAF = '#5FB04A', i;
  function leaf(y, d, s) { add(g, LEAF, P(g, ['M', d * 3, y, 'Q', d * 9 * s, y - 9 * s, d * 17 * s, y - 4 * s, 'Q', d * 10 * s, y + 3 * s, d * 3, y, 'z'])); kind(g, 't'); add(g, 'ln', pl(g, [d * 3, y, d * 13 * s, y - 3.5 * s])); }
  function head(x, y, r) { mv(g, 'swing', x, y + r * 0.6, function () { g.q = 2; petals(g, x, y, r, 9, YELLOW); g.q = 0; add(g, DIRT, el(g, x, y, r * 0.52, r * 0.52)); kind(g, 'r'); add(g, 'k', el(g, x - r * 0.18, y - r * 0.1, 1, 1) + el(g, x + r * 0.2, y - r * 0.15, 1, 1) + el(g, x, y + r * 0.2, 1, 1)); }, { a: 9 }); }
  if (T > 3) { cyl(g, 0, 2, 13, 13, 7, PAPER); cwin(g, 0, 2, 13, 2, 3, 3, 3.5, lit); cone(g, 0, 2, 14.5, 7, 7, DIRT); add(g, 'k', el(g, -6, -6, 1, 1) + el(g, 5, -5.5, 1, 1) + el(g, -1, -3.5, 1, 1) + el(g, 9, -3.5, 1, 1) + el(g, -10, -3.5, 1, 1)); } // a roof tiled with seeds
  if (T > 2) { add(g, 'ln', P(g, ['M', 2, -h * 0.5, 'Q', 16, -h * 0.5, 17, -h * 0.7])); head(17, -h * 0.7 - 5, 7); }
  if (T > 3) { add(g, 'ln', P(g, ['M', -2, -h * 0.62, 'Q', -17, -h * 0.62, -18, -h * 0.84])); head(-18, -h * 0.84 - 5, 7); }
  cyl(g, 0, 0, 6.5, 5, h, LEAF);
  if (T < 4) add(g, 'k', pg(g, [-2, 2.5, 2, 2.5, 2, -5, 0, -6.5, -2, -5]));
  for (i = 1; i < T; i++) { var w = el(g, 0, -h * (0.2 + 0.2 * i), 1.5, 2.2); add(g, 'k', w); if (lit) g.lit += w; }
  leaf(-h * 0.3, -1, 1); leaf(-h * 0.42, 1, 0.9);
  if (T > 1) { leaf(-h * 0.62, -1, 0.75); g.q = 1; person(lift2(g, -11, -h * 0.3 - 4), RED); lift2(g, 11, h * 0.3 + 4); g.q = 0; } // someone out on a leaf
  head(0, -h - hr * 0.55, hr);
}));

def('stasis', 'stilt house', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var L = [15, 20, 22, 24][T - 1], cx = T > 3 ? -8 : 0, cy = 0, c = cor(cx, cy, 9, 7), p = cor(cx, cy - L, 12, 10), WOOD = '#C99A5B', b, s = '', i;
  function leg(x, y, h) { add(g, DIRT, pg(g, [x - 1.1, y, x + 1.1, y, x + 1.1, y - h, x - 1.1, y - h])); kind(g, 'w'); }
  if (T > 3) { // a walkway out to a lookout on its own two legs
    leg(17, -10, L + 6); leg(25, -6, L + 6); box(g, 21, -8 - L - 4, 5, 4, 2, WOOD); top(g, 21, -8 - L - 4, 5, 4, 2, WOOD); hip(g, 21, -8 - L - 6, 4, 3.5, 8, 6, R, 1.5); ln(g, [17, -8 - L - 6, 17, -8 - L - 14]); ln(g, [25.5, -5 - L - 6, 25.5, -5 - L - 14]);
    add(g, WOOD, pg(g, [p.Rx - 4, p.Ry - 2, 16, -8 - L - 6, 18, -8 - L - 3, p.Rx - 2, p.Ry + 1])); add(g, 'ln', pl(g, [p.Rx - 4, p.Ry - 7, 16, -8 - L - 11]));
  }
  leg(c.Bx, c.By, L); leg(c.Lx, c.Ly, L); leg(c.Rx, c.Ry, L); leg(c.Fx, c.Fy, L);
  add(g, 'ln', pl(g, [c.Lx, c.Ly - 2, c.Fx, c.Fy - L + 2]) + pl(g, [c.Fx, c.Fy - 2, c.Rx, c.Ry - L + 2]));
  box(g, cx, cy - L, 12, 10, 2, WOOD); top(g, cx, cy - L, 12, 10, 2, WOOD);
  b = [cx + 1, cy - L - 3, 8, 6.5]; box(g, b[0], b[1], b[2], b[3], 10, PAPER); wl(g, b, 0.5, 0, 4.5, 7.5); wr(g, b, 0.5, 3.5, 4, 4.5, lit);
  if (T > 2) { top(g, b[0], b[1], 9, 7.5, 10, WOOD); b = [cx + 1, cy - L - 13, 6, 5]; box(g, b[0], b[1], b[2], b[3], 8, PAPER); wl(g, b, 0.5, 2.5, 3.5, 4, lit); wr(g, b, 0.5, 2.5, 3.5, 4, lit); gable(g, b[0], b[1], b[2], b[3], 8, 8, R, PAPER, 2); }
  else gable(g, b[0], b[1], b[2], b[3], 10, 8, R, PAPER, 2.2);
  g.q = 2;
  if (T > 1) { for (i = 0; i <= 3; i++) s += pl(g, [p.Fx + i * 6.6, p.Fy - i * 6.6 * K - 2, p.Fx + i * 6.6, p.Fy - i * 6.6 * K - 7]); add(g, 'ln', s + pl(g, [p.Fx, p.Fy - 7, p.Rx, p.Ry - 7])); } // a rail along the open side
  mv(g, 'swing', p.Lx + 9, p.Ly + 9 * K - 1, function () { ladder(g, p.Lx + 5, p.Ly + 5 * K + L + 3, p.Lx + 9, p.Ly + 9 * K - 1, Math.round(L / 4)); }, { a: 7 });
  g.q = 0;
}));

ENV.P.isthmuspinwheel = function (g) { ln(g, [0, 1, 0, -15]); [[RED, 1, 0], [BLUE, 0, 1], [YELLOW, -1, 0], [PAPER, 0, -1]].forEach(function (q) { add(g, q[0], pg(g, [0, -15, q[1] * 7, -15 + q[2] * 7, q[1] * 3.5 - q[2] * 3.5, -15 + q[2] * 3.5 + q[1] * 3.5])); }); add(g, 'k', el(g, 0, -15, 1.2, 1.2)); };
ENV.P.isthmusolive = function (g) { add(g, DIRT, pg(g, [-2.5, 1, 2.5, 1, 5, -8, 9, -13, 6, -14, 1, -9])); add(g, '#9DB08A', el(g, 9, -17, 8, 5.5) + el(g, 15, -13, 6, 4.5) + el(g, 3, -18, 5, 4)); }; // bent by the sea wind
ENV.P.isthmusthyme = function (g) { add(g, '#7FA36B', P(g, ['M', -7, 1, 'Q', -6, -6, 0, -6, 'Q', 6, -6, 7, 1, 'z'])); add(g, '#E79AC3', el(g, -3, -4, 1.4, 1.4) + el(g, 2, -5, 1.4, 1.4) + el(g, 4, -1.5, 1.4, 1.4)); };
ENV.B.pinwheelchild = function (i) { var col = [RED, BLUE, YELLOW][i % 3]; return '<ellipse cy="-4" rx="3.4" ry="4.6" fill="' + col + '"/><circle cy="-11.5" r="3" fill="' + PAPER + '"/><path d="M3 -6L7 -18"/><path d="M7 -18h5l-2.5 -2.5zM7 -18v5l-2.5 -2.5zM7 -18h-5l2.5 2.5zM7 -18v-5l2.5 2.5z" fill="' + [YELLOW, RED, PAPER][i % 3] + '"/>'; };
env('isthmus', { ground: '#E4E7D3', speck: '#CDD2B8', shape: '+', arms: ['v-', 'v+'], only: ['u-', 'u+'], walk: 2, foot: { col: '#FBF8EC', edge: 1, joints: '#CFC9B4' }, moves: true,
  layers: [[INK, 40], ['#3FA7D6', 36], [INK, 26], ['#FBF8EC', 22], ['#CFC9B4', 22, ' stroke-dasharray="1.5 11" stroke-linecap="butt"']], // a white road with the sea lapping at both kerbs
  flow: [[PAPER, 2, '5 21', 5]], bead: { kind: 'pinwheelchild', n: 4, dur: 32 },
  props: [[-1.1, 0.36, 'isthmuspinwheel'], [1.1, 0.46, 'isthmuspinwheel'], [-0.36, 0.4, 'isthmusolive'], [0.4, -0.38, 'isthmusolive'], [-0.28, 1.02, 'isthmusthyme'], [0.3, -1.0, 'isthmusthyme'], [1.14, -0.46, 'isthmusthyme'], [-1.16, -0.46, 'column']] });

epic(36, 'The Great Gyroscope', 'Set it down and it leads itself round, carried by its own turning, and stands', EK.AT_R, function (g, c, dark, id) {
  var BR = '#C9962B', cy = -93;
  EK.slab(g, c('#B9B4AE'), 26, 22, 0, 5); EK.slab(g, c(PAPER), 19, 16, -5, 5);
  [[-18, -3, RED], [15, 1, BLUE]].forEach(function (q) { add(g, c(q[2]), pg(g, [q[0] - 3, q[1], q[0] + 3, q[1], q[0] + 4, q[1] - 6, q[0] + 1.5, q[1] - 8, q[0] + 1.5, q[1] - 10, q[0] - 1.5, q[1] - 10, q[0] - 1.5, q[1] - 8, q[0] - 4, q[1] - 6])); }); // jars put down on the step
  EK.drum(g, c(PAPER), 8.5, 6.5, -10, 38); add(g, 'ln', pl(g, [-3.5, -12, -3, -46]) + pl(g, [0.5, -10, 0.5, -45]) + pl(g, [4.5, -12, 4, -46]));
  EK.slab(g, c(PAPER), 9, 9, -48, 4); add(g, c(MUTED), pg(g, [-4, -52, 4, -52, 0, -56])); // the one point it stands on
  hoop(g, 0, cy, 34, 12, 3, c(BLUE));
  beam(g, 0, cy + 38, 0, cy - 38, 1.6, c(MUTED));
  EK.frames(g, dark, id + 'r', 6, 1.5, function (h, p) { hoop(h, 0, cy, Math.max(4.5, 28 * Math.abs(Math.cos(p * Math.PI))), 28, 3, c(RED)); }); // the ring that turns inside
  EK.frames(g, dark, id + 's', 2, 0.5, function (h, p) { var a = [], k; for (k = 0; k < 20; k++) { var q = k % 2 ? 9 : 14, t = (k + p) * Math.PI / 10; a.push(q * Math.cos(t), cy + q * 0.5 * Math.sin(t)); } add(h, c(YELLOW), pg(h, a)); add(h, c(DIRT), el(h, 0, cy, 7, 3.5)); }); // the rotor, a flower head spinning
  hoop(g, 0, cy, 37, 37, 3.6, c(BR));
  add(g, c(BR), el(g, 0, cy - 39, 3.5, 3.5));
  [-1, 1].forEach(function (d, k) { // a car rides each side of the great ring
    var x = d * 35.5, y = cy + 2;
    EK.sway(g, dark, id + 'c' + k, 2.4 + k * 0.6, 6, function (h) { ln(h, [x, y, x, y + 7]); add(h, c(k ? YELLOW : RED), pg(h, [x - 5, y + 7, x + 5, y + 7, x + 5, y + 10, x + 4, y + 10, x + 4, y + 17, x - 4, y + 17, x - 4, y + 10, x - 5, y + 10])); var w = pg(h, [x - 2, y + 11, x + 2, y + 11, x + 2, y + 14, x - 2, y + 14]); add(h, 'p', w); EK.light(h, dark, w); });
  });
  ln(g, [34, 22, 34, -8]); add(g, c(RED), pg(g, [34, -8, 46, -4.5, 34, -1])); EK.folk(g, c, BLUE, 38, 24, 0.7); EK.folk(g, c, YELLOW, 48, 20, 0.5); EK.folk(g, c, RED, 56, 17, 0.5); // one leads with a flag, two follow
});
