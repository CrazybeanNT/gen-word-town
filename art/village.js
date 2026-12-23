// Each mastered word is a building level (20 levels); only a complete area lifts the next fog.
var W = 865, H = 1100, CX = 355, CY = 630, DX = 62, DY = 34, K = DY / DX, Z = 0.92;
var INK = '#17153B', PAPER = '#FFF9E8', YELLOW = '#FFC72C', BLUE = '#2A3FDB', RED = '#C2361B', MUTED = '#4A4770';
var GOLD = 'gd', GRASS = '#8BCB5E', TREE = '#3D9A50', DIRT = '#E3C084', WATER = '#5DB8EA';
function n1(v) { return Math.round(v * 10) / 10; }
function gp(u, v) { return [CX + (u - v) * DX, CY + (u + v) * DY]; }
function hash(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
function CI(cx, cy, r) { return 'M' + n1(cx - r) + ' ' + n1(cy) + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0z'; }

// fills from separate calls stay separate paths: in one path a part's outline shows through whatever stands in front of it
var THIN = { sh: 1, ln: 1, lb: 1, k: 1, p: 1 };
// pen: local building units -> map pixels
function pen(ox, oy, s, out) { return { ox: ox, oy: oy, s: s * Z, ops: out || [], lit: '' }; }
function add(g, st, d) { var l = g.ops[g.ops.length - 1]; if (l && l.st === st && THIN[st]) l.d += d; else g.ops.push({ st: st, d: d }); }
function X(g, x) { return n1(g.ox + x * g.s); }
function Y(g, y) { return n1(g.oy + y * g.s); }
function pl(g, a) { var s = 'M' + X(g, a[0]) + ' ' + Y(g, a[1]); for (var i = 2; i < a.length; i += 2) s += 'L' + X(g, a[i]) + ' ' + Y(g, a[i + 1]); return s; }
function pg(g, a) { return pl(g, a) + 'z'; }
function el(g, cx, cy, rx, ry) { rx = n1(rx * g.s); ry = n1(ry * g.s); return 'M' + n1(g.ox + cx * g.s - rx) + ' ' + Y(g, cy) + 'a' + rx + ' ' + ry + ' 0 1 0 ' + n1(2 * rx) + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + n1(-2 * rx) + ' 0z'; }
function ln(g, a) { add(g, 'ln', pl(g, a)); }
// footprint corners of a box: half-sizes au (along the left wall) and av (along the right wall)
function cor(cx, cy, au, av) { return { Lx: cx - au - av, Ly: cy + K * (av - au), Fx: cx + au - av, Fy: cy + K * (au + av), Rx: cx + au + av, Ry: cy + K * (au - av), Bx: cx - au + av, By: cy - K * (au + av) }; }
function box(g, cx, cy, au, av, h, col) {
  var c = cor(cx, cy, au, av), r = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, c.Rx, c.Ry - h, c.Fx, c.Fy - h]);
  add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, c.Fx, c.Fy - h, c.Lx, c.Ly - h]) + r); add(g, 'sh', r);
}
function top(g, cx, cy, au, av, h, col) { var c = cor(cx, cy - h, au, av); add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, c.Rx, c.Ry, c.Bx, c.By])); }
function hip(g, cx, cy, au, av, h, rh, col, o) {
  var c = cor(cx, cy - h, au + o, av + o), ay = cy - h - rh, r = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, cx, ay]);
  add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, cx, ay]) + r); add(g, 'sh', r);
}
function gable(g, cx, cy, au, av, h, rh, col, wall, o) {
  var c = cor(cx, cy - h, au, av), t = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, cx + au, cy + K * au - h - rh]);
  add(g, wall, t); add(g, 'sh', t);
  var e = cor(cx, cy - h, au + o, av + o), a2 = au + o;
  add(g, col, pg(g, [e.Lx, e.Ly, e.Fx, e.Fy, cx + a2, cy + K * a2 - h - rh, cx - a2, cy - K * a2 - h - rh]));
}
function mansard(g, cx, cy, au, av, h, rh, col, o) {
  var c = cor(cx, cy - h, au + o, av + o), u = cor(cx, cy - h - rh, au * 0.55, av * 0.55), r = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, u.Rx, u.Ry, u.Fx, u.Fy]);
  add(g, col, pg(g, [c.Lx, c.Ly, c.Fx, c.Fy, u.Fx, u.Fy, u.Lx, u.Ly]) + r); add(g, 'sh', r);
  add(g, col, pg(g, [u.Lx, u.Ly, u.Fx, u.Fy, u.Rx, u.Ry, u.Bx, u.By]));
}
function arcTo(g, r, sweep, x, y) { return 'A' + n1(r * g.s) + ' ' + n1(r * K * g.s) + ' 0 0 ' + sweep + ' ' + X(g, x) + ' ' + Y(g, y); }
function cyl(g, cx, cy, r, r2, h, col) {
  add(g, col, 'M' + X(g, cx - r) + ' ' + Y(g, cy) + 'L' + X(g, cx - r2) + ' ' + Y(g, cy - h) + arcTo(g, r2, 1, cx + r2, cy - h) + 'L' + X(g, cx + r) + ' ' + Y(g, cy) + arcTo(g, r, 1, cx - r, cy) + 'z');
  add(g, 'sh', 'M' + X(g, cx + 1) + ' ' + Y(g, cy - h - r2 * K) + 'L' + X(g, cx + r2) + ' ' + Y(g, cy - h) + 'L' + X(g, cx + r) + ' ' + Y(g, cy) + arcTo(g, r, 1, cx + 1, cy + r * K) + 'z');
}
function cone(g, cx, cy, r, h, rh, col) {
  add(g, col, 'M' + X(g, cx - r) + ' ' + Y(g, cy - h) + arcTo(g, r, 0, cx + r, cy - h) + 'L' + X(g, cx) + ' ' + Y(g, cy - h - rh) + 'z');
  add(g, 'sh', 'M' + X(g, cx + 1) + ' ' + Y(g, cy - h + r * K) + arcTo(g, r, 0, cx + r, cy - h) + 'L' + X(g, cx) + ' ' + Y(g, cy - h - rh) + 'z');
}
// windows and doors sit on the left wall (t = 0..1 along it, z = height of the sill) or the right wall
function wl(g, b, t, z, w, h, lit) {
  var c = cor(b[0], b[1], b[2], b[3]), x = c.Lx + t * 2 * b[2] - w / 2, y = c.Ly + (t * 2 * b[2] - w / 2) * K - z;
  var d = pg(g, [x, y, x + w, y + w * K, x + w, y + w * K - h, x, y - h]); add(g, 'k', d); if (lit) g.lit += d;
}
function wr(g, b, t, z, w, h, lit) {
  var c = cor(b[0], b[1], b[2], b[3]), x = c.Fx + t * 2 * b[3] - w / 2, y = c.Fy - (t * 2 * b[3] - w / 2) * K - z;
  var d = pg(g, [x, y, x + w, y - w * K, x + w, y - w * K - h, x, y - h]); add(g, 'k', d); if (lit) g.lit += d;
}
function rows(g, b, z0, n, lit) { for (var i = 0; i < n; i++) { wl(g, b, 0.25, z0 + i * 13, 6, 8, lit); wl(g, b, 0.6, z0 + i * 13, 6, 8, lit); wr(g, b, 0.5, z0 + i * 13, 6, 8, lit); } }
function flag(g, x, y) { ln(g, [x, y, x, y - 22]); add(g, BLUE, pg(g, [x, y - 22, x + 12, y - 18.5, x, y - 15])); }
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
    for (var i = 0; i < 4; i++) {
      var a = 0.5 + i * Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), px = -dy * 8, py = dx * 8;
      add(g, PAPER, pg(g, [hx + dx * 9, hy + dy * 9, hx + dx * 32, hy + dy * 32, hx + dx * 32 + px, hy + dy * 32 + py, hx + dx * 9 + px, hy + dy * 9 + py]));
      ln(g, [hx, hy, hx + dx * 32, hy + dy * 32]); ln(g, [hx + dx * 20 + px, hy + dy * 20 + py, hx + dx * 20, hy + dy * 20]);
    }
    add(g, 'k', el(g, hx, hy, 2.5, 2.5));
  },
  observatory: function (g, T, R, lit) { // astro, star
    var hh = 16 + 5 * T, r = 16 + 2 * T;
    cyl(g, 0, 0, r, r, hh, PAPER); add(g, 'k', pg(g, [-4, r * K, 4, r * K, 4, r * K - 12, -4, r * K - 12]));
    add(g, BLUE, 'M' + X(g, -r) + ' ' + Y(g, -hh) + 'A' + n1(r * g.s) + ' ' + n1(r * g.s) + ' 0 0 1 ' + X(g, r) + ' ' + Y(g, -hh) + arcTo(g, r, 1, -r, -hh) + 'z');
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
    add(g, BLUE, pg(g, [-32, 2, 4, 2, -2, 14, -25, 14])); add(g, PAPER, pg(g, [-34, -2, 6, -2, 4, 3, -32, 3])); // a boat on the slip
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
  box(g, 0, 0, 44, 44, 6, DIRT); top(g, 0, 0, 44, 44, 6, DIRT);
  box(g, 0, -6, 34, 34, 30, PAPER);
  for (i = 1; i < 9; i++) if (i !== 4 && i !== 5) ln(g, [c.Lx + i * 7.5, c.Ly + i * 7.5 * K, c.Lx + i * 7.5, c.Ly + i * 7.5 * K - 30]);
  add(g, 'k', 'M' + X(g, c.Lx + 29) + ' ' + Y(g, c.Ly + 29 * K) + 'L' + X(g, c.Lx + 29) + ' ' + Y(g, c.Ly + 29 * K - 14) + 'Q' + X(g, c.Lx + 34) + ' ' + Y(g, c.Ly + 34 * K - 24) + ' ' + X(g, c.Lx + 39) + ' ' + Y(g, c.Ly + 39 * K - 14) + 'L' + X(g, c.Lx + 39) + ' ' + Y(g, c.Ly + 39 * K) + 'z');
  wr(g, b, 0.25, 10, 7, 10, lit); wr(g, b, 0.5, 10, 7, 10, lit); wr(g, b, 0.75, 10, 7, 10, lit);
  hip(g, 0, -6, 34, 34, 30, 20, YELLOW, 4);
  box(g, 0, -46, 11, 11, 30, PAPER); add(g, PAPER, el(g, -5.5, -55, 5, 5.6)); ln(g, [-5.5, -58.5, -5.5, -55, -3, -53.5]);
  hip(g, 0, -46, 11, 11, 30, 20, BLUE, 3); ln(g, [0, -96, 0, -116]); add(g, RED, pg(g, [0, -116, 14, -112, 0, -108]));
}
// worn = words broken now: 1 cracks, 2-3 a hole in the roof, 4+ half fallen. scaf = a repair is half done. gold = words mended.
function bounds(ops) {
  var b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
  ops.forEach(function (o) {
    if (o.st === 'sh' || o.st === 'ln' || o.st === 'lb') return;
    o.d.replace(/[ML](-?[\d.]+)[ ,](-?[\d.]+)/g, function (m, x, y) { x = +x; y = +y; if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; return m; });
  });
  b.w = b.x1 - b.x0; b.h = b.y1 - b.y0; return b;
}
function P2(a) { var s = 'M' + n1(a[0]) + ' ' + n1(a[1]); for (var i = 2; i < a.length; i += 2) s += 'L' + n1(a[i]) + ' ' + n1(a[i + 1]); return s; }
function crack(x, y, len, wd, seed) {
  var l = [], r = [], i, n = 4;
  for (i = 0; i <= n; i++) {
    var px = x + (i % 2 ? 1 : -1) * len * 0.12 + (hash(seed, i) - 0.5) * len * 0.1, py = y - i * len / n, t = wd * (1 - i / (n + 1)) / 2;
    l.push(px - t, py); r.unshift(px + t, py);
  }
  return P2(l.concat(r)) + 'z';
}
function damage(g, body, worn, scaf, gold) {
  var b = bounds(body), s = g.s, sil = [], i, c = '';
  body.forEach(function (o) { if (o.st !== 'ln' && o.st !== 'lb') sil.push(o.d); });
  if (worn >= 4) { // the top half has come down: cut along a broken line
    var yc = b.y0 + b.h * 0.5, edge = [], cut;
    for (i = 0; i <= 6; i++) edge.push(b.x0 - 4 + (b.w + 8) * i / 6, yc + (i % 2 ? -1 : 1) * b.h * 0.06 + (hash(7, i) - 0.5) * b.h * 0.08);
    cut = P2(edge.concat([b.x1 + 4, b.y1 + 30, b.x0 - 4, b.y1 + 30])) + 'z';
    g.ops.push({ st: 'clip', d: [cut] }); Array.prototype.push.apply(g.ops, body); g.ops.push({ st: 'end' });
    g.ops.push({ st: 'clip', d: sil }); g.ops.push({ st: 'ln', d: P2(edge) });
  } else { Array.prototype.push.apply(g.ops, body); if (worn) g.ops.push({ st: 'clip', d: sil }); }
  if (worn >= 2 && worn < 4) { // a hole through the roof, with broken rafters
    var hx = b.x0 + b.w * 0.45, hy = b.y0 + b.h * 0.36, rx = Math.max(7 * s, b.w * 0.17), ry = Math.max(6 * s, b.h * 0.12), hole = [];
    for (i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2, k = i % 2 ? 0.6 : 1; hole.push(hx + Math.cos(a) * rx * k, hy + Math.sin(a) * ry * k); }
    add(g, 'k', P2(hole) + 'z');
    add(g, 'p', P2([hx - rx * 0.9, hy - ry * 0.2, hx - rx * 0.1, hy + ry * 0.3, hx - rx * 0.2, hy + ry * 0.5, hx - rx * 0.95, hy + ry * 0.05]) + 'z');
  }
  if (worn) for (i = 0; i < 2; i++) c += crack(b.x0 + b.w * [0.36, 0.72][i], b.y0 + b.h * [0.84, 0.76][i], b.h * 0.38, 4.6 * s, i + 3);
  if (c) add(g, 'k', c);
  if (worn) g.ops.push({ st: 'end' });
  if (worn >= 4) [[0.15, 1, 1.3], [0.85, 0.96, 1.1], [0.5, 1.04, 0.9]].forEach(function (q, j) { // rubble at its feet
    var x = b.x0 + b.w * q[0], y = b.y1 - b.h * 0.06 * q[1], r = 7 * s * q[2], d = P2([x - r, y, x - r * 0.6, y - r * 0.9, x + r * 0.3, y - r, x + r, y - r * 0.3, x + r * 0.8, y + r * 0.2]) + 'z';
    add(g, j % 2 ? DIRT : PAPER, d);
  });
  if (gold) { // each word won back turns one more stretch of the outline gold, for good; it glows at night
    var es = goldEdges(body, gold, worn >= 4 ? yc : -1e9), band = function (hw) {
      return es.map(function (e) {
        var dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], m = hw / e.len, nx = -dy * m, ny = dx * m;
        return P2([e.a[0] + nx, e.a[1] + ny, e.b[0] + nx, e.b[1] + ny, e.b[0] - nx, e.b[1] - ny, e.a[0] - nx, e.a[1] - ny]) + 'z';
      }).join('');
    };
    if (es.length) { add(g, 'k', band(2.6)); add(g, GOLD, band(1.5)); g.lit += band(1.7); } // ink either side keeps it clear of yellow roofs
  }
  if (scaf) { // a repair half done: poles and planks up the front
    var sx = b.x0 + b.w * 0.16, sw = b.w * 0.42, top = b.y0 + b.h * 0.42, foot = b.y1 - b.h * 0.04, pd = '';
    for (i = 0; i < 4; i++) pd += P2([sx + sw * i / 3, foot + sw * i / 3 * K * 0.3, sx + sw * i / 3, top + sw * i / 3 * K * 0.3]);
    add(g, 'ln', pd);
    [0.35, 0.7].forEach(function (f) { var y = top + (foot - top) * f; add(g, DIRT, P2([sx - 3 * s, y, sx + sw + 3 * s, y + sw * K * 0.3, sx + sw + 3 * s, y + sw * K * 0.3 + 3.5 * s, sx - 3 * s, y + 3.5 * s]) + 'z'); });
  }
}
// later-drawn edges are more likely on top; never more than a quarter of the outline
function goldEdges(body, n, cutY) {
  var all = [], out = [];
  body.forEach(function (o, k) {
    if (o.st === 'sh' || o.st === 'k' || o.st === 'p' || o.st === GOLD || o.st === 'ln' || o.st === 'lb') return;
    o.d.split('M').forEach(function (sp) {
      if (!sp || /[^\d\s.,Lz-]/.test(sp)) return; // straight-sided shapes only
      var p = sp.replace('z', '').split('L').map(function (q) { return q.trim().split(/[ ,]+/).map(Number); }), m = sp.indexOf('z') >= 0 ? p.length : p.length - 1;
      for (var i = 0; i < m; i++) { var a = p[i], b = p[(i + 1) % p.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len > 6 && Math.min(a[1], b[1]) > cutY) all.push({ a: a, b: b, len: len, sc: len * (1 + k / body.length) }); }
    });
  });
  all.sort(function (x, y) { return y.sc - x.sc; });
  n = Math.min(n, Math.max(1, Math.floor(all.length / 4)));
  all.forEach(function (e) {
    var mx = (e.a[0] + e.b[0]) / 2, my = (e.a[1] + e.b[1]) / 2;
    if (out.length < n && !out.some(function (f) { return Math.hypot((f.a[0] + f.b[0]) / 2 - mx, (f.a[1] + f.b[1]) / 2 - my) < 8; })) out.push(e);
  });
  return out;
}
var CLIPS = 0;
function opsSvg(ops) {
  return ops.map(function (o) {
    if (o.st === 'end') return '</g>';
    if (o.st === 'clip') { var id = 'wtc' + (++CLIPS); return '<clipPath id="' + id + '">' + o.d.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</clipPath><g clip-path="url(#' + id + ')">'; }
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
  if (worn || gold) { g.ops = []; if (worn >= 4) lit = false; }
  if (BUILD[groupId]) { BUILD[groupId](g, lv >= 15 ? 4 : T, ROOF[sec], lit); g.ox = ox; g.oy = oy; s1 = s0; }
  else if (type === 'hall') { g.s = s1 * (0.4 + 0.08 * T); hall(g, lit); }
  else if (SPECIAL[type]) { g.s = s1 * [0.88, 1, 1.1][T - 1]; SPECIAL[type](g, T, ROOF[sec], lit); }
  else { g.s = s1; house(g, sec, T, lit); }
  g.s = s1; if (lv >= 15) { var fl = FLAGS[groupId] || [-40, 2]; flag(g, fl[0], fl[1]); }
  if (g.ops !== out) { var body = g.ops; g.ops = out; damage(g, body, worn, scaf, gold); }
  g.s = s0;
}
function familyLandmarkPicture(gid, d) {
  var a = 0; d = d || {}; AREA_GROUPS.forEach(function (gs, i) { if (gs.indexOf(gid) >= 0) a = i; });
  var ops = []; drawPlot(pen(150, 100, 1.45, ops), '', AREAS[a].sec, d.lv || 15, false, d.worn || 0, gid, d.scaf || 0, d.gold || 0);
  return '<svg class="pic" viewBox="' + (d.vb || '0 0 300 128') + '" style="background:' + ENVS[AREAS[a].land].col + '" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + opsSvg(ops) + '</svg>';
}
function mound(g) { add(g, TREE, 'M' + X(g, -24) + ' ' + Y(g, 5) + 'Q' + X(g, -8) + ' ' + Y(g, -30) + ' ' + X(g, 6) + ' ' + Y(g, -12) + 'Q' + X(g, 16) + ' ' + Y(g, -22) + ' ' + X(g, 26) + ' ' + Y(g, 5) + 'z'); }
function pier(g) { add(g, DIRT, pg(g, [-16, -6, 14, 10, 8, 14, -22, -2])); ln(g, [-8, 4, -8, 12]); ln(g, [6, 12, 6, 19]); }
var LAND = {
  plain: [tree, tree, rock, null], forest: [function (g) { tree(g, true); }, tree, function (g) { tree(g, true); }, tree],
  hills: [mound, tree, mound, null], lake: [tree, null, tree, function (g) { add(g, WATER, el(g, 0, 0, 24, 11)); }],
  harbour: [tree, rock, null, function (g) { pier(g); g.ox += 22; g.oy += 6; boat(g); }],
  cliffs: [function (g) { g.s *= 1.5; rock(g); }, function (g) { g.s *= 1.8; rock(g); }, function (g) { tree(g, true); }, rock]
};
// st: { done: areas complete, cur: [levels of the 5 buildings in the area being built], fresh: {k: 1}, jump: k, worn/scaf/gold: {id: n}, alive, lift }
function hamlet(st) {
  function gid(a, k) { var t = typeof AREA_GROUPS !== 'undefined' ? AREA_GROUPS : st.groups; return t ? t[a][k] : ''; }
  var done = st.done || 0, cur = st.cur || [0, 0, 0, 0, 0], things = [], plots = [], areas = [], secrets = [], rise = [], lift = [];
  var env = '', air = '', css = {}, lit = '', shadow = '', marks = '', road = '', lamps = '', land = '', tuft = '', flowerY = '', flowerP = '', ripple = '', i;
  function thing(x, y, draw) { things.push({ x: x, y: y, draw: draw }); }
  AREAS.forEach(function (A, a) {
    var cell = CELLS[a], cu = (cell[0] + cell[1]) / 2 * STEP, cv = (cell[1] - cell[0]) / 2 * STEP, c = gp(cu, cv), h = STEP / 2, sum = 0;
    var dia = [gp(cu - h, cv - h), gp(cu + h, cv - h), gp(cu + h, cv + h), gp(cu - h, cv + h)], dpath = 'M' + dia.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z';
    land += dpath;
    if (a > done || (a === done && st.lift)) { // one cloud per area: ink rim first, then the paper, so the puffs merge
      var rim = '', body = '';
      puffs(cu, cv).forEach(function (p) { rim += CI(p[0], p[1], p[2] + 2.5); body += CI(p[0], p[1], p[2]); });
      if (a === done) lift.push({ st: 'k', d: rim }, { st: 'p', d: body }); else thing(c[0], c[1] + DY, function (g) { add(g, 'k', rim); add(g, 'p', body); });
    }
    if (a > done) { // what waits there shows through the fog as a shadow
      var tmp = [], d = '';
      A.plots.forEach(function (P, k) { var q = gp(cu + PLOT[k][0], cv + PLOT[k][1]); drawPlot(pen(q[0], q[1], 1, tmp), P.type, A.sec, 7, false, 0, gid(a, k)); });
      tmp.forEach(function (o) { if (o.st !== 'ln' && o.st !== 'lb' && o.st !== 'sh') d += o.d; });
      thing(c[0], c[1] + STEP * DY + 30, function (g) { add(g, 'sh', d); });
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
      if (lv > 0) {
        if (st.jump === id || (a === done && st.jump === k)) { var rg = pen(q[0], q[1], 1, rise); draw(rg); lit += rg.lit; } else thing(q[0], q[1], draw);
        shadow += 'M' + n1(q[0] - 34) + ' ' + n1(q[1] + 4) + 'a40 22 0 1 0 80 0a40 22 0 1 0 -80 0z';
      } else {
        var o = PLOT[k], m = [gp(cu + o[0] - 0.36, cv + o[1] - 0.36), gp(cu + o[0] + 0.36, cv + o[1] - 0.36), gp(cu + o[0] + 0.36, cv + o[1] + 0.36), gp(cu + o[0] - 0.36, cv + o[1] + 0.36)];
        marks += 'M' + m.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z';
        thing(q[0], q[1] - 6, sign);
      }
      var group = gid(a, k), kind = KIND[P.type] || P.roots[0][0] + ' ' + HOME[A.sec];
      plots.push({ id: id, group: group, a: a, k: k, name: kind.charAt(0).toUpperCase() + kind.slice(1), type: P.type, roots: P.roots, n: lv, stage: stageOf(lv), built: lv > 0, done: lv >= 20,
        lit: isLit, worn: worn, fresh: fresh, x: Math.round(q[0]), y: Math.round(q[1]), area: A.name });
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
  things.forEach(function (t) { var g = pen(t.x, t.y, 1, ops); t.draw(g); lit += g.lit; });
  var c5 = cur.reduce(function (x, y) { return x + y; }, 0), all = done >= AREAS.length;
  function nz(s) { return s || 'M0 0'; }
  return { env: Object.keys(css).join('') + env, air: air, ops: ops, rise: rise, lift: lift, plots: plots, areas: areas, secrets: secrets, lit: nz(lit), lamps: nz(lamps), shadow: nz(shadow), marks: nz(marks), road: nz(road), land: land, ripple: ripple,
    tuft: nz(tuft), flowerY: nz(flowerY), flowerP: nz(flowerP), done: done, cur: Math.min(done, AREAS.length - 1), words: done * 100 + (all ? 0 : c5), left: all ? 0 : 100 - c5, allDone: all };
}
function sty(st) {
  if (st === 'sh') return [INK, 0.16, 'none'];
  if (st === 'ln') return ['none', 1, INK];
  if (st === 'lb') return ['none', 1, BLUE];
  if (st === 'k') return [INK, 1, 'none'];
  if (st === 'p') return [PAPER, 1, 'none'];
  if (st === GOLD) return [YELLOW, 1, 'none'];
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
