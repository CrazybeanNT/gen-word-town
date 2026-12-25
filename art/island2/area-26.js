var BRICK = '#C8744C', LAVA = '#FF6A1A', ASH = '#6B5A66', STONE = '#B9B4AE';
function kiln(g, x, y, r, h, nh, lit) { // a bottle: straight foot, round shoulder, open neck
  var s = h * 0.45, n = r * 0.42, f = y + r * K;
  add(g, BRICK, P(g, ['M', x - r, y, 'L', x - r, y - s, 'Q', x - r, y - h, x - n, y - h - 2, 'L', x - n, y - h - nh, x + n, y - h - nh, x + n, y - h - 2, 'Q', x + r, y - h, x + r, y - s, 'L', x + r, y, 'Q', x, y + r * K * 2, x - r, y, 'z'])); kind(g, 'w');
  add(g, 'sh', P(g, ['M', x + 1, f, 'L', x + 1, y - h - nh, x + n, y - h - nh, x + n, y - h - 2, 'Q', x + r, y - h, x + r, y - s, 'L', x + r, y, 'Q', x + r * 0.7, f, x + 1, f, 'z']));
  add(g, 'k', el(g, x, y - h - nh, n, n * K));
  add(g, 'ln', P(g, ['M', x - r, y - s, 'Q', x, y - s + r * K * 2, x + r, y - s]) + P(g, ['M', x - n, y - h - 2, 'Q', x, y - h - 2 + n * K * 2, x + n, y - h - 2]));
  add(g, 'k', P(g, ['M', x - 4, f - 0.5, 'L', x - 4, f - 6, 'Q', x, f - 12, x + 4, f - 6, 'L', x + 4, f - 0.5, 'z']));
  var d = el(g, x, f - 3.5, 2.2, 2.8); mv(g, 'flick', x, f - 1, function () { add(g, YELLOW, d); }); if (lit) g.lit += d;
}
function pot(g, x, y, s, col) { add(g, col, P(g, ['M', x - 2 * s, y, 'Q', x - 5.5 * s, y - 5 * s, x - 2 * s, y - 8 * s, 'L', x + 2 * s, y - 8 * s, 'Q', x + 5.5 * s, y - 5 * s, x + 2 * s, y, 'z'])); add(g, 'k', el(g, x, y - 8 * s, 2 * s, 0.9 * s)); }

def('terra', 'pottery kiln', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var r = [12, 12, 13, 13][T - 1], h = [22, 26, 28, 30][T - 1], nh = [7, 13, 15, 20][T - 1], x = T > 2 ? -7 : -3, i;
  if (T > 2) { kiln(g, 15, -9, 8.5, 18, T > 3 ? 13 : 8, lit); if (T > 3) smoke(g, 13, -47); }
  kiln(g, x, 0, r, h, nh, lit);
  if (T > 1) smoke(g, x - 2, -h - nh - 6);
  if (T > 3) { // terraced shelves of jars
    box(g, 21, 5, 9, 3.5, 11, DIRT); top(g, 21, 5, 9, 3.5, 11, DIRT); g.q = 1; for (i = -1; i < 2; i++) pot(g, 21 + i * 6, 5 + i * 6 * K - 11, 0.7, [BRICK, PAPER, BLUE][i + 1]); g.q = 0;
    box(g, 17, 10, 9, 3.5, 5, DIRT); top(g, 17, 10, 9, 3.5, 5, DIRT); g.q = 1; for (i = -1; i < 2; i++) pot(g, 17 + i * 6, 10 + i * 6 * K - 5, 0.7, [PAPER, BRICK, YELLOW][i + 1]); g.q = 0;
  }
  g.q = 1; pot(g, x - 13, 9, 0.9, BRICK); pot(g, x - 6, 13, 0.9, PAPER); pot(g, x - 10, 3, 0.8, BRICK);
  if (T > 1 && T < 4) { pot(g, 14, 12, 1, BLUE); pot(g, 21, 9, 0.8, BRICK); }
  g.q = 0;
}));

def('aqua', 'water tower', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var r = [10, 11, 14, 15][T - 1], th = [12, 13, 16, 18][T - 1], L = [20, 26, 30, 36][T - 1], a = r * 0.75, y = -L, i, s = '';
  function leg(x, y0) { add(g, MUTED, pg(g, [x - 1.4, y0, x + 1.4, y0, x + 1.4, y0 - L, x - 1.4, y0 - L])); }
  leg(0, -a * K); leg(-a, 0); leg(a, 0);
  add(g, 'ln', pl(g, [-a, -2, a, -L * 0.5]) + pl(g, [a, -2, -a, -L * 0.5]) + pl(g, [-a, -L * 0.5, a, -L * 0.5]) + (T > 1 ? pl(g, [-a, -L * 0.5, a, -L + 2]) + pl(g, [a, -L * 0.5, -a, -L + 2]) : ''));
  leg(0, a * K);
  if (T > 2) { for (i = 4; i < L; i += 5) s += pl(g, [-5, a * K + 2 - i, -1, a * K + 2 - i]); add(g, 'ln', s + pl(g, [-5, a * K + 2, -5, y]) + pl(g, [-1, a * K + 2, -1, y])); } // a ladder up the front leg
  add(g, DIRT, el(g, 0, y, r + 2, (r + 2) * K));
  if (T > 3) { // the spout, spilling into a trough
    g.q = 2; mv(g, 'gush', -r - 7, y - 5, function () { add(g, WATER, pg(g, [-r - 9, y - 5, -r - 5, y - 5, -r - 4, 2, -r - 10, 2])); }); g.q = 1; cyl(g, -r - 7, 6, 7, 7, 5, DIRT); add(g, WATER, el(g, -r - 7, 1, 6, 6 * K)); g.q = 0;
    add(g, STONE, pg(g, [-r - 10, y - 9, -r + 2, y - 9, -r + 2, y - 5, -r - 10, y - 5]));
  }
  add(g, STONE, pg(g, [r - 2, y - 8, r + 5, y - 8, r + 5, 5, r + 2, 5, r + 2, y - 5, r - 2, y - 5])); // the pipe down
  g.q = 1; if (T > 1) cyl(g, r + 3.5, 9, 6, 6, 4, DIRT); mv(g, 'beat', r + 3.5, T > 1 ? 5 : 7, function () { add(g, WATER, el(g, r + 3.5, T > 1 ? 5 : 7, T > 1 ? 5 : 6, 2.8)); }); g.q = 0;
  cyl(g, 0, y, r, r, th, PAPER); band(g, 0, y - th * 0.3, r, r, th * 0.3, WATER);
  if (T > 1) { cwin(g, 0, y, r, th * 0.68, T > 2 ? 3 : 1, 3.5, 3.5, lit); cone(g, 0, y, r + 2, th, [0, 9, 11, 14][T - 1], R); if (T > 2) disc(g, YELLOW, 0, y - th - (T > 3 ? 15 : 12), 2); }
  else { add(g, STONE, el(g, 0, y - th, r, r * K)); add(g, WATER, el(g, 0, y - th, r - 2, (r - 2) * K)); }
}));

def('ignis', 'little volcano', grow([0.9, 1, 1, 1], function (g, T, R, lit) {
  var w = [22, 25, 28, 30][T - 1], h = [26, 34, 42, 50][T - 1], c = [6, 6.5, 7, 7.5][T - 1], y = 8, t = y - h, d;
  function run(x, len, lean) { add(g, LAVA, pg(g, [x - 1.6, t + 1, x + 1.6, t + 1, x + lean + 2.6, t + len, x + lean, t + len + 3.5, x + lean - 2.6, t + len])); }
  add(g, ASH, P(g, ['M', -w, y, 'Q', -w * 0.45, y - h * 0.4, -c, t, 'L', c, t, 'Q', w * 0.45, y - h * 0.4, w, y, 'Q', 0, y + 10, -w, y, 'z'])); kind(g, 'w');
  add(g, 'sh', P(g, ['M', 1, y + 5, 'L', 1, t, c, t, 'Q', w * 0.45, y - h * 0.4, w, y, 'Q', w * 0.5, y + 5, 1, y + 5, 'z']));
  if (T > 1) { run(-3, h * 0.42, -5); run(3.5, h * 0.3, 4); }
  if (T > 2) run(0, h * 0.62, 1);
  d = el(g, 0, t, c, c * 0.45); add(g, LAVA, d); g.lit += d; add(g, YELLOW, el(g, 0, t, c * 0.5, c * 0.22)); // the fire inside
  if (T > 3) { // a forge door in its side
    d = P(g, ['M', -16, y + 2, 'L', -16, y - 7, 'Q', -11, y - 15, -6, y - 7, 'L', -6, y + 3.5, 'z']); add(g, 'k', d); d = el(g, -11, y - 3, 3, 3.6); add(g, LAVA, d); if (lit) g.lit += d;
    g.q = 1; anvil(g, 10, y + 9, 0.7); g.q = 0;
  }
  smoke(g, -2, t - 8);
  if (T > 2) { g.q = 2; mv(g, 'spray', 0, t, function () { add(g, YELLOW, el(g, 9, t - 9, 1.8, 1.8) + el(g, -10, t - 5, 1.6, 1.6) + el(g, 13, t - 2, 1.4, 1.4)); }); if (T > 3) star(g, YELLOW, 8, t - 20, 4, 1.6, 4); g.q = 0; }
  if (T > 1) { g.q = 1; add(g, '#3A3640', pg(g, [w - 6, y + 6, w - 3, y - 1, w + 3, y + 1, w + 5, y + 6]) + pg(g, [-w - 4, y + 5, -w, y - 1, -w + 5, y + 6])); g.q = 0; }
}));

def('aster', 'rocket pad', grow([0.9, 1, 1, 1], function (g, T, R, lit) {
  var r = [6, 6, 6.5, 7][T - 1], h = [18, 28, 38, 46][T - 1], nh = [9, 11, 13, 14][T - 1], x = 7, y = -4, gh = [24, 36, 50, 62][T - 1], gx = -13, gy = -8, i, s = '', d;
  function body(x, y, r, h, nh, col) {
    cyl(g, x, y, r, r, h, PAPER);
    add(g, col, P(g, ['M', x - r, y - h, 'Q', x - r, y - h - nh * 0.7, x, y - h - nh, 'Q', x + r, y - h - nh * 0.7, x + r, y - h, 'Q', x, y - h + r * K * 2, x - r, y - h, 'z'])); kind(g, 'r');
  }
  box(g, 0, 2, 19, 15, 3, STONE); top(g, 0, 2, 19, 15, 3, STONE); lift(g, -3);
  add(g, RED, pg(g, [gx - 4.5, gy, gx + 4.5, gy, gx + 3, gy - gh, gx - 3, gy - gh])); kind(g, 'w'); // the gantry
  for (i = 0; i < gh - 8; i += 8) s += pl(g, [gx - 4, gy - i, gx + 3.5, gy - i - 8, gx - 3.5, gy - i - 8]);
  add(g, 'ln', s);
  add(g, MUTED, pg(g, [gx - 5, gy - gh, gx + 5, gy - gh, gx + 5, gy - gh - 3, gx - 5, gy - gh - 3]) + pg(g, [gx + 3, y - h * 0.6, x - r + 1, y - h * 0.6, x - r + 1, y - h * 0.6 + 2.5, gx + 3, y - h * 0.6 + 2.5]));
  if (T > 2) { add(g, MUTED, pg(g, [gx + 3, y - h * 0.95, x - r + 1, y - h * 0.95, x - r + 1, y - h * 0.95 + 2.5, gx + 3, y - h * 0.95 + 2.5])); d = el(g, gx, gy - gh - 5, 2.4, 2.4); add(g, YELLOW, d); g.lit += d; }
  mv(g, 'hoist', 0, 0, function () { add(g, RED, pg(g, [x - r + 1, y - 9, x - r - 6, y + 3, x - r + 1, y]) + pg(g, [x + r - 1, y - 9, x + r + 6, y + 3, x + r - 1, y])); // fins
  if (T > 3) { body(x - r - 3.5, y + 2, 3, 20, 6, BLUE); body(x + r + 3.5, y + 2, 3, 20, 6, BLUE); } // boosters
  body(x, y, r, h, nh, RED);
  add(g, RED, pg(g, [x - 1.4, y - 8, x + 1.4, y - 8, x + 2.2, y + r * K + 3, x - 2.2, y + r * K + 3]));
  if (T > 1) band(g, x, y - h * 0.32, r, r, 3, RED);
  for (i = 0; i < (T > 2 ? 2 : 1); i++) { d = el(g, x, y - h * 0.8 + i * 9, 2.7, 2.7); add(g, BLUE, d); if (lit) g.lit += d; } }, { far: [0, -16] }); // portholes
  if (T > 1) { g.q = 2; mv(g, 'beat', x - r - 11, y + 4, function () { add(g, PAPER, el(g, x - r - 9, y + 3, 4, 3.5) + el(g, x - r - 14, y + 1, 3, 2.8)); }); g.q = 0; }
  if (T > 3) { g.q = 2; pflag(g, 30, 4, 18, BLUE); star(g, YELLOW, 33.5, -10.5, 2.6, 1.1, 4); pflag(g, -30, -2, 18, BLUE); star(g, YELLOW, -26.5, -16.5, 2.6, 1.1, 4); g.q = 0; }
  lift(g, 3);
}));

def('mare', 'dry dock', grow([0.88, 0.96, 1, 1], function (g, T, R, lit) {
  var L = [22, 24, 26, 27][T - 1], y = 0, hh = [11, 12, 13, 14][T - 1], WD = '#C69A62', i, s = '';
  function prop(x0, x1) { add(g, DIRT, pg(g, [x0 - 1.3, y + 10, x0 + 1.3, y + 10, x1 + 1.3, y - hh * 0.55, x1 - 1.3, y - hh * 0.55])); }
  function mast(x, mh, sail) {
    add(g, DIRT, pg(g, [x - 1, y - hh, x + 1, y - hh, x + 0.7, y - hh - mh, x - 0.7, y - hh - mh])); ln(g, [x - 8, y - hh - mh + 5, x + 8, y - hh - mh + 5]);
    if (sail) add(g, PAPER, P(g, ['M', x - 8, y - hh - mh + 5, 'L', x + 8, y - hh - mh + 5, 'Q', x + 11, y - hh - mh * 0.55, x + 8, y - hh - 6, 'L', x - 8, y - hh - 6, 'Q', x - 5, y - hh - mh * 0.55, x - 8, y - hh - mh + 5, 'z']));
  }
  top(g, 0, 5, 24, 13, 0, STONE); // the dock floor
  if (T > 3) { g.q = 1; add(g, WATER, el(g, 31, 17, 10, 4.5)); add(g, DIRT, pg(g, [L - 12, y + 6, L - 8, y + 4, 34, 15, 30, 17])); add(g, 'ln', pl(g, [L - 4, y + 9, L, y + 7]) + pl(g, [L + 3, y + 12, L + 7, y + 10])); g.q = 0; } // the slipway down to the sea
  box(g, -11, y + 6, 3, 3, 5, DIRT); box(g, 9, y + 6, 3, 3, 5, DIRT);
  prop(-L + 2, -L + 6);
  mv(g, 'swing', 0, y + 1, function () { if (T > 1) { g.q = 2; mast(T > 2 ? -9 : 0, [0, 24, 28, 32][T - 1], T > 3); if (T > 2) mast(9, [0, 0, 34, 40][T - 1], T > 3); g.q = 0; }
  add(g, WD, P(g, ['M', -L, y - hh, 'Q', -L + 2, y - 1, -L + 10, y + 1, 'L', L - 9, y + 1, 'Q', L + 2, y - 2, L + 7, y - hh - 4, 'z'])); kind(g, 'w');
  add(g, RED, P(g, ['M', -L + 5, y - 2.5, 'Q', -L + 6, y, -L + 10, y + 1, 'L', L - 9, y + 1, 'Q', L - 3, y, L, y - 3.5, 'z']));
  add(g, 'ln', P(g, ['M', -L + 1, y - hh * 0.62, 'Q', 0, y - hh * 0.42, L + 5, y - hh * 0.75]));
  if (T < 2) { for (i = -3; i < 4; i++) s += pl(g, [i * 6, y - hh - 2 - (i + 3) * 0.67, i * 6, y - hh - 8 - (i + 3) * 0.67]); add(g, 'ln', s); } // bare ribs: still being built
  if (T > 2) { g.q = 2; add(g, YELLOW, P(g, ['M', L + 6, y - hh - 5, 'Q', L + 13, y - hh - 9, L + 11, y - hh - 1, 'Q', L + 8, y - hh - 2, L + 5, y - hh + 1, 'z'])); disc(g, YELLOW, L + 12, y - hh - 9, 2.2); g.q = 0; } }, { a: 4 }); // the figurehead
  prop(-9, -7); prop(8, 6); if (T > 1) { prop(-L + 11, -L + 12); prop(L - 5, L - 7); }
  if (T > 1) { g.q = 1; logs(g, -L - 8, y + 12, T > 2 ? 6 : 3); g.q = 0; }
}));

ENV.P.lagoonvent = function (g) { add(g, '#2B2730', pg(g, [-7, 1, -3, -7, 3, -7, 7, 1])); add(g, LAVA, el(g, 0, -7, 3, 1.4)); add(g, PAPER, el(g, -1, -13, 3, 3) + el(g, 3, -20, 4, 4)); };
ENV.P.lagooncoral = function (g) { add(g, '#FF8FA0', pg(g, [-6, 1, -8, -6, -5, -4, -3, -11, 0, -5, 3, -12, 5, -5, 8, -8, 6, 1])); };
env('lagoon', { moves: true, isle: true, kind: 'water', ground: '#4A4550', speck: '#38343E', shape: '+',
  layers: [[INK, 50], ['#EAD9A6', 46], ['#22BFB4', 38], ['#86E8DA', 14]], flow: [[PAPER, 4, '2 30', 5]], // a pale shore, turquoise shallows, and glints that drift
  props: [[0.3, 1.08, 'palm'], [-1.1, -0.32, 'palm'], [0.34, -0.36, 'palm'], [-0.34, 0.36, 'lagoonvent'], [1.1, 0.36, 'lagoonvent'], [0.36, 0.3, 'lagooncoral'], [-0.36, -0.3, 'bigrock'], [1.12, -0.34, 'lagooncoral']] });

epic(26, 'The Quintessence Crystal', 'Earth, water, fire and stars, and the fifth thing that holds them together', EK.AT_R, function (g, c, dark, id) {
  var xs = [-23, -14, -5, 5, 14, 23], ya = [-116, -111, -108, -108, -111, -116], yb = [-74, -69, -66, -66, -69, -74], cols = ['#B9703F', '#2E7BFF', PAPER, RED, '#2B2F6B'];
  function fang(h, s) { add(h, c('#4A4550'), P(h, ['M', s * 29, -6, 'Q', s * 54, -60, s * 30, -118, 'Q', s * 41, -60, s * 20, -6, 'z'])); }
  EK.drum(g, c('#38343E'), 30, 28, 0, 8); EK.disc(g, c('#22BFB4'), 23, -8); add(g, 'p', pl(g, [-15, -6, -8, -6]) + pl(g, [-4, -13, 4, -13]));
  EK.bob(g, dark, id + 'b', 3, 2, 1, function (h) { at(h, 8, -5, 0.6, function (h) { add(h, c(DIRT), pg(h, [-12, -3, 12, -3, 8, 3, -8, 3])); ln(h, [0, -3, 0, -21]); add(h, c(PAPER), pg(h, [1.5, -20, 1.5, -5, 11, -6])); }); }); // the sea: a boat rides the pool
  fang(g, -1); fang(g, 1);
  add(g, 'k', pg(g, [-28, -6, -22, -6, -23, -12, -27, -12])); EK.flicker(g, dark, id + 'f', 1.1, 2, function (h, i) { EK.flame(h, c(i ? YELLOW : RED), -25, -12, i ? 0.5 : 0.9); }); // fire, in a vent on the rim
  EK.bob(g, dark, id + 'c', 4.5, -5, 1, function (h) {
    var i, d;
    for (i = 0; i < 5; i++) { d = pg(h, [0, -142, xs[i], ya[i], xs[i], yb[i], 0, -40, xs[i + 1], yb[i + 1], xs[i + 1], ya[i + 1]]); add(h, c(cols[i]), d); if (i === 2) EK.light(g, dark, d); } // four tinted faces round a clear one
    add(h, 'ln', pl(h, [xs[0], ya[0], xs[1], ya[1], xs[2], ya[2], xs[3], ya[3], xs[4], ya[4], xs[5], ya[5]]) + pl(h, [xs[0], yb[0], xs[1], yb[1], xs[2], yb[2], xs[3], yb[3], xs[4], yb[4], xs[5], yb[5]]));
    EK.star(h, c(YELLOW), 18.5, -92, 4, 1.6, 4); add(h, 'p', P(h, ['M', -12.5, -90, 'Q', -10, -94, -7.5, -90]));
  });
  EK.flicker(g, dark, id + 's', 2.6, 3, function (h, i) { EK.star(h, c(YELLOW), [-42, 40, -34][i], [-122, -96, -62][i], 6, 2.2, 4); });
});
