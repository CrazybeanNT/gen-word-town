// --- Word Town buildings: one per word family (data/groups.json id), each shaped by what its root means.
// BUILD[id](g, T, R, lit): T = 1 hut (levels 1-4), 2 house (5-9), 3 grand (10-14), 4 landmark (15-20); R = the area's roof colour.
// Units are the kit's: a plot is a diamond of half-size 24, so au + av <= 46 keeps a building on its plot.
var BUILD = {}, BNAME = {};
(function () {
  function def(id, name, fn) { BUILD[id] = fn; BNAME[id] = name; }
  function lift(g, dy, dx) { g.oy += dy * g.s; g.ox += (dx || 0) * g.s; }
  function at(g, x, y, s, fn) { var o = [g.ox, g.oy, g.s]; lift(g, y, x); g.s *= s; fn(g); g.ox = o[0]; g.oy = o[1]; g.s = o[2]; }
  function plinth(g, a, h, col) { col = col || DIRT; box(g, 0, 0, a, a, h, col); top(g, 0, 0, a, a, h, col); lift(g, -h); }
  // a path from a flat list: letters pass through, numbers come in x, y pairs of local units
  function P(g, a) { var s = '', i = 0, c; while (i < a.length) { c = a[i++]; s += typeof c === 'string' ? c : X(g, c) + ' ' + Y(g, a[i++]) + ' '; } return s; }
  function dome(g, cx, cy, r, z, col) { add(g, col, 'M' + X(g, cx - r) + ' ' + Y(g, cy - z) + 'A' + n1(r * g.s) + ' ' + n1(r * g.s) + ' 0 0 1 ' + X(g, cx + r) + ' ' + Y(g, cy - z) + arcTo(g, r, 1, cx - r, cy - z) + 'z'); }
  function disc(g, col, x, y, r) { add(g, col, el(g, x, y, r, r)); }
  function ring(g, cx, cy, r) { return 'M' + X(g, cx - r) + ' ' + Y(g, cy) + arcTo(g, r, 0, cx + r, cy); } // front half of a ground circle
  function half(g, x, y, rx, ry, up) { return 'M' + X(g, x - rx) + ' ' + Y(g, y) + 'A' + n1(rx * g.s) + ' ' + n1(ry * g.s) + ' 0 0 ' + (up ? 1 : 0) + ' ' + X(g, x + rx) + ' ' + Y(g, y) + 'z'; }
  function door(g, b, t) { wl(g, b, t == null ? 0.72 : t, 0, 7, 11); }
  // roof: 'h' hip, 'g' gable, 'm' mansard, or a colour for a flat top
  function cab(g, x, y, au, av, h, R, lit, roof, rh) {
    var b = [x, y, au, av]; box(g, x, y, au, av, h, PAPER); door(g, b); if (h > 13) wr(g, b, 0.5, h * 0.42, 5, 7, lit);
    rh = rh || 8 + au * 0.35; roof = roof || 'h';
    if (roof === 'h') hip(g, x, y, au, av, h, rh, R, 2); else if (roof === 'g') gable(g, x, y, au, av, h, rh, R, PAPER, 2);
    else if (roof === 'm') mansard(g, x, y, au, av, h, rh, R, 2); else top(g, x, y, au, av, h, roof);
    return b;
  }
  // quads on a box's left wall (d along it from the left corner) and right wall (d from the front corner)
  function lq(g, c, d0, d1, z0, z1) { return pg(g, [c.Lx + d0, c.Ly + d0 * K - z0, c.Lx + d1, c.Ly + d1 * K - z0, c.Lx + d1, c.Ly + d1 * K - z1, c.Lx + d0, c.Ly + d0 * K - z1]); }
  function rq(g, c, d0, d1, z0, z1) { return pg(g, [c.Fx + d0, c.Fy - d0 * K - z0, c.Fx + d1, c.Fy - d1 * K - z0, c.Fx + d1, c.Fy - d1 * K - z1, c.Fx + d0, c.Fy - d0 * K - z1]); }
  function archL(g, c, d0, d1, h, col) {
    var m = (d0 + d1) / 2;
    add(g, col || 'k', P(g, ['M', c.Lx + d0, c.Ly + d0 * K, 'L', c.Lx + d0, c.Ly + d0 * K - h, 'Q', c.Lx + m, c.Ly + m * K - h - (d1 - d0) * 0.9, c.Lx + d1, c.Ly + d1 * K - h, 'L', c.Lx + d1, c.Ly + d1 * K, 'z']));
  }
  function teeth(g, cx, cy, au, av, h, col) {
    var c = cor(cx, cy, au, av);
    function f(x0, y0, dy, len) {
      var n = Math.max(3, Math.round(len / 4)) | 1, a = [x0 + len, y0 + dy * len - h, x0, y0 - h], i;
      for (i = 0; i < n; i++) { var z = i % 2 ? 1.5 : 5, t0 = i / n * len, t1 = (i + 1) / n * len; a.push(x0 + t0, y0 + dy * t0 - h - z, x0 + t1, y0 + dy * t1 - h - z); }
      return pg(g, a);
    }
    var r = f(c.Fx, c.Fy, -K, 2 * av); add(g, col, f(c.Lx, c.Ly, K, 2 * au) + r); add(g, 'sh', r);
  }
  function cwin(g, cx, cy, r, z, n, w, h, lit) {
    var d = '', i; for (i = 0; i < n; i++) {
      var t = Math.PI * (0.18 + 0.64 * (i + 0.5) / n), x = cx + r * Math.cos(t), y = cy + r * K * Math.sin(t) - z, q = w * Math.sin(t) / 2;
      d += pg(g, [x - q, y, x + q, y, x + q, y - h, x - q, y - h]);
    }
    add(g, 'k', d); if (lit) g.lit += d;
  }
  function lcyl(g, cx, cy, r, h, lean, col) {
    add(g, col, 'M' + X(g, cx - r) + ' ' + Y(g, cy) + 'L' + X(g, cx - r + lean) + ' ' + Y(g, cy - h) + arcTo(g, r, 1, cx + r + lean, cy - h) + 'L' + X(g, cx + r) + ' ' + Y(g, cy) + arcTo(g, r, 1, cx - r, cy) + 'z');
    add(g, 'sh', 'M' + X(g, cx + lean + 1) + ' ' + Y(g, cy - h + r * K) + 'L' + X(g, cx + r + lean) + ' ' + Y(g, cy - h) + 'L' + X(g, cx + r) + ' ' + Y(g, cy) + arcTo(g, r, 1, cx + 1, cy + r * K) + 'z');
    add(g, col, el(g, cx + lean, cy - h, r, r * K));
  }
  function star(g, col, x, y, r0, r1, n, a0) { var a = [], i; for (i = 0; i < 2 * n; i++) { var r = i % 2 ? r1 : r0, t = (a0 || -Math.PI / 2) + i * Math.PI / n; a.push(x + r * Math.cos(t), y + r * Math.sin(t)); } add(g, col, pg(g, a)); }
  function tr(g, x, y, s, pine) { at(g, x, y, s, function (g) { tree(g, pine); }); }
  function smoke(g, x, y) { add(g, PAPER, el(g, x, y, 4, 4) + el(g, x + 5, y - 8, 5, 5)); }
  function crowd(g, pts, col) { var b = '', h = '', i; for (i = 0; i < pts.length; i += 2) { b += el(g, pts[i], pts[i + 1] - 5, 3.5, 5); h += el(g, pts[i], pts[i + 1] - 12.5, 3.2, 3.2); } add(g, col, b); add(g, PAPER, h); }
  function flame(g, x, y, s) {
    add(g, RED, P(g, ['M', x - 5 * s, y, 'Q', x - 7 * s, y - 8 * s, x, y - 17 * s, 'Q', x + 7 * s, y - 8 * s, x + 5 * s, y, 'z']));
    add(g, YELLOW, P(g, ['M', x - 2.5 * s, y, 'Q', x - 3.5 * s, y - 5 * s, x, y - 10 * s, 'Q', x + 3.5 * s, y - 5 * s, x + 2.5 * s, y, 'z']));
  }
  function lantern(g, x, y, lit) { ln(g, [x, y, x, y + 5]); var d = pg(g, [x - 2.5, y + 5, x + 2.5, y + 5, x + 2, y + 11, x - 2, y + 11]); add(g, YELLOW, d); if (lit) g.lit += d; }
  function pflag(g, x, y, h, col) { ln(g, [x, y, x, y - h]); add(g, col, pg(g, [x, y - h, x + 11, y - h + 3.5, x, y - h + 7])); }
  function sp(name, sc, cap, extra) { return function (g, T, R, lit) { if (T > 3) plinth(g, 22, 5); g.s *= sc[T - 1]; SPECIAL[name](g, Math.min(T, cap), R, lit); if (T > 3) extra(g, R, lit); }; }

  def('loqui', 'radio mast', sp('radio', [0.82, 0.92, 1, 1.02], 4, function (g) {
    ln(g, [18, -18, 18, -27]); add(g, PAPER, el(g, 18, -28, 7, 3)); ln(g, [18, -28, 23, -35]); disc(g, RED, 23, -35, 1.5);
  }));
  def('benemale', 'wishing well', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    if (T > 1) { cab(g, -8, -12, 7 + 3 * T, 9, 8 + 7 * T, R, lit, 'g', 8 + 2 * T); if (T > 2) chimney(g, -18, -18, 16 + 7 * T, 10); }
    var r = 5 + 2 * T, x = 10, y = 12, t = y - 7, p = 10 + 5 * T;
    cyl(g, x, y, r, r, 7, PAPER); add(g, WATER, el(g, x, t, r - 2, (r - 2) * K));
    ln(g, [x - r + 1, t, x - r + 1, t - p]); ln(g, [x + r - 1, t, x + r - 1, t - p]); ln(g, [x - r - 1, t - p + 4, x + r + 1, t - p + 4]); ln(g, [x, t - p + 4, x, t - 5]);
    add(g, YELLOW, pg(g, [x - 2.5, t - 5, x + 2.5, t - 5, x + 2, t, x - 2, t]));
    if (T > 3) dome(g, x, t, r + 3, p, R); else add(g, R, pg(g, [x - r - 4, t - p + 2, x, t - p - 6 - T, x + r + 4, t - p + 2]));
    if (T > 2) add(g, YELLOW, el(g, x - r - 7, y + 6, 2.2, 2.2) + el(g, x + r + 5, y + 4, 2.2, 2.2) + el(g, x - 2, y + r * K + 5, 2.2, 2.2));
  });
  def('vert', 'windmill', sp('windmill', [0.78, 0.9, 1, 1.04], 4, function (g, R, lit) {
    cab(g, 26, 10, 8, 7, 11, R, lit); add(g, YELLOW, el(g, -26, 14, 6, 3.5) + el(g, -19, 18, 5, 3));
  }));
  def('fid', 'trust bank', function (g, T, R, lit) {
    var a = 9 + 3 * T, v = a - 3, h = 12 + 6 * T, b = [0, 0, a, v], vx = -v, vy = K * v - h * 0.42, r = 4 + T, i;
    if (T > 3) plinth(g, 22, 5);
    if (T > 2) { // the coin stack
      var q = T > 3 ? 62 : 46, d = ''; cyl(g, 15, -14, 7, 7, q, YELLOW);
      for (i = 6; i < q; i += 6) d += ring(g, 15, -14 - i, 7); add(g, 'ln', d); add(g, YELLOW, el(g, 15, -14 - q, 7, 7 * K));
    }
    box(g, 0, 0, a, v, h, PAPER);
    add(g, YELLOW, el(g, vx, vy, r, r + 1)); ln(g, [vx - r + 1, vy, vx + r - 1, vy]); ln(g, [vx, vy - r, vx, vy + r]); disc(g, 'k', vx, vy, 1.4);
    wr(g, b, 0.5, 0, 7, 11); if (T > 1) { wr(g, b, 0.16, h * 0.5, 5, 7, lit); wr(g, b, 0.84, h * 0.5, 5, 7, lit); }
    hip(g, 0, 0, a, v, h, 5 + T, R, 2);
  });
  function balloon(g, x, y, r, col) {
    add(g, col, P(g, ['M', x - r, y, 'Q', x - r, y - r * 1.3, x, y - r * 1.3, 'Q', x + r, y - r * 1.3, x + r, y, 'Q', x + r * 0.8, y + r * 0.6, x + r * 0.3, y + r, 'L', x - r * 0.3, y + r, 'Q', x - r * 0.8, y + r * 0.6, x - r, y, 'z']));
    add(g, 'ln', P(g, ['M', x, y - r * 1.3, 'L', x, y + r, 'M', x - r * 0.55, y - r * 1.1, 'Q', x - r * 0.65, y + r * 0.3, x - r * 0.3, y + r, 'M', x + r * 0.55, y - r * 1.1, 'Q', x + r * 0.65, y + r * 0.3, x + r * 0.3, y + r,
      'M', x - r * 0.3, y + r, 'L', x - r * 0.25, y + r * 1.4, 'M', x + r * 0.3, y + r, 'L', x + r * 0.25, y + r * 1.4]));
    add(g, DIRT, pg(g, [x - r * 0.3, y + r * 1.4, x + r * 0.3, y + r * 1.4, x + r * 0.25, y + r * 1.4 + 5, x - r * 0.25, y + r * 1.4 + 5]));
  }
  def('anim', 'balloon yard', function (g, T, R, lit) {
    var r = [7, 9, 11, 13][T - 1], y = [-24, -38, -50, -64][T - 1], x = T > 3 ? 10 : 4;
    if (T > 3) plinth(g, 22, 4);
    add(g, DIRT, el(g, 4, 8, 13, 6));
    if (T > 1) cab(g, -18, -6, 7 + T, 7 + T, 10 + 3 * T, R, lit, 'g');
    if (T > 3) { ln(g, [-30, 6, -24, -40]); balloon(g, -24, -56, 8, RED); }
    ln(g, [2, 8, x - 1, y + r * 1.4 + 5]); if (T > 2) ln(g, [12, 7, x + 1, y + r * 1.4 + 5]);
    balloon(g, x, y, r, YELLOW);
  });
  def('sequi', 'rail yard', function (g, T, R, lit) {
    var n = T - 1, v = 5, i, d = '', u0 = -(n + 1) * 9 - 3, u1 = (n + 1) * 9 + 3;
    if (T > 3) plinth(g, 22, 3);
    if (T > 2) { var sb = cab(g, 16, -9, 14, 6, 13 + 2 * T, R, lit); if (T > 3) { box(g, 16, -9 - 13 - 2 * T - 6, 3.5, 3.5, 7, PAPER); add(g, PAPER, el(g, 16 + 3.5, -9 + 3.5 * K - 33 - 8, 2.5, 2.8)); hip(g, 16, -9 - 13 - 2 * T - 6, 3.5, 3.5, 7, 6, R, 1); } }
    for (var u = u0; u <= u1; u += 5) d += pl(g, [u - 1, K * (u + 1), u - 9, K * (u + 9)]);
    d += pl(g, [u0 - 2, K * (u0 + 2), u1 - 2, K * (u1 + 2)]) + pl(g, [u0 - 8, K * (u0 + 8), u1 - 8, K * (u1 + 8)]); add(g, 'ln', d);
    for (i = 0; i <= n; i++) {
      var uu = (i - n / 2) * 18, cx = uu - v, cy = K * (uu + v) - 2, c = cor(cx, cy, 8, 5), b = [cx, cy, 8, 5];
      var wheels = el(g, c.Lx + 4, c.Ly + 4 * K, 2.2, 2.2) + el(g, c.Lx + 12, c.Ly + 12 * K, 2.2, 2.2);
      if (i < n) { box(g, cx, cy, 8, 5, 10, YELLOW); wl(g, b, 0.3, 4, 4, 4, lit); wl(g, b, 0.7, 4, 4, 4, lit); add(g, 'k', wheels); top(g, cx, cy, 8.5, 5.5, 10, R); }
      else {
        box(g, cx, cy, 8, 5, 8, BLUE); top(g, cx, cy, 8, 5, 8, BLUE); add(g, 'k', wheels);
        box(g, cx - 4, cy - 4 * K - 8, 4, 5, 8, BLUE); top(g, cx - 4, cy - 4 * K - 8, 4.5, 5.5, 8, R);
        cyl(g, cx + 5, cy + 5 * K - 8, 2.2, 2.8, 8, MUTED); smoke(g, cx + 8, cy - 26);
      }
    }
  });
  function scroll(g, x, y, w, h) { // an unrolled scroll hanging with its top roller at (x, y)
    add(g, PAPER, pg(g, [x - w / 2, y, x + w / 2, y, x + w / 2, y + h, x - w / 2, y + h]));
    add(g, YELLOW, pg(g, [x - w / 2 - 2.5, y - 2, x + w / 2 + 2.5, y - 2, x + w / 2 + 2.5, y + 2, x - w / 2 - 2.5, y + 2]) + pg(g, [x - w / 2 - 2.5, y + h - 2, x + w / 2 + 2.5, y + h - 2, x + w / 2 + 2.5, y + h + 2, x - w / 2 - 2.5, y + h + 2]));
    var d = '', i; for (i = 1; i < 5; i++) d += pl(g, [x - w / 2 + 3, y + i * h / 5, x + w / 2 - 3 - (i % 2) * 3, y + i * h / 5]); add(g, 'ln', d);
  }
  def('dic', 'proclamation tower', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 9, 7, 7, DIRT); top(g, 0, 4, 9, 7, 7, DIRT); at(g, -2, -2, 1, function (g) { person(g, RED); }); scroll(g, 9, -20, 8, 11); return; }
    var a = [0, 9, 11, 12][T - 1], v = [0, 8, 9, 10][T - 1], h = [0, 26, 38, 50][T - 1], b = [0, 0, a, v];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) cab(g, 16, -8, 9, 9, 14, R, lit, 'g');
    box(g, 0, 0, a, v, h, PAPER); door(g, b, 0.8); wr(g, b, 0.5, h * 0.55, 5, 7, lit);
    hip(g, 0, 0, a, v, h, 12, R, 2);
    box(g, -v - 2, K * v - h * 0.72, 6, 3, 2, DIRT); at(g, -v - 2, K * v - h * 0.72 - 2, 0.8, function (g) { person(g, RED); });
    scroll(g, -v - 13, K * v - h * 0.8, 10 + T * 2, h * 0.6);
    if (T > 3) scroll(g, 15 + 4, -h * 0.3 + 4, 9, 18);
  });
  def('ambul', 'triumphal arch', function (g, T, R, lit) {
    var au = [10, 14, 17, 19][T - 1], av = [4, 5, 6, 7][T - 1], h = [16, 22, 28, 34][T - 1], c = cor(0, 0, au, av);
    if (T > 3) { plinth(g, 22, 4); tr(g, -34, -8, 0.8, true); tr(g, 30, -14, 0.8, true); }
    top(g, 0, 0, 5, 28, 0, DIRT);
    box(g, 0, 0, au, av, h, PAPER);
    archL(g, c, au - au * 0.32, au + au * 0.32, h * 0.52);
    if (T > 2) { archL(g, c, au * 0.18, au * 0.48, h * 0.32); archL(g, c, au * 1.52, au * 1.82, h * 0.32); }
    if (T > 2) { box(g, 0, -h, au - 1, av - 1, 8, PAPER); top(g, 0, -h, au - 1, av - 1, 8, R); var c2 = cor(0, -h, au - 1, av - 1); ln(g, [c2.Lx + au * 0.5, c2.Ly + au * 0.5 * K - 4, c2.Lx + au * 1.5, c2.Ly + au * 1.5 * K - 4]); }
    else top(g, 0, 0, au, av, h, R);
    if (T > 3) { add(g, YELLOW, pg(g, [-9, -h - 10, 9, -h - 10 + 18 * K * 0.3, 9, -h - 16, -9, -h - 18])); at(g, 0, -h - 15, 1.1, function (g) { person(g, YELLOW); }); }
    if (T > 1) at(g, -20, 13, 1, function (g) { person(g, BLUE); });
  });
  function saw(g, x, y, r) { star(g, PAPER, x, y, r, r * 0.84, 14); disc(g, 'k', x, y, r * 0.2); }
  function logs(g, x, y, n) { var d = '', e = ''; [[0, 0], [7, 0], [3.5, -6], [14, 0], [10.5, -6], [7, -12]].slice(0, n).forEach(function (p) { d += el(g, x + p[0], y + p[1], 3.5, 3.5); e += el(g, x + p[0], y + p[1], 1.3, 1.3); }); add(g, DIRT, d); add(g, 'ln', e); }
  function axe(g, x, y) { cyl(g, x, y, 5, 5, 5, DIRT); add(g, PAPER, el(g, x, y - 5, 5, 5 * K)); ln(g, [x - 1, y - 6, x + 6, y - 17]); add(g, MUTED, pg(g, [x + 3, y - 18, x + 9, y - 16, x + 8, y - 12, x + 4, y - 14])); }
  def('caed', 'sawmill', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    if (T === 2) cab(g, -6, -10, 12, 9, 14, R, lit, 'g');
    if (T > 2) { var au = T > 3 ? 19 : 17, h = T > 3 ? 22 : 18, b = [-4, -8, au, 11]; box(g, -4, -8, au, 11, h, PAPER); door(g, b, 0.3); wl(g, b, 0.7, h * 0.4, 6, 6, lit); gable(g, -4, -8, au, 11, h, 13, R, PAPER, 2); }
    if (T > 3) tr(g, 32, -16, 0.9, true);
    logs(g, [-18, -26, -32, -34][T - 1], [6, 10, 12, 14][T - 1], [3, 3, 6, 6][T - 1]);
    if (T > 2) saw(g, T > 3 ? 20 : 17, T > 3 ? -2 : 0, T > 3 ? 14 : 11);
    axe(g, [2, 14, 2, 6][T - 1], [4, 10, 18, 20][T - 1]);
  });
  function catapult(g) { // arm cocked back to the left
    box(g, 0, 0, 13, 6, 4, DIRT); top(g, 0, 0, 13, 6, 4, DIRT);
    var c = cor(0, 0, 13, 6); add(g, PAPER, el(g, c.Lx + 5, c.Ly + 5 * K, 3.5, 3.5) + el(g, c.Lx + 21, c.Ly + 21 * K, 3.5, 3.5));
    ln(g, [-7, -3, -1, -22, 5, 1]); ln(g, [-5, -20, 4, -20]);
    add(g, DIRT, pg(g, [6, -3, 9, -5, -15, -27, -18, -25]));
    add(g, MUTED, P(g, ['M', -24, -27, 'Q', -20, -20, -14, -27, 'z'])); disc(g, PAPER, -19, -29, 3);
  }
  function stones(g, x, y) { add(g, PAPER, el(g, x, y, 3, 3) + el(g, x + 6, y + 1, 3, 3) + el(g, x + 3, y - 4, 3, 3)); }
  def('jac', 'catapult yard', function (g, T, R, lit) {
    var s = [0.7, 0.9, 1.1, 1.35][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 1) cab(g, 18, -12, 8 + T, 8, 11 + 2 * T, R, lit);
    if (T > 3) { ln(g, [-32, -4, -32, -26]); add(g, YELLOW, el(g, -32, -32, 7, 8)); add(g, RED, el(g, -32, -32, 4, 4.5)); disc(g, 'k', -32, -32, 1.5); }
    at(g, -2, 6, s, catapult);
    stones(g, 18, 14);
    if (T > 2) { disc(g, PAPER, 26, -58 - 6 * T, 3.5); ln(g, [12, -50 - 6 * T, 20, -55 - 6 * T]); ln(g, [10, -44 - 6 * T, 19, -51 - 6 * T]); }
  });
  def('pend', 'rope bridge', function (g, T, R, lit) {
    var h = [16, 20, 30, 40][T - 1], a = [2, 5, 6, 7][T - 1], x0 = -22, y0 = -10, x1 = 22, y1 = 10;
    if (T > 3) plinth(g, 22, 4);
    function tower(x, y) { if (T === 1) { box(g, x, y, a, a, h, DIRT); return; } var b = [x, y, a, a]; box(g, x, y, a, a, h, PAPER); door(g, b, 0.5); if (T > 2) hip(g, x, y, a, a, h + 6, 9, R, 2); else top(g, x, y, a, a, h, DIRT); }
    tower(x0, y0);
    if (T > 2) { var c0 = cor(x0, y0, a, a); ln(g, [c0.Lx, c0.Ly - h, c0.Lx, c0.Ly - h - 6]); ln(g, [c0.Rx, c0.Ry - h, c0.Rx, c0.Ry - h - 6]); }
    var p0 = [x0 + a, y0 - h + a * K], p1 = [x1 - a, y1 - h - a * K], cc = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 16], i;
    function q(t, dz) { var u = 1 - t; return [u * u * p0[0] + 2 * t * u * cc[0] + t * t * p1[0], u * u * p0[1] + 2 * t * u * cc[1] + t * t * p1[1] - (dz || 0)]; }
    add(g, DIRT, P(g, ['M', p0[0], p0[1], 'Q', cc[0], cc[1], p1[0], p1[1], 'L', p1[0], p1[1] + 3, 'Q', cc[0], cc[1] + 3, p0[0], p0[1] + 3, 'z']));
    var d = P(g, ['M', p0[0], p0[1] - 8, 'Q', cc[0], cc[1] - 8, p1[0], p1[1] - 8]);
    for (i = 1; i < 6; i++) { var m = q(i / 6); d += pl(g, [m[0], m[1], m[0], m[1] - 8]); } add(g, 'ln', d);
    var L = T === 1 ? [0.5] : T === 2 ? [0.5] : T === 3 ? [0.3, 0.7] : [0.2, 0.8];
    L.forEach(function (t) { var m = q(t); lantern(g, m[0], m[1] + 3, lit); });
    if (T > 3) { var m = q(0.5); ln(g, [m[0], m[1] + 3, m[0], m[1] + 14]); box(g, m[0], m[1] + 22, 4, 4, 6, DIRT); top(g, m[0], m[1] + 22, 4, 4, 6, DIRT); }
    tower(x1, y1);
  });
  function lion(g, x, y, s) { star(g, YELLOW, x, y, 6.5 * s, 5 * s, 10); disc(g, PAPER, x, y + 0.5 * s, 3.6 * s); add(g, 'k', el(g, x - 1.4 * s, y - 0.4 * s, 0.7 * s, 0.7 * s) + el(g, x + 1.4 * s, y - 0.4 * s, 0.7 * s, 0.7 * s) + el(g, x, y + 1.6 * s, 1 * s, 0.7 * s)); }
  function cage(g, x, y, a, v, h, R, wheels) {
    var c = cor(x, y, a, v), d = '', i;
    box(g, x, y, a, v, h, DIRT); lion(g, x - v, y + K * v - h * 0.5, h / 13);
    for (i = 1; i < 2 * a / 3.5; i++) d += pl(g, [c.Lx + i * 3.5, c.Ly + i * 3.5 * K, c.Lx + i * 3.5, c.Ly + i * 3.5 * K - h]);
    for (i = 1; i < 2 * v / 3.5; i++) d += pl(g, [c.Fx + i * 3.5, c.Fy - i * 3.5 * K, c.Fx + i * 3.5, c.Fy - i * 3.5 * K - h]);
    add(g, 'ln', d); top(g, x, y, a + 1, v + 1, h, R);
    if (wheels) add(g, PAPER, el(g, c.Lx + 4, c.Ly + 4 * K + 1, 3.5, 3.5) + el(g, c.Fx - 4, c.Fy - 4 * K + 1, 3.5, 3.5));
  }
  function aviary(g, x, y, r, h) {
    var d = '', i; cyl(g, x, y, r, r, h, PAPER);
    add(g, RED, el(g, x - r * 0.3, y - h * 0.55, 2.4, 1.8)); add(g, BLUE, el(g, x + r * 0.35, y - h * 0.35, 2.4, 1.8));
    for (i = -r + 3; i < r - 1; i += 4) { var yy = y + K * Math.sqrt(r * r - i * i); d += pl(g, [x + i, yy, x + i, yy - h]); }
    d += P(g, ['M', x - r * 0.5, y - h - 1, 'Q', x - r * 0.4, y - h - r * 0.8, x, y - h - r * 0.98, 'M', x + r * 0.5, y - h - 1, 'Q', x + r * 0.4, y - h - r * 0.8, x, y - h - r * 0.98]);
    add(g, 'ln', d); dome(g, x, y, r, h, 'sh'); disc(g, YELLOW, x, y - h - r - 1.5, 2.2);
  }
  def('bestiary', 'menagerie', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    if (T === 2) cab(g, 14, -12, 9, 8, 13, R, lit);
    if (T > 2) aviary(g, 12, -10, T > 3 ? 14 : 11, T > 3 ? 26 : 18);
    if (T > 3) cage(g, 22, 14, 7, 5, 11, R);
    cage(g, [0, -8, -14, -16][T - 1], [4, 6, 8, 10][T - 1], [10, 11, 12, 13][T - 1], 6, [12, 13, 14, 15][T - 1], R, T < 3);
  });
  function sheep(g, pts) { var b = '', h = '', i; for (i = 0; i < pts.length; i += 2) { b += el(g, pts[i], pts[i + 1] - 4, 5, 3.8); h += el(g, pts[i] + 4.5, pts[i + 1] - 5, 2, 2); } add(g, PAPER, b); add(g, 'k', h); }
  def('grex', 'sheep barn', function (g, T, R, lit) {
    var au = [7, 12, 15, 17][T - 1], av = [6, 9, 11, 12][T - 1], h = [8, 12, 15, 18][T - 1], x = -8, y = -10, c = cor(x, y, au, av), d = '';
    box(g, x, y, au, av, h, RED);
    add(g, PAPER, rq(g, c, av - 4 - T, av + 4 + T, 0, h * 0.75)); ln(g, [c.Fx + av - 4 - T, c.Fy - (av - 4 - T) * K, c.Fx + av + 4 + T, c.Fy - (av + 4 + T) * K - h * 0.75]); ln(g, [c.Fx + av - 4 - T, c.Fy - (av - 4 - T) * K - h * 0.75, c.Fx + av + 4 + T, c.Fy - (av + 4 + T) * K]);
    if (T === 1) top(g, x, y, au + 1, av + 1, h, R); else gable(g, x, y, au, av, h, 8 + 2 * T, R, RED, 2);
    if (T > 2) add(g, 'k', rq(g, c, av - 2, av + 2, h + 2, h + 6));
    if (T > 3) { box(g, x, y - h - 18, 3, 3, 6, PAPER); hip(g, x, y - h - 18, 3, 3, 6, 6, R, 1); ln(g, [x, y - h - 30, x, y - h - 38]); add(g, RED, pg(g, [x - 5, y - h - 36, x + 5, y - h - 36, x + 3, y - h - 34])); }
    if (T > 2) { box(g, 24, -14, 5, 3, 5, YELLOW); top(g, 24, -14, 5, 3, 5, YELLOW); }
    var fx = [[-10, 16, 30, 6], [-14, 20, 38, 2], [-18, 22, 42, 0], [-22, 24, 44, -2]][T - 1];
    for (var i = 0; i <= 4; i++) { var t = i / 4, px = fx[0] + (fx[2] - fx[0]) * t, py = fx[1] + (fx[3] - fx[1]) * t; d += pl(g, [px, py, px, py - 6]); }
    d += pl(g, [fx[0], fx[1] - 4, fx[2], fx[3] - 4]); add(g, 'ln', d);
    sheep(g, [[8, 6, 2, 12], [8, 4, 18, 8, 4, 14], [6, 2, 18, 6, 28, 4, 12, 14], [4, 2, 16, 6, 28, 4, 10, 14, 24, 12]][T - 1]);
  });
  def('pugn', 'arena', function (g, T, R, lit) {
    if (T === 1) {
      box(g, 0, 2, 13, 13, 4, PAPER); top(g, 0, 2, 13, 13, 4, DIRT); var c = cor(0, -2, 13, 13);
      ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - 11]); ln(g, [c.Bx, c.By, c.Bx, c.By - 11]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - 11]);
      ln(g, [c.Lx, c.Ly - 5, c.Bx, c.By - 5, c.Rx, c.Ry - 5]); ln(g, [c.Lx, c.Ly - 10, c.Bx, c.By - 10, c.Rx, c.Ry - 10]);
      crowd(g, [-5, -1], RED); crowd(g, [6, 1], BLUE);
      ln(g, [c.Lx, c.Ly - 5, c.Fx, c.Fy - 5, c.Rx, c.Ry - 5]); ln(g, [c.Lx, c.Ly - 10, c.Fx, c.Fy - 10, c.Rx, c.Ry - 10]); ln(g, [c.Fx, c.Fy, c.Fx, c.Fy - 11]);
      return;
    }
    var r = [0, 19, 25, 32][T - 1], h = [0, 12, 20, 28][T - 1], j;
    if (T > 3) plinth(g, 22, 3);
    cyl(g, 0, 0, r, r, h, PAPER);
    for (j = 0; j < T - 1; j++) cwin(g, 0, 0, r, 2 + j * 9, 8 + 2 * j, 3.2, 6, lit);
    add(g, PAPER, el(g, 0, -h, r, r * K)); add(g, DIRT, el(g, 0, -h + 4, r - 6, (r - 6) * K));
    add(g, 'ln', ring(g, 0, -h + 2, r - 3));
    if (T > 3) { pflag(g, -r + 4, -h - 4, 14, RED); pflag(g, 0, -h - r * K, 14, BLUE); pflag(g, r - 6, -h - 4, 14, RED); }
  });
  def('spec', 'lookout tower', function (g, T, R, lit) {
    var h = [16, 28, 42, 54][T - 1], a = [6, 7, 8, 9][T - 1], c = cor(0, 0, a, a), s = 0.3 + T * 0.35;
    if (T > 3) plinth(g, 20, 4);
    if (T < 3) {
      var u = cor(0, -h, a - 1, a - 1); ln(g, [c.Bx, c.By, u.Bx, u.By]); ln(g, [c.Lx, c.Ly, u.Lx, u.Ly]); ln(g, [c.Rx, c.Ry, u.Rx, u.Ry]); ln(g, [c.Fx, c.Fy, u.Fx, u.Fy]);
      ln(g, [c.Lx, c.Ly, u.Fx, u.Fy]); ln(g, [c.Fx, c.Fy, u.Lx, u.Ly]); ln(g, [c.Fx, c.Fy, u.Rx, u.Ry]); ln(g, [c.Rx, c.Ry, u.Fx, u.Fy]);
    } else { var b0 = [0, 0, a, a]; box(g, 0, 0, a, a, h, PAPER); door(g, b0, 0.5); wl(g, b0, 0.5, h * 0.55, 2.5, 7, lit); wr(g, b0, 0.5, h * 0.4, 2.5, 7, lit); }
    box(g, 0, -h, a + 2, a + 2, 3, DIRT); top(g, 0, -h, a + 2, a + 2, 3, DIRT);
    var b = [0, -h - 3, a, a]; box(g, 0, -h - 3, a, a, 10, PAPER); wl(g, b, 0.5, 3, 6, 5, lit); hip(g, 0, -h - 3, a, a, 10, 9, R, 3);
    if (T > 1) { var x = a + 1, y = -h - 8; add(g, PAPER, pg(g, [x, y - 2, x + 16 * s, y - 6 - 6 * s, x + 17 * s, y - 1 - 6 * s, x, y + 2])); add(g, YELLOW, el(g, x + 16.5 * s, y - 3.5 - 6 * s, 1.2 + s, 2.4 + 1.5 * s)); }
  });
  def('ten', 'stronghold keep', function (g, T, R, lit) {
    var a = [8, 11, 13, 14][T - 1], h = [22, 32, 42, 52][T - 1], b = [0, 0, a, a], c = cor(0, 0, a, a);
    if (T > 3) { add(g, TREE, P(g, ['M', -46, 6, 'Q', -36, -16, 0, -16, 'Q', 36, -16, 46, 6, 'Q', 0, 26, -46, 6, 'z'])); lift(g, -8); }
    box(g, 0, 0, a, a, h, PAPER); top(g, 0, 0, a, a, h, DIRT);
    archL(g, c, a - 3, a + 3, 8); wl(g, b, 0.25, h * 0.6, 2, 6, lit); wl(g, b, 0.75, h * 0.6, 2, 6, lit); wr(g, b, 0.5, h * 0.45, 2, 6, lit);
    teeth(g, 0, 0, a, a, h, PAPER);
    if (T > 3) { var u = cor(0, -h, a, a); [[u.Lx, u.Ly], [u.Fx, u.Fy], [u.Rx, u.Ry]].forEach(function (p) { cyl(g, p[0], p[1] + 2, 3.5, 3.5, 9, PAPER); cone(g, p[0], p[1] + 2, 4.5, 9, 9, R); }); }
    if (T > 2) {
      var v = a + 9, wx = -v, wy = K * v; box(g, wx, wy, 17, 2.5, 13, PAPER); var cw = cor(wx, wy, 17, 2.5); archL(g, cw, 14, 20, 8); teeth(g, wx, wy, 17, 2.5, 13, PAPER);
      var tx = 17 - v, ty = K * (17 + v); box(g, tx, ty, 4, 4, 19, PAPER); teeth(g, tx, ty, 4, 4, 19, PAPER);
    }
  });
  function shroom(g, x, y, r, h, lit, house) {
    cyl(g, x, y, r * 0.42, r * 0.36, h, PAPER);
    if (house) { var w = r * 0.13; add(g, 'k', pg(g, [x - w, y + r * 0.42 * K, x + w, y + r * 0.42 * K, x + w, y + r * 0.42 * K - h * 0.55, x - w, y + r * 0.42 * K - h * 0.55])); if (h > 20) cwin(g, x, y, r * 0.4, h * 0.65, 2, 3, 4, lit); }
    var t = y - h;
    add(g, RED, P(g, ['M', x - r, t + 2, 'Q', x - r, t - r * 0.95, x, t - r * 0.95, 'Q', x + r, t - r * 0.95, x + r, t + 2, 'Q', x, t + 2 + r * 0.4, x - r, t + 2, 'z']));
    add(g, PAPER, el(g, x - r * 0.5, t - r * 0.25, r * 0.17, r * 0.12) + el(g, x + r * 0.15, t - r * 0.55, r * 0.2, r * 0.14) + el(g, x + r * 0.6, t - r * 0.1, r * 0.13, r * 0.1) + el(g, x - r * 0.1, t - r * 0.05, r * 0.12, r * 0.09));
  }
  def('noc', 'toadstool house', function (g, T, R, lit) {
    var r = [12, 16, 19, 23][T - 1], h = [9, 16, 26, 38][T - 1];
    if (T > 3) { shroom(g, -26, -6, 8, 8); }
    shroom(g, 2, 0, r, h, lit, T > 1);
    if (T > 3) { add(g, 'ln', ring(g, 2, -h * 0.5, r * 0.42 + 3)); add(g, MUTED, el(g, -10, -h - r, 1.5, 1.5) + el(g, 16, -h - r - 4, 1.8, 1.8) + el(g, 4, -h - r - 10, 1.4, 1.4)); }
    shroom(g, -16, 12, 6 + T, 4 + T);
    if (T > 1) shroom(g, 20, 14, 5 + T * 0.5, 3 + T);
  });
  function graves(g, pts) { var d = '', i; for (i = 0; i < pts.length; i += 2) { var x = pts[i], y = pts[i + 1]; d += P(g, ['M', x - 3.5, y, 'L', x - 3.5, y - 7, 'Q', x - 3.5, y - 11, x, y - 11, 'Q', x + 3.5, y - 11, x + 3.5, y - 7, 'L', x + 3.5, y, 'z']); } add(g, PAPER, d); }
  def('mors', 'mausoleum', function (g, T, R, lit) {
    var a = [6, 10, 13, 15][T - 1], h = [8, 12, 18, 22][T - 1], b = [0, -4, a, a], c = cor(0, -4, a, a);
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) tr(g, -24, -12, 0.9, true);
    if (T > 3) { box(g, 22, -14, 3, 3, 40, PAPER); hip(g, 22, -14, 3, 3, 40, 6, PAPER, 0); }
    box(g, 0, -4, a, a, h, PAPER); archL(g, c, a - 3, a + 3, h * 0.6);
    if (T < 3) gable(g, 0, -4, a, a, h, 6 + T * 2, MUTED, PAPER, 2);
    else { top(g, 0, -4, a, a, h, DIRT); box(g, 0, -4 - h, a - 3, a - 3, 4, PAPER); top(g, 0, -4 - h, a - 3, a - 3, 4, DIRT); box(g, 0, -8 - h, a - 6, a - 6, 4, PAPER); hip(g, 0, -8 - h, a - 6, a - 6, 4, 8, MUTED, 0); }
    if (T > 3) { cyl(g, 0, -h - 23, 2.5, 3.5, 6, PAPER); }
    graves(g, [[-12, 14, 8, 16], [-14, 12, 8, 16, 20, 8], [-18, 14, 2, 20, 20, 12], [-22, 16, -6, 22, 14, 20]][T - 1]);
    if (T > 1) tr(g, 24, 4, 0.8, true);
  });
  def('lux', 'lighthouse', function (g, T, R, lit) {
    var h = [20, 36, 48, 54][T - 1], r0 = [7, 8, 9, 10][T - 1], r1 = r0 * 0.68, n = Math.min(T, 3), i;
    function rz(z) { return r0 + (r1 - r0) * z / h; }
    if (T > 3) { var rk = pg(g, [-34, 8, -26, -10, -6, -18, 16, -16, 32, -4, 30, 8, 0, 14]); add(g, PAPER, rk); add(g, 'sh', pg(g, [16, -16, 32, -4, 30, 8, 10, 12])); lift(g, -12); }
    if (T > 2) { var bz = -h - 6; add(g, YELLOW, pg(g, [0, bz, -40, bz - 10, -40, bz + 4]) + pg(g, [0, bz, 40, bz - 10, 40, bz + 4])); }
    cyl(g, 0, 0, r0, r1, h, PAPER);
    for (i = 0; i < n; i++) { var z0 = h * (2 * i + 1) / (2 * n + 1), z1 = h * (2 * i + 2) / (2 * n + 1); cyl(g, 0, -z0, rz(z0), rz(z1), z1 - z0, RED); }
    add(g, 'k', pg(g, [-2.5, r0 * K, 2.5, r0 * K, 2.5, r0 * K - 8, -2.5, r0 * K - 8]));
    add(g, PAPER, el(g, 0, -h, r1 + 3, (r1 + 3) * K));
    var lr = r1 * 0.75; cyl(g, 0, -h - 1, lr, lr, 8, YELLOW); if (lit) g.lit += el(g, 0, -h - 5, lr + 2, 5);
    cone(g, 0, -h - 1, r1 * 0.95, 8, 7, RED);
    if (T > 1) cab(g, 18, 10, 8, 7, 10, R, lit);
  });
  function mirror(g, x, y, w, h) { add(g, YELLOW, el(g, x, y - h / 2, w / 2 + 2, h / 2 + 2)); add(g, WATER, el(g, x, y - h / 2, w / 2 - 0.5, h / 2 - 0.5)); ln(g, [x - w * 0.2, y - h * 0.6, x + w * 0.05, y - h * 0.8]); }
  def('verus', 'hall of mirrors', function (g, T, R, lit) {
    if (T === 1) { ln(g, [-5, 8, 0, 2, 5, 8]); mirror(g, 0, 2, 11, 18); box(g, -16, 6, 5, 2, 3, DIRT); top(g, -16, 6, 5, 2, 3, DIRT); return; }
    if (T === 2) { cab(g, -8, -8, 12, 10, 16, R, lit); ln(g, [12, 18, 16, 12, 20, 18]); mirror(g, 16, 12, 12, 22); return; }
    var au = T > 3 ? 18 : 16, av = T > 3 ? 12 : 11, h = T > 3 ? 26 : 22, b = [0, 0, au, av], c = cor(0, 0, au, av), i;
    if (T > 3) plinth(g, 22, 4);
    box(g, 0, 0, au, av, h, PAPER);
    for (i = 0; i < T - 1; i++) { var d = (i + 0.5) * 2 * au / (T - 1); if (Math.abs(d - au * 1.45) < 4) continue; add(g, YELLOW, el(g, c.Lx + d, c.Ly + d * K - h * 0.5, 4, 6.5)); add(g, WATER, el(g, c.Lx + d, c.Ly + d * K - h * 0.5, 2.5, 5)); }
    wl(g, b, 0.72, 0, 7, 11); wr(g, b, 0.5, h * 0.45, 5, 7, lit);
    hip(g, 0, 0, au, av, h, 10, R, 2);
    var mh = T > 3 ? 30 : 22; mirror(g, 0, -h - 8, mh * 0.66, mh);
    if (T > 3) { var cy = -h - 8 - mh / 2; for (i = 0; i < 6; i++) { var t = -Math.PI * (0.1 + i * 0.16); ln(g, [Math.cos(t) * 15, cy + Math.sin(t) * 19, Math.cos(t) * 21, cy + Math.sin(t) * 25]); } }
  });
  function gear(g, x, y, r) { var a = [], i; for (i = 0; i < 32; i++) { var rr = i % 4 < 2 ? r : r * 0.78, t = i * Math.PI / 16; a.push(x + rr * Math.cos(t), y + rr * Math.sin(t)); } add(g, YELLOW, pg(g, a)); disc(g, 'k', x, y, r * 0.3); }
  def('fac', 'factory', function (g, T, R, lit) {
    if (T === 1) { cab(g, 0, 2, 11, 9, 11, R, lit, 'g'); chimney(g, -6, -4, 16, 12); smoke(g, -4, -36); return; }
    var au = [0, 17, 19, 20][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 14, 16, 18][T - 1], ch = [0, 34, 44, 52][T - 1], b = [-2, 0, au, av], c = cor(-2, 0, au, av), i;
    if (T > 3) plinth(g, 22, 4);
    cyl(g, 14, -16, 4, 3.4, ch, RED); smoke(g, 16, -16 - ch - 6);
    if (T > 3) { cyl(g, -18, -24, 3.5, 3, 40, RED); smoke(g, -16, -70); }
    box(g, -2, 0, au, av, h, PAPER); door(g, b, 0.85);
    for (i = 0; i < 4; i++) wl(g, b, 0.15 + i * 0.17, 6, 4, 6, lit);
    gable(g, -2, 0, au, av, h, 10, R, PAPER, 2);
    var d = ''; for (i = 1; i < 4; i++) { var dd = i * 2 * au / 4; d += pl(g, [c.Lx + dd, c.Ly + dd * K - h, c.Lx + dd + 6, c.Ly + dd * K - h - 7]); } add(g, 'ln', d);
    if (T > 2) gear(g, c.Fx + av, c.Fy - av * K - h - 3, T > 3 ? 9 : 7);
  });
  function flask(g, x, y, r) {
    disc(g, PAPER, x, y, r);
    add(g, WATER, 'M' + X(g, x - r * 0.92) + ' ' + Y(g, y + r * 0.3) + 'A' + n1(r * 0.96 * g.s) + ' ' + n1(r * 0.96 * g.s) + ' 0 0 0 ' + X(g, x + r * 0.92) + ' ' + Y(g, y + r * 0.3) + 'z');
    add(g, PAPER, P(g, ['M', x - r * 0.3, y - r * 0.85, 'L', x - r * 0.3, y - r * 1.7, 'L', x + r * 0.3, y - r * 1.7, 'L', x + r * 0.3, y - r * 0.85]) + el(g, x + r * 0.15, y - r * 2.15, r * 0.22, r * 0.22) + el(g, x - r * 0.25, y - r * 2.7, r * 0.16, r * 0.16));
  }
  def('sci', 'laboratory', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 9, 5, 8, DIRT); top(g, 0, 4, 9, 5, 8, DIRT); flask(g, -2, -9, 4.5); flame(g, 8, -4, 0.4); return; }
    var au = [0, 13, 16, 18][T - 1], av = [0, 10, 12, 13][T - 1], h = [0, 16, 22, 26][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) { box(g, 20, -14, 3.5, 3.5, h + 18, PAPER); add(g, 'ln', P(g, ['M', 23, -h - 22, 'Q', 30, -h - 18, 23, -h - 14, 'Q', 16, -h - 10, 23, -h - 6, 'Q', 30, -h - 2, 23, -h + 2])); top(g, 20, -14, 3.5, 3.5, h + 18, MUTED); }
    cab(g, 0, 0, au, av, h, R, lit);
    var r = [0, 6, 8, 11][T - 1]; flask(g, 0, -h - 6 - r * 1.1, r);
    if (T > 3) flask(g, -14, -h + 2, 4);
  });
  function horn(g, x, y, d, s) { add(g, YELLOW, pg(g, [x, y - 2 * s, x + d * 15 * s, y - 7 * s, x + d * 15 * s, y + 7 * s, x, y + 2 * s])); add(g, 'k', el(g, x + d * 15 * s, y, 2.2 * s, 7 * s)); }
  def('voc', 'horn tower', function (g, T, R, lit) {
    if (T === 1) { cab(g, -12, -6, 7, 6, 9, R, lit); box(g, 6, 4, 2, 2, 22, DIRT); horn(g, 8, -20, 1, 0.75); return; }
    var a = [0, 7, 8, 9][T - 1], h = [0, 28, 40, 50][T - 1], b = [0, 0, a, a];
    if (T > 3) { plinth(g, 22, 4); cab(g, -22, 8, 8, 7, 11, R, lit); }
    box(g, 0, 0, a, a, h, PAPER); door(g, b, 0.5); wl(g, b, 0.5, h * 0.6, 3, 7, lit);
    hip(g, 0, 0, a, a, h, 12, R, 2);
    var y = -h + 2, s = 0.6 + T * 0.15; horn(g, -a - 1, y - 2, -1, s); if (T > 2) horn(g, a + 1, y - 4, 1, s);
    if (T > 3) { horn(g, -a - 1, y + 14, -1, s * 0.8); horn(g, a + 1, y + 12, 1, s * 0.8); }
  });
  function qmark(g, x, y, s) { // y = the top of the hook
    add(g, YELLOW, P(g, ['M', x - 8 * s, y + 9 * s, 'Q', x - 8 * s, y, x, y, 'Q', x + 8 * s, y, x + 8 * s, y + 8 * s, 'Q', x + 8 * s, y + 13 * s, x + 2.5 * s, y + 16 * s, 'L', x + 2.5 * s, y + 21 * s, 'L', x - 2.5 * s, y + 21 * s, 'L', x - 2.5 * s, y + 13 * s,
      'Q', x + 3 * s, y + 11 * s, x + 3 * s, y + 8 * s, 'Q', x + 3 * s, y + 5 * s, x, y + 5 * s, 'Q', x - 3 * s, y + 5 * s, x - 3 * s, y + 9 * s, 'z']) + el(g, x, y + 26 * s, 2.8 * s, 2.8 * s));
  }
  def('rog', 'question tower', function (g, T, R, lit) {
    var s = [0.55, 0.8, 1, 1.3][T - 1], top0;
    if (T < 3) { var a = T === 1 ? 8 : 13; cab(g, 0, 2, a, a - 1, T === 1 ? 11 : 17, R, lit); top0 = 2 - (T === 1 ? 11 : 17) - (8 + a * 0.35); }
    else {
      var aa = T > 3 ? 10 : 9, h = T > 3 ? 44 : 38, b = [0, 0, aa, aa];
      if (T > 3) { plinth(g, 22, 4); cab(g, -22, -6, 8, 7, 12, R, lit); }
      box(g, 0, 0, aa, aa, h, PAPER); door(g, b, 0.5); wl(g, b, 0.5, h * 0.6, 4, 7, lit); wr(g, b, 0.5, h * 0.4, 4, 7, lit); hip(g, 0, 0, aa, aa, h, 11, R, 2); top0 = -h - 11;
      if (T > 3) cab(g, 22, 10, 8, 7, 12, R, lit);
    }
    ln(g, [0, top0 + 2, 0, top0 - 3]); qmark(g, 0, top0 - 3 - 29 * s, s);
  });
  function scales(g, x, y, s) { // y = the foot of the post
    ln(g, [x, y, x, y - 18 * s]); ln(g, [x - 11 * s, y - 15 * s, x + 11 * s, y - 15 * s]);
    ln(g, [x - 14 * s, y - 6 * s, x - 11 * s, y - 15 * s, x - 8 * s, y - 6 * s]); ln(g, [x + 8 * s, y - 6 * s, x + 11 * s, y - 15 * s, x + 14 * s, y - 6 * s]);
    add(g, YELLOW, half(g, x - 11 * s, y - 6 * s, 4.5 * s, 2.8 * s) + half(g, x + 11 * s, y - 6 * s, 4.5 * s, 2.8 * s) + el(g, x, y - 19 * s, 2 * s, 2 * s));
  }
  def('jus', 'courthouse', function (g, T, R, lit) {
    if (T === 1) { cab(g, 0, 2, 9, 8, 12, R, lit); scales(g, 0, -20, 0.6); return; }
    var au = [0, 15, 18, 19][T - 1], av = [0, 11, 12, 14][T - 1], h = [0, 18, 22, 26][T - 1], b = [0, 0, au, av], c = cor(0, 0, au, av), d = '', i;
    if (T > 3) { plinth(g, 22, 3); plinth(g, 21, 3); }
    if (T > 2) { box(g, 0, 0, au + 3, av + 3, 3, DIRT); top(g, 0, 0, au + 3, av + 3, 3, DIRT); lift(g, -3); }
    box(g, 0, 0, au, av, h, PAPER); add(g, 'sh', lq(g, c, 2, 2 * au - 2, 0, h - 3));
    for (i = 1; i < 2 * au / 5; i++) d += lq(g, c, i * 5 - 1, i * 5 + 1, 0, h - 3); add(g, PAPER, d);
    archL(g, c, au - 3, au + 3, 10); wr(g, b, 0.5, h * 0.45, 5, 7, lit);
    gable(g, 0, 0, au, av, h, 8, R, YELLOW, 2);
    scales(g, 0, -h - 6, [0, 0.9, 1.2, 1.6][T - 1]);
  });
  def('flu', 'aqueduct', sp('aqueduct', [0.85, 0.92, 1, 1.04], 4, function (g) {
    cyl(g, 0, 20, 10, 10, 4, PAPER); add(g, WATER, el(g, 0, 16, 8, 4.4)); add(g, WATER, P(g, ['M', -3, 15, 'Q', 0, -10, 3, 15, 'z']));
  }));
  function stork(g, x, y, s, bundle) { // y = the rim of the nest
    add(g, DIRT, el(g, x, y, 8 * s, 3.2 * s)); ln(g, [x - 7 * s, y - 1 * s, x + 6 * s, y + 1.5 * s]);
    add(g, PAPER, el(g, x - 1 * s, y - 5 * s, 5.5 * s, 3.5 * s)); add(g, 'k', pg(g, [x - 6.5 * s, y - 5 * s, x + 1 * s, y - 7 * s, x - 2 * s, y - 3 * s]));
    ln(g, [x + 3 * s, y - 7 * s, x + 4 * s, y - 15 * s]); add(g, PAPER, el(g, x + 4.5 * s, y - 16 * s, 2.3 * s, 2.3 * s));
    add(g, RED, pg(g, [x + 6 * s, y - 17 * s, x + 12 * s, y - 15.5 * s, x + 6 * s, y - 15 * s]));
    if (bundle) { ln(g, [x + 10 * s, y - 15.5 * s, x + 11 * s, y - 10 * s]); add(g, PAPER, el(g, x + 11 * s, y - 7 * s, 3 * s, 3.2 * s)); }
  }
  def('nasc', 'stork tower', function (g, T, R, lit) {
    if (T < 3) {
      cab(g, -6, 0, T === 1 ? 8 : 12, T === 1 ? 7 : 10, T === 1 ? 10 : 16, R, lit, 'g'); var ch = T === 1 ? 26 : 38;
      box(g, 8, -4, 2.5, 2.5, ch, PAPER); top(g, 8, -4, 2.5, 2.5, ch, DIRT); stork(g, 8, -4 - ch, T === 1 ? 0.7 : 0.85); return;
    }
    var h = T > 3 ? 52 : 40, a = T > 3 ? 8 : 7, b = [6, -6, a, a];
    if (T > 3) plinth(g, 22, 4);
    box(g, 6, -6, a, a, h, PAPER); wl(g, b, 0.5, h * 0.4, 4, 7, lit); wr(g, b, 0.5, h * 0.7, 4, 7, lit); top(g, 6, -6, a, a, h, DIRT); teeth(g, 6, -6, a, a, h, PAPER);
    stork(g, 6, -6 - h - 3, T > 3 ? 1.25 : 1, T > 3);
    cab(g, -16, 8, 10, 8, 13, R, lit, 'g');
    if (T > 3) ln(g, [-30, -70, -25, -66, -20, -70]);
  });
  function cross(g, x, y) { ln(g, [x, y, x, y - 9]); ln(g, [x - 3, y - 6, x + 3, y - 6]); }
  function spire(g, x, y, a, h, rh, R, lit) { var b = [x, y, a, a]; box(g, x, y, a, a, h, PAPER); wl(g, b, 0.5, h - 10, 3, 6, lit); hip(g, x, y, a, a, h, rh, R, 1); cross(g, x, y - h - rh); }
  def('sacer', 'chapel', function (g, T, R, lit) {
    if (T === 1) { var b1 = [0, 4, 6, 5], c1 = cor(0, 4, 6, 5); box(g, 0, 4, 6, 5, 13, PAPER); archL(g, c1, 3.5, 8.5, 6); gable(g, 0, 4, 6, 5, 13, 8, R, PAPER, 2); cross(g, 6, 4 + 6 * K - 13 - 8); return; }
    var au = [0, 13, 15, 16][T - 1], av = [0, 8, 9, 10][T - 1], h = [0, 14, 17, 20][T - 1], b = [-4, -4, au, av], c = cor(-4, -4, au, av), i;
    if (T > 3) plinth(g, 22, 4);
    box(g, -4, -4, au, av, h, PAPER); for (i = 0; i < 3; i++) archL(g, c, au * (0.35 + i * 0.5) - 2, au * (0.35 + i * 0.5) + 2, h * 0.55);
    gable(g, -4, -4, au, av, h, 10 + T, R, PAPER, 2);
    if (T < 4) { var sx = -4 + au + 5, sy = -4 + K * (au + 5), sa = 5 + T * 0.5; spire(g, sx, sy, sa, h + 8 + T * 6, 14 + T * 3, R, lit); if (T > 2) { var rc = cor(sx, sy, sa, sa); add(g, PAPER, el(g, rc.Lx + sa, rc.Ly + sa * K - h * 0.7, 3.2, 3.6)); rays(rc.Lx + sa, rc.Ly + sa * K - h * 0.7); } }
    else { var gx = -4 + au, gy = -4 + K * au - h - 5; add(g, PAPER, el(g, gx, gy, 5, 5)); rays(gx, gy); var cc = cor(-4, -4, au, av); spire(g, cc.Rx, cc.Ry, 5, 38, 24, R, lit); spire(g, cc.Fx + 2, cc.Fy - 1, 5, 38, 24, R, lit); }
    function rays(x, y) { ln(g, [x - 4, y, x + 4, y]); ln(g, [x, y - 4, x, y + 4]); }
  });
  def('cad', 'leaning tower', function (g, T, R, lit) {
    var n = [2, 3, 5, 6][T - 1], st = 10, r = [7, 8, 9, 10][T - 1], h = n * st, lean = n * 1.8, d = '', i;
    if (T > 3) plinth(g, 20, 4, GRASS);
    lcyl(g, 0, 0, r, h, lean, PAPER);
    for (i = 1; i < n; i++) d += ring(g, lean * i / n, -st * i, r + 0.5); add(g, 'ln', d);
    for (i = 0; i < n; i++) cwin(g, lean * (i + 0.3) / n, -st * i, r, i ? 3 : 1, i ? 5 : 1, 2.4, i ? 5 : 7, lit);
    lcyl(g, lean, -h, r * 0.65, 8, 1.2, PAPER); cwin(g, lean, -h, r * 0.65, 2, 3, 2, 4, lit);
    if (T > 1) { var tz = -h - 8; add(g, R, el(g, lean + 1.2, tz, r * 0.65, r * 0.65 * K)); }
    if (T > 2) ln(g, [r + 20, 4, r + lean * 0.5, -h * 0.5]);
  });
  def('levgrav', 'seesaw', function (g, T, R, lit) {
    var s = [0.75, 0.9, 1.1, 1.35][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 1 && T < 4) cab(g, -18, -18, 8, 7, 11, R, lit);
    at(g, 0, 8, s, function (g) {
      add(g, PAPER, pg(g, [-6, 0, 6, 0, 0, -12])); add(g, 'sh', pg(g, [0, -12, 6, 0, 2, 0]));
      add(g, RED, pg(g, [-24, -2, -24, -6, 24, -20, 24, -16]));
      if (T < 3) { box(g, -17, -6, 4.5, 4.5, 9, MUTED); top(g, -17, -6, 4.5, 4.5, 9, MUTED); }
      else at(g, -17, -6, 0.55, function (g) { cab(g, 0, 0, 9, 8, 12, R, lit); });
      add(g, YELLOW, P(g, ['M', 17, -20, 'Q', 18, -34, 27, -40, 'Q', 26, -26, 17, -20, 'z'])); ln(g, [17, -20, 25, -36]);
    });
  });
  function bootP(g, x, y) { return P(g, ['M', x - 12, y, 'L', x - 12, y - 32, 'L', x + 2, y - 32, 'L', x + 2, y - 16, 'Q', x + 4, y - 11, x + 14, y - 10, 'Q', x + 22, y - 9, x + 22, y - 3, 'L', x + 22, y, 'z']); }
  def('ped', 'boot house', function (g, T, R, lit) {
    var s = [0.62, 0.8, 1, 1.18][T - 1];
    if (T > 3) { plinth(g, 22, 4); tr(g, 30, -10, 0.8); }
    at(g, -4, 6, s, function (g) {
      if (T > 2) chimney(g, -8, -3, 34, 12);
      add(g, DIRT, bootP(g, 5, -2.8)); add(g, 'sh', bootP(g, 5, -2.8)); add(g, DIRT, bootP(g, 0, 0));
      add(g, 'k', pg(g, [-12, 0, 22, 0, 22, -2.5, -12, -2.5]));
      var w = pg(g, [-8, -24, -3, -24, -3, -18, -8, -18]) + (T > 1 ? pg(g, [-8, -14, -3, -14, -3, -8, -8, -8]) : '');
      add(g, 'k', w + P(g, ['M', 8, -2.5, 'L', 8, -8, 'Q', 11, -12, 14, -8, 'L', 14, -2.5, 'z'])); if (lit) g.lit += w;
      if (T > 1) ln(g, [2, -28, -1, -26, 2, -24, -1, -22, 2, -20]);
      add(g, R, pg(g, [-15, -31, -5, -44, 10, -36, 5, -31]));
    });
    if (T > 3) at(g, 22, 18, 0.35, function (g) { add(g, DIRT, bootP(g, 0, 0)); });
  });
  function ruin(g, cx, cy, a, h, lc, rc) {
    var c = cor(cx, cy, a, a), lw = [c.Fx, c.Fy, c.Lx, c.Ly], rw = [c.Rx, c.Ry, c.Fx, c.Fy], i;
    add(g, MUTED, pg(g, [c.Lx, c.Ly, c.Bx, c.By, c.Rx, c.Ry, c.Rx, c.Ry - h * 0.8, c.Bx, c.By - h * 0.95, c.Lx, c.Ly - h]));
    for (i = 0; i < lc.length; i++) { var t = i / (lc.length - 1); lw.push(c.Lx + t * 2 * a, c.Ly + t * 2 * a * K - h * lc[i]); }
    for (i = 0; i < rc.length; i++) { var u = i / (rc.length - 1); rw.push(c.Fx + u * 2 * a, c.Fy - u * 2 * a * K - h * rc[i]); }
    var r = pg(g, rw); add(g, PAPER, pg(g, lw) + r); add(g, 'sh', r);
    return c;
  }
  def('frang', 'broken tower', function (g, T, R, lit) {
    var a = [7, 10, 12, 13][T - 1], h = [16, 28, 40, 52][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) { var wx = 20, wy = 8; box(g, wx, wy, 3, 11, 20, PAPER); var cw = cor(wx, wy, 3, 11); add(g, 'k', P(g, ['M', cw.Fx + 7, cw.Fy - 7 * K, 'L', cw.Fx + 7, cw.Fy - 7 * K - 9, 'Q', cw.Fx + 11, cw.Fy - 11 * K - 18, cw.Fx + 15, cw.Fy - 15 * K - 9, 'L', cw.Fx + 15, cw.Fy - 15 * K, 'z'])); add(g, PAPER, pg(g, [cw.Lx, cw.Ly - 20, cw.Fx, cw.Fy - 20, cw.Rx - 6, cw.Ry - 6 * K - 14, cw.Rx, cw.Ry - 8, cw.Bx, cw.By - 12])); }
    var c = ruin(g, 0, 0, a, h, [1, 0.9, 0.7, 0.82, 0.5, 0.62, 0.92], [0.92, 0.6, 0.74, 0.4, 0.55, 0.85]);
    var b = [0, 0, a, a]; archL(g, c, a - 3, a + 3, 9); if (T > 1) { wl(g, b, 0.3, h * 0.45, 3, 7, lit); wr(g, b, 0.3, h * 0.35, 3, 7, lit); ln(g, [c.Fx + 2, c.Fy - h * 0.6, c.Fx + 5, c.Fy - h * 0.45, c.Fx + 3, c.Fy - h * 0.3, c.Fx + 6, c.Fy - h * 0.15]); }
    if (T > 2) add(g, TREE, el(g, c.Lx + 3, c.Ly - h * 0.4, 4, 6) + el(g, c.Lx + 6, c.Ly + 3 * K - h * 0.2, 4, 5) + el(g, c.Fx + 2 * a - 4, c.Fy - (2 * a - 4) * K - h * 0.3, 3.5, 5));
    at(g, -18, 14, 0.6, rock); at(g, -10, 18, 0.45, rock); if (T > 1) at(g, 14, 20, 0.5, rock);
  });
  def('torq', 'helter-skelter', function (g, T, R, lit) {
    var n = T, p = 13, h = 10 + n * p, r0 = 8 + T, r1 = r0 * 0.7, d = '', i, j;
    function rz(z) { return r0 + (r1 - r0) * z / h; }
    if (T > 3) plinth(g, 20, 3);
    add(g, DIRT, el(g, -r0 - 4, 6, 7, 3.5));
    cyl(g, 0, 0, r0, r1, h, PAPER); add(g, 'k', pg(g, [-2.5, r0 * K, 2.5, r0 * K, 2.5, r0 * K - 9, -2.5, r0 * K - 9]));
    for (i = 0; i < n; i++) {
      var top = [], bot = [];
      for (j = 0; j <= 8; j++) { var t = Math.PI * (1 - j / 8), z = 3 + i * p + p * j / 8, r = rz(z) + 3; top.push(r * Math.cos(t), r * K * Math.sin(t) - z - 3.5); bot.unshift(r * Math.cos(t), r * K * Math.sin(t) - z); }
      d += pg(g, top.concat(bot));
    }
    add(g, YELLOW, d);
    cone(g, 0, 0, r1 + 2, h, 12, R); pflag(g, 0, -h - 12, 10, RED);
    if (T > 2) cab(g, 18, 12, 6, 5, 9, R, lit);
  });
  function needle(g, x, y, H, w) {
    add(g, PAPER, P(g, ['M', x - w, y, 'L', x - w, y - H + 2 * w, 'Q', x - w, y - H, x, y - H, 'Q', x + w, y - H, x + w, y - H + 2 * w, 'L', x + w, y, 'L', x, y + 3 * w, 'z']));
    add(g, 'k', el(g, x, y - H + 3.2 * w, w * 0.45, w * 1.1));
    add(g, 'lb', P(g, ['M', x, y - H + 3.2 * w, 'Q', x + H * 0.4, y - H * 0.95, x + H * 0.25, y - H * 0.5, 'Q', x + H * 0.1, y - H * 0.2, x + H * 0.32, y - H * 0.02]));
  }
  function cushion(g, x, y, r, h) {
    cyl(g, x, y, r, r, h, YELLOW); dome(g, x, y, r, h, RED);
    var d = '', e = '', i; for (i = 0; i < 3; i++) { var px = x - r * 0.5 + i * r * 0.45, py = y - h - r * (0.5 + 0.2 * (i % 2)); d += pl(g, [px, py, px - 2, py - 6]); e += el(g, px - 2, py - 7, 1.6, 1.6); }
    add(g, 'ln', d); add(g, YELLOW, e);
  }
  def('pung', 'needle spire', function (g, T, R, lit) {
    if (T === 1) { cushion(g, 0, 6, 10, 3); needle(g, 3, -6, 24, 1.6); return; }
    if (T === 2) { cab(g, -12, -8, 11, 9, 15, R, lit); cushion(g, 12, 12, 10, 3); needle(g, 15, 0, 34, 2); return; }
    var r = T > 3 ? 18 : 15, h = T > 3 ? 14 : 10;
    if (T > 3) plinth(g, 22, 4);
    cyl(g, 0, 0, r, r, h, PAPER); cwin(g, 0, 0, r, 2, 4, 4, h - 5, lit); add(g, 'k', pg(g, [-2.5, r * K, 2.5, r * K, 2.5, r * K - 8, -2.5, r * K - 8]));
    dome(g, 0, 0, r, h, RED);
    needle(g, 2, -h - r + 4, T > 3 ? 76 : 56, T > 3 ? 3 : 2.5);
    var d = '', e = ''; [[-r * 0.6, -0.5], [r * 0.55, -0.6], [-r * 0.2, -0.9]].forEach(function (q) { var px = q[0], py = -h + q[1] * r; d += pl(g, [px, py, px - 2.5, py - 8]); e += el(g, px - 2.5, py - 9, 2, 2); }); add(g, 'ln', d); add(g, YELLOW, e);
  });
  function washline(g, x0, y0, x1, y1, h, cols) {
    var c = [(x0 + x1) / 2, (y0 + y1) / 2 - h + 6], d = pl(g, [x0, y0, x0, y0 - h]) + pl(g, [x1, y1, x1, y1 - h]) + P(g, ['M', x0, y0 - h, 'Q', c[0], c[1], x1, y1 - h]), i;
    add(g, 'ln', d);
    cols.forEach(function (col, i) { var t = (i + 1) / (cols.length + 1), u = 1 - t, x = u * u * x0 + 2 * t * u * c[0] + t * t * x1, y = u * u * (y0 - h) + 2 * t * u * c[1] + t * t * (y1 - h); add(g, col, pg(g, [x - 3, y, x + 3, y + 1, x + 3, y + 9, x - 3, y + 8])); });
  }
  function tub(g, x, y, r) { cyl(g, x, y, r, r + 1, 6, DIRT); add(g, WATER, el(g, x, y - 6, r, (r) * K)); add(g, PAPER, el(g, x - 2, y - 8, 2.4, 2.4) + el(g, x + 2.5, y - 9.5, 2, 2) + el(g, x + 0.5, y - 12, 1.6, 1.6)); }
  def('lav', 'laundry', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    if (T > 1) { var au = [0, 11, 15, 17][T - 1], h = [0, 13, 18, 22][T - 1]; cab(g, -10, -10, au, 9 + T, h, R, lit, 'g'); if (T > 2) { chimney(g, -18, -16, h + 10, 12); smoke(g, -16, -16 - h - 30); } if (T > 3) { chimney(g, -2, -12, h + 8, 12); smoke(g, 0, -h - 40); } }
    washline(g, [-6, 8, 4, 4][T - 1], [10, 4, -2, -4][T - 1], [16, 30, 34, 36][T - 1], [-2, -8, -14, -16][T - 1], 18, T === 1 ? [RED, BLUE] : [RED, BLUE, YELLOW]);
    if (T > 2) washline(g, -30, 16, 0, 26, 16, [PAPER, YELLOW, RED]);
    tub(g, [-14, 16, 18, 22][T - 1], [12, 14, 18, 18][T - 1], 7);
    if (T > 3) { add(g, PAPER, el(g, 32, -40, 5, 5) + el(g, 40, -52, 3.5, 3.5) + el(g, 26, -58, 3, 3)); ln(g, [30, -43, 32, -44]); }
  });
  function specs(g, x, y, s) {
    add(g, WATER, el(g, x - 7 * s, y, 5.5 * s, 4.5 * s) + el(g, x + 7 * s, y, 5.5 * s, 4.5 * s));
    ln(g, [x - 1.5 * s, y - 1 * s, x, y - 2.5 * s, x + 1.5 * s, y - 1 * s]); ln(g, [x - 12.5 * s, y - 1 * s, x - 15 * s, y - 4 * s]); ln(g, [x + 12.5 * s, y - 1 * s, x + 15 * s, y - 4 * s]);
    ln(g, [x - 9 * s, y - 2 * s, x - 6.5 * s, y - 3.2 * s]); ln(g, [x + 5 * s, y - 2 * s, x + 7.5 * s, y - 3.2 * s]);
  }
  def('vid', 'spectacle shop', function (g, T, R, lit) {
    var au = [8, 13, 15, 17][T - 1], h = [12, 18, 28, 32][T - 1], s = [0.6, 1, 1.3, 1.75][T - 1], rh = 8 + au * 0.35;
    if (T > 3) { plinth(g, 22, 4); box(g, -28, 6, 2.5, 6, 18, PAPER); var ce = cor(-28, 6, 2.5, 6), d = ''; for (var i = 0; i < 4; i++) d += pl(g, [ce.Fx + 2 + i, ce.Fy - (2 + i) * K - 15 + i * 3.4, ce.Fx + 10 - i, ce.Fy - (10 - i) * K - 15 + i * 3.4]); add(g, 'ln', d); }
    var b = cab(g, 0, 2, au, au - 2, h, R, lit); if (T > 2) wl(g, b, 0.3, h * 0.6, 5, 7, lit);
    var y = 2 - h - rh - 6 * s;
    ln(g, [-6 * s, y + 4 * s, -6 * s, 2 - h - rh * 0.4]); ln(g, [6 * s, y + 4 * s, 6 * s, 2 - h - rh * 0.4]);
    specs(g, 0, y, s);
  });
  function stall(g, x, y, R) {
    box(g, x, y, 7, 4, 6, DIRT); top(g, x, y, 7, 4, 6, PAPER); add(g, RED, el(g, x - 3, y - 7, 1.8, 1.8) + el(g, x + 2, y - 5, 1.8, 1.8)); add(g, YELLOW, el(g, x - 1, y - 8, 1.8, 1.8) + el(g, x + 4, y - 7, 1.8, 1.8));
    var c = cor(x, y, 7, 4); ln(g, [c.Lx, c.Ly - 6, c.Lx, c.Ly - 15]); ln(g, [c.Fx, c.Fy - 6, c.Fx, c.Fy - 15]); ln(g, [c.Rx, c.Ry - 6, c.Rx, c.Ry - 15]);
    var a = cor(x, y - 15, 8, 5), d = '', i;
    add(g, PAPER, pg(g, [a.Lx, a.Ly, a.Fx, a.Fy, a.Rx, a.Ry, a.Bx, a.By - 3]));
    for (i = 0; i < 4; i += 2) { var t0 = i / 4, t1 = (i + 1) / 4; d += pg(g, [a.Lx + (a.Fx - a.Lx) * t0, a.Ly + (a.Fy - a.Ly) * t0, a.Lx + (a.Fx - a.Lx) * t1, a.Ly + (a.Fy - a.Ly) * t1, a.Bx + (a.Rx - a.Bx) * t1, a.By - 3 + (a.Ry - a.By + 3) * t1, a.Bx + (a.Rx - a.Bx) * t0, a.By - 3 + (a.Ry - a.By + 3) * t0]); }
    d += pg(g, [a.Lx + (a.Fx - a.Lx) * 0.75, a.Ly + (a.Fy - a.Ly) * 0.75, a.Fx, a.Fy, a.Rx, a.Ry, a.Bx + (a.Rx - a.Bx) * 0.75, a.By - 3 + (a.Ry - a.By + 3) * 0.75]);
    add(g, R === RED ? BLUE : RED, d);
  }
  def('emere', 'market hall', function (g, T, R, lit) {
    if (T < 3) { if (T > 1) stall(g, -14, -8, R); stall(g, T > 1 ? 12 : 0, T > 1 ? 8 : 2, R); box(g, T > 1 ? 30 : 16, T > 1 ? 4 : 10, 3, 3, 5, DIRT); top(g, T > 1 ? 30 : 16, T > 1 ? 4 : 10, 3, 3, 5, DIRT); return; }
    var au = T > 3 ? 19 : 17, av = T > 3 ? 12 : 11, h = T > 3 ? 18 : 15, c, d = '';
    if (T > 3) plinth(g, 22, 4);
    stall(g, -8, -6, R); stall(g, 8, 2, R);
    c = cor(0, 0, au, av); [[c.Lx, c.Ly], [c.Fx, c.Fy], [c.Rx, c.Ry], [(c.Lx + c.Fx) / 2, (c.Ly + c.Fy) / 2], [(c.Fx + c.Rx) / 2, (c.Fy + c.Ry) / 2]].forEach(function (p) { d += pl(g, [p[0], p[1], p[0], p[1] - h]); }); add(g, 'ln', d);
    hip(g, 0, 0, au, av, h, 13, R, 2);
    if (T > 3) { box(g, 0, -h - 8, 4, 4, 9, PAPER); add(g, PAPER, el(g, -4, -h - 8 + 4 * K - 5, 2.6, 3)); ln(g, [-4, -h - 4 + 4 * K - 9, -4, -h - 6 + 4 * K - 5]); hip(g, 0, -h - 8, 4, 4, 9, 7, R, 1); stall(g, 20, 18, R); }
  });
  function bust(g, x, y, s, gold) {
    add(g, PAPER, P(g, ['M', x - 11 * s, y, 'Q', x - 11 * s, y - 9 * s, x - 4 * s, y - 10 * s, 'L', x + 4 * s, y - 10 * s, 'Q', x + 11 * s, y - 9 * s, x + 11 * s, y, 'z']) + el(g, x, y - 19.5 * s, 7.5 * s, 9.5 * s));
    add(g, 'k', el(g, x - 2.8 * s, y - 21 * s, 1 * s, 1.3 * s) + el(g, x + 2.8 * s, y - 21 * s, 1 * s, 1.3 * s));
    ln(g, [x, y - 20 * s, x + 1.4 * s, y - 16.5 * s, x, y - 16 * s]); ln(g, [x - 2 * s, y - 13.5 * s, x + 2 * s, y - 13.5 * s]);
    var d = '', i; for (i = 0; i < 7; i++) { var t = Math.PI * (1.05 + i * 0.15); d += el(g, x + Math.cos(t) * 7.5 * s, y - 21 * s + Math.sin(t) * 8.5 * s, 2.2 * s, 1.4 * s); } add(g, gold ? YELLOW : TREE, d);
  }
  def('caput', 'giant head', function (g, T, R, lit) {
    var s = [0.5, 0.75, 1.1, 1.6][T - 1], a = [6, 7, 9, 11][T - 1], h = [10, 13, 14, 16][T - 1];
    if (T > 3) { plinth(g, 22, 3); plinth(g, 19, 3); }
    if (T === 3) { box(g, 0, 0, 16, 16, 3, DIRT); top(g, 0, 0, 16, 16, 3, DIRT); lift(g, -3); }
    box(g, 0, 0, a, a, h, PAPER); top(g, 0, 0, a, a, h, DIRT); if (T > 1) ln(g, [-a * 1.2, K * a * 0.9 - h * 0.5, a * 0.2, K * a * 1.9 - h * 0.5]);
    bust(g, 0, -h - 2, s, T > 3);
  });
  def('capere', 'harbour crane', sp('crane', [0.62, 0.78, 0.92, 0.94], 4, function (g) {
    box(g, 28, 12, 5, 5, 9, DIRT); top(g, 28, 12, 5, 5, 9, DIRT); box(g, 28, 3, 4, 4, 7, DIRT); top(g, 28, 3, 4, 4, 7, YELLOW);
  }));
  def('curr', 'running track', function (g, T, R, lit) {
    var r = [16, 26, 33, 38][T - 1], cy = 6;
    add(g, DIRT, el(g, 0, cy, r, r * K)); add(g, GRASS, el(g, 0, cy, r - 7, (r - 7) * K)); add(g, 'ln', el(g, 0, cy, r - 3.5, (r - 3.5) * K) + pl(g, [r * 0.35, cy + r * K * 0.94, r * 0.25, cy + (r - 7) * K * 0.97]));
    if (T === 1) { ln(g, [-6, cy + r * K, -6, cy + r * K - 6]); ln(g, [2, cy + r * K + 1, 2, cy + r * K - 5]); ln(g, [-6, cy + r * K - 5, 2, cy + r * K - 4]); pflag(g, r * 0.3, cy + r * K * 0.95, 14, RED); return; }
    var sy = cy - (r - 3) * K, au = [0, 10, 14, 16][T - 1], h = [0, 7, 11, 14][T - 1];
    box(g, -2, sy, au, 4, h, PAPER); var c = cor(-2, sy, au, 4), d = '', i; for (i = 1; i < 3; i++) d += pl(g, [c.Lx, c.Ly - h * i / 3, c.Fx, c.Fy - h * i / 3]); add(g, 'ln', d); top(g, -2, sy, au, 4, h, R);
    if (T > 2) crowd(g, [-14, sy + 4, -4, sy + 8, 6, sy + 12], RED);
    if (T > 3) { var u = cor(-2, sy - h - 8, au + 2, 5); ln(g, [u.Lx, u.Ly, u.Lx, u.Ly + 8]); ln(g, [u.Rx, u.Ry, u.Rx, u.Ry + 8]); top(g, -2, sy - h - 8, au + 2, 5, 0, BLUE); pflag(g, u.Lx, u.Ly, 10, YELLOW); pflag(g, u.Rx, u.Ry, 10, YELLOW); }
    crowd(g, T > 3 ? [-r + 10, cy + 6, -6, cy + r * K - 3, 14, cy + r * K - 4, r - 10, cy + 4] : [-r + 10, cy + 6, 10, cy + r * K - 3], BLUE);
  });
  function sword(g, x, y, s) {
    add(g, PAPER, pg(g, [x - 2 * s, y, x + 2 * s, y, x + 2 * s, y - 24 * s, x - 2 * s, y - 24 * s])); ln(g, [x, y - 2 * s, x, y - 22 * s]);
    add(g, YELLOW, pg(g, [x - 8 * s, y - 24 * s, x + 8 * s, y - 24 * s, x + 7 * s, y - 27 * s, x - 7 * s, y - 27 * s]));
    add(g, DIRT, pg(g, [x - 1.5 * s, y - 27 * s, x + 1.5 * s, y - 27 * s, x + 1.5 * s, y - 34 * s, x - 1.5 * s, y - 34 * s])); disc(g, YELLOW, x, y - 36 * s, 2.5 * s);
  }
  def('acer', 'sword in the stone', function (g, T, R, lit) {
    var rs = [1.3, 1.7, 2.2, 3][T - 1], s = [0.6, 0.85, 1.1, 1.55][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 1) { cab(g, -18, -12, 9 + T, 8, 11 + 2 * T, R, lit, 'g'); chimney(g, -24, -16, 20 + 2 * T + 4, 10); smoke(g, -22, -50 - 2 * T); }
    if (T > 2) { add(g, MUTED, pg(g, [18, 16, 30, 16, 28, 12, 33, 9, 15, 9, 20, 12])); }
    at(g, 0, 8, rs, rock);
    sword(g, 1, 8 - 8 * rs, s);
  });
  def('errvag', 'hedge maze', function (g, T, R, lit) {
    var a = [11, 16, 20, 23][T - 1], n = T, h = 6, d = '', i, j;
    box(g, 0, 0, a, a, h, TREE); top(g, 0, 0, a, a, h, TREE);
    for (i = 0; i < n; i++) {
      var q = a - 2 - i * 5, w = 2.6, o = cor(0, -h, q, q), m = cor(0, -h, q - w, q - w), O = [[o.Lx, o.Ly], [o.Fx, o.Fy], [o.Rx, o.Ry], [o.Bx, o.By]], M = [[m.Lx, m.Ly], [m.Fx, m.Fy], [m.Rx, m.Ry], [m.Bx, m.By]];
      for (j = 0; j < 4; j++) if (j !== (i * 3) % 4) { var k2 = (j + 1) % 4; d += pg(g, [O[j][0], O[j][1], O[k2][0], O[k2][1], M[k2][0], M[k2][1], M[j][0], M[j][1]]); }
    }
    add(g, DIRT, d);
    if (T > 2 && T < 4) { box(g, 0, -h, 2.5, 2.5, 5, PAPER); at(g, 0, -h - 5, 0.6, function (g) { person(g, PAPER); }); }
    if (T > 3) { cyl(g, 0, -h, 5, 4, 22, PAPER); cwin(g, 0, -h, 5, 12, 1, 2.5, 5, lit); cone(g, 0, -h, 5.5, 22, 10, R); pflag(g, 0, -h - 32, 9, RED); }
    if (T < 3) { ln(g, [-a - 8, a * K + 6, -a - 8, a * K - 6]); add(g, PAPER, pg(g, [-a - 15, a * K - 10, -a - 2, a * K - 10, -a - 2, a * K - 4, -a - 15, a * K - 4])); }
  });
  function gazebo(g, x, y, r, h, R, two) {
    cyl(g, x, y, r, r, 3, PAPER); add(g, PAPER, el(g, x, y - 3, r, r * K));
    var d = '', i; for (i = 0; i < 6; i++) { var t = i * Math.PI / 3 + 0.5, px = x + r * 0.85 * Math.cos(t), py = y - 3 + r * K * 0.85 * Math.sin(t); d += pl(g, [px, py, px, py - h]); } add(g, 'ln', d);
    cone(g, x, y, r + 3, h + 3, r * 0.55, R); if (two) cone(g, x, y, r * 0.5, h + 3 + r * 0.42, r * 0.5, R);
    ln(g, [x, y - h - 3 - r * (two ? 0.92 : 0.55), x, y - h - 9 - r * (two ? 0.92 : 0.55)]);
  }
  def('plac', 'pond gazebo', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 3);
    add(g, WATER, el(g, -14, 12, [14, 14, 16, 16][T - 1], 7)); if (T > 2) add(g, TREE, el(g, -20, 12, 3, 1.6) + el(g, -10, 15, 2.6, 1.4));
    if (T === 1) { box(g, 12, 0, 6, 2, 4, DIRT); top(g, 12, 0, 6, 2, 4, DIRT); tr(g, 20, -10, 1); return; }
    gazebo(g, 10, -6, [0, 9, 12, 15][T - 1], [0, 12, 15, 18][T - 1], R, T > 2);
    if (T > 3) { tr(g, -30, -8, 0.9); add(g, YELLOW, el(g, 26, 16, 2, 2) + el(g, 32, 12, 2, 2) + el(g, 20, 20, 2, 2)); }
  });
  function silo(g, x, y, r, h, R) { cyl(g, x, y, r, r, h, PAPER); add(g, 'ln', ring(g, x, y - h * 0.35, r) + ring(g, x, y - h * 0.7, r)); dome(g, x, y, r, h, R); }
  function heap(g, x, y, w) { add(g, YELLOW, P(g, ['M', x - w, y, 'Q', x, y - w * 1.1, x + w, y, 'z'])); }
  def('plen', 'granary', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) { box(g, -16, -14, 4, 4, T > 3 ? 56 : 44, PAPER); gable(g, -16, -14, 4, 4, T > 3 ? 56 : 44, 6, R, PAPER, 1); ln(g, [-12, (T > 3 ? -64 : -52), 14, -28]); }
    if (T > 3) silo(g, 20, -16, 6, 34, R);
    if (T > 2) silo(g, 10, -10, 6.5, 30, R);
    if (T > 1) silo(g, -2, -4, 7, 26, R);
    if (T === 2) cab(g, 18, 6, 8, 7, 10, R, lit);
    silo(g, T > 1 ? -14 : 0, T > 1 ? 6 : 2, 6, T > 1 ? 20 : 18, R);
    heap(g, T > 1 ? 4 : 10, 14, 6); if (T > 2) heap(g, 18, 16, 7); if (T > 3) heap(g, -28, 14, 6);
  });
  function hand(g, x, y, s, col) {
    var d = pg(g, [x - 7 * s, y, x + 7 * s, y, x + 8 * s, y - 15 * s, x - 8 * s, y - 15 * s]);
    [[-6.2, 10], [-2.1, 13], [2.1, 12], [6.2, 9]].forEach(function (f) { var fx = x + f[0] * s, w = 1.9 * s; d += P(g, ['M', fx - w, y - 13 * s, 'L', fx - w, y - (13 + f[1]) * s, 'Q', fx, y - (15.5 + f[1]) * s, fx + w, y - (13 + f[1]) * s, 'L', fx + w, y - 13 * s, 'z']); });
    d += pg(g, [x - 7 * s, y - 4 * s, x - 7.5 * s, y - 11 * s, x - 14 * s, y - 17 * s, x - 15.5 * s, y - 14 * s]);
    add(g, col, d);
  }
  def('manus', 'stone hand', function (g, T, R, lit) {
    if (T === 1) { cab(g, -6, 2, 8, 7, 11, R, lit); ln(g, [12, 12, 12, -6]); hand(g, 12, -6, 0.55, YELLOW); return; }
    if (T === 2) { cab(g, -2, 0, 13, 10, 16, R, lit); hand(g, 0, -28, 0.8, YELLOW); return; }
    var s = T > 3 ? 2.1 : 1.45;
    if (T > 3) plinth(g, 22, 4);
    box(g, 8, -8, 8, 8, 8, PAPER); top(g, 8, -8, 8, 8, 8, DIRT);
    hand(g, 8, -16, s, PAPER);
    if (T > 3) disc(g, YELLOW, 8, -16 - 16 * s, 7);
    cab(g, -20, 10, 9, 8, 12, R, lit);
  });

  var GLYPH = { W: [[0, 1, .25, 0, .5, .6, .75, 0, 1, 1]], O: [[0, 0, 1, 0, 1, 1, 0, 1, 0, 0]], R: [[0, 0, 0, 1, 1, 1, 1, .5, 0, .5, 1, 0]], D: [[0, 0, 0, 1, .6, 1, 1, .65, 1, .35, .6, 0, 0, 0]], S: [[1, 1, 0, 1, 0, .5, 1, .5, 1, 0, 0, 0]], '!': [[.5, 1, .5, .3], [.5, .12, .5, 0]] };
  function block(g, x, y, a, col, ch) {
    var hh = 1.7 * a; box(g, x, y, a, a, hh, col); top(g, x, y, a, a, hh, col);
    var c = cor(x, y, a, a), d = ''; GLYPH[ch].forEach(function (q) { var pts = [], i; for (i = 0; i < q.length; i += 2) { var dd = a * (0.5 + q[i]), z = hh * (0.22 + 0.56 * q[i + 1]); pts.push(c.Lx + dd, c.Ly + dd * K - z); } d += pl(g, pts); }); add(g, 'ln', d);
  }
  def('logos', 'word blocks', function (g, T, R, lit) {
    var a = [7, 8, 8, 9][T - 1], hh = 1.7 * a, st = 2 * a + 0.5, L;
    if (T > 3) plinth(g, 22, 3);
    L = [[[-st / 2, 'W', YELLOW, 0], [st / 2, 'O', BLUE, 0]],
      [[-st / 2, 'W', YELLOW, 0], [st / 2, 'O', BLUE, 0], [-st / 2, 'R', RED, 1]],
      [[-st, 'W', YELLOW, 0], [0, 'O', BLUE, 0], [st, 'R', RED, 0], [0, 'D', PAPER, 1]],
      [[-st, 'W', YELLOW, 0], [0, 'O', BLUE, 0], [st, 'R', RED, 0], [-st / 2, 'D', PAPER, 1], [st / 2, 'S', YELLOW, 1], [0, '!', RED, 2]]][T - 1];
    L.forEach(function (q) { block(g, q[0], K * q[0] - q[3] * hh, a, q[2], q[1]); });
  });
  function heart(g, x, y, s, col) { add(g, col || RED, P(g, ['M', x, y, 'Q', x - 11 * s, y - 8 * s, x - 9.5 * s, y - 14 * s, 'Q', x - 7 * s, y - 19 * s, x, y - 14 * s, 'Q', x + 7 * s, y - 19 * s, x + 9.5 * s, y - 14 * s, 'Q', x + 11 * s, y - 8 * s, x, y, 'z'])); }
  def('path', 'heart pavilion', function (g, T, R, lit) {
    if (T === 1) { ln(g, [4, 10, 4, -10]); heart(g, 4, -10, 0.85); box(g, -12, 6, 6, 2, 4, DIRT); top(g, -12, 6, 6, 2, 4, DIRT); return; }
    var r = [0, 10, 13, 16][T - 1], h = [0, 14, 18, 22][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) { heart(g, -24, 6, 0.8, TREE); heart(g, 26, 8, 0.8, TREE); }
    cyl(g, 0, 0, r, r, h, PAPER); add(g, 'k', pg(g, [-3, r * K, 3, r * K, 3, r * K - 11, -3, r * K - 11]));
    if (T > 2) { var d = '', i; for (i = 0; i < 6; i++) { var t = Math.PI * (0.12 + i * 0.152); d += pl(g, [r * Math.cos(t), r * K * Math.sin(t), r * Math.cos(t), r * K * Math.sin(t) - h + 2]); } add(g, 'ln', d); }
    if (T > 3) dome(g, 0, 0, r, h, R); else cone(g, 0, 0, r + 2, h, r * 0.5, R);
    var top0 = T > 3 ? -h - r : -h - r * 0.5; ln(g, [0, top0, 0, top0 - 5]); heart(g, 0, top0 - 4, [0, 0.8, 1.2, 1.7][T - 1]);
  });
  function doves(g, pts) { var d = '', i; for (i = 0; i < pts.length; i += 2) { var x = pts[i], y = pts[i + 1]; d += el(g, x, y, 3, 2) + pg(g, [x - 1, y - 1, x + 3, y - 6, x + 2, y]); } add(g, PAPER, d); }
  def('phil', 'dovecote', function (g, T, R, lit) {
    if (T < 3) {
      var hh = T === 1 ? 9 : 16; ln(g, [0, 8, 0, -16]); box(g, 0, -16, 6, 6, hh, PAPER); var c = cor(0, -16, 6, 6);
      add(g, 'k', el(g, c.Lx + 6, c.Ly + 6 * K - hh * 0.5, 1.6, 2) + (T > 1 ? el(g, c.Lx + 6, c.Ly + 6 * K - hh * 0.8 + 6, 1.6, 2) + el(g, c.Fx + 6, c.Fy - 6 * K - hh * 0.5, 1.6, 2) : ''));
      hip(g, 0, -16, 6, 6, hh, 8, R, 2); doves(g, T === 1 ? [8, -10] : [10, -12, -12, -30]); return;
    }
    var r = T > 3 ? 13 : 10, h = T > 3 ? 34 : 26;
    if (T > 3) plinth(g, 20, 4);
    cyl(g, 0, 0, r, r * 0.9, h, PAPER); cwin(g, 0, 0, r, h * 0.45, 5, 2, 2.5); cwin(g, 0, 0, r * 0.95, h * 0.75, 4, 2, 2.5); add(g, 'k', pg(g, [-3, r * K, 3, r * K, 3, r * K - 10, -3, r * K - 10]));
    cone(g, 0, 0, r * 0.9 + 2, h, r * 0.8, R);
    if (T > 3) { cyl(g, 0, -h - r * 0.8 + 2, 3, 3, 6, PAPER); cone(g, 0, -h - r * 0.8 + 2, 4, 6, 5, R); }
    doves(g, T > 3 ? [16, -20, -18, -36, 22, -54, -24, -60, 8, -78] : [14, -16, -16, -30, 18, -44]);
  });
  def('chron', 'clock tower', sp('clock', [0.78, 0.88, 1, 1], 4, function (g, R, lit) { cab(g, 22, 12, 8, 7, 14, R, lit); }));
  function crown(g, x, y, s) {
    add(g, YELLOW, pg(g, [x - 10 * s, y, x + 10 * s, y, x + 11 * s, y - 12 * s, x + 5.5 * s, y - 6 * s, x, y - 15 * s, x - 5.5 * s, y - 6 * s, x - 11 * s, y - 12 * s]) + el(g, x - 11 * s, y - 13 * s, 1.6 * s, 1.6 * s) + el(g, x, y - 16 * s, 1.6 * s, 1.6 * s) + el(g, x + 11 * s, y - 13 * s, 1.6 * s, 1.6 * s));
    add(g, RED, el(g, x, y - 4 * s, 1.8 * s, 1.8 * s) + el(g, x - 6 * s, y - 3 * s, 1.3 * s, 1.3 * s) + el(g, x + 6 * s, y - 3 * s, 1.3 * s, 1.3 * s));
  }
  def('cracy', 'crown palace', function (g, T, R, lit) {
    if (T === 1) { cab(g, 0, 2, 9, 8, 12, R, lit); crown(g, 0, -22, 0.5); return; }
    var au = [0, 15, 13, 14][T - 1], av = [0, 11, 11, 12][T - 1], h = [0, 20, 24, 26][T - 1], b = [0, 0, au, av];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) { cab(g, -au - 6, -au * K - 6 * K, 6, 8, 16, R, lit, 'm'); }
    box(g, 0, 0, au, av, h, PAPER); archL(g, cor(0, 0, au, av), au - 4, au + 4, 11); wl(g, b, 0.2, h * 0.6, 5, 7, lit); wl(g, b, 0.8, h * 0.6, 5, 7, lit); wr(g, b, 0.5, h * 0.6, 5, 7, lit);
    if (T > 3) { top(g, 0, 0, au, av, h, R); cyl(g, 0, -h + 2, 9, 9, 10, PAPER); cwin(g, 0, -h + 2, 9, 3, 3, 2.4, 4, lit); crown(g, 0, -h - 8 + 9 * K * 0.4, 1.45); }
    else { hip(g, 0, 0, au, av, h, 9, R, 2); crown(g, 0, -h - 7, T > 2 ? 1 : 0.8); }
    if (T > 2) cab(g, au + 6, (au + 6) * K, 6, 8, 16, R, lit, 'm');
  });
  def('archy', 'step pyramid', function (g, T, R, lit) {
    var n = T + 1, A = [12, 16, 19, 22][T - 1], st = [6, 7, 7, 8][T - 1], i, d = '', e = '';
    for (i = 0; i < n; i++) { var a = A - i * (A - 5) / n; box(g, 0, -i * st, a, a, st, PAPER); top(g, 0, -i * st, a, a, st, DIRT); }
    for (i = 0; i < n; i++) { var aa = A - i * (A - 5) / n, c = cor(0, -i * st, aa, aa); d += lq(g, c, aa - 2.5, aa + 2.5, 0, st); e += pl(g, [c.Lx + aa - 2.5, c.Ly + (aa - 2.5) * K - st / 2, c.Lx + aa + 2.5, c.Ly + (aa + 2.5) * K - st / 2]); }
    add(g, DIRT, d); add(g, 'ln', e);
    if (T > 2) { var z = n * st; box(g, 0, -z, 4.5, 4.5, 8, PAPER); add(g, 'k', lq(g, cor(0, -z, 4.5, 4.5), 3, 6, 0, 5)); hip(g, 0, -z, 4.5, 4.5, 8, 7, T > 3 ? YELLOW : R, 1.5); }
  });
  def('graph', 'printing house', sp('printing', [0.78, 0.84, 0.88, 0.88], 3, function (g) {
    cyl(g, 24, 14, 5, 4, 7, MUTED); add(g, PAPER, P(g, ['M', 24, 7, 'Q', 21, -14, 38, -34, 'Q', 33, -10, 24, 7, 'z'])); ln(g, [24, 6, 34, -28]);
  }));
  function butterfly(g, x, y, s) {
    add(g, YELLOW, P(g, ['M', x, y, 'Q', x - 15 * s, y - 17 * s, x - 17 * s, y - 6 * s, 'Q', x - 15 * s, y + 1 * s, x, y, 'z', 'M', x, y, 'Q', x + 15 * s, y - 17 * s, x + 17 * s, y - 6 * s, 'Q', x + 15 * s, y + 1 * s, x, y, 'z']));
    add(g, BLUE, P(g, ['M', x, y, 'Q', x - 12 * s, y + 4 * s, x - 9 * s, y + 10 * s, 'Q', x - 3 * s, y + 10 * s, x, y, 'z', 'M', x, y, 'Q', x + 12 * s, y + 4 * s, x + 9 * s, y + 10 * s, 'Q', x + 3 * s, y + 10 * s, x, y, 'z']));
    add(g, 'k', el(g, x, y + 1 * s, 1.3 * s, 6 * s) + el(g, x - 9 * s, y - 7 * s, 2 * s, 2 * s) + el(g, x + 9 * s, y - 7 * s, 2 * s, 2 * s)); ln(g, [x - 0.5 * s, y - 5 * s, x - 4 * s, y - 11 * s]); ln(g, [x + 0.5 * s, y - 5 * s, x + 4 * s, y - 11 * s]);
  }
  def('morph', 'butterfly house', function (g, T, R, lit) {
    if (T === 1) { ln(g, [-8, 8, -8, -20, 8, -20, 8, 4]); ln(g, [0, -20, 0, -14]); add(g, TREE, el(g, 0, -9, 3.5, 6)); butterfly(g, 18, -16, 0.45); return; }
    if (T === 2) { cab(g, 0, 2, 12, 10, 14, R, lit); butterfly(g, 0, -32, 0.75); return; }
    var r = T > 3 ? 18 : 14, h = T > 3 ? 10 : 8, d = '';
    if (T > 3) plinth(g, 22, 4);
    cyl(g, 0, 0, r, r, h, WATER); dome(g, 0, 0, r, h, WATER);
    d = P(g, ['M', -r * 0.5, -h + r * K * 0.85, 'Q', -r * 0.55, -h - r * 0.6, 0, -h - r, 'M', r * 0.5, -h + r * K * 0.85, 'Q', r * 0.55, -h - r * 0.6, 0, -h - r, 'M', 0, -h + r * K, 'L', 0, -h - r]) + ring(g, 0, -h, r); add(g, 'ln', d);
    add(g, 'k', pg(g, [-3, r * K, 3, r * K, 3, r * K - 9, -3, r * K - 9]));
    butterfly(g, 0, -h - r - 6, T > 3 ? 1.6 : 1.1);
    if (T > 3) { butterfly(g, -30, -24, 0.4); butterfly(g, 28, -40, 0.35); }
  });
  def('pan', 'pantheon', function (g, T, R, lit) {
    var r = [9, 12, 15, 18][T - 1], h = [8, 11, 13, 15][T - 1], x = -4, y = -6;
    if (T > 3) plinth(g, 22, 4);
    cyl(g, x, y, r, r, h, PAPER); add(g, 'ln', ring(g, x, y - h + 3, r));
    dome(g, x, y, r, h, PAPER); add(g, 'ln', P(g, ['M', x - r * 0.95, y - h - r * 0.28, 'Q', x, y - h - r * 0.05, x + r * 0.95, y - h - r * 0.28]));
    if (T > 2) add(g, 'k', el(g, x, y - h - r * 0.9, r * 0.2, r * 0.08));
    if (T === 1) { add(g, 'k', pg(g, [x - 2.5, y + r * K, x + 2.5, y + r * K, x + 2.5, y + r * K - 7, x - 2.5, y + r * K - 7])); return; }
    var pu = [0, 5, 6, 7][T - 1], pv = [0, 7, 9, 10][T - 1], ph = h + 3, px = x + r * 0.55 + 4, py = y + r * 0.55 + 4, c = cor(px, py, pu, pv), d = '', i;
    box(g, px, py, pu, pv, ph, PAPER); add(g, 'sh', rq(g, c, 1, 2 * pv - 1, 0, ph - 3));
    for (i = 1; i < 2 * pv / 4; i++) d += rq(g, c, i * 4 - 0.9, i * 4 + 0.9, 0, ph - 3); add(g, PAPER, d);
    gable(g, px, py, pu, pv, ph, 6, R, PAPER, 1.5);
  });
  function face(g, x, y, r, col, happy) {
    disc(g, col, x, y, r); add(g, 'k', el(g, x - r * 0.35, y - r * 0.2, r * 0.12, r * 0.17) + el(g, x + r * 0.35, y - r * 0.2, r * 0.12, r * 0.17));
    add(g, 'ln', P(g, happy ? ['M', x - r * 0.45, y + r * 0.25, 'Q', x, y + r * 0.75, x + r * 0.45, y + r * 0.25] : ['M', x - r * 0.45, y + r * 0.58, 'Q', x, y + r * 0.1, x + r * 0.45, y + r * 0.58]));
  }
  def('eudys', 'two-faced gate', function (g, T, R, lit) {
    var u = [8, 11, 13, 15][T - 1], h = [14, 18, 24, 30][T - 1], r = [5, 7, 9, 11][T - 1], a = [2, 3.5, 4, 5][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) { top(g, 0, 0, 4, 26, 0, DIRT); }
    if (T === 1) { ln(g, [-u, -u * K, -u, -u * K - h]); ln(g, [u, u * K, u, u * K - h]); }
    else { box(g, -u, -u * K, a, a, h, PAPER); box(g, u, u * K, a, a, h, PAPER); box(g, 0, -h, u + a, a, 5, PAPER); top(g, 0, -h, u + a, a, 5, R); }
    face(g, -u, -u * K - h - (T === 1 ? 0 : 5) - r, r, YELLOW, true); face(g, u, u * K - h - (T === 1 ? 0 : 5) - r, r, BLUE, false);
    if (T > 3) { flame(g, -u, -u * K - h - 5 - 2 * r - 1, 0.7); flame(g, u, u * K - h - 5 - 2 * r - 1, 0.7); }
  });
  // own campanile, not the kit's bell: there the roof eave hides the bell. Red roof so the yellow bell shows in Greek areas
  def('phone', 'bell tower', function (g, T, R, lit) {
    var a = [9, 10, 11, 12][T - 1], hh = [14, 24, 34, 44][T - 1], ph = 30, b = [0, 0, a, a], c = cor(0, -hh, a, a);
    if (T > 3) { plinth(g, 22, 5); ln(g, [-34, 12, -34, -8]); ln(g, [-14, 22, -14, 2]); ln(g, [-36, -8, -12, 3]);
      var d = '', i; for (i = 0; i < 3; i++) { var x = -31 + i * 7.5, y = i * 3.6; d += P(g, ['M', x - 3, y, 'Q', x - 2.6, y - 6, x, y - 6, 'Q', x + 2.6, y - 6, x + 3, y, 'z']); } add(g, YELLOW, d); }
    box(g, 0, 0, a, a, hh, PAPER); door(g, b, 0.5); if (T > 1) wr(g, b, 0.5, hh * 0.55, 4, 7, lit); top(g, 0, 0, a, a, hh, DIRT);
    ln(g, [c.Bx, c.By, c.Bx, c.By - ph]);
    var w = 5 + T, by = -hh - 2; add(g, YELLOW, P(g, ['M', -w, by, 'Q', -w + 1, by - 11 - T, 0, by - 11 - T, 'Q', w - 1, by - 11 - T, w, by, 'z'])); add(g, 'k', el(g, 0, by + 1, 1.8, 1.8));
    ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - ph]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - ph]); ln(g, [c.Fx, c.Fy, c.Fx, c.Fy - ph]);
    hip(g, 0, 0, a, a, hh + ph, 12 + 2 * T, R === YELLOW ? RED : R, 0);
    if (T > 2) { var t = cor(0, -hh - ph, 0, 0); ln(g, [0, t.Fy - 12 - 2 * T, 0, t.Fy - 22 - 2 * T]); }
  });
  function temple(g, R) { box(g, 0, 0, 7, 5, 7, PAPER); var c = cor(0, 0, 7, 5), d = '', i; for (i = 1; i < 4; i++) d += pl(g, [c.Lx + i * 3.5, c.Ly + i * 3.5 * K, c.Lx + i * 3.5, c.Ly + i * 3.5 * K - 7]); add(g, 'ln', d); gable(g, 0, 0, 7, 5, 7, 4, R, PAPER, 1); }
  function cloud(g, x, y, s, col) { add(g, col, P(g, ['M', x - 14 * s, y + 4 * s, 'Q', x - 18 * s, y - 4 * s, x - 8 * s, y - 4 * s, 'Q', x - 6 * s, y - 12 * s, x + 2 * s, y - 10 * s, 'Q', x + 8 * s, y - 14 * s, x + 11 * s, y - 5 * s, 'Q', x + 18 * s, y - 3 * s, x + 14 * s, y + 4 * s, 'z'])); }
  def('theos', 'mountain temple', function (g, T, R, lit) {
    if (T === 1) { mound(g); box(g, 2, -4, 5, 4, 6, PAPER); top(g, 2, -4, 5, 4, 6, DIRT); flame(g, 2, -10, 0.6); return; }
    var w = [0, 28, 36, 44][T - 1], h = [0, 30, 44, 60][T - 1], s = [0, 0.75, 0.95, 1.15][T - 1];
    add(g, PAPER, pg(g, [-w, 8, -w * 0.3, -h * 0.6, 0, -h, w * 0.45, -h * 0.55, w, 8])); add(g, 'sh', pg(g, [0, -h, w * 0.45, -h * 0.55, w, 8, w * 0.2, 8]));
    add(g, TREE, pg(g, [-w, 8, -w * 0.6, -h * 0.3, -w * 0.25, -h * 0.25, w * 0.3, -h * 0.2, w * 0.7, -h * 0.15, w, 8]));
    if (T > 2) cloud(g, -w * 0.45, -h * 0.45, 0.7, PAPER);
    at(g, 0, -h + 3, s, function (g) { temple(g, T > 3 ? YELLOW : R); });
    if (T > 2) cloud(g, w * 0.5, -h * 0.35, 0.8, PAPER);
    if (T > 3) { cloud(g, -22, -h - 8, 0.8, MUTED); add(g, YELLOW, pg(g, [-24, -h - 6, -18, -h - 6, -22, -h + 6, -16, -h + 6, -28, -h + 22, -24, -h + 8, -29, -h + 8])); }
  });
  function amphora(g, x, y, h) {
    var w = h * 0.36;
    add(g, DIRT, P(g, ['M', x - w * 0.35, y, 'Q', x - w * 1.3, y - h * 0.45, x - w * 0.5, y - h * 0.8, 'L', x - w * 0.3, y - h * 0.92, 'L', x - w * 0.45, y - h, 'L', x + w * 0.45, y - h, 'L', x + w * 0.3, y - h * 0.92, 'L', x + w * 0.5, y - h * 0.8, 'Q', x + w * 1.3, y - h * 0.45, x + w * 0.35, y, 'z']));
    add(g, 'ln', P(g, ['M', x - w * 0.45, y - h * 0.86, 'Q', x - w * 1.15, y - h * 0.95, x - w * 0.85, y - h * 0.62, 'M', x + w * 0.45, y - h * 0.86, 'Q', x + w * 1.15, y - h * 0.95, x + w * 0.85, y - h * 0.62,
      'M', x - w * 0.88, y - h * 0.52, 'Q', x, y - h * 0.44, x + w * 0.88, y - h * 0.52, 'M', x - w * 0.82, y - h * 0.34, 'Q', x, y - h * 0.26, x + w * 0.82, y - h * 0.34]));
  }
  def('demos', 'voting urn', function (g, T, R, lit) {
    var h = [18, 30, 44, 60][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 1) { box(g, 0, 0, 8, 8, 3, PAPER); top(g, 0, 0, 8, 8, 3, DIRT); }
    amphora(g, 0, T > 1 ? -2 : 2, h);
    if (T > 2) { var dy = -2; add(g, 'k', P(g, ['M', -3, dy, 'L', -3, dy - 9, 'Q', 0, dy - 13, 3, dy - 9, 'L', 3, dy, 'z']) + el(g, -7, dy - h * 0.38, 1.8, 2.4) + el(g, 7, dy - h * 0.38, 1.8, 2.4)); }
    var pts = [[-16, 10, 14, 8], [-20, 8, 20, 6, -10, 18, 12, 18], [-26, 6, 24, 4, -16, 18, 16, 18, -2, 22, 30, 14], [-30, 4, 30, 2, -20, 16, 20, 16, -8, 22, 8, 22, -34, 14, 34, 12]][T - 1];
    crowd(g, pts.filter(function (v, i) { return (i >> 1) % 2 === 0; }), BLUE); crowd(g, pts.filter(function (v, i) { return (i >> 1) % 2 === 1; }), RED);
  });
  function owl(g, x, y, s) {
    add(g, DIRT, el(g, x, y - 10 * s, 8 * s, 10 * s) + pg(g, [x - 7 * s, y - 15 * s, x - 6.5 * s, y - 23 * s, x - 2 * s, y - 18 * s]) + pg(g, [x + 7 * s, y - 15 * s, x + 6.5 * s, y - 23 * s, x + 2 * s, y - 18 * s]));
    add(g, PAPER, el(g, x, y - 7 * s, 5 * s, 6 * s));
    add(g, YELLOW, el(g, x - 3.4 * s, y - 14.5 * s, 3.2 * s, 3.2 * s) + el(g, x + 3.4 * s, y - 14.5 * s, 3.2 * s, 3.2 * s));
    add(g, 'k', el(g, x - 3.4 * s, y - 14.5 * s, 1.3 * s, 1.3 * s) + el(g, x + 3.4 * s, y - 14.5 * s, 1.3 * s, 1.3 * s) + pg(g, [x - 1.2 * s, y - 12.5 * s, x + 1.2 * s, y - 12.5 * s, x, y - 10 * s]));
  }
  function books(g, x, y) { box(g, x, y, 6, 3, 2.5, RED); box(g, x, y - 2.5, 5.5, 3, 2.5, BLUE); box(g, x, y - 5, 6, 3, 2.5, YELLOW); top(g, x, y - 5, 6, 3, 2.5, YELLOW); }
  def('gnosis', 'owl tower', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 2, 3, 3, 10, DIRT); top(g, 0, 2, 3, 3, 10, DIRT); owl(g, 0, -8, 0.7); books(g, 14, 10); return; }
    var a = [0, 7, 9, 10][T - 1], h = [0, 26, 38, 50][T - 1], b = [0, -2, a, a];
    if (T > 3) plinth(g, 22, 4);
    box(g, 0, -2, a, a, h, PAPER); door(g, b, 0.5); wl(g, b, 0.5, h * 0.6, 4, 7, lit); wr(g, b, 0.5, h * 0.45, 4, 7, lit); top(g, 0, -2, a, a, h, DIRT); teeth(g, 0, -2, a, a, h, PAPER);
    owl(g, 0, -2 - h + 1, [0, 1, 1.2, 1.65][T - 1]);
    if (T > 2) cab(g, -20, 10, 9, 8, 13, R, lit, 'g');
    if (T > 3) books(g, 22, 14);
  });
  function figure(g, x, y, s, col, sp) {
    sp = sp || 1;
    var d = pg(g, [x - 5 * s * sp, y, x - 2.5 * s * sp, y, x - 0.5 * s, y - 14 * s, x - 3.8 * s, y - 14 * s]) + pg(g, [x + 5 * s * sp, y, x + 2.5 * s * sp, y, x + 0.5 * s, y - 14 * s, x + 3.8 * s, y - 14 * s])
      + pg(g, [x - 4.5 * s, y - 13 * s, x + 4.5 * s, y - 13 * s, x + 5 * s, y - 25 * s, x - 5 * s, y - 25 * s])
      + pg(g, [x + 4.5 * s, y - 25 * s, x + 11 * s, y - 34 * s, x + 9 * s, y - 36 * s, x + 3.5 * s, y - 22 * s])
      + pg(g, [x - 5 * s, y - 25 * s, x - 8 * s, y - 15 * s, x - 6 * s, y - 15 * s, x - 3.5 * s, y - 22 * s]) + el(g, x, y - 29 * s, 3.3 * s, 3.8 * s);
    add(g, col, d); ln(g, [x + 10 * s, y - 35 * s, x + 12 * s, y - 47 * s]); flame(g, x + 12 * s, y - 46 * s, 0.35 * s);
  }
  def('anthrop', 'colossus', function (g, T, R, lit) {
    if (T < 4) { var a = [5, 6, 8][T - 1], h = [8, 12, 16][T - 1]; if (T > 2) { box(g, 0, 0, 13, 13, 3, DIRT); top(g, 0, 0, 13, 13, 3, DIRT); lift(g, -3); } box(g, 0, 0, a, a, h, PAPER); top(g, 0, 0, a, a, h, DIRT); figure(g, 0, -h, [0.5, 0.75, 1.05][T - 1], PAPER); return; }
    add(g, WATER, el(g, 0, 10, 16, 8));
    box(g, -22, 0, 5, 5, 20, PAPER); top(g, -22, 0, 5, 5, 20, DIRT); box(g, 22, 0, 5, 5, 20, PAPER); top(g, 22, 0, 5, 5, 20, DIRT);
    figure(g, 0, -20, 1.6, PAPER, 2.75);
  });
  function burst(g, x, y, r, col) { var d = '', e = '', i; for (i = 0; i < 8; i++) { var a = 0.2 + i * Math.PI / 4; d += pl(g, [x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, x + Math.cos(a) * r, y + Math.sin(a) * r]); e += el(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.7, 1.7); } add(g, 'ln', d); add(g, col, e + el(g, x, y, r * 0.22, r * 0.22)); }
  function rack(g, x, y) { box(g, x, y, 7, 4, 4, DIRT); top(g, x, y, 7, 4, 4, DIRT); add(g, RED, pg(g, [x - 5, y - 4, x - 3, y - 4, x - 3, y - 14, x - 5, y - 14]) + pg(g, [x, y - 4, x + 2, y - 4, x + 2, y - 16, x, y - 16]) + pg(g, [x + 5, y - 3, x + 7, y - 3, x + 7, y - 13, x + 5, y - 13])); }
  def('phanein', 'fireworks tower', function (g, T, R, lit) {
    if (T === 1) { rack(g, 0, 6); burst(g, 6, -34, 9, YELLOW); return; }
    if (T === 2) { cab(g, -12, -6, 9, 8, 12, R, lit); rack(g, 12, 10); burst(g, -8, -46, 10, YELLOW); burst(g, 16, -36, 8, RED); return; }
    var a = T > 3 ? 8 : 7, h = T > 3 ? 38 : 30, b = [0, 0, a, a];
    if (T > 3) plinth(g, 22, 4);
    box(g, 0, 0, a, a, h, PAPER); door(g, b, 0.5); wr(g, b, 0.5, h * 0.5, 3, 6, lit); box(g, 0, -h, a + 2, a + 2, 3, DIRT); top(g, 0, -h, a + 2, a + 2, 3, DIRT); rack(g, 0, -h - 1);
    burst(g, -18, -h - 30, T > 3 ? 12 : 10, YELLOW); burst(g, 18, -h - 22, T > 3 ? 11 : 9, RED); burst(g, 2, -h - 44, T > 3 ? 12 : 9, BLUE);
    if (T > 3) burst(g, 30, -h - 46, 8, YELLOW);
  });
  function ballista(g) { // a giant crossbow on a turntable, aimed up and to the right
    box(g, 0, 0, 7, 6, 5, DIRT); top(g, 0, 0, 7, 6, 5, DIRT); ln(g, [0, -5, 0, -11]);
    add(g, DIRT, pg(g, [-14, -9, -13, -13, 16, -21, 15, -17]));
    add(g, 'ln', P(g, ['M', 5, -33, 'Q', 17, -21, 13, -5, 'M', 5, -33, 'L', -10, -12, 'L', 13, -5]));
    add(g, PAPER, pg(g, [-9, -13, 22, -22, 22, -20.5, -9, -11.5])); add(g, RED, pg(g, [22, -22.5, 27, -22.5, 22, -19.8]));
  }
  def('ballein', 'ballista tower', function (g, T, R, lit) {
    var s = [0.7, 0.85, 1.05, 1.3][T - 1], a = [0, 0, 10, 12][T - 1], h = [0, 0, 14, 18][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 1) cab(g, -18, -12, 8 + T, 7, 10 + 2 * T, R, lit);
    if (T > 2) { var b = [4, 2, a, a]; box(g, 4, 2, a, a, h, PAPER); door(g, b, 0.5); top(g, 4, 2, a, a, h, DIRT); teeth(g, 4, 2, a, a, h, PAPER); lift(g, -h); }
    at(g, T > 2 ? 4 : 2, T > 2 ? 2 : 6, s, ballista);
    if (T < 3) add(g, PAPER, pg(g, [14, 12, 28, 6, 28, 7.5, 14, 13.5]) + pg(g, [15, 15, 29, 9, 29, 10.5, 15, 16.5]));
    if (T > 3) { add(g, PAPER, pg(g, [30, -58, 44, -64, 44, -62.5, 30, -56.5])); ln(g, [22, -55, 28, -57]); ln(g, [20, -51, 27, -54]); }
  });
  function badge(g, x, y, w, h) {
    add(g, PAPER, pg(g, [x - w / 2, y - h, x + w / 2, y - h, x + w / 2, y, x - w / 2, y]));
    add(g, RED, pg(g, [x - w / 2, y - h, x + w / 2, y - h, x + w / 2, y - h * 0.62, x - w / 2, y - h * 0.62]));
    add(g, 'p', pg(g, [x - w * 0.3, y - h * 0.84, x + w * 0.3, y - h * 0.84, x + w * 0.3, y - h * 0.77, x - w * 0.3, y - h * 0.77]));
    add(g, 'ln', P(g, ['M', x - w * 0.35, y - h * 0.22, 'Q', x - w * 0.2, y - h * 0.5, x - w * 0.08, y - h * 0.22, 'Q', x + w * 0.05, y - h * 0.05, x + w * 0.15, y - h * 0.3, 'Q', x + w * 0.25, y - h * 0.45, x + w * 0.36, y - h * 0.2]));
  }
  def('onym', 'name-badge hall', function (g, T, R, lit) {
    if (T === 1) { ln(g, [-6, 10, -6, 2]); ln(g, [6, 10, 6, 2]); badge(g, 0, 2, 18, 12); cab(g, -20, -8, 6, 5, 9, R, lit); return; }
    var au = [0, 12, 15, 17][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 15, 20, 24][T - 1], w = [0, 22, 30, 38][T - 1], rh = 8 + au * 0.35;
    if (T > 3) plinth(g, 22, 4);
    cab(g, 0, 0, au, av, h, R, lit);
    ln(g, [-w * 0.3, -h - rh * 0.4, -w * 0.3, -h - rh - 2]); ln(g, [w * 0.3, -h - rh * 0.4, w * 0.3, -h - rh - 2]);
    badge(g, 0, -h - rh - 2, w, w * 0.64);
  });
  function knife(g, x, y, L) { add(g, PAPER, pg(g, [x, y, x + L * 0.3, y - L * 0.25, x + L * 0.3, y - L, x - 1, y - L])); add(g, DIRT, pg(g, [x - 0.5, y - L, x + L * 0.3 - 0.5, y - L, x + L * 0.3 - 0.5, y - L * 1.45, x - 0.5, y - L * 1.45])); add(g, 'k', el(g, x + L * 0.15, y - L * 1.15, 1, 1) + el(g, x + L * 0.15, y - L * 1.3, 1, 1)); }
  def('tome', 'split house', function (g, T, R, lit) {
    var au = [5, 7, 8, 9][T - 1], av = [7, 9, 11, 12][T - 1], h = [10, 16, 26, 36][T - 1], gap = 3 + T, u = au + gap / 2;
    if (T > 3) plinth(g, 22, 4);
    [-u, u].forEach(function (uu, i) {
      var cx = uu, cy = K * uu, b = [cx, cy, au, av]; box(g, cx, cy, au, av, h, PAPER);
      if (i) door(g, b, 0.45); wl(g, b, i ? 0.8 : 0.5, h * 0.45, 4, 6, lit); if (!i) wr(g, b, 0.5, h * 0.45, 4, 6, lit); if (T > 2) wl(g, b, 0.5, h * 0.75, 4, 6, lit);
      gable(g, cx, cy, au, av, h, 8 + 2 * T, R, PAPER, 2);
      if (!i) knife(g, 0, -h * 0.45, 14 + 6 * T);
    });
  });
  def('krypt', 'hidden burrow', function (g, T, R, lit) {
    var w = [16, 24, 32, 40][T - 1], h = [12, 18, 24, 30][T - 1];
    if (T > 1) chimney(g, w * 0.35, -4, h * 0.6, h * 0.75);
    if (T > 2) { ln(g, [-w * 0.3, -h, -w * 0.3, -h * 1.5]); box(g, -w * 0.3 + 2, -h * 1.5, 3, 2, 4, MUTED); }
    add(g, TREE, P(g, ['M', -w, 8, 'Q', -w * 0.8, -h * 1.25, 0, -h * 1.2, 'Q', w * 0.8, -h * 1.25, w, 8, 'z']));
    var dx = T > 3 ? -10 : -2, dr = [4.5, 5.5, 6.5, 7.5][T - 1];
    add(g, YELLOW, el(g, dx, 8 - dr - 1, dr, dr + 1)); add(g, 'k', el(g, dx + dr * 0.5, 8 - dr, 1, 1));
    if (T > 1) { var wd = el(g, dx + dr + 9, -2, 3.5, 3.5) + (T > 2 ? el(g, dx - dr - 8, -1, 3.5, 3.5) : ''); add(g, PAPER, wd); if (lit) g.lit += wd; }
    if (T > 3) { add(g, BLUE, el(g, 22, 2, 5, 6)); tr(g, -14, -h * 1.05, 0.7); tr(g, 10, -h * 1.1, 0.8, true); lantern(g, 30, -6, lit); ln(g, [30, -6, 30, 10]); }
  });
  def('theatre', 'open-air theatre', function (g, T, R, lit) {
    var n = [1, 2, 4, 5][T - 1], r0 = [14, 22, 30, 38][T - 1], y = 0, i;
    for (i = 0; i < n; i++) { var r = r0 - i * (r0 - 8) / (n + 0.5), z = (n - i) * 4; add(g, i % 2 ? DIRT : PAPER, 'M' + X(g, -r) + ' ' + Y(g, y - z) + arcTo(g, r, 1, r, y - z) + 'L' + X(g, r) + ' ' + Y(g, y) + 'L' + X(g, -r) + ' ' + Y(g, y) + 'z'); }
    var ri = r0 - n * (r0 - 8) / (n + 0.5); add(g, DIRT, el(g, 0, y + 2, ri + 2, (ri + 2) * K));
    var su = [6, 9, 12, 14][T - 1], sh = [6, 8, 10, 16][T - 1], sx = su * 0.2 + 4, sy = r0 * K * 0.55 + 6, c = cor(sx, sy, su, 2.5), d = '', j;
    box(g, sx, sy, su, 2.5, sh, PAPER); for (j = 1; j < 2 * su / 4; j++) d += pl(g, [c.Lx + j * 4, c.Ly + j * 4 * K, c.Lx + j * 4, c.Ly + j * 4 * K - sh]); add(g, 'ln', d); top(g, sx, sy, su, 2.5, sh, R);
    if (T > 3) { face(g, c.Lx + 4, c.Ly - sh - 6, 4, YELLOW, true); face(g, c.Fx - 4, c.Fy - sh - 6, 4, BLUE, false); }
  });
  function bubble(g, x, y, w, h, dots) {
    add(g, PAPER, el(g, x, y, w, h)); var t = [x - w * 0.35, y + h * 0.6, x - w * 0.75, y + h * 1.5, x - w * 0.02, y + h * 0.8];
    add(g, 'p', pg(g, t)); ln(g, [t[0], t[1], t[2], t[3], t[4], t[5]]);
    add(g, 'k', dots ? el(g, x - w * 0.4, y, 1.4, 1.4) + el(g, x, y, 1.4, 1.4) + el(g, x + w * 0.4, y, 1.4, 1.4) : pg(g, [x - 1.2, y - h * 0.6, x + 1.2, y - h * 0.6, x + 0.6, y + h * 0.15, x - 0.6, y + h * 0.15]) + el(g, x, y + h * 0.45, 1.3, 1.3));
  }
  def('rhetoric', 'speech-bubble tower', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 7, 6, 6, DIRT); top(g, 0, 4, 7, 6, 6, DIRT); at(g, 0, -2, 1, function (g) { person(g, BLUE); }); bubble(g, 14, -24, 8, 5.5, true); return; }
    if (T === 2) { cab(g, 0, 2, 12, 10, 15, R, lit); bubble(g, 10, -40, 12, 8, true); return; }
    var a = T > 3 ? 9 : 8, h = T > 3 ? 46 : 36, b = [-6, 0, a, a];
    if (T > 3) plinth(g, 22, 4);
    box(g, -6, 0, a, a, h, PAPER); door(g, b, 0.5); wl(g, b, 0.5, h * 0.6, 4, 7, lit); wr(g, b, 0.5, h * 0.5, 4, 7, lit); hip(g, -6, 0, a, a, h, 12, R, 2);
    bubble(g, 16, -h - 4, T > 3 ? 18 : 14, T > 3 ? 11 : 9, true);
    if (T > 3) bubble(g, -28, -h + 6, 8, 6, false);
  });
  function skep(g, x, y, r, h, lit) {
    add(g, YELLOW, P(g, ['M', x - r, y, 'Q', x - r * 1.1, y - h * 1.15, x, y - h, 'Q', x + r * 1.1, y - h * 1.15, x + r, y, 'Q', x, y + r * 0.45, x - r, y, 'z']));
    var d = '', f; for (f = 0.25; f < 0.9; f += 0.25) { var wf = r * Math.sqrt(1 - f * f * 0.9); d += P(g, ['M', x - wf, y - h * f, 'Q', x, y - h * f + r * 0.4, x + wf, y - h * f]); } add(g, 'ln', d);
    var dw = r * 0.18, dd = P(g, ['M', x - dw, y + r * 0.2, 'L', x - dw, y + r * 0.2 - h * 0.22, 'Q', x, y + r * 0.2 - h * 0.3, x + dw, y + r * 0.2 - h * 0.22, 'L', x + dw, y + r * 0.2, 'z']); add(g, 'k', dd); if (lit && h > 20) g.lit += dd;
  }
  function bees(g, pts) { var d = '', w = '', i; for (i = 0; i < pts.length; i += 2) { d += el(g, pts[i], pts[i + 1], 1.8, 1.3); w += pl(g, [pts[i] - 1, pts[i + 1] - 1, pts[i] - 2.5, pts[i + 1] - 3.5]); } add(g, 'ln', w); add(g, YELLOW, d); }
  def('poly', 'beehives', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    if (T === 1) { box(g, 0, 4, 6, 6, 4, DIRT); top(g, 0, 4, 6, 6, 4, DIRT); skep(g, 0, 0, 7, 11); bees(g, [12, -12, 16, -6, 10, -20]); return; }
    if (T === 2) { box(g, 0, 2, 20, 4, 4, DIRT); top(g, 0, 2, 20, 4, 4, DIRT); [-14, 0, 14].forEach(function (u) { skep(g, u, -2 + K * u, 6.5, 11); }); bees(g, [20, -16, 26, -8, -20, -20, 4, -24, 12, -22]); return; }
    var r = T > 3 ? 19 : 14, h = T > 3 ? 40 : 28;
    skep(g, 0, 0, r, h, lit); if (T > 3) cwin(g, 0, -4, r * 0.9, h * 0.45, 2, 3, 4, lit);
    skep(g, -24, 12, 5.5, 9); skep(g, 24, 14, 5.5, 9);
    bees(g, T > 3 ? [22, -30, 28, -22, -24, -34, -16, -46, 14, -52, 4, -58, 30, -40, -30, -20, 34, -10, -34, -6] : [18, -22, 24, -14, -20, -28, 10, -36, -8, -40, 26, -30, -26, -10]);
  });
  def('polis', 'town hall', function (g, T, R, lit) {
    if (T === 4) { at(g, 0, 0, 0.53, function (g) { hall(g, lit); }); return; }
    var au = [10, 15, 18][T - 1], av = [9, 11, 13][T - 1], h = [12, 16, 20][T - 1], b = [0, 0, au, av], rh = [9, 11, 12][T - 1];
    box(g, 0, 0, au, av, h, PAPER); door(g, b, 0.5); wl(g, b, 0.2, h * 0.45, 4, 7, lit); wl(g, b, 0.8, h * 0.45, 4, 7, lit); wr(g, b, 0.5, h * 0.45, 5, 7, lit);
    hip(g, 0, 0, au, av, h, rh, R, 2);
    var th = [5, 9, 20][T - 1], ta = [2.5, 4, 6][T - 1], tz = h + rh * 0.55; box(g, 0, -tz, ta, ta, th, PAPER);
    if (T > 1) { add(g, PAPER, el(g, -ta, -tz + ta * K - th * 0.55, ta * 0.8, ta * 0.9)); ln(g, [-ta, -tz + ta * K - th * 0.55 - ta * 0.6, -ta, -tz + ta * K - th * 0.55, -ta + ta * 0.4, -tz + ta * K - th * 0.55 + ta * 0.3]); }
    hip(g, 0, -tz, ta, ta, th, ta * 1.8, BLUE, 1); if (T > 2) pflag(g, 0, -tz - th - ta * 1.8, 12, RED);
  });
  function barrel(g, x, y, s) {
    add(g, DIRT, P(g, ['M', x - 9 * s, y - 1 * s, 'Q', x - 10 * s, y - 6 * s, x - 9 * s, y - 11 * s, 'L', x + 5 * s, y - 11 * s, 'L', x + 5 * s, y - 1 * s, 'z']) + el(g, x + 5 * s, y - 6 * s, 3 * s, 5 * s));
    add(g, 'k', el(g, x + 5 * s, y - 6 * s, 1.8 * s, 3.2 * s));
    add(g, 'ln', P(g, ['M', x - 4 * s, y - 11 * s, 'Q', x - 3 * s, y - 6 * s, x - 4 * s, y - 1 * s, 'M', x + 1 * s, y - 11 * s, 'Q', x + 2 * s, y - 6 * s, x + 1 * s, y - 1 * s]));
  }
  def('schools', 'stoa and barrel', function (g, T, R, lit) {
    if (T === 1) { barrel(g, 0, 8, 0.9); ln(g, [14, 8, 14, -6]); add(g, YELLOW, el(g, 14, -8, 2.2, 2.6)); tr(g, -16, -2, 0.8); return; }
    var au = [0, 13, 17, 19][T - 1], av = [0, 5, 6, 7][T - 1], h = [0, 13, 16, 24][T - 1], c = cor(0, -6, au, av), d = '', i, j;
    if (T > 3) { plinth(g, 22, 4); tr(g, -34, -10, 0.8); tr(g, 32, -16, 0.8); }
    box(g, 0, -6, au, av, h, PAPER);
    var fl = T > 3 ? [[0, h / 2 - 1], [h / 2 + 1, h - 3]] : [[0, h - 3]];
    fl.forEach(function (f) { add(g, 'sh', lq(g, c, 2, 2 * au - 2, f[0], f[1])); });
    for (j = 0; j < fl.length; j++) for (i = 1; i < 2 * au / 4.5; i++) d += lq(g, c, i * 4.5 - 1, i * 4.5 + 1, fl[j][0], fl[j][1]); add(g, PAPER, d);
    hip(g, 0, -6, au, av, h, 6, R, 2);
    barrel(g, -8, 20, T > 3 ? 1.2 : 1); if (T > 2) { box(g, 18, 14, 6, 2, 3, DIRT); top(g, 18, 14, 6, 2, 3, DIRT); }
  });
  def('mythb', 'promethean torch', function (g, T, R, lit) {
    if (T === 1) { ln(g, [-5, 8, 0, -8]); ln(g, [5, 8, 0, -8]); ln(g, [0, 10, 0, -8]); add(g, DIRT, half(g, 0, -8, 6, 3.5)); flame(g, 0, -8, 0.8); return; }
    var h = [0, 22, 34, 46][T - 1], r0 = [0, 3.5, 4, 4.5][T - 1], r1 = [0, 4, 6, 7][T - 1], s = [0, 1, 1.5, 2.2][T - 1];
    if (T > 3) { plinth(g, 22, 4); [-26, 26].forEach(function (x) { ln(g, [x - 4, 10, x, -4]); ln(g, [x + 4, 10, x, -4]); add(g, DIRT, half(g, x, -4, 5, 3)); flame(g, x, -4, 0.6); }); }
    if (T > 2) { box(g, 0, 0, 9, 9, 6, PAPER); top(g, 0, 0, 9, 9, 6, DIRT); lift(g, -6); }
    cyl(g, 0, 0, r0, r1, h, T > 2 ? DIRT : PAPER); if (T === 2) { ln(g, [-1.5, 1, -1.5, -h + 1]); ln(g, [1.5, 1, 1.5, -h + 1]); }
    cyl(g, 0, -h, r1 + 1, r1 + 3, 5, YELLOW); add(g, 'k', el(g, 0, -h - 5, r1 + 3, (r1 + 3) * K));
    flame(g, 0, -h - 4, s);
  });

  function tophat(g, x, y, r, h, lit) {
    add(g, MUTED, el(g, x, y, r + 7, (r + 7) * K)); cyl(g, x, y - 1, r, r + 1, h, MUTED); cyl(g, x, y - 2, r + 0.05, r + 0.2, 5, RED); add(g, MUTED, el(g, x, y - h - 1, r + 1, (r + 1) * K));
    var d = pg(g, [x - 2.5, y + r * K - 2, x + 2.5, y + r * K - 2, x + 2.5, y + r * K - 11, x - 2.5, y + r * K - 11]); add(g, YELLOW, d);
    if (h > 18) { var w = ''; [[-0.45, 0.5], [0.45, 0.5], [-0.45, 0.78], [0.45, 0.78], [0, 0.78]].slice(0, h > 28 ? 5 : 2).forEach(function (q) { var wx = x + q[0] * r, wy = y + Math.sqrt(1 - q[0] * q[0]) * r * K - h * q[1]; w += pg(g, [wx - 1.8, wy, wx + 1.8, wy, wx + 1.8, wy - 5, wx - 1.8, wy - 5]); }); add(g, YELLOW, w); if (lit) g.lit += w; }
  }
  def('frmanner', 'top-hat house', function (g, T, R, lit) {
    var r = [8, 11, 13, 16][T - 1], h = [14, 22, 30, 40][T - 1];
    if (T > 3) { plinth(g, 22, 4); cab(g, -26, 6, 7, 6, 10, R, lit, 'm'); }
    tophat(g, 2, 0, r, h, lit);
    if (T > 2) { add(g, RED, pg(g, [2 + r * 0.6, r * K - 6, 2 + r * 0.6 + 7, r * K - 10, 2 + r * 0.6 + 7, r * K - 2, 2 + r * 0.6, r * K - 6]) + pg(g, [2 + r * 0.6, r * K - 6, 2 + r * 0.6 - 7, r * K - 10, 2 + r * 0.6 - 7, r * K - 2])); }
    if (T > 3) { ln(g, [26, 14, 30, -24]); add(g, 'ln', P(g, ['M', 30, -24, 'Q', 31, -30, 36, -28])); add(g, YELLOW, el(g, 26, 15, 2, 1.5)); }
  });
  function parasol(g, x, y, s, col) { ln(g, [x, y, x, y - 14 * s]); add(g, PAPER, el(g, x, y - 5 * s, 4 * s, 2 * s)); cone(g, x, y, 9 * s, 14 * s, 4 * s, col); }
  function awning(g, c, d0, d1, z, col) {
    var i, n = 6, a = '', b = '';
    for (i = 0; i < n; i++) { var e0 = d0 + (d1 - d0) * i / n, e1 = d0 + (d1 - d0) * (i + 1) / n, q = pg(g, [c.Lx + e0, c.Ly + e0 * K - z, c.Lx + e1, c.Ly + e1 * K - z, c.Lx + e1 - 6, c.Ly + e1 * K - z + 6 * K + 4, c.Lx + e0 - 6, c.Ly + e0 * K - z + 6 * K + 4]); if (i % 2) a += q; else b += q; }
    add(g, col, b); add(g, PAPER, a);
  }
  def('frpeople', 'pavement café', function (g, T, R, lit) {
    if (T === 1) { cab(g, -14, -8, 7, 6, 10, R, lit, 'm'); parasol(g, 8, 8, 1, RED); return; }
    var au = [0, 12, 15, 17][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 18, 24, 30][T - 1], b = [-4, -10, au, av], c = cor(-4, -10, au, av);
    if (T > 3) plinth(g, 22, 4);
    box(g, -4, -10, au, av, h, PAPER); door(g, b, 0.85); wl(g, b, 0.35, 2, 9, 8, lit); wr(g, b, 0.5, h * 0.6, 5, 7, lit); if (T > 2) { wl(g, b, 0.3, h * 0.65, 5, 7, lit); wl(g, b, 0.7, h * 0.65, 5, 7, lit); }
    awning(g, c, 3, 2 * au - 3, 14, RED); mansard(g, -4, -10, au, av, h, 12, R, 2); if (T > 3) chimney(g, -2, -14, h + 6, 12);
    var P2 = [[-16, 14, YELLOW], [4, 20, RED], [-30, 8, RED], [20, 14, YELLOW]].slice(0, T);
    P2.forEach(function (q) { parasol(g, q[0], q[1], 0.9, q[2]); });
    if (T > 3) crowd(g, [-6, 22], BLUE);
  });
  def('frmood', 'rain-cloud garret', function (g, T, R, lit) {
    var a = [8, 9, 9, 9][T - 1], h = [11, 26, 38, 48][T - 1], s = [0.6, 0.8, 1.1, 1.4][T - 1], top0, d = '', i;
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) add(g, WATER, el(g, -20, 14, 7, 3) + el(g, 18, 18, 6, 2.6));
    if (T < 4) { cab(g, 0, 4, a, a - 1, h, R, lit, 'm', 10); top0 = 4 - h - 14; }
    else { var b = [0, 2, a, a]; box(g, 0, 2, a, a, h, PAPER); door(g, b, 0.5); wl(g, b, 0.5, h * 0.6, 3, 8, lit); wr(g, b, 0.5, h * 0.45, 3, 8, lit); hip(g, 0, 2, a, a, h, 26, MUTED, 2); top0 = 2 - h - 26; }
    var cy = top0 - 8 * s; cloud(g, 2, cy, s, MUTED);
    for (i = 0; i < 6; i++) { var x = 2 - 12 * s + i * 4.8 * s; d += pl(g, [x, cy + 6 * s, x - 3, cy + 6 * s + 9 + (i % 2) * 5]); } add(g, 'lb', d);
  });
  function booth(g, x, y, s, R) {
    var au = 7 * s, av = 4 * s, h = 26 * s, c = cor(x, y, au, av), d = '', i;
    box(g, x, y, au, av, h, PAPER);
    for (i = 0; i < 4; i++) d += lq(g, c, (i * 2 + 0.5) * au / 4, (i * 2 + 1.5) * au / 4, 0, h * 0.6); add(g, RED, d);
    add(g, 'k', lq(g, c, au * 0.35, au * 1.65, h * 0.66, h * 0.92));
    var px = c.Lx + au, py = c.Ly + au * K - h * 0.68; add(g, PAPER, el(g, px, py - 2.6 * s, 2.6 * s, 2.8 * s)); add(g, RED, pg(g, [px - 2.6 * s, py - 4 * s, px + 2.6 * s, py - 4 * s, px + 3.5 * s, py - 9 * s]));
    hip(g, x, y, au, av, h, 6 * s, R, 1.5); pflag(g, x, y - h - 6 * s, 8, YELLOW);
  }
  def('frwit', 'puppet theatre', function (g, T, R, lit) {
    var s = [0.65, 0.9, 1.2, 1.6][T - 1];
    if (T > 3) { plinth(g, 22, 4); add(g, 'ln', P(g, ['M', -40, -26, 'Q', -14, -10, 10, -50, 'M', 10, -50, 'Q', 26, -30, 40, -20])); add(g, YELLOW, pg(g, [-32, -21, -28, -20, -30, -15]) + pg(g, [-20, -19, -16, -19, -18, -14]) + pg(g, [28, -27, 32, -25, 29, -21])); }
    booth(g, 0, -2, s, R);
    if (T > 1) { box(g, -18, 16, 7, 2, 3, DIRT); top(g, -18, 16, 7, 2, 3, DIRT); }
    if (T > 2) crowd(g, T > 3 ? [-24, 20, -12, 24, 8, 22, 20, 18] : [-20, 22, -8, 24, 10, 20], BLUE);
  });
  def('frpolitics', 'embassy', function (g, T, R, lit) {
    var cols = [BLUE, RED, YELLOW, PAPER, BLUE];
    function poles(list) { list.forEach(function (p, i) { pflag(g, p[0], p[1], p[2], cols[i]); }); }
    if (T === 1) { cab(g, 6, 2, 5, 5, 13, R, lit); poles([[-12, 8, 24]]); return; }
    var au = [0, 14, 18, 20][T - 1], av = [0, 11, 11, 12][T - 1], h = [0, 22, 24, 26][T - 1], b = [0, -6, au, av];
    if (T > 3) plinth(g, 22, 4);
    box(g, 0, -6, au, av, h, PAPER); archL(g, cor(0, -6, au, av), au - 4, au + 4, 12); wl(g, b, 0.2, h * 0.55, 4, 7, lit); wl(g, b, 0.8, h * 0.55, 4, 7, lit); wr(g, b, 0.3, h * 0.55, 4, 7, lit); wr(g, b, 0.7, h * 0.55, 4, 7, lit);
    mansard(g, 0, -6, au, av, h, 12, R, 2);
    if (T > 3) { cyl(g, 0, -6 - h - 10, 6, 6, 6, PAPER); dome(g, 0, -6 - h - 10, 6, 6, R); }
    var n = [0, 2, 3, 5][T - 1], list = [], i; for (i = 0; i < n; i++) { var u = -18 + i * 36 / Math.max(1, n - 1); if (n === 2) u = i ? 10 : -10; list.push([u - 20, K * (u + 20), 26 + (i % 2) * 2]); }
    poles(list);
  });
  function easel(g, x, y, s) {
    ln(g, [x - 6 * s, y, x, y - 22 * s, x + 6 * s, y]); ln(g, [x, y - 22 * s, x + 1 * s, y + 1 * s]);
    add(g, PAPER, pg(g, [x - 7 * s, y - 8 * s, x + 7 * s, y - 8 * s, x + 7 * s, y - 20 * s, x - 7 * s, y - 20 * s]));
    add(g, RED, el(g, x - 3 * s, y - 13 * s, 2 * s, 2 * s)); add(g, BLUE, el(g, x + 3 * s, y - 16 * s, 2.4 * s, 1.6 * s)); add(g, YELLOW, el(g, x + 1 * s, y - 11 * s, 1.6 * s, 1.6 * s));
  }
  function palette(g, x, y, s) {
    add(g, DIRT, P(g, ['M', x - 14 * s, y, 'Q', x - 14 * s, y - 10 * s, x, y - 10 * s, 'Q', x + 14 * s, y - 10 * s, x + 14 * s, y - 2 * s, 'Q', x + 14 * s, y + 6 * s, x + 4 * s, y + 5 * s, 'Q', x + 1 * s, y + 2 * s, x - 3 * s, y + 5 * s, 'Q', x - 14 * s, y + 9 * s, x - 14 * s, y, 'z']));
    add(g, 'k', el(g, x + 5 * s, y - 1 * s, 2 * s, 1.6 * s));
    add(g, RED, el(g, x - 8 * s, y - 4 * s, 2.4 * s, 2 * s)); add(g, BLUE, el(g, x - 2 * s, y - 6.5 * s, 2.4 * s, 2 * s)); add(g, YELLOW, el(g, x + 5 * s, y - 6 * s, 2.4 * s, 2 * s) + el(g, x - 8 * s, y + 3 * s, 2.2 * s, 1.8 * s));
  }
  def('frart', 'atelier', function (g, T, R, lit) {
    if (T === 1) { easel(g, 0, 8, 0.9); box(g, 12, 10, 2.5, 2.5, 6, DIRT); top(g, 12, 10, 2.5, 2.5, 6, DIRT); return; }
    var au = [0, 12, 15, 18][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 16, 22, 26][T - 1];
    if (T > 3) plinth(g, 22, 4);
    var b = cab(g, -4, -8, au, av, h, R, lit, 'm'), c = cor(-4, -8 - h, au + 2, av + 2);
    add(g, WATER, pg(g, [c.Lx + 4, c.Ly + 4 * K, c.Fx - 4, c.Fy - 4 * K, c.Fx - 4 + 6, c.Fy - 4 * K - 9 * K - 7, c.Lx + 10, c.Ly + 4 * K - 9 * K - 7]));
    if (T > 2) { ln(g, [-4, -8 - h - 14, -4, -8 - h - 20]); palette(g, -4, -8 - h - 26, T > 3 ? 1.4 : 0.95); }
    if (T > 3) { add(g, DIRT, pg(g, [10, -8 - h - 30, 12, -8 - h - 31, 20, -8 - h - 52, 18, -8 - h - 53])); add(g, RED, pg(g, [18, -8 - h - 53, 20, -8 - h - 52, 22, -8 - h - 58])); }
    easel(g, 18, 18, 0.8);
  });
  function cake(g, x, y, rs, th, lit) {
    var z = 0; rs.forEach(function (r, i) { cyl(g, x, y - z, r, r, th, YELLOW); add(g, PAPER, el(g, x, y - z - th, r + 0.8, (r + 0.8) * K)); add(g, 'ln', ring(g, x, y - z - th * 0.45, r)); if (i === 0 && th > 8) cwin(g, x, y - z, r, 2, 4, 2.5, 5, lit); z += th; });
    disc(g, RED, x, y - z - 3, 2.6); ln(g, [x, y - z - 5.5, x + 2, y - z - 9]);
    return z;
  }
  def('frfood', 'patisserie', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 6, 8, 6, 6, DIRT); top(g, 0, 6, 8, 6, 6, PAPER); cake(g, 0, 2, [5], 5); return; }
    if (T === 2) { var rh = 8 + 12 * 0.35; cab(g, -2, -4, 12, 10, 16, R, lit, 'm'); cake(g, -2, -4 - 16 - 12, [7, 4.5], 5); return; }
    if (T > 3) plinth(g, 22, 4);
    var z = cake(g, 0, 0, T > 3 ? [19, 14, 9] : [16, 11], T > 3 ? 13 : 12, lit);
    add(g, 'k', pg(g, [-3, (T > 3 ? 19 : 16) * K, 3, (T > 3 ? 19 : 16) * K, 3, (T > 3 ? 19 : 16) * K - 9, -3, (T > 3 ? 19 : 16) * K - 9]));
    if (T > 3) { var d = '', f = ''; [-6, -2, 3, 7].forEach(function (x, i) { var yy = -z + Math.abs(x) * 0.15 - 1 + (i % 2); d += pl(g, [x, yy, x, yy - 6]); f += el(g, x, yy - 8, 1.2, 1.8); }); add(g, 'ln', d); add(g, YELLOW, f); }
  });
  function starfort(g, n, R1, R2, h, col) {
    var pts = [], i, d = '', t = [];
    for (i = 0; i < 2 * n; i++) { var r = i % 2 ? R2 : R1, a = i * Math.PI / n + 0.3, u = r * Math.cos(a), v = r * Math.sin(a); pts.push([u - v, K * (u + v)]); }
    for (i = 0; i < 2 * n; i++) { var p = pts[i], q = pts[(i + 1) % (2 * n)], nx = q[1] - p[1], ny = p[0] - q[0]; if (nx * (p[0] + q[0]) + ny * (p[1] + q[1]) < 0) ny = -ny; if (ny > 0) d += pg(g, [p[0], p[1], q[0], q[1], q[0], q[1] - h, p[0], p[1] - h]); }
    add(g, PAPER, d); pts.forEach(function (p) { t.push(p[0], p[1] - h); }); add(g, col, pg(g, t));
  }
  function cannon(g, x, y) { add(g, MUTED, pg(g, [x - 2, y - 3, x + 9, y - 7, x + 9.5, y - 4.5, x - 1, y])); disc(g, DIRT, x, y - 1, 2.6); }
  def('frwar', 'star fort', function (g, T, R, lit) {
    var n = [4, 4, 5, 6][T - 1], R1 = [14, 21, 26, 31][T - 1], R2 = [10, 11, 15, 19][T - 1], h = [5, 6, 7, 8][T - 1];
    starfort(g, n, R1, R2, h, GRASS);
    if (T > 1) cab(g, -2, -h - 2, [0, 7, 8, 9][T - 1], 6, 9, R, lit);
    if (T > 2) { var tx = 10, ty = -h + 4; box(g, tx, ty, 4, 4, 20 + 4 * T, PAPER); teeth(g, tx, ty, 4, 4, 20 + 4 * T, PAPER); if (T > 3) pflag(g, tx, ty - 32 - 6, 12, BLUE); }
    cannon(g, -R1 * 0.55, -h + R1 * 0.3); if (T > 2) cannon(g, R1 * 0.4, -h + R1 * 0.42); if (T > 3) cannon(g, -R1 * 0.95, -h - 2);
  });
  function swan(g, x, y, s) {
    add(g, PAPER, P(g, ['M', x - 9 * s, y - 4 * s, 'Q', x - 8 * s, y + 3 * s, x + 1 * s, y + 3 * s, 'Q', x + 9 * s, y + 2 * s, x + 8 * s, y - 4 * s, 'z']) + P(g, ['M', x + 4.5 * s, y - 4 * s, 'Q', x + 9 * s, y - 10 * s, x + 5 * s, y - 13 * s, 'Q', x + 4 * s, y - 17 * s, x + 8 * s, y - 17 * s, 'L', x + 9 * s, y - 15 * s, 'Q', x + 7 * s, y - 15 * s, x + 7.5 * s, y - 13 * s, 'Q', x + 11.5 * s, y - 9 * s, x + 7.5 * s, y - 4 * s, 'z']));
    add(g, RED, pg(g, [x + 8.5 * s, y - 16.8 * s, x + 12 * s, y - 15.5 * s, x + 8.8 * s, y - 15 * s]) + pg(g, [x - 5 * s, y - 4 * s, x + 2 * s, y - 4 * s, x + 1 * s, y - 1 * s, x - 4 * s, y - 1 * s]));
    ln(g, [x - 7 * s, y - 2 * s, x - 2 * s, y + 1 * s]);
  }
  def('frlove', 'swan-boat tunnel', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 3);
    add(g, WATER, el(g, -6, 12, [18, 22, 26, 28][T - 1], [7, 8, 9, 9][T - 1]));
    if (T > 1) {
      var au = [0, 12, 14, 16][T - 1], av = [0, 9, 10, 11][T - 1], h = [0, 15, 18, 22][T - 1], x = 8, y = -8, c = cor(x, y, au, av);
      if (T > 2) { cyl(g, c.Bx, c.By + 2, 4, 4, h + 10, PAPER); cone(g, c.Bx, c.By + 2, 5, h + 10, 12, R); }
      box(g, x, y, au, av, h, PAPER); archL(g, c, au - 6, au + 6, h * 0.45); add(g, WATER, lq(g, c, au - 5, au + 5, 0, 2));
      gable(g, x, y, au, av, h, 10, R, PAPER, 2);
      if (T > 2) { cyl(g, c.Lx, c.Ly + 2, 4, 4, h + 8, PAPER); cone(g, c.Lx, c.Ly + 2, 5, h + 8, 12, R); }
      if (T > 3) { cyl(g, c.Fx, c.Fy, 4.5, 4.5, h + 14, PAPER); cone(g, c.Fx, c.Fy, 5.5, h + 14, 14, R); }
    }
    swan(g, T > 1 ? -14 : -4, 14, [0.8, 0.9, 1, 1.1][T - 1]); if (T > 2) swan(g, -32, 8, 0.8);
  });
  function eiffel(g, x, y, H, w) { return P(g, ['M', x - w, y, 'Q', x - w * 0.42, y - H * 0.3, x - w * 0.16, y - H * 0.62, 'L', x - 1.5, y - H, 'L', x + 1.5, y - H, 'L', x + w * 0.16, y - H * 0.62, 'Q', x + w * 0.42, y - H * 0.3, x + w, y, 'L', x + w * 0.55, y, 'Q', x, y - H * 0.36, x - w * 0.55, y, 'z']); }
  def('frplace', 'iron tower', function (g, T, R, lit) {
    var H = [28, 48, 70, 90][T - 1], w = [8, 13, 17, 21][T - 1], d = '';
    if (T > 3) { plinth(g, 22, 3, GRASS); tr(g, -32, -6, 0.7); tr(g, 32, -4, 0.7); }
    if (T === 1) cab(g, -16, -4, 6, 5, 9, R, lit, 'm');
    var bk = eiffel(g, 4, -2.2, H, w); add(g, DIRT, bk); add(g, 'sh', bk); add(g, DIRT, eiffel(g, 0, 0, H, w));
    add(g, PAPER, pg(g, [-w * 0.62, -H * 0.24, w * 0.62 + 4, -H * 0.24 - 2.2, w * 0.62 + 4, -H * 0.24 + 0.5, -w * 0.62, -H * 0.24 + 2.7]) + pg(g, [-w * 0.24, -H * 0.56, w * 0.24 + 3, -H * 0.56 - 1.6, w * 0.24 + 3, -H * 0.56 + 0.6, -w * 0.24, -H * 0.56 + 2.2]));
    d = pl(g, [-w * 0.78, -H * 0.06, -w * 0.32, -H * 0.2]) + pl(g, [-w * 0.72, -H * 0.2, -w * 0.4, -H * 0.06]) + pl(g, [w * 0.78, -H * 0.06, w * 0.32, -H * 0.2]) + pl(g, [w * 0.72, -H * 0.2, w * 0.4, -H * 0.06])
      + pl(g, [-w * 0.3, -H * 0.3, w * 0.3, -H * 0.5]) + pl(g, [w * 0.3, -H * 0.3, -w * 0.3, -H * 0.5]) + pl(g, [0, -H, 0, -H - 6 - T]); add(g, 'ln', d);
    if (T > 2) { lantern(g, -w - 10, 2, lit); ln(g, [-w - 10, 2, -w - 10, 16]); lantern(g, w + 10, -4, lit); ln(g, [w + 10, -4, w + 10, 10]); }
  });

  function cuckoo(g, x, y, au, av, h, R, lit, k) {
    var b = [x, y, au, av], c = cor(x, y, au, av), rh = h * 0.75 + 4;
    box(g, x, y, au, av, h, PAPER); door(g, b, 0.5); if (h > 12) wl(g, b, 0.5, h * 0.55, 5, 6, lit);
    gable(g, x, y, au, av, h, rh, R, DIRT, 2.5);
    var cx = x + au, cy = y + K * au - h - rh * 0.38; add(g, PAPER, el(g, cx, cy, 4 * k, 4.2 * k)); ln(g, [cx, cy - 3 * k, cx, cy, cx + 2.2 * k, cy + 1 * k]);
    add(g, 'k', pg(g, [cx - 1.5 * k, cy + 5 * k, cx + 1.5 * k, cy + 5 * k, cx + 1.5 * k, cy + 9 * k, cx - 1.5 * k, cy + 9 * k]));
    ln(g, [cx + 1.5 * k, cy + 8 * k, cx + 6 * k, cy + 8 * k]); add(g, YELLOW, el(g, cx + 6 * k, cy + 6 * k, 2.4 * k, 1.8 * k)); add(g, RED, pg(g, [cx + 8 * k, cy + 5.5 * k, cx + 10.5 * k, cy + 6 * k, cx + 8 * k, cy + 6.8 * k]));
    var wx = [c.Fx + 2 * av * 0.25, c.Fx + 2 * av * 0.75], ey = function (px) { return c.Fy - (px - c.Fx) * K - h; };
    ln(g, [wx[0], ey(wx[0]), wx[0], ey(wx[0]) + h * 0.55]); ln(g, [wx[1], ey(wx[1]), wx[1], ey(wx[1]) + h * 0.35]);
    add(g, DIRT, el(g, wx[0], ey(wx[0]) + h * 0.55 + 3 * k, 1.8 * k, 3.4 * k) + el(g, wx[1], ey(wx[1]) + h * 0.35 + 3 * k, 1.8 * k, 3.4 * k));
    if (k > 1) { var px = c.Fx + av; ln(g, [px, ey(px), px + 2, ey(px) + h * 0.5]); add(g, YELLOW, el(g, px + 2.2, ey(px) + h * 0.5 + 2.5, 2.6 * k * 0.7, 2.6 * k * 0.7)); }
  }
  def('demind', 'cuckoo-clock chalet', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 6, 2, 2, 16, DIRT); at(g, 0, -10, 1, function (g) { cuckoo(g, -2, 0, 4, 5, 8, R, lit, 0.8); }); return; }
    var au = [0, 9, 11, 13][T - 1], av = [0, 12, 14, 16][T - 1], h = [0, 14, 18, 24][T - 1];
    if (T > 3) plinth(g, 22, 4);
    cuckoo(g, -6, -4, au, av, h, R, lit, [0, 1.1, 1.35, 1.7][T - 1]);
    if (T > 2) { var c = cor(-6, -4, au, av); ln(g, [c.Lx + 2, c.Ly + 2 * K - h * 0.45, c.Fx - 2, c.Fy - 2 * K - h * 0.45]); ln(g, [c.Lx + 2, c.Ly + 2 * K - h * 0.3, c.Fx - 2, c.Fy - 2 * K - h * 0.3]); }
    if (T > 3) add(g, TREE, el(g, -6 + au, -4 + K * au - h - (h * 0.75 + 4) - 3, 5, 3) + el(g, -6 - au, -4 - K * au - h - (h * 0.75 + 4) - 3, 4, 2.5));
  });
  function turret(g, x, y, r, h, lit) { cyl(g, x, y, r, r, h, PAPER); var w = pg(g, [x - 1, y + r * K - h * 0.7, x + 1, y + r * K - h * 0.7, x + 1, y + r * K - h * 0.7 - 5, x - 1, y + r * K - h * 0.7 - 5]); add(g, 'k', w); if (lit) g.lit += w; cone(g, x, y, r + 1.5, h, r * 3.2, BLUE); }
  def('deculture', 'fairy-tale castle', function (g, T, R, lit) {
    if (T === 1) { cab(g, -8, 2, 8, 6, 10, R, lit); turret(g, 10, 0, 5, 22, lit); return; }
    if (T > 3) { add(g, PAPER, pg(g, [-42, 8, -34, -10, -10, -16, 18, -14, 40, -6, 44, 8, 0, 16])); add(g, 'sh', pg(g, [18, -14, 40, -6, 44, 8, 14, 14])); lift(g, -12); }
    turret(g, 14, -14, 4, T > 2 ? 34 : 30, lit);
    if (T > 2) turret(g, -4, -12, 6, T > 3 ? 50 : 42, lit);
    var b = [0, 0, 12, 8]; box(g, 0, 0, 12, 8, 18, PAPER); door(g, b, 0.5); wl(g, b, 0.2, 9, 3, 6, lit); wl(g, b, 0.8, 9, 3, 6, lit); gable(g, 0, 0, 12, 8, 18, 10, R, PAPER, 1.5);
    turret(g, -18, 4, 4.5, 26, lit);
    if (T > 3) { turret(g, 18, 10, 4, 22, lit); pflag(g, -4, -12 - 50 - 19, 10, RED); }
  });
  function arrows(g, x, y, list) { var a = '', b = ''; list.forEach(function (q, i) { var p = pg(g, [x, y - q[0] - 3, x + q[1] * 13, y - q[0] - 3, x + q[1] * 17, y - q[0], x + q[1] * 13, y - q[0] + 3, x, y - q[0] + 3]); if (i % 2) b += p; else a += p; }); add(g, PAPER, a); if (b) add(g, YELLOW, b); }
  def('oeadverb', 'crossroads signpost', function (g, T, R, lit) {
    if (T > 1) { top(g, 0, 0, 40, 4, 0, DIRT); top(g, 0, 0, 4, 40, 0, DIRT); }
    if (T > 1) { var au = [0, 11, 13, 14][T - 1], h = [0, 14, 18, 22][T - 1]; cab(g, -20, -14, au, 9, h, R, lit, 'g'); if (T > 3) chimney(g, -26, -18, h + 6, 12); if (T > 2) { ln(g, [-6, -8, -2, -10]); add(g, YELLOW, pg(g, [-3, -10, 3, -12, 3, -6, -3, -4])); } }
    var ph = [24, 28, 36, 50][T - 1], px = T > 1 ? 12 : 0, py = T > 1 ? 10 : 4;
    box(g, px, py, T > 3 ? 2.6 : 1.6, T > 3 ? 2.6 : 1.6, ph, DIRT); if (T > 3) hip(g, px, py, 2.6, 2.6, ph, 5, R, 1);
    var L = [[ph - 3, 1], [ph - 9, -1], [ph - 15, 1], [ph - 21, -1], [ph - 27, 1], [ph - 33, -1], [ph - 39, 1]].slice(0, [3, 4, 5, 7][T - 1]);
    arrows(g, px, py, L);
    box(g, px - 14, py + 8, 2.5, 2, 6, PAPER); top(g, px - 14, py + 8, 2.5, 2, 6, PAPER); if (T > 3) { box(g, px + 18, py - 10, 2.5, 2, 6, PAPER); top(g, px + 18, py - 10, 2.5, 2, 6, PAPER); }
  });
  function longship(g, x, y, L, s, M) {
    add(g, DIRT, P(g, ['M', x - L, y - 7 * s, 'L', x + L, y - 7 * s, 'Q', x + L + 2 * s, y - 12 * s, x + L + 4 * s, y - 20 * s, 'L', x + L + 7 * s, y - 19 * s, 'Q', x + L + 5 * s, y - 8 * s, x + L * 0.7, y, 'Q', x, y + 3 * s, x - L * 0.7, y, 'Q', x - L - 4 * s, y - 8 * s, x - L - 6 * s, y - 17 * s, 'L', x - L - 4 * s, y - 19 * s, 'Q', x - L - 1 * s, y - 11 * s, x - L, y - 7 * s, 'z']));
    ln(g, [x - L * 0.8, y - 3 * s, x + L * 0.8, y - 3 * s]); disc(g, 'k', x + L + 5 * s, y - 18 * s, 0.9 * s);
    if (M) {
      ln(g, [x, y - 7 * s, x, y - 7 * s - M]); var W = M * 0.45, t = y - 7 * s - M + 3, bt = y - 7 * s - M * 0.3;
      add(g, PAPER, pg(g, [x - W, t, x + W, t, x + W * 1.05, bt, x - W * 1.05, bt])); add(g, RED, pg(g, [x - W * 0.6, t, x - W * 0.2, t, x - W * 0.21, bt, x - W * 0.63, bt]) + pg(g, [x + W * 0.2, t, x + W * 0.6, t, x + W * 0.63, bt, x + W * 0.21, bt]));
      var a = '', b = '', i; for (i = 0; i < 5; i++) { var sx = x - L * 0.72 + i * L * 0.36, e = el(g, sx, y - 7 * s, 2.6 * s, 2.6 * s); if (i % 2) b += e; else a += e; } add(g, YELLOW, a); add(g, BLUE, b);
    } else ln(g, [x - L * 0.4, y - 5 * s, x - L * 0.55, y + 4 * s]);
  }
  def('norse', 'longship', function (g, T, R, lit) {
    add(g, WATER, el(g, 0, 10, [20, 26, 32, 38][T - 1], [7, 8, 9, 10][T - 1]));
    if (T > 2) { var b = cab(g, -10, -14, T > 3 ? 16 : 13, 9, T > 3 ? 10 : 8, R, lit, 'g', 16); }
    longship(g, 0, 10, [12, 17, 21, 26][T - 1], [0.7, 0.85, 1, 1.2][T - 1], [0, 24, 30, 40][T - 1]);
  });
  function stone(g, x, y, h) { box(g, x, y, 2.6, 2.2, h, PAPER); }
  def('oeverb', 'standing stones', function (g, T, R, lit) {
    var r = [0, 16, 21, 24][T - 1], h = [14, 15, 18, 22][T - 1], S = [], i;
    if (T > 3) plinth(g, 22, 3, GRASS);
    function trilith(u, v) { var x = u - v, y = K * (u + v); stone(g, x - 5, y - 5 * K, h); stone(g, x + 5, y + 5 * K, h); box(g, x, y - h, 8.5, 2.4, 3.5, PAPER); top(g, x, y - h, 8.5, 2.4, 3.5, PAPER); }
    if (T === 1) { trilith(0, 0); return; }
    var n = [0, 2, 5, 6][T - 1]; for (i = 0; i < n; i++) { var t = Math.PI * (0.15 + 1.1 * i / Math.max(1, n - 1)) + (T === 2 ? 0.35 : 0); S.push([r * Math.cos(t) - r * Math.sin(t), K * (r * Math.cos(t) + r * Math.sin(t))]); }
    trilith(-r * 0.55, -r * 0.55); if (T > 3) trilith(r * 0.6, -r * 0.6);
    if (T > 2) { box(g, 0, 2, 6, 3, 3, DIRT); top(g, 0, 2, 6, 3, 3, DIRT); }
    S.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (p, i) { stone(g, p[0], p[1], h - 3 - (i % 2) * 3); });
  });
  function scarecrow(g, x, y, s) {
    ln(g, [x, y, x, y - 30 * s]); ln(g, [x - 13 * s, y - 21 * s, x + 13 * s, y - 21 * s]);
    add(g, BLUE, pg(g, [x - 5 * s, y - 9 * s, x + 5 * s, y - 9 * s, x + 5 * s, y - 18 * s, x + 12 * s, y - 19 * s, x + 12 * s, y - 23 * s, x - 12 * s, y - 23 * s, x - 12 * s, y - 19 * s, x - 5 * s, y - 18 * s]));
    add(g, RED, pg(g, [x - 3 * s, y - 15 * s, x + 1 * s, y - 15 * s, x + 1 * s, y - 11 * s, x - 3 * s, y - 11 * s]));
    add(g, YELLOW, pg(g, [x - 12 * s, y - 23 * s, x - 16 * s, y - 24 * s, x - 15 * s, y - 21 * s, x - 16 * s, y - 18 * s, x - 12 * s, y - 19 * s]) + pg(g, [x + 12 * s, y - 23 * s, x + 16 * s, y - 24 * s, x + 15 * s, y - 21 * s, x + 16 * s, y - 18 * s, x + 12 * s, y - 19 * s]) + pg(g, [x - 4 * s, y - 9 * s, x - 5 * s, y - 5 * s, x - 1 * s, y - 7 * s, x + 2 * s, y - 5 * s, x + 4 * s, y - 9 * s]));
    add(g, PAPER, el(g, x, y - 27 * s, 4 * s, 4.5 * s)); add(g, 'k', el(g, x - 1.6 * s, y - 28 * s, 0.8 * s, 0.8 * s) + el(g, x + 1.6 * s, y - 28 * s, 0.8 * s, 0.8 * s));
    add(g, DIRT, pg(g, [x - 8 * s, y - 31 * s, x + 8 * s, y - 31 * s, x + 6 * s, y - 33 * s, x + 4 * s, y - 33 * s, x + 3 * s, y - 39 * s, x - 3 * s, y - 39 * s, x - 4 * s, y - 33 * s, x - 6 * s, y - 33 * s]));
  }
  function crows(g, pts) { var d = '', i; for (i = 0; i < pts.length; i += 2) d += pg(g, [pts[i] - 4, pts[i + 1] - 2, pts[i], pts[i + 1], pts[i] + 4, pts[i + 1] - 2, pts[i], pts[i + 1] - 0.8]); add(g, 'k', d); }
  def('oecharacter', 'scarecrow field', function (g, T, R, lit) {
    var a = [10, 16, 20, 22][T - 1], c = cor(0, 0, a, a), d = '', i;
    top(g, 0, 0, a, a, 0, DIRT); for (i = 1; i < a / 3; i++) { var dd = i * 6; d += pl(g, [c.Lx + dd, c.Ly + dd * K, c.Bx + dd, c.By + dd * K]); } add(g, 'ln', d);
    if (T > 2) cab(g, -14, -12, T > 3 ? 11 : 9, 8, T > 3 ? 14 : 11, R, lit, 'g');
    if (T > 2) add(g, YELLOW, el(g, 14, 12, 3.2, 2.6) + el(g, 22, 6, 3, 2.4) + (T > 3 ? el(g, -18, 14, 3.2, 2.6) : ''));
    scarecrow(g, 4, 6, [0.75, 0.95, 1.15, 1.7][T - 1]);
    if (T > 1) crows(g, T > 3 ? [-28, -40, 26, -58, 36, -30] : T > 2 ? [-22, -30, 24, -36] : [20, -26]);
  });
  def('oehall', 'mead hall', function (g, T, R, lit) {
    var au = [11, 16, 19, 21][T - 1], av = [7, 9, 10, 11][T - 1], h = [8, 9, 10, 12][T - 1], rh = [14, 16, 18, 20][T - 1], b = [0, 0, au, av], c = cor(0, 0, au, av), d = '', i;
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) { cyl(g, -au - 4, 6, 4, 4, 7, DIRT); add(g, 'ln', ring(g, -au - 4, 2, 4)); }
    box(g, 0, 0, au, av, h, PAPER); for (i = 1; i < 2 * au / 6; i++) d += pl(g, [c.Lx + i * 6, c.Ly + i * 6 * K, c.Lx + i * 6, c.Ly + i * 6 * K - h]); add(g, 'ln', d);
    wr(g, b, 0.5, 0, 7, 9, lit);
    if (T > 1) { var a2 = '', b2 = ''; for (i = 0; i < T; i++) { var dd = 2 * au * (i + 0.7) / (T + 0.4), e = el(g, c.Lx + dd, c.Ly + dd * K - h * 0.5, 2.6, 3); if (i % 2) b2 += e; else a2 += e; } add(g, YELLOW, a2); if (b2) add(g, BLUE, b2); }
    gable(g, 0, 0, au, av, h, rh, T > 3 ? YELLOW : R, PAPER, 3);
    var ends = [[au + 3, 1], [-(au + 3), -1]].slice(0, T > 1 ? 2 : 1); ends.forEach(function (e) { var mx = e[0], my = K * e[0] - h - rh; ln(g, [mx - 6, my + 4, mx + 5, my - 9]); ln(g, [mx + 6, my + 3, mx - 5, my - 10]); });
    if (T > 2) smoke(g, 2, -h - rh - 14);
    if (T > 3) { flame(g, 24, 18, 0.7); pflag(g, -30, 14, 26, RED); }
  });
  function reeds(g, pts) { var d = '', e = '', i; for (i = 0; i < pts.length; i += 2) { d += pl(g, [pts[i], pts[i + 1], pts[i] + 1, pts[i + 1] - 12]); e += el(g, pts[i] + 1, pts[i + 1] - 12, 1.2, 2.6); } add(g, 'ln', d); add(g, DIRT, e); }
  function stilt(g, x, y, a, z, hh, R, lit) {
    var c = cor(x, y, a + 1, a + 1); ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - z]); ln(g, [c.Fx, c.Fy, c.Fx, c.Fy - z]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - z]); ln(g, [c.Lx, c.Ly, c.Fx, c.Fy - z]); ln(g, [c.Fx, c.Fy, c.Rx, c.Ry - z]);
    box(g, x, y - z, a + 2, a + 2, 2.5, DIRT); top(g, x, y - z, a + 2, a + 2, 2.5, DIRT); cab(g, x, y - z - 2.5, a, a, hh, R, lit, 'g');
  }
  def('oeland', 'fen stilt house', function (g, T, R, lit) {
    add(g, WATER, el(g, 2, 8, [20, 26, 32, 38][T - 1], [9, 11, 13, 14][T - 1]));
    if (T > 1) { add(g, DIRT, pg(g, [-34, 2, -14, 13, -12, 11, -32, 0])); ln(g, [-30, 3, -30, 9]); ln(g, [-20, 8, -20, 14]); }
    if (T > 2) stilt(g, 20, -6, 6, 10, 9, R, lit);
    stilt(g, 0, 4, [6, 9, 10, 12][T - 1], [10, 12, 13, 14][T - 1], [8, 11, 13, 15][T - 1], R, lit);
    if (T > 3) { var lx = 26, ly = 6, c = cor(lx, ly, 3, 3); ln(g, [c.Lx, c.Ly, c.Lx + 1, c.Ly - 38]); ln(g, [c.Rx, c.Ry, c.Rx - 1, c.Ry - 38]); ln(g, [c.Fx, c.Fy, c.Fx, c.Fy - 38]); box(g, lx, ly - 38, 4, 4, 6, PAPER); hip(g, lx, ly - 38, 4, 4, 6, 6, R, 2); at(g, -22, 16, 0.55, boat); }
    reeds(g, T > 2 ? [-24, 16, -20, 18, 28, 16, 32, 14, 16, 20] : [-16, 14, 18, 14, 22, 12]);
  });
  function canalhouse(g, cx, cy, au, av, h, col, R, lit) {
    var c = cor(cx, cy, au, av), b = [cx, cy, au, av], gh = au * 1.5, ax = c.Lx + au, ay = c.Ly + au * K - h - gh, i;
    box(g, cx, cy, au, av, h, col);
    add(g, R, pg(g, [c.Fx, c.Fy - h, ax, ay, ax + 2 * av, ay - 2 * av * K, c.Rx, c.Ry - h])); add(g, 'sh', pg(g, [c.Fx, c.Fy - h, ax, ay, ax + 2 * av, ay - 2 * av * K, c.Rx, c.Ry - h]));
    var q = [[0, 0], [0, 0.34], [0.33, 0.34], [0.33, 0.67], [0.6, 0.67], [0.6, 1], [1.4, 1], [1.4, 0.67], [1.67, 0.67], [1.67, 0.34], [2, 0.34], [2, 0]], pts = [];
    q.forEach(function (p) { var d = p[0] * au; pts.push(c.Lx + d, c.Ly + d * K - h - p[1] * gh); }); add(g, col, pg(g, pts));
    door(g, b, 0.5); for (i = 0; h - 8 - i * 9 > 6; i++) { wl(g, b, 0.25, h - 9 - i * 9, 3, 6, lit); wl(g, b, 0.75, h - 9 - i * 9, 3, 6, lit); }
    var hx = c.Lx + au, hy = c.Ly + au * K - h - gh * 0.8; ln(g, [hx, hy, hx - 5, hy + 5 * K]); ln(g, [hx - 5, hy + 5 * K, hx - 5, hy + 5 * K + 5]);
  }
  def('dutch', 'canal houses', function (g, T, R, lit) {
    if (T > 2) { top(g, -16, 9, 24, 3.5, 0, WATER); }
    var H = [[[0, 18, RED]], [[0, 30, RED]], [[-7, 26, BLUE], [7, 34, RED]], [[-14, 30, YELLOW], [0, 40, RED], [14, 34, BLUE]]][T - 1];
    H.forEach(function (p) { canalhouse(g, p[0], K * p[0], 6.5, T > 1 ? 10 : 8, p[1], p[2], R, lit); });
    if (T > 3) at(g, -26, 6, 0.55, boat);
  });
  function bagel(g, x, y, r) { add(g, DIRT, el(g, x, y, r, r * 0.8)); add(g, PAPER, el(g, x, y - r * 0.05, r * 0.33, r * 0.26)); add(g, 'ln', P(g, ['M', x - r * 0.7, y - r * 0.35, 'Q', x - r * 0.2, y - r * 0.7, x + r * 0.4, y - r * 0.55])); }
  function cart(g, x, y) { box(g, x, y, 9, 5, 7, DIRT); top(g, x, y, 9, 5, 7, DIRT); var c = cor(x, y, 9, 5); add(g, PAPER, el(g, c.Lx + 4, c.Ly + 4 * K, 3.5, 3.5) + el(g, c.Lx + 14, c.Ly + 14 * K, 3.5, 3.5)); ln(g, [c.Rx, c.Ry - 6, c.Rx + 8, c.Ry - 10]); bagel(g, x - 3, y - 9, 3.5); bagel(g, x + 3, y - 8, 3.5); }
  def('yiddish', 'bagel deli', function (g, T, R, lit) {
    if (T === 1) { cart(g, 0, 6); ln(g, [-14, 8, -14, -14]); bagel(g, -14, -18, 5); return; }
    var au = [0, 13, 15, 17][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 16, 26, 30][T - 1], rh = 8 + au * 0.35, r = [0, 7, 10, 14][T - 1];
    if (T > 3) plinth(g, 22, 4);
    var b = cab(g, -4, -4, au, av, h, R, lit), c = cor(-4, -4, au, av); if (T > 2) { wl(g, b, 0.3, h * 0.65, 5, 7, lit); wr(g, b, 0.5, h * 0.7, 5, 7, lit); }
    awning(g, c, 3, 2 * au - 3, 15, RED);
    ln(g, [-4 - r * 0.6, -4 - h - rh * 0.3, -4 - r * 0.6, -4 - h - rh - 2]); ln(g, [-4 + r * 0.6, -4 - h - rh * 0.3, -4 + r * 0.6, -4 - h - rh - 2]); bagel(g, -4, -4 - h - rh - 2 - r * 0.75, r);
    if (T > 2) { cyl(g, 22, 14, 4.5, 4.5, 8, DIRT); add(g, TREE, el(g, 22, 6, 4.5, 4.5 * K)); }
    if (T > 3) cart(g, -26, 16);
  });

  function orrery(g, x, y, s) {
    add(g, 'ln', el(g, x, y, 18 * s, 6 * s) + el(g, x, y, 11 * s, 3.8 * s) + pl(g, [x, y + 4.5 * s, x, y + 14 * s]));
    disc(g, YELLOW, x, y, 4.5 * s);
    disc(g, RED, x + 11 * s * Math.cos(2.4), y + 3.8 * s * Math.sin(2.4), 2 * s); disc(g, BLUE, x + 18 * s * Math.cos(-0.3), y + 6 * s * Math.sin(-0.3), 2.4 * s);
    var sx = x + 18 * s * Math.cos(3.5), sy = y + 6 * s * Math.sin(3.5); disc(g, PAPER, sx, sy, 2.6 * s); add(g, 'ln', el(g, sx, sy, 4.8 * s, 1.3 * s));
  }
  def('mytha', 'orrery hall', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 6, 5, 5, 7, DIRT); top(g, 0, 6, 5, 5, 7, DIRT); orrery(g, 0, -12, 0.55); return; }
    var au = [0, 12, 15, 17][T - 1], av = [0, 10, 12, 13][T - 1], h = [0, 14, 20, 24][T - 1], s = [0, 0.8, 1.15, 1.6][T - 1];
    if (T > 3) plinth(g, 22, 4);
    cab(g, 0, 0, au, av, h, R, lit);
    orrery(g, 0, -h - 8 - au * 0.35 - 14 * s, s);
  });
  function statueOn(g, x, y, s, hat) {
    box(g, x, y, 3.5 * s, 3.5 * s, 7 * s, PAPER); var yb = y - 7 * s;
    add(g, PAPER, pg(g, [x - 3 * s, yb, x + 3 * s, yb, x + 2.2 * s, yb - 11 * s, x - 2.2 * s, yb - 11 * s]) + el(g, x, yb - 13.5 * s, 2.5 * s, 2.8 * s));
    var ht = yb - 16 * s;
    if (hat === 1) add(g, MUTED, pg(g, [x - 3.5 * s, ht + 0.5 * s, x + 3.5 * s, ht + 0.5 * s, x + 3.5 * s, ht - 0.5 * s, x + 2 * s, ht - 0.5 * s, x + 2 * s, ht - 5 * s, x - 2 * s, ht - 5 * s, x - 2 * s, ht - 0.5 * s, x - 3.5 * s, ht - 0.5 * s]));
    if (hat === 2) add(g, YELLOW, pg(g, [x - 2.5 * s, ht + 1 * s, x + 2.5 * s, ht + 1 * s, x + 3 * s, ht - 3 * s, x + 1.2 * s, ht - 1 * s, x, ht - 3.5 * s, x - 1.2 * s, ht - 1 * s, x - 3 * s, ht - 3 * s]));
    if (hat === 3) add(g, DIRT, pg(g, [x - 4.5 * s, ht + 1 * s, x + 4.5 * s, ht + 1 * s, x, ht - 3.5 * s]));
  }
  def('people', 'statue walk', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    if (T === 2) cab(g, 10, -14, 10, 8, 13, R, lit);
    if (T > 2) { var au = T > 3 ? 19 : 17, h = T > 3 ? 22 : 18, b = [6, -10, au, 10], c = cor(6, -10, au, 10), d = '', i; box(g, 6, -10, au, 10, h, PAPER); add(g, 'sh', lq(g, c, 2, 2 * au - 2, 0, h - 3)); for (i = 1; i < 2 * au / 5; i++) d += lq(g, c, i * 5 - 1, i * 5 + 1, 0, h - 3); add(g, PAPER, d); wr(g, b, 0.5, h * 0.4, 5, 7, lit); gable(g, 6, -10, au, 10, h, 8, R, PAPER, 2); }
    var row = [[[0, 4, 1]], [[-16, 6, 1], [2, 14, 2]], [[-28, 12, 1], [-12, 20, 2], [4, 26, 3]], [[-36, 8, 1], [-24, 15, 2], [-12, 22, 3], [0, 28, 1], [12, 33, 2]]][T - 1];
    row.forEach(function (p) { statueOn(g, p[0], p[1], T > 3 ? 1 : 1.1, p[2]); });
  });
  function bookroof(g, cx, cy, au, av, h, rh, R) {
    gable(g, cx, cy, au, av, h, rh, PAPER, PAPER, 1.5); gable(g, cx, cy, au, av, h + 2, rh, R, PAPER, 3);
    ln(g, [cx - au - 3, cy - K * (au + 3) - h - 2 - rh, cx + au + 3, cy + K * (au + 3) - h - 2 - rh]);
    var x = cx + au + 3, y = cy + K * (au + 3) - h - 2 - rh; add(g, RED, pg(g, [x - 1, y, x + 2, y + 1, x + 2, y + 16, x + 0.5, y + 13, x - 1, y + 16]));
  }
  def('fiction', 'storybook house', function (g, T, R, lit) {
    if (T === 1) { bookroof(g, 0, 2, 9, 10, 0, 14, R); return; }
    var au = [0, 11, 14, 16][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 12, 18, 22][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) chimney(g, -8, -8, h + 10, 14);
    var b = [0, 0, au, av]; box(g, 0, 0, au, av, h, PAPER); door(g, b, 0.7); wl(g, b, 0.3, h * 0.45, 5, 6, lit); wr(g, b, 0.5, h * 0.4, 5, 6, lit);
    bookroof(g, 0, 0, au, av, h, 10 + au * 0.5, R);
    if (T > 2) books(g, -24, 12);
    if (T > 3) { books(g, -24, 4); books(g, 26, 14); }
  });
  function globe(g, x, y, r) {
    add(g, 'ln', 'M' + X(g, x - r - 2.5) + ' ' + Y(g, y) + 'A' + n1((r + 2.5) * g.s) + ' ' + n1((r + 2.5) * g.s) + ' 0 0 0 ' + X(g, x + r + 2.5) + ' ' + Y(g, y) + pl(g, [x, y + r + 2.5, x, y + r + 6]));
    disc(g, WATER, x, y, r);
    add(g, GRASS, P(g, ['M', x - r * 0.55, y - r * 0.55, 'Q', x + r * 0.1, y - r * 0.95, x + r * 0.25, y - r * 0.35, 'Q', x - r * 0.05, y + r * 0.15, x - r * 0.6, y - r * 0.05, 'z', 'M', x + r * 0.35, y + r * 0.15, 'Q', x + r * 0.85, y + r * 0.05, x + r * 0.6, y + r * 0.55, 'Q', x + r * 0.3, y + r * 0.75, x + r * 0.35, y + r * 0.15, 'z']));
    add(g, 'ln', el(g, x, y, r * 0.42, r) + P(g, ['M', x - r, y, 'Q', x, y + r * 0.35, x + r, y]));
  }
  def('places', 'globe house', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 6, 4, 4, 6, PAPER); top(g, 0, 6, 4, 4, 6, DIRT); globe(g, 0, -10, 6); return; }
    var au = [0, 12, 15, 17][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 15, 18, 22][T - 1], r = [0, 8, 10, 16][T - 1], rh = 8 + au * 0.35;
    if (T > 3) { plinth(g, 22, 4); star(g, YELLOW, -26, 12, 7, 2.5, 4, 0); }
    if (T === 3) { box(g, 18, -8, 6, 6, 34, PAPER); top(g, 18, -8, 6, 6, 34, DIRT); }
    cab(g, -4, 0, au, av, h, R, lit);
    if (T === 3) globe(g, 18, -8 - 34 - 6 - r, r); else globe(g, -4, -h - rh - 6 - r, r);
  });
  function ark(g, x, y, L, s, n, lit) {
    add(g, DIRT, P(g, ['M', x - L, y - 12 * s, 'L', x + L, y - 12 * s, 'L', x + L * 0.82, y, 'Q', x, y + 4 * s, x - L * 0.82, y, 'z'])); add(g, 'ln', pl(g, [x - L * 0.95, y - 8 * s, x + L * 0.95, y - 8 * s]) + pl(g, [x - L * 0.88, y - 4 * s, x + L * 0.88, y - 4 * s]));
    var au = L * 0.42, av = 5 * s, h = 7 * s * n, b = [x, y - 12 * s - av * K, au, av]; box(g, b[0], b[1], au, av, h, PAPER);
    var i; for (i = 0; i < n; i++) { wl(g, b, 0.25, 2 * s + i * 7 * s, 3 * s, 3.5 * s, lit); wl(g, b, 0.55, 2 * s + i * 7 * s, 3 * s, 3.5 * s, lit); }
    gable(g, b[0], b[1], au, av, h, 5 * s, RED, PAPER, 1.5);
  }
  function rainbow(g, x, y, R0) { [RED, YELLOW, BLUE].forEach(function (col, i) { var r1 = R0 - i * 4, r2 = r1 - 4; add(g, col, 'M' + X(g, x - r1) + ' ' + Y(g, y) + 'A' + n1(r1 * g.s) + ' ' + n1(r1 * g.s) + ' 0 0 1 ' + X(g, x + r1) + ' ' + Y(g, y) + 'L' + X(g, x + r2) + ' ' + Y(g, y) + 'A' + n1(r2 * g.s) + ' ' + n1(r2 * g.s) + ' 0 0 0 ' + X(g, x - r2) + ' ' + Y(g, y) + 'z'); }); }
  def('bible', "Noah's ark", function (g, T, R, lit) {
    if (T > 3) { rainbow(g, 0, -6, 42); mound(g); add(g, TREE, P(g, ['M', -44, 8, 'Q', -24, -12, 0, -10, 'Q', 24, -12, 44, 8, 'z'])); lift(g, -8); }
    if (T === 1) { box(g, -6, 8, 3, 3, 4, DIRT); box(g, 8, 8, 3, 3, 4, DIRT); }
    var L = [14, 20, 24, 30][T - 1], s = [0.7, 0.85, 1, 1.15][T - 1];
    ark(g, 0, T === 1 ? 4 : 8, L, s, T > 2 ? 2 : 1, lit);
    if (T > 1) { add(g, DIRT, pg(g, [L * 0.8, 8 - 8 * s, L + 10, 16, L + 13, 15, L * 0.82, 8 - 5 * s])); add(g, PAPER, el(g, L + 14, 12, 3, 2)); add(g, DIRT, el(g, L + 20, 14, 3, 2)); }
    if (T > 2) { add(g, PAPER, el(g, -L * 0.6, -36 - 6 * T, 3, 2) + pg(g, [-L * 0.6 - 1, -37 - 6 * T, -L * 0.6 + 3, -42 - 6 * T, -L * 0.6 + 2, -36 - 6 * T])); add(g, TREE, el(g, -L * 0.6 + 4.5, -35 - 6 * T, 2, 1.2)); }
  });
  def('arabic', 'observatory', sp('observatory', [0.8, 0.92, 1, 1], 4, function (g) {
    cyl(g, 27, 10, 3.5, 3, 50, PAPER); add(g, 'ln', ring(g, 27, -26, 4.5)); dome(g, 27, 10, 3, 50, BLUE); ln(g, [27, -43, 27, -48]);
  }));
  function onion(g, x, z, r, col) { add(g, col, P(g, ['M', x - r * 0.75, z, 'Q', x - r * 1.45, z - r * 0.95, x, z - r * 1.9, 'Q', x + r * 1.45, z - r * 0.95, x + r * 0.75, z, 'z'])); ln(g, [x, z - r * 1.9, x, z - r * 2.4]); }
  function minaret(g, x, y, h) { cyl(g, x, y, 2.6, 2.1, h, PAPER); add(g, 'ln', ring(g, x, y - h * 0.7, 3.4)); onion(g, x, y - h, 2.6, PAPER); }
  def('southasia', 'onion-dome palace', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 8, 8, 4, PAPER); top(g, 0, 4, 8, 8, 4, DIRT); var c = cor(0, 0, 7, 7); ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - 12]); ln(g, [c.Fx, c.Fy, c.Fx, c.Fy - 12]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - 12]); top(g, 0, 0, 8, 8, 14, PAPER); onion(g, 0, -12, 6, YELLOW); return; }
    var au = [0, 14, 14, 16][T - 1], av = [0, 11, 11, 12][T - 1], h = [0, 16, 16, 18][T - 1], r = [0, 9, 10, 13][T - 1], c2;
    if (T > 3) { plinth(g, 22, 4); top(g, -24, 12, 3, 14, 0, WATER); }
    if (T > 2) minaret(g, T > 3 ? 14 : 16, T > 3 ? -24 : -22, 40);
    if (T > 3) minaret(g, -32, -6, 40);
    box(g, 0, 0, au, av, h, PAPER); c2 = cor(0, 0, au, av); for (var i = 0; i < 3; i++) archL(g, c2, au * (0.35 + i * 0.65) - 2.5, au * (0.35 + i * 0.65) + 2.5, h * 0.55); wr(g, [0, 0, au, av], 0.5, h * 0.4, 4, 7, lit);
    top(g, 0, 0, au, av, h, PAPER);
    cyl(g, 0, -h, r * 0.8, r * 0.8, 5, PAPER); onion(g, 0, -h - 5, r, PAPER);
    var u = cor(0, -h, au - 2, av - 2); onion(g, u.Lx + 2, u.Ly, 3.5, YELLOW); onion(g, u.Rx - 2, u.Ry, 3.5, YELLOW);
    if (T > 2) minaret(g, T > 3 ? 32 : -26, T > 3 ? 8 : 12, T > 3 ? 40 : 36);
    if (T > 3) minaret(g, -14, 22, 40);
  });
  def('farflung', 'pagoda', function (g, T, R, lit) {
    var n = [1, 2, 3, 5][T - 1], a0 = [9, 11, 13, 15][T - 1], th = [10, 11, 11, 10][T - 1], z = 0, i;
    if (T > 3) plinth(g, 20, 4);
    for (i = 0; i < n; i++) {
      var a = a0 - i * (a0 - 5) / n, b = [0, -z, a, a]; box(g, 0, -z, a, a, th, PAPER); if (i === 0) door(g, b, 0.5); else { wl(g, b, 0.5, 2, 3, 5, lit); wr(g, b, 0.5, 2, 3, 5, lit); }
      hip(g, 0, -z, a, a, th, 4 + a * 0.25, R, 3 + a * 0.2); z += th + 2 + a * 0.15;
    }
    ln(g, [0, -z + 2, 0, -z - 10 - T]); add(g, 'ln', el(g, 0, -z - 3, 2.2, 1) + el(g, 0, -z - 6, 1.8, 0.8));
    if (T > 2) { var tu = 22, x0 = -7 - tu, y0 = K * (-7 + tu), x1 = 7 - tu, y1 = K * (7 + tu); box(g, x0, y0, 1.2, 1.2, 16, RED); box(g, x1, y1, 1.2, 1.2, 16, RED); add(g, RED, pg(g, [x0 - 4, y0 - 15, x1 + 4, y1 - 15, x1 + 5, y1 - 19, x0 - 5, y0 - 19]) + pg(g, [x0 - 1, y0 - 11, x1 + 1, y1 - 11, x1 + 1, y1 - 13, x0 - 1, y0 - 13])); }
  });
  function cactus(g, x, y, s) { add(g, TREE, pg(g, [x - 2 * s, y, x + 2 * s, y, x + 2 * s, y - 16 * s, x - 2 * s, y - 16 * s]) + pg(g, [x + 2 * s, y - 7 * s, x + 6 * s, y - 7 * s, x + 6 * s, y - 13 * s, x + 4 * s, y - 13 * s, x + 4 * s, y - 9 * s, x + 2 * s, y - 9 * s]) + pg(g, [x - 2 * s, y - 5 * s, x - 6 * s, y - 5 * s, x - 6 * s, y - 11 * s, x - 4 * s, y - 11 * s, x - 4 * s, y - 7 * s, x - 2 * s, y - 7 * s])); }
  def('italspan', 'mission bell gable', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 7, 6, 10, PAPER); door(g, [0, 4, 7, 6], 0.6); top(g, 0, 4, 7, 6, 10, DIRT); ln(g, [-4, -6, -4, -16]); ln(g, [4, -2, 4, -12]); add(g, 'ln', P(g, ['M', -4, -16, 'Q', 0, -20, 4, -12])); add(g, YELLOW, P(g, ['M', -2, -9, 'Q', -1.5, -14, 0, -14, 'Q', 1.5, -14, 2, -9, 'z'])); cactus(g, 14, 12, 0.6); return; }
    var au = [0, 11, 13, 15][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 15, 17, 20][T - 1], gh = [0, 12, 16, 24][T - 1], b = [0, 0, au, av], c = cor(0, 0, au, av), i;
    if (T > 3) plinth(g, 22, 4);
    box(g, 0, 0, au, av, h, PAPER); hip(g, 0, 0, au, av, h, 6, R, 1.5);
    function W(d, z) { return [c.Lx + d, c.Ly + d * K - z]; }
    var p = [].concat(W(0, h), W(0, h + gh * 0.45), W(au * 0.5, h + gh * 0.5), W(au * 0.75, h + gh * 0.62), W(au * 0.8, h + gh), W(au * 1.2, h + gh), W(au * 1.25, h + gh * 0.62), W(au * 1.5, h + gh * 0.5), W(2 * au, h + gh * 0.45), W(2 * au, h));
    add(g, PAPER, P(g, ['M', p[0], p[1], 'Q', p[2], p[3], p[4], p[5], 'Q', p[6], p[7], p[8], p[9], 'L', p[10], p[11], 'Q', p[12], p[13], p[14], p[15], 'Q', p[16], p[17], p[18], p[19], 'z']));
    var nich = T > 3 ? [[au * 0.55, gh * 0.12], [au * 1.45, gh * 0.12], [au, gh * 0.5]] : T > 2 ? [[au * 0.7, gh * 0.18], [au * 1.3, gh * 0.18]] : [[au, gh * 0.25]], bl = '';
    nich.forEach(function (q) { var cc = cor(0, -h - q[1], au, av); archL(g, cc, q[0] - 2.2, q[0] + 2.2, 4); var x = c.Lx + q[0], y = c.Ly + q[0] * K - h - q[1]; bl += P(g, ['M', x - 1.8, y - 0.5, 'Q', x - 1.4, y - 4.5, x, y - 4.5, 'Q', x + 1.4, y - 4.5, x + 1.8, y - 0.5, 'z']); });
    add(g, YELLOW, bl);
    archL(g, c, au - 3, au + 3, 10); add(g, PAPER, el(g, c.Lx + au, c.Ly + au * K - h * 0.8, 2.5, 2.5));
    if (T > 2) { var wx = au + 8, wy = K * (au + 8) + 4; box(g, wx, wy, 6, 8, 9, PAPER); var cw = cor(wx, wy, 6, 8); for (i = 0; i < 2; i++) archL(g, cw, 2.5 + i * 6, 6.5 + i * 6, 5); top(g, wx, wy, 6, 8, 9, R); }
    cactus(g, -24, 14, T > 3 ? 1.1 : 0.8);
  });
})();
