// Area 39: the talk of five trades: sea, building, books, music, games.
function helm(g, x, y, r) { // a ship's wheel: rim, hub, and spokes that run on past the rim as handles
  var d = '', k, a;
  add(g, DIRT, el(g, x, y, r * 0.9, r)); add(g, PAPER, el(g, x, y, r * 0.66, r * 0.74));
  for (k = 0; k < 4; k++) { a = k * Math.PI / 4 + 0.39; d += pl(g, [x - r * 1.12 * Math.cos(a), y - r * 1.25 * Math.sin(a), x + r * 1.12 * Math.cos(a), y + r * 1.25 * Math.sin(a)]); }
  add(g, 'ln', d); add(g, DIRT, el(g, x, y, r * 0.24, r * 0.27));
}

helm = moving('swing', helm, 40);

def('nautical', 'wheelhouse', grow([1.05, 1.1, 1.12, 1.1], function (g, T, R, lit) {
  var au = 11, av = 8, h = 14, b = [4, -5, au, av], c = cor(4, -5, au, av), r = [12.5, 13, 13, 13][T - 1], ub = [4, -5 - h - 2, 6.5, 5], i;
  box(g, b[0], b[1], au, av, h, PAPER); add(g, BLUE, lq(g, c, 0, 2 * au, 0, 3) + rq(g, c, 0, 2 * av, 0, 3));
  wr(g, b, 0.3, 6.5, 4, 5, lit); wr(g, b, 0.72, 6.5, 4, 5, lit);
  box(g, b[0], b[1] - h, au + 1.5, av + 1.5, 2, R); top(g, b[0], b[1] - h, au + 1.5, av + 1.5, 2, R);
  if (T > 1) { // the bridge deck
    box(g, ub[0], ub[1], ub[2], ub[3], 8, PAPER); wl(g, ub, 0.5, 3, 7, 3.5, lit); wr(g, ub, 0.5, 3, 5, 3.5, lit); top(g, ub[0], ub[1], ub[2], ub[3], 8, BLUE);
    var e = cor(b[0], b[1] - h - 2, au + 1, av + 1); g.q = 2; add(g, 'ln', pl(g, [e.Lx, e.Ly - 4, e.Fx, e.Fy - 4, e.Rx, e.Ry - 4]) + pl(g, [e.Lx, e.Ly, e.Lx, e.Ly - 4]) + pl(g, [e.Fx, e.Fy, e.Fx, e.Fy - 4]) + pl(g, [e.Rx, e.Ry, e.Rx, e.Ry - 4])); g.q = 0;
  }
  g.q = 2; helm(g, c.Lx + au - 1, c.Ly + au * K - r * 0.92, r); g.q = 0;
  if (T > 2) { var bx = c.Fx + 7, by = c.Fy + 1; cyl(g, bx, by, 2.6, 2.2, 7, PAPER); dome(g, bx, by, 3, 7, YELLOW); add(g, 'k', el(g, bx, by - 8, 1, 1)); } // the compass on its stand
  if (T > 3) { // signal flags
    var ty = ub[1] - 8; g.q = 2; ln(g, [4, ty, 4, ty - 22]); ln(g, [-3, ty - 15, 11, ty - 15]); ln(g, [4, ty - 22, 20, ty + 2]);
    [[0.25, RED], [0.48, YELLOW], [0.7, BLUE]].forEach(function (q) { var x = 4 + 16 * q[0], y = ty - 22 + 24 * q[0]; add(g, q[1], pg(g, [x, y, x + 6, y + 0.5, x + 2.5, y + 6])); });
    add(g, RED, pg(g, [4, ty - 22, -5, ty - 19.5, 4, ty - 17])); g.q = 0;
  }
}));

def('building', 'folly', grow([1, 1, 1, 0.98], function (g, T, R, lit) {
  var h = [15, 16, 17, 18][T - 1], th = [23, 27, 31, 35][T - 1], ch = [25, 27, 29, 31][T - 1], STONE = '#B9B4AE', c = cor(0, 0, 8, 8), z = h, x = 16.5, y = 7.5, w;
  function col(u, v) { cyl(g, u - v, (u + v) * K - z, 1.9, 1.7, 11, PAPER); }
  if (T > 2) { box(g, -31, 0, 2.4, 2.4, 12, STONE); top(g, -31, 0, 2.4, 2.4, 12, STONE); add(g, STONE, pg(g, [-33, -12, -29, -11, -22, -21, -22, -27])); kind(g, 'w'); } // a flying buttress
  cyl(g, -17, -5, 6, 6, th, STONE); cwin(g, -17, -5, 6, th - 9, 2.5, 3, 5, lit); cone(g, -17, -5, 8, th, 15, RED); // a castle turret and its spire
  if (T > 2) { w = el(g, -18, -th + 13, 3.6, 3.6); add(g, YELLOW, w); if (lit) g.lit += w; add(g, 'ln', pl(g, [-21, -th + 13, -15, -th + 13]) + pl(g, [-18, -th + 10, -18, -th + 16])); } // a rose window
  box(g, 0, 0, 8, 8, h, '#C8553D'); archL(g, c, 3, 13, h * 0.42); // a brick arch
  if (T > 1) { // a temple stood on the arch
    box(g, 0, -z, 9, 9, 2, STONE); top(g, 0, -z, 9, 9, 2, STONE); z += 2; col(-6, -6); col(-6, 6); col(0, 6); col(6, -6); col(6, 6); z += 11;
  }
  box(g, 0, -z, 8, 8, 2, PAPER); gable(g, 0, -z, 8, 8, 2, 9, R, PAPER, 1.5);
  if (T > 3) onion(g, 0, -z - 9, 5, YELLOW); // an onion top on the ridge
  box(g, x, y, 5, 5, 3, PAPER); top(g, x, y, 5, 5, 3, PAPER); cyl(g, x, y - 3, 3.6, 3, ch - 3, PAPER); add(g, 'ln', pl(g, [x - 0.8, y - 3, x - 0.8, y - ch]) + pl(g, [x + 1.6, y - 3, x + 1.4, y - ch])); // one giant column
  box(g, x, y - ch, 5, 5, 2.5, PAPER); top(g, x, y - ch, 5, 5, 2.5, PAPER); cyl(g, x, y - ch - 2.5, 6.5, 6.5, 4, YELLOW); dome(g, x, y - ch, 8, 6.5, TREE); // with a dome for a hat
  if (T > 1) { g.q = 1; [[4, 2.8], [7, 1.4]].forEach(function (q) { box(g, -7 - q[0], (7 + q[0]) * K, 5.5, 1.6, q[1], STONE); top(g, -7 - q[0], (7 + q[0]) * K, 5.5, 1.6, q[1], STONE); }); g.q = 0; } // steps up to it
}));

def('bookmaking', 'book press', grow([1.05, 1.05, 1.08, 1.05], function (g, T, R, lit) {
  var L = 13, av = 7, H = [28, 33, 37, 40][T - 1], nb = [2, 3, 4, 4][T - 1], WOOD = '#B98A55', IRON = '#B9B4AE', z = 3, i, s = '', pp = '', cols = [RED, YELLOW, BLUE, RED];
  function up(sg) { var x = sg * L, y = sg * L * K; add(g, WOOD, pg(g, [x - 4.4, y, x + 4.4, y, x + 4.4, y - H, x - 4.4, y - H])); kind(g, 'w'); }
  if (T > 1) { box(g, 0, 0, L + 3.5, av, 3, DIRT); top(g, 0, 0, L + 3.5, av, 3, DIRT); } else z = 0;
  up(-1);
  for (i = 0; i < nb; i++) { // the books it squeezes: covers outside, pages showing at the fore-edge
    var a = 8.5 - (i % 2), q = cor(0, -z, a, 5.4);
    box(g, 0, -z, a, 5.4, 4.2, cols[i]); pp += rq(g, q, 0.8, 10, 1, 3.2);
    if (T > 2) pp += lq(g, q, 2.5, 4.5, 0, 4.2); // bands on the spines
    z += 4.2;
  }
  add(g, PAPER, pp);
  box(g, 0, -z, 10.5, 6.2, 2.4, IRON); top(g, 0, -z, 10.5, 6.2, 2.4, IRON); z += 2.4;
  add(g, IRON, pg(g, [-2, -z, 2, -z, 2, -H - (T > 1 ? 13 : 9), -2, -H - (T > 1 ? 13 : 9)])); kind(g, 'w'); // the screw
  for (i = 2; i < H - z - 1; i += 3.5) s += pl(g, [-2, -z - i, 2, -z - i - 1.8]); add(g, 'ln', s);
  up(1);
  box(g, 0, -H, L + 2.6, 3, 4, WOOD); top(g, 0, -H, L + 2.6, 3, 4, WOOD);
  var hy = -H - (T > 1 ? 11 : 7); g.q = 2; mv(g, 'flip', 0, hy, function () { ln(g, [-11, hy - 6, 11, hy + 6]); add(g, R, el(g, -11, hy - 6, 2.4, 2.4) + el(g, 11, hy + 6, 2.4, 2.4)); }); g.q = 0; // the bar that turns it
  if (T > 3) { g.q = 1; box(g, -15, 17, 6, 4.5, 6, PAPER); top(g, -15, 17, 6, 4.5, 6, PAPER); var c = cor(-15, 17, 6, 4.5); add(g, 'ln', pl(g, [c.Lx, c.Ly - 2, c.Fx, c.Fy - 2, c.Rx, c.Ry - 2]) + pl(g, [c.Lx, c.Ly - 4, c.Fx, c.Fy - 4, c.Rx, c.Ry - 4])); g.q = 0; } // paper waiting its turn
}));

def('music', 'piano house', grow([1.05, 1.05, 1.08, 1.05], function (g, T, R, lit) {
  var au = 13, av = 8, h = [10, 11, 12, 12][T - 1], lg = 5, BODY = '#4A4458', b = [-3, -3 - lg, au, av], c = cor(b[0], b[1], au, av), kz = h - 6, i, s = '';
  function pt(u, v, z) { return [b[0] + u - v, b[1] + (u + v) * K - z]; }
  function keys(u0, z, w) { mv(g, 'bob', 0, 0, function () { var d = '', v; add(g, PAPER, pg(g, pt(u0, av, z).concat(pt(u0 + w, av, z), pt(u0 + w, -av, z), pt(u0, -av, z)))); for (v = -av + 2; v < av; v += 2.3) d += pl(g, pt(u0, v, z).concat(pt(u0 + w * 0.6, v, z))); add(g, 'ln', d); }, { far: [0, 1.6] }); }
  function leg(u, v) { var p = pt(u, v, 0); return pg(g, [p[0] - 1.3, p[1], p[0] + 1.3, p[1], p[0] + 1.3, p[1] + lg + 0.5, p[0] - 1.3, p[1] + lg + 0.5]); }
  add(g, 'k', leg(-au + 2, -av + 2) + leg(-au + 2, av - 1) + leg(au - 1, av - 1) + leg(au - 1, -av + 2)); // it stands on a piano's legs
  box(g, b[0], b[1], au, av, h, BODY);
  var w = lq(g, c, 15, 19, 3.5, 8) + lq(g, c, 21, 24.5, 3.5, 8); add(g, PAPER, w); if (lit) g.lit += w; add(g, PAPER, lq(g, c, 5, 10.5, 0, 8)); add(g, 'k', lq(g, c, 6.2, 9.3, 0, 6.8));
  top(g, b[0], b[1], au, av, h, '#CFA36A');
  for (i = -1; i < 2; i++) s += pl(g, pt(-au + 2, i * 3.4, h).concat(pt(au - 2, i * 3.4, h))); add(g, 'ln', s); // strings under the lid
  var kb = pt(au + 2.5, 0, 0); box(g, kb[0], kb[1] - kz, 2.5, av, 2.5, BODY); keys(au, kz + 2.5, 5); // the keyboard
  if (T > 1) [1, 2].forEach(function (k) { var z = (kz + lg + 2) * (3 - k) / 3, p = pt(au + 2.5 + 5 * k, 0, -lg); box(g, p[0], p[1], 2.5, av, z, PAPER); keys(au + 5 * k, z - lg, 5); }); // more keys, as steps up to it
  add(g, R, pg(g, pt(-au, -av, h).concat(pt(au, -av, h), pt(au, -av + 4, h + 17), pt(-au, -av + 4, h + 17)))); kind(g, 'r'); // the lid, propped open, is the roof
  ln(g, pt(au - 4, av - 3, h).concat(pt(au - 4, -av + 4, h + 15)));
  g.q = 2;
  if (T > 2) { var x = c.Lx + 1, y = c.Ly - h + 2; add(g, YELLOW, P(g, ['M', x, y, 'L', x, y - 19, 'Q', x + 6, y - 24, x + 11, y - 16, 'L', x + 3.5, y, 'z'])); add(g, BODY, P(g, ['M', x + 1.8, y - 3, 'L', x + 1.8, y - 17, 'Q', x + 5.5, y - 19.5, x + 8.2, y - 15, 'z'])); add(g, 'ln', pl(g, [x + 3.6, y - 17.8, x + 3.2, y - 6]) + pl(g, [x + 5.6, y - 17.4, x + 4.4, y - 9])); } // a harp at the tail
  if (T > 3) [[14, -h - 30, 0], [23, -h - 23, 1], [-14, -h - 34, 1]].forEach(function (q) { mv(g, 'hoist', 0, 0, function () { add(g, 'k', el(g, q[0], q[1], 2.4, 1.9)); ln(g, [q[0] + 2.2, q[1], q[0] + 2.2, q[1] - 8]); if (q[2]) ln(g, [q[0] + 2.2, q[1] - 8, q[0] + 5.5, q[1] - 5.5]); }, { far: [2, -8] }); }); // notes float out
  g.q = 0;
}));

def('games', 'house of cards', grow([1.1, 1.1, 1.1, 1.05], function (g, T, R, lit) {
  var w = 6.5, H = [16, 14, 14.5, 14.5][T - 1], s = H * 0.36, rows = [2, 3, 3, 3][T - 1], r, i, n = 0;
  function A(u, z) { // two cards leaning together, their feet at u - s and u + s
    var ax = u, ay = u * K - z - H, lx = u - s, ly = (u - s) * K - z, rx = u + s, ry = (u + s) * K - z, d = w * K, bk = pg(g, [lx + w, ly - d, ax + w, ay - d, ax - w, ay + d, lx - w, ly + d]), mx = (rx + ax) / 2, my = (ry + ay) / 2, red = n++ % 2;
    add(g, R, bk); kind(g, 'w'); add(g, 'sh', bk);
    add(g, PAPER, pg(g, [rx + w, ry - d, ax + w, ay - d, ax - w, ay + d, rx - w, ry + d])); kind(g, 'w');
    add(g, red ? RED : 'k', red ? P(g, ['M', mx, my + 4.5, 'L', mx - 4, my - 1, 'Q', mx - 3, my - 5, mx, my - 2, 'Q', mx + 3, my - 5, mx + 4, my - 1, 'z']) : P(g, ['M', mx, my - 4.5, 'L', mx + 4, my + 0.5, 'Q', mx + 3, my + 4, mx + 0.8, my + 2, 'L', mx + 1.6, my + 4.5, mx - 1.6, my + 4.5, mx - 0.8, my + 2, 'Q', mx - 3, my + 4, mx - 4, my + 0.5, 'z'])); // a heart or a spade
  }
  for (r = 0; r < rows; r++) {
    var m = rows - r, z = r * (H + 0.8);
    if (r) { add(g, PAPER, pg(g, (function () { var u0 = -m * s - s * 0.6, u1 = m * s + s * 0.6; return [u0 - w, u0 * K + w * K - z, u1 - w, u1 * K + w * K - z, u1 + w, u1 * K - w * K - z, u0 + w, u0 * K - w * K - z]; })())); kind(g, 't'); } // a card laid flat carries the next floor
    for (i = 0; i < m; i++) { if (r < rows - 1) A((2 * i - m + 1) * s, z); else mv(g, 'swing', 0, -z, function () { A(0, z); }, { a: 7 }); } // the top pair wobbles
  }
  g.q = 2;
  if (T > 2) { var y = -rows * (H + 0.8) + 1.5; mv(g, 'bob', 0, 0, function () { add(g, RED, pg(g, [-3, y - 2, 3, y - 2, 1.8, y - 9, -1.8, y - 9]) + pg(g, [-5.5, y + 1.5, 5.5, y + 1.5, 4.5, y - 2.5, -4.5, y - 2.5]) + el(g, 0, y - 12.5, 4.5, 4.5)); }, { far: [0, -5] }); } // a pawn on top
  if (T > 3) { ln(g, [17, 9, 32, -20]); ln(g, [32, 9, 17, -20]); add(g, YELLOW, el(g, 19, 5, 3, 3) + el(g, 30, 5, 3, 3)); } // crossed foils
  g.q = 0;
}));

ENV.P.quayrope = function (g) { add(g, '#E3C98F', el(g, 0, -1, 7.5, 4)); add(g, '#E3C98F', el(g, 0, -3.2, 6.2, 3.3)); add(g, 'k', el(g, 0, -3.4, 2.2, 1.1)); ln(g, [6, -2, 12, 2]); };
ENV.P.quaytimber = function (g) { box(g, 0, 0, 12, 4, 3, DIRT); top(g, 0, 0, 12, 4, 3, DIRT); box(g, 1, -3, 12, 2.2, 3, '#CFA36A'); top(g, 1, -3, 12, 2.2, 3, '#CFA36A'); };
ENV.P.quaybale = function (g) { var c = cor(0, 0, 5.5, 4.5); box(g, 0, 0, 5.5, 4.5, 7, PAPER); top(g, 0, 0, 5.5, 4.5, 7, PAPER); add(g, 'ln', pl(g, [c.Lx + 3.6, c.Ly + 2, c.Lx + 3.6, c.Ly - 5]) + pl(g, [c.Lx + 7.4, c.Ly + 4, c.Lx + 7.4, c.Ly - 3])); };
ENV.P.quaygull = function (g) { ln(g, [-1, 0, -1, -4]); ln(g, [1.5, 0, 1.5, -4]); add(g, PAPER, pg(g, [-8, -7, -2, -9.5, 4, -8, 3, -4, -3, -3.5])); add(g, PAPER, el(g, 4, -10.5, 2.4, 2.4)); add(g, YELLOW, pg(g, [6, -11.2, 10, -10, 6, -9.4])); };
ENV.B.quayporter = function (i) { var col = [BLUE, RED, TREE][i % 3]; return '<ellipse cy="-4" rx="3.4" ry="4.6" fill="' + col + '"/><circle cy="-11.5" r="3" fill="' + PAPER + '"/><path d="M-5 -21h10v6h-10z" fill="' + [PAPER, DIRT, YELLOW][i % 3] + '"/>'; };
env('quay', { ground: '#6F7E8C', speck: '#5C6A77', shape: '+', arms: ['u-', 'u+'], only: ['v-', 'v+'], hub: [0, 0, 32, 15],
  layers: [[INK, 40], ['#DAD4C6', 36], ['#B5AD9C', 36, ' stroke-dasharray="1.5 12" stroke-linecap="butt"'], [PAPER, 2.5, ' stroke-dasharray="3 4 9 24" stroke-linecap="butt"']], // pale flags, their joints, and the chalk tally down the middle
  foot: { col: '#DAD4C6', edge: 1, joints: '#B5AD9C' }, bead: { kind: 'quayporter', n: 4, dur: 26 },
  props: [[0.3, -1.05, 'bollard'], [0.1, 1.0, 'bollard'], [1.12, 0.4, 'quaytimber'], [-1.14, -0.36, 'quayrope'], [1.14, -0.34, 'pennant'], [-1.1, 0.38, 'quaygull'], [0.36, -0.4, 'quaygull']] });

epic(39, 'The Guild Mast', 'Every trade hangs its sign and speaks its own tongue from one mast', EK.AT_R, function (g, c, dark, id) {
  var H = 128, WOOD = '#B98A55', i, s = '';
  function yard(y, w) { add(g, c(DIRT), pg(g, [-w, y - 1.6, w, y - 1.6, w, y + 1.6, -w, y + 1.6])); }
  var signs = [
    function (h, x, y) { add(h, c(PAPER), el(h, x, y + 3, 2.6, 2.6)); add(h, c(MUTED), pg(h, [x - 1.3, y + 5, x + 1.3, y + 5, x + 1.3, y + 19, x - 1.3, y + 19]) + pg(h, [x - 5.5, y + 7, x + 5.5, y + 7, x + 5.5, y + 9.4, x - 5.5, y + 9.4]) + P(h, ['M', x - 10, y + 12, 'Q', x - 9, y + 22, x, y + 22, 'Q', x + 9, y + 22, x + 10, y + 12, 'L', x + 6.5, y + 14, 'Q', x + 5.5, y + 18.5, x, y + 18.5, 'Q', x - 5.5, y + 18.5, x - 6.5, y + 14, 'z'])); }, // the sea
    function (h, x, y) { add(h, c(BLUE), pg(h, [x - 1.5, y + 3, x + 1.5, y + 3, x - 5.5, y + 22, x - 8, y + 22]) + pg(h, [x - 1.5, y + 3, x + 1.5, y + 3, x + 8, y + 22, x + 5.5, y + 22])); add(h, c(YELLOW), el(h, x, y + 3.5, 3, 3)); ln(h, [x - 4.6, y + 14, x + 4.6, y + 14]); }, // building
    function (h, x, y) { add(h, c(RED), pg(h, [x - 11, y + 4, x, y + 7.5, x + 11, y + 4, x + 11, y + 17, x, y + 20.5, x - 11, y + 17])); add(h, c(PAPER), pg(h, [x - 9.5, y + 3, x, y + 6, x + 9.5, y + 3, x + 9.5, y + 15, x, y + 18, x - 9.5, y + 15])); add(h, 'ln', pl(h, [x, y + 6, x, y + 18]) + pl(h, [x - 7, y + 7.5, x - 2.5, y + 9]) + pl(h, [x - 7, y + 11, x - 2.5, y + 12.5]) + pl(h, [x + 7, y + 7.5, x + 2.5, y + 9]) + pl(h, [x + 7, y + 11, x + 2.5, y + 12.5])); }, // books
    function (h, x, y) { add(h, c(DIRT), pg(h, [x - 1.6, y + 1, x + 1.6, y + 1, x + 1.6, y + 11, x - 1.6, y + 11]) + pg(h, [x - 3.5, y - 0.5, x + 1.6, y + 1, x + 1.6, y + 3.5, x - 3.5, y + 2])); add(h, c('#E3C98F'), P(h, ['M', x, y + 8, 'Q', x - 9, y + 13, x - 6.5, y + 19, 'Q', x, y + 26, x + 6.5, y + 19, 'Q', x + 9, y + 13, x, y + 8, 'z'])); add(h, 'k', el(h, x, y + 17, 2.2, 2.2)); add(h, 'ln', pl(h, [x - 0.8, y + 2, x - 0.8, y + 14]) + pl(h, [x + 0.8, y + 2, x + 0.8, y + 14])); }, // music
    function (h, x, y) { add(h, c(PAPER), pg(h, [x - 6.5, y + 22, x + 6.5, y + 22, x + 6.5, y + 19, x + 4, y + 18, x + 5.5, y + 10, x + 2.5, y + 4, x - 1, y + 3, x - 2, y + 0.5, x - 3.5, y + 3.5, x - 8.5, y + 9, x - 7.5, y + 12.5, x - 2, y + 10.5, x - 4, y + 18, x - 6.5, y + 19])); add(h, 'k', el(h, x - 2.4, y + 6, 0.9, 0.9)); } // games
  ];
  EK.drum(g, c('#B9B4AE'), 17, 17, 0, 5);
  for (i = 1; i < 5; i++) s += pl(g, [-30 + i * 6, -i * 19.4 + 2, -i * 0.5, -i * 19.4 + 2]) + pl(g, [30 - i * 6, -i * 19.4 + 6, i * 0.5, -i * 19.4 + 6]);
  add(g, 'ln', pl(g, [-30, 2, 0, -97]) + pl(g, [30, 6, 0, -97]) + s); // shrouds to climb by
  cyl(g, 0, -5, 3.6, 2.2, H - 5, c(WOOD));
  yard(-50, 39); yard(-80, 31); yard(-106, 20);
  cyl(g, 0, -98, 5, 7.5, 7, c(PAPER)); add(g, c(DIRT), el(g, 0, -105, 7.5, 7.5 * K));
  [[-30, -50], [30, -50], [-23, -80], [23, -80], [13, -106]].forEach(function (q, k) { EK.sway(g, dark, id + 's' + k, 2.6 + k * 0.4, 5, function (h) { ln(h, [q[0], q[1], q[0], q[1] + 4]); at(h, q[0], q[1] + 2, 1.25, function (h) { signs[k](h, 0, 0); }); }); });
  EK.sway(g, dark, id + 'l', 3, 8, function (h) { ln(h, [-13, -106, -13, -98]); var lamp = pg(h, [-15.5, -98, -10.5, -98, -9.5, -91, -16.5, -91]); add(h, c(YELLOW), lamp); EK.light(h, dark, lamp); });
  ln(g, [0, -H, 0, -H - 12]); add(g, c(RED), pg(g, [0, -H - 12, 15, -H - 8.5, 0, -H - 5]));
});
