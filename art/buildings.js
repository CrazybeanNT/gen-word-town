// --- Word Town buildings: one per word family (data/groups.json id), each shaped by what its root means.
// BUILD[id](g, T, R, lit): T = 1 hut (levels 1-4), 2 house (5-9), 3 grand (10-14), 4 landmark (15-20); R = the area's roof colour.
// Units are the kit's: a plot is a diamond of half-size 24, so au + av <= 46 keeps a building on its plot.
var BUILD = {}, BNAME = {}, KIT = {}; // KIT: the helpers below, for the island-2 art (js/art2.js)
(function () {
  function def(id, name, fn) { BUILD[id] = fn; BNAME[id] = name; }
  function lift(g, dy, dx) { g.oy += dy * g.s; g.ox += (dx || 0) * g.s; }
  function at(g, x, y, s, fn) { var o = [g.ox, g.oy, g.s]; lift(g, y, x); g.s *= s; fn(g); g.ox = o[0]; g.oy = o[1]; g.s = o[2]; }
  function plinth(g, a, h, col) { col = col || DIRT; box(g, 0, 0, a, a, h, col); top(g, 0, 0, a, a, h, col); lift(g, -h); }
  // a path from a flat list: letters pass through, numbers come in x, y pairs of local units
  function P(g, a) { var s = '', i = 0, c; while (i < a.length) { c = a[i++]; s += typeof c === 'string' ? c : X(g, c) + ' ' + Y(g, a[i++]) + ' '; } return s; }
  function dome(g, cx, cy, r, z, col) { add(g, col, 'M' + X(g, cx - r) + ' ' + Y(g, cy - z) + 'A' + n1(r * g.s) + ' ' + n1(r * g.s) + ' 0 0 1 ' + X(g, cx + r) + ' ' + Y(g, cy - z) + arcTo(g, r, 1, cx - r, cy - z) + 'z'); kind(g, 'r'); }
  function disc(g, col, x, y, r) { add(g, col, el(g, x, y, r, r)); }
  function ring(g, cx, cy, r) { return 'M' + X(g, cx - r) + ' ' + Y(g, cy) + arcTo(g, r, 0, cx + r, cy); } // front half of a ground circle
  function band(g, cx, cy, r, r2, h, col) { // a painted stripe round a tower
    add(g, col, 'M' + X(g, cx - r) + ' ' + Y(g, cy) + arcTo(g, r, 0, cx + r, cy) + 'L' + X(g, cx + r2) + ' ' + Y(g, cy - h) + arcTo(g, r2, 1, cx - r2, cy - h) + 'z');
    add(g, 'sh', 'M' + X(g, cx + 1) + ' ' + Y(g, cy + r * K) + arcTo(g, r, 0, cx + r, cy) + 'L' + X(g, cx + r2) + ' ' + Y(g, cy - h) + arcTo(g, r2, 1, cx + 1, cy - h + r2 * K) + 'z');
  }
  function half(g, x, y, rx, ry, up) { return 'M' + X(g, x - rx) + ' ' + Y(g, y) + 'A' + n1(rx * g.s) + ' ' + n1(ry * g.s) + ' 0 0 ' + (up ? 1 : 0) + ' ' + X(g, x + rx) + ' ' + Y(g, y) + 'z'; }
  function door(g, b, t) { wl(g, b, t == null ? 0.72 : t, 0, 7, 11); }
  // roof: 'h' hip, 'g' gable, 'm' mansard, or a colour for a flat top
  function cab(g, x, y, au, av, h, R, lit, roof, rh) {
    var b = [x, y, au, av]; box(g, x, y, au, av, h, PAPER); wl(g, b, 0.72, 0, Math.min(7, au), Math.min(11, h - 1.5)); g.holes[g.holes.length - 1].door = true; if (h >= 13) wr(g, b, 0.5, h * 0.42, 5, 7, lit);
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
    var d = P(g, ['M', c.Lx + d0, c.Ly + d0 * K, 'L', c.Lx + d0, c.Ly + d0 * K - h, 'Q', c.Lx + m, c.Ly + m * K - h - (d1 - d0) * 0.9, c.Lx + d1, c.Ly + d1 * K - h, 'L', c.Lx + d1, c.Ly + d1 * K, 'z']);
    add(g, col || 'k', d); return d;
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
  function cols(g, q, c, len, z0, z1, door) {
    var n = 2 * Math.max(1, Math.round((len - 4) / 12)), s = (len - 4) / n, d = '', gaps = '', i;
    for (i = 0; i < n; i++) { if (i && !(door && i === n / 2)) d += q(g, c, 2 + i * s - 1.5, 2 + i * s + 1.5, z0, z1); gaps += q(g, c, i ? 2 + i * s + 1.5 : 2, 2 + (i + 1) * s - (i < n - 1 ? 1.5 : 0), z0, z1); }
    add(g, 'k', q(g, c, 2, len - 2, z0, z1)); add(g, 'p', d); return gaps;
  }
  function star(g, col, x, y, r0, r1, n, a0) { var a = [], i; for (i = 0; i < 2 * n; i++) { var r = i % 2 ? r1 : r0, t = (a0 || -Math.PI / 2) + i * Math.PI / n; a.push(x + r * Math.cos(t), y + r * Math.sin(t)); } add(g, col, pg(g, a)); }
  function tr(g, x, y, s, pine) { at(g, x, y, s, function (g) { tree(g, pine); }); }
  function smoke(g, x, y) { add(g, PAPER, el(g, x, y, 4, 4) + el(g, x + 5, y - 8, 5, 5)); }
  function crowd(g, pts, col) { var b = '', h = '', i; for (i = 0; i < pts.length; i += 2) { b += el(g, pts[i], pts[i + 1] - 5, 3.5, 5); h += el(g, pts[i], pts[i + 1] - 12.5, 3.2, 3.2); } add(g, col, b); add(g, PAPER, h); }
  function flame(g, x, y, s) {
    if (s < 0.75 && !g.t) return fine(flame)(g, x, y, s);
    add(g, RED, P(g, ['M', x - 5 * s, y, 'Q', x - 7 * s, y - 8 * s, x, y - 17 * s, 'Q', x + 7 * s, y - 8 * s, x + 5 * s, y, 'z']));
    add(g, YELLOW, P(g, ['M', x - 2.5 * s, y, 'Q', x - 3.5 * s, y - 5 * s, x, y - 10 * s, 'Q', x + 3.5 * s, y - 5 * s, x + 2.5 * s, y, 'z']));
  }
  function brazier(g, x, y, s, lit) { add(g, 'k', pg(g, [x - 4 * s, y - 5 * s, x + 4 * s, y - 5 * s, x + 2.5 * s, y, x - 2.5 * s, y])); flame(g, x, y - 5 * s, 0.45 * s); if (lit) g.lit += el(g, x, y - 9 * s, 3 * s, 4 * s); } // a fire bowl standing at x, y
  function lantern(g, x, y, lit) { ln(g, [x, y, x, y + 5]); var d = pg(g, [x - 2.5, y + 5, x + 2.5, y + 5, x + 2, y + 11, x - 2, y + 11]); add(g, YELLOW, d); if (lit) g.lit += d; }
  function pflag(g, x, y, h, col) { ln(g, [x, y, x, y - h]); add(g, col, pg(g, [x, y - h, x + 11, y - h + 3.5, x, y - h + 7])); }
  function sp(name, sc, cap, extra) { return function (g, T, R, lit) { if (T > 3) plinth(g, 22, 5); g.s *= sc[T - 1]; SPECIAL[name](g, Math.min(T, cap), R, lit); if (T > 3) extra(g, R, lit); }; }

  books = fine(books); logs = fine(logs); doves = fine(doves); lantern = fine(lantern); brazier = fine(brazier); orrery = fine(orrery); stones = fine(stones); cannon = fine(cannon); swan = fine(swan);
  // see pen(): what damage leaves alone (1), and what falls but never cracks (2)
  plinth = tagged(1, plinth); crowd = tagged(1, crowd); sheep = tagged(1, sheep); lion = tagged(1, lion); books = tagged(1, books); washline = tagged(1, washline); tub = tagged(1, tub); stones = tagged(1, stones); logs = tagged(1, logs); axe = tagged(1, axe); swan = tagged(1, swan); easel = tagged(1, easel); camel = tagged(1, camel); cactus = tagged(1, cactus); tr = tagged(1, tr); parasol = tagged(1, parasol);
  smoke = tagged(2, smoke); flame = tagged(2, flame); pflag = tagged(2, pflag); doves = tagged(2, doves); cloud = tagged(2, cloud); fish = tagged(2, fish); stork = tagged(2, stork); bubble = tagged(2, bubble); cannon = tagged(2, cannon); lantern = tagged(2, lantern); brazier = tagged(2, brazier); cross = tagged(2, cross); bagel = tagged(2, bagel); scales = tagged(2, scales); orrery = tagged(2, orrery); globe = tagged(2, globe); star = tagged(2, star); qmark = tagged(2, qmark); gear = tagged(2, gear); badge = tagged(2, badge); palette = tagged(2, palette); heart = tagged(2, heart); crown = tagged(2, crown); onion = tagged(2, onion); knife = tagged(2, knife); sword = tagged(2, sword); anvil = tagged(2, anvil); bolt = tagged(2, bolt); horn = tagged(2, horn); face = tagged(2, face); flask = tagged(2, flask); mirror = tagged(2, mirror); scroll = tagged(2, scroll); owl = tagged(2, owl);
  // what these helpers draw always moves the same way: see mv()
  smoke = moving('puff', smoke); flame = moving('flick', flame); pflag = moving('wave', pflag); lantern = moving('swing', lantern, 16); fish = moving('swing', fish, 16); horn = moving('beat', horn); heart = moving('beat', heart); qmark = moving('beat', qmark, 0, 0, 14);
  crowd = moving('bob', crowd, 0, [0, -4]); sheep = moving('bob', sheep, 0, [0, -5]); camel = moving('bob', camel, 0, [0, -3]); owl = moving('bob', owl, 0, [0, -4]); balloon = moving('hoist', balloon, 0, [0, -12]); doves = moving('fly', doves, 0, [26, -34]); crows = moving('fly', crows, 0, [30, -30]);
  cloud = moving('drift', cloud, 0, [9, 0]); swan = moving('drift', swan, 0, [-9, 4]); cart = moving('drift', cart, 0, [-8, 4.4]); cannon = (function (fn) { return function (g, x, y) { mv(g, 'boom', 0, 0, function () { fn(g, x, y); }, { far: [-4, 2], shot: [x + 9, y - 6, 26, 8, 9, 1.6] }); }; })(cannon); gear = moving('spin', gear, 360); scope = moving('swing', scope, 12); globe = moving('swing', globe, 20);
  palette = moving('swing', palette, 16); bagel = moving('swing', bagel, 18); scarecrow = moving('swing', scarecrow, 7);
  face = moving('swing', face, 12); badge = moving('swing', badge, 7); mirror = moving('swing', mirror, 6); knife = moving('drive', knife, 0, [0, -10]); crown = moving('bob', crown, 0, [0, -7]); bust = moving('bob', bust, 0, [0, -4]); statueOn = moving('bob', statueOn, 0, [0, -4]);
  scroll = moving('unroll', scroll); bubble = moving('beat', bubble); parasol = moving('swing', parasol, 9); dlamp = moving('swing', dlamp, 7); stork = moving('bob', stork, 0, [0, -7]); barrel = moving('swing', barrel, 12); star = (function (fn) { return function (g, col, x, y) { var r = arguments; mv(g, 'beat', x, y, function () { fn.apply(null, r); }); }; })(star);
  def('loqui', 'radio mast', sp('radio', [0.82, 0.92, 1, 1.02], 4, function (g) {
    ln(g, [18, -18, 18, -27]); add(g, PAPER, el(g, 18, -28, 7, 3)); ln(g, [18, -28, 23, -35]); disc(g, RED, 23, -35, 1.5);
  }));
  def('benemale', 'wishing well', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    var r = 6 + 2.5 * T, x = 0, y = 8, t = y - 8, p = 12 + 6 * T;
    if (T > 2) { g.q = 1; cyl(g, x, y + 2, r + 7, r + 7, 2.5, DIRT); add(g, DIRT, el(g, x, y - 0.5, r + 7, (r + 7) * K)); g.q = 0; } // a stone step round it
    cyl(g, x, y, r, r, 8, PAPER); add(g, 'ln', ring(g, x, y - 4, r)); add(g, WATER, el(g, x, t, r - 2, (r - 2) * K));
    ln(g, [x - r + 1, t, x - r + 1, t - p]); ln(g, [x + r - 1, t, x + r - 1, t - p]); ln(g, [x - r - 1, t - p + 4, x + r + 3, t - p + 4]); ln(g, [x + r + 3, t - p + 4, x + r + 3, t - p + 8]); mv(g, 'reel', x, t - p + 4, function () { ln(g, [x, t - p + 4, x, t - 5]); }, { a: 0.5 }); // the windlass, its crank and the rope
    mv(g, 'hoist', 0, 0, function () { add(g, YELLOW, pg(g, [x - 2.5, t - 5, x + 2.5, t - 5, x + 2, t, x - 2, t])); }, { far: [0, (9 - p) / 2] });
    if (T === 1) lantern(g, x - r - 1, t - p + 4, lit);
    if (T > 3) dome(g, x, t, r + 3, p, R); else add(g, R, pg(g, [x - r - 4, t - p + 2, x, t - p - 6 - T, x + r + 4, t - p + 2]));
    if (T > 1) add(g, YELLOW, el(g, x - r - 7, y + 7, 2.2, 2.2) + el(g, x + r + 6, y + 5, 2.2, 2.2) + el(g, x - 2, y + r * K + 7, 2.2, 2.2)); // coins that missed
    if (T > 2) { star(g, YELLOW, x + r + 8, t - p + 2, 4, 1.6, 4); star(g, YELLOW, x - r - 6, t - p - 6, 3, 1.2, 4); } // wishes on their way up
  });
  def('vert', 'windmill', sp('windmill', [0.78, 0.9, 1, 1.04], 4, function (g, R, lit) {
    cab(g, 26, 10, 8, 7, 14, R, lit);
    g.q = 1; [[-29, 12], [-22, 15.5], [-25.5, 18.5]].forEach(function (s) { var x = s[0], y = s[1]; // flour sacks by the door
      add(g, PAPER, P(g, ['M', x - 4, y, 'Q', x - 5.5, y - 6, x - 2, y - 8, 'L', x + 2, y - 8, 'Q', x + 5.5, y - 6, x + 4, y, 'z'])); add(g, PAPER, pg(g, [x - 1.6, y - 8, x - 2.4, y - 11, x + 2.4, y - 11, x + 1.6, y - 8])); ln(g, [x - 2.2, y - 8.4, x + 2.2, y - 8.4]);
    }); g.q = 0;
  }));
  function balloon(g, x, y, r, col, lit) {
    add(g, col, P(g, ['M', x - r, y, 'Q', x - r, y - r * 1.3, x, y - r * 1.3, 'Q', x + r, y - r * 1.3, x + r, y, 'Q', x + r * 0.8, y + r * 0.6, x + r * 0.3, y + r, 'L', x - r * 0.3, y + r, 'Q', x - r * 0.8, y + r * 0.6, x - r, y, 'z']));
    add(g, 'ln', P(g, ['M', x, y - r * 1.3, 'L', x, y + r, 'M', x - r * 0.55, y - r * 1.1, 'Q', x - r * 0.65, y + r * 0.3, x - r * 0.3, y + r, 'M', x + r * 0.55, y - r * 1.1, 'Q', x + r * 0.65, y + r * 0.3, x + r * 0.3, y + r,
      'M', x - r * 0.3, y + r, 'L', x - r * 0.25, y + r * 1.4, 'M', x + r * 0.3, y + r, 'L', x + r * 0.25, y + r * 1.4]));
    add(g, DIRT, pg(g, [x - r * 0.3, y + r * 1.4, x + r * 0.3, y + r * 1.4, x + r * 0.25, y + r * 1.4 + 5, x - r * 0.25, y + r * 1.4 + 5]));
    flame(g, x, y + r * 1.3, r * 0.035); if (lit) g.lit += el(g, x, y + r * 1.05, r * 0.25, r * 0.3); // the burner that lifts it
  }
  def('anim', 'balloon yard', function (g, T, R, lit) {
    var r = [7, 9, 11, 13][T - 1], y = [-24, -38, -50, -64][T - 1], x = T > 3 ? 10 : 4;
    if (T > 3) plinth(g, 22, 4);
    g.q = 1; add(g, DIRT, el(g, 4, 8, 13, 6)); add(g, MUTED, el(g, -8, 13, 2.6, 1.8) + el(g, 16, 13, 2.6, 1.8) + el(g, 5, 16, 2.6, 1.8)); g.q = 0; // the launch pad, and its sandbags
    g.q = 2; if (T > 3 && g.w < 4) { ln(g, [-34, -10, -26, -50]); balloon(g, -26, -66, 8, RED, lit); } // tethered behind the hangar
    g.q = 0; if (T > 1) shelter(g, -18, -6, 7 + T, 7 + T, 10 + 3 * T, R, function (g) { add(g, RED, half(g, -18, -3, 5 + T, 5 + 2 * T, 1)); ln(g, [-18, -3, -18, -8 - 2 * T]); }, 'g'); // an open hangar, the next envelope half-filled inside
    if (T > 1) { var wy = -16 - 4 * T; ln(g, [26, -2, 26, wy]); add(g, RED, pg(g, [26, wy, 37, wy + 2.5, 37, wy + 5.5, 26, wy + 7])); add(g, PAPER, pg(g, [29.5, wy + 0.8, 33, wy + 1.6, 33, wy + 6, 29.5, wy + 6.6])); } // a windsock
    g.q = 2;
    if (T > 1 && g.w > 3) { g.q = 0; return; } // the balloons have blown away
    ln(g, [2, 8, x - 1, y + r * 1.4 + 5]); if (T > 2) ln(g, [12, 7, x + 1, y + r * 1.4 + 5]);
    balloon(g, x, y, r, YELLOW, lit); g.q = 0;
  });
  function scroll(g, x, y, w, h) { // an unrolled scroll hanging with its top roller at (x, y)
    add(g, PAPER, pg(g, [x - w / 2, y, x + w / 2, y, x + w / 2, y + h, x - w / 2, y + h]));
    add(g, YELLOW, pg(g, [x - w / 2 - 2.5, y - 2, x + w / 2 + 2.5, y - 2, x + w / 2 + 2.5, y + 2, x - w / 2 - 2.5, y + 2]) + pg(g, [x - w / 2 - 2.5, y + h - 2, x + w / 2 + 2.5, y + h - 2, x + w / 2 + 2.5, y + h + 2, x - w / 2 - 2.5, y + h + 2]));
    var d = '', i; for (i = 1; i < 5; i++) d += pl(g, [x - w / 2 + 3, y + i * h / 5, x + w / 2 - 3 - (i % 2) * 3, y + i * h / 5]); add(g, 'ln', d);
  }
  def('dic', 'proclamation tower', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 9, 7, 7, DIRT); top(g, 0, 4, 9, 7, 7, DIRT); g.q = 2; at(g, -2, -2, 1, function (g) { person(g, RED); }); ln(g, [0, -10, 5, -16]); g.q = 0; scroll(g, 8, -18, 8, 10); return; } // the crier holds it up
    var a = [0, 9, 11, 12][T - 1], v = [0, 8, 9, 10][T - 1], h = [0, 26, 38, 50][T - 1], b = [0, 0, a, v];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) cab(g, 16, -8, 9, 9, 14, R, lit, 'g');
    box(g, 0, 0, a, v, h, PAPER); door(g, b, 0.8); wr(g, b, 0.5, h * 0.55, 5, 7, lit);
    hip(g, 0, 0, a, v, h, 12, R, 2);
    var bz = K * v - h + 18; box(g, -v - 2, bz, 6, 3, 2, DIRT); g.q = 2; at(g, -v - 2, bz - 2, 0.8, function (g) { person(g, RED); }); g.q = 0;
    if (g.w < 4) scroll(g, -v - 5, bz + 2, 8 + T * 2, (h - 18) * 0.75); // hung from the crier's balcony, down the wall
    if (T > 3) scroll(g, 15 + 4, -h * 0.3 + 4, 9, 18);
  });
  function logs(g, x, y, n) { var d = '', e = ''; [[0, 0], [7, 0], [3.5, -6], [14, 0], [10.5, -6], [7, -12]].slice(0, n).forEach(function (p) { d += el(g, x + p[0], y + p[1], 3.5, 3.5); e += el(g, x + p[0], y + p[1], 1.3, 1.3); }); add(g, DIRT, d); add(g, 'ln', e); }
  function axe(g, x, y) { cyl(g, x, y, 5, 5, 5, DIRT); add(g, PAPER, el(g, x, y - 5, 5, 5 * K)); mv(g, 'drive', 0, 0, function () { ln(g, [x - 1, y - 6, x + 6, y - 17]); add(g, MUTED, pg(g, [x + 3, y - 18, x + 9, y - 16, x + 8, y - 12, x + 4, y - 14])); }, { far: [2, -9] }); }
  function catapult(g) { // arm cocked back to the left
    box(g, 0, 0, 13, 6, 4, DIRT); top(g, 0, 0, 13, 6, 4, DIRT);
    var c = cor(0, 0, 13, 6); add(g, PAPER, el(g, c.Lx + 5, c.Ly + 5 * K, 3.5, 3.5) + el(g, c.Lx + 21, c.Ly + 21 * K, 3.5, 3.5));
    ln(g, [-7, -3, -1, -22, 5, 1]); ln(g, [-5, -20, 4, -20]);
    mv(g, 'fling', 7.5, -4, function () { add(g, DIRT, pg(g, [6, -3, 9, -5, -15, -27, -18, -25])); add(g, MUTED, P(g, ['M', -24, -27, 'Q', -20, -20, -14, -27, 'z'])); }, { a: 78 });
    mv(g, 'flung', 7.5, -4, function () { disc(g, PAPER, -19, -29, 3); }, { a: 78, shot: [26, -35, 20, 32, 28, 3] }); // the stone leaves the cup as the arm comes over
  }
  function stones(g, x, y) { add(g, PAPER, el(g, x, y, 3, 3) + el(g, x + 6, y + 1, 3, 3) + el(g, x + 3, y - 4, 3, 3)); }
  // an open shelter: a roof on four posts, with what it keeps (under) drawn between the back posts and the front one
  function shelter(g, x, y, au, av, h, R, under, roof) {
    var c = cor(x, y, au - 1, av - 1);
    ln(g, [c.Bx, c.By, c.Bx, c.By - h]); ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - h]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - h]);
    if (under) under(g);
    ln(g, [c.Fx, c.Fy, c.Fx, c.Fy - h]);
    if (roof === 'g') gable(g, x, y, au, av, h, 6 + au * 0.3, R, PAPER, 2); else hip(g, x, y, au, av, h, 6 + au * 0.3, R, 2);
  }
  def('jac', 'catapult yard', function (g, T, R, lit) {
    var s = [0.7, 0.9, 1.1, 1.35][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 1) shelter(g, 18, -12, 8 + T, 8, 9 + 2 * T, R, function (g) { stones(g, 13, -10); stones(g, 20, -13); if (T > 2) stones(g, 16.5, -16); }); // the shot store: a roof on posts over the piled stones
    at(g, -2, 6, s, catapult);
    if (T > 3) { g.q = 1; ln(g, [36, 6, 36, -3]); g.q = 0; add(g, YELLOW, el(g, 36, -8, 5, 5.8)); add(g, RED, el(g, 36, -8, 2.8, 3.3)); disc(g, 'k', 36, -8, 1.1); disc(g, PAPER, 34, -10, 2.3); } // the target stands downrange, a shot stuck in it
    stones(g, 18, 14);
  });
  // scenery, so damage leaves it be. Local units: x across, y down the screen
  function ravine(g) {
    var o = g.q, L = 21, D = 4, n = 30, i, y, w, lft = [], rgt = [], wl = [], wr = [];
    var mid = function (y) { return 2 + 2.5 * Math.sin((y + L) * 0.2) * Math.max(0, Math.min(1, (8 - y) / 10)); };
    var half = function (y) { var t = (y + L) / 4, p = 1 - Math.pow((y - 12.5) / 8, 2); return Math.max(y < 8 ? 5.5 * Math.sqrt(Math.max(0, Math.min(1, t))) : 0, p > 0 ? 13 * Math.sqrt(p) : 0); };
    for (i = 0; i <= n; i++) { y = -L + (L + 20.5) * i / n; lft.push(mid(y) - half(y), y); rgt.unshift(mid(y) + half(y), y); }
    for (i = 0; i <= n; i++) { y = -L + D + (L + 19 - D) * i / n; w = Math.min(half(y), half(y - D)) - 1.6; if (w > 0) { wl.push(mid(y) - w, y); wr.unshift(mid(y) + w, y); } } // the far bank's cut shows above the water
    g.q = 1;
    add(g, DIRT, pg(g, lft.concat(rgt))); add(g, 'sh', pg(g, lft.concat(rgt)));
    add(g, WATER, pg(g, wl.concat(wr)));
    [[-8, 0], [-1, 0.5], [11, -4], [15, 3], [17, -2.5]].forEach(function (r) { var x = mid(r[0]) + r[1], y = r[0]; add(g, 'p', pg(g, [x - 2.6, y + 0.4, x, y - 0.9, x + 2.6, y + 0.4, x, y - 0.1])); }); // ripples
    [[2, -L + 1.5, 3], [-2.5, -L + 4, 2.4], [6, -L + 4.5, 2.2], [-9, -6, 3.2], [-11.5, -2.5, 2.4], [-8, 0.5, 2], [11, 17.5, 2.4], [14.5, 14.5, 2.2], [-12, 14.5, 3], [-8.5, 18, 2.4], [-1, 21, 3.2], [5, 20, 2.6]]
      .sort(function (a, b) { return a[1] - b[1]; }).forEach(function (r) {
        var m = function (a) { return a.map(function (v, j) { return (j % 2 ? r[1] : r[0]) + v * r[2] / 9; }); };
        add(g, PAPER, pg(g, m([-8, 1, -5, -7, 3, -9, 9, -3, 7, 2]))); add(g, 'sh', pg(g, m([3, -9, 9, -3, 7, 2, 2, 2])));
      });
    g.q = o;
  }
  def('pend', 'rope bridge', function (g, T, R, lit) {
    var h = [16, 20, 30, 40][T - 1], a = [2, 5, 6, 7][T - 1], x0 = -22, y0 = -10, x1 = 22, y1 = 10;
    if (T > 3) plinth(g, 22, 4);
    ravine(g);
    function tower(x, y) { if (T === 1) { box(g, x, y, a, a, h, DIRT); top(g, x, y, a, a, h, DIRT); return; } var b = [x, y, a, a]; box(g, x, y, a, a, h, PAPER); door(g, b, 0.5); top(g, x, y, a, a, h, DIRT); if (T < 3) return;
      var c = cor(x, y - h, a, a); [[c.Lx, c.Ly], [c.Rx, c.Ry], [c.Fx, c.Fy]].forEach(function (p) { ln(g, [p[0], p[1], p[0], p[1] - 7]); }); hip(g, x, y, a, a, h + 7, 9, R, 2); }
    tower(x0, y0);
    var p0 = [x0 + a, y0 - h + a * K], p1 = [x1 - a, y1 - h - a * K], cc = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 16], i;
    function q(t, dz) { var u = 1 - t; return [u * u * p0[0] + 2 * t * u * cc[0] + t * t * p1[0], u * u * p0[1] + 2 * t * u * cc[1] + t * t * p1[1] - (dz || 0)]; }
    g.q = 2; mv(g, 'sag', cc[0], (p0[1] + p1[1]) / 2, function () {
    function deck(t0, t1) { var u = [], l = [], n; for (n = 0; n <= 6; n++) { var m = q(t0 + (t1 - t0) * n / 6); u.push(m[0], m[1]); l.unshift(m[0], m[1] + 3); } add(g, DIRT, pg(g, u.concat(l))); }
    if (g.w === 2) { deck(0, 0.3); deck(0.42, 0.5); deck(0.68, 1); } else if (g.w < 2) deck(0, 1); // planks missing
    var rl = T > 2 ? 5 : 8, d = P(g, ['M', p0[0], p0[1] - rl, 'Q', cc[0], cc[1] - rl, p1[0], p1[1] - rl]); // under the tower roofs' eaves
    for (i = 0; i <= 6; i++) { var m = q(i / 6); d += pl(g, [m[0], m[1], m[0], m[1] - rl]); } if (g.w < 4) add(g, 'ln', d);
    var L = T === 1 ? [0.5] : T === 2 ? [0.5] : T === 3 ? [0.3, 0.7] : [0.2, 0.8];
    if (g.w < 4) L.forEach(function (t) { var m = q(t); lantern(g, m[0], m[1] + 3, lit); });
    if (T > 3 && g.w < 4) { var m = q(0.5); ln(g, [m[0], m[1] + 3, m[0], m[1] + 15]); cyl(g, m[0], m[1] + 21, 3.2, 4, 6, DIRT); add(g, WATER, el(g, m[0], m[1] + 15, 4, 4 * K)); ln(g, [m[0] - 4, m[1] + 15, m[0], m[1] + 12, m[0] + 4, m[1] + 15]); } }); // a bucket let down to the stream
    g.q = 1; if (g.w > 3) [[x0 + a, y0 - h * 0.3, 1], [x1 - a, y1 - h * 0.3, -1]].forEach(function (e) { // the deck has parted and hangs from each side
      var x = e[0], y = e[1], k = e[2], z = h * 0.42; add(g, DIRT, P(g, ['M', x, y, 'Q', x + 5 * k, y + z * 0.4, x + 6 * k, y + z, 'L', x + 9.5 * k, y + z, 'Q', x + 9 * k, y + z * 0.3, x, y - 4, 'z'])); ln(g, [x + 4 * k, y + z * 0.3, x + 7 * k, y + z * 0.2]); ln(g, [x + 5.5 * k, y + z * 0.65, x + 9 * k, y + z * 0.6]);
    });
    g.q = 0; tower(x1, y1);
  });
  function lion(g, x, y, s) { star(g, YELLOW, x, y, 6.5 * s, 5 * s, 10); disc(g, PAPER, x, y + 0.5 * s, 3.6 * s); add(g, 'k', el(g, x - 1.4 * s, y - 0.4 * s, 0.7 * s, 0.7 * s) + el(g, x + 1.4 * s, y - 0.4 * s, 0.7 * s, 0.7 * s) + el(g, x, y + 1.6 * s, 1 * s, 0.7 * s)); }
  function sheep(g, pts) { var b = '', h = '', i; for (i = 0; i < pts.length; i += 2) { b += el(g, pts[i], pts[i + 1] - 4, 5, 3.8); h += el(g, pts[i] + 4.5, pts[i + 1] - 5, 2, 2); } add(g, PAPER, b); add(g, 'k', h); }
  def('grex', 'sheep barn', function (g, T, R, lit) {
    var au = [7, 12, 15, 17][T - 1], av = [6, 9, 11, 12][T - 1], h = [8, 12, 15, 18][T - 1], x = -8, y = -10, c = cor(x, y, au, av), d = '';
    box(g, x, y, au, av, h, RED);
    add(g, PAPER, rq(g, c, av - 4 - T, av + 4 + T, 0, h * 0.75)); hole(g, c.Fx + av, c.Fy - av * K, 8 + 2 * T, h * 0.75, -K, 1); ln(g, [c.Fx + av - 4 - T, c.Fy - (av - 4 - T) * K, c.Fx + av + 4 + T, c.Fy - (av + 4 + T) * K - h * 0.75]); ln(g, [c.Fx + av - 4 - T, c.Fy - (av - 4 - T) * K - h * 0.75, c.Fx + av + 4 + T, c.Fy - (av + 4 + T) * K]);
    if (T === 1) top(g, x, y, au + 1, av + 1, h, R); else gable(g, x, y, au, av, h, 8 + 2 * T, R, RED, 2);
    if (T > 2) { var lo = rq(g, c, av - 2, av + 2, h + 2, h + 6); add(g, 'k', lo); if (lit) g.lit += lo; } else wl(g, [x, y, au, av], 0.3, h * 0.35, 4, 5, lit); // the hay loft, or a small window
    if (T > 3) { box(g, x, y - h - 18, 3, 3, 6, PAPER); hip(g, x, y - h - 18, 3, 3, 6, 6, R, 1); ln(g, [x, y - h - 30, x, y - h - 38]); add(g, RED, pg(g, [x - 5, y - h - 36, x + 5, y - h - 36, x + 3, y - h - 34])); }
    if (T > 2) { box(g, 24, -14, 5, 3, 5, YELLOW); top(g, 24, -14, 5, 3, 5, YELLOW); }
    var fx = [[-10, 16, 30, 6], [-14, 20, 38, 2], [-18, 22, 42, 0], [-22, 24, 44, -2]][T - 1];
    for (var i = 0; i <= 4; i++) { var t = i / 4, px = fx[0] + (fx[2] - fx[0]) * t, py = fx[1] + (fx[3] - fx[1]) * t; d += pl(g, [px, py, px, py - 6]); }
    d += pl(g, [fx[0], fx[1] - 4, fx[2], fx[3] - 4]); [0, 2].forEach(function (e) { var px = fx[e], py = fx[e + 1]; d += pl(g, [px - 11, py - 6, px - 11, py - 12]) + pl(g, [px, py - 4, px - 11, py - 10]); }); add(g, 'ln', d); // each end turns back toward the barn, so the sheep are penned
    sheep(g, [[8, 6, 2, 12], [8, 4, 18, 8, 4, 14], [6, 2, 18, 6, 28, 4, 12, 14], [4, 2, 16, 6, 28, 4, 10, 14, 24, 12]][T - 1]);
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
    if (T > 1) { var x = a + 1, y = -h - 8; g.q = 2; mv(g, 'swing', x, y, function () { add(g, PAPER, pg(g, [x, y - 2, x + 16 * s, y - 6 - 6 * s, x + 17 * s, y - 1 - 6 * s, x, y + 2])); add(g, YELLOW, el(g, x + 16.5 * s, y - 3.5 - 6 * s, 1.2 + s, 2.4 + 1.5 * s)); }, { a: -14 }); g.q = 0; }
  });
  function shroom(g, x, y, r, h, lit, house) {
    cyl(g, x, y, r * 0.42, r * 0.36, h, PAPER);
    if (house) { var w = r * 0.13; add(g, 'k', pg(g, [x - w, y + r * 0.42 * K, x + w, y + r * 0.42 * K, x + w, y + r * 0.42 * K - h * 0.55, x - w, y + r * 0.42 * K - h * 0.55])); if (h > 12) cwin(g, x, y, r * 0.4, h * 0.65, h > 20 ? 2 : 1, 3, 4, lit); }
    var t = y - h;
    add(g, RED, P(g, ['M', x - r, t + 2, 'Q', x - r, t - r * 0.95, x, t - r * 0.95, 'Q', x + r, t - r * 0.95, x + r, t + 2, 'Q', x, t + 2 + r * 0.4, x - r, t + 2, 'z'])); kind(g, 'r');
    var o = g.q; g.q = o || 2; if (r < 12) fine(add)(g, PAPER, el(g, x - r * 0.4, t - r * 0.35, r * 0.2, r * 0.16) + el(g, x + r * 0.4, t - r * 0.4, r * 0.24, r * 0.18)); else add(g, PAPER, el(g, x - r * 0.5, t - r * 0.25, r * 0.17, r * 0.12) + el(g, x + r * 0.15, t - r * 0.55, r * 0.2, r * 0.14) + el(g, x + r * 0.6, t - r * 0.1, r * 0.13, r * 0.1) + el(g, x - r * 0.1, t - r * 0.05, r * 0.12, r * 0.09)); g.q = o;
  }
  def('noc', 'toadstool house', function (g, T, R, lit) {
    var r = [12, 16, 19, 23][T - 1], h = [9, 16, 26, 38][T - 1];
    if (T > 3) { shroom(g, -26, -6, 8, 8); }
    shroom(g, 2, 0, r, h, lit, true);
    if (T === 1) { lantern(g, 9, -7, lit); }
    if (T > 3) { var o = g.q, sp = el(g, -10, -h - r, 2, 2) + el(g, 16, -h - r - 4, 2.4, 2.4) + el(g, 4, -h - r - 10, 1.8, 1.8); g.q = 2; mv(g, 'spray', 3, -h - r - 4, function () { add(g, '#F4FF9E', sp); }); g.q = o; g.lit += sp; } // its spores glow
    mv(g, 'beat', -16, 12, function () { shroom(g, -16, 12, 6 + T, 4 + T); });
    if (T > 1) mv(g, 'beat', 20, 14, function () { shroom(g, 20, 14, 5 + T * 0.5, 3 + T); });
  });
  def('lux', 'lighthouse', function (g, T, R, lit) {
    var h = [20, 36, 48, 54][T - 1], r0 = [7, 8, 9, 10][T - 1], r1 = r0 * 0.68, n = Math.min(T, 3), i;
    function rz(z) { return r0 + (r1 - r0) * z / h; }
    if (T > 3) { var rk = pg(g, [-34, 8, -26, -10, -6, -18, 16, -16, 32, -4, 30, 8, 0, 14]); g.q = 1; add(g, '#B9B4AE', rk); add(g, 'sh', pg(g, [16, -16, 32, -4, 30, 8, 10, 12])); g.q = 0; lift(g, -12); }
    var on = ''; if (T > 2) { var bz = -h - 6; on = pg(g, [0, bz, -40, bz - 10, -40, bz + 4]) + pg(g, [0, bz, 40, bz - 10, 40, bz + 4]); g.q = 2; mv(g, 'sweep', 0, bz, function () { add(g, YELLOW, on); }); g.q = 0; }
    cyl(g, 0, 0, r0, r1, h, PAPER);
    for (i = 0; i < n; i++) { var z0 = h * (2 * i + 1) / (2 * n + 1), z1 = h * (2 * i + 2) / (2 * n + 1); band(g, 0, -z0, rz(z0), rz(z1), z1 - z0, RED); }
    add(g, 'k', pg(g, [-2.5, r0 * K, 2.5, r0 * K, 2.5, r0 * K - 8, -2.5, r0 * K - 8]));
    add(g, PAPER, el(g, 0, -h, r1 + 3, (r1 + 3) * K));
    var lr = r1 * 0.75; mv(g, 'blink', 0, 0, function () { cyl(g, 0, -h - 1, lr, lr, 8, YELLOW); }); on += el(g, 0, -h - 5, lr + 2, 5); g.lit += on; g.on = (g.on || '') + on; // the light and its beams shine every night
    cone(g, 0, -h - 1, r1 * 0.95, 8, 7, RED);
    if (T > 1) cab(g, 18, 10, 8, 7, 13, R, lit); // the keeper's window: lit when practised today
  });
  function mirror(g, x, y, w, h) { add(g, YELLOW, el(g, x, y - h / 2, w / 2 + 2, h / 2 + 2)); add(g, WATER, el(g, x, y - h / 2, w / 2 - 0.5, h / 2 - 0.5)); ln(g, [x - w * 0.2, y - h * 0.6, x + w * 0.05, y - h * 0.8]); }
  def('verus', 'hall of mirrors', function (g, T, R, lit) {
    if (T === 1) { ln(g, [-5, 8, 0, 2, 5, 8]); mirror(g, 0, 2, 11, 18); at(g, -12, 6, 1, function (g) { person(g, BLUE); }); return; } // someone looking at themselves
    var au = [0, 13, 16, 18][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 18, 22, 26][T - 1], b = [0, 0, au, av], c = cor(0, 0, au, av), i, n = T > 2 ? T - 1 : 2;
    if (T > 3) plinth(g, 22, 4);
    box(g, 0, 0, au, av, h, PAPER);
    for (i = 0; i < n; i++) { var d = (i + 0.5) * 2 * au / n; if (Math.abs(d - au * 1.45) < 4) continue; add(g, YELLOW, el(g, c.Lx + d, c.Ly + d * K - h * 0.5, 4, 6.5)); add(g, WATER, el(g, c.Lx + d, c.Ly + d * K - h * 0.5, 2.5, 5)); } // mirrors line its front
    wl(g, b, 0.72, 0, 7, 11); wr(g, b, 0.5, h * 0.45, 5, 7, lit);
    hip(g, 0, 0, au, av, h, 10, R, 2);
    var mh = [0, 18, 22, 30][T - 1]; mirror(g, 0, -h - 8, mh * 0.66, mh);
    if (T === 2) { ln(g, [22, 20, 26, 14, 30, 20]); mirror(g, 26, 14, 9, 15); } // one stands out front too
    if (T > 3) { var cy = -h - 8 - mh / 2; for (i = 0; i < 6; i++) { var t = -Math.PI * (0.1 + i * 0.16); ln(g, [Math.cos(t) * 15, cy + Math.sin(t) * 19, Math.cos(t) * 21, cy + Math.sin(t) * 25]); } }
  });
  function gear(g, x, y, r) { var a = [], i; for (i = 0; i < 32; i++) { var rr = i % 4 < 2 ? r : r * 0.78, t = i * Math.PI / 16; a.push(x + rr * Math.cos(t), y + rr * Math.sin(t)); } add(g, YELLOW, pg(g, a)); disc(g, 'k', x, y, r * 0.3); }
  function flask(g, x, y, r) {
    disc(g, PAPER, x, y, r);
    add(g, WATER, 'M' + X(g, x - r * 0.92) + ' ' + Y(g, y + r * 0.3) + 'A' + n1(r * 0.96 * g.s) + ' ' + n1(r * 0.96 * g.s) + ' 0 0 0 ' + X(g, x + r * 0.92) + ' ' + Y(g, y + r * 0.3) + 'z');
    add(g, PAPER, P(g, ['M', x - r * 0.3, y - r * 0.85, 'L', x - r * 0.3, y - r * 1.7, 'L', x + r * 0.3, y - r * 1.7, 'L', x + r * 0.3, y - r * 0.85]) + el(g, x + r * 0.15, y - r * 2.15, r * 0.22, r * 0.22) + el(g, x - r * 0.25, y - r * 2.7, r * 0.16, r * 0.16));
  }
  def('sci', 'laboratory', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 9, 5, 8, DIRT); top(g, 0, 4, 9, 5, 8, DIRT); flask(g, -2, -9, 4.5); flame(g, 8, -4, 0.4); if (lit) g.lit += el(g, 8, -7.5, 2.2, 3.2); return; }
    var au = [0, 13, 16, 18][T - 1], av = [0, 10, 12, 13][T - 1], h = [0, 16, 22, 26][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) { box(g, 20, -14, 3.5, 3.5, h + 18, PAPER); add(g, 'ln', P(g, ['M', 23, -h - 22, 'Q', 30, -h - 18, 23, -h - 14, 'Q', 16, -h - 10, 23, -h - 6, 'Q', 30, -h - 2, 23, -h + 2])); top(g, 20, -14, 3.5, 3.5, h + 18, MUTED); }
    var b = cab(g, 0, 0, au, av, h, R, lit, R); wl(g, b, 0.3, h * 0.42, au * 0.8, 6, lit); // a flat-roofed works, a long bench window
    var r = [0, 6, 8, 11][T - 1], fy = -h - 4 - r; box(g, 0, -h, 3, 3, 4, DIRT); // the great flask stands on the roof
    if (T > 2) ln(g, [r * 0.3, fy - r * 1.3, 16.5, -h - 28]); flask(g, 0, fy, r); // the column's still pipes into the flask
    mv(g, 'puff', 0, fy - r * 1.7, function () { add(g, WATER, el(g, 2, fy - r * 1.7, 1.6, 1.6) + el(g, -2, fy - r * 1.7 - 5, 2.2, 2.2) + el(g, 3, fy - r * 1.7 - 11, 2.8, 2.8)); }); // it bubbles over
    g.q = 1; box(g, -24, 14, 7, 3, 5, DIRT); top(g, -24, 14, 7, 3, 5, DIRT); g.q = 0; flask(g, -27, 4.5, 3); flask(g, -20, 7.5, 2.4); // a bench of glassware outside
    if (T > 3 && g.w < 4) flask(g, -14, -h + 2, 4);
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
  function qmark(g, x, y, s, lit) { // y = the top of the hook; a lit sign
    var d = (P(g, ['M', x - 8 * s, y + 9 * s, 'Q', x - 8 * s, y, x, y, 'Q', x + 8 * s, y, x + 8 * s, y + 8 * s, 'Q', x + 8 * s, y + 13 * s, x + 2.5 * s, y + 16 * s, 'L', x + 2.5 * s, y + 21 * s, 'L', x - 2.5 * s, y + 21 * s, 'L', x - 2.5 * s, y + 13 * s,
      'Q', x + 3 * s, y + 11 * s, x + 3 * s, y + 8 * s, 'Q', x + 3 * s, y + 5 * s, x, y + 5 * s, 'Q', x - 3 * s, y + 5 * s, x - 3 * s, y + 9 * s, 'z']) + el(g, x, y + 26 * s, 2.8 * s, 2.8 * s));
    add(g, YELLOW, d); if (lit) g.lit += d;
  }
  def('rog', 'question tower', function (g, T, R, lit) {
    var s = [0.55, 0.75, 1, 1.3][T - 1], aa = [6.5, 7.5, 9, 10][T - 1], h = [13, 26, 38, 44][T - 1], rh = [7, 9, 11, 11][T - 1], b = [0, 0, aa, aa]; // a tower at every size
    if (T > 3) { plinth(g, 22, 4); cab(g, -22, -6, 8, 7, 12, R, lit); }
    box(g, 0, 0, aa, aa, h, PAPER); door(g, b, 0.5); if (T > 1) wl(g, b, 0.5, h * 0.6, 4, 7, lit); wr(g, b, 0.5, h * 0.4, 4, T > 1 ? 7 : 5, lit); hip(g, 0, 0, aa, aa, h, rh, R, 2);
    if (T > 3) cab(g, 22, 10, 8, 7, 12, R, lit);
    ln(g, [0, -h - rh + 2, 0, -h - rh - 3]); qmark(g, 0, -h - rh - 3 - 29 * s, s, lit);
  });
  function scales(g, x, y, s) { // y = the foot of the post
    ln(g, [x, y, x, y - 18 * s]); mv(g, 'swing', x, y - 15 * s, function () { ln(g, [x - 11 * s, y - 15 * s, x + 11 * s, y - 15 * s]);
    ln(g, [x - 14 * s, y - 6 * s, x - 11 * s, y - 15 * s, x - 8 * s, y - 6 * s]); ln(g, [x + 8 * s, y - 6 * s, x + 11 * s, y - 15 * s, x + 14 * s, y - 6 * s]);
    add(g, YELLOW, half(g, x - 11 * s, y - 6 * s, 4.5 * s, 2.8 * s) + half(g, x + 11 * s, y - 6 * s, 4.5 * s, 2.8 * s) + el(g, x, y - 19 * s, 2 * s, 2 * s)); }, { a: 10 });
  }
  def('jus', 'courthouse', function (g, T, R, lit) {
    if (T === 1) { cab(g, 0, 2, 9, 8, 14, R, lit); scales(g, 0, -22, 0.6); return; }
    var au = [0, 15, 18, 19][T - 1], av = [0, 11, 12, 14][T - 1], h = [0, 18, 22, 26][T - 1], b = [0, 0, au, av], c = cor(0, 0, au, av);
    if (T > 3) plinth(g, 22, 5);
    if (T > 2) { g.q = 1; box(g, 0, 0, au + 3, av + 3, 3, DIRT); top(g, 0, 0, au + 3, av + 3, 3, DIRT); g.q = 0; lift(g, -3); }
    box(g, 0, 0, au, av, h, PAPER); cols(g, lq, c, 2 * au, 0, h - 3, true); wr(g, b, 0.5, h * 0.45, 5, 7, lit);
    gable(g, 0, 0, au, av, h, 8, R, YELLOW, 2);
    scales(g, 0, -h - 6, [0, 0.9, 1.2, 1.6][T - 1]);
  });
  function stork(g, x, y, s, bundle) { // y = the rim of the nest
    add(g, DIRT, el(g, x, y, 8 * s, 3.2 * s)); ln(g, [x - 7 * s, y - 1 * s, x + 6 * s, y + 1.5 * s]);
    add(g, PAPER, el(g, x - 1 * s, y - 5 * s, 5.5 * s, 3.5 * s)); add(g, 'k', pg(g, [x - 6.5 * s, y - 5 * s, x + 1 * s, y - 7 * s, x - 2 * s, y - 3 * s]));
    ln(g, [x + 3 * s, y - 7 * s, x + 4 * s, y - 15 * s]); add(g, PAPER, el(g, x + 4.5 * s, y - 16 * s, 2.3 * s, 2.3 * s));
    add(g, RED, pg(g, [x + 6 * s, y - 17 * s, x + 12 * s, y - 15.5 * s, x + 6 * s, y - 15 * s]));
    if (bundle) { ln(g, [x + 10 * s, y - 15.5 * s, x + 11 * s, y - 10 * s]); add(g, PAPER, el(g, x + 11 * s, y - 7 * s, 3 * s, 3.2 * s)); }
  }
  def('nasc', 'stork tower', function (g, T, R, lit) {
    if (T < 3) {
      var b = cab(g, -6, 0, T === 1 ? 8 : 12, T === 1 ? 7 : 10, T === 1 ? 10 : 16, R, lit, 'g'), ch = T === 1 ? 26 : 38; if (T === 1) wl(g, b, 0.3, 5, 4, 5, lit);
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
  cross = moving('swing', cross, 9);
  function spire(g, x, y, a, h, rh, R, lit) { var b = [x, y, a, a]; box(g, x, y, a, a, h, PAPER); wl(g, b, 0.5, h - 10, 3, 6, lit); hip(g, x, y, a, a, h, rh, R, 1); cross(g, x, y - h - rh); }
  def('sacer', 'chapel', function (g, T, R, lit) {
    if (T === 1) { var c1 = cor(0, 4, 6, 5); box(g, 0, 4, 6, 5, 13, PAPER); archL(g, c1, 3.5, 8.5, 6); gable(g, 0, 4, 6, 5, 13, 8, R, PAPER, 2); cross(g, 6, 4 + 6 * K - 13 - 8); return; }
    var au = [0, 13, 15, 16][T - 1], av = [0, 8, 9, 10][T - 1], h = [0, 14, 17, 20][T - 1], b = [-4, -4, au, av], c = cor(-4, -4, au, av), i;
    if (T > 3) plinth(g, 22, 4);
    box(g, -4, -4, au, av, h, PAPER); for (i = 0; i < 3; i++) archL(g, c, au * (0.35 + i * 0.5) - 2, au * (0.35 + i * 0.5) + 2, h * 0.55);
    gable(g, -4, -4, au, av, h, 10 + T, R, PAPER, 2);
    if (T < 4) { var sx = -4 + au + 5, sy = -4 + K * (au + 5), sa = 5 + T * 0.5; spire(g, sx, sy, sa, h + 8 + T * 6, 14 + T * 3, R, lit); if (T > 2) { var rc = cor(sx, sy, sa, sa); var rw = el(g, rc.Lx + sa, rc.Ly + sa * K - h * 0.7, 3.2, 3.6); add(g, PAPER, rw); g.lit += rw; rays(rc.Lx + sa, rc.Ly + sa * K - h * 0.7); } }
    else { var gx = -4 + au, gy = -4 + K * au - h - 5; add(g, PAPER, el(g, gx, gy, 5, 5)); rays(gx, gy); var cc = cor(-4, -4, au, av); spire(g, cc.Rx, cc.Ry, 5, 38, 24, R, lit); spire(g, cc.Fx + 2, cc.Fy - 1, 5, 38, 24, R, lit); }
    function rays(x, y) { ln(g, [x - 4, y, x + 4, y]); ln(g, [x, y - 4, x, y + 4]); }
  });
  function bootP(g, x, y) { return P(g, ['M', x - 12, y, 'L', x - 12, y - 32, 'L', x + 2, y - 32, 'L', x + 2, y - 16, 'Q', x + 4, y - 11, x + 14, y - 10, 'Q', x + 22, y - 9, x + 22, y - 3, 'L', x + 22, y, 'z']); }
  def('ped', 'boot house', function (g, T, R, lit) {
    var s = [0.62, 0.8, 1, 1.18][T - 1];
    if (T > 3) { plinth(g, 22, 4); tr(g, 30, -10, 0.8); }
    at(g, -4, 6, s, function (g) {
      mv(g, 'bob', 0, 0, function () { if (T > 2) chimney(g, -8, -3, 34, 12);
      add(g, DIRT, bootP(g, 5, -2.8)); add(g, 'sh', bootP(g, 5, -2.8)); add(g, DIRT, bootP(g, 0, 0));
      add(g, 'k', pg(g, [-12, 0, 22, 0, 22, -2.5, -12, -2.5]));
      var w = pg(g, [-8, -24, -3, -24, -3, -18, -8, -18]) + (T > 1 ? pg(g, [-8, -14, -3, -14, -3, -8, -8, -8]) : '');
      add(g, 'k', w + P(g, ['M', 8, -2.5, 'L', 8, -8, 'Q', 11, -12, 14, -8, 'L', 14, -2.5, 'z'])); if (lit) g.lit += w;
      if (T > 1) ln(g, [2, -28, -1, -26, 2, -24, -1, -22, 2, -20]);
      add(g, R, pg(g, [-15, -31, -5, -44, 10, -36, 5, -31])); }, { far: [0, -6] });
    });
    if (T > 3) at(g, 22, 18, 0.35, function (g) { add(g, DIRT, bootP(g, 0, 0)); });
  });
  function ruin(g, cx, cy, a, h, lc, rc) {
    var c = cor(cx, cy, a, a), lw = [c.Fx, c.Fy, c.Lx, c.Ly], rw = [c.Rx, c.Ry, c.Fx, c.Fy], i;
    var bk = [c.Lx, c.Ly, c.Fx, c.Fy, c.Rx, c.Ry], bh = [0.85, 0.72, 0.8, 0.58, 0.7, 0.55, 0.62, 0.9, 0.95]; // right to left along the back
    bh.forEach(function (q, j) { var t = j / 8, e = t < 0.5 ? t * 4 * a : (1 - t) * 4 * a; bk.push(c.Rx - t * 4 * a, c.Ry - e * K - h * q); });
    add(g, '#8E8A9A', pg(g, bk));
    for (i = 0; i < lc.length; i++) { var t = i / (lc.length - 1); lw.push(c.Lx + t * 2 * a, c.Ly + t * 2 * a * K - h * lc[i]); }
    for (i = 0; i < rc.length; i++) { var u = i / (rc.length - 1); rw.push(c.Fx + u * 2 * a, c.Fy - u * 2 * a * K - h * rc[i]); }
    var r = pg(g, rw); add(g, PAPER, pg(g, lw) + r); add(g, 'sh', r);
    return c;
  }
  def('frang', 'broken tower', function (g, T, R, lit) {
    var a = [7, 10, 12, 13][T - 1], h = [16, 28, 40, 52][T - 1];
    if (T > 3) plinth(g, 22, 4);
    function wing() { var wx = 20, wy = 8; box(g, wx, wy, 3, 11, 13, PAPER); top(g, wx, wy, 3, 11, 13, '#8E8A9A'); var cw = cor(wx, wy, 3, 11); add(g, 'k', P(g, ['M', cw.Fx + 7, cw.Fy - 7 * K, 'L', cw.Fx + 7, cw.Fy - 7 * K - 5, 'Q', cw.Fx + 11, cw.Fy - 11 * K - 12, cw.Fx + 15, cw.Fy - 15 * K - 5, 'L', cw.Fx + 15, cw.Fy - 15 * K, 'z'])); }
    var c = ruin(g, 0, 0, a, h, [1, 0.9, 0.7, 0.82, 0.5, 0.62, 0.92], [0.92, 0.6, 0.74, 0.4, 0.55, 0.85]);
    var b = [0, 0, a, a]; g.lit += archL(g, c, a - 3, a + 3, 9); flame(g, c.Lx + a, c.Ly + a * K + 1, 0.55); // someone camps in the ruin: firelight in the arch, dark windows
    if (T > 1) { wl(g, b, 0.3, h * 0.45, 3, 7); wr(g, b, 0.3, h * 0.35, 3, 7); ln(g, [c.Fx + 2, c.Fy - h * 0.6, c.Fx + 5, c.Fy - h * 0.45, c.Fx + 3, c.Fy - h * 0.3, c.Fx + 6, c.Fy - h * 0.15]); }
    if (T > 2) add(g, TREE, el(g, c.Lx + 3, c.Ly - h * 0.4, 4, 6) + el(g, c.Lx + 6, c.Ly + 3 * K - h * 0.2, 4, 5) + el(g, c.Fx + 2 * a - 4, c.Fy - (2 * a - 4) * K - h * 0.3, 3.5, 5));
    if (T > 2) wing(); at(g, -18, 14, 0.6, rock); at(g, -10, 18, 0.45, rock); if (T > 1) at(g, 10, T > 3 ? 15 : 20, 0.5, rock);
  });
  function washline(g, x0, y0, x1, y1, h, cols) {
    var c = [(x0 + x1) / 2, (y0 + y1) / 2 - h + 6], d = pl(g, [x0, y0, x0, y0 - h]) + pl(g, [x1, y1, x1, y1 - h]) + P(g, ['M', x0, y0 - h, 'Q', c[0], c[1], x1, y1 - h]), i;
    add(g, 'ln', d);
    cols.forEach(function (col, i) { var t = (i + 1) / (cols.length + 1), u = 1 - t, x = u * u * x0 + 2 * t * u * c[0] + t * t * x1, y = u * u * (y0 - h) + 2 * t * u * c[1] + t * t * (y1 - h); mv(g, 'swing', x, y, function () { add(g, col, pg(g, [x - 3, y, x + 3, y + 1, x + 3, y + 9, x - 3, y + 8])); }, { a: 22 }); });
  }
  function tub(g, x, y, r) { cyl(g, x, y, r, r + 1, 6, DIRT); add(g, WATER, el(g, x, y - 6, r, (r) * K)); add(g, PAPER, el(g, x - 2, y - 8, 2.4, 2.4) + el(g, x + 2.5, y - 9.5, 2, 2) + el(g, x + 0.5, y - 12, 1.6, 1.6)); }
  def('lav', 'laundry', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    if (T > 1) { var au = [0, 11, 15, 17][T - 1], h = [0, 13, 18, 22][T - 1]; cab(g, -10, -10, au, 9 + T, h, R, lit, 'g'); if (T > 2) { chimney(g, -18, -16, h + 10, 12); smoke(g, -16, -16 - h - 30); } if (T > 3) { chimney(g, -2, -12, h + 8, 12); smoke(g, 0, -h - 40); } }
    washline(g, [-6, 8, 4, 4][T - 1], [10, 4, -2, -4][T - 1], [16, 30, 34, 36][T - 1], [-2, -8, -14, -16][T - 1], 18, T === 1 ? [RED, BLUE] : [RED, BLUE, YELLOW]);
    if (T === 1) lantern(g, 16, -20, lit); // hung from the line's post, for washing at dusk
    if (T > 2) washline(g, -30, 16, 0, 26, 16, [PAPER, YELLOW, RED]);
    tub(g, [-14, 16, 18, 22][T - 1], [12, 14, 18, 18][T - 1], 7);
    if (T > 3) { add(g, PAPER, el(g, 32, -40, 5, 5) + el(g, 40, -52, 3.5, 3.5) + el(g, 26, -58, 3, 3)); ln(g, [30, -43, 32, -44]); }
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
  function bust(g, x, y, s, gold) {
    add(g, PAPER, P(g, ['M', x - 11 * s, y, 'Q', x - 11 * s, y - 9 * s, x - 4 * s, y - 10 * s, 'L', x + 4 * s, y - 10 * s, 'Q', x + 11 * s, y - 9 * s, x + 11 * s, y, 'z']));
    g.q = 2; add(g, PAPER, el(g, x, y - 19.5 * s, 7.5 * s, 9.5 * s));
    add(g, 'k', el(g, x - 2.8 * s, y - 21 * s, 1 * s, 1.3 * s) + el(g, x + 2.8 * s, y - 21 * s, 1 * s, 1.3 * s));
    ln(g, [x, y - 20 * s, x + 1.4 * s, y - 16.5 * s, x, y - 16 * s]); ln(g, [x - 2 * s, y - 13.5 * s, x + 2 * s, y - 13.5 * s]);
    var d = '', i; for (i = 0; i < 7; i++) { var t = Math.PI * (1.05 + i * 0.15); d += el(g, x + Math.cos(t) * 7.5 * s, y - 21 * s + Math.sin(t) * 8.5 * s, 2.2 * s, 1.4 * s); } add(g, gold ? YELLOW : TREE, d); g.q = 0;
  }
  def('caput', 'giant head', function (g, T, R, lit) {
    var s = [0.5, 0.75, 1.1, 1.6][T - 1], a = [6, 7, 9, 11][T - 1], h = [10, 13, 14, 16][T - 1];
    if (T > 3) { plinth(g, 22, 3); plinth(g, 19, 3); }
    if (T === 3) { g.q = 1; box(g, 0, 0, 16, 16, 3, DIRT); top(g, 0, 0, 16, 16, 3, DIRT); g.q = 0; lift(g, -3); }
    if (T > 2) [-1, 1].forEach(function (k) { brazier(g, k * (T > 3 ? 28 : 24), -1, 1.1, lit); }); // fires either side of the head
    box(g, 0, 0, a, a, h, PAPER); top(g, 0, 0, a, a, h, DIRT);
    bust(g, 0, -h - 2, s, T > 3);
  });
  def('capere', 'harbour crane', sp('crane', [0.62, 0.78, 0.92, 0.94], 4, function (g) {
    box(g, 28, 12, 5, 5, 9, DIRT); top(g, 28, 12, 5, 5, 9, DIRT); box(g, 28, 3, 4, 4, 7, DIRT); top(g, 28, 3, 4, 4, 7, YELLOW);
  }));
  function sword(g, x, y, s) {
    add(g, PAPER, pg(g, [x - 2 * s, y, x + 2 * s, y, x + 2 * s, y - 24 * s, x - 2 * s, y - 24 * s])); if (s > 1) ln(g, [x, y - 2 * s, x, y - 22 * s]);
    add(g, YELLOW, pg(g, [x - 8 * s, y - 24 * s, x + 8 * s, y - 24 * s, x + 7 * s, y - 27 * s, x - 7 * s, y - 27 * s]));
    add(g, DIRT, pg(g, [x - 1.5 * s, y - 27 * s, x + 1.5 * s, y - 27 * s, x + 1.5 * s, y - 34 * s, x - 1.5 * s, y - 34 * s])); disc(g, YELLOW, x, y - 36 * s, 2.5 * s);
  }
  function gazebo(g, x, y, r, h, R, two, lit) {
    cyl(g, x, y, r, r, 3, PAPER); add(g, PAPER, el(g, x, y - 3, r, r * K));
    var d = '', i; for (i = 0; i < 6; i++) { var t = i * Math.PI / 3 + 0.5, px = x + r * 0.85 * Math.cos(t), py = y - 3 + r * K * 0.85 * Math.sin(t); d += pl(g, [px, py, px, py - h]); } add(g, 'ln', d); lantern(g, x, y - h - 2, lit);
    cone(g, x, y, r + 3, h + 3, r * 0.55, R); if (two) cone(g, x, y, r * 0.5, h + 3 + r * 0.42, r * 0.5, R);
    ln(g, [x, y - h - 3 - r * (two ? 0.92 : 0.55), x, y - h - 9 - r * (two ? 0.92 : 0.55)]);
  }
  def('plac', 'pond gazebo', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 3);
    add(g, WATER, el(g, -14, 12, [14, 14, 16, 16][T - 1], 7)); if (T > 2) mv(g, 'drift', 0, 0, function () { add(g, TREE, el(g, -20, 12, 3, 1.6) + el(g, -10, 15, 2.6, 1.4)); }, { far: [4, 1] });
    if (T === 1) { box(g, 12, 0, 6, 2, 4, DIRT); top(g, 12, 0, 6, 2, 4, DIRT); tr(g, 20, -10, 1); return; }
    g.q = 1; add(g, DIRT, pg(g, [-4, 12, 1.5, 12.5, 7.5, -1, 2, -1.5])); ln(g, [-3, 12.2, -3, 16]); g.q = 0; // a jetty out to the pond
    gazebo(g, 10, -6, [0, 9, 12, 15][T - 1], [0, 12, 15, 18][T - 1], R, T > 2, lit);
    if (T > 3) { tr(g, -30, -8, 0.9); add(g, YELLOW, el(g, 23, 6, 2, 2) + el(g, 29, 3, 2, 2) + el(g, 17, 9, 2, 2)); }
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
    L.forEach(function (q) { mv(g, 'bob', 0, 0, function () { block(g, q[0], K * q[0] - q[3] * hh, a, q[2], q[1]); }, { far: [0, -3 - 5 * q[3]] }); });
    if (T > 3) { var o = g.q, f = el(g, -10, 14.5, 2.8, 2) + el(g, -21, 8.5, 2.8, 2); g.q = 1; fine(add)(g, YELLOW, f); g.q = o; g.lit += f; } // footlights on the plinth
  });
  function heart(g, x, y, s, col) { add(g, col || RED, P(g, ['M', x, y, 'Q', x - 11 * s, y - 8 * s, x - 9.5 * s, y - 14 * s, 'Q', x - 7 * s, y - 19 * s, x, y - 14 * s, 'Q', x + 7 * s, y - 19 * s, x + 9.5 * s, y - 14 * s, 'Q', x + 11 * s, y - 8 * s, x, y, 'z'])); }
  def('path', 'heart pavilion', function (g, T, R, lit) {
    if (T === 1) { ln(g, [4, 10, 4, -10]); heart(g, 4, -10, 0.85); box(g, -12, 6, 6, 2, 4, DIRT); top(g, -12, 6, 6, 2, 4, DIRT); return; }
    var r = [0, 10, 13, 16][T - 1], h = [0, 14, 18, 22][T - 1];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) { heart(g, -24, 6, 0.8, TREE); heart(g, 26, 8, 0.8, TREE); }
    cyl(g, 0, 0, r, r, h, PAPER); add(g, 'k', pg(g, [-3, r * K, 3, r * K, 3, r * K - 11, -3, r * K - 11]));
    if (T > 2) { var d = '', i; for (i = 0; i < 6; i++) { var t = Math.PI * (0.12 + i * 0.152); d += pl(g, [r * Math.cos(t), r * K * Math.sin(t), r * Math.cos(t), r * K * Math.sin(t) - h + 2]); } add(g, 'ln', d); }
    cwin(g, 0, 0, r, h * 0.55, 2, 3, 5, lit);
    if (T > 3) dome(g, 0, 0, r, h, R); else cone(g, 0, 0, r + 2, h, r * 0.9, R);
    var top0 = T > 3 ? -h - r : -h - r * 0.9; ln(g, [0, top0, 0, top0 - 5]); heart(g, 0, top0 - 4, [0, 0.8, 1.2, 1.7][T - 1]);
  });
  function doves(g, pts) { var d = '', i; for (i = 0; i < pts.length; i += 2) { var x = pts[i], y = pts[i + 1]; d += pg(g, [x + 2, y - 1, x + 7, y - 2, x + 6, y + 1.5]) + el(g, x, y, 3.6, 2.2) + el(g, x - 3.4, y - 2, 1.7, 1.7) + pg(g, [x - 1.5, y - 0.5, x + 1.5, y - 7, x + 3, y - 0.5]); } add(g, PAPER, d); }
  def('phil', 'dovecote', function (g, T, R, lit) {
    if (T < 3) {
      var hh = T === 1 ? 9 : 16; ln(g, [0, 8, 0, -16]); box(g, 0, -16, 6, 6, hh, PAPER); var c = cor(0, -16, 6, 6);
      add(g, 'k', el(g, c.Lx + 6, c.Ly + 6 * K - hh * 0.5, 1.6, 2) + (T > 1 ? el(g, c.Lx + 6, c.Ly + 6 * K - hh * 0.8 + 6, 1.6, 2) + el(g, c.Fx + 6, c.Fy - 6 * K - hh * 0.5, 1.6, 2) : ''));
      hip(g, 0, -16, 6, 6, hh, 8, R, 2); ln(g, [0, -8, 5, -8]); lantern(g, 5, -8, lit); doves(g, T === 1 ? [8, -10] : [10, -12, -12, -30]); return;
    }
    var r = T > 3 ? 13 : 10, h = T > 3 ? 34 : 26;
    if (T > 3) plinth(g, 20, 4);
    cyl(g, 0, 0, r, r * 0.9, h, PAPER); cwin(g, 0, 0, r, h * 0.45, 5, 2, 2.5, lit); cwin(g, 0, 0, r * 0.95, h * 0.75, 4, 2, 2.5); add(g, 'k', pg(g, [-3, r * K, 3, r * K, 3, r * K - 10, -3, r * K - 10]));
    cone(g, 0, 0, r * 0.9 + 2, h, r * 0.8, R);
    if (T > 3) { cyl(g, 0, -h - r * 0.8 + 2, 3, 3, 6, PAPER); cone(g, 0, -h - r * 0.8 + 2, 4, 6, 5, R); }
    doves(g, T > 3 ? [19, -20, -21, -36, 22, -54, -24, -60, 12, -78] : [14, -16, -16, -30, 18, -44]);
  });
  def('chron', 'clock tower', sp('clock', [0.76, 0.84, 0.9, 0.9], 4, function (g, R, lit) { cab(g, 22, 12, 8, 7, 14, R, lit); }));
  function crown(g, x, y, s) {
    add(g, YELLOW, pg(g, [x - 10 * s, y, x + 10 * s, y, x + 11 * s, y - 12 * s, x + 5.5 * s, y - 6 * s, x, y - 15 * s, x - 5.5 * s, y - 6 * s, x - 11 * s, y - 12 * s]) + el(g, x - 11 * s, y - 13 * s, 1.6 * s, 1.6 * s) + el(g, x, y - 16 * s, 1.6 * s, 1.6 * s) + el(g, x + 11 * s, y - 13 * s, 1.6 * s, 1.6 * s));
    add(g, RED, el(g, x, y - 4 * s, 1.8 * s, 1.8 * s) + el(g, x - 6 * s, y - 3 * s, 1.3 * s, 1.3 * s) + el(g, x + 6 * s, y - 3 * s, 1.3 * s, 1.3 * s));
  }
  def('cracy', 'crown palace', function (g, T, R, lit) {
    if (T === 1) { cab(g, 0, 2, 9, 8, 14, R, lit); crown(g, 0, -24, 0.5); return; }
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
    var z = n * st; if (T < 3) brazier(g, 0, -z + 2, 1, lit); // a fire on the top tier, then a lit shrine
    else { var sd = lq(g, cor(0, -z, 4.5, 4.5), 3, 6, 0, 5); box(g, 0, -z, 4.5, 4.5, 8, PAPER); mv(g, 'blink', 0, 0, function () { add(g, YELLOW, sd); }); if (lit) g.lit += sd; hip(g, 0, -z, 4.5, 4.5, 8, 7, T > 3 ? YELLOW : R, 1.5); }

  });
  def('graph', 'printing house', sp('printing', [0.78, 0.84, 0.88, 0.88], 3, function (g) {
    cyl(g, 24, 14, 5, 4, 7, MUTED); mv(g, 'swing', 24, 7, function () { add(g, PAPER, P(g, ['M', 24, 7, 'Q', 21, -14, 38, -34, 'Q', 33, -10, 24, 7, 'z'])); ln(g, [24, 6, 34, -28]); }, { a: 14 });
  }));
  def('pan', 'pantheon', function (g, T, R, lit) {
    var r = [9, 12, 15, 18][T - 1], h = [8, 11, 13, 15][T - 1], x = -4, y = -6;
    if (T > 3) plinth(g, 22, 4);
    cyl(g, x, y, r, r, h, PAPER); add(g, 'ln', ring(g, x, y - h + 3, r));
    dome(g, x, y, r, h, PAPER); add(g, 'ln', P(g, ['M', x - r * 0.95, y - h - r * 0.28, 'Q', x, y - h - r * 0.05, x + r * 0.95, y - h - r * 0.28]));
    if (T > 2) add(g, 'k', el(g, x, y - h - r * 0.9, r * 0.2, r * 0.08));
    if (T === 1) { var dr = pg(g, [x - 2.5, y + r * K, x + 2.5, y + r * K, x + 2.5, y + r * K - 7, x - 2.5, y + r * K - 7]); add(g, 'k', dr); g.lit += dr; return; }
    var pu = [0, 5, 6, 7][T - 1], pv = [0, 7, 9, 10][T - 1], ph = h + 3, px = x + r * 0.55 + 4, py = y + r * 0.55 + 4, c = cor(px, py, pu, pv);
    box(g, px, py, pu, pv, ph, PAPER); g.lit += cols(g, rq, c, 2 * pv, 0, ph - 3); // lamplight between the columns
    gable(g, px, py, pu, pv, ph, 6, R, PAPER, 1.5);
  });
  function face(g, x, y, r, col, happy) {
    disc(g, col, x, y, r); add(g, 'k', el(g, x - r * 0.35, y - r * 0.2, r * 0.12, r * 0.17) + el(g, x + r * 0.35, y - r * 0.2, r * 0.12, r * 0.17));
    add(g, 'ln', P(g, happy ? ['M', x - r * 0.45, y + r * 0.25, 'Q', x, y + r * 0.75, x + r * 0.45, y + r * 0.25] : ['M', x - r * 0.45, y + r * 0.58, 'Q', x, y + r * 0.1, x + r * 0.45, y + r * 0.58]));
  }
  def('eudys', 'two-faced gate', function (g, T, R, lit) {
    var u = [8, 11, 13, 15][T - 1], h = [14, 18, 24, 30][T - 1], r = [5, 7, 9, 11][T - 1], a = [2, 3.5, 4, 5][T - 1];
    if (T > 2) top(g, -6, 3.3, 4, 32, 0, DIRT); // the path through the gate runs on to the shore road
    if (T > 3) plinth(g, 22, 4);
    if (T === 1) { ln(g, [-u, -u * K, -u, -u * K - h]); ln(g, [u, u * K, u, u * K - h]); }
    else { box(g, -u, -u * K, a, a, h, PAPER); box(g, u, u * K, a, a, h, PAPER); box(g, 0, -h, u + a, a, 5, PAPER); top(g, 0, -h, u + a, a, 5, R); }
    face(g, -u, -u * K - h - (T === 1 ? 0 : 5) - r, r, YELLOW, true); face(g, u, u * K - h - (T === 1 ? 0 : 5) - r, r, BLUE, false);
    if (T > 1 && T < 4) lantern(g, 0, -h + 1, lit);
    if (T > 3) { flame(g, -u, -u * K - h - 5 - 2 * r - 1, 0.7); flame(g, u, u * K - h - 5 - 2 * r - 1, 0.7); g.lit += el(g, -u, -u * K - h - 5 - 2 * r - 7, 4, 5) + el(g, u, u * K - h - 5 - 2 * r - 7, 4, 5); }
  });
  // own campanile, not the kit's bell: there the roof eave hides the bell. Red roof so the yellow bell shows in Greek areas
  def('phone', 'bell tower', function (g, T, R, lit) {
    var a = [9, 10, 11, 12][T - 1], hh = [14, 24, 34, 44][T - 1], ph = 30, b = [0, 0, a, a], c = cor(0, -hh, a, a);
    if (T > 3) { plinth(g, 22, 5); ln(g, [-34, 12, -34, -8]); ln(g, [-14, 22, -14, 2]); ln(g, [-36, -8, -12, 3]);
      var d = '', i; for (i = 0; i < 3; i++) { var x = -31 + i * 7.5, y = i * 3.6; d += P(g, ['M', x - 3, y, 'Q', x - 2.6, y - 6, x, y - 6, 'Q', x + 2.6, y - 6, x + 3, y, 'z']); } add(g, YELLOW, d); }
    box(g, 0, 0, a, a, hh, PAPER); door(g, b, 0.5); wr(g, b, 0.5, hh * 0.55, 4, T > 1 ? 7 : 5, lit); top(g, 0, 0, a, a, hh, DIRT);
    ln(g, [c.Bx, c.By, c.Bx, c.By - ph]);
    var w = 5 + T, by = -hh - 2; mv(g, 'swing', 0, by - 11 - T, function () { add(g, YELLOW, P(g, ['M', -w, by, 'Q', -w + 1, by - 11 - T, 0, by - 11 - T, 'Q', w - 1, by - 11 - T, w, by, 'z'])); add(g, 'k', el(g, 0, by + 1, 1.8, 1.8)); }, { a: 24 });
    ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - ph]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - ph]); // no front post: it would cross the bell
    hip(g, 0, 0, a, a, hh + ph, 12 + 2 * T, R === YELLOW ? RED : R, 0);
    if (T > 2) { var t = cor(0, -hh - ph, 0, 0); ln(g, [0, t.Fy - 12 - 2 * T, 0, t.Fy - 22 - 2 * T]); }
  });
  function temple(g, R) { box(g, 0, 0, 7, 5, 7, PAPER); var c = cor(0, 0, 7, 5), d = '', i, dr = rq(g, c, 3.4, 6.6, 0, 5); for (i = 1; i < 4; i++) d += pl(g, [c.Lx + i * 3.5, c.Ly + i * 3.5 * K, c.Lx + i * 3.5, c.Ly + i * 3.5 * K - 7]); add(g, 'ln', d); add(g, 'k', dr); g.lit += dr; gable(g, 0, 0, 7, 5, 7, 4, R, PAPER, 1); }
  function cloud(g, x, y, s, col) { add(g, col, P(g, ['M', x - 14 * s, y + 4 * s, 'Q', x - 18 * s, y - 4 * s, x - 8 * s, y - 4 * s, 'Q', x - 6 * s, y - 12 * s, x + 2 * s, y - 10 * s, 'Q', x + 8 * s, y - 14 * s, x + 11 * s, y - 5 * s, 'Q', x + 18 * s, y - 3 * s, x + 14 * s, y + 4 * s, 'z'])); }
  def('theos', 'mountain temple', function (g, T, R, lit) {
    if (T === 1) { mound(g); box(g, 2, -4, 5, 4, 6, PAPER); top(g, 2, -4, 5, 4, 6, DIRT); flame(g, 2, -10, 0.6); g.lit += el(g, 2, -14, 2.2, 3); return; }
    var w = [0, 28, 36, 44][T - 1], h = [0, 30, 44, 60][T - 1], s = [0, 0.75, 0.95, 1.15][T - 1];
    add(g, PAPER, pg(g, [-w, 8, -w * 0.3, -h * 0.6, 0, -h, w * 0.45, -h * 0.55, w, 8])); add(g, 'sh', pg(g, [0, -h, w * 0.45, -h * 0.55, w, 8, w * 0.2, 8]));
    g.q = 1; add(g, TREE, pg(g, [-w, 8, -w * 0.6, -h * 0.3, -w * 0.25, -h * 0.25, w * 0.3, -h * 0.2, w * 0.7, -h * 0.15, w, 8]));
    g.q = 0; var tp = [[w * 0.6, 8], [w * 0.25, -h * 0.2], [w * 0.42, -h * 0.42], [w * 0.15, -h * 0.65], [w * 0.05, -h + 4]]; // the pilgrims' switchback up to the temple
    add(g, DIRT, pg(g, [].concat.apply([], tp.map(function (q) { return [q[0] - 1.6, q[1]]; }).concat(tp.slice().reverse().map(function (q) { return [q[0] + 1.6, q[1]]; })))));
    if (T > 2) cloud(g, -w * 0.45, -h * 0.45, 0.7, PAPER);
    at(g, 0, -h + 3, s, function (g) { temple(g, T > 3 ? YELLOW : R); });
    if (T > 2) cloud(g, w * 0.5, -h * 0.35, 0.8, PAPER);
    if (T > 3) { cloud(g, -22, -h - 8, 0.8, MUTED); g.q = 2; var bt = pg(g, [-24, -h - 6, -18, -h - 6, -22, -h + 6, -16, -h + 6, -28, -h + 22, -24, -h + 8, -29, -h + 8]); mv(g, 'blink', 0, 0, function () { add(g, YELLOW, bt); }); g.lit += bt; g.q = 0; }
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
    var uy = T > 1 ? -2 : 2, uw = h * 0.36, zz = ['M'], k; // a meander band round its belly, and from level 10 a ballot slot in its neck with pebbles dropping in
    for (k = 0; k <= 8; k++) zz.push(-uw * 0.8 + k * uw * 0.2, uy - h * (k % 2 ? 0.47 : 0.39), k < 8 ? 'L' : '');
    add(g, 'ln', P(g, zz));
    if (T > 2) { add(g, 'k', pg(g, [-4, uy - h * 0.86, 4, uy - h * 0.86, 4, uy - h * 0.86 + 1.6, -4, uy - h * 0.86 + 1.6])); var o = g.q; g.q = 2; mv(g, 'flow', 0, 0, function () { add(g, PAPER, el(g, -1.5, uy - h - 5, 1.6, 1.6) + el(g, 2, uy - h - 11, 1.6, 1.6) + el(g, -0.5, uy - h - 17, 1.6, 1.6)); }, { far: [0, 6] }); g.q = o; }
    if (T > 3) { var fb = ''; [-26, 26].forEach(function (x) { g.q = 1; box(g, x, -6, 2.5, 2.5, 9, DIRT); top(g, x, -6, 3.5, 3.5, 9, MUTED); g.q = 0; flame(g, x, -15, 0.55); fb += el(g, x, -19, 3.5, 4.5); }); g.lit += fb; }
    var pts = [[-16, 10, 14, 8], [-20, 8, 20, 6, -10, 18, 12, 18], [-26, 6, 24, 4, -16, 18, 16, 18, -2, 22, 30, 14], [-30, 4, 30, 2, -20, 16, 20, 16, -8, 22, 8, 22, -34, 14, 34, 12]][T - 1];
    crowd(g, pts.filter(function (v, i) { return (i >> 1) % 2 === 0; }), BLUE); crowd(g, pts.filter(function (v, i) { return (i >> 1) % 2 === 1; }), RED);
  });
  function owl(g, x, y, s, lit) {
    add(g, DIRT, el(g, x, y - 10 * s, 8 * s, 10 * s) + pg(g, [x - 7 * s, y - 15 * s, x - 6.5 * s, y - 23 * s, x - 2 * s, y - 18 * s]) + pg(g, [x + 7 * s, y - 15 * s, x + 6.5 * s, y - 23 * s, x + 2 * s, y - 18 * s]));
    add(g, PAPER, el(g, x, y - 7 * s, 5 * s, 6 * s));
    var e = el(g, x - 3.4 * s, y - 14.5 * s, 3.2 * s, 3.2 * s) + el(g, x + 3.4 * s, y - 14.5 * s, 3.2 * s, 3.2 * s); add(g, YELLOW, e); if (lit) g.lit += e; // its eyes shine at night
    add(g, 'k', el(g, x - 3.4 * s, y - 14.5 * s, 1.3 * s, 1.3 * s) + el(g, x + 3.4 * s, y - 14.5 * s, 1.3 * s, 1.3 * s) + pg(g, [x - 1.2 * s, y - 12.5 * s, x + 1.2 * s, y - 12.5 * s, x, y - 10 * s]));
  }
  function books(g, x, y) { box(g, x, y, 6, 3, 2.5, RED); box(g, x, y - 2.5, 5.5, 3, 2.5, BLUE); box(g, x, y - 5, 6, 3, 2.5, YELLOW); top(g, x, y - 5, 6, 3, 2.5, YELLOW); }
  def('gnosis', 'owl tower', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 2, 3, 3, 10, DIRT); top(g, 0, 2, 3, 3, 10, DIRT); owl(g, 0, -8, 0.7, lit); books(g, 14, 10); return; }
    var a = [0, 7, 9, 10][T - 1], h = [0, 26, 38, 50][T - 1], b = [0, -2, a, a];
    if (T > 3) plinth(g, 22, 4);
    box(g, 0, -2, a, a, h, PAPER); door(g, b, 0.5); wl(g, b, 0.5, h * 0.6, 4, 7, lit); wr(g, b, 0.5, h * 0.45, 4, 7, lit); top(g, 0, -2, a, a, h, DIRT); teeth(g, 0, -2, a, a, h, PAPER);
    owl(g, 0, -2 - h + 1, [0, 1, 1.2, 1.65][T - 1], lit);
    if (T > 2) cab(g, -20, 10, 9, 8, 13, R, lit, 'g');
    if (T > 3) books(g, 22, 14);
  });
  function figure(g, x, y, s, col, sp) {
    sp = sp || 1;
    var d = pg(g, [x - 5 * s * sp, y, x - 2.5 * s * sp, y, x - 0.5 * s, y - 14 * s, x - 3.8 * s, y - 14 * s]) + pg(g, [x + 5 * s * sp, y, x + 2.5 * s * sp, y, x + 0.5 * s, y - 14 * s, x + 3.8 * s, y - 14 * s])
      + pg(g, [x - 4.5 * s, y - 13 * s, x + 4.5 * s, y - 13 * s, x + 5 * s, y - 25 * s, x - 5 * s, y - 25 * s])
      + pg(g, [x + 4.5 * s, y - 25 * s, x + 11 * s, y - 34 * s, x + 9 * s, y - 36 * s, x + 3.5 * s, y - 22 * s])
      + pg(g, [x - 5 * s, y - 25 * s, x - 8 * s, y - 15 * s, x - 6 * s, y - 15 * s, x - 3.5 * s, y - 22 * s]);
    add(g, col, d); g.q = 2; add(g, col, el(g, x, y - 29 * s, 3.3 * s, 3.8 * s)); g.q = 0; ln(g, [x + 10 * s, y - 35 * s, x + 12 * s, y - 47 * s]); flame(g, x + 12 * s, y - 46 * s, 0.35 * s); g.lit += el(g, x + 12 * s, y - 49 * s, 2.5 * s, 3 * s);
  }
  def('anthrop', 'colossus', function (g, T, R, lit) {
    if (T < 4) { var a = [5, 6, 8][T - 1], h = [8, 12, 16][T - 1]; if (T > 2) { g.q = 1; box(g, 0, 0, 13, 13, 3, DIRT); top(g, 0, 0, 13, 13, 3, DIRT); g.q = 0; lift(g, -3); } box(g, 0, 0, a, a, h, PAPER); top(g, 0, 0, a, a, h, DIRT); figure(g, 0, -h, [0.5, 0.75, 1.05][T - 1], PAPER); return; }
    g.q = 1; box(g, 0, 4, 7, 6, 3, DIRT); top(g, 0, 4, 7, 6, 3, DIRT); g.q = 0; // the paved gateway he straddles
    box(g, -22, 0, 5, 5, 20, PAPER); top(g, -22, 0, 5, 5, 20, DIRT); box(g, 22, 0, 5, 5, 20, PAPER); top(g, 22, 0, 5, 5, 20, DIRT);
    figure(g, 0, -20, 1.6, PAPER, 2.75);
  });
  function bolt(g, x, y, dx, dy) { // a bolt from its tail at (x, y), flying up and to the right
    add(g, PAPER, pg(g, [x, y - 1.6, x + dx, y - dy - 1.6, x + dx, y - dy + 1.6, x, y + 1.6])); add(g, RED, pg(g, [x + dx - 0.5, y - dy - 3.4, x + dx + 7, y - dy - 2, x + dx + 0.5, y - dy + 3.4]));
  }
  function ballista(g) { // a giant crossbow on a turntable, aimed up and to the right
    box(g, 0, 0, 7, 6, 5, DIRT); top(g, 0, 0, 7, 6, 5, DIRT); ln(g, [0, -5, 0, -11]);
    mv(g, 'kick', 0, 0, function () { add(g, DIRT, pg(g, [-14, -8, -13, -14, 16, -22, 15, -16]));
      add(g, 'ln', P(g, ['M', 5, -33, 'Q', 17, -21, 13, -5, 'M', 5, -33, 'L', -10, -12, 'L', 13, -5])); }, { far: [-5, 1.5] });
    mv(g, 'shoot', 0, 0, function () { bolt(g, -9, -12.5, 31, 9); }, { far: [62, -18] });
  }
  function butt(g, x, y) { g.q = 1; ln(g, [x, y + 14, x, y + 5]); g.q = 0; add(g, YELLOW, el(g, x, y, 5, 5.8)); add(g, RED, el(g, x, y, 2.8, 3.3)); disc(g, 'k', x, y, 1.1); } // a straw target on a post
  // a stone tower from the first level: the ballista stands on its fighting top, and the tower climbs under it
  def('ballein', 'ballista tower', function (g, T, R, lit) {
    var s = [0.7, 0.78, 0.9, 1.05][T - 1], a = [10, 9, 10, 11][T - 1], h = [5, 17, 27, 33][T - 1], b = [-4, 0, a, a], o = a + 2;
    if (T > 3) { plinth(g, 22, 4); var w = [-25, -9, 7, 7]; box(g, -25, -9, 7, 7, 13, PAPER); wr(g, w, 0.5, 5, 3, 5, lit); top(g, -25, -9, 7, 7, 13, DIRT); teeth(g, -25, -9, 7, 7, 13, PAPER); } // a low bastion guards its back
    box(g, -4, 0, a, a, h, PAPER);
    if (T > 1) { door(g, b, 0.5); wr(g, b, 0.5, h * 0.42, 2.6, 7, lit); ln(g, [-4 - 2 * a, -h * 0.72, -4, 2 * a * K - h * 0.72, -4 + 2 * a, -h * 0.72]); } // an arrow slit, and a string course round it
    if (T > 2) { wl(g, b, 0.5, h * 0.62, 2.6, 7, lit); wr(g, b, 0.5, h * 0.78 - 4, 2.6, 6, lit); box(g, -4, 2 - h, o, o, 4, PAPER); lift(g, -4); } // its top steps out over the walls
    top(g, -4, T > 2 ? 2 - h : -h, T > 2 ? o : a, T > 2 ? o : a, 0, DIRT); teeth(g, -4, T > 2 ? 2 - h : -h, T > 2 ? o : a, T > 2 ? o : a, 0, PAPER);
    at(g, -4, (T > 2 ? 2 : 0) - h, s, ballista); if (T > 2) lift(g, 4);
    g.q = 1; bolt(g, 16, 16, 12, 5); if (T < 3) bolt(g, 19, 21, 12, 5); g.q = 0; // spare bolts by the door
    if (T > 1) { butt(g, 25, 0); if (T > 2) disc(g, PAPER, 23.5, -2, 1.6); } // the target downrange, and a hit
    if (T > 2) pflag(g, -4 - o * 2 + 1, -h - 2, 12, R);
    if (T > 3) { bolt(g, 30, -h - 38, 13, 5.5); ln(g, [22, -h - 36, 28, -h - 38]); ln(g, [20, -h - 32, 27, -h - 35]); }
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
  function knife(g, x, y, L) { add(g, '#B9B4AE', pg(g, [x, y, x + L * 0.3, y - L * 0.25, x + L * 0.3, y - L, x - 1, y - L])); add(g, PAPER, pg(g, [x + 0.4, y - 2, x + 1.8, y - 2.6, x + 0.8, y - L + 1, x - 0.4, y - L + 1])); add(g, DIRT, pg(g, [x - 0.5, y - L, x + L * 0.3 - 0.5, y - L, x + L * 0.3 - 0.5, y - L * 1.45, x - 0.5, y - L * 1.45])); add(g, 'k', el(g, x + L * 0.15, y - L * 1.15, 1, 1) + el(g, x + L * 0.15, y - L * 1.3, 1, 1)); }
  def('tome', 'split house', function (g, T, R, lit) {
    var au = [5, 7, 8, 9][T - 1], av = [7, 9, 11, 12][T - 1], h = [10, 16, 26, 36][T - 1], gap = 3 + T, u = au + gap / 2;
    if (T > 3) plinth(g, 22, 4);
    [-u, u].forEach(function (uu, i) {
      var cx = uu, cy = K * uu, b = [cx, cy, au, av]; box(g, cx, cy, au, av, h, PAPER);
      if (i) door(g, b, 0.45); wl(g, b, i ? 0.8 : 0.5, h * 0.45, 4, 6, lit); if (!i) wr(g, b, 0.5, h * 0.45, 4, 6, lit); if (T > 2) wl(g, b, 0.5, h * 0.75, 4, 6, lit);
      gable(g, cx, cy, au, av, h, 8 + 2 * T, R, PAPER, 2);
    });
    knife(g, 0, -h * 0.2, 14 + 6 * T); // a cleaver driven through the ridge, in front of the split
  });
  def('theatre', 'open-air theatre', function (g, T, R, lit) {
    var n = [1, 2, 4, 5][T - 1], r0 = [14, 22, 30, 38][T - 1], y = 0, i;
    for (i = 0; i < n; i++) { var r = r0 - i * (r0 - 8) / (n + 0.5), z = (n - i) * 4; add(g, i % 2 ? DIRT : PAPER, 'M' + X(g, -r) + ' ' + Y(g, y - z) + arcTo(g, r, 1, r, y - z) + 'L' + X(g, r) + ' ' + Y(g, y) + 'L' + X(g, -r) + ' ' + Y(g, y) + 'z'); }
    var ri = r0 - n * (r0 - 8) / (n + 0.5); add(g, DIRT, el(g, 0, y + 2, ri + 2, (ri + 2) * K));
    var su = [6, 9, 12, 14][T - 1], sh = [6, 8, 10, 16][T - 1], sx = su * 0.2 + 4, sy = r0 * K * 0.55 + 6, c = cor(sx, sy, su, 2.5), d = '', j;
    box(g, sx, sy, su, 2.5, sh, PAPER); for (j = 1; j < 2 * su / 4; j++) d += pl(g, [c.Lx + j * 4, c.Ly + j * 4 * K, c.Lx + j * 4, c.Ly + j * 4 * K - sh]); add(g, 'ln', d); top(g, sx, sy, su, 2.5, sh, R);
    if (T > 3) { face(g, c.Lx + 4, c.Ly - sh - 6, 4, YELLOW, true); face(g, c.Fx - 4, c.Fy - sh - 6, 4, BLUE, false); }
    var tl = ''; [[c.Lx - 5, c.Ly], [c.Rx + 4, c.Ry]].forEach(function (q) { ln(g, [q[0], q[1], q[0], q[1] - sh - 8]); tl += el(g, q[0], q[1] - sh - 11, 2, 3); }); // a torch at each end of the stage
    mv(g, 'blink', 0, 0, function () { add(g, YELLOW, tl); }); g.lit += tl;
  });
  function bubble(g, x, y, w, h, dots) {
    add(g, PAPER, el(g, x, y, w, h)); var t = [x - w * 0.35, y + h * 0.6, x - w * 0.75, y + h * 1.5, x - w * 0.02, y + h * 0.8];
    add(g, 'p', pg(g, t)); ln(g, [t[0], t[1], t[2], t[3], t[4], t[5]]);
    add(g, 'k', dots ? el(g, x - w * 0.4, y, 1.4, 1.4) + el(g, x, y, 1.4, 1.4) + el(g, x + w * 0.4, y, 1.4, 1.4) : pg(g, [x - 1.2, y - h * 0.6, x + 1.2, y - h * 0.6, x + 0.6, y + h * 0.15, x - 0.6, y + h * 0.15]) + el(g, x, y + h * 0.45, 1.3, 1.3));
  }
  def('rhetoric', 'speech-bubble tower', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 7, 6, 6, DIRT); top(g, 0, 4, 7, 6, 6, DIRT); g.q = 2; at(g, 0, -2, 1, function (g) { person(g, BLUE); }); g.q = 0; bubble(g, 14, -24, 8, 5.5, true); return; }
    var a = [0, 7.5, 8, 9][T - 1], h = [0, 25, 36, 46][T - 1], b = [-6, 0, a, a], z = h * 0.5, bx = -6 + a + 2.5, by = K * (a + 2.5) - z;
    if (T > 3) plinth(g, 22, 4);
    box(g, -6, 0, a, a, h, PAPER); door(g, b, 0.5); wl(g, b, 0.5, h * 0.6, 4, 7, lit); add(g, 'k', rq(g, cor(-6, 0, a, a), a - 2, a + 2, z, z + 9)); hip(g, -6, 0, a, a, h, T > 2 ? 12 : 10, R, 2);
    box(g, bx, by, 2.5, 5, 4, DIRT); g.q = 2; at(g, bx, by - 4, 0.8, function (g) { person(g, BLUE); }); g.q = 0; // the speaker's balcony
    bubble(g, 18, -h - 2, T > 3 ? 18 : T > 2 ? 14 : 11, T > 3 ? 11 : T > 2 ? 9 : 7.5, true);
    if (T > 3) bubble(g, -28, -h + 6, 8, 6, false);
  });
  def('polis', 'town hall', function (g, T, R, lit) {
    if (T === 4) { at(g, 0, 0, 0.53, function (g) { hall(g, lit); }); return; }
    var au = [10, 15, 18][T - 1], av = [9, 11, 13][T - 1], h = [12, 16, 20][T - 1], b = [0, 0, au, av], rh = [9, 11, 12][T - 1];
    box(g, 0, 0, au, av, h, PAPER); door(g, b, 0.5); wl(g, b, 0.2, h * 0.45, 4, 7, lit); wl(g, b, 0.8, h * 0.45, 4, 7, lit); wr(g, b, 0.5, h * 0.45, 5, 7, lit);
    hip(g, 0, 0, au, av, h, rh, R, 2);
    var th = [5, 9, 20][T - 1], ta = [2.5, 4, 6][T - 1], tz = h + rh * 0.55; box(g, 0, -tz, ta, ta, th, PAPER);
    if (T > 1) { var ky = -tz - th * 0.42; add(g, PAPER, el(g, -ta, ky, ta * 0.8, ta * 0.9)); mv(g, 'spin', -ta, ky, function () { ln(g, [-ta, ky - ta * 0.6, -ta, ky, -ta + ta * 0.4, ky + ta * 0.3]); }, { a: 720 }); }
    hip(g, 0, -tz, ta, ta, th, ta * 1.8, BLUE, 1); if (T > 2) pflag(g, 0, -tz - th - ta * 1.8, 12, RED);
  });
  function barrel(g, x, y, s) {
    add(g, DIRT, P(g, ['M', x - 9 * s, y - 1 * s, 'Q', x - 10 * s, y - 6 * s, x - 9 * s, y - 11 * s, 'L', x + 5 * s, y - 11 * s, 'L', x + 5 * s, y - 1 * s, 'z']) + el(g, x + 5 * s, y - 6 * s, 3 * s, 5 * s));
    add(g, 'k', el(g, x + 5 * s, y - 6 * s, 1.8 * s, 3.2 * s));
    add(g, 'ln', P(g, ['M', x - 4 * s, y - 11 * s, 'Q', x - 3 * s, y - 6 * s, x - 4 * s, y - 1 * s, 'M', x + 1 * s, y - 11 * s, 'Q', x + 2 * s, y - 6 * s, x + 1 * s, y - 1 * s]));
  }
  function dlamp(g, x, y) { var o = g.q, d = el(g, x, y - 16, 2.2, 2.6); g.q = 1; ln(g, [x, y, x, y - 14]); add(g, YELLOW, d); g.q = o; g.lit += d; } // Diogenes' lamp, looking for an honest man
  def('schools', 'stoa and barrel', function (g, T, R, lit) {
    if (T === 1) { barrel(g, 0, 8, 0.9); dlamp(g, 14, 8); tr(g, -16, -2, 0.8); return; }
    var au = [0, 13, 17, 19][T - 1], av = [0, 5, 6, 7][T - 1], h = [0, 13, 16, 24][T - 1], c = cor(0, -6, au, av);
    if (T > 3) { plinth(g, 22, 4); tr(g, -34, -10, 0.8); tr(g, 32, -16, 0.8); }
    box(g, 0, -6, au, av, h, PAPER);
    var fl = T > 3 ? [[0, h / 2 - 1], [h / 2 + 1, h - 3]] : [[0, h - 3]];
    fl.forEach(function (f) { cols(g, lq, c, 2 * au, f[0], f[1]); });
    gable(g, 0, -6, au, av, h, 8, R, PAPER, 2);
    var bs = T > 3 ? 1.2 : 1; barrel(g, -8, 20, bs); dlamp(g, -8 + 12 * bs, 21);
    if (T > 2) { at(g, -8 + 7.5 * bs, 19, 0.7, function (g) { person(g, BLUE); }); box(g, 18, 14, 6, 2, 3, DIRT); top(g, 18, 14, 6, 2, 3, DIRT); }
  });
  def('mythb', 'promethean torch', function (g, T, R, lit) {
    if (T === 1) { ln(g, [-5, 8, 0, -8]); ln(g, [5, 8, 0, -8]); ln(g, [0, 10, 0, -8]); add(g, DIRT, half(g, 0, -8, 6, 3.5)); flame(g, 0, -8, 0.8); if (lit) g.lit += el(g, 0, -14.4, 2.8, 4); return; }
    var h = [0, 22, 34, 46][T - 1], r0 = [0, 3.5, 4, 4.5][T - 1], r1 = [0, 4, 6, 7][T - 1], s = [0, 1, 1.5, 2.2][T - 1];
    if (T > 3) { plinth(g, 22, 4); [-26, 26].forEach(function (x) { ln(g, [x - 4, 10, x, -4]); ln(g, [x + 4, 10, x, -4]); add(g, DIRT, half(g, x, -4, 5, 3)); flame(g, x, -4, 0.6); if (lit) g.lit += el(g, x, -9, 2.5, 3.5); }); }
    if (T > 2) { box(g, 0, 0, 9, 9, 6, PAPER); top(g, 0, 0, 9, 9, 6, DIRT); lift(g, -6); }
    cyl(g, 0, 0, r0, r1, h, T > 2 ? DIRT : PAPER); if (T === 2) { ln(g, [-1.5, 1, -1.5, -h + 1]); ln(g, [1.5, 1, 1.5, -h + 1]); }
    cyl(g, 0, -h, r1 + 1, r1 + 3, 5, YELLOW); add(g, 'k', el(g, 0, -h - 5, r1 + 3, (r1 + 3) * K));
    flame(g, 0, -h - 4, s); if (lit) g.lit += el(g, 0, -h - 4 - 6 * s, 3.5 * s, 5 * s); // the torch burns at night
  });

  function tophat(g, x, y, r, h, lit) {
    add(g, MUTED, el(g, x, y, r + 7, (r + 7) * K)); cyl(g, x, y - 1, r, r + 1, h, MUTED); band(g, x, y - 2, r + 0.05, r + 0.2, 5, RED); add(g, MUTED, el(g, x, y - h - 1, r + 1, (r + 1) * K));
    var d = pg(g, [x - 2.5, y + r * K - 2, x + 2.5, y + r * K - 2, x + 2.5, y + r * K - 11, x - 2.5, y + r * K - 11]); add(g, YELLOW, d);
    if (h > 18) { var w = ''; [[-0.45, 0.5], [0.45, 0.5], [-0.45, 0.78], [0.45, 0.78], [0, 0.78]].slice(0, h > 28 ? 5 : 2).forEach(function (q) { var wx = x + q[0] * r, wy = y + Math.sqrt(1 - q[0] * q[0]) * r * K - h * q[1]; w += pg(g, [wx - 1.8, wy, wx + 1.8, wy, wx + 1.8, wy - 5, wx - 1.8, wy - 5]); }); add(g, YELLOW, w); if (lit) g.lit += w; }
  }
  def('frmanner', 'top-hat house', function (g, T, R, lit) {
    var r = [8, 11, 13, 16][T - 1], h = [14, 22, 30, 40][T - 1];
    if (T > 3) { plinth(g, 22, 4); cab(g, -26, 6, 7, 6, 10, R, lit, 'm'); }
    mv(g, 'swing', 2, 8, function () { tophat(g, 2, 0, r, h, lit); }, { a: 5 });
    if (T > 2) { mv(g, 'swing', 2, 8, function () { add(g, RED, pg(g, [2 + r * 0.6, r * K - 6, 2 + r * 0.6 + 7, r * K - 10, 2 + r * 0.6 + 7, r * K - 2, 2 + r * 0.6, r * K - 6]) + pg(g, [2 + r * 0.6, r * K - 6, 2 + r * 0.6 - 7, r * K - 10, 2 + r * 0.6 - 7, r * K - 2])); }, { a: 5 }); }
    if (T > 3) { ln(g, [26, 14, 30, -24]); add(g, 'ln', P(g, ['M', 30, -24, 'Q', 31, -30, 36, -28])); add(g, YELLOW, el(g, 26, 15, 2, 1.5)); if (g.w < 4) lantern(g, 36, -28, lit); } // the cane is a crook street lamp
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
    if (T > 2) add(g, WATER, T > 3 ? el(g, -23, 5.5, 6, 2.6) + el(g, 25, 5, 5, 2.2) : el(g, -20, 14, 7, 3) + el(g, 18, 18, 6, 2.6));
    if (T < 4) { cab(g, 0, 4, a, a - 1, h, R, lit, 'm', 10); top0 = 4 - h - 14; }
    else { var b = [0, 2, a, a]; box(g, 0, 2, a, a, h, PAPER); door(g, b, 0.5); wl(g, b, 0.5, h * 0.6, 3, 8, lit); wr(g, b, 0.5, h * 0.45, 3, 8, lit); hip(g, 0, 2, a, a, h, 26, MUTED, 2); top0 = 2 - h - 26; }
    var cy = top0 - 8 * s; cloud(g, 2, cy, s, MUTED);
    for (i = 0; i < 6; i++) { var x = 2 - 12 * s + i * 4.8 * s; d += pl(g, [x, cy + 6 * s, x - 3, cy + 6 * s + 9 + (i % 2) * 5]); } mv(g, 'flow', 0, 0, function () { add(g, 'lb', d); }, { far: [-2, 6] });
  });
  function booth(g, x, y, s, R) {
    var au = 7 * s, av = 4 * s, h = 26 * s, c = cor(x, y, au, av), d = '', i;
    box(g, x, y, au, av, h, PAPER);
    var n = s < 1.4 ? 2 : 3; for (i = 0; i < n; i++) d += lq(g, c, (i * 2 + 0.5) * au / n, (i * 2 + 1.5) * au / n, 0, h * 0.6); add(g, RED, d);
    add(g, 'k', lq(g, c, au * 0.35, au * 1.65, h * 0.66, h * 0.92)); var fl = lq(g, c, au * 0.35, au * 1.65, h * 0.6, h * 0.65); add(g, YELLOW, fl); g.lit += fl; // footlights under the stage
    var px = c.Lx + au, py = c.Ly + au * K - h * 0.68; mv(g, 'bob', 0, 0, function () { add(g, PAPER, el(g, px, py - 2.6 * s, 2.6 * s, 2.8 * s)); add(g, RED, pg(g, [px - 2.6 * s, py - 4 * s, px + 2.6 * s, py - 4 * s, px + 3.5 * s, py - 9 * s])); }, { far: [2.5 * s, 0] });
    hip(g, x, y, au, av, h, 6 * s, R, 1.5); pflag(g, x, y - h - 6 * s, 8, YELLOW);
  }
  def('frwit', 'puppet theatre', function (g, T, R, lit) {
    var s = [0.65, 0.9, 1.2, 1.6][T - 1];
    if (T > 3) { plinth(g, 22, 4); if (g.w < 4) { g.q = 2; pflag(g, 40, 0, 20, RED); add(g, 'ln', P(g, ['M', -40, -17, 'Q', -14, -6, 10, -50, 'M', 10, -50, 'Q', 26, -30, 40, -20])); fine(add)(g, YELLOW, pg(g, [-27, -13.5, -23, -12.5, -25, -7.5]) + pg(g, [-16, -14, -12, -14.5, -14, -9]) + pg(g, [28, -27, 32, -25, 29, -21])); g.q = 0; } } // bunting from the plot's flag to a pole of its own
    booth(g, 0, -2, s, R);
    if (T > 1) { box(g, -18, 16, 7, 2, 3, DIRT); top(g, -18, 16, 7, 2, 3, DIRT); }
    if (T > 2) crowd(g, T > 3 ? [-24, 20, -12, 24, 8, 22, 20, 18] : [-20, 22, -8, 24, 10, 20], BLUE);
  });
  def('frpolitics', 'embassy', function (g, T, R, lit) {
    var cols = [BLUE, RED, YELLOW, PAPER, BLUE];
    function poles(list) { list.forEach(function (p, i) { pflag(g, p[0], p[1], p[2], cols[i]); }); }
    if (T === 1) { cab(g, 6, 2, 6, 6, 15, R, lit); poles([[-12, 8, 24]]); return; }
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
    var b = cab(g, -4, -8, au, av, h, R, lit, 'm'), c = cor(-4, -8 - h, au + 2, av + 2), w = cor(-4, -8, au, av);
    add(g, RED, el(g, w.Lx + 5, w.Ly + 5 * K - h * 0.55, 2.6, 2.2)); add(g, BLUE, el(g, w.Lx + 9, w.Ly + 9 * K - h * 0.3, 2, 1.7) + el(g, w.Lx + 3.5, w.Ly + 3.5 * K - h * 0.25, 1.3, 1.1)); add(g, YELLOW, el(g, w.Lx + 10.5, w.Ly + 10.5 * K - h * 0.68, 1.8, 1.5)); // paint gets everywhere
    var sk = pg(g, [c.Lx + 4, c.Ly + 4 * K, c.Fx - 4, c.Fy - 4 * K, c.Fx - 4 + 6, c.Fy - 4 * K - 9 * K - 7, c.Lx + 10, c.Ly + 4 * K - 9 * K - 7]); add(g, WATER, sk); if (lit) g.lit += sk; // the north light glows at night
    if (T > 2) { ln(g, [-4, -8 - h - 14, -4, -8 - h - 20]); palette(g, -4, -8 - h - 26, T > 3 ? 1.4 : 0.95); }
    if (T > 3) { mv(g, 'swing', 11, -8 - h - 30, function () { add(g, DIRT, pg(g, [10, -8 - h - 30, 12, -8 - h - 31, 20, -8 - h - 52, 18, -8 - h - 53])); add(g, RED, pg(g, [18, -8 - h - 53, 20, -8 - h - 52, 22, -8 - h - 58])); }, { a: 14 }); }
    g.q = 1; cyl(g, 2, 22, 2.2, 2.2, 3.5, RED); cyl(g, 7, 24.5, 2.2, 2.2, 3.5, BLUE); if (T > 2) cyl(g, -3, 19.5, 2.2, 2.2, 3.5, YELLOW); g.q = 0; // paint pots
    easel(g, 18, 18, 0.8);
  });
  function cake(g, x, y, rs, th, lit) {
    var z = 0; rs.forEach(function (r, i) { cyl(g, x, y - z, r, r, th, YELLOW); add(g, PAPER, el(g, x, y - z - th, r + 0.8, (r + 0.8) * K)); add(g, 'ln', ring(g, x, y - z - th * 0.45, r)); if (i === 0 && th > 8) cwin(g, x, y - z, r, 2, 4, 2.5, 5, lit); z += th; });
    mv(g, 'bob', 0, 0, function () { disc(g, RED, x, y - z - 3, 2.6); ln(g, [x, y - z - 5.5, x + 2, y - z - 9]); }, { far: [0, -7] });
    return z;
  }
  def('frfood', 'patisserie', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 6, 8, 6, 6, DIRT); top(g, 0, 6, 8, 6, 6, PAPER); cake(g, 0, 2, [5], 5); return; }
    if (T === 2) { var b = cab(g, -2, -4, 12, 10, 16, R, lit, 'm'), c = cor(-2, -4, 12, 10); wl(g, b, 0.28, 4, 9, 7, lit); disc(g, RED, c.Lx + 5, c.Ly + 5 * K - 7, 1.5); disc(g, YELLOW, c.Lx + 8.5, c.Ly + 8.5 * K - 7, 1.5); awning(g, c, 3, 21, 15, RED); // the shop window, and its striped awning
      cake(g, -2, -4 - 16 - 12, [7, 4.5], 5); g.q = 1; box(g, 20, 16, 5, 5, 5, DIRT); top(g, 20, 16, 5, 5, 5, PAPER); g.q = 0; cake(g, 20, 11, [4], 3.5); return; } // one on a table outside
    if (T > 3) plinth(g, 22, 4);
    var q = T > 3 ? 19 : 22, z = cake(g, 0, 0, T > 3 ? [19, 14, 9] : [22, 15], T > 3 ? 13 : 17, lit);
    add(g, 'k', pg(g, [-3, q * K, 3, q * K, 3, q * K - 9, -3, q * K - 9]));
    add(g, RED, P(g, ['M', -7, q * K - 10, 'L', 7, q * K - 10, 'L', 9, q * K - 6, 'L', -9, q * K - 6, 'z'])); // a shop awning over its door
    if (T > 3) { var d = '', f = ''; [-6.5, 6.5].forEach(function (x, i) { var yy = -z + Math.abs(x) * 0.15 - 1 + (i % 2); d += pl(g, [x, yy, x, yy - 6]); f += el(g, x, yy - 8, 1.2, 1.8); }); add(g, 'ln', d); mv(g, 'blink', 0, 0, function () { add(g, YELLOW, f); }); }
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
    if (T === 1) { ln(g, [-4, -h, -4, -h - 12, 0, -h - 12]); lantern(g, 0, -h - 12, lit); }
    if (T > 1) { cab(g, -2, -h - 2, [0, 7, 8, 9][T - 1], 6, 9, R, lit); wr(g, [-2, -h - 2, [0, 7, 8, 9][T - 1], 6], 0.5, 3, 4, 4, lit); }
    if (T > 2) { var tx = 10, ty = -h + 4; box(g, tx, ty, 4, 4, 20 + 4 * T, PAPER); teeth(g, tx, ty, 4, 4, 20 + 4 * T, PAPER); wl(g, [tx, ty, 4, 4], 0.5, (20 + 4 * T) * 0.75, 2, 5, lit); if (T > 3) pflag(g, tx, ty - 32 - 6, 12, BLUE); }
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
      [au - 9, au + 9].forEach(function (d) { lantern(g, c.Lx + d, c.Ly + d * K - h + 1, lit); }); // lamps either side of the tunnel mouth
    }
    if (T > 2) swan(g, -24, 10, 0.75); swan(g, T > 2 ? -5 : T > 1 ? -14 : -4, T > 2 ? 17 : 14, [0.9, 0.9, 1, 1.1][T - 1]);
  });
  function eiffel(g, x, y, H, w) { return P(g, ['M', x - w, y, 'Q', x - w * 0.42, y - H * 0.3, x - w * 0.16, y - H * 0.62, 'L', x - 1.5, y - H, 'L', x + 1.5, y - H, 'L', x + w * 0.16, y - H * 0.62, 'Q', x + w * 0.42, y - H * 0.3, x + w, y, 'L', x + w * 0.55, y, 'Q', x, y - H * 0.36, x - w * 0.55, y, 'z']); }
  def('frplace', 'iron tower', function (g, T, R, lit) {
    var H = [28, 48, 70, 90][T - 1], w = [8, 13, 17, 21][T - 1], d = '';
    if (T > 3) { plinth(g, 22, 3, GRASS); tr(g, -32, -6, 0.7); tr(g, 32, -4, 0.7); }
    if (T === 1) { cab(g, -19, -5, 5, 5, 9, R, lit, 'm'); g.t = 1; }
    var bk = eiffel(g, 4, -2.2, H, w); add(g, DIRT, bk); add(g, 'sh', bk); add(g, DIRT, eiffel(g, 0, 0, H, w));
    add(g, PAPER, pg(g, [-w * 0.62, -H * 0.24, w * 0.62 + 4, -H * 0.24 - 2.2, w * 0.62 + 4, -H * 0.24 + 0.5, -w * 0.62, -H * 0.24 + 2.7]) + pg(g, [-w * 0.24, -H * 0.56, w * 0.24 + 3, -H * 0.56 - 1.6, w * 0.24 + 3, -H * 0.56 + 0.6, -w * 0.24, -H * 0.56 + 2.2]));
    d = pl(g, [-w * 0.78, -H * 0.06, -w * 0.32, -H * 0.2]) + pl(g, [-w * 0.72, -H * 0.2, -w * 0.4, -H * 0.06]) + pl(g, [w * 0.78, -H * 0.06, w * 0.32, -H * 0.2]) + pl(g, [w * 0.72, -H * 0.2, w * 0.4, -H * 0.06])
      + pl(g, [-w * 0.3, -H * 0.3, w * 0.3, -H * 0.5]) + pl(g, [w * 0.3, -H * 0.3, -w * 0.3, -H * 0.5]) + pl(g, [0, -H, 0, -H - 6 - T]); add(g, 'ln', d); g.t = 0;
    if (T > 1) { var bc = el(g, 0, -H - 1.5, 2.2, 2.2); mv(g, 'blink', 0, 0, function () { add(g, YELLOW, bc); }); if (lit) g.lit += bc; } // a beacon at the top
    if (T > 2) { lantern(g, -w - 10, 2, lit); ln(g, [-w - 10, 2, -w - 10, 16]); lantern(g, w + 10, -4, lit); ln(g, [w + 10, -4, w + 10, 10]); }
  });

  function cuckoo(g, x, y, au, av, h, R, lit, k) {
    var b = [x, y, au, av], c = cor(x, y, au, av), rh = h * 0.75 + 4;
    box(g, x, y, au, av, h, PAPER); if (h > 12) { door(g, b, 0.5); wl(g, b, 0.5, h * 0.55, 5, 6, lit); }
    gable(g, x, y, au, av, h, rh, R, DIRT, 2.5);
    var cx = x + au, cy = y + K * au - h - rh * 0.38; add(g, PAPER, el(g, cx, cy, 4 * k, 4.2 * k)); ln(g, [cx, cy - 3 * k, cx, cy, cx + 2.2 * k, cy + 1 * k]);
    add(g, 'k', pg(g, [cx - 1.5 * k, cy + 5 * k, cx + 1.5 * k, cy + 5 * k, cx + 1.5 * k, cy + 9 * k, cx - 1.5 * k, cy + 9 * k]));
    mv(g, 'bob', 0, 0, function () { ln(g, [cx + 1.5 * k, cy + 8 * k, cx + 6 * k, cy + 8 * k]); add(g, YELLOW, el(g, cx + 6 * k, cy + 6 * k, 2.4 * k, 1.8 * k)); add(g, RED, pg(g, [cx + 8 * k, cy + 5.5 * k, cx + 10.5 * k, cy + 6 * k, cx + 8 * k, cy + 6.8 * k])); }, { far: [-4.5 * k, 0] });
    var wx = [c.Fx + 2 * av * 0.25, c.Fx + 2 * av * 0.75], ey = function (px) { return c.Fy - (px - c.Fx) * K - h; };
    ln(g, [wx[0], ey(wx[0]), wx[0], ey(wx[0]) + h * 0.55]); ln(g, [wx[1], ey(wx[1]), wx[1], ey(wx[1]) + h * 0.35]);
    add(g, DIRT, el(g, wx[0], ey(wx[0]) + h * 0.55 + 3 * k, 1.8 * k, 3.4 * k) + el(g, wx[1], ey(wx[1]) + h * 0.35 + 3 * k, 1.8 * k, 3.4 * k));
    if (k > 1) { var px = c.Fx + av; mv(g, 'swing', px, ey(px), function () { ln(g, [px, ey(px), px + 2, ey(px) + h * 0.5]); add(g, YELLOW, el(g, px + 2.2, ey(px) + h * 0.5 + 2.5, 2.6 * k * 0.7, 2.6 * k * 0.7)); }, { a: 18 }); }
  }
  def('demind', 'cuckoo-clock chalet', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 6, 2, 2, 16, DIRT); at(g, 0, -10, 1, function (g) { cuckoo(g, -2, 2, 7, 7, 9, R, lit, 1); }); return; }
    var au = [0, 9, 11, 13][T - 1], av = [0, 12, 14, 16][T - 1], h = [0, 14, 18, 24][T - 1];
    if (T > 3) plinth(g, 22, 4);
    cuckoo(g, -6, -4, au, av, h, R, lit, [0, 1.1, 1.35, 1.7][T - 1]);
    if (T > 2) { var c = cor(-6, -4, au, av); ln(g, [c.Lx + 2, c.Ly + 2 * K - h * 0.45, c.Fx - 2, c.Fy - 2 * K - h * 0.45]); ln(g, [c.Lx + 2, c.Ly + 2 * K - h * 0.3, c.Fx - 2, c.Fy - 2 * K - h * 0.3]); }
  });
  function turret(g, x, y, r, h, lit) { cyl(g, x, y, r, r, h, PAPER); var w = pg(g, [x - 1, y + r * K - h * 0.7, x + 1, y + r * K - h * 0.7, x + 1, y + r * K - h * 0.7 - 5, x - 1, y + r * K - h * 0.7 - 5]); add(g, 'k', w); if (lit) g.lit += w; cone(g, x, y, r + 1.5, h, r * 3.2, BLUE); }
  def('deculture', 'fairy-tale castle', function (g, T, R, lit) {
    if (T === 1) { cab(g, -8, 2, 8, 6, 10, R, lit); turret(g, 10, 0, 5, 22, lit); return; }
    if (T > 3) { g.q = 1; add(g, '#B9B4AE', pg(g, [-42, 8, -34, -10, -10, -16, 18, -14, 40, -6, 44, 8, 0, 16])); add(g, 'sh', pg(g, [18, -14, 40, -6, 44, 8, 14, 14])); g.q = 0; lift(g, -12); }
    turret(g, 14, -14, 4, T > 2 ? 34 : 30, lit);
    if (T > 2) turret(g, -4, -12, 6, T > 3 ? 50 : 42, lit);
    var b = [0, 0, 12, 8]; box(g, 0, 0, 12, 8, 18, PAPER); door(g, b, 0.5); wl(g, b, 0.2, 9, 3, 6, lit); wl(g, b, 0.8, 9, 3, 6, lit); gable(g, 0, 0, 12, 8, 18, 10, R, PAPER, 1.5);
    turret(g, -18, 4, 4.5, 26, lit);
    if (T > 3) { turret(g, 18, 10, 4, 22, lit); pflag(g, -4, -12 - 50 - 19, 10, RED); }
  });
  function arrows(g, x, y, list) { var a = '', b = ''; list.forEach(function (q, i) { var p = pg(g, [x, y - q[0] - 3, x + q[1] * 13, y - q[0] - 3, x + q[1] * 17, y - q[0], x + q[1] * 13, y - q[0] + 3, x, y - q[0] + 3]); if (i % 2) b += p; else a += p; }); add(g, PAPER, a); if (b) add(g, YELLOW, b); }
  def('oeadverb', 'crossroads signpost', function (g, T, R, lit) {
    if (T > 1) { top(g, 0, 0, 40, 4, 0, DIRT); top(g, 0, 0, 4, 40, 0, DIRT); }
    if (T > 1) { var au = [0, 9, 11, 12][T - 1], h = [0, 11, 13, 15][T - 1]; shelter(g, -20, -14, au, 7, h, R, function (g) { box(g, -20, -15, au - 3, 2, 4, DIRT); top(g, -20, -15, au - 3, 2, 4, DIRT); }, 'g'); if (T > 2) { ln(g, [-6, -8, -2, -10]); add(g, YELLOW, pg(g, [-3, -10, 3, -12, 3, -6, -3, -4])); } } // a wayside shelter and its bench, for whoever is choosing a road
    var ph = [24, 28, 36, 50][T - 1], px = T > 1 ? 12 : 0, py = T > 1 ? 10 : 4;
    box(g, px, py, T > 3 ? 2.6 : 1.6, T > 3 ? 2.6 : 1.6, ph, DIRT); if (T > 3) hip(g, px, py, 2.6, 2.6, ph, 5, R, 1);
    var L = [[ph - 3, 1], [ph - 9, -1], [ph - 15, 1], [ph - 21, -1], [ph - 27, 1], [ph - 33, -1], [ph - 39, 1]].slice(0, [3, 4, 5, 7][T - 1]);
    mv(g, 'flip', px, py, function () { arrows(g, px, py, L); });
    g.q = 1; (T > 3 ? [[px - 14, py + 8], [px + 18, py - 10]] : [[px - 14, py + 8]]).forEach(function (m) { box(g, m[0], m[1], 2.5, 2, 7, PAPER); add(g, PAPER, half(g, m[0], m[1] - 7, 4.5, 4.2, 1)); ln(g, [m[0] - 2.5, m[1] - 3.5, m[0] - 0.8, m[1] - 2.6]); }); g.q = 0; // milestones
  });
  function stone(g, x, y, h) { box(g, x, y, 2.6, 2.2, h, PAPER); top(g, x, y, 2.6, 2.2, h, PAPER); }
  def('oeverb', 'standing stones', function (g, T, R, lit) {
    var r = [0, 16, 21, 24][T - 1], h = [14, 15, 18, 22][T - 1], S = [], i;
    if (T > 3) plinth(g, 22, 3, GRASS);
    function trilith(u, v) { var x = u - v, y = K * (u + v); stone(g, x - 5, y - 5 * K, h); stone(g, x + 5, y + 5 * K, h); box(g, x, y - h, 8.5, 2.4, 3.5, PAPER); top(g, x, y - h, 8.5, 2.4, 3.5, PAPER); return cor(x, y - h, 8.5, 2.4); }
    function rune(c) { var d = lq(g, c, 5.5, 11.5, 0.7, 2.8); mv(g, 'blink', 0, 0, function () { add(g, YELLOW, d); }); if (lit) g.lit += d; } // a rune shining on the lintel
    if (T === 1) { rune(trilith(0, 0)); return; }
    var n = [0, 2, 5, 6][T - 1]; for (i = 0; i < n; i++) { var t = Math.PI * (0.15 + 1.1 * i / Math.max(1, n - 1)) + (T === 2 ? 0.35 : 0); S.push([r * Math.cos(t) - r * Math.sin(t), K * (r * Math.cos(t) + r * Math.sin(t))]); }
    var c1 = trilith(-r * 0.55, -r * 0.55); if (T === 2) rune(c1); if (T > 3) trilith(r * 0.6, -r * 0.6);
    if (T > 2) { box(g, 0, 2, 6, 3, 3, DIRT); top(g, 0, 2, 6, 3, 3, DIRT); flame(g, 0, -1, 0.35); if (lit) g.lit += el(g, 0, -4, 3, 4); } // a flame on the altar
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
    if (T > 2) { var cb = cab(g, -14, -12, T > 3 ? 11 : 9, 8, T > 3 ? 14 : 11, R, lit, 'g'); if (T === 3) wr(g, cb, 0.5, 3, 4, 5, lit); }
    if (T > 2) add(g, YELLOW, el(g, 14, 12, 3.2, 2.6) + el(g, 22, 6, 3, 2.4) + (T > 3 ? el(g, -18, 14, 3.2, 2.6) : ''));
    scarecrow(g, 4, 6, [0.75, 0.95, 1.15, 1.3][T - 1]);
    if (T > 1) crows(g, T > 3 ? [-28, -34, 26, -48, 36, -26] : T > 2 ? [-22, -30, 24, -36] : [20, -26]);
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
    if (T > 2) smoke(g, 0, -h - rh - 3);
    if (T > 3) { g.q = 1; add(g, '#B9B4AE', el(g, 24, 18, 6, 3)); g.q = 0; flame(g, 24, 18, 0.7); if (lit) g.lit += el(g, 24, 11, 4, 5); }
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
    var a1 = [-2, 6, 14, 22][T - 1], o = g.q, Q = function (a0, a, v0, v1) { return pg(g, [a0 + v0, K * (a0 - v0), a + v0, K * (a - v0), a + v1, K * (a - v1), a0 + v1, K * (a0 - v1)]); };
    g.q = 1; add(g, '#3C6A60', Q(-42, a1, -21.5, -11.5)); add(g, 'p', Q(-34, -26, -17.4, -16.4) + Q(a1 - 14, a1 - 6, -15.4, -14.4)); g.q = o; // an inlet of the mere, to the houses' doors
    var H = [[[0, 18, RED]], [[0, 30, RED]], [[-7, 26, BLUE], [7, 34, RED]], [[-14, 30, YELLOW], [0, 40, RED], [14, 34, BLUE]]][T - 1];
    H.forEach(function (p) { canalhouse(g, p[0], K * p[0], 6.5, T > 1 ? 10 : 8, p[1], p[2], R, lit); });
    if (T > 3) mv(g, 'drift', 0, 0, function () { at(g, -26, 5, 0.7, fine(boat)); }, { far: [-8, -4.4] });
  });
  function bagel(g, x, y, r) { if (r < 6 && !g.t) return fine(bagel)(g, x, y, r); add(g, DIRT, el(g, x, y, r, r * 0.8)); add(g, PAPER, el(g, x, y - r * 0.05, r * 0.33, r * 0.26)); add(g, 'ln', P(g, ['M', x - r * 0.7, y - r * 0.35, 'Q', x - r * 0.2, y - r * 0.7, x + r * 0.4, y - r * 0.55])); }
  function cart(g, x, y) { box(g, x, y, 9, 5, 7, DIRT); top(g, x, y, 9, 5, 7, DIRT); var c = cor(x, y, 9, 5); add(g, PAPER, el(g, c.Lx + 4, c.Ly + 4 * K, 3.5, 3.5) + el(g, c.Lx + 14, c.Ly + 14 * K, 3.5, 3.5)); ln(g, [c.Rx, c.Ry - 6, c.Rx + 8, c.Ry - 10]); bagel(g, x - 3, y - 9, 3.5); bagel(g, x + 3, y - 8, 3.5); }
  def('yiddish', 'bagel deli', function (g, T, R, lit) {
    if (T === 1) { cart(g, 0, 6); ln(g, [-14, 8, -14, -14]); bagel(g, -14, -18, 5); return; }
    var au = [0, 13, 15, 17][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 16, 26, 30][T - 1], rh = 8 + au * 0.35, r = [0, 7, 10, 14][T - 1];
    if (T > 3) plinth(g, 22, 4);
    var b = cab(g, -4, -4, au, av, h, R, lit), c = cor(-4, -4, au, av); if (T > 2) { wl(g, b, 0.3, h * 0.65, 5, 7, lit); wr(g, b, 0.5, h * 0.75, 5, 5, lit); }
    awning(g, c, 3, 2 * au - 3, 15, RED);
    ln(g, [-4 - r * 0.6, -4 - h - rh * 0.3, -4 - r * 0.6, -4 - h - rh - 2]); ln(g, [-4 + r * 0.6, -4 - h - rh * 0.3, -4 + r * 0.6, -4 - h - rh - 2]); bagel(g, -4, -4 - h - rh - 2 - r * 0.75, r);
    if (T > 2) { cyl(g, 22, 14, 4.5, 4.5, 8, DIRT); add(g, TREE, el(g, 22, 6, 4.5, 4.5 * K)); }
    if (T > 3) cart(g, -26, 16);
  });

  function orrery(g, x, y, s, lit) {
    add(g, 'ln', el(g, x, y, 18 * s, 6 * s) + el(g, x, y, 11 * s, 3.8 * s) + pl(g, [x, y + 4.5 * s, x, y + 14 * s]));
    disc(g, YELLOW, x, y, 4.5 * s); if (lit) g.lit += el(g, x, y, 4.5 * s, 4.5 * s); // its sun is a lamp
    function orb(a, b, t) { return { orbit: [a * s * Math.cos(t), b * s * Math.sin(t), a * s * Math.sin(t), b * s * Math.cos(t)] }; } // the planets go round
    mv(g, 'orbit', 0, 0, function () { disc(g, RED, x + 11 * s * Math.cos(2.4), y + 3.8 * s * Math.sin(2.4), 2 * s); }, orb(11, 3.8, 2.4)); mv(g, 'orbit', 0, 0, function () { disc(g, BLUE, x + 18 * s * Math.cos(-0.3), y + 6 * s * Math.sin(-0.3), 2.4 * s); }, orb(18, 6, -0.3));
    var sx = x + 18 * s * Math.cos(3.5), sy = y + 6 * s * Math.sin(3.5); mv(g, 'orbit', 0, 0, function () { disc(g, PAPER, sx, sy, 2.6 * s); add(g, 'ln', el(g, sx, sy, 4.8 * s, 1.3 * s)); }, orb(18, 6, 3.5));
  }
  def('mytha', 'orrery hall', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 6, 5, 5, 7, DIRT); top(g, 0, 6, 5, 5, 7, DIRT); orrery(g, 0, -12, 0.55, lit); return; }
    var r = [0, 13, 16, 18][T - 1], h = [0, 12, 17, 21][T - 1], s = [0, 0.8, 1.15, 1.6][T - 1];
    if (T > 3) plinth(g, 22, 4);
    cyl(g, 0, 0, r, r, h, PAPER); add(g, 'ln', ring(g, 0, -h + 3, r)); cwin(g, 0, 0, r, h * 0.4, T > 2 ? 4 : 2, 3, 5, lit); // a round hall under a dome, like the sky it models
    add(g, 'k', P(g, ['M', -3.5, r * K, 'L', -3.5, r * K - 7, 'Q', 0, r * K - 12, 3.5, r * K - 7, 'L', 3.5, r * K, 'z']));
    dome(g, 0, 0, r, h, R); add(g, 'k', pg(g, [r * 0.3, -h - r * 0.93, r * 0.45, -h - r * 0.87, r * 0.75, -h - r * 0.1, r * 0.55, -h - r * 0.05])); // the slit its telescope looks through
    if (T > 2) star(g, YELLOW, -r * 0.45, -h - r * 0.45, 3, 1.2, 4);
    orrery(g, 0, -h - r - 14 * s + 1, s, lit);
  });
  function statueOn(g, x, y, s, hat) {
    box(g, x, y, 3.5 * s, 3.5 * s, 7 * s, PAPER); top(g, x, y, 3.5 * s, 3.5 * s, 7 * s, PAPER); var yb = y - 7 * s;
    add(g, PAPER, pg(g, [x - 3 * s, yb, x + 3 * s, yb, x + 2.2 * s, yb - 11 * s, x - 2.2 * s, yb - 11 * s]) + el(g, x, yb - 13.5 * s, 2.5 * s, 2.8 * s));
    var ht = yb - 16 * s;
    if (hat === 1) add(g, MUTED, pg(g, [x - 3.5 * s, ht + 0.5 * s, x + 3.5 * s, ht + 0.5 * s, x + 3.5 * s, ht - 0.5 * s, x + 2 * s, ht - 0.5 * s, x + 2 * s, ht - 5 * s, x - 2 * s, ht - 5 * s, x - 2 * s, ht - 0.5 * s, x - 3.5 * s, ht - 0.5 * s]));
    if (hat === 2) add(g, YELLOW, pg(g, [x - 2.5 * s, ht + 1 * s, x + 2.5 * s, ht + 1 * s, x + 3 * s, ht - 3 * s, x + 1.2 * s, ht - 1 * s, x, ht - 3.5 * s, x - 1.2 * s, ht - 1 * s, x - 3 * s, ht - 3 * s]));
    if (hat === 3) add(g, DIRT, pg(g, [x - 4.5 * s, ht + 1 * s, x + 4.5 * s, ht + 1 * s, x, ht - 3.5 * s]));
  }
  def('people', 'statue walk', function (g, T, R, lit) {
    if (T > 3) plinth(g, 22, 4);
    if (T === 2) cab(g, 10, -14, 10, 8, 14, R, lit, 'g'); // a gabled gallery, the stoa to come
    if (T > 2) { var au = T > 3 ? 19 : 17, h = T > 3 ? 22 : 18, b = [6, -10, au, 10], c = cor(6, -10, au, 10); box(g, 6, -10, au, 10, h, PAPER); cols(g, lq, c, 2 * au, 0, h - 3); wr(g, b, 0.5, h * 0.4, 5, 7, lit); gable(g, 6, -10, au, 10, h, 8, R, PAPER, 2); }
    var row = [[[0, 4, 1]], [[-16, 6, 1], [2, 14, 2]], [[-28, 12, 1], [-12, 20, 2], [4, 26, 3]], [[-36, 8, 1], [-24, 15, 2], [-12, 22, 3], [0, 28, 1], [12, 33, 2]]][T - 1];
    row.forEach(function (p) { statueOn(g, p[0], p[1], T > 3 ? 1 : 1.1, p[2]); });
  });
  function bookroof(g, cx, cy, au, av, h, rh, R) {
    gable(g, cx, cy, au, av, h, rh, PAPER, PAPER, 1.5); gable(g, cx, cy, au, av, h + 2, rh, R, PAPER, 3);
    ln(g, [cx - au - 3, cy - K * (au + 3) - h - 2 - rh, cx + au + 3, cy + K * (au + 3) - h - 2 - rh]);
    var x = cx + au + 3, y = cy + K * (au + 3) - h - 2 - rh; mv(g, 'swing', x, y, function () { add(g, RED, pg(g, [x - 1, y, x + 2, y + 1, x + 2, y + 16, x + 0.5, y + 13, x - 1, y + 16])); }, { a: 16 });
  }
  def('fiction', 'storybook house', function (g, T, R, lit) {
    if (T === 1) { bookroof(g, 0, 2, 9, 10, 0, 14, R); var w = el(g, 9, 1.5, 2, 2.6); add(g, YELLOW, w); if (lit) g.lit += w; return; } // a round window in the book's end
    var au = [0, 11, 14, 16][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 12, 18, 22][T - 1], c = cor(0, 0, au, av), i, cols = [BLUE, YELLOW, RED];
    if (T > 3) plinth(g, 22, 4);
    if (T > 2) chimney(g, -8, -8, h + 10, 14);
    var b = [0, 0, au, av]; box(g, 0, 0, au, av, h, PAPER);
    for (i = 0; i < (T > 3 ? 2 : 1); i++) { var z = h * (T > 3 ? 0.36 + i * 0.36 : 0.62), sq = rq(g, c, 0, 2 * av, z, z + 3); add(g, cols[i], lq(g, c, 0, 2 * au, z, z + 3) + sq); add(g, 'sh', sq); } // its walls are a stack of books: a cover between each block of pages
    door(g, b, 0.7); wl(g, b, 0.3, h * 0.45, 5, 6, lit); wr(g, b, 0.5, h * 0.4, 5, 6, lit);
    bookroof(g, 0, 0, au, av, h, 10 + au * 0.5, R);
    books(g, -24, 12);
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
    var au = [0, 12, 15, 17][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 15, 18, 22][T - 1], r = [0, 8, 9, 11][T - 1], rh = 8 + au * 0.35, c = cor(-4, 0, au, av), m = au * 0.9;
    if (T > 3) plinth(g, 22, 4);
    g.q = 1; star(g, YELLOW, -26, 14, T > 3 ? 7 : 5.5, 2.2, 4, 0); g.q = 0; // a compass rose set in the ground
    cab(g, -4, 0, au, av, h, R, lit);
    add(g, YELLOW, lq(g, c, 2, m, h * 0.3, h * 0.88)); add(g, 'ln', P(g, ['M', c.Lx + 4, c.Ly + 4 * K - h * 0.45, 'Q', c.Lx + m * 0.4, c.Ly + m * 0.4 * K - h * 0.9, c.Lx + m * 0.6, c.Ly + m * 0.6 * K - h * 0.55, 'Q', c.Lx + m * 0.8, c.Ly + m * 0.8 * K - h * 0.3, c.Lx + m - 3, c.Ly + (m - 3) * K - h * 0.68])); disc(g, RED, c.Lx + m - 3, c.Ly + (m - 3) * K - h * 0.68, 1.4); // a wall map, the route and where it ends
    if (T > 2) { var px = T > 3 ? 34 : 30, ph = T > 3 ? 8 : 6; box(g, px, 2, 4, 4, ph, PAPER); top(g, px, 2, 4, 4, ph, DIRT); globe(g, px, 2 - ph - 6 - r, r); } else globe(g, -4, -h - rh - 6 - r, r); // a big globe stands in the yard, clear of the caravanserai behind
  });
  def('arabic', 'observatory', sp('observatory', [0.8, 0.92, 1, 1], 4, function (g) {
    cyl(g, 27, 10, 3.5, 3, 50, PAPER); add(g, 'ln', ring(g, 27, -26, 4.5)); dome(g, 27, 10, 3, 50, BLUE); ln(g, [27, -43, 27, -48]);
  }));
  function onion(g, x, z, r, col) { add(g, col, P(g, ['M', x - r * 0.75, z, 'Q', x - r * 1.45, z - r * 0.95, x, z - r * 1.9, 'Q', x + r * 1.45, z - r * 0.95, x + r * 0.75, z, 'z'])); ln(g, [x, z - r * 1.9, x, z - r * 2.4]); }
  function minaret(g, x, y, h) { cyl(g, x, y, 2.6, 2.1, h, PAPER); add(g, 'ln', ring(g, x, y - h * 0.7, 3.4)); onion(g, x, y - h, 2.6, PAPER); }
  def('southasia', 'onion-dome palace', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 8, 8, 4, PAPER); top(g, 0, 4, 8, 8, 4, DIRT); var c = cor(0, 0, 7, 7); ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - 12]); ln(g, [c.Fx, c.Fy, c.Fx, c.Fy - 12]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - 12]); top(g, 0, 0, 8, 8, 14, PAPER); mv(g, 'beat', 0, -12, function () { onion(g, 0, -12, 6, YELLOW); }); return; }
    var au = [0, 14, 14, 16][T - 1], av = [0, 11, 11, 12][T - 1], h = [0, 16, 16, 18][T - 1], r = [0, 9, 10, 13][T - 1], c2;
    if (T > 3) { plinth(g, 22, 4); top(g, -15, 5, 3, 9, 0, WATER); } // a pool kept on the plinth
    if (T > 2) minaret(g, T > 3 ? 14 : 16, T > 3 ? -24 : -22, 40);
    if (T > 3) minaret(g, -32, -6, 40);
    box(g, 0, 0, au, av, h, PAPER); c2 = cor(0, 0, au, av); for (var i = 0; i < 3; i++) archL(g, c2, au * (0.35 + i * 0.65) - 2.5, au * (0.35 + i * 0.65) + 2.5, h * 0.55); wr(g, [0, 0, au, av], 0.5, h * 0.4, 4, 7, lit);
    top(g, 0, 0, au, av, h, PAPER);
    cyl(g, 0, -h, r * 0.8, r * 0.8, 5, PAPER); onion(g, 0, -h - 5, r, PAPER);
    var u = cor(0, -h, au - 2, av - 2); mv(g, 'beat', u.Lx + 2, u.Ly, function () { onion(g, u.Lx + 2, u.Ly, 3.5, YELLOW); }); mv(g, 'beat', u.Rx - 2, u.Ry, function () { onion(g, u.Rx - 2, u.Ry, 3.5, YELLOW); });
    if (T > 2) minaret(g, T > 3 ? 32 : -26, T > 3 ? 8 : 12, T > 3 ? 40 : 36);
    if (T > 3) minaret(g, -14, 22, 40);
  });
  function cactus(g, x, y, s) { add(g, TREE, pg(g, [x - 2 * s, y, x + 2 * s, y, x + 2 * s, y - 16 * s, x - 2 * s, y - 16 * s]) + pg(g, [x + 2 * s, y - 7 * s, x + 6 * s, y - 7 * s, x + 6 * s, y - 13 * s, x + 4 * s, y - 13 * s, x + 4 * s, y - 9 * s, x + 2 * s, y - 9 * s]) + pg(g, [x - 2 * s, y - 5 * s, x - 6 * s, y - 5 * s, x - 6 * s, y - 11 * s, x - 4 * s, y - 11 * s, x - 4 * s, y - 7 * s, x - 2 * s, y - 7 * s])); }
  def('italspan', 'mission bell gable', function (g, T, R, lit) {
    if (T === 1) { box(g, 0, 4, 7, 6, 10, PAPER); door(g, [0, 4, 7, 6], 0.6); top(g, 0, 4, 7, 6, 10, DIRT); ln(g, [-4, -6, -4, -16]); ln(g, [4, -2, 4, -12]); add(g, 'ln', P(g, ['M', -4, -16, 'Q', 0, -20, 4, -12])); mv(g, 'bob', 0, 0, function () { add(g, YELLOW, P(g, ['M', -2, -9, 'Q', -1.5, -14, 0, -14, 'Q', 1.5, -14, 2, -9, 'z'])); }, { far: [1.6, 0] }); cactus(g, 14, 12, 0.6); return; }
    var au = [0, 11, 13, 15][T - 1], av = [0, 10, 11, 12][T - 1], h = [0, 15, 17, 20][T - 1], gh = [0, 12, 16, 24][T - 1], b = [0, 0, au, av], c = cor(0, 0, au, av), i;
    if (T > 3) plinth(g, 22, 4);
    box(g, 0, 0, au, av, h, PAPER); wr(g, b, 0.5, h * 0.5, 4, 6, lit); hip(g, 0, 0, au, av, h, 6, R, 1.5);
    function W(d, z) { return [c.Lx + d, c.Ly + d * K - z]; }
    var p = [].concat(W(0, h), W(0, h + gh * 0.45), W(au * 0.5, h + gh * 0.5), W(au * 0.75, h + gh * 0.62), W(au * 0.8, h + gh), W(au * 1.2, h + gh), W(au * 1.25, h + gh * 0.62), W(au * 1.5, h + gh * 0.5), W(2 * au, h + gh * 0.45), W(2 * au, h));
    add(g, PAPER, P(g, ['M', p[0], p[1], 'Q', p[2], p[3], p[4], p[5], 'Q', p[6], p[7], p[8], p[9], 'L', p[10], p[11], 'Q', p[12], p[13], p[14], p[15], 'Q', p[16], p[17], p[18], p[19], 'z']));
    var nich = T > 3 ? [[au * 0.55, gh * 0.12], [au * 1.45, gh * 0.12], [au, gh * 0.5]] : T > 2 ? [[au * 0.7, gh * 0.18], [au * 1.3, gh * 0.18]] : [[au, gh * 0.25]], bl = '';
    nich.forEach(function (q) { var cc = cor(0, -h - q[1], au, av); archL(g, cc, q[0] - 2.2, q[0] + 2.2, 4); var x = c.Lx + q[0], y = c.Ly + q[0] * K - h - q[1]; bl += P(g, ['M', x - 1.8, y - 0.5, 'Q', x - 1.4, y - 4.5, x, y - 4.5, 'Q', x + 1.4, y - 4.5, x + 1.8, y - 0.5, 'z']); });
    mv(g, 'bob', 0, 0, function () { add(g, YELLOW, bl); }, { far: [1.6, 0] });
    archL(g, c, au - 3, au + 3, 10); add(g, PAPER, el(g, c.Lx + au, c.Ly + au * K - h * 0.8, 2.5, 2.5));
    if (T > 2) { var wx = au + 8, wy = K * (au + 8) + 4; box(g, wx, wy, 6, 8, 9, PAPER); var cw = cor(wx, wy, 6, 8); for (i = 0; i < 2; i++) archL(g, cw, 2.5 + i * 6, 6.5 + i * 6, 5); top(g, wx, wy, 6, 8, 9, R); }
    cactus(g, -24, 14, T > 3 ? 1.1 : 0.8);
  });
  // T > 3 is the landmark stage
  function grow(sc, fn, back) { return function (g, T, R, lit) { if (T > 3) plinth(g, 22, 4); at(g, 0, T > 3 && back || 0, sc[T - 1], function (g) { fn(g, T, R, lit); }); }; }
  function anchorS(g, x, y, s) {
    function q(a) { return a.map(function (v, i) { return i % 2 ? y + v * s : x + v * s; }); }
    add(g, MUTED, pg(g, q([-1.8, -2, 1.8, -2, 1.8, -27, -1.8, -27])) + pg(g, q([-9, -23, 9, -23, 9, -19.5, -9, -19.5])) +
      P(g, ['M', x - 14 * s, y - 11 * s, 'Q', x - 12 * s, y + 3 * s, x, y + 1 * s, 'Q', x + 12 * s, y + 3 * s, x + 14 * s, y - 11 * s, 'L', x + 10 * s, y - 9 * s, 'Q', x + 9 * s, y - 2.5 * s, x, y - 2.5 * s, 'Q', x - 9 * s, y - 2.5 * s, x - 10 * s, y - 9 * s, 'z']));
    add(g, MUTED, el(g, x, y - 30 * s, 3.6 * s, 3.6 * s)); add(g, 'p', el(g, x, y - 30 * s, 1.6 * s, 1.6 * s));
  }
  def('ten', 'anchor yard', grow([0.74, 0.78, 0.92, 1], function (g, T, R, lit) {
    if (T > 1) cab(g, -16, -13, 9, 7, 10, R, lit, 'g'); // the chandler's hut, small beside what it sells
    if (T > 2) { var c = cor(22, -8, 7, 5); box(g, 22, -8, 7, 5, 8, DIRT); top(g, 22, -8, 7, 5, 8, DIRT); add(g, 'ln', pl(g, [c.Lx + 2, c.Ly - 8, c.Rx - 2, c.Ry - 8])); }
    add(g, MUTED, el(g, -18, 18, 7, 3.5)); add(g, 'p', el(g, -18, 17, 3, 1.4)); // coiled chain
    var as = T > 3 ? 1.2 : 1, ay = T > 1 ? 13 : 18, hh = 31 * as + 11;
    if (T > 1) { box(g, -10, 19, 1.5, 1.5, hh, DIRT); add(g, DIRT, pg(g, [-13, 19 - hh, 25, 19 - hh, 25, 23 - hh, -13, 23 - hh])); mv(g, 'swing', 6, 23 - hh, function () { ln(g, [6, 23 - hh, 6, ay - 29 * as]); }, { a: 11 }); } // a hoist: the anchor hangs from its beam
    mv(g, 'swing', 6, T > 1 ? 23 - hh : ay, function () { anchorS(g, 6, ay, as); }, { a: 11 });
    if (T > 1) box(g, 22, 19, 1.5, 1.5, hh, DIRT);
    g.q = 1; var ch = '', ci; for (ci = 0; ci <= 8; ci++) { var t = ci / 8, u = 1 - t, cx = u * u * -12 + 2 * t * u * -2 + t * t * (6 - 3.6 * as), cy = u * u * 17 + 2 * t * u * 18 + t * t * (ay - 30 * as); ch += ci % 2 ? el(g, cx, cy, 1.4, 2.2) : el(g, cx, cy, 2.4, 1.5); } ln(g, [-12, 17, -10, 17]); fine(add)(g, '#B9B4AE', ch); g.q = 0; // the chain runs from the coil up to the anchor's ring
  }));
  def('manus', 'capstan house', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    var x = T > 1 ? 4 : 12, y = T > 1 ? 6 : 14, i, d = '', ph = T > 2 ? 30 : 26, pr = 17;
    function posts(front) { [0.9, 2.25, 3.9, 5.4].forEach(function (t) { var py = y + Math.sin(t) * pr * K; if ((Math.sin(t) > 0) === front) ln(g, [x + Math.cos(t) * pr, py, x + Math.cos(t) * pr, py - ph + (front ? 0 : 4)]); }); }
    g.q = 1; ln(g, [-36, y + 9, -21, y + 17]); ln(g, [-33, y + 6, -18, y + 14]); mv(g, 'sled', 0, 0, function () { box(g, -27, y + 9, 5, 5, 8, DIRT); top(g, -27, y + 9, 5, 5, 8, DIRT); }); g.q = 0; // the crate it hauls, on a sledge
    if (T > 1) posts(false);
    add(g, 'lb', P(g, ['M', x - 6, y - 8, 'Q', -8, y + 10, -22, y + 8]));
    for (i = 0; i < 4; i++) { var t = i * Math.PI / 2 + 0.4; d += P(g, ['M', x + Math.cos(t) * 7, y - 16 + Math.sin(t) * 3.5, 'L', x + Math.cos(t) * 20, y - 16 + Math.sin(t) * 10]); }
    cyl(g, x, y, 8, 6.5, 16, DIRT); add(g, 'ln', ring(g, x, y - 5, 7.6) + ring(g, x, y - 10, 7)); add(g, MUTED, el(g, x, y - 16, 6.5, 6.5 * K)); mv(g, 'wheel', x, y - 16, function () { add(g, 'ln', d); }, { a: 360, skew: [1, 0, 0, 0.5] });
    if (T > 1) { posts(true); cone(g, x, y, pr + 3, ph, T > 2 ? 17 : 15, R); } // the house is a round roof on posts: the bars swing out under its eaves
    if (T > 2) { cyl(g, x, y - ph - 13, 3.5, 3.5, 5, PAPER); cone(g, x, y - ph - 13, 5, 5, 6, R); } // a vent on the peak
    if (T > 3) pflag(g, x, y - ph - 23.5, 10, YELLOW);
  }));
  function fish(g, x, y, s, col) { add(g, col || BLUE, P(g, ['M', x - 6 * s, y, 'Q', x, y - 4 * s, x + 5 * s, y, 'Q', x, y + 4 * s, x - 6 * s, y, 'z']) + pg(g, [x + 4 * s, y, x + 8 * s, y - 3 * s, x + 8 * s, y + 3 * s])); }
  def('emere', 'fish market', grow([0.64, 0.82, 0.94, 1], function (g, T, R, lit) {
    var au = T > 2 ? 16 : 12, av = T > 2 ? 11 : 9, h = 12, c = cor(-4, -4, au, av), d = '', i;
    box(g, -4, -4, au, av, 4, DIRT); top(g, -4, -4, au, av, 4, PAPER);
    for (i = 0; i <= 2; i++) d += pl(g, [c.Lx + i * au, c.Ly + i * au * K, c.Lx + i * au, c.Ly + i * au * K - h]);
    add(g, 'ln', d + pl(g, [c.Fx, c.Fy, c.Fx, c.Fy - h]) + pl(g, [c.Rx, c.Ry, c.Rx, c.Ry - h]));
    gable(g, -4, -4, au, av, h, 8 + au * 0.3, R, RED, 2);
    for (i = 0; i < (T > 1 ? 3 : 2); i++) fish(g, c.Lx + 5 + i * 8, c.Ly + (5 + i * 8) * K - 7, 0.8, [BLUE, WATER, MUTED][i]);
    fish(g, -4 + au * 0.5, -4 + au * 0.5 * K - h - 8 - au * 0.3, 1.6, BLUE); // the sign on the ridge
    if (T > 1) { cyl(g, 20, 14, 5, 5, 5, DIRT); fish(g, 18, 9, 0.6, WATER); fish(g, 22, 10, 0.6, BLUE); }
    if (T > 3) { stall(g, -26, 12, R); var cs = cor(-26, 12, 7, 4); if (g.w < 4) lantern(g, cs.Fx + 1, cs.Fy - 15, lit); }
    if (T > 1 && g.w < 4) lantern(g, c.Fx, c.Fy - h + 1, lit); // a lantern under the front eave for the early catch
  }));
  def('levgrav', 'weigh house', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    if (T === 1) { scales(g, 0, 10, 1.1); add(g, DIRT, el(g, -12, 16, 4, 3) + el(g, 12, 16, 3, 2.4)); return; }
    var h = T > 2 ? 20 : 15, c = cor(-6, -8, 13, 11), dx = c.Fx + 11, dy = c.Fy - 11 * K - h - 1; cab(g, -6, -8, 13, 11, h, R, lit, 'g', 12);
    archL(g, c, 3, 12, 8); // the wide door the loads come in by
    add(g, YELLOW, el(g, dx, dy, 5.5, 5.5)); ln(g, [dx, dy, dx + 3, dy - 3.5]); disc(g, 'k', dx, dy, 1); // the dial on its gable
    g.q = 1; box(g, 19, 15, 9, 7, 2, MUTED); top(g, 19, 15, 9, 7, 2, MUTED); g.q = 0; // the weighing floor
    scales(g, 19, 13, T > 2 ? 1.35 : 1.15); mv(g, 'swing', 19, 13 - 15 * (T > 2 ? 1.35 : 1.15), function () { box(g, 19 - 11 * (T > 2 ? 1.35 : 1.15), 13 - 6.5 * (T > 2 ? 1.35 : 1.15), 2.6, 2.6, 4, DIRT); }, { a: 10 }); // a crate in one pan
    add(g, DIRT, el(g, 3, 22, 4, 3) + el(g, 8, 24, 3, 2.4)); if (T > 2) add(g, DIRT, el(g, 5.5, 19.5, 3.4, 2.6));
  }));
  function anvil(g, x, y, s) { add(g, '#B9B4AE', pg(g, [x - 9 * s, y - 9 * s, x + 9 * s, y - 9 * s, x + 6 * s, y - 5 * s, x + 3 * s, y - 5 * s, x + 4 * s, y, x - 4 * s, y, x - 3 * s, y - 5 * s, x - 6 * s, y - 5 * s])); }
  def('fac', 'smithy', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    var as = T > 1 ? 1.45 : 1;
    if (T === 1) { anvil(g, 16, 18, 1); mv(g, 'spray', 16, 9, function () { add(g, YELLOW, el(g, 20, 6, 1.5, 1.5) + el(g, 24, 9, 1.2, 1.2) + el(g, 13, 4, 1.2, 1.2)); }); flame(g, -6, 8, 0.9); add(g, 'k', pg(g, [-12, 9, 0, 9, -2, 4, -10, 4])); if (lit) g.lit += el(g, -6, 2, 4, 5); return; }
    var b = [-8, -9, 14, 11], c = cor(-8, -9, 14, 11), h = T > 2 ? 17 : 13, sx = c.Fx + 11, sy = c.Fy - 11 * K - h - 2;
    box(g, -8, -9, 14, 11, h, PAPER); archL(g, c, 4, 20, 8); var gl = lq(g, c, 8, 16, 0, 7); add(g, '#FF6A1A', gl); g.lit += gl; // the forge glows in a wide open arch
    wr(g, b, 0.5, h * 0.3, 5, 5, lit); gable(g, -8, -9, 14, 11, h, 10, R, PAPER, 2);
    add(g, MUTED, P(g, ['M', sx - 5, sy - 7, 'Q', sx - 7, sy + 4, sx, sy + 5, 'Q', sx + 7, sy + 4, sx + 5, sy - 7, 'L', sx + 2.2, sy - 7, 'Q', sx + 3.2, sy + 1, sx, sy + 1.5, 'Q', sx - 3.2, sy + 1, sx - 2.2, sy - 7, 'z'])); // a horseshoe on the gable
    chimney(g, -16, -13, h + 8, 16); smoke(g, -16, -13 - h - 30);
    g.q = 1; cyl(g, 15, 21, 5.5, 4, 5, DIRT); g.q = 0; anvil(g, 15, 16, as); // the anvil on its block, out in front
    mv(g, 'strike', 22, 2, function () { ln(g, [22, 2, 27, -8]); add(g, MUTED, pg(g, [23, -11, 31, -8, 30, -4.5, 22, -7.5])); }, { a: -82 }); // the hammer, mid-swing
    mv(g, 'spray', 15, 4, function () { add(g, YELLOW, el(g, 21, 6, 1.5, 1.5) + el(g, 26, 9, 1.2, 1.2) + el(g, 11, 2, 1.2, 1.2)); });
    if (T > 2) { chimney(g, 0, -13, h + 5, 12); add(g, 'k', pg(g, [26, 21, 38, 21, 36, 17, 28, 17])); flame(g, 32, 20, 0.6); if (lit) g.lit += el(g, 32, 16, 3, 4); } // a second fire, on its own hearth
  }));
  def('torq', 'rope walk', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    var len = [12, 18, 22, 24][T - 1], b = [-2, -4, len, 6], i, d = '';
    if (T > 1) { box(g, -2, -4, len, 6, 9, PAPER); for (i = 1; i < 4; i++) wl(g, b, i / 4, 3, 4, 4, lit); gable(g, -2, -4, len, 6, 9, 7, R, PAPER, 2); }
    var c = cor(-2, 10, len, 2);
    ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - 9]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - 9]);
    add(g, YELLOW, pg(g, [c.Lx, c.Ly - 5.5, c.Rx, c.Ry - 5.5, c.Rx, c.Ry - 9, c.Lx, c.Ly - 9]));
    var n = [5, 9, 12, 12][T - 1]; for (i = 1; i < n; i++) { var t = i / n, x = c.Lx + (c.Rx - c.Lx) * t, y = c.Ly + (c.Ry - c.Ly) * t; d += pl(g, [x - 1.5, y - 5.5, x + 1.5, y - 9]); }
    mv(g, 'flow', 0, 0, function () { add(g, 'ln', d); }, { far: [2 * (len + 2) / n, 2 * (len - 2) * K / n] }); // the twist runs along the rope
    add(g, YELLOW, el(g, c.Lx - 4, c.Ly + 4, 6, 3) + el(g, c.Lx - 4, c.Ly + 1, 4, 2)); // coil
    if (T > 2) { box(g, c.Rx + 3, c.Ry - 2, 3, 5, 12, DIRT); top(g, c.Rx + 3, c.Ry - 2, 3, 5, 12, DIRT); add(g, YELLOW, el(g, c.Rx + 1.5, c.Ry - 7.5, 1.3, 1.3) + el(g, c.Rx + 1.5, c.Ry - 10.5, 1.3, 1.3) + el(g, c.Rx + 1.5, c.Ry - 4.5, 1.3, 1.3)); mv(g, 'spin', c.Rx + 6, c.Ry - 9, function () { ln(g, [c.Rx + 6, c.Ry - 9, c.Rx + 11, c.Ry - 11.5, c.Rx + 11, c.Ry - 6.5]); }, { a: 1080 }); } // the jack that twists the strands, turned by its crank
  }));
  function nail(g, x, y, H, w) { add(g, PAPER, pg(g, [x - w, y - H, x + w, y - H, x + w, y - w * 2, x, y + w * 2, x - w, y - w * 2])); add(g, MUTED, el(g, x, y - H, w * 2.6, w * 1.2)); add(g, 'sh', pg(g, [x, y - H, x + w, y - H, x + w, y - w * 2, x, y + w * 2])); }
  nail = moving('drive', nail, 0, [0, -9]);
  def('pung', 'nail works', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    if (T > 1) { var h = T > 2 ? 18 : 13, c = cor(-6, -4, 13, 11), gl = lq(g, c, 3, 9, 0, 6); cab(g, -6, -4, 13, 11, h, R, lit, 'h'); chimney(g, -14, -8, h + 6, 12); add(g, '#FF6A1A', gl); if (lit) g.lit += gl; // the forge mouth
      nail(g, -6, -4 - h - 6, T > 2 ? 24 : 18, T > 2 ? 3 : 2.6); } // its trade, driven through the roof
    g.q = 1; cyl(g, 18, 18, 5, 3.5, 4, DIRT); if (T > 3) cyl(g, 26, 6, 4.4, 3, 4, DIRT); g.q = 0; // the sign nails are driven into stumps
    nail(g, 18, 14, T > 2 ? 34 : 24, 2.4);
    if (T > 1) { nail(g, 6, 22, 11, 1.5); nail(g, 10.5, 24, 8, 1.3); if (T > 2) nail(g, 1.5, 20, 14, 1.6); } // the day's work, stood in a row
    if (T > 3) nail(g, 26, 2, 26, 2);
  }));
  def('acer', 'grindstone mill', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    var x = T > 1 ? 0 : 12, y = T > 1 ? 8 : 14, r = T > 2 ? 15 : 13;
    function wheel(g) {
      box(g, x - 1, y + 2, 10, 4, 3, DIRT); add(g, WATER, pg(g, (function (c) { return [c.Lx + 1, c.Ly - 3, c.Bx, c.By - 2.5, c.Rx - 1, c.Ry - 3, c.Fx, c.Fy - 3.5]; })(cor(x - 1, y + 2, 10, 4)))); // grindstones run wet
      add(g, DIRT, pg(g, [x - 9, y + 3, x - 7, y + 3, x + 1, y - r, x - 1, y - r]) + pg(g, [x + 9, y + 3, x + 7, y + 3, x - 1, y - r, x + 1, y - r]));
      add(g, '#B9B4AE', el(g, x, y - r, r * 0.45, r)); add(g, 'sh', el(g, x + r * 0.12, y - r, r * 0.3, r * 0.9)); add(g, 'k', el(g, x, y - r, r * 0.12, r * 0.22));
      mv(g, 'spray', x + 4, y - 3, function () { add(g, YELLOW, el(g, x + 7, y - 4, 1.6, 1.6) + el(g, x + 11, y - 7, 1.3, 1.3) + el(g, x + 9, y - 1, 1.2, 1.2)); });
      mv(g, 'wheel', x, y - r, function () { ln(g, [x, y - r, x + 6, y - r - 2, x + 6, y - r + 4]); }, { a: 1080, skew: [0.62, 0, 0, 1] }); // its crank
    }
    if (T > 1) shelter(g, x, y - 2, 14, 10, 2 * r + 5, R, wheel, 'g'); else wheel(g); // the mill is a roof over the stone, open on every side
    if (T > 2) { g.q = 1; sword(g, x - 22, y + 12, 0.9); sword(g, x - 27, y + 9, 0.7); g.q = 0; } // blades wait their turn
  }));
  def('morph', 'casting foundry', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    if (T > 1) { var r = T > 2 ? 10 : 8, h = T > 2 ? 24 : 18; cyl(g, -8, -6, r, r * 0.7, h, PAPER); add(g, 'k', el(g, -8, -6 - h, r * 0.7, r * 0.7 * K)); smoke(g, -6, -6 - h - 8); var gl = pg(g, [-11, -6 + r * K, -5, -6 + r * K, -5, -6 + r * K - 7, -11, -6 + r * K - 7]); add(g, '#FF6A1A', gl); g.lit += gl; }
    // a crucible pours into moulds shaped like a star, a heart and a disc
    g.q = 2; ln(g, [0, 12, 8, -12, 16, 12]); ln(g, [8, -12, 8, 0]); g.q = 0; // on a chain from an A-frame
    var pour = P(g, ['M', 12, 1, 'Q', 16, 2, 15, 12, 'L', 13, 12, 'Q', 14, 4, 11, 3, 'z']); mv(g, 'pour', 8, 0, function () { add(g, MUTED, pg(g, [4, 0, 12, 0, 11, 6, 5, 6])); }, { a: 14 }); mv(g, 'gush', 13, 1, function () { add(g, '#FF6A1A', pour); }); if (lit) g.lit += pour;
    var y = 16; add(g, DIRT, pg(g, [-6, y, 12, y + 18 * K * 0.5, 26, y, 8, y - 18 * K * 0.5]));
    star(g, '#FF6A1A', 9, y - 1, 3.2, 1.4, 5); heart(g, 17, y + 2, 0.28, '#FF6A1A'); disc(g, '#FF6A1A', 1, y + 1, 2); if (lit) g.ops.slice(-3).forEach(function (o) { g.lit += o.d; });
    if (T > 3) cab(g, 18, -14, 8, 7, 12, R, lit, 'g');
  }));
  function scope(g, x, y, L, a, f) { f = f || 1; var dx = Math.cos(a) * L * f, dy = -Math.sin(a) * L; add(g, BLUE, pg(g, [x - 1.5 * f, y + 2.2, x + dx + 2 * f, y + dy + 4.5, x + dx - 2 * f, y + dy - 4.5, x - 2.5 * f, y - 2])); add(g, YELLOW, el(g, x + dx, y + dy, 3, 5)); }
  def('vid', 'spyglass hut', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    if (T === 1) { ln(g, [-4, 14, 0, 0]); ln(g, [4, 14, 0, 0]); ln(g, [0, 16, 0, 0]); scope(g, 6, 2, 20, 0.5, -1); return; }
    var h = T > 2 ? 22 : 14; box(g, 0, 0, 12, 12, h, PAPER); var b = [0, 0, 12, 12]; door(g, b); wr(g, b, 0.5, h * 0.4, 6, 7, lit); top(g, 0, 0, 13, 13, h, DIRT);
    teeth(g, 0, 0, 13, 13, h, PAPER);
    if (T > 3) pflag(g, 23, -h - 4, 16, RED); ln(g, [-6, -h, -2, -h - 10, 2, -h + 1]); scope(g, 6, -h - 7, T > 2 ? 30 : 24, 0.45, -1); // it looks west, out over the bay
  }));
  def('phanein', 'beacon fire', grow([0.74, 0.8, 0.94, 1.04], function (g, T, R, lit) {
    var h = [0, 22, 34, 40][T - 1], gl;
    if (T === 1) { add(g, '#B9B4AE', el(g, 0, 10, 12, 5)); flame(g, 0, 8, 1.3); g.lit += el(g, 0, 0, 6, 8); return; }
    box(g, 0, 4, 9, 9, h, '#CFCAC2'); top(g, 0, 4, 9, 9, h, '#E6E1D8'); var c = cor(0, 4, 9, 9), d = '', i; for (i = 1; i < 4; i++) d += pl(g, [c.Lx, c.Ly - h * i / 4, c.Fx, c.Fy - h * i / 4, c.Rx, c.Ry - h * i / 4]); add(g, 'ln', d);
    wl(g, [0, 4, 9, 9], 0.6, 0, 6, 9);
    var z = 4 - h; add(g, 'k', pg(g, [-11, z - 1, 11, z - 1, 8, z - 7, -8, z - 7])); flame(g, 0, z - 7, 1.5); flame(g, -5, z - 6, 0.8); flame(g, 5, z - 6, 0.8);
    gl = el(g, 0, z - 16, 9, 10); g.lit += gl;
  }));
  def('krypt', "smugglers' cave", grow([0.62, 0.78, 0.94, 1], function (g, T, R, lit) {
    add(g, '#8E8A9A', P(g, ['M', -28, 18, 'Q', -30, -14, -6, -22, 'Q', 18, -28, 28, -4, 'Q', 32, 12, 24, 22, 'z'])); add(g, 'sh', P(g, ['M', 6, -24, 'Q', 22, -24, 28, -4, 'Q', 32, 12, 24, 22, 'L', 12, 22, 'z']));
    add(g, 'k', P(g, ['M', -10, 20, 'Q', -12, 0, 0, -2, 'Q', 12, 0, 10, 20, 'z']));
    if (T > 1) { var l = el(g, 6, 8, 2, 2.6); add(g, YELLOW, l); g.lit += l; }
    barrel(g, -16, 22, 0.7); if (T > 2) { barrel(g, 18, 24, 0.6); box(g, -24, 12, 4, 4, 6, DIRT); top(g, -24, 12, 4, 4, 6, DIRT); }
    if (T > 3) pflag(g, -2, -22, 14, INK);
  }, -7));
  def('ambul', 'stone stairway', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    var n = [3, 5, 6, 7][T - 1], i, st = 4, x0 = -14, y0 = 14;
    var kx = x0 + (n - 1) * 6 + 9, ky = y0 - ((n - 1) * 6 + 9) * K, kz = n * st, kc = cor(kx, ky, 12, 9), jg = [];
    for (i = 6; i >= 0; i--) { var jx = kc.Lx + (kc.Rx - kc.Lx) * i / 6, jy = kc.Ly + (kc.Ry - kc.Ly) * i / 6 - kz - (i % 2 ? 3 : 0) - (i > 2 && i < 5 ? 4 : 0); jg.push(jx, jy); }
    g.q = 1; add(g, '#8E8A9A', pg(g, [kc.Lx, kc.Ly, kc.Fx, kc.Fy, kc.Rx, kc.Ry].concat(jg))); add(g, 'sh', pg(g, [kc.Fx, kc.Fy, kc.Rx, kc.Ry, kc.Rx, kc.Ry - kz, kc.Fx + 4, kc.Fy - kz + 2])); g.q = 0; // the crag the stair climbs onto
    for (i = n - 1; i >= 0; i--) { var x = x0 + i * 6, y = y0 - i * 6 * K, z = i * st; box(g, x, y, 12, 3, z + st, '#CFCAC2'); top(g, x, y, 12, 3, z + st, '#E6E1D8'); }
    var tx = x0 + (n - 1) * 6, ty = y0 - (n - 1) * 6 * K, tz = n * st, c = cor(tx, ty, 12, 3);
    if (T > 2) { box(g, c.Lx + 3, c.Ly - tz, 2, 2, 18, PAPER); box(g, c.Fx - 1, c.Fy - tz - 2, 2, 2, 18, PAPER); add(g, PAPER, pg(g, [c.Lx, c.Ly - tz - 18, c.Fx + 2, c.Fy - tz - 20, c.Fx + 2, c.Fy - tz - 24, c.Lx, c.Ly - tz - 22])); }
    if (T > 3) { pflag(g, c.Lx - 2, c.Ly - tz, 30, R); pflag(g, c.Fx + 2, c.Fy - tz, 30, R); }
    if (T > 2) { if (g.w < 4) lantern(g, (c.Lx + c.Fx) / 2 + 1, (c.Ly + c.Fy) / 2 - tz - 20, lit); } // hung from the gate's lintel
    else { var fc = cor(x0, y0, 12, 3); g.q = 1; ln(g, [fc.Lx - 8, fc.Ly + 2, fc.Lx - 8, fc.Ly - 14, fc.Lx - 4, fc.Ly - 14]); g.q = 0; lantern(g, fc.Lx - 4, fc.Ly - 14, lit); } // a lamp at the stair's foot
    g.q = 2; if (T < 3) person(g, BLUE); g.q = 0;
  }));
  function yurt(g, x, y, r, h, R, lit) { cyl(g, x, y, r, r, h, PAPER); add(g, 'ln', ring(g, x, y - h * 0.5, r)); cone(g, x, y, r + 1.5, h, r * 0.95, R); var d = pg(g, [x - 2.5, y + r * K, x + 2.5, y + r * K, x + 2.5, y + r * K - h * 0.75, x - 2.5, y + r * K - h * 0.75]); add(g, 'k', d); if (lit) g.lit += d; disc(g, PAPER, x, y - h - r * 0.95, 1.6); }
  def('errvag', "nomad's yurt", grow([0.74, 0.82, 0.94, 1], function (g, T, R, lit) {
    yurt(g, -4, -2, T > 1 ? 15 : 12, T > 1 ? 11 : 9, R, lit);
    var up = T > 3 ? 6 : 0; if (T > 2) yurt(g, 20 - up / 3, 14 - up, 8, 7, R, lit); // up: on the slab, all of it keeps inside its edge
    if (T > 1) { ln(g, [-24, 16 - up, -24, 4 - up]); ln(g, [-14, 21 - up, -14, 9 - up]); add(g, 'ln', P(g, ['M', -24, 6 - up, 'Q', -19, 10 - up, -14, 11 - up])); smoke(g, -2, -2 - 11 - 15 * 0.95 - 8); }
    if (T > 2) { var px = -3, py = 26 - up; g.q = 1; add(g, 'ln', pl(g, [px - 4, py - 4, px - 5, py]) + pl(g, [px - 1.5, py - 4, px - 2, py]) + pl(g, [px + 2, py - 4, px + 2.5, py]) + pl(g, [px + 4.5, py - 4, px + 5.5, py])); // a pony tied at the rail
      mv(g, 'bob', 0, 0, function () { add(g, DIRT, el(g, px, py - 6, 6.5, 3.2) + pg(g, [px - 4, py - 7, px - 7, py - 13, px - 11, py - 12.5, px - 10.5, py - 10, px - 7.5, py - 9.5, px - 5, py - 4])); add(g, 'ln', pl(g, [px + 6, py - 7, px + 8.5, py - 2]) + P(g, ['M', px - 10, py - 11, 'Q', px - 13, py - 13, -14, 12 - up])); }, { far: [0, -3] }); g.q = 0; }
    if (T > 3) pflag(g, 18, 8 - 7 - 8, 12, YELLOW); // on the small yurt, clear of the smoke
  }));
  def('sequi', 'cog railway', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    var zt = [6, 10, 16, 16][T - 1], d = '', r = '', i, n = 9, wu = 5, wv = 5 * K; // the track climbs along v, on trestles where it leaves the ground
    function at(t, z) { return [-28 + 56 * t, 28 * K - 56 * K * t - zt * t - (z || 0)]; }
    if (T > 1) { var sb = [-16, -10, 8, 7]; box(g, -16, -10, 8, 7, 11, PAPER); door(g, sb, 0.5); wl(g, sb, 0.25, 3, 4, 5, lit); wr(g, sb, 0.3, 3, 4, 6, lit); hip(g, -16, -10, 8, 7, 11, 7, R, 2);
      if (T > 2) { var sc = cor(-16, -10, 8, 7); gear(g, sc.Fx + 10, sc.Fy - 10 * K - 6, 3.6); } } // the winding wheel in the station wall
    g.q = 1; for (i = 2; i <= 5; i++) { var q = at(i / 5); d += pl(g, [q[0] + wu * 0.6, q[1] + wv * 0.6, q[0] + wu * 0.6, q[1] + wv * 0.6 + zt * i / 5]) + pl(g, [q[0] - wu * 0.6, q[1] - wv * 0.6, q[0] - wu * 0.6, q[1] - wv * 0.6 + zt * i / 5]); }
    add(g, 'ln', d); d = '';
    var a0 = at(0), a1 = at(1); add(g, DIRT, pg(g, [a0[0] - wu, a0[1] - wv, a1[0] - wu, a1[1] - wv, a1[0] + wu, a1[1] + wv, a0[0] + wu, a0[1] + wv]));
    for (i = 1; i < n; i++) { var p = at(i / n), p2 = at((i + 0.45) / n); d += pl(g, [p[0] - wu, p[1] - wv, p[0] + wu, p[1] + wv]); r += pl(g, [p[0], p[1], p2[0], p2[1]]); } add(g, 'ln', d); add(g, 'k', ''); add(g, 'ln', r); g.q = 0; // ties, and the rack down the middle
    if (T > 3) { var tp = at(1); box(g, tp[0] + 4, tp[1] + 2, 6, 5, 3, '#CFCAC2'); top(g, tp[0] + 4, tp[1] + 2, 6, 5, 3, '#E6E1D8'); pflag(g, tp[0] + 8, tp[1] - 1, 18, R); } // the top platform
    var t = T > 1 ? 0.62 : 0.45, A = at(t - 0.11, -1), B = at(t + 0.11, -1);
    mv(g, 'drift', 0, 0, function () { add(g, RED, pg(g, [A[0], A[1], B[0], B[1], B[0], B[1] - 15, A[0], A[1] - 15])); add(g, 'k', pg(g, [A[0] + 3, A[1] - 6, B[0] - 3, B[1] - 6, B[0] - 3, B[1] - 12, A[0] + 3, A[1] - 12]));
    gear(g, A[0] + 3, A[1] - 1, 3.6); gear(g, B[0] - 3, B[1] - 1, 3.6); }, { far: [6.7, -(56 * K + zt) * 0.12] }); // it climbs on cogs
  }));
  def('mors', 'bog barrow', grow([0.62, 0.78, 0.94, 1], function (g, T, R, lit) {
    add(g, TREE, P(g, ['M', -28, 14, 'Q', -20, -16, 4, -18, 'Q', 26, -16, 30, 14, 'Q', 0, 24, -28, 14, 'z']));
    add(g, 'ln', P(g, ['M', -18, 0, 'Q', -15, -3, -12, 0]) + P(g, ['M', 10, -8, 'Q', 13, -11, 16, -8]));
    add(g, '#B9B4AE', pg(g, [-9, 19, -9, 4, 9, 4, 9, 19])); add(g, 'k', pg(g, [-5, 19, -5, 8, 5, 8, 5, 19]));
    if (T > 1) { add(g, '#B9B4AE', pg(g, [-11, 4, 11, 4, 11, 1, -11, 1])); }
    if (T > 2) { add(g, '#B9B4AE', pg(g, [22, 20, 22, 6, 26, 4, 27, 20]) + pg(g, [-26, 20, -26, 8, -22, 6, -21, 20])); }
    var l = el(g, 0, 13, 1.8, 2.4); mv(g, 'hoist', 0, 0, function () { add(g, '#F4FF9E', l); }, { far: [5, -12] }); g.lit += l; // a will-o'-the-wisp in the doorway
  }, -8));
  def('poly', 'tenement block', grow([0.74, 0.78, 0.92, 1], function (g, T, R, lit) {
    var fl = [2, 3, 4, 4][T - 1], h = 8 + fl * 11, a = T > 3 ? 17 : 13, b = [-2, -2, a, 11]; // wider, not taller, so the courthouse behind still shows
    box(g, -2, -2, a, 11, h, PAPER); door(g, b, 0.5); rows(g, b, 12, Math.max(1, fl - 1), lit); top(g, -2, -2, a + 1, 12, h, R);
    if (T > 2) { var b2 = [20, 14, 7, 6], h2 = h - 18; box(g, 20, 14, 7, 6, h2, '#F2D3A0'); wl(g, b2, 0.5, 6, 4, 6, lit); wl(g, b2, 0.5, 18, 4, 6, lit); top(g, 20, 14, 8, 7, h2, R); }
    washline(g, -20, 18, -6, 26, 12, [RED, BLUE, YELLOW]);
  }));
  def('fid', 'oath stone', grow([0.9, 1, 1.15, 1.3], function (g, T, R, lit) {
    var h = [16, 22, 26, 30][T - 1];
    add(g, '#B9B4AE', P(g, ['M', -8, 10, 'L', -9, 10 - h, 'Q', 0, 4 - h - 6, 9, 10 - h, 'L', 8, 10, 'z'])); add(g, 'sh', P(g, ['M', 2, 10, 'L', 3, 4 - h, 'Q', 6, 6 - h, 9, 10 - h, 'L', 8, 10, 'z']));
    var hy = 12 - h * 0.7, ho = el(g, 0, hy, 2.6, 3.2); add(g, 'p', ho); g.lit += ho; // the hole lovers swore through, a candle behind it
    if (T > 1) { var o = g.q; g.q = 2; mv(g, 'wave', 2, hy, function () { fine(add)(g, RED, pg(g, [1, hy, 4.5, hy + 9, 1, hy + 8, -1.5, hy + 10, -1.6, hy + 1])); fine(add)(g, RED, pg(g, [1, hy - 1, 9, hy + 4, 6.5, hy + 5, 6.5, hy + 8, 0, hy + 2])); }); g.q = o; } // and a ribbon tied through it
    if (T > 2) { at(g, -20, 12, 0.5, function (g) { add(g, '#B9B4AE', pg(g, [-6, 10, -7, -14, 0, -20, 7, -14, 6, 10])); }); at(g, 20, 13, 0.5, function (g) { add(g, '#B9B4AE', pg(g, [-6, 10, -7, -14, 0, -20, 7, -14, 6, 10])); }); }
    if (T > 3) heart(g, 0, 12 - h - 6, 0.35, RED);
  }));
  def('bible', 'abbey', grow([0.74, 0.78, 0.92, 1], function (g, T, R, lit) {
    var au = T > 1 ? 15 : 10, av = 8, h = T > 1 ? 15 : 11, b = [-2, 2, au, av], c = cor(-2, 2, au, av), i;
    if (T > 2) { var c2 = cor(-24.5, 4.7, 9, 5); box(g, -24.5, 4.7, 9, 5, 5, PAPER); for (i = 0; i < 4; i++) archL(g, c2, 2 + i * 4, 4.6 + i * 4, 3.2); top(g, -24.5, 4.7, 9, 5, 5, R); top(g, -24.5, 4.7, 6, 2.6, 5, TREE); } // a cloister round its garth
    box(g, -2, 2, au, av, h, PAPER); for (i = 0; i < (T > 1 ? 3 : 2); i++) archL(g, c, 4 + i * 8, 8 + i * 8, h * 0.6); wr(g, b, 0.5, h * 0.4, 3, 5, lit);
    gable(g, -2, 2, au, av, h, 10, R, PAPER, 2);
    if (T === 1) at(g, -2 + au, 2 + K * au - h - 9, 1, function (g) { box(g, 0, 0, 2, 2, 5, PAPER); add(g, 'k', pg(g, [-2.6, -0.4, -1, 0.5, -1, -3, -2.6, -3.9])); top(g, 0, 0, 2.6, 2.6, 5, R); cross(g, 0, -7); }); // a bell-cote on the gable
    else at(g, -2, 2 - h - 3, 1, function (g) { var tb = [0, 0, 6, 6]; box(g, 0, 0, 6, 6, 13, PAPER); wl(g, tb, 0.5, 6, 3, 5, lit); wr(g, tb, 0.5, 6, 3, 5, lit); hip(g, 0, 0, 6, 6, 13, 5, R, 1); cross(g, 0, -18); }); // a squat crossing tower, not a second chapel spire
  }));
  function tent(g, x, y, s, col) { add(g, col, pg(g, [x - 12 * s, y, x, y - 18 * s, x + 12 * s, y])); add(g, 'sh', pg(g, [x, y - 18 * s, x + 12 * s, y, x + 3 * s, y])); add(g, 'k', pg(g, [x - 3 * s, y, x, y - 7 * s, x + 3 * s, y])); }
  def('pugn', 'siege camp', grow([0.74, 0.82, 0.94, 1], function (g, T, R, lit) {
    tent(g, -6, 6, 1.3, PAPER);
    if (T > 1) { tent(g, 16, 16, 0.9, RED); pflag(g, -6, -18, 12, R); }
    if (T > 2) { var d = '', i; for (i = 0; i < 9; i++) d += pg(g, [-28 + i * 4, 22 + i * 2, -28 + i * 4, 14 + i * 2, -26 + i * 4, 11 + i * 2, -24 + i * 4, 14 + i * 2, -24 + i * 4, 22 + i * 2]); add(g, DIRT, d); }
    if (T > 3) { // a siege tower facing the broken tower, its ramp ready to drop
      box(g, 20, -12, 6, 6, 30, DIRT); teeth(g, 20, -12, 6, 6, 30, DIRT); var c = cor(20, -12, 6, 6), e = '', k;
      function rf(t, z) { return [c.Fx + (c.Rx - c.Fx) * t, c.Fy + (c.Ry - c.Fy) * t - z]; }
      e += pl(g, rf(0.35, 0).concat(rf(0.35, 27))) + pl(g, rf(0.65, 0).concat(rf(0.65, 27))); for (k = 1; k < 7; k++) e += pl(g, rf(0.35, k * 4).concat(rf(0.65, k * 4))); add(g, 'ln', e);
      add(g, DIRT, pg(g, [c.Lx, c.Ly - 26, c.Fx, c.Fy - 26, c.Fx - 6, c.Fy - 34, c.Lx - 6, c.Ly - 34]));
      disc(g, INK, c.Lx + 3, c.Ly + 3 * K - 1, 2.6); disc(g, INK, c.Fx - 3, c.Fy - 3 * K - 1, 2.6);
    }
    flame(g, 4, 23, 0.8); g.lit += el(g, 4, 16, 4, 6);
  }));
  def('caed', 'hewn stockade', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    axe(g, 18, 18); at(g, -24, 18, T > 1 ? 1 : 1.5, function (g) { logs(g, 0, 0, T > 1 ? 6 : 3); });
    if (T < 3) { add(g, DIRT, pg(g, [-4, 24, -2, 24, -2, 5, -4, 4])); ln(g, [-3, 4.5, 1, 4]); lantern(g, 1, 4, lit); } // a crooked post a crack can sit on
    if (T === 1) return;
    if (T > 2) cab(g, 2, -6, 9, 8, 14, R, lit, 'g');
    var d = '', i, n = T > 2 ? 8 : 6;
    function stake(x, y) { return pg(g, [x, y + 14, x, y, x + 2, y - 4, x + 4, y, x + 4, y + 14]); }
    for (i = 0; i < n; i++) d += stake(-22 + i * 4, -6 - i * 2);
    if (T > 2) for (i = 1; i < n; i++) d += stake(-22 + (n - 1 + i) * 4, -6 - (n - 1) * 2 + i * 2);
    add(g, DIRT, d);
    if (T > 3) { box(g, -26, 2, 5, 5, 26, DIRT); top(g, -26, 2, 6, 6, 26, R); wl(g, [-26, 2, 5, 5], 0.5, 19, 3, 5, lit); }
  }));
  def('farflung', 'caravanserai', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    if (T === 1) { tent(g, -2, 8, 1.1, '#E9C98B'); if (lit) g.lit += pg(g, [-5.3, 8, -2, 0.3, 1.3, 8]); camel(g, 18, 18); return; } // a lamp in the tent door
    var a = T > 2 ? 18 : 14, h = 10, c = cor(0, 0, a, a), i;
    box(g, 0, 0, a, a, h, '#F2D3A0'); for (i = 0; i < 3; i++) { var ad = archL(g, c, 4 + i * (a * 2 - 8) / 3, 4 + i * (a * 2 - 8) / 3 + 6, 5, 'k'); if (lit && i === 1) g.lit += ad; } // the gateway glows
    top(g, 0, 0, a, a, h, '#E9C98B'); add(g, '#F2D3A0', el(g, 0, -h, a * 0.6, a * 0.6 * K));
    if (T > 2) { dome(g, 0, 0, 8, h + 4, YELLOW); }
    if (T > 3) minaret(g, c.Rx - 2, c.Ry, 34);
    camel(g, 24, 22);
  }));
  function camel(g, x, y) {
    add(g, 'ln', pl(g, [x - 6, y - 7, x - 7, y]) + pl(g, [x - 2, y - 7, x - 2, y + 1]) + pl(g, [x + 3, y - 7, x + 3, y + 1]) + pl(g, [x + 6, y - 7, x + 7, y]));
    add(g, DIRT, el(g, x, y - 9, 8, 4) + el(g, x - 1, y - 13, 4, 4) + pg(g, [x + 6, y - 10, x + 10, y - 19, x + 13, y - 18, x + 9, y - 8]) + el(g, x + 13, y - 19, 3.2, 2));
  }
  def('oeland', 'turf-roof hut', grow([0.74, 0.84, 0.96, 1], function (g, T, R, lit) {
    var au = T > 1 ? 13 : 10, av = 9, h = 8;
    box(g, 0, 0, au, av, h, PAPER); door(g, [0, 0, au, av], 0.7); wr(g, [0, 0, au, av], 0.5, 2, T > 1 ? 5 : 4, T > 1 ? 5 : 4, lit);
    gable(g, 0, 0, au, av, h, 14, TREE, PAPER, 3); mv(g, 'bob', 0, 0, function () { add(g, YELLOW, el(g, -4, -h - 6, 1.6, 1.6) + el(g, 4, -h - 9, 1.6, 1.6)); }, { far: [0, -3] });
    if (T > 2) { box(g, 20, 16, 7, 6, 6, PAPER); gable(g, 20, 16, 7, 6, 6, 9, TREE, PAPER, 2); if (lit) g.lit = rq(g, cor(20, 16, 7, 6), 4, 8, 1.5, 5); } // it hides the first window
    if (T > 3) { chimney(g, -6, -4, h + 10, 10); smoke(g, -6, -4 - h - 26); }
  }));
  def('norse', 'upturned longship', grow([0.74, 0.8, 0.94, 1], function (g, T, R, lit) {
    var L = [14, 18, 22, 24][T - 1], h = T > 1 ? 7 : 0;
    var E = L + 3, ey = E * K, rise = 2 * L, y = 2 - h; // the hull lies along the hall: bow and stern at the ends, its gunwale out over the walls
    if (h) { box(g, 0, 2, L * 0.66, 7, h + 2, '#CFCAC2'); wl(g, [0, 2, L * 0.66, 7], 0.5, 0, 6, 7, lit); }
    function plank(t) { return ['M', -E, y - ey, 'Q', -19 * (1 - t), y + 19 * K * (1 - t) - rise * t, E, y + ey]; } // from the gunwale (0) up to the keel (1)
    add(g, DIRT, P(g, plank(0).concat(['Q', 0, y - rise, -E, y - ey, 'z']))); kind(g, 'r');
    add(g, 'ln', P(g, plank(0.3)) + P(g, plank(0.6)));
    if (!h) { var dw = pg(g, [-12.5, y + 4, -7, y + 7, -7, y - 1, -12.5, y - 4]); add(g, 'k', dw); if (lit) g.lit += dw; } // a doorway under the hull
    if (T > 2) { mv(g, 'swing', E, y + ey, function () { add(g, YELLOW, P(g, ['M', E - 2, y + ey, 'Q', E + 6, y + ey - 10, E + 2, y + ey - 20, 'L', E + 6, y + ey - 22, 'Q', E + 10, y + ey - 10, E + 2, y + ey + 2, 'z'])); }, { a: 13 }); }
    if (T > 3) { var cs = cor(0, 2, L * 0.66, 7); [[0.16, RED], [0.84, YELLOW]].forEach(function (q) { var dd = q[0] * 2 * L * 0.66; add(g, q[1], el(g, cs.Lx + dd, cs.Ly + dd * K - h * 0.5, 2.6, 3)); }); } // shields hung on the wall
  }));
  def('bestiary', 'beast den', grow([0.62, 0.78, 0.94, 1], function (g, T, R, lit) {
    add(g, '#9B7A5A', P(g, ['M', -26, 18, 'Q', -26, -10, -4, -16, 'Q', 20, -20, 26, 2, 'Q', 30, 14, 22, 20, 'z'])); add(g, 'sh', P(g, ['M', 4, -17, 'Q', 22, -18, 26, 2, 'Q', 30, 14, 22, 20, 'L', 10, 20, 'z']));
    add(g, 'k', P(g, ['M', -12, 20, 'Q', -12, 2, -2, 0, 'Q', 8, 2, 8, 20, 'z']));
    var e = el(g, -5, 10, 1.4, 1) + el(g, 1, 10, 1.4, 1); mv(g, 'blink', 0, 0, function () { add(g, YELLOW, e); }); if (lit) g.lit += e;
    function guard(x, y) { var c = cor(x, y, 3.5, 3.5), o = g.q; g.q = 1; add(g, '#B9B4AE', pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, c.Fx, c.Fy - 7, c.Lx, c.Ly - 7]) + pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, c.Rx, c.Ry - 7, c.Fx, c.Fy - 7])); add(g, '#B9B4AE', pg(g, [c.Lx, c.Ly - 7, c.Fx, c.Fy - 7, c.Rx, c.Ry - 7, c.Bx, c.By - 7])); g.q = o; lion(g, x, y - 9, 1.15); } // a stone lion guarding the den: plain shapes, so it gives the sign no wall
    if (T > 1) guard(18, 20);
    if (T > 2 && g.w !== 4) { g.q = 1; add(g, TREE, el(g, -22, -6, 7, 6) + el(g, 20, -14, 6, 5)); g.q = 0; }
    if (T > 3) at(g, -24, 22, 0.8, function () { guard(0, 0); });
  }, -9));
  Object.assign(KIT, { def: def, mv: mv, moving: moving, lift: lift, at: at, plinth: plinth, P: P, dome: dome, disc: disc, ring: ring, band: band, half: half, door: door, cab: cab, lq: lq, rq: rq, archL: archL, teeth: teeth, cwin: cwin, star: star, tr: tr, smoke: smoke, crowd: crowd, flame: flame, brazier: brazier, lantern: lantern, pflag: pflag, sp: sp, balloon: balloon, scroll: scroll, logs: logs, axe: axe, catapult: catapult, stones: stones, shelter: shelter, ravine: ravine, lion: lion, sheep: sheep, shroom: shroom, mirror: mirror, gear: gear, flask: flask, horn: horn, qmark: qmark, scales: scales, stork: stork, cross: cross, spire: spire, bootP: bootP, ruin: ruin, washline: washline, tub: tub, stall: stall, bust: bust, sword: sword, gazebo: gazebo, block: block, heart: heart, doves: doves, crown: crown, face: face, temple: temple, cloud: cloud, amphora: amphora, owl: owl, books: books, figure: figure, bolt: bolt, ballista: ballista, butt: butt, badge: badge, knife: knife, bubble: bubble, barrel: barrel, dlamp: dlamp, tophat: tophat, parasol: parasol, awning: awning, booth: booth, easel: easel, palette: palette, cake: cake, starfort: starfort, cannon: cannon, swan: swan, eiffel: eiffel, cuckoo: cuckoo, turret: turret, arrows: arrows, stone: stone, scarecrow: scarecrow, crows: crows, canalhouse: canalhouse, bagel: bagel, cart: cart, orrery: orrery, statueOn: statueOn, bookroof: bookroof, globe: globe, onion: onion, minaret: minaret, cactus: cactus, grow: grow, anchorS: anchorS, fish: fish, anvil: anvil, nail: nail, scope: scope, yurt: yurt, tent: tent, camel: camel });
})();
