var STONE = '#B9B4AE', GLASS = '#CFEDEA', SAND = '#E9A94F', BARK = '#8A5A3C', WOOD = '#EBCB96', CHAR = '#4A4048';
function glass(g, w, y0, m, t) { // two bulbs pinched at m, sand in both and a thread between
  add(g, GLASS, P(g, ['M', -1.5, m, 'Q', -w, m + 4, -w, y0 - 6, 'Q', -w, y0 - 1, 0, y0 - 1, 'Q', w, y0 - 1, w, y0 - 6, 'Q', w, m + 4, 1.5, m, 'z']) + P(g, ['M', -1.5, m, 'Q', -w, m - 4, -w, t + 6, 'Q', -w, t + 1, 0, t + 1, 'Q', w, t + 1, w, t + 6, 'Q', w, m - 4, 1.5, m, 'z']));
  add(g, SAND, pg(g, [-w * 0.62, m - (m - t) * 0.5, w * 0.62, m - (m - t) * 0.5, 1.2, m - 1, -1.2, m - 1]) + P(g, ['M', -w * 0.8, y0 - 2.5, 'Q', 0, y0 - 2 - (y0 - m) * 0.8, w * 0.8, y0 - 2.5, 'z']));
  ln(g, [0, m, 0, y0 - 6]);
}

def('temp', 'hourglass house', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var w = [11, 12, 13, 13][T - 1], H = [32, 42, 48, 48][T - 1], b = T > 3 ? 12 : 4, a = w * 0.7 + 2, y = 6, y0 = y - b, m = y0 - H / 2, t = y0 - H, px = 2 * a - 1.5, bx = [0, y, a, a], k;
  function post(x) { add(g, DIRT, pg(g, [x - 1.3, y0, x + 1.3, y0, x + 1.3, t, x - 1.3, t])); if (T > 1) add(g, DIRT, el(g, x, m, 2.4, 2.4)); }
  box(g, 0, y, a, a, b, DIRT); top(g, 0, y, a, a, b, DIRT);
  if (T > 3) { wl(g, bx, 0.5, 0, 6, 9, lit); wr(g, bx, 0.5, 4, 4, 5, lit); } // a doorway in the base
  post(-px); post(px);
  g.q = 2; glass(g, w, y0, m, t); g.q = 0;
  box(g, 0, t, a, a, 3, DIRT); top(g, 0, t, a, a, 3, DIRT);
  if (T > 1) { g.q = 1; add(g, SAND, P(g, ['M', -px - 12, y + 6, 'Q', -px - 6, y - 6, -px, y + 8, 'z'])); ln(g, [-px - 3, y + 2, -px + 3, y - 9]); g.q = 0; } // spilt sand and a shovel
  if (T > 2) { ln(g, [px, m, px + 5, m]); gear(g, px + 7, m, T > 3 ? 8 : 7); } // the gear that turns it over
  if (T > 3) { gear(g, -px - 5, m + 8, 5); add(g, R, pg(g, [-6, t - 3, 0, t - 10, 6, t - 3])); kind(g, 'r'); }
}));

def('ann', 'tree-stump lodge', grow([0.95, 1, 1, 1], function (g, T, R, lit) {
  var r = [15, 16, 18, 19][T - 1], h = [16, 20, 24, 28][T - 1], y = 4, f = y + r * K, q = r - 1.5, i, d = '';
  add(g, BARK, pg(g, [-r - 7, y + 4, -r + 1, y - 8, -r + 4, y + 6]) + pg(g, [r + 7, y + 4, r - 1, y - 8, r - 4, y + 6]) + pg(g, [8, f + 4, 11, f - 6, 16, f + 1])); // roots
  cyl(g, 0, y, r, q, h, BARK);
  add(g, 'ln', pl(g, [-r + 4, y + 2, -r + 4.5, y - h * 0.5]) + pl(g, [r - 5, y + 3, r - 5.5, y - h * 0.6]) + pl(g, [-9, f - 12, -9, f - h + 2]));
  add(g, WOOD, el(g, 0, y - h, q, q * K)); kind(g, 't');
  var nr = [2, 3, 3, 4][T - 1]; for (i = 1; i <= nr; i++) d += el(g, 0.8, y - h, q * i / (nr + 0.7), q * K * i / (nr + 0.7)); // a ring for every year
  add(g, 'ln', d + pl(g, [0.8, y - h, q * 0.8, y - h + 2]));
  add(g, 'k', P(g, ['M', -4.5, f - 0.5, 'L', -4.5, f - 8, 'Q', 0, f - 14, 4.5, f - 8, 'L', 4.5, f - 0.5, 'z']));
  d = el(g, 9.5, f - 9, 2.6, 3); add(g, YELLOW, d); if (lit) g.lit += d;
  if (T > 1) { add(g, R, pg(g, [-7, f - 13, 7, f - 13, 9.5, f - 9.5, -9.5, f - 9.5])); kind(g, 'r'); g.q = 1; axe(g, -r - 9, y + 12); g.q = 0; }
  if (T > 2) { // new shoots from the old stump
    g.q = 2; var sx = -q * 0.45, sy = y - h - 1, sh = T > 3 ? 20 : 14;
    add(g, 'ln', P(g, ['M', sx, sy, 'Q', sx - 3, sy - sh * 0.6, sx + 1, sy - sh]) + pl(g, [sx - 1, sy - sh * 0.45, sx + 6, sy - sh * 0.7]));
    add(g, TREE, el(g, sx + 1, sy - sh - 2, 4.5, 3.4) + el(g, sx + 8, sy - sh * 0.7 - 1, 4, 3) + el(g, sx - 5, sy - sh * 0.5, 3.6, 2.8));
    if (T > 3) { // a page for each day, strung from the shoot
      ln(g, [sx + 1, sy - sh, r + 8, y - h - 12, r + 8, y + 4]);
      for (i = 1; i < 4; i++) { var x = sx + 1 + (r + 7 - sx) * i / 4, yy = sy - sh + (sh - 11 + sy - sy) * i / 4 + 1; add(g, PAPER, pg(g, [x - 2.6, yy, x + 2.6, yy, x + 2.6, yy + 6.5, x - 2.6, yy + 6.5])); add(g, RED, pg(g, [x - 2.6, yy, x + 2.6, yy, x + 2.6, yy + 2.2, x - 2.6, yy + 2.2])); }
    }
    g.q = 0;
  }
}));

def('novsen', 'scaffolded ruin', grow([1.2, 1.12, 1, 1], function (g, T, R, lit) {
  var ho = [32, 32, 31, 32][T - 1], hn = [19, 28, 38, 46][T - 1], na = T > 2 ? 8.5 : 10, nv = T > 2 ? 7 : 4, cx = -4 + na + nv, cy = 2.2 - K * (nv - na), b = [cx, cy, na, nv];
  var o = cor(-10, -5.5, 10, 4), n = cor(cx, cy, na, nv), i, s = '', W = '#C58B4E', old = [0, 0, 20, 0, 20, ho, 17, ho, 15, ho * 0.84, 12, ho * 0.88, 9, ho * 0.62, 5, ho * 0.66, 3, ho * 0.4, 0, ho * 0.44];
  function f(d, z) { return [o.Lx + d, o.Ly + d * K - z]; }
  function p(d, z) { return [n.Lx + d - 3.5, n.Ly + d * K - z + 4]; }
  function wall(dx, dy) { var a = []; for (i = 0; i < old.length; i += 2) { var e = f(old[i], old[i + 1]); a.push(e[0] + dx, e[1] + dy); } return pg(g, a); }
  function pole(d, z) { var e = p(d, 0); add(g, W, pg(g, [e[0] - 1.8, e[1], e[0] + 1.8, e[1], e[0] + 1.8, e[1] - z, e[0] - 1.8, e[1] - z])); }
  add(g, '#8F8A86', wall(6, -6 * K)); kind(g, 'w'); add(g, STONE, wall(0, 0)); kind(g, 'w'); // the old half, thick and broken-topped
  i = archL(g, o, 8, 15, ho * 0.32); if (lit) g.lit += i; // an empty window
  s = ''; [[1, 7, 6], [16.5, 19.5, 9], [16.5, 19.5, 18], [4, 8, 14]].forEach(function (e) { s += pl(g, f(e[0], e[2]).concat(f(e[1], e[2]))); }); add(g, 'ln', s);
  g.q = 2; add(g, TREE, P(g, ['M'].concat(f(-1, -1), 'Q', f(-5, 4), f(-1, 7), 'Q', f(-4, 11), f(0, 14), 'Q', f(2, 19), f(4, 14), 'Q', f(8, 13), f(5, 9), 'Q', f(9, 6), f(6, 3), 'Q', f(9, 0), f(5, -1), 'z'))); // ivy up the broken end
  g.q = 1; stones(g, o.Lx - 1, o.Ly + 9); g.q = 0;
  box(g, cx, cy, na, nv, hn, PAPER); // the new half, bright and square
  s = ''; if (T < 3) for (i = 1; i < hn / 6; i++) { s += pl(g, [n.Lx, n.Ly - i * 6, n.Fx, n.Fy - i * 6]); } add(g, 'ln', s);
  if (T > 2) { wl(g, b, 0.5, hn * 0.58, 4, 7, lit); wr(g, b, 0.5, hn * 0.6, 4, 6, lit); } if (T > 3) wl(g, b, 0.5, hn * 0.22, 4, 7, lit);
  if (T > 2) hip(g, cx, cy, na, nv, hn, 11, R, 1.5);
  else { top(g, cx, cy, na, nv, hn, PAPER); box(g, cx - na + 4, cy - (na - 4) * K - hn, 4, nv, 5, PAPER); top(g, cx - na + 4, cy - (na - 4) * K - hn, 4, nv, 5, PAPER); } // its top course only begun
  g.q = 2;
  [0, 2 * na].forEach(function (d) { pole(d, hn * (T > 2 ? 0.92 : 1) + (T > 2 ? 0 : 9)); });
  [0.45].concat(T > 1 ? [0.85] : []).forEach(function (z) { add(g, W, pg(g, [].concat(p(-2.5, hn * z), p(2 * na + 2.5, hn * z), p(2 * na + 2.5, hn * z + 3.6), p(-2.5, hn * z + 3.6)))); });
  i = p(na * 1.2, hn * 0.45 + 3.6); if (!(g.w > 3)) at(g, i[0], i[1], 0.8, function (g) { person(g, R); }); // the mason on his plank
  if (T > 1) ln(g, p(1, 1).concat(p(2 * na - 1, hn * 0.45)));
  if (T > 3) { var tx = cx, ty = cy - hn - 11; ln(g, [tx, ty + 4, tx - 20, ty - 4]); ln(g, [tx - 20, ty - 4, tx - 20, ty + 12]); add(g, PAPER, pg(g, [tx - 23.5, ty + 12, tx - 16.5, ty + 12, tx - 16.5, ty + 18, tx - 23.5, ty + 18])); } // a hoist lifts the next block
  g.q = 0;
}));

def('dies', 'sundial court', grow([0.95, 1, 1, 1], function (g, T, R, lit) {
  var r = [19, 20, 21, 21][T - 1], bh = [24, 28, 38, 44][T - 1], y = 4, z = y - 4, i, s = '', a, d;
  function stoneAt(a, h) { var x = Math.cos(a) * (r + 5), y1 = y + Math.sin(a) * (r + 5) * K; add(g, STONE, pg(g, [x - 2.4, y1, x + 2.4, y1, x + 2.4, y1 - h, x, y1 - h - 2, x - 2.4, y1 - h])); }
  if (T > 2) for (i = 0; i < 3; i++) stoneAt(-Math.PI * (0.25 + i * 0.25), 7);
  if (T > 3) { g.q = 2; ln(g, [-r - 6, y - 8, -r - 6, y - 42]); star(g, YELLOW, -r - 6, y - 46, 8, 5, 8); d = P(g, ['M', r + 5, y - 52, 'Q', r + 15, y - 46, r + 5, y - 40, 'Q', r + 9.5, y - 46, r + 5, y - 52, 'z']); ln(g, [r + 6, y - 6, r + 6, y - 40]); add(g, PAPER, d); if (lit) g.lit += d; g.q = 0; } // a sun post and a moon post
  cyl(g, 0, y, r, r, 4, STONE); add(g, PAPER, el(g, 0, z, r, r * K)); kind(g, 't');
  for (i = 0; i < 8; i++) { a = i * Math.PI / 4 + 0.39; s += pl(g, [Math.cos(a) * r * 0.66, z + Math.sin(a) * r * 0.66 * K, Math.cos(a) * r * 0.9, z + Math.sin(a) * r * 0.9 * K]); }
  add(g, 'ln', s);
  add(g, 'sh', pg(g, [-9, z - 9 * K, 9, z + 9 * K, r * 0.82, z - 4.5])); // the shadow that marks the hour
  add(g, R, pg(g, [-9, z - 9 * K, 9, z + 9 * K, -9, z - 9 * K - bh])); kind(g, 'w'); // the blade
  d = pg(g, [9, z + 9 * K, 12, z + 9 * K - 1.6, -6, z - 9 * K - bh - 1.6, -9, z - 9 * K - bh]); add(g, R, d); add(g, 'sh', d);
  if (T > 1) for (i = 0; i < 5; i++) stoneAt(Math.PI * (0.1 + i * 0.2), T > 2 ? 7 : 5); // hour stones
  if (T > 2) { g.q = 1; box(g, r + 3, y + 14, 5, 4, 2, STONE); top(g, r + 3, y + 14, 5, 4, 2, STONE); g.q = 0; }
}));

def('prim', 'winner\'s podium', grow([1.2, 1.1, 1.05, 1.05], function (g, T, R, lit) {
  var a = 6.5, v = 6, hs = [[13, 20, 9], [14, 22, 9], [14, 23, 9], [15, 24, 10]][T - 1], cy = 4, ty = cy - hs[1];
  function mark(c, k, h) { // 1, 2 or 3 drawn flat on the front of its step
    var S = [[-2, 7, 0, 8.6, 2, 7, 2, 5.6, -2, 1, 2.4, 1], [-2, 6, 0, 8, 0, 1, -2, 1, 2, 1], [-2, 7.4, 2, 7.4, 0, 5, 2, 3, 0, 1, -2, 1.8]][k], n = k === 1 ? 1.35 : k ? 0.7 : 0.9, z = h - 1 - 8.6 * n - (k === 1 ? 3 : 0), o = [], i;
    for (i = 0; i < S.length; i += 2) o.push(c.Lx + a + S[i] * n, c.Ly + (a + S[i] * n) * K - z - S[i + 1] * n);
    add(g, 'ln', pl(g, o));
  }
  function step(k) {
    var x = (k - 1) * 2 * a, y = cy + x * K, h = hs[k], c = cor(x, y, a, v), side = rq(g, c, 0, 2 * v, 0, h);
    add(g, [BLUE, PAPER, YELLOW][k], lq(g, c, 0, 2 * a, 0, h) + side); kind(g, 'w'); add(g, 'sh', side);
    top(g, x, y, a, v, h, [BLUE, RED, YELLOW][k]); mark(c, k, h);
    if (g.w > 3) return; // nobody stands on a fallen step
    var s = k === 1 ? 1.05 : 0.85; g.q = 2;
    ln(g, [x - 2 * s, y - h - 7 * s, x - 6 * s, y - h - 15 * s]); ln(g, [x + 2 * s, y - h - 7 * s, x + 6 * s, y - h - 15 * s]); // arms up
    at(g, x, y - h, s, function (g) { person(g, [YELLOW, RED, BLUE][k]); }); g.q = 0;
  }
  if (T > 1) { // a laurel arch over the top step
    g.q = 2; var t = ty - 36;
    add(g, TREE, P(g, ['M', -24, -8, 'Q', -24, t, 0, t, 'Q', 24, t, 24, 10, 'L', 19, 10, 'Q', 19, t + 6, 0, t + 6, 'Q', -19, t + 6, -19, -8, 'z']));
    add(g, RED, el(g, -19.5, t + 13, 1.8, 1.8) + el(g, 0, t + 3, 1.8, 1.8) + el(g, 19.5, t + 13, 1.8, 1.8)); g.q = 0;
  }
  if (T > 3) { g.q = 2; [-31, 31].forEach(function (x, k) { var y = k ? 12 : -4, t = y - 34; ln(g, [x, y, x, t]); add(g, k ? BLUE : RED, pg(g, [x, t, x + 7, t, x + 7, t + 17, x + 3.5, t + 13, x, t + 17])); }); g.q = 0; } // banners
  step(0); step(1);
  g.q = 2; var cu = ty - (T > 2 ? 20 : 17.2), cz = T > 2 ? 1.2 : 0.8, L; // the winner lifts the cup
  at(g, 0, cu, cz, function (g) { L = P(g, ['M', -4.5, -9, 'L', 4.5, -9, 'Q', 4.5, -2, 0.9, -1, 'L', 0.9, 1, 3, 2.5, -3, 2.5, -0.9, 1, -0.9, -1, 'Q', -4.5, -2, -4.5, -9, 'z']); add(g, YELLOW, L); }); if (lit) g.lit += L; g.q = 0;
  step(2);
  if (T > 3) { g.q = 1; crowd(g, [-16, 20, -8, 24.5, 0, 28], BLUE); g.q = 0; }
}));

ENV.P.dunespost = function (g) { add(g, '#7A5A46', pg(g, [-2, 1, 2, 1, 1, -12, -3, -11]) + pg(g, [6, 2, 10, 2, 11, -6, 7, -7])); add(g, '#F8D4AC', P(g, ['M', -9, 2, 'Q', 2, -5, 14, 2, 'z'])); };
ENV.P.dunesshoot = function (g) { add(g, '#5CC46A', P(g, ['M', -1, 1, 'Q', -6, -6, -7, -11, 'Q', -2, -8, 0, -2, 'Q', 2, -9, 7, -12, 'Q', 6, -5, 1, 1, 'z'])); };
ENV.P.dunescrest = function (g) { add(g, '#F8D4AC', P(g, ['M', -16, 3, 'Q', -6, -12, 4, -6, 'Q', 10, -3, 16, 3, 'z'])); add(g, 'ln', P(g, ['M', -8, 0, 'Q', -2, -5, 4, -6])); };
env('dunes', { moves: true, isle: true, ground: '#F3B98D', speck: '#E2A275', lines: [[[-ENV.E, 0.02], [-0.75, -0.12], [-0.35, 0.1], [0, 0], [0.35, -0.1], [0.75, 0.12], [ENV.E, -0.05]]].concat(ENV.LINES.I), arms: ['u-', 'u+'], only: ['v-', 'v+'],
  layers: [[INK, 30], ['#FBDDB8', 26], ['#EFA869', 26, ' stroke-dasharray="2 9" stroke-linecap="butt"']], flow: [[PAPER, 3, '9 24', 7]], // a pale wind-rippled crest, sand trickling along it
  props: [[0.3, 1.08, 'dunescrest'], [-0.3, -1.08, 'dunescrest'], [1.12, -0.36, 'dunescrest'], [-0.34, 0.4, 'reeds'], [0.36, -0.38, 'reeds'], [-1.1, 0.4, 'reeds'], [0.34, 0.4, 'dunespost'], [-1.12, -0.36, 'dunespost'], [-0.36, -0.4, 'dunesshoot'], [1.1, 0.4, 'dunesshoot'], [-0.34, 1.1, 'dunesshoot']] });

epic(27, 'The Phoenix Roost', 'Old at dusk, new at dawn: it burns down and rises first thing every day', EK.AT_R, function (g, c, dark, id) {
  var i, y = -10, FIRE = '#FF6A1A', d;
  EK.drum(g, c(BARK), 26, 24, 0, 10); EK.disc(g, c(WOOD), 24, -10); add(g, 'ln', el(g, 0, -10, 17, 17 * K) + el(g, 0, -10, 10, 10 * K)); // an old stump, its years showing
  EK.star(g, c(YELLOW), 0, -112, 30, 23, 12); // the day's sun behind the nest
  for (i = 0; i < 8; i++) { // crossed timbers: burnt black below, fresh above
    var au = i % 2 ? 4 : 12 - i * 0.5, av = i % 2 ? 12 - i * 0.5 : 4;
    box(g, 0, y, au, av, 10, c(i < 4 ? CHAR : '#E0A868')); top(g, 0, y, au, av, 10, c(i < 4 ? CHAR : '#E0A868')); y -= 10;
  }
  add(g, c('#5CC46A'), el(g, 15, -62, 4.5, 3) + el(g, -16, -76, 4.5, 3)); // green on the new wood
  ln(g, [-13, -38, -30, -44]); ln(g, [13, -70, 30, -76]);
  EK.sway(g, dark, id + 'h', 3.2, 6, function (h) { // an hourglass swings from the burnt half
    ln(h, [-30, -44, -30, -38]); add(h, c(GLASS), pg(h, [-35, -37, -25, -37, -30, -29]) + pg(h, [-30, -29, -25, -21, -35, -21])); add(h, c(SAND), pg(h, [-33, -21.5, -27, -21.5, -30, -25.5]));
    add(h, c(DIRT), pg(h, [-36, -39, -24, -39, -24, -37, -36, -37]) + pg(h, [-36, -21, -24, -21, -24, -19, -36, -19]));
  });
  EK.sway(g, dark, id + 'p', 2.6, 8, function (h) { ln(h, [30, -76, 30, -70]); add(h, c(RED), pg(h, [24, -70, 36, -70, 36, -54, 30, -58, 24, -54])); add(h, c(PAPER), el(h, 30, -64, 2, 2)); }); // and a first-place ribbon from the new
  add(g, c(DIRT), P(g, ['M', -21, -94, 'Q', -19, -84, 0, -84, 'Q', 19, -84, 21, -94, 'Q', 0, -104, -21, -94, 'z']));
  d = el(g, 0, -94, 15, 5); add(g, c(RED), d); EK.light(g, dark, d);
  EK.flicker(g, dark, id + 'e', 1.3, 3, function (h, i) { add(h, c(i % 2 ? RED : YELLOW), el(h, [-9, 1, 10][i], -94, 3.5, 2.2)); });
  EK.frames(g, dark, id + 'w', 2, 1.8, function (h, p) { // wings up, wings wide
    var u = p ? 0 : 1;
    [-1, 1].forEach(function (s) { add(h, c(FIRE), P(h, ['M', s * 4, -112, 'Q', s * 22, -122 - u * 12, s * 38, -108 - u * 24, 'Q', s * 26, -104 - u * 6, s * 30, -98 - u * 10, 'Q', s * 16, -100, s * 4, -102, 'z'])); });
    add(h, c(RED), el(h, 0, -106, 6.5, 10)); add(h, c(RED), el(h, 0, -120, 4.5, 4.5)); add(h, c(YELLOW), pg(h, [3.5, -121, 9.5, -119, 3.5, -117.5])); add(h, 'k', el(h, 1.5, -121, 1, 1));
    EK.flame(h, c(YELLOW), 0, -124, 0.55);
  });
});
