function feather(g, x0, y0, x1, y1, w, col) { // a quill: nib at (x0, y0), tip of the plume at (x1, y1)
  var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L * w, ny = dx / L * w, bx = x0 + dx * 0.28, by = y0 + dy * 0.28, mx = x0 + dx * 0.62, my = y0 + dy * 0.62;
  add(g, col, P(g, ['M', bx, by, 'Q', mx + nx * 1.5, my + ny * 1.5, x1, y1, 'Q', mx - nx * 1.5, my - ny * 1.5, bx, by, 'z']));
  add(g, 'ln', pl(g, [x0, y0, x1 - dx * 0.06, y1 - dy * 0.06]) + pl(g, [mx, my, mx + nx * 0.62 + dx * 0.1, my + ny * 0.62 + dy * 0.1]) + pl(g, [bx + dx * 0.16, by + dy * 0.16, bx + dx * 0.24 - nx * 0.5, by + dy * 0.24 - ny * 0.5]));
  add(g, 'k', pg(g, [x0, y0, x0 + dx * 0.07 + nx * 0.14, y0 + dy * 0.07 + ny * 0.14, x0 + dx * 0.07 - nx * 0.14, y0 + dy * 0.07 - ny * 0.14]));
}
function letter(g, x, y, s) { add(g, PAPER, pg(g, [x - 4 * s, y - 2.6 * s, x + 4 * s, y - 2.6 * s, x + 4 * s, y + 2.6 * s, x - 4 * s, y + 2.6 * s])); add(g, 'ln', pl(g, [x - 4 * s, y - 2.6 * s, x, y + 0.6 * s, x + 4 * s, y - 2.6 * s])); }
var INKB = '#2B3F7A';

def('scrib', 'inkwell tower', grow([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  var r = [12, 12, 13, 13][T - 1], h = [11, 19, 27, 33][T - 1], q = [34, 38, 44, 50][T - 1], z = h + 4 + 4;
  g.q = 1; add(g, INKB, P(g, ['M', -r - 9, 6, 'Q', -r - 2, 0, -r + 4, 6, 'Q', -r - 2, 11, -r - 9, 6, 'z'])); g.q = 0; // a blot it left
  cyl(g, 0, 0, r, r - 1.5, h, INKB);
  if (T > 1) { add(g, PAPER, 'M' + X(g, -r + 0.6) + ' ' + Y(g, -h * 0.3) + arcTo(g, r - 0.6, 0, r - 0.6, -h * 0.3) + 'L' + X(g, r - 1) + ' ' + Y(g, -h * 0.7) + arcTo(g, r - 1, 1, -r + 1, -h * 0.7) + 'z'); cwin(g, 0, -h * 0.3, r - 0.8, 2, T > 2 ? 3 : 2, 3.4, h * 0.26, lit); } // the label, with windows in it
  if (T > 2) add(g, 'k', pg(g, [-2.6, r * K - 0.5, 2.6, r * K - 0.5, 2.6, r * K - 8, -2.6, r * K - 8]));
  cyl(g, 0, -h, r - 1.5, 5.5, 4, INKB); cyl(g, 0, -h - 4, 5.5, 5.5, 3, INKB);
  add(g, PAPER, el(g, 0, -h - 7, 6.6, 6.6 * K)); kind(g, 't'); add(g, 'k', el(g, 0, -h - 7, 4.4, 4.4 * K));
  if (T > 3) { g.q = 2; mv(g, 'swing', -2, -z + 1, function () { feather(g, -2, -z + 1, -15, -z - 30, 5, YELLOW); }, { a: 9 }); g.q = 0; }
  g.q = 2; mv(g, 'swing', 1, -z + 1.5, function () { feather(g, 1, -z + 1.5, 13 + T, -z - q, 5.5 + T * 0.6, PAPER); }, { a: 12 }); g.q = 0;
  if (T > 1) { g.q = 1; add(g, PAPER, pg(g, [r + 2, 10, r + 15, 4, r + 19, 9, r + 6, 15])); add(g, 'ln', pl(g, [r + 6, 10.5, r + 13, 7.2]) + pl(g, [r + 8, 12.5, r + 14, 9.8])); g.q = 0; } // a written sheet
}));

def('leg', 'open-book hall', grow([0.84, 0.92, 1, 1], function (g, T, R, lit) {
  var au = [14, 15, 16, 17][T - 1], av = 8, h = [7, 11, 15, 18][T - 1], e = 10, c = cor(0, 0, au, av), b = [0, 0, au, av], i, s = '';
  function f(d, z, v) { v = v || 0; return [c.Lx + d + v, c.Ly + d * K - v * K - z]; }
  function zc(t, side) { var a = h + e, m = h + e + 4, k = h + 3; return side ? (1 - t) * (1 - t) * k + 2 * t * (1 - t) * m + t * t * a : (1 - t) * (1 - t) * a + 2 * t * (1 - t) * m + t * t * k; }
  function page(side) { // one page's face, curving down to the spine
    var d0 = side * au, p = [f(d0, side ? h + 3 : h + e), f(d0 + au / 2, h + e + 4), f(d0 + au, side ? h + e : h + 3)], V = 2 * av, q = [f(d0, side ? h + 3 : h + e, V), f(d0 + au / 2, h + e + 4, V), f(d0 + au, side ? h + e : h + 3, V)];
    add(g, PAPER, P(g, ['M', p[0][0], p[0][1], 'Q', p[1][0], p[1][1], p[2][0], p[2][1], 'L', q[2][0], q[2][1], 'Q', q[1][0], q[1][1], q[0][0], q[0][1], 'z'])); kind(g, 'r');
    for (i = 1; i < 4; i++) { var v = V * i / 4, a = [], t; for (t = 0.18; t < 0.9; t += 0.32) { var w = f(d0 + au * t, zc(t, side), v); a.push(w[0], w[1]); } s += pl(g, a); }
  }
  if (T > 2) { g.q = 1; [[-au - 4, 12, 7, RED], [-au - 4, 9.5, 6, BLUE], [-au - 5, 7, 5, YELLOW]].forEach(function (q) { box(g, q[0], q[1], q[2], 3.5, 2.5, q[3]); top(g, q[0], q[1], q[2], 3.5, 2.5, PAPER); }); g.q = 0; } // volumes for steps
  box(g, 0, 0, au, av, h, PAPER); door(g, b, 0.5); if (T > 1) { wl(g, b, 0.18, h * 0.35, 4, 5.5, lit); wl(g, b, 0.82, h * 0.35, 4, 5.5, lit); wr(g, b, 0.5, h * 0.35, 4, 5.5, lit); }
  add(g, R, lq(g, c, -1.5, 2 * au + 1.5, h, h + 2.5) + rq(g, c, -1.5, 2 * av + 1.5, h, h + 2.5)); // the cover
  add(g, PAPER, rq(g, c, 0, 2 * av, h + 2.5, h + e)); kind(g, 'w'); add(g, 'sh', rq(g, c, 0, 2 * av, h + 2.5, h + e)); add(g, 'ln', pl(g, f(2 * au, h + 4.5).concat(f(2 * au, h + 4.5, 2 * av))) + pl(g, f(2 * au, h + 6.5).concat(f(2 * au, h + 6.5, 2 * av))));
  page(0); page(1); add(g, 'ln', s);
  var m = f(au, h + 3), l = f(0, h + e), r = f(2 * au, h + e), l2 = f(0, h + 2.5), r2 = f(2 * au, h + 2.5), q1 = f(au / 2, h + e + 4), q2 = f(1.5 * au, h + e + 4);
  add(g, PAPER, P(g, ['M', l2[0], l2[1], 'L', l[0], l[1], 'Q', q1[0], q1[1], m[0], m[1], 'Q', q2[0], q2[1], r[0], r[1], 'L', r2[0], r2[1], 'z'])); kind(g, 'w'); // the page ends, as the reader sees them
  add(g, 'ln', P(g, ['M', l[0], l[1] + 2.2, 'Q', q1[0], q1[1] + 2.2, m[0], m[1] + 1.4, 'Q', q2[0], q2[1] + 2.2, r[0], r[1] + 2.2]) + pl(g, [m[0], m[1], m[0], m[1] + 3]));
  { g.q = 2; mv(g, 'swing', m[0], m[1], function () { add(g, RED, pg(g, [m[0] - 1.6, m[1] + 1, m[0] + 1.6, m[1] + 1, m[0] + 1.6, m[1] + 13, m[0], m[1] + 10.5, m[0] - 1.6, m[1] + 13])); }, { a: 18 }); g.q = 0; } // ribbon marker
  if (T > 2) { g.q = 2; var a0 = f(au, h + 3, av * 0.4), a1 = f(au, h + 3, av * 1.9); [[-5, 15], [4, 17]].slice(0, T - 2).forEach(function (o) { mv(g, 'wave', a0[0], a0[1], function () { add(g, PAPER, P(g, ['M', a0[0], a0[1], 'Q', a0[0] + o[0] * 0.2, a0[1] - o[1] * 0.7, a0[0] + o[0], a0[1] - o[1], 'L', a1[0] + o[0], a1[1] - o[1], 'Q', a1[0] + o[0] * 0.2, a1[1] - o[1] * 0.7, a1[0], a1[1], 'z'])); }); }); g.q = 0; } // pages turning
  if (T > 3) { g.q = 1; at(g, au + 10, 11, 0.8, function (g) { person(g, BLUE); }); g.q = 0; books(g, au + 3, 16); }
}));

def('clam', 'exclamation tower', grow([0.92, 0.96, 1, 1], function (g, T, R, lit) {
  var H = [30, 36, 40, 44][T - 1], r0 = 4, r1 = [8.5, 9.5, 10.5, 11.5][T - 1], col = T > 2 ? RED : '#EF7F6E', z = 17, k;
  function wave(x, y, d, s) { g.q = 2; mv(g, 'pulse', x, y, function () { add(g, 'ln', P(g, ['M', x, y - 4 * s, 'Q', x + d * 4 * s, y, x, y + 4 * s]) + P(g, ['M', x + d * 4, y - 7 * s, 'Q', x + d * (4 + 7 * s), y, x + d * 4, y + 7 * s])); }); g.q = 0; }
  cyl(g, 0, 2, 8.5, 8.5, 5, col); dome(g, 0, 2, 8.5, 5, col); add(g, 'k', half(g, 0, 2 + 8.5 * K, 2.6, 6, 1)); // the dot: a round hut
  add(g, 'ln', pl(g, [-2.5, -11, -2.5, -z]) + pl(g, [2.5, -11, 2.5, -z]) + pl(g, [0, -12, 0, -z]));
  cyl(g, 0, -z, r0, r1, H, col); add(g, col, el(g, 0, -z - H, r1, r1 * K)); kind(g, 't');
  if (T > 1) { add(g, 'ln', ring(g, 0, -z - H * 0.5, r0 + (r1 - r0) * 0.5) + ring(g, 0, -z - H * 0.5 - 2.5, r0 + (r1 - r0) * 0.54)); for (k = 0; k < T - 1; k++) { var y = -z - H * (0.82 - k * 0.24), w = pg(g, [-1.7, y, 1.7, y, 1.7, y - 5.5, -1.7, y - 5.5]); add(g, 'k', w); if (lit) g.lit += w; } }
  if (T > 2) [0.36, 0.72].slice(0, T - 2).forEach(function (t, k) { // a balcony to shout from
    var y = -z - H * t, r = r0 + (r1 - r0) * t + 3.5, d = k ? 1 : -1;
    add(g, PAPER, 'M' + X(g, -r) + ' ' + Y(g, y) + arcTo(g, r, 0, r, y) + 'L' + X(g, r) + ' ' + Y(g, y - 3) + arcTo(g, r, 1, -r, y - 3) + 'z'); kind(g, 'w');
    g.q = 2; at(g, d * (r - 1), y - 2, 0.62, function (g) { person(g, BLUE); }); horn(g, d * (r + 1), y - 8, d, 0.45); g.q = 0; wave(d * (r + 11), y - 8, d, 0.8);
  });
  if (T > 1) wave(r1 + 5, -z - H - 2, 1, 1); 
}));

def('orare', 'pulpit house', grow([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  var st = [9, 12, 16, 19][T - 1], tub = 10, ph = st + tub + [20, 22, 24, 26][T - 1], W = '#B98A55', n = [2, 3, 4, 5][T - 1], i, r = 10.5;
  add(g, DIRT, pg(g, [5.5, -4, 8.5, -4, 8.5, -4 - ph, 5.5, -4 - ph])); // the post that holds the sounding board
  for (i = n - 1; i >= 0; i--) { var t = (i + 1) / n, x = -r - 3 - (n - 1 - i) * 5.2, y = 3 + (n - 1 - i) * 2.2; box(g, x, y, 3, 4.5, st * t, W); top(g, x, y, 3, 4.5, st * t, PAPER); } // the little stair
  if (T > 2) { g.q = 2; ln(g, [-r - 3 - (n - 1) * 5.2 - 3, 3 + (n - 1) * 2.2 - st / n - 7, -r - 1, -st - 9]); ln(g, [-r - 3 - (n - 1) * 5.2 - 3, 3 + (n - 1) * 2.2 - st / n, -r - 3 - (n - 1) * 5.2 - 3, 3 + (n - 1) * 2.2 - st / n - 7]); g.q = 0; }
  cyl(g, 0, 0, 5.5, 3.5, st, W);
  cyl(g, 0, -st, 7, r, tub, W); add(g, DIRT, el(g, 0, -st - tub, r, r * K)); kind(g, 't'); add(g, 'k', el(g, 0, -st - tub, r - 2, (r - 2) * K));
  if (T > 1) cwin(g, 0, -st - 1, 8.6, 1.5, 3, 4.6, 5.5, 0); else add(g, 'ln', ring(g, 0, -st - 5, 8.6));
  g.q = 1; at(g, 0, -st - tub + 4, 0.9, function (g) { person(g, 'k'); }); ln(g, [-3, -st - tub - 4, -8, -st - tub - 10]); g.q = 0; // the speaker, one arm raised
  add(g, W, 'M' + X(g, -r + 0.3) + ' ' + Y(g, -st - tub + 0.6) + arcTo(g, r, 0, r - 0.3, -st - tub + 0.6) + 'L' + X(g, r - 0.3) + ' ' + Y(g, -st - tub - 2.5) + arcTo(g, r, 0, -r + 0.3, -st - tub - 2.5) + 'z'); // the near rim hides his feet
  var cy = -ph - 2, cr = r + 3;
  add(g, R, el(g, 2, cy + 3, cr, cr * K)); kind(g, 't'); add(g, R, el(g, 2, cy, cr, cr * K)); kind(g, 't');
  if (T > 2) cone(g, 2, cy + 2, cr - 3, 2, T > 3 ? 20 : 8, R);
  if (T > 3) { cross(g, 2, cy - 22); lantern(g, 2 - cr + 2, cy + 3, lit); }
  else if (lit) { var d = el(g, 2, cy + 3 + cr * K, 2.4, 1.6); add(g, YELLOW, d); g.lit += d; }
  if (T > 3) { g.q = 1; crowd(g, [-10, 17, 2, 20, 14, 17], BLUE); g.q = 0; }
}));

def('littera', 'pillar box', grow([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  var r = [10.5, 11.5, 12, 12.5][T - 1], h = [27, 34, 40, 45][T - 1], y = -h + 9, i;
  if (T > 2) shelter(g, 22, -6, 9, 7, 13, R, function (g) { box(g, 22, -5, 6, 4, 6, DIRT); top(g, 22, -5, 6, 4, 6, PAPER); letter(g, 21, -12, 0.8); }, 'g'); // the sorting porch
  cyl(g, 0, 0, r + 1, r + 1, 4, 'k'); cyl(g, 0, -4, r, r, h - 4, RED);
  add(g, 'ln', ring(g, 0, -h * 0.5, r));
  add(g, 'k', pg(g, [-6.5, y + 1, 5, y + 2.6, 5, y - 0.6, -6.5, y - 2.2])); add(g, PAPER, pg(g, [-4, y + 8.5, 2.5, y + 9.4, 2.5, y + 4.4, -4, y + 3.5])); // the slot, and the plate under it
  if (T > 3) { var w = pg(g, [-3, r * K - 4.5, 3, r * K - 4.5, 3, r * K - 13, -3, r * K - 13]); add(g, 'k', w); if (lit) g.lit += w; }
  cyl(g, 0, -h, r + 2, r + 2, 2.5, RED); add(g, RED, 'M' + X(g, -r - 2) + ' ' + Y(g, -h - 2.5) + 'Q' + X(g, 0) + ' ' + Y(g, -h - 13) + ' ' + X(g, r + 2) + ' ' + Y(g, -h - 2.5) + arcTo(g, r + 2, 1, -r - 2, -h - 2.5) + 'z'); kind(g, 'r');
  if (T > 3) crown(g, 0, -h - 7, 0.9); else disc(g, 'k', 0, -h - 8.5, 1.8);
  if (T > 1) { g.q = 2; [[-14, 5, 1], [-21, -5, 0.9], [-15, -14, 0.8], [-23, -19, 0.7], [-12, -24, 0.7]].slice(0, T + 1).forEach(function (p) { mv(g, 'drift', 0, 0, function () { letter(g, p[0], y + p[1], p[2]); }, { far: [-5, -7] }); }); g.q = 0; } // letters fluttering out
  if (T === 1) { g.q = 2; mv(g, 'drift', 0, 0, function () { letter(g, -9, y + 1, 0.8); }, { far: [-5, -7] }); g.q = 0; }
}));

ENV.P.estuaryquills = function (g) { [[-6, -15, -0.5], [0, -20, 0], [6, -14, 0.6]].forEach(function (q) { ln(g, [q[0] * 0.4, 1, q[0], q[1]]); add(g, PAPER, P(g, ['M', q[0] * 0.6, q[1] * 0.45, 'Q', q[0] - 3.5, q[1] * 0.8, q[0], q[1], 'Q', q[0] + 3.5, q[1] * 0.7, q[0] * 0.6, q[1] * 0.45, 'z'])); }); };
ENV.P.estuarybank = function (g) { add(g, '#FBF4DC', el(g, 0, 0, 15, 6)); add(g, 'ln', pl(g, [-7, 1, 2, 1]) + pl(g, [-2, -2, 6, -2])); };
ENV.P.estuarybottle = function (g) { add(g, '#BFE3D8', pg(g, [-7, -1, 3, -5, 5, -1, -5, 3])); add(g, DIRT, pg(g, [3, -5, 7, -6.5, 8, -4, 5, -2.5])); };
ENV.B.paperboat = function (i) { return '<path d="M-8 -3h16l-4 5h-8z" fill="' + PAPER + '"/><path d="M0 -3v-9l6 9z" fill="' + [PAPER, '#FBE9A8', '#F6C9C0'][i % 3] + '"/>'; };
env('estuary', { moves: true, kind: 'water', ground: '#E9DDB4', speck: '#D8C994',
  lines: [[[0.04, -ENV.E], [0.2, -1.0], [-0.2, -0.7], [0.2, -0.36], [0, 0], [-0.2, 0.36], [0.2, 0.7], [-0.2, 1.0], [-0.04, ENV.E]]], // a channel that curls like a line of handwriting
  spur: { 'u+': { p: [[ENV.E, 0], [0.8, 0.02], [0.2, 0]], layers: [[INK, 26], ['#C9A46E', 22]] } }, // a footpath from the dry side
  foot: { col: '#C9A46E', edge: 1 },
  layers: [[INK, 28], ['#2B3F7A', 24], ['#4563A8', 9]], flow: [[PAPER, 2.5, '9 21', 4]], bead: { kind: 'paperboat', n: 4, dur: 30 },
  props: [[1.16, -0.34, 'estuaryquills'], [-0.44, 0.06, 'estuaryquills'], [-1.1, 0.3, 'estuaryquills'], [1.14, 0.36, 'estuarybank'], [-0.42, -0.2, 'estuarybank'], [-1.0, -0.14, 'estuarybottle'], [0.36, 1.12, 'reeds']] });

epic(24, 'The Message in a Bottle', 'Written, read, cried aloud and prayed over: one letter the tide carries out', EK.AT_R, function (g, c, dark, id) {
  var GL = '#BFE3D8', r = 27, h = 62, y0 = -6, nk = 9, sh = 16, nh = 16, ty = y0 - h - sh - nh;
  add(g, c('#FBF4DC'), P(g, ['M', -58, 2, 'Q', -58, -16, 0, -16, 'Q', 58, -16, 58, 2, 'Q', 58, 22, 0, 22, 'Q', -58, 22, -58, 2, 'z'])); add(g, 'ln', pl(g, [-40, 6, -22, 6]) + pl(g, [24, 10, 42, 10])); // the sandbank it ran aground on
  cyl(g, 0, y0, r, r, h, c(GL)); cyl(g, 0, y0 - h, r, nk, sh, c(GL));
  var roll = pg(g, [-11, y0 - 8, 11, y0 - 8, 11, y0 - 56, -11, y0 - 56]); // the letter, rolled, with its seal
  add(g, c(PAPER), roll); EK.light(g, dark, roll); add(g, c(PAPER), el(g, 0, y0 - 56, 11, 4.5) + el(g, 0, y0 - 8, 11, 4.5)); add(g, 'ln', P(g, ['M', -4, y0 - 56, 'Q', 0, y0 - 59, 3, y0 - 56, 'Q', 0, y0 - 54.5, -1, y0 - 56]));
  add(g, 'ln', pl(g, [-6, y0 - 46, 6, y0 - 46]) + pl(g, [-6, y0 - 40, 3, y0 - 40]) + pl(g, [-6, y0 - 22, 6, y0 - 22]) + pl(g, [-6, y0 - 16, 2, y0 - 16]));
  add(g, c(RED), pg(g, [-11, y0 - 35, 11, y0 - 35, 11, y0 - 28, -11, y0 - 28])); add(g, c(RED), el(g, 0, y0 - 31.5, 5, 5));
  add(g, c(PAPER), pg(g, [-r + 5, y0 - 6, -r + 9, y0 - 5, -r + 9, y0 - h + 6, -r + 5, y0 - h + 5])); add(g, 'ln', ring(g, 0, y0 - h, r)); // the shine on the glass
  cyl(g, 0, y0 - h - sh, nk, nk, nh, c(GL)); cyl(g, 0, ty + 3, nk + 2.5, nk + 2.5, 3, c(GL)); add(g, c(GL), el(g, 0, ty, nk + 2.5, (nk + 2.5) * K));
  add(g, c(DIRT), 'M' + X(g, -nk - 9) + ' ' + Y(g, y0 - h - sh - 3) + arcTo(g, nk + 9, 0, nk + 9, y0 - h - sh - 3) + 'L' + X(g, nk + 9) + ' ' + Y(g, y0 - h - sh - 6) + arcTo(g, nk + 9, 1, -nk - 9, y0 - h - sh - 6) + 'z'); // a gallery round the neck, to speak and pray from
  EK.folk(g, c, 'k', -nk - 5, y0 - h - sh - 3, 0.5); ln(g, [-nk - 3, y0 - h - sh - 9, -nk + 2, y0 - h - sh - 14]);
  EK.folk(g, c, BLUE, nk + 5, y0 - h - sh - 3, 0.5); add(g, c(YELLOW), pg(g, [nk + 8, y0 - h - sh - 11, nk + 17, y0 - h - sh - 15, nk + 17, y0 - h - sh - 6]));
  EK.flicker(g, dark, id + 'v', 1.4, 1, function (q) { add(q, 'ln', P(q, ['M', nk + 21, y0 - h - sh - 15, 'Q', nk + 25, y0 - h - sh - 10.5, nk + 21, y0 - h - sh - 6]) + P(q, ['M', nk + 26, y0 - h - sh - 18, 'Q', nk + 32, y0 - h - sh - 10.5, nk + 26, y0 - h - sh - 3])); });
  EK.drum(g, c('#C9A06A'), nk - 1.5, nk + 1, ty + 1, 13); // the cork, a little tower
  var w = pg(g, [-2, ty - 3, 2, ty - 3, 2, ty - 9, -2, ty - 9]); add(g, 'k', w); EK.light(g, dark, w);
  cone(g, 0, ty - 12, nk + 3, 0, 12, c(RED));
  EK.sway(g, dark, id + 'q', 3.2, 5, function (q) { feather(q, 0, ty - 22, 13, ty - 52, 6, c(PAPER)); }); // the quill that wrote it
  var bc = cor(40, 12, 9, 6); // an open book left on the sand
  add(g, c(BLUE), pg(g, [bc.Lx, bc.Ly, bc.Fx, bc.Fy, bc.Rx, bc.Ry, bc.Bx, bc.By])); add(g, c(PAPER), pg(g, [bc.Lx + 2, bc.Ly - 2, bc.Fx, bc.Fy - 3, bc.Rx - 2, bc.Ry - 2, bc.Bx, bc.By - 1])); ln(g, [(bc.Lx + bc.Bx) / 2 + 1, (bc.Ly + bc.By) / 2 - 1.5, (bc.Fx + bc.Rx) / 2 - 1, (bc.Fy + bc.Ry) / 2 - 2.5]);
  EK.bob(g, dark, id + 'l', 2.6, 3, 3, function (q, i) { var p = [[-44, -22], [-52, 0], [-38, -40]][i]; letter(q, p[0], p[1], 1.3); }); // letters the wind has caught
});
