// The bridge from the first 20 areas to the last 20, over the strait. It stands on the shore of the area at BRIDGE.from and lands beside PORT.
// Until its test is passed fog lies there and nothing under it is drawn. Drawn about the middle of the span.
var BRIDGE = (function () {
  var LEN = [-310, 170], HALF = [62 * 0.28, 34 * 0.28], RISE = 28, TS = [0.27, 0.73], TOP = 132, LEG = 8, OUT = 1.46, ROCK = '#D5CCBD', DARK = '#B9B4AE', DEEP = '#2E7FB0', PLANK = '#C98F52';
  // s: along the span from the first shore, w: across it (1: the near rail), z: up; in the pen's own units
  function at(s, w, z) { return [((s - 0.5) * LEN[0] + w * HALF[0]) / Z, ((s - 0.5) * LEN[1] + w * HALF[1]) / Z - (z || 0)]; }
  function deck(s) { return RISE * 4 * s * (1 - s); }
  function line(s0, s1, n, w, z) { var p = [], i; for (i = 0; i <= n; i++) { var s = s0 + (s1 - s0) * i / n; p = p.concat(at(s, w, z(s))); } return p; }
  function flip(p) { var o = [], i; for (i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; }
  function strip(g, col, s0, s1, n, w0, z0, w1, z1) { add(g, col, pg(g, line(s0, s1, n, w0, z0).concat(flip(line(s0, s1, n, w1, z1))))); }
  function cable(s) { // from the shore up to a tower's top, down to the middle of the deck, and the same again
    var a = TS[0], b = TS[1], k;
    if (s <= a || s >= b) { k = s <= a ? s / a : (1 - s) / (1 - b); return 8 + (TOP - 14) * k * (0.55 + 0.45 * k); }
    k = (s - 0.5) / (0.5 - a); return RISE + 12 + (TOP - 6 - RISE - 12) * k * k;
  }
  function thick(s) { var d = 0.01, r = (cable(Math.min(1, s + d)) - cable(Math.max(0, s - d))) / (2 * d * LEN[0]) * Z; return 1.8 * Math.sqrt(1 + Math.pow(Math.max(-3, Math.min(3, r - LEN[1] / LEN[0])), 2)); } // as wide across, however steep
  function rope(g, w) {
    var i, d = '', a, s;
    for (i = 1; i < 28; i++) { s = i / 28; if (Math.min(Math.abs(s - TS[0]), Math.abs(s - TS[1])) < 0.03 || cable(s) < deck(s) + 7) continue; a = at(s, w, cable(s)); d += pl(g, a.concat(at(s, w, deck(s) + 5))); }
    add(g, 'ln', d);
    [[0.01, TS[0]], TS, [TS[1], 0.99]].forEach(function (r) { strip(g, YELLOW, r[0], r[1], 12, w, function (q) { return cable(q) + thick(q); }, w, function (q) { return cable(q) - thick(q); }); });
  }
  function rail(g, w) { var i, d = pl(g, line(0, 1, 24, w, function (s) { return deck(s) + 6; })); for (i = 0; i <= 24; i++) d += pl(g, at(i / 24, w, deck(i / 24)).concat(at(i / 24, w, deck(i / 24) + 6))); add(g, 'ln', d); }
  function foot(g, s, w) { var p = at(s, w, 0), q = g.q; g.q = 1; add(g, PAPER, el(g, p[0], p[1] + 3, 19, 10)); g.q = q; box(g, p[0], p[1], 10, 10, 9, DARK); top(g, p[0], p[1], 10, 10, 9, DARK); }
  function leg(g, s, w) {
    var p = at(s, w, 9), x = p[0], y = p[1], b = [x, y, LEG, LEG], h = TOP - 9;
    box(g, x, y, LEG, LEG, h, PAPER);
    [38, 78].forEach(function (z) { box(g, x, y - z, LEG + 1.6, LEG + 1.6, 4, ROCK); top(g, x, y - z, LEG + 1.6, LEG + 1.6, 4, ROCK); });
    [53, 92].forEach(function (z) { wl(g, b, 0.5, z, 4.5, 9, true); wr(g, b, 0.5, z, 4.5, 9, w > 0 || z < 60); }); // the gate stands before a far tower's upper one
    box(g, x, y - h, LEG + 2.5, LEG + 2.5, 5, RED); top(g, x, y - h, LEG + 2.5, LEG + 2.5, 5, RED);
    hip(g, x, y, LEG, LEG, h + 5, 25, BLUE, 1);
    add(g, YELLOW, el(g, x, y - h - 32, 3, 3));
    KIT.epic.frames(g, false, 'brflag', 6, 1.2, function (o, p) { // a flag rippling away from its pole
      function wave(q) { return Math.sin((p - q) * 2 * Math.PI) * 2.6 * q; }
      add(o, RED, pg(o, [x, y - h - 50, x + 6, y - h - 49 + wave(0.4), x + 12, y - h - 47 + wave(0.75), x + 19, y - h - 43.5 + wave(1), x + 12, y - h - 41 + wave(0.75), x + 6, y - h - 39.5 + wave(0.4), x, y - h - 39]));
    });
    ln(g, [x, y - h - 35, x, y - h - 50]);
  }
  // the wall between a tower's legs, over a pointed arch the road runs through, with its banner
  function gate(g, s) {
    var o = at(s, 0, 0), l = -OUT * HALF[0] / Z + LEG, r = -l, x = o[0] - 4, y = o[1] + 4 * K, zt = TOP - 6, i, p;
    function w(u, z) { return [x + u, y + u * K - z]; }
    p = w(l, zt).concat(w(r, zt), w(r, 70)); for (i = 1; i < 12; i++) { var t = r - (r - l) * i / 12, k = Math.abs(t) / r; p = p.concat(w(t, 70 + 30 * Math.sqrt(1 - k * k * 0.9 - k * 0.1))); } p = p.concat(w(l, 70));
    add(g, PAPER, pg(g, p));
    add(g, ROCK, pg(g, w(l, zt).concat(w(r, zt), [w(r, zt)[0] + 8, w(r, zt)[1] - 8 * K], [w(l, zt)[0] + 8, w(l, zt)[1] - 8 * K])));
    var c = w(0, 113); add(g, YELLOW, el(g, c[0], c[1], 6, 6.6)); g.lit += el(g, c[0], c[1], 6, 6.6);
  }
  function lamp(g, s, w) { var p = at(s, w, deck(s) + 6), d = el(g, p[0], p[1] - 9, 2.6, 2.6); ln(g, [p[0], p[1], p[0], p[1] - 7]); add(g, YELLOW, d); g.lit += d; }
  function arches(g, s0, s1, n) { // the stone approach: the road's near side down to the water, with round arches through it
    var i, j;
    strip(g, ROCK, s0, s1, 8, 1, deck, 1, function () { return -3; }); strip(g, 'sh', s0, s1, 8, 1, deck, 1, function () { return -3; });
    for (i = 0; i < n; i++) {
      var w = (s1 - s0) / n, a = s0 + w * (i + 0.2), b = s0 + w * (i + 0.8), h = Math.min(deck(a), deck(b)) - 5, p = at(a, 1, -3); if (h < 4) continue;
      for (j = 0; j <= 8; j++) p = p.concat(at(a + (b - a) * j / 8, 1, -1 + h * Math.sin(Math.PI * j / 8) * 0.6 + h * 0.4 * (j && j < 8 ? 1 : 0)));
      add(g, DEEP, pg(g, p.concat(at(b, 1, -3))));
    }
  }
  function covered(p, w) { // by a near tower, or for the far cable by a gate too: such a light must not glow through at night
    return TS.some(function (s) { var a = at(s, OUT, 0), o = at(s, 0, 0), x = p[0] - o[0] + 4, z = o[1] - p[1] + x * K; return Math.abs(p[0] - a[0]) < 2 * LEG + 5 && p[1] > a[1] - TOP - 30 || w < 0 && Math.abs(x) < 20 && z > 66 && z < TOP; });
  }
  function bulbs(g, w) { // lights run along the cables
    function hang(o, col, r, i) { for (var d = '', k = 1; k < 36; k++) { var q = k / 36; if (k % 3 !== i || Math.min(Math.abs(q - TS[0]), Math.abs(q - TS[1])) < 0.015) continue; var p = at(q, w, cable(q)); if (!covered(p, w)) d += el(o, p[0], p[1], r, r); } add(o, col, d); return d; }
    [0, 1, 2].forEach(function (i) { g.lit += hang(g, PAPER, 2.3, i); });
    KIT.epic.frames(g, false, 'brbulb', 3, 1.2, function (o, p) { hang(o, YELLOW, 3.6, Math.round(p * 3)); });
  }
  // What crosses over, all day. Each is one drawing moved along the deck, on the map's own clock (--clock) as a tapped bridge is drawn again; stop: where it stands when nothing may move
  function mover(g, name, sec, wait, w, path, stop, draw) {
    var out = [], h = pen(0, 0, 1, out), keys = path.map(function (f) { return f[0] + '%{transform:' + place(f[1]) + (f[2] == null ? '' : ';opacity:' + f[2]) + '}'; }).join('');
    function place(s) { var p = at(s, w, deck(s)), k = RISE * 4 * (1 - 2 * s) / LEN[0] * Z; return 'translate(' + n1(g.ox + p[0] * g.s) + 'px,' + n1(g.oy + p[1] * g.s) + 'px) skewY(' + n1(-Math.atan(k) * 180 / Math.PI) + 'deg)'; } // it leans as the deck does
    draw(h);
    g.ops.push({ st: 'raw', d: '<style>@keyframes ' + name + '{' + keys + '}.' + name + '{animation:' + name + ' ' + sec + 's linear infinite}@media (prefers-reduced-motion:reduce){.' + name + '{animation:none}}</style><g class="' + name + '" style="transform:' + place(stop) + ';animation-delay:calc(var(--clock,0s) - ' + wait + 's)">' + opsSvg(out) + '</g>' });
  }
  function run(s0, s1, from, to, ends) { for (var o = [], i = 0; i <= 10; i++) o.push([n1(from + (to - from) * i / 10), s0 + (s1 - s0) * i / 10, ends ? (i % 10 ? 1 : 0) : null]); return o; }
  function tram(g) {
    var A = 8, L = 25, b = [0, -5, A, L], i;
    [-15, 15].forEach(function (q) { add(g, 'k', el(g, A - 1 + q, (A - 1 - q) * K - 2, 4, 4)); });
    box(g, 0, -4, A, L, 5, YELLOW); box(g, 0, -9, A, L, 8, RED); box(g, 0, -17, A, L, 13, PAPER);
    for (i = 0; i < 5; i++) add(g, BLUE, pg(g, wall(A, L, -L + 3.5 + i * 9, 6.6, 18, 28)));
    add(g, BLUE, pg(g, [-L - A + 3, -20 + (L - A) * K + 3 * K, -L + A - 3, -20 + (L + A) * K - 3 * K, -L + A - 3, -29 + (L + A) * K - 3 * K, -L - A + 3, -29 + (L - A) * K + 3 * K]));
    box(g, 0, -30, A + 2, L + 2, 3, RED); top(g, 0, -30, A + 2, L + 2, 3, RED);
    box(g, 0, -33, 4, L - 8, 4, YELLOW); top(g, 0, -33, 4, L - 8, 4, YELLOW);
  }
  function wall(A, L, q, n, z0, z1) { function c(v, z) { return [A + v, (A - v) * K - z]; } return c(q, z0).concat(c(q + n, z0), c(q + n, z1), c(q, z1)); } // on the side that faces us: from q along it, n long
  function crossing(g) {
    var COL = [BLUE, YELLOW, TREE, RED];
    function walkers(name, w, s0, s1) { for (var i = 0; i < 4; i++) mover(g, name, 24, i * 6, w, run(s0, s1, 0, 100, true), 0.14 + i * 0.22, function (h) { person(h, COL[i]); }); }
    walkers('brfar', -0.74, 0.03, 0.97);
    mover(g, 'brtram', 18, 0, 0, run(0.1, 0.9, 4, 46).concat(run(0.9, 0.1, 54, 96), [[100, 0.1]]), 0.5, tram);
    walkers('brnear', 0.76, 0.97, 0.03);
  }
  // what crosses is drawn again in front of each gate, but only in the space beyond it: the road's own cross-section carried on to the far end
  function beyond(g, s) {
    var a = at(s, -1.1, deck(s) - 4), b = at(s, 1.1, deck(s) - 4), c = at(1.1, 1.1, -30), d = at(1.1, -1.1, -30), H = 66;
    g.ops.push({ st: 'clip', d: [pg(g, [a[0], a[1], a[0], a[1] - H, b[0], b[1] - H, b[0], b[1], c[0], c[1], d[0], d[1], d[0], d[1] - H - 60, a[0], a[1] - H])] });
    crossing(g); g.ops.push({ st: 'end' });
  }
  // all that stands on the near edge, in front of whoever is on the road
  function near(g) {
    rail(g, 1); [0.06, 0.16, 0.38, 0.5, 0.62, 0.84].forEach(function (s) { lamp(g, s, 1); }); rope(g, 1); bulbs(g, 1);
    TS.forEach(function (s) { foot(g, s, OUT); leg(g, s, OUT); });
  }
  function draw(g) {
    TS.forEach(function (s) { foot(g, s, -OUT); leg(g, s, -OUT); });
    rope(g, -1); bulbs(g, -1); rail(g, -1);
    strip(g, PLANK, 0, 1, 24, -1, deck, 1, deck);
    var d = '', i; for (i = 1; i < 32; i++) d += pl(g, at(i / 32, -1, deck(i / 32)).concat(at(i / 32, 1, deck(i / 32)))); add(g, 'ln', d); // the planks
    strip(g, RED, 0.1, 0.9, 20, 1, deck, 1, function (s) { return deck(s) - 8; }); strip(g, 'sh', 0.1, 0.9, 20, 1, deck, 1, function (s) { return deck(s) - 8; });
    arches(g, 0, TS[0], 4); arches(g, TS[1], 1, 4);
    crossing(g);
    TS.forEach(function (s) { gate(g, s); beyond(g, s); });
    near(g);
  }
  // the space over the road under its cables, and where the flags fly: a picked bridge's outline keeps out of it, or it would lie over what crosses
  function hollow(g) {
    var d = ''; [-1, 1].forEach(function (w) { d += pg(g, line(0, 1, 48, w, cable).concat(flip(line(0, 1, 24, w, deck)))); });
    d += pg(g, line(0.04, 0.96, 24, -1, function (s) { return deck(s) + 42; }).concat(flip(line(0.04, 0.96, 24, 1, deck))));
    TS.forEach(function (s) { [-OUT, OUT].forEach(function (w) { var p = at(s, w, TOP + 35); d += pg(g, [p[0] + 1, p[1] - 14, p[0] + 19, p[1] - 9, p[0] + 19, p[1] - 5, p[0] + 1, p[1] - 3]); }); });
    return d;
  }
  return { name: 'Rubicon Bridge', line: 'Once you cross it, there is no going back', at: at, deck: deck, draw: draw, near: near, hollow: hollow, from: 11, t: 0.5 };
})();
