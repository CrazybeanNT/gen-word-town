// a true ring: the inner ellipse runs the other way round, so it stays see-through
function hoop(g, x, y, rx, ry, w, col) { var a = n1((rx - w) * g.s), b = n1((ry - w) * g.s); add(g, col, el(g, x, y, rx, ry) + 'M' + X(g, x - rx + w) + ' ' + Y(g, y) + 'a' + a + ' ' + b + ' 0 1 1 ' + n1(2 * a) + ' 0a' + a + ' ' + b + ' 0 1 1 ' + n1(-2 * a) + ' 0z'); }
function beam(g, x0, y0, x1, y1, w, col) { add(g, col, pg(g, [x0 - w, y0, x0 + w, y0, x1 + w, y1, x1 - w, y1])); }
function ladder(g, x0, y0, x1, y1, n) { var s = pl(g, [x0 - 1.8, y0, x1 - 1.8, y1]) + pl(g, [x0 + 1.8, y0, x1 + 1.8, y1]), i; for (i = 1; i < n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; s += pl(g, [x - 1.8, y, x + 1.8, y]); } add(g, 'ln', s); }
function flutter(g, x, y, s, col) { add(g, col, pg(g, [x, y, x - 5 * s, y - 5 * s, x - 6 * s, y + 2 * s]) + pg(g, [x, y, x + 5 * s, y - 5 * s, x + 6 * s, y + 2 * s])); add(g, 'k', el(g, x, y - s, 0.9 * s, 2.6 * s)); }

flutter = moving('flap', flutter);

def('psyche', 'butterfly pavilion', grow([0.8, 0.9, 1, 1.05], function (g, T, R, lit) {
  var ph = [15, 17, 19, 21][T - 1], y = -ph;
  function wing(d) {
    add(g, R, P(g, ['M', 0, y - 2, 'Q', d * 6, y - 27, d * 27, y - 23, 'Q', d * 35, y - 12, d * 22, y - 2, 'Q', d * 10, y + 3, 0, y + 1, 'z'])); kind(g, 'r');
    if (T > 1) { var w = el(g, d * 21, y - 14, 4.5, 4.5) + el(g, d * 11, y - 9, 2.6, 2.6); add(g, PAPER, w); if (lit) g.lit += w; add(g, 'ln', P(g, ['M', d * 2, y - 3, 'Q', d * 12, y - 16, d * 27, y - 22])); } // glass eyes in each wing
  }
  function hind(d) { add(g, BLUE, P(g, ['M', 0, y, 'Q', d * 21, y - 1, d * 25, y + 10, 'Q', d * 13, y + 15, 0, y + 3, 'z'])); kind(g, 'r'); add(g, YELLOW, el(g, d * 17, y + 7, 2.6, 2.6)); }
  cyl(g, 0, 5, 16, 16, 3, '#B9B4AE'); add(g, '#B9B4AE', el(g, 0, 2, 16, 16 * K)); kind(g, 't');
  beam(g, -7, -3, -7, y, 1.2, PAPER); beam(g, 7, -3, 7, y, 1.2, PAPER);
  if (T > 3) lantern(g, 0, y + 2, lit);
  beam(g, -12, 4, -12, y, 1.3, PAPER); kind(g, 'w'); beam(g, 12, 4, 12, y, 1.3, PAPER); kind(g, 'w');
  mv(g, 'flap', 0, y, function () { hind(-1); hind(1);
  wing(-1); wing(1);
  add(g, 'k', el(g, 0, y - 3, 2.4, 8));
  g.q = 2; add(g, 'ln', P(g, ['M', -1, y - 10, 'Q', -3, y - 20, -9, y - 23, 'M', 1, y - 10, 'Q', 3, y - 20, 9, y - 23]));
  if (T > 2) add(g, YELLOW, el(g, -9, y - 23, 2, 2) + el(g, 9, y - 23, 2, 2) + el(g, -29, y - 17, 1.6, 1.6) + el(g, 29, y - 17, 1.6, 1.6) + el(g, -25, y - 7, 1.6, 1.6) + el(g, 25, y - 7, 1.6, 1.6)); });
  g.q = 0;
  if (T > 3) { g.q = 2; flutter(g, -30, y + 12, 0.8, RED); flutter(g, 31, y - 30, 0.8, YELLOW); flutter(g, -24, y - 34, 0.7, PAPER); g.q = 0; }
}));

def('mania', 'crooked house', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var n = Math.min(T, 3), x = -2, z = 0, AU = [11, 9.5, 8], AV = [9, 8, 7], HH = [14, 12, 11], DX = [5, -7, 6], k, c, d;
  function skew(cx, cy, au, av, h, dx, col) { // a box whose top has slid sideways
    var c = cor(cx, cy, au, av), r = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, c.Rx + dx, c.Ry - h, c.Fx + dx, c.Fy - h]);
    (g.boxes || (g.boxes = [])).push([cx + dx / 2, cy, au, av, h, g.ox, g.oy, g.s, col]);
    add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, c.Fx + dx, c.Fy - h, c.Lx + dx, c.Ly - h]) + r); kind(g, 'w'); add(g, 'sh', r); return c;
  }
  function win(wx, wy, t) { var w = pg(g, [wx - 2.5, wy - t, wx + 2.5, wy + 2.7 + t, wx + 2.5 + t, wy - 3.8 + t, wx - 2.5 + t * 2, wy - 6.5 - t]); add(g, 'k', w); if (lit) g.lit += w; }
  function roof(cx, cy, au, av, dx, rh, col) { var c = cor(cx, cy, au, av), r = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, cx + dx, cy - rh]); add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, cx + dx, cy - rh]) + r); kind(g, 'r'); add(g, 'sh', r); }
  if (T > 3) { c = skew(-17, 9, 5, 4, 9, -3, PAPER); win(c.Lx + 3, c.Ly - 1, -1); roof(-20, 0, 6.5, 5.5, 4, 8, R); } // a lean-to that leans
  for (k = 0; k < n; k++) {
    var au = AU[k], av = AV[k], h = HH[k], dx = DX[k];
    c = skew(x, -z, au, av, h, dx, PAPER);
    win(c.Lx + au * 0.6 + dx * 0.4, c.Ly + au * 0.6 * K - h * 0.3, k % 2 ? -1.5 : 1.5); win(c.Lx + au * 1.45 + dx * 0.5, c.Ly + au * 1.45 * K - h * 0.38, k % 2 ? 1.5 : -1.5);
    if (!k) add(g, 'k', pg(g, [c.Fx + av - 3, c.Fy - (av - 3) * K, c.Fx + av + 3, c.Fy - (av + 3) * K, c.Fx + av + 5, c.Fy - (av + 3) * K - 9, c.Fx + av - 1.5, c.Fy - (av - 3) * K - 10.5]));
    else { d = pg(g, [c.Fx + av - 2 + dx * 0.5, c.Fy - (av - 2) * K - h * 0.3, c.Fx + av + 3 + dx * 0.5, c.Fy - (av + 3) * K - h * 0.3 + 1, c.Fx + av + 3 + dx * 0.8, c.Fy - (av + 3) * K - h * 0.82, c.Fx + av - 2 + dx * 0.8, c.Fy - (av - 2) * K - h * 0.82 + 1.5]); add(g, k > 1 ? RED : 'k', d); if (k > 1) add(g, 'k', el(g, c.Fx + av + 1.5 + dx * 0.75, c.Fy - av * K - h * 0.68, 0.9, 0.9)); } // the top door hangs upside down, its knob up high
    x += dx; z += h;
    if (k < n - 1) { c = cor(x, -z, au + 1.5, av + 1.5); add(g, R, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, c.Rx, c.Ry, c.Bx, c.By])); kind(g, 't'); }
  }
  mv(g, 'swing', x, -z, function () { roof(x, -z, AU[n - 1] + 2, AV[n - 1] + 2, -DX[n - 1] * 1.2, 14, R);
  var qx = x - DX[n - 1] * 0.5 - 4, qy = -z - 5, bends = T > 3 ? 4 : 2, a = [qx - 2, qy, qx + 2, qy + 1.5], i;
  for (i = 1; i <= bends; i++) a.push(qx + 2 + (i % 2 ? 3 : -2), qy - i * 5); // the chimney goes up in bends
  for (i = bends; i >= 1; i--) a.push(qx - 2 + (i % 2 ? 3 : -2), qy - i * 5);
  add(g, PAPER, pg(g, a)); kind(g, 'w'); if (T > 2) smoke(g, qx + (bends % 2 ? 3 : -2), qy - bends * 5 - 7); }, { a: 5 });
}));

def('hypnos', 'four-poster inn', grow([0.85, 0.95, 1, 1], function (g, T, R, lit) {
  var au = 15, av = 10, h = [8, 9, 9, 10][T - 1], H = [23, 27, 28, 30][T - 1], c = cor(0, 0, au, av), b = [0, 0, au, av], WOOD = '#8A5A3C', i;
  function post(x, y) { beam(g, x, y, x, y - H, 1.4, WOOD); }
  function drape(x, y) { g.q = 2; mv(g, 'swing', x, y - H, function () { add(g, RED, pg(g, [x - 4, y - H, x + 4, y - H, x + 1.5, y - H * 0.5, x + 3.5, y - 2, x - 3.5, y - 2, x - 1.5, y - H * 0.5])); add(g, YELLOW, pg(g, [x - 2.2, y - H * 0.5 - 1.2, x + 2.2, y - H * 0.5 - 1.2, x + 2.2, y - H * 0.5 + 1.2, x - 2.2, y - H * 0.5 + 1.2])); }, { a: 8 }); g.q = 0; }
  if (T > 3) { // a tower in a nightcap, behind the bed head
    var tx = c.Bx - 4, ty = c.By + 1, th = H + 12;
    cyl(g, tx, ty, 6, 6, th, PAPER); cwin(g, tx, ty, 6, th - 9, 2, 3, 5, lit);
    add(g, RED, P(g, ['M', tx - 7, ty - th, 'Q', tx - 3, ty - th - 19, tx + 12, ty - th - 15, 'Q', tx + 4, ty - th - 9, tx + 7, ty - th, 'z'])); kind(g, 'r');
    add(g, PAPER, pg(g, [tx - 7.5, ty - th + 1.5, tx + 7.5, ty - th + 1.5, tx + 7.5, ty - th - 2, tx - 7.5, ty - th - 2]) + el(g, tx + 13, ty - th - 14, 2.8, 2.8));
  }
  post(c.Bx, c.By);
  box(g, -au - 0.5, (-au - 0.5) * K, 1.2, av, h + 10, WOOD); top(g, -au - 0.5, (-au - 0.5) * K, 1.2, av, h + 10, WOOD);
  box(g, 0, 0, au, av, h, PAPER); wl(g, b, 0.72, 0, 5, h - 1.5); wl(g, b, 0.3, 2.5, 4, 4, lit); if (T > 1) { wr(g, b, 0.3, 2.5, 3.5, 4, lit); wr(g, b, 0.7, 2.5, 3.5, 4, lit); }
  top(g, 0, 0, au, av, h, PAPER); top(g, 4, 4 * K, au - 4, av, h, BLUE);
  box(g, -au + 4, (-au + 4) * K - h, 2.6, av - 2.5, 2.5, PAPER); top(g, -au + 4, (-au + 4) * K - h, 2.6, av - 2.5, 2.5, PAPER); // the pillow
  post(c.Lx, c.Ly); post(c.Rx, c.Ry); post(c.Fx, c.Fy);
  if (T > 1) { drape(c.Lx, c.Ly); drape(c.Rx, c.Ry); drape(c.Fx, c.Fy); }
  box(g, 0, -H, au + 1.5, av + 1.5, 3, R); top(g, 0, -H, au + 1.5, av + 1.5, 3, R);
  if (T > 2) { // a quilt for a roof
    mansard(g, 0, -H - 3, au + 1.5, av + 1.5, 0.01, 7, R, 0);
    [[-4, BLUE], [0, PAPER], [4, RED]].forEach(function (q) { top(g, q[0], -H - 9 + q[0] * K, 2.2, 4, 1, q[1]); });
  }
  if (T > 3) { g.q = 2; add(g, YELLOW, P(g, ['M', 20, -H - 26, 'Q', 38, -H - 17, 20, -H - 6, 'Q', 27, -H - 16, 20, -H - 26, 'z']));  g.q = 0; }
}));

def('physis', 'treehouse', grow([0.85, 0.92, 1, 1], function (g, T, R, lit) {
  var WOOD = '#C99A5B', b = [1, -22, 8, 6], p = cor(1, -20, 10.5, 8.5), i, s = '';
  function nest(x, y) { g.q = 2; add(g, DIRT, half(g, x, y, 5, 3.5, 0)); add(g, PAPER, el(g, x - 1.8, y - 1, 1.5, 1.9) + el(g, x + 1.8, y - 1, 1.5, 1.9)); g.q = 0; }
  add(g, TREE, el(g, -14, -38, 13, 12) + el(g, 13, -40, 14, 13) + el(g, 0, -50, 16, 14));
  add(g, DIRT, pg(g, [-6, 7, 6, 7, 4, -12, 12, -27, 7, -29, 0, -19, -8, -29, -13, -27, -4, -12])); kind(g, 'w');
  if (T > 2) { // a second floor out on a branch, over a rope bridge
    add(g, DIRT, pg(g, [8, -22, 22, -34, 22, -30, 10, -19])); box(g, 21, -34, 6, 5, 1.5, WOOD); top(g, 21, -34, 6, 5, 1.5, WOOD);
    cab(g, 21, -36, 4.5, 4, 7, R, lit, 'h', 6);
  }
  if (T > 3) { cyl(g, -19, -40, 5, 5.5, 6, WOOD); add(g, DIRT, el(g, -19, -46, 5.5, 5.5 * K)); ln(g, [-19, -46, -19, -60]); add(g, RED, pg(g, [-19, -60, -10, -57.5, -19, -55])); } // a lookout tub
  box(g, 1, -20, 10.5, 8.5, 1.5, WOOD); top(g, 1, -20, 10.5, 8.5, 1.5, WOOD);
  box(g, b[0], b[1], b[2], b[3], 9, WOOD); wl(g, b, 0.62, 0, 4, 6.5); wr(g, b, 0.5, 3, 3.5, 3.5, lit);
  add(g, 'ln', pl(g, [-13, -22.5, -4, -17.5]) + pl(g, [-13, -19.5, -9, -17.3]));
  gable(g, b[0], b[1], b[2], b[3], 9, 7, R, WOOD, 2);
  g.q = 2;
  if (T > 1) { for (i = 0; i <= 2; i++) s += pl(g, [p.Fx + i * 8.5, p.Fy - i * 8.5 * K - 1.5, p.Fx + i * 8.5, p.Fy - i * 8.5 * K - 6.5]); add(g, 'ln', s + pl(g, [p.Fx, p.Fy - 6.5, p.Rx, p.Ry - 6.5])); lantern(g, p.Fx + 1, p.Fy - 1.5, lit); }
  if (T > 2) add(g, 'ln', P(g, ['M', p.Rx - 1, p.Ry - 1.5, 'Q', 15, -29, 18, -35.5, 'M', p.Rx - 1, p.Ry - 6.5, 'Q', 15, -34, 18, -40.5]));
  mv(g, 'swing', p.Lx + 6, p.Ly + 6 * K - 1.5, function () { ladder(g, -12, 6, p.Lx + 6, p.Ly + 6 * K - 1.5, 6); }, { a: 7 });
  g.q = 0;
  add(g, TREE, el(g, -17, -27, 6, 5) + el(g, 19, T > 2 ? -22 : -27, 6, 5));
  if (T > 1) nest(2, -62); if (T > 3) nest(-27, -31);
}));

def('kosmos', 'armillary sphere', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var r = [13, 16, 18, 20][T - 1], y = -17 - r, BR = '#C9962B', a = [], b = [], k;
  if (T > 2) { cyl(g, 0, 5, 14, 14, 3, '#B9B4AE'); add(g, '#B9B4AE', el(g, 0, 2, 14, 14 * K)); kind(g, 't'); }
  cyl(g, 0, 2, 9, 7, 4, PAPER); cyl(g, 0, -2, 6, 4.5, 13, PAPER); band(g, 0, -11, 5, 4.7, 2.5, R);
  hoop(g, 0, y, r, r * 0.4, 3.2, BLUE);
  beam(g, -r * 0.34, y + r + 3, r * 0.34, y - r - 3, 1.1, T > 3 ? YELLOW : MUTED); // the axis the world turns on
  if (T > 1) mv(g, 'flip', 0, y, function () { hoop(g, 0, y, r * 0.45, r, 3, RED); });
  if (T > 2) { // the sun's slanted road
    for (k = 0; k < 14; k++) { var t = k * Math.PI / 7, cs = Math.cos(t), sn = Math.sin(t); a.push(r * 0.87 * cs + r * 0.17 * sn, y - r * 0.4 * cs + r * 0.36 * sn); b.unshift(r * 0.63 * cs + r * 0.07 * sn, y - r * 0.29 * cs + r * 0.15 * sn); }
    add(g, YELLOW, pg(g, a) + pg(g, b));
  }
  var ball = el(g, 0, y, r * 0.2, r * 0.2); mv(g, 'beat', 0, y, function () { add(g, T > 2 ? BLUE : YELLOW, ball); }); if (lit && T > 2) g.lit += ball;
  hoop(g, 0, y, r + 1.5, r + 1.5, 3.4, BR);
  add(g, BR, el(g, r * 0.34, y - r - 4, 2, 2));
  if (T > 3) { g.q = 2; add(g, RED, el(g, r * 0.8, y - r * 0.33, 2.6, 2.6)); add(g, PAPER, el(g, -r * 0.75, y + r * 0.2, 2, 2)); star(g, YELLOW, r * 0.34, y - r - 9, 4.5, 1.9, 5); g.q = 0; } // small worlds going round
}));

ENV.P.cavernsshroom = function (g) { add(g, PAPER, pg(g, [-1.6, 1, 1.6, 1, 1.2, -6, -1.2, -6])); add(g, '#EDE3FA', P(g, ['M', -7, -5, 'Q', -6, -13, 0, -13, 'Q', 6, -13, 7, -5, 'z'])); add(g, '#C9A6FF', el(g, -2.5, -8.5, 1.3, 1.3) + el(g, 2.5, -9.5, 1.3, 1.3)); };
ENV.P.cavernscrystal = function (g) { add(g, '#7FE7F2', pg(g, [-6, 1, -7, -9, -3.5, -14, -1, -8, -1, 1])); add(g, '#C9A6FF', pg(g, [-1, 1, -1, -12, 2.5, -19, 5, -11, 5, 1])); add(g, '#7FE7F2', pg(g, [4, 1, 6, -6, 9, -8, 10, 1])); };
ENV.P.cavernspool = function (g) { add(g, '#5CE1E6', el(g, 0, 0, 12, 5)); add(g, 'p', pl(g, [-5, -0.5, 2, -0.5])); };
env('caverns', { ground: '#5A4A86', speck: '#4B3D74', shape: '+', arms: ['u-', 'u+'], only: ['v-', 'v+'], foot: { col: '#B7A6D9', stones: 1 }, moves: true, glow: true,
  layers: [[INK, 34], ['#372C5E', 30], ['#5CE1E6', 10]], flow: [['#E6FFFF', 4, '2 16', 3]], bead: { kind: 'wisp', n: 5, dur: 26 }, // a dark walk with a lit stream down its middle
  props: [[-0.36, -0.36, 'cavernsshroom'], [0.36, 0.38, 'cavernscrystal'], [-0.02, 0.95, 'cavernspool'], [-0.36, -1.1, 'cavernscrystal'], [0.36, 1.12, 'cavernsshroom'], [1.2, 0.34, 'cavernsshroom'], [-1.2, -0.32, 'cavernscrystal']] });

epic(37, 'The Dreamcatcher', 'It catches the mind wandering, mad, afraid or asleep, and lets the stars through', EK.AT_R, function (g, c, dark, id) {
  var cy = -78, r = 40, ROCK = '#8E7CC0', web = '', k, j;
  [-1, 1].forEach(function (d) { // two posts that cannot stand straight, on rocks
    add(g, c(ROCK), pg(g, [d * 44, 5, d * 38, -9, d * 27, -12, d * 19, 4])); add(g, 'sh', pg(g, [d * 27, -12, d * 19, 4, d * 30, 5]));
    add(g, c(DIRT), pg(g, [d * 33, -9, d * 28.5, -9, d * 35, -25, d * 30, -42, d * 33.5, -61, d * 38, -61, d * 34.5, -42, d * 39.5, -25]));
  });
  hoop(g, 0, cy, r, r, 5, c(DIRT));
  for (k = 0; k < 8; k++) { var t = k * Math.PI / 4; web += pl(g, [0, cy, (r - 5) * Math.cos(t), cy + (r - 5) * Math.sin(t)]); for (j = 1; j < 3; j++) web += pl(g, [j * 12 * Math.cos(t), cy + j * 12 * Math.sin(t), j * 12 * Math.cos(t + Math.PI / 4), cy + j * 12 * Math.sin(t + Math.PI / 4)]); }
  add(g, 'ln', web);
  [[-0.9, 1], [-0.45, -1], [0.2, 1], [0.7, -1]].forEach(function (q) { var t = -Math.PI / 2 + q[0], x = (r - 1) * Math.cos(t), y = cy + (r - 1) * Math.sin(t); add(g, c(TREE), P(g, ['M', x, y, 'Q', x + q[1] * 2, y - 9, x + q[1] * 9, y - 9, 'Q', x + q[1] * 8, y - 1, x, y, 'z'])); }); // the hoop is a living branch
  var moon = P(g, ['M', -3, cy - 10, 'Q', 11, cy, -3, cy + 10, 'Q', 4, cy, -3, cy - 10, 'z']); add(g, c(YELLOW), moon); EK.light(g, dark, moon);
  add(g, c(BLUE), el(g, 21, cy + 8, 4.5, 4.5)); add(g, 'ln', el(g, 21, cy + 8, 8, 2.6)); // a ringed world caught in the threads
  EK.flicker(g, dark, id + 's', 2.6, 3, function (h, i) { [[-20, cy - 13], [15, cy - 22], [-12, cy + 20], [-2, cy - 28], [8, cy + 25], [-27, cy + 4]].forEach(function (q, n) { if (n % 3 === i) EK.star(h, c(YELLOW), q[0], q[1], 5, 2, 4); }); });
  EK.bob(g, dark, id + 'b', 1.8, -3, 1, function (h) { flutter(h, 24, cy - 12, 1.3, c(RED)); });
  [-18, 0, 18].forEach(function (x, n) { // feathers and beads swing below
    var y = cy + Math.sqrt(r * r - x * x) - 1, L = n === 1 ? 8 : 5;
    EK.sway(g, dark, id + 'f' + n, 2.8 + n * 0.5, 8, function (h) {
      ln(h, [x, y, x, y + L + 4]); add(h, c([RED, YELLOW, BLUE][n]), el(h, x, y + L, 2.4, 2.4));
      add(h, c(n === 1 ? BLUE : PAPER), P(h, ['M', x, y + L + 4, 'Q', x - 5, y + L + 11, x, y + L + 19, 'Q', x + 5, y + L + 11, x, y + L + 4, 'z'])); ln(h, [x, y + L + 4, x, y + L + 17]);
    });
  });
});
