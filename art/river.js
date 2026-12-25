// RIVER.ground/air return raw SVG for the area's diamond; RIVER.things adds sorted scenery through hamlet's thing().
var STONE = '#D6A96B', PEBBLE = '#B98A55', SAND = '#F6E6BF', TEAL = '#00B2D6', SHINE = '#7DE9F5', FOAM = '#E6FBFF', SLATE = '#5E7889', WILLOW = '#3E9A7C', REED = '#4F8F5A', CATTAIL = '#7A4E2D';
var RIVER = (function () {
  // uv offsets from the area centre -> map pixels
  function sp(c, u, v) { return [c[0] + (u - v) * DX, c[1] + (u + v) * DY]; }
  // Catmull-Rom as cubic Beziers
  function smooth(p) {
    var d = 'M' + n1(p[0][0]) + ' ' + n1(p[0][1]), i;
    for (i = 0; i < p.length - 1; i++) {
      var a = p[i - 1] || p[i], b = p[i], q = p[i + 1], e = p[i + 2] || q;
      d += 'C' + n1(b[0] + (q[0] - a[0]) / 6) + ' ' + n1(b[1] + (q[1] - a[1]) / 6) + ' ' + n1(q[0] - (e[0] - b[0]) / 6) + ' ' + n1(q[1] - (e[1] - b[1]) / 6) + ' ' + n1(q[0]) + ' ' + n1(q[1]);
    }
    return d;
  }
  // one broad river down the open strip between the plots: in at the back edge, over the falls on the centre plot, out at the front edge
  var MAIN = [[0.02, -1.5], [0.05, -1.0], [-0.05, -0.6], [0, -0.25], [0, 0.05], [-0.08, 0.35], [-0.16, 0.7], [-0.14, 1.05], [-0.12, 1.5]];
  var LILY = [[0.26, -1.0, 4.8], [-0.04, 0.12, 4.8]];
  // the first area always opens first, so its lane always shows
  var LANE = { 'u-': [[-1.5, 0], [-0.95, 0.03], [-0.62, 0.2], [-0.47, 0.42]], 'u+': [[1.5, 0], [0.95, 0.03], [0.6, 0.2], [0.33, 0.41]] };
  var LANE_INK = [[INK, 20], ['#CFA36A', 17], ['#DDB884', 7]], STONES = [[-0.44, 0.45], [-0.3, 0.44], [-0.16, 0.43], [-0.02, 0.43], [0.12, 0.42], [0.26, 0.41]];
  var WET_LAYERS = [[INK, 64], [SAND, 60], [INK, 44], [TEAL, 40], [SHINE, 14, ' stroke-opacity="0.55"']];
  function lanes(nb) { return Object.keys(LANE).filter(function (k) { return nb && nb[k] !== 'sea' && nb[k] !== 'fog'; }); }
  function pts(c, a) { return a.map(function (q) { return sp(c, q[0], q[1]); }); }
  function stroke(d, col, w, extra) { return '<path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '"' + (extra || '') + '/>'; }
  function diamond(c) { var h = STEP / 2; return 'M' + [sp(c, -h, -h), sp(c, h, -h), sp(c, h, h), sp(c, -h, h)].map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z'; }
  function ground(c, a, nb) {
    var dp = diamond(c), m = smooth(pts(c, MAIN)), s = '', ln = lanes(nb).map(function (k) { return smooth(pts(c, LANE[k])); }).join('');
    s += '<clipPath id="rv' + a + '"><path d="' + dp + '"/></clipPath><g clip-path="url(#rv' + a + ')">';
    s += '<path d="' + dp + '" fill="' + STONE + '" stroke="none"/>';
    var pebbles = '', i; for (i = 0; i < 60; i++) { var q = sp(c, (hash(i, 31) - 0.5) * STEP, (hash(i, 37) - 0.5) * STEP), r = 1.6 + hash(i, 41) * 2; pebbles += 'M' + n1(q[0] - r) + ' ' + n1(q[1]) + 'a' + n1(r) + ' ' + n1(r * 0.6) + ' 0 1 0 ' + n1(2 * r) + ' 0a' + n1(r) + ' ' + n1(r * 0.6) + ' 0 1 0 ' + n1(-2 * r) + ' 0z'; }
    s += '<path d="' + pebbles + '" fill="' + PEBBLE + '" stroke="none"/>' + mix(c, a, nb, edges(nb));
    if (ln) LANE_INK.forEach(function (L) { s += stroke(ln, L[0], L[1]); });
    s += stroke(m, INK, 64) + stroke(m, SAND, 60) + stroke(m, INK, 44) + stroke(m, TEAL, 40) + stroke(m, SHINE, 14, ' stroke-opacity="0.55"');
    s += '<g class="rv-cur" stroke="' + PAPER + '" stroke-width="3" fill="none">' + stroke(m, PAPER, 3, ' stroke-dasharray="10 16"') +
      '<path d="' + m + '" transform="translate(-10 5)" stroke-dasharray="6 22"/><path d="' + m + '" transform="translate(10 -4)" stroke-dasharray="7 24"/></g>';
    var lilyPads = '', fl = '';
    LILY.forEach(function (o) {
      var q = sp(c, o[0], o[1]), x = q[0], y = q[1], r = o[2];
      lilyPads += 'M' + n1(x) + ' ' + n1(y) + 'L' + n1(x + r) + ' ' + n1(y - r * 0.2) + 'A' + r + ' ' + n1(r * 0.55) + ' 0 1 1 ' + n1(x + r * 0.75) + ' ' + n1(y + r * 0.35) + 'z';
      fl += CI(n1(x - 1), n1(y - 1), 1.9);
    });
    s += '<path d="' + lilyPads + '" fill="' + TREE + '" stroke="' + INK + '" stroke-width="1.5"/><path d="' + fl + '" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.2"/>';
    if (ln) s += '<path d="' + STONES.map(function (o, i) { var q = sp(c, o[0], o[1]), r = 5.2 - (i % 2) * 0.8; return 'M' + n1(q[0] - r) + ' ' + n1(q[1]) + 'a' + n1(r) + ' ' + n1(r * 0.6) + ' 0 1 0 ' + n1(2 * r) + ' 0a' + n1(r) + ' ' + n1(r * 0.6) + ' 0 1 0 ' + n1(-2 * r) + ' 0z'; }).join('') + '" fill="#CFCAC2" stroke-width="1.5"/>';
    return s + '</g>';
  }
  // no drizzle: rain on the map already means a broken streak
  function air(c, a) {
    var w = [[-96, -8, 2]].map(function (m, i) {
      var d = 'M' + n1(c[0] + m[0]) + ' ' + n1(c[1] + m[1]); for (var k = 0; k < m[2]; k++) d += 'q7 -5 14 0t14 0';
      return '<path class="rv-mist rv-m' + i + '" d="' + d + '"/>';
    }).join('');
    return '<clipPath id="rva' + a + '"><path d="' + diamond(c) + '"/></clipPath><g clip-path="url(#rva' + a + ')" fill="none" stroke="' + PAPER + '" stroke-width="3" stroke-opacity="0.7" stroke-linecap="round">' + w + '</g>';
  }
  var CSS = '<style>.rv-cur path{animation:rvflow 1.6s linear infinite}@keyframes rvflow{to{stroke-dashoffset:-44}}' +
    '.rv-mist{animation:rvmist 9s ease-in-out infinite alternate}.rv-m1{animation-duration:12s;animation-direction:alternate-reverse}.rv-m2{animation-duration:7s}.rv-m3{animation-duration:10s;animation-direction:alternate-reverse}' +
    '@keyframes rvmist{from{transform:translateX(-14px)}to{transform:translateX(14px)}}' +
    '</style>';

  // local units, drawn through the kit's pen
  function willow(g, s) { // a crown that hangs to the ground in a ragged hem, with drooping strands
    s = s || 1;
    add(g, DIRT, pg(g, [-2.5, 1, 2.5, 1, 2, -12 * s, -2, -12 * s]));
    var d = 'M' + X(g, -17 * s) + ' ' + Y(g, -5 * s), i;
    for (i = 1; i <= 8; i++) d += 'L' + X(g, (-17 + i * 4.25) * s) + ' ' + Y(g, (i % 2 ? -1 : -6) * s);
    d += 'Q' + X(g, 20 * s) + ' ' + Y(g, -30 * s) + ' ' + X(g, 0) + ' ' + Y(g, -36 * s) + 'Q' + X(g, -20 * s) + ' ' + Y(g, -30 * s) + ' ' + X(g, -17 * s) + ' ' + Y(g, -5 * s) + 'z';
    add(g, WILLOW, d);
    var l = ''; [[-2, -8.5], [2, -4], [-6, -13], [6, -11]].forEach(function (o) { l += 'M' + X(g, o[0] * s) + ' ' + Y(g, -31 * s) + 'Q' + X(g, (o[0] + o[1] * 0.5) * s) + ' ' + Y(g, -28 * s) + ' ' + X(g, (o[0] + o[1]) * s) + ' ' + Y(g, -9 * s); });
    add(g, 'ln', l);
  }
  function reeds(g, n) { // one spiky tuft with a few cattails
    var a = [-n * 2.4, 1], i, ct = '', sk = '';
    for (i = 0; i < n; i++) { var x = (i - (n - 1) / 2) * 4.8, hh = 11 + hash(i, n) * 8; a.push(x - 1.6, -4, x + (i - n / 2) * 0.6, -hh, x + 1.6, -4); }
    a.push(n * 2.4, 1);
    add(g, REED, pg(g, a));
    for (i = 0; i < n; i += 2) { var cx = (i - (n - 1) / 2) * 4.8 + 1, ch = 14 + hash(n, i) * 4; sk += pl(g, [cx, -4, cx + 0.5, -ch]); ct += el(g, cx + 0.5, -ch - 2, 1.6, 3.6); }
    add(g, 'ln', sk); add(g, CATTAIL, ct);
  }
  // local units
  function rowboat(g) {
    add(g, RED, 'M' + X(g, -14) + ' ' + Y(g, -2) + 'Q' + X(g, 0) + ' ' + Y(g, -6) + ' ' + X(g, 14) + ' ' + Y(g, -4) + 'Q' + X(g, 10) + ' ' + Y(g, 5) + ' ' + X(g, 0) + ' ' + Y(g, 5) + 'Q' + X(g, -11) + ' ' + Y(g, 5) + ' ' + X(g, -14) + ' ' + Y(g, -2) + 'z');
    add(g, PAPER, 'M' + X(g, -10) + ' ' + Y(g, -2.5) + 'Q' + X(g, 0) + ' ' + Y(g, -5.5) + ' ' + X(g, 11) + ' ' + Y(g, -3.8) + 'Q' + X(g, 0) + ' ' + Y(g, -1) + ' ' + X(g, -10) + ' ' + Y(g, -2.5) + 'z');
    ln(g, [-4, -3, -14, 4]); ln(g, [4, -4, 15, 2]);
    add(g, FOAM, el(g, -16, 3, 3, 1.2) + el(g, 17, 1, 3, 1.2));
  }
  function jetty(g) {
    add(g, DIRT, pg(g, [-4, -10, 26, 6, 20, 10, -10, -6])); ln(g, [-6, -8, 22, 7.5]);
    ln(g, [-8, -4, -8, 4]); ln(g, [20, 10, 20, 17]); ln(g, [24, 8, 24, 13]);
  }
  function fisher(g) {
    person(g, BLUE); ln(g, [2, -10, 20, -26]); add(g, 'lb', pl(g, [20, -26, 22, -4])); add(g, RED, el(g, 22, -3, 1.6, 1.6));
  }
  function things(c, thing, nb) {
    function at(u, v, fn) { var q = sp(c, u, v); thing(q[0], q[1], fn); }
    var e = STEP / 2;
    at(0.02, -e, function (g) { bridge(g, 26); });                      // the road bridge where the river comes in
    at(-0.13, e, function (g) { bridge(g, 26); });                          // and where it leaves
    at(0.45, 0.12, function (g) { willow(g, 1.0); });
    at(0.38, -0.66, function (g) { reeds(g, 4); });
    at(0.24, 0.98, function (g) { jetty(g); });
    at(0.3, 0.9, function (g) { fisher(g); });
    at(-0.14, 1.0, function (g) { rowboat(g); });
  }

  // local units, as in buildings.js
  function wheel(g, cx, cy, r) { mv(g, 'wheel', cx, cy, function () { rimOf(g, cx, cy, r); }, { a: 360, skew: [0.62, -K * 0.62, 0, 1] }); }
  function rimOf(g, cx, cy, r) { // a mill wheel in the plane of the right wall
    var rim = [], sp2 = '', i, ax = 0.62, ay = -K * 0.62;
    for (i = 0; i < 18; i++) { var t = i / 18 * Math.PI * 2; rim.push(cx + Math.cos(t) * r * ax, cy + Math.cos(t) * r * ay + Math.sin(t) * r); }
    add(g, DIRT, pg(g, rim));
    for (i = 0; i < 18; i += 2) sp2 += pl(g, [cx, cy, rim[i * 2], rim[i * 2 + 1]]);
    add(g, 'ln', sp2); add(g, 'k', el(g, cx, cy, 2.2, 2.2));
  }
  function mill(g, T, R, lit) {
    var au = [10, 13, 15, 16][T - 1], av = [9, 11, 12, 13][T - 1], h = [12, 16, 20, 24][T - 1], b = [-6, -2, au, av], c = cor(-6, -2, au, av), r = [9, 12, 14, 16][T - 1];
    if (T > 3) { g.q = 1; box(g, -6, -2, au + 4, av + 4, 4, SLATE); top(g, -6, -2, au + 4, av + 4, 4, SLATE); g.q = 0; g.oy -= 4 * g.s; }
    box(g, -6, -2, au, av, h, PAPER); wl(g, b, 0.7, 0, 7, 11); wl(g, b, 0.3, h * 0.5, 5, 7, lit); if (T > 2) wl(g, b, 0.3, h * 0.5 - 13, 5, 7, lit);
    gable(g, -6, -2, au, av, h, 9 + au * 0.3, R, PAPER, 2); if (T > 1) chimney(g, -12, -6, h + 8, 12);
    var wx = (c.Fx + c.Rx) / 2 + 6, wy = (c.Fy + c.Ry) / 2 - r * 0.55;
    var fy = wy + r - 2; g.q = 1; add(g, TEAL, pg(g, [wx - 12, fy - 1, wx + 8, fy + 20 * K - 1, wx + 1, fy + 20 * K + 7 * K + 3, wx - 19, fy + 7 * K + 3])); g.q = 0; // the race under the wheel, out to the river
    if (T > 2) { // an overshot flume brings the water in from upstream, level, onto the top of the wheel
      var s0 = [wx + 1, wy - r - 3], L = 24, e0 = [s0[0] + L, s0[1] - L * K], m0 = [s0[0] + L * 0.6, s0[1] - L * 0.6 * K];
      g.q = 1; ln(g, [e0[0] - 1, e0[1] + 3, e0[0] - 1, fy - (e0[0] - 1 - wx) * K]); ln(g, [m0[0], m0[1] + 3, m0[0], fy - (m0[0] - wx) * K]); g.q = 0;
    }
    wheel(g, wx, wy, r);
    if (T > 2) { add(g, DIRT, pg(g, [s0[0], s0[1], e0[0], e0[1], e0[0], e0[1] + 4, s0[0], s0[1] + 4])); add(g, TEAL, pg(g, [s0[0] + 1, s0[1] - 1, e0[0], e0[1] - 1, e0[0], e0[1] + 1.2, s0[0] + 1, s0[1] + 1.2])); add(g, FOAM, el(g, s0[0] - 1, s0[1] + 4, 2.2, 3)); }
    mv(g, 'beat', wx, wy + r + 2, function () { add(g, FOAM, el(g, wx - 2, wy + r + 1, r * 0.7, 2.6) + el(g, wx + 6, wy + r + 4, 3, 1.4)); });
  }
  function cistern(g, T, R, lit) {
    var r = [9, 12, 14, 15][T - 1], h = [8, 10, 12, 13][T - 1], tx = -10, ty = 6, i;
    if (T > 3) { g.q = 1; box(g, 0, 0, 22, 22, 4, SLATE); top(g, 0, 0, 22, 22, 4, SLATE); g.q = 0; g.oy -= 4 * g.s; }
    if (T > 1) { g.q = 1; add(g, 'lb', pl(g, [12, -6, -36, -26])); box(g, -32, -23, 3, 3, 7, DIRT); top(g, -32, -23, 3, 3, 7, DIRT); ln(g, [-31, -30, -25, -34]); g.q = 0; } // it draws from the river by a pump on the bank
    if (T > 1) { // a water tower on legs, piping into the tank
      var lh = [0, 22, 28, 32][T - 1], tr = [0, 7, 8, 9][T - 1], lx = 12, ly = -8, d = '';
      [[-tr, 0], [tr, 0], [-tr * 0.4, tr * K], [tr * 0.6, -tr * K * 0.6]].forEach(function (o) { d += pl(g, [lx + o[0], ly + o[1], lx + o[0] * 0.7, ly + o[1] - lh]); });
      add(g, 'ln', d + pl(g, [lx - tr * 0.85, ly - lh * 0.45, lx + tr * 0.85, ly - lh * 0.45]));
      cyl(g, lx, ly - lh, tr, tr, 12, PAPER); cone(g, lx, ly - lh, tr + 1.5, 12, tr + 1, R);
      ln(g, [lx - tr, ly - lh + 4, tx + 2, ty - h - 12, tx + 2, ty - h - 5]);
      mv(g, 'gush', tx + 2, ty - h - 5, function () { add(g, FOAM, pg(g, [tx, ty - h - 5, tx + 4, ty - h - 5, tx + 5, ty - h + 1, tx - 1, ty - h + 1])); });
    }
    cyl(g, tx, ty, r, r, h, PAPER); add(g, 'ln', 'M' + X(g, tx - r) + ' ' + Y(g, ty - h * 0.5) + arcTo(g, r, 0, tx + r, ty - h * 0.5));
    add(g, TEAL, el(g, tx, ty - h, r - 2, (r - 2) * K));
    mv(g, 'ripple', tx + 1, ty - h, function () { add(g, FOAM, el(g, tx + 1, ty - h, 3.5, 1.4)); });
    if (T > 2) { for (i = 0; i < 3; i++) add(g, PAPER, el(g, tx - r - 4 + i * 6, ty + r * K + 4 - i * 2, 2.6, 1.6)); }
    var lp = T === 1 ? [8, 6] : [30, 6], ld = el(g, lp[0], lp[1] - 22, 3, 3); g.q = 1; ln(g, [lp[0], lp[1], lp[0], lp[1] - 20]); add(g, YELLOW, ld); g.q = 0; if (lit) g.lit += ld; // its lamp
  }
  var FALL = SHINE;
  boulder = tagged(1, boulder);
  function boulder(g, x, y, r) { add(g, SLATE, 'M' + X(g, x - r) + ' ' + Y(g, y) + 'Q' + X(g, x - r) + ' ' + Y(g, y - r * 1.2) + ' ' + X(g, x) + ' ' + Y(g, y - r * 1.1) + 'Q' + X(g, x + r) + ' ' + Y(g, y - r) + ' ' + X(g, x + r) + ' ' + Y(g, y) + 'z'); add(g, 'p', el(g, x - r * 0.35, y - r * 0.75, r * 0.25, r * 0.15)); }
  function sheet(g, c, z) { return 'M' + X(g, c.Lx) + ' ' + Y(g, c.Ly - z) + 'L' + X(g, c.Fx) + ' ' + Y(g, c.Fy - z) + 'L' + X(g, c.Fx) + ' ' + Y(g, c.Fy - z * 0.35) + 'L' + X(g, c.Lx) + ' ' + Y(g, c.Ly - z * 0.35) + 'z'; } // the falling sheet over a ledge's face, the rock showing below
  function falls(g, T, R, lit) { // a cascade across the river: each step drops toward the front (downstream)
    var n = [1, 2, 3, 4][T - 1], au = [17, 18, 19, 20][T - 1], av = 4, sh = [8, 7, 7, 8][T - 1], i;
    var rk = cor(0, 0, au + 1, n * av + 1), bs = [1, 1.2, 1.4, 1.6][T - 1];
    boulder(g, rk.Lx - 2, rk.Ly - 2, 7 * bs); boulder(g, rk.Bx + 4, rk.By + 2, 6 * bs);
    for (i = 0; i < n; i++) {
      var dv = (i - (n - 1) / 2) * 2 * av, cx = -dv, cy = K * dv, z = (n - i) * sh, c = cor(cx, cy, au, av), d = '', f = '', k;
      box(g, cx, cy, au, av, z, SLATE); add(g, FALL, sheet(g, c, z)); top(g, cx, cy, au, av, z, TEAL); // a rock ledge, the river pouring over its lip
      for (k = 1; k < 2 * au / 3.5; k++) { var x = c.Lx + k * 3.5, y = c.Ly + k * 3.5 * K, lo = 1 + (k % 3) * 1.5; d += pg(g, [x - 0.6, y - z + 1.5, x + 0.6, y - z + 1.5, x + 0.6, y - lo, x - 0.6, y - lo]); }
      mv(g, 'flow', 0, 0, function () { add(g, 'p', d); }, { far: [0, 5] }); // the water runs
      for (k = 0; k < 6; k++) f += el(g, c.Lx + 1 + k * au * 0.38, c.Ly + (1 + k * au * 0.38) * K + 1, 3.4 - (k % 2), 2);
      mv(g, 'bob', 0, 0, function () { add(g, PAPER, f); }, { far: [0, -2.5] });
    }
    boulder(g, rk.Rx + 2, rk.Ry + 1, 8 * bs); boulder(g, rk.Fx + 10, rk.Fy + 2, 5 * bs);
    add(g, 'p', el(g, rk.Fx - 6, rk.Fy - 4, 2.2, 2.2) + el(g, rk.Fx + 1, rk.Fy - 8, 1.6, 1.6) + el(g, rk.Fx - 12, rk.Fy - 8, 1.5, 1.5));
    var lx = rk.Rx + 4, ly = rk.Ry + 1 - 8 * bs * 1.05, ld = el(g, lx, ly - 18, 3, 3); g.q = 1; ln(g, [lx, ly, lx, ly - 16]); add(g, YELLOW, ld); g.q = 0; if (lit) g.lit += ld; // a lamp on the big boulder
  }
  function skiff(g, x, y, len, col) { mv(g, 'drift', 0, 0, function () { skiffAt(g, x, y, len, col); }, { far: [-9, -9 * K] }); }
  function skiffAt(g, x, y, len, col) {
    add(g, col, pg(g, [x - len, y - len * K, x + len, y + len * K, x + len - 2, y + len * K + 3, x - len + 2, y - len * K + 3]));
    ln(g, [x - len * 0.4, y - len * 0.4 * K + 1, x - len * 0.4 - 8, y - len * 0.4 * K + 8]);
  }
  function boathouse(g, T, R, lit) {
    var au = [9, 13, 15, 16][T - 1], av = [10, 12, 14, 15][T - 1], h = [10, 14, 17, 20][T - 1], b = [-4, -4, au, av], c = cor(-4, -4, au, av);
    if (T > 3) { g.q = 1; box(g, 0, 0, 22, 22, 4, DIRT); top(g, 0, 0, 22, 22, 4, DIRT); g.q = 0; g.oy -= 4 * g.s; }
    box(g, -4, -4, au, av, h, PAPER);
    add(g, 'k', 'M' + X(g, c.Lx + au - 6) + ' ' + Y(g, c.Ly + (au - 6) * K) + 'L' + X(g, c.Lx + au - 6) + ' ' + Y(g, c.Ly + (au - 6) * K - h + 4) + 'L' + X(g, c.Lx + au + 6) + ' ' + Y(g, c.Ly + (au + 6) * K - h + 4) + 'L' + X(g, c.Lx + au + 6) + ' ' + Y(g, c.Ly + (au + 6) * K) + 'z');
    wr(g, b, 0.5, h * 0.4, 5, 7, lit);
    var lx = c.Fx + av * 1.55, ly = c.Fy - av * 1.55 * K - h * 0.5; add(g, RED, el(g, lx, ly, 3, 3.2)); add(g, PAPER, el(g, lx, ly, 1.3, 1.4)); // a life ring by the window, oars leant on the wall
    ln(g, [c.Fx + 3, c.Fy - 3 * K + 3, c.Fx + 4.5, c.Fy - 4.5 * K - h + 3]); ln(g, [c.Fx + 7, c.Fy - 7 * K + 3, c.Fx + 6, c.Fy - 6 * K - h + 3]); add(g, DIRT, el(g, c.Fx + 4.5, c.Fy - 4.5 * K - h + 4.5, 1.5, 3) + el(g, c.Fx + 6, c.Fy - 6 * K - h + 4.5, 1.5, 3));
    gable(g, -4, -4, au, av, h, 10 + au * 0.3, R, PAPER, 2);
    g.q = 1; add(g, TEAL, pg(g, [-38.6, -2.9, 5.4, 21.2, -4.6, 26.6, -48.6, 2.5])); // the edge of the basin it opens onto
    var dl = c.Lx + au, dy = c.Ly + au * K; add(g, DIRT, pg(g, [dl - 6, dy - 6 * K, dl + 6, dy + 6 * K, dl - 4, dy + 6 * K + 10 * K, dl - 16, dy - 6 * K + 10 * K])); // a slipway from the boat door down to the water
    skiff(g, -30, 6, [7, 8, 9, 9][T - 1], BLUE);
    if (T > 2) skiff(g, -10, 18, 8, YELLOW); g.q = 0;
    if (T > 1) { ln(g, [c.Rx + 4, c.Ry + 2, c.Rx + 4, c.Ry - h - 16]); mv(g, 'wave', c.Rx + 4, 0, function () { add(g, RED, pg(g, [c.Rx + 4, c.Ry - h - 16, c.Rx + 16, c.Ry - h - 12.5, c.Rx + 4, c.Ry - h - 9])); }); }
  }
  [['flu', 'watermill', mill], ['plen', 'cistern', cistern], ['cad', 'waterfall', falls], ['curr', 'boathouse', boathouse]].forEach(function (b) { BUILD[b[0]] = b[2]; BNAME[b[0]] = b[1]; });
  // the river runs under its bridges even toward fog
  function edges(nb) {
    var e = { 'v-': [{ layers: WET_LAYERS, t: 0.02, water: 1 }], 'v+': [{ layers: WET_LAYERS, t: -0.13, water: 1 }] };
    lanes(nb).forEach(function (k) { e[k] = [{ layers: LANE_INK, t: 0, l: LANE[k] }]; });
    return e;
  }
  function geo(nb) { // the ground as a footpath sees it (footpaths, village.js)
    var on = lanes(nb);
    return { dry: on.map(function (k) { return { p: LANE[k], w: LANE_INK[0][1], col: LANE_INK[1][0], ext: 4 }; }), wet: [{ p: MAIN, w: WET_LAYERS[0][1] }], stones: on.length ? STONES : [], yards: [],
      props: [[0.45, 0.12, 'willow'], [0.38, -0.66, 'reeds'], [0.24, 0.98, 'jetty'], [0.3, 0.9, 'fisher']], foot: { col: '#CFCAC2', stones: 1 }, rim: true };
  }
  function links(c, a, nb, meld) {
    var E = edges(nb), s = '';
    Object.keys(E).forEach(function (k) { s += crossing(c, 'lk' + a + k.replace('+', 'p').replace('-', 'm'), k, E[k][0], nb ? nb[k] : 'land', smooth(pts(c, LANE[k] || MAIN)), meld && meld[k]); });
    return s;
  }
  return { ground: ground, air: air, css: CSS, things: things, edges: edges, links: links, geo: geo, col: STONE, speck: PEBBLE, kind: 'water', wet: WET_LAYERS };
})();
