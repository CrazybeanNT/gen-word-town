// Area 28: number and size: one, two, great, small, equal.
var SAND = '#EAD9A6', PINK = '#F28CB8';
function blob(g, x, y, a, b) { return P(g, ['M', x - a, y, 'Q', x - a, y - b, x, y - b, 'Q', x + a, y - b, x + a, y, 'Q', x + a, y + b, x, y + b, 'Q', x - a, y + b, x - a, y, 'z']); }
function onOwnIsland(sc, fn) { return function (g, T, R, lit) { g.q = 1; add(g, SAND, T > 3 ? blob(g, 0, 2, 50, 29) : blob(g, 0, 2, 40, 22)); add(g, GRASS, T > 3 ? blob(g, 0, 0.5, 46, 26) : blob(g, 0, 0.5, 35, 18.5)); g.q = 0; if (T > 3) plinth(g, 22, 4); at(g, 0, 0, sc[T - 1], function (g) { fn(g, T, R, lit); }); }; }
function spiralHorn(g, x, y, w, h) { add(g, PAPER, pg(g, [x - w, y, x + w, y, x, y - h])); kind(g, 'r'); var d = '', i, n = Math.round(h / 6); for (i = 1; i < n; i++) { var t = i / n, u = (i + 0.7) / n; d += pl(g, [x - w * (1 - t), y - h * t, x + w * (1 - u), y - h * u]); } add(g, 'ln', d); }
function unicornHead(g, x, y, s) {
  at(g, x, y, s, function (g) {
    add(g, PINK, pg(g, [2, -13, 7, -10, 4, -8, 7, -5, 4, -3, 6, 0, 2, 0]));
    add(g, PAPER, P(g, ['M', 3, 0, 'L', 3, -9, 'Q', 3, -15, -3, -14, 'L', -10, -8, 'L', -8.5, -4.5, 'L', -3, -7, 'L', -3, 0, 'z']) + pg(g, [0, -14, 2, -19, 3.5, -13]));
    add(g, YELLOW, pg(g, [-3.2, -14, -7, -23, -0.6, -14.6])); add(g, 'k', el(g, -2.6, -11, 1, 1));
  });
}

unicornHead = moving('swing', unicornHead, 10);

def('unus', 'unicorn stable', onOwnIsland([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  var au = [15, 16, 16, 16][T - 1], av = 10, h = 13, x = T > 2 ? 6 : 0, y = T > 2 ? 5 : 0, b = [x, y, au, av], c = cor(x, y, au, av);
  if (T > 2) {
    var tx = -17, ty = -12, th = T > 3 ? 44 : 36;
    cyl(g, tx, ty, 7, 6, th, '#F4ECFA'); band(g, tx, ty - th * 0.5, 6.6, 6.5, 3, PINK); cwin(g, tx, ty, 6.2, th - 9, 2, 3, 6, lit); cone(g, tx, ty, 8, th, 15, R);
    if (T > 3) { g.q = 2; ln(g, [tx, ty - th - 15, tx, ty - th - 27]); [RED, YELLOW, BLUE].forEach(function (col, i) { add(g, col, pg(g, [tx, ty - th - 27 + i * 2.6, tx + 15 - i * 2, ty - th - 24 + i * 2, tx + 15 - i * 2, ty - th - 21.4 + i * 2, tx, ty - th - 24.4 + i * 2.6])); }); g.q = 0; }
  }
  box(g, x, y, au, av, h, PAPER); add(g, 'k', lq(g, c, au - 8, au + 8, 0, 11)); add(g, DIRT, lq(g, c, au - 8, au + 8, 0, 5)); wr(g, b, 0.5, 5, 5, 5, lit);
  gable(g, x, y, au, av, h, 10, R, PAPER, 1.5);
  spiralHorn(g, x, y - h - 9, [4, 4.2, 4.4, 4.6][T - 1], [26, 30, 32, 34][T - 1]);
  g.q = 1; unicornHead(g, c.Lx + au - 2, c.Ly + au * K - 4, 1.3);
  if (T > 1) { box(g, c.Fx + 4, c.Fy + 4, 5, 3.5, 5, '#E8C860'); top(g, c.Fx + 4, c.Fy + 4, 5, 3.5, 5, '#E8C860'); }
  if (T > 3) star(g, YELLOW, x + au, y + au * K - h - 14, 4, 1.8, 5);
  g.q = 0;
}));

function biplane(g, x, y, s, tail) { // nose down-left, so both wings show one over the other
  at(g, x, y, s, function (g) {
    function wing(z) { add(g, RED, pg(g, [-10, -10 * K - z, 10, 10 * K - z, 13.5, 10 * K - 3.5 * K - z, -6.5, -10 * K - 3.5 * K - z])); }
    ln(g, [-3, -4, -3, 4]); ln(g, [3.5, -1, 3.5, 7]); add(g, 'k', el(g, -3, 4, 1.8, 2.2) + el(g, 3.5, 7, 1.8, 2.2));
    wing(2);
    if (tail) add(g, PAPER, pg(g, [2, -6, 14, -6 - 12 * K, 15, -9 - 12 * K, 13, -15 - 12 * K, 10, -10 - 12 * K + 2, 3, -10]));
    add(g, PAPER, el(g, 0, -5, 4, 4.4)); add(g, BLUE, el(g, -0.8, -4.6, 1.7, 1.9));
    add(g, 'ln', pl(g, [-9, -9 * K - 2, -9, -9 * K - 10]) + pl(g, [9.5, 9.5 * K - 2, 9.5, 9.5 * K - 10]));
    wing(10); ln(g, [-3.5, -11, 1.5, 1.5]);
  });
}
function windsock(g, x, y, h, d) { ln(g, [x, y, x, y - h]); add(g, RED, pg(g, [x, y - h, x + d * 5, y - h + 0.6, x + d * 5, y - h + 4.4, x, y - h + 5])); add(g, PAPER, pg(g, [x + d * 5, y - h + 0.6, x + d * 10, y - h + 1.4, x + d * 10, y - h + 3.8, x + d * 5, y - h + 4.4])); }
biplane = moving('drift', biplane, 0, [-7, 4]); windsock = moving('wave', windsock);
def('duo', 'biplane hangar', onOwnIsland([0.85, 0.95, 1, 1], function (g, T, R, lit) {
  var au = [15, 16, 17, 17][T - 1], av = [10, 11, 12, 12][T - 1], h = [21, 23, 25, 26][T - 1], cx = 6, cy = -8, c = cor(cx, cy, au, av), f = [], bk = [], i, n = 8;
  function arch(r, hh, dx, dy) { var a = [], i; for (i = 0; i <= n; i++) { var t = Math.PI * i / n, d = au - r * Math.cos(t); a.push(c.Lx + d + dx, c.Ly + d * K - hh * Math.sin(t) + dy); } return a; }
  if (T > 3) { var tx = cx + au + 6, ty = cy - av - 2; cyl(g, tx, ty, 5, 4.5, 40, PAPER); cyl(g, tx, ty - 40, 7, 7.5, 7, BLUE); cwin(g, tx, ty - 40, 7.2, 1.2, 3, 4, 4.5, lit); cone(g, tx, ty, 8.5, 47, 6, R); }
  f = arch(au, h, 0, 0); bk = arch(au, h, 2 * av, -2 * av * K);
  var rf = f.slice(0, 8).concat(bk.slice(6), f.slice(-2)); // up the front arch, over along the ridge, down the back one
  add(g, R, pg(g, rf)); kind(g, 'r');
  add(g, 'ln', pl(g, [f[6], f[7], bk[6], bk[7]]) + pl(g, [f[10], f[11], bk[10], bk[11]]));
  add(g, PAPER, pg(g, f)); kind(g, 'w'); var o = pg(g, arch(au - 3, h - 3, 0, 0)); add(g, MUTED, o); if (lit) g.lit += pg(g, arch(3, 3, 0, -h + 6));
  g.q = 1;
  biplane(g, c.Lx + au - 9, c.Ly + au * K + 7, [1.15, 1.2, 1.2, 1.2][T - 1], 0);
  if (T > 2) biplane(g, c.Fx + 8, c.Fy + 1, 0.85, 1);
  g.q = 2;
  if (T > 1) windsock(g, c.Lx - 3, c.Ly + 2, 24, -1);
  if (T > 2) windsock(g, c.Rx + 2, c.Ry + 6, 24, 1);
  g.q = 0;
}));

function leaf(g, x, y, d, s) { add(g, TREE, P(g, ['M', x, y, 'Q', x + d * 5 * s, y - 10 * s, x + d * 16 * s, y - 5 * s, 'Q', x + d * 9 * s, y + 4 * s, x, y, 'z'])); ln(g, [x, y, x + d * 11 * s, y - 3.5 * s]); }
leaf = moving('swing', leaf, 11);
def('magn', 'giant beanstalk', onOwnIsland([1, 1, 1, 1], function (g, T, R, lit) {
  var H = [44, 58, 72, 80][T - 1], n = 10, L = [], Rr = [], i, pts = [];
  function cx(t) { return 7 * Math.sin(t * H / 10) * (1 - 0.4 * t); }
  for (i = 0; i <= n; i++) { var t = i / n, w = 6.5 - 3.6 * t, x = cx(t), y = -H * t; pts.push([x, y]); L.push(x - w, y); Rr.unshift(x + w, y); }
  g.q = 1; add(g, GRASS, P(g, ['M', -15, 2, 'Q', -12, -9, 0, -10, 'Q', 12, -9, 15, 2, 'Q', 0, 9, -15, 2, 'z'])); g.q = 0;
  for (i = 1; i < n; i += T > 1 ? 2 : 3) if (i % 4 === 1) leaf(g, pts[i][0], pts[i][1], -1, 1.25 - i * 0.05);
  add(g, '#5DB85B', pg(g, L.concat(Rr))); kind(g, 'w');
  var s = ''; for (i = 1; i < n; i++) s += pl(g, [pts[i][0] - 5.5 + i * 0.33, pts[i][1] + 2, pts[i][0] + 5.5 - i * 0.33, pts[i][1] - 2]); add(g, 'ln', s);
  for (i = 2; i < n; i += T > 1 ? 2 : 3) if (i % 4 !== 1) leaf(g, pts[i][0], pts[i][1], i % 4 === 3 ? -1 : 1, 1.25 - i * 0.05);
  var d = P(g, ['M', -3.5, 5, 'L', -3.5, -3, 'Q', 0, -8, 3.5, -3, 'L', 3.5, 5, 'z']); add(g, 'k', d); if (lit) g.lit += d;
  if (T > 1) { g.q = 2; [[3, 1], [6, -1], [8, 1]].slice(0, T).forEach(function (q) { var p = pts[q[0]]; add(g, YELLOW, P(g, ['M', p[0] + q[1] * 4, p[1] + 2, 'Q', p[0] + q[1] * 11, p[1] + 6, p[0] + q[1] * 7, p[1] + 13, 'Q', p[0] + q[1] * 5, p[1] + 7, p[0] + q[1] * 4, p[1] + 2, 'z'])); }); g.q = 0; }
  var tx = pts[n][0], ty = -H;
  if (T > 2) { g.q = 2; cloud(g, tx - 14, ty + 16, 0.5, PAPER); cloud(g, tx, ty + 2, T > 3 ? 1.15 : 0.9, PAPER); g.q = 0; }
  else leaf(g, tx, ty + 1, 1, 0.6);
  if (T > 3) {
    box(g, tx, ty - 3, 7, 5, 9, PAPER); wl(g, [tx, ty - 3, 7, 5], 0.5, 0, 4, 6, lit); teeth(g, tx, ty - 3, 7, 5, 9, PAPER);
    cyl(g, tx - 9, ty - 4, 3.5, 3.5, 14, PAPER); cone(g, tx - 9, ty - 4, 4.5, 14, 9, R); cyl(g, tx + 10, ty - 6, 3.5, 3.5, 16, PAPER); cone(g, tx + 10, ty - 6, 4.5, 16, 9, R);
  }
}));

biplane = fine(biplane);
function weeHouse(g, x, y, a, b, h, col, lit) { // two shapes each: there are many of them
  var c = cor(x, y, a, b), px = x + a, py = y + K * a - h * 1.9;
  add(g, PAPER, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, c.Rx, c.Ry, c.Rx, c.Ry - h, px, py, c.Fx, c.Fy - h, c.Lx, c.Ly - h])); kind(g, 'w'); if (lit) wl(g, [x, y, a, b], 0.5, 0.8, 1.6, 2, lit);
  add(g, col, pg(g, [c.Lx, c.Ly - h, c.Fx, c.Fy - h, px, py, px - 2 * a, py - 2 * a * K])); kind(g, 'r');
}
weeHouse = fine(weeHouse);
def('min', 'model village', onOwnIsland([0.95, 1, 1, 1], function (g, T, R, lit) {
  var hs = [[-16, -3, RED], [-2, -14, BLUE], [12, 6, R]], i;
  function church() { weeHouse(g, 1, 0, 6.5, 4, 6, R, lit); box(g, -4.5, -2.5, 2.8, 2.8, 12, PAPER); hip(g, -4.5, -2.5, 2.8, 2.8, 12, 10, RED, 0.6); }
  g.q = 1; top(g, 0, 0, 21, 21, 0, '#A9DC7C'); add(g, DIRT, pg(g, [-22, 4, -18, 2, 12, 2 + 30 * K, 8, 4 + 30 * K])); g.q = 0;
  if (T > 1) hs.push([-7, 13, YELLOW], [17, -6, RED]);
  if (T > 2) hs.push([-27, 3, BLUE]);
  if (T > 3) { box(g, -4, -17, 6, 5, 6, '#B9B4AE'); teeth(g, -4, -17, 6, 5, 6, '#B9B4AE'); cyl(g, -11, -17, 2.8, 2.8, 10, '#B9B4AE'); cone(g, -11, -17, 3.6, 10, 6, RED); hs.splice(1, 1); }
  hs.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q, k) { if (k === 1) church(); weeHouse(g, q[0], q[1], 4.6, 3.8, 4.4, q[2], lit && k % 2); });
  if (T > 2) {
    g.q = g.t = 1; add(g, 'ln', pl(g, [-2, 23, 24, 9, 34, 14]) + pl(g, [-5, 21, 24, 6, 36, 12]));
    mv(g, 'drift', 0, 0, function () { for (i = 0; i < 3; i++) { var x = 4 + i * 8, y = 18 - i * 4.4; add(g, i ? [BLUE, YELLOW][i - 1] : 'k', pg(g, [x - 3.5, y, x + 3.5, y - 3.8, x + 3.5, y - 8, x - 3.5, y - 4.2])); } }, { far: [8, -4.4] });
    g.q = g.t = 0;
  }
  g.q = 1; at(g, 21, -11, 1.5, function (g) { person(g, BLUE); }); if (T > 1) at(g, -21, 21, 1.5, function (g) { person(g, RED); }); g.q = 0; // full-size visitors, so the houses read as small
}));

def('par', 'see-saw yard', onOwnIsland([0.88, 0.95, 1, 1], function (g, T, R, lit) {
  function seesaw(x, y, s, col) {
    at(g, x, y, s, function (g) {
      var L = 31, z = 16;
      hip(g, 0, 1, 7, 7, 0, z, RED, 0);
      mv(g, 'swing', 0, -z + 2, function () { add(g, PAPER, pg(g, [-L, -z, L, -z, L + 3, -z - 3.2, -L + 3, -z - 3.2])); kind(g, 't'); add(g, '#C89A5E', pg(g, [-L, -z, L, -z, L, -z + 4, -L, -z + 4])); // drawn along the plot's diagonal, so level in the world is level on screen
      add(g, YELLOW, el(g, 0, -z + 2, 2.6, 2.6));
      g.q = 2;
      [-1, 1].forEach(function (d) {
        var px = d * (L - 5);
        if (T > 1) { add(g, BLUE, pg(g, [px - 5, -z - 0.4, px + 5, -z - 0.4, px + 7, -z - 3.4, px - 3, -z - 3.4])); add(g, 'ln', pl(g, [px - d * 7, -z - 2, px - d * 7, -z - 11]) + pl(g, [px - d * 7 - 2.5, -z - 11, px - d * 7 + 2.5, -z - 11])); }
        at(g, px + 1, -z - 2.5, 1.3, function (g) { person(g, col); });
        if (T > 2 && s === 1) flag(g, d * (L + 2), -z - 2, d);
      }); }, { a: 8 });
      g.q = 0;
    });
  }
  g.q = 1; top(g, 0, 0, 22, 22, 0, SAND); g.q = 0;
  seesaw(0, T > 3 ? -7 : 0, 1, RED);
  if (T > 3) fine(function (g) { seesaw(2, 17, 0.55, BLUE); })(g);
}));

ENV.P.islesbig = function (g) { add(g, SAND, el(g, 0, 0, 20, 10)); add(g, GRASS, el(g, 0, -1, 16, 7.5)); tr(g, -2, -2, 0.8); add(g, TREE, el(g, 8, -2, 4, 3)); };
ENV.P.islesmid = function (g) { add(g, SAND, el(g, 0, 0, 12, 6)); add(g, GRASS, el(g, 0, -0.8, 9, 4.2)); add(g, TREE, el(g, 1, -3, 4, 3.2)); };
ENV.P.islesstep = function (g) { add(g, SAND, el(g, -7, 2, 5, 2.6) + el(g, 2, -1, 4, 2.1) + el(g, 9, 2.5, 3, 1.6)); add(g, GRASS, el(g, -7, 1.5, 3.4, 1.6) + el(g, 2, -1.4, 2.6, 1.2)); };
ENV.P.islesfish = function (g) { fish(g, -6, -2, 0.7, '#F28C3A'); fish(g, 3, 1, 0.7, '#F28C3A'); fish(g, -2, 4.5, 0.55, PAPER); add(g, 'p', pl(g, [8, -3, 13, -3])); };
env('isles', { ground: '#7FD3BE', speck: '#A8E6D4', shape: '+', arms: ['v-', 'v+'], only: ['u-', 'u+'],
  layers: [[INK, 26], ['#C89A5E', 22], [INK, 22, ' stroke-dasharray="1.5 7" stroke-linecap="butt"']],
  foot: { col: '#C89A5E' }, bead: { kind: 'person', n: 3, dur: 32 },
  pair: 'islesfish' });

epic(28, 'The Domino Stair', 'One pip, two pips, doubles for equals, from the least tile to the greatest', EK.AT_R, function (g, c, dark, id) {
  g.s *= 0.76; // small enough to leave the neighbour behind it in view
  var RS = [39, 27, 19, 11], YS = [0, -12, -25, -39], HS = [12, 13, 14, 13], N = [6, 5, 4], W = [5.5, 7.5, 9.5], cols = ['#B9B4AE', '#CFCAC3', '#B9B4AE', '#CFCAC3'], k;
  var PIPS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]]];
  function slabOnEnd(h, x, y, w, ht, t) {
    add(h, c(PAPER), pg(h, [x - w / 2, y, x + w / 2, y, x + w / 2, y - ht, x - w / 2, y - ht]));
    if (t > 2) add(h, c('#D9D2C0'), pg(h, [x + w / 2, y, x + w / 2 + t, y - t * K, x + w / 2 + t, y - ht - t * K, x - w / 2 + t, y - ht - t * K, x - w / 2, y - ht, x + w / 2, y - ht]));
    return pg(h, [x - w / 2 + t / 3, y - ht / 2 - t / 8, x + w / 2 - t / 3, y - ht / 2 - t / 8, x + w / 2 - t / 3, y - ht / 2 + t / 8, x - w / 2 + t / 3, y - ht / 2 + t / 8]);
  }
  function doubleTile(h, x, y, w, pipsPerHalf) {
    var bar = slabOnEnd(h, x, y, w, w * 2, w * 0.28), d = '';
    [0.25, 0.75].forEach(function (m) { pipsPerHalf.forEach(function (p) { d += el(h, x + p[0] * w * 0.27, y - w * 2 * m + p[1] * w * 0.27, w * 0.11, w * 0.11); }); });
    add(h, 'k', d + bar); EK.light(h, dark, d);
  }
  function tileRing(k, front) { EK.spin(N[k], 0.25 + k * 0.4, (RS[k] + RS[k + 1]) / 2, YS[k + 1], front, function (x, y) { doubleTile(g, x, y, W[k], PIPS[k]); }); }
  for (k = 0; k < 4; k++) { if (k) EK.drum(g, c(cols[k]), RS[k], RS[k] - 1, YS[k], HS[k]); else EK.slab(g, c(cols[0]), 27, 27, 0, HS[0]); if (k < 3) tileRing(k, false); }
  var dr = lq(g, cor(0, 0, 27, 27), 23, 31, 0, 9); add(g, 'k', dr); EK.light(g, dark, dr);
  var y = -52, ht = 48, d = '';
  add(g, 'k', slabOnEnd(g, 0, y, 22, ht, 5.5));
  [0.25, 0.75].forEach(function (m) { [-1, 1].forEach(function (px) { [-1, 0, 1].forEach(function (py) { d += el(g, px * 4.8, y - ht * m + py * 6.5, 2.3, 2.3); }); }); });
  EK.flicker(g, dark, id + 'f', 3, 1, function (h) { add(h, 'k', d); EK.light(h, dark, d); });
  ln(g, [3, y - ht - 3, 3, y - ht - 16]); add(g, c(RED), pg(g, [3, y - ht - 16, 16, y - ht - 12.5, 3, y - ht - 9]));
  tileRing(2, true); tileRing(1, true);
  var hop = []; EK.spin(N[0], 0.25, (RS[0] + RS[1]) / 2, YS[1], true, function (x, y) { hop.push([x, y]); });
  EK.bob(g, dark, id + 'b', 2.8, -5, hop.length, function (h, i) { doubleTile(h, hop[i][0], hop[i][1], W[0], PIPS[0]); });
});
