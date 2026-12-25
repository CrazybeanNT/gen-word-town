var GLASS = '#CDEBE6', STRAW = '#DDB65A', LEAF = '#7BC043', SOIL = '#7A5C44', BRASS = '#C9A24E', CURE = '#3FA35B';
function jar(g, x, y, r, h) { add(g, GLASS, P(g, ['M', x - r, y, 'L', x - r, y - h, 'Q', x - r, y - h - r * 1.3, x, y - h - r * 1.3, 'Q', x + r, y - h - r * 1.3, x + r, y - h, 'L', x + r, y, 'Q', x + r, y + r * K, x, y + r * K, 'Q', x - r, y + r * K, x - r, y, 'z'])); kind(g, 'w'); }
function fern(g, x, y, s, col) { add(g, col || TREE, pg(g, [x, y, x - 5 * s, y - 9 * s, x - 1.5 * s, y - 7 * s, x, y - 14 * s, x + 1.5 * s, y - 7 * s, x + 5 * s, y - 9 * s])); }
function frog(g, x, y, s, col, eye) { add(g, col || LEAF, el(g, x, y, 4.2 * s, 3 * s)); add(g, eye || PAPER, el(g, x - 2.2 * s, y - 3 * s, 1.7 * s, 1.7 * s) + el(g, x + 2.2 * s, y - 3 * s, 1.7 * s, 1.7 * s)); }
function bee(g, x, y, col, wing) { add(g, wing || PAPER, el(g, x - 0.5, y - 2.8, 2.2, 1.6)); add(g, col || YELLOW, el(g, x, y, 3, 2.2)); ln(g, [x, y - 2.2, x, y + 2.2]); }
function cross12(g, x, y, a, b) { return pg(g, [x - a, y - b, x + a, y - b, x + a, y - a, x + b, y - a, x + b, y + a, x + a, y + a, x + a, y + b, x - a, y + b, x - a, y + a, x - b, y + a, x - b, y - a, x - a, y - a]); }

def('viv', 'terrarium', grow([1.1, 1.15, 1.2, 1.25], function (g, T, R, lit) {
  var r = [13, 14, 15, 16][T - 1], h = [12, 18, 23, 28][T - 1], i;
  function one(x, y, r, h, big) {
    cyl(g, x, y + 3, r + 2, r + 2, 3, DIRT);
    jar(g, x, y, r, h);
    g.q = 1; add(g, SOIL, P(g, ['M', x - r + 1.5, y, 'Q', x, y - r * 0.5, x + r - 1.5, y, 'Q', x + r - 1.5, y + (r - 1.5) * K, x, y + (r - 1.5) * K, 'Q', x - r + 1.5, y + (r - 1.5) * K, x - r + 1.5, y, 'z']));
    g.q = 2; fern(g, x - r * 0.4, y - 2, (h + r) / 27); fern(g, x + r * 0.45, y, r / 16, LEAF);
    if (big) { g.q = 1; frog(g, x + 1.5, y + 3.5, r / 13); g.q = 2; }
    add(g, 'p', pl(g, [x - r + 3.5, y - h * 0.3, x - r + 3.5, y - h]));
    g.q = 0; add(g, GLASS, el(g, x, y - h - r * 1.3 - 2.2, 2.6, 2.6));
  }
  one(-3, 1, r, h, 1);
  if (T > 1) { var d = el(g, 2, 1 - h * 0.75, 1.9, 1.9); g.q = 2; add(g, YELLOW, d); g.q = 0; if (lit) g.lit += d; }
  if (T > 3) { cyl(g, -3, 1 - h - r * 1.3 + 3, 6, 4.5, 4.5, BRASS); dome(g, -3, 1, 4.5, h + r * 1.3 + 1.5, BRASS); }
  if (T > 2) { // vines have got out and up the glass
    var s = '', lf = '', x = -3 + r; for (i = 0; i < 4; i++) { var y = 1 - h * (i + 0.6) / 4; lf += el(g, x + (i % 2 ? -3 : 3), y, 3.2, 2); s += pl(g, [x, y + h / 4, x + (i % 2 ? -1 : 1), y]); }
    g.q = 2; add(g, 'ln', s); add(g, TREE, lf); g.q = 0;
  }
  if (T > 1) one(15, 8, 7, 5);
  if (T > 2) one(-21, 9, 6, 4);
}));

function skep(g, x, y, r) { cyl(g, x, y, r, r * 0.96, r * 0.42, STRAW); cyl(g, x, y - r * 0.42, r * 0.96, r * 0.76, r * 0.42, STRAW); dome(g, x, y, r * 0.76, r * 0.84, STRAW); add(g, 'k', half(g, x, y + r * K - 0.5, r * 0.24, r * 0.34, 1)); }
function hex(g, x, y, r) { return pg(g, [x - r, y, x - r / 2, y - r * 0.87, x + r / 2, y - r * 0.87, x + r, y, x + r / 2, y + r * 0.87, x - r / 2, y + r * 0.87]); }
def('bio', 'beehive', grow([1.15, 1.15, 1.2, 1.2], function (g, T, R, lit) {
  var c, d = '', top0;
  if (T > 3) { c = cor(0, 6, 12, 12); ln(g, [c.Bx, c.By, c.Bx, c.By - 42]); ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - 42]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - 42]); }
  if (T < 3) {
    box(g, 0, 6, T > 1 ? 15 : 12, 8, 4, DIRT); top(g, 0, 6, T > 1 ? 15 : 12, 8, 4, DIRT);
    skep(g, T > 1 ? -5 : 0, 1, T > 1 ? 12 : 11); if (T > 1) skep(g, 13, 5, 6.5);
    top0 = T > 1 ? -22 : -19;
  } else { // the old skep now crowns a stack of box hives
    c = cor(0, 6, 11, 10); box(g, 0, 6, 11, 10, 9, PAPER);
    [8, 13.5, 11].slice(0, T > 3 ? 3 : 1).forEach(function (q, i) { d += hex(g, c.Lx + q + (T > 3 ? -2 : 3), c.Ly + (q + (T > 3 ? -2 : 3)) * K - (i > 1 ? 7.4 : 3.6), 2.6); });
    add(g, YELLOW, d); if (lit) g.lit += d;
    top(g, 0, 6, 11, 10, 9, DIRT);
    box(g, 0, -3, 10, 9, 8, R); add(g, 'k', lq(g, cor(0, -3, 10, 9), 6, 14, 1.5, 3.5)); top(g, 0, -3, 10, 9, 8, DIRT);
    skep(g, 0, -12, 9.5); skep(g, 20, 9, 5.5);
    top0 = -30;
  }
  g.q = 2; bee(g, -17, top0 + 8); bee(g, 14, top0 + 2);
  if (T > 1) bee(g, -9, top0 - 5);
  if (T > 2) bee(g, 22, top0 + 16);
  if (T > 3) bee(g, -22, top0 + 24);
  g.q = 0;
  if (T > 3) hip(g, 0, 6, 12, 12, 42, 9, R, 2);
}));

def('san', 'apothecary', grow([1.15, 1.2, 1.25, 1.25], function (g, T, R, lit) {
  var r = [14, 15, 16, 17][T - 1], h = [22, 25, 28, 31][T - 1], yt = 4 - h, b = 5.5 + T * 0.5, tx = r * 0.9 + T, ty = yt - 12 - 3 * T, d = '';
  function rz(z) { return r * (0.6 + 0.4 * z / h); }
  function bed(x, y) { box(g, x, y, 5, 3, 2, DIRT); top(g, x, y, 5, 3, 2, SOIL); fern(g, x - 2, y - 2.5, 0.45); fern(g, x + 3, y - 1.5, 0.4, LEAF); }
  if (T > 1) { g.q = 1; bed(-19, 9); bed(19, 7); g.q = 0; }
  cyl(g, 0, 7, r * 0.78, r * 0.62, 3.5, '#B9B4AE');
  cyl(g, 0, 4, r * 0.6, r, h, PAPER);
  if (T > 3) band(g, 0, 4 - (h - 7), rz(h - 7), rz(h - 3), 4, R);
  add(g, 'k', P(g, ['M', -3.6, 4 + r * 0.6 * K - 0.5, 'L', -3.6, -2, 'Q', 0, -9, 3.6, -2, 'L', 3.6, 4 + r * 0.6 * K - 0.5, 'z']));
  g.q = 2; add(g, CURE, cross12(g, 0, 4 - h * 0.7 + (T > 3 ? -1 : 0), 2.2, b - (T > 3 ? 1 : 0))); g.q = 0;
  if (T > 2) { // windows cut like medicine bottles
    [-1, 1].forEach(function (s) { var x = s * r * 0.6, y = 4 - h * 0.56; d += pg(g, [x - 2.3, y + 4, x + 2.3, y + 4, x + 2.3, y - 1, x + 1, y - 2.5, x + 1, y - 5, x - 1, y - 5, x - 1, y - 2.5, x - 2.3, y - 1]); });
    add(g, YELLOW, d); if (lit) g.lit += d;
  }
  add(g, PAPER, el(g, 0, yt, r, r * K)); kind(g, 't'); add(g, MUTED, el(g, 0, yt + 0.5, r - 2.5, (r - 2.5) * K));
  g.q = 2; add(g, DIRT, pg(g, [-4, yt, 2.5, yt + 1.5, tx + 2.4, ty + 1.5, tx - 1.6, ty - 1.5])); add(g, DIRT, el(g, tx + 0.6, ty - 0.5, 3.6, 3.6));
  if (T > 3) smoke(g, -8, yt - 7);
  g.q = 0;
}));

def('spir', 'bellows house', grow([1.15, 1.2, 1.25, 1.3], function (g, T, R, lit) {
  var L = [19, 21, 23, 25][T - 1], d = [6, 7, 8, 8.5][T - 1], op = [9, 11, 13, 15][T - 1], y0 = [-7, -9, -11, -12][T - 1], x0 = -L / 2 - 3.5, x1 = x0 + L, yT = y0 - op, px = x0 + 9, i;
  function pear(yL, col, k) { add(g, col, P(g, ['M', x1, y0, 'Q', x0 + L * 0.45, yL - d - 4, x0, yL - d * 0.6, 'Q', x0 - 5, yL + d * 0.2, x0 + 3, yL + d, 'Q', x0 + L * 0.55, yL + d + 3, x1, y0, 'z'])); kind(g, k); }
  function grip(y) { add(g, DIRT, pg(g, [x0 - 9, y - 1.4, x0 + 1, y - 2.2, x0 + 1, y + 2.2, x0 - 9, y + 1.4])); }
  if (T > 2) { // the lever that works it, on its post
    add(g, DIRT, pg(g, [px - 1.6, 8, px + 1.6, 8, px + 1.6, yT - 17, px - 1.6, yT - 17])); kind(g, 'w');
    g.q = 2; add(g, MUTED, pg(g, [x0 - 8, yT - 9, x0 - 7, yT - 12, x1 - 1, yT - 21, x1 - 2, yT - 18])); ln(g, [x0 - 7, yT - 10, x0 - 7, yT - 1]); ln(g, [x1 - 2, yT - 19, x1 - 2, yT - 9]); disc(g, PAPER, x1 - 2, yT - 8, 2); g.q = 0;
  }
  if (T > 3) { // and a vane to show which way the wind is breathing
    g.q = 2; ln(g, [px, yT - 17, px, yT - 31]); ln(g, [px - 9, yT - 27, px + 7, yT - 27]); add(g, RED, pg(g, [px + 6, yT - 30.5, px + 12, yT - 27, px + 6, yT - 23.5])); add(g, RED, pg(g, [px - 9, yT - 30, px - 5, yT - 27, px - 9, yT - 24, px - 11, yT - 27])); disc(g, YELLOW, px, yT - 32, 2); g.q = 0;
  }
  ln(g, [x0 + 4, y0 + 4, x0 + 1, 10]); ln(g, [x1 - 5, y0 + 4, x1 - 2, 10]); ln(g, [x0 + 9, y0 + 4, x0 + 12, 13]); ln(g, [x1 - 10, y0 + 4, x1 - 13, 13]); ln(g, [x0 + 2.5, 5, x1 - 3.5, 5]);
  grip(y0 + 2); pear(y0 + 2, DIRT, 'w');
  add(g, RED, pg(g, [x0 - 2.5, yT + d * 0.2, x0 - 2.5, y0 + 2 + d * 0.2, x0 + 3, y0 + 2 + d, x1 - 2, y0 + 2, x1 - 2, y0 - 1, x0 + 3, yT + d])); kind(g, 'w');
  for (i = 1; i < 3; i++) ln(g, [x1 - 3, y0 + 0.5, x0 + 1, yT + d + (y0 + 2 - yT) * i / 3]);
  grip(yT); pear(yT, DIRT, 'r');
  add(g, 'k', el(g, x0 + L * 0.36, yT + 1, 2.6, 1.6));
  add(g, MUTED, pg(g, [x1 - 3, y0 - 3, x1 + 10, y0 - 0.5, x1 + 10, y0 + 2.5, x1 - 3, y0 + 4.5])); add(g, BRASS, pg(g, [x1 - 4, y0 - 3.6, x1 - 0.5, y0 - 3, x1 - 0.5, y0 + 4.4, x1 - 4, y0 + 5]));
  g.q = 2; add(g, PAPER, el(g, x1 + 14, y0 + 1, 2.6, 2.6) + el(g, x1 + 19.5, y0 - 2, 3.8, 3.8)); if (T > 1) { add(g, PAPER, el(g, x1 + 17, y0 - 9, 3, 3)); brazier(g, x1 + 15, 11, 1, lit); } g.q = 0;
}));

function egg(g, x, y, rx, ry, col) { add(g, col, P(g, ['M', x - rx, y, 'Q', x - rx, y - ry * 1.9, x, y - ry * 1.9, 'Q', x + rx, y - ry * 1.9, x + rx, y, 'Q', x + rx, y + ry * 0.7, x, y + ry * 0.7, 'Q', x - rx, y + ry * 0.7, x - rx, y, 'z'])); kind(g, 'w'); }
def('genus', 'hatchery', grow([1.1, 1.12, 1.15, 1.2], function (g, T, R, lit) {
  var rx = [11, 12, 13, 13][T - 1], N = rx + 7, NEST = '#B98A55', y = -3, yc = y - rx * 0.8, c;
  if (T > 3) { c = cor(0, y + 3, 13, 12); ln(g, [c.Bx, c.By, c.Bx, c.By - 40]); ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - 40]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - 40]); }
  g.q = 1; add(g, NEST, el(g, 0, y + 3, N, N * K)); add(g, SOIL, el(g, 0, y + 3, N - 4, (N - 4) * K)); g.q = 0;
  if (T > 2) { egg(g, -rx - 1, y - 2, 5.5, 5.5, '#F2B6A0'); add(g, 'k', el(g, -rx - 2.5, y - 6, 1, 1) + el(g, -rx + 0.5, y - 9, 1, 1) + el(g, -rx - 3, y - 2, 1, 1)); }
  egg(g, 0, y + 2, rx, rx, PAPER);
  add(g, 'k', pg(g, [-rx * 0.8, yc + 1, -rx * 0.5, yc - 3, -rx * 0.2, yc + 0.5, rx * 0.15, yc - 3.5, rx * 0.5, yc, rx * 0.8, yc - 2.5, rx * 0.84, yc + 3, rx * 0.5, yc + 5.5, rx * 0.15, yc + 2.5, -rx * 0.2, yc + 6, -rx * 0.5, yc + 3, -rx * 0.84, yc + 5]));
  g.q = 2; add(g, YELLOW, pg(g, [-1, yc - 0.5, 8.5, yc + 2.5, -1, yc + 4.5])); add(g, PAPER, el(g, -4.5, yc + 1.8, 1.5, 1.5)); g.q = 0; // the beak, and an eye in the dark
  if (T > 1) { egg(g, -N + 7.5, y + 6, 5.5, 5.5, '#9CC9E8'); add(g, 'k', el(g, -N + 6, y + 3, 1, 1) + el(g, -N + 9, y, 1, 1) + el(g, -N + 9.5, y + 5, 1, 1)); egg(g, N - 8, y + 5, 6.5, 6, '#F0DDA8'); }
  g.q = 1; add(g, NEST, P(g, ['M', -N, y + 3, 'Q', 0, y + 3 + 2.2 * N * K, N, y + 3, 'Q', 0, y + 3 + 0.95 * N * K, -N, y + 3, 'z']));
  add(g, 'ln', pl(g, [-N * 0.55, y + 3 + N * K * 0.55, -N * 0.3, y + 3 + N * K * 0.85]) + pl(g, [0, y + 3 + N * K * 0.7, N * 0.25, y + 3 + N * K * 0.95]) + pl(g, [N * 0.5, y + 3 + N * K * 0.5, N * 0.68, y + 3 + N * K * 0.62]));
  if (T > 2) { add(g, YELLOW, el(g, N - 1, y + 1, 4.6, 4)); add(g, YELLOW, el(g, N + 1, y - 4.5, 3.2, 3.2)); add(g, RED, pg(g, [N + 3.8, y - 5.5, N + 7.5, y - 4.2, N + 3.8, y - 3])); add(g, 'k', el(g, N + 1.6, y - 5.2, 0.8, 0.8)); } // one is out already
  g.q = 0;
  if (T > 3) { hip(g, 0, y + 3, 13, 12, 40, 9, R, 2); lantern(g, c.Lx + 6, c.Ly + 6 * K - 40, lit); lantern(g, c.Rx - 6, c.Ry + 6 * K - 40, lit); } // a roof and lamps to keep them warm
}));

ENV.P.marshpool = function (g) { add(g, '#35524A', el(g, 0, 0, 14, 6)); add(g, LEAF, el(g, -5, -1, 3.6, 1.8) + el(g, 5, 1.5, 3, 1.5)); add(g, '#F4A9C8', el(g, -5, -2.2, 1.6, 1.3)); };
ENV.P.marshrush = function (g) { add(g, 'ln', pl(g, [-4, 1, -5, -15]) + pl(g, [0, 1, 0, -19]) + pl(g, [4, 1, 6, -13])); add(g, '#7A4B2A', pg(g, [-6.3, -9, -3.9, -9, -4.2, -16, -6, -16]) + pg(g, [-1.3, -12, 1.3, -12, 1.3, -20, -1.3, -20]) + pg(g, [4.4, -8, 6.8, -8, 7.2, -14.5, 5, -14.5])); };
ENV.P.marshmound = function (g) { add(g, TREE, half(g, 0, 1, 10, 7, 1)); add(g, YELLOW, el(g, -4, -2, 1.8, 1.8) + el(g, 3, -4, 1.8, 1.8)); add(g, PAPER, el(g, 0, -1, 1.6, 1.6) + el(g, 6, -1, 1.6, 1.6)); };
ENV.B.marshfly = function (i) { return '<path d="M-6 -15h10"/><ellipse cx="-1" cy="-18" rx="4.5" ry="1.8" fill="' + PAPER + '"/><ellipse cx="-1" cy="-12.5" rx="4" ry="1.6" fill="' + PAPER + '"/><circle cx="5" cy="-15" r="2" fill="' + [BLUE, RED, CURE][i % 3] + '"/>'; };
env('marsh', { ground: '#5DB98C', speck: '#3F9A70', shape: '+', arms: ['u-', 'u+'], only: ['v-', 'v+'], bead: { kind: 'marshfly', n: 4, dur: 24 },
  layers: [[INK, 24], ['#C89B62', 20], ['#8A6238', 20, ' stroke-dasharray="1.5 6" stroke-linecap="butt"']],
  props: [[1.1, 0.34, 'marshpool'], [-1.1, -0.34, 'marshpool'], [0.32, 0.4, 'marshpool'], [-0.32, -0.38, 'marshrush'], [1.14, -0.3, 'marshrush'], [-1.14, 0.3, 'marshmound'], [0.3, -0.36, 'marshmound'], [-0.34, 0.36, 'toad'], [0.28, -1.05, 'marshrush'], [-0.28, 1.05, 'reeds']] });

epic(33, 'The Breathing Lotus', 'It opens and breathes each morning, and everything alive in the marsh was born in it', EK.AT_R, function (g, c, dark, id) {
  var PINK = '#F4A9C8', DEEP = '#DB6FA0', by = -56;
  function petal(h, a, len, wid, col) { var s = Math.sin(a), k = Math.cos(a), tx = len * s, ty = by - len * k, mx = tx * 0.45, my = by - len * k * 0.45; add(h, c(col), P(h, ['M', 0, by, 'Q', mx + wid * k, my + wid * s, tx, ty, 'Q', mx - wid * k, my - wid * s, 0, by, 'z'])); }
  add(g, c('#3E6F7A'), el(g, 0, 0, 40, 19));
  add(g, c(LEAF), el(g, -26, 3, 9, 4)); add(g, c(LEAF), el(g, 25, -2, 8.5, 3.8)); add(g, c(LEAF), el(g, 9, 11, 8, 3.4));
  frog(g, -26, 0.5, 1, c(TREE), c(PAPER)); add(g, c(PAPER), el(g, 22.5, -4.5, 2.4, 2.9) + el(g, 27.5, -4, 2.4, 2.9));
  cyl(g, 0, 0, 4.5, 3.5, 46, c(TREE));
  add(g, c(TREE), P(g, ['M', 0, -14, 'Q', -20, -32, -30, -15, 'Q', -14, -7, 0, -14, 'z'])); add(g, c(TREE), P(g, ['M', 0, -22, 'Q', 18, -40, 29, -25, 'Q', 14, -15, 0, -22, 'z']));
  petal(g, -0.38, 54, 12, DEEP); petal(g, 0.38, 54, 12, DEEP); petal(g, 0, 60, 13, DEEP);
  EK.frames(g, dark, id + 'p', 6, 7, function (h, p) { // pose 0 is the one a dark area shows: wide open
    var o = 0.7 + 0.3 * Math.cos(p * 2 * Math.PI);
    [1.35, 0.9].forEach(function (a, i) { petal(h, -a * o, 40 + 8 * i, 12, PINK); petal(h, a * o, 40 + 8 * i, 12, PINK); });
  });
  cyl(g, 0, by - 6, 7, 11, 13, c('#E3CF63')); var d = el(g, 0, by - 19, 11, 11 * K); add(g, c(YELLOW), d); EK.light(g, dark, d);
  add(g, 'k', el(g, -5, by - 19, 1.3, 0.9) + el(g, 5, by - 19, 1.3, 0.9) + el(g, 0, by - 21.8, 1.3, 0.9) + el(g, 0, by - 16.4, 1.3, 0.9));
  petal(g, -1.0, 18, 8, PINK); petal(g, 1.0, 18, 8, PINK);
  add(g, c(TREE), half(g, 0, by - 2, 13, 9, 0)); add(g, c(PAPER), cross12(g, 0, by + 2, 1.2, 3.6));
  EK.drift(g, dark, id + 'd', 5, -26, 3, function (h, i) { add(h, c(PAPER), el(h, -9 + 9 * i, by - 36 - 4 * (i % 2), 3.5 + i, 3.5 + i)); });
  EK.bob(g, dark, id + 'b', 2.4, -5, 2, function (h, i) { bee(h, i ? 31 : -32, by - 22 + 14 * i, c(YELLOW), c(PAPER)); });
});
