var LOG = '#C58B4E', PINK = '#F4A6B8', STRAW = '#E2B45C', STRAW2 = '#C9913F';
function seg(g, x0, y0, x1, y1, w, col) { var L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L * w, ny = (x1 - x0) / L * w; add(g, col, pg(g, [x0 - nx, y0 - ny, x1 - nx, y1 - ny, x1 + nx, y1 + ny, x0 + nx, y0 + ny])); }
function bow(g, x, y, s, col) { add(g, col, el(g, x - 5.5 * s, y - 4 * s, 5.5 * s, 3.6 * s) + el(g, x + 5.5 * s, y - 4 * s, 5.5 * s, 3.6 * s) + pg(g, [x - 1.5 * s, y - 2 * s, x - 6 * s, y + 4 * s, x - 2 * s, y + 3.5 * s, x, y, x + 2 * s, y + 3.5 * s, x + 6 * s, y + 4 * s, x + 1.5 * s, y - 2 * s])); add(g, col, el(g, x, y - 3 * s, 2.4 * s, 2.4 * s)); }
function parcel(g, x, y, a, h, col, rib) { // a box tied both ways with ribbon
  var c = cor(x, y, a, a), w = a * 0.2, q = g.q;
  box(g, x, y, a, a, h, col); top(g, x, y, a, a, h, col);
  g.q = q || 2; add(g, rib, lq(g, c, a - w, a + w, 0, h) + rq(g, c, a - w, a + w, 0, h)); top(g, x, y, a, w, h, rib); top(g, x, y, w, a, h, rib); g.q = q;
}
function coins(g, x, y, n) { var i; for (i = 0; i < n; i++) add(g, YELLOW, el(g, x, y - i * 2.2, 4.2, 2.4)); }

def('don', 'present house', grow([1.05, 1.05, 1, 1], function (g, T, R, lit) {
  var a = [12, 14, 14, 15][T - 1], h = [16, 19, 17, 18][T - 1], b = [0, 0, a, a], z = h + 4;
  parcel(g, 0, 0, a, h, RED, YELLOW);
  wl(g, b, 0.8, 0, 6, 10); wl(g, b, 0.2, h * 0.45, 5, 6, lit); wr(g, b, 0.22, h * 0.45, 5, 6, lit); if (T > 1) wr(g, b, 0.78, h * 0.45, 5, 6, lit);
  mv(g, 'hoist', 0, 0, function () { parcel(g, 0, -h, a + 1.5, 4, RED, YELLOW); // the lid
  if (T > 2) { parcel(g, 0, -z, 9, 11, BLUE, PAPER); wl(g, [0, -z, 9, 9], 0.22, 4, 4, 5, lit); z += 11; } // a second parcel stacked on the first
  g.q = 2; bow(g, 0, -z, [1, 1.35, 1.2, 1.4][T - 1], T > 2 ? PAPER : YELLOW);
  if (T > 3) { ln(g, [-3, -z - 3, -19, -z + 8]); add(g, PAPER, pg(g, [-24, -z + 6, -17, -z + 6, -15, -z + 10, -17, -z + 16, -24, -z + 16])); add(g, 'k', el(g, -18.5, -z + 10, 1.2, 1.2)); ln(g, [-22, -z + 12, -19, -z + 12]); } }, { far: [0, -7] }); // the gift tag
  g.q = 0;
  if (T > 1) parcel(g, 22, 13, 6, 7, BLUE, PAPER);
  if (T > 3) { parcel(g, -24, 12, 5, 9, PAPER, RED); }
}));

def('merc', 'trading post', grow([1.1, 1.08, 1.05, 1.02], function (g, T, R, lit) {
  var au = [14, 14, 15, 15][T - 1], av = 7, S = T > 1 ? 2 : 1, H = 20, hf = S * H + 3, hb = hf - 10, cx = 5, cy = -5, c = cor(cx, cy, au, av), GOODS = [RED, STRAW, BLUE, '#8A5A3C', YELLOW, MUTED], i, k, s = '', d, side;
  function w(d, z) { return [c.Lx + d, c.Ly + d * K - z]; }
  function post(x, y, h) { add(g, LOG, pg(g, [x - 2, y, x + 2, y, x + 2, y - h, x - 2, y - h])); kind(g, 'w'); add(g, STRAW, el(g, x, y - h, 2, 1.3)); }
  side = pg(g, [c.Fx, c.Fy, c.Rx, c.Ry, c.Rx, c.Ry - hb, c.Fx, c.Fy - hf]);
  add(g, LOG, lq(g, c, 0, 2 * au, 0, hf) + side); kind(g, 'w'); add(g, 'sh', side);
  for (i = 1; i < hb / 4.5; i++) s += pl(g, [c.Fx, c.Fy - i * 4.5, c.Rx, c.Ry - i * 4.5]); add(g, 'ln', s);
  for (k = 0; k < S; k++) { // the whole front stands open: shelves of goods from end to end
    d = lq(g, c, 2, 2 * au - 2, k * H + 2, k * H + 20); add(g, 'k', d); if (lit) g.lit += lq(g, c, 3, 2 * au - 3, k * H + 17, k * H + 19);
    add(g, LOG, lq(g, c, 2, 2 * au - 2, k * H + (k ? 2 : 9), k * H + (k ? 4 : 11)));
    g.q = 2; for (i = 0; i < 4; i++) { var e = w(5.5 + i * (2 * au - 11) / 3, k * H + (k ? 4 : 11)), col = GOODS[(i + k * 3) % 6]; add(g, col, i % 2 ? P(g, ['M', e[0] - 2, e[1], 'Q', e[0] - 5, e[1] - 4, e[0] - 1.5, e[1] - 6.5, 'L', e[0] + 1.5, e[1] - 6.5, 'Q', e[0] + 5, e[1] - 4, e[0] + 2, e[1], 'z']) : pg(g, [e[0] - 2.8, e[1] - 1.4, e[0] + 2.8, e[1] + 1.4, e[0] + 2.8, e[1] - 5, e[0] - 2.8, e[1] - 8])); } g.q = 0;
  }
  if (T > 2 && !(g.w > 3)) { // the hoist swings a crate up to the loft
    var hx = c.Rx - 3, hy = c.Ry - hb; g.q = 2; seg(g, hx - 6, hy + 5, hx + 11, hy - 4, 1.5, DIRT); ln(g, [hx + 10, hy - 3.5, hx + 10, hy + 9]);
    box(g, hx + 10, hy + 17, 3.8, 3.8, 6.5, DIRT); top(g, hx + 10, hy + 17, 3.8, 3.8, 6.5, DIRT); g.q = 0;
  }
  var px = cx - av - 5, py = cy + (av + 5) * K; // the counter where the swapping is done
  g.q = 2; i = w(au + 1, 0); at(g, i[0] - 3, i[1] + 1, 0.95, function (g) { person(g, BLUE); }); g.q = 0;
  box(g, px, py, au - 1, 2.5, 6, LOG); top(g, px, py, au - 1, 2.5, 6, '#E9CFA0');
  g.q = 2; parcel(g, px - 8, py - 8 * K - 6, 2.8, 4, RED, YELLOW); coins(g, px + 7, py + 7 * K - 7, 3); g.q = 0;
  post(c.Lx + 0.5, c.Ly + 1, hf); post(c.Fx - 0.5, c.Fy + 1, hf);
  function rf(u, v, z) { return [cx + u + v, cy + (u - v) * K - z]; }
  var A = rf(-au - 3, -av - 4, hf + 1.5), B = rf(au + 3, -av - 4, hf + 1.5), C = rf(au + 3, av + 2, hb + 1), D = rf(-au - 3, av + 2, hb + 1);
  add(g, R, pg(g, [].concat(A, B, C, D))); kind(g, 'r'); add(g, '#E9CFA0', pg(g, [A[0], A[1], B[0], B[1], B[0], B[1] + 3, A[0], A[1] + 3])); // one deep roof tipped up to show the goods
  g.q = 1; at(g, px - 13, py + 7, 1, function (g) { person(g, RED); }); g.q = 0;
  g.q = 2; var x = c.Rx + 3.5, y = c.Ry + 15; ln(g, [x, y, x, y - 15]); // the swap sign: one arrow each way
  add(g, RED, pg(g, [x - 8, y - 23, x + 2, y - 23, x + 2, y - 26, x + 9, y - 21, x + 2, y - 16.5, x + 2, y - 19.5, x - 8, y - 19.5])); add(g, YELLOW, pg(g, [x + 8, y - 15, x - 2, y - 15, x - 2, y - 18, x - 9, y - 13, x - 2, y - 8.5, x - 2, y - 11.5, x + 8, y - 11.5])); g.q = 0;
  if (T > 3) { // the wharf, flagged, where the boats tie up
    g.q = 1; add(g, WATER, el(g, 27, 21, 15, 5.5)); g.q = 0;
    box(g, 25, 14, 5, 8, 4, DIRT); top(g, 25, 14, 5, 8, 4, DIRT); barrel(g, 21, 13, 0.6); pflag(g, 35, 14, 11, BLUE);
  }
}));

def('deb', 'piggy bank', grow([0.9, 1, 1, 1.05], function (g, T, R, lit) {
  var rx = [20, 21, 22, 23][T - 1], ry = [15, 16, 17, 18][T - 1], y = -ry - 3, d;
  function leg(x, yy) { add(g, PINK, pg(g, [x - 3.2, yy - 8, x + 3.2, yy - 8, x + 3.2, yy, x - 3.2, yy])); if (T > 1) add(g, YELLOW, pg(g, [x - 3.2, yy - 2.5, x + 3.2, yy - 2.5, x + 3.2, yy, x - 3.2, yy])); }
  if (T > 2) { g.q = 1; cyl(g, 0, 3, rx + 5, rx + 5, 3, '#B9B4AE'); add(g, '#B9B4AE', el(g, 0, 0, rx + 5, (rx + 5) * K)); g.q = 0; lift(g, -3); }
  leg(-rx * 0.38, 1.5); leg(rx * 0.62, 1.5);
  g.q = 2; add(g, 'ln', P(g, ['M', rx - 1, y - 4, 'Q', rx + 8, y - 10, rx + 6, y - 3, 'Q', rx + 3, y + 1, rx + 9, y])); g.q = 0; // its curl of a tail
  add(g, PINK, pg(g, [-rx * 0.72, y - ry * 0.6, -rx * 0.7, y - ry - 6, -rx * 0.36, y - ry * 0.85]));
  add(g, PINK, el(g, 0, y, rx, ry)); kind(g, 'w');
  add(g, 'sh', P(g, ['M', -rx * 0.8, y + ry * 0.6, 'Q', 0, y + ry * 1.25, rx * 0.9, y + ry * 0.42, 'Q', rx * 0.4, y + ry * 1.38, -rx * 0.8, y + ry * 0.6, 'z']));
  leg(-rx * 0.62, 4); leg(rx * 0.36, 4);
  add(g, PINK, pg(g, [-rx * 0.5, y - ry * 0.72, -rx * 0.42, y - ry - 7, -rx * 0.1, y - ry * 0.95]));
  add(g, '#E88BA2', el(g, -rx - 0.5, y + 2, 4.6, 6.2)); add(g, 'k', el(g, -rx - 1.6, y, 1, 1.5) + el(g, -rx - 0.2, y + 4, 1, 1.5) + el(g, -rx * 0.62, y - 4, 1.7, 1.7));
  if (T > 1) add(g, YELLOW, pg(g, [-3.5, y - ry - 0.5, 8.5, y - ry - 0.5, 8.5, y - ry + 4.5, -3.5, y - ry + 4.5]));
  add(g, 'k', pg(g, [-1.5, y - ry + 1, 6.5, y - ry + 1, 6.5, y - ry + 3, -1.5, y - ry + 3])); // the slot in its back
  g.q = 2; mv(g, 'drive', 0, 0, function () { add(g, YELLOW, el(g, 2.5, y - ry - 6, 4, 4.4)); add(g, 'ln', pl(g, [2.5, y - ry - 8, 2.5, y - ry - 4])); }, { far: [0, -8] }); g.q = 0;
  add(g, 'k', P(g, ['M', 0, y + ry - 0.6, 'L', 0, y + 7, 'Q', 3.5, y + 2, 7, y + 7, 'L', 7, y + ry - 1.6, 'z']));
  d = el(g, rx * 0.5, y - 2, 3, 3); add(g, 'k', d); if (lit) g.lit += d;
  if (T > 2) { g.q = 2; coins(g, rx + 9, 8, 1); coins(g, rx + 14, 2, 3); coins(g, rx + 17, -5, 5); g.q = 0; } // a stair of coins up to the slot
  if (T > 3) { var sx = -rx - 9; g.q = 2; at(g, sx, 14, 1, sign); add(g, 'ln', pl(g, [sx, -7, sx, 1]) + pl(g, [sx - 7, -4.5, sx - 2.5, -4.5]) + pl(g, [sx - 7, -1.5, sx - 3.5, -1.5]) + pl(g, [sx + 2.5, -4.5, sx + 7, -4.5])); g.q = 0; } // the ledger: owed on one side, owned on the other
}));

def('solv', 'toll booth', grow([1.2, 1.12, 1.12, 1.1], function (g, T, R, lit) {
  var V = T > 1 ? 0 : -15, h = [19, 20, 22, 27][T - 1], x = V, y = -V * K, L = T > 1 ? 23 : 33, i, d;
  function q(u, v, z) { return [u + v, (u - v) * K - z]; }
  function lane(v0, v1) { g.q = 1; add(g, '#A9A6B4', pg(g, [].concat(q(-21, v0, 0), q(21, v0, 0), q(21, v1, 0), q(-21, v1, 0)))); g.q = 0; }
  function arm(a, dir, up) { // the great striped bar, hinged on the booth, down across the lane or lifted clear
    var e = up ? [a[0] - 11, a[1] - L * 1.1] : [a[0] + dir * L, a[1] - dir * L * K], n = 5, tx = (e[0] - a[0]) / n, ty = (e[1] - a[1]) / n;
    if (!up) { box(g, e[0], e[1] + 10, 2, 2, 8, MUTED); top(g, e[0], e[1] + 10, 2, 2, 8, MUTED); }
    mv(g, 'pour', a[0], a[1], function () { seg(g, a[0] - tx * 0.9, a[1] - ty * 0.9, a[0], a[1], 4, MUTED); kind(g, 'w');
    for (i = 0; i < n; i++) { seg(g, a[0] + tx * i, a[1] + ty * i, a[0] + tx * (i + 1), a[1] + ty * (i + 1), 3.3, i % 2 ? PAPER : RED); kind(g, 'w'); }
    if (!up) { g.q = 2; disc(g, RED, a[0] + tx * 2.5, a[1] + ty * 2.5, 5.5); add(g, 'p', pg(g, [a[0] + tx * 2.5 - 3.4, a[1] + ty * 2.5 - 1.2, a[0] + tx * 2.5 + 3.4, a[1] + ty * 2.5 - 1.2, a[0] + tx * 2.5 + 3.4, a[1] + ty * 2.5 + 1.2, a[0] + tx * 2.5 - 3.4, a[1] + ty * 2.5 + 1.2])); g.q = 0; } }, { a: up ? 9 * dir : -30 * dir }); // no way through yet
    disc(g, YELLOW, a[0], a[1], 4); disc(g, 'k', a[0], a[1], 1.2);
  }
  lane(V + 8, T > 1 ? 21 : 13); if (T > 1) lane(-21, -8);
  cyl(g, x, y, 7.5, 7.5, h, PAPER); band(g, x, y, 7.5, 7.5, 4, RED); band(g, x, y - h + 4, 7.5, 7.5, 4, RED); if (T > 3) band(g, x, y - 13.5, 7.5, 7.5, 3, RED); // the booth is the bar's own striped post
  d = pg(g, [x - 5, y - h + 14, x + 1, y - h + 15, x + 1, y - h + 8, x - 5, y - h + 7]); add(g, 'k', d); if (lit) g.lit += d;
  dome(g, x, y, 8.5, h, R); g.q = 2; d = el(g, x, y - h - 10, 2.6, 2.6); add(g, YELLOW, d); if (lit) g.lit += d; g.q = 0;
  if (g.w > 3) { g.q = 1; d = [x + 11, y + 2]; for (i = 0; i < 4; i++) seg(g, d[0] + 5 * i, d[1] - 1.5 * i, d[0] + 5 * i + 5, d[1] - 1.5 * i - 1.5, 2.6, i % 2 ? PAPER : RED); g.q = 0; } // the bar lies in the road
  else { arm([x + 7.5, y - 9], 1, 0); if (T > 1) arm([x - 7, y - 5], -1, T > 2); }
  if (T > 2) { g.q = 1; i = q(6, -15, 0); at(g, i[0], i[1], 1, function (g) { person(g, BLUE); }); g.q = 0; } // paid, and waved through
  if (T > 3) { // the chute drops each coin into the strongbox
    seg(g, x + 4, y - 1, x + 10, y + 11, 1.6, MUTED); box(g, x + 12, y + 16, 4.5, 3.5, 5, DIRT); top(g, x + 12, y + 16, 4.5, 3.5, 5, 'k');
    g.q = 2; coins(g, x + 22, y + 15, 3); g.q = 0;
  }
}));

def('mut', 'chameleon house', grow([1, 1.05, 1.1, 1.1], function (g, T, R, lit) {
  var col = ['#62C050', '#2BB5A6', '#F0823C', '#D556A8'][T - 1], c2 = [0, YELLOW, RED, YELLOW][T - 1], o = [], n = [], i, d;
  seg(g, -22, 14, -22, 2, 1.6, DIRT); seg(g, 19, 13, 19, -1, 1.6, DIRT);
  for (i = 0; i <= 14; i++) { var t = i / 14, a = -2 + t * 8.8, r = 10 * (1 - 0.78 * t), w = 2.6 * (1 - 0.6 * t); o.push(26 + (r + w) * Math.cos(a), 3 + (r + w) * Math.sin(a)); n.unshift(26 + (r - w) * Math.cos(a), 3 + (r - w) * Math.sin(a)); }
  mv(g, 'swing', 22, -6, function () { add(g, col, pg(g, o.concat(n))); }, { a: 9 }); // the tail, curled under the branch
  seg(g, -36, 4, 34, -3, 2.4, DIRT);
  if (T > 2) { g.q = 1; add(g, GRASS, pg(g, [-36, 4, -42, -3, -33, -1]) + pg(g, [-30, 6, -34, 13, -26, 9])); g.q = 0; }
  if (T > 3) add(g, BLUE, pg(g, [-8, -27, -5, -37, 0, -29, 4, -39, 8, -30, 12, -38, 16, -27, 20, -32, 22, -20])); // a crest along its back
  add(g, col, P(g, ['M', -14, -5, 'Q', -20, -26, -2, -31, 'Q', 22, -34, 24, -8, 'Q', 12, -3, -14, -5, 'z'])); kind(g, 'w');
  if (c2) add(g, c2, pg(g, [-6, -27.5, -2, -29, -3, -6.5, -8, -6.5]) + pg(g, [5, -29.5, 9, -29, 8, -6, 3.5, -6]) + pg(g, [15, -26.5, 19, -24, 18.5, -7.5, 14, -6.5]));
  add(g, col, pg(g, [-10, -5, -30, -9, -31, -15, -22, -22, -17, -35, -6, -26])); ln(g, [-30, -11.5, -19, -10]);
  add(g, col, pg(g, [-9, -8, -4, -8, -4, 0, -10, 1]) + pg(g, [10, -7, 15, -7, 16, -2, 10, -1]));
  if (T > 3) { add(g, YELLOW, el(g, -19, -17, 6.6, 6.6)); d = el(g, -19.5, -17, 4, 4); add(g, PAPER, d); g.lit += d; } // the eye is a turret that turns to watch
  else add(g, PAPER, el(g, -19, -16.5, 4.6, 4.6));
  add(g, 'k', el(g, -20.5, -16.5, 1.8, 1.8) + P(g, ['M', 1, -4.6, 'L', 1, -11, 'Q', 4.5, -16, 8, -11, 'L', 8, -4.4, 'z']));
  d = el(g, T > 1 ? 12 : 14, -17, 3, 3); add(g, 'k', d); if (lit) g.lit += d;
  if (T > 2) { g.q = 2; mv(g, 'swing', -30, -11, function () { seg(g, -30, -11, -39, -16, 0.9, RED); add(g, RED, el(g, -40, -16.5, 2.2, 2.2)); add(g, PAPER, el(g, -44.5, -21.5, 2.2, 1.6)); add(g, 'k', el(g, -43, -20, 1.6, 1.6)); }, { a: 14 }); g.q = 0; } // its tongue, out after a fly
}));

ENV.P.landingparcel = function (g) { parcel(g, 0, 0, 5, 6, RED, YELLOW); parcel(g, 11, 3, 4, 4.5, BLUE, PAPER); };
ENV.P.landingsack = function (g) { [[0, 0], [8, 3]].forEach(function (s) { var x = s[0], y = s[1]; add(g, '#D9B98A', P(g, ['M', x - 4, y, 'Q', x - 5.5, y - 6, x - 2, y - 8, 'L', x - 2.4, y - 11, x + 2.4, y - 11, x + 2, y - 8, 'Q', x + 5.5, y - 6, x + 4, y, 'z'])); ln(g, [x - 2.2, y - 8.2, x + 2.2, y - 8.2]); }); };
ENV.P.landingshallows = function (g) { add(g, '#8FD3E8', el(g, 0, 0, 14, 6)); add(g, 'p', pl(g, [-7, 1, 0, 1])); add(g, YELLOW, half(g, 5, -1, 3.6, 3.6, 1)); add(g, PAPER, half(g, -8, -2, 2.8, 2.8, 1)); };
env('landing', { ground: '#F2DFA0', speck: '#E0C87E', shape: '+', arms: ['v-', 'v+'], only: ['u-', 'u+'], hub: [0, 0, 34, 16],
  layers: [[INK, 40], ['#C89A5E', 36], ['#8E6638', 36, ' stroke-dasharray="1.5 8" stroke-linecap="butt"']],
  bead: { kind: 'crate', n: 3, dur: 30 },
  props: [[0.28, -1.0, 'bollard'], [-0.28, 1.0, 'bollard'], [-1.1, -0.46, 'landingparcel'], [1.12, 0.36, 'landingsack'], [1.15, -0.34, 'landingshallows'], [-1.15, 0.34, 'barrel'], [0.34, -0.36, 'crate']] });

epic(35, 'The Horn of Plenty', 'Give, trade, owe and pay: it never empties, it only changes hands', EK.AT_R, function (g, c, dark, id) {
  var i, N = 13;
  for (i = 0; i <= N; i++) { // woven round by round, from the tip to the mouth
    var t = Math.pow(i / N, 1.5), u = 1 - t, r = 3 + 27 * t;
    add(g, c(i % 2 ? STRAW : STRAW2), el(g, -26 * u * u - 124 * u * t + 14 * t * t, -128 * u * u - 116 * u * t - 30 * t * t, r * 0.82, r));
  }
  add(g, c('#7A4A2A'), el(g, 16, -30, 19.5, 24.5));
  EK.frames(g, dark, id + 'm', 3, 6, function (h, p) { // a lizard on the tip, never the same colour twice
    var col = c(['#62C050', '#F0823C', '#D556A8'][Math.round(p * 3) % 3]);
    add(h, 'ln', P(h, ['M', -22, -114, 'Q', -12, -116, -14, -108, 'Q', -17, -105, -19, -109])); add(h, col, el(h, -30, -116, 9, 5) + el(h, -40, -119, 4.5, 4)); add(h, c(PAPER), el(h, -41, -120, 1.8, 1.8));
  });
  seg(g, 2, 2, 2, -8, 1.4, c(PAPER)); seg(g, -34, 20, -34, 10, 1.4, c(PAPER)); // a striped pole: pay, and pass
  for (i = 0; i < 5; i++) seg(g, -34 + 7.2 * i, 11 - 3.8 * i, -26.8 + 7.2 * i, 7.2 - 3.8 * i, 1.6, c(i % 2 ? PAPER : RED));
  EK.folk(g, c, BLUE, -46, 24, 0.6);
  parcel(g, 42, -12, 7, 8, c(RED), c(YELLOW)); g.q = 0;
  add(g, c(RED), el(g, 26, -14, 5.5, 5.5)); add(g, c('#F0823C'), el(g, 32, -24, 5, 5)); add(g, c(GRASS), el(g, 17, -8, 4.5, 5.5));
  box(g, 16, 10, 5.5, 5.5, 7, c(DIRT)); top(g, 16, 10, 5.5, 5.5, 7, c(DIRT));
  add(g, c('#7B4FB0'), el(g, 30, -2, 3.2, 3.2) + el(g, 35.5, -3, 3.2, 3.2) + el(g, 33, 2, 3.2, 3.2) + el(g, 38, 1.5, 3.2, 3.2) + el(g, 35.5, 6.5, 3.2, 3.2));
  parcel(g, 55, 6, 5.5, 6, c(BLUE), c(PAPER)); g.q = 0;
  add(g, c(RED), el(g, 44, 10, 5, 5));
  EK.flicker(g, dark, id + 'c', 2.2, 2, function (h, j) { // coins, changing hands
    var d = ''; [[30, 16], [52, 20], [4, 18], [42, 22], [-8, 14], [62, 14]].forEach(function (q, k) { if (k % 2 === j) d += el(h, q[0], q[1], 4.5, 2.7) + el(h, q[0], q[1] - 2.4, 4.5, 2.7); });
    add(h, c(YELLOW), d); if (!j) EK.light(g, dark, d);
  });
  EK.bob(g, dark, id + 'b', 2.8, 4, 1, function (h) { add(h, c(RED), el(h, 22, -34, 6, 6)); ln(h, [22, -40, 24, -44]); add(h, c(YELLOW), el(h, 10, -24, 4.5, 2.7)); }); // more, tumbling out
});
