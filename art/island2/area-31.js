var STONE = '#B9B4AE', SHELL = '#F3D3B8', PINK = '#F08F8A', BRONZE = '#C98B3A', BRASS = '#E3B23C', CU = '#D9824A', WAX = '#F6ECD4', HOT = '#3FB6B0';
function hoop(g, x, y, rx, ry, w) { var a = [], b = [], i, t; for (i = 0; i <= 8; i++) { t = Math.PI * i / 8; a.push(x - rx * Math.cos(t), y - ry * Math.sin(t)); b.unshift(x - (rx - w) * Math.cos(t), y - (ry - w) * Math.sin(t)); } return pg(g, a.concat.apply(a, b.map(function (v, j) { return j % 2 ? [] : [b[j], b[j + 1]]; }))); }
function mitt(g, x, y, s, col) { add(g, col, P(g, ['M', x + 4 * s, y - 5 * s, 'Q', x + 10 * s, y - 6 * s, x + 9 * s, y - 12 * s, 'L', x + 5 * s, y - 10 * s, 'z'])); add(g, col, P(g, ['M', x - 5 * s, y, 'L', x - 5 * s, y - 12 * s, 'Q', x - 5 * s, y - 18 * s, x, y - 18 * s, 'Q', x + 5 * s, y - 18 * s, x + 5 * s, y - 12 * s, 'L', x + 5 * s, y, 'z'])); }

def('aud', 'conch house', grow([1, 1.25, 1.4, 1.4], function (g, T, R, lit) {
  var n = T > 3 ? 5 : T > 1 ? 4 : 3, tx = -20 - 4.5 * n, ty = -14 - [1, 3.5, 5, 6][T - 1] * n, k, t, win = '', seams = '';
  if (T > 3) { g.q = 2; ln(g, [tx, ty, tx, ty - 10]); mv(g, 'wave', tx, ty - 10, function () { add(g, RED, pg(g, [tx, ty - 10, tx + 8, ty - 8, tx, ty - 5.5])); }); g.q = 0; }
  add(g, '#E9B99A', pg(g, [-4, -23, tx, ty, -8, 3])); kind(g, 'w'); // the spire tapers away from the big whorl
  for (k = 1; k <= n; k++) { t = k / (n + 1); seams += P(g, ['M', -4 + (tx + 4) * t, -23 + (ty + 23) * t, 'Q', -6 + (tx + 6) * t - 3, -10 + (ty + 10) * t, -8 + (tx + 8) * t, 3 + (ty - 3) * t]); if (T > 1 && k < 4) win += el(g, -8 + (tx + 6) * (t - 0.1), -10 + (ty + 10) * (t - 0.1), 1.9, 1.9); }
  add(g, 'ln', seams);
  add(g, SHELL, pg(g, [-9, -18, -6, -27, -1, -20]) + pg(g, [0, -21, 4, -29, 8, -21]) + pg(g, [9, -19, 14, -26, 16, -16]));
  add(g, SHELL, el(g, 3, -10, 17, 13)); kind(g, 'w'); add(g, 'ln', P(g, ['M', -8, -19, 'Q', -2, -8, -9, 0]) + P(g, ['M', -1, -22, 'Q', 5, -9, -2, 3]));
  mv(g, 'beat', 12, -7, function () { add(g, PAPER, el(g, 12, -7, 9.5, 11.5)); add(g, PINK, el(g, 12.5, -6.5, 7.5, 9.8)); add(g, 'k', el(g, 13.5, -5.5, 4.2, 7.6)); }); // the flared lip is the doorway
  if (win) { add(g, 'k', win); if (lit) g.lit += win; } else if (lit) g.lit += el(g, 13.5, -3, 2, 3);
  if (T > 2) { g.q = 2; ln(g, [2, -22, 2, -31]); horn(g, 1, -32, 1, T > 3 ? 0.85 : 0.7); g.q = 0; }
  if (T > 3) { g.q = 1; star(g, RED, -16, 4, 4.5, 2, 5); g.q = 0; }
}));

def('tang', 'glove house', grow([1.15, 1.3, 1.45, 1.5], function (g, T, R, lit) {
  var w = [10, 11, 12, 12][T - 1], h = [34, 38, 36, 40][T - 1], cu = 10, i, s = '', f = (w + 1.5) * K, win;
  mv(g, 'swing', w - 3, -cu - 9, function () { add(g, RED, P(g, ['M', w - 3, -cu - 5, 'Q', w + 12, -cu - 7, w + 11, -cu - 20, 'Q', w + 7, -cu - 26, w + 2, -cu - 19, 'L', w - 3, -cu - 15, 'z'])); kind(g, 'w');
  if (T > 3) { g.q = 1; at(g, w + 7, -cu - 22, 0.6, function (g) { person(g, BLUE); }); g.q = 2; add(g, 'ln', pl(g, [w + 1, -cu - 21, w + 1, -cu - 26, w + 13, -cu - 25, w + 12, -cu - 20]) + pl(g, [w + 7, -cu - 25.5, w + 7, -cu - 21])); g.q = 0; } }, { a: 8 }); // someone waves from the thumb
  if (T > 2) { // the mitten parts into four fingers
    for (i = 0; i < 4; i++) { var fx = -w + (i + 0.5) * w / 2, t = -h - [2, 7, 5, -1][i], q = w / 4 - 0.2; add(g, RED, P(g, ['M', fx - q, -h + 12, 'L', fx - q, t + q, 'Q', fx - q, t, fx, t, 'Q', fx + q, t, fx + q, t + q, 'L', fx + q, -h + 12, 'z'])); kind(g, 'w'); }
    add(g, RED, pg(g, [-w, -cu + 2, -w, -h + 11, w, -h + 11, w, -cu + 2]));
  } else add(g, RED, P(g, ['M', -w, -cu + 2, 'L', -w, -h + w, 'Q', -w, -h, 0, -h, 'Q', w, -h, w, -h + w, 'L', w, -cu + 2, 'z']));
  kind(g, 'w'); add(g, 'sh', pg(g, [3, -cu + 2, w, -cu + 2, w, -h + 12, 3, -h + 12]));
  if (T > 1) { for (i = 0; i < 5; i++) s += pl(g, [-w + 1.5, -cu - 3 - i * 4, -w + 4.5, -cu - 3 - i * 4]); add(g, 'ln', s); }
  win = T > 1 ? el(g, -1, -h + 17, 3, 3) : ''; if (T > 3) { win += el(g, -1, -h + 27, 2.4, 2.4); heart(g, 5.5, -cu - 6, 0.38, PAPER); }
  cyl(g, 0, 0, w + 1.5, w + 1.5, cu, PAPER); add(g, 'ln', pl(g, [-w + 2, f - 2, -w + 2, f - cu - 2]) + pl(g, [-w / 2, f - 0.5, -w / 2, f - cu - 0.5]) + pl(g, [w / 2, f - 0.5, w / 2, f - cu - 0.5]) + pl(g, [w - 2, f - 2, w - 2, f - cu - 2])); // the ribbed cuff holds the door
  var d = pg(g, [-2.8, f - 0.3, 2.8, f - 0.3, 2.8, f - 8.5, -2.8, f - 8.5]); add(g, 'k', d);
  if (win) { add(g, 'k', win); if (lit) g.lit += win; } else if (lit) g.lit += pg(g, [-1.5, f - 4.5, 1.5, f - 4.5, 1.5, f - 7.5, -1.5, f - 7.5]);
}));

def('son', 'gong pavilion', grow([1.2, 1.3, 1.25, 1.25], function (g, T, R, lit) {
  var w = [14, 15, 17, 18][T - 1], h = [31, 33, 37, 39][T - 1], r = [10.5, 11, 13.5, 14.5][T - 1], gy = -h + r + 5, e = w + 9;
  function roof(g) { add(g, R, P(g, ['M', -e, -9, 'Q', -w / 2, -6, -4, -16, 'L', 4, -16, 'Q', w / 2, -6, e, -9, 'L', e - 3, -2, 'L', -e + 3, -2, 'z'])); kind(g, 'r'); add(g, 'sh', P(g, ['M', 1, -16, 'L', 4, -16, 'Q', w / 2, -6, e, -9, 'L', e - 3, -2, 'L', 1, -2, 'z'])); }
  if (T > 3) { g.q = 1; add(g, 'ln', ring(g, 0, 6, 22) + ring(g, 0, 6, 17) + ring(g, 0, 6, 12)); g.q = 0; } // the sound spreading over the ground
  if (T > 2) { box(g, 0, 0, w / 2 + 3, w / 2 + 3, 3, STONE); top(g, 0, 0, w / 2 + 3, w / 2 + 3, 3, STONE); lift(g, -3); }
  box(g, -w, 0, 2, 2, h, RED); box(g, w, 0, 2, 2, h, RED);
  add(g, DIRT, pg(g, [-w - 5, -h + 1, w + 5, -h + 1, w + 5, -h - 3, -w - 5, -h - 3])); kind(g, 't');
  if (T > 1) at(g, 0, -h - 1, 1, roof);
  if (T > 3) at(g, 0, -h - 13, 0.55, roof);
  ln(g, [-4, -h + 1, -4, gy - r + 1]); ln(g, [4, -h + 1, 4, gy - r + 1]);
  mv(g, 'swing', 0, -h + 1, function () { add(g, BRONZE, el(g, 0, gy, r, r)); kind(g, 'w'); add(g, '#E6B15C', el(g, 0, gy, r * 0.7, r * 0.7)); var boss = el(g, 0, gy, r * 0.28, r * 0.28); add(g, BRONZE, boss); if (lit) g.lit += boss; }, { a: 5 });
  g.q = 2; mv(g, 'strike', w + 10, 3, function () { add(g, DIRT, pg(g, [w + 9, 3, w + 11, 3, w + 6, gy + 3, w + 4, gy + 3])); add(g, PAPER, el(g, w + 5, gy + 1, 3.4, 3.4)); }, { a: -16 });
  if (T > 2) { lantern(g, -w - 4, -h + 1, lit); lantern(g, w + 4, -h + 1, lit); }
  g.q = 0;
  if (T > 2) lift(g, 3);
}));

def('cand', 'candle tower', grow([1.2, 1.2, 1.25, 1.3], function (g, T, R, lit) {
  var r = [10, 10, 9.5, 10][T - 1], h = [26, 30, 40, 48][T - 1], dr = T > 2 ? 21 : 17, i;
  function candle(x, y, r, h, s) {
    var t = y - h, f = r * K; cyl(g, x, y, r, r, h, WAX);
    if (r > 5) add(g, PAPER, P(g, ['M', x - r, t, 'L', x - r, t + 3, 'Q', x - r * 0.75, t + 11, x - r * 0.5, t + f * 0.9 + 2, 'Q', x - r * 0.1, t + f + 10, x + r * 0.25, t + f + 2, 'Q', x + r * 0.6, t + f + 6, x + r, t + 2, 'L', x + r, t, 'z'])); // wax runs down the side
    add(g, PAPER, el(g, x, t, r, f)); kind(g, 't'); g.q = 2; ln(g, [x, t, x, t - 3]); flame(g, x, t - 2, s); if (lit) g.lit += el(g, x, t - 2 - 7 * s, 4 * s, 6 * s); g.q = 0;
  }
  if (T > 1) { // the holder: a dish with a finger ring
    g.q = 0; add(g, BRASS, el(g, dr + 3, -3, 5, 5)); add(g, '#9A7420', el(g, dr + 3, -3, 2.4, 2.4));
    cyl(g, 0, 3, dr - 3, dr, 4, BRASS); add(g, BRASS, el(g, 0, -1, dr, dr * K)); kind(g, 't'); add(g, '#9A7420', el(g, 0, -0.5, dr - 3, (dr - 3) * K)); lift(g, -1);
  }
  if (T > 3) { candle(-9, -6, 3.2, 15, 0.45); candle(9, -6, 3.2, 12, 0.45); }
  candle(0, 0, r, h, T > 2 ? 0.95 : 0.8);
  add(g, 'k', pg(g, [-3, r * K - 0.3, 3, r * K - 0.3, 3, r * K - 9, -3, r * K - 9]));
  if (T > 1) { var w = ''; for (i = 0; i < (T > 3 ? 3 : T > 2 ? 2 : 1); i++) w += pg(g, [-1.8, -13 - i * 10, 1.8, -13 - i * 10, 1.8, -18 - i * 10, -1.8, -18 - i * 10]); add(g, 'k', w); if (lit) g.lit += w; }
  if (T > 2) { candle(-14, 4, 3.4, 12, 0.5); candle(14, 4, 3.4, 15, 0.5); }
  if (T > 1) lift(g, 1);
}));

def('ard', 'kettle house', grow([1.1, 1.2, 1.3, 1.3], function (g, T, R, lit) {
  var fb = [6, 7, 8, 8][T - 1], rx = [15, 16, 17, 18][T - 1], ry = rx * 0.8, ky = -fb - ry + 4, c = cor(0, 0, 11, 11), ty = ky - ry, sx = rx + 9, fire = lq(g, c, 8, 14, 0, fb - 2), w;
  box(g, 0, 0, 11, 11, fb, STONE); add(g, 'k', lq(g, c, 6.5, 15.5, 0, fb - 0.8)); add(g, YELLOW, fire); if (lit) g.lit += fire; top(g, 0, 0, 11, 11, fb, STONE); // the firebox it boils on
  add(g, CU, P(g, ['M', rx - 5, ky + 5, 'Q', sx - 1, ky + 3, sx + 1, ky - 11, 'L', sx - 4, ky - 11, 'Q', sx - 5, ky - 3, rx - 7, ky - 4, 'z'])); kind(g, 'w');
  g.q = 2; if (T > 2) add(g, YELLOW, pg(g, [sx - 5, ky - 11, sx + 2, ky - 11, sx + 1, ky - 15, sx - 4, ky - 15])); smoke(g, sx - 1, ky - (T > 2 ? 21 : 17)); if (T > 2) add(g, PAPER, el(g, sx + 5, ky - 37, 3.5, 3.5)); g.q = 0;
  add(g, 'k', hoop(g, 0, ty + 4, rx * 0.62, rx * 0.62 + (T > 2 ? 9 : 3), 2.6)); kind(g, 'w');
  add(g, CU, el(g, 0, ky, rx, ry)); kind(g, 'w'); add(g, '#EBA877', el(g, -rx * 0.5, ky - ry * 0.45, 3.2, 2));
  if (T > 1) add(g, 'ln', P(g, ['M', -rx + 1, ky + 2, 'Q', 0, ky + 9, rx - 1, ky + 2]));
  mv(g, 'bob', 0, 0, function () { add(g, '#B9643A', el(g, 0, ty + 2.5, rx * 0.45, 3));
  if (T > 2) { cyl(g, 0, ty + 2, 3.6, 3, 9, CU); cone(g, 0, ty + 2, 4.6, 9, 5, 'k'); } else add(g, 'k', el(g, 0, ty - 0.5, 2.4, 2.4)); }, { far: [0, -3.5] });
  add(g, 'k', P(g, ['M', -4, ky + ry - 0.6, 'L', -4, ky + ry - 8, 'Q', 0, ky + ry - 13, 4, ky + ry - 8, 'L', 4, ky + ry - 0.6, 'z']));
  if (T > 1) { w = el(g, -9, ky - 3, 2.8, 2.8) + el(g, 9, ky - 3, 2.8, 2.8); add(g, 'k', w); if (lit) g.lit += w; }
  if (T > 3) { // the tea-room porch
    g.q = 2; ln(g, [-29, 11, -29, -1]); add(g, RED, pg(g, [-13, -10, -31, -4, -31, 0, -13, -6])); add(g, PAPER, pg(g, [-19, -8, -25, -6, -25, -2, -19, -4]));
    g.q = 1; ln(g, [-23, 13, -23, 9]); add(g, PAPER, el(g, -23, 9, 5, 2.4)); add(g, BLUE, pg(g, [-25, 8, -21, 8, -21.6, 5, -24.4, 5])); g.q = 0;
  }
}));

ENV.P.covepool = function (g) { add(g, '#3A4350', el(g, 0, 0, 13, 6)); add(g, HOT, el(g, 0, 0, 10.5, 4.4)); add(g, 'p', pl(g, [-5, 0, 2, 0])); add(g, PAPER, el(g, 4, -8, 2.6, 2.6) + el(g, 7, -14, 3.4, 3.4)); };
ENV.P.coveglass = function (g) { add(g, '#6FCF97', el(g, -5, 0, 3.4, 2.2)); add(g, '#7FC4EE', el(g, 2, -2, 3, 2)); add(g, PAPER, el(g, 5, 2, 2.6, 1.8)); add(g, '#C9A66B', el(g, -1, 3, 2.4, 1.6)); };
ENV.P.covepebbles = function (g) { add(g, '#8C97A6', el(g, -5, 0, 4.5, 2.8) + el(g, 4, 2, 3.4, 2.2)); add(g, '#3A4350', el(g, 2, -3, 3.8, 2.4)); };
env('cove', { ground: '#566170', speck: '#7A8696', shape: '-', moves: true, isle: true, kind: 'water',
  layers: [[INK, 40], ['#E7DCC6', 36], [HOT, 26]], flow: [[PAPER, 3, '5 17', 3.5]], // a warm run from the springs, between pale shingle banks
  spur: { 'v-': { p: [[0, -ENV.E], [0.02, -0.86], [0, -0.5]], layers: [[INK, 26], ['#B9B4AE', 22]] }, 'v+': { p: [[0, ENV.E], [-0.02, 0.86], [0, 0.5]], layers: [[INK, 26], ['#B9B4AE', 22]] } }, // shingle footpaths to the dry neighbours
  foot: { col: '#E7DCC6', edge: 1 },
  props: [[0.42, 0.32, 'covepool'], [-0.36, -0.32, 'covepebbles'], [0.34, 1.1, 'coveglass'], [-1.0, 0.3, 'coveglass'], [1.12, -0.3, 'covepebbles'], [-0.34, 0.8, 'covepebbles'], [0.34, -0.78, 'coveglass'], [-1.1, -0.3, 'rock']] });

epic(31, 'The Steam Calliope', 'Hot steam plays its bright pipes: hear it, but do not touch', EK.AT_R, function (g, c, dark, id) {
  g.s *= 0.76; // small enough to leave the neighbour behind it in view
  var hs = [56, 74, 92, 108, 92, 74, 56], i, x, y0 = -24, f;
  lift(g, -20); EK.drum(g, c(STONE), 36, 35, 10, 9); EK.disc(g, c(HOT), 31, -0.5);
  EK.bob(g, dark, id + 'w', 3, -2, 1, function (h) { add(h, 'p', pl(h, [-27, 2, -20, 2]) + pl(h, [19, 4, 26, 4]) + pl(h, [-8, 12, 2, 12])); });
  EK.drum(g, c(CU), 24, 24, 4, 20); add(g, 'ln', P(g, ['M', -24, -6, 'Q', 0, 9, 24, -6])); // the boiler, a kettle's belly over its own fire
  f = P(g, ['M', -6, 20, 'L', -6, 11, 'Q', 0, 5, 6, 11, 'L', 6, 20, 'z']); add(g, 'k', f);
  EK.flicker(g, dark, id + 'f', 1.1, 1, function (h) { EK.light(h, dark, EK.flame(h, c(YELLOW), 0, 20, 0.6)); });
  for (i = 0; i < 7; i++) { x = -27 + i * 9; add(g, c(BRASS), pg(g, [x - 3.8, y0 + 8, x + 3.8, y0 + 8, x + 3.8, y0 - hs[i], x - 3.8, y0 - hs[i]])); add(g, 'sh', pg(g, [x + 1, y0 + 8, x + 3.8, y0 + 8, x + 3.8, y0 - hs[i], x + 1, y0 - hs[i]])); add(g, c('#9A7420'), el(g, x, y0 - hs[i], 3.8, 2)); add(g, 'k', pg(g, [x - 3, y0 - 8, x + 3, y0 - 8, x + 2, y0 - 12, x - 2, y0 - 12])); }
  add(g, c(RED), pg(g, [-33, y0 + 12, 33, y0 + 12, 33, y0 + 3, -33, y0 + 3])); add(g, c(BRASS), el(g, -24, y0 + 7.5, 2, 2) + el(g, -8, y0 + 7.5, 2, 2) + el(g, 8, y0 + 7.5, 2, 2) + el(g, 24, y0 + 7.5, 2, 2));
  EK.drift(g, dark, id + 's', 4.2, -16, 7, function (h, i) { var x = -27 + i * 9, y = y0 - hs[i] - 7; add(h, c(PAPER), el(h, x, y, 4.5, 4.5) + el(h, x + 3, y - 7, 3.5, 3.5)); }); // each pipe puffs in its turn
  ln(g, [-56, 14, -56, -34, -44, -34]); EK.sway(g, dark, id + 'g', 2.6, 5, function (h) { ln(h, [-47, -34, -47, -29]); add(h, c(BRONZE), el(h, -47, -20, 9, 9)); add(h, c('#E6B15C'), el(h, -47, -20, 6, 6)); add(h, c(BRONZE), el(h, -47, -20, 2.4, 2.4)); });
  ln(g, [30, 26, 30, 12]); mitt(g, 30, 13, 0.75, c(RED));
  [[-30, 14], [-14, 22]].forEach(function (p, k) { add(g, c(WAX), pg(g, [p[0] - 2.5, p[1], p[0] + 2.5, p[1], p[0] + 2.5, p[1] - 10, p[0] - 2.5, p[1] - 10])); EK.flicker(g, dark, id + 'c' + k, 1.4 + k * 0.5, 1, function (h) { EK.light(h, dark, EK.flame(h, c(YELLOW), p[0], p[1] - 10, 0.4)); }); });
  lift(g, 20);
});
