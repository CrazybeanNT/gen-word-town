// One epic building per area, won in its Epic Round and drawn only once built; until then its plot shows a "?".
// EPICS[a] = { name, line, at: [u, v] in the area's cells, draw(g, dark) }. dark: a building in the area is damaged, so no lights and no motion.
var EPICS = (function () {
  var DIM = {}; DIM[RED] = '#7C7894'; DIM[YELLOW] = '#A9A5B8'; DIM[PAPER] = '#C9C6D3'; DIM[BLUE] = '#5B5878'; DIM[DIRT] = '#9C978F';
  function colour(dark) { return function (k) { return dark ? DIM[k] || k : k; }; }
  // CSS only: the map is an <img> SVG, which runs no script
  function frames(cls, n, sec, draw) {
    var out = [], f;
    out.push({ st: 'raw', d: '<style>@keyframes ' + cls + '{0%{opacity:1}' + n1(100 / n) + '%,100%{opacity:0}}.' + cls + '{opacity:0;animation:' + cls + ' ' + sec + 's step-end infinite}.' + cls + '0{opacity:1}' +
      '@media (prefers-reduced-motion:reduce){.' + cls + '{animation:none}}</style>' });
    for (f = 0; f < n; f++) out.push({ st: 'raw', d: '<g class="' + cls + ' ' + cls + f + '" style="animation-delay:-' + n1(f * sec / n) + 's">' + opsSvg(draw(f / n)) + '</g>' });
    return out;
  }

  function whirligig(g, dark) {
    var c = colour(dark), H = 100, R = 40, CH = 54, N = 8, i;
    function chairs(ph, front) {
      var out = [], h = pen(g.ox, g.oy, g.s / Z, out);
      for (i = 0; i < N; i++) {
        var a = (i + ph) * 2 * Math.PI / N, cs = Math.cos(a), sn = Math.sin(a);
        if ((sn > 0) !== front) continue;
        var x = CH * cs, y = -H + 44 + CH * K * sn;
        ln(h, [R * cs, -H + R * K * sn, x, y]);
        add(h, c(i % 2 ? BLUE : RED), pg(h, [x - 4.5, y, x + 4.5, y, x + 3.5, y + 3.5, x - 3.5, y + 3.5]));
        if (i % 2) { add(h, c(PAPER), el(h, x, y - 3, 5, 3.6)); add(h, 'k', el(h, x + (cs > 0 ? 4 : -4), y - 4.5, 2, 2)); } // every other seat carries a sheep
        else { add(h, c(YELLOW), el(h, x, y - 3, 3, 3.5)); add(h, c(PAPER), el(h, x, y - 9, 2.6, 2.6)); }
      }
      return out;
    }
    var back = dark ? chairs(0.3, false) : frames('wgb', 8, 0.8, function (p) { return chairs(p, false); });
    var fore = dark ? chairs(0.3, true) : frames('wgf', 8, 0.8, function (p) { return chairs(p, true); });
    cyl(g, 0, 0, 30, 30, 6, c(DIRT)); add(g, c(DIRT), el(g, 0, -6, 30, 30 * K));
    for (i = 0; i < 6; i++) { var pa = Math.PI * (i + 0.5) / 6; ln(g, [27 * Math.cos(pa), -6 + 27 * K * Math.sin(pa), 27 * Math.cos(pa), -14 + 27 * K * Math.sin(pa)]); }
    Array.prototype.push.apply(g.ops, back);
    cyl(g, 0, -6, 5, 4, H - 6, c(PAPER));
    ln(g, [-4.6, -30, 4.4, -36]); ln(g, [-4.4, -55, 4.2, -61]); ln(g, [-4.2, -80, 4, -86]);
    cyl(g, 0, -H, R, R, 10, c(YELLOW));
    cone(g, 0, -H, R, 10, 30, c(RED));
    var top = -H - 40, rim = function (a) { return [R * Math.cos(a), -H - 10 + R * K * Math.sin(a)]; };
    for (i = 1; i < 8; i += 2) { var p = rim(i * Math.PI / 8), q = rim((i + 1) * Math.PI / 8); add(g, c(PAPER), pg(g, [0, top, p[0], p[1], q[0], q[1]])); }
    var bulbs = '';
    for (i = 0; i <= 10; i++) { var b = i * Math.PI / 10; bulbs += el(g, 0.92 * R * Math.cos(b), -H - 5 + R * K * Math.sin(b), 1.9, 1.9); }
    bulbs += el(g, 0, top, 2.6, 2.6);
    add(g, c(YELLOW), bulbs); if (!dark) g.lit += bulbs;
    ln(g, [0, top, 0, top - 18]); add(g, c(BLUE), pg(g, [0, top - 18, 13, top - 14.5, 0, top - 11]));
    Array.prototype.push.apply(g.ops, fore);
  }

  var E = [];
  E[0] = { name: 'The Whirligig', line: 'It turns, flings its hanging chairs wide and takes the whole flock for a ride', at: [-1.2, -1.2], draw: whirligig };
  return E;
})();
