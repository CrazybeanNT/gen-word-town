function torso(g, x, b, w, H, col) { // a dressmaker's form: hem at b, neck stub on top
  var d = P(g, ['M', x - w * 0.8, b, 'Q', x - w * 1.05, b - H * 0.25, x - w * 0.62, b - H * 0.5, 'Q', x - w * 1.2, b - H * 0.72, x - w, b - H * 0.9, 'L', x - w * 0.3, b - H, 'L', x - w * 0.3, b - H - 3, 'L', x + w * 0.3, b - H - 3, 'L', x + w * 0.3, b - H, 'L', x + w, b - H * 0.9, 'Q', x + w * 1.2, b - H * 0.72, x + w * 0.62, b - H * 0.5, 'Q', x + w * 1.05, b - H * 0.25, x + w * 0.8, b, 'z']);
  add(g, col, d); kind(g, 'w');
  add(g, 'sh', P(g, ['M', x + w * 0.1, b, 'L', x + w * 0.1, b - H - 3, 'L', x + w * 0.3, b - H - 3, 'L', x + w * 0.3, b - H, 'L', x + w, b - H * 0.9, 'Q', x + w * 1.2, b - H * 0.72, x + w * 0.62, b - H * 0.5, 'Q', x + w * 1.05, b - H * 0.25, x + w * 0.8, b, 'z']));
  add(g, 'ln', pl(g, [x - w * 0.25, b, x - w * 0.25, b - H]) + P(g, ['M', x - w * 0.62, b - H * 0.5, 'Q', x, b - H * 0.44, x + w * 0.62, b - H * 0.5]));
  add(g, DIRT, el(g, x, b - H - 3, w * 0.3, 1.5)); add(g, 'k', el(g, x, b - H - 5.5, 1.5, 1.5));
}
function stand(g, x, y, p) { add(g, 'ln', pl(g, [x, y - p, x, y - 2]) + pl(g, [x - 6, y + 2, x, y - 3, x + 6, y + 2]) + pl(g, [x, y - 3, x, y + 4])); }
function ham(g, x, y, s, col) { ln(g, [x, y, x, y + 3 * s]); add(g, col, P(g, ['M', x - 1.2 * s, y + 3 * s, 'Q', x - 6 * s, y + 8 * s, x - 3 * s, y + 12 * s, 'Q', x, y + 14 * s, x + 3 * s, y + 12 * s, 'Q', x + 6 * s, y + 8 * s, x + 1.2 * s, y + 3 * s, 'z'])); add(g, PAPER, el(g, x, y + 11 * s, 1.7 * s, s)); }
function bat(g, x, y, s) { add(g, 'k', pg(g, [x, y - 1.5 * s, x + 3 * s, y - 4.5 * s, x + 9 * s, y - 2 * s, x + 6.5 * s, y, x + 4.5 * s, y - 0.5 * s, x + 2.5 * s, y + 2 * s, x, y + 0.8 * s, x - 2.5 * s, y + 2 * s, x - 4.5 * s, y - 0.5 * s, x - 6.5 * s, y, x - 9 * s, y - 2 * s, x - 3 * s, y - 4.5 * s])); }
function eye(g, x, y, s, lit) { var d = P(g, ['M', x - 7 * s, y, 'Q', x, y - 7 * s, x + 7 * s, y, 'Q', x, y + 7 * s, x - 7 * s, y, 'z']); add(g, PAPER, d); if (lit) g.lit += d; add(g, BLUE, el(g, x, y, 2.8 * s, 2.8 * s)); add(g, 'k', el(g, x, y, 1.3 * s, 1.3 * s)); }
var HAM = '#F08A7A';

ham = moving('swing', ham, 14); bat = moving('wave', bat); eye = moving('unroll', eye); // a bat's wings beat, an eye shuts

def('corp', 'tailor\'s dummy', grow([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  var w = [10, 11, 11.5, 12][T - 1], H = [25, 29, 31, 34][T - 1], p = [11, 13, 5, 5][T - 1], b = -p, LIN = '#EAD9BC';
  if (T > 3) { at(g, -25, 6, 0.5, function (g) { stand(g, 0, 0, 12); torso(g, 0, -12, 10, 24, RED); }); at(g, 26, 0, 0.5, function (g) { stand(g, 0, 0, 12); torso(g, 0, -12, 10, 24, BLUE); }); } // smaller forms in a row
  if (T > 2) { // the shop in its base
    var sh = T > 3 ? 14 : 12; cyl(g, 0, 2, 13, 12, sh, PAPER); add(g, 'k', half(g, 0, 2 + 13 * K, 3, 8, 1)); cwin(g, 4.5, 2, 12.5, 4, 2, 4, 5, lit);
    cyl(g, 0, 2 - sh, 14, 12, 2.5, R); add(g, R, el(g, 0, -sh - 0.5, 12, 12 * K)); kind(g, 't'); b = -sh - p; ln(g, [0, -sh, 0, b]);
  } else { g.q = 1; add(g, DIRT, el(g, 0, 2, 9, 4)); g.q = 0; stand(g, 0, 0, p); }
  mv(g, 'swing', 0, b + p, function () { torso(g, 0, b, w, H, LIN);
  if (T > 1) { g.q = 2; add(g, YELLOW, pg(g, [-w, b - H * 0.9, -w + 3.5, b - H * 0.93, w * 0.9, b - H * 0.2, w * 0.9 - 3, b - H * 0.13]) + pg(g, [w * 0.9 - 3, b - H * 0.13, w * 0.9, b - H * 0.2, w + 5, b + 4, w + 2, b + 5])); // the tape-measure sash
    var s = '', i; for (i = 1; i < 6; i++) { var t = i / 6, x = -w + 1.7 + (w * 1.9 - 3) * t, y = b - H * (0.915 - 0.75 * t); s += pl(g, [x - 1.2, y + 1.6, x + 0.6, y - 0.8]); } add(g, 'ln', s); g.q = 0; } }, { a: 6 });
  if (T > 2) { g.q = 2; ln(g, [-w - 7, b - H * 0.55, -w - 7, 2 - (T > 3 ? 14 : 12) + 13 * K]); add(g, MUTED, P(g, ['M', -w - 10, b - H * 0.55, 'L', -w - 4, b - H * 0.55, 'L', -w - 7, b - H * 0.55 - 5, 'z'])); g.q = 0; }
}));

def('cor', 'drum tower', grow([0.92, 0.96, 1, 1], function (g, T, R, lit) {
  var r = [13, 14, 14, 15][T - 1], h = [12, 15, 15, 16][T - 1], L = [8, 8, 7, 7][T - 1], y = -L, RIM = '#E9C46A', ty;
  function drum(y, r, h, n) {
    cyl(g, 0, y, r, r, h, RED); band(g, 0, y, r + 0.4, r + 0.4, 2.2, RIM); band(g, 0, y - h + 2.2, r + 0.4, r + 0.4, 2.2, RIM);
    var a = [], i; for (i = 0; i <= n; i++) { var t = Math.PI * i / n; a.push(-r * Math.cos(t), y + r * K * Math.sin(t) - (i % 2 ? h - 2.4 : 2.4)); } ln(g, a); // the lacing
    add(g, PAPER, el(g, 0, y - h, r, r * K)); kind(g, 't');
  }
  [-r + 2.5, r - 2.5, 0].forEach(function (x, i) { add(g, DIRT, pg(g, [x - 1.6, y + (i > 1 ? r * K : 2), x + 1.6, y + (i > 1 ? r * K : 2), x + (i > 1 ? 1.6 : x > 0 ? 4 : -1), 3 + (i > 1 ? 4 : 0), x - (i > 1 ? 1.6 : x > 0 ? -1 : 4), 3 + (i > 1 ? 4 : 0)])); }); // its legs
  drum(y, r, h, T > 1 ? 8 : 6); ty = y - h;
  if (T > 1) { add(g, 'k', half(g, 0, y + r * K - 0.5, 2.6, 6.5, 1)); cwin(g, 0, y, r, h * 0.42, 2, 3.4, 4.5, lit); }
  if (T > 2) { drum(ty, r * 0.62, h * 0.8, 6); ty -= h * 0.8; }
  var q = T > 2 ? r * 0.62 : r;
  if (T > 3) { // a roof on posts, the beaters slung under it
    var ph = 17; ln(g, [-q + 1, ty, -q + 1, ty - ph]); ln(g, [q - 1, ty, q - 1, ty - ph]); cone(g, 0, ty, q + 4, ph, 12, R);
    g.q = 2; mv(g, 'drive', 0, 0, function () { ln(g, [-4, ty - ph, -6, ty - 6]); ln(g, [4, ty - ph, 7, ty - 9]); disc(g, PAPER, -6, ty - 4.5, 2.6); disc(g, PAPER, 7, ty - 7.5, 2.6); }, { far: [0, -6] }); g.q = 0;
  } else { g.q = 2; mv(g, 'drive', 0, 0, function () { ln(g, [-3.5, ty - 2.5, -q - 3, ty - 17]); ln(g, [4, ty - 4, q + 2, ty - 19]); disc(g, PAPER, -3.5, ty - 2.5, 2.6); disc(g, PAPER, 4, ty - 4, 2.6); }, { far: [0, -8] }); g.q = 0; } // two beaters at rest on the skin
  if (T > 2) { g.q = 2; add(g, 'ln', P(g, ['M', q + 6, ty - 8, 'Q', q + 10, ty - 3, q + 6, ty + 2]) + P(g, ['M', -q - 6, ty - 8, 'Q', -q - 10, ty - 3, -q - 6, ty + 2])); g.q = 0; }
}));

def('carn', 'ham smokehouse', grow([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  var au = 6, av = 5.5, h = [28, 32, 36, 40][T - 1], W = '#7D6250', c = cor(0, 0, au, av), b = [0, 0, au, av], n = [2, 3, 3, 3][T - 1], i;
  if (T > 2) { cyl(g, 10, -9, 4.5, 4, h + 6, '#B9B4AE'); add(g, 'k', el(g, 10, -9 - h - 6, 4, 4 * K)); smoke(g, 12, -h - 22); } // a fat chimney
  box(g, 0, 0, au, av, h, W); add(g, '#4F3F36', lq(g, c, 0, 2 * au, h * 0.72, h) + rq(g, c, 0, 2 * av, h * 0.72, h)); // soot under the eaves
  add(g, 'ln', pl(g, [c.Lx + au * 0.66, c.Ly + au * 0.66 * K, c.Lx + au * 0.66, c.Ly + au * 0.66 * K - h]) + pl(g, [c.Lx + au * 1.33, c.Ly + au * 1.33 * K, c.Lx + au * 1.33, c.Ly + au * 1.33 * K - h]) + pl(g, [c.Fx + av, c.Fy - av * K, c.Fx + av, c.Fy - av * K - h]));
  wl(g, b, 0.5, 0, 5, 9, lit);
  gable(g, 0, 0, au, av, h, 11, R, W, 3); smoke(g, -3, -h - 15); smoke(g, 6, -h - 31);
  if (T > 3) { awning(g, c, 1.5, 2 * au - 1.5, 13, R); g.q = 1; at(g, au + av + 5, 8, 0.8, function (g) { person(g, RED); }); g.q = 0; } // the shop front
  var by = h * 0.7, x0 = c.Lx - 9, y0 = c.Ly - 9 * K + 7, x1 = c.Fx + 1, y1 = c.Fy + K + 7, ax = c.Rx + 9, ay = c.Ry - 9 * K - h + 1; // the rack out front
  g.q = 2; ln(g, [x0, y0, x0, y0 - by, x1, y1 - by, x1, y1]);
  for (i = 0; i < n; i++) { var t = (i + 0.5) / n; ham(g, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - by, 1.15, HAM); }
  ln(g, [c.Rx - 3, c.Ry + 3 * K - h + 1, ax, ay]); ham(g, ax - 2, ay + 0.5, 1.3, HAM); // and one swung out on a beam, to catch the smoke
  if (T > 1) { var sx = c.Fx + 4, sy = c.Fy - 4 * K - h + 3; ln(g, [sx, sy, sx, sy + 3]); add(g, '#9C3B2C', el(g, sx, sy + 5.5, 1.8, 2.8) + el(g, sx, sy + 11, 1.8, 2.8) + el(g, sx, sy + 16.5, 1.8, 2.8)); } // a string of sausages
  if (T > 2) { ham(g, c.Fx + 8, c.Fy - 8 * K - h + 3, 0.9, HAM); }
  g.q = 0;
}));

def('sangu', 'vampire manor', grow([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  var W = '#7A7296', RF = '#2E2940', h1 = [15, 16, 17, 19][T - 1], h2 = [13, 14, 15, 17][T - 1], b1 = [0, 2, 6.5, 5.5], b2 = [2.5, 2 - h1, 5.5, 4.5];
  function spike(cx, cy, au, av, h, rh, lean) { var c = cor(cx, cy - h, au + 1.5, av + 1.5), ax = cx + lean, ay = cy - h - rh, r = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, ax, ay]); add(g, RF, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, ax, ay]) + r); kind(g, 'r'); add(g, 'sh', r); }
  function redw(b, t, z, w, h) { var c = cor(b[0], b[1], b[2], b[3]), x = c.Lx + t * 2 * b[2] - w / 2, y = c.Ly + (t * 2 * b[2] - w / 2) * K - z, d = pg(g, [x, y, x + w, y + w * K, x + w, y + w * K - h, x + w / 2, y + w * K / 2 - h - 2.5, x, y - h]); add(g, RED, d); if (lit) g.lit += d; }
  function tower(x, y, r, h, rh) { cyl(g, x, y, r, r, h, W); var d = pg(g, [x - 1.4, y - h + 8, x + 1.4, y - h + 8, x + 1.4, y - h + 3.5, x, y - h + 1.5, x - 1.4, y - h + 3.5]); add(g, RED, d); if (lit) g.lit += d; cone(g, x, y, r + 1.5, h, rh, RF); }
  if (T > 2) tower(-9, -7, 3.6, h1 + h2 + 14, 16);
  box(g, b1[0], b1[1], b1[2], b1[3], h1, W); wl(g, b1, 0.5, 0, 4.5, 8.5); if (T > 1) { redw(b1, 0.14, h1 * 0.4, 2.6, 4.5); redw(b1, 0.86, h1 * 0.4, 2.6, 4.5); }
  add(g, RF, lq(g, cor(b1[0], b1[1], b1[2], b1[3]), -1, 2 * b1[2] + 1, h1 - 1, h1 + 1.5));
  box(g, b2[0], b2[1], b2[2], b2[3], h2, W); redw(b2, 0.3, h2 * 0.3, 3, 5); redw(b2, 0.72, h2 * 0.3, 3, 5); // the top storey leans out of true
  spike(b2[0], b2[1], b2[2], b2[3], h2, [19, 20, 21, 23][T - 1], 5);
  if (T > 1) tower(13, 0, 4, h1 + h2 - 2, 13);
  g.q = 2; bat(g, -13, -h1 - h2 - 8, 0.8); if (T > 2) bat(g, 17, -h1 - h2 - 22, 0.65); if (T > 3) bat(g, -22, -h1 - 2, 0.6); g.q = 0;
  if (T > 3) { cyl(g, -14, 15, 7.5, 7.5, 3, '#B9B4AE'); g.q = 1; add(g, RED, el(g, -14, 12, 6, 6 * K)); add(g, RED, P(g, ['M', -15.5, 12, 'Q', -17, 4, -14, 1, 'Q', -11, 4, -12.5, 12, 'z'])); g.q = 0; } // a fountain that runs red
}));

def('ocul', 'spectacles shop', grow([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  var au = [14, 15, 16, 17][T - 1], av = 6, h = [11, 12, 14, 15][T - 1], c = cor(0, 0, au, av), rr = au * 0.45, z = h * 0.8, GL = '#BFE3F2', b = [0, 0, au, av], k;
  function at2(d) { return [c.Lx + d, c.Ly + d * K - z]; }
  if (T > 2) { // a monocle turret, its chain hanging
    var tx = 9, ty = -9, th = h + (T > 3 ? 22 : 16); cyl(g, tx, ty, 5.5, 5.5, th, PAPER); cone(g, tx, ty, 7, th, 9, R);
    add(g, 'k', el(g, tx, ty - th + 6, 4.6, 4.9)); var m = el(g, tx, ty - th + 6, 3.2, 3.5); add(g, GL, m); if (lit) g.lit += m; g.q = 2; add(g, 'ln', P(g, ['M', tx + 4.6, ty - th + 6, 'Q', tx + 10, ty - th + 16, tx + 6, ty - th + 20])); g.q = 0;
  }
  box(g, 0, 0, au, av, h, PAPER); top(g, 0, 0, au, av, h, R);
  add(g, 'k', rq(g, c, 0, 2 * av - 1, z - 1.2, z + 1.2) + rq(g, c, 2 * av - 3, 2 * av - 1, z - 5, z)); // the arm, folded back along the side
  var p0 = at2(au * 0.5), p1 = at2(au * 1.5);
  add(g, 'k', P(g, ['M', p0[0] + rr * 0.5, p0[1] - 2, 'Q', (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - 7, p1[0] - rr * 0.5, p1[1] - 2, 'L', p1[0] - rr * 0.5, p1[1] + 1, 'Q', (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - 3.5, p0[0] + rr * 0.5, p0[1] + 1, 'z'])); // the bridge
  [p0, p1].forEach(function (p) { mv(g, 'unroll', p[0], p[1], function () { add(g, 'k', el(g, p[0], p[1], rr * 0.95 + 1.7, rr + 1.7)); var d = el(g, p[0], p[1], rr * 0.95, rr); add(g, GL, d); if (lit) g.lit += d; add(g, 'p', pl(g, [p[0] - rr * 0.45, p[1] - rr * 0.1, p[0] - rr * 0.05, p[1] - rr * 0.55])); }); });
  wl(g, b, 0.5, 0, 3.6, T > 1 ? 6 : 5);
  if (T > 1) { g.q = 2; var sx = au + av + 4, sy = 9; ln(g, [sx, sy, sx, sy - 9]); add(g, PAPER, pg(g, [sx - 5.5, sy - 9, sx + 5.5, sy - 9, sx + 5.5, sy - 25, sx - 5.5, sy - 25])); // the eye chart: rows of marks, smaller each line
    add(g, 'k', pg(g, [sx - 2, sy - 23, sx + 2, sy - 23, sx + 2, sy - 19.5, sx - 2, sy - 19.5])); add(g, 'ln', pl(g, [sx - 3.5, sy - 17, sx + 3.5, sy - 17]) + pl(g, [sx - 3.5, sy - 14.5, sx + 3.5, sy - 14.5]) + pl(g, [sx - 3.5, sy - 12, sx + 3.5, sy - 12])); g.q = 0; }
  if (T > 3) { g.q = 2; ln(g, [-au - av - 3, 4, -au - av - 3, -24]); eye(g, -au - av - 3, -27, 1, lit); g.q = 0; } // the watching eye lamp
}));

ENV.P.valepoppy = function (g) { ln(g, [-4, 1, -5, -9]); ln(g, [3, 1, 4, -12]); add(g, RED, el(g, -5, -10, 3.4, 3) + el(g, 4, -13, 3.8, 3.4)); add(g, 'k', el(g, -5, -10, 1.1, 1.1) + el(g, 4, -13, 1.2, 1.2)); };
ENV.P.valebone = function (g) { add(g, '#FBF7EC', P(g, ['M', -10, 1, 'Q', -11, -8, -2, -9, 'Q', 4, -13, 8, -7, 'Q', 13, -1, 9, 2, 'z'])); add(g, 'sh', P(g, ['M', 3, -11, 'Q', 13, -6, 9, 2, 'L', 3, 2, 'z'])); };
env('vale', { moves: true, isle: true, kind: 'water', ground: '#E9A79B', speck: '#D98D80',
  spur: { 'u-': { p: [[-ENV.E, 0], [-0.86, 0.02], [-0.5, 0]], layers: [[INK, 26], ['#F6DCC6', 22]] }, 'u+': { p: [[ENV.E, 0], [0.86, -0.02], [0.5, 0]], layers: [[INK, 26], ['#F6DCC6', 22]] } }, // footpaths to the dry neighbours
  layers: [[INK, 30], ['#B03A2B', 26], ['#7FC4DD', 10]], flow: [[PAPER, 4.5, '4 26', 1.1]], // the stream beats
  foot: { col: '#F6DCC6', edge: 1 },
  props: [[0.86, -0.32, 'valepoppy'], [-0.34, -0.34, 'valepoppy'], [1.12, 0.34, 'valepoppy'], [-1.14, -0.3, 'valepoppy'], [-1.1, 0.3, 'valebone'], [0.32, 0.44, 'valebone'], [0.3, 1.1, 'valebone']] });

epic(25, 'The Ribcage Hall', 'Bones for the body, a red lamp for the heart, and an eye that never shuts', EK.AT_R, function (g, c, dark, id) {
  var B = '#FBF7EC', st = [], i, a = [], th = 6.5;
  for (i = 0; i < 5; i++) { var t = -36 + i * 18, m = 1 - Math.abs(i - 2) * 0.13; st.push([t, t * K - 6, 21 * m, 98 * m]); }
  function rib(s, d) { var x = s[0], y = s[1], w = s[2], H = s[3], fx = x + d * w, fy = y - d * w * K; add(g, c(B), P(g, ['M', fx, fy, 'Q', fx + d * w * 0.3, fy - H * 0.85, x, y - H, 'L', x, y - H + th + 1, 'Q', fx + d * w * 0.3 - d * th, fy - H * 0.85 + th, fx - d * th, fy, 'z'])); }
  EK.slab(g, c('#D98D80'), 39, 20, 0, 6);
  st.forEach(function (s) { rib(s, 1); });
  ln(g, [0, st[2][1] - 96, 0, -52]); // the red lamp, hung where the heart would be
  EK.frames(g, dark, id + 'h', 2, 0.8, function (h, p) { var s = p ? 2.1 : 1.75; heart(h, 0, -27 + (p ? 3 : 0), s, c(RED)); EK.light(h, dark, el(h, 0, -47, 6 * s, 6 * s)); });
  [1, 3].forEach(function (k) { var s = st[k]; EK.sway(g, dark, id + 'm' + k, 2.8 + k * 0.3, 6, function (h) { ham(h, s[0], s[1] - s[3] + 3, 1.1, c(HAM)); }); }); // meat hung from the spine
  st.forEach(function (s) { a.push(s[0], s[1] - s[3] - 1); }); st.slice().reverse().forEach(function (s) { a.push(s[0], s[1] - s[3] + th + 1); });
  add(g, c(B), pg(g, a));
  st.forEach(function (s) { rib(s, -1); });
  var ex = 0, ey = st[2][1] - 98 - 9; add(g, c(B), pg(g, [-4, ey + 9, 4, ey + 9, 2.5, ey + 4, -2.5, ey + 4]));
  var d = P(g, ['M', ex - 11, ey, 'Q', ex, ey - 10, ex + 11, ey, 'Q', ex, ey + 10, ex - 11, ey, 'z']); add(g, c(PAPER), d); EK.light(g, dark, d); add(g, c(BLUE), el(g, ex, ey, 4.2, 4.2)); add(g, 'k', el(g, ex, ey, 1.9, 1.9)); // the eye that never shuts
  EK.bob(g, dark, id + 'b', 2.2, -4, 2, function (h, i) { bat(h, i ? 40 : -44, i ? -88 : -70, 1); });
  EK.folk(g, c, BLUE, 34, 26, 0.6); EK.folk(g, c, YELLOW, -34, 14, 0.6);
});
