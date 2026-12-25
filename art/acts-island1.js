// The first island's acts, area by area. See art/acts.js for what an act can do.
(function () {
  var P = PROP, man = P.man, put = P.put, ALL = P.all, B = KIT, CAP = '#F28C28', PINK = '#E88FA8', GOLD = '#D9A514';
  function play() { var k = arguments; return function (a) { a.play.apply(null, k); }; }
  var WAVE = [[36, 0, 0, 14], [46, 0, 0, -10], [56, 0, 0, 14], [64, 0, 0, -8]], HOP = [[34, 0, -6], [42, 0, 0], [50, 0, -6], [58, 0, 0]], LOOK = [[38, 0, 0, 0, -1, 1], [58, 0, 0, 0, -1, 1]];
  var steel = '#B9B4AE';

  // ---- 1
  acts('vert', play('spin'), function (a) { // the miller leans out to see how it turns
    a.out(0.5, a.t(7, 7.5, 8.5, 4), a.t(-6, -7, -8, -7), 3, man(PAPER, BLUE), [[36, 0, 0, -20], [48, -1, 0, -24], [60, 0, 0, -20]]);
  }, function (a) { // a sack goes up to the cap on the winch
    var x = a.t(12, 14, 16, 16), y = a.t(9, 10, 11, 9), h = a.mark('spin');
    a.prop(x, h[1] + 4, function (g) { ln(g, [-6, 2, 2, 0]); });
    a.hoist(x, y, y - h[1] - 20, h[1] + 4, 11, P.sack);
  });
  acts('ballein', play('kick', 'shoot'), function (a) { // two of the watch look over the wall
    var y = a.t(-3, -15, -27, -36), w = a.t(12, 12, 14, 16);
    a.pop(-4 - w, y + 1, K, 13, man(RED, steel, P.spear), LOOK);
    a.pop(-4 + w * 0.75, y + 3, -K, 12, man(BLUE, steel), [[40, 0, 0, 12], [60, 0, 0, -8]]);
  }, function (a) { // a fresh bolt is carried in at a run
    a.go(38, a.t(10, 4, 5, 8), -20, a.t(16, 18, 19, 22), ALL(man(BLUE, steel), put(-10, -9, function (g) { B.bolt(g, 0, 0, 20, 2); })), 5, 3);
  });
  acts('grex', play('bob'), function (a) { // the dog brings them in
    a.go(32, 22, -26, 16, P.beast(MUTED, -7, 5, { ears: 4, tail: 9 }), 5, 4);
  }, function (a) { // the shepherd forks out hay
    var d = a.t([0, -5], [5, -1], [8, 1], [10, 2]), hay = function (g) { add(g, YELLOW, el(g, 0, 0, 5, 3.4)); add(g, 'ln', pl(g, [-3, -1, 2, 1]) + pl(g, [-1, 2, 3, -2])); };
    a.out(d[0], d[1], -9, 7, man(TREE, YELLOW, P.fork), [[34, 0, 0, 16], [44, 0, 0, -22], [52, 0, 0, 0]]);
    a.toss(d[0] - 14, d[1] - 4, d[0] - 28, d[1] + 11, 16, hay, { from: 38, to: 72, spin: -200, end: 0 });
  });
  acts('jac', play('fling', 'flung'), function (a) { // the crew juggles the shot
    a.prop(24, 22, man(RED, MUTED)); [0, 1, 2].forEach(function (i) { var f = [[0, 0, 0, 0, 1, 1, 0], [6, 0, 0, 0, 1, 1, 1]], j;
      for (j = 0; j < 5; j++) f.push([n1(8 + j * 17 + i * 5), j % 2 ? 9 : -1, 0, 0, 1, 1, 1, 'ease-out'], [n1(16 + j * 17 + i * 5), 4, -20 - i * 2, 0, 1, 1, 1, 'ease-in']);
      a.k(20, 12, f.concat([[100, 4, -8, 0, 1, 1, 0]]), P.ball(2.6, PAPER)); });
  }, function (a) { // a great stone is rolled up
    var y = a.t(20, 21, 23, 26); a.go(-38, y - 6, 8, y + 2, P.ball(7, steel), 3, 0, { spin: 420 }); a.go(-50, y - 4, -4, y + 4, man(BLUE, YELLOW), 6, 2);
  });
  acts('pend', play('sag'), function (a) { // someone crosses, bouncing
    var h = a.t(16, 20, 30, 40), w = a.t(2, 5, 6, 7), x0 = -22 + w, y0 = -10 - h + w * K, x1 = 22 - w, y1 = 10 - h - w * K, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + 16, i, f = [];
    for (i = 0; i <= 10; i++) { var t = i / 10, u = 1 - t; f.push([t * 100, u * u * x0 + 2 * t * u * cx + t * t * x1 - x0, u * u * y0 + 2 * t * u * cy + t * t * y1 - y0 - (i % 2 ? 3 : 0), i % 2 ? 7 : -7, 1, 1, i % 10 ? 1 : 0]); }
    a.k(x0, y0, f, man(RED, BLUE), { ease: 'linear' });
  }, function (a) { // a fish is pulled up from the stream on a line
    var y = a.t(-4, -4, -8, -14); a.hoist(3, 17, a.t(12, 13, 17, 21), y - 6, 11, function (g) { g.s *= 1.4; add(g, CAP, B.P(g, ['M', 0, -8, 'Q', 4.5, -3, 0, 2, 'Q', -4.5, -3, 0, -8, 'z']) + pg(g, [0, 1, 3.4, 5, -3.4, 5])); add(g, 'k', el(g, 0.6, -5, 0.6, 0.6)); });
  });

  // ---- 2
  acts('capere', play('reel', 'hoist'), function (a) { // the shipwright knocks at the hull till it rocks
    var s = a.t(0.66, 0.84, 1, 1.02), y = a.t(0, 0, 0, -5);
    a.move('boat', [[0, 0, 0, 0], [22, 0, 0, 3], [36, 0, 0, -2.5], [52, 0, 0, 3], [66, 0, 0, -2], [82, 0, 0, 1], [100, 0, 0, 0]]);
    a.prop(-38 * s, 14 * s + y, man(BLUE, YELLOW)); a.wag(-38 * s + 4, 14 * s + y - 7, 70, 3, P.hammer);
  }, function (a) { // a gull tries the end of the jib
    var h = a.mark('reel'); a.k(h[0] - 4, h[1] - 1, [[0, -34, -22, 0, 1, 1, 0], [10, -26, -16, 0, 1, 1, 1], [30, 0, 0, 0, 1, 1], [38, 0, 0, 0, 1, 0.85], [46, 0, 0, 0, 1, 1], [54, 0, 0, 14, 1, 1], [62, 0, 0, 0, 1, 1], [70, 0, 0, 0, 1, 1], [92, 26, -26, -14, 1, 1, 1], [100, 34, -32, -14, 1, 1, 0]], P.bird(PAPER));
  });
  acts('ten', play('swing'), function (a) { // heave on the chain
    var x = a.t(-20, -18, -20, -22), y = a.t(21, 22, 25, 23);
    a.k(x, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [24, -5, 1, -28], [36, 0, 0, 0], [52, -5, 1, -28], [64, 0, 0, 0], [80, -5, 1, -28], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], ALL(man(BLUE, PAPER), function (g) { ln(g, [1, -7, 8, -5]); }));
    a.k(x + 7, y - 5, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [24, -6, 0], [36, 0, 0], [52, -6, 0], [64, 0, 0], [80, -6, 0], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { for (var i = 0; i < 4; i++) add(g, 'ln', el(g, 2 + i * 4, i % 2 ? 0.6 : -0.6, 2.4, 1.6)); });
  }, function (a) { // a crab sidles past the flukes
    a.go(34, a.t(18, 20, 21, 24), -12, a.t(26, 27, 29, 30), function (g) { ln(g, [-6, 1, -4, -2]); ln(g, [6, 1, 4, -2]); ln(g, [-3, 2, -2, 0]); ln(g, [3, 2, 2, 0]); ln(g, [-5, -4, -8, -8]); ln(g, [5, -4, 8, -8]); add(g, RED, el(g, 0, -3, 6, 3.6)); add(g, RED, el(g, -8.5, -9, 2.6, 2.2) + el(g, 8.5, -9, 2.6, 2.2)); add(g, 'k', el(g, -1.8, -4, 0.6, 0.6) + el(g, 1.8, -4, 0.6, 0.6)); }, 7, 1.5);
  });
  acts('manus', play('wheel'), function (a) { // the crate is hauled in and slides back
    a.move('sled', [[0, 0, 0], [16, 3, 1.5], [22, 3, 1.5], [36, 7, 3.6], [42, 7, 3.6], [58, 11, 5.6], [70, 11, 5.6], [100, 0, 0]]);
  }, function (a) { // a sailor dances on the crate
    var x = a.t(-20, -21.5, -25, -27), y = a.t(8.5, -1, -1, -4); a.k(x, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [18, -2, -7, -12], [28, 0, 0, 0, -1, 1], [40, 2, -7, 12], [50, 0, 0, 0, 1, 1], [62, 0, -9, 0, 1, 1.05], [72, 0, 0, 0, -1, 0.92], [82, 0, 0, 0, 1, 1], [94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], ALL(function (g) { ln(g, [-3, -7, -7, -11]); ln(g, [3, -7, 7, -11]); ln(g, [0, -16, 5, -18]); }, man(BLUE, PAPER)));
  });
  acts('emere', play('swing'), function (a) { // the fishmonger flips the catch and catches it
    var x = a.t(14, 24, 22, 20), y = a.t(18, 24, 27, 27); a.prop(x, y, man(PAPER, BLUE));
    [[0, 0], [1, 34]].forEach(function (q) { a.toss(x - 4 + q[0] * 6, y - 10, x + 2 - q[0] * 4, y - 9, 24, P.fish(q[0] ? CAP : BLUE, 0.9), { from: 6 + q[1], to: 48 + q[1], spin: 360 }); });
  }, function (a) { // the cat gets away with one
    var y = a.t(16, 20, 22, 24); a.go(-34, y - 6, 34, y + 6, P.beast(MUTED, 7, 5, { ears: 5, tail: 11, hold: function (g) { add(g, WATER, el(g, 1, 1, 5, 2.4)); add(g, WATER, pg(g, [-3, 1, -7, -2, -7, 4])); } }), 5, 5);
  });
  acts('levgrav', play('swing'), function (a) { // the porter shows what he can lift
    var x = a.t(-22, -20, -24, -26), y = a.t(16, 20, 23, 24); a.prop(x, y, man(RED, 0));
    a.k(x, y - 5, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [24, 0, -3], [30, 0, -3], [44, 0, -15], [54, 0, -14, 4], [62, 0, -15, -4], [72, 0, -15, 0], [84, 0, 0, 0], [94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { ln(g, [-10, 0, 10, 0]); add(g, MUTED, el(g, -11, 0, 3.4, 4.6) + el(g, 11, 0, 3.4, 4.6)); });
  }, function (a) { // a sack drops in one pan
    var q = a.mark('swing'), r = a.t(9, 10, 13, 15), d = a.t(9, 9, 12, 13);
    a.move('swing', [[0, 0, 0, 0], [36, 0, 0, 0], [44, 0, 0, 13], [56, 0, 0, 7], [66, 0, 0, 10], [80, 0, 0, 10], [100, 0, 0, 0]]);
    a.k(q[0] + r, q[1] + d, [[0, 0, -42, 0, 1, 1, 0], [10, 0, -40, 0, 1, 1, 1, 'ease-in'], [36, 0, 0], [44, -1, 3, 0, 1.12, 0.85], [56, 0, 1, 0, 1, 1], [82, 0, 2, 0, 1, 1, 1], [92, 0, 2, 0, 1, 1, 0], [100, 0, 2]], P.sack, { size: a.t(0.7, 0.75, 0.9, 1) });
  });

  // ---- 3
  acts('loqui', play('pulse', 'beat'), function (a) { // up the mast to see to the light
    var m = a.mark('beat'), y0 = a.t(-13, -15, -17, -23), dy = m[1] - y0 + 16, i, f = [[0, 0, 0, 0, 1, 1, 0], [6, 0, 0, 0, 1, 1, 1]];
    for (i = 1; i <= 6; i++) f.push([6 + i * 8, 0, dy * i / 6, i % 2 ? 8 : -8]); f.push([66, 0, dy, 0], [90, 0, 0, 0, 1, 1, 1, 'ease-in'], [100, 0, 0, 0, 1, 1, 0]);
    a.k(m[0], y0, f, man(CAP, YELLOW));
  }, function (a) { // the news, live from the step
    var d = a.door(); a.out(d[0], d[1] + 1, -10, 7, ALL(man(RED, 0, function (g) { ln(g, [0, 2, 0, -3]); disc(g, -4.5); }), function (g) { ln(g, [-3.4, -13, -3, -16.5, 3, -16.5, 3.4, -13]); add(g, 'k', el(g, -3.6, -12.4, 1.3, 1.8) + el(g, 3.6, -12.4, 1.3, 1.8)); }), [[34, 0, 0, 8], [42, 0, -1, -6], [50, 0, 0, 8], [58, 0, -1, -6], [66, 0, 0, 0]]);
    function disc(g, y) { add(g, 'k', el(g, 0, y, 2, 2.2)); }
  });
  acts('voc', play('beat'), function (a) { // the bugler answers from the door
    var d = a.door(a.t(0, 0, 0, 1)); a.out(d[0], d[1] + 1, -4, 8, ALL(man(BLUE, RED), function (g) { ln(g, [2, -8, 5, -12]); add(g, YELLOW, pg(g, [3, -12.6, 11, -16.5, 13, -10.5, 3, -11.4])); }), [[36, 0, 0, -20, 1, 1.05], [46, 0, 0, -8], [54, 0, 0, -24, 1, 1.05], [68, 0, 0, -20]]);
  }, function (a) { // someone sweeps out a horn
    var m = a.mark('beat'), r = a.T === 1, sd = r ? 1 : -1, x = m[0] + sd * a.t(14, 18, 22, 24), y = m[1];
    a.k(x, y, [[0, sd * 8, 0, 0, 1, 1, 0], [10, sd * 5, 0, 0, 1, 1, 1], [24, -sd * 3, 0, 5], [38, sd * 4, 0, -5], [52, -sd * 3, 0, 5], [66, sd * 4, 0, -5], [80, -sd * 3, 0, 5], [92, sd * 5, 0, 0, 1, 1, 1], [100, sd * 8, 0, 0, 1, 1, 0]], function (g) { ln(g, [0, 0, sd * 22, 5]); add(g, YELLOW, pg(g, [-sd * 4, -5, sd * 2, -3, sd * 2, 3, -sd * 4, 5])); ln(g, [-sd * 4, -2, sd, -1]); ln(g, [-sd * 4, 2, sd, 1]); });
  });
  acts('dic', play('unroll'), function (a) { // hear ye: the crier and his bell
    var m = a.mark('bob');
    a.move('bob', [[0, 0, 0, 0], [15, 0, -2, 0], [30, 0, 0, 0], [45, 0, -2, 0], [60, 0, 0, 0], [75, 0, -2, 0], [100, 0, 0, 0]]);
    a.wag(m[0] - 5, m[1] + a.t(-4, -7, -8, -9), -38, 5, function (g) { ln(g, [0, 0, 0, -4]); add(g, YELLOW, B.P(g, ['M', -5, -4, 'Q', -4, -11, 0, -11, 'Q', 4, -11, 5, -4, 'z'])); add(g, 'k', el(g, 0, -3, 1.2, 1.2)); });
  }, function (a) { // the messenger is off with it
    var y = a.t(18, 16, 18, 20); a.go(a.t(-20, -8, -8, -10), a.t(16, 9, 11, 9), 40, y + 2, ALL(man(BLUE, RED), function (g) { add(g, PAPER, pg(g, [-8, -9, 6, -12, 7, -9, -7, -6])); add(g, RED, pg(g, [-2, -10.4, 0.6, -11, 1.2, -7.8, -1.4, -7.2])); }), 5, 4);
  });
  acts('rog', play('beat'), function (a) { // someone comes out to think it over
    var d = a.door(a.t(0, 0, 0, 1)); a.out(d[0], d[1] + 1, -6, 9, ALL(man(TREE, 0), function (g) { ln(g, [2.5, -7, 5.5, -9, 2.6, -11]); }), [[38, 0, 0, 14], [50, 0, 0, 14], [58, 0, 0, -10], [68, 0, 0, -10]]);
  }, function (a) { // the owl who knows
    var x = a.t(11, 13, 15, 15), y = a.t(-14, -26, -36, -46);
    a.k(x, y, [[0, 0, 6, 0, 1, 0.2, 0], [10, 0, 4, 0, 1, 0.5, 1], [22, 0, 0, 0, 1, 1.08], [30, 0, 0, 0, 1, 1], [38, 0, 0, 0, -1, 1], [52, 0, 0, 0, -1, 1], [60, 0, 0, 0, 1, 1], [66, 0, 0, 0, 1, 0.8], [72, 0, 0, 0, 1, 1.05], [86, 0, 0, 0, 1, 1, 1], [100, 0, 6, 0, 1, 0.2, 0]], function (g) { B.owl(g, 0, 0, 0.7); });
  });
  acts('phone', play('swing'), function (a) { // the ringer hangs on the rope
    var x = a.t(-3, -3, -3, -3), y = a.t(13, 14, 16, 12), h = a.t(17, 24, 32, 42);
    a.k(x, y - h, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [24, 0, 6], [38, 0, 0], [54, 0, 6], [68, 0, 0], [82, 0, 6], [94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { ln(g, [4, 0, 4, h - 9]); add(g, RED, el(g, 4, h - 13, 1.8, 3)); });
    a.k(x, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [24, 0, 0, 0, 1.1, 0.8], [38, 0, -5, 0, 1, 1.05], [54, 0, 0, 0, 1.1, 0.8], [68, 0, -5, 0, 1, 1.05], [82, 0, 0, 0, 1.1, 0.8], [94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], ALL(man(BLUE, 0), function (g) { ln(g, [2, -7, 4, -12]); }));
  }, function (a) { // and one goes up with a mallet
    var y = a.t(-11, -20, -29, -42); a.k(a.t(-9, -11, -12, -13), y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], man(YELLOW, RED), { size: 0.8 });
    a.wag(a.t(-7, -9, -10, -11), y - 6, 62, 3, P.hammer, { size: 0.8 }); a.move('swing', [[0, 0, 0, 0], [22, 0, 0, 0], [30, 0, 0, 7], [40, 0, 0, -3], [50, 0, 0, 0], [58, 0, 0, 7], [70, 0, 0, -3], [84, 0, 0, 5], [100, 0, 0, 0]]);
  });

  // ---- 4
  acts('flu', play('wheel', 'beat'), function (a) { // a duck rides the tail race
    var y = a.t(15, 17, 19, 16), x = a.t(4, 8, 10, 12); a.k(x - 8, y - 4, [[0, 0, 0, 0, 1, 1, 0], [8, 1, 0, 0, 1, 1, 1], [22, 6, 5, 8], [36, 11, 5, -8], [50, 16, 9, 8], [58, 16, 9, 34], [68, 16, 9, 34], [76, 16, 9, 0], [92, 22, 12, 0, 1, 1, 1], [100, 24, 13, 0, 1, 1, 0]], P.duck(YELLOW), { size: 0.8 });
  }, function (a) { // flour comes out by the barrow
    var d = a.door(); a.go(d[0], d[1] + 4, d[0] - 26, d[1] + 12, ALL(function (g) { ln(g, [-2, -7, -9, -7, -18, -3]); add(g, DIRT, pg(g, [-22, -11, -9, -11, -11, -4, -19, -4])); add(g, MUTED, el(g, -19, -2, 2.4, 2.4)); B.at(g, -15.5, -10, 0.9, P.sack); }, man(PAPER, PAPER)), 5, 1.5);
  });
  acts('plen', play('ripple', 'gush'), function (a) { // a frog tries the rim
    var c = a.t([-10, -3], [-10, -5], [-10, -7], [-10, -12]), r = a.t(8, 11, 13, 14);
    a.k(c[0] + 2, c[1] + 1, [[0, 0, 4, 0, 1, 0.2, 0], [8, 0, 1, 0, 1, 0.8, 1, 'ease-out'], [22, r / 2, -13, 20, 0.9, 1.15, 1, 'ease-in'], [34, r, 3, 0, 1.15, 0.8], [42, r, 3, 0, 1, 1], [50, r, 3, 0, 1.12, 0.92], [58, r, 3, 0, 1, 1, 1, 'ease-out'], [74, r / 2, -13, -20, -0.9, 1.15, 1, 'ease-in'], [90, 0, 1, 0, -1, 0.8, 1], [100, 0, 4, 0, -1, 0.2, 0]], function (g) { add(g, TREE, el(g, -3.5, -1.5, 3, 2) + el(g, 3.5, -1.5, 3, 2)); add(g, TREE, el(g, 0, -4, 5, 3.8)); add(g, TREE, el(g, -2.6, -8, 1.8, 1.8) + el(g, 2.6, -8, 1.8, 1.8)); add(g, 'k', el(g, -2.6, -8, 0.7, 0.7) + el(g, 2.6, -8, 0.7, 0.7)); ln(g, [-2, -4, 2, -4]); });
  }, function (a) { // water is carried off on a yoke
    a.go(-34, a.t(12, 14, 17, 18), 28, a.t(20, 21, 23, 24), ALL(man(BLUE, YELLOW), function (g) { ln(g, [-11, -4, -11, -10, 11, -10, 11, -4]); [-11, 11].forEach(function (x) { add(g, DIRT, pg(g, [x - 3.4, -4, x + 3.4, -4, x + 2.4, 1, x - 2.4, 1])); add(g, WATER, el(g, x, -4, 3.4, 1.3)); }); }), 6, 2);
  });
  acts('cad', play('flow', 'bob'), function (a) { // a salmon goes up it
    var top = a.t([-14, -14], [-14, -24], [-12, -32], [-10, -44]), n = a.T, i; // a leap to each step
    for (i = 0; i <= n; i++) { var p = i / (n + 1), q = (i + 1) / (n + 1), f = 100 / (n + 1), x0 = -6 + (top[0] + 6) * p, y0 = 12 + (top[1] - 12) * p, x1 = -6 + (top[0] + 6) * q, y1 = 12 + (top[1] - 12) * q; a.k(x0, y0, [[0, 0, 0, 50, 1, 1, 0], [n1(i * f), 0, 0, 50, 1, 1, 0], [n1(i * f + 2), 0, 0, 50, 1, 1, 1, 'ease-out'], [n1(i * f + f * 0.55), (x1 - x0) * 0.6, y1 - y0 - 12, 10, 1, 1, 1, 'ease-in'], [n1(i * f + f - 2), x1 - x0, y1 - y0, -40, 1, 1, 1], [Math.min(100, n1(i * f + f)), x1 - x0, y1 - y0, -40, 1, 1, 0]].concat(i < n ? [[100, x1 - x0, y1 - y0, -40, 1, 1, 0]] : []), P.fish('#F08A6A', 1.2)); }
  }, function (a) { // and a barrel comes down it, with someone in
    var top = a.t([0, -9], [-2, -21], [-2, -30], [-2, -43]), n = a.T + 1, f = [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, -8, 1, 1, 1]], i, dx = -9 - top[0], dy = 17 - top[1];
    for (i = 1; i <= n; i++) f.push([n1(8 + 76 * (i - 0.4) / n), dx * i / n, dy * (i - 1) / n - 3, i % 2 ? 14 : -14, 1, 1, 1, 'ease-in'], [n1(8 + 76 * i / n), dx * i / n, dy * i / n, 0]);
    a.k(top[0], top[1], f.concat([[92, dx - 3, dy, 0, 1, 1, 1], [100, dx - 6, dy, 0, 1, 1, 0]]), ALL(put(0, -4, man(RED, 0)), function (g) { ln(g, [-3, -11, -7, -17]); ln(g, [3, -11, 7, -17]); add(g, DIRT, B.P(g, ['M', -5, -9, 'Q', -7, -4, -5, 1, 'L', 5, 1, 'Q', 7, -4, 5, -9, 'z'])); add(g, 'ln', pl(g, [-6, -6, 6, -6]) + pl(g, [-6, -2, 6, -2])); }));
  });
  acts('lav', play('swing', 'puff'), function (a) { // the wash is dunked and wrung
    var t = a.t([-14, 6], [16, 8], [18, 13], [22, 9]); a.prop(t[0] + 13, t[1] + 9, man(RED, PAPER));
    a.k(t[0], t[1] - 5, [[0, 0, -10, 0, 1, 1, 0], [8, 0, -10, 0, 1, 1, 1], [20, 0, 3, 0, 1.1, 0.5], [32, 0, -13, 0, 1, 1.05], [44, 0, 3, 0, 1.1, 0.5], [56, 0, -13, 0, 1, 1.05], [64, 0, -14, 10, 0.6, 1.2], [72, 0, -14, -10, 0.6, 1.2], [80, 0, -14, 10, 0.6, 1.2], [90, 0, -12, 0, 1, 1, 1], [100, 0, -12, 0, 1, 1, 0]], function (g) { add(g, BLUE, pg(g, [-6, -4, -3, -6, 3, -6, 6, -4, 5, -1, 3, -2, 3, 5, -3, 5, -3, -2, -5, -1])); });
  }, function (a) { // the pup takes a sock
    var y = a.t(18, 20, 24, 24); a.go(a.t(20, 34, 38, 40), y - 8, -34, y + 2, ALL(P.beast(YELLOW, -7, 5, { tail: 9 }), function (g) { add(g, YELLOW, el(g, -9.5, -8, 2, 1.6)); add(g, RED, pg(g, [-11, -8, -7.6, -8, -8, -1, -13.5, -1, -13.5, -3.4, -11, -4])); }), 6, 4);
  });
  acts('curr', play('drift', 'wave'), function (a) { // a sculler sprints by
    var x0 = -40, y0 = a.t(0, 0, 0, -3), i, f = []; for (i = 0; i <= 8; i++) f.push([i * 12.5, 38 * i / 8, 21 * i / 8, i % 2 ? 9 : -5, 1, 1, i % 8 ? 1 : 0]);
    a.go(x0, y0, x0 + 38, y0 + 21, function (g) { add(g, RED, pg(g, [-12, -7, 13, 7, 6, 7, -10, -2])); B.at(g, 1, 2, 0.8, man(PAPER, BLUE)); }, 4, 0);
    a.k(x0, y0 - 4, f, function (g) { ln(g, [-9, 9, 11, -7]); add(g, YELLOW, el(g, -10, 10, 2.4, 1.6) + el(g, 12, -8, 2.4, 1.6)); }, { ease: 'linear' });
  }, function (a) { // the life ring is thrown and hauled back
    var x = a.t(10, 16, 18, 20), y = a.t(-7, -8, -9, -14), dx = a.t(-24, -28, -30, -32), dy = a.t(26, 28, 31, 34);
    a.prop(x - 2, y + 24, man(YELLOW, RED));
    a.k(x - 4, y + 14, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1, 'ease-out'], [24, dx * 0.5, -20, 180, 1, 1, 1, 'ease-in'], [42, dx, dy - 22, 330, 1, 0.7], [52, dx, dy - 21, 330, 1, 0.7], [60, dx, dy - 22, 340, 1, 0.7], [90, 0, 0, 360, 1, 1, 1], [100, 0, 0, 360, 1, 1, 0]], function (g) { add(g, RED, el(g, 0, 0, 5.4, 5.4)); add(g, PAPER, pg(g, [-1.5, -5.2, 1.5, -5.2, 1, -2.4, -1, -2.4]) + pg(g, [-1.5, 5.2, 1.5, 5.2, 1, 2.4, -1, 2.4])); add(g, WATER, el(g, 0, 0, 2.4, 2.4)); });
  });

  // ---- 5
  acts('fac', function (a) { a.play('strike', 'spray'); if (a.T === 1) { a.prop(24, 15, man(RED, MUTED)); a.wag(19, 6, -60, 3, P.hammer); } }, function (a) { // the bellows make the fire roar
    var f = a.t([-5, 8], [-16, 0], [-19, -1], [-20, -4]), x = f[0] - 15, y = f[1] + 9; a.play('flick', 'puff');
    a.k(f[0], f[1], [[0, 0, 0, 0, 0.5, 0.2, 0], [12, 0, 0, 0, 0.8, 0.5, 1], [26, 0, 0, -4, 1.1, 1.35], [40, 0, 0, 3, 0.8, 0.7], [54, 0, 0, 4, 1.1, 1.45], [68, 0, 0, -3, 0.8, 0.7], [80, 0, 0, 2, 1, 1.3], [92, 0, 0, 0, 0.6, 0.4, 1], [100, 0, 0, 0, 0.5, 0.2, 0]], function (g) { B.flame(g, 0, 0, 0.9); });
    a.k(x, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [26, 0, 0, 0, 1, 0.5], [40, 0, 0, 0, 1, 1], [54, 0, 0, 0, 1, 0.5], [68, 0, 0, 0, 1, 1], [80, 0, 0, 0, 1, 0.5], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, DIRT, pg(g, [-7, 0, 5, 0, 9, -3, -7, -11])); ln(g, [-7, -3.5, 6, -1.5]); ln(g, [-7, -7, 7, -2.4]); });
  }, function (a) { // a horse comes in to be shod
    a.k(a.t(-22, -14, -16, -18), a.t(24, 22, 25, 26), [[0, -16, -5, 0, 1, 1, 0], [10, -11, -4, 0, 1, 1, 1], [20, -6, -5, -3], [30, 0, 0, 0], [40, 0, -1, -9], [50, 0, 0, 0], [60, 0, -1, -9], [70, 0, 0, 0], [86, -8, -3, 0, 1, 1, 1], [100, -16, -5, 0, 1, 1, 0]], P.beast('#9B6A43', 9, 8, { neck: 1, ears: 5, nose: 1, tail: -3 }), { pin: [-6, 0] });
  });
  acts('torq', play('flow', 'spin'), function (a) { // the ropemaker walks the strand down
    var x0 = a.t(-14, -18, -24, -26), y0 = a.t(8, 5, 6, 6), dx = a.t(20, 30, 38, 42), dy = a.t(11, 16, 20, 21); a.go(x0, y0, x0 + dx, y0 + dy, ALL(man(TREE, YELLOW), function (g) { ln(g, [2, -7, 7, -10]); ln(g, [2, -5, 6, -6]); add(g, YELLOW, el(g, -5, -6, 3, 4)); add(g, 'ln', el(g, -5, -6, 1.2, 2)); }), 6, 2);
  }, function (a) { // the 'prentice tries it as a skipping rope
    var x = a.t(-20, -24, -28, -28), y = a.t(22, 22, 25, 25), i, f = [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1]], r = [[0, 0, 0, 0, 1, -1, 0], [8, 0, 0, 0, 1, -1, 1]];
    for (i = 0; i < 4; i++) { f.push([18 + i * 19, 0, -7], [27 + i * 19, 0, 0]); r.push([18 + i * 19, 0, 0, 0, 1, 1], [27 + i * 19, 0, 0, 0, 1, -1]); }
    a.k(x, y, f.concat([[94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]]), man(BLUE, 0)); a.k(x, y - 9, r.concat([[94, 0, 0, 0, 1, -1, 1], [100, 0, 0, 0, 1, -1, 0]]), function (g) { add(g, 'ln', B.P(g, ['M', -5, 0, 'Q', -13, 5, -6, 10, 'Q', 0, 13, 6, 10, 'Q', 13, 5, 5, 0])); });
  });
  acts('pung', play('drive'), function (a) { // a sledge at the big one
    var x = a.t(13, 14, 17, 18), by = a.t(20, 20, 22, 22); a.prop(x + 14, by, man(CAP, BLUE)); a.k(x + 12, by - 8, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1, 'ease-in'], [22, 0, 0, -44], [40, 0, 0, 24, 1, 1, 1, 'ease-in'], [52, 0, 0, -44], [70, 0, 0, 24, 1, 1, 1, 'ease-in'], [82, 0, 0, -44], [94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { ln(g, [0, 0, 0, -17]); add(g, MUTED, pg(g, [-5, -21, 5, -21, 5, -15, -5, -15])); });
  }, function (a) { // the magnet comes for a load
    var x = a.t(-12, -20, -22, -24), y = a.t(18, 20, 22, 22), h = a.t(24, 26, 30, 32);
    [[-3, 0], [3, 1], [0, 2]].forEach(function (q) { a.k(x + q[0], y, [[0, 0, 0, 80, 1, 1, 0], [8, 0, 0, 80, 1, 1, 1], [32, 0, 0, 80], [40, 0, -7, 0], [70, 0, 4 - h, q[0] * 2], [90, 0, 4 - h, 0, 1, 1, 1], [100, 0, 4 - h, 0, 1, 1, 0]], function (g) { add(g, PAPER, pg(g, [-1.2, -6, 1.2, -6, 0, 3])); add(g, MUTED, el(g, 0, -6.5, 2.6, 1.3)); }); });
    a.k(x, y - 10, [[0, 0, -h, 0, 1, 1, 0], [10, 0, 6 - h, 0, 1, 1, 1], [32, 0, 0], [40, 0, 0], [70, 0, 6 - h], [90, 0, 6 - h, 0, 1, 1, 1], [100, 0, -h, 0, 1, 1, 0]], function (g) { ln(g, [0, -10, 0, -22]); add(g, RED, B.P(g, ['M', -7, 1, 'L', -7, -4, 'Q', -7, -11, 0, -11, 'Q', 7, -11, 7, -4, 'L', 7, 1, 'L', 3, 1, 'L', 3, -4, 'Q', 3, -7, 0, -7, 'Q', -3, -7, -3, -4, 'L', -3, 1, 'z'])); add(g, PAPER, pg(g, [-7, -2, -3, -2, -3, 1, -7, 1]) + pg(g, [3, -2, 7, -2, 7, 1, 3, 1])); });
  });
  acts('acer', play('spray', 'wheel'), function (a) { // an apple finds out how sharp it is
    var x = a.t(-14, -22, -18, 24), y = a.t(18, 20, 28, 24); a.prop(x, y, man(BLUE, RED));
    a.k(x + 4, y - 7, [[0, 0, 0, -30, 1, 1, 0], [8, 0, 0, -30, 1, 1, 1], [34, 0, 0, -50, 1, 1, 1, 'ease-in'], [44, 0, 0, 100], [70, 0, 0, 90], [92, 0, 0, -30, 1, 1, 1], [100, 0, 0, -30, 1, 1, 0]], function (g) { ln(g, [-2, -2, 2, -2]); add(g, steel, pg(g, [-1.2, -2, 1.2, -2, 1.2, -15, 0, -18, -1.2, -15])); });
    a.k(x + 14, y - 14, [[0, 8, -26, 0, 1, 1, 0], [10, 6, -24, 0, 1, 1, 1, 'ease-in'], [38, 0, 0, 90], [39, 0, 0, 90, 1, 1, 0], [100, 0, 0, 90]], function (g) { add(g, RED, el(g, 0, 0, 3.6, 3.6)); ln(g, [0, -3.5, 1.5, -6]); });
    [-1, 1].forEach(function (d) { a.k(x + 14, y - 14, [[0, 0, 0, 0, 1, 1, 0], [38, 0, 0, 0, 1, 1, 0], [39, 0, 0, 0, 1, 1, 1, 'ease-in'], [64, d * 7, 15, d * 110], [90, d * 7, 15, d * 110, 1, 1, 1], [100, d * 7, 15, d * 110, 1, 1, 0]], function (g) { add(g, RED, B.P(g, ['M', 0, -3.6, 'Q', d * 5, -3.6, d * 5, 0, 'Q', d * 5, 3.6, 0, 3.6, 'z'])); add(g, PAPER, el(g, 0, 0, 1.2, 3.4)); }); });
  }, function (a) { // the stone is wetted down
    var m = a.mark('wheel'), r = a.t(9, 8, 10, 11), x = m[0] - a.t(3, 4, 5, 6), y = m[1] - a.t(14, 5, 7, 7); // under the roof once there is one
    a.k(x - 6, y, [[0, 0, -4, 0, 1, 1, 0], [10, 0, 0, 0, 1, 1, 1], [28, 0, 0, 62], [70, 0, 0, 66], [86, 0, 0, 0, 1, 1, 1], [100, 0, -4, 0, 1, 1, 0]], function (g) { add(g, DIRT, pg(g, [-5, -5, 5, -5, 3.6, 4, -3.6, 4])); add(g, WATER, el(g, 0, -5, 5, 1.6)); }, { pin: [4, 0] });
    a.k(x + 1, y + 1, [[0, 0, 0, 0, 1, 0, 0], [26, 0, 0, 0, 1, 0, 1], [40, 0, 0, 0, 1, 1], [52, 0, 0, 0, 1.3, 1], [64, 0, 0, 0, 1, 1], [76, 0, 0, 0, 0.5, 1, 1], [84, 0, 0, 0, 0.2, 1, 0], [100, 0, 0]], function (g) { add(g, WATER, B.P(g, ['M', -2, 0, 'Q', 2, 0, 2, 4, 'L', 5, 2 * r, 'L', -4, 2 * r, 'L', -2, 5, 'z'])); });
  });
  acts('morph', play('pour', 'gush', 'beat'), function (a) { // a bell is lifted out of the sand
    var x = a.t(-14, -14, -18, -20), y = a.t(16, 20, 22, 22);
    a.prop(x, y, function (g) { add(g, DIRT, el(g, 0, 0, 9, 4)); add(g, 'k', el(g, 0, -0.5, 6, 2.2)); });
    a.hoist(x, y, 15, y - 40, 11, function (g) { add(g, YELLOW, B.P(g, ['M', -6, 0, 'Q', -4.5, -9, 0, -10, 'Q', 4.5, -9, 6, 0, 'z'])); add(g, 'ln', el(g, 0, -11, 1.4, 1.4) + pl(g, [-5, -3, 5, -3])); });
  }, function (a) { // the founder works the bellows
    var x = a.t(-26, -26, -30, -30), y = a.t(14, 8, 12, 6); a.play('puff');
    a.k(x, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [22, 0, 0, 22], [38, 0, 0, -8], [54, 0, 0, 22], [70, 0, 0, -8], [84, 0, 0, 22], [94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], man(BLUE, CAP));
    a.k(x + 7, y + 1, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [22, 0, 0, 0, 1.15, 0.5], [38, 0, 0, 0, 1, 1.15], [54, 0, 0, 0, 1.15, 0.5], [70, 0, 0, 0, 1, 1.15], [84, 0, 0, 0, 1.15, 0.5], [94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, RED, pg(g, [-4, 0, 4, 0, 5, -3, 3, -6, 5, -9, 3, -12, -3, -12, -5, -9, -3, -6, -5, -3])); ln(g, [-5, -3, 5, -3]); ln(g, [-3, -6, 3, -6]); ln(g, [-5, -9, 5, -9]); ln(g, [4, -1.5, 11, -1.5]); });
  });

  // ---- the epics of 1 to 5
  acts('e0', function (a) { a.speed(2.5, ''); }, function (a) { // one rider lets go, and has brought a parasol
    a.k(50, -50, [[0, 0, 0, 0, 1, 1, 0], [6, 0, 0, 0, 1, 1, 1, 'ease-out'], [26, 12, -22, 10, 1, 1, 1, 'ease-in-out'], [44, 14, 0, -10], [62, 8, 20, 10], [80, 13, 42, -8], [92, 12, 54, 0, 1, 1, 1], [100, 12, 54, 0, 1, 1, 0]], function (g) { add(g, PAPER, el(g, 0, 0, 5, 3.6)); add(g, 'k', el(g, 4.5, -2, 2, 2)); ln(g, [0, -3, 0, -18]); add(g, RED, B.P(g, ['M', -11, -17, 'Q', -9, -27, 0, -27, 'Q', 9, -27, 11, -17, 'Q', 5.5, -20, 0, -17, 'Q', -5.5, -20, -11, -17, 'z'])); });
  }, function (a) { // the keeper throws the lever over
    a.prop(-30, 6, man(BLUE, RED), { size: 1.2 }); a.prop(-19, 8, function (g) { add(g, MUTED, pg(g, [-4, 0, 4, 0, 3, -4, -3, -4])); });
    a.k(-19, 5, [[0, 0, 0, -30, 1, 1, 0], [8, 0, 0, -30, 1, 1, 1], [28, 0, 0, 34], [42, 0, 0, 34], [60, 0, 0, -34], [74, 0, 0, -34], [92, 0, 0, -30, 1, 1, 1], [100, 0, 0, -30, 1, 1, 0]], function (g) { ln(g, [0, 0, 0, -16]); add(g, YELLOW, el(g, 0, -17, 2.4, 2.4)); });
  });
  acts('e1', function (a) { a.speed(3, 'b'); }, function (a) { // the ropewalker takes the beam
    a.k(-44, -117, [[0, 0, 0, 0, 1, 1, 0], [8, 6, 0, 8, 1, 1, 1], [22, 18, 0, -8], [36, 32, 0, 9], [50, 44, -7, 0], [60, 52, 0, -9], [74, 66, 0, 9], [88, 80, 0, -6, 1, 1, 1], [100, 88, 0, 0, 1, 1, 0]], ALL(man(RED, 0), function (g) { ln(g, [-14, -6, 14, -8]); }), { ease: 'linear' });
  }, function (a) { // a barrel is rolled out to be weighed
    a.go(-6, 2, -38, 20, P.barrel, 4, 0, { spin: -400, size: 1.1 }); a.go(4, 0, -28, 18, man(BLUE, YELLOW), 5, 2);
  });
  acts('e2', function (a) { // a great shout
    a.speed(3, 's'); [0, 1, 2].forEach(function (i) { a.k(-22, -138, [[0, 0, 0, 0, 0.5, 0.5, 0], [8 + i * 18, 0, 0, 0, 0.5, 0.5, 0], [16 + i * 18, 0, -3, 0, 0.7, 0.7, 1], [50 + i * 18, 0, -16, 0, 1.5, 1.5, 0], [100, 0, -16]], function (g) { add(g, 'lb', B.P(g, ['M', -22, -6, 'Q', 0, -24, 22, -6])); }); });
  }, function (a) { // the windows light, floor by floor
    var b = [0, -8, 10, 10], w = function (z, r) { return function (g) { var c = cor(b[0], b[1], b[2], b[3]), x = r ? c.Fx + 7.5 : c.Lx + 7.5, y = r ? c.Fy - 7.5 * K - z : c.Ly + 7.5 * K - z, k = r ? -K : K; add(g, YELLOW, pg(g, [x, y, x + 5, y + 5 * k, x + 5, y + 5 * k - 9, x, y - 9])); }; };
    [0, 1, 2].forEach(function (i) { [0, 1].forEach(function (r) { var t = 6 + i * 20 + r * 10; a.k(0, 0, [[0, 0, 0, 0, 1, 1, 0], [t, 0, 0, 0, 1, 1, 0], [t + 3, 0, 0, 0, 1, 1, 1], [84, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], w(14 + i * 24, r)); }); });
  }, function (a) { // the singer takes the step
    a.k(-20, 10, [[0, 8, -6, 0, 1, 1, 0], [10, 4, -3, 0, 1, 1, 1], [24, 0, 0, 0], [36, 0, 0, -12, 1, 1.1], [50, 0, 0, -12, 1, 1.12], [60, 0, 0, 0, 1, 1], [74, 0, 0, 40], [84, 0, 0, 0], [92, 4, -3, 0, 1, 1, 1], [100, 8, -6, 0, 1, 1, 0]], function (g) { ln(g, [-3, -10, -9, -15]); ln(g, [3, -10, 9, -15]); add(g, RED, B.P(g, ['M', -7, 0, 'Q', -3, -6, -3, -12, 'L', 3, -12, 'Q', 3, -6, 7, 0, 'z'])); add(g, PAPER, el(g, 0, -15, 3.4, 3.4)); add(g, YELLOW, el(g, 0, -18.4, 3, 1.8)); add(g, 'k', el(g, 0.4, -14, 1, 1.2)); }, { size: 1.15 });
  });
  acts('e3', function (a) { // the jet goes up
    a.k(0, -87, [[0, 0, 0, 0, 1, 0, 0], [8, 0, 0, 0, 1, 0.3, 1], [24, 0, 0, 0, 1, 1.1], [34, 0, 0, 0, 1.15, 0.8], [48, 0, 0, 0, 1, 1.25], [60, 0, 0, 0, 1.15, 0.85], [72, 0, 0, 0, 1, 1.15], [92, 0, 0, 0, 1, 0.3, 1], [100, 0, 0, 0, 1, 0, 0]], function (g) { add(g, '#E8F7FF', B.P(g, ['M', -3, 0, 'Q', -3, -42, -13, -40, 'Q', -9, -56, 0, -56, 'Q', 9, -56, 13, -40, 'Q', 3, -42, 3, 0, 'z'])); });
  }, function (a) { // a toy boat goes about
    var f = [], i; for (i = 0; i <= 10; i++) { var t = Math.PI * (0.92 - 0.84 * i / 10); f.push([i * 10, 24 * Math.cos(t), 24 * K * Math.sin(t), i % 2 ? 7 : -7, 1, 1, i % 10 ? 1 : 0]); }
    a.k(0, -7, f, function (g) { B.at(g, 0, 0, 0.75, function (h) { boat(h, RED); }); }, { ease: 'linear' });
  }, function (a) { // someone with an umbrella walks the rim
    var f = [], i; for (i = 0; i <= 12; i++) { var t = Math.PI * (0.06 + 0.88 * i / 12); f.push([n1(i * 100 / 12), 30 * Math.cos(t), 30 * K * Math.sin(t) - (i % 2 ? 2 : 0), i % 2 ? 5 : -5, 1, 1, i % 12 ? 1 : 0]); }
    a.k(0, -6, f, ALL(man(BLUE, 0), function (g) { ln(g, [3, -7, 3, -22]); add(g, RED, B.P(g, ['M', -7, -20, 'Q', -5, -29, 3, -29, 'Q', 11, -29, 13, -20, 'z'])); }), { ease: 'linear' });
  });
  acts('e4', function (a) { a.speed(3, 'g'); }, function (a) { // the whistle is pulled
    a.prop(-14, -52, ALL(function (g) { ln(g, [0, 0, 0, -6]); add(g, YELLOW, pg(g, [-2.4, -6, 2.4, -6, 2.4, -14, -2.4, -14])); }));
    [0, 1, 2].forEach(function (i) { var t = 14 + i * 24; a.k(-14, -68, [[0, 0, 0, 0, 0.3, 0.3, 0], [t, 0, 0, 0, 0.3, 0.3, 0], [t + 5, -4, -4, 0, 0.8, 0.8, 1], [t + 26, -18, -20, 0, 1.6, 1.6, 0], [100, -18, -20]], function (g) { add(g, PAPER, el(g, 0, 0, 5, 4) + el(g, -5, 2, 4, 3.4)); }); });
    a.k(-26, 12, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [16, 0, 0, 0, 1.1, 0.82], [28, 0, 0, 0, 1, 1], [40, 0, 0, 0, 1.1, 0.82], [52, 0, 0, 0, 1, 1], [64, 0, 0, 0, 1.1, 0.82], [76, 0, 0, 0, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], ALL(man(BLUE, MUTED), function (g) { ln(g, [2, -8, 4, -16, 11, -62]); }));
  }, function (a) { // the stoker feeds the fire
    a.k(-26, 16, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [20, -3, 1, -14], [32, 5, -3, 12], [44, -3, 1, -14], [56, 5, -3, 12], [68, -3, 1, -14], [80, 5, -3, 12], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], man(RED, MUTED, P.shovel), { size: 1.15 });
    a.k(-14, -6, [[0, 0, 0, 0, 0.6, 0.2, 0], [30, 0, 0, 0, 0.6, 0.3, 1], [38, 0, 0, 0, 1.2, 1.4], [50, 0, 0, 0, 0.8, 0.6], [62, 0, 0, 0, 1.2, 1.5], [74, 0, 0, 0, 0.8, 0.6], [86, 0, 0, 0, 1.2, 1.4, 1], [100, 0, 0, 0, 0.6, 0.2, 0]], function (g) { B.flame(g, 0, 0, 0.8); });
  });
})();
