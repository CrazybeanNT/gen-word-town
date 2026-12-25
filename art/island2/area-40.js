var COPPER = '#C8733A', STONE = '#B9B4AE', WOOD = '#B9773F';
function spar(g, x, y, x1, y1, w, col) { var L = Math.sqrt((x1 - x) * (x1 - x) + (y1 - y) * (y1 - y)), nx = -(y1 - y) / L * w, ny = (x1 - x) / L * w; add(g, col, pg(g, [x - nx, y - ny, x1 - nx, y1 - ny, x1 + nx, y1 + ny, x + nx, y + ny])); }

function torii(g, x, y, w, h, T) { // two posts w either side of (x, y) along the left-wall axis, two beams across
  var up = T > 3 ? 4 : 0;
  function beam(L, z, t, col, up) { add(g, col, P(g, ['M', x - L, y - L * K - z - up, 'Q', x, y - z + up / 2, x + L, y + L * K - z - up, 'L', x + L, y + L * K - z - t - up, 'Q', x, y - z - t + up / 2, x - L, y - L * K - z - t - up, 'z'])); }
  [-w, w].forEach(function (d) { cyl(g, x + d, y + d * K, 2.4, 2, h, RED); add(g, 'k', pg(g, [x + d - 2.6, y + d * K + 1, x + d + 2.6, y + d * K + 1, x + d + 2.5, y + d * K - 3, x + d - 2.5, y + d * K - 3])); });
  beam(w + 3, h - 10, 2.8, RED, 0); kind(g, 'w');
  if (T > 1) add(g, RED, pg(g, [x - 1.7, y - h + 7.2, x + 1.7, y - h + 7.2, x + 1.7, y - h + 1, x - 1.7, y - h + 1]));
  beam(w + 6.5, h - 1, 3.4, RED, up); kind(g, 'w'); beam(w + 8, h + 2.4, 2, 'k', up);
}
function slamp(g, x, y, lit) {
  var d = pg(g, [x - 2.4, y - 7, x + 2.4, y - 7, x + 2.4, y - 11.5, x - 2.4, y - 11.5]);
  add(g, STONE, pg(g, [x - 3.2, y, x + 3.2, y, x + 1.3, y - 2, x + 1.3, y - 7, x - 1.3, y - 7, x - 1.3, y - 2])); add(g, YELLOW, d); if (lit) g.lit += d; add(g, STONE, pg(g, [x - 4.6, y - 11.5, x + 4.6, y - 11.5, x, y - 16]));
}
def('japanese', 'torii gate', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var w = [10, 11, 12, 13][T - 1], h = [26, 30, 34, 38][T - 1], x = T > 2 ? -5 : 0, y = T > 2 ? 4 : 0;
  g.q = 1; add(g, WATER, P(g, ['M', -28, 3, 'Q', -28, -9.5, 0, -9.5, 'Q', 28, -9.5, 28, 3, 'Q', 28, 15.5, 0, 15.5, 'Q', -28, 15.5, -28, 3, 'z'])); mv(g, 'drift', 0, 0, function () { add(g, 'p', pl(g, [-21, 5, -13, 5]) + pl(g, [10, 11, 18, 11])); }, { far: [6, 0] }); g.q = 0;
  if (T > 2) torii(g, 14, -9, w * 0.7, h * 0.72, T);
  torii(g, x, y, w, h, T);
  if (T > 1) { slamp(g, x - w - 10, y + 4, lit); slamp(g, x + w - 12, y + w * K + 9, lit); }
  if (T > 3) { // the straw rope and its paper streamers
    g.q = 2; add(g, 'ln', P(g, ['M', x - w, y - w * K - h + 12, 'Q', x, y - h + 19, x + w, y + w * K - h + 12]));
    [-0.5, 0, 0.5].forEach(function (f) { var px = x + f * w, py = y + f * w * K - h + 15.5 - Math.abs(f) * 3; mv(g, 'swing', px, py, function () { add(g, PAPER, pg(g, [px - 1.6, py, px + 1.6, py, px + 2.6, py + 5, px - 0.6, py + 5])); }, { a: 18 }); }); g.q = 0;
  }
}));

def('hebrew', 'scroll house', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var au = [12, 14, 16, 16][T - 1], h = [21, 26, 30, 32][T - 1], c = cor(0, 0, au, 0), i = 0, z, s = '', H = h + 27, cc = cor(0, 0, au + 6, 7);
  function roller(x, y) {
    add(g, DIRT, el(g, x, y, 4.6, 4.6 * K)); cyl(g, x, y - 1.5, 3.3, 3.3, h - 3, PAPER); add(g, DIRT, el(g, x, y - h + 1.5, 4.6, 4.6 * K));
    add(g, DIRT, pg(g, [x - 1.3, y - h + 1, x + 1.3, y - h + 1, x + 1.3, y - h - 4.5, x - 1.3, y - h - 4.5]) + el(g, x, y - h - 5.5, 2.3, 2.3));
    if (T > 2) crown(g, x, y - h - 7, 0.36);
  }
  if (T > 1) { box(g, 0, 2, au + 4, 4, 2, STONE); top(g, 0, 2, au + 4, 4, 2, STONE); lift(g, -2); }
  if (T > 3) { ln(g, [cc.Bx, cc.By, cc.Bx, cc.By - H]); ln(g, [cc.Lx, cc.Ly, cc.Lx, cc.Ly - H]); ln(g, [cc.Rx, cc.Ry, cc.Rx, cc.Ry - H]); }
  add(g, PAPER, lq(g, c, 0, 2 * au, 2, h - 3)); kind(g, 'w');
  for (z = h - 7; z > (T > 1 ? 11 : 5); z -= 4.5, i++) s += pl(g, [c.Lx + 5, c.Ly + 5 * K - z, c.Lx + au - 1 - i % 2 * 3, c.Ly + (au - 1 - i % 2 * 3) * K - z]) + pl(g, [c.Lx + au + 2, c.Ly + (au + 2) * K - z, c.Lx + 2 * au - 5 - i % 3, c.Ly + (2 * au - 5 - i % 3) * K - z]);
  mv(g, 'blink', 0, 0, function () { add(g, 'ln', s); });
  if (T > 1) archL(g, c, au - 3.5, au + 3.5, 5);
  roller(c.Lx, c.Ly); roller(c.Fx, c.Fy);
  if (T > 3) { // the canopy stands clear above the crowns so it never hides them
    g.q = 2; ln(g, [cc.Fx, cc.Fy, cc.Fx, cc.Fy - H]);
    add(g, BLUE, pg(g, [cc.Lx, cc.Ly - H, cc.Fx, cc.Fy - H, cc.Rx, cc.Ry - H, cc.Bx, cc.By - H])); add(g, R, lq(g, cc, 0, 2 * au + 12, H - 4.5, H) + rq(g, cc, 0, 14, H - 4.5, H)); g.q = 0;
  }
  if (T > 1) lift(g, 2);
}));

function still(g, x, y, s, lit) {
  at(g, x, y, s, function (g) {
    box(g, 0, 0, 6.5, 6.5, 5, STONE); var f = lq(g, cor(0, 0, 6.5, 6.5), 4, 9, 0, 3.6); mv(g, 'blink', 0, 0, function () { add(g, RED, f); }); if (lit) g.lit += f;
    add(g, COPPER, P(g, ['M', -9, -4, 'Q', -12.5, -15, -3, -20, 'L', -2, -27, 'Q', -2, -33, 4, -33, 'L', 17, -27, 'L', 17, -23, 'L', 5, -29, 'Q', 2, -29, 2, -27, 'L', 3, -20, 'Q', 12.5, -15, 9, -4, 'Q', 0, 1, -9, -4, 'z'])); kind(g, 'w');
    add(g, 'sh', P(g, ['M', 3, -20, 'Q', 12.5, -15, 9, -4, 'Q', 5, -1.5, 2, -1.6, 'Q', 7, -12, 2, -20, 'z'])); add(g, 'ln', pl(g, [-9.6, -11, 9.6, -11]));
  });
}
def('celtic', 'whisky still', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var r = [9, 10, 10, 11][T - 1], hh = [14, 16, 17, 19][T - 1], hx = 14, hy = -8, dy = hy + r * K;
  cyl(g, hx, hy, r, r, hh, STONE); add(g, 'ln', ring(g, hx, hy - hh * 0.5, r));
  if (T > 3) { add(g, TREE, P(g, ['M', hx - 3.4, dy, 'L', hx - 3.4, dy - 7, 'Q', hx, dy - 12, hx + 3.4, dy - 7, 'L', hx + 3.4, dy, 'z'])); add(g, PAPER, el(g, hx, dy - 14, 3.6, 3.6)); add(g, 'ln', el(g, hx - 1, dy - 13.4, 1.4, 1.4) + el(g, hx + 1, dy - 13.4, 1.4, 1.4) + el(g, hx, dy - 15, 1.4, 1.4)); }
  else add(g, 'k', pg(g, [hx - 2.6, dy, hx + 2.6, dy, hx + 2.6, dy - 8, hx - 2.6, dy - 8]));
  cone(g, hx, hy, r + 1.5, hh, 9, R);
  if (T > 2) { var py = hy - hh - 6.5; box(g, hx, py, 3, 3, 4, PAPER); add(g, 'ln', pl(g, [hx - 5, py - 0.8, hx - 1, py + 1.4])); add(g, R, P(g, ['M', hx - 7, py - 3, 'Q', hx - 1.5, py - 5, hx, py - 13, 'Q', hx + 1.5, py - 5, hx + 7, py - 3, 'L', hx, py + 0.6, 'z'])); kind(g, 'r'); }
  if (T > 1) still(g, -7, -5, 0.8, lit);
  still(g, -11, 9, [0.92, 1, 1, 1.05][T - 1], lit);
  if (T > 3) { g.q = 1; barrel(g, 13, 14, 0.8); barrel(g, 21, 10, 0.8); g.q = 0; }
}));

def('latinphrase', 'laurel rotunda', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var r = [12, 13, 14, 15][T - 1], H = [14, 17, 19, 21][T - 1], n = T > 2 ? 4 : 3, e = 3 + H, back = '', front = '', i, s = '';
  function col(a) { var x = (r - 2) * Math.cos(a), y = (r - 2) * K * Math.sin(a) - 3; return pg(g, [x - 2, y, x + 2, y, x + 2, y - H, x - 2, y - H]); }
  for (i = 0; i < n; i++) { front += col((i + 0.5) * Math.PI / n); if (i) back += col(-i * Math.PI / n); } // the back ones stand in the gaps
  if (T > 3) { cyl(g, 0, 2, r + 5, r + 5, 2, STONE); add(g, STONE, el(g, 0, 0, r + 5, (r + 5) * K)); }
  cyl(g, 0, 0, r + 2, r + 2, 3, STONE); add(g, PAPER, el(g, 0, -3, r + 2, (r + 2) * K)); kind(g, 't');
  add(g, STONE, back); if (T > 1) brazier(g, 0, -2, 0.9, lit); add(g, PAPER, front);
  cyl(g, 0, -e, r + 1, r + 1, 5, PAPER);
  if (T > 1) band(g, 0, -e - 1.2, r + 1, r + 1, 2.6, R);
  for (i = -2; i < 3; i++) { var mx = i * (r - 2) / 2.6, my = -e - 2.5 + (r + 1) * K * Math.sqrt(1 - mx * mx / (r + 1) / (r + 1)); s += pl(g, [mx - 1.1, my, mx + 1.1, my]); }
  add(g, 'ln', s);
  add(g, PAPER, el(g, 0, -e - 5, r + 1, (r + 1) * K)); kind(g, 't');
  var ty = -e - 5; if (T > 2) { dome(g, 0, 0, r - 1, e + 5, R); ty -= r - 2; }
  g.q = 2; s = '';
  [-1, 1].forEach(function (sd) { for (i = 0; i < 5; i++) { var a = (-70 + i * 40) * Math.PI / 180, px = sd * 8 * Math.cos(a), py = ty - 9.5 - 8 * Math.sin(a), tx = -sd * Math.sin(a), tyy = -Math.cos(a), nx = sd * Math.cos(a), ny = -Math.sin(a); s += pg(g, [px - tx * 2.6, py - tyy * 2.6, px + nx * 2.4, py + ny * 2.4, px + tx * 3.8, py + tyy * 3.8, px - nx * 2.4, py - ny * 2.4]); } });
  add(g, T > 3 ? YELLOW : TREE, s); add(g, RED, pg(g, [-2.2, ty - 2.5, 2.2, ty - 2.5, 3, ty + 1, -3, ty + 1])); g.q = 0;
}));

def('lawfrench', 'gavel hall', grow([1.12, 1.1, 1.08, 1], function (g, T, R, lit) {
  var r = [7, 7.5, 8, 8.5][T - 1], a = [6, 6.5, 7, 7.5][T - 1], Lh = [11.5, 12.5, 13.5, 13.5][T - 1], av = 2.3, bz = 3, hx = 0.75 - Lh, hy = hx * K, tx = 0.738 * r, ty = 1.079 * r;
  var cy0 = hy - bz - r, N = [hx - a, cy0 + a * K], F = [hx + a, cy0 - a * K], i;
  function cap(p, q) { var d = [], k; for (k = 0; k < 10; k++) { var t = k * Math.PI / 5; d.push(p[0] + q * Math.cos(t), p[1] + q * K * Math.cos(t) - q * Math.sin(t)); } return pg(g, d); }
  function hoop(f0, f1) { var x0 = N[0] + (F[0] - N[0]) * f0, y0 = N[1] + (F[1] - N[1]) * f0, x1 = N[0] + (F[0] - N[0]) * f1, y1 = N[1] + (F[1] - N[1]) * f1; return pg(g, [x0 - tx, y0 - ty, x1 - tx, y1 - ty, x1 + tx, y1 + ty, x0 + tx, y0 + ty]); }
  if (T > 1) { cyl(g, hx, hy + 1.5, r + 6.5, r + 6.5, 1.5, STONE); add(g, STONE, el(g, hx, hy, r + 6.5, (r + 6.5) * K)); }
  cyl(g, hx, hy, r + 3.5, r + 3.5, bz, DIRT); add(g, DIRT, el(g, hx, hy - bz, r + 3.5, (r + 3.5) * K)); kind(g, 't');
  var d = r - 1.5 + Lh, cx = hx + d, cy = hy + d * K, z1 = bz + r - 2.25, b = [cx, cy - z1, Lh, av], c = cor(cx, cy, Lh, av + 0.6); var ex = cx + Lh, ey = cy + Lh * K;
  mv(g, 'drive', 0, 0, function () { // the whole gavel comes down
  add(g, WOOD, cap(F, r)); add(g, WOOD, hoop(0, 1)); kind(g, 'w'); // tx, ty: where a round end's outline turns along the head
  add(g, YELLOW, hoop(0.12, 0.26) + (T > 1 ? hoop(0.72, 0.86) : '')); add(g, DIRT, cap(N, r)); add(g, 'ln', cap(N, r * 0.5));
  [0.42, 0.7, 0.98].forEach(function (t) { ln(g, [c.Lx + 2 * Lh * t, c.Ly + 2 * Lh * t * K, c.Lx + 2 * Lh * t, c.Ly + 2 * Lh * t * K - z1]); }); // on stilts, so it reads as a handle and not a wall
  box(g, b[0], b[1], Lh, av, 4.5, DIRT); for (i = 0; i < (T > 2 ? 4 : 3); i++) wl(g, b, (i + 0.6) / (T > 2 ? 4.2 : 3.2), 1.1, 2.6, 2.3, lit); top(g, b[0], b[1], Lh, av, 4.5, DIRT);
  box(g, ex - 1.5, ey - 1.5 * K - z1 + 1, 2, av + 1.1, 6.6, WOOD); top(g, ex - 1.5, ey - 1.5 * K - z1 + 1, 2, av + 1.1, 6.6, WOOD);
  }, { far: [0, -6] });
  if (T > 2) {
    box(g, cx + Lh - 2.5, cy + (Lh - 2.5) * K, 2.5, av + 0.6, z1, PAPER); add(g, 'k', rq(g, c, av - 1.2, av + 2.4, 0, 6.5)); var s = '';
    [[-5.4, 0], [-5.6, -3.6], [-4.6, -7.4], [-1.6, -9.6], [2, -9.8], [5, -7.8], [6.2, -4.2], [6.2, -0.6]].forEach(function (p) { s += el(g, ex + p[0], ey - p[0] * K + p[1] - 1.5, 2.4, 2.4); });
    add(g, PAPER, s);
  }
  if (T > 3) scales(g, hx, cy0 - ty + 2, 0.85);
}));

ENV.P.reefpool = function (g) { add(g, '#3FCBB9', P(g, ['M', -13, 0, 'Q', -11, -7, 0, -6, 'Q', 13, -6, 12, 1, 'Q', 6, 7, -4, 5, 'Q', -13, 5, -13, 0, 'z'])); add(g, 'p', pl(g, [-5, 0, 3, 0])); add(g, RED, el(g, 6, 2, 2, 1.6)); };
ENV.P.reefcoral = function (g) { add(g, '#FF5E7E', pg(g, [-2, 1, -2, -6, -8, -11, -6, -14, -1, -10, -1, -17, 2.5, -17, 2, -9, 7, -13, 9, -10, 3, -5, 3, 1])); };
ENV.P.reefwood = function (g) { add(g, '#D8C7A8', pg(g, [-13, 2, -11, -2, 4, -5, 8, -11, 11, -9, 8, -4, 14, -2, 13, 2])); add(g, 'ln', pl(g, [-7, -1, 3, -2])); };
ENV.P.reefchest = function (g) { box(g, 0, 0, 5, 3.5, 5, WOOD); top(g, 0, 0, 5, 3.5, 5, YELLOW); add(g, WATER, el(g, 10, -3, 3, 4)); ln(g, [10, -7, 10, -9.5]); };
ENV.B.reefcrab = function (i) { return '<path d="M-6 -2l-3 -4 3 -1zM6 -2l3 -4 -3 -1z" fill="' + RED + '"/><ellipse cy="-2" rx="6" ry="3.6" fill="' + RED + '"/><path d="M-4 1l-3 3M4 1l3 3"/>' + ['<circle cy="-8.5" r="3.2" fill="' + YELLOW + '"/>', '<path d="M-3 -5.5l1 -8h4l1 8z" fill="' + WATER + '"/>', '<path d="M-4 -5.5q0 -7 4 -7q4 0 4 7z" fill="' + PAPER + '"/>'][i % 3]; };
env('reef', { ground: '#F08C7A', speck: '#2FA58E', shape: '+', only: ['u-', 'u+', 'v-', 'v+'], hub: [0, 0, 30, 14],
  layers: [[INK, 36], ['#2FA58E', 32], ['#FBEBC2', 22], ['#8FDCCF', 5, ' stroke-dasharray="3 9" stroke-linecap="round"']],
  foot: { col: '#FBEBC2', edge: 1 }, bead: { kind: 'reefcrab', n: 5, dur: 30 },
  props: [[-1.12, -0.3, 'reefcoral'], [1.1, 0.4, 'reefpool'], [0.34, -1.08, 'reefwood'], [-0.36, 1.08, 'reefchest'], [-0.36, 1.1, 'anchor']] });

epic(40, 'The Flotsam Tower', 'Built from whatever every far tide washed up: no two pieces from the same shore', EK.AT_R, function (g, c, dark, id) {
  g.s *= 0.76; // small enough to leave the neighbour behind it in view
  var i, s = '';
  at(g, 0, 0, 1.1, function (g) {
  add(g, c(STONE), pg(g, [-44, 2, -36, -8, -22, -5, 24, -9, 40, -4, 46, 3]));
  add(g, c(DIRT), P(g, ['M', -40, -24, 'L', 38, -19, 'Q', 34, -5, 20, -3, 'L', -22, -4, 'Q', -35, -9, -40, -24, 'z'])); add(g, c(RED), P(g, ['M', -30, -8, 'Q', -26, -4, -22, -4, 'L', 20, -3, 'Q', 27, -4, 30, -8, 'z'])); ln(g, [-37, -17, 36, -13]);
  lift(g, 0, -5); EK.drum(g, c(PAPER), 10, 9, -20, 31); add(g, 'ln', pl(g, [-4.5, -14, -4, -46]) + pl(g, [0, -13, 0, -45]) + pl(g, [4.5, -14, 4, -46])); band(g, 0, -38, 9.3, 9.2, 4.5, c(TREE)); EK.slab(g, c(PAPER), 12, 12, -51, 4); lift(g, 0, 5);
  spar(g, 13, -21, 21, -53, 2.4, c(YELLOW)); spar(g, 37, -44, 15, -20, 1.8, c(YELLOW)); for (i = 1; i < 5; i++) s += pl(g, [21 + i * 3.2, -52 + i * 1.7, 14.5 + i * 0.6, -24 - i * 5.2]); add(g, 'ln', s); spar(g, 19, -54, 38, -44, 2, c(YELLOW));
  add(g, c(COPPER), P(g, ['M', -8, -55, 'Q', -15, -68, -1, -75, 'L', 0, -84, 'L', 6, -84, 'L', 7, -75, 'Q', 21, -68, 14, -55, 'z'])); add(g, 'ln', pl(g, [-9.5, -63, 15.5, -63]));
  ln(g, [-22.5, -90, -22.5, -83]); ln(g, [24.5, -81, 24.5, -74]);
  add(g, c(RED), pg(g, [-25, -84, -20, -83, -20, -72, -25, -73]) + pg(g, [22, -75, 27, -74, 27, -64, 22, -65])); add(g, c(RED), pg(g, [-36, -92, 38, -78, 38, -84, -36, -98])); add(g, 'k', pg(g, [-39, -98.5, 41, -83.5, 41, -86.5, -39, -101.5]));
  lift(g, 0, -3); add(g, c(DIRT), el(g, 0, -91, 8, 8 * K)); EK.drum(g, c(PAPER), 6.5, 6.5, -92, 17); add(g, 'ln', pl(g, [-3.5, -95, 3, -95]) + pl(g, [-3.5, -99, 1.5, -99]) + pl(g, [-3.5, -103, 3, -103])); add(g, c(DIRT), el(g, 0, -109, 8, 8 * K)); lift(g, 0, 3);
  spar(g, -6, -111, 30, -121, 1.7, c(DIRT)); spar(g, -8, -104, -14, -119, 5, c(WOOD)); add(g, c(YELLOW), pg(g, [-12.4, -100.8, -13.6, -103.8, -4.2, -107.4, -3, -104.4]));
  ln(g, [-16, -51, 8, -55, -15, -55, 9, -51]); ln(g, [-9, -86, 5, -91, -9, -91, 5, -86]); ln(g, [-3, -112, -3, -128]);
  var lamp = pg(g, [-8, -128, 2, -128, 1, -138, -7, -138]); add(g, c(YELLOW), lamp); EK.light(g, dark, lamp); add(g, c(RED), pg(g, [-10, -138, 4, -138, -3, -145]));
  EK.flicker(g, dark, id + 'f', 1.6, 1, function (h) { add(h, c(PAPER), el(h, -3, -133, 2.2, 3)); });
  EK.sway(g, dark, id + 'n', 3, 8, function (h) { ln(h, [30, -121, 30, -108]); add(h, c(WATER), el(h, 30, -103, 5, 5)); });
  EK.sway(g, dark, id + 'w', 3.6, 6, function (h) { add(h, c(TREE), pg(h, [-36, -94, -32, -93, -31, -80, -34, -72, -37, -82])); });
  });
});
