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
    [53, 92].forEach(function (z) { wl(g, b, 0.5, z, 4.5, 9, true); wr(g, b, 0.5, z, 4.5, 9, true); });
    box(g, x, y - h, LEG + 2.5, LEG + 2.5, 5, RED); top(g, x, y - h, LEG + 2.5, LEG + 2.5, 5, RED);
    hip(g, x, y, LEG, LEG, h + 5, 25, BLUE, 1);
    add(g, YELLOW, el(g, x, y - h - 32, 3, 3));
    mv(g, 'flap', x, y - h - 46, function () { add(g, RED, pg(g, [x, y - h - 48, x + 14, y - h - 43.5, x, y - h - 39])); }); ln(g, [x, y - h - 35, x, y - h - 48]);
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
  function draw(g) {
    rope(g, -1);
    TS.forEach(function (s) { foot(g, s, -OUT); leg(g, s, -OUT); });
    rail(g, -1);
    strip(g, PLANK, 0, 1, 24, -1, deck, 1, deck);
    var d = '', i; for (i = 1; i < 32; i++) d += pl(g, at(i / 32, -1, deck(i / 32)).concat(at(i / 32, 1, deck(i / 32)))); add(g, 'ln', d); // the planks
    strip(g, RED, 0.1, 0.9, 20, 1, deck, 1, function (s) { return deck(s) - 8; }); strip(g, 'sh', 0.1, 0.9, 20, 1, deck, 1, function (s) { return deck(s) - 8; });
    arches(g, 0, TS[0], 4); arches(g, TS[1], 1, 4);
    [[0.4, -0.3, BLUE], [0.47, 0.35, RED], [0.6, -0.1, YELLOW]].forEach(function (q) { var p = at(q[0], q[1], deck(q[0])); person2(g, p, q[2]); });
    TS.forEach(function (s) { gate(g, s); foot(g, s, OUT); leg(g, s, OUT); });
    rail(g, 1); rope(g, 1);
    [0.06, 0.16, 0.38, 0.5, 0.62, 0.84].forEach(function (s) { lamp(g, s, 1); });
  }
  function person2(g, p, col) { var h = pen(g.ox + p[0] * g.s, g.oy + p[1] * g.s, 1, g.ops); h.n0 = g.n0; h.w = g.w; h.m = g.m; person(h, col); }
  return { name: 'Rubicon Bridge', line: 'Once you cross it, there is no going back', at: at, deck: deck, draw: draw, from: 11, t: 0.5 };
})();
