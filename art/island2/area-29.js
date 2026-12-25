// Area 29: who rules: king, law, lord, power, citizen.
var STONE = '#B9B4AE', PALE = '#E4DFD6', PURPLE = '#6B3FA0', BRICK = '#C8704E';
function zapPath(g, x, y, s) { return pg(g, [x + 2 * s, y - 10 * s, x - 4 * s, y - 1 * s, x - 0.5 * s, y - 1 * s, x - 2.5 * s, y + 7 * s, x + 4.5 * s, y - 3.5 * s, x + 1 * s, y - 3.5 * s, x + 4.5 * s, y - 10 * s]); }
function slit(g, x, y, lit) { var d = pg(g, [x - 1.3, y, x + 1.3, y, x + 1.3, y - 5.5, x - 1.3, y - 5.5]); add(g, 'k', d); if (lit) g.lit += d; }

def('reg', 'sceptre spire', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var h = [44, 52, 58, 60][T - 1], z0 = T > 3 ? 15 : 4, gilt = T > 2, y, i;
  if (T > 3) { // the guard room it stands on
    cyl(g, 0, 0, 12, 11, z0, PAPER); cwin(g, 0, 0, 11.4, 6, 3, 3.5, 5, lit); var d = pg(g, [-2.8, 12 * K, 2.8, 12 * K, 2.8, 12 * K - 9, -2.8, 12 * K - 9]); add(g, 'k', d);
    cyl(g, 0, -z0, 12.5, 12.5, 3, R); add(g, R, el(g, 0, -z0 - 3, 12.5, 12.5 * K)); z0 += 3;
  } else { cyl(g, 0, 0, 9, 7, z0, STONE); add(g, STONE, el(g, 0, -z0, 7, 7 * K)); }
  y = -z0;
  cyl(g, 0, y, 4, 2.8, h, gilt ? YELLOW : PAPER);
  if (gilt) add(g, 'ln', ring(g, 0, y - h * 0.2, 3.8) + ring(g, 0, y - h * 0.4, 3.5) + ring(g, 0, y - h * 0.6, 3.3) + ring(g, 0, y - h * 0.8, 3));
  else slit(g, 0, y - h * 0.5, lit);
  band(g, 0, y - 3, 5.2, 5, 3, PURPLE); band(g, 0, y - h + 3, 4, 4, 3, PURPLE);
  y -= h;
  if (T > 1) { // the jewelled head under the orb
    add(g, PURPLE, pg(g, [-2.8, y, 2.8, y, 8, y - 10, -8, y - 10])); kind(g, 'w'); add(g, YELLOW, pg(g, [-8, y - 10, 8, y - 10, 8.6, y - 13, -8.6, y - 13]));
    add(g, RED, el(g, 0, y - 5.5, 2, 2.4)); if (T > 2) add(g, BLUE, el(g, -4.6, y - 7.5, 1.4, 1.6) + el(g, 4.6, y - 7.5, 1.4, 1.6));
    y -= 13;
  }
  mv(g, 'beat', 0, y, function () { var orb = el(g, 0, y - 6, 6.5, 6.5); add(g, YELLOW, orb); kind(g, 'r'); if (lit) g.lit += el(g, 0, y - 6, 2.5, 2.5);
  add(g, 'ln', P(g, ['M', -6.5, y - 6, 'Q', 0, y - 2.5, 6.5, y - 6]) + pl(g, [0, y - 12.5, 0, y - 19]) + pl(g, [-3, y - 16, 3, y - 16])); });
}));

def('lex', 'law tablets', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var w = [15, 16, 17, 17][T - 1], h = [22, 24, 26, 26][T - 1], steps = T > 2 ? 2 : T > 1 ? 1 : 0, z = steps * 3.5, au = w + 4, av = 6, H = h + w / 2 + 6, c = cor(1.5, 1, au, av), i;
  function post(x, y) { add(g, PALE, pg(g, [x - 1.5, y - z, x + 1.5, y - z, x + 1.5, y - z - H, x - 1.5, y - z - H])); }
  function tablet(x0, y0, col, cut) {
    var a = [0, 0, w, 0, w, h], k, s = '';
    for (k = 1; k <= 6; k++) { var t = Math.PI * k / 6; a.push(w / 2 + w / 2 * Math.cos(t), h + w / 2 * Math.sin(t)); }
    add(g, col, pg(g, a.map(function (v, k) { return k % 2 ? y0 + a[k - 1] * K - v : x0 + v; }))); kind(g, 'w');
    if (!cut) return;
    for (k = 0; k < (T > 1 ? 5 : 4); k++) { var zz = 5 + k * (h - 4) / 4, th = T > 2 ? 0.9 : 0.35; s += pg(g, [x0 + 3, y0 + 3 * K - zz + th, x0 + w - 3, y0 + (w - 3) * K - zz + th, x0 + w - 3, y0 + (w - 3) * K - zz - th, x0 + 3, y0 + 3 * K - zz - th]); }
    mv(g, 'blink', 0, 0, function () { add(g, T > 2 ? YELLOW : 'k', s); }); if (lit && T > 2) g.lit += s;
  }
  for (i = 0; i < steps; i++) { var e = (steps - i - 1) * 3; box(g, 1.5, 1 - i * 3.5, au + e, av + e, 3.5, STONE); top(g, 1.5, 1 - i * 3.5, au + e, av + e, 3.5, STONE); }
  if (T > 3) post(c.Bx, c.By);
  [-w - 1, 1].forEach(function (d) { var x = d, y = d * K + 2 - z; tablet(x + 3.5, y - 3.5 * K, STONE, 0); tablet(x, y, PALE, 1); });
  if (T > 3) { post(c.Lx + 1, c.Ly); post(c.Rx - 1, c.Ry); post(c.Fx, c.Fy); hip(g, 1.5, 1 - z, au, av, H, 8, R, 2); } // the canopy
}));

def('dom', 'great dome', grow([1, 1, 1, 1], function (g, T, R, lit) {
  var r = [16, 17, 17, 16][T - 1], h = [9, 11, 13, 14][T - 1], y = 0, i, wing = function (d) { var x = d * (r + 9), yy = d * (r + 9) * K - 2, b = cab(g, x, yy, 8, 6.5, 10, R, lit, 'h', 6); };
  if (T > 3) wing(-1);
  if (T > 2) { cyl(g, 0, 0, r + 7, r + 7, 2.5, STONE); add(g, STONE, el(g, 0, -2.5, r + 7, (r + 7) * K)); y = -2.5; }
  cyl(g, 0, y, r, r, h, PAPER);
  var d = P(g, ['M', -3.5, y + r * K, 'L', -3.5, y + r * K - 6, 'Q', 0, y + r * K - 11, 3.5, y + r * K - 6, 'L', 3.5, y + r * K, 'z']); add(g, 'k', d); if (lit) g.lit += d;
  if (T > 1 && T < 3) cwin(g, 0, y, r, h - 7, 4, 3, 4, lit);
  if (T > 2) { // the colonnade round it
    for (i = 0; i < 7; i++) { var t = Math.PI * (0.06 + 0.88 * i / 6), x = (r + 5) * Math.cos(t), yy = y + (r + 5) * K * Math.sin(t); if (i !== 3) add(g, PALE, pg(g, [x - 1.4, yy, x + 1.4, yy, x + 1.4, yy - h, x - 1.4, yy - h])); }
    cyl(g, 0, y - h, r + 6, r + 6, 3, PALE); add(g, PALE, el(g, 0, y - h - 3, r + 6, (r + 6) * K)); y -= 3;
  }
  dome(g, 0, y, r - 1, h, R);
  add(g, 'ln', P(g, ['M', -r * 0.45, y - h - 2, 'Q', -r * 0.4, y - h - r * 0.75, 0, y - h - r + 1]) + P(g, ['M', r * 0.45, y - h - 2, 'Q', r * 0.4, y - h - r * 0.75, 0, y - h - r + 1]));
  if (T > 1) { var ty = y - h - r + 2; cyl(g, 0, ty, 3.6, 3.6, 6, PAPER); slit(g, 0, ty + 2.5, lit); dome(g, 0, ty, 4.2, 6, R); ln(g, [0, ty - 10, 0, ty - 15]); mv(g, 'beat', 0, ty - 16, function () { add(g, YELLOW, el(g, 0, ty - 16, 1.8, 1.8)); }); } // the lantern on top
  if (T > 3) wing(1);
}));

def('pot', 'power station', grow([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  function tower(x, y, r, h) { // waisted, as a cooling tower is
    add(g, PALE, P(g, ['M', x - r, y, 'Q', x - r * 0.35, y - h * 0.7, x - r * 0.68, y - h, 'L', x + r * 0.68, y - h, 'Q', x + r * 0.35, y - h * 0.7, x + r, y, 'Q', x, y + r * 1.1, x - r, y, 'z'])); kind(g, 'w');
    add(g, 'sh', P(g, ['M', x + 1, y - h, 'L', x + r * 0.68, y - h, 'Q', x + r * 0.35, y - h * 0.7, x + r, y, 'Q', x + r * 0.6, y + r * 0.5, x + 1, y + r * 0.55, 'z']));
    add(g, RED, P(g, ['M', x - r * 0.6, y - h + 5, 'Q', x, y - h + 8, x + r * 0.6, y - h + 5, 'L', x + r * 0.66, y - h + 2, 'Q', x, y - h + 5, x - r * 0.66, y - h + 2, 'z']));
    add(g, MUTED, el(g, x, y - h, r * 0.68, r * 0.68 * K)); g.q = 2; smoke(g, x - 2, y - h - 5); g.q = 0;
  }
  function pylon(x, y, h) { add(g, 'ln', pl(g, [x - 5, y, x - 1, y - h, x + 1, y - h, x + 5, y]) + pl(g, [x - 4, y - h * 0.2, x + 3, y - h * 0.45, x - 2, y - h * 0.7]) + pl(g, [x + 4, y - h * 0.2, x - 3, y - h * 0.45, x + 2, y - h * 0.7]) + pl(g, [x - 8, y - h * 0.72, x + 8, y - h * 0.72]) + pl(g, [x - 6, y - h * 0.92, x + 6, y - h * 0.92])); }
  function wire(x0, y0, x1, y1) { var d = P(g, ['M', x0, y0, 'Q', (x0 + x1) / 2, (y0 + y1) / 2 + 7, x1, y1, 'Q', (x0 + x1) / 2, (y0 + y1) / 2 + 9, x0, y0, 'z']); add(g, T > 3 ? YELLOW : 'k', d); if (T > 3) g.lit += d; }
  var bx = 9, by = 6, b = [bx, by, 12, 8], c = cor(bx, by, 12, 8), hb = 13;
  if (T > 3) tower(18, -19, 9, 30);
  if (T > 1) tower(4, -15, 10, 34);
  tower(-13, -6, 12, [38, 40, 42, 44][T - 1]);
  box(g, bx, by, 12, 8, hb, BRICK); wl(g, b, 0.17, 3, 3.5, 7, lit); wl(g, b, 0.83, 3, 3.5, 7, lit); wr(g, b, 0.5, 0, 5, 8); top(g, bx, by, 12, 8, hb, MUTED);
  var zp = zapPath(g, c.Lx + 12, c.Ly + 12 * K - 6.5, 0.62); mv(g, 'blink', 0, 0, function () { add(g, YELLOW, zp); }); if (lit) g.lit += zp;
  if (T > 2) { g.q = 2; pylon(-20, 16, 30); wire(-28, 16 - 21.6, c.Lx + 2, c.Ly - hb); if (T > 3) { pylon(27, 13, 26); wire(35, 13 - 18.7, c.Rx - 2, c.Ry - hb); wire(-12, 16 - 21.6, 19, 13 - 18.7); } g.q = 0; }
}));

def('civ', 'city gate', grow([0.9, 0.95, 1, 1], function (g, T, R, lit) {
  var au = 12, av = 5, h = [19, 21, 23, 24][T - 1], th = h + (T > 2 ? 12 : 4), c = cor(0, 0, au, av), tu = au + 5;
  function wall(d) { var u = d * (au + 15), x = u - 2, y = (u + 2) * K; box(g, x, y, 5, 3, 12, PAPER); if (T > 2) teeth(g, x, y, 5, 3, 12, PAPER); else top(g, x, y, 5, 3, 12, PAPER); }
  function tower(d) {
    var x = d * tu - 3, y = (d * tu + 3) * K; cyl(g, x, y, 7, 7, th, PAPER); slit(g, x, y + 7 * K - th * 0.45, lit); if (T > 2) slit(g, x, y + 7 * K - th * 0.75, lit);
    if (T > 1) cyl(g, x, y - th, 8, 8, 4, PAPER); if (T < 3) { add(g, DIRT, el(g, x, y - th - (T > 1 ? 4 : 0), T > 1 ? 8 : 7, (T > 1 ? 8 : 7) * K)); kind(g, 't'); }
    if (T > 2) cone(g, x, y, 8.5, th + 4, 13, R);
    if (T > 3) { g.q = 2; pflag(g, x, y - th - 17, 12, d < 0 ? RED : BLUE); g.q = 0; }
  }
  wall(-1); if (T > 1) wall(1);
  box(g, 0, 0, au, av, h, PAPER); var a = archL(g, c, au - 5.5, au + 5.5, 8); if (lit) g.lit += lq(g, c, au - 2, au + 2, 0, 3); teeth(g, 0, 0, au, av, h, PAPER);
  if (T > 1) { var kx = c.Lx + au, ky = c.Ly + au * K - h + 4.5; g.q = 2; add(g, YELLOW, el(g, kx, ky, 3.8, 4.2)); add(g, PAPER, el(g, kx, ky, 2.6, 3)); mv(g, 'spin', kx, ky, function () { ln(g, [kx, ky - 2.4, kx, ky, kx + 1.8, ky + 1]); }, { a: 720 }); g.q = 0; } // the clock over the arch
  tower(-1); tower(1);
  if (T > 3) { g.q = 2; add(g, RED, lq(g, c, au - 2.2, au + 2.2, h - 19, h - 9.5)); g.q = 0; }
}));

ENV.P.ridgeyew = function (g) { ln(g, [0, 1, 0, -4]); add(g, '#2F7A4A', pg(g, [-5.5, -3, 5.5, -3, 0, -19]) + el(g, 0, -20.5, 2.6, 2.6)); };
ENV.P.ridgeterrace = function (g) { add(g, STONE, pg(g, [-14, 0, 0, -7, 14, 0, 14, 3, 0, 10, -14, 3])); add(g, PALE, pg(g, [-14, 0, 0, -7, 14, 0, 0, 7])); };
env('ridge', { ground: '#A6D99B', speck: '#C3E8B6', shape: '+', arms: ['u-', 'u+'], only: ['v-', 'v+'],
  layers: [[INK, 36], ['#CFCAC3', 32], [YELLOW, 15], [PURPLE, 11]], // grey flags with a royal runner down the middle
  foot: { col: '#CFCAC3', edge: 1, joints: '#9A958E' }, bead: { kind: 'person', n: 3, dur: 34 },
  props: [[-1.0, 0.3, 'pennant'], [1.0, -0.3, 'pennant'], [0.3, -1.05, 'flagb'], [-0.3, 1.05, 'flagb'], [-0.36, -0.34, 'ridgeyew'], [-1.14, -0.34, 'ridgeyew'], [-0.34, 0.36, 'ridgeterrace'], [0.34, -0.36, 'ridgeterrace'], [0.32, 1.12, 'urn']] });

epic(29, 'The Sword in the Stone', 'Whoever is able to draw it is lord of the house, the law and the city', EK.AT_R, function (g, c, dark, id) {
  var STEEL = '#DDE3EA', ROCK = '#9A948C', i, d = '';
  add(g, c(ROCK), pg(g, [-46, 6, -38, -14, -20, -27, 4, -31, 26, -23, 42, -9, 47, 7, 20, 17, -18, 17]));
  add(g, 'sh', pg(g, [4, -31, 26, -23, 42, -9, 47, 7, 20, 17, 9, -6])); ln(g, [-38, -14, -22, -8, -18, 17]); ln(g, [-22, -8, 9, -6]);
  [-37, -28].forEach(function (x, k) { add(g, c(PALE), P(g, ['M', x - 4, 9 + k * 2, 'L', x - 4, -2 + k * 2, 'Q', x, -8 + k * 2, x + 4, -2 + k * 2, 'L', x + 4, 9 + k * 2, 'z'])); ln(g, [x - 2, 1 + k * 2, x + 2, 1 + k * 2]); ln(g, [x - 2, 4.5 + k * 2, x + 2, 4.5 + k * 2]); });
  add(g, c(PAPER), pg(g, [27, -3, 41, -3, 41, -11, 27, -11])); EK.dome(g, c(RED), 8, 9, -11, 34); slit(g, 34, -3.5);
  box(g, 1, 12, 15, 2, 6, c(PAPER)); teeth(g, 1, 12, 15, 2, 6, c(PAPER)); var gate = archL(g, cor(1, 12, 15, 2), 12, 18, 3); EK.light(g, dark, gate);
  add(g, 'k', el(g, 0, -25, 12, 3.5));
  add(g, c(STEEL), pg(g, [-8.5, -24, 8.5, -24, 9.5, -93, -9.5, -93])); add(g, 'sh', pg(g, [0, -24, 8.5, -24, 9.5, -93, 0, -93]));
  for (i = 0; i < 3; i++) d += pg(g, [-6, -40 - i * 17, -3, -40 - i * 17, -3, -48 - i * 17, -6, -48 - i * 17]);
  add(g, 'k', d); EK.light(g, dark, d);
  [-1, 1].forEach(function (s) { // banners fly from the two ends of the guard
    EK.sway(g, dark, id + 'b' + (s + 1), 2.6 + s * 0.3, 6, function (h) { add(h, c(s < 0 ? RED : BLUE), pg(h, [s * 30 - 4.5, -93, s * 30 + 4.5, -93, s * 30 + 4.5, -73, s * 30, -78, s * 30 - 4.5, -73])); });
  });
  add(g, c(YELLOW), pg(g, [-31, -93, 31, -93, 35, -97, 31, -101, -31, -101, -35, -97]));
  add(g, c(PURPLE), pg(g, [-4.5, -101, 4.5, -101, 4, -121, -4, -121])); add(g, 'ln', pl(g, [-4.4, -106, 4.3, -109]) + pl(g, [-4.3, -111, 4.2, -114]) + pl(g, [-4.2, -116, 4.1, -119]));
  EK.folk(g, c, RED, -19, -101, 0.45); EK.folk(g, c, BLUE, 18, -101, 0.45);
  add(g, 'ln', pl(g, [-29, -106, -8, -106]) + pl(g, [8, -106, 29, -106]) + pl(g, [-29, -101, -29, -106]) + pl(g, [-10, -101, -10, -106]) + pl(g, [10, -101, 10, -106]) + pl(g, [29, -101, 29, -106]));
  add(g, c(YELLOW), pg(g, [-9, -121, 9, -121, 11.5, -134, 5.5, -128, 0, -138, -5.5, -128, -11.5, -134]));
  EK.flicker(g, dark, id + 'f', 2.4, 1, function (h) { var o = el(h, 0, -125.5, 4, 3.2); add(h, c(PAPER), o); EK.light(h, dark, o); });
  EK.flicker(g, dark, id + 'z', 1.6, 2, function (h, k) { add(h, c(YELLOW), zapPath(h, k ? 17 : -18, k ? -46 : -66, 0.8)); });
});
