// Each mastered word is a building level (20 levels); only a complete area lifts the next fog.
var W = 865, H = 1100, CX = 355, CY = 630, DX = 62, DY = 34, K = DY / DX, Z = 0.92;
var INK = '#17153B', PAPER = '#FFF9E8', YELLOW = '#FFC72C', BLUE = '#2A3FDB', RED = '#C2361B', MUTED = '#4A4770';
var GOLD = 'gd', SHEEN = 'gs', GLINT = 'gg', GRASS = '#8BCB5E', TREE = '#3D9A50', DIRT = '#E3C084', WATER = '#5DB8EA';
function n1(v) { return Math.round(v * 10) / 10; }
function gp(u, v) { return [CX + (u - v) * DX, CY + (u + v) * DY]; }
function hash(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
function CI(cx, cy, r) { return 'M' + n1(cx - r) + ' ' + n1(cy) + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0z'; }

// fills from separate calls stay separate paths: in one path a part's outline shows through whatever stands in front of it
var THIN = { sh: 1, ln: 1, lb: 1, k: 1, p: 1 };
// pen: local building units -> map pixels
// a part's q says what damage does to it: 0 the building itself, 1 scenery that stays as it is, 2 trimmings that fall with the building but never crack or turn gold
function pen(ox, oy, s, out) { return { ox: ox, oy: oy, s: s * Z, ops: out || [], lit: '', q: 0, w: 0 }; }
function add(g, st, d) { var l = g.ops[g.ops.length - 1]; if (l && l.st === st && l.q === g.q && THIN[st]) l.d += d; else g.ops.push({ st: st, d: d, q: g.q }); }
function tagged(q, fn) { return function (g) { var o = g.q; g.q = o || q; fn.apply(null, arguments); g.q = o; }; }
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
  hole(g, x + w / 2, y + w / 2 * K, w, h, K, !z && h >= 9);
}
function wr(g, b, t, z, w, h, lit) {
  var c = cor(b[0], b[1], b[2], b[3]), x = c.Fx + t * 2 * b[3] - w / 2, y = c.Fy - (t * 2 * b[3] - w / 2) * K - z;
  var d = pg(g, [x, y, x + w, y - w * K, x + w, y - w * K - h, x, y - h]); add(g, 'k', d); if (lit) g.lit += d;
  hole(g, x + w / 2, y - w / 2 * K, w, h, -K, !z && h >= 9);
}
// a window or door on a wall, in map pixels: the middle of its sill, its size and its wall's slope
function hole(g, x, y, w, h, k, door) { (g.holes || (g.holes = [])).push({ x: g.ox + x * g.s, y: g.oy + y * g.s, w: w * g.s, h: h * g.s, k: k, door: door }); }
function rows(g, b, z0, n, lit) { for (var i = 0; i < n; i++) { wl(g, b, 0.25, z0 + i * 13, 6, 8, lit); wl(g, b, 0.6, z0 + i * 13, 6, 8, lit); wr(g, b, 0.5, z0 + i * 13, 6, 8, lit); } }
var flag = tagged(1, function (g, x, y) { ln(g, [x, y, x, y - 22]); add(g, BLUE, pg(g, [x, y - 22, x + 12, y - 18.5, x, y - 15])); });
function chimney(g, x, y, z, h) { box(g, x, y - z, 3, 3, h, PAPER); top(g, x, y - z, 3, 3, h, INK); }

var ROOF = [RED, BLUE, YELLOW, TREE, YELLOW];
// T = 1 hut, 2 house, 3 grand
function house(g, sec, T, lit) {
  var a = 16 + 3 * T, h, b;
  if (sec === 0) { // Latin: plaster villa, terracotta hip roof, a corner tower when grand
    h = 14 + 7 * T;
    if (T === 3) { box(g, -15, -12, 8, 8, h + 22, PAPER); wl(g, [-15, -12, 8, 8], 0.5, h + 8, 5, 8, lit); hip(g, -15, -12, 8, 8, h + 22, 14, RED, 2); }
    b = [2, 0, a, a]; box(g, 2, 0, a, a, h, PAPER); wl(g, b, 0.78, 0, 8, 13); rows(g, b, T === 1 ? 6 : 16, T === 1 ? 0 : T - 1, lit);
    if (T === 1) wl(g, b, 0.3, 6, 6, 8, lit);
    hip(g, 2, 0, a, a, h, 12 + 2 * T, RED, 3);
  } else if (sec === 1) { // French: tall narrow townhouse, blue mansard, chimney
    a = 15 + 2 * T; h = 18 + 12 * T; b = [0, 0, a, a];
    box(g, 0, 0, a, a, h, PAPER); wl(g, b, 0.75, 0, 8, 13); rows(g, b, 17, T, lit);
    mansard(g, 0, 0, a, a, h, 14, BLUE, 2); chimney(g, 5, -2, h + 5, 13);
    if (T === 3) wl(g, [0, 0, a + 2, a + 2], 0.5, h + 3, 6, 7, lit);
  } else if (sec === 2) { // Old English: timber frame, thatch gable, a second wing when grand
    h = 14 + 4 * T; b = [0, 0, a + 3, a - 3];
    box(g, 0, 0, a + 3, a - 3, h, PAPER);
    var c = cor(0, 0, a + 3, a - 3); ln(g, [c.Lx, c.Ly - h, c.Lx + 10, c.Ly + 10 * K, c.Lx + 20, c.Ly + 20 * K - h]); ln(g, [c.Lx, c.Ly - h / 2, c.Fx, c.Fy - h / 2]);
    wl(g, b, 0.75, 0, 8, 12); wl(g, b, 0.45, h / 2 + 1, 6, 6, lit); wr(g, b, 0.5, 5, 6, 7, lit);
    gable(g, 0, 0, a + 3, a - 3, h, 14 + 2 * T, YELLOW, PAPER, 3);
    if (T > 1) chimney(g, -6, -4, h + 9, 12);
    if (T === 3) { box(g, 16, 12, 9, 9, 14, PAPER); wl(g, [16, 12, 9, 9], 0.5, 4, 6, 7, lit); gable(g, 16, 12, 9, 9, 14, 10, YELLOW, PAPER, 2); }
  } else if (sec === 3) { // Norse: low longhouse, steep turf roof, crossed beams
    var len = 18 + 5 * T; b = [0, 0, len, 13];
    box(g, 0, 0, len, 13, 8, PAPER); wr(g, b, 0.5, 0, 7, 11, lit);
    gable(g, 0, 0, len, 13, 8, 20 + 2 * T, TREE, PAPER, 3);
    var mx = len + 3, my = K * (len + 3) - 28 - 2 * T; ln(g, [mx - 6, my + 4, mx + 5, my - 9]); ln(g, [mx + 6, my + 3, mx - 5, my - 10]);
    if (T === 3) for (var i = 0; i < 3; i++) add(g, YELLOW, el(g, -len + 6 + i * 14, K * (i * 14 - len + 13 + 6) - 4, 3, 3));
  } else { // Greek: stone steps, columns, low pediment
    a = 17 + 3 * T; h = 16 + 4 * T; b = [0, -4, a, a - 4];
    box(g, 0, 0, a + 5, a + 1, 4, DIRT); top(g, 0, 0, a + 5, a + 1, 4, DIRT);
    if (T === 3) { box(g, 0, -4, a + 2, a - 2, 3, DIRT); b[1] = -7; }
    box(g, 0, b[1], a, a - 4, h, PAPER);
    var q = cor(0, b[1], a, a - 4);
    for (var j = 1; j < 2 * a / 7; j++) ln(g, [q.Lx + j * 7, q.Ly + j * 7 * K, q.Lx + j * 7, q.Ly + j * 7 * K - h]);
    wr(g, b, 0.5, 0, 8, 13, lit);
    gable(g, 0, b[1], a, a - 4, h, 9 + T, PAPER, YELLOW, 2);
  }
}
var SPECIAL = {
  radio: function (g, T, R, lit) { // loqui, to speak
    var hh = 44 + 12 * T;
    ln(g, [-22, 2, -13, -hh, -4, 8]); ln(g, [-19.5, -hh * 0.25, -6.5, -hh * 0.25 + 4, -17, -hh * 0.5, -9, -hh * 0.5 + 3, -15, -hh * 0.75]);
    add(g, 'lb', 'M' + X(g, -21) + ' ' + Y(g, -hh - 3) + arcTo(g, 9, 1, -5, -hh - 3) + 'M' + X(g, -27) + ' ' + Y(g, -hh - 5) + arcTo(g, 15, 1, 1, -hh - 5));
    add(g, RED, el(g, -13, -hh, 3.5, 3.5));
    var b = [10, 2, 14, 13]; box(g, 10, 2, 14, 13, 16, PAPER); wl(g, b, 0.7, 0, 7, 12); wl(g, b, 0.3, 5, 6, 7, lit); hip(g, 10, 2, 14, 13, 16, 11, R, 2);
  },
  clock: function (g, T, R, lit) { // chron, time
    var hh = 34 + 12 * T, b = [0, -9, 13, 13];
    box(g, 0, 0, 20, 20, 9, DIRT); top(g, 0, 0, 20, 20, 9, DIRT);
    box(g, 0, -9, 13, 13, hh, PAPER); wl(g, b, 0.5, 0, 8, 12); wr(g, b, 0.5, hh * 0.4, 5, 8, lit);
    add(g, PAPER, el(g, -6.5, -hh + 17, 5.8, 6.4)); ln(g, [-6.5, -hh + 13, -6.5, -hh + 17, -4, -hh + 19]);
    hip(g, 0, -9, 13, 13, hh, 18, R, 3);
  },
  aqueduct: function (g, T, R) { // aqua, water
    var len = 18 + 4 * T, n = T, c = cor(0, 0, len, 6), w = 2 * len / n;
    box(g, 0, 0, len, 6, 34, PAPER);
    for (var i = 0; i < n; i++) {
      var x = c.Lx + i * w + 4, y = c.Ly + (i * w + 4) * K, x2 = x + w - 8, y2 = y + (w - 8) * K;
      add(g, 'k', 'M' + X(g, x) + ' ' + Y(g, y) + 'L' + X(g, x) + ' ' + Y(g, y - 14) + 'Q' + X(g, (x + x2) / 2) + ' ' + Y(g, (y + y2) / 2 - 32) + ' ' + X(g, x2) + ' ' + Y(g, y2 - 14) + 'L' + X(g, x2) + ' ' + Y(g, y2) + 'z');
    }
    top(g, 0, 0, len, 6, 34, WATER);
  },
  windmill: function (g, T, R, lit) { // vert, to turn
    var hh = 34 + 8 * T, hx = -5, hy = -hh + 4;
    cyl(g, 0, 0, 16, 10, hh, PAPER); add(g, 'k', pg(g, [-3, 8, 4, 8.5, 4, -4, -3, -4.5])); cone(g, 0, 0, 12, hh, 14, R);
    if (g.w) g.q = 2;
    for (var i = 0; i < 4; i++) {
      if (g.w > 3) break;
      if (g.w === 2 && !i) { ln(g, [hx, hy, hx + 13, hy + 7]); continue; } // one sail has snapped off
      var a = 0.5 + Math.PI / 4 + i * Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), px = -dy * 8, py = dx * 8, L = 26; // sails turned and short enough to keep clear of the barn behind
      add(g, PAPER, pg(g, [hx + dx * 9, hy + dy * 9, hx + dx * L, hy + dy * L, hx + dx * L + px, hy + dy * L + py, hx + dx * 9 + px, hy + dy * 9 + py]));
      ln(g, [hx, hy, hx + dx * L, hy + dy * L]); ln(g, [hx + dx * (L * 0.62) + px, hy + dy * (L * 0.62) + py, hx + dx * (L * 0.62), hy + dy * (L * 0.62)]);
    }
    if (g.w < 4) add(g, 'k', el(g, hx, hy, 2.5, 2.5));
    if (g.w > 1) { g.q = 1; add(g, PAPER, pg(g, [-34, 6, -14, 13, -17, 19, -37, 12])); ln(g, [-27, 8.5, -30, 14.5]); ln(g, [-20.5, 11, -23.5, 17]); } // and lies on the grass
    g.q = 0;
  },
  observatory: function (g, T, R, lit) { // astro, star
    var hh = 16 + 5 * T, r = 16 + 2 * T;
    cyl(g, 0, 0, r, r, hh, PAPER); add(g, 'k', pg(g, [-4, r * K, 4, r * K, 4, r * K - 12, -4, r * K - 12]));
    add(g, BLUE, 'M' + X(g, -r) + ' ' + Y(g, -hh) + 'A' + n1(r * g.s) + ' ' + n1(r * g.s) + ' 0 0 1 ' + X(g, r) + ' ' + Y(g, -hh) + arcTo(g, r, 1, -r, -hh) + 'z'); kind(g, 'r');
    add(g, PAPER, pg(g, [-5, -hh - r + 2, 1, -hh - r + 0.5, 4, -hh - 4, -3, -hh - 2])); ln(g, [-1, -hh - r * 0.6, 14, -hh - r - 9]);
    add(g, YELLOW, el(g, 14, -hh - r - 9, 3, 3));
  },
  printing: function (g, T, R, lit) { // graph, to write
    var a = 18 + 3 * T, h = 18 + 4 * T, b = [0, 0, a, a - 3], c = cor(0, 0, a, a - 3);
    box(g, 0, 0, a, a - 3, h, PAPER); wl(g, b, 0.8, 0, 8, 13); wr(g, b, 0.5, 6, 7, 8, lit);
    var sx = c.Lx + 5, sy = c.Ly + 5 * K - 6; add(g, YELLOW, pg(g, [sx, sy, sx + 18, sy + 18 * K, sx + 18, sy + 18 * K - 13, sx, sy - 13]));
    ln(g, [sx + 3, sy + 3 * K - 9, sx + 15, sy + 15 * K - 9]); ln(g, [sx + 3, sy + 3 * K - 5, sx + 15, sy + 15 * K - 5]);
    gable(g, 0, 0, a, a - 3, h, 13, R, PAPER, 3); chimney(g, -6, -6, h + 8, 16);
    add(g, PAPER, el(g, -4, -h - 38, 5, 5) + el(g, 3, -h - 47, 4, 4));
  },
  greenhouse: function (g, T, R) { // bio, life
    var len = 18 + 4 * T, c = cor(0, 0, len, 13);
    add(g, TREE, el(g, -8, -4, 8, 8) + el(g, 6, 2, 7, 7));
    box(g, 0, 0, len, 13, 12, WATER); gable(g, 0, 0, len, 13, 12, 15, WATER, WATER, 1);
    for (var i = 1; i < 2 * len / 9; i++) ln(g, [c.Lx + i * 9, c.Ly + i * 9 * K, c.Lx + i * 9, c.Ly + i * 9 * K - 12, c.Lx + i * 9 + 13, c.Ly + i * 9 * K - 12 - 15 - 13 * K]);
    add(g, 'k', pg(g, [c.Fx + 9, c.Fy - 9 * K, c.Fx + 16, c.Fy - 16 * K, c.Fx + 16, c.Fy - 16 * K - 11, c.Fx + 9, c.Fy - 9 * K - 11]));
  },
  bell: function (g, T, R, lit) { // phon, sound
    var hh = 24 + 9 * T, b = [0, 0, 12, 12], c = cor(0, -hh, 12, 12);
    box(g, 0, 0, 12, 12, hh, PAPER); wl(g, b, 0.5, 0, 8, 12); wr(g, b, 0.5, hh * 0.5, 5, 8, lit); top(g, 0, 0, 12, 12, hh, DIRT);
    ln(g, [c.Bx, c.By, c.Bx, c.By - 20]);
    add(g, YELLOW, 'M' + X(g, -7) + ' ' + Y(g, -hh - 3) + 'Q' + X(g, -6) + ' ' + Y(g, -hh - 18) + ' ' + X(g, 0) + ' ' + Y(g, -hh - 18) + 'Q' + X(g, 6) + ' ' + Y(g, -hh - 18) + ' ' + X(g, 7) + ' ' + Y(g, -hh - 3) + 'z');
    add(g, 'k', el(g, 0, -hh - 1, 2, 2));
    ln(g, [c.Lx, c.Ly, c.Lx, c.Ly - 20]); ln(g, [c.Rx, c.Ry, c.Rx, c.Ry - 20]); ln(g, [c.Fx, c.Fy, c.Fx, c.Fy - 20]);
    hip(g, 0, 0, 12, 12, hh + 20, 15, R, 3);
  },
  crane: function (g, T, R) { // wright, maker: a shipyard
    var hh = 40 + 8 * T, jy = -hh + 2;
    if (T < 4) top(g, 0, 0, 28, 20, 0, DIRT);
    g.q = 1; add(g, BLUE, pg(g, [-32, 2, 4, 2, -2, 14, -25, 14])); add(g, PAPER, pg(g, [-34, -2, 6, -2, 4, 3, -32, 3])); g.q = 0; // a boat on the slip
    box(g, 18, -2, 2.5, 2.5, hh, DIRT); top(g, 18, -2, 2.5, 2.5, hh, DIRT);
    box(g, 18, 0, 7, 7, 11, PAPER); wl(g, [18, 0, 7, 7], 0.5, 3, 5, 5); top(g, 18, 0, 8, 8, 11, R);
    ln(g, [18, jy + 18, 2, jy + 9]); ln(g, [-14, jy + 13, -14, -23]);
    add(g, R, pg(g, [28, jy - 8, 28, jy - 4, -18, jy + 17, -18, jy + 13])); box(g, 27, jy - 1, 3, 3, 7, MUTED); top(g, 27, jy - 1, 3, 3, 7, MUTED);
    box(g, -14, -14, 4.5, 4.5, 7, DIRT); top(g, -14, -14, 4.5, 4.5, 7, DIRT); // what it has seized
  },
  ship: function (g, T, R) { // fare, to travel: a slipway with a ship on it
    var m = 40 + 8 * T;
    add(g, WATER, el(g, 0, 4, 38, 15));
    add(g, DIRT, 'M' + X(g, -30) + ' ' + Y(g, -8) + 'L' + X(g, 32) + ' ' + Y(g, -8) + 'L' + X(g, 22) + ' ' + Y(g, 6) + 'L' + X(g, -20) + ' ' + Y(g, 6) + 'z');
    ln(g, [-26, -3, 28, -3]); ln(g, [0, -8, 0, -m - 10]);
    add(g, PAPER, pg(g, [2, -m - 6, 2, -13, 26, -15]) + pg(g, [-2, -m, -2, -13, -20, -14]));
    add(g, R, pg(g, [0, -m - 10, 10, -m - 7, 0, -m - 4]));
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
  box(g, 0, -46, 11, 11, 30, PAPER); add(g, PAPER, el(g, -5.5, -55, 5, 5.6)); ln(g, [-5.5, -58.5, -5.5, -55, -3, -53.5]);
  hip(g, 0, -46, 11, 11, 30, 20, BLUE, 3); ln(g, [0, -96, 0, -116]); add(g, RED, pg(g, [0, -116, 14, -112, 0, -108]));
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
  v.seen = function (x, y, k) { for (var j = k + 1; j < v.polys.length; j++) if (v.polys[j].some(function (s) { return inside(s.p, x, y); })) return false; return true; };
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
var WEAR = { grex: { cracks: [[0.36, 0.84], [0.72, 0.76]], hole: [0.45, 0.36] }, pend: { tilt: 0.42 }, vert: { wall: 1 }, frmanner: { wall: 1 }, norse: { cut: 0.3 }, morph: { cut: 0.4 }, ten: { cut: 0.42 }, frplace: { wall: 1 }, mythb: { wall: 1 }, caput: { wall: 1 } };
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
function crack(q, wd, R, more) {
  var a = -Math.PI / 2 + R(-0.55, 0.55), main = jag(R, q.x, q.y, a, q.len * R(0.8, 1.1), 5, 0.42), d = taper(main, wd), i, k, m;
  for (i = more ? 2 + (R(0, 1) < 0.5) : 1 + (R(0, 1) < 0.4); i > 0; i--) {
    k = 1 + Math.floor(R(0.2, 0.75) * 4); m = main[k];
    d += taper(jag(R, m[0], m[1], a + (i % 2 ? 1 : -1) * R(0.45, 0.95), q.len * R(0.22, 0.42), 3, 0.4), wd * (1 - k / 5) * 0.8);
  }
  return d;
}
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
// worn = words broken now: 1 cracks, 2-3 a hole in the roof, 4+ half fallen. scaf = a repair is half done. gold = words mended.
function damage(g, body, worn, scaf, gold, how) {
  how = how || {}; var wear = how.cracks && how;
  var v = survey(body), s = g.s, b = wear ? spread([].concat.apply([], v.polys)) : v.b, over = [], after = {}, i, cut, sil, left = v.own, gone = [], mid = b.x0 + b.w / 2, base = 0;
  for (i = 0; i < 9; i++) base += Math.max(b.y0 + b.h * 0.7, v.foot(b.x0 + b.w * (i + 0.5) / 9)) / 9; // where it stands, on average: low things out in front do not count
  if (wear) base = b.y1;
  function yc(x) { return worn >= 4 ? b.y0 + (base - b.y0) * (how.cut || 0.5) + (x - mid) * (how.tilt || 0) : -1e9; }
  if (worn >= 4) { // the top half has come down: cut along a broken line
    var edge = [], m = wear ? 4 * s : 9;
    for (i = 0; i <= 6; i++) { var ex = b.x0 - m + (b.w + 2 * m) * i / 6; edge.push(ex, yc(ex) + (i % 2 ? -1 : 1) * b.h * 0.06 + (hash(7, i) - 0.5) * b.h * 0.08); }
    cut = { st: 'clip', d: [P2(edge.concat([b.x1 + 40, b.y1 + 40, b.x0 - 40, b.y1 + 40])) + 'z'] };
    body.forEach(function (o, k) { // nothing is left hanging: a part that stood mostly above the break goes with it
      if (o.q === 1 && v.main.indexOf(k) < 0 || wear) return;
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
    var big = v.faces[0].area, roof = function (k, m) { return v.faces.filter(function (q) { return q.k === k && q.area > big * m; })[0]; }, f = !how.wall && (roof('r', 0.12) || roof('t', 0.35)) || v.faces.filter(function (q) { return q.k !== 't'; })[0] || v.faces[0], hx, hy, rx, ry, pts = [], holeAt;
    if (wear) { hx = b.x0 + b.w * wear.hole[0]; hy = b.y0 + b.h * wear.hole[1]; rx = Math.max(7 * s, b.w * 0.17); ry = Math.max(6 * s, b.h * 0.12); holeAt = v.last; }
    else {
      var sp = spread([{ p: f.pts }]), far = -9;
      f.pts.forEach(function (q) { // the spot with the most clear roof round it
        var d = Math.min((q[0] - sp.x0) / sp.w, (sp.x1 - q[0]) / sp.w, (q[1] - sp.y0) / sp.h, (sp.y1 - q[1]) / sp.h);
        for (var t = 0; t < 12; t++) for (var u = 0.1; u < d; u += 0.08) if (!inside(f.s, q[0] + Math.cos(t * Math.PI / 6) * u * sp.w, q[1] + Math.sin(t * Math.PI / 6) * u * sp.h) || !v.seen(q[0] + Math.cos(t * Math.PI / 6) * u * sp.w, q[1] + Math.sin(t * Math.PI / 6) * u * sp.h, f.i)) d = u;
        d -= 0.35 * Math.hypot((q[0] - sp.x0) / sp.w - 0.5, (q[1] - sp.y0) / sp.h - 0.5); if (d > far) { far = d; hx = q[0]; hy = q[1]; }
      });
      rx = Math.max(4.5, Math.min(12 * s, sp.w * 0.32)); ry = Math.max(4, Math.min(9 * s, sp.h * 0.3)); holeAt = f.i; while (body[holeAt + 1] && body[holeAt + 1].st === 'sh') holeAt++;
    }
    for (i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2, k = i % 2 ? 0.6 : 1; pts.push(hx + Math.cos(a) * rx * k, hy + Math.sin(a) * ry * k); }
    after[holeAt] = [wear ? sil : { st: 'clip', d: [body[f.i].d] }, { st: body[f.i].st === MUTED && !wear ? 'p' : 'k', d: P2(pts) + 'z' },
      { st: body[f.i].st === MUTED && !wear ? 'k' : 'p', d: P2([hx - rx * 0.9, hy - ry * 0.2, hx - rx * 0.1, hy + ry * 0.3, hx - rx * 0.2, hy + ry * 0.5, hx - rx * 0.95, hy + ry * 0.05]) + 'z' }, { st: 'end' }].concat(after[holeAt] || []);
  }
  if (gold) { // each word won back turns one more stretch of the outline gold, for good; it glows at night
    var es = goldEdges(v, body, gold, gone, yc), band = function (from, to, cut, cap) { // a ribbon along each stretch, from and to either side of the line
      return es.map(function (e) {
        var p = e.p.slice(cut ? Math.round(e.p.length * 0.12) : 0, cut ? Math.max(3, Math.round(e.p.length * cut)) : e.p.length), up = p[0][3] < 0 || !p[0][3] && p[0][2] < 0 ? 1 / 1.6 : -1 / 1.6;
        if (p.length > 2 && Math.hypot(p[0][2] - p[p.length - 1][2], p[0][3] - p[p.length - 1][3]) < 0.01) p = [p[0], p[p.length - 1]];
        if (cap) p = p.map(function (r, i) { var t = i === 0 ? -cap : i === p.length - 1 ? cap : 0; return [r[0] + r[3] / 1.6 * t, r[1] - r[2] / 1.6 * t, r[2], r[3]]; }); // the ink closes the ends too
        function side(d) { return function (r) { return [r[0] + r[2] * d * up, r[1] + r[3] * d * up]; }; }
        return P2([].concat.apply([], p.map(side(from)).concat(p.map(side(to)).reverse()))) + 'z';
      }).join('');
    };
    if (es.length) {
      var h = { ops: over }, w = Math.max(0.62, Math.min(1, b.w / 60)), q = es[0].p[Math.round((es[0].p.length - 1) * 0.72)];
      add(h, 'k', band(-3.1 * w, 3.1 * w, 0, w)); add(h, GOLD, band(-2.1 * w, 2.1 * w)); add(h, SHEEN, band(0.4 * w, 1.5 * w, 0.6)); g.lit += band(-1.7 * w, 1.7 * w);
      add(h, GLINT, P2([0, -7, 1.4, -1.4, 6, 0, 1.4, 1.4, 0, 7, -1.4, 1.4, -6, 0, -1.4, -1.4].map(function (d, i) { return d * w + q[i % 2]; })) + 'z'); // light catching it
    }
  }
  var open = false; // the building and its trimmings are cut, the scenery round it is not
  body.forEach(function (o, j) {
    var fell = !!cut && (v.main.indexOf(j) >= 0 || !o.q && !WET[o.st]);
    if (fell !== open) { g.ops.push(fell ? cut : { st: 'end' }); open = fell; }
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
    if (scaf) { // a repair half done: poles and planks up the front of the biggest wall
      var x0 = b.x0 + b.w * 0.16, sw = b.w * 0.42, top = b.y0 + b.h * 0.42, np = 4, pd = '', low = b.y1 - b.h * 0.04, up = 1, w = v.faces.filter(function (f) { return f.k === 'w' && f.area > v.faces[0].area * 0.15; }).slice(0, 2).sort(function (p, q) { return p.b.x0 - q.b.x0; })[0] || v.faces[0];
      if (!wear) {
        if (w) { sw = Math.max(9, Math.min(sw, w.b.w * 1.1)); x0 = w.b.x0 + (w.b.w - sw) / 2; top = Math.min(w.b.y1 - w.b.h * 0.6, Math.max(top, w.b.y0 + w.b.h * 0.1)); if (w.cols[0][1] > w.cols[w.cols.length - 1][1] + w.b.w * 0.2) up = -1; }
        np = Math.max(2, Math.min(4, Math.round(sw / 7))); low = -1e9;
      }
      for (i = 0; i < np; i++) {
        var px = x0 + sw * i / (np - 1), dy = (px - x0) * K * 0.3 * up, fy = low + dy;
        if (!wear) { fy = v.foot(px) + 2 * s; if (w && Math.abs(fy - w.b.y1) > w.b.h * 0.4) fy = w.b.y1; fy = v.ground || fy; low = Math.max(low, fy); }
        pd += P2([px, fy, px, top + dy]);
      }
      add(g, 'ln', pd);
      [0.33, 0.7].forEach(function (f) { var y = top + (low - top) * f, th = Math.min(3.5 * s, (low - top) * 0.16); add(g, DIRT, P2([x0 - 3 * s, y, x0 + sw + 3 * s, y + sw * K * 0.3 * up, x0 + sw + 3 * s, y + sw * K * 0.3 * up + th, x0 - 3 * s, y + th]) + 'z'); });
    }
  });
  if (open) g.ops.push({ st: 'end' });
}
// n stretches of the building's own outline, best first: long, in plain sight, high up, off the yellow. Each is a line of points
function goldEdges(v, body, n, gone, cutY) {
  var all = [], out = [], total = 0;
  function at(x, y) { for (var j = v.polys.length - 1; j >= 0; j--) if (body[j].st !== 'k' && v.polys[j].some(function (s) { return inside(s.p, x, y); })) return j; return -1; }
  function shown(k, x, y, nx, ny) { // the line is hidden where one later part lies on both sides of it
    for (var j = k + 1; j < v.polys.length; j++) if (!gone[j] && v.polys[j].some(function (s) { return inside(s.p, x + nx, y + ny) && inside(s.p, x - nx, y - ny); })) return false;
    return y > cutY(x) + 3;
  }
  v.main.forEach(function (k) {
    if (gone[k]) return;
    v.polys[k].forEach(function (s) {
      var i = 0, m = s.z ? s.p.length : s.p.length - 1;
      while (i < m) {
        var run = [], best = [], bl = 0, len = 0, step = 0, from = i;
        do { // one straight edge, or one curve
          var a = s.p[i], c = s.p[(i + 1) % s.p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]), N = Math.max(1, Math.round(L / 2)), straight = s.line[i] !== false;
          for (var t = 0; L && t <= N; t++) {
            var x = a[0] + (c[0] - a[0]) * t / N, y = a[1] + (c[1] - a[1]) * t / N, nx = -(c[1] - a[1]) / L * 1.6, ny = (c[0] - a[0]) / L * 1.6;
            if (shown(k, x, y, nx, ny)) { if (run.length && t) len += L / N; run.push([x, y, nx, ny]); if (len > bl) { bl = len; best = run; } } else { run = []; len = 0; }
          }
          i++;
        } while (!straight && i < m && s.line[i] === false && i - from < 10);
        if (bl < 7) continue;
        var q = best[best.length >> 1], one = at(q[0] + q[2] * 1.5, q[1] + q[3] * 1.5), two = at(q[0] - q[2] * 1.5, q[1] - q[3] * 1.5), rim = [one, two].some(function (j) { return j < 0 || body[j].q; });
        var front = [one, two].every(function (j) { return j < 0 || body[j].q === 1; }); // the rim of the scenery in front, not of the building: only when there is nothing else
        var yellow = [one, two].some(function (j) { return j >= 0 && body[j].st === YELLOW; }), base = rim && at(q[0], q[1] + 4) !== k && at(q[0], q[1] - 4) >= 0 && Math.abs(q[3]) > 0.6 && q[1] > v.b.y1 - v.b.h * 0.45; // along the ground
        total += bl; all.push({ p: best, len: bl, sc: Math.min(bl, v.b.w * 0.8) * (rim ? 1.25 : 1) * (yellow ? 0.65 : 1) * (base ? 0.3 : 1) * (front ? 0.1 : 1) * (1 + 0.4 * (v.b.y1 - q[1]) / v.b.h) });
      }
    });
  });
  all.sort(function (x, y) { return y.sc - x.sc; });
  all.forEach(function (e) { // never more than about a quarter of the outline, but several always beat one
    var q = e.p[e.p.length >> 1], got = out.reduce(function (t, f) { return t + f.len; }, 0);
    if (out.length < n && (out.length < 3 || got + e.len < total * 0.3) && !out.some(function (f) { return f.p.some(function (r) { return Math.hypot(r[0] - q[0], r[1] - q[1]) < 7; }); })) out.push(e);
  });
  return out;
}
var CLIPS = 0;
function opsSvg(ops) {
  var seen = [], ids = [];
  return ops.map(function (o) {
    if (o.st === 'end') return '</g>';
    if (o.st === 'clip') { var n = seen.indexOf(o), id = n < 0 ? 'wtc' + (++CLIPS) : ids[n]; if (n >= 0) return '<g clip-path="url(#' + id + ')">'; seen.push(o); ids.push(id); return '<clipPath id="' + id + '">' + o.d.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</clipPath><g clip-path="url(#' + id + ')">'; }
    var t = sty(o.st); return '<path d="' + o.d + '" fill="' + t[0] + '"' + (t[1] !== 1 ? ' fill-opacity="' + t[1] + '"' : '') + ' stroke="' + t[2] + '"/>';
  }).join('');
}
function tree(g, pine) {
  add(g, DIRT, pg(g, [-2, 1, 2, 1, 2, -8, -2, -8]));
  if (pine) add(g, TREE, pg(g, [-10, -6, 10, -6, 0, -22]) + pg(g, [-8, -16, 8, -16, 0, -33]));
  else add(g, TREE, el(g, -6, -12, 7, 7) + el(g, 6, -12, 7, 7) + el(g, 0, -17, 10, 10));
}
function rock(g) { var d = pg(g, [-8, 1, -5, -7, 3, -9, 9, -3, 7, 2]); add(g, PAPER, d); add(g, 'sh', pg(g, [3, -9, 9, -3, 7, 2, 2, 2])); }
function person(g, col) { add(g, col, el(g, 0, -5, 3.5, 5)); add(g, PAPER, el(g, 0, -12.5, 3.2, 3.2)); }
function boat(g) { add(g, DIRT, pg(g, [-12, -3, 12, -3, 8, 3, -8, 3])); ln(g, [0, -3, 0, -21]); add(g, PAPER, pg(g, [1.5, -20, 1.5, -5, 11, -6])); }

function tent(g) {
  add(g, PAPER, pg(g, [-20, 8, 0, -28, 20, 8])); add(g, 'sh', pg(g, [0, -28, 20, 8, 5, 8])); add(g, 'k', pg(g, [-6, 8, 0, -9, 6, 8]));
  ln(g, [0, -28, 0, -42]); add(g, RED, pg(g, [0, -42, 12, -38.5, 0, -35])); add(g, YELLOW, pg(g, [24, 10, 29, -3, 34, 10]));
}
function sign(g) { ln(g, [0, 2, 0, -13]); add(g, PAPER, pg(g, [-9, -22, 9, -22, 9, -12, -9, -12])); }

tree = tagged(1, tree); rock = tagged(1, rock); person = tagged(1, person); boat = tagged(1, boat); mound = tagged(1, mound);
var KIND = { radio: 'radio mast', clock: 'clock tower', bell: 'bell tower', observatory: 'observatory', aqueduct: 'aqueduct', printing: 'printing house',
  greenhouse: 'greenhouse', windmill: 'windmill', crane: 'shipyard', ship: 'slipway', hall: 'town hall' };
var HOME = ['villa', 'townhouse', 'cottage', 'longhouse', 'temple'];
// a building has 20 levels, one per word mastered in its roots; its look changes every 5
var STAGES = ['empty plot', 'hut', 'house', 'grand house', 'landmark'];
function stageOf(lv) { return lv >= 15 ? 4 : lv >= 10 ? 3 : lv >= 5 ? 2 : lv >= 1 ? 1 : 0; }
// each area is a diamond block of 5 plots; blocks tile the island, STEP plots across
var STEP = 2.5, PLOT = [[-0.7, -0.7], [0.7, -0.7], [0, 0], [-0.7, 0.7], [0.7, 0.7]], DECO = [[0, -0.9], [-0.9, 0], [0.9, 0], [0, 0.9]];
// block positions as [column, row], Hall Green first, then outward (edge neighbours before corner ones): the order the fog lifts
var CELLS = (function () {
  var a = [], r;
  for (r = -5; r <= 4; r++) (r % 2 ? [-1, 1] : [0, 2]).forEach(function (c) { a.push([c, r]); });
  return a.sort(function (p, q) { return (Math.hypot(p[0] * 150, p[1] * 92) - Math.hypot(q[0] * 150, q[1] * 92)) || (Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0])); });
})();
function puffs(cu, cv) {
  var out = [], t = [-0.62, 0, 0.62];
  t.forEach(function (du, i) { t.forEach(function (dv, j) {
    var q = gp(cu + du, cv + dv);
    out.push([Math.round(q[0] + (hash(i + cu, j + cv) - 0.5) * 10), Math.round(q[1] - 14 + (hash(j + cv, i + cu) - 0.5) * 8), 41 + Math.round(hash(i * 3 + cu, j * 5 + cv) * 6)]);
  }); });
  return out;
}
// a landmark's flag stands on the plot's left corner, clear of the door, unless something already stands there
var FLAGS = { grex: [-27, 6], pend: [-16, 15], frmanner: [40, 2] };
// groupId picks the family's own building (buildings.js), which sizes its own landmark; without one, type picks a kit shape
function drawPlot(g, type, sec, lv, lit, worn, groupId, scaf, gold) {
  var T = lv >= 10 ? 3 : lv >= 5 ? 2 : 1, s0 = g.s, s1 = lv >= 15 ? s0 * 1.14 : s0, ox = g.ox, oy = g.oy, out = g.ops;
  if (worn || gold) { g.ops = []; g.w = worn >= 4 ? 4 : worn > 1 ? 2 : worn; if (worn >= 4) lit = false; }
  if (BUILD[groupId]) { BUILD[groupId](g, lv >= 15 ? 4 : T, ROOF[sec], lit); g.ox = ox; g.oy = oy; s1 = s0; }
  else if (type === 'hall') { g.s = s1 * (0.4 + 0.08 * T); hall(g, lit); }
  else if (SPECIAL[type]) { g.s = s1 * [0.88, 1, 1.1][T - 1]; SPECIAL[type](g, T, ROOF[sec], lit); }
  else { g.s = s1; house(g, sec, T, lit); }
  g.s = s1; if (lv >= 15) { var fl = FLAGS[groupId] || [-40, 2]; flag(g, fl[0], fl[1]); }
  if (g.ops !== out) { var body = g.ops; g.ops = out; damage(g, body, worn, scaf, gold, (T > 1 || groupId !== 'grex') && WEAR[groupId]); g.w = 0; }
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
  function draw() { ops = []; drawPlot(pen(ox, oy, s, ops), '', AREAS[a].sec, d.lv || 15, false, d.worn || 0, gid, d.scaf || 0, d.gold || 0); b = opsBox(ops); }
  for (k = 0, draw(); k < 3; k++) { var f = Math.min((vb[2] - 2 * P) / (b.x1 - b.x0), (vb[3] - 2 * P) / (b.y1 - b.y0)); if (f >= 1) break; s *= f * 0.99; draw(); }
  var dx = Math.max(0, vb[0] + P - b.x0) + Math.min(0, vb[0] + vb[2] - P - b.x1), dy = Math.max(0, vb[1] + P - b.y0) + Math.min(0, vb[1] + vb[3] - P - b.y1);
  if (dx || dy) { ox += dx; oy += dy; draw(); }
  return '<svg class="pic" viewBox="' + vb.join(' ') + '" style="background:' + ENVS[AREAS[a].land].col + '" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + opsSvg(ops) + '</svg>';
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
  var sh = [], b = opsBox(ops), S = 3, r, i, j;
  ops.forEach(function (o) { if (typeof o.d === 'string' && SOLID(o.st)) shapes(o.d).forEach(function (s) { sh.unshift({ p: s.p, b: spread([s]), v: o.k === 'r' || o.k === 't' ? 2 : 1 }); }); });
  r = { x0: b.x0, y0: b.y0, w: Math.max(0, Math.ceil((b.x1 - b.x0) / S) + 1), h: Math.max(0, Math.ceil((b.y1 - b.y0) / S) + 1), S: S, top: b.y0 };
  r.bits = new Uint8Array(r.w * r.h);
  for (j = 0; j < r.h; j++) for (i = 0; i < r.w; i++) {
    var x = b.x0 + i * S, y = b.y0 + j * S;
    var top = sh.find(function (s) { return x >= s.b.x0 && x <= s.b.x1 && y >= s.b.y0 && y <= s.b.y1 && inside(s.p, x, y); });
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
// none where a fog cloud in front would cover it
function lampPosts(areas) {
  var at = {};
  areas.forEach(function (a) { [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (d) { var k = Math.round(a.x + d[0] * 77.5) + ' ' + Math.round(a.y + d[1] * 42.5); (at[k] = at[k] || []).push(a); }); });
  return Object.keys(at).filter(function (k) { var as = at[k]; return as.some(function (a) { return a.state !== 'fog'; }) && !as.some(function (f) { return f.state === 'fog' && as.some(function (a) { return a.state !== 'fog' && f.y > a.y; }); }); })
    .map(function (k) { return k.split(' ').map(Number); });
}
// 3px cells, each marked a cell wider all round; tk also holds the "?" spans
function roomGrid(drawn, clouds, lamps, air, env) {
  var S = 3, cw = Math.ceil(W / S) + 1, ch = Math.ceil(H / S) + 1, N = cw * ch;
  var R = { S: S, own: new Int16Array(N).fill(-1), hard: new Uint8Array(N), fog: new Uint8Array(N), tk: new Uint8Array(N), walk: new Uint8Array(N) };
  R.at = function (x, y) { var cx = Math.round(x / S), cy = Math.round(y / S); return cx < 0 || cy < 0 || cx >= cw || cy >= ch ? -1 : cy * cw + cx; };
  var D = 1;
  function cells(x, y, f) { var cx = Math.round(x / S), cy = Math.round(y / S), a, b; for (a = -D; a <= D; a++) for (b = -D; b <= D; b++) if (cx + a >= 0 && cy + b >= 0 && cx + a < cw && cy + b < ch) f((cy + b) * cw + cx + a); }
  function trace(P, closed, f) { for (var i = 0; i < P.length - (closed ? 0 : 1); i++) { var a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (var t = 0; t <= L; t += 1.5) cells(a[0] + (b[0] - a[0]) * t / (L || 1), a[1] + (b[1] - a[1]) * t / (L || 1), f); } }
  function paint(d, solid, f) {
    shapes(d).forEach(function (sh) {
      trace(sh.p, sh.z || solid, f); if (!solid) return;
      var b = spread([sh]), x, y; for (y = Math.floor(b.y0 / S) * S; y <= b.y1; y += S) for (x = Math.floor(b.x0 / S) * S; x <= b.x1; x += S) if (inside(sh.p, x, y)) cells(x, y, f);
    });
  }
  // a building's loose lines (a fence, a crane) away from its solid shapes read as something else beside it
  var hard = function (c) { R.hard[c] = 1; };
  drawn.forEach(function (t) { t.ops = t.ops.filter(function (o) { return typeof o.d === 'string' && o.d && o.st !== 'sh' && o.st !== 'clip' && o.st !== 'end'; }); });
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
  // walkers: a sheep or bead is about 20 wide and 18 tall around the point that walks its route
  function band(x, y) { for (var b = y - 16; b <= y + 5; b += S) for (var a = x - 10; a <= x + 10; a += S) { var c = R.at(a, b); if (c >= 0) R.walk[c] = 1; } }
  var flock = /<g transform="translate\((-?[\d.]+) (-?[\d.]+)\)"><g class="(fl\d+_\d+p)">/g, m;
  while ((m = flock.exec(env))) {
    var kf = env.indexOf('@keyframes ' + m[3] + '{'), pts = [];
    env.slice(kf, env.indexOf('}}', kf)).replace(/translate\((-?[\d.]+)px,(-?[\d.]+)px\)/g, function (z, a, b) { pts.push([+m[1] + +a, +m[2] + +b]); return z; });
    for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (var t = 0; t <= L; t += 3) band(a[0] + (b[0] - a[0]) * t / (L || 1), a[1] + (b[1] - a[1]) * t / (L || 1)); }
  }
  (env.match(/<animateMotion[^>]* path="[^"]+"/g) || []).forEach(function (am) {
    shapes(/ path="([^"]+)"/.exec(am)[1]).forEach(function (sh) { for (var i = 0; i < sh.p.length - 1; i++) { var a = sh.p[i], b = sh.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (var t = 0; t <= L; t += 3) band(a[0] + (b[0] - a[0]) * t / (L || 1), a[1] + (b[1] - a[1]) * t / (L || 1)); } });
  });
  R.take = function (shape) { shape.forEach(function (P) { var b = spread([{ p: P }]), x, y; for (y = b.y0; y <= b.y1; y += S) for (x = b.x0; x <= b.x1; x += S) if (inside(P, x, y)) { var c = R.at(x, y); if (c >= 0) R.tk[c] = 1; } }); };
  return R;
}
var PLACED = new Map();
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
        for (var a = 2 + w / 2; a < 8 + w / 2; a += 5) { // a longer bracket when a short one is in the way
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
          if (holes.some(function (o) { return on(o, px, py, 0); })) cost += 3; // over its own door or a window
          else if (o === id && onG(g, px, py) && !(px > f0 - 1 && px < f1 + 1 && py < fy + 1 && py > fy - H - 1)) cost += 2; // over a part of its own that may stand in front
        }
        if ((!best || bad * 1e4 + cost < best.sc) && (loose > 2 || sees(ax, foot))) best = { sc: bad * 1e4 + cost, x: x, y: y, w: w, h: h, k: kb, ax: ax, ay: ay, foot: foot, sd: sd, wk: k, L: L, gy: base + K * a }; // gy: the ground under the board
        }
      }
    });
  }); }
  pass(); if (!best || best.sc >= 1e6) pass(0, 1); if (!best || best.sc >= 1e7) { var b0 = best; best = null; pass(1); pass(1, 1); if (!best) { pass(2); pass(2, 1); } if (!best) { pass(3); pass(3, 1); } if (best) best.sc += 1e5; if (b0 && (!best || b0.sc < best.sc)) best = b0; } // a wall with a lamp or a neighbour in the way beats none, but not one in the fog or crowded out
  if (!best) return null;
  var b = best; if (b.sc >= 1e4) b.tight = 1; delete b.sc; // nowhere clear of everything else, or off its walls
  var arm = [[b.ax, b.ay - 0.6], [b.ax + b.sd * b.L, b.ay + K * b.L - 0.6], [b.ax + b.sd * b.L, b.ay + K * b.L + 0.6], [b.ax, b.ay + 0.6]];
  b.P = corners(b.x, b.y, b.w + 4, b.h + 4, b.k); b.arm = arm; // P and post: the board and bracket out to their ink, which a name tag keeps off
  var all = b.P.concat(arm), xs = all.map(function (q) { return q[0]; }), ys = all.map(function (q) { return q[1]; });
  b.face = [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)]; b.box = b.face.slice(); b.post = [[b.ax, b.ay - 1.6], [arm[1][0], arm[1][1] - 1], [arm[2][0], arm[2][1] + 1], [b.ax, b.ay + 1.6]];
  b.d = para(b.x, b.y, b.w + 2, b.h + 2, b.k) + 'M' + arm.map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'z' + (b.foot > b.ay ? para(b.ax, (b.ay + b.foot) / 2, 1.4, b.foot - b.ay, 0) : '');
  room.take([corners(b.x, b.y, b.w + 8, b.h + 8, b.k), arm]);
  return b;
}
function hangOps(b, t) {
  var e = b.w / 2 - 1.5, top = b.y - b.h / 2 - 1;
  return [{ st: 'k', d: para(b.ax + b.sd * b.L / 2, b.ay + K * b.L / 2, b.L, 1.2, b.k) + (b.foot > b.ay ? para(b.ax, (b.ay + b.foot) / 2, 1.6, b.foot - b.ay + 1, 0) : para(b.ax, b.ay + 0.4, 1.4, 4, b.wk)) +
      para(b.x - e, top - 1.2 - b.k * e, 0.8, 2.4, 0) + para(b.x + e, top - 1.2 + b.k * e, 0.8, 2.4, 0) + para(b.x, b.y, b.w + 2, b.h + 2, b.k) },
    { st: 'p', d: para(b.x, b.y, b.w, b.h, b.k) }, { st: 'k', d: digits(t, b.x, b.y + CAP * FS / 2, FS, b.k) }];
}

// st: { done: areas complete, cur: [levels of the 5 buildings in the area being built], fresh: {k: 1}, jump: k, worn/scaf/gold: {id: n}, alive, lift,
//   sign: {id: [number, board colour, text colour]} }
function hamlet(st) {
  function gid(a, k) { var t = typeof AREA_GROUPS !== 'undefined' ? AREA_GROUPS : st.groups; return t ? t[a][k] : ''; }
  var done = st.done || 0, cur = st.cur || [0, 0, 0, 0, 0], things = [], plots = [], areas = [], secrets = [], rise = [], lift = [], clouds = [];
  var env = '', air = '', css = {}, lit = '', shadow = '', marks = '', road = '', lamps = '', land = '', tuft = '', flowerY = '', flowerP = '', ripple = '', i;
  function thing(x, y, draw, fog) { things.push({ x: x, y: y, draw: draw, fog: fog }); }
  AREAS.forEach(function (A, a) {
    var cell = CELLS[a], cu = (cell[0] + cell[1]) / 2 * STEP, cv = (cell[1] - cell[0]) / 2 * STEP, c = gp(cu, cv), h = STEP / 2, sum = 0;
    var dia = [gp(cu - h, cv - h), gp(cu + h, cv - h), gp(cu + h, cv + h), gp(cu - h, cv + h)], dpath = 'M' + dia.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z';
    land += dpath;
    if (a > done || (a === done && st.lift)) { // one cloud per area: ink rim first, then the paper, so the puffs merge
      var rim = '', body = '';
      puffs(cu, cv).forEach(function (p) { rim += CI(p[0], p[1], p[2] + 2.5); body += CI(p[0], p[1], p[2]); if (a > done) clouds.push([p[0], p[1], p[2] + 2.5]); });
      if (a === done) lift.push({ st: 'k', d: rim }, { st: 'p', d: body }); else thing(c[0], c[1] + DY, function (g) { add(g, 'k', rim); add(g, 'p', body); }, 1);
    }
    if (a > done) {
      areas.push({ i: a, name: A.name, land: A.land, x: Math.round(c[0]), y: Math.round(c[1]), state: 'fog', words: 0 });
      return;
    }
    road += dpath;
    var E = ENVS[A.land];
    if (E) { env += E.ground(c, a); air += E.air(c, a); E.things(c, thing); css[E.css] = 1; if (E.glow) lamps += E.glow(c); }
    dia.forEach(function (p, k) { var q = dia[(k + 1) % 4]; lamps += CI(n1((p[0] + q[0]) / 2), n1((p[1] + q[1]) / 2 - 5), 2.5); });
    A.plots.forEach(function (P, k) {
      var q = gp(cu + PLOT[k][0], cv + PLOT[k][1]), id = a + '-' + k, lv = st.lv ? st.lv[a][k] : a < done ? 20 : cur[k] || 0, fresh = !!(st.fresh && (st.fresh[id] || (a === done && st.fresh[k])));
      var isLit = lv > 0 && (st.lit ? !!st.lit[id] : fresh || (a < done && (a + k) % 3 === 0)), worn = (st.worn && st.worn[id]) || 0;
      var scaf = (st.scaf && st.scaf[id]) || 0, gold = (st.gold && st.gold[id]) || 0;
      function draw(g) { drawPlot(g, P.type, A.sec, lv, isLit, worn, gid(a, k), scaf, gold); }
      sum += lv;
      var tk = things.length, r0 = rise.length;
      if (lv > 0) {
        if (st.jump === id || (a === done && st.jump === k)) { var rg = pen(q[0], q[1], 1, rise); draw(rg); lit += rg.lit; } else thing(q[0], q[1], draw);
        shadow += 'M' + n1(q[0] - 34) + ' ' + n1(q[1] + 4) + 'a40 22 0 1 0 80 0a40 22 0 1 0 -80 0z';
      } else {
        var o = PLOT[k], m = [gp(cu + o[0] - 0.36, cv + o[1] - 0.36), gp(cu + o[0] + 0.36, cv + o[1] - 0.36), gp(cu + o[0] + 0.36, cv + o[1] + 0.36), gp(cu + o[0] - 0.36, cv + o[1] + 0.36)];
        marks += 'M' + m.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z';
        thing(q[0], q[1] - 6, function (g) { sign(g); if (st.sign && st.sign[id]) add(g, 'k', digits(st.sign[id][0], X(g, 0), Y(g, -17) + CAP * FS / 2, FS, 0)); }); // an empty lot's number on its own signpost
      }
      var group = gid(a, k), kind = KIND[P.type] || P.roots[0][0] + ' ' + HOME[A.sec];
      plots.push({ id: id, group: group, a: a, k: k, name: kind.charAt(0).toUpperCase() + kind.slice(1), type: P.type, roots: P.roots, n: lv, stage: stageOf(lv), built: lv > 0, done: lv >= 20,
        lit: isLit, worn: worn, fresh: fresh, x: Math.round(q[0]), y: Math.round(q[1]), area: A.name });
      if (things.length > tk) things[tk].own = plots[plots.length - 1]; else { var rp = plots[plots.length - 1]; rp.rops = rise.slice(r0); rp.paint = paintGrid(rise.slice(r0)); rp.risen = 1; rp.holes = rg.holes; rp.boxes = rg.boxes; rp.cyls = rg.cyls; rp.body = rise.slice(r0).filter(function (o) { return typeof o.d === 'string' && SOLID(o.st); }).map(function (o) { return o.d; }).join(''); }
    });
    (LAND[A.land] || LAND.plain).forEach(function (deco, k) {
      var q = gp(cu + DECO[k][0], cv + DECO[k][1]);
      if (k === 2 && A.secret) { // a secret lot: found once the area is complete
        secrets.push({ a: a, x: Math.round(q[0]), y: Math.round(q[1]), found: a < done });
        thing(q[0], q[1], a < done ? function (g) { g.s *= 0.8; SPECIAL.folly(g); } : sign);
      } else if (k === 0 && A.camp && sum === 0) thing(q[0], q[1], tent);
      else if (deco && !E) thing(q[0], q[1], function (g) { deco(g); });
      if (E) return; // an area's environment brings its own props and ground
      var tx = Math.round(q[0] + (hash(a, k) - 0.5) * 60), ty = Math.round(q[1] + (hash(k, a) - 0.5) * 30);
      if (k % 2) tuft += 'M' + (tx - 4) + ' ' + (ty - 5) + 'l3 6l3 -8l3 8l3 -5'; else if (k) flowerY += CI(tx, ty, 2.5); else flowerP += CI(tx, ty, 2.5);
    });
    if (!E && st.alive && (sum > 0 || a === 0)) [[0.32, 0.3, BLUE], [-0.3, -0.36, RED]].forEach(function (f, k) {
      if ((a + k) % 3 !== 2) { var q = gp(cu + f[0], cv + f[1]); thing(q[0], q[1], function (g) { person(g, f[2]); }); }
    });
    areas.push({ i: a, name: A.name, land: A.land, x: Math.round(c[0]), y: Math.round(c[1]), state: a < done ? 'done' : 'cur', words: sum });
  });
  for (i = 0; i < 70; i++) ripple += 'M' + Math.round(hash(i, 21) * W) + ' ' + Math.round(hash(i, 23) * H) + 'l9 4';
  things.sort(function (a, b) { return a.y - b.y; });
  var ops = [];
  var drawn = [];
  var depth = []; // per thing, back to front: its lit parts and its filled body, so the night layer can hide what stands behind
  things.forEach(function (t) {
    var n0 = ops.length, last = ops[n0 - 1], l0 = last && typeof last.d === 'string' ? last.d.length : 0, g = pen(t.x, t.y, 1, ops), body = '';
    t.draw(g); lit += g.lit;
    var mine = ops.slice(n0).concat(l0 && last.d.length > l0 ? [{ st: last.st, d: last.d.slice(l0) }] : []);
    if (!t.fog) drawn.push({ own: t.own ? plots.indexOf(t.own) : -1, ops: mine }); // the fog grid has the clouds
    if (t.own) { t.own.paint = paintGrid(mine); t.own.end = ops.length; t.own.holes = g.holes; t.own.boxes = g.boxes; t.own.cyls = g.cyls; t.own.di = depth.length; }
    if (last && l0 && last.d.length > l0 && SOLID(last.st)) body += last.d.slice(l0);
    for (var j = n0; j < ops.length; j++) if (SOLID(ops[j].st)) body += ops[j].d;
    depth.push({ x: t.x, y: t.y, lit: g.lit, body: body });
    if (t.own) t.own.body = body;
  });
  if (st.sign) {
    // where the signs go depends only on what is drawn and where the fog is, not on the numbers, lit windows or the hour
    var size = drawn.reduce(function (n, t) { return t.ops.reduce(function (m, o) { return m + (typeof o.d === 'string' ? o.d.length : 0); }, n + 1); }, 0); // what the signs keep clear of
    var pkey = JSON.stringify([done, !!st.alive, size, plots.map(function (p) { var s = st.sign[p.id]; return [p.group, p.n, p.worn, (st.scaf && st.scaf[p.id]) || 0, (st.gold && st.gold[p.id]) || 0, s ? s[0].length : -1]; })]);
    var placed = PLACED.get(pkey);
    if (!placed) {
      plots.forEach(function (p, i) { if (p.rops) drawn.push({ own: i, ops: p.rops }); });
      var room = roomGrid(drawn, clouds, lampPosts(areas), air, env);
      secrets.forEach(function (x) { if (!x.found) room.take([[[x.x - 16, x.y - 2], [x.x + 16, x.y - 2], [x.x + 16, x.y + 24], [x.x - 16, x.y + 24]]]); });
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
      if (!s) return;
      if (!p.n) { // the signpost an empty lot already has
        var x = p.x, y = p.y - 6 - 17 * Z, P = corners(x, y, 18 * Z + 2, 10 * Z + 2, 0);
        p.sign = { x: x, y: y, P: P, face: [P[0][0], P[0][1], P[2][0], P[2][1]], box: [P[0][0], P[0][1], P[2][0], p.y - 4], post: null };
        return;
      }
      if (!b) return;
      p.sign = Object.assign({}, b);
      p.body = (p.body || '') + b.d; // the tap outline goes with the building's, so what stands in front still wins
      var o = hangOps(b, s[0]);
      if (p.risen) rise.push.apply(rise, o); else ops.splice.apply(ops, [p.end, 0].concat(o));
      plots.forEach(function (q) { if (q.end > p.end) q.end += o.length; });
    });
  }
  plots.forEach(function (p) {
    var r = p.paint, i, b = [p.x - 10, p.y - 12, p.x + 10, p.y + 4], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (i = 0; r && i < r.bits.length; i++) if (r.bits[i]) { var x = r.x0 + (i % r.w) * r.S, y = r.y0 + Math.floor(i / r.w) * r.S; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    p.box = !p.n && p.sign ? p.sign.box : x0 < 1e9 ? [x0, y0, x1, y1] : b; // what the building's drawing spans; an empty lot's, its signpost
    // every outline turned the same way round, so the tap layer's nonzero fill covers all of them and cuts no holes where they overlap
    if (p.body) p.body = shapes(p.body).map(function (s) {
      var q = s.p, k, j, a = 0; for (k = 0, j = q.length - 1; k < q.length; j = k++) a += (q[j][0] - q[k][0]) * (q[j][1] + q[k][1]);
      return 'M' + (a < 0 ? q.slice().reverse() : q).map(function (v) { return n1(v[0]) + ' ' + n1(v[1]); }).join('L') + 'z';
    }).join('');
    delete p.paint; delete p.end; delete p.di; delete p.holes; delete p.boxes; delete p.cyls; delete p.risen; delete p.rops;
  });
  var c5 = cur.reduce(function (x, y) { return x + y; }, 0), all = done >= AREAS.length;
  function nz(s) { return s || 'M0 0'; }
  return { env: Object.keys(css).join('') + env, air: air, ops: ops, depth: depth, rise: rise, lift: lift, plots: plots, areas: areas, secrets: secrets, lit: nz(lit), lamps: nz(lamps), shadow: nz(shadow), marks: nz(marks), road: nz(road), land: land, ripple: ripple, clouds: clouds,
    tuft: nz(tuft), flowerY: nz(flowerY), flowerP: nz(flowerP), done: done, cur: Math.min(done, AREAS.length - 1), words: done * 100 + (all ? 0 : c5), left: all ? 0 : 100 - c5, allDone: all };
}
function SOLID(st) { return st !== 'sh' && st !== 'ln' && st !== 'lb' && st !== 'clip' && st !== 'end'; }
function sty(st) {
  if (st === 'sh') return [INK, 0.16, 'none'];
  if (st === 'ln') return ['none', 1, INK];
  if (st === 'lb') return ['none', 1, BLUE];
  if (st === 'k') return [INK, 1, 'none'];
  if (st === 'p') return [PAPER, 1, 'none'];
  if (st === GOLD) return ['#F2A100', 1, 'none']; // deeper than the yellow roofs, so it shows on them
  if (st === SHEEN) return ['#FFF0A3', 1, 'none']; if (st === GLINT) return ['#FFFFFF', 1, 'none'];
  return [st, 1, INK];
}
// the paint list cut into groups of SLOTS steps, one <svg> each in the artboards
var SLOTS = 16;
function chunks(ops) {
  var out = [], i, j;
  for (i = 0; i < ops.length; i += SLOTS) {
    var c = {};
    for (j = 0; j < SLOTS; j++) { var o = ops[i + j], s = o ? sty(o.st) : ['none', 1, 'none']; c['d' + j] = o ? o.d : 'M0 0'; c['f' + j] = s[0]; c['o' + j] = s[1]; c['k' + j] = s[2]; }
    out.push(c);
  }
  return out;
}
