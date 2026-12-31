// Each mastered word is a building level (20 levels); a mastered area shows its secret.
var W = 865, H = 1100, CX = 355, CY = 630, DX = 62, DY = 34, K = DY / DX, Z = 0.92;
var INK = '#17153B', PAPER = '#FFF9E8', YELLOW = '#FFC72C', BLUE = '#2A3FDB', RED = '#C2361B', MUTED = '#4A4770';
var GRASS = '#8BCB5E', TREE = '#3D9A50', DIRT = '#E3C084', WATER = '#5DB8EA';
function n1(v) { return Math.round(v * 10) / 10; }
function gp(u, v) { return [CX + (u - v) * DX, CY + (u + v) * DY]; }
function hash(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
function CI(cx, cy, r) { return 'M' + n1(cx - r) + ' ' + n1(cy) + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0z'; }

// fills from separate calls stay separate paths: in one path a part's outline shows through whatever stands in front of it
var THIN = { sh: 1, ln: 1, lb: 1, k: 1, p: 1 };
// pen: local building units -> map pixels
// a part's q says what damage does to it: 0 the building itself, 1 scenery that stays as it is, 2 trimmings that fall with the building but never crack
function pen(ox, oy, s, out) { return { ox: ox, oy: oy, s: s * Z, ops: out || [], n0: out ? out.length : 0, lit: '', q: 0, w: 0 }; }
function add(g, st, d) { var l = g.ops[g.ops.length - 1]; if (l && l.st === st && l.q === g.q && l.m === g.m && l.t === g.t && g.ops.length > g.n0 && THIN[st]) l.d += d; else { l = { st: st, d: d, q: g.q }; if (g.m) l.m = g.m; if (g.t) l.t = g.t; g.ops.push(l); } }
// what moves when its building is tapped: the shapes fn draws, and how (k: a .m-* rule in app.css; x, y: its pivot; a, b: degrees, or a distance in local units with far). A damaged building's parts stay put
function mv(g, k, x, y, fn, o) {
  if (g.m || g.w) return fn(g);
  var m = g.m = { k: k, x: X(g, x), y: Y(g, y) }; o = o || {};
  if (o.a != null) m.a = o.a; if (o.far) m.far = [n1(o.far[0] * g.s), n1(o.far[1] * g.s)]; if (o.skew) m.skew = o.skew; if (o.orbit) m.orbit = o.orbit.map(function (n) { return n1(n * g.s); }); // orbit: where on its ring a thing starts, from the middle: x, y, then the ring's half width times y / half height and half height times x / half width
  // skew: the plane a turning wheel is drawn in, as a matrix a, b, c, d
  if (o.shot) { var h = o.shot; m.shot = { x: X(g, h[0]), y: Y(g, h[1]), dx: n1(h[2] * g.s), dy: n1(h[3] * g.s), up: n1(h[4] * g.s), r: n1(h[5] * g.s) }; } // something thrown: from, how far, how high, how big
  fn(g); g.m = undefined;
}
function moving(k, fn, a, far, dy) { return function (g, x, y) { var r = arguments; mv(g, k, +x || 0, (+y || 0) + (dy || 0), function () { fn.apply(null, r); }, { a: a, far: far }); }; }
function tagged(q, fn) { return function (g) { var o = g.q; g.q = o || q; fn.apply(null, arguments); g.q = o; }; }
function fine(fn) { return function (g) { var o = g.t; g.t = 1; fn.apply(null, arguments); g.t = o; }; } // small things take a thin line: at full weight their outlines close up into a black lump
function kind(g, k) { g.ops[g.ops.length - 1].k = k; } // 'w' a wall, 'r' a pitched roof, 't' a flat top: where cracks and holes go
function X(g, x) { return n1(g.ox + x * g.s); }
function Y(g, y) { return n1(g.oy + y * g.s); }
function pl(g, a) { var s = 'M' + X(g, a[0]) + ' ' + Y(g, a[1]); for (var i = 2; i < a.length; i += 2) s += 'L' + X(g, a[i]) + ' ' + Y(g, a[i + 1]); return s; }
function pg(g, a) { return pl(g, a) + 'z'; }
function el(g, cx, cy, rx, ry) { rx = n1(rx * g.s); ry = n1(ry * g.s); return 'M' + n1(g.ox + cx * g.s - rx) + ' ' + Y(g, cy) + 'a' + rx + ' ' + ry + ' 0 1 0 ' + n1(2 * rx) + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + n1(-2 * rx) + ' 0z'; }
function ln(g, a) { add(g, 'ln', pl(g, a)); }
// footprint corners of a box: half-sizes au (along the left wall) and av (along the right wall)
function cor(cx, cy, au, av) { return { Lx: cx - au - av, Ly: cy + K * (av - au), Fx: cx + au - av, Fy: cy + K * (au + av), Rx: cx + au + av, Ry: cy + K * (au - av), Bx: cx - au + av, By: cy - K * (au + av) }; }
function box(g, cx, cy, au, av, h, col) {
  (g.boxes || (g.boxes = [])).push([cx, cy, au, av, h, g.ox, g.oy, g.s, col]);
  var c = cor(cx, cy, au, av), r = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, c.Rx, c.Ry - h, c.Fx, c.Fy - h]);
  add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, c.Fx, c.Fy - h, c.Lx, c.Ly - h]) + r); kind(g, 'w'); add(g, 'sh', r);
}
function top(g, cx, cy, au, av, h, col) { var c = cor(cx, cy - h, au, av), q = g.q; if (!h) g.q = 1; add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, c.Rx, c.Ry, c.Bx, c.By])); kind(g, 't'); g.q = q; }
function hip(g, cx, cy, au, av, h, rh, col, o) {
  var c = cor(cx, cy - h, au + o, av + o), ay = cy - h - rh, r = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, cx, ay]);
  add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, cx, ay]) + r); kind(g, 'r'); add(g, 'sh', r);
}
function gable(g, cx, cy, au, av, h, rh, col, wall, o) {
  var c = cor(cx, cy - h, au, av), t = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, cx + au, cy + K * au - h - rh]);
  add(g, wall, t); kind(g, 'w'); add(g, 'sh', t);
  var e = cor(cx, cy - h, au + o, av + o), a2 = au + o;
  if (rh < 2 * K * (av + o) - 3) { var f = pg(g, [cx + a2, cy + K * a2 - h - rh, e.Rx, e.Ry, e.Bx, e.By, cx - a2, cy - K * a2 - h - rh]); add(g, col, f); kind(g, 'r'); add(g, 'sh', f); } // a low roof shows its far slope too
  add(g, col, pg(g, [e.Lx, e.Ly, e.Fx, e.Fy, cx + a2, cy + K * a2 - h - rh, cx - a2, cy - K * a2 - h - rh])); kind(g, 'r');
}
function mansard(g, cx, cy, au, av, h, rh, col, o) {
  var c = cor(cx, cy - h, au + o, av + o), u = cor(cx, cy - h - rh, au * 0.55, av * 0.55), r = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, u.Rx, u.Ry, u.Fx, u.Fy]);
  add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, u.Fx, u.Fy, u.Lx, u.Ly]) + r); kind(g, 'r'); add(g, 'sh', r);
  add(g, col, pg(g, [u.Lx, u.Ly, u.Fx, u.Fy, u.Rx, u.Ry, u.Bx, u.By]));
}
function arcTo(g, r, sweep, x, y) { return 'A' + n1(r * g.s) + ' ' + n1(r * K * g.s) + ' 0 0 ' + sweep + ' ' + X(g, x) + ' ' + Y(g, y); }
function cyl(g, cx, cy, r, r2, h, col) {
  (g.cyls || (g.cyls = [])).push([cx, cy, r, r2, h, g.ox, g.oy, g.s]);
  add(g, col, 'M' + X(g, cx - r) + ' ' + Y(g, cy) + 'L' + X(g, cx - r2) + ' ' + Y(g, cy - h) + arcTo(g, r2, 1, cx + r2, cy - h) + 'L' + X(g, cx + r) + ' ' + Y(g, cy) + arcTo(g, r, 1, cx - r, cy) + 'z'); kind(g, 'w');
  add(g, 'sh', 'M' + X(g, cx + 1) + ' ' + Y(g, cy - h - r2 * K) + 'L' + X(g, cx + r2) + ' ' + Y(g, cy - h) + 'L' + X(g, cx + r) + ' ' + Y(g, cy) + arcTo(g, r, 1, cx + 1, cy + r * K) + 'z');
}
function cone(g, cx, cy, r, h, rh, col) {
  add(g, col, 'M' + X(g, cx - r) + ' ' + Y(g, cy - h) + arcTo(g, r, 0, cx + r, cy - h) + 'L' + X(g, cx) + ' ' + Y(g, cy - h - rh) + 'z'); kind(g, 'r');
  add(g, 'sh', 'M' + X(g, cx + 1) + ' ' + Y(g, cy - h + r * K) + arcTo(g, r, 0, cx + r, cy - h) + 'L' + X(g, cx) + ' ' + Y(g, cy - h - rh) + 'z');
}
// windows and doors sit on the left wall (t = 0..1 along it, z = height of the sill) or the right wall
function wl(g, b, t, z, w, h, lit) {
  var c = cor(b[0], b[1], b[2], b[3]), x = c.Lx + t * 2 * b[2] - w / 2, y = c.Ly + (t * 2 * b[2] - w / 2) * K - z;
  var d = pg(g, [x, y, x + w, y + w * K, x + w, y + w * K - h, x, y - h]); add(g, 'k', d); if (lit) g.lit += d;
  spare(g, d, !z && h >= 9, x - 3, y - h - 3 * K - 2);
  hole(g, x + w / 2, y + w / 2 * K, w, h, K, !z && h >= 9);
}
function wr(g, b, t, z, w, h, lit) {
  var c = cor(b[0], b[1], b[2], b[3]), x = c.Fx + t * 2 * b[3] - w / 2, y = c.Fy - (t * 2 * b[3] - w / 2) * K - z;
  var d = pg(g, [x, y, x + w, y - w * K, x + w, y - w * K - h, x, y - h]); add(g, 'k', d); if (lit) g.lit += d;
  spare(g, d, !z && h >= 9, x + w + 3, y - (w + 3) * K - h - 2);
  hole(g, x + w / 2, y - w / 2 * K, w, h, -K, !z && h >= 9);
}
// a window or door on a wall, in map pixels: the middle of its sill, its size and its wall's slope
function hole(g, x, y, w, h, k, door) { (g.holes || (g.holes = [])).push({ x: g.ox + x * g.s, y: g.oy + y * g.s, w: w * g.s, h: h * g.s, k: k, door: door }); }
// every building has a light for the night: one whose drawing lights nothing glows from its last window, or a lamp by its last door, or a lamp post (drawPlot)
function spare(g, d, door, x, y) { if (!door) g.dim = d; else g.lamp = [pl(g, [x, y, x, y + 4]), pg(g, [x - 2, y + 4, x + 2, y + 4, x + 1.6, y + 9, x - 1.6, y + 9])]; }
// a window on the right wall of the building's biggest box or the front of its biggest tower, drawn where that wall was drawn
function wallWin(g) {
  var o = [g.ox, g.oy, g.s, g.lit], best = null, area = 0;
  (g.boxes || []).forEach(function (b) { if (b[4] >= 8 && b[3] >= 3.5 && b[3] * b[4] * b[7] * b[7] > area) { area = b[3] * b[4] * b[7] * b[7]; best = b; } });
  (g.cyls || []).forEach(function (c) { if (c[4] >= 12 && c[2] >= 5 && c[2] * c[4] * c[7] * c[7] > area) { area = c[2] * c[4] * c[7] * c[7]; best = c; } });
  if (!best) return '';
  g.ox = best[5]; g.oy = best[6]; g.s = best[7]; g.lit = '';
  if (best.length > 8) { var wh = Math.min(7, best[4] * 0.45); wr(g, best.slice(0, 4), 0.5, Math.min(best[4] * 0.45, best[4] - wh - 2), Math.min(5, best[3] * 1.2), wh, true); }
  else { var c = best, z = c[4] * 0.5, rr = c[2] + (c[3] - c[2]) * 0.5, x = c[0] + rr * 0.4, y = c[1] + rr * K * 0.9 - z; var d = pg(g, [x - 2, y, x + 2, y, x + 2, y - 6, x - 2, y - 6]); add(g, 'k', d); g.lit = d; }
  var lit = g.lit; g.ox = o[0]; g.oy = o[1]; g.s = o[2]; g.lit = o[3];
  return lit;
}
function post(g, p) { var o = g.q, x = p[0], y = p[1], d = pg(g, [x - 2.2, y - 17, x + 2.2, y - 17, x + 1.8, y - 22, x - 1.8, y - 22]); g.q = 1; ln(g, [x, y, x, y - 17]); add(g, YELLOW, d); ln(g, [x - 2.6, y - 22, x + 2.6, y - 22]); g.q = o; return d; }
function rows(g, b, z0, n, lit) { for (var i = 0; i < n; i++) { wl(g, b, 0.25, z0 + i * 13, 6, 8, lit); wl(g, b, 0.6, z0 + i * 13, 6, 8, lit); wr(g, b, 0.5, z0 + i * 13, 6, 8, lit); } }
var flag = tagged(1, function (g, x, y, d) { ln(g, [x, y, x, y - 22]); add(g, BLUE, pg(g, [x, y - 22, x + 12 * (d || 1), y - 18.5, x, y - 15])); });
function chimney(g, x, y, z, h) { box(g, x, y - z, 3, 3, h, PAPER); top(g, x, y - z, 3, 3, h, INK); }

var ROOF = [RED, BLUE, YELLOW, TREE, YELLOW];
var SPECIAL = {
  radio: function (g, T, R, lit) { // loqui, to speak
    var hh = 44 + 9 * T, h = 15, mx = 14, my = -h - 5, b = [2, 2, 15, 13], c = cor(2, 2, 15, 13), i, d = '';
    box(g, 2, 2, 15, 13, h, PAPER); wl(g, b, 0.75, 0, 7, 11); wl(g, b, 0.3, 5, 7, 6, lit); wr(g, b, 0.5, 5, 12, 6, lit); // a flat-roofed studio, a wide window on the desk
    add(g, RED, el(g, c.Lx + 22.5, c.Ly + 22.5 * K - 14, 1.8, 1.8)); // on air
    top(g, 2, 2, 15, 13, h, R); for (i = 1; i < 4; i++) d += pl(g, [c.Fx + i * 6.5, c.Fy - i * 6.5 * K - h + 4, c.Fx + i * 6.5, c.Fy - i * 6.5 * K - h + 10]); add(g, 'ln', d); // vents under the eaves
    ln(g, [mx - 9, my + 2, mx, my - hh, mx + 9, my + 8]); ln(g, [mx - 6.5, my - hh * 0.25, mx + 6.5, my - hh * 0.25 + 4, mx - 4, my - hh * 0.5, mx + 4, my - hh * 0.5 + 3, mx - 2, my - hh * 0.75]); // the mast stands on the roof
    mv(g, 'pulse', mx, my - hh, function () { add(g, 'lb', 'M' + X(g, mx - 8) + ' ' + Y(g, my - hh - 3) + arcTo(g, 9, 1, mx + 8, my - hh - 3) + 'M' + X(g, mx - 14) + ' ' + Y(g, my - hh - 5) + arcTo(g, 15, 1, mx + 14, my - hh - 5)); });
    mv(g, 'beat', mx, my - hh, function () { add(g, RED, el(g, mx, my - hh, 3.5, 3.5)); }); if (lit) g.lit += el(g, mx, my - hh, 2.2, 2.2); // the warning light on top
  },
  clock: function (g, T, R, lit) { // chron, time
    var hh = 34 + 12 * T, b = [0, -9, 13, 13];
    box(g, 0, 0, 20, 20, 9, DIRT); top(g, 0, 0, 20, 20, 9, DIRT);
    box(g, 0, -9, 13, 13, hh, PAPER); wl(g, b, 0.5, 0, 8, 12); wr(g, b, 0.5, hh * 0.4, 5, 8, lit);
    add(g, PAPER, el(g, -13, -hh + 12, 5.8, 6.4)); mv(g, 'spin', -13, -hh + 12, function () { ln(g, [-13, -hh + 8, -13, -hh + 12, -10.5, -hh + 14]); }, { a: 720 });
    hip(g, 0, -9, 13, 13, hh, 18, R, 3);
  },
  windmill: function (g, T, R, lit) { // vert, to turn
    var hh = 34 + 8 * T, hx = -5, hy = -hh + 4;
    cyl(g, 0, 0, 16, 10, hh, PAPER); add(g, 'k', pg(g, [-3, 8, 4, 8.5, 4, -4, -3, -4.5])); hole(g, 0.5, 8.25, 7, 12.5, 0, true);
    (T > 2 ? [[-7.5, 0.34], [6, 0.6]] : [[6, 0.56]]).forEach(function (w) { // the miller's windows, clear of the sail that hangs down the front
      var z = hh * w[1], rr = 16 - 6 * w[1], x = w[0], y = Math.sqrt(Math.max(0, rr * rr - x * x)) * K - z, d = pg(g, [x - 2, y + 0.4, x + 2, y - 0.4, x + 2, y - 6.4, x - 2, y - 5.6]);
      add(g, 'k', d); if (lit) g.lit += d; hole(g, x, y, 4, 6, 0);
    });
    cone(g, 0, 0, 12, hh, 14, R);
    if (g.w) g.q = 2;
    mv(g, 'spin', hx, hy, function () { for (var i = 0; i < 4; i++) {
      if (g.w > 3) break;
      if (g.w === 2 && !i) { ln(g, [hx, hy, hx + 13, hy + 7]); continue; } // one sail has snapped off
      var a = 0.5 + Math.PI / 4 + i * Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), px = -dy * 8, py = dx * 8, L = 26; // sails turned and short enough to keep clear of the barn behind
      add(g, PAPER, pg(g, [hx + dx * 9, hy + dy * 9, hx + dx * L, hy + dy * L, hx + dx * L + px, hy + dy * L + py, hx + dx * 9 + px, hy + dy * 9 + py]));
      ln(g, [hx, hy, hx + dx * L, hy + dy * L]); ln(g, [hx + dx * (L * 0.62) + px, hy + dy * (L * 0.62) + py, hx + dx * (L * 0.62), hy + dy * (L * 0.62)]);
    } }, { a: 720 });
    if (g.w < 4) add(g, 'k', el(g, hx, hy, 2.5, 2.5));
    if (g.w > 1) { g.q = 1; add(g, PAPER, pg(g, [-34, 6, -14, 13, -17, 19, -37, 12])); ln(g, [-27, 8.5, -30, 14.5]); ln(g, [-20.5, 11, -23.5, 17]); } // and lies on the grass
    g.q = 0;
  },
  observatory: function (g, T, R, lit) { // astro, star
    var hh = 16 + 5 * T, r = 16 + 2 * T;
    cyl(g, 0, 0, r, r, hh, PAPER); add(g, 'k', pg(g, [-4, r * K, 4, r * K, 4, r * K - 12, -4, r * K - 12]));
    add(g, BLUE, 'M' + X(g, -r) + ' ' + Y(g, -hh) + 'A' + n1(r * g.s) + ' ' + n1(r * g.s) + ' 0 0 1 ' + X(g, r) + ' ' + Y(g, -hh) + arcTo(g, r, 1, -r, -hh) + 'z'); kind(g, 'r');
    var sl = pg(g, [-5, -hh - r + 2, 1, -hh - r + 0.5, 4, -hh - 4, -3, -hh - 2]); add(g, PAPER, sl); if (lit) g.lit += sl; mv(g, 'swing', -1, -hh - r * 0.6, function () { ln(g, [-1, -hh - r * 0.6, 14, -hh - r - 9]);
    add(g, YELLOW, el(g, 14, -hh - r - 9, 3, 3)); }, { a: 20 });
  },
  printing: function (g, T, R, lit) { // graph, to write
    var a = 18 + 3 * T, h = 18 + 4 * T, b = [0, 0, a, a - 3], c = cor(0, 0, a, a - 3);
    box(g, 0, 0, a, a - 3, h, PAPER); wl(g, b, 0.8, 0, 8, 13); wr(g, b, 0.5, 6, 7, 8, lit);
    var sx = c.Lx + 5, sy = c.Ly + 5 * K - 6; add(g, YELLOW, pg(g, [sx, sy, sx + 18, sy + 18 * K, sx + 18, sy + 18 * K - 13, sx, sy - 13]));
    ln(g, [sx + 3, sy + 3 * K - 9, sx + 15, sy + 15 * K - 9]); ln(g, [sx + 3, sy + 3 * K - 5, sx + 15, sy + 15 * K - 5]);
    gable(g, 0, 0, a, a - 3, h, 13, R, PAPER, 3); chimney(g, -6, -6, h + 8, 16);
    mv(g, 'puff', -4, -h - 36, function () { add(g, PAPER, el(g, -4, -h - 38, 5, 5) + el(g, 3, -h - 47, 4, 4)); });
    var wx = c.Fx + (a - 3) * 1.5, wy = c.Fy - (a - 3) * 1.5 * K - h * 0.42, ex = wx + 16, ey = c.Fy - (a - 3) * 1.5 * K + 9, i, d = ''; // the printed sheet runs out of the wall, down to the stack
    add(g, 'k', pg(g, [wx - 4, wy + 1, wx + 4, wy - 3, wx + 4, wy - 6, wx - 4, wy - 2])); add(g, PAPER, pg(g, [wx - 3, wy, wx + 3, wy - 3, ex + 3, ey - 3, ex - 3, ey]));
    for (i = 1; i < 5; i++) d += pl(g, [wx - 2 + (ex - wx) * i / 5, wy - 0.5 + (ey - wy) * i / 5, wx + 2 + (ex - wx) * i / 5, wy - 2.5 + (ey - wy) * i / 5]); mv(g, 'flow', 0, 0, function () { add(g, 'ln', d); }, { far: [(ex - wx) / 5, (ey - wy) / 5] });
    box(g, ex, ey + 2, 4.5, 4.5, 3 + 2 * T, PAPER); top(g, ex, ey + 2, 4.5, 4.5, 3 + 2 * T, PAPER);
  },
  crane: function (g, T, R, lit) { // wright, maker: a shipyard
    var hh = 40 + 8 * T, jy = -hh + 2;
    if (T < 4) top(g, 0, 0, 28, 20, 0, DIRT);
    g.q = 1; var tl = function (a) { return a.map(function (v, i) { return i % 2 ? v - 3 - 4 * (a[i - 1] + 34) / 40 : v; }); }; // a boat on the slip: on stocks, its stern raised up the rails
    [[-23, 12], [-7, 10.5]].forEach(function (q) { box(g, q[0], q[1], 3, 2.5, 4, DIRT); top(g, q[0], q[1], 3, 2.5, 4, DIRT); }); // the chocks it stands on
    mv(g, 'boat', -14, 8, function () { add(g, BLUE, pg(g, tl([-32, 2, 4, 2, -2, 14, -25, 14]))); add(g, PAPER, pg(g, tl([-34, -2, 6, -2, 4, 3, -32, 3]))); }); g.q = 0;
    box(g, 18, -2, 2.5, 2.5, hh, DIRT); top(g, 18, -2, 2.5, 2.5, hh, DIRT);
    box(g, 18, 0, 7, 7, 11, PAPER); wl(g, [18, 0, 7, 7], 0.5, 3, 5, 5, lit); top(g, 18, 0, 8, 8, 11, R);
    ln(g, [18, jy + 18, 2, jy + 9]); var rope = -36 - jy, up = Math.min(14, rope * 0.6); mv(g, 'reel', -14, jy + 13, function () { ln(g, [-14, jy + 13, -14, -23]); }, { a: 1 - up / rope });
    add(g, R, pg(g, [28, jy - 8, 28, jy - 4, -18, jy + 17, -18, jy + 13])); box(g, 27, jy - 1, 3, 3, 7, MUTED); top(g, 27, jy - 1, 3, 3, 7, MUTED);
    mv(g, 'hoist', 0, 0, function () { box(g, -14, -14, 4.5, 4.5, 7, DIRT); top(g, -14, -14, 4.5, 4.5, 7, DIRT); }, { far: [0, -up] }); // what it has seized
  },
  folly: function (g, T, R, lit) { // the secret one
    cyl(g, 0, 0, 11, 9, 40, PAPER); add(g, 'k', pg(g, [-3, 6, 3, 6.5, 3, -5, -3, -5.5]) + pg(g, [-4, -22, 1, -21, 1, -29, -4, -30]));
    ln(g, [-10, -10, 10, -16]); ln(g, [-9.5, -26, 9.5, -32]); cone(g, 0, 0, 12, 40, 20, BLUE);
    var s = [], i; for (i = 0; i < 10; i++) { var rr = i % 2 ? 3.5 : 8, a = -Math.PI / 2 + i * Math.PI / 5; s.push(rr * Math.cos(a), -66 + rr * Math.sin(a)); }
    add(g, YELLOW, pg(g, s));
  }
};
function hall(g, lit) {
  var b = [0, -6, 34, 34], c = cor(0, -6, 34, 34), i;
  g.q = 1; box(g, 0, 0, 44, 44, 6, DIRT); top(g, 0, 0, 44, 44, 6, DIRT); g.q = 0;
  box(g, 0, -6, 34, 34, 30, PAPER);
  for (i = 1; i < 9; i++) if (i !== 4 && i !== 5) ln(g, [c.Lx + i * 7.5, c.Ly + i * 7.5 * K, c.Lx + i * 7.5, c.Ly + i * 7.5 * K - 30]);
  add(g, 'k', 'M' + X(g, c.Lx + 29) + ' ' + Y(g, c.Ly + 29 * K) + 'L' + X(g, c.Lx + 29) + ' ' + Y(g, c.Ly + 29 * K - 14) + 'Q' + X(g, c.Lx + 34) + ' ' + Y(g, c.Ly + 34 * K - 24) + ' ' + X(g, c.Lx + 39) + ' ' + Y(g, c.Ly + 39 * K - 14) + 'L' + X(g, c.Lx + 39) + ' ' + Y(g, c.Ly + 39 * K) + 'z');
  wr(g, b, 0.25, 10, 7, 10, lit); wr(g, b, 0.5, 10, 7, 10, lit); wr(g, b, 0.75, 10, 7, 10, lit);
  hip(g, 0, -6, 34, 34, 30, 20, YELLOW, 4);
  box(g, 0, -46, 11, 11, 44, PAPER); add(g, PAPER, el(g, -11, -67, 6.5, 7.2)); ln(g, [-11, -71.5, -11, -67, -7.8, -65]);
  hip(g, 0, -46, 11, 11, 44, 20, BLUE, 3); ln(g, [0, -110, 0, -130]); add(g, RED, pg(g, [0, -130, 14, -126, 0, -122]));
}
// a path as polygons: [{ p: [[x, y]...], line: [segment i is straight], z: closed }]
function shapes(d) {
  var t = d.match(/[A-Za-z]|-?[\d.]+/g) || [], i = 0, out = [], cur, x = 0, y = 0;
  function n() { return +t[i++]; }
  function to(nx, ny, straight) { cur.p.push([nx, ny]); cur.line.push(straight); x = nx; y = ny; }
  while (i < t.length) {
    var c = t[i++], k, u;
    if (c === 'M') { x = n(); y = n(); out.push(cur = { p: [[x, y]], line: [], z: false }); } else if (c === 'L') to(n(), n(), true); else if (c === 'z') cur.z = true;
    else if (c === 'Q') { var qx = n(), qy = n(), ex = n(), ey = n(), sx = x, sy = y; for (k = 1; k <= 8; k++) { u = k / 8; to((1 - u) * (1 - u) * sx + 2 * u * (1 - u) * qx + u * u * ex, (1 - u) * (1 - u) * sy + 2 * u * (1 - u) * qy + u * u * ey, false); } }
    else if (c === 'C') { var c1x = n(), c1y = n(), c2x = n(), c2y = n(), cx3 = n(), cy3 = n(), bx = x, by = y; for (k = 1; k <= 8; k++) { u = k / 8; var w0 = (1 - u) * (1 - u) * (1 - u), w1 = 3 * u * (1 - u) * (1 - u), w2 = 3 * u * u * (1 - u), w3 = u * u * u; to(w0 * bx + w1 * c1x + w2 * c2x + w3 * cx3, w0 * by + w1 * c1y + w2 * c2y + w3 * cy3, false); } }
    else if (c === 'A' || c === 'a') {
      var rx = n(), ry = n(), big = (n(), n()), sw = n(), ax = n() + (c === 'a' ? x : 0), ay = n() + (c === 'a' ? y : 0);
      if (!rx || !ry) { to(ax, ay, true); continue; }
      var hx = (x - ax) / 2 / rx, hy = (y - ay) / 2 / ry, l2 = hx * hx + hy * hy, f = l2 < 1 ? Math.sqrt((1 - l2) / l2) * (big === sw ? -1 : 1) : 0, m = Math.max(1, Math.sqrt(l2));
      var cx = (x + ax) / 2 + f * hy * rx, cy = (y + ay) / 2 - f * hx * ry, a0 = Math.atan2((y - cy) / ry, (x - cx) / rx), a1 = Math.atan2((ay - cy) / ry, (ax - cx) / rx);
      if (sw && a1 <= a0) a1 += 2 * Math.PI; if (!sw && a1 >= a0) a1 -= 2 * Math.PI;
      for (k = 1; k <= 10; k++) { u = a0 + (a1 - a0) * k / 10; to(cx + Math.cos(u) * rx * m, cy + Math.sin(u) * ry * m, false); }
    }
  }
  return out;
}
function inside(p, x, y) { for (var c = false, i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
function spread(polys) {
  var b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
  polys.forEach(function (s) { s.p.forEach(function (q) { b.x0 = Math.min(b.x0, q[0]); b.x1 = Math.max(b.x1, q[0]); b.y0 = Math.min(b.y0, q[1]); b.y1 = Math.max(b.y1, q[1]); }); });
  b.w = b.x1 - b.x0; b.h = b.y1 - b.y0; return b;
}
var SOFT = { sh: 1, ln: 1, lb: 1 }, WET = {}; WET[WATER] = WET['#00B2D6'] = WET['#E6FBFF'] = 1;
// the drawn parts as polygons, and which of them are the building itself
function survey(body) {
  var v = { polys: body.map(function (o) { return SOFT[o.st] ? [] : shapes(o.d); }), main: [] }, all;
  function pick(q) { body.forEach(function (o, i) { if (!SOFT[o.st] && o.st !== 'k' && o.st !== 'p' && (!WET[o.st] || o.k) && (q > 2 || o.q !== 1 && (o.q || 0) <= q)) v.main.push(i); }); v.own = [].concat.apply([], v.main.map(function (i) { return v.polys[i]; })); return spread(v.own); }
  v.b = pick(0); var some = v.main; v.main = []; all = pick(2); if (!v.main.length) all = pick(3);
  if (some.length && v.b.w * v.b.h > all.w * all.h * 0.25) { v.main = []; pick(0); } else v.b = all; // a bench beside a big mirror is not the building
  v.last = v.main[v.main.length - 1];
  while (body[v.last + 1] && !body[v.last + 1].q && v.last + 1 < body.length) v.last++; // with its shading, doors and lines
  v.seen = function (x, y, k) { for (var j = k + 1; j < v.polys.length; j++) if (v.polys[j].some(function (s) { var e = s.bx || (s.bx = spread([s])); return x >= e.x0 && x <= e.x1 && y >= e.y0 && y <= e.y1 && inside(s.p, x, y); })) return false; return true; };
  v.foot = function (x, polys) { var y = -1e9; (polys || v.own).forEach(function (s) { for (var i = 0, j = s.p.length - 1; i < s.p.length; j = i++) { var a = s.p[i], c = s.p[j]; if (a[0] <= x !== c[0] <= x) y = Math.max(y, a[1] + (c[1] - a[1]) * (x - a[0]) / (c[0] - a[0])); } }); return y; };
  v.ground = 0; body.forEach(function (o) { if (o.st === 'ln' && !o.q) v.ground = Math.max(v.ground, spread(shapes(o.d)).y1); }); if (v.ground < v.b.y1 + v.b.h * 0.2) v.ground = 0; // only for what stands on legs or poles
  // faces you can see, biggest first: cols = for each column [x, foot, height] of its longest clear run
  v.faces = [];
  v.main.forEach(function (i) {
    v.polys[i].forEach(function (s) {
      var b = spread([s]), N = 11, step = b.h / 14, f = { i: i, s: s.p, k: body[i].k, b: b, area: 0, pts: [], cols: [] };
      for (var c = 0; c < N; c++) {
        var x = b.x0 + b.w * (c + 0.5) / N, best = [x, 0, 0], y0 = 0, run = 0;
        for (var r = 0; r < 14; r++) {
          var y = b.y1 - step * (r + 0.5);
          if (!inside(s.p, x, y) || !v.seen(x, y, i)) { run = 0; continue; }
          f.pts.push([x, y]); if (!run) y0 = y + step / 2; run += step;
          if (run > best[2]) best = [x, y0, run];
        }
        if (best[2]) f.cols.push(best);
      }
      f.area = f.pts.length * b.w / N * step; if (f.area > 0) v.faces.push(f);
    });
  });
  v.faces.sort(function (x, y) { return y.area - x.area; });
  return v;
}
// buildings whose damage sits by hand: fractions of the whole picture's box. The barn's look is the one the rest follow
var WEAR = { grex: { cracks: [[0.36, 0.84], [0.72, 0.76]], hole: [0.45, 0.36] }, pend: { tilt: 0.42 }, vert: { wall: 1 }, frmanner: { wall: 1 }, norse: { cut: 0.3 }, bible: { cut: 0.66 }, morph: { cut: 0.4 }, ten: { cut: 0.42 }, frplace: { wall: 1 }, mythb: { wall: 1 }, caput: { wall: 1 } };
function P2(a) { var s = 'M' + n1(a[0]) + ' ' + n1(a[1]); for (var i = 2; i < a.length; i += 2) s += 'L' + n1(a[i]) + ' ' + n1(a[i + 1]); return s; }
function rng(seed) { var i = 0; return function (a, b) { return a + (b - a) * hash(seed, ++i); }; }
function jag(R, x, y, a, len, n, wob) { // a broken line of n steps, each turned off the heading a by up to wob
  var p = [[x, y]], sd = R(0, 1) < 0.5 ? 1 : -1;
  for (var i = 0; i < n; i++, sd = -sd) { var t = a + sd * R(0.35, 1) * wob, l = len / n * R(0.7, 1.3); x += Math.cos(t) * l; y += Math.sin(t) * l; p.push([x, y]); }
  return p;
}
function taper(p, wd) { // an ink wedge along the points, wd wide at the first and sharp at the last
  var l = [], r = [], n = p.length - 1;
  p.forEach(function (q, i) {
    var a = p[Math.max(0, i - 1)], c = p[Math.min(n, i + 1)], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, t = wd * (1 - i / n) / 2;
    l.push(q[0] + (a[1] - c[1]) / L * t, q[1] + (c[0] - a[0]) / L * t); r.unshift(q[0] - (a[1] - c[1]) / L * t, q[1] - (c[0] - a[0]) / L * t);
  });
  return P2(l.concat(r)) + 'z';
}
function crackLines(q, R, more) { // the main line and its branches, each with its width as a share of the main one
  var a = -Math.PI / 2 + R(-0.55, 0.55), main = jag(R, q.x, q.y, a, q.len * R(0.8, 1.1), 5, 0.42), out = [{ p: main, w: 1 }], i, k, m;
  for (i = more ? 2 + (R(0, 1) < 0.5) : 1 + (R(0, 1) < 0.4); i > 0; i--) {
    k = 1 + Math.floor(R(0.2, 0.75) * 4); m = main[k];
    out.push({ p: jag(R, m[0], m[1], a + (i % 2 ? 1 : -1) * R(0.45, 0.95), q.len * R(0.22, 0.42), 3, 0.4), w: (1 - k / 5) * 0.8 });
  }
  return out;
}
function crack(q, wd, R, more) { return crackLines(q, R, more).map(function (c) { return taper(c.p, wd * c.w); }).join(''); }
// up to two cracks, each rising from the foot of a wall where nothing stands in front
function crackSpots(v, R) {
  var walls = v.faces.filter(function (f) { return f.k === 'w'; }), out = [];
  if (!v.faces.length) return out;
  function run(f) { return Math.max.apply(null, f.cols.map(function (c) { return c[2]; }).concat(0)); }
  if (!walls.length || run(walls[0]) < v.b.h * 0.18 || walls[0].area < v.faces[0].area * 0.15) walls = v.faces; // walls too low to show a crack
  var two = walls[1] && walls[1].area > walls[0].area * 0.3 ? [walls[0], walls[1]] : [walls[0], walls[0]];
  two.forEach(function (f, j) {
    var best, top = 0, aim = (two[0] === two[1] ? [0.3, 0.72][j] : 0.4) + R(-0.12, 0.12);
    f.cols.forEach(function (c) {
      var t = (c[0] - f.b.x0) / f.b.w, sc = c[2] * (1 - Math.abs(t - aim));
      if (out[0] && Math.abs(out[0].x - c[0]) < v.b.w * 0.22) sc = 0;
      if (sc > top) { top = sc; best = c; }
    });
    if (best) out.push({ f: f, across: best[2] < v.b.h * 0.18, x: best[0], y: best[1], len: Math.max(v.b.h * 0.28, Math.min(best[2] * 1.2, v.b.h * 0.5)) });
  });
  return out;
}
// worn = words broken now: 1 cracks, 2-3 a hole in the roof, 4+ half fallen.
function damage(g, body, worn, how) {
  how = how || {}; var wear = how.cracks && how;
  var v = survey(body), s = g.s, b = wear ? spread([].concat.apply([], v.polys)) : v.b, over = [], after = {}, i, cut, sil, left = v.own, gone = [], mid = b.x0 + b.w / 2, base = 0;
  for (i = 0; i < 9; i++) base += Math.max(b.y0 + b.h * 0.7, v.foot(b.x0 + b.w * (i + 0.5) / 9)) / 9; // where it stands, on average: low things out in front do not count
  if (wear) base = b.y1;
  function yc(x) { return worn >= 4 ? b.y0 + (base - b.y0) * (how.cut || 0.5) + (x - mid) * (how.tilt || 0) : -1e9; }
  if (worn >= 4) { // the top half has come down: cut along a broken line
    var edge = [], m = wear ? 4 * s : 9;
    for (i = 0; i <= 6; i++) { var ex = b.x0 - m + (b.w + 2 * m) * i / 6; edge.push(ex, yc(ex) + (i % 2 ? -1 : 1) * b.h * 0.06 + (hash(7, i) - 0.5) * b.h * 0.08); }
    cut = { st: 'clip', d: [P2(edge.concat([b.x1 + 40, b.y1 + 40, b.x0 - 40, b.y1 + 40])) + 'z'] };
    var round = body.map(function (o, k) { return o.q === 1 && v.main.indexOf(k) < 0 && typeof o.d === 'string' ? spread(shapes(o.d)) : null; }), held = round.map(function (e) { return e && e.y1 >= yc((e.x0 + e.x1) / 2); });
    for (i = 0; i < 3; i++) round.forEach(function (e, k) { held[k] = held[k] || e && round.some(function (f, j) { return held[j] && f.y0 < yc((f.x0 + f.x1) / 2) && e.x0 <= f.x1 && f.x0 <= e.x1 && e.y0 <= f.y1 && f.y0 <= e.y1; }); }); // a leaf by its trunk, a flag by its pole
    body.forEach(function (o, k) { // nothing is left hanging: a part that stood mostly above the break goes with it
      if (wear) return;
      if (round[k]) { gone[k] = !held[k]; return; }
      if (o.q === 1 && v.main.indexOf(k) < 0) return;
      var e = spread(shapes(o.d)), y = yc(Math.max(b.x0, Math.min(b.x1, (e.x0 + e.x1) / 2)));
      gone[k] = o.q === 2 && v.main.indexOf(k) < 0 ? (e.y0 + e.y1 * 0.6) / 1.6 < y : e.y1 < y + b.h * 0.1;
    });
    left = [].concat.apply([], v.main.map(function (k) { return gone[k] ? [] : v.polys[k]; })); if (!left.length) { left = v.own; gone = []; }
  }
  if (worn) {
    sil = { st: 'clip', d: v.main.filter(function (k) { return !gone[k]; }).map(function (k) { return body[k].d; }) };
    over.push(sil); if (cut) over.push({ st: 'ln', d: P2(edge) });
    var R = rng(n1(g.ox) * 1.37 + n1(g.oy) * 2.71 + Math.round(v.b.w)), more = worn >= 2; // its own cracks for every building
    var spots = wear ? wear.cracks.map(function (c) { return { x: b.x0 + b.w * c[0], y: b.y0 + b.h * c[1], len: b.h * 0.38 }; }) : crackSpots(v, R), c = '';
    spots.forEach(function (q) {
      var wd = wear ? 4.6 * s : Math.max(2.6, Math.min(4.6 * s, q.len * 0.16)), k;
      q.len *= more ? 1.15 : 0.75; var d = crack(q, wd, R, more);
      if (wear || q.across) { c += d; return; } // small faces: one crack runs across them all
      for (k = q.f.i; k + 1 < body.length && !body[k + 1].q && v.main.indexOf(k + 1) < 0;) k++; // on its own wall, so whatever stands in front stays in front
      after[k] = (after[k] || []).concat({ st: 'clip', d: [body[q.f.i].d] }, { st: body[q.f.i].st === MUTED ? 'p' : 'k', d: d }, { st: 'end' });
    });
    if (c) over.push({ st: 'k', d: c }); over.push({ st: 'end' });
  }
  if (worn >= 2 && worn < 4 && v.faces[0]) { // a hole through the roof, with broken rafters; through a wall when there is no roof to speak of
    var H0 = holeSpot(v, body, how, wear, b, s), f = H0.f, hx = H0.x, hy = H0.y, rx = H0.rx, ry = H0.ry, holeAt = H0.at, pts = [];
    for (i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2, k = i % 2 ? 0.6 : 1; pts.push(hx + Math.cos(a) * rx * k, hy + Math.sin(a) * ry * k); }
    after[holeAt] = [wear ? sil : { st: 'clip', d: [body[f.i].d] }, { st: body[f.i].st === MUTED && !wear ? 'p' : 'k', d: P2(pts) + 'z' },
      { st: body[f.i].st === MUTED && !wear ? 'k' : 'p', d: P2([hx - rx * 0.9, hy - ry * 0.2, hx - rx * 0.1, hy + ry * 0.3, hx - rx * 0.2, hy + ry * 0.5, hx - rx * 0.95, hy + ry * 0.05]) + 'z' }, { st: 'end' }].concat(after[holeAt] || []);
  }
  var fell = function (j) { return !!cut && (v.main.indexOf(j) >= 0 || !body[j].q && !WET[body[j].st]); };
  var open = false; // the building and its trimmings are cut, the scenery round it is not
  body.forEach(function (o, j) {
    if (fell(j) !== open) { g.ops.push(open ? { st: 'end' } : cut); open = !open; }
    if (!gone[j]) g.ops.push(o);
    if (after[j] && !(gone[j] && o.q !== 1)) Array.prototype.push.apply(g.ops, after[j]);
    if (j !== v.last) return;
    Array.prototype.push.apply(g.ops, over); if (open) { g.ops.push({ st: 'end' }); open = false; }
    if (worn >= 4) { // rubble at its feet
      var e = wear ? b : spread(left);
      (wear ? [[0.15, 1.3, 1], [0.85, 1.1, 0.96], [0.5, 0.9, 1.04]] : [[0.12, 1.2], [0.88, 1], [0.5, 0.85]]).forEach(function (q, n) {
        var x = e.x0 + e.w * q[0], r = (wear ? 7 * s : Math.min(7 * s, Math.max(3.4, e.w * 0.11))) * q[1], y = v.foot(x, left);
        if (wear) y = b.y1 - b.h * 0.06 * q[2]; else if (y < e.y0 + e.h * 0.35) return; else y = v.ground || y + r * 0.45;
        add(g, n % 2 ? DIRT : PAPER, P2([x - r, y, x - r * 0.6, y - r * 0.9, x + r * 0.3, y - r, x + r, y - r * 0.3, x + r * 0.8, y + r * 0.2]) + 'z');
      });
    }
  });
  if (open) g.ops.push({ st: 'end' });
}
function holeSpot(v, body, how, wear, b, s) {
  var big = v.faces[0].area, roof = function (k, m) { return v.faces.filter(function (q) { return q.k === k && q.area > big * m; })[0]; }, f = !how.wall && (roof('r', 0.12) || roof('t', 0.35)) || v.faces.filter(function (q) { return q.k !== 't'; })[0] || v.faces[0], hx, hy, rx, ry, holeAt;
  if (wear) { hx = b.x0 + b.w * wear.hole[0]; hy = b.y0 + b.h * wear.hole[1]; rx = Math.max(7 * s, b.w * 0.17); ry = Math.max(6 * s, b.h * 0.12); holeAt = v.last; }
  else {
    var sp = spread([{ p: f.pts }]), far = -9, bi = 1e9;
    f.pts.map(function (q, i) { // the spot with the most clear roof round it, the first such; best bound first, so the rest stop early
      var d = Math.min((q[0] - sp.x0) / sp.w, (sp.x1 - q[0]) / sp.w, (q[1] - sp.y0) / sp.h, (sp.y1 - q[1]) / sp.h), pen = 0.35 * Math.hypot((q[0] - sp.x0) / sp.w - 0.5, (q[1] - sp.y0) / sp.h - 0.5);
      return [d - pen, i, d, pen];
    }).sort(function (a, c) { return c[0] - a[0] || a[1] - c[1]; }).forEach(function (o) {
      var q = f.pts[o[1]], d = o[2], pen = o[3], tie = o[1] < bi;
      if (o[0] < far || o[0] === far && !tie) return;
      for (var t = 0; t < 12 && (d - pen > far || tie && d - pen === far); t++) for (var u = 0.1; u < d; u += 0.08) if (!inside(f.s, q[0] + Math.cos(t * Math.PI / 6) * u * sp.w, q[1] + Math.sin(t * Math.PI / 6) * u * sp.h) || !v.seen(q[0] + Math.cos(t * Math.PI / 6) * u * sp.w, q[1] + Math.sin(t * Math.PI / 6) * u * sp.h, f.i)) d = u;
      d -= pen; if (d > far || d === far && tie) { far = d; bi = o[1]; hx = q[0]; hy = q[1]; } // d only shrinks: a spot that cannot win stops looking
    });
    rx = Math.max(4.5, Math.min(12 * s, sp.w * 0.32)); ry = Math.max(4, Math.min(9 * s, sp.h * 0.3)); holeAt = f.i; while (body[holeAt + 1] && body[holeAt + 1].st === 'sh') holeAt++;
  }
  return { f: f, x: hx, y: hy, rx: rx, ry: ry, at: holeAt };
}
var CLIPS = 0;
function opsSvg(ops) {
  var seen = [], ids = [];
  return ops.map(function (o) {
    if (o.st === 'end') return '</g>';
    if (o.st === 'raw') return o.d;
    if (o.st === 'clip') { var n = seen.indexOf(o), id = n < 0 ? 'wtc' + (++CLIPS) : ids[n]; if (n >= 0) return '<g clip-path="url(#' + id + ')">'; seen.push(o); ids.push(id); return '<clipPath id="' + id + '">' + o.d.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</clipPath><g clip-path="url(#' + id + ')">'; }
    var t = sty(o.st); return '<path d="' + o.d + '" fill="' + t[0] + '"' + (t[1] !== 1 ? ' fill-opacity="' + t[1] + '"' : '') + ' stroke="' + t[2] + (o.t && t[2] !== 'none' ? '" stroke-width="1.1' : '') + '"/>';
  }).join('');
}
function tree(g, pine) {
  add(g, DIRT, pg(g, [-2, 1, 2, 1, 2, -8, -2, -8]));
  if (pine) add(g, TREE, pg(g, [-10, -6, 10, -6, 0, -22]) + pg(g, [-8, -16, 8, -16, 0, -33]));
  else add(g, TREE, el(g, -6, -12, 7, 7) + el(g, 6, -12, 7, 7) + el(g, 0, -17, 10, 10));
}
function rock(g) { var d = pg(g, [-8, 1, -5, -7, 3, -9, 9, -3, 7, 2]); add(g, PAPER, d); add(g, 'sh', pg(g, [3, -9, 9, -3, 7, 2, 2, 2])); }
function person(g, col) { add(g, col, el(g, 0, -5, 3.5, 5)); add(g, PAPER, el(g, 0, -12.5, 3.2, 3.2)); }
function boat(g, sail) { add(g, DIRT, pg(g, [-12, -3, 12, -3, 8, 3, -8, 3])); ln(g, [0, -3, 0, -21]); add(g, sail || PAPER, pg(g, [1.5, -20, 1.5, -5, 11, -6])); }
// an area's four sides: the neighbour's cell offset [column, row], the side's axis in the area's own u, v (0 u, 1 v) and its sign
var SIDES = { 'u-': [-1, -1, 0, -1], 'u+': [1, 1, 0, 1], 'v-': [1, -1, 1, -1], 'v+': [-1, 1, 1, 1] };
function edgeUV(s, t, d) { var S = SIDES[s]; return S[2] ? [t, S[3] * d] : [S[3] * d, t]; } // d along the side's axis, t along its edge
function uvPx(c, q) { return [c[0] + (q[0] - q[1]) * DX, c[1] + (q[0] + q[1]) * DY]; }
// a link is an area's own line stroked again over the border, inside a window cut square to the border: it meets what lies under it exactly,
// whatever its curve, width or dashes. e: how far inside the border, in plots (negative: beyond it)
var ROADH = 0.1, SHORE = 0.335; // out from the border: how far in a verge goes, where the beach ends
function halfT(w) { return w / 2 / 0.843 / 70.7; } // how far half a stroke reaches along the border it crosses
function tongue(c, s, t) { // where lava lies on the sea
  var xy = function (p) { return n1(p[0]) + ' ' + n1(p[1]); }, q = [[-0.13, 0.01], [-0.15, 0.08], [-0.2, 0.22], [-0.15, 0.36], [0, 0.42], [0.13, 0.34], [0.17, 0.2], [0.14, 0.08], [0.13, 0.01]].map(function (q) { return uvPx(c, edgeUV(s, t + q[0], 1.25 + SHORE + q[1])); });
  return 'M' + xy(q[0]) + q.slice(1, -1).map(function (p, i) { var z = q[i + 2]; return 'Q' + xy(p) + ' ' + xy(i + 3 < q.length ? [(p[0] + z[0]) / 2, (p[1] + z[1]) / 2] : z); }).join('');
}
function crossing(c, id, s, e, st, d) {
  var L = e.layers, w = L[0][1], hw = halfT(w) + 0.08, all = L.concat(e.flow || []), out = '', n = 0;
  var IN = ROADH + 0.025; // a window reaches in only as far as a verge does, so nothing is drawn twice where it shows
  function pt(t, d) { var p = uvPx(c, edgeUV(s, t, 1.25 - d)); return n1(p[0]) + ' ' + n1(p[1]); }
  function part(e0, e1, layers) {
    layers.forEach(function (l, j) { // each layer reaches in a little further than the one under it, so no soft edge of a lower one shows through an upper one
      var k = id + '_' + n++, e2 = e1 + j * 0.012;
      out += '<clipPath id="' + k + '"><path d="M' + [pt(e.t - hw, e0), pt(e.t + hw, e0), pt(e.t + hw, e2), pt(e.t - hw, e2)].join('L') + 'z"/></clipPath>' +
        '<path clip-path="url(#' + k + ')" d="' + d + '" stroke="' + l[0] + '" stroke-width="' + l[1] + '"' + (l[2] || '') + '/>';
    });
  }
  function across(at) { var h = halfT(w - 2); out += '<path d="M' + pt(e.t - h, at) + 'L' + pt(e.t + h, at) + '" stroke-linecap="butt"/>'; } // an ink line square across the line
  if (e.stones) return '';
  if (st === 'sea' && e.pier) { // the boardwalk runs on over the beach as its own pier, on legs
    part(-PIER, IN, all); across(-PIER + 0.017);
    [-1, 0, 1].forEach(function (k) { var p = uvPx(c, edgeUV(s, e.t + k * halfT(w - 2), 1.25 + PIER - 0.017)); out += '<path d="M' + n1(p[0]) + ' ' + n1(p[1]) + 'v7"/>'; });
  } else if (st === 'sea' && e.mouth) {
    if (e.water === 'lava') { // over the beach and on into the sea as a glowing tongue, cooled to rock along its sides, steaming at its tip
      var sea = function (q) { return uvPx(c, edgeUV(s, e.t + q[0], 1.25 + SHORE + q[1])); };
      part(-SHORE - 0.03, IN, all);
      out += '<path d="' + tongue(c, s, e.t) + '" fill="' + L[2][0] + '" stroke-width="2.4"/>';
      part(-SHORE - 0.32, -SHORE, e.flow);
      [[-0.27, 0, 7, 4.5], [0.27, 0.02, 7, 4.5], [0.28, 0.17, 4.5, 3]].forEach(function (r) { var p = sea(r), x = p[0], y = p[1], a = r[2], b = r[3]; out += '<path d="M' + [[-a, b * 0.6], [-a * 0.7, -b * 0.7], [0, -b * 1.3], [a * 0.8, -b * 0.5], [a, b * 0.6], [0, b]].map(function (q) { return n1(x + q[0]) + ' ' + n1(y + q[1]); }).join('L') + 'z" fill="#8A8494" stroke-width="2"/>'; });
      [[0, 0.34, -10, 3.4], [0, 0.34, -16, 2.4]].forEach(function (r) { var p = sea(r), R = r[3]; out += '<path d="M' + n1(p[0] - R + (r[2] + 10) / 3) + ' ' + n1(p[1] + r[2]) + 'a' + R + ' ' + R + ' 0 1 0 ' + 2 * R + ' 0a' + R + ' ' + R + ' 0 1 0 ' + -2 * R + ' 0z" fill="' + PAPER + '" stroke-width="2"/>'; });
    } else { part(0, IN, all); part(-SHORE + 0.025, 0, [[INK, w]]); part(-SHORE - 0.02, 0, [[WATER, w - 4]]); } // a river meets the sea under its bridge
  } else if (e.water) part(0, IN, all); // a liquid runs to the border, where its neighbour's takes over
  else if (st === 'sea' && e.coast && !e.worn) { part(-0.12, IN, all); across(-0.12); } // over the turf to its jetty
  return out;
}
var PIER = 0.6, OPP = { 'u-': 'u+', 'u+': 'u-', 'v-': 'v+', 'v+': 'v-' };
function uvLocal(g, du, dv) { return [(du - dv) * DX / g.s, (du + dv) * DY / g.s]; } // a uv step in a pen's own units
function bridge(g, half, alongV) {
  var d = '', top = [], bot = [], i, n = 6, f = alongV ? -1 : 1;
  for (i = 0; i <= n; i++) { var t = i / n * 2 - 1, x = t * half * f, y = t * half * K, z = (1 - t * t) * 7 + 2; top.push(x, y - z); bot.push(x, y - z + 4); }
  var deck = top.slice(); for (i = n; i >= 0; i--) deck.push(bot[i * 2], bot[i * 2 + 1]);
  add(g, DIRT, pg(g, deck));
  for (i = 0; i <= n; i += 2) d += pl(g, [top[i * 2], top[i * 2 + 1], top[i * 2], top[i * 2 + 1] - 7]);
  add(g, 'ln', d + pl(g, top.map(function (v, j) { return j % 2 ? v - 7 : v; })));
}
function jetty(g, s, sail) {
  var S = SIDES[s], o = edgeUV(s, 0, 1), w = edgeUV(s, 1, 0), out = function (d, t) { return uvLocal(g, o[0] * d + w[0] * t, o[1] * d + w[1] * t); };
  var a = out(0, -0.07), b = out(0.62, -0.07), c = out(0.62, 0.07), e = out(0, 0.07);
  add(g, '#B98A55', pg(g, [a[0], a[1], b[0], b[1], c[0], c[1], e[0], e[1]]));
  var m = out(0.22, -0.07), n = out(0.22, 0.07), p = out(0.42, -0.07), q = out(0.42, 0.07);
  add(g, 'ln', pl(g, [m[0], m[1], n[0], n[1]]) + pl(g, [p[0], p[1], q[0], q[1]]) + pl(g, [b[0], b[1], b[0], b[1] + 6]) + pl(g, [c[0], c[1], c[0], c[1] + 6]));
  if (sail !== false) { var bt = out(0.42, S[2] ? 0.26 : -0.26), ox = g.ox, oy = g.oy; g.ox += bt[0] * g.s; g.oy += bt[1] * g.s; boat(g, sail); g.ox = ox; g.oy = oy; }
}
function sign(g) { ln(g, [0, 2, 0, -13]); add(g, PAPER, pg(g, [-9, -22, 9, -22, 9, -12, -9, -12])); }

tree = tagged(1, tree); rock = tagged(1, rock); person = tagged(1, person); boat = tagged(1, boat); mound = tagged(1, mound); person = moving('bob', person, 0, [0, -5]);
var HOME = ['villa', 'townhouse', 'cottage', 'longhouse', 'temple'];
// a building has 20 levels, one per word mastered in its roots; its look changes every 5
function stageOf(lv) { return lv >= 15 ? 4 : lv >= 10 ? 3 : lv >= 5 ? 2 : lv >= 1 ? 1 : 0; }
// each area is a diamond block of 5 plots; blocks tile the island, STEP plots across
var STEP = 2.5, DECO = [[0, -0.9], [-0.9, 0], [0.9, 0], [0, 0.9]];
// where an area's five buildings stand and, last, its epic, as [u, v] from its middle: worked out so that at any size none covers another, a prop or a sign (the test 'layout: …')
var SPOTS = [
  [[0.51, -0.6], [-0.76, 0.53], [0, 0], [-0.85, -0.86], [0.69, 0.78], [-1.1, -0.4]],
  [[-0.86, -0.26], [-0.43, -0.86], [0, 0], [0.77, -0.52], [-0.86, 0.43], [0.5, 1]],
  [[0.78, 0.52], [-0.69, -0.87], [0.09, 0.09], [-0.77, 0.6], [0.69, -0.69], [-0.9, -0.3]],
  [[-0.85, -0.85], [0.85, -0.26], [-0.09, 0], [-0.87, 0.6], [0.87, 0.69], [-0.99, -0.3]],
  [[-0.26, -0.86], [0.08, 0.86], [0, 0], [-0.72, 0.9], [0.86, 0.7], [0.6, -0.45]],
  [[-0.76, 0.53], [0.53, -0.76], [0.18, 0.18], [-0.85, -0.85], [0.86, 0.61], [-0.85, -0.25]],
  [[-0.86, -0.43], [0.78, -0.51], [0, 0], [-0.6, 0.69], [0.69, 0.87], [-0.4, -0.81]],
  [[-0.86, 0.69], [0.86, -0.86], [0, 0.09], [0.76, 0.86], [-0.08, -0.92], [-0.9, -0.9]],
  [[0.52, -0.87], [-0.85, -0.85], [0, -0.09], [-0.69, 0.69], [0.69, 0.87], [-0.99, -0.3]],
  [[0.87, 0.69], [-0.69, 0.6], [0.09, 0.09], [-0.86, -0.52], [0.6, -0.77], [-0.35, -0.84]],
  [[-0.77, 0.77], [0.76, 0.86], [0, 0], [-0.52, -0.86], [0.53, -0.76], [-0.91, -0.5]],
  [[-0.71, -0.71], [0.69, -0.69], [0, 0], [-0.77, 0.77], [0.6, 0.86], [-0.91, 0]],
  [[-0.87, 0.42], [0.6, -0.87], [0.09, 0], [0.33, 0.77], [-0.76, -0.76], [-0.2, -1.01]],
  [[0.86, -0.86], [-0.86, -0.26], [0, -0.09], [-0.69, 0.69], [0.76, 0.86], [0.9, -0.2]],
  [[-0.86, -0.52], [0.6, -0.87], [0, 0], [-0.87, 0.52], [0.86, 0.61], [-0.41, -1]],
  [[-0.86, 0.33], [0.75, 0.85], [0.09, 0], [0.86, -0.69], [-0.86, -0.43], [-1, 1]],
  [[-0.87, -0.69], [0.6, -0.87], [0.18, 0.18], [0.61, 0.86], [-0.87, 0.6], [-0.3, -0.99]],
  [[0.86, 0.61], [0.86, -0.86], [-0.09, 0], [-0.26, -0.86], [-0.33, 0.86], [-1, 1]],
  [[-0.87, -0.69], [0.69, -0.78], [0, 0], [-0.7, 0.7], [0.7, 0.6], [-0.25, -0.98]],
  [[0.69, 0.51], [0.69, -0.78], [0, 0], [-0.85, 0.18], [-0.17, -0.86], [-1, -0.5]],
  [[-0.86, -0.6], [0.6, -0.86], [0.09, 0], [-0.69, 0.6], [0.69, 0.86], [-0.2, -1]],
  [[-0.86, -0.52], [0.52, -0.86], [-0.09, -0.09], [-0.77, 0.6], [0.69, 0.86], [-0.5, -0.99]],
  [[0.6, -0.86], [-0.86, 0.6], [0.09, 0.09], [0.6, 0.86], [-0.85, -0.85], [-0.99, -0.3]],
  [[0.69, -0.78], [0.86, 0.34], [0, 0], [-0.86, 0.6], [-0.86, -0.17], [-0.2, -1]],
  [[-0.77, 0.43], [-0.77, -0.86], [0.26, 0.09], [-0.86, -0.26], [0.69, 0.86], [0.45, -0.85]],
  [[-0.34, -0.86], [-0.86, 0.57], [0, 0], [0.6, -0.69], [0.86, 0.77], [-0.85, -0.6]],
  [[-0.86, 0.43], [0.86, -0.86], [-0.17, -0.09], [0.76, 0.86], [0, -0.86], [-1, -1]],
  [[-0.86, 0.52], [0.69, -0.86], [-0.04, -0.36], [-0.86, -0.34], [0.69, 0.69], [0, -1]],
  [[-0.69, 0.69], [-0.86, -0.52], [0, -0.09], [0.6, -0.86], [0.86, 0.76], [-0.5, -1]],
  [[-0.86, 0.52], [0.69, 0.86], [-0.01, -0.19], [0.69, -0.69], [-0.86, -0.52], [-0.5, -1]],
  [[0.86, 0.6], [-0.78, 0.69], [-0.26, -0.09], [0.86, -0.86], [0.18, -0.85], [-0.4, -0.9]],
  [[-0.86, -0.26], [0.86, 0.77], [0, 0], [-0.86, 0.6], [0.43, -0.86], [-1, -1]],
  [[-0.86, 0.43], [0.85, 0.75], [0, 0], [0.88, -0.86], [-0.86, -0.6], [0.8, -0.2]],
  [[-0.86, 0.6], [-0.86, -0.69], [0.09, 0.09], [0.77, 0.86], [0.8, -0.61], [0.6, -1]],
  [[-0.69, -0.86], [0.85, -0.18], [0, 0.09], [-0.86, 0.6], [0.76, 0.76], [0.8, -1]],
  [[-0.86, 0.86], [0.52, -0.86], [0.09, 0], [-0.86, -0.6], [0.77, 0.86], [-0.1, 0.9]],
  [[0.52, -0.86], [-0.34, 0.86], [0.18, 0.18], [-0.86, -0.17], [-0.6, -0.86], [-1, 1]],
  [[0.6, -0.77], [-0.86, 0.77], [0.26, 0], [0.77, 0.86], [-0.86, -0.6], [0, 0.91]],
  [[0.8, 0.86], [0.6, -0.77], [0, 0.09], [-0.6, -0.86], [-0.26, 0.85], [-0.9, 0.7]],
  [[-0.86, -0.69], [0.69, -0.69], [0, 0], [-0.34, 0.86], [0.86, 0.76], [-0.9, 0.9]]
];
// the far side of the strait, areas 21 to 40 by number: 5 by 4, its first row the shore that faces the first side. No cell is beside one of the first side's: only the bridge joins them
var FAR_SIDE = [[24, 21, 26, 28, 27], [23, 22, 25, 33, 31], [32, 29, 30, 34, 35], [37, 38, 36, 39, 40]];
// block positions as [column, row], Hall Green first, then outward (edge neighbours before corner ones): the order the fog lifts
var CELLS = (function () {
  var a = [], r;
  for (r = -5; r <= 4; r++) (r % 2 ? [-1, 1] : [0, 2]).forEach(function (c) { a.push([c, r]); });
  a.sort(function (p, q) { return (Math.hypot(p[0] * 150, p[1] * 92) - Math.hypot(q[0] * 150, q[1] * 92)) || (Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0])); });
  FAR_SIDE.forEach(function (row, v) { row.forEach(function (n, u) { a[n - 1] = [u - v - 6, u + v + 4]; }); });
  return a;
})();
// each side's drawing on the one map, [x, y, width, height]: the second takes in the whole bridge
var VIEW = [[0, 0, W, H], [-1330, 730, 1590, 1010]], VB = VIEW[0];
function puffs(cu, cv) {
  var out = [], t = [-0.62, 0, 0.62];
  t.forEach(function (du, i) { t.forEach(function (dv, j) {
    var q = gp(cu + du, cv + dv);
    out.push([Math.round(q[0] + (hash(i + cu, j + cv) - 0.5) * 10), Math.round(q[1] - 14 + (hash(j + cv, i + cu) - 0.5) * 8), 41 + Math.round(hash(i * 3 + cu, j * 5 + cv) * 6)]);
  }); });
  return out;
}
// a landmark's flag stands on the plot's left corner, or where its drawing leaves a clear spot: x, y, and -1 to fly left (null: it flies one of its own)
var FLAGS = {
  ballein: [34, -2], grex: [-42, 4, -1], jac: [-30, 0], pend: [-38, -4, -1], ten: [-34, -2, -1], emere: [26, 2], levgrav: [-34, -2, -1], loqui: [-38, -4], voc: [-44, 2],
  rog: [44, 2, -1], phone: [-38, -4], flu: [-38, -4, -1], cad: [-32, -10, -1], lav: [28, 2], curr: [34, -2], fac: [-38, -4, -1], torq: [-38, -4, -1], pung: [-34, -2, -1],
  acer: [26, 2], sequi: [-38, -4, -1], oeadverb: [-40, 6], logos: [-38, 6, -1], graph: [-22, 14], onym: [-34, -2, -1], schools: [-32, 10], noc: [-38, -4, -1],
  benemale: [-38, -4, -1], dutch: [-34, -2, -1], theatre: [-38, -4, -1], frwit: [-42, 4], polis: [-36, 8, -1], demos: [-38, -4, -1], jus: [-38, -4, -1],
  anthrop: [-34, -2, -1], poly: [-34, -2, -1], theos: [-38, -4, -1], sacer: [-34, -2, -1], frwar: [-38, -4], frang: [-30, 0, -1], caed: [-38, -4, -1], tome: [-38, -4, -1],
  sci: [-34, -2, -1], gnosis: [28, 0], anim: [30, 0], verus: [-34, -2, -1], demind: [-38, -4, -1], nasc: [26, 2], plac: [-16, 0], cracy: [-38, -4, -1],
  archy: [-34, -2, -1], caput: [-38, -4, -1], people: [38, -4], frpolitics: [36, -4], southasia: [-38, -4, -1], farflung: [-38, -4], italspan: [-34, -2, -1],
  places: [-38, -4, -1], frpeople: [32, -2], frart: [-38, -4, -1], frplace: [-4, 14], yiddish: [-38, -4, -1], oeland: [-38, -4], oehall: [-38, 4, -1], oeverb: [-20, 6],
  oecharacter: [-38, -4, -1], bestiary: [-34, -2, -1], mythb: [-38, -4], fiction: [-38, -4, -1], ferre: [-34, -2, -1], pell: [-38, -4], stare: [-28, -8], pon: [-24, -12],
  jung: [-38, -4], sent: [-30, 0, -1], put: [-38, -4, -1], memor: [-34, -2, -1], orare: [-38, -4], corp: [-38, -4], ocul: [-30, 0, -1], aster: [-38, -4, -1],
  mare: [36, 6], novsen: [-34, -2, -1], dies: [-30, 0, -1], prim: [-38, -4, -1], duo: [-30, 0, -1], par: [-28, 2], lex: [-34, -2, -1], dom: [-38, 6, -1],
  civ: [-38, 6, -1], val: [-18, 18, -1], dur: [-34, -2, -1], vinc: [-38, -4, -1], son: [-34, -2, -1], ard: [-44, 2], am: [-38, 6, -1], tim: [32, -6], dol: [40, -1],
  rid: [-34, -2, -1], bio: [-34, -2, -1], spir: [-32, 10, -1], genus: [-34, -2, -1], tex: [26, 2], fing: [-38, -4, -1], tend: null, lig: [30, -8], don: [-38, -4, -1],
  deb: [32, -10], solv: [-24, -10, -1], mut: [-6, 24], agog: [-30, 0, -1], psyche: [30, 0], hypnos: [-34, -2, -1], nomos: [-38, -4], ergon: [24, -4], homos: [-38, -4, -1],
  building: [-38, -4, -1], bookmaking: [-38, -4, -1], games: [-38, -4, -1], hebrew: [-38, 6, -1], lawfrench: [-34, -2, -1]
};
// where a building with no window of its own gets a lamp post rather than a new window: one spot, or one per size (null: no post at that size)
var LAMP = {
  ballein: [[-32, 6], null, null, null], jac: [[-26, 2], [-30, 0], [-36, 6], [-38, -4]], ten: [[-26, 6], null, null, null], manus: [[-34, 2], null, null, null],
  emere: [[-26, 2], null, null, null], levgrav: [[-22, 2], null, null, null], dic: [[-20, 14], null, null, null], torq: [[-28, 4], null, null, null],
  pung: [[-6, 14], null, null, null], acer: [[-14, 2], [-30, 6], [-38, 2], [-36, -4]], vid: [[-24, 2], null, null, null], krypt: [[-24, 0], null, null, null],
  sequi: [[-32, 6], null, null, null], oeadverb: [[-26, 4], [-44, 0], [-44, 0], [38, -4]], logos: [[-28, 2], [-32, 6], [-40, 4], null],
  benemale: [null, [-28, 6], [-30, 2], [-30, 0]], eudys: [[-22, 2], null, null, null], rhetoric: [[-20, 4], null, null, null], path: [[-26, 0], null, null, null],
  demos: [[-26, 2], [-30, 2], [-36, 0], null], verus: [[-26, 2], null, null, null], plac: [[-34, 0], null, null, null], frlove: [[-30, 0], null, null, null],
  frfood: [[-22, 2], null, null, null], people: [[-22, 2], null, null, null], southasia: [[-20, 14], null, null, null], places: [[-22, 2], null, null, null],
  frart: [[-14, 14], null, null, null], yiddish: [[-26, 2], null, null, null], oecharacter: [[-26, 2], [-38, 0], null, null], trah: [[-34, 0], null, null, null],
  stare: [[-22, 2], [-30, 2], [-36, 0], [-34, -2]], pon: [[-26, 2], [-30, 2], [-44, 0], [-38, -4]], put: [[-26, 2], [-32, 2], [-34, 2], [-32, -2]],
  mon: [[-26, 6], [-28, 6], null, null], scrib: [[-26, 4], null, null, null], clam: [[-22, 2], null, null, null], corp: [[-22, 2], [-20, 2], null, null],
  mare: [[-40, 4], [-42, 2], [-44, 0], [1, 19]], temp: [[-26, 2], [-38, 0], [-40, 0], null], dies: [[-26, 6], [-34, 6], [-34, 0], null],
  par: [[-34, 0], [-36, 0], [-40, 0], [-38, -4]], lex: [[-20, 14], [-32, 6], null, null], am: [[-20, 14], [-28, 2], [-36, 6], [-34, -2]],
  dol: [[-20, 14], [-30, 6], [-30, 2], null], pax: [[-28, 0], null, null, null], viv: [[-28, 6], null, null, null], bio: [[-30, 2], [-34, 6], null, null],
  genus: [[-26, 0], [-28, 2], [-30, 2], null], tex: [[-24, 4], [-32, 6], [-44, 0], [-38, -4]], pher: [[-26, 0], [-28, 2], null, null],
  psyche: [[-30, 0], null, null, null], nomos: [[-32, 2], [-34, 6], null, null], ergon: [[-36, 2], [-38, 4], [-38, 0], null],
  bookmaking: [[-26, 2], [-32, 2], [-32, 2], [-32, -2]], games: [[-26, 0], [-30, 0], [-32, 6], [-30, 0]], japanese: [[-36, 6], null, null, null],
  hebrew: [[-28, 2], [-28, 0], [-30, 0], [-34, -2]], latinphrase: [[-22, 2], null, null, null]
};
function lampAt(gid, T) { var p = LAMP[gid]; return p ? (p.length > 2 ? p[T - 1] : p) : T > 3 ? [-22, 11] : [-28, 4]; }
function plain(g, T, R, lit) { var a = 11 + 2 * T, h = 12 + 4 * T, b = [0, 0, a, a]; box(g, 0, 0, a, a, h, PAPER); wl(g, b, 0.5, 0, 6, 10); wr(g, b, 0.5, 5, 6, 7, lit); gable(g, 0, 0, a, a, h, 9, R, PAPER, 3); }
// groupId picks the family's own building (buildings.js), which sizes its own landmark; without one, type picks a kit shape
function drawPlot(g, type, sec, lv, lit, worn, groupId) {
  var T = lv >= 10 ? 3 : lv >= 5 ? 2 : 1, s0 = g.s, s1 = lv >= 15 ? s0 * 1.14 : s0, ox = g.ox, oy = g.oy, out = g.ops;
  if (worn) { g.ops = []; g.w = worn >= 4 ? 4 : worn > 1 ? 2 : worn; if (worn >= 4) lit = false; }
  var own = BUILD[groupId] || (groupId && plain);
  if (own) { own(g, lv >= 15 ? 4 : T, ROOF[sec], true); g.ox = ox; g.oy = oy; s1 = s0; }
  var lp = LAMP[groupId] && lampAt(groupId, lv >= 15 ? 4 : T);
  if (!g.lit && g.w < 4) g.lit = g.dim || (!lp && wallWin(g)) || (g.lamp && !lp ? (add(g, 'ln', g.lamp[0]), add(g, YELLOW, g.lamp[1]), g.lamp[1]) : post(g, lp || lampAt('', lv >= 15 ? 4 : T)));
  if (!lit) g.lit = g.w < 4 && g.on || ''; // g.on: what shines every night, unless the building has fallen
  g.s = s1; if (lv >= 15 && FLAGS[groupId] !== null) { var fl = FLAGS[groupId] || [-40, 2]; flag(g, fl[0], fl[1], fl[2]); }
  if (g.ops !== out) { var body = g.ops; g.ops = out; damage(g, body, worn, (T > 1 || groupId !== 'grex') && WEAR[groupId]); g.w = 0; }
  g.s = s0;
}
// bounds of drawn ops, counting curve control points and arc radii, so it errs on the large side
function opsBox(ops) {
  var b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, N = { M: 2, L: 2, Q: 4, A: 7, a: 7, z: 0 };
  function at(x, y, rx, ry) { b.x0 = Math.min(b.x0, x - rx); b.x1 = Math.max(b.x1, x + rx); b.y0 = Math.min(b.y0, y - ry); b.y1 = Math.max(b.y1, y + ry); }
  ops.forEach(function (o) {
    (typeof o.d === 'string' ? [o.d] : []).forEach(function (d) { // clip regions are not drawn
      var t = d.match(/[MLQAaz]|-?[\d.]+(?:e-?\d+)?/g) || [], c = 'M', x = 0, y = 0, i = 0, v;
      while (i < t.length) {
        if (/[A-Za-z]/.test(t[i])) { c = t[i++]; if (c === 'z') continue; }
        v = t.slice(i, i + N[c]).map(Number); i += N[c];
        if (c === 'M' || c === 'L') { x = v[0]; y = v[1]; at(x, y, 0, 0); }
        else if (c === 'Q') { at(v[0], v[1], 0, 0); x = v[2]; y = v[3]; at(x, y, 0, 0); }
        else if (c === 'A') { at(x, y, v[0], v[1]); x = v[5]; y = v[6]; at(x, y, v[0], v[1]); }
        else { at(x, y, v[0], v[1]); x += v[5]; y += v[6]; at(x, y, v[0], v[1]); }
      }
    });
  });
  return b;
}
function familyLandmarkPicture(gid, d) {
  var a = 0; d = d || {}; AREA_GROUPS.forEach(function (gs, i) { if (gs.indexOf(gid) >= 0) a = i; });
  var vb = (d.vb || '0 0 300 128').split(' ').map(Number), P = 3, s = 1.45, ox = 150, oy = 100, ops, b, k;
  function draw() { ops = []; drawPlot(pen(ox, oy, s, ops), '', AREAS[a].sec, d.lv || 15, false, d.worn || 0, gid); b = opsBox(ops); }
  for (k = 0, draw(); k < 3; k++) { var f = Math.min((vb[2] - 2 * P) / (b.x1 - b.x0), (vb[3] - 2 * P) / (b.y1 - b.y0)); if (f >= 1) break; s *= f * 0.99; draw(); }
  var dx = Math.max(0, vb[0] + P - b.x0) + Math.min(0, vb[0] + vb[2] - P - b.x1), dy = Math.max(0, vb[1] + P - b.y0) + Math.min(0, vb[1] + vb[3] - P - b.y1);
  if (dx || dy) { ox += dx; oy += dy; draw(); }
  return '<svg class="pic" viewBox="' + vb.join(' ') + '" style="background:' + (ENVS[AREAS[a].land] || { col: GRASS }).col + '" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + opsSvg(ops) + '</svg>';
}
function mound(g) { add(g, TREE, 'M' + X(g, -24) + ' ' + Y(g, 5) + 'Q' + X(g, -8) + ' ' + Y(g, -30) + ' ' + X(g, 6) + ' ' + Y(g, -12) + 'Q' + X(g, 16) + ' ' + Y(g, -22) + ' ' + X(g, 26) + ' ' + Y(g, 5) + 'z'); }
function pier(g) { add(g, DIRT, pg(g, [-16, -6, 14, 10, 8, 14, -22, -2])); ln(g, [-8, 4, -8, 12]); ln(g, [6, 12, 6, 19]); }
var LAND = {
  plain: [tree, tree, rock, null], forest: [function (g) { tree(g, true); }, tree, function (g) { tree(g, true); }, tree],
  hills: [mound, tree, mound, null], lake: [tree, null, tree, function (g) { add(g, WATER, el(g, 0, 0, 24, 11)); }],
  harbour: [tree, rock, null, function (g) { pier(g); g.ox += 22; g.oy += 6; boat(g); }],
  cliffs: [function (g) { g.s *= 1.5; rock(g); }, function (g) { g.s *= 1.8; rock(g); }, function (g) { tree(g, true); }, rock]
};
// a building's paint as a 3px grid of covered points: 2 where a roof is the topmost part, else 1
function paintGrid(ops) {
  var sh = [], b = opsBox(ops), S = 3, r, i, j, cut = []; // cut: what a fallen building's parts are clipped to, so nothing hangs from what has come down
  ops.forEach(function (o) { if (o.st === 'clip') cut = cut.concat([shapes(o.d.join(''))]); else if (o.st === 'end') cut = cut.slice(0, -1); else if (typeof o.d === 'string' && SOLID(o.st)) shapes(o.d).forEach(function (s) { sh.unshift({ p: s.p, b: spread([s]), v: o.k === 'r' || o.k === 't' ? 2 : 1, cut: cut }); }); });
  r = { x0: b.x0, y0: b.y0, w: Math.max(0, Math.ceil((b.x1 - b.x0) / S) + 1), h: Math.max(0, Math.ceil((b.y1 - b.y0) / S) + 1), S: S, top: b.y0 };
  r.bits = new Uint8Array(r.w * r.h);
  for (j = 0; j < r.h; j++) for (i = 0; i < r.w; i++) {
    var x = b.x0 + i * S, y = b.y0 + j * S;
    var top = sh.find(function (s) { return x >= s.b.x0 && x <= s.b.x1 && y >= s.b.y0 && y <= s.b.y1 && inside(s.p, x, y) && s.cut.every(function (c) { return c.some(function (q) { return inside(q.p, x, y); }); }); });
    r.bits[j * r.w + i] = top ? top.v : 0;
  }
  return r;
}
function onG(g, x, y) { if (!g) return 0; var gx = Math.round((x - g.x0) / g.S), gy = Math.round((y - g.y0) / g.S); return gx >= 0 && gy >= 0 && gx < g.w && gy < g.h ? g.bits[gy * g.w + gx] : 0; }
function corners(x, y, w, h, k) { return [[x - w / 2, y - h / 2 - k * w / 2], [x + w / 2, y - h / 2 + k * w / 2], [x + w / 2, y + h / 2 + k * w / 2], [x - w / 2, y + h / 2 - k * w / 2]]; }
function para(x, y, w, h, k) { // a w x h board centred at x, y, its level edges sloping k
  return 'M' + n1(x - w / 2) + ' ' + n1(y - h / 2 - k * w / 2) + 'L' + n1(x + w / 2) + ' ' + n1(y - h / 2 + k * w / 2) + 'L' + n1(x + w / 2) + ' ' + n1(y + h / 2 + k * w / 2) + 'L' + n1(x - w / 2) + ' ' + n1(y + h / 2 - k * w / 2) + 'z';
}
// Bricolage 800 numerals as outlines, since an svg drawn as an <img> can't load the app's font: [advance, path] in ems
var DIGITS = {"0":[0.672,"M0.334 0.014Q0.269 0.014 0.215 -0.009Q0.162 -0.031 0.124 -0.074Q0.086 -0.117 0.066 -0.181Q0.045 -0.245 0.045 -0.327Q0.045 -0.443 0.084 -0.519Q0.122 -0.596 0.189 -0.634Q0.255 -0.673 0.339 -0.673Q0.425 -0.673 0.49 -0.634Q0.555 -0.595 0.591 -0.519Q0.627 -0.443 0.627 -0.331Q0.627 -0.246 0.606 -0.181Q0.584 -0.116 0.544 -0.073Q0.505 -0.03 0.452 -0.008Q0.398 0.014 0.334 0.014zM0.338 -0.112Q0.36 -0.112 0.383 -0.122Q0.405 -0.133 0.424 -0.157Q0.443 -0.181 0.455 -0.222Q0.466 -0.262 0.466 -0.323Q0.466 -0.396 0.45 -0.446Q0.433 -0.496 0.404 -0.522Q0.375 -0.548 0.336 -0.548Q0.308 -0.548 0.278 -0.529Q0.248 -0.51 0.228 -0.463Q0.207 -0.416 0.207 -0.33Q0.207 -0.27 0.218 -0.229Q0.229 -0.187 0.247 -0.162Q0.266 -0.136 0.289 -0.124Q0.313 -0.112 0.338 -0.112z"],"1":[0.361,"M0.128 0L0.128 -0.434L0.03 -0.434L0.03 -0.575Q0.079 -0.575 0.109 -0.593Q0.139 -0.61 0.148 -0.66L0.291 -0.66L0.291 0z"],"2":[0.615,"M0.041 0L0.041 -0.16L0.305 -0.325Q0.321 -0.335 0.338 -0.348Q0.355 -0.361 0.369 -0.378Q0.384 -0.395 0.393 -0.415Q0.402 -0.436 0.402 -0.461Q0.402 -0.487 0.391 -0.505Q0.379 -0.523 0.357 -0.532Q0.336 -0.542 0.305 -0.542Q0.27 -0.542 0.248 -0.531Q0.227 -0.52 0.215 -0.5Q0.204 -0.481 0.2 -0.456Q0.196 -0.431 0.195 -0.404L0.04 -0.437Q0.039 -0.512 0.071 -0.566Q0.103 -0.619 0.164 -0.648Q0.224 -0.677 0.308 -0.677Q0.382 -0.677 0.44 -0.654Q0.497 -0.631 0.529 -0.586Q0.562 -0.54 0.562 -0.472Q0.562 -0.422 0.545 -0.382Q0.528 -0.341 0.501 -0.31Q0.474 -0.279 0.442 -0.256Q0.409 -0.232 0.379 -0.215L0.231 -0.133L0.231 -0.124L0.57 -0.13L0.57 0z"],"3":[0.612,"M0.294 0.014Q0.227 0.014 0.177 0.001Q0.128 -0.012 0.095 -0.036Q0.062 -0.061 0.043 -0.097Q0.025 -0.133 0.02 -0.178L0.165 -0.224Q0.167 -0.197 0.176 -0.175Q0.186 -0.154 0.203 -0.139Q0.22 -0.124 0.244 -0.117Q0.268 -0.109 0.298 -0.109Q0.333 -0.109 0.359 -0.119Q0.386 -0.13 0.401 -0.151Q0.416 -0.173 0.416 -0.205Q0.416 -0.245 0.387 -0.272Q0.358 -0.298 0.299 -0.308Q0.24 -0.318 0.149 -0.308L0.149 -0.397L0.369 -0.526L0.369 -0.535L0.055 -0.532L0.055 -0.661L0.531 -0.661L0.531 -0.514L0.325 -0.385L0.325 -0.375Q0.421 -0.382 0.475 -0.358Q0.53 -0.334 0.553 -0.291Q0.576 -0.248 0.576 -0.199Q0.576 -0.133 0.545 -0.086Q0.515 -0.038 0.453 -0.012Q0.39 0.014 0.294 0.014z"],"4":[0.639,"M0.023 -0.125L0.023 -0.276Q0.073 -0.337 0.11 -0.389Q0.146 -0.441 0.172 -0.487Q0.198 -0.533 0.215 -0.576Q0.233 -0.619 0.246 -0.661L0.526 -0.661L0.526 0L0.366 0L0.366 -0.557L0.356 -0.557Q0.333 -0.499 0.306 -0.448Q0.279 -0.396 0.247 -0.35Q0.216 -0.305 0.181 -0.262L0.181 -0.251L0.62 -0.251L0.62 -0.125z"],"5":[0.616,"M0.305 0.014Q0.228 0.014 0.169 -0.008Q0.11 -0.03 0.077 -0.07Q0.044 -0.111 0.044 -0.169L0.197 -0.198Q0.203 -0.155 0.234 -0.134Q0.265 -0.113 0.305 -0.113Q0.354 -0.113 0.381 -0.141Q0.407 -0.169 0.407 -0.224Q0.407 -0.251 0.401 -0.273Q0.395 -0.294 0.383 -0.309Q0.371 -0.324 0.352 -0.332Q0.334 -0.339 0.309 -0.339Q0.295 -0.339 0.282 -0.336Q0.269 -0.332 0.257 -0.325Q0.245 -0.318 0.234 -0.306Q0.223 -0.294 0.212 -0.277L0.054 -0.277L0.08 -0.66L0.545 -0.66L0.545 -0.527L0.213 -0.527L0.199 -0.355L0.21 -0.355Q0.232 -0.403 0.277 -0.428Q0.322 -0.453 0.377 -0.453Q0.442 -0.453 0.485 -0.425Q0.529 -0.398 0.551 -0.347Q0.573 -0.297 0.573 -0.227Q0.573 -0.144 0.539 -0.09Q0.506 -0.037 0.446 -0.011Q0.385 0.014 0.305 0.014z"],"6":[0.664,"M0.356 0.016Q0.202 0.016 0.123 -0.072Q0.045 -0.16 0.045 -0.325Q0.045 -0.442 0.083 -0.52Q0.12 -0.599 0.189 -0.638Q0.258 -0.677 0.352 -0.677Q0.401 -0.677 0.443 -0.666Q0.484 -0.655 0.516 -0.632Q0.549 -0.61 0.571 -0.575Q0.592 -0.54 0.601 -0.493L0.45 -0.453Q0.445 -0.489 0.426 -0.508Q0.408 -0.528 0.385 -0.535Q0.362 -0.543 0.341 -0.543Q0.306 -0.543 0.28 -0.526Q0.254 -0.509 0.237 -0.479Q0.22 -0.449 0.212 -0.41Q0.204 -0.371 0.204 -0.327Q0.204 -0.308 0.206 -0.282Q0.208 -0.257 0.212 -0.233L0.222 -0.233Q0.222 -0.285 0.24 -0.32Q0.258 -0.354 0.287 -0.374Q0.317 -0.395 0.351 -0.404Q0.385 -0.412 0.416 -0.412Q0.471 -0.412 0.517 -0.39Q0.564 -0.367 0.593 -0.322Q0.621 -0.277 0.621 -0.211Q0.621 -0.171 0.608 -0.131Q0.595 -0.091 0.565 -0.058Q0.534 -0.024 0.483 -0.004Q0.432 0.016 0.356 0.016zM0.35 -0.112Q0.374 -0.112 0.394 -0.118Q0.413 -0.125 0.428 -0.138Q0.443 -0.15 0.451 -0.168Q0.459 -0.185 0.459 -0.207Q0.459 -0.235 0.446 -0.257Q0.432 -0.278 0.409 -0.29Q0.386 -0.302 0.356 -0.302Q0.326 -0.302 0.3 -0.289Q0.275 -0.276 0.26 -0.253Q0.244 -0.23 0.244 -0.199Q0.244 -0.175 0.253 -0.159Q0.262 -0.142 0.278 -0.132Q0.293 -0.121 0.312 -0.117Q0.331 -0.112 0.35 -0.112z"],"7":[0.517,"M0.114 0Q0.114 -0.065 0.129 -0.133Q0.143 -0.201 0.172 -0.27Q0.202 -0.338 0.248 -0.403Q0.295 -0.468 0.358 -0.526L0.358 -0.535L0.02 -0.53L0.02 -0.661L0.501 -0.661L0.501 -0.53Q0.46 -0.491 0.422 -0.433Q0.385 -0.375 0.356 -0.305Q0.327 -0.235 0.31 -0.158Q0.293 -0.08 0.293 0z"],"8":[0.662,"M0.331 0.016Q0.244 0.016 0.179 -0.004Q0.115 -0.024 0.08 -0.066Q0.044 -0.107 0.044 -0.169Q0.044 -0.216 0.063 -0.249Q0.082 -0.283 0.116 -0.303Q0.15 -0.324 0.195 -0.329L0.195 -0.338L0.331 -0.364L0.468 -0.338L0.468 -0.329Q0.513 -0.324 0.547 -0.304Q0.581 -0.284 0.6 -0.25Q0.618 -0.216 0.618 -0.169Q0.618 -0.107 0.583 -0.066Q0.547 -0.024 0.482 -0.004Q0.418 0.016 0.331 0.016zM0.332 -0.116Q0.353 -0.116 0.374 -0.12Q0.396 -0.125 0.414 -0.135Q0.432 -0.144 0.444 -0.16Q0.455 -0.175 0.455 -0.198Q0.455 -0.225 0.439 -0.241Q0.423 -0.258 0.395 -0.265Q0.367 -0.272 0.331 -0.272Q0.295 -0.272 0.268 -0.265Q0.24 -0.258 0.225 -0.242Q0.209 -0.226 0.209 -0.199Q0.209 -0.177 0.22 -0.161Q0.231 -0.145 0.249 -0.135Q0.267 -0.125 0.289 -0.12Q0.311 -0.116 0.332 -0.116zM0.331 -0.389Q0.358 -0.389 0.38 -0.396Q0.402 -0.403 0.415 -0.419Q0.428 -0.436 0.428 -0.464Q0.428 -0.487 0.419 -0.502Q0.41 -0.518 0.396 -0.527Q0.381 -0.537 0.364 -0.541Q0.347 -0.545 0.331 -0.545Q0.308 -0.545 0.286 -0.537Q0.264 -0.53 0.249 -0.512Q0.235 -0.495 0.235 -0.465Q0.235 -0.437 0.247 -0.42Q0.26 -0.403 0.282 -0.396Q0.304 -0.389 0.331 -0.389zM0.331 -0.293L0.195 -0.327L0.195 -0.34Q0.151 -0.348 0.122 -0.367Q0.094 -0.386 0.081 -0.416Q0.068 -0.447 0.068 -0.486Q0.068 -0.551 0.102 -0.594Q0.135 -0.636 0.194 -0.656Q0.253 -0.677 0.331 -0.677Q0.411 -0.677 0.47 -0.655Q0.529 -0.634 0.561 -0.592Q0.594 -0.55 0.594 -0.486Q0.594 -0.429 0.565 -0.391Q0.536 -0.353 0.468 -0.34L0.468 -0.328z"],"9":[0.659,"M0.304 0.016Q0.251 0.016 0.207 0.005Q0.164 -0.006 0.132 -0.028Q0.099 -0.05 0.077 -0.083Q0.056 -0.116 0.048 -0.16L0.198 -0.2Q0.205 -0.175 0.217 -0.159Q0.229 -0.143 0.243 -0.134Q0.258 -0.125 0.274 -0.121Q0.29 -0.118 0.306 -0.118Q0.345 -0.118 0.373 -0.135Q0.402 -0.151 0.419 -0.18Q0.437 -0.209 0.446 -0.248Q0.454 -0.288 0.454 -0.333Q0.454 -0.346 0.453 -0.361Q0.452 -0.377 0.451 -0.395Q0.449 -0.412 0.446 -0.428L0.436 -0.428Q0.436 -0.376 0.418 -0.342Q0.4 -0.307 0.37 -0.286Q0.341 -0.266 0.307 -0.258Q0.274 -0.249 0.244 -0.249Q0.192 -0.249 0.146 -0.272Q0.1 -0.295 0.071 -0.34Q0.043 -0.385 0.043 -0.451Q0.043 -0.49 0.056 -0.53Q0.069 -0.57 0.099 -0.604Q0.128 -0.637 0.177 -0.657Q0.227 -0.677 0.3 -0.677Q0.403 -0.677 0.472 -0.635Q0.542 -0.594 0.578 -0.515Q0.614 -0.437 0.614 -0.327Q0.614 -0.211 0.576 -0.135Q0.538 -0.058 0.469 -0.021Q0.399 0.016 0.304 0.016zM0.303 -0.359Q0.332 -0.359 0.356 -0.372Q0.381 -0.385 0.396 -0.408Q0.411 -0.431 0.411 -0.462Q0.411 -0.494 0.395 -0.513Q0.379 -0.532 0.355 -0.54Q0.332 -0.549 0.309 -0.549Q0.287 -0.549 0.268 -0.542Q0.249 -0.536 0.235 -0.523Q0.221 -0.511 0.213 -0.493Q0.205 -0.476 0.205 -0.454Q0.205 -0.426 0.218 -0.405Q0.231 -0.383 0.253 -0.371Q0.275 -0.359 0.303 -0.359z"]};
function textW(t) { for (var w = 0, i = 0; i < t.length; i++) w += DIGITS[t[i]][0] + (i ? 0.03 : 0); return w; }
function digits(t, x, y, fs, k) { // centred on x with its baseline at y there, sheared to slope k
  var x0 = x - textW(t) * fs / 2, s = '';
  for (var i = 0; i < t.length; i++) {
    s += DIGITS[t[i]][1].replace(/-?[\d.]+ -?[\d.]+/g, function (m) { var q = m.split(' '), px = x0 + q[0] * fs; return n1(px) + ' ' + n1(y + q[1] * fs + k * (px - x)); });
    x0 += (DIGITS[t[i]][0] + 0.03) * fs;
  }
  return s;
}
var FS = 9.5, CAP = 0.7; // the number on a sign: its size, and a digit's height in ems
// none where a fog cloud in front would cover it; moved: {key: [dx, dy]}
// a closed line round corners p (clockwise), off(edge, x, y) px out from each edge, its corners rounded
function ragged(p, off) {
  var q = [], n = p.length, m = function (a, b) { return n1((a[0] + b[0]) / 2) + ' ' + n1((a[1] + b[1]) / 2); };
  function cut(k, d) { // how much of the edges at a corner to leave out: up to where the two lines cross, and a little more
    var a = p[(k + n - 1) % n], b = p[k % n], c = p[(k + 1) % n], X = b[0] - a[0], Y = b[1] - a[1], Z = c[0] - b[0], W = c[1] - b[1], t = Math.atan2(X * W - Y * Z, X * Z + Y * W);
    return 9 + 12 * hash(b[0], b[1]) + Math.max(0, -d * Math.tan(t / 2));
  }
  p.forEach(function (a, k) {
    var b = p[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L, d = off(k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), s0 = cut(k, d), s1 = L - cut(k + 1, d), N = Math.round((s1 - s0) / 12), i;
    var o = p[(k + n - 1) % n], M = Math.hypot(a[0] - o[0], a[1] - o[1]), X0 = y + (a[1] - o[1]) / M, Y0 = -x - (a[0] - o[0]) / M, R = Math.hypot(X0, Y0);
    if (d > 0 && (a[0] - o[0]) * y - (a[1] - o[1]) * x > 0) q.push([a[0] + X0 / R * d * 0.8, a[1] + Y0 / R * d * 0.8]); // the tip of a cape
    for (i = 0; i <= N; i++) { var s = s0 + (s1 - s0) * i / N, X = a[0] + x * s, Y = a[1] + y * s; d = off(k, X, Y); q.push([X + y * d, Y - x * d]); }
  });
  return 'M' + m(q[q.length - 1], q[0]) + q.map(function (a, k) { return 'Q' + n1(a[0]) + ' ' + n1(a[1]) + ' ' + m(a, q[(k + 1) % q.length]); }).join('') + 'z';
}
// cuts: { side: [t, half width, how far in, laid] }
function notched(c, cuts) {
  var out = [], caps = '';
  ROUND.forEach(function (s, k) {
    var h = STEP / 2, back = k > 1 ? -1 : 1, q = cuts[s]; out.push(uvPx(c, edgeUV(s, -back * h, h))); if (!q) return;
    for (var z = -6; z <= 6; z++) out.push(uvPx(c, edgeUV(s, q[0] + back * q[1] * z / 6, h - (q[3] ? q[2] : q[2] + 0.07 * hash(z + 9, c[0])))));
    out.splice(out.length - 13, 0, uvPx(c, edgeUV(s, q[0] - back * q[1], h))); out.push(uvPx(c, edgeUV(s, q[0] + back * q[1], h)));
    if (q[3]) caps += 'M' + [-1, 1].map(function (g) { return uvPx(c, edgeUV(s, q[0] + g * (q[1] - 0.12), h - q[2])).map(n1).join(' '); }).join('L');
  });
  return { d: 'M' + out.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z', caps: caps ? '<path d="' + caps + '" stroke-linecap="butt"/>' : '' };
}
function armAt(l, s, d) { // where a line from the centre out is d from the border
  for (var i = 1; i < l.length; i++) { var p = l[i - 1], q = l[i], a = edgeIn(p, s), b = edgeIn(q, s); if (b <= d) { var f = (a - d) / (a - b || 1); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; } }
  return l[l.length - 1];
}
function edgeIn(p, s) { return STEP / 2 - (SIDES[s][2] ? p[1] : p[0]) * SIDES[s][3]; } // how far inside the border a spot is
function wornEdges(p, width, k) {
  var l = [], r = [], n = p.length - 1;
  p.forEach(function (q, i) {
    var a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L, e = Math.min(1, 0.45 + 0.14 * Math.min(i, n - i));
    function off(j) { return width * (0.36 + 0.3 * rough(q[0], q[1], j)) * e; }
    var o = off(k), u = off(k + 4); l.push([q[0] + y * o, q[1] - x * o]); r.push([q[0] - y * u, q[1] + x * u]);
  });
  return [l, r];
}
function roundD(p) { // a closed line through the middles of p's sides
  return p.map(function (q, i) { var a = p[(i + p.length - 1) % p.length], e = p[(i + 1) % p.length]; return (i ? '' : 'M' + n1((a[0] + q[0]) / 2) + ' ' + n1((a[1] + q[1]) / 2)) + 'Q' + n1(q[0]) + ' ' + n1(q[1]) + ' ' + n1((q[0] + e[0]) / 2) + ' ' + n1((q[1] + e[1]) / 2); }).join('') + 'z';
}
function wornD(p, w, k) { var e = wornEdges(p, w, k); return roundD(e[0].concat(e[1].reverse())); }
function rough(x, y, k) { x = Math.round(x); y = Math.round(y); return 0.6 * hash(x + k, y) + 0.4 * (0.5 + 0.5 * Math.sin(x / 13 + y / 9 + k)); } // 0 to 1
var ROUND = ['v-', 'u+', 'v+', 'u-']; // an area's sides, clockwise from its top corner
function diaPts(c) { var h = STEP / 2; return [[-h, -h], [h, -h], [h, h], [-h, h]].map(function (q) { return uvPx(c, q); }); }
// an area's own ground: out past the turf of the coast, which clips it (map.js), and in under a neighbour's clouds, but not round a corner into an open area (past: which corners have one);
// toward an open neighbour up to a wandering line both share, and a hair past it, so nothing shows between the two
function plot(c, nb, past) {
  var h = STEP / 2, N = 14, d = '', open = function (k) { var n = nb[ROUND[k % 4]]; return n !== 'sea' && n !== 'fog'; }, out = function (k) { return h + (open(k) ? 0.02 : 0.35); };
  function turn(k) { return past[k % 4] && !open(k) && !open(k + 3); }
  ROUND.forEach(function (s, k) {
    var back = k > 1 ? -1 : 1, p = [], i, fog = nb[s] === 'fog', at = function (t, o) { p.push(uvPx(c, edgeUV(s, back * t, o)).map(n1)); };
    if (turn(k) && fog) { at(-h - 0.02, h + 0.02); at(0.35 - h, h + 0.04); at(0.8 - h, out(k)); } else at(turn(k) ? -h - 0.02 : -out(k + 3), out(k)); // eased out from the corner
    for (i = 1; i < N && open(k); i++) { var t = h * (2 * i / N - 1), q = uvPx(c, edgeUV(s, back * t, h)); at(t, out(k) + SIDES[s][3] * 0.2 * (rough(q[0] + 0.2, q[1] + 0.2, 5) - 0.5) * Math.min(1, 1.6 - Math.abs(t))); }
    if (turn(k + 1) && fog) { at(h - 0.8, out(k)); at(h - 0.35, h + 0.04); at(h + 0.02, h + 0.02); } else at(turn(k + 1) ? h + 0.02 : out(k + 1), out(k));
    d += (k ? 'L' : 'M') + p[0].join(' ');
    for (i = 1; i < p.length; i++) {
      if (open(k) && i < N) d += 'Q' + p[i].join(' ') + ' ' + (i < N - 1 ? n1((+p[i][0] + +p[i + 1][0]) / 2) + ' ' + n1((+p[i][1] + +p[i + 1][1]) / 2) : p[N].join(' '));
      else if (fog && (i === 1 && turn(k) || i === p.length - 2 && turn(k + 1))) d += 'Q' + p[i].join(' ') + ' ' + p[++i].join(' ');
      else if (!open(k)) d += 'L' + p[i].join(' ');
    }
  });
  return d + 'z';
}
// calm: [x, y, r] where a river or a pier meets the sea
function coastline(edges, calm) {
  var loops = [], sand = '', turf = '';
  while (edges.length) { var l = [edges.pop()], e; while ((e = edges.findIndex(function (q) { return q[0] + '' === l[l.length - 1][1] + ''; })) >= 0) l.push(edges.splice(e, 1)[0]); loops.push(l.map(function (q) { return q[0]; })); }
  function out(k, x, y) { return calm.some(function (q) { return Math.hypot(x - q[0], y - q[1]) < q[2]; }) ? 17 : 17 - 6 * rough(x, y, 1); }
  loops.forEach(function (p) { sand += ragged(p, out); turf += ragged(p, function (k, x, y) { return Math.min(10, out(k, x, y) - 3 - 6 * rough(x, y, 2)); }); });
  return { sand: sand, turf: turf };
}
// --- footpaths: from each standing building's door to its area's yard, or to a lane that leads there.
// The way is found over a grid of the ground, 20 cells to a plot, each cell looked at only when the search reaches it.
var PATHS = new Map();
function curvePts(p, sharp) { // a line as it is drawn (Catmull-Rom through its points), in short straight pieces
  var r = [], k, t; if (sharp) return p;
  for (k = 0; k < p.length - 1; k++) {
    var A = p[k - 1] || p[k], B = p[k], Q = p[k + 1], E = p[k + 2] || Q, c1 = [B[0] + (Q[0] - A[0]) / 6, B[1] + (Q[1] - A[1]) / 6], c2 = [Q[0] - (E[0] - B[0]) / 6, Q[1] - (E[1] - B[1]) / 6];
    for (t = 0; t < 1; t += 0.25) { var m = 1 - t; r.push([m * m * m * B[0] + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t * t * t * Q[0], m * m * m * B[1] + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t * t * t * Q[1]]); }
  }
  r.push(p[p.length - 1]); return r;
}
function curveD(p) {
  var d = 'M' + n1(p[0][0]) + ' ' + n1(p[0][1]), i;
  for (i = 0; i < p.length - 1; i++) { var a = p[i - 1] || p[i], b = p[i], q = p[i + 1], e = p[i + 2] || q; d += 'C' + n1(b[0] + (q[0] - a[0]) / 6) + ' ' + n1(b[1] + (q[1] - a[1]) / 6) + ' ' + n1(q[0] - (e[0] - b[0]) / 6) + ' ' + n1(q[1] - (e[1] - b[1]) / 6) + ' ' + n1(q[0]) + ' ' + n1(q[1]); }
  return d;
}
// G: the area's ground (ENVS[land].geo): dry lines and yards a path may join, wet ones it keeps off, stepping stones, props
// hard / soft: what stands on the ground; builds: [{ id, x, y, girth, doors: [[x, y, dx, dy]] }]
// -> [{ id, p: [[x, y]...], in: how it runs on into where it ends, if it is to be drawn }]
function footpaths(c, G, hard, soft, builds, misty) {
  var N = 25, M = 2 * N + 1, dry = [], wet = [], ways = [], st = new Int8Array(M * M), dist = new Float32Array(M * M), from = new Int16Array(M * M), seen = new Int32Array(M * M), runs = 0;
  function sp(u, v) { return [c[0] + (u - v) * DX, c[1] + (u + v) * DY]; }
  function segs(list, into) { list.forEach(function (L) { var p = curvePts(L.p.map(function (q) { return sp(q[0], q[1]); }), L.sharp), k; for (k = 0; k < p.length - 1; k++) into.push([p[k][0], p[k][1], p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1], L.w / 2]); }); }
  segs(G.dry, dry); segs(G.wet, wet);
  function near(list, x, y) { // how far outside the nearest of these lines' edges (under 0: on it)
    var best = 1e9, i, s, L, t, d;
    for (i = 0; i < list.length; i++) { s = list[i]; L = s[2] * s[2] + s[3] * s[3]; t = L ? Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / L)) : 0; d = Math.hypot(x - s[0] - s[2] * t, y - s[1] - s[3] * t) - s[4]; if (d < best) best = d; }
    return best;
  }
  function yard(h, x, y) { // a round or square yard on a line
    var q = sp(h.h[0], h.h[1]), w = h.w / 2;
    if (h.sq) { var px = (x - c[0]) / DX, py = (y - c[1]) / DY; return (Math.max(Math.abs((px + py) / 2), Math.abs((py - px) / 2)) - h.sq) * 59.6 - w; }
    return (Math.hypot((x - q[0]) / (h.h[2] + w), (y - q[1]) / (h.h[3] + w)) - 1) * (h.h[3] + w);
  }
  function goal(x, y) { // how far from somewhere a path may end: a dry line or yard, or a stepping stone
    var d = near(dry, x, y), i;
    for (i = 0; i < G.yards.length; i++) if (!G.yards[i].wet) d = Math.min(d, yard(G.yards[i], x, y));
    for (i = 0; i < G.stones.length; i++) { var q = sp(G.stones[i][0], G.stones[i][1]); d = Math.min(d, Math.hypot(x - q[0], (y - q[1]) * 1.6) - 5); }
    return d;
  }
  function look(i) { // 1 open ground, 2 somewhere to end, 3 shut, 4 open but behind a sign
    var u = (Math.floor(i / M) - N) / 20, v = (i % M - N) / 20, q = sp(u, v), x = q[0], y = q[1], k;
    if (hard(x, y)) return 3;
    var hid = soft(x, y);
    if (!hid && goal(x, y) < -1.5) return 2; // it ends where it can be seen
    for (k in SIDES) { var S = SIDES[k]; if ((S[2] ? v : u) * S[3] > STEP / 2 - 0.135) return 3; }
    if (near(wet, x, y) < 5 || G.yards.some(function (h) { return h.wet && yard(h, x, y) < 5; })) return 3;
    if (G.props.some(function (p) { return /^fence/.test(p[2]) ? Math.abs(u - p[0]) < 0.45 && Math.abs(v - p[1]) < 0.16 : Math.abs(u - p[0]) * DX + Math.abs(v - p[1]) * DY < 13; })) return 3;
    return hid ? 4 : 1;
  }
  function cellOf(x, y) { var px = (x - c[0]) / DX, py = (y - c[1]) / DY, i = Math.round((px + py) * 10 + N), j = Math.round((py - px) * 10 + N); return i < 0 || j < 0 || i >= M || j >= M ? -1 : i * M + j; }
  function xyOf(i) { return sp((Math.floor(i / M) - N) / 20, (i % M - N) / 20); }
  function route(d, far) { // from a door (or out from under the building, far) by the shortest way to somewhere a path may end
    var at = function (i) { return i < 0 ? 3 : st[i] || (st[i] = look(i)); };
    var nl = Math.hypot(d[2], d[3]), nx = d[2] / nl, ny = d[3] / nl, s, k, e, f, start = -1, heap = [], end = -1, run = ++runs;
    function push(i, v) { var n = heap.length, p; heap.push([v, i]); while (n && heap[p = (n - 1) >> 1][0] > v) { heap[n] = heap[p]; n = p; } heap[n] = [v, i]; } // a small binary heap, nearest first
    function pop() { var top = heap[0], last = heap.pop(), n = 0, m = heap.length, a, b; if (m) { for (;;) { a = 2 * n + 1; b = a + 1; if (a >= m) break; if (b < m && heap[b][0] < heap[a][0]) a = b; if (heap[a][0] >= last[0]) break; heap[n] = heap[a]; n = a; } heap[n] = last; } return top; }
    for (s = 3; s < (far ? 50 : 30) && start < 0; s += 2) { k = cellOf(d[0] + nx * s, d[1] + ny * s); if (at(k) !== 3) start = k; } // out until it is clear of its own walls
    if (start < 0) return null;
    dist[start] = 0; seen[start] = run; push(start, 0);
    while (heap.length) {
      var top = pop(), cur = top[1], p; if (top[0] > dist[cur] + 0.001) continue; // an older, longer way to it
      p = xyOf(cur);
      if (at(cur) === 2 || !far && cur === start && soft(p[0], p[1]) === 2 && goal(p[0], p[1]) < -1.5) { end = cur; break; } // or the door opens onto it behind another roof
      for (e = -1; e <= 1; e++) for (f = -1; f <= 1; f++) {
        var y = cur % M + f, t = cur + e * M + f, kind; if (!(e || f) || y < 0 || y >= M || t < 0 || t >= M * M || (kind = at(t)) === 3) continue;
        var q = xyOf(t), nd = dist[cur] + Math.hypot(q[0] - p[0], q[1] - p[1]) * (kind === 4 ? 25 : 1);
        if (seen[t] !== run || nd < dist[t] - 0.01) { seen[t] = run; dist[t] = nd; from[t] = cur; push(t, nd); }
      }
    }
    if (end < 0) return null;
    var way = [end]; while (way[way.length - 1] !== start) way.push(from[way[way.length - 1]]);
    way.reverse();
    function free(i, j) { // straight from one cell to another over open ground (behind a sign only where the way already is)
      var p = xyOf(way[i]), q = xyOf(way[j]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), t, k, sign = false;
      for (k = i; k <= j; k++) if (at(way[k]) === 4) sign = true;
      for (t = 1.5; t < L; t += 1.5) { k = at(cellOf(p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L)); if (k === 3 || (k === 4 && !sign)) return false; }
      return true;
    }
    var pull = [xyOf(way[0])]; for (k = 0; k < way.length - 1; k = e) { for (e = way.length - 1; e > k + 1 && !free(k, e); e--); pull.push(xyOf(way[e])); }
    var a0 = pull[pull.length - 2] || [d[0], d[1]], b0 = pull[pull.length - 1], lo = 0, hi2 = 1; // where its last stretch meets the edge of what it ends at
    for (k = 0; k < 12; k++) { var md = (lo + hi2) / 2; if (goal(a0[0] + (b0[0] - a0[0]) * md, a0[1] + (b0[1] - a0[1]) * md) > 0) lo = md; else hi2 = md; }
    var L = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
    return { len: dist[end], p: [[d[0] - nx * 2, d[1] - ny * 2]].concat(pull.slice(0, -1)), e: [a0[0] + (b0[0] - a0[0]) * hi2, a0[1] + (b0[1] - a0[1]) * hi2], u: [(b0[0] - a0[0]) / L, (b0[1] - a0[1]) / L] };
  }
  builds.forEach(function (b) {
    var best = null, side = null;
    if (goal(b.x, b.y) < 12 || near(wet, b.x, b.y) < 3 || G.yards.some(function (h) { return h.wet && yard(h, b.x, b.y) < 3; })) { ways.push({ id: b.id, p: [[b.x, b.y]] }); return; } // it stands on the lane or yard itself, or out on the water's own crossing
    b.doors.forEach(function (d) { var r = route(d); if (r && (!best || r.len < best.len)) best = r; });
    if (!best || best.len > 60) [[-DX, DY], [DX, DY], [-1, 0], [1, 0]].forEach(function (q) { var r = route([b.x, b.y, q[0], q[1]], 1); if (r && (!side || r.len < side.len)) side = r; });
    if (side && (!best || best.len > 1.6 * side.len + 15)) best = side; // no way from a door, or only a long way round: out from its front or its side, whichever is nearest the yard
    if (!best) { // grown so far that its wall meets the yard, with no ground left between
      if (b.girth.some(function (h, i) { var x = b.x + (i - 40) * 3; return h > 0 && (goal(x, b.y - h) < 4 || goal(x, b.y + h) < 4); })) ways.push({ id: b.id, p: [[b.x, b.y]] });
      return;
    }
    var way = { id: b.id, p: best.p.concat([best.e]) }; ways.push(way);
    if (best.len >= 5 && !way.p.some(function (q, i, l) { var o = l[i - 1] || q; return [0, 0.25, 0.5, 0.75].some(function (t) { return misty(q[0] + (o[0] - q[0]) * t, q[1] + (o[1] - q[1]) * t); }); })) way.in = [best.e[0] + best.u[0] * 9, best.e[1] + best.u[1] * 9]; // not where it opens straight onto the yard, or would lead off under a cloud
  });
  return ways;
}
function lampPosts(areas, moved) {
  var at = {};
  areas.forEach(function (a) { [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (d) { var k = Math.round(a.x + d[0] * 77.5) + ' ' + Math.round(a.y + d[1] * 42.5); (at[k] = at[k] || []).push(a); }); });
  return Object.keys(at).filter(function (k) { var as = at[k]; if (moved && moved[k] === null) return false; return as.some(function (a) { return a.state !== 'fog'; }) && !as.some(function (f) { return f.state === 'fog' && as.some(function (a) { return a.state !== 'fog' && f.y > a.y; }); }); })
    .map(function (k) { var m = (moved && moved[k]) || [0, 0]; return k.split(' ').map(function (n, i) { return n1(+n + m[i]); }); });
}
// 3px cells, each marked a cell wider all round; tk also holds the "?" spans
function roomGrid(drawn, clouds, lamps, air, env, marches) {
  var S = 3, x0 = VB[0], y0 = VB[1], cw = Math.ceil(VB[2] / S) + 1, ch = Math.ceil(VB[3] / S) + 1, N = cw * ch;
  var R = { S: S, own: new Int16Array(N).fill(-1), hard: new Uint8Array(N), fog: new Uint8Array(N), tk: new Uint8Array(N), walk: new Uint8Array(N) };
  R.at = function (x, y) { var cx = Math.round((x - x0) / S), cy = Math.round((y - y0) / S); return cx < 0 || cy < 0 || cx >= cw || cy >= ch ? -1 : cy * cw + cx; };
  var D = 1;
  function cells(x, y, f) { var cx = Math.round((x - x0) / S), cy = Math.round((y - y0) / S), a, b; for (a = -D; a <= D; a++) for (b = -D; b <= D; b++) if (cx + a >= 0 && cy + b >= 0 && cx + a < cw && cy + b < ch) f((cy + b) * cw + cx + a); }
  function trace(P, closed, f) { for (var i = 0; i < P.length - (closed ? 0 : 1); i++) { var a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (var t = 0; t <= L; t += 1.5) cells(a[0] + (b[0] - a[0]) * t / (L || 1), a[1] + (b[1] - a[1]) * t / (L || 1), f); } }
  function paint(d, solid, f) {
    shapes(d).forEach(function (sh) {
      trace(sh.p, sh.z || solid, f); if (!solid) return;
      var b = spread([sh]), x, y; for (y = Math.floor(b.y0 / S) * S; y <= b.y1; y += S) for (x = Math.floor(b.x0 / S) * S; x <= b.x1; x += S) if (inside(sh.p, x, y)) cells(x, y, f);
    });
  }
  // a building's loose lines (a fence, a crane) away from its solid shapes read as something else beside it
  var hard = function (c) { R.hard[c] = 1; };
  drawn.forEach(function (t) { t.ops = t.ops.filter(function (o) { return typeof o.d === 'string' && o.d && o.st !== 'sh' && o.st !== 'clip' && o.st !== 'end' && o.st !== 'raw'; }); }); // raw: an epic's moving parts, SVG markup not a path
  // buildings drawn back to front, so a cell holds the one in front; the margin a cell wide only fills cells no building holds
  D = 0; drawn.forEach(function (t) { if (t.own >= 0) t.ops.forEach(function (o) { if (SOLID(o.st)) paint(o.d, true, function (c) { R.own[c] = t.own; }); }); });
  D = 1; drawn.forEach(function (t) { if (t.own >= 0) t.ops.forEach(function (o) { if (SOLID(o.st)) paint(o.d, true, function (c) { if (R.own[c] === -1) R.own[c] = t.own; }); }); });
  drawn.forEach(function (t) {
    t.ops.forEach(function (o) { if (t.own < 0) paint(o.d, SOLID(o.st), hard); else if (!SOLID(o.st)) paint(o.d, false, function (c) { if (R.own[c] !== t.own) hard(c); }); });
  });
  lamps.forEach(function (q) { for (var y = q[1] - 17; y <= q[1] + 5; y += S) for (var x = q[0] - 4; x <= q[0] + 4; x += S) cells(x, y, function (c) { R.hard[c] = 1; }); });
  // mist: drawn with relative q/t waves that drift 14px each way, so its whole sweep is taken
  (air.match(/class="rv-mist[^"]*" d="[^"]+"/g) || []).forEach(function (m) {
    var n = m.split('"')[3].match(/-?[\d.]+/g).map(Number), x = n[0], y = n[1], x1 = x + 28 * (n.length - 2) / 6, a, b;
    for (b = y - 11; b <= y + 6; b += S) for (a = x - 20; a <= x1 + 20; a += S) cells(a, b, function (c) { R.hard[c] = 1; });
  });
  clouds.forEach(function (f) { var x, y, m = f[2] + 3; for (y = f[1] - m; y <= f[1] + m; y += S) for (x = f[0] - m; x <= f[0] + m; x += S) if (Math.hypot(x - f[0], y - f[1]) < m) { var c = R.at(x, y); if (c >= 0) R.fog[c] = 1; } });
  // walkers: a bead is about 20 wide and 18 tall around the point that walks its route
  function band(x, y) { for (var b = y - 16; b <= y + 5; b += S) for (var a = x - 10; a <= x + 10; a += S) { var c = R.at(a, b); if (c >= 0) R.walk[c] = 1; } }
  (env.match(/<animateMotion[^>]* path="[^"]+"/g) || []).forEach(function (am) {
    shapes(/ path="([^"]+)"/.exec(am)[1]).forEach(function (sh) { for (var i = 0; i < sh.p.length - 1; i++) { var a = sh.p[i], b = sh.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (var t = 0; t <= L; t += 3) band(a[0] + (b[0] - a[0]) * t / (L || 1), a[1] + (b[1] - a[1]) * t / (L || 1)); } });
  });
  marches.forEach(function (p) { p.forEach(function (q) { band(q[0], q[1]); }); });
  R.take = function (shape) { shape.forEach(function (P) { var b = spread([{ p: P }]), x, y; for (y = b.y0; y <= b.y1; y += S) for (x = b.x0; x <= b.x1; x += S) if (inside(P, x, y)) { var c = R.at(x, y); if (c >= 0) R.tk[c] = 1; } }); };
  return R;
}
var PLACED = new Map(), WALKS = new Map();
// how far a building's drawing reaches over the ground before and behind its centre line, for each 3px across it (with a sheep's half width to spare)
function girthOf(ops, x, y) {
  var low = [], out = [], a, b, i, k;
  ops.forEach(function (o) { if (typeof o.d === 'string' && o.st !== 'raw' && o.st !== 'end') shapes(o.d).forEach(function (s) { s.p.forEach(function (q) { var k = Math.round((q[0] - x) / 3) + 40; if (q[1] > y - 3) low[k] = Math.max(low[k] || 0, q[1] - y); }); }); });
  for (a = 0; a < low.length; a++) if (low[a] != null) for (b = a; b < low.length; b++) if (low[b] != null) for (i = a; i <= b; i++) for (k = i - 2; k <= i + 2; k++) out[k] = Math.max(out[k] || 0, low[a] + (low[b] - low[a]) * (i - a) / (b - a || 1));
  return out;
}
// a hanging sign on a bracket square off a front wall: beside a door if it can, its board clear of the ground and of all but its own building
function hangSpot(p, id, t, room, sees) {
  var w = textW(t) * FS + 3, h = CAP * FS + 3, holes = p.holes || [], g = p.paint, best = null, nu = Math.ceil((w + 2) / 3), nv = Math.ceil((h + 2) / 3);
  function on(o, x, y, m) { var b = o.y + o.k * (x - o.x); return Math.abs(x - o.x) < o.w / 2 + m && y < b + m && y > b - o.h - m; }
  // each front wall: [left foot x, y, right end x, slope, facing, height, a round tower's sizes, cost]; a tower's two faces point as a box's walls do
  var faces = [];
  (p.boxes || []).forEach(function (bx) {
    var c = cor(bx[0], bx[1], bx[2], bx[3]), s = bx[7], X = function (x) { return bx[5] + x * s; }, Y = function (y) { return bx[6] + y * s; };
    faces.push([X(c.Lx), Y(c.Ly), X(c.Fx), K, -1, bx[4] * s, null, 0], [X(c.Fx), Y(c.Fy), X(c.Rx), -K, 1, bx[4] * s, null, 0]);
  });
  (p.cyls || []).forEach(function (cy) { [-1, 1].forEach(function (sd) { faces.push([cy[5] + cy[0] * cy[7], cy[6] + cy[1] * cy[7], 0, -sd * K, sd, cy[4] * cy[7], cy, 0]); }); });
  // a building drawn without them: any upright of its own along its front, each side of its nearest point
  var cols = [], front = null, i, j;
  for (i = 0; g && i < g.w; i++) for (j = g.h - 1; j >= 0; j--) if (g.bits[j * g.w + i]) { cols.push([g.x0 + i * g.S, g.y0 + j * g.S]); if (!front || cols[cols.length - 1][1] > front[1]) front = cols[cols.length - 1]; break; }
  cols.forEach(function (q) { var top = q[1]; while (onG(g, q[0], top - g.S)) top -= g.S; [-1, 1].forEach(function (sd) { faces.push([q[0] - 2.5, q[1], q[0] + 2.5, -sd * K, sd, q[1] - top, null, (q[0] < front[0]) === (sd < 0) ? 15 : 25]); }); });
  function pass(loose, any) { faces.forEach(function (f) { if (!f[7] !== !any) return;
    var x0 = f[0], y0 = f[1], x1 = f[2], k = f[3], sd = f[4], kb = sd * K, H = f[5], R = f[6], s = R ? R[7] : 1;
    var here = holes.filter(function (o) { return o.k * k > 0 && o.x > x0 && o.x < x1 && Math.abs(o.y - (y0 + k * (o.x - x0))) <= H; }), doors = here.filter(function (o) { return o.door; });
    var hi = f[7] || !R && !loose ? H + 12 : loose ? H : H - 3, z0 = Math.min(f[7] || loose ? hi : H - 3, Math.max(h + 5.5, doors.length ? doors[0].h + 2 : 0)), f0 = R ? x0 - R[2] * s : f[7] ? -1e9 : x0, f1 = R ? x0 + R[2] * s : f[7] ? 1e9 : x1; // the wall's own width
    // higher up a tall wall when that clears what stands in front, lower on a short one under its eaves; a gable counts as wall
    [0, 4, 8, 12, 16, 20, 24, -3, -6].forEach(function (dz) { var z = z0 + dz; if (z < (loose ? 0 : 3) || z > hi) return;
      var r = R ? (R[2] + (R[3] - R[2]) * z / H) * s / Math.SQRT2 : 0, bx = R ? x0 + sd * r : x0, by = y0 + K * r, ex = R ? bx : x1; // a round wall's radius at that height
      for (var ax = R ? bx : bx + 2.5; ax <= (R ? bx : ex - 2.5); ax += 2) {
        // with no wall that tall, a short pole stands on top of the building and carries the bracket
        var base = by + k * (ax - bx), ay = base - z, foot = f[7] && z > H - 3 ? base - H + 2 : ay, cl = room.at(ax, foot);
        if (cl < 0 || (loose > 1 ? [[0, 0]] : [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]).some(function (d) { var v = onG(g, ax + d[0], foot + d[1]), c = room.at(ax + d[0], foot + d[1]); return !v || v > 1 && !loose && foot === ay || loose < 2 && room.own[c] !== id; }) || !loose && (room.hard[cl] || here.some(function (o) { return on(o, ax, ay, 1.5); }))) continue;
        for (var a = 2 + w / 2; a < 13 + w / 2; a += 5) { // a longer bracket when a short one is in the way or over its building
        var L = 2 * a + 1, x = ax + sd * a, y = ay + K * a + 2.1 + (h + 2) / 2, bad = 0, lim = best ? best.sc : Infinity;
        var cost = f[7] + (doors.length ? Math.min.apply(null, doors.map(function (o) { return Math.abs(ax - o.x) - o.w / 2; })) : 15 + Math.abs(ax - (sd < 0 ? ex : bx)) * 0.3) // by a door, else by the front corner
          + Math.max(0, 4.5 - (z - 1.5 - h - 2)) * 10 + Math.abs(z - z0) * 0.5 + (a - 2 - w / 2) * 1.5 + (foot > ay ? 10 + foot - ay : 0); // clear of the ground, but no higher than it needs
        for (var q = 0, nb = (nu + 1) * (nv + 1); q < nb + 9 && bad * 1e4 + cost < lim; q++) {
          var px, py;
          if (q < nb) { var u = Math.floor(q / (nv + 1)) / nu - 0.5; px = x + u * (w + 4); py = y + ((q % (nv + 1)) / nv - 0.5) * (h + 4) + kb * u * (w + 4); }
          else if (q < nb + 6) { px = ax + sd * (q - nb) * L / 5; py = ay + K * Math.abs(px - ax); }
          else { px = ax; py = ay + (foot - ay) * (q - nb - 5) / 4; }
          var cc = room.at(px, py); if (cc < 0) { bad += 1e3; continue; }
          var o = room.own[cc], fy = R ? y0 + K * R[2] * s : base + k * (px - ax);
          bad += room.fog[cc] * 1e3 + room.tk[cc] * 10 + room.hard[cc] + (o !== -1 && o !== id ? 10 : 0); // the fog, another building or sign, then a lamp, tree or mist
          if (room.walk[cc]) cost += 2;
          if (holes.some(function (o) { return on(o, px, py, 0); })) cost += 9; // over its own door or a window
          else if (o === id && onG(g, px, py) && !(!f[7] && px > f0 - 1 && px < f1 + 1 && py < fy + 1 && py > fy - H - 1)) cost += 2; // over a part of its own that may stand in front
          if (o === id && onG(g, px, py)) cost += 6; // it hides less of its building the further out it hangs
        }
        if ((!best || bad * 1e4 + cost < best.sc) && (loose > 2 || sees(ax, foot))) best = { sc: bad * 1e4 + cost, x: x, y: y, w: w, h: h, k: kb, ax: ax, ay: ay, foot: foot, sd: sd, wk: k, L: L, gy: base + K * a }; // gy: the ground under the board
        }
      }
    });
  }); }
  pass(); if (!best || best.sc >= 40) pass(0, 1); if (!best || best.sc >= 1e7) { var b0 = best; best = null; pass(1); pass(1, 1); if (!best) { pass(2); pass(2, 1); } if (!best) { pass(3); pass(3, 1); } if (best) best.sc += 1e5; if (b0 && (!best || b0.sc < best.sc)) best = b0; } // a wall with a lamp or a neighbour in the way beats none, but not one in the fog or crowded out
  if (!best) return null;
  var b = best; if (b.sc >= 1e4) b.tight = 1; delete b.sc; // nowhere clear of everything else, or off its walls
  b.L = Math.abs(b.x - b.ax) + b.w / 2 + 3; // the bar ends just past its board
  var arm = [[b.ax, b.ay - 0.6], [b.ax + b.sd * b.L, b.ay + K * b.L - 0.6], [b.ax + b.sd * b.L, b.ay + K * b.L + 0.6], [b.ax, b.ay + 0.6]];
  b.P = corners(b.x, b.y, b.w + 4, b.h + 4, b.k); b.arm = arm; // P and post: the board and bracket out to their ink, which a name tag keeps off
  var all = b.P.concat(arm), xs = all.map(function (q) { return q[0]; }), ys = all.map(function (q) { return q[1]; });
  b.face = [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)]; b.box = b.face.slice(); b.post = [[b.ax, b.ay - 1.6], [arm[1][0], arm[1][1] - 1], [arm[2][0], arm[2][1] + 1], [b.ax, b.ay + 1.6]];
  b.d = para(b.x, b.y, b.w + 2, b.h + 2, b.k) + 'M' + arm.map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'z' + (b.foot > b.ay ? para(b.ax, (b.ay + b.foot) / 2, 1.4, b.foot - b.ay, 0) : '');
  room.take([corners(b.x, b.y, b.w + 8, b.h + 8, b.k), arm.map(function (q, i) { return [q[0], q[1] + (i < 2 ? -2 : 2)]; })]); // the bracket taken wide enough for the grid to see it
  return b;
}
function hangOps(b, t) {
  var e = b.w / 2 - 1.5, top = b.y - b.h / 2 - 1;
  return [{ st: 'k', d: para(b.ax + b.sd * b.L / 2, b.ay + K * b.L / 2, b.L, 1.2, b.k) + (b.foot > b.ay ? para(b.ax, (b.ay + b.foot) / 2, 1.6, b.foot - b.ay + 1, 0) : para(b.ax, b.ay + 0.4, 1.4, 4, b.wk)) +
      para(b.x - e, top - 1.2 - b.k * e, 0.8, 2.4, 0) + para(b.x + e, top - 1.2 + b.k * e, 0.8, 2.4, 0) + para(b.x, b.y, b.w + 2, b.h + 2, b.k) },
    { st: 'p', d: para(b.x, b.y, b.w, b.h, b.k) }, { st: 'k', d: digits(t, b.x, b.y + CAP * FS / 2, FS, b.k) }];
}

// st: { done: areas that have earned the next one, open: areas in the order their fog lifted (default 0, 1, 2...), cur: [levels of the 5 buildings in the area being built], fresh: {k: 1}, jump: k, worn: {id: n}, alive, lift,
//   sign: {id: [number, board colour, text colour]} }
function hamlet(st) {
  function gid(a, k) { var t = typeof AREA_GROUPS !== 'undefined' ? AREA_GROUPS : st.groups; return t ? t[a][k] : ''; }
  var isle = st.isle || 0, done = st.done || 0, open = st.open || AREAS.slice(0, 20 * (isle + 1)).map(function (A, i) { return i; }), cur = st.cur || [0, 0, 0, 0, 0], things = [], plots = [], areas = [], secrets = [], epics = [], rise = [], lift = [], clouds = [], bridge = null, mist = [];
  var ways = [], env = '', soil = '', air = '', links = '', css = {}, lit = '', marks = '', shore = [], calm = [], glows = [], tuft = '', flowerY = '', flowerP = '', ripple = '', i;
  VB = VIEW[isle];
  function thing(x, y, draw, fog) { things.push({ x: x, y: y, draw: draw, fog: fog }); }
  // each side's neighbour: 'sea' (no cell), 'fog' (not open yet) or its land
  var cellAt = {}, ends = {}, mid = {}; CELLS.forEach(function (q, b) { cellAt[q] = b; });
  function rankOf(b) { var r = open.indexOf(b); return r < 0 ? 99 : r; }
  function across(a, s) { var b = cellAt[[CELLS[a][0] + SIDES[s][0], CELLS[a][1] + SIDES[s][1]]]; return b == null ? -1 : b; }
  function sides(a) { var nb = {}; Object.keys(SIDES).forEach(function (s) { var b = across(a, s); nb[s] = b < 0 ? 'sea' : rankOf(b) > done ? 'fog' : AREAS[b].land; }); return nb; }
  function endsOf(a) { var E = ENVS[AREAS[a].land]; return ends[a] || (ends[a] = E && E.edges ? E.edges(sides(a)) : {}); }
  var meld = {};
  function melded(a, s) {
    var k = a + s, b = across(a, s), r = null; if (k in meld) return meld[k];
    if (b >= 0 && rankOf(a) <= done && rankOf(b) <= done) {
      var x = endsOf(a)[s] || [], y = endsOf(b)[OPP[s]] || [], dry = function (e) { return !e.water && !e.stones && !e.pier && !e.mouth; };
      if (x.length === 1 && y.length === 1 && dry(x[0]) && dry(y[0]) && Math.abs(x[0].t - y[0].t) < 0.02) r = { b: b, W: y[0].layers[0][1], W1: y[0].layers[1][1], w: x[0].layers[0][1] };
    }
    return meld[k] = r;
  }
  function joined(a, s) {
    var b = across(a, s), dry = function (e) { return !e.water && !e.pier && !e.mouth; }, x, y;
    if (b < 0 || rankOf(a) > done || rankOf(b) > done) return null;
    (endsOf(a)[s] || []).filter(dry).forEach(function (e) { (endsOf(b)[OPP[s]] || []).filter(dry).forEach(function (f) { if (Math.abs(e.t - f.t) < 0.02) { x = e; y = f; } }); });
    return x && { b: b, e: x, f: y };
  }
  function lvOf(a, k) { var rank = rankOf(a); return st.lv ? st.lv[a][k] : rank < done ? 20 : rank === done ? cur[k] || 0 : 0; }
  AREAS.forEach(function (A, a) {
    if (A.isle !== isle) return; // one island to a drawing
    var rank = open.indexOf(a) < 0 ? 99 : open.indexOf(a), cell = CELLS[a], cu = (cell[0] + cell[1]) / 2 * STEP, cv = (cell[1] - cell[0]) / 2 * STEP, c = gp(cu, cv), h = STEP / 2, sum = 0;
    var dia = diaPts(c);
    ROUND.forEach(function (s, k) {
      if (across(a, s) >= 0) return;
      shore.push([dia[k], dia[(k + 1) % 4]].map(function (p) { return p.map(Math.round); }));
      var E = ENVS[A.land]; ((E && E.edges && E.edges(sides(a))[s]) || []).forEach(function (e) { if (e.mouth || e.pier) calm.push(uvPx(c, edgeUV(s, e.t, h)).concat(e.layers[0][1] / 2 + 24)); });
      if (a === BRIDGE.from && s === 'v+' || a === PORT && s === 'v-') calm.push(uvPx(c, edgeUV(s, BRIDGE.t, h)).concat(48)); // the bridge's ends
    });
    if (rank > done || (rank === done && st.lift)) { // one cloud per area: ink rim first, then the paper, so the puffs merge
      var rim = '', body = '';
      puffs(cu, cv).forEach(function (p) { rim += CI(p[0], p[1], p[2] + 2.5); body += CI(p[0], p[1], p[2]); if (rank > done) clouds.push([p[0], p[1], p[2] + 2.5]); });
      if (rank === done) lift.push({ st: 'k', d: rim }, { st: 'p', d: body }); else thing(c[0], c[1] + DY, function (g) { add(g, 'k', rim); add(g, 'p', body); }, 1);
    }
    if (rank > done) {
      areas[a] = { i: a, name: A.name, land: A.land, x: Math.round(c[0]), y: Math.round(c[1]), state: 'fog', words: 0 };
      return;
    }
    var E = ENVS[A.land], nb = sides(a), met = {}, past = ROUND.map(function (s, k) { var p = SIDES[s], q = SIDES[ROUND[(k + 3) % 4]], b = cellAt[[cell[0] + p[0] + q[0], cell[1] + p[1] + q[1]]]; return b != null && rankOf(b) <= done; }); mid[a] = c;
    ROUND.forEach(function (s) { met[s] = joined(a, s); });
    var ship = !!(E && E.ship) && A.plots.some(function (P, k) { return gid(a, k) === E.ship && lvOf(a, k) > 0; }); // a ship calls only once the area's shipyard stands
    if (E) { soil += '<path clip-path="url(#turf)" d="' + plot(c, nb, past) + '" fill="' + E.col + '" stroke="none"/>'; env += E.ground(c, a, nb, ship, met); air += E.air(c, a); E.things(c, thing, nb, ship); css[E.css] = 1; if (E.glow) glows.push(E.glow(c, a, nb)); endsOf(a); if (E.links) links += E.links(c, a, nb, ship); }
    A.plots.forEach(function (P, k) {
      var o = SPOTS[a][k], q = gp(cu + o[0], cv + o[1]), id = a + '-' + k, lv = st.lv ? st.lv[a][k] : rank < done ? 20 : cur[k] || 0, fresh = !!(st.fresh && (st.fresh[id] || (rank === done && st.fresh[k])));
      var isLit = lv > 0 && (st.lit ? !!st.lit[id] : fresh || (rank < done && (a + k) % 3 === 0)), worn = (st.worn && st.worn[id]) || 0;
      function draw(g) { g.s *= lv >= 15 ? 0.8 : lv >= 10 ? 0.88 : 1; drawPlot(g, P.type, A.sec, lv, isLit, worn, gid(a, k)); }
      sum += lv;
      var tk = things.length, r0 = rise.length;
      if (lv > 0) {
        if (st.jump === id || (rank === done && st.jump === k)) { var rg = pen(q[0], q[1], 1, rise); draw(rg); lit += rg.lit; } else thing(q[0], q[1], draw);
      } else {
        var m = [gp(cu + o[0] - 0.27, cv + o[1] - 0.27), gp(cu + o[0] + 0.27, cv + o[1] - 0.27), gp(cu + o[0] + 0.27, cv + o[1] + 0.27), gp(cu + o[0] - 0.27, cv + o[1] + 0.27)];
        marks += 'M' + m.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z';
        thing(q[0], q[1] - 6, function () {}); // an empty lot is only its marked ground: what goes there is a surprise
      }
      var group = gid(a, k), kind = P.roots[0][0] + ' ' + HOME[A.sec];
      plots.push({ id: id, group: group, a: a, k: k, name: kind.charAt(0).toUpperCase() + kind.slice(1), type: P.type, roots: P.roots, n: lv, stage: stageOf(lv), built: lv > 0, done: lv >= 20,
        lit: isLit, worn: worn, fresh: fresh, x: Math.round(q[0]), y: Math.round(q[1]), area: A.name });
      if (things.length > tk) things[tk].own = plots[plots.length - 1]; else { var rp = plots[plots.length - 1]; rp.rops = rise.slice(r0); rp.girth = girthOf(rp.rops, q[0], q[1]); rp.paint = paintGrid(rise.slice(r0)); rp.risen = 1; rp.holes = rg.holes; rp.boxes = rg.boxes; rp.cyls = rg.cyls; rp.body = rise.slice(r0).filter(function (o) { return typeof o.d === 'string' && SOLID(o.st); }).map(function (o) { return o.d; }).join(''); }
    });
    var EP = EPICS[a], es = st.epics && st.epics[a];
    if (EP) { // the area's epic stands at the back; until it is won its plot has only the map's "?" tag
      var eq = gp(cu + EP.at[0], cv + EP.at[1]), ed = function (g) { g.s *= 0.65; EP.draw(g, es === 'dark'); };
      if (es && st.epicRise === a) { var eg = pen(eq[0], eq[1], 1, rise); ed(eg); lit += eg.lit; }
      else if (es) { thing(eq[0], eq[1], ed); things[things.length - 1].part = 'e' + a; }
      epics.push({ a: a, x: Math.round(eq[0]), y: Math.round(eq[1]), built: !!es, dark: es === 'dark' });
    }
    (LAND[A.land] || LAND.plain).forEach(function (deco, k) {
      var q = gp(cu + DECO[k][0], cv + DECO[k][1]);
      if (k === 2 && A.secret) { // a secret lot: found once every building here is full
        secrets.push({ a: a, x: Math.round(q[0]), y: Math.round(q[1]), found: sum >= 100 });
        thing(q[0], q[1], sum >= 100 ? function (g) { g.s *= 0.8; SPECIAL.folly(g); } : sign);
      } else if (deco && !E) thing(q[0], q[1], function (g) { deco(g); });
      if (E) return; // an area's environment brings its own props and ground
      var tx = Math.round(q[0] + (hash(a, k) - 0.5) * 60), ty = Math.round(q[1] + (hash(k, a) - 0.5) * 30);
      if (k % 2) tuft += 'M' + (tx - 4) + ' ' + (ty - 5) + 'l3 6l3 -8l3 8l3 -5'; else if (k) flowerY += CI(tx, ty, 2.5); else flowerP += CI(tx, ty, 2.5);
    });
    if (!E && st.alive && (sum > 0 || a === 0)) [[0.32, 0.3, BLUE], [-0.3, -0.36, RED]].forEach(function (f, k) {
      if ((a + k) % 3 !== 2) { var q = gp(cu + f[0], cv + f[1]); thing(q[0], q[1], function (g) { person(g, f[2]); }); }
    });
    areas[a] = { i: a, name: A.name, land: A.land, x: Math.round(c[0]), y: Math.round(c[1]), state: rank < done ? 'done' : 'cur', words: sum };
  });
  if (isle && st.bridge) { // drawn from the middle of its span, so all that stands on the far shore is in front of it
    var ba = CELLS[BRIDGE.from], bu = (ba[0] + ba[1]) / 2 * STEP, bv = (ba[1] - ba[0]) / 2 * STEP, bm = gp(bu + BRIDGE.t, bv + 1.25), bx = bm[0] - 155, by = bm[1] + 85, rises = st.epicRise === 'bridge';
    if (st.bridge === 'fog' || rises) [2.75, 5.1].forEach(function (d) { // the areas' own fog, over the strait
      var rim = '', body = ''; puffs(bu, bv + d).forEach(function (p) { rim += CI(p[0], p[1], p[2] + 2.5); body += CI(p[0], p[1], p[2]); mist.push([p[0], p[1], p[2] + 2.5]); });
      if (rises) lift = lift.length ? [{ st: 'k', d: lift[0].d + rim }, { st: 'p', d: lift[1].d + body }] : [{ st: 'k', d: rim }, { st: 'p', d: body }];
      else thing(gp(bu, bv + d)[0], gp(bu, bv + d)[1] + DY, function (g) { add(g, 'k', rim); add(g, 'p', body); }, 1);
    });
    if (rises) { var bg = pen(bx, by, 1, rise); BRIDGE.draw(bg); lit += bg.lit; }
    else if (st.bridge === 'built') { thing(bx, by, BRIDGE.draw); things[things.length - 1].part = 'bridge'; }
    if (st.bridge === 'built') bridge = { x: Math.round(bx), y: Math.round(by), hollow: BRIDGE.hollow(pen(bx, by, 1)) };
  }
  // a lamp post stands at the middle of each side, or steps along it to the nearest spot clear of everything that crosses there
  var moved = {};
  Object.keys(ends).forEach(function (a) {
    a = +a; var c = mid[a];
    Object.keys(SIDES).forEach(function (s) {
      var b = across(a, s), S = SIDES[s], all = (ends[a][s] || []).concat(b >= 0 && ends[b] ? ends[b][OPP[s]] || [] : []), t = 0, i;
      var px = Math.round(c[0]) + (S[2] ? -S[3] : S[3]) * 77.5, py = Math.round(c[1]) + S[3] * 42.5, dx = S[2] ? 62 : -62;
      if (melded(a, s) || !joined(a, s) && !(ends[a][s] || []).some(function (e) { return e.pier; })) { moved[Math.round(px) + ' ' + Math.round(py)] = null; return; } // a lamp post stands by a path or a pier, and a paved lane needs none
      function clear(t) {
        if (bridge && a === PORT && s === 'v-' && Math.abs(t - BRIDGE.t) < 0.4) return false; // the bridge lands here
        return all.every(function (e) { return Math.abs(t - e.t) > (e.stones ? 0.16 : Math.max(halfT(e.layers[0][1]) + 0.1, e.water ? 0.44 : 0)); }) && // a liquid has a bridge, a slab or a gate over it
          things.concat(epics).every(function (h) { return h.fog || Math.abs(h.x - px - dx * t) > 22 || h.y - py - 34 * t < -11 || h.y - py - 34 * t > 24; }); // nor on or behind a rock, a gate or a tree
      }
      for (i = 0; i < 44 && !clear(t); i++) t = (i % 2 ? -1 : 1) * 0.04 * (Math.floor(i / 2) + 1);
      if (t) moved[Math.round(Math.round(c[0]) + (S[2] ? -S[3] : S[3]) * 77.5) + ' ' + Math.round(Math.round(c[1]) + S[3] * 42.5)] = [(S[2] ? 62 : -62) * t, 34 * t];
    });
  });
  var lp = lampPosts(areas, moved);
  for (i = 0; i < 70; i++) { var rx = Math.round(VB[0] + hash(i, 21) * VB[2]), ry = Math.round(VB[1] + hash(i, 23) * VB[3]); if (!isle || rx < 20 || ry > 1110) ripple += 'M' + rx + ' ' + ry + 'l9 4'; } // the far side's drawing lies over the first side's land
  // walking sheep, and a procession, pass in front of some things and behind others, so between each two things near them there is a layer to fill once their way is known
  var folds = [];
  AREAS.forEach(function (A, a) {
    if (!mid[a] || !ENVS[A.land] || !ENVS[A.land].flock && !ENVS[A.land].march) return;
    var c = mid[a], F = { a: a, c: c, ys: [], layers: [] };
    things.forEach(function (t) { if (Math.abs(t.x - c[0]) < 240 && Math.abs(t.y - c[1]) < 90 && !F.ys.some(function (y) { return Math.abs(y - t.y) < 0.005; })) F.ys.push(t.y); });
    F.ys.sort(function (p, q) { return p - q; });
    F.ys.concat(1e9).forEach(function (y, i) { var o = { st: 'raw', d: '' }; F.layers.push(o); things.push({ y: y === 1e9 ? F.ys[i - 1] + 0.01 : y - 0.01, fold: o }); });
    folds.push(F);
  });
  var gaps = null; // the same for the villagers, over the whole side (st.folk: whose turn it is to be out; without it nobody is)
  if (st.folk != null) {
    gaps = { ys: things.map(function (t) { return t.fold ? null : t.y; }).filter(function (y) { return y != null; }).sort(function (p, q) { return p - q; }).filter(function (y, i, all) { return !i || y - all[i - 1] > 0.005; }), ops: [] };
    gaps.ys.concat(1e9).forEach(function (y) { var o = { st: 'raw', d: '', folk: 1 }; gaps.ops.push(o); things.push({ y: y - 0.01, fold: o }); });
  }
  things.sort(function (a, b) { return a.y - b.y; });
  var ops = [];
  var drawn = [];
  var parts = {}; // each standing building's own drawing, by plot id ('e' + area for an epic): { ops, at: its place in depth }
  var depth = []; // per thing, back to front: its lit parts and its filled body, so the night layer can hide what stands behind
  things.forEach(function (t) {
    if (t.fold) { ops.push(t.fold); return; }
    var n0 = ops.length, g = pen(t.x, t.y, 1, ops), body = '';
    t.draw(g); lit += g.lit;
    var mine = ops.slice(n0), pid = t.own ? t.own.id : t.part;
    if (pid && mine.length) parts[pid] = { ops: mine, at: depth.length, holes: g.holes || [] };
    if (!t.fog) drawn.push({ own: t.own ? plots.indexOf(t.own) : -1, ops: mine }); // the fog grid has the clouds
    if (t.own) { t.own.mine = mine; t.own.paint = paintGrid(mine); t.own.girth = girthOf(mine, t.x, t.y); t.own.end = ops.length; t.own.holes = g.holes; t.own.boxes = g.boxes; t.own.cyls = g.cyls; t.own.di = depth.length; }
    for (var j = n0; j < ops.length; j++) if (SOLID(ops[j].st)) body += ops[j].d;
    depth.push({ x: t.x, y: t.y, lit: g.lit, body: body });
    if (t.own) t.own.body = body;
  });
  if (st.sign) {
    // where the signs go depends only on what is drawn and where the fog is, not on the numbers, lit windows or the hour
    var size = drawn.reduce(function (n, t) { return t.ops.reduce(function (m, o) { return m + (typeof o.d === 'string' ? o.d.length : 0); }, n + 1); }, 0); // what the signs keep clear of
    var pkey = JSON.stringify([done, open, !!st.alive, size, plots.map(function (p) { var s = st.sign[p.id]; return [p.group, p.n, p.worn, s ? s[0].length : -1]; })]);
    var placed = PLACED.get(pkey);
    if (!placed) {
      plots.forEach(function (p, i) { if (p.rops) drawn.push({ own: i, ops: p.rops }); });
      var room = roomGrid(drawn, clouds, lp, air, env, [].concat.apply([], folds.map(function (F) { return marchOf(F.a, []); })));
      secrets.forEach(function (x) { if (!x.found) room.take([[[x.x - 16, x.y - 2], [x.x + 16, x.y - 2], [x.x + 16, x.y + 24], [x.x - 16, x.y + 24]]]); });
      epics.forEach(function (e) { if (!e.built) for (var ty = e.y - 18; ty <= e.y + 4; ty++) for (var tx = e.x - 11; tx <= e.x + 11; tx++) { var tc = room.at(tx, ty); if (tc >= 0) room.hard[tc] = 1; } }); // the map's "?" tag sits there: signs keep off it where they can
      placed = {};
      // the middle plot of each area first: it has the least open ground around it
      plots.map(function (p, id) { return id; }).sort(function (a, b) { return ((plots[a].k !== 2) - (plots[b].k !== 2)) || a - b; }).forEach(function (id) {
        var p = plots[id], s = st.sign[p.id];
        if (s && p.n) placed[p.id] = hangSpot(p, id, s[0], room, function (x, y) { // exactly on its own drawing, with nothing drawn later over it
          return (p.di == null ? [{ body: p.body }] : depth.slice(p.di)).every(function (d, j) {
            if (!d.sh) { d.sh = shapes(d.body || ''); d.sh.forEach(function (q) { q.b = spread([q]); }); d.bb = spread(d.sh); }
            if (j && (x < d.bb.x0 || x > d.bb.x1 || y < d.bb.y0 || y > d.bb.y1)) return true;
            return (!j) === d.sh.some(function (q) { return x >= q.b.x0 && x <= q.b.x1 && y >= q.b.y0 && y <= q.b.y1 && inside(q.p, x, y); });
          });
        });
      });
      PLACED.set(pkey, placed); if (PLACED.size > 8) PLACED.delete(PLACED.keys().next().value);
      depth.forEach(function (d) { delete d.sh; delete d.bb; });
    }
    plots.forEach(function (p) {
      var s = st.sign[p.id], b = placed[p.id];
      if (!s || !b) return;
      p.sign = Object.assign({}, b);
      p.body = (p.body || '') + b.d; // the tap outline goes with the building's, so what stands in front still wins
      var o = hangOps(b, s[0]);
      if (parts[p.id]) parts[p.id].ops = parts[p.id].ops.concat(o);
      if (p.risen) rise.push.apply(rise, o); else ops.splice.apply(ops, [p.end, 0].concat(o));
      plots.forEach(function (q) { if (q.end > p.end) q.end += o.length; });
    });
  }
  function marchOf(a, list) { // the ways a procession walks there, along the lanes as they were laid
    var M = ENVS[AREAS[a].land].march, lanes = {}; if (!M) return [];
    Object.keys(endsOf(a)).forEach(function (s) {
      lanes[s] = []; list.forEach(function (t) {
        var end = uvPx(mid[a], edgeUV(s, 0, STEP / 2)); if (t.a !== a && t.b !== a || !t.p.some(function (q) { return Math.hypot(q[0] - end[0], q[1] - end[1]) < 24; })) return;
        lanes[s] = t.a === a ? t.p : t.p.slice().reverse();
      });
    });
    return M.routes(mid[a], lanes);
  }
  var worn = trails(), marches = [], torches = [];
  function landOf(a, walk) { // an area's ground with its worn lanes where they were laid
    var E = ENVS[AREAS[a].land]; if (!E || !E.geo) return null;
    var G = E.geo(sides(a)), c = mid[a], mine = worn.list.filter(function (t) { return t.a === a || t.b === a; });
    G.dry = G.dry.filter(function (L) { return walk || !L.worn; }).concat(mine.map(function (t) { return { p: t.p.filter(function (q, i) { return i % 3 === 0 || i === t.p.length - 1; }).map(function (q) { var x = (q[0] - c[0]) / DX, y = (q[1] - c[1]) / DY; return [(x + y) / 2, (y - x) / 2]; }), w: 13, verge: 30, col: G.foot.col, ext: 4 }; }));
    return G;
  }
  // a footpath from each standing building's door to its area's lane, laid on the ground once the buildings and signs are known
  areas.forEach(function (A) {
    var a = A.i, E = ENVS[A.land], c = mid[a]; if (!c || !E || !E.geo) return;
    var all = plots.filter(function (p) { return p.a === a; }), built = all.filter(function (p) { return p.n && p.girth; }), e = epics.filter(function (q) { return q.a === a; })[0]; if (!built.length) return;
    var fog = clouds.filter(function (f) { return Math.abs(f[0] - c[0]) < 170 + f[2] && Math.abs(f[1] - c[1]) < 100 + f[2]; });
    var posts = lp.filter(function (q) { return Math.abs(q[0] - c[0]) < 170 && Math.abs(q[1] - c[1]) < 100; });
    function hard(x, y) { // nothing may be laid here: under a building, on an empty lot, at a lamp post or where the epic stands
      for (var i = 0; i < all.length; i++) { var p = all[i]; if (p.n ? Math.abs(y - p.y) < p.girth[Math.round((x - p.x) / 3) + 40] - 3 : Math.abs(x - p.x) / DX + Math.abs(y - p.y) / DY < 0.78) return true; }
      return posts.some(function (q) { return Math.abs(x - q[0]) < 5 && Math.abs(y - q[1]) < 4; }) || !!(e && Math.hypot(x - e.x, (y - e.y) / K) < (e.built ? 27 : 9));
    }
    function misty(x, y) { return fog.some(function (f) { return Math.hypot(x - f[0], y - f[1]) < f[2] + 5; }); }
    function soft(x, y) { // behind a building or under a cloud (2) or a hanging sign (1), where it would not be seen: only if there is no other way
      return built.some(function (p) { return onG(p.paint, x, y); }) || misty(x, y) ? 2 : built.some(function (p) { var s = p.sign && p.sign.box; return s && x + 3 > s[0] && x - 3 < s[2] && y + 3 > s[1] && y - 3 < s[3]; }) ? 1 : 0;
    }
    var G = landOf(a), key = JSON.stringify([a, G.dry, sides(a), e && [e.x, e.y, e.built], posts, fog, all.map(function (p) { return [p.n, p.n && p.girth.reduce(function (t, g, i) { return t + g * (i + 1); }, 0), p.sign && p.sign.box, p.holes && p.holes.map(function (h) { return h.door && [h.x, h.y]; })]; })]), got = PATHS.get(key);
    if (got == null) { PATHS.set(key, got = footpaths(c, G, hard, soft, built.map(function (p) {
      var d = (p.holes || []).filter(function (h) { return h.door; }).map(function (h) { return [h.x, h.y, h.k ? h.k > 0 ? -DX : DX : 0, DY]; }); // a round tower's door has no slope: straight out
      return { id: p.id, x: p.x, y: p.y, girth: p.girth, doors: d.length ? d : [[p.x - 6, p.y + 4, -DX, DY], [p.x + 6, p.y + 4, DX, DY]] }; // no door drawn: from the front of its plot
    }), misty)); if (PATHS.size > 80) PATHS.delete(PATHS.keys().next().value); }
    got.forEach(function (w) { ways.push(w); if (w.in) worn.path(w.p.concat([w.in]), a); });
  });
  worn = { list: worn.list, svg: worn.svg() };
  function trails() {
    var out = [], fills = {}, shade = '', high = '', bits = [], tracks = [], paved = '', rims = '', lanes = '', blends = '';
    function yard(c, h, grow) { var q = uvPx(c, h), p = [], i; for (i = 0; i < 26; i++) { var t = i / 26 * 2 * Math.PI, r = 0.98 + 0.14 * hash(i, c[0]); p.push([q[0] + (h[2] + grow) * r * Math.cos(t), q[1] + (h[3] + grow) * r * Math.sin(t)]); } return roundD(p); }
    function lay(d, a) { fills[a] = (fills[a] || '') + d; }
    // in plots; a worn lane or a footpath whole, any other from where it was cut off
    function wayOut(e, s) {
      var l = e.worn || !e.arm ? (e.arm ? [armAt(e.arm, s, 0.85)].concat(e.arm.filter(function (p) { return edgeIn(p, s) < 0.84; })) : [edgeUV(s, 0, 0.35)].concat(e.l.slice().reverse())) : [armAt(e.arm, s, 0.36), armAt(e.arm, s, 0.3)];
      return l.filter(function (p) { return edgeIn(p, s) > 0.1; });
    }
    function wet(p, a, by) { return wets[a].some(function (g) { var L = g[2] * g[2] + g[3] * g[3], t = L ? Math.max(0, Math.min(1, ((p[0] - g[0]) * g[2] + (p[1] - g[1]) * g[3]) / L)) : 0; return Math.hypot(p[0] - g[0] - g[2] * t, p[1] - g[1] - g[3] * t) < g[4] + by; }); }
    function blocked(p, as) { // is a spot on the way under or against something that stands there
      return lp.some(function (q) { return Math.abs(p[0] - q[0]) < 9 && Math.abs(p[1] - q[1] - 2) < 7; }) || epics.some(function (q) { return Math.hypot(p[0] - q.x, (p[1] - q.y) / K) < (q.built ? 33 : 13); }) || as.some(function (a) {
        if (signs[a].some(function (q) { var b = q.sign.box; return p[0] + 5 > b[0] && p[0] - 5 < b[2] && p[1] + 4 > b[1] && p[1] - 4 < b[3]; })) return true;
        var c = mid[a], G = geos[a], x = (p[0] - c[0]) / DX, y = (p[1] - c[1]) / DY, u = (x + y) / 2, v = (y - x) / 2;
        return wet(p, a, 6) || G.props.some(function (q) { var du = Math.abs(u - q[0]), dv = Math.abs(v - q[1]); return /^fence/.test(q[2]) ? dv < 0.09 && du < 0.44 && !(q[2] === 'fenceo' && du < 0.05) : !/^(w?gate|slab|plank|bridge)/.test(q[2]) && du * DX + dv * DY < 12; }) ||
          own[a].some(function (q) { return (q.n && q.girth ? Math.abs(p[1] - q.y) < q.girth[Math.round((p[0] - q.x) / 3) + 40] + 3 : Math.abs(p[0] - q.x) / DX + Math.abs(p[1] - q.y) / DY < 0.8); });
      });
    }
    function side(p, i, o) { var a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[i][0] - (b[1] - a[1]) / L * o, p[i][1] + (b[0] - a[0]) / L * o]; }
    function dressed(p, track) {
      var i, h, N = p.length, z, rim = wornEdges(p, 15, 11);
      for (i = 2; i < N - 5; i += 5 + Math.floor(6 * h)) { h = hash(p[i][0], p[i][1]); z = p.slice(i, i + 4 + Math.floor(5 * h)); if (z.length > 3) high += wornD(z.map(function (q, j) { return side(z, j, (h - 0.5) * 5); }), 5, 23); } // trodden patches
      for (i = 3; i < N - 7; i += 4 + Math.floor(5 * h)) { h = hash(p[i][1], p[i][0]); bits.push({ of: track, p: rim[h * 10 % 1 > 0.5 ? 0 : 1].slice(i, i + 3 + Math.floor(3 * h)) }); } // a broken outline
    }
    var geos = {}, wets = {}, own = {}, signs = {}; Object.keys(mid).forEach(function (a) { var E = ENVS[AREAS[a].land]; geos[a] = E && E.geo ? E.geo(sides(+a)) : { props: [] }; wets[a] = []; own[a] = plots.filter(function (q) { return q.a === +a; }); signs[a] = plots.filter(function (q) { return q.sign && Math.abs(q.x - mid[a][0]) < 190 && Math.abs(q.y - mid[a][1]) < 130; });
      (geos[a].wet || []).forEach(function (L) { var p = curvePts(L.p.map(function (q) { return uvPx(mid[a], q); }), L.sharp), i; for (i = 1; i < p.length; i++) wets[a].push([p[i - 1][0], p[i - 1][1], p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], L.w / 2]); });
    });
    Object.keys(mid).forEach(function (a) {
      a = +a; if (!geos[a].foot) return;
      geos[a].yards.forEach(function (h) { if (h.sq) { var r = h.sq + (h.run ? -0.015 : h.w / 2 / 59.6); paved += 'M' + [[-r, -r], [r, -r], [r, h.run ? 2 : r], [-r, h.run ? 2 : r]].map(function (q) { var p = uvPx(mid[a], q); return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z'; } });
      geos[a].worn.forEach(function (h) { lay(yard(mid[a], h, 14), a); shade += yard(mid[a], h, 15.5); if (geos[a].bank) rims += '<mask id="bk' + a + '">' + geos[a].wet.map(function (L) { return '<path d="' + curveD(curvePts(L.p.map(function (q) { return uvPx(mid[a], q); }), L.sharp)) + '" fill="none" stroke="#fff" stroke-width="' + (L.w - 1) + '"/>'; }).join('') + '</mask><path mask="url(#bk' + a + ')" d="' + yard(mid[a], h, 17) + '" fill="' + INK + '"/>'; }); // an ink bank where the yard stands in a liquid
      ROUND.forEach(function (s, k) {
        var j = joined(a, s), px = function (o, s) { return function (p) { return uvPx(mid[o], p); }; };
        if (j && j.b < a) return;
        var es = j ? [j.e] : across(a, s) >= 0 && !ENVS[AREAS[a].land].march ? [] : (endsOf(a)[s] || []).filter(function (e) { return e.worn && !e.water; });
        es.forEach(function (e) {
          var p = wayOut(e, s).map(px(a)), as = j ? [a, j.b] : [a], n = p.length;
          p.push(uvPx(mid[a], edgeUV(s, e.t, STEP / 2 + (e.coast ? 0.14 : 0)))); // on over the turf to its jetty
          if (j) p = p.concat(wayOut(j.f, OPP[s]).map(px(j.b)).reverse());
          var q = [], c = curvePts(p), i, L = 0, m, best = null; // evenly spaced, then set winding
          for (i = 1; i < c.length; i++) { var dx = c[i][0] - c[i - 1][0], dy = c[i][1] - c[i - 1][1], D = Math.hypot(dx, dy); while (L < D) { q.push([c[i - 1][0] + dx * L / D, c[i - 1][1] + dy * L / D, -dy / D, dx / D]); L += 4; } L -= D; }
          function ashore(z) { return !as.some(function (a) { return wet(z, a, 1); }); }
          while (q.length && !ashore(q[0])) q.shift(); while (q.length && !ashore(q[q.length - 1])) q.pop(); // up to the bank, no further
          if (!q.length) return;
          var W = 10, T = 2 * W + 1, cost = [], from = [], z, o; // the cheapest winding way within 20 px of the line: round what stands there first, then as near as it can to a wave
          q.forEach(function (z, i) {
            var wave = 7 * Math.sin(i * 4 / 17 + hash(a, k) * 6) * Math.min(1, i / 5, (q.length - 1 - i) / 5), end = !i || i === q.length - 1;
            cost.push([]); from.push([]);
            for (o = 0; o < T; o++) {
              var x = (o - W) * 2, v = Math.abs(x - wave) + (end ? 3 * Math.abs(x) : 0) + (blocked([z[0] + z[2] * x, z[1] + z[3] * x], as) ? 60 : 0), low = 1e9;
              if (i) for (m = Math.max(0, o - 1); m <= Math.min(T - 1, o + 1); m++) { var w = cost[i - 1][m] + (m === o ? 0 : 1); if (w < low) { low = w; from[i][o] = m; } }
              cost[i].push(v + (i ? low : 0));
            }
          });
          o = cost[q.length - 1].indexOf(Math.min.apply(null, cost[q.length - 1])); best = { p: [], hits: 0 };
          for (i = q.length - 1; i >= 0; i--) { z = q[i]; m = [z[0] + z[2] * (o - W) * 2, z[1] + z[3] * (o - W) * 2]; best.p.unshift(m); o = from[i][o]; }
          function clash(z) { return blocked(z, as); }
          function wharf(a) { return geos[a].yards.some(function (h) { return h.run; }); } 
          while (best.p.length && clash(best.p[0])) best.p.shift(); while (best.p.length && clash(best.p[best.p.length - 1])) best.p.pop();
          function under(o, f) { var z = best.p[f ? 0 : best.p.length - 1], c = mid[o], t; if (z && wharf(o)) for (t = 0.1; t < 0.6; t += 0.1) best.p[f ? 'unshift' : 'push']([z[0] + (c[0] - z[0]) * t, z[1] + (c[1] - z[1]) * t]); } // on in under the deck, which covers its end
          under(a, 1); if (j) under(j.b);
          best.hits = best.p.filter(clash).length;
          if (best.p.length < 4) return;
          var d = wornD(best.p, 14, 11), A = geos[a].foot.col, B = j && geos[j.b].foot.col, tint = A; shade += wornD(best.p, 17, 11);
          if (j && A !== B) { // from one area's path into the other's, a little either side of their border
            var g = [-0.3, 0.3].map(function (o) { return uvPx(mid[a], edgeUV(s, e.t, STEP / 2 + o)).map(n1); }); tint = 'url(#tb' + a + k + ')';
            blends += '<linearGradient id="tb' + a + k + '" gradientUnits="userSpaceOnUse" x1="' + g[0][0] + '" y1="' + g[0][1] + '" x2="' + g[1][0] + '" y2="' + g[1][1] + '"><stop stop-color="' + A + '"/><stop offset="1" stop-color="' + B + '"/></linearGradient>';
          }
          lanes += '<path d="' + d + '" fill="' + tint + '"/>';
          var track = { as: as, p: best.p, r: 11 }; tracks.push(track); dressed(best.p, track);
          out.push({ a: a, b: j ? j.b : -1, p: best.p, hits: best.hits });
        });
      });
    });
    function path(p, a) { // a footpath, laid with the trails and the yard so they run together
      var q = [], c = curvePts(p), i, L = 0; for (i = 1; i < c.length; i++) { var dx = c[i][0] - c[i - 1][0], dy = c[i][1] - c[i - 1][1], D = Math.hypot(dx, dy); while (L < D) { q.push([c[i - 1][0] + dx * L / D, c[i - 1][1] + dy * L / D]); L += 4; } L -= D; }
      q.push(p[p.length - 1]); if (q.length < 3) return; lay(wornD(q, 10, 11), a); shade += wornD(q, 13, 11); tracks.push({ as: [a], p: q, r: 9 });
    }
    function within(b) { // does a stroke of an outline run across another path or a yard
      return b.p.some(function (z) {
        return tracks.some(function (t) { return t !== b.of && t.as.some(function (a) { return b.of.as.indexOf(a) >= 0; }) && t.p.some(function (q) { return Math.hypot(q[0] - z[0], q[1] - z[1]) < t.r; }); }) ||
          b.of.as.some(function (a) { return geos[a].worn && geos[a].worn.some(function (h) { var q = uvPx(mid[a], h); return Math.hypot((z[0] - q[0]) / (h[2] + 18), (z[1] - q[1]) / (h[3] + 18)) < 1; }); });
      });
    }
    return { list: out, path: path, svg: function () { return !shade ? '' : blends +
      '<clipPath id="tp"><path clip-rule="evenodd" d="M-999 -999H3999V3999H-999z' + paved + '"/></clipPath><g clip-path="url(#tp)"><g stroke="none">' + rims + '<path d="' + shade + '" fill="' + INK + '" fill-opacity=".45"/>' + Object.keys(fills).map(function (a) { return '<path d="' + fills[a] + '" fill="' + geos[a].foot.col + '"/>'; }).join('') + lanes + '<path d="' + high + '" fill="' + PAPER + '" fill-opacity=".25"/></g><path d="' + nz(bits.filter(function (b) { return !within(b); }).map(function (b) { return curveD(b.p); }).join('')) + '" stroke-width="1.7"/></g>'; } }; // tp: a path stops square at a deck or a paved square
  }
  var flock = [];
  folds.forEach(function (F) {
    var M = ENVS[AREAS[F.a].land].march; if (!M) return;
    var routes = marchOf(F.a, worn.list), boxes = [];
    depth.forEach(function (d) { var at = F.ys.findIndex(function (y) { return Math.abs(y - d.y) < 0.005; }), b; if (!d.body || at < 0 || Math.abs(d.x - F.c[0]) > 240) return; b = spread(shapes(d.body)); boxes.push([b.x0, b.y0, b.x1, b.y1, at]); });
    var W = M.walk(F.c, F.a, routes, F.ys, boxes);
    marches = marches.concat(routes); links += W.stones; env += W.css; W.layers.forEach(function (d, i) { F.layers[i].d = d || ''; });
    torches.push({ c: F.c, css: W.css, flames: W.flames.map(function (d, i) { return { d: d, y: i < F.ys.length ? F.ys[i] : 1e9 }; }).filter(Boolean) }); // y: whatever stands from there on hides them
  });
  folds.forEach(function (F) {
    if (!ENVS[AREAS[F.a].land].flock) return;
    var E = ENVS[AREAS[F.a].land], barn = plots.filter(function (p) { return p.a === F.a && p.group === E.fold; })[0];
    var c = F.c, near = plots.filter(function (p) { return p.n && Math.abs(p.x - c[0]) < 240 && Math.abs(p.y - c[1]) < 240; }), e = epics.filter(function (q) { return q.a === F.a; })[0];
    function clear(x, y) { // may a sheep stand here: off the standing buildings, the fog and the lamp posts, and not over a sign
      return !near.some(function (p) {
        var s = p.sign && p.sign.box;
        return Math.abs(y - p.y) < p.girth[Math.round((x - p.x) / 3) + 40] + 3 || s && y > p.y - 3 && x + 10 > s[0] && x - 10 < s[2] && y + 2 > s[1] && y - 13 < s[3];
      }) && !clouds.some(function (f) { return Math.hypot(x - f[0], y - f[1]) < f[2] + 6 || Math.hypot(x - f[0], y - 7 - f[1]) < f[2] + 7; }) &&
        !lp.some(function (q) { return Math.abs(x - q[0]) < 12 && y > q[1] - 4 && y < q[1] + 18; }) &&
        !(e && Math.hypot(x - e.x, (y - e.y) / K) < (e.built ? 27 : 9));
    }
    function shown(x, y) { return !near.some(function (p) { return p.y > y && [-9, 0, 9].some(function (d) { return onG(p.paint, x + d, y - 3) || onG(p.paint, x + d, y - 10); }); }); }
    var key = JSON.stringify([F.a, F.ys, open.slice(0, done + 1), e, near.map(function (p) { return [p.id, p.n, p.worn, p.girth, p.sign && p.sign.box]; })]), walk = WALKS.get(key);
    if (!walk) { WALKS.set(key, walk = E.flock(c, F.a, clear, shown, F.ys, [5, 10, 15].filter(function (n) { return barn && barn.n >= n; }).length)); // one more for each new look of the barn after its first
      if (WALKS.size > 8) WALKS.delete(WALKS.keys().next().value); }
    flock = walk.sheep; env += walk.css; walk.layers.forEach(function (d, i) { F.layers[i].d = d || ''; });
  });
  var kept = gaps && !st.housed && plots.map(function (p) { return Object.assign({}, p); });
  // the walks take a while to work out, so they are left to the caller: run people to its end and folk, env and the empty shapes among ops are filled in. It hands them back too: as st.housed they save working them out again
  function house(out) { town.env = out.css + town.env; town.folk = out.who; out.layers.forEach(function (d, i) { gaps.ops[i].d = d || ''; }); return out; }
  function* settleIn() {
    var out = yield* folkOut({ turn: st.folk, born: st.born, cap: st.cap, plots: kept, epics: epics, secrets: secrets, clouds: clouds, lp: lp, ways: ways, env: env + links, marches: marches, mid: mid, sides: sides, land: function (a) { return landOf(a, true); }, depth: depth, ys: gaps.ys });
    return out && house(out);
  }
  plots.forEach(function (p) {
    var r = p.paint, i, b = [p.x - 10, p.y - 12, p.x + 10, p.y + 4], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (i = 0; r && i < r.bits.length; i++) if (r.bits[i]) { var x = r.x0 + (i % r.w) * r.S, y = r.y0 + Math.floor(i / r.w) * r.S; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    p.box = x0 < 1e9 ? [x0, y0, x1, y1] : b; // what the building's drawing spans; an empty lot has none
    // every outline turned the same way round, so the tap layer's nonzero fill covers all of them and cuts no holes where they overlap
    if (p.body) p.body = shapes(p.body).map(function (s) {
      var q = s.p, k, j, a = 0; for (k = 0, j = q.length - 1; k < q.length; j = k++) a += (q[j][0] - q[k][0]) * (q[j][1] + q[k][1]);
      return 'M' + (a < 0 ? q.slice().reverse() : q).map(function (v) { return n1(v[0]) + ' ' + n1(v[1]); }).join('L') + 'z';
    }).join('');
    delete p.mine; delete p.paint; delete p.girth; delete p.end; delete p.di; delete p.holes; delete p.boxes; delete p.cyls; delete p.risen; delete p.rops;
  });
  var c5 = cur.reduce(function (x, y) { return x + y; }, 0), all = done >= 20 * (isle + 1);
  function nz(s) { return s || 'M0 0'; }
  var town = { env: Object.keys(css).join('') + soil + env, air: air, beside: sides, ground: function () { return folkGround({ env: env + links, marches: marches, mid: mid, sides: sides, land: landOf, plots: [] }); }, ops: ops, parts: parts, depth: depth, rise: rise, lift: lift, plots: plots, areas: areas, secrets: secrets, epics: epics, bridge: bridge, mist: mist, lit: nz(lit), glows: glows, torches: torches, marches: marches, marks: nz(marks), coast: coastline(shore, calm), trails: worn, links: links, ways: ways, folk: [], people: gaps && settleIn(), posts: lp, ripple: ripple, clouds: clouds, flock: flock,
    tuft: nz(tuft), flowerY: nz(flowerY), flowerP: nz(flowerP), done: done, cur: open[Math.min(done, open.length - 1)], words: done * 100 + (all ? 0 : c5), left: all ? 0 : 100 - c5, allDone: all, isle: isle, vb: VB };
  if (gaps && st.housed) { house(st.housed); town.people = null; }
  return town;
}
function SOLID(st) { return st !== 'sh' && st !== 'ln' && st !== 'lb' && st !== 'clip' && st !== 'end' && st !== 'raw'; }
function sty(st) {
  if (st === 'sh') return [INK, 0.16, 'none'];
  if (st === 'ln') return ['none', 1, INK];
  if (st === 'lb') return ['none', 1, BLUE];
  if (st === 'k') return [INK, 1, 'none'];
  if (st === 'p') return [PAPER, 1, 'none'];
  return [st, 1, INK];
}
