// One epic building per area, won in its Epic Round and drawn only once built; until then its plot shows a "?".
// EPICS[a] = { name, line, at: [u, v] in the area's cells, draw(g, c, dark, id) }. dark: a building in the area is damaged, so no lights and no motion.
// Every epic stands at the back of its area, in the gap between the top, centre and a side plot (AT_R, or AT_L where props crowd the right):
// nothing of its own area hides its base, and it is drawn after the fog of the areas behind it, so no cloud ever covers it.
var EPICS = (function () {
  var AT_R = [-0.255, -0.98], AT_L = [-1, -0.3], GREY = [0x77, 0x74, 0x8F];
  function dimHex(k) { var n = parseInt(k.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(function (v, i) { return ('0' + Math.round(v * 0.35 + GREY[i] * 0.65).toString(16)).slice(-2); }).join(''); }
  function colour(dark) { return function (k) { return !dark ? k : k === 'p' ? dimHex(PAPER) : /^#[0-9a-fA-F]{6}$/.test(k) ? dimHex(k) : k; }; }
  function part(g, draw) { var out = [], h = pen(g.ox, g.oy, g.s / Z, out); draw(h); return out; }
  // CSS only: the map is an <img> SVG, which runs no script. n copies, staggered; dark draws copy 0 still
  function anim(g, dark, name, sec, keys, rule, n, draw, still) {
    if (dark) { Array.prototype.push.apply(g.ops, part(g, function (h) { draw(h, 0); })); return; }
    var out = '<style>@keyframes ' + name + '{' + keys + '}.' + name + '{animation:' + name + ' ' + sec + 's infinite;' + rule + '}@media (prefers-reduced-motion:reduce){.' + name + '{animation:none}}</style>', i;
    for (i = 0; i < n; i++) out += '<g class="' + name + '" style="animation-delay:-' + (i * sec / n).toFixed(3) + 's' + (still ? ';opacity:' + (i ? 0 : 1) : '') + '">' + opsSvg(part(g, function (h) { draw(h, i); })) + '</g>';
    g.ops.push({ st: 'raw', d: out });
  }
  // n poses of a moving part shown one at a time; p runs 0..1 over the cycle
  function frames(g, dark, name, n, sec, draw) { anim(g, dark, name, sec, '0%{opacity:1}' + n1(100 / n) + '%,100%{opacity:0}', 'animation-timing-function:step-end', n, function (h, i) { draw(h, i / n); }, true); }
  function flicker(g, dark, name, sec, n, draw) { anim(g, dark, name, sec, '0%,100%{opacity:1}50%{opacity:.35}', 'animation-timing-function:ease-in-out', n, draw); }
  function bob(g, dark, name, sec, dy, n, draw) { anim(g, dark, name, sec, '50%{transform:translateY(' + dy + 'px)}', 'animation-timing-function:ease-in-out', n, draw); }
  function drift(g, dark, name, sec, dy, n, draw) { anim(g, dark, name, sec, '0%{opacity:0;transform:none}25%{opacity:1}100%{opacity:0;transform:translateY(' + dy + 'px)}', 'animation-timing-function:linear', n, draw); }
  function sway(g, dark, name, sec, deg, draw) { anim(g, dark, name, sec, '0%,100%{transform:rotate(' + -deg + 'deg)}50%{transform:rotate(' + deg + 'deg)}', 'animation-timing-function:ease-in-out;transform-box:fill-box;transform-origin:50% 0', 1, draw); }
  function raw(h, s) { h.ops.push({ st: 'raw', d: s }); }
  function light(g, dark, d) { if (!dark) g.lit += d; }
  function disc(g, col, r, y, x) { add(g, col, el(g, x || 0, y, r, r * K)); }
  function drum(g, col, r, r2, y, h) { cyl(g, 0, y, r, r2, h, col); disc(g, col, r2, y - h); }
  function slab(g, col, a, b, y, h, topCol) { box(g, 0, y, a, b, h, col); top(g, 0, y, a, b, h, topCol || col); }
  function dome(g, col, r, h, y, x) { x = x || 0; add(g, col, 'M' + X(g, x - r) + ' ' + Y(g, y) + 'C' + X(g, x - r) + ' ' + Y(g, y - h * 0.75) + ' ' + X(g, x - r * 0.55) + ' ' + Y(g, y - h) + ' ' + X(g, x) + ' ' + Y(g, y - h) + 'C' + X(g, x + r * 0.55) + ' ' + Y(g, y - h) + ' ' + X(g, x + r) + ' ' + Y(g, y - h * 0.75) + ' ' + X(g, x + r) + ' ' + Y(g, y) + 'z'); }
  function star(g, col, x, y, r1, r2, n) { var p = [], i; for (i = 0; i < 2 * n; i++) { var a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : r1; p.push(x + r * Math.cos(a), y + r * Math.sin(a)); } add(g, col, pg(g, p)); return pg(g, p); }
  function flame(g, col, x, y, s) { var d = 'M' + X(g, x - 4 * s) + ' ' + Y(g, y) + 'Q' + X(g, x - 6 * s) + ' ' + Y(g, y - 7 * s) + ' ' + X(g, x) + ' ' + Y(g, y - 15 * s) + 'Q' + X(g, x + 6 * s) + ' ' + Y(g, y - 7 * s) + ' ' + X(g, x + 4 * s) + ' ' + Y(g, y) + 'z'; add(g, col, d); return d; }
  function folk(g, c, col, x, y, s) { ln(g, [x - 2 * s, y, x - 1.5 * s, y - 6 * s]); ln(g, [x + 2 * s, y, x + 1.5 * s, y - 6 * s]); add(g, c(col), el(g, x, y - 11 * s, 5 * s, 7 * s)); add(g, c(PAPER), el(g, x, y - 21.5 * s, 4 * s, 4 * s)); }
  // a point on a wall's face: s along the wall from its left corner, z up from the ground
  function onLeft(b, s, z) { var c = cor(b[0], b[1], b[2], b[3]); return [c.Lx + s, c.Ly + s * K - z]; }
  function onRight(b, s, z) { var c = cor(b[0], b[1], b[2], b[3]); return [c.Fx + s, c.Fy - s * K - z]; }
  function rot(cx, cy, t) { var cs = Math.cos(t), sn = Math.sin(t); return function (x, y) { return [cx + x * cs - y * sn, cy + x * sn + y * cs]; }; }
  function spin(n, ph, r, y, front, fn) { for (var i = 0; i < n; i++) { var a = (i + ph) * 2 * Math.PI / n; if ((Math.sin(a) > 0) === front) fn(r * Math.cos(a), y + r * K * Math.sin(a), a, i); } }

  // 1 · flock, throw, turn, hang
  function whirligig(g, c, dark, id) {
    var H = 100, R = 40;
    function chairs(front) { return function (h, p) {
      spin(8, p, 54, -H + 44, front, function (x, y, a, i) {
        ln(h, [R * Math.cos(a), -H + R * K * Math.sin(a), x, y]);
        add(h, c(i % 2 ? BLUE : RED), pg(h, [x - 4.5, y, x + 4.5, y, x + 3.5, y + 3.5, x - 3.5, y + 3.5]));
        if (i % 2) { add(h, c(PAPER), el(h, x, y - 3, 5, 3.6)); add(h, 'k', el(h, x + (Math.cos(a) > 0 ? 4 : -4), y - 4.5, 2, 2)); } // every other seat carries a sheep
        else { add(h, c(YELLOW), el(h, x, y - 3, 3, 3.5)); add(h, c(PAPER), el(h, x, y - 9, 2.6, 2.6)); }
      });
    }; }
    drum(g, c(DIRT), 20, 20, 0, 6);
    frames(g, dark, id + 'b', 8, 0.8, chairs(false));
    cyl(g, 0, -6, 5, 4, H - 6, c(PAPER));
    ln(g, [-4.6, -30, 4.4, -36]); ln(g, [-4.4, -55, 4.2, -61]); ln(g, [-4.2, -80, 4, -86]);
    cyl(g, 0, -H, R, R, 10, c(YELLOW)); cone(g, 0, -H, R, 10, 30, c(RED));
    var tip = -H - 40, rim = function (a) { return [R * Math.cos(a), -H - 10 + R * K * Math.sin(a)]; }, bulbs = '', i;
    for (i = 1; i < 8; i += 2) { var p = rim(i * Math.PI / 8), q = rim((i + 1) * Math.PI / 8); add(g, c(PAPER), pg(g, [0, tip, p[0], p[1], q[0], q[1]])); }
    for (i = 0; i <= 10; i++) { var b = i * Math.PI / 10; bulbs += el(g, 0.92 * R * Math.cos(b), -H - 5 + R * K * Math.sin(b), 1.9, 1.9); }
    bulbs += el(g, 0, tip, 2.6, 2.6); add(g, c(YELLOW), bulbs); light(g, dark, bulbs);
    ln(g, [0, tip, 0, tip - 18]); add(g, c(BLUE), pg(g, [0, tip - 18, 13, tip - 14.5, 0, tip - 11]));
    frames(g, dark, id + 'f', 8, 0.8, chairs(true));
  }

  // 2 · take, hold, hand, buy, weigh
  function steelyard(g, c, dark, id) {
    var WOOD = '#8A5A3C', PY = -114;
    slab(g, c(DIRT), 16, 16, 0, 6); box(g, 0, -6, 9, 9, 18, c(PAPER)); wl(g, [0, -6, 9, 9], 0.5, 0, 6, 10); top(g, 0, -6, 9, 9, 18, c(RED));
    slab(g, c(WOOD), 3.5, 3.5, -24, -PY - 24);
    ln(g, [-14, -24, -3, -52]); ln(g, [14, -24, 3, -52]);
    var lamps = el(g, -7, -88, 3, 3.5) + el(g, 7, -88, 3, 3.5); ln(g, [-7, -92, 7, -92]); add(g, c(YELLOW), lamps); light(g, dark, lamps);
    frames(g, dark, id + 'b', 8, 3.2, function (h, p) {
      var R = rot(0, PY, Math.sin(p * 2 * Math.PI) * 0.09), a = R(-52, -2.5), b = R(52, -2.5), d = R(52, 2.5), e = R(-52, 2.5);
      add(h, c(WOOD), pg(h, [a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]]));
      [-48, 48].forEach(function (x, k) {
        var t = R(x, 2.5), py = t[1] + 36, tx = t[0];
        ln(h, [tx, t[1], tx - 10, py]); ln(h, [tx, t[1], tx + 10, py]);
        if (k) { box(h, tx - 3, py, 5, 5, 9, c(RED)); top(h, tx - 3, py, 5, 5, 9, c(RED)); box(h, tx + 5, py - 1, 4, 4, 7, c(BLUE)); top(h, tx + 5, py - 1, 4, 4, 7, c(BLUE)); }
        else { cyl(h, tx, py, 7, 7, 13, c(DIRT)); disc(h, c(DIRT), 7, py - 13, tx); ln(h, [tx - 7, py - 6.5, tx + 7, py - 6.5]); }
        add(h, c(YELLOW), pg(h, [tx - 14, py, tx + 14, py, tx + 10, py + 5, tx - 10, py + 5]));
      });
    });
    add(g, 'k', el(g, 0, PY, 3, 3)); ln(g, [0, PY - 3, 0, PY - 24]); add(g, c(BLUE), pg(g, [0, PY - 24, 14, PY - 20, 0, PY - 16]));
  }

  // 3 · speak, call, say, ask, sound
  function stentor(g, c, dark, id) {
    var b = [0, -8, 10, 10], i, y0 = -92, mx = -22, my = -138;
    slab(g, c('#B04A2A'), 17, 17, 0, 8); box(g, 0, -8, 10, 10, 84, c(PAPER));
    for (i = 0; i < 3; i++) { wl(g, b, 0.5, 14 + i * 24, 5, 9, !dark); wr(g, b, 0.5, 14 + i * 24, 5, 9, !dark); }
    top(g, 0, -8, 10, 10, 84, c(DIRT));
    add(g, c(YELLOW), 'M' + X(g, -4) + ' ' + Y(g, y0) + 'Q' + X(g, -6) + ' ' + Y(g, y0 - 22) + ' ' + X(g, mx - 20) + ' ' + Y(g, my) + 'L' + X(g, mx + 20) + ' ' + Y(g, my) + 'Q' + X(g, 4) + ' ' + Y(g, y0 - 18) + ' ' + X(g, 4) + ' ' + Y(g, y0) + 'z');
    disc(g, c(YELLOW), 21, my, mx); var throat = el(g, mx, my, 14, 14 * K); add(g, 'k', throat); light(g, dark, el(g, mx, my, 8, 8 * K));
    drift(g, dark, id + 's', 2.4, -14, 3, function (h, k) {
      add(h, 'ln', 'M' + X(h, mx - 16 - 3 * k) + ' ' + Y(h, my - 8) + 'Q' + X(h, mx) + ' ' + Y(h, my - 22 - 3 * k) + ' ' + X(h, mx + 16 + 3 * k) + ' ' + Y(h, my - 8));
    });
  }

  // 4 · flow, fill, fall, wash, run
  function fountain(g, c, dark, id) {
    var STONE = '#CFCAC2', FALL = '#E8F7FF', lamps = '', i;
    drum(g, c(STONE), 30, 30, 0, 7); disc(g, c(WATER), 26, -7);
    for (i = 0; i < 5; i++) { var a = Math.PI * (0.1 + 0.2 * i), x = 28 * Math.cos(a), y = -7 + 28 * K * Math.sin(a); lamps += el(g, x, y - 10, 2.4, 2.4); ln(g, [x, y, x, y - 8]); }
    cyl(g, 0, -7, 6, 6, 34, c(STONE)); drum(g, c(STONE), 13, 20, -41, 7); disc(g, c(WATER), 17, -48);
    cyl(g, 0, -48, 4, 4, 26, c(STONE)); drum(g, c(STONE), 7, 11, -74, 5); disc(g, c(WATER), 9, -79); cyl(g, 0, -79, 2.5, 2.5, 8, c(STONE));
    add(g, c(YELLOW), lamps); light(g, dark, lamps);
    anim(g, dark, id + 'w', 0.6, 'to{stroke-dashoffset:-9}', 'animation-timing-function:linear', 1, function (h) {
      var s = '', k;
      for (k = 0; k <= 6; k++) { var a = Math.PI * k / 6, ca = Math.cos(a), sa = Math.sin(a); s += 'M' + X(h, 20 * ca) + ' ' + Y(h, -48 + 20 * K * sa) + 'Q' + X(h, 25 * ca) + ' ' + Y(h, -40 + 25 * K * sa) + ' ' + X(h, 24 * ca) + ' ' + Y(h, -9 + 24 * K * sa); }
      for (k = 0; k <= 4; k++) { var b = Math.PI * k / 4; s += 'M' + X(h, 11 * Math.cos(b)) + ' ' + Y(h, -79 + 11 * K * Math.sin(b)) + 'Q' + X(h, 14 * Math.cos(b)) + ' ' + Y(h, -72) + ' ' + X(h, 16 * Math.cos(b)) + ' ' + Y(h, -50 + 16 * K * Math.sin(b)); }
      [-1, 1].forEach(function (sd) { s += 'M' + X(h, 0) + ' ' + Y(h, -87) + 'Q' + X(h, 0) + ' ' + Y(h, -126) + ' ' + X(h, sd * 9) + ' ' + Y(h, -112) + 'L' + X(h, sd * 10) + ' ' + Y(h, -82); });
      s += 'M' + X(h, 0) + ' ' + Y(h, -87) + 'L' + X(h, 0) + ' ' + Y(h, -124);
      raw(h, '<path d="' + s + '" stroke="' + c(INK) + '" stroke-width="3.6" fill="none"/><path d="' + s + '" stroke="' + c(FALL) + '" stroke-width="2" stroke-dasharray="5 4" fill="none"/>');
    });
  }

  // 5 · make, twist, prick, sharp, form
  function engine(g, c, dark, id) {
    var b = [0, -6, 15, 13];
    slab(g, c('#3A2F33'), 18, 16, 0, 6);
    cyl(g, 8, -14, 6, 5, 108, c('#8A4A3A')); disc(g, 'k', 5, -122, 8);
    drift(g, dark, id + 'm', 3, -26, 3, function (h, k) { add(h, c('#C9C6D3'), el(h, 8 + 3 * k, -132, 5 + k, 4 + k)); });
    box(g, 0, -6, 15, 13, 46, c('#5E5866')); top(g, 0, -6, 15, 13, 46, c('#4E4856'));
    var m0 = onLeft(b, 8, 4), m1 = onLeft(b, 22, 4), mouth = pg(g, [m0[0], m0[1], m1[0], m1[1], m1[0], m1[1] - 16, m0[0], m0[1] - 16]);
    add(g, 'k', mouth); flicker(g, dark, id + 'f', 0.7, 1, function (h) { add(h, c('#FF6A1A'), pg(h, [m0[0] + 2, m0[1] + 1, m1[0] - 2, m1[1], m1[0] - 2, m1[1] - 10, m0[0] + 2, m0[1] - 11])); });
    light(g, dark, mouth);
    function gear(h, cx, cy, r, n, ph, col) {
      var p = [], i; for (i = 0; i < n * 4; i++) { var a = (i + ph * 4) * Math.PI * 2 / (n * 4), rr = i % 4 < 2 ? r : r * 0.8; p.push(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
      add(h, col, pg(h, p)); add(h, 'k', el(h, cx, cy, r * 0.3, r * 0.3));
    }
    frames(g, dark, id + 'g', 6, 1.8, function (h, p) { gear(h, -6, -78, 20, 10, p, c(YELLOW)); gear(h, 18, -60, 11, 6, -p * 10 / 6, c('#C2683A')); });
  }

  // 6 · see, look, light, show, hidden
  function pharos(g, c, dark, id) {
    var ROCK = '#8E8A86', i;
    add(g, c(ROCK), pg(g, [-24, 4, -22, -6, -12, -10, 0, -8, 14, -11, 24, -4, 22, 6, 0, 10])); add(g, 'sh', pg(g, [0, -8, 14, -11, 24, -4, 22, 6, 0, 10]));
    for (i = 0; i < 6; i++) cyl(g, 0, -4 - i * 16, 15 - i * 0.9, 15 - (i + 1) * 0.9, 16, c(i % 2 ? RED : PAPER));
    drum(g, c(DIRT), 13, 13, -100, 3);
    var glass = 'M' + X(g, -7) + ' ' + Y(g, -103) + 'L' + X(g, -7) + ' ' + Y(g, -117) + 'L' + X(g, 7) + ' ' + Y(g, -117) + 'L' + X(g, 7) + ' ' + Y(g, -103) + 'z';
    add(g, c('#FFF1A6'), glass); light(g, dark, glass); ln(g, [-2.5, -103, -2.5, -117]); ln(g, [2.5, -103, 2.5, -117]);
    for (i = 0; i <= 6; i++) { var a = Math.PI * i / 6; ln(g, [13 * Math.cos(a), -103 + 13 * K * Math.sin(a), 13 * Math.cos(a), -108 + 13 * K * Math.sin(a)]); }
    add(g, 'ln', 'M' + X(g, -13) + ' ' + Y(g, -108) + arcTo(g, 13, 0, 13, -108));
    cone(g, 0, 0, 10, 117, 14, c(RED)); add(g, 'k', el(g, 0, -133, 2.5, 2.5));
    if (!dark) frames(g, dark, id + 'b', 12, 6, function (h, p) {
      var a = p * 2 * Math.PI, L = 70, cx = 0, cy = -110, x = Math.cos(a), y = Math.sin(a) * K, nx = -y * 9, ny = x * 9;
      raw(h, '<path d="M' + X(h, cx) + ' ' + Y(h, cy) + 'L' + X(h, cx + x * L + nx) + ' ' + Y(h, cy + y * L + ny) + 'L' + X(h, cx + x * L - nx) + ' ' + Y(h, cy + y * L - ny) + 'z" fill="#FFF6B0" fill-opacity=".55" stroke="none"/>');
    });
  }

  // 7 · walk, wander, follow, foot, hence and whence
  function compass(g, c, dark, id) {
    var STONE = '#CFCAC2', b = [0, -10, 10, 10], i;
    slab(g, c(STONE), 18, 18, 0, 5); slab(g, c(STONE), 14, 14, -5, 5);
    box(g, 0, -10, 10, 10, 80, c(STONE));
    for (i = 0; i < 3; i++) { wl(g, b, 0.5, 12 + i * 22, 5, 8, !dark); wr(g, b, 0.5, 22 + i * 22, 5, 8, !dark); }
    slab(g, c(DIRT), 13, 13, -90, 4);
    var p = []; for (i = 0; i < 16; i++) { var a = i * Math.PI / 8, r = i % 4 === 0 ? 12 : i % 2 ? 3 : 6; p.push(r * Math.cos(a), -94 + r * K * Math.sin(a)); } add(g, c(PAPER), pg(g, p));
    ln(g, [0, -94, 0, -132]);
    [[-1, -108, RED], [1, -113, BLUE], [-1, -118, YELLOW]].forEach(function (s) { var x = s[0]; add(g, c(s[2]), pg(g, [0, s[1], x * 18, s[1] + x * 3, x * 22, s[1] + x * 3 - 3, x * 18, s[1] + x * 3 - 6, 0, s[1] - 6])); });
    var lamp = el(g, 0, -100, 3, 3.6); add(g, c(YELLOW), lamp); light(g, dark, lamp);
    frames(g, dark, id + 'v', 8, 8, function (h, q) {
      var a = q * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a) * K, L = 15;
      add(h, 'ln', pl(h, [-x * L, -132 - y * L, x * L, -132 + y * L]));
      add(h, c(RED), pg(h, [x * L, -132 + y * L, x * (L - 6) - y * 5, -132 + y * (L - 6) + x * 2.5, x * (L - 6) + y * 5, -132 + y * (L - 6) - x * 2.5]));
      add(h, c(BLUE), pg(h, [-x * L, -132 - y * L, -x * (L - 5), -132 - y * (L - 5) - 6, -x * (L - 9), -132 - y * (L - 9)]));
    });
    add(g, 'k', el(g, 0, -132, 2, 2));
  }

  // 8 · word, write, name, schools, time
  function books(g, c, dark, id) {
    var cols = [RED, BLUE, YELLOW, TREE, '#8A5AA8', RED, BLUE], y = 0, i;
    for (i = 0; i < cols.length; i++) {
      var a = 21 - i * 1.2, bb = 15 - i * 0.6, ox = i % 2 ? 2 : -2, cc = cor(ox, -y, a, bb);
      box(g, ox, -y, a, bb, 12, c(cols[i])); top(g, ox, -y, a, bb, 12, c(cols[i]));
      add(g, c(PAPER), pg(g, [cc.Fx + 2, cc.Fy - 2, cc.Rx - 2, cc.Ry - 1 + 0.5, cc.Rx - 2, cc.Ry - 10, cc.Fx + 2, cc.Fy - 11]));
      ln(g, [cc.Fx + 2, cc.Fy - 6.5, cc.Rx - 2, cc.Ry - 5.5]);
      y += 12;
    }
    add(g, c(PAPER), pg(g, [-20, -y - 2, 0, -y + 4, 0, -y - 8, -18, -y - 14]) + pg(g, [0, -y + 4, 20, -y - 2, 18, -y - 14, 0, -y - 8]));
    ln(g, [-15, -y - 7, -4, -y - 4]); ln(g, [-15, -y - 10, -4, -y - 7]); ln(g, [4, -y - 4, 15, -y - 7]); ln(g, [4, -y - 7, 15, -y - 10]);
    cyl(g, 14, -y - 4, 4, 3.5, 6, 'k');
    add(g, c(PAPER), 'M' + X(g, 14) + ' ' + Y(g, -y - 9) + 'Q' + X(g, 24) + ' ' + Y(g, -y - 40) + ' ' + X(g, 38) + ' ' + Y(g, -y - 62) + 'Q' + X(g, 26) + ' ' + Y(g, -y - 34) + ' ' + X(g, 14) + ' ' + Y(g, -y - 9) + 'z');
    ln(g, [15, -y - 12, 34, -y - 56]);
    var cand = flame(g, c(YELLOW), -22, -y - 6, 0.7); cyl(g, -22, -y + 2, 2.5, 2.5, 8, c(PAPER)); light(g, dark, cand);
    frames(g, dark, id + 'p', 6, 2.4, function (h, p) {
      var t = p * Math.PI, x = 18 * Math.cos(t), lift = 16 * Math.sin(t);
      add(h, c(PAPER), pg(h, [0, -y + 4, x, -y + 4 - Math.abs(x) * 0.3 - lift, x * 0.9, -y - 8 - Math.abs(x) * 0.3 - lift, 0, -y - 8]));
    });
  }

  // 9 · death, harm, well and badly, good and bad, the Dutch fens
  function lantern(g, c, dark, id) {
    var WOOD = '#5B4636', GLOW = '#D8FF9A';
    add(g, c('#4F6B45'), el(g, 0, 2, 26, 11)); add(g, c('#B9B4AE'), pg(g, [-20, 2, -19, -8, -13, -10, -11, 2]) + pg(g, [14, 4, 15, -5, 21, -6, 22, 4]));
    add(g, c(WOOD), pg(g, [-5, 0, 5, 0, 3, -40, 7, -78, 2, -118, 34, -122, 34, -116, 6, -112, -2, -78, -4, -40]));
    ln(g, [-3, -30, 1, -48]); ln(g, [5, -90, 22, -116]);
    sway(g, dark, id + 'l', 4, 6, function (h) {
      ln(h, [30, -118, 30, -100]);
      box(h, 30, -78, 7, 7, 22, 'k'); var gl = onLeft([30, -78, 7, 7], 2, 3), gl2 = onLeft([30, -78, 7, 7], 12, 3);
      add(h, c(GLOW), pg(h, [gl[0], gl[1], gl2[0], gl2[1], gl2[0], gl2[1] - 15, gl[0], gl[1] - 15]));
      hip(h, 30, -78, 7, 7, 22, 8, 'k', 2);
    });
    light(g, dark, el(g, 30, -88, 8, 10));
    if (!dark) frames(g, dark, id + 'w', 10, 5, function (h, p) {
      for (var i = 0; i < 3; i++) { var a = (p + i / 3) * 2 * Math.PI, x = 30 + 30 * Math.cos(a), y = -84 + 30 * K * Math.sin(a) + 8 * Math.sin(3 * a);
        raw(h, '<circle cx="' + X(h, x) + '" cy="' + Y(h, y) + '" r="6" fill="#F4FF9E" fill-opacity=".35" stroke="none"/><circle cx="' + X(h, x) + '" cy="' + Y(h, y) + '" r="2.6" fill="#F4FF9E" stroke="none"/>'); }
    });
  }

  // 10 · theatre, figures of speech, wit, feeling, moods
  function masks(g, c, dark, id) {
    var b = [0, -10, 24, 7], i;
    slab(g, c(DIRT), 26, 12, 0, 10);
    box(g, 0, -10, 24, 7, 66, c(RED)); top(g, 0, -10, 24, 7, 66, c(YELLOW));
    var o = [onLeft(b, 8, 2), onLeft(b, 40, 2)], arch = pg(g, [o[0][0], o[0][1], o[1][0], o[1][1], o[1][0], o[1][1] - 40, o[1][0] - 8, o[1][1] - 48 - 4, o[0][0] + 8, o[0][1] - 48 + 4, o[0][0], o[0][1] - 40]);
    add(g, 'k', arch); light(g, dark, arch);
    add(g, c('#8E2A1A'), pg(g, [o[0][0], o[0][1], o[0][0] + 9, o[0][1] + 9 * K, o[0][0] + 6, o[0][1] + 6 * K - 44, o[0][0], o[0][1] - 40]) + pg(g, [o[1][0], o[1][1], o[1][0] - 9, o[1][1] - 9 * K, o[1][0] - 6, o[1][1] - 6 * K - 44, o[1][0], o[1][1] - 40]));
    var bulbs = ''; for (i = 0; i < 7; i++) { var q = onLeft(b, 6 + i * 6, 1); bulbs += el(g, q[0], q[1] - 0.5, 1.6, 1.6); } add(g, c(YELLOW), bulbs); light(g, dark, bulbs);
    function face(h, x, y, col, happy) {
      add(h, c(col), 'M' + X(h, x - 13) + ' ' + Y(h, y - 14) + 'Q' + X(h, x) + ' ' + Y(h, y - 20) + ' ' + X(h, x + 13) + ' ' + Y(h, y - 14) + 'Q' + X(h, x + 14) + ' ' + Y(h, y + 10) + ' ' + X(h, x) + ' ' + Y(h, y + 16) + 'Q' + X(h, x - 14) + ' ' + Y(h, y + 10) + ' ' + X(h, x - 13) + ' ' + Y(h, y - 14) + 'z');
      add(h, 'k', el(h, x - 5, y - 5, 3, happy ? 2 : 3) + el(h, x + 5, y - 5, 3, happy ? 2 : 3));
      add(h, 'k', 'M' + X(h, x - 7) + ' ' + Y(h, y + 4 + (happy ? 0 : 4)) + 'Q' + X(h, x) + ' ' + Y(h, y + (happy ? 12 : 0)) + ' ' + X(h, x + 7) + ' ' + Y(h, y + 4 + (happy ? 0 : 4)) + 'Q' + X(h, x) + ' ' + Y(h, y + (happy ? 8 : 4)) + ' ' + X(h, x - 7) + ' ' + Y(h, y + 4 + (happy ? 0 : 4)) + 'z');
    }
    ln(g, [-8, -86, -12, -98]); ln(g, [8, -86, 12, -100]);
    sway(g, dark, id + 'a', 3, 7, function (h) { face(h, -12, -112, YELLOW, true); });
    sway(g, dark, id + 'b', 3.4, -7, function (h) { face(h, 13, -114, BLUE, false); });
  }

  // 11 · city, the people, law, human, many
  function tower(g, c, dark, id) {
    var cols = [RED, BLUE, YELLOW, TREE, '#8A5AA8'], r, k, n = 0;
    drum(g, c('#C2CAD6'), 30, 30, 0, 6);
    for (r = 0; r < 5; r++) for (k = 0; k < 5 - r; k++) folk(g, c, cols[n++ % 5], (k - (4 - r) / 2) * 12.5, -6 - r * 23, 1.05);
    var torch = flame(g, c(YELLOW), 11, -130, 0.8);
    ln(g, [5, -113, 11, -126]); light(g, dark, torch);
    frames(g, dark, id + 'h', 2, 1.2, function (h, p) { ln(h, p ? [-5, -113, -12, -124] : [-5, -113, -13, -118]); add(h, c(PAPER), el(h, p ? -12 : -13, p ? -125 : -119, 2, 2)); });
    flicker(g, dark, id + 'f', 0.5, 1, function (h) { add(h, c(RED), el(h, 11, -133, 2, 3)); });
  }

  // 12 · god, holy, faith, saints, all
  function shrine(g, c, dark, id) {
    var b = [0, -15, 7, 7], i;
    slab(g, c(PAPER), 20, 20, 0, 5); slab(g, c(PAPER), 16, 16, -5, 5); slab(g, c(PAPER), 12, 12, -10, 5);
    frames(g, dark, id + 'h', 6, 4.2, function (h, p) {
      for (i = 0; i < 12; i++) { var a = (i + p) * Math.PI / 6, x1 = 16 * Math.cos(a), y1 = 16 * Math.sin(a), x2 = 34 * Math.cos(a), y2 = 34 * Math.sin(a), nx = -Math.sin(a) * 3, ny = Math.cos(a) * 3;
        add(h, c(YELLOW), pg(h, [x1 + nx, -104 + y1 + ny, x2, -104 + y2, x1 - nx, -104 + y1 - ny])); }
    });
    box(g, 0, -15, 7, 7, 72, c(PAPER)); wl(g, b, 0.5, 20, 4, 9, !dark); wr(g, b, 0.5, 40, 4, 9, !dark);
    [30, 54].forEach(function (z) { var p = onLeft(b, 0, z), q = cor(0, -15, 7, 7); ln(g, [p[0], p[1], q.Fx, q.Fy - z, q.Rx, q.Ry - z]); });
    drum(g, c(YELLOW), 9, 9, -87, 4); dome(g, c(YELLOW), 9, 13, -91);
    var st = star(g, c(YELLOW), 0, -111, 6, 2.6, 4); light(g, dark, st);
  }

  // 13 · fight, war, break, cut, cut down
  function beacon(g, c, dark, id) {
    var WOOD = '#8A5A3C', DARKW = '#5B4636';
    add(g, c('#6B4A36'), pg(g, [-26, 6, -20, -6, -6, -10, 10, -8, 24, -4, 26, 6, 0, 12]));
    add(g, c(DARKW), pg(g, [-8, -6, -5, -6, -5, -82, -8, -82]) + pg(g, [8, -6, 11, -6, 8, -82, 5, -82]));
    ln(g, [-6, -20, 9, -50]); ln(g, [9, -20, -6, -50]); ln(g, [-6, -52, 9, -78]); ln(g, [9, -52, -6, -78]);
    add(g, c(WOOD), pg(g, [-18, 4, -14, 4, -9, -82, -13, -82]) + pg(g, [16, 6, 20, 6, 13, -82, 9, -82]));
    slab(g, c(WOOD), 14, 14, -82, 5);
    dome(g, c('#B9B4AE'), 13, 20, -87); add(g, c(DIRT), pg(g, [-13, -87, 13, -87, 13, -91, -13, -91]));
    add(g, c(PAPER), 'M' + X(g, -12) + ' ' + Y(g, -96) + 'Q' + X(g, -28) + ' ' + Y(g, -100) + ' ' + X(g, -26) + ' ' + Y(g, -122) + 'Q' + X(g, -20) + ' ' + Y(g, -106) + ' ' + X(g, -10) + ' ' + Y(g, -103) + 'z' +
      'M' + X(g, 12) + ' ' + Y(g, -96) + 'Q' + X(g, 28) + ' ' + Y(g, -100) + ' ' + X(g, 26) + ' ' + Y(g, -122) + 'Q' + X(g, 20) + ' ' + Y(g, -106) + ' ' + X(g, 10) + ' ' + Y(g, -103) + 'z');
    add(g, 'k', pg(g, [-1.5, -89, 1.5, -89, 1.5, -100, -1.5, -100]));
    add(g, 'k', pg(g, [-6, -107, 6, -107, 4, -113, -4, -113]));
    flicker(g, dark, id + 'f', 0.6, 1, function (h) { flame(h, c(RED), 0, -112, 1.3); flame(h, c(YELLOW), 0, -112, 0.7); });
    light(g, dark, el(g, 0, -120, 6, 9));
    [-14, 14].forEach(function (x, k) { ln(g, [x, -82, x, -118]); });
    frames(g, dark, id + 'w', 4, 1.6, function (h, p) {
      [-14, 14].forEach(function (x, k) { var w = Math.sin((p + k * 0.25) * 2 * Math.PI) * 3, s = x < 0 ? -1 : 1;
        add(h, c(RED), pg(h, [x, -118, x + s * 16, -116 + w, x + s * 13, -110 + w, x + s * 16, -104 + w, x, -106])); });
    });
  }

  // 14 · know, knowledge, mind, true, the German mind
  function telescope(g, c, dark, id) {
    var b = [0, -6, 14, 14];
    slab(g, c('#B9B4AE'), 14, 14, 0, 6); cyl(g, 0, -6, 10, 8, 62, c(PAPER)); ln(g, [-9.5, -24, 9.5, -24]); ln(g, [-9, -46, 9, -46]);
    drum(g, c(PAPER), 16, 16, -68, 14); dome(g, c(BLUE), 16, 16, -82);
    var slit = pg(g, [-3, -84, 3, -84, 2, -97, -2, -97]); add(g, 'k', slit); light(g, dark, slit);
    frames(g, dark, id + 't', 6, 6, function (h, p) {
      var R = rot(-2, -92, -0.95 + Math.sin(p * 2 * Math.PI) * 0.06), a = R(0, -4), bb = R(0, 4), d = R(-62, 6), e = R(-62, -6), m1 = R(-24, -5), m2 = R(-24, 5), f1 = R(-58, -7), f2 = R(-58, 7), f3 = R(-64, 7), f4 = R(-64, -7);
      add(h, c(YELLOW), pg(h, [a[0], a[1], bb[0], bb[1], d[0], d[1], e[0], e[1]]));
      add(h, 'ln', pl(h, [m1[0], m1[1], m2[0], m2[1]]));
      add(h, c(BLUE), pg(h, [f1[0], f1[1], f2[0], f2[1], f3[0], f3[1], f4[0], f4[1]]));
    });
    flicker(g, dark, id + 's', 1.6, 3, function (h, k) { star(h, c(YELLOW), [-50, -30, -66][k], [-150, -160, -128][k], 5, 1.6, 4); });
  }

  // 15 · born, please, loving, love, the table
  function cake(g, c, dark, id) {
    var tiers = [[27, 26, PAPER], [21, 24, '#FFB3D1'], [15, 22, PAPER], [10, 18, '#FFB3D1']], y = 4, cand = '', i;
    disc(g, c('#E8E2D8'), 34, 0);
    tiers.forEach(function (t, k) {
      drum(g, c(t[2]), t[0], t[0], -y, t[1]);
      var s = ''; for (i = 0; i <= 8; i++) { var a = Math.PI * i / 8; s += el(g, t[0] * Math.cos(a), -y - t[1] + t[0] * K * Math.sin(a) + 2, 2.6, 2.6); }
      add(g, c(k % 2 ? PAPER : '#FFB3D1'), s);
      [0.25, 0.75].forEach(function (f) { var a = Math.PI * f, x = (t[0] - 4) * Math.cos(a), yy = -y - t[1] + (t[0] - 4) * K * Math.sin(a); add(g, c(RED), el(g, x, yy - 3, 2.6, 2.6)); });
      y += t[1];
    });
    for (i = 0; i < 3; i++) { var a = Math.PI * (0.25 + 0.25 * i), x = 6 * Math.cos(a), yy = -y + 6 * K * Math.sin(a); cyl(g, x, yy, 1.5, 1.5, 8, c(PAPER)); cand += flame(g, c(YELLOW), x, yy - 8, 0.5); }
    light(g, dark, cand);
    function dove(h, x, yy, s) { add(h, c(PAPER), 'M' + X(h, x - 8 * s) + ' ' + Y(h, yy) + 'Q' + X(h, x) + ' ' + Y(h, yy + 5) + ' ' + X(h, x + 8 * s) + ' ' + Y(h, yy - 3) + 'L' + X(h, x + 4 * s) + ' ' + Y(h, yy - 2) + 'Q' + X(h, x - 2 * s) + ' ' + Y(h, yy - 14) + ' ' + X(h, x - 6 * s) + ' ' + Y(h, yy - 2) + 'z'); add(h, 'k', el(h, x + 6 * s, yy - 2, 0.9, 0.9)); }
    bob(g, dark, id + 'd', 2.6, -4, 2, function (h, k) { dove(h, k ? 13 : -13, -y - 16 - k * 6, k ? -1 : 1); });
  }

  // 16 · rule, rule from the start, head, real people, politics
  function keep(g, c, dark, id) {
    var STONE = '#9C98AE', b = [0, -6, 13, 13], i;
    slab(g, c('#77738A'), 18, 18, 0, 6); box(g, 0, -6, 13, 13, 84, c(STONE));
    for (i = 0; i < 3; i++) { wl(g, b, 0.3 + 0.4 * (i % 2), 14 + i * 22, 3, 9, !dark); wr(g, b, 0.5, 24 + i * 22, 3, 9, !dark); }
    top(g, 0, -6, 13, 13, 84, c('#77738A'));
    var cc = cor(0, -90, 13, 13); [[cc.Lx + 3, cc.Ly], [cc.Fx, cc.Fy - 2], [cc.Rx - 3, cc.Ry]].forEach(function (q) { box(g, q[0], q[1], 3, 3, 6, c(STONE)); top(g, q[0], q[1], 3, 3, 6, c(STONE)); });
    drum(g, c(YELLOW), 14, 15, -92, 10);
    for (i = 0; i <= 4; i++) { var a = Math.PI * i / 4, x = 15 * Math.cos(a), y = -102 + 15 * K * Math.sin(a); add(g, c(YELLOW), pg(g, [x - 4, y, x, y - 14, x + 4, y])); add(g, c(PAPER), el(g, x, y - 15, 2, 2)); }
    var gems = el(g, -7, -96, 2.4, 2.4) + el(g, 7, -96, 2.4, 2.4); add(g, c(RED), gems); var mid = el(g, 0, -94, 3, 3); add(g, c(BLUE), mid); light(g, dark, gems + mid);
    frames(g, dark, id + 'w', 4, 2, function (h, p) {
      [onLeft(b, 13, 80), onRight(b, 13, 80)].forEach(function (t, k) { var w = Math.sin((p + k * 0.5) * 2 * Math.PI) * 2.5, x = t[0], y = t[1], sk = (k ? -5 : 5) * K;
        add(h, c(BLUE), pg(h, [x - 5, y - sk, x + 5, y + sk, x + 5 + w, y + sk + 26, x + w, y + 22, x - 5 + w, y - sk + 26]));
        add(h, c(YELLOW), el(h, x + w * 0.5, y + 10, 2.2, 2.2)); });
    });
  }

  // 17 · Arabic, South Asia and Persia, far lands, Italy and Spain, places
  function minaret(g, c, dark, id) {
    var SAND = '#F4E9D0', TEAL = '#18C2B0', lamps = '', i;
    function carpet(front) { return function (h, p) { spin(1, p, 30, -66, front, function (x, y, a) {
      var dx = -Math.sin(a) * 12, dy = Math.cos(a) * 12 * K, w = 7, rug = [x - dx - w * 0.3, y - dy - 3, x + dx - w * 0.3, y + dy - 3, x + dx + w * 0.3, y + dy + 3, x - dx + w * 0.3, y - dy + 3];
      add(h, c(RED), pg(h, rug)); add(h, c(YELLOW), pg(h, [x - dx * 0.6, y - dy * 0.6 - 1, x + dx * 0.6, y + dy * 0.6 - 1, x + dx * 0.6, y + dy * 0.6 + 1, x - dx * 0.6, y - dy * 0.6 + 1]));
      folk(h, c, BLUE, x, y - 1, 0.7);
    }); }; }
    slab(g, c('#EDB35E'), 16, 16, 0, 8, c('#F2C77A'));
    frames(g, dark, id + 'b', 10, 5, carpet(false));
    cyl(g, 0, -8, 9, 8, 90, c(SAND)); [32, 62].forEach(function (z) { cyl(g, 0, -8 - z, 8.6, 8.5, 4, c(TEAL)); });
    frames(g, dark, id + 'f', 10, 5, carpet(true));
    drum(g, c(TEAL), 13, 13, -98, 3);
    for (i = 0; i <= 6; i++) { var a = Math.PI * i / 6; ln(g, [13 * Math.cos(a), -101 + 13 * K * Math.sin(a), 13 * Math.cos(a), -106 + 13 * K * Math.sin(a)]); if (i % 2) lamps += el(g, 13 * Math.cos(a), -108 + 13 * K * Math.sin(a), 1.8, 2.2); }
    add(g, 'ln', 'M' + X(g, -13) + ' ' + Y(g, -106) + arcTo(g, 13, 0, 13, -106)); add(g, c(YELLOW), lamps); light(g, dark, lamps);
    cyl(g, 0, -101, 6, 6, 16, c(SAND));
    add(g, c(YELLOW), 'M' + X(g, -6.5) + ' ' + Y(g, -117) + 'C' + X(g, -13) + ' ' + Y(g, -124) + ' ' + X(g, -4) + ' ' + Y(g, -131) + ' ' + X(g, 0) + ' ' + Y(g, -140) + 'C' + X(g, 4) + ' ' + Y(g, -131) + ' ' + X(g, 13) + ' ' + Y(g, -124) + ' ' + X(g, 6.5) + ' ' + Y(g, -117) + 'z');
    ln(g, [0, -140, 0, -150]); add(g, c(YELLOW), 'M' + X(g, 2) + ' ' + Y(g, -158) + 'A' + n1(5 * g.s) + ' ' + n1(5 * g.s) + ' 0 1 0 ' + X(g, 2) + ' ' + Y(g, -150) + 'A' + n1(3.6 * g.s) + ' ' + n1(3.6 * g.s) + ' 0 1 1 ' + X(g, 2) + ' ' + Y(g, -158) + 'z');
  }

  // 18 · poise and manner, types of people, art and style, places and rooms, Yiddish
  function column(g, c, dark, id) {
    var GREEN = '#3E7A4E', DEEP = '#2F5E3C', lamps = '', i;
    drum(g, c(PAPER), 22, 22, 0, 5); drum(g, c(PAPER), 19, 19, -5, 5);
    cyl(g, 0, -10, 15, 15, 66, c(GREEN));
    frames(g, dark, id + 'p', 8, 8, function (h, p) { spin(4, p, 15, 0, true, function (x, y, a, k) {
      var a0 = a - 0.38, a1 = a + 0.38, P = function (t, z) { return [15.3 * Math.cos(t), -z + 15.3 * K * Math.sin(t)]; }, q = [P(a0, 20), P(a1, 20), P(a1, 62), P(a0, 62)];
      add(h, c([YELLOW, RED, BLUE, PAPER][k]), pg(h, [q[0][0], q[0][1], q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]]));
    }); });
    drum(g, c(DEEP), 18, 18, -76, 5);
    for (i = 0; i <= 6; i++) { var a = Math.PI * i / 6; lamps += el(g, 18 * Math.cos(a), -84 + 18 * K * Math.sin(a), 2.2, 2.6); }
    add(g, c(PAPER), lamps); light(g, dark, lamps);
    dome(g, c(GREEN), 15, 22, -81); add(g, c(YELLOW), el(g, 0, -92, 4.5, 5)); ln(g, [0, -95, 0, -91, 2, -90]);
    ln(g, [0, -103, 0, -124]);
    frames(g, dark, id + 'f', 4, 1.6, function (h, p) { var w = Math.sin(p * 2 * Math.PI) * 2;
      [BLUE, PAPER, RED].forEach(function (col, k) { add(h, c(col), pg(h, [k * 6, -124 + k * w * 0.4, (k + 1) * 6, -124 + (k + 1) * w * 0.4, (k + 1) * 6, -114 + (k + 1) * w * 0.4, k * 6, -114 + k * w * 0.4])); }); });
  }

  // 19 · land and sky, kin and hall, be- and for- verbs, character, Old Norse
  function moongate(g, c, dark, id) {
    var STONE = '#B9B4AE', b = [0, 0, 30, 6], i;
    add(g, c('#87598F'), el(g, 0, 2, 40, 14));
    box(g, 0, 0, 30, 6, 92, c(STONE)); top(g, 0, 0, 30, 6, 92, c('#CFCAC2'));
    var hole = [], ring = []; for (i = 0; i < 28; i++) { var t = i * Math.PI * 2 / 28, q = onLeft(b, 30 + 21 * Math.cos(t), 46 + 21 * Math.sin(t)), r = onLeft(b, 30 + 26 * Math.cos(t), 46 + 26 * Math.sin(t)); hole.push(q[0], q[1]); ring.push(r[0], r[1]); }
    add(g, c('#CFCAC2'), pg(g, ring)); add(g, 'k', pg(g, hole)); light(g, dark, pg(g, hole));
    frames(g, dark, id + 's', 8, 2.4, function (h, p) {
      for (var k = 0; k < 3; k++) { var pts = []; for (var j = 0; j <= 10; j++) { var t = p * Math.PI * 2 / 3 + k * Math.PI * 2 / 3 + j * 0.42, rr = 2 + j * 1.8, q = onLeft(b, 30 + rr * Math.cos(t), 46 + rr * Math.sin(t)); pts.push(q[0], q[1]); }
        raw(h, '<path d="' + pl(h, pts) + '" stroke="' + INK + '" stroke-width="4.4" fill="none"/><path d="' + pl(h, pts) + '" stroke="' + ['#B48CFF', '#7AF0D0', '#FFD6F5'][k] + '" stroke-width="2.4" fill="none"/>'); }
    });
    add(g, c(TREE), el(g, -16, -88, 7, 5) + el(g, -24, -80, 5, 6) + el(g, 18, -96, 6, 4));
    var m = onLeft(b, 30, 92); add(g, c(PAPER), 'M' + X(g, m[0] - 4) + ' ' + Y(g, m[1] - 2) + 'A' + n1(12 * g.s) + ' ' + n1(12 * g.s) + ' 0 1 0 ' + X(g, m[0] + 10) + ' ' + Y(g, m[1] - 18) + 'A' + n1(9 * g.s) + ' ' + n1(9 * g.s) + ' 0 1 1 ' + X(g, m[0] - 4) + ' ' + Y(g, m[1] - 2) + 'z');
    flicker(g, dark, id + 'm', 1.8, 4, function (h, k) { star(h, c('#FFF27A'), [-34, 30, -20, 26][k], [-60, -40, -110, -112][k], 3.5, 1.2, 4); });
  }

  // 20 · Latin animals, myths, more myths, fiction, German culture
  function worldtree(g, c, dark, id) {
    var BARK = '#7A4E2D', LEAF = '#3D9A50', DEEPL = '#2F7D3F';
    add(g, c(BARK), pg(g, [-28, 6, -16, 0, -10, -40, -12, -72, -34, -96, -28, -100, -8, -82, 0, -104, 8, -84, 30, -98, 34, -92, 12, -72, 10, -40, 16, 0, 30, 8, 8, 4, 0, 10, -8, 4]));
    var door = 'M' + X(g, -5) + ' ' + Y(g, -2) + 'L' + X(g, -5) + ' ' + Y(g, -14) + 'A' + n1(5 * g.s) + ' ' + n1(5 * g.s) + ' 0 0 1 ' + X(g, 5) + ' ' + Y(g, -14) + 'L' + X(g, 5) + ' ' + Y(g, -2) + 'z';
    add(g, 'k', door); light(g, dark, door);
    add(g, c(DEEPL), el(g, -30, -110, 22, 16) + el(g, 30, -108, 22, 16) + el(g, 0, -132, 26, 18));
    add(g, c(LEAF), el(g, -18, -122, 20, 15) + el(g, 18, -124, 20, 15) + el(g, 0, -112, 18, 12) + el(g, -40, -100, 12, 9) + el(g, 42, -98, 12, 9));
    box(g, 16, -88, 9, 8, 12, c(DIRT)); wl(g, [16, -88, 9, 8], 0.5, 3, 4, 5, !dark); wr(g, [16, -88, 9, 8], 0.5, 3, 4, 5, !dark); hip(g, 16, -88, 9, 8, 12, 8, c(RED), 2);
    add(g, c('#8A6248'), el(g, -26, -102, 4.5, 6)); var eyes = el(g, -27.8, -105, 1.5, 1.5) + el(g, -24.2, -105, 1.5, 1.5); add(g, c(YELLOW), eyes); light(g, dark, eyes);
    flicker(g, dark, id + 'b', 2.2, 7, function (h, k) { var x = [-46, -20, 8, 34, 50, -36, 22][k], y = [-84, -140, -150, -138, -112, -128, -96][k]; raw(h, '<circle cx="' + X(h, x) + '" cy="' + Y(h, y) + '" r="4" fill="#FFF27A" fill-opacity=".35" stroke="none"/><circle cx="' + X(h, x) + '" cy="' + Y(h, y) + '" r="1.8" fill="#FFF27A" stroke="none"/>'); });
  }

  var E = [
    ['The Whirligig', 'It turns, flings its hanging chairs wide and takes the whole flock for a ride', whirligig, AT_R],
    ['The Great Steelyard', 'Whatever the wharf takes in, holds or sells is weighed on its beam', steelyard, AT_L],
    ['The Stentorphone', 'One horn that speaks, calls and asks loud enough for the whole gorge', stentor, AT_L],
    ['The Fountain of Four Falls', 'It fills, falls, washes and runs over, then flows round again', fountain, AT_R],
    ['The Brazen Engine', 'It makes, twists and forms with gears and fire', engine, AT_R],
    ['The Far Pharos', 'It shows the cape what the night would hide', pharos, AT_R],
    ['The Wayfarer’s Spire', 'Every road walks past it, and its vane says whither', compass, AT_L],
    ['The Tower of Tomes', 'Every word written, named and kept in time, one book on another', books, AT_L],
    ['The Wanhope Lantern', 'It hangs over the mere and lights the way through harm and despair', lantern, AT_R],
    ['The Laughing and Weeping Masks', 'Every feeling the stage can show, swinging over the curtain', masks, AT_L],
    ['The Tower of the Many', 'The people of the city, standing on each other’s shoulders', tower, AT_R],
    ['The Halo Spire', 'A spire for all the gods and saints, crowned with light', shrine, [-0.9, 0]],
    ['The Berserk Beacon', 'Horned, flaming and flying the colours of the fight', beacon, AT_R],
    ['The Apogee Glass', 'From the highest point, it looks for what is true', telescope, AT_R],
    ['The Bon Vivant Cake', 'Born, loved and well fed: every pleasure in four tiers', cake, AT_L],
    ['The Crowned Keep', 'Whoever holds the head of the hold wears its crown', keep, AT_R],
    ['The Sky Carpet Minaret', 'Far lands circle it on a flying carpet', minaret, AT_L],
    ['The Grand Affiche', 'The boulevard’s art, people and manners, turning on one column', column, AT_L],
    ['The Moon Gate', 'An old stone door to somewhere otherworldly', moongate, AT_R],
    ['The Elder Tree', 'Every beast, myth and story lives somewhere in its branches', worldtree, AT_R]
  ];
  KIT.epic = { dimHex: dimHex, colour: colour, part: part, anim: anim, frames: frames, flicker: flicker, bob: bob, drift: drift, sway: sway, raw: raw, light: light, disc: disc, drum: drum, slab: slab, dome: dome, star: star, flame: flame, folk: folk, onLeft: onLeft, onRight: onRight, rot: rot, spin: spin, AT_R: AT_R, AT_L: AT_L };
  return E.map(function (e, a) { return { name: e[0], line: e[1], at: e[3], draw: function (g, dark) { e[2](g, colour(dark), dark, 'ep' + a); } }; });
})();
