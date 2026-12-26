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
  acts('e0', function (a) { // one of the horses is off its pole and going round on its own
    var f = [], i; for (i = 0; i <= 14; i++) { var t = Math.PI * (1.08 - 1.16 * i / 14); f.push([n1(i * 100 / 14), -46 * Math.cos(t) * -1, 4 + 46 * K * Math.sin(t) - (i % 2 ? 5 : 0), i % 2 ? -8 : 6, 1, 1, i % 14 ? 1 : 0]); }
    a.k(0, 0, f, ALL(P.beast(PAPER, 9, 8, { neck: 0.8, tail: 3 }), function (g) { add(g, RED, pg(g, [-3, -14, 5, -14, 6, -8, -4, -8])); add(g, YELLOW, pg(g, [0, -28, 2, -28, 2, -14, 0, -14])); }), { ease: 'linear', size: 1.2 });
  }, function (a) { // one rider lets go, and has brought a parasol
    a.k(50, -50, [[0, 0, 0, 0, 1, 1, 0], [6, 0, 0, 0, 1, 1, 1, 'ease-out'], [26, 12, -22, 10, 1, 1, 1, 'ease-in-out'], [44, 14, 0, -10], [62, 8, 20, 10], [80, 13, 42, -8], [92, 12, 54, 0, 1, 1, 1], [100, 12, 54, 0, 1, 1, 0]], function (g) { add(g, PAPER, el(g, 0, 0, 5, 3.6)); add(g, 'k', el(g, 4.5, -2, 2, 2)); ln(g, [0, -3, 0, -18]); add(g, RED, B.P(g, ['M', -11, -17, 'Q', -9, -27, 0, -27, 'Q', 9, -27, 11, -17, 'Q', 5.5, -20, 0, -17, 'Q', -5.5, -20, -11, -17, 'z'])); });
  }, function (a) { // the keeper throws the lever over
    a.prop(-30, 6, man(BLUE, RED), { size: 1.2 }); a.prop(-19, 8, function (g) { add(g, MUTED, pg(g, [-4, 0, 4, 0, 3, -4, -3, -4])); });
    a.k(-19, 5, [[0, 0, 0, -30, 1, 1, 0], [8, 0, 0, -30, 1, 1, 1], [28, 0, 0, 34], [42, 0, 0, 34], [60, 0, 0, -34], [74, 0, 0, -34], [92, 0, 0, -30, 1, 1, 1], [100, 0, 0, -30, 1, 1, 0]], function (g) { ln(g, [0, 0, 0, -16]); add(g, YELLOW, el(g, 0, -17, 2.4, 2.4)); });
  });
  acts('e1', function (a) { // one more sack for the pan, from the ground
    a.s(-58, 24, [[14, 0, 0, -14], [24, 0, -3, 12], [36, 0, 0, 0], [66, 0, -6], [74, 0, 0]], ALL(man(RED, 0), function (g) { ln(g, [-3, -7, -5, -13]); ln(g, [3, -7, 5, -13]); }), { size: 1.3 });
    a.toss(-56, 4, -44, -68, 18, P.sack, { from: 20, to: 60, spin: 340 });
  }, function (a) { // the ropewalker takes the beam
    a.k(-44, -117, [[0, 0, 0, 0, 1, 1, 0], [8, 6, 0, 8, 1, 1, 1], [22, 18, 0, -8], [36, 32, 0, 9], [50, 44, -7, 0], [60, 52, 0, -9], [74, 66, 0, 9], [88, 80, 0, -6, 1, 1, 1], [100, 88, 0, 0, 1, 1, 0]], ALL(man(RED, 0), function (g) { ln(g, [-14, -6, 14, -8]); }), { ease: 'linear' });
  }, function (a) { // a barrel is rolled out to be weighed
    a.go(-6, 2, -38, 20, P.barrel, 4, 0, { spin: -400, size: 1.1 }); a.go(4, 0, -28, 18, man(BLUE, YELLOW), 5, 2);
  });
  acts('e2', function (a) { // so that is what was stuck in it
    [[-42, -26, -1, 0], [-20, -44, -1, 10], [30, -34, 1, 20]].forEach(function (q) { a.k(-22, -132, [[0, 0, 6, 0, q[2] * 0.4, 0.4, 0], [6 + q[3], 0, 6, 0, q[2] * 0.4, 0.4, 0], [14 + q[3], q[0] * 0.2, q[1] * 0.35, 0, q[2] * 0.8, 1, 1], [28 + q[3], q[0] * 0.6, q[1] * 0.7, 0, q[2], 0.75], [42 + q[3], q[0], q[1], 0, q[2], 1.1], [66 + q[3], q[0] * 1.4, q[1] * 1.3, 0, q[2], 0.8, 1], [78 + q[3], q[0] * 1.6, q[1] * 1.5, 0, q[2], 1, 0], [100, q[0] * 1.6, q[1] * 1.5]], P.bird(q[3] === 10 ? YELLOW : PAPER), { size: 1.2 }); });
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
  acts('e4', function (a) { // finished goods, one after another
    a.prop(26, 16, function (g) { add(g, MUTED, pg(g, [-6, 0, 26, 16, 26, 19, -6, 3])); ln(g, [2, 6, 2, 14]); ln(g, [22, 16, 22, 24]); });
    [0, 1, 2].forEach(function (i) { a.k(24, 14, [[0, 0, 0, 0, 0.5, 0.5, 0], [6 + i * 18, 0, 0, 0, 0.5, 0.5, 0], [12 + i * 18, 2, 1, 0, 1, 1, 1], [50 + i * 18, 24, 13, 0, 1, 1, 1], [58 + i * 18, 30, 26, 40, 1, 1, 1], [63 + i * 18, 31, 28, 60, 1, 1, 0], [100, 31, 28]], function (g) { ln(g, [6, -5, 9, -8]); add(g, [RED, YELLOW, BLUE][i], B.P(g, ['M', -6, -8, 'L', 6, -8, 'Q', 7, 0, 0, 0, 'Q', -7, 0, -6, -8, 'z'])); add(g, PAPER, el(g, 0, -8.6, 3, 1.6)); }, { ease: 'linear' }); });
  }, function (a) { // the whistle is pulled
    a.prop(-14, -52, ALL(function (g) { ln(g, [0, 0, 0, -6]); add(g, YELLOW, pg(g, [-2.4, -6, 2.4, -6, 2.4, -14, -2.4, -14])); }));
    [0, 1, 2].forEach(function (i) { var t = 14 + i * 24; a.k(-14, -68, [[0, 0, 0, 0, 0.3, 0.3, 0], [t, 0, 0, 0, 0.3, 0.3, 0], [t + 5, -4, -4, 0, 0.8, 0.8, 1], [t + 26, -18, -20, 0, 1.6, 1.6, 0], [100, -18, -20]], function (g) { add(g, PAPER, el(g, 0, 0, 5, 4) + el(g, -5, 2, 4, 3.4)); }); });
    a.k(-26, 12, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [16, 0, 0, 0, 1.1, 0.82], [28, 0, 0, 0, 1, 1], [40, 0, 0, 0, 1.1, 0.82], [52, 0, 0, 0, 1, 1], [64, 0, 0, 0, 1.1, 0.82], [76, 0, 0, 0, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], ALL(man(BLUE, MUTED), function (g) { ln(g, [2, -8, 4, -16, 11, -62]); }));
  }, function (a) { // the stoker feeds the fire
    a.k(-26, 16, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [20, -3, 1, -14], [32, 5, -3, 12], [44, -3, 1, -14], [56, 5, -3, 12], [68, -3, 1, -14], [80, 5, -3, 12], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], man(RED, MUTED, P.shovel), { size: 1.15 });
    a.k(-14, -6, [[0, 0, 0, 0, 0.6, 0.2, 0], [30, 0, 0, 0, 0.6, 0.3, 1], [38, 0, 0, 0, 1.2, 1.4], [50, 0, 0, 0, 0.8, 0.6], [62, 0, 0, 0, 1.2, 1.5], [74, 0, 0, 0, 0.8, 0.6], [86, 0, 0, 0, 1.2, 1.4, 1], [100, 0, 0, 0, 0.6, 0.2, 0]], function (g) { B.flame(g, 0, 0, 0.8); });
  });

  // ---- 6
  function lens(a) { return a.t([-9, -6], [-26, -23], [-36, -37], [-38, -44]); }
  acts('vid', play('swing'), function (a) { // a cloth for the glass
    var l = lens(a); a.s(l[0] - 2, l[1] + 2, [[20, -2, -6, -20], [32, 2, 4, 20], [44, -2, -6, -20], [56, 2, 4, 20], [68, -2, -6, -20], [80, 2, 4, 20]], function (g) { add(g, PAPER, pg(g, [-4, -4, 4, -5, 5, 4, 0, 6, -5, 3])); ln(g, [-2, -1, 2, -2]); });
  }, function (a) { // the watch talks with flags
    var q = a.t([18, 14], [8, -8], [9, -19], [9, -26]), arm = function (d, col) { return function (g) { ln(g, [0, 0, d * 11, 0]); add(g, col, pg(g, [d * 11, -4, d * 17, -4, d * 17, 3, d * 11, 3])); }; };
    a.prop(q[0], q[1], man(PAPER, BLUE)); a.s(q[0] - 2, q[1] - 7, [[20, 0, 0, 50], [36, 0, 0, 50], [50, 0, 0, -40], [66, 0, 0, -40], [80, 0, 0, 20]], arm(-1, RED)); a.s(q[0] + 2, q[1] - 7, [[20, 0, 0, 40], [36, 0, 0, 40], [50, 0, 0, -50], [66, 0, 0, -50], [80, 0, 0, -20]], arm(1, YELLOW));
  });
  acts('spec', function (a) { // the long glass runs out and in
    if (a.T > 1) a.move('swing', [[0], [22, -5, 2.5], [44, 3, -1.5, -5], [66, 3, -1.5, 5], [100, 0, 0, 0]]);
    else a.k(-7, -19, [[0, 9, 5, 0, 1, 1, 0], [8, 9, 5, 0, 1, 1, 1], [28, 0, 0], [48, 0, 0, 10], [68, 0, 0, -8], [90, 9, 5, 0, 1, 1, 1], [100, 9, 5, 0, 1, 1, 0]], function (g) { add(g, PAPER, pg(g, [2, -2, 2, 2, -12, -2, -12, -7])); add(g, YELLOW, el(g, -12, -4.5, 1.6, 3)); });
  }, function (a) { // once round the gallery
    var y = a.t(-8, -21, -34, -50), w = a.t(13, 15, 17, 18), i, f = []; for (i = 0; i <= 10; i++) f.push([i * 10, -w + 2 * w * i / 10, -Math.abs(1 - i / 5) * w * K - (i % 2 ? 2 : 0), i % 2 ? 5 : -5, 1, 1, i % 10 ? 1 : 0]);
    a.k(0, y, f, man(BLUE, YELLOW), { ease: 'linear', size: 0.85 });
  }, function (a) { // dinner goes up in a basket
    var y = a.t(-10, -23, -36, -52), x = a.t(15, 17, 18, 19); a.hoist(x, a.t(10, 12, 12, 12), a.t(9, 20, 30, 44), y, 10, function (g) { add(g, CAP, el(g, -1, -5, 2.4, 2)); add(g, RED, el(g, 2, -5, 2, 2)); add(g, DIRT, pg(g, [-5, -5, 5, -5, 4, 0, -4, 0])); add(g, 'ln', B.P(g, ['M', -5, -5, 'Q', 0, -15, 5, -5])); });
  });
  acts('lux', play('sweep', 'blink'), function (a) { // the stripes get a fresh coat
    var y = a.t(-19, -34, -46, -60), h = a.t(11, 16, 22, 30);
    a.s(-4, y, [[24, 0, 0, 14], [42, 0, 0, -10], [60, 0, 0, 14], [78, 0, 0, -10]], function (g) { ln(g, [0, 0, 0, h]); B.at(g, 0, h + 12, 0.85, ALL(man(PAPER, RED), function (g) { ln(g, [3, -8, 8, -10]); add(g, RED, pg(g, [8, -13, 11, -12, 11, -7, 8, -7])); })); });
  }, function (a) { // the keeper swings a lantern
    var y = a.t(-19, -34, -46, -61); a.prop(a.t(-9, -11, -12, -13), y, man(BLUE, YELLOW), { size: 0.8 }); a.s(a.t(-14, -16, -17, -18), y - 9, [[20, 0, 0, 45], [36, 0, 0, -30], [52, 0, 0, 45], [68, 0, 0, -30], [84, 0, 0, 30]], function (g) { ln(g, [0, 0, 0, 5]); add(g, YELLOW, pg(g, [-3, 5, 3, 5, 2.4, 12, -2.4, 12])); });
  });
  acts('phanein', play('flick'), function (a) { // another log
    var top = a.t(2, -22, -36, -50); a.prop(28, 14, man(RED, MUTED)); a.toss(24, 6, 2, top, a.t(26, 40, 52, 66), function (g) { add(g, DIRT, pg(g, [-7, -2.4, 7, -2.4, 7, 2.4, -7, 2.4])); add(g, PAPER, el(g, 7, 0, 1.6, 2.4)); }, { from: 12, to: 56, spin: -400 });
    a.move('flick', [[0], [54], [64, 0, 0, 0, 1.3, 1.5], [76, 0, 0, 0, 0.95, 1.1], [86, 0, 0, 0, 1.1, 1.25], [100, 0, 0, 0, 1, 1]]);
  }, function (a) { // supper on a long fork
    var q = a.t([-19, 13], [-13, -13], [-15, -27], [-17, -39]); a.prop(q[0], q[1], man(TREE, YELLOW), { size: 0.9 });
    a.s(q[0] + 3, q[1] - 7, [[22, 1, 0, 6], [36, 0, 0, -6], [50, 1, 0, 6], [64, 0, 0, -6], [80, -2, 0, -24]], function (g) { ln(g, [0, 0, 14, -5]); add(g, '#B5552E', B.P(g, ['M', 10, -6, 'Q', 15, -10, 20, -7, 'Q', 21, -3, 17, -4, 'Q', 13, -5, 11, -2, 'Q', 8, -3, 10, -6, 'z'])); });
  });
  acts('krypt', play('swing'), function (a) { // not a word, now
    var q = a.t([0, 12], [2, 15], [1, 18], [1, 15]); a.out(q[0], q[1], a.t(8, 10, 11, 11), 3, ALL(man(MUTED, INK), function (g) { ln(g, [3, -6, 5.5, -8, 1, -11]); add(g, 'k', pg(g, [-3.4, -13.4, 3.4, -13.4, 3.4, -11.8, -3.4, -11.8])); }), [[34, 0, 0, 0, -1, 1], [44, 0, 0, 0, -1, 1], [52, 0, 0, 0, 1, 1], [64, 0, 0, 12, 1, 1]]);
  }, function (a) { // a look in the chest
    var q = a.t([14, 18], [18, 22], [4, 25], [2, 22]);
    a.s(q[0], q[1], [[40, 0, 0, 0, 1, 1]], function (g) { add(g, YELLOW, el(g, -3, -8, 3, 3) + el(g, 3, -8.5, 3, 3) + el(g, 0, -10, 3, 3)); add(g, DIRT, pg(g, [-8, -8, 8, -8, 8, 0, -8, 0])); add(g, YELLOW, pg(g, [-1.6, -8, 1.6, -8, 1.6, -4, -1.6, -4])); });
    a.s(q[0] - 8, q[1] - 8, [[16], [32, 0, 0, -62], [46, 0, 0, -54], [58, 0, 0, -62], [72, 0, 0, -62], [84, 0, 0, 0]], function (g) { add(g, DIRT, B.P(g, ['M', 0, 0, 'Q', 0, -7, 8, -7, 'Q', 16, -7, 16, 0, 'z'])); ln(g, [4, -6, 4, 0]); ln(g, [12, -6, 12, 0]); });
  });

  // ---- 7
  acts('ambul', function (a) { // up they go, step by step
    var q = a.t([-12, 13, 22, -21], [-14, 13, 25, -31], [-14, 15, 32, -46], [-14, 16, 35, -54]); a.go(q[0], q[1], q[0] + q[2], q[1] + q[3], man(RED, YELLOW), a.t(4, 5, 6, 7), 3, { size: 0.85 }); if (a.T < 3) a.play('bob');
  }, function (a) { // a ball gets away
    var q = a.t([8, -8, -24, 24], [9, -19, -28, 36], [14, -32, -34, 52], [18, -39, -38, 60]), n = a.t(3, 4, 5, 6), f = [[0, 0, 0, 0, 1, 1, 0]], i, t;
    for (i = 0; i < n; i++) { t = i / n; f.push([n1(6 + 84 * t), q[2] * t, q[3] * t, -500 * t, 1, 1, 1, 'ease-out'], [n1(6 + 84 * (t + 0.35 / n)), q[2] * (t + 0.35 / n), q[3] * t - 7, -500 * (t + 0.35 / n), 1, 1, 1, 'ease-in']); } f.push([90, q[2], q[3], -500, 1, 1, 1], [100, q[2] - 5, q[3] + 2, -560, 1, 1, 0]);
    a.k(q[0], q[1], f, ALL(P.ball(4, YELLOW), function (g) { ln(g, [-3.6, 1, 3.6, 1]); }));
  }, function (a) { // the bottom step is swept
    var x = a.t(-4, -4, -4, -6), y = a.t(17, 19, 22, 24); a.play('swing'); a.s(x, y, [[24, -4, -2], [44, 3, 2], [64, -4, -2], [82, 3, 2]], man(BLUE, PAPER)); a.s(x - 6, y - 7, [[24, -4, -2, 26], [44, 3, 2, -16], [64, -4, -2, 26], [82, 3, 2, -16]], P.broom);
  });
  acts('errvag', function (a) { // the stove is lit
    a.play('puff'); var y = a.t(-19, -26, -31, -36), x = a.t(-3, -3, -3, -4); [0, 1].forEach(function (i) { a.k(x, y, [[0, 0, 4, 0, 0.3, 0.3, 0], [8 + i * 32, 0, 4, 0, 0.3, 0.3, 0], [18 + i * 32, 0, 0, 0, 0.7, 0.7, 1], [52 + i * 32, 8, -20, 0, 1.5, 1.5, 0], [100, 8, -20]], function (g) { add(g, PAPER, el(g, 0, 0, 4, 4)); }); });
  }, function (a) { // the camel comes through with the baggage
    var y = a.t(18, 20, 24, 25); a.go(-34, y - 4, 24, y + 2, ALL(function (g) { B.camel(g, 0, 0); }, function (g) { add(g, RED, pg(g, [-5, -13, 5, -13, 6, -7, -6, -7])); }), 5, 2, { size: 0.9 });
  }, function (a) { // a tune on the horsehead fiddle
    var x = a.t(-14, -20, -8, -6), y = a.t(14, 18, 16, 14); a.s(x, y, [[24, 0, 0, -7], [44, 0, 0, 7], [64, 0, 0, -7], [82, 0, 0, 7]], ALL(man(RED, BLUE), function (g) { ln(g, [3, -3, 5, -16]); add(g, DIRT, pg(g, [0, -5, 6, -4.4, 5, 1, 0, 0.4])); }));
    a.s(x + 3, y - 4, [[16, -4, 1], [28, 5, -1], [40, -4, 1], [52, 5, -1], [64, -4, 1], [76, 5, -1]], function (g) { ln(g, [-6, 1.5, 9, -1.5]); });
  });
  acts('sequi', play('drift', 'spin'), function (a) { // wait for me
    var q = a.t([-22, 22, 38, -22], [-24, 23, 40, -23], [-26, 26, 46, -27], [-20, 27, 44, -25]); a.go(q[0], q[1], q[0] + q[2], q[1] + q[3], ALL(man(TREE, MUTED), function (g) { ln(g, [2, -8, 7, -14]); add(g, DIRT, pg(g, [-10, -7, -3, -7, -3, -1.5, -10, -1.5])); add(g, 'ln', B.P(g, ['M', -8, -7, 'Q', -6.5, -10, -5, -7])); }), 7, 3);
  }, function (a) { // the guard waves it off
    var x = a.t(18, 22, 26, 24), y = a.t(14, 16, 18, 16); a.prop(x, y, man(BLUE, RED)); a.s(x + 3, y - 8, [[20, 0, 0, -50], [36, 0, 0, 40], [52, 0, 0, -50], [68, 0, 0, 40], [82, 0, 0, -20]], P.stick(13, TREE));
  });
  acts('ped', play('bob'), function (a) { // the cobbler sees to the toe
    var x = a.t(22, 25, 30, 34), y = a.t(10, 11, 11, 15); a.prop(x, y, man(TREE, YELLOW)); a.s(x - 4, y - 7, [[18, 0, 0, 30], [28, 0, 0, -56], [44, 0, 0, 30], [54, 0, 0, -56], [70, 0, 0, 30], [80, 0, 0, -56]], P.hammer);
  }, function (a) { // a small pair goes for a walk on its own
    var y = a.t(20, 21, 22, 24), boot = function (g) { add(g, RED, B.P(g, ['M', -3, -9, 'L', 2, -9, 'L', 2, -4, 'Q', 7, -4, 7, 0, 'L', -3, 0, 'z'])); ln(g, [-3, -6.5, 2, -6.5]); };
    [0, 1].forEach(function (q) { var f = [], i; for (i = 0; i <= 8; i++) f.push([i * 12.5, 52 * (i + ((i + q) % 2 ? 0.4 : 0)) / 8, 5 * i / 8 - ((i + q) % 2 ? 6 : 0), (i + q) % 2 ? -14 : 0, 1, 1, i % 8 ? 1 : 0]); a.k(-28, y - q * 3, f, boot); });
  });
  acts('oeadverb', play('flip'), function (a) { // which way was it
    var x = a.t(-12, -12, -14, -16), y = a.t(20, 25, 25, 24); a.s(x, y, [[22, 0, 0, 0, 1, 1], [28, 0, 0, 0, -1, 1], [46, 0, 0, 0, -1, 1], [52, 0, 0, 0, 1, 1], [66, 0, -4, 0, 1, 1], [74, 0, 0, 0, 1, 1]], ALL(man(BLUE, YELLOW), function (g) { add(g, PAPER, pg(g, [1, -9, 5, -11, 9, -9, 12, -11, 12, -4, 9, -2, 5, -4, 1, -2])); add(g, 'lb', pl(g, [3, -5, 6, -8, 10, -5])); }));
  }, function (a) { // a hare that knows
    var y = a.t(18, 22, 23, 24), f = [], i; for (i = 0; i <= 8; i++) f.push([i * 12.5, 64 * i / 8, 4 * i / 8 - (i % 2 ? 8 : 0), i % 2 ? -10 : 12, i % 2 ? 1.12 : 0.92, 1, i % 8 ? 1 : 0]);
    a.k(-32, y, f, P.beast('#C9A27A', 6, 4, { ears: 10, tail: 1 }));
  });

  // ---- 8
  acts('logos', play('bob'), function (a) { // one more on top
    var q = a.t([-7, -15], [-4, -31], [0, -27], [0, -48]); a.k(q[0], q[1], [[0, 0, -34, -20, 1, 1, 0], [10, 0, -30, -16, 1, 1, 1, 'ease-in'], [30, 0, 0, 0, 1.1, 0.85], [38, 0, -5, 4, 1, 1], [46, 0, 0, 0, 1, 1], [70, 0, 0, 0, 1, 1], [90, 0, -28, 14, 1, 1, 1], [100, 0, -34, 20, 1, 1, 0]], function (g) { B.block(g, 0, 0, 7, YELLOW, 'S'); });
  }, function (a) { // who is behind there
    var q = a.t([16, -12], [18, -10], [18, -10], [26, -30]); a.k(q[0], q[1], [[0, 0, 16, 0, 1, 1], [22, 0, -2, 8], [36, 0, -2, -8], [48, 0, 15, 0], [62, 0, -4, -8], [76, 0, -4, 8], [100, 0, 16, 0]], ALL(man(TREE, 0), function (g) { ln(g, [-3, -7, -7, -13]); ln(g, [3, -7, 7, -13]); }), { back: 1 });
  });
  acts('graph', play('puff', 'flow', 'swing'), function (a) { // read all about it
    var d = a.door(); a.out(d[0], d[1] + 1, -12, 8, ALL(man(BLUE, RED), function (g) { add(g, PAPER, pg(g, [-9, -7, -3, -8.5, -3, -2.5, -9, -1])); ln(g, [2, -8, 5, -15]); add(g, PAPER, pg(g, [1, -22, 10, -23, 10.5, -15, 1.5, -14])); ln(g, [3, -19.5, 8.5, -20.2]); ln(g, [3, -17, 7, -17.4]); }), [[34, 0, -3, 6], [42, 0, 0, -6], [50, 0, -3, 6], [58, 0, 0, -6], [66, 0, -2, 0]]);
  }, function (a) { // a great sheet comes off the press
    var q = a.t([-24, 2], [-31, 3], [-38, 4], [-36, 0]), h = a.t(16, 18, 20, 20);
    a.k(q[0], q[1], [[0, 0, 0, 0, 1, 0, 0], [8, 0, 0, 0, 1, 0.1, 1], [26, 0, 0, 0, 1, 0.4], [34, 0, 0, 0, 1, 0.4], [50, 0, 0, 0, 1, 0.75], [58, 0, 0, 0, 1, 0.75], [72, 0, 0, 0, 1, 1], [90, 0, 0, 0, 1, 1, 1], [100, 0, 6, 0, 1, 1, 0]], function (g) { add(g, PAPER, pg(g, [-8, -4, 8, 5, 8, 5 + h, -8, h - 4])); for (var i = 0; i < 4; i++) ln(g, [-5, 2 + i * 4, i % 2 ? 2 : 5, 2 + i * 4 + (i % 2 ? 3.9 : 5.5)]); });
  });
  acts('onym', play('swing'), function (a) { // stamped and approved
    var q = a.t([0, 9], [0, -31], [0, -39], [0, -50]); a.s(q[0], q[1], [[16, 0, -12, 0], [26, 0, 0, 0, 1.06, 0.88], [40, 0, -14, 0, 1, 1], [54, 0, 0, 0, 1.06, 0.88], [70, 0, -14, 0, 1, 1]], function (g) { add(g, DIRT, el(g, 0, -13, 4, 4)); add(g, DIRT, pg(g, [-2, -10, 2, -10, 3, -4, -3, -4])); add(g, RED, pg(g, [-7, -4, 7, -4, 7, 0, -7, 0])); });
  }, function (a) { // and how do you do
    var d = a.door(), x = d[0] - 8, y = d[1] + 9; a.s(x, y, [[30, 0, 0, 0], [42, 0, 0, 20], [56, 0, 0, 20], [70, 0, 0, 0]], ALL(man(MUTED, 0), function (g) { ln(g, [3, -7, 7, -9]); }));
    a.s(x, y - 15, [[18, 0, 0, 0], [30, 7, -8, 24], [42, 14, -2, 40], [56, 14, -2, 40], [72, 0, 0, 0]], function (g) { add(g, 'k', pg(g, [-5.5, 0, 5.5, 0, 5.5, -1.6, 3.4, -1.6, 3.4, -8, -3.4, -8, -3.4, -1.6, -5.5, -1.6])); add(g, RED, pg(g, [-3.4, -2, 3.4, -2, 3.4, -4, -3.4, -4])); });
  });
  acts('schools', play('swing', 'bob'), function (a) { // the one who lives in the barrel looks out
    var q = a.t([5, 6], [-1, 17], [0, 17], [3, 12]); a.k(q[0], q[1], [[0, -4, 0, 0, 0.6, 0.6, 0], [10, -2, 0, 0, 0.8, 0.8, 1], [26, 6, 0, 0, 1, 1], [40, 6, -1, 0, -1, 1], [54, 6, 0, 0, -1, 1], [64, 6, -1, 0, 1, 1], [84, 2, 0, 0, 0.9, 0.9, 1], [100, -4, 0, 0, 0.6, 0.6, 0]], function (g) { add(g, PAPER, B.P(g, ['M', -3.4, -4, 'Q', -4, 6, 0, 7, 'Q', 4, 6, 3.4, -4, 'z'])); add(g, PAPER, el(g, 0, -4, 3.8, 3.8)); add(g, 'k', el(g, -1.3, -4.4, 0.5, 0.5) + el(g, 1.5, -4.4, 0.5, 0.5)); });
  }, function (a) { // the lesson is taken walking
    var y = a.t(20, 27, 28, 28), i; for (i = 0; i < 3; i++) a.go(16 - i * -10, y - 6 + i * -1, -28 - i * -10, y - 2 + i * -1, man([PAPER, BLUE, TREE][i], 0, i ? 0 : P.stick(8)), 5 + (i % 2), 2, { size: i ? 0.72 : 1 });
  });
  acts('chron', play('spin'), function (a) { // the cuckoo has its say
    var w = a.win(0), f = [[0, 0, 0, 0, 0.3, 0.3, 0], [8, 0, 0, 0, 0.4, 0.4, 1]], i; for (i = 0; i < 3; i++) f.push([20 + i * 26, 12, 0, 0, 1, 1], [27 + i * 26, 12, 0, 12, 1, 1], [36 + i * 26, 2, 0, 0, 0.5, 0.5]);
    a.k(w[0], w[1] - 2, f.concat([[94, 0, 0, 0, 0.4, 0.4, 1], [100, 0, 0, 0, 0.3, 0.3, 0]]), ALL(function (g) { ln(g, [-12, 0, 0, -3]); }, P.bird(BLUE)));
  }, function (a) { // wound up for the week
    var y = a.t(-2, -4, -6, -12), x = a.t(-1, -1, -1, -1), m = a.mark('spin'); a.s(x, y, [[22, 0, 0, 180], [32, 0, 0, 180], [48, 0, 0, 360], [58, 0, 0, 360], [74, 0, 0, 540], [82, 0, 0, 540], [92, 0, 0, 720]], function (g) { ln(g, [0, 0, 0, 0.1]); add(g, YELLOW, el(g, -5.5, 0, 4.6, 3.6) + el(g, 5.5, 0, 4.6, 3.6)); add(g, 'k', el(g, -5.5, 0, 1.8, 1.4) + el(g, 5.5, 0, 1.8, 1.4) + el(g, 0, 0, 1.6, 1.6)); }, { stay: 1 });
    a.prop(x + 5, y + a.t(20, 24, 27, 27), man(TREE, RED), { size: 0.9 });
  });

  // ---- 9
  acts('mors', play('hoist'), function (a) { // somebody is still in
    var q = a.t([0, 9], [0, 11], [0, 14], [0, 11]); a.k(q[0], q[1], [[0, 0, 0, 0, 0.5, 0.5, 0], [12, 0, 0, 0, 0.7, 0.7, 0.9], [30, -8, -14, -8, 1, 1], [48, 4, -24, 8], [66, 12, -16, -6], [84, 4, -4, 0, 0.8, 0.8, 0.9], [100, 0, 0, 0, 0.5, 0.5, 0]], function (g) { add(g, PAPER, B.P(g, ['M', -6, 0, 'Q', -7, -16, 0, -16, 'Q', 7, -16, 6, 0, 'L', 3, -3, 'L', 0, 0, 'L', -3, -3, 'z'])); add(g, 'k', el(g, -2, -10, 1, 1.5) + el(g, 2.4, -10, 1, 1.5)); });
  }, function (a) { // a mole comes up beside it
    var x = a.t(24, 28, 32, 26), y = a.t(14, 16, 19, 24); a.pop(x, y - 2, 0, 13, function (g) { add(g, MUTED, B.P(g, ['M', -5, 3, 'Q', -6, -10, 0, -10, 'Q', 6, -10, 5, 3, 'z'])); add(g, '#E88FA8', el(g, 3.4, -5, 2, 1.5)); add(g, 'k', el(g, 0.6, -7, 0.5, 0.5)); add(g, PAPER, pg(g, [-6, -2, -3, -3, -3, 0, -6, 1]) + pg(g, [3, -2, 6, -3, 6, 0, 3, 1])); }, [[34, 0, 0, 10], [46, 0, 0, -10], [58, 0, 4, 0], [66, 0, 0, 0]]);
    a.k(x, y, [[0, 0, 0, 0, 0.3, 0.2, 0], [10, 0, 0, 0, 0.8, 0.8, 1], [20, 0, 0, 0, 1.1, 1.1], [30, 0, 0, 0, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, DIRT, B.P(g, ['M', -11, 1, 'Q', -8, -5, -3, -3, 'Q', 1, -6, 5, -3, 'Q', 9, -4, 11, 1, 'z'])); });
  });
  acts('noc', play('beat', 'spray'), function (a) { // a hedgehog on its rounds
    var y = a.t(20, 22, 23, 24); a.go(34, y - 4, -22, y + 2, function (g) { add(g, '#8A6A50', pg(g, [-6, 0, -7, -3, -4, -5, -4, -9, -1, -7, 1, -11, 3, -7, 6, -9, 6, -5, 9, -4, 8, 0])); add(g, '#E3C39B', B.P(g, ['M', -5, 0, 'Q', -5, -4, -8, -3, 'L', -11, -1, 'L', -8, 0.5, 'z'])); add(g, 'k', el(g, -7.4, -2, 0.5, 0.5) + el(g, -11, -1, 0.8, 0.8)); }, 8, 1);
  }, function (a) { // the gnome puts the light out
    var q = a.t([2, 3], [2, 4], [2, 4], [2, 4]); a.out(q[0], q[1], a.t(9, 10, 11, 12), 4, ALL(man(BLUE, 0), function (g) { add(g, RED, pg(g, [-3.6, -14, 3.6, -14, 7, -21])); add(g, PAPER, el(g, 7, -21, 1.5, 1.5)); ln(g, [3, -7, 7, -8]); add(g, YELLOW, pg(g, [5, -7, 9, -7, 8.4, -1.6, 5.6, -1.6])); }), [[36, 0, 0, 0, -1, 1], [50, 0, 0, 0, -1, 1], [58, 0, 0, 10, 1, 1], [66, 0, 0, 0, 1, 1]]);
  });
  acts('benemale', play('reel', 'hoist'), function (a) { // a penny for luck
    var x = a.t(-22, -24, -28, -28), y = a.t(16, 18, 21, 22); a.s(x, y, [[16, 0, 0, -10], [26, 0, 0, 10], [40, 0, 0, 0], [60, 0, 0, 0], [70, 0, -4], [80, 0, 0]], man(TREE, YELLOW)); a.toss(x + 4, y - 8, 0, a.t(-1, 0, -1, -5), 24, function (g) { add(g, YELLOW, el(g, 0, 0, 3.4, 3.4)); add(g, 'ln', el(g, 0, 0, 1.4, 1.4)); }, { from: 24, to: 66, spin: 720 });
  }, function (a) { // the black cat takes the rim
    var r = a.t(7, 9.5, 12, 14), c = a.t(0, 0, -1, -5), i, f = []; for (i = 0; i <= 8; i++) { var t = Math.PI * (0.98 - 0.96 * i / 8); f.push([i * 12.5, r * Math.cos(t), r * K * Math.sin(t) - (i % 2 ? 1 : 0), i % 2 ? 5 : -5, 1, 1, i % 8 ? 1 : 0]); }
    a.k(0, c, f, P.beast('#3A2F5B', 5.5, 4, { ears: 4.5, tail: 13 }), { ease: 'linear', size: 0.9 });
  });
  acts('eudys', play('swing', 'flick'), function (a) { // the blue one has a cry
    var q = a.t([8, -13], [11, -22], [13, -29], [15, -40]), y = a.t(14, 17, 19, 20); [0, 1, 2, 3].forEach(function (i) { var t = 6 + i * 18; a.k(q[0] + (i % 2 ? 3 : -3), q[1], [[0, 0, 0, 0, 0.3, 0.3, 0], [t, 0, 0, 0, 0.3, 0.3, 0], [t + 5, 0, 2, 0, 1, 1, 1, 'ease-in'], [t + 27, 0, y - q[1] - 6, 0, 1, 1, 1], [t + 28, 0, y - q[1] - 6, 0, 1, 1, 0], [100, 0, y - q[1] - 6]], function (g) { add(g, WATER, B.P(g, ['M', 0, -5, 'Q', 4, 1, 0, 3, 'Q', -4, 1, 0, -5, 'z'])); }); });
    a.prop(q[0], y, function (g) { add(g, WATER, el(g, 0, -6, 7, 2.6)); add(g, DIRT, B.P(g, ['M', -7, -6, 'Q', 0, -2.4, 7, -6, 'L', 5, 1, 'L', -5, 1, 'z'])); });
  }, function (a) { // a tumbler goes through, over and over
    var y = a.t(18, 18, 18, 14); a.k(-30, y - 2, [[0, 0, 0, 0, 1, 1, 0], [10, 6, -1, 40, 1, 1, 1], [50, 30, -8, 360], [90, 54, 4, 700, 1, 1, 1], [100, 60, 6, 720, 1, 1, 0]], put(0, 8, ALL(man(YELLOW, RED), function (g) { ln(g, [-3, -7, -8, -12]); ln(g, [3, -7, 8, -12]); ln(g, [-2, 0, -5, 4]); ln(g, [2, 0, 5, 4]); })), { ease: 'linear' });
  });
  acts('dutch', function (a) { // moving day: up by the gable beam
    var q = a.t([-13, 8, -18], [-15, 10, -30], [-22, 8, -30], [-14, 14, -42]); a.prop(q[0], q[2] - 2, function (g) { ln(g, [8, 4, 0, 0]); });
    a.hoist(q[0], q[1], (q[1] - q[2]) * 0.55, q[2] - 2, 11, function (g) { add(g, '#8A5A3C', B.P(g, ['M', -7, 0, 'L', -7, -9, 'Q', 0, -12, 7, -7, 'L', 7, 0, 'z'])); add(g, PAPER, pg(g, [-7, -4, 7, -4, 7, -2, -7, -2])); ln(g, [-3, -4, -3, -2]); ln(g, [1, -4, 1, -2]); ln(g, [4, -4, 4, -2]); });
  }, function (a) { // a boat along the canal
    var x0 = a.t(-44, -42, -36, -34), y0 = a.t(-4, -2, -2, 2); a.go(x0, y0, x0 + 26, y0 + 14, function (g) { boat(g, RED); }, 4, 0.8, { size: 0.8 });
  }, function (a) { // and a bicycle along the front
    a.go(38, a.t(6, 8, 10, 10), a.t(-8, -8, -2, 4), a.t(27, 28, 31, 32), function (g) { add(g, 'ln', el(g, -6, -4, 4, 4) + el(g, 6, -4, 4, 4) + pl(g, [-6, -4, -4, -10, 3, -10, 6, -4]) + pl(g, [-4, -10, 0, -4, 3, -10]) + pl(g, [-4, -10, -5, -13, -8, -13])); B.at(g, 1, -9, 0.85, man(BLUE, RED)); ln(g, [0, -15, -5, -13]); }, 5, 0.7);
  });

  // ---- 10
  acts('theatre', play('blink', 'swing'), function (a) { // a speech, and a deep bow
    var q = a.t([5, 5], [5, 5], [6, 5], [7, 3]); a.s(q[0], q[1], [[20, -3, -1, -12], [32, 3, 1, 12], [44, 0, 0, 0], [54, 0, 0, 55], [68, 0, 0, 55], [78, 0, 0, 0]], ALL(man(RED, 0), function (g) { ln(g, [3, -7, 8, -12]); add(g, PAPER, el(g, 8, -14, 2, 2)); add(g, BLUE, pg(g, [-3, -9, -8, 0, -3, -1])); }));
  }, function (a) { // the wave goes round the seats
    var r = a.t(13, 21, 27, 36), h = a.t(9, 17, 25, 33), i; for (i = 0; i < 7; i++) { var t = Math.PI * (1 - (i + 0.5) / 7), s = 8 + i * 9; a.k(r * Math.cos(t), -h * Math.sin(t) + 1, [[0, 0, 3, 0, 1, 1, 0], [s - 4, 0, 3, 0, 1, 1, 0], [s, 0, 2, 0, 1, 1, 1], [s + 9, 0, -7], [s + 20, 0, 2, 0, 1, 1, 1], [s + 24, 0, 3, 0, 1, 1, 0], [100, 0, 3]], ALL(function (g) { ln(g, [-2.4, -5, -5, -13]); ln(g, [2.4, -5, 5, -13]); }, man([RED, BLUE, TREE][i % 3], 0)), { size: 0.7 }); }
  });
  acts('rhetoric', play('bob', 'beat'), function (a) { // not everyone agrees
    var m = a.mark('bob'), y = a.t(18, 18, 19, 20); a.prop(30, y, man(TREE, MUTED)); a.move('bob', [[0], [40], [50, 0, 7], [68, 0, 7], [82, 0, 0], [100, 0, 0]]);
    a.toss(27, y - 9, m[0] - 3, m[1] - 8, a.t(20, 26, 32, 40), function (g) { add(g, RED, el(g, 0, 0, 3.4, 3)); add(g, TREE, pg(g, [-2, -3.4, 0, -1.6, 2, -3.4, 0, -4.4])); }, { from: 14, to: 62, spin: -360 });
  }, function (a) { // every word goes down on paper
    var x = a.t(-22, -26, -26, -26), y = a.t(18, 18, 20, 21); a.prop(x, y, man(BLUE, 0)); a.k(x + 6, y - 7, [[0, 0, 0, 0, 1, 0.1, 0], [8, 0, 0, 0, 1, 0.15, 1], [80, 0, 0, 0, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, PAPER, B.P(g, ['M', 0, 0, 'L', 7, 0, 'L', 7, 12, 'Q', 9, 16, 16, 15, 'L', 14, 18, 'Q', 2, 19, 0, 12, 'z'])); ln(g, [2, 3, 5, 3]); ln(g, [2, 6, 5, 6]); ln(g, [2, 9, 5, 9]); });
    a.s(x + 8, y - 8, [[16, 2, 0], [24, -1, 0], [32, 2, 0], [40, -1, 0], [48, 2, 0], [56, -1, 0], [64, 2, 0], [72, -1, 0]], function (g) { ln(g, [0, 0, 3, -5]); add(g, RED, pg(g, [2, -4, 5, -13, 7, -11])); });
  });
  acts('frwit', play('bob', 'wave'), function (a) { // the crocodile is behind you
    var q = a.t([-3, -10], [-4, -14], [-5, -20], [-6, -29]); a.pop(q[0], q[1], K, 14, function (g) { add(g, TREE, pg(g, [-3, 4, 3, 4, 3, -6, -3, -6])); add(g, TREE, pg(g, [-3, -11, 11, -9, 11, -6.5, -3, -5])); add(g, PAPER, pg(g, [3, -6.8, 4.5, -4.4, 6, -7]) + pg(g, [7, -7, 8.5, -4.6, 10, -6.8])); add(g, 'k', el(g, -0.4, -11.4, 1.3, 1.3)); }, [[32, 0, 0, -14], [40, 0, 0, 12], [48, 0, 0, -14], [56, 0, 0, 12], [66, 0, 0, 0]], { w: 13, size: a.t(0.7, 0.8, 0.95, 1.1) });
  }, function (a) { // curtain, and up again
    var q = a.t([-4, 0], [-5, 0], [-6, 0], [-8, -1]), w = a.t(5.5, 7, 8.6, 10.5), h = a.t(19, 25, 33, 41); [-1, 1].forEach(function (d) { a.k(q[0] + d * w, q[1] + d * w * K, [[0, 0, 0, 0, 0.1, 1, 0], [8, 0, 0, 0, 0.15, 1, 1], [32, 0, 0, 0, 1, 1], [62, 0, 0, 0, 1, 1], [88, 0, 0, 0, 0.15, 1, 1], [100, 0, 0, 0, 0.1, 1, 0]], function (g) { var e = -d * w, k = -d * w * K; add(g, RED, pg(g, [0, 0, e, k, e, k - h, 0, -h])); ln(g, [e * 0.35, k * 0.35, e * 0.35, k * 0.35 - h]); ln(g, [e * 0.7, k * 0.7, e * 0.7, k * 0.7 - h]); }); });
  });
  acts('path', play('beat'), function (a) { // two who have not met for a while
    var y = a.t(20, 20, 22, 22); [-1, 1].forEach(function (d) { a.k(d * 24, y, [[0, 0, 0, 0, 1, 1, 0], [8, -d * 3, 0, 0, 1, 1, 1], [16, -d * 7, -3], [24, -d * 11, 0], [32, -d * 16, -3], [42, -d * 21, 0, -d * 8], [56, -d * 21, -1, -d * 14], [70, -d * 21, 0, -d * 8], [92, -d * 21, 0, -d * 8, 1, 1, 1], [100, -d * 21, 0, -d * 8, 1, 1, 0]], ALL(man(d > 0 ? RED : BLUE, d > 0 ? YELLOW : 0), function (g) { ln(g, [-d * 2, -7, -d * 7, -8]); })); });
  }, function (a) { // straight through the middle
    var m = a.mark('beat', a.t(0, 0, 2, 2)), y = m[1] - a.t(8, 2, 4, 8) + a.t(4, 0, 0, 0); a.k(m[0], y, [[0, -46, 16, -16, 1, 1, 0], [8, -40, 13, -16, 1, 1, 1, 'ease-in'], [28, 0, 0, -16], [34, 0, 0, -8], [40, 0, 0, -22], [46, 0, 0, -12], [54, 0, 0, -16], [88, 0, 0, -16, 1, 1, 1], [100, 0, 0, -16, 1, 1, 0]], function (g) { ln(g, [-20, 0, 18, 0]); add(g, YELLOW, pg(g, [18, -4, 25, 0, 18, 4])); add(g, PAPER, pg(g, [-24, -4, -17, 0, -24, 4, -20, 0])); });
  });
  acts('frmood', play('drift', 'flow'), function (a) { // the poet will go out in it
    var d = a.door(); a.out(d[0], d[1] + 1, -11, 9, ALL(man(MUTED, 0), function (g) { ln(g, [3, -7, 4, -22]); add(g, BLUE, B.P(g, ['M', -7, -20, 'Q', -5, -30, 4, -30, 'Q', 13, -30, 15, -20, 'Q', 11, -23, 8, -20, 'Q', 4, -23, 0, -20, 'Q', -4, -23, -7, -20, 'z'])); }), [[38, 0, 0, 10], [50, 0, 0, -10], [62, 0, 0, 8]]);
  }, function (a) { // boots, and a puddle
    var x = a.t(20, 22, 18, 18), y = a.t(18, 20, 18, 14); a.k(x, y, [[0, 0, 0, 0, 0.6, 0.6, 0], [8, 0, 0, 0, 1, 1, 1], [28, 0, 0, 0, 1, 1], [36, 0, 0, 0, 1.3, 1.3], [48, 0, 0, 0, 1, 1], [62, 0, 0, 0, 1, 1], [68, 0, 0, 0, 1.3, 1.3], [80, 0, 0, 0, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 0.8, 0.8, 0]], function (g) { add(g, WATER, el(g, 0, 0, 9, 3.6)); });
    a.s(x, y, [[18, 0, -14, 0, 1, 1.05], [30, 0, 0, 0, 1.12, 0.85], [48, 0, -14, 0, 1, 1.05], [62, 0, 0, 0, 1.12, 0.85], [76, 0, 0, 0, 1, 1]], ALL(man(YELLOW, YELLOW), function (g) { add(g, RED, pg(g, [-3, -2.4, -0.4, -2.4, -0.4, 0.6, -4, 0.6]) + pg(g, [0.4, -2.4, 3, -2.4, 4, 0.6, 0.4, 0.6])); }));
    [[-1, 28], [1, 28], [-1, 60], [1, 60]].forEach(function (q) { a.k(x + q[0] * 6, y - 1, [[0, 0, 0, 0, 1, 1, 0], [q[1], 0, 0, 0, 1, 1, 0], [q[1] + 3, q[0] * 2, -5, q[0] * 20, 1, 1, 1], [q[1] + 12, q[0] * 8, -9, q[0] * 40], [q[1] + 22, q[0] * 13, 1, q[0] * 80, 1, 1, 0], [100, q[0] * 13, 1]], function (g) { add(g, WATER, B.P(g, ['M', 0, -4, 'Q', 3, 1, 0, 2, 'Q', -3, 1, 0, -4, 'z'])); }); });
  });

  // ---- the epics of 6 to 10
  acts('e5', function (a) { // the keeper does his rounds with a lantern
    a.k(0, -80, [[0, -15, 0, 0, 1, 1, 0], [10, -15, 0, 0, 1, 1, 1], [22, -7, 2, 6], [34, 2, 3, -6], [46, 10, 2, 6], [54, 14, 0, 0], [60, 14, 0, 0, -1, 1], [72, 4, 3, -6, -1, 1], [84, -6, 2, 6, -1, 1], [93, -14, 0, 0, -1, 1, 1], [100, -15, 0, 0, -1, 1, 0]], ALL(man(BLUE, YELLOW), function (g) { ln(g, [2, -7, 9, -12]); ln(g, [9, -12, 9, -9]); add(g, YELLOW, pg(g, [6, -9, 12, -9, 12, -1, 6, -1])); }), { size: 1.1 });
  }, function (a) { // a ship keeps clear of the rock
    var f = [], i; for (i = 0; i <= 8; i++) f.push([i * 12.5, 84 * i / 8, 14 * Math.sin(Math.PI * i / 8), i % 2 ? 6 : -6, 1, 1, i % 8 ? 1 : 0]); a.k(-42, 10, f, function (g) { boat(g, BLUE); }, { size: 1.2 });
  }, function (a) { // something under it wants the lamp
    [[-34, 1, 0], [32, -1, 5]].forEach(function (q) { a.pop(q[0], 12, 0, 36, function (g) { add(g, '#8A5AA8', B.P(g, ['M', -5 * q[1], 6, 'Q', -9 * q[1], -16, 2 * q[1], -22, 'Q', 9 * q[1], -26, 5 * q[1], -31, 'Q', 13 * q[1], -29, 10 * q[1], -21, 'Q', 6 * q[1], -14, 6 * q[1], 6, 'z'])); add(g, PAPER, el(g, 0, -6, 1.6, 1.6) + el(g, 0, -12, 1.5, 1.5) + el(g, 4 * q[1], -18, 1.4, 1.4)); }, [[34 + q[2], 0, 0, 9], [48 + q[2], 0, 0, -9], [62 + q[2], 0, 0, 7]], { w: 20 }); });
  });
  acts('e6', function (a) { // a kite, flown from the very top
    a.k(0, -112, [[0, 0, 0, 40, 1, 1, 0], [10, 0, 0, 30, 1, 1, 1], [28, 0, 0, -8], [44, 0, 0, 26], [60, 0, 0, -14], [76, 0, 0, 20], [92, 0, 0, 34, 1, 1, 1], [100, 0, 0, 44, 1, 1, 0]], function (g) { ln(g, [0, 0, -30, -26]); add(g, RED, pg(g, [-30, -26, -40, -28, -42, -44, -28, -38])); add(g, YELLOW, pg(g, [-30, -26, -28, -38, -42, -44])); ln(g, [-30, -26, -26, -18, -31, -13, -26, -6]); add(g, BLUE, pg(g, [-28, -16, -22, -18, -23, -13])); });
  }, function (a) { // the needle hunts for north
    a.s(0, -94, [[24, 0, 0, 260], [40, 0, 0, 170], [54, 0, 0, 230], [66, 0, 0, 190], [78, 0, 0, 215], [90, 0, 0, 205]], function (g) { add(g, RED, pg(g, [-3, 0, 3, 0, 0, -20])); add(g, PAPER, pg(g, [-3, 0, 3, 0, 0, 20])); add(g, 'k', el(g, 0, 0, 1.6, 1.6)); }, { stay: 1 });
  }, function (a) { // footsteps, with nobody in them
    var i; for (i = 0; i < 8; i++) { var t = i / 7, s = 6 + i * 9; a.k(-38 + 76 * t, 6 + 16 * (1 - Math.abs(2 * t - 1)) + (i % 2 ? 3 : -2), [[0, 0, 0, 80, 1, 1, 0], [s, 0, 0, 80, 1.3, 1.3, 0], [s + 5, 0, 0, 80, 1, 1, 1], [s + 26, 0, 0, 80, 1, 1, 1], [Math.min(99, s + 34), 0, 0, 80, 1, 1, 0], [100, 0, 0, 80, 1, 1, 0]], function (g) { add(g, 'k', el(g, 0, -1.6, 1.7, 2.6) + el(g, 0, 2.6, 1.2, 1.3)); }, { size: 1.5 }); }
  });
  acts('e7', function (a) { // a sea story, opened at the good part
    a.pop(-40, 14, 0, 26, function (g) { add(g, WATER, B.P(g, ['M', -15, 6, 'L', -15, -4, 'Q', -9, -10, -5, -3, 'Q', 0, -9, 5, -3, 'Q', 10, -9, 15, -4, 'L', 15, 6, 'z'])); put(0, -5, function (h) { boat(h, RED); }, 0.9)(g); }, [[34, 0, 0, 9], [44, 0, 1, -9], [54, 0, 0, 9], [64, 0, 0, 0]], { w: 18 });
    a.prop(-40, 16, function (g) { add(g, PAPER, B.P(g, ['M', 0, 2, 'Q', -9, -6, -20, -2, 'L', -20, 7, 'Q', -9, 4, 0, 11, 'Q', 9, 4, 20, 7, 'L', 20, -2, 'Q', 9, -6, 0, 2, 'z'])); ln(g, [0, 2, 0, 11]); });
  }, function (a) { // the bookworm surfaces
    var f = [[0, -14, 6, 0, 0.6, 0.6, 0], [10, -10, 4, 0, 0.8, 0.8, 1], [28, 0, 0, 0, 1, 1], [42, 0, 0, 14], [56, 0, 0, -10], [68, 0, 0, 10], [88, -10, 4, 0, 0.8, 0.8, 1], [100, -14, 6, 0, 0.6, 0.6, 0]]; a.k(40, -32, f, function (g) { add(g, TREE, B.P(g, ['M', -16, 8, 'Q', -8, 9, -5, 2, 'Q', -3, -10, 5, -9, 'Q', 12, -8, 10, -1, 'Q', 5, -4, 2, 3, 'Q', -3, 16, -16, 14, 'z'])); add(g, 'k', el(g, 5.6, -5, 1, 1)); add(g, 'ln', el(g, 5.6, -5, 2.6, 2.6)); add(g, RED, pg(g, [2, -8, 9, -10, 8, -15, 2, -13])); });
  }, function (a) { // the librarian and the ladder
    a.s(-44, 12, [[24, 10, 6], [40, 10, 6], [58, 18, 10], [80, 18, 10]], function (g) { ln(g, [-4, 0, 3, -58]); ln(g, [4, 0, 11, -58]); for (var i = 1; i < 9; i++) ln(g, [-4 + i * 0.8, -i * 6.4, 4 + i * 0.8, -i * 6.4]); }, { stay: 1 });
    a.k(-39, 2, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [24, 11, -4, 5], [32, 12, -13, -5], [40, 13, -22, 5], [58, 22, -30, -5], [80, 22, -30, 0, 1, 1], [93, 22, -30, 0, 1, 1, 1], [100, 22, -30, 0, 1, 1, 0]], ALL(man('#8A5AA8', 0), function (g) { add(g, YELLOW, pg(g, [-9, -9, -3, -9, -3, -2, -9, -2])); }), { size: 1.1 });
  });
  acts('e8', function (a) { // whatever lit the lantern has got out
    a.k(26, -84, [[0, 0, 0, 0, 0.2, 0.2, 0], [10, 0, 0, 0, 0.4, 0.4, 1], [26, -8, -14, 8, 1, 1], [42, -26, -8, -8, 1, 1.08], [58, -38, 10, 8, 1, 0.94], [74, -24, 26, -8, 1, 1.08], [90, -44, 40, 0, 1, 1, 1], [100, -52, 44, 0, 1, 1, 0]], function (g) { add(g, PAPER, B.P(g, ['M', -8, 9, 'Q', -11, -12, 0, -12, 'Q', 11, -12, 8, 9, 'L', 4, 5, 'L', 0, 10, 'L', -4, 5, 'z'])); add(g, 'k', el(g, -3, -3, 1.6, 2.2) + el(g, 3, -3, 1.6, 2.2) + el(g, 0, 2.4, 1.7, 1.2)); }, { size: 1.1 });
  }, function (a) { // a raven takes the arm
    a.k(20, -122, [[0, -46, -26, 0, 1, 1, 0], [10, -38, -22, 0, 1, 1, 1], [32, 0, 0, 0], [40, 0, 0, 0, 1, 0.86], [48, 0, 0, 0, 1, 1], [56, 0, 0, 16], [64, 0, 0, 0], [70, 0, 0, 16], [78, 0, 0, 0], [94, 30, -26, -16, 1, 1, 1], [100, 38, -32, -16, 1, 1, 0]], P.bird('#3A2F5B'), { size: 1.2 });
  }, function (a) { // a hand from under the moss
    a.pop(-22, 14, 0, 22, function (g) { add(g, PAPER, B.P(g, ['M', -3, 6, 'L', -3, -8, 'Q', -7, -10, -7, -15, 'L', -4.6, -15, 'L', -3.4, -11, 'L', -3, -19, 'L', -0.8, -19, 'L', -0.2, -12, 'L', 0.8, -20, 'L', 3, -20, 'L', 3, -12, 'L', 5, -18, 'L', 7, -17, 'Q', 6, -9, 3, -7, 'L', 3, 6, 'z'])); ln(g, [-3, -3, 3, -3]); }, [[34, 0, 0, 20], [44, 0, 0, -16], [54, 0, 0, 20], [64, 0, 0, -12]], { w: 14 });
  });
  acts('e9', function (a) { // the hook, for the comic who will not stop
    a.k(-22, 26, [[0, 4, -2, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [18, 0, 0, 12], [28, 0, 0, -12], [38, 0, 0, 12], [48, 0, 0, 0], [54, 0, 0, 16], [78, -36, -5, 26, 1, 1, 1], [90, -48, -7, 26, 1, 1, 0], [100, -48, -7]], ALL(man(YELLOW, RED), function (g) { ln(g, [-3, -7, -9, -11]); ln(g, [3, -7, 9, -12]); add(g, 'k', el(g, 0.6, -9.6, 1.3, 1.5)); }), { size: 1.4 });
    a.k(-22, 17, [[0, -52, -7, 0, 1, 1, 0], [26, -44, -6, 0, 1, 1, 1], [48, 4, 0, 0], [54, 0, 0, 0], [78, -36, -5, 0, 1, 1, 1], [90, -48, -7, 0, 1, 1, 0], [100, -48, -7]], function (g) { add(g, 'ln', B.P(g, ['M', -34, 1, 'L', 0, 1, 'Q', 6, 1, 6, -5, 'Q', 5, -11, -1, -9])); });
  }, function (a) { // the star steps out for a bow
    a.k(-18, 0, [[0, 0, 0, 0, 0.8, 0.8, 0], [10, 0, 0, 0, 0.9, 0.9, 1], [28, -8, 10, 0, 1.2, 1.2], [42, -8, 10, 46], [56, -8, 10, 46], [68, -8, 10, 0], [90, 0, 0, 0, 0.9, 0.9, 1], [100, 0, 0, 0, 0.8, 0.8, 0]], ALL(function (g) { add(g, '#8A5AA8', pg(g, [-3, -10, 3, -10, 8, 0, -8, 0])); }, man(YELLOW, 0), function (g) { add(g, 'k', pg(g, [-6, -14.6, 6, -14.6, 6, -16, 3, -16, 3, -22, -3, -22, -3, -16, -6, -16])); }));
  }, function (a) { // roses from the stalls
    [[-46, 26, -16, 4, 0], [44, 24, 2, 12, 16], [-30, 34, -8, 8, 32]].forEach(function (q) { a.toss(q[0], q[1], q[2], q[3], 40, function (g) { ln(g, [0, 0, 0, 11]); ln(g, [0, 6, 3, 4]); add(g, RED, el(g, 0, -2, 3.6, 3.4)); add(g, 'ln', el(g, 0.4, -2, 1.5, 1.4)); }, { from: 4 + q[4], to: 42 + q[4], spin: 420, end: 0 }); });
  });
  // ---- 11
  acts('polis', function (a) { // the colours go up over the roof
    var y = a.t(-25, -37, -57, -50), h = 20; a.play('wave'); a.prop(0, y, function (g) { ln(g, [0, 0, 0, -h]); add(g, YELLOW, el(g, 0, -h, 1.6, 1.6)); });
    a.s(0, y - 1, [[20, 0, 0], [50, 0, 9 - h], [62, 0, 9 - h, 0, 0.8, 1], [72, 0, 9 - h, 0, 1, 1], [82, 0, 9 - h, 0, 0.85, 1]], function (g) { add(g, RED, pg(g, [0, -8, 14, -8, 11, -4, 14, 0, 0, 0])); }, { stay: 1 });
  }, function (a) { // the mayor cuts a ribbon
    var x = a.t(-12, -14, -18, -14), y = a.t(18, 21, 23, 24); a.s(x - 8, y - 6, [[46, 0, 0, 0], [58, -1, 0, 74]], function (g) { ln(g, [0, 0, 9, 1]); add(g, RED, pg(g, [0, -1, 9, 0, 9, 2.4, 0, 1.6])); }, { stay: 1 }); a.s(x + 10, y - 3, [[46, 0, 0, 0], [58, 1, 0, -74]], function (g) { ln(g, [0, 0, -9, -1.6]); add(g, RED, pg(g, [0, -1, -9, -2.4, -9, 0, 0, 1.6])); }, { stay: 1 });
    a.prop(x + 1, y - 5, ALL(man(BLUE, 'k'), function (g) { add(g, YELLOW, el(g, 0, -4.6, 1.8, 1.8)); })); a.s(x + 1, y - 9, [[24, 0, 0, 20], [34, 0, 0, -10], [44, 0, 4, 20], [54, 0, 4, -10], [70, 0, 0, 10]], function (g) { ln(g, [-1, 0, 2, 8]); ln(g, [2, 0, -1, 8]); add(g, YELLOW, el(g, -2, -1.4, 1.8, 1.8) + el(g, 2.6, -1.4, 1.8, 1.8)); });
  }, function (a) { // in they file to have their say
    var x = a.t(-9, -11, -13, -18), y = a.t(4.9, 6, 7.1, 7), i; for (i = 0; i < 3; i++) { var s = i * 15; a.k(x, y, [[0, -20, 12, 0, 1, 1, 0], [s, -20, 12, 0, 1, 1, 0], [s + 8, -16, 9.6, 6, 1, 1, 1], [s + 18, -10, 5, -6], [s + 28, -5, 3, 6], [s + 40, 1, 0, 0, 0.9, 0.9, 1], [s + 48, 3, -1, 0, 0.8, 0.8, 0], [100, 3, -1]], man([RED, TREE, YELLOW][i], i % 2 ? MUTED : 0), { size: 0.85 }); }
  });
  acts('demos', play('bob', 'flow', 'flick'), function (a) { // one vote, one slot
    var top = a.t(-17, -33, -46, -66), x = a.t(-16, -20, -24, -30); a.k(x, a.t(4, 6, 6, 4), [[0, 0, 0, 0, 1, 1, 0], [10, 0, 0, 0, 1, 1, 1], [50, -x - 3, top - 10, 200, 1, 1, 1, 'ease-out'], [58, -x, top - 12, 360], [70, -x, top - 4, 360], [84, -x, top + 3, 360, 1, 0.1, 1], [90, -x, top + 3, 360, 1, 0, 0], [100, -x, top + 3, 360]], function (g) { add(g, PAPER, pg(g, [-5, -4, 5, -4, 5, 4, -5, 4])); add(g, 'ln', pl(g, [-2.6, 0, -0.6, 2, 3, -2.4])); });
  }, function (a) { // all those in favour
    var y = a.t(16, 24, 28, 28), i; for (i = 0; i < 4; i++) { a.prop(-18 + i * 12, y - (i % 2) * 3, man([YELLOW, TREE, PINK, BLUE][i], 0), { size: 0.85 }); a.s(-15 + i * 12, y - 7 - (i % 2) * 3, [[12 + i * 9, 0, 3, 90], [24 + i * 9, 0, 0, -10], [52 + i * 6, 0, 0, 10], [66 + i * 5, 0, 0, -6]], function (g) { ln(g, [0, 0, 0, -8]); add(g, PAPER, pg(g, [-3, -14, 3, -14, 3, -7, -3, -7])); add(g, 'ln', pl(g, [-1.6, -10.6, -0.4, -9.2, 1.8, -12.4])); }); }
  });
  acts('jus', play('swing'), function (a) { // order, order
    var x = a.t(-22, -26, -30, -30), y = a.t(17, 21, 24, 26); a.prop(x, y, function (g) { add(g, DIRT, el(g, 0, -1.4, 7, 3)); add(g, DIRT, el(g, 0, -3.6, 5.6, 2.4)); }); a.s(x + 15, y - 7, [[18, 0, 0, 38], [28, 0, 0, -8], [40, 0, 0, 34], [50, 0, 0, -8], [62, 0, 0, 34], [72, 0, 0, -8]], function (g) { ln(g, [0, 0, -14, 0]); add(g, '#8A5A3C', pg(g, [-19, -5, -11, -5, -11, 5, -19, 5])); add(g, YELLOW, pg(g, [-19, -1.4, -11, -1.4, -11, 1.4, -19, 1.4])); });
  }, function (a) { // two wigs, two opinions
    var x = a.t(6, 6, 6, 8), y = a.t(20, 22, 25, 27), wig = function (d) { return ALL(man('k', 0), function (g) { add(g, PAPER, el(g, -2.8, -9, 1.5, 1.8) + el(g, 2.8, -9, 1.5, 1.8) + el(g, 0, -13, 3, 1.6)); ln(g, [d * 2.6, -6, d * 8, -8]); }); };
    a.s(x - 9, y, [[18, 3, 0, 14], [30, 0, 0, 0], [46, -1, 0, -8], [62, 3, 0, 14], [74, 0, 0, 0]], wig(1)); a.s(x + 9, y, [[18, 1, 0, 8], [30, 0, 0, 0], [46, -3, 0, -14], [62, 1, 0, 8], [74, -3, 0, -14]], wig(-1));
  });
  acts('anthrop', function (a) { a.move('flick', [[0], [16, 0, 0, 0, 1.5, 1.7], [30, 0, 0, 0, 1.2, 1.3], [46, 0, 0, 8, 1.7, 2], [62, 0, 0, -8, 1.3, 1.4], [78, 0, 0, 0, 1.4, 1.6], [100, 0, 0, 0, 1, 1]]); }, function (a) { // the giant has his chest scrubbed
    var top = a.t(-24, -36, -52, -70), x = a.t(-4, -6, -8, -12); a.hoist(x, a.t(4, 2, 2, 4), a.t(16, 24, 34, 46), top, 15, ALL(function (g) { ln(g, [-7, 0, 0, -15]); ln(g, [7, 0, 0, -15]); }, man(BLUE, YELLOW), function (g) { add(g, DIRT, pg(g, [-7, -1, 7, -1, 7, 1.6, -7, 1.6])); ln(g, [3, -7, 8, -9]); add(g, PAPER, pg(g, [6.6, -12, 10, -11, 9.4, -7.4, 6, -8.4])); }));
  }, function (a) { // a visitor strikes the same pose
    var x = a.t(-22, -24, -28, 8), y = a.t(12, 14, 17, 20); a.prop(x, y, man(RED, 0)); a.s(x + 2.4, y - 7, [[18, 0, 0, 100], [34, 0, 0, 20], [44, 0, 0, 28], [54, 0, 0, 20], [80, 0, 0, 20]], function (g) { ln(g, [0, 0, 0, -10]); add(g, PINK, B.P(g, ['M', -2.6, -13, 'Q', 0, -19, 2.6, -13, 'z'])); add(g, YELLOW, pg(g, [-2.4, -13, 2.4, -13, 0, -7])); });
  });
  acts('poly', play('swing'), function (a) { // everyone has a look
    [1, 2, 3].forEach(function (n, i) { var w = a.win(n - 1 + (a.T > 2 ? i : 0)), s = i * 12; a.k(w[0], w[1] + 2, [[0, 0, 3, 0, 0.6, 0.6, 0], [s, 0, 3, 0, 0.6, 0.6, 0], [s + 8, 0, 1, 0, 0.8, 0.8, 1], [s + 18, 0, -1, -10, 1, 1], [s + 30, 0, -1, 10], [s + 42, 0, -1, -10], [s + 54, 0, 1, 0, 0.8, 0.8, 1], [s + 62, 0, 3, 0, 0.6, 0.6, 0], [100, 0, 3]], ALL(function (g) { add(g, [RED, TREE, BLUE][i], pg(g, [-3.6, -1, 3.6, -1, 3.6, 3, -3.6, 3])); }, function (g) { add(g, CAP, el(g, 0, -3.4, 2.9, 3)); ln(g, [3, 0, 6.4, -4]); })); });
  }, function (a) { // and all the children at once
    var d = a.door(), i; for (i = 0; i < 5; i++) { var s = i * 9; a.k(d[0], d[1], [[0, 0, 0, 0, 0.7, 0.7, 0], [s, 0, 0, 0, 0.7, 0.7, 0], [s + 5, -2, 2, 0, 0.9, 0.9, 1], [s + 14, 4, 11, 8, 1, 1], [s + 22, 14, 12, -8], [s + 30, 24, 15, 8], [s + 38, 32, 15, -8, 1, 1, 1], [s + 46, 40, 17, 0, 1, 1, 0], [100, 40, 17]], man([RED, YELLOW, BLUE, TREE, PINK][i], 0), { size: 0.6 }); }
  });

  // ---- 12
  acts('theos', function (a) { // he is in a mood
    var y = a.t(-40, -58, -76, -76), x = a.t(2, 0, 0, -20), h = a.t(22, 21, 21, 30); a.play('flick', 'blink'); a.s(x, y, [[24, 0, 0, 0, 1, 1], [32, 1, 0, 0, 1.06, 1.06], [44, -1, 0], [56, 1, 0, 0, 1.06, 1.06], [78, 0, 0, 0, 1, 1]], function (g) { add(g, MUTED, B.P(g, ['M', -13, 5, 'Q', -19, 3, -14, -2, 'Q', -14, -8, -7, -7, 'Q', -2, -13, 4, -8, 'Q', 12, -10, 13, -3, 'Q', 18, 2, 12, 5, 'z'])); });
    [28, 54].forEach(function (s) { a.k(x + 1, y + 4, [[0, 0, 0, 0, 1, 0.1, 0], [s, 0, 0, 0, 1, 0.1, 0], [s + 4, 0, 0, 0, 1, 1, 1], [s + 13, 0, 0, 0, 1, 1, 1], [s + 18, 0, 0, 0, 1, 1, 0], [100, 0, 0]], function (g) { add(g, YELLOW, pg(g, [-2, 0, 5, 0, 2, h * 0.38, 7, h * 0.38, -3, h, 0, h * 0.55, -5, h * 0.55])); }); });
  }, function (a) { // the long way up to say sorry
    var p = a.t([[-18, 14], [-10, 16], [-2, 14], [2, 9]], [[17, 8], [6, -5], [11, -13], [5, -21]], [[22, 8], [9, -8], [14, -17], [5, -33]], [[28, 8], [11, -14], [17, -24], [6, -48]]), i, j, n; for (n = 0; n < 2; n++) { var f = [[0, 0, 0, 0, 1, 1, 0]]; for (i = 0; i < 4; i++) f.push([10 + n * 14 + i * 20, p[i][0] - p[0][0], p[i][1] - p[0][1], i % 2 ? 7 : -7, 1 - i * 0.08, 1 - i * 0.08, 1]); f.push([88 + n * 5, p[3][0] - p[0][0], p[3][1] - p[0][1], 0, 0.76, 0.76, 1], [100, p[3][0] - p[0][0], p[3][1] - p[0][1], 0, 0.7, 0.7, 0]); a.k(p[0][0], p[0][1], f, man(n ? BLUE : PAPER, 0, n ? 0 : P.stick(9)), { size: 0.8 }); }
  }, function (a) { // his eagle goes round the peak
    var r = a.t(26, 24, 26, 30), y = a.t(-16, -26, -42, -44), half = function (from, s) { var i, f = [[0, r * Math.cos(from), r * 0.4 * Math.sin(from), 0, 1, 1, 0]]; if (s) f.push([s - 1, r * Math.cos(from), r * 0.4 * Math.sin(from), 0, 1, 1, 0]); for (i = 0; i <= 6; i++) { var t = from + Math.PI * i / 6; f.push([s + 1 + i * 8, r * Math.cos(t), r * 0.4 * Math.sin(t) - (i % 2) * 2, s ? -6 : 6, s ? 1 : -1, i % 2 ? 0.8 : 1, 1]); } f.push([s + 50, r * Math.cos(from + Math.PI), 0, 0, s ? 1 : -1, 1, 0]); if (!s) f.push([100, -r, 0]); return f; };
    a.k(0, y, half(0, 0), P.bird(DIRT), { size: 1.3 }); a.k(0, y, half(Math.PI, 50), P.bird(DIRT), { size: 1.1, back: 1 });
  });
  acts('sacer', play('swing'), function (a) { // the censer goes to and fro
    var x = a.t(-16, -14, -18, -8), y = a.t(20, 22, 24, 25); a.prop(x, y, ALL(function (g) { add(g, PAPER, pg(g, [-3, -8, 3, -8, 5, 0, -5, 0])); add(g, RED, pg(g, [-1, -8, 1, -8, 1.4, 0, -1.4, 0])); }, man(PAPER, 0), function (g) { ln(g, [2.6, -7, 7, -9]); }));
    a.s(x + 7, y - 9, [[18, 0, 0, 42], [34, 0, 0, -42], [50, 0, 0, 42], [66, 0, 0, -42], [82, 0, 0, 20]], function (g) { ln(g, [0, 0, 0, 7]); add(g, YELLOW, B.P(g, ['M', -3, 7, 'Q', 0, 3, 3, 7, 'Q', 3, 12, 0, 12, 'Q', -3, 12, -3, 7, 'z'])); }); [20, 46].forEach(function (s, i) { a.k(x + 7, y - 2, [[0, 0, 0, 0, 0.4, 0.4, 0], [s, i ? 5 : -5, 0, 0, 0.4, 0.4, 0], [s + 8, i ? 5 : -5, -3, 0, 0.8, 0.8, 0.9], [s + 40, i ? 9 : -7, -16, 0, 1.5, 1.5, 0], [100, 0, -16]], function (g) { add(g, PAPER, el(g, 0, 0, 3, 3)); }); });
  }, function (a) { // candles, two by two
    var y = a.t(16, 20, 22, 23), i; for (i = 0; i < 4; i++) a.go(-34 + i * 9, y - 6 + i * 2, 0 + i * 9, y + i * 2, ALL(man(i % 2 ? RED : PAPER, 0), function (g) { ln(g, [2, -6, 5, -7]); add(g, PAPER, pg(g, [4, -12, 6, -12, 6, -5, 4, -5])); add(g, YELLOW, B.P(g, ['M', 5, -17, 'Q', 7.4, -13, 5, -12, 'Q', 2.6, -13, 5, -17, 'z'])); }), 4, 1.4, { size: 0.78 });
  });
  acts('fid', function (a) { // two hands through the stone
    var y = a.t(9, 11, 12, 8), h = a.t(1, -4, -7, -16), u = a.t(1, 1, 1, 1.2); [-1, 1].forEach(function (d) { a.s(d * a.t(16, 17, 19, 21), y + 5, [[24, -d * 4, -2, -d * 5], [40, -d * 4, -2, -d * 5], [48, -d * 4, -4, -d * 5], [56, -d * 4, -2, -d * 5], [64, -d * 4, -4, -d * 5], [76, -d * 4, -2, -d * 5]], man(d > 0 ? RED : BLUE, d > 0 ? YELLOW : 0), { size: u });
      a.s(d * a.t(12, 13, 15, 16), y - a.t(3, 4, 5, 6), [[24, 0, 0, 0], [40, 0, 0], [48, 0, -2], [56, 0, 0], [64, 0, -2], [76, 0, 0]], function (g) { var ex = -d * a.t(11, 12, 14, 15), ey = h - (y - a.t(3, 4, 5, 6)); add(g, 'ln', B.P(g, ['M', 0, 0, 'Q', ex * 0.5, 1, ex, ey])); add(g, CAP, el(g, ex, ey, 2.2, 1.9)); }); });
  }, function (a) { // the knot is tied
    var h = a.t(1, -4, -7, -16), w = a.t(8, 9, 10, 11); a.play('wave', 'beat'); a.k(0, h, [[0, 0, 0, 0, 0.05, 1, 0], [8, 0, 0, 0, 0.1, 1, 1], [34, 0, 0, 0, 1, 1], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, YELLOW, B.P(g, ['M', -w, -3, 'Q', 0, 3, w, -3, 'L', w, 1, 'Q', 0, 7, -w, 1, 'z'])); });
    a.k(0, h + 3, [[0, 0, 0, 0, 0.1, 0.1, 0], [34, 0, 0, 0, 0.1, 0.1, 0], [40, 0, 0, 0, 0.5, 0.5, 1], [54, 0, 0, 0, 1.2, 1.2], [62, 0, 0, 6, 1, 1], [72, 0, 0, -6], [82, 0, 0, 4], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, YELLOW, pg(g, [0, 0, -4, 10, -1, 9, 1, 11]) + pg(g, [0, 0, 5, 9, 3, 10, 6, 11])); add(g, YELLOW, el(g, -4, -1, 4, 2.6) + el(g, 4, -1, 4, 2.6)); add(g, YELLOW, el(g, 0, 0, 1.8, 1.8)); });
  }, function (a) { // the one who always waits
    var x = a.t(-20, -20, -8, -10), y = a.t(14, 16, 21, 22); a.k(x, y, [[0, -18, 5, 0, 1, 1, 0], [8, -15, 4, 0, 1, 1, 1], [16, -10, 0, -8], [24, -5, 1, 6], [32, 0, 0, 0], [40, 0, 0, -16], [92, 0, 0, -16, 1, 1, 1], [100, 0, 0, -16, 1, 1, 0]], function (g) { P.beast(DIRT, 6, 5, { ears: 3, nose: 1 })(g); });
    a.k(x - 6, y - 5, [[0, 0, 0, 0, 1, 1, 0], [36, 0, 4, 0, 1, 1, 0], [42, 0, 3, -30, 1, 1, 1], [50, 0, 3, 30], [58, 0, 3, -30], [66, 0, 3, 30], [74, 0, 3, -30], [82, 0, 3, 30], [92, 0, 3, 0, 1, 1, 1], [100, 0, 3, 0, 1, 1, 0]], function (g) { ln(g, [0, 0, -4, -6]); });
  });
  acts('bible', play('swing'), function (a) { // a barrel for the cellar
    var y = a.t(15, 19, 22, 23), x = a.t(-22, -20, -20, -14); a.k(x, y - 5, [[0, 0, 0, 0, 1, 1, 0], [8, 3, 1, 40, 1, 1, 1], [90, 40, 8, 620, 1, 1, 1], [100, 44, 9, 680, 1, 1, 0]], function (g) { add(g, DIRT, el(g, 0, 0, 5.6, 5.6)); add(g, 'ln', el(g, 0, 0, 3.6, 3.6)); ln(g, [-3.4, 0, 3.4, 0]); ln(g, [0, -3.4, 0, 3.4]); }, { ease: 'linear' });
    a.go(x - 11, y - 2, x + 33, y + 7, ALL(man('#8A5A3C', 0), function (g) { ln(g, [2, -6, 7, -5]); add(g, '#8A5A3C', B.P(g, ['M', -3.6, -7, 'Q', -4, -14, 0, -14.6, 'Q', 1, -14, -1, -11, 'Q', -2, -8, -1, -7, 'z'])); }), 6, 1.4);
  }, function (a) { // the brothers' cabbages want hoeing
    var x = a.t(18, 20, 24, 18), y = a.t(15, 18, 19, 22); a.prop(x, y, man('#8A5A3C', DIRT)); a.s(x - 2, y - 7, [[20, 0, 0, 20], [30, 0, 0, -26], [44, 0, 0, 20], [54, 0, 0, -26], [68, 0, 0, 20], [78, 0, 0, -26]], function (g) { ln(g, [2, -4, -12, 9]); ln(g, [-12, 9, -9, 11]); });
    [0, 1, 2].forEach(function (i) { a.k(x - 9 - i * 6, y + 4 - i * 3, [[0, 0, 0, 0, 0.1, 0.1, 0], [18 + i * 20, 0, 0, 0, 0.1, 0.1, 0], [28 + i * 20, 0, 0, 0, 1.2, 1.2, 1], [36 + i * 20, 0, 0, 0, 1, 1, 1], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, TREE, el(g, 0, -2, 3.4, 2.8)); add(g, 'ln', B.P(g, ['M', -2, -1, 'Q', 0, -5, 2, -1])); }); });
  });
  acts('pan', function (a) { // noon comes in by the hole in the roof
    var y = a.t(-23, -28.5, -33, -41), x = a.t(-4, -4, -4, -4); a.k(x, y, [[0, 0, 0, -34, 0.4, 1, 0], [10, 0, 0, -34, 0.6, 1, 0.5], [30, 0, 0, -14, 1, 1, 0.9], [50, 0, 0, 6, 1.1, 1, 0.9], [72, 0, 0, 26, 0.9, 1, 0.9], [90, 0, 0, 38, 0.6, 1, 0.5], [100, 0, 0, 40, 0.4, 1, 0]], function (g) { g.q = 1; add(g, YELLOW, pg(g, [-2.4, 0, 2.4, 0, 9, -38, -9, -38])); g.q = 0; }, { ease: 'linear' }); a.s(x, y, [[30, 0, 0, 0, 1.15, 1.15], [50, 0, 0, 0, 1.3, 1.3], [72, 0, 0, 0, 1.15, 1.15]], function (g) { add(g, YELLOW, el(g, 0, 0, 3.4, 1.5)); });
  }, function (a) { // a senator with something to announce
    var q = a.t([-4, 0], [12, 9], [15, 11], [16, 9]); a.out(q[0], q[1], a.t(2, 8, 9, 9), a.t(12, 7, 8, 9), ALL(function (g) { add(g, PAPER, pg(g, [-3, -8, 3, -8, 5, 0, -5, 0])); }, man(PAPER, 0), function (g) { ln(g, [-3, -7, 4, -1]); ln(g, [3, -7, 7, -13]); add(g, TREE, el(g, -2.6, -12.4, 1.5, 1) + el(g, 0, -13.6, 1.5, 1) + el(g, 2.6, -12.4, 1.5, 1)); }), [[36, 0, 0, 8], [46, 0, 0, -6], [56, 0, 0, 8], [66, 0, 0, 0]]);
  }, function (a) { // one more god to find room for
    var y = a.t(16, 20, 22, 22); a.go(-32, y - 4, 14, y + 5, ALL(put(-9, 0, man(RED, 0)), put(9, 3, man(BLUE, 0)), function (g) { add(g, DIRT, pg(g, [-13, -9, 13, -6, 13, -3.6, -13, -6.6])); add(g, YELLOW, pg(g, [-3, -8, 4, -7, 3, -17, -2, -17])); add(g, YELLOW, el(g, 0.5, -20, 3, 3.2)); ln(g, [2.6, -15, 6, -21]); }), 6, 1.6, { size: 0.9 });
  });

  // ---- 13
  acts('pugn', play('wave', 'flick'), function (a) { // sword drill at the tent door
    var q = a.t([-4, 5], [-5, 5], [-5, 6], [-5, 2]); a.out(q[0], q[1], -12, a.t(8, 10, 5, 7), ALL(man(RED, MUTED), function (g) { add(g, BLUE, B.P(g, ['M', -8, -9, 'L', -3, -9, 'L', -3, -4, 'Q', -5.5, -1, -8, -4, 'z'])); ln(g, [3, -6, 6, -8]); add(g, PAPER, pg(g, [5, -7, 7, -9, 14, -17, 15, -18, 14, -15])); }), [[34, 3, 0, 24], [42, 0, 0, -14], [50, 3, 0, 24], [58, 0, 0, -14], [66, 2, 0, 10]]);
  }, function (a) { // the ram is given a swing
    var x = a.t(-16, -20, 24, 26), y = a.t(26, 28, 18, 23); a.s(x, y, [[18, -5, -2], [30, 7, 3], [42, -5, -2], [54, 7, 3], [66, -5, -2], [78, 7, 3]], ALL(put(-7, -2, man(RED, MUTED)), put(4, 2, man(RED, MUTED)), function (g) { add(g, DIRT, pg(g, [-14, -10, 12, -2, 12, 3, -14, -5])); add(g, MUTED, pg(g, [11, -3, 17, 0, 18, 2.4, 16, 4, 11, 3.6])); }), { size: 0.85 });
  });
  acts('frwar', play('boom', 'swing', 'wave'), function (a) { // the sentry walks the rampart
    var p = a.t([-15, 2, 24, 7], [-24, 3, 24, 5], [-24, 12, 22, 1], [-18, 13, 14, -3]), dx = p[2], dy = p[3], f = [[0, 0, 0, 0, 1, 1, 0]], i; for (i = 0; i <= 5; i++) f.push([8 + i * 7, dx * i / 5, dy * i / 5 - (i % 2 ? 1.6 : 0), i % 2 ? 5 : -5, 1, 1, 1]); f.push([50, dx, dy, 0, -1, 1]); for (i = 5; i >= 0; i--) f.push([92 - i * 7, dx * i / 5, dy * i / 5 - (i % 2 ? 1.6 : 0), i % 2 ? 5 : -5, -1, 1, 1]); f.push([100, 0, 0, 0, -1, 1, 0]);
    a.k(p[0], p[1], f, ALL(man(BLUE, 'k'), function (g) { ln(g, [3, -4, 5, -18]); add(g, MUTED, pg(g, [4, -17, 6, -17, 5.4, -22])); }), { size: 0.9 });
  }, function (a) { // the drummer beats to quarters
    var x = a.t(18, 28, 28, 26), y = a.t(18, 19, 22, 24); a.prop(x, y, ALL(man(BLUE, RED), function (g) { add(g, RED, pg(g, [-5, -6, 5, -6, 5, 0, -5, 0])); add(g, PAPER, el(g, 0, -6, 5, 2)); ln(g, [-5, -5, -2, 0]); ln(g, [2, 0, 5, -5]); })); [-1, 1].forEach(function (d) { var f = [], i; for (i = 0; i < 9; i++) f.push([12 + i * 9, 0, 0, (i + (d > 0 ? 1 : 0)) % 2 ? d * 46 : 0]); a.s(x + d * 4.5, y - 9, f, function (g) { ln(g, [0, 0, -d * 4, 2.6]); add(g, DIRT, el(g, -d * 4, 2.6, 1, 1)); }); });
  });
  acts('frang', play('flick'), function (a) { // another piece comes away
    var q = a.t([10, -12, 6, 12, 6], [14, -20, 7, 32, 4], [16, -30, 6, 48, 4], [18, -34, 6, 54, 2]); [[0, 1], [22, 0.75]].forEach(function (c, i) { var d = q[3], x = i ? -q[0] : q[0]; a.k(x, q[1] - i * 4, [[0, 0, 0, 0, c[1], c[1], 0], [6 + c[0], 0, 0, 0, c[1], c[1], 0], [10 + c[0], 0, 0, -8, c[1], c[1], 1], [16 + c[0], 0, 0, 10, c[1], c[1], 1, 'ease-in'], [44 + c[0], (i ? -1 : 1) * 9, d, 200, c[1], c[1]], [54 + c[0], (i ? -1 : 1) * 13, d - 6, 260], [62 + c[0], (i ? -1 : 1) * 16, d + 2, 320], [93, (i ? -1 : 1) * 16, d + 2, 320, c[1], c[1], 1], [100, (i ? -1 : 1) * 16, d + 2, 320, c[1], c[1], 0]], function (g) { add(g, steel, pg(g, [-5, -3, 0, -5, 5, -2, 4, 4, -3, 4])); }); });
  }, function (a) { // the lodgers leave by the top
    var y = a.t(-8, -18, -26, -40); [[-30, -20, 0], [6, -30, 8], [32, -16, 16], [-12, -28, 26]].forEach(function (q) { var i, f = [[0, 0, 6, 0, 0.5, 0.5, 0], [q[2], 0, 6, 0, 0.5, 0.5, 0]]; for (i = 1; i <= 6; i++) f.push([q[2] + i * 11, q[0] * i / 6 + (i % 2 ? 4 : -4), 6 + (q[1] - 6) * i / 6, i % 2 ? 12 : -12, 1, i % 2 ? 0.45 : 1, 1]); f.push([q[2] + 74, q[0] * 1.15, q[1] * 1.15, 0, 1, 1, 0]); if (q[2] < 26) f.push([100, q[0] * 1.15, q[1] * 1.15]); a.k(0, y, f, function (g) { add(g, 'k', B.P(g, ['M', 0, 2, 'Q', -2, 0, -4, 1, 'Q', -6, -1, -9, 0, 'Q', -7, -6, -2, -4, 'L', -1.4, -6, 'L', 0, -4.4, 'L', 1.4, -6, 'L', 2, -4, 'Q', 7, -6, 9, 0, 'Q', 6, -1, 4, 1, 'Q', 2, 0, 0, 2, 'z'])); }); });
  });
  acts('caed', play('drive', 'swing'), function (a) { // two on the long saw
    var x = a.t(4, 4, -2, -2), y = a.t(28, 30, 30, 30); a.prop(x, y, function (g) { ln(g, [-7, 0, -4, -7]); ln(g, [-3, 0, -7, -7]); ln(g, [4, 0, 7, -7]); ln(g, [8, 0, 4, -7]); add(g, DIRT, pg(g, [-11, -11, 11, -11, 11, -6, -11, -6])); add(g, PAPER, el(g, 11, -8.5, 1.8, 2.5)); });
    var f = [], b = [], i; for (i = 0; i < 7; i++) { f.push([14 + i * 12, i % 2 ? 4 : -4, i * 0.6]); b.push([14 + i * 12, i % 2 ? 2 : -2, 0, i % 2 ? 8 : -8]); } a.s(x, y - 12, f, function (g) { add(g, PAPER, pg(g, [-13, -3, 13, -3, 13, 0, 10, 1.6, 8, 0, 5, 1.6, 3, 0, 0, 1.6, -3, 0, -5, 1.6, -8, 0, -10, 1.6, -13, 0])); }); a.s(x - 18, y, b, man(RED, MUTED)); a.s(x + 18, y, b, man(TREE, YELLOW));
  }, function (a) { // timber
    var x = a.t(-30, -30, -34, -36), y = a.t(8, 4, 16, 20); a.k(x, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [20, 0, 0, -3], [30, 0, 0, 3], [38, 0, 0, -3, 1, 1, 1, 'ease-in'], [66, 0, 0, 78], [72, 0, 0, 70], [78, 0, 0, 78], [92, 0, 0, 78, 1, 1, 1], [100, 0, 0, 78, 1, 1, 0]], function (g) { add(g, DIRT, pg(g, [-1.8, 0, 1.8, 0, 1.4, -10, -1.4, -10])); add(g, TREE, pg(g, [-8, -8, 8, -8, 0, -20]) + pg(g, [-6.4, -15, 6.4, -15, 0, -26])); });
    a.k(x, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, DIRT, pg(g, [-2.6, 1, 2.6, 1, 2, -2, -2, -2])); });
  });
  acts('tome', play('drive'), function (a) { // post for the other half
    var w = a.t([-14, -5, 3, 4], [-18, -8, 5, 5], [-22, -20, 5, 3], [-24, -31, 6, -4]), dx = w[2] - w[0], dy = w[3] - w[1]; a.k(w[0], w[1], [[0, 0, 0, -20, 0.5, 0.5, 0], [10, 0, 0, -20, 0.8, 0.8, 1], [34, dx * 0.2 - 8, -10, -24, 1.2, 1.2], [58, dx * 0.6, dy * 0.6 + 10, 10, 1.3, 1.3], [84, dx, dy, -10, 0.8, 0.8, 1], [94, dx, dy, -10, 0.4, 0.4, 0], [100, dx, dy]], function (g) { add(g, PAPER, pg(g, [-9, -3, 9, 0, -9, 3, -5, 0])); ln(g, [-5, 0, 9, 0]); }, { size: 0.9 });
  }, function (a) { // the big scissors
    var x = a.t(-14, -16, -20, -14), y = a.t(18, 22, 24, 25); a.prop(x, y, man(BLUE, YELLOW)); [-1, 1].forEach(function (d) { a.s(x + 13, y - 8, [[16, 2, 1, d * 24], [26, 5, 2, d * 3], [38, 5, 2, d * 24], [48, 8, 3, d * 3], [60, 8, 3, d * 24], [70, 11, 4, d * 3], [82, 11, 4, d * 16]], function (g) { add(g, PAPER, pg(g, [0, d * 1.6, 15, 0, 0, -d * 1.2])); add(g, RED, el(g, -6, -d * 2.6, 3.4, 2.4)); ln(g, [-3, -d * 1.4, 0, 0]); }); });
  });

  // ---- 14
  acts('sci', play('puff', 'flick'), function (a) { // a drop too much
    var y = a.t(-17, -34, -48, -65), x = a.t(-2, 0, 0, 0), w = a.t(1, 1.2, 1.5, 1.9); a.s(x, y - 18, [[18, 0, 3], [30, 0, 0], [80, 0, 0]], function (g) { ln(g, [0, 0, 0, 9]); add(g, WATER, pg(g, [-1.6, -6, 1.6, -6, 1.2, 4, -1.2, 4])); add(g, RED, el(g, 0, -9, 3, 4)); });
    a.k(x, y - 8, [[0, 0, 0, 0, 1, 1, 0], [18, 0, 0, 0, 1, 1, 0], [22, 0, 0, 0, 1, 1, 1, 'ease-in'], [38, 0, 9, 0, 1, 1, 1], [40, 0, 9, 0, 1, 1, 0], [100, 0, 9]], function (g) { add(g, RED, B.P(g, ['M', 0, -4, 'Q', 3, 1, 0, 2, 'Q', -3, 1, 0, -4, 'z'])); });
    a.k(x, y + 1, [[0, 0, 0, 0, 0.1, 0.1, 0], [40, 0, 0, 0, 0.1, 0.1, 0], [46, 0, 0, 0, 0.6, 0.6, 1], [58, 0, 0, 0, 1.3, 1.5], [68, 0, 0, 0, 1.1, 1.1], [80, 0, 0, 0, 1.2, 1.3, 1], [100, 0, 4, 0, 1.1, 0.6, 0]], function (g) { add(g, PINK, B.P(g, ['M', -5, 8, 'Q', -9, 2, -5, -1, 'Q', -5, -7, 0, -6, 'Q', 5, -7, 5, -1, 'Q', 9, 2, 5, 8, 'Q', 3, 4, 0, 5, 'Q', -3, 4, -5, 8, 'z'])); }, { size: w });
  }, function (a) { // the machine is switched on
    var x = a.t(10, 14, 14, 14), y = a.t(20, 22, 24, 25); a.prop(x, y, function (g) { [-1, 1].forEach(function (d) { add(g, DIRT, pg(g, [d * 9 - 3, 0, d * 9 + 3, 0, d * 9 + 3, -3, d * 9 - 3, -3])); ln(g, [d * 9, -3, d * 9, -14]); add(g, '#B5552E', pg(g, [d * 9 - 2, -4, d * 9 + 2, -4, d * 9 + 2, -11, d * 9 - 2, -11])); ln(g, [d * 9 - 2, -7.6, d * 9 + 2, -7.6]); add(g, steel, el(g, d * 9, -16, 3.6, 3.6)); }); });
    [18, 34, 50, 66].forEach(function (s, i) { a.k(x, y - 16, [[0, 0, 0, 0, 1, 1, 0], [s, 0, 0, 0, 1, i % 2 ? -1 : 1, 0], [s + 2, 0, 0, 0, 1, i % 2 ? -1 : 1, 1], [s + 9, 0, 0, 0, 1, i % 2 ? -1.3 : 1.3, 1], [s + 11, 0, 0, 0, 1, i % 2 ? -1 : 1, 0], [100, 0, 0, 0, 1, i % 2 ? -1 : 1]], function (g) { add(g, 'lb', pl(g, [-6, 0, -3, -4, -1, 2, 2, -4, 3.4, 1, 6, 0])); }); });
  });
  acts('gnosis', play('bob'), function (a) { // a slow, wise wink
    var q = a.t([2.7, -17.7, 2.7], [4.4, -37, 4], [4.6, -56, 4.4], [5.6, -78, 5.4]); [[-1, [24, 44]], [1, [52, 74]]].forEach(function (c) { var t = c[1]; a.k(c[0] * q[0], q[1] - q[2] - 0.5, [[0, 0, 0, 0, 1, 0.05, 0], [10, 0, 0, 0, 1, 0.12, 1], [t[0] - 8, 0, 0, 0, 1, 0.12], [t[0], 0, 0, 0, 1, 1], [t[1], 0, 0, 0, 1, 1], [t[1] + 8, 0, 0, 0, 1, 0.12], [92, 0, 0, 0, 1, 0.12, 1], [100, 0, 0, 0, 1, 0.05, 0]], function (g) { add(g, DIRT, el(g, 0, q[2] + 0.5, q[2], q[2] + 0.3)); }); });
  }, function (a) { // light reading
    var y = a.t(18, 18, 23, 26), i; a.go(-32, y - 4, 26, y + 4, man(BLUE, 0), 7, 1.6); for (i = 0; i < 5; i++) { var f = [], j; for (j = 0; j <= 7; j++) f.push([n1(j * 100 / 7), 58 * j / 7 + (j % 2 ? 1 : -1) * i * 0.8, 8 * j / 7 - (j % 2 ? 1.6 : 0), (j % 2 ? 1 : -1) * i * 2, 1, 1, j % 7 ? 1 : 0]); (function (n) { a.k(-28, y - 9 - n * 3.6, f, function (g) { add(g, [RED, YELLOW, BLUE, TREE, PINK][n], pg(g, [-5.5, -1.8, 5.5, -1.8, 5.5, 1.8, -5.5, 1.8])); ln(g, [3, -1.8, 3, 1.8]); }); })(i); }
  });
  acts('anim', play('hoist'), function (a) { // more heat, and a wave
    var q = a.t([4, -14, 0.8], [4, -26, 1], [4, -34, 1.15], [10, -48, 1.3]); a.pop(q[0], q[1] + 1, 0, 9 * q[2], man(BLUE, YELLOW), [[34, 0, 0, 10], [48, 0, 0, -10], [62, 0, 0, 8]], { size: 0.65 * q[2], w: 7 });
    a.k(q[0], q[1] - 3 * q[2], [[0, 0, 0, 0, 0.3, 0.3, 0], [14, 0, 0, 0, 0.6, 0.5, 1], [28, 0, 0, 0, 1, 1.5], [40, 0, 0, 0, 0.8, 0.9], [54, 0, 0, 0, 1.1, 1.7], [68, 0, 0, 0, 0.8, 0.9], [82, 0, 0, 0, 0.7, 0.8, 1], [100, 0, 0, 0, 0.3, 0.3, 0]], function (g) { B.flame(g, 0, 0, 0.7); }, { size: q[2] });
  }, function (a) { // oh no, it got away
    var x = a.t(-18, -24, -24, -10), y = a.t(18, 20, 22, 26); a.s(x, y, [[22, 0, 0], [32, 0, -5], [40, 0, 0], [50, 0, -5], [58, 0, 0]], ALL(man(YELLOW, 0), function (g) { ln(g, [2.6, -6, 6, -13]); }), { size: 0.75 }); a.k(x + 5, y - 10, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [20, 0, 0, 8], [40, 4, -14, -8], [60, 1, -30, 8], [80, 6, -46, -8, 1, 1, 1], [96, 5, -58, 6, 1, 1, 0], [100, 5, -58]], function (g) { add(g, 'ln', B.P(g, ['M', 0, 0, 'Q', 2, -3, 0, -6])); add(g, RED, B.P(g, ['M', 0, -6, 'Q', -6, -11, -4.6, -15, 'Q', 0, -20, 4.6, -15, 'Q', 6, -11, 0, -6, 'z'])); });
  });
  acts('verus', play('swing', 'bob'), function (a) { // the mirror has a face of its own
    var q = a.t([0, -7, 0.75], [0, -35, 0.8], [0, -41, 1], [0, -53, 1.4]); a.k(q[0], q[1], [[0, 0, 0, 0, 0.7, 0.7, 0], [14, 0, 0, 0, 0.9, 0.9, 0.8], [30, 0, 0, -8, 1, 1, 1], [46, 0, 0, 8], [60, 0, 0, -6], [80, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 0.8, 0.8, 0]], function (g) { add(g, PAPER, el(g, 0, 0, 5.2, 7)); add(g, 'k', el(g, -2, -2, 0.7, 1.1)); ln(g, [1, -2, 3.2, -2]); ln(g, [-3, -4.6, -1, -4]); ln(g, [1, -5, 3, -5.4]); add(g, 'ln', B.P(g, ['M', -2.4, 2.4, 'Q', 0, 4.6, 2.6, 2])); }, { size: q[2] });
  }, function (a) { // whatever he does, so does the other
    var x = a.t(8, -4, -4, -4), y = a.t(24, 25, 26, 27); [-1, 1].forEach(function (d) { a.s(x + d * 9, y, [[18, 0, 0, d * 16], [30, 0, 0, 0], [40, 0, -7, 0], [50, 0, 0, 0], [62, -d * 3, 0, -d * 14], [74, 0, 0, 0]], ALL(man(d < 0 ? RED : '#E07A66', YELLOW), function (g) { ln(g, [d * 3, -7, d * 6, -12]); })); });
    a.prop(x, y + 2, function (g) { add(g, YELLOW, pg(g, [-1.6, 0, 1.6, 0, 1.6, -21, -1.6, -21])); add(g, WATER, pg(g, [-0.6, -2, 0.6, -2, 0.6, -19, -0.6, -19])); });
  });
  acts('demind', play('bob', 'swing'), function (a) { // where did the day go
    var q = a.t([2, -18.6, 3.1], [3, -19, 4.4], [5, -23, 5.4], [7, -34, 6.8]), f = [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [90, 0, 0, 1080, 1, 1, 1], [100, 0, 0, 1080, 1, 1, 0]], h = [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [90, 0, 0, 240, 1, 1, 1], [100, 0, 0, 240, 1, 1, 0]]; a.prop(q[0], q[1], function (g) { add(g, PAPER, el(g, 0, 0, q[2], q[2])); }); a.k(q[0], q[1], h, function (g) { ln(g, [0, 0, 0, -q[2] * 0.5]); }); a.k(q[0], q[1], f, function (g) { ln(g, [0, 0, 0, -q[2] * 0.82]); });
  }, function (a) { // the little pair waltz round
    var x = a.t(-4, -4, -4, -4), y = a.t(24, 24, 26, 26), f = [], i; for (i = 0; i <= 8; i++) { var t = Math.PI * 2 * i / 8; f.push([i * 11 + 4, 14 * Math.cos(t), 5 * Math.sin(t), 0, i % 2 ? 0.25 : (i % 4 ? -1 : 1), 1, i % 8 ? 1 : 0]); }
    a.k(x, y, [[0, 14, 0, 0, 1, 1, 0]].concat(f.slice(0), [[100, 14, 0, 0, 1, 1, 0]]), ALL(put(-3.4, 0, man(TREE, DIRT)), put(3.4, 0, ALL(function (g) { add(g, RED, pg(g, [-2, -7, 2, -7, 6, 0, -5, 0])); }, man(PAPER, RED))), function (g) { ln(g, [-2, -6, 3, -6]); }));
  });

  // ---- 15
  acts('nasc', play('bob'), function (a) { // special delivery
    var x = a.t(8, 8, 6, 5), y = a.t(-34, -46, -54, -72); a.k(x, y, [[0, -44, -20, -6, 1, 1, 0], [10, -36, -17, 6, 1, 0.9, 1], [24, -26, -14, -6, 1, 1], [38, -16, -12, 6, 1, 0.9], [52, -6, -9, 0, 1, 1], [84, 2, -7, 0, 1, 1, 1], [100, 8, -14, 0, 1, 1, 0]], function (g) { ln(g, [-8, 0, -15, 3]); add(g, PAPER, el(g, -2, 0, 7, 3.6)); add(g, 'k', pg(g, [-4, -2, -1, -11, 3, -2])); add(g, 'ln', B.P(g, ['M', 4, -1, 'Q', 9, -2, 10, -5])); add(g, PAPER, el(g, 11, -6, 2.4, 2.1)); add(g, YELLOW, pg(g, [13, -7, 20, -5, 13, -5])); });
    a.k(x, y, [[0, -44, -20, -6, 1, 1, 0], [10, -36, -17, 6, 1, 1, 1], [24, -26, -14, -10], [38, -16, -12, 10], [52, -6, -9, 0, 1, 1, 1, 'ease-in'], [66, -16, 4, 0, 1, 1, 1], [90, -16, 4, 0, 1, 1, 1], [100, -16, 4, 0, 1, 1, 0]], function (g) { add(g, PINK, B.P(g, ['M', 18, -5, 'Q', 12, 1, 14, 6, 'Q', 18, 9, 22, 6, 'Q', 24, 1, 18, -5, 'z'])); add(g, CAP, el(g, 18, 3, 2.2, 2.2)); });
  }, function (a) { // three open beaks
    var x = a.t(8, 8, 6, 6), y = a.t(-29, -41, -49, -65); [0, 1, 2].forEach(function (i) { a.pop(x - 5 + i * 5, y + (i === 1 ? 2 : 1), 0, 8, function (g) { add(g, PAPER, el(g, 0, -2, 2.6, 3)); add(g, YELLOW, pg(g, [-1.8, -4, -3, -8.6, 0, -5.6, 3, -8.6, 1.8, -4])); add(g, 'k', el(g, -1, -2.4, 0.5, 0.5) + el(g, 1.2, -2.4, 0.5, 0.5)); }, [[32 + i * 4, 0, 2], [40 + i * 4, 0, -1], [48 + i * 4, 0, 2], [56 + i * 4, 0, -1], [64, 0, 0]], { w: 5 }); });
  });
  var pond = function (a) { return a.T > 3 ? 9 : 12; };
  acts('plac', function (a) { // a leap out of the still water
    a.play('swing', 'drift'); var y = pond(a); a.k(-14, y, [[0, -9, 3, -70, 0.7, 0.7, 0], [10, -8, 0, -64, 1, 1, 1], [32, -4, -15, -24], [48, 1, -18, 10], [66, 6, -11, 50], [82, 9, 1, 74, 1, 1, 1], [90, 9, 4, 80, 0.6, 0.6, 0], [100, 9, 4]], P.fish(RED, 1.1), { ease: 'linear' });
  }, function (a) { // the frog tries both pads
    var y = pond(a), f = [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [20, 0, 0, 0, 1.15, 0.75], [30, 5, -11, 20, 0.9, 1.1], [42, 10, 2, 0, 1.15, 0.8], [50, 10, 2, 0, 1, 1], [58, 10, 2, 0, -1, 1], [64, 10, 2, 0, -1.15, 0.75], [74, 5, -11, -20, -0.9, 1.1], [86, 0, 0, 0, -1.15, 0.8], [93, 0, 0, 0, -1, 1, 1], [100, 0, 0, 0, -1, 1, 0]]; a.prop(-19, y, function (g) { add(g, TREE, el(g, 0, 0, 4.4, 2)); add(g, TREE, el(g, 10, 2.6, 4.4, 2)); });
    a.k(-19, y, f, function (g) { add(g, '#8CC63F', B.P(g, ['M', -4, 0, 'Q', -5, -4, 0, -5.4, 'Q', 5, -5, 4, 0, 'z'])); add(g, PAPER, el(g, 1, -6, 1.3, 1.3) + el(g, 3.4, -5.4, 1.3, 1.3)); });
  }, function (a) { // a toy boat finds a breeze
    var y = pond(a); a.k(-14, y, [[0, -9, 1, -4, 1, 1, 0], [10, -8, 1, 6, 1, 1, 1], [30, -4, 0, -6], [50, 0, 1, 6], [70, 4, 0, -6], [90, 8, 1, 4, 1, 1, 1], [100, 9, 1, 0, 1, 1, 0]], function (g) { ln(g, [0, 0, 0, -14]); add(g, PAPER, pg(g, [1, -14, 8, -4, 1, -3])); add(g, YELLOW, pg(g, [-1, -12, -5, -4, -1, -3])); add(g, RED, pg(g, [-7, -2, 7, -2, 4.6, 2, -5, 2])); });
  });
  acts('phil', play('swing', 'fly'), function (a) { // corn in the yard
    var y = a.t(20, 20, 22, 22); a.prop(-20, y, man(RED, YELLOW)); a.s(-17, y - 7, [[18, 0, 0, -40], [30, 0, 0, 20], [44, 0, 0, -40], [56, 0, 0, 20]], function (g) { ln(g, [0, 0, 6, 0]); }); [0, 1, 2].forEach(function (i) { a.s(-6 + i * 11, y + (i % 2) * 4 - 1, [[20 + i * 3, 0, 0, 34], [30 + i * 3, 0, 0, 0], [42 + i * 3, 1, 0, 34], [52 + i * 3, 1, 0, 0], [64 + i * 3, 2, 0, 34], [76 + i * 3, 2, 0, 0]], function (g) { ln(g, [0, 0, 0, -2]); add(g, PAPER, B.P(g, ['M', -7, -5, 'L', -2, -2, 'Q', 3, -1, 4, -6, 'Q', 3, -8, 1, -6.4, 'Q', -2, -4, -7, -5, 'z'])); add(g, PAPER, el(g, 3.4, -7.4, 1.9, 1.8)); add(g, YELLOW, pg(g, [5, -8, 7.6, -7, 5, -6.6])); }); });
  }, function (a) { // a letter for somebody dear
    var x = a.t(24, 24, 24, 24), y = a.t(16, 18, 20, 20), py = a.t(-28, -34, -44, -58); a.s(x, y, [[50, 0, 0], [60, 0, -5], [70, 0, 0], [80, 0, -3]], ALL(man(BLUE, 0), function (g) { ln(g, [-3, -7, -6, -13]); ln(g, [3, -7, 6, -13]); }));
    a.k(x - 3, y - 18, [[0, -26, py, 0, 1, 1, 0], [12, -20, py * 0.8, -6, 1, 0.8, 1], [26, -12, py * 0.55, 8, 1, 1], [40, -5, py * 0.25, -6, 1, 0.8], [54, 0, 0, 0, 1, 1, 1], [68, 10, -10, -10, 1, 0.8], [84, 24, -24, 0, 1, 1, 0], [100, 24, -24]], P.bird(PAPER)); a.k(x - 3, y - 14, [[0, -26, py, 0, 1, 1, 0], [12, -20, py * 0.8, 0, 1, 1, 1], [26, -12, py * 0.55, 8], [40, -5, py * 0.25, -8], [54, 0, 0, 0], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, PAPER, pg(g, [-4, 0, 5, 0, 5, 6, -4, 6])); add(g, RED, B.P(g, ['M', 0.5, 5, 'Q', -3, 2, -1, 1, 'Q', 0.5, 0.6, 0.5, 2, 'Q', 0.6, 0.6, 2, 1, 'Q', 4, 2, 0.5, 5, 'z'])); });
  });
  acts('frlove', play('drift', 'swing'), function (a) { // two in the swan, leaning in
    var x = a.t(-5, -15, -15, -15), y = a.t(10, 9, 9, 6); [-1, 1].forEach(function (d) { a.pop(x + d * 3.4, y, 0, 9, ALL(function (g) { add(g, d < 0 ? BLUE : PINK, el(g, 0, 0, 2.8, 4)); add(g, CAP, el(g, 0, -5, 2.5, 2.5)); }), [[34, -d * 1.2, 0, -d * 16], [58, -d * 1.2, 0, -d * 16], [68, 0, 0, 0]], { w: 8 }); });
  }, function (a) { // he has gone down on one knee
    var x = a.t(24, 22, 22, 16), y = a.t(20, 24, 26, 28); a.s(x, y, [[20, 0, 0, 0, 1, 1], [32, 0, 1, -10, 1, 0.82], [82, 0, 1, -10, 1, 0.82]], ALL(man(BLUE, 0), function (g) { ln(g, [-3, -6, -8, -8]); add(g, YELLOW, el(g, -9.6, -9, 1.8, 1.8)); add(g, WATER, pg(g, [-11, -11, -9.6, -13.6, -8.2, -11])); })); a.s(x - 18, y - 2, [[36, 0, 0, 0], [46, 0, 0, 14], [56, 0, 0, 8], [62, 0, -5, 0], [70, 0, 0, 0], [78, 0, -5, 0], [86, 0, 0, 0]], ALL(function (g) { add(g, PINK, pg(g, [-2, -7, 2, -7, 6, 0, -6, 0])); }, man(PINK, 0), function (g) { ln(g, [2, -6, 3, -9.6]); }));
  });
  acts('frfood', play('bob', 'blink'), function (a) { // a last swirl of cream
    var y = a.t(-10, -50, -40, -52), i; a.s(6, y - 8, [[18, 2, 2, 24], [32, -6, 1, 24], [46, 2, 0, 24], [60, -6, -1, 24], [74, 0, -3, 24]], function (g) { add(g, PAPER, B.P(g, ['M', -4, -14, 'Q', 0, -17, 4, -14, 'L', 1.4, 2, 'L', -1.4, 2, 'z'])); add(g, MUTED, pg(g, [-1.6, 1, 1.6, 1, 0.6, 6, -0.6, 6])); add(g, RED, pg(g, [-3, -10, 3, -10, 2.6, -7, -2.6, -7])); });
    for (i = 0; i < 3; i++) (function (n) { a.k(0, y + 6 - n * 3, [[0, 0, 0, 0, 0.1, 0.1, 0], [20 + n * 16, 0, 0, 0, 0.1, 0.1, 0], [24 + n * 16, 0, 0, 0, 0.4, 0.6, 1], [36 + n * 16, 0, 0, 0, 1, 1, 1], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, PAPER, B.P(g, ['M', -7 + n * 2, 0, 'Q', -8 + n * 2, -4, 0, -4.4, 'Q', 8 - n * 2, -4, 7 - n * 2, 0, 'Q', 0, 2, -7 + n * 2, 0, 'z'])); }); })(i);
  }, function (a) { // the mouse has had a slice
    var y = a.t(20, 25, 22, 26); a.go(-28, y - 4, 32, y + 3, ALL(function (g) { add(g, MUTED, B.P(g, ['M', -6, 0, 'Q', -6, -6, 1, -6, 'Q', 6, -5, 9, -1, 'L', 6, 0, 'z'])); add(g, PINK, el(g, 3, -6.4, 2, 2)); add(g, 'k', el(g, 6, -3, 0.5, 0.5)); add(g, 'ln', B.P(g, ['M', -6, -1, 'Q', -11, 0, -13, -5])); }, function (g) { add(g, YELLOW, pg(g, [-7, -7, 5, -7, 5, -13, -7, -13])); add(g, RED, pg(g, [-7, -11, 5, -11, 5, -9.4, -7, -9.4])); add(g, PAPER, pg(g, [-8, -13, 5, -13, 5, -15.4, -8, -15.4])); add(g, RED, el(g, 1, -17, 2, 2)); }), 9, 1.8);
  });

  // ---- the epics of 11 to 15
  acts('e10', function (a) { // a dog goes through the hoop
    a.prop(2, 30, ALL(man(RED, YELLOW), function (g) { ln(g, [2, -7, 9, -13]); })); a.prop(20, 10, function (g) { add(g, 'ln', el(g, 0, 0, 7, 12)); add(g, 'lb', el(g, 0, 0, 7, 12)); });
    a.k(20, 22, [[0, 46, 4, 0, -1, 1, 0], [10, 38, 3, 0, -1, 1, 1], [20, 28, -1, 6, -1, 1], [28, 20, 3, 0, -1, 1], [44, 0, -8, 0, -1, 1], [60, -20, 8, -10, -1, 1], [70, -30, 3, 6, -1, 1], [80, -40, 7, 0, -1, 1, 1], [92, -52, 5, 0, -1, 1, 0], [100, -52, 5]], P.beast(CAP, 7, 5, { ears: 4, tail: 8 }));
  }, function (a) { // one more off the springboard
    a.prop(36, 18, function (g) { add(g, DIRT, pg(g, [-4, 0, 4, 0, 0, -6])); ln(g, [-12, -2, 12, -9]); }); a.k(27, 14, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [18, 0, 2, 0, 1.1, 0.8, 1, 'ease-out'], [48, 12, -96, -360, 1, 1, 1, 'ease-in'], [80, 22, 4, -720, 1, 1], [86, 22, 6, -720, 1.15, 0.8], [93, 22, 4, -720, 1, 1, 1], [100, 22, 4, -720, 1, 1, 0]], put(0, 6, ALL(man(RED, YELLOW), function (g) { ln(g, [-3, -7, -7, -11]); ln(g, [3, -7, 7, -11]); })), { size: 1.2 });
  }, function (a) { // and a juggler to keep them watching
    var x = -30, y = 26; a.prop(x, y, ALL(man(BLUE, YELLOW), function (g) { ln(g, [-3, -7, -7, -9]); ln(g, [3, -7, 7, -9]); }), { size: 1.2 }); [0, 1, 2].forEach(function (i) { var f = [], j; for (j = 0; j <= 9; j++) { var t = (j + i * 2) % 6; f.push([8 + j * 9, [-9, -7, 0, 7, 9, 0][t], [0, -13, -22, -13, 0, 1.6][t]]); } a.s(x, y - 12, f, P.ball(2.6, [RED, YELLOW, TREE][i]), { ease: 'linear', stay: 1 }); });
  });
  acts('e11', function (a) { // a llama brings the harvest
    a.go(56, 18, -44, 26, ALL(P.beast(PAPER, -8, 9, { neck: 0.95, ears: 5, tail: 3 }), function (g) { add(g, RED, pg(g, [-6, -14, 6, -14, 7, -7, -7, -7])); add(g, YELLOW, el(g, -3, -15, 3, 3) + el(g, 3, -15, 3, 3)); }), 6, 3, { size: 1.3 });
  }, function (a) { // they bow to it all together
    [-22, 0, 22].forEach(function (x, i) { a.s(x, 24 - Math.abs(x) * 0.25, [[20, 0, 0, 0, 1, 1], [32, 0, 2, 0, 1.15, 0.5], [44, 0, 2, 0, 1.15, 0.5], [54, 0, 0, 0, 1, 1], [66, 0, 2, 0, 1.15, 0.5], [78, 0, 2, 0, 1.15, 0.5]], ALL(man([PAPER, RED, PAPER][i], 0), function (g) { ln(g, [-3, -7, -5, -14]); ln(g, [3, -7, 5, -14]); })); });
  }, function (a) { // a golden dish is carried up the steps
    a.go(-40, 14, -9, -10, ALL(man(BLUE, 0), function (g) { ln(g, [-2.6, -7, -4, -15]); ln(g, [2.6, -7, 4, -15]); add(g, YELLOW, B.P(g, ['M', -8, -17, 'Q', 0, -11, 8, -17, 'z'])); add(g, RED, el(g, -3, -18, 2.2, 2.2)); add(g, TREE, el(g, 2, -18.6, 2.4, 2.4)); }), 6, 3, { size: 1.1 });
  });
  acts('e12', function (a) { // a rider takes the news to the next one
    a.go(-56, 14, 48, 30, ALL(P.beast('#8A5A3C', 9, 9, { neck: 0.75, tail: 3 }), put(-1, -10, ALL(man(BLUE, MUTED), function (g) { ln(g, [2, -7, 7, -18]); B.flame(g, 7, -18, 0.6); }))), 6, 6, { size: 1.15 });
  }, function (a) { // the horn is blown from the platform
    a.prop(-12, -76, man(BLUE, MUTED), { size: 1.1 }); a.s(-14, -87, [[20, 0, 0, 14], [30, 0, 0, 0, 1.15, 1.15], [48, 0, 0, 0, 1.2, 1.2], [56, 0, 0, 6, 1, 1], [64, 0, 0, 0, 1.15, 1.15], [80, 0, 0, 0, 1.2, 1.2]], function (g) { add(g, YELLOW, B.P(g, ['M', 0, 0, 'Q', -8, 3, -14, -4, 'L', -19, -11, 'L', -11, -9, 'Q', -7, -2, 0, -2, 'z'])); });
  }, function (a) { // up the ladder with more fuel
    a.prop(0, 8, function (g) { ln(g, [-4, 0, -4, -78]); ln(g, [4, 0, 4, -78]); for (var i = 1; i < 11; i++) ln(g, [-4, -i * 7, 4, -i * 7]); }); var f = [[0, 0, 0, 0, 1, 1, 0]], i; for (i = 0; i <= 9; i++) f.push([8 + i * 9.4, i % 2 ? 1 : -1, -i * 7.4, i % 2 ? 6 : -6, 1, 1, 1]); f.push([100, 0, -70, 0, 1, 1, 0]); a.k(0, 7, f, ALL(man(RED, MUTED), function (g) { add(g, DIRT, pg(g, [-7, -9, 7, -9, 7, -6.4, -7, -6.4]) + pg(g, [-6, -11.6, 8, -11.6, 8, -9, -6, -9])); }), { size: 1.15 });
  });
  acts('e13', function (a) { // the observatory cat takes the slide
    a.k(-2, -88, [[0, 6, 2, 0, -1, 1, 0], [10, 2, 1, 0, -1, 1, 1], [24, -5, 4, -30, -1, 1], [32, -5, 4, -30, -1, 1, 1, 'ease-in'], [54, -40, 52, -50, -1, 1, 1, 'ease-in'], [70, -50, 100, 0, -1, 1], [76, -50, 102, 0, -1.15, 0.75], [82, -50, 100, 0, -1, 1], [94, -58, 100, 0, -1, 1, 1], [100, -64, 99, 0, -1, 1, 0]], P.beast('k', 7, 6, { ears: 4, tail: 11 }));
  }, function (a) { // the comet they were waiting for
    a.k(0, -122, [[0, 46, -26, 0, 1, 1, 0], [10, 38, -23, 0, 1, 1, 1], [84, -50, 8, 0, 1, 1, 1], [100, -64, 13, 0, 1, 1, 0]], function (g) { g.q = 1; add(g, WATER, pg(g, [0, -3.6, 34, -16, 22, -9, 32, -7, 0, 3.4])); g.q = 0; add(g, PAPER, el(g, 0, 0, 5, 4.6)); }, { ease: 'linear' });
  }, function (a) { // the astronomer puts his head out
    a.pop(6, -103, 0.2, 16, ALL(function (g) { add(g, '#8A5AA8', pg(g, [-4, -8, 4, -8, 5, 3, -5, 3])); }, man('#8A5AA8', 0), function (g) { add(g, BLUE, pg(g, [-3.6, -13, 3.6, -13, 1, -22])); ln(g, [3, -6, 6, -10]); add(g, YELLOW, pg(g, [2, -10, 13, -15, 14, -12, 3, -8])); }), [[34, 0, 0, -12], [48, 0, 0, 10], [62, 0, 0, -8]], { w: 18 });
  });
  acts('e14', function (a) { // the bouquet goes to whoever jumps highest
    a.toss(0, -108, 44, 12, 14, function (g) { add(g, TREE, pg(g, [-3, 0, 3, 0, 0, 10])); [[-3.4, -2, RED], [3.4, -2, PAPER], [0, -4.6, PINK]].forEach(function (q) { add(g, q[2], el(g, q[0], q[1], 3.4, 3.2)); }); }, { from: 8, to: 58, spin: 360 });
    [[44, 28, PINK, 0], [28, 32, YELLOW, 6]].forEach(function (q) { a.s(q[0], q[1], [[20 + q[3], 0, -4], [28 + q[3], 0, 0], [46 + q[3], 0, q[3] ? -5 : -9], [58 + q[3], 0, 0], [70 + q[3], 0, q[3] ? 0 : -6], [80 + q[3], 0, 0]], ALL(man(q[2], 0), function (g) { ln(g, [-3, -7, -6, -14]); ln(g, [3, -7, 6, -14]); }), { size: 1.2 }); });
  }, function (a) { // the first dance, on the plate
    var f = [[0, -26, 0, 0, 1, 1, 0]], i; for (i = 0; i <= 8; i++) f.push([8 + i * 10.5, -26 + 52 * i / 8, 10 * Math.sin(Math.PI * i / 8), 0, i % 2 ? 0.3 : (i % 4 ? -1 : 1), 1, 1]); f.push([100, 26, 0, 0, 1, 1, 0]); a.k(0, 14, f, ALL(put(-3.6, 0, man('k', 'k')), put(3.6, 0, ALL(function (g) { add(g, PAPER, pg(g, [-2, -8, 2, -8, 7, 0, -6, 0])); }, man(PAPER, 0), function (g) { add(g, PAPER, B.P(g, ['M', -2, -13, 'Q', 5, -14, 6, -5, 'L', 3, -7, 'Q', 3, -10, -2, -13, 'z'])); }))), { size: 1.3 });
  }, function (a) { // the first slice slides out
    a.s(6, 8, [[22, 0, 0, 0, 1, 1], [44, 26, 12, 0, 1.15, 1.15], [54, 26, 10, -5], [64, 26, 12, 4], [80, 26, 12, 0]], function (g) { add(g, MUTED, pg(g, [-14, 1, 14, 1, 10, 4, -10, 4])); add(g, YELLOW, pg(g, [-10, 0, 10, 0, 10, -13, -10, -13])); add(g, RED, pg(g, [-10, -5, 10, -5, 10, -8, -10, -8])); add(g, PINK, pg(g, [-11, -13, 10, -13, 13, -18, -4, -18])); add(g, PAPER, el(g, 0, -18, 3, 2.4)); add(g, RED, el(g, 0, -21, 2.2, 2.2)); }, { stay: 1 });
  });
  // ---- 16
  acts('cracy', play('bob'), function (a) { // the guard is changed
    var y = a.t(20, 22, 26, 27); [-1, 1].forEach(function (d) { a.k(d * 16 - 4, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [18, -d * 5, -1.6, 6], [28, -d * 11, 0, -6], [38, -d * 16, -1.6 + d, 6], [48, -d * 22, 0, -6], [58, -d * 28, -1.6, 6], [68, -d * 32, 0, 0], [80, -d * 32, 0, 0], [92, -d * 32, 0, 0, 1, 1, 1], [100, -d * 32, 0, 0, 1, 1, 0]], ALL(man(d > 0 ? RED : BLUE, 0), function (g) { add(g, 'k', B.P(g, ['M', -3.6, -11, 'Q', -4, -19, 0, -19, 'Q', 4, -19, 3.6, -11, 'z'])); ln(g, [4, -1, 4, -20]); add(g, YELLOW, pg(g, [3, -20, 5, -20, 4, -25])); })); });
  }, function (a) { // the carpet is rolled out for her
    var d = a.t([-6, 10], [-12, 4], [-12, 4], [-13, 4]), n = a.t(14, 18, 20, 16); a.k(d[0], d[1], [[0, 0, 0, 0, 0.05, 0.05, 0], [8, 0, 0, 0, 0.1, 0.1, 1], [40, 0, 0, 0, 1, 1], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, RED, pg(g, [-3.6, -1.8, 3.6, 1.8, 3.6 - n, 1.8 + n * K, -3.6 - n, -1.8 + n * K])); });
    a.k(d[0], d[1], [[0, 0, 0, 0, 0.8, 0.8, 0], [36, 0, 0, 0, 0.8, 0.8, 0], [44, 0, 0, 0, 0.9, 0.9, 1], [54, -n * 0.3, n * 0.15, 5, 1, 1], [64, -n * 0.6, n * 0.3, -5], [72, -n * 0.6, n * 0.3, 8], [82, -n * 0.6, n * 0.3, -8], [92, -n * 0.6, n * 0.3, 0, 1, 1, 1], [100, -n * 0.6, n * 0.3, 0, 1, 1, 0]], ALL(function (g) { add(g, PINK, pg(g, [-2.6, -8, 2.6, -8, 6, 0, -6, 0])); }, man(PINK, 0), function (g) { add(g, YELLOW, pg(g, [-3.4, -12, -3.6, -17, -1.6, -14.6, 0, -18, 1.6, -14.6, 3.6, -17, 3.4, -12])); ln(g, [3, -7, 7, -12]); }));
  });
  acts('archy', play('flick', 'blink'), function (a) { // the priest goes up the stair
    var p = a.t([-16, 11, -7, -3], [-16, 10, -7, -15], [-18, 9, -6, -26], [-22, 11, -7, -38]), n = 7, f = [[0, 0, 0, 0, 1, 1, 0]], i; for (i = 0; i <= n; i++) f.push([8 + i * 12, (p[2] - p[0]) * i / n, (p[3] - p[1]) * i / n, i % 2 ? 7 : -7, 1 - i * 0.02, 1 - i * 0.02, 1]); f.push([100, p[2] - p[0], p[3] - p[1], 0, 0.86, 0.86, 0]); a.k(p[0], p[1], f, ALL(man(RED, 0), function (g) { add(g, TREE, pg(g, [-3, -11.6, -7, -17, -2.4, -14.6, 0, -20, 2.4, -14.6, 7, -17, 3, -11.6])); }), { size: a.t(0.8, 0.8, 0.8, 0.85) });
  }, function (a) { // another block, by hand
    var y = a.t(20, 24, 27, 27), f = [], i; for (i = 0; i <= 10; i++) f.push([i * 10, 40 * (i - (i % 2 ? 0 : 0.35)) / 10, 6 * i / 10, 0, 1, 1, i % 10 ? 1 : 0]); a.k(-30, y - 3, f, ALL(function (g) { add(g, DIRT, el(g, -5, 0.6, 1.8, 1.8) + el(g, 1, 0.6, 1.8, 1.8)); add(g, PAPER, pg(g, [-9, -1, 5, -1, 5, -10, -9, -10])); add(g, PAPER, pg(g, [-9, -10, 5, -10, 8, -13, -6, -13])); ln(g, [5, -6, 24, -6]); }, put(16, 1, function (g) { man(TREE, 0)(g); }), put(23, 2, function (g) { man(BLUE, 0)(g); })), { size: 0.85 });
  });
  acts('caput', play('bob', 'flick'), function (a) { // the laurels are watered
    var y = a.t(-30, -41, -55, -77), x = a.t(8, 10, 12, 15), s = a.t(0.7, 0.8, 0.95, 1.1); a.s(x, y, [[20, 0, 0, -28], [76, 0, 0, -28], [88, 0, 0, 0]], function (g) { ln(g, [-3, -1, -12, -7]); add(g, BLUE, pg(g, [-4, 3, 5, 3, 5, -6, -4, -6])); add(g, 'ln', B.P(g, ['M', 5, 2, 'Q', 12, -2, 4, -6])); add(g, BLUE, pg(g, [-11, -10, -14, -5, -12, -4, -9, -8])); }, { size: s });
    [22, 34, 46, 58].forEach(function (t, i) { a.k(x - 12 * s - (i % 2) * 2, y - 1, [[0, 0, 0, 0, 1, 1, 0], [t, 0, 0, 0, 1, 1, 0], [t + 3, 0, 1, 0, 1, 1, 1, 'ease-in'], [t + 15, -1, 9 * s, 0, 1, 1, 1], [t + 17, -1, 9 * s, 0, 1, 1, 0], [100, -1, 9]], function (g) { add(g, WATER, B.P(g, ['M', 0, -4, 'Q', 3, 1, 0, 2, 'Q', -3, 1, 0, -4, 'z'])); }, { size: s }); });
  }, function (a) { // and he sings
    var y = a.t(-17, -25.6, -34.4, -45.6), s = a.t(0.36, 0.52, 0.66, 0.92); a.k(0, y, [[0, 0, 0, 0, 1, 0.1, 0], [8, 0, 0, 0, 1, 0.15, 1], [20, 0, 0, 0, 1, 1.3], [30, 0, 0, 0, 1.1, 0.4], [44, 0, 0, 0, 0.9, 1.4], [54, 0, 0, 0, 1.1, 0.4], [70, 0, 0, 0, 1, 1.5], [84, 0, 0, 0, 1, 0.3], [92, 0, 0, 0, 1, 0.15, 1], [100, 0, 0, 0, 1, 0.1, 0]], function (g) { add(g, 'k', el(g, 0, 0, 4.4, 4)); add(g, RED, el(g, 0, 2, 2.4, 1.4)); }, { size: s });
    [-1, 1].forEach(function (d) { a.s(d * 5.2 * s, y - 14.4 * s, [[20, 0, -2.4 * s, -d * 12], [32, 0, 0, 0], [44, 0, -2.4 * s, -d * 12], [56, 0, 0, 0], [70, 0, -2.8 * s, -d * 14], [84, 0, 0, 0]], function (g) { ln(g, [-2.8, 0, 2.8, 0]); }, { size: s }); });
  });
  acts('people', play('bob'), function (a) { // the sculptor isn't finished
    var q = a.t([15, 14], [18, 20], [19, 26], [-28, 26]), i; a.prop(q[0], q[1], man(BLUE, PAPER)); a.prop(q[0] - 8, q[1] - 8, function (g) { ln(g, [-4, -2, 5, 1]); add(g, steel, pg(g, [-5, -3, 0, -1.4, -0.6, 0.4, -5.4, -1])); }); a.s(q[0] - 1, q[1] - 9, [[16, 0, 0, 40], [24, 0, 0, -14], [36, 0, 0, 40], [44, 0, 0, -14], [56, 0, 0, 40], [64, 0, 0, -14], [78, 0, 0, 30]], function (g) { ln(g, [4, -2, -2, -3]); add(g, DIRT, pg(g, [-4.6, -6, -0.6, -6, -0.6, 0, -4.6, 0])); });
    [24, 44, 64].forEach(function (t, n) { a.k(q[0] - 13, q[1] - 10, [[0, 0, 0, 0, 1, 1, 0], [t, 0, 0, 0, 1, 1, 0], [t + 2, -1, -2, 20, 1, 1, 1], [t + 12, -6 - n * 2, -5, 120], [t + 24, -9 - n * 2, 9, 260, 1, 1, 1], [t + 30, -9 - n * 2, 9, 260, 1, 1, 0], [100, -9, 9]], function (g) { add(g, PAPER, pg(g, [-2.4, -1, 0, -2.4, 2.4, 0, 0.4, 2])); }); });
  }, function (a) { // the sheet comes off a new one
    var q = a.t([24, 18], [24, 24], [28, 28], [22, 28]); a.prop(q[0], q[1], function (g) { add(g, PAPER, pg(g, [-5, 0, 5, 0, 5, -7, -5, -7])); add(g, PAPER, B.P(g, ['M', -4, -7, 'Q', -4, -13, 0, -13, 'Q', 4, -13, 4, -7, 'z'])); add(g, PAPER, el(g, 0, -16, 3.4, 3.8)); add(g, YELLOW, el(g, -2.6, -18.6, 1.6, 1.2) + el(g, 0, -20, 1.6, 1.2) + el(g, 2.6, -18.6, 1.6, 1.2)); });
    a.k(q[0], q[1], [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [26, 0, 0, 0, 1.04, 1.04], [34, 0, -3, 0, 0.96, 1.06], [58, 8, 0, 8, 1.15, 0.4], [70, 12, 2, 8, 1.2, 0.18, 1], [92, 12, 2, 8, 1.2, 0.16, 1], [100, 12, 2, 8, 1.2, 0.16, 0]], function (g) { add(g, RED, B.P(g, ['M', -7, 1, 'Q', -6, -14, -3, -21, 'Q', 0, -24, 3, -21, 'Q', 6, -14, 7, 1, 'Q', 3.6, -1.6, 0, 1, 'Q', -3.6, -1.6, -7, 1, 'z'])); ln(g, [-2, -16, -3, -2]); ln(g, [2, -16, 3, -2]); });
  });
  acts('frpolitics', play('wave'), function (a) { // the ambassador's car
    var y = a.t(20, 24, 26, 27); a.k(-34, y - 4, [[0, 0, 0, 0, 1, 1, 0], [10, 10, 1.4, 0, 1, 1, 1], [40, 40, 6, 0], [46, 40, 6, 3], [54, 40, 6, 0], [68, 40, 6, 0], [90, 62, 9, 0, 1, 1, 1], [100, 70, 10, 0, 1, 1, 0]], function (g) { add(g, 'k', B.P(g, ['M', -14, -2, 'L', -14, -7, 'L', -8, -8, 'Q', -6, -13, -1, -13, 'L', 3, -13, 'Q', 6, -12, 7, -8, 'L', 14, -7, 'L', 14, -2, 'z'])); add(g, WATER, pg(g, [-6, -8, -4, -11.6, -0.6, -11.6, -0.6, -8]) + pg(g, [0.8, -8, 0.8, -11.6, 3.6, -11.6, 5.4, -8])); add(g, MUTED, el(g, -8, -2, 3, 3) + el(g, 8, -2, 3, 3)); ln(g, [12, -7, 12, -13]); add(g, RED, pg(g, [12, -13, 6, -11.6, 12, -10])); }, { size: 0.95 });
  }, function (a) { // the treaty is signed
    var x = a.t(-16, -12, -12, -4), y = a.t(22, 25, 28, 28); a.prop(x, y, ALL(put(-9, -2, man(BLUE, 'k')), put(9, -2, man(RED, 'k')), function (g) { add(g, DIRT, pg(g, [-9, -7, 9, -7, 11, -3, -11, -3])); ln(g, [-9, -3, -9, 1]); ln(g, [9, -3, 9, 1]); add(g, PAPER, pg(g, [-4, -7, 4, -7, 5, -3.4, -5, -3.4])); }));
    a.k(x - 3, y - 4.4, [[0, 0, 0, 0, 0.1, 1, 0], [30, 0, 0, 0, 0.1, 1, 1], [70, 0, 0, 0, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, 'ln', B.P(g, ['M', 0, 0, 'Q', 1, -2, 2, 0, 'Q', 3, 1.4, 4, -0.4, 'L', 6, 0])); }); a.s(x - 3, y - 5, [[26, 0, 0, 0], [36, 1.6, -1, 8], [46, 3, 0.6, -6], [56, 4.4, -1, 8], [68, 6, 0, 0], [80, 9, -5, 0]], function (g) { ln(g, [0, 0, 3, -7]); add(g, PAPER, B.P(g, ['M', 1.6, -4, 'Q', 1, -12, 8, -16, 'Q', 9, -9, 1.6, -4, 'z'])); }, { stay: 1 });
  });

  // ---- 17
  acts('arabic', play('swing'), function (a) { // the astrolabe is read
    var x = a.t(-20, -22, -24, -16), y = a.t(18, 20, 24, 26); a.prop(x, y, ALL(man(PAPER, 0), function (g) { add(g, PAPER, B.P(g, ['M', -4, -9.6, 'Q', -4, -15, 0, -15, 'Q', 4, -15, 4, -10.6, 'z'])); ln(g, [2, -7, 9, -14]); })); a.s(x + 11, y - 17, [[24, 0, 0, 60], [38, 0, 0, 60], [54, 0, 0, 170], [66, 0, 0, 170], [84, 0, 0, 260]], function (g) { add(g, YELLOW, el(g, 0, 0, 6, 6)); add(g, 'ln', el(g, 0, 0, 3.8, 3.8)); ln(g, [-5, 0, 5, 0]); ln(g, [0, -3.8, 0, 3.8]); add(g, 'k', el(g, 4.4, 0, 0.9, 0.9)); }, { stay: 1 });
  }, function (a) { // the new moon passes over
    var r = a.t(26, 32, 36, 38), y = a.t(-14, -18, -22, -34), h = a.t(28, 34, 42, 42), i, f = []; for (i = 0; i <= 8; i++) { var t = Math.PI * i / 8; f.push([i * 12.5, -r * Math.cos(t), -h * Math.sin(t), -30 + i * 7, 1, 1, i % 8 ? 1 : 0]); } a.k(0, y, f, function (g) { add(g, YELLOW, B.P(g, ['M', 2, -8, 'Q', -9, -7, -8, 1, 'Q', -6, 9, 4, 7, 'Q', -3, 5, -3, 0, 'Q', -3, -5, 2, -8, 'z'])); }, { ease: 'linear', back: 1 });
  });
  acts('southasia', play('beat'), function (a) { // the elephant in its best
    var y = a.t(20, 24, 26, 27); a.go(-32, y - 4, 26, y + 4, function (g) { add(g, MUTED, pg(g, [-9, -8, -5, -8, -5, 0, -9, 0]) + pg(g, [3, -8, 7, -8, 7, 0, 3, 0])); add(g, MUTED, el(g, -1, -11, 11, 7)); add(g, 'ln', B.P(g, ['M', -11, -11, 'Q', -14, -8, -13, -4])); add(g, MUTED, el(g, 11, -14, 6, 6)); add(g, 'ln', B.P(g, ['M', 16, -13, 'Q', 20, -8, 17, -3, 'Q', 16, -1, 14, -2])); add(g, MUTED, el(g, 8, -14, 3, 4.6)); add(g, 'k', el(g, 13, -15, 0.8, 0.8)); add(g, PAPER, pg(g, [13, -10, 18, -7, 13, -8.4])); add(g, RED, B.P(g, ['M', -7, -16, 'Q', -1, -20, 5, -16, 'L', 5, -9, 'L', -7, -9, 'z'])); add(g, YELLOW, pg(g, [-7, -10.6, 5, -10.6, 5, -9, -7, -9])); ln(g, [-5, -18, -5, -26]); ln(g, [3, -18, 3, -26]); add(g, YELLOW, pg(g, [-8, -25, 6, -25, -1, -31])); }, 6, 1.4, { size: 0.9 });
  }, function (a) { // a peacock opens its fan
    var x = a.t(24, 26, 24, 20), y = a.t(18, 22, 24, 28); [-60, -36, -12, 12, 36, 60].forEach(function (r, i) { a.k(x, y - 6, [[0, 0, 0, -80, 0.8, 0.8, 0], [8, 0, 0, -80, 0.8, 0.8, 1], [34, 0, 0, r, 1, 1], [42, 0, 0, r + 5], [50, 0, 0, r - 5], [58, 0, 0, r + 5], [66, 0, 0, r], [88, 0, 0, -80, 0.8, 0.8, 1], [98, 0, 0, -80, 0.8, 0.8, 0], [100, 0, 0, -80]], function (g) { add(g, TREE, B.P(g, ['M', 0, 0, 'Q', -6, -14, 0, -20, 'Q', 6, -14, 0, 0, 'z'])); add(g, BLUE, el(g, 0, -15, 1.9, 2.6)); }); }); a.prop(x, y, function (g) { ln(g, [-1, -3, -1, 0]); ln(g, [2, -3, 2, 0]); add(g, BLUE, B.P(g, ['M', -5, -5, 'Q', 0, -1, 4, -5, 'L', 4, -12, 'Q', 4, -15, 1.4, -15, 'Q', -1, -14.6, 0, -10, 'Q', -2, -9, -5, -5, 'z'])); add(g, YELLOW, pg(g, [4, -13.6, 7, -12.4, 4, -11.8])); });
  });
  acts('farflung', play('bob'), function (a) { // finest wool, look at the knots
    var x = a.t(-26, -26, -24, -20), y = a.t(14, 18, 24, 24); a.prop(x, y - 3, man(BLUE, RED)); a.k(x + 6, y - 2, [[0, 0, 0, 0, 0.1, 1, 0], [10, 0, 0, 0, 0.12, 1, 1], [40, 0, 0, 0, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, RED, pg(g, [0, -4, 26, 4, 20, 10, -6, 2])); add(g, YELLOW, pg(g, [8, 1, 14, 3, 12, 6, 6, 4])); ln(g, [2, -1.4, -2, 1.6]); ln(g, [21, 4, 17, 7]); });
    a.k(x + 3, y, [[0, 0, 0, 0, 1, 1, 0], [10, 0, 0, 0, 1, 1, 1], [40, 24, 8, 420, 0.45, 0.45], [46, 25, 8, 440, 0.4, 0.4, 0], [100, 25, 8]], function (g) { add(g, RED, el(g, 0, 0, 5, 5)); add(g, 'ln', el(g, 0, 0, 2.6, 2.6)); });
  }, function (a) { // tea, poured from a height
    var x = a.t(-22, -20, 2, -2), y = a.t(18, 22, 28, 28); a.prop(x, y, ALL(man(TREE, 0), function (g) { add(g, PAPER, B.P(g, ['M', -4, -9.6, 'Q', -4, -15, 0, -15, 'Q', 4, -15, 4, -10.6, 'z'])); }, function (g) { ln(g, [2.6, -6, 8, -4]); add(g, WATER, pg(g, [6.4, -7, 11, -7, 10.4, -2, 7, -2])); }));
    a.s(x + 4, y - 9, [[24, 0, -9, 30], [34, 0, -13, 34], [66, 0, -13, 34], [80, 0, -3, 0]], function (g) { add(g, YELLOW, B.P(g, ['M', -4, 3, 'Q', -6, -3, 0, -4, 'Q', 5, -3, 3.6, 3, 'z'])); ln(g, [3, 0, 7, -2]); ln(g, [0, -4, 0, -6]); }); a.k(x + 9, y - 20, [[0, 0, 0, 0, 1, 0, 0], [30, 0, 0, 0, 1, 0, 0], [32, 0, 0, 0, 1, 0.1, 1], [42, 0, 0, 0, 1, 1], [62, 0, 0, 0, 1, 1, 1], [68, 0, 6, 0, 1, 0.5, 0], [100, 0, 6]], function (g) { add(g, '#B5552E', pg(g, [-0.9, 0, 0.9, 0, 0.9, 13, -0.9, 13])); });
  });
  acts('italspan', play('bob'), function (a) { // round the brim, heel and toe
    var x = a.t(-20, -8, -10, -16), y = a.t(18, 22, 24, 26), f = [], i; for (i = 0; i <= 10; i++) { var t = Math.PI * 2 * i / 10; f.push([i * 10, 12 * Math.cos(t), 4.6 * Math.sin(t) - (i % 2 ? 4 : 0), i % 2 ? 10 : -10, i > 5 ? -1 : 1, 1, i % 10 ? 1 : 0]); } a.prop(x, y, function (g) { add(g, YELLOW, el(g, 0, 0, 7.6, 2.8)); add(g, YELLOW, B.P(g, ['M', -3, -0.4, 'Q', -2.4, -6, 0, -6, 'Q', 2.4, -6, 3, -0.4, 'z'])); add(g, RED, pg(g, [-3, -1.6, 3, -1.6, 3, 0, -3, 0])); }); a.k(x, y, f, ALL(function (g) { add(g, RED, pg(g, [-2.6, -8, 2.6, -8, 7, 0, -7, 0])); }, man(RED, 0), function (g) { ln(g, [-3, -7, -5, -14]); ln(g, [3, -7, 6, -13]); }));
  }, function (a) { // the donkey will not be hurried
    var y = a.t(18, 23, 26, 26); a.k(-30, y, [[0, 0, 0, 0, 1, 1, 0], [8, 3, 0, 0, 1, 1, 1], [18, 10, -1.4, -4], [28, 17, 0, 4], [36, 24, 0, 0], [46, 24, -3, 18], [54, 24, 0, 0], [62, 24, -3, 18], [70, 24, 0, 0], [80, 32, -1.4, -4], [91, 40, 0, 4, 1, 1, 1], [100, 46, 0, 0, 1, 1, 0]], ALL(P.beast(MUTED, 8, 7, { ears: 8, tail: 6, neck: 0.7 }), function (g) { add(g, DIRT, pg(g, [-6, -11, 1, -11, 0, -4, -5, -4])); add(g, YELLOW, el(g, -4.4, -12, 2, 2) + el(g, -0.6, -12, 2, 2)); }));
  });
  acts('places', play('swing', 'beat'), function (a) { // once round the world
    var q = a.t([0, -10, 12], [-4, -41, 15], [30, -19, 15], [34, -27, 17]), half = function (s) { var i, f = [[0, s ? q[2] : -q[2], 0, 0, 1, 1, 0]]; if (s) f.push([49, q[2], 0, 0, 1, 1, 0]); for (i = 0; i <= 6; i++) { var t = Math.PI * i / 6; f.push([(s ? 51 : 3) + i * 7.5, (s ? 1 : -1) * q[2] * Math.cos(t), (s ? -5 : 5) * Math.sin(t), s ? 8 : -8, s ? -1 : 1, 1, 1]); } f.push([s ? 100 : 50, s ? -q[2] : q[2], 0, 0, s ? -1 : 1, 1, 0]); if (!s) f.push([100, q[2], 0]); return f; };
    var plane = function (g) { add(g, PAPER, B.P(g, ['M', -8, -2, 'L', 5, -2, 'Q', 9, -1, 8, 1, 'L', -7, 1, 'z'])); add(g, RED, pg(g, [-8, -2, -10, -6, -7, -6, -5, -2])); add(g, RED, pg(g, [-1, 0, -5, 5, -2, 5, 4, 0])); }; a.k(q[0], q[1], half(0), plane, { ease: 'linear', size: 0.85 }); a.k(q[0], q[1], half(1), plane, { ease: 'linear', size: 0.7, back: 1 });
  }, function (a) { // the porter with everybody's cases
    var y = a.t(18, 22, 24, 27), f = [], i; for (i = 0; i <= 8; i++) f.push([i * 12.5, 56 * i / 8, 7 * i / 8 - (i % 2 ? 1 : 0), i % 2 ? 2 : -2, 1, 1, i % 8 ? 1 : 0]); a.k(-32, y - 4, f, ALL(man(RED, RED), function (g) { ln(g, [2, -7, 7, -8]); ln(g, [7, -10, 7, -1]); ln(g, [6, -1, 22, -1]); add(g, 'k', el(g, 9, 0.4, 1.6, 1.6) + el(g, 19, 0.4, 1.6, 1.6)); add(g, BLUE, pg(g, [8, -9, 21, -9, 21, -1.6, 8, -1.6])); add(g, YELLOW, pg(g, [9, -15, 19, -15, 19, -9, 9, -9])); add(g, TREE, pg(g, [11, -20, 18, -20, 18, -15, 11, -15])); ln(g, [13, -9, 13, -10.6, 16, -10.6, 16, -9]); }));
  });

  // ---- 18
  acts('frmanner', play('swing'), function (a) { // and from an empty hat
    var q = a.t([2, -15.5, 0.62], [2, -23.5, 0.85], [2, -31.5, 1], [2, -45, 1.25]); a.pop(q[0], q[1], 0, 17 * q[2], function (g) { add(g, PAPER, B.P(g, ['M', -6, 4, 'Q', -6, -6, 0, -6, 'Q', 6, -6, 6, 4, 'z'])); add(g, PAPER, el(g, 0, -9, 4.4, 4.2)); add(g, PAPER, B.P(g, ['M', -3, -12, 'Q', -6, -21, -2, -21, 'Q', 0, -19, -0.4, -12.6, 'z']) + B.P(g, ['M', 3, -12, 'Q', 6, -21, 2, -21, 'Q', 0, -19, 0.4, -12.6, 'z'])); add(g, 'k', el(g, -1.6, -9.6, 0.6, 0.8) + el(g, 1.6, -9.6, 0.6, 0.8)); add(g, PINK, el(g, 0, -7.6, 0.9, 0.7)); }, [[34, 0, 0, 10], [46, 0, 0, -10], [56, 0, 3, 0], [64, 0, 0, 6]], { size: q[2], w: 11 });
  }, function (a) { // a step, a tap, a twirl of the cane
    var x = a.t(-20, -22, -24, -10), y = a.t(18, 22, 24, 28); a.s(x, y, [[18, 5, -3, 10], [28, 9, 0, -6], [40, 5, -3, -10], [50, 0, 0, 6], [62, 5, -3, 10], [72, 9, 0, 0]], ALL(man('k', 'k'), function (g) { add(g, PAPER, pg(g, [-1.4, -8, 1.4, -8, 0, -4])); ln(g, [3, -7, 7, -9]); })); a.s(x + 8, y - 9, [[18, 5, -3, 120], [28, 9, 0, 240], [40, 5, -3, 360], [50, 0, 0, 480], [62, 5, -3, 600], [72, 9, 0, 720]], function (g) { ln(g, [0, -8, 0, 8]); add(g, YELLOW, el(g, 0, -8, 1.8, 1.8)); }, { stay: 1 });
  });
  acts('frpeople', play('swing', 'bob'), function (a) { // coming through
    var d = a.door(), dx = a.t(16, 14, 14, 14); a.out(d[0], d[1] + 1, dx, a.t(16, 16, 18, 19), ALL(man('k', 0), function (g) { add(g, PAPER, pg(g, [-2.4, -5.4, 2.4, -5.4, 2.8, 0, -2.8, 0])); ln(g, [3, -7, 6, -15]); add(g, MUTED, el(g, 6, -16, 6, 1.7)); add(g, RED, pg(g, [2, -17, 5, -17, 4.6, -22, 2.4, -22])); add(g, YELLOW, pg(g, [7, -17, 10, -17, 9.6, -20.6, 7.4, -20.6])); }), [[36, 2, 0, 8], [46, 0, 0, -10], [56, 2, 0, 10], [66, 0, 0, -4]]);
  }, function (a) { // the accordion starts up
    var x = a.t(-14, 24, 26, -12), y = a.t(16, 24, 26, 28), f = [], l = [], i; for (i = 0; i < 6; i++) { f.push([14 + i * 14, 0, 0, i % 2 ? 6 : -6, i % 2 ? 1.5 : 0.7, 1]); l.push([14 + i * 14, 0, 0, i % 2 ? 6 : -6]); } a.s(x, y, l, man(BLUE, RED)); a.s(x, y - 5, f, function (g) { add(g, PAPER, pg(g, [-5, -3, 5, -3, 5, 3.4, -5, 3.4])); ln(g, [-2.6, -3, -2.6, 3.4]); ln(g, [0, -3, 0, 3.4]); ln(g, [2.6, -3, 2.6, 3.4]); add(g, RED, pg(g, [-7.4, -4, -5, -4, -5, 4.4, -7.4, 4.4]) + pg(g, [5, -4, 7.4, -4, 7.4, 4.4, 5, 4.4])); });
  });
  acts('frart', function (a) { // one long brave stroke
    var q = a.t([0, -5], [18, 6], [18, 6], [18, 2]); a.play('swing'); a.k(q[0] - 5, q[1] + 1, [[0, 0, 0, 0, 0.05, 1, 0], [12, 0, 0, 0, 0.1, 1, 1], [46, 0, 0, 0, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, RED, B.P(g, ['M', 0, -1, 'Q', 3, -6, 5.4, -1, 'Q', 8, 3, 10, -3, 'L', 10, 0, 'Q', 8, 6, 5, 2, 'Q', 3, -2, 0, 2, 'z'])); }); a.s(q[0] - 5, q[1] + 1, [[14, 0, 0, 0], [24, 3, -4, 6], [34, 6, 1, -4], [46, 10, -3, 0], [60, 15, -9, 0], [82, 15, -9, 0]], function (g) { add(g, YELLOW, pg(g, [0, -2, 2, -3.4, 14, -14, 15.4, -13, 4, -1.4])); add(g, RED, B.P(g, ['M', 0, 0, 'Q', 0, -3, 2, -3.4, 'L', 4, -1.4, 'Q', 2, 0, 0, 0, 'z'])); }, { stay: 1 });
  }, function (a) { // that was the good blue
    var x = a.t(-14, -14, -14, -18), y = a.t(16, 20, 24, 24); a.k(x + 6, y, [[0, 0, 0, 0, 0.1, 0.1, 0], [34, 0, 0, 0, 0.1, 0.1, 0], [40, 0, 0, 0, 0.3, 0.4, 1], [70, 6, 1, 0, 1.1, 1.1], [92, 6, 1, 0, 1.1, 1.1, 1], [100, 6, 1, 0, 1.1, 1.1, 0]], function (g) { add(g, BLUE, B.P(g, ['M', -10, 0, 'Q', -9, -4, -2, -3, 'Q', 4, -5, 9, -2, 'Q', 14, 1, 7, 3, 'Q', 2, 5, -3, 3, 'Q', -10, 4, -10, 0, 'z'])); }); a.s(x, y, [[16, 0, 0, 14], [24, 0, 0, -8], [32, 0, 0, 20], [42, 5, 0, 84], [48, 5, 0, 76], [54, 5, 0, 84]], function (g) { add(g, PAPER, pg(g, [-4.4, 0, 4.4, 0, 4.4, -9, -4.4, -9])); add(g, BLUE, el(g, 0, -9, 4.4, 1.7)); ln(g, [-4.4, -4.6, 4.4, -4.6]); }, { stay: 1 });
  }, function (a) { // the cat has been in the paint
    var y = a.t(20, 26, 28, 28), i; for (i = 0; i < 6; i++) { var s = 14 + i * 12; a.k(-28 + i * 10, y - 3 + i * 1.2 + (i % 2 ? 2 : 0), [[0, 0, 0, 0, 1, 1, 0], [s, 0, 0, 0, 1, 1, 0], [s + 3, 0, 0, 0, 1, 1, 1], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], (function (c) { return function (g) { add(g, c, el(g, 0, 0, 1.9, 1.4) + el(g, 2.4, -1.4, 0.8, 0.7) + el(g, 2.8, 0.4, 0.8, 0.7)); }; })([RED, YELLOW, BLUE][i % 3])); } a.go(-30, y - 4, 38, y + 4, P.beast(PAPER, 6, 5, { ears: 4, tail: 9 }), 8, 1.6);
  });
  acts('frplace', function (a) { // going up
    var p = a.t([-3, 3, -26], [0, -4, -46], [0, -4, -66], [0, -6, -86]); a.prop(p[0] + 3.6, p[1], function (g) { ln(g, [0, 0, 0, p[2] - p[1]]); }); a.s(p[0], p[1], [[20, 0, 0], [54, 0, p[2] - p[1] + 7], [64, 0, p[2] - p[1] + 7], [88, 0, 0]], function (g) { add(g, YELLOW, pg(g, [-3.6, 0, 3.6, 0, 3.6, -7, -3.6, -7])); add(g, WATER, pg(g, [-2.2, -2.6, 2.2, -2.6, 2.2, -5.4, -2.2, -5.4])); });
  }, function (a) { // the lamps come on from the feet up
    var h = a.t(26, 48, 70, 92), b = a.t([-2, 12, 0], [0, 13, 0], [0, 17, 0], [0, 20, -3]), i; a.play('blink', 'swing'); for (i = 0; i < 6; i++) [-1, 1].forEach(function (d) { var t = i / 6, w = b[1] * Math.pow(1 - t, 2.2) + 1.6, s = 6 + i * 9; a.k(b[0] + d * w, b[2] - h * t - 2, [[0, 0, 0, 0, 0.4, 0.4, 0], [s, 0, 0, 0, 0.4, 0.4, 0], [s + 6, 0, 0, 0, 1.2, 1.2, 1], [s + 14, 0, 0, 0, 0.8, 0.8], [s + 24, 0, 0, 0, 1.2, 1.2], [88, 0, 0, 0, 1, 1, 1], [98, 0, 0, 0, 0.6, 0.6, 0], [100, 0, 0]], function (g) { add(g, YELLOW, el(g, 0, 0, 2, 2)); }); });
  }, function (a) { // hold still, and smile
    var x = a.t(26, 20, 22, 22), y = a.t(18, 18, 24, 24); a.prop(x, y, ALL(man(TREE, YELLOW), function (g) { ln(g, [-3, -7, -5, -9]); add(g, 'k', pg(g, [-9, -12, -3, -12, -3, -7.6, -9, -7.6])); add(g, WATER, el(g, -7, -9.8, 1.4, 1.4)); })); a.s(x - 34, y - 2, [[24, 0, 0, 0], [34, 0, 0, -12], [70, 0, 0, -12]], ALL(put(-4, 0, man(BLUE, 0)), put(4, 0, man(RED, YELLOW)), function (g) { ln(g, [6, -7, 10, -13]); })); [40, 62].forEach(function (s) { a.k(x - 8, y - 12, [[0, 0, 0, 0, 0.2, 0.2, 0], [s, 0, 0, 0, 0.2, 0.2, 0], [s + 3, 0, 0, 0, 1.3, 1.3, 1], [s + 10, 0, 0, 0, 0.6, 0.6, 0], [100, 0, 0]], function (g) { add(g, PAPER, pg(g, [-7, 0, -2, -1.6, 0, -7, 2, -1.6, 7, 0, 2, 1.6, 0, 7, -2, 1.6])); }); });
  });
  var bagel = function (r) { return function (g) { add(g, DIRT, el(g, 0, 0, r, r)); add(g, PAPER, el(g, 0, 0, r * 0.36, r * 0.36)); ln(g, [-r * 0.6, -r * 0.3, -r * 0.45, -r * 0.55]); ln(g, [r * 0.3, -r * 0.65, r * 0.55, -r * 0.45]); ln(g, [-r * 0.2, r * 0.7, r * 0.1, r * 0.7]); }; };
  acts('yiddish', play('swing', 'drift'), function (a) { // stop that bagel
    var y = a.t(16, 18, 20, 24); a.k(-32, y - 7, [[0, 0, 0, 0, 1, 1, 0], [8, 5, 0.6, 40, 1, 1, 1], [90, 60, 8, 480, 1, 1, 1], [100, 66, 9, 530, 1, 1, 0]], bagel(7), { ease: 'linear' }); a.go(-48, y - 2, 18, y + 7, ALL(man(PAPER, PAPER), function (g) { ln(g, [3, -7, 7, -11]); ln(g, [-3, -7, -6, -10]); }), 7, 2.4);
  }, function (a) { // four, on the stick
    var x = a.t(26, 22, -14, -8), y = a.t(18, 22, 24, 27); a.prop(x, y, function (g) { add(g, DIRT, el(g, 0, -1, 6, 2.4)); ln(g, [0, -1, 0, -22]); }); a.prop(x - 20, y, man(PAPER, PAPER)); [0, 1, 2, 3].forEach(function (i) { var s = 6 + i * 14; a.k(x - 16, y - 8, [[0, 0, 0, 0, 1, 1, 0], [s, 0, 0, 0, 1, 1, 0], [s + 3, 1, -2, 40, 1, 1, 1], [s + 13, 9, -18, 160, 1, 1], [s + 22, 16, -15, 360, 1, 0.6, 1, 'ease-in'], [s + 30, 16, 4 - i * 3.4, 360, 1, 0.42, 1], [92, 16, 4 - i * 3.4, 360, 1, 0.42, 1], [100, 16, 4 - i * 3.4, 360, 1, 0.42, 0]], bagel(5)); });
  });

  // ---- 19
  acts('oeland', function (a) { // the kettle's on
    a.play('bob', 'puff'); var q = a.t([-2, -17], [-2, -22], [-2, -27], [-6, -42]); if (a.T < 4) [0, 1, 2].forEach(function (i) { a.k(q[0], q[1] + 2, [[0, 0, 4, 0, 0.3, 0.3, 0], [4 + i * 20, 0, 4, 0, 0.3, 0.3, 0], [14 + i * 20, 0, 0, 0, 0.7, 0.7, 1], [44 + i * 20, 6, -18, 0, 1.4, 1.4, 0], [100, 6, -18]], function (g) { add(g, PAPER, el(g, 0, 0, 3.6, 3.6)); }); });
  }, function (a) { // the lawn is mown by goat
    var q = a.t([-10, -12, 8], [-14, -15, 11], [-18, -18, 13], [-18, -24, 12]), d = q[2]; a.s(q[0], q[1], [[18, 0, 0, 16], [28, 0, 0, 0], [38, d * 0.5, d * 0.28 - 1.6, 6], [46, d, d * 0.56, 0], [56, d, d * 0.56, 16], [66, d, d * 0.56, 0], [76, d, d * 0.56, 16]], P.beast(PAPER, 5, 4.4, { ears: 3, tail: 2, nose: 1 }), { stay: 1 });
  }, function (a) { // a furrow turned
    var y = a.t(18, 20, 26, 26), dx = 48; a.k(-28, y - 1, [[0, 0, 0, 0, 0.02, 1, 0], [8, 0, 0, 0, 0.08, 1, 1], [90, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, '#8A5A3C', pg(g, [0, -1.4, dx - 8, 4, dx - 10, 7, -2, 1.6])); ln(g, [2, 0.4, dx - 12, 5.4]); }, { ease: 'linear' }); a.go(-34, y - 1, -34 + dx, y + 6, ALL(man(RED, DIRT), function (g) { ln(g, [2, -6, 8, -5, 12, 0]); ln(g, [8, -5, 18, -6]); add(g, steel, pg(g, [8, -1, 14, -1, 11, 3])); }, put(25, 0, P.beast('#8A5A3C', 8, 5, { ears: 2, tail: 5 }))), 8, 1, { size: 0.85 });
  });
  acts('oehall', function (a) { // to those who came home
    var x = a.t(-14, -12, -10, -14), y = a.t(20, 22, 26, 27); a.play('puff', 'flick', 'wave'); [-1, 1].forEach(function (d) { a.s(x + d * 10, y, [[18, 0, 0, 0], [28, -d * 4, 0, -d * 8], [38, 0, 0, d * 6], [48, -d * 4, 0, -d * 8], [58, 0, 0, d * 14], [76, 0, 0, d * 14]], ALL(man(d < 0 ? RED : BLUE, MUTED), function (g) { ln(g, [-d * 2.6, -7, -d * 5, -12]); add(g, YELLOW, B.P(g, ['M', -d * 3, -18, 'L', -d * 7.4, -18, 'Q', -d * 7, -12, -d * 1, -10.4, 'Q', -d * 3.4, -14, -d * 3, -18, 'z'])); })); });
  }, function (a) { // the boar goes in, apple and all
    var d = a.t([10, 6], [16, 9], [19, 11], [21, 8]), y = a.t(20, 24, 27, 27); a.k(-26, y, [[0, 0, 0, 0, 1, 1, 0], [8, 3, -0.6, 4, 1, 1, 1], [22, 14, -2, -4], [36, 25, -1, 4], [50, 36, -2, -4], [66, d[0] + 26 + 6, d[1] - y + 5, 4], [86, d[0] + 26, d[1] - y, 0, 0.8, 0.8, 1], [96, d[0] + 26, d[1] - y, 0, 0.7, 0.7, 0], [100, d[0] + 26, d[1] - y]], ALL(put(-8, 0, man(TREE, 0)), put(8, 1, man(RED, 0)), function (g) { add(g, MUTED, el(g, 0, -8, 13, 2)); add(g, '#B5552E', el(g, -1, -12, 8, 4.4)); add(g, '#B5552E', el(g, 8, -12, 3.6, 3.2)); add(g, RED, el(g, 11.6, -11.4, 1.7, 1.7)); ln(g, [-3, -14, -4, -10]); ln(g, [1, -14, 0, -10]); }));
  }, function (a) { // something has its arm in the roof
    var q = a.t([-6, -16], [-6, -20], [-6, -24], [-6, -30]), s = a.t(0.8, 0.95, 1.1, 1.25); a.k(q[0], q[1], [[0, 0, 20, -10, 1, 1, 0], [8, 0, 18, -10, 1, 1, 1], [28, 0, 0, 14], [40, 0, 0, -16], [52, 0, 0, 20], [62, 2, 3, 30], [70, 0, 0, 10], [88, 0, 20, 0, 1, 1, 1], [100, 0, 22, 0, 1, 1, 0]], function (g) { add(g, '#5E7A55', B.P(g, ['M', -4, 14, 'Q', -5, 0, -3, -8, 'Q', -8, -10, -8, -16, 'L', -5, -13, 'L', -5, -21, 'L', -1.4, -14, 'L', 0, -23, 'L', 2.4, -14, 'L', 6, -20, 'L', 5.4, -11, 'Q', 4, -7, 4, 14, 'z'])); ln(g, [-2, 4, 0, 5]); ln(g, [-1, -2, 1, -1]); }, { size: s, back: 1 });
  });
  acts('oeverb', play('blink', 'flick'), function (a) { // sunrise between the uprights
    var q = a.t([-1, -12, 5], [0, -18, 8], [0, -8, 18], [0, -14, 24]); a.k(q[0], q[1], [[0, 0, q[2], 0, 0.9, 0.9, 0], [10, 0, q[2] * 0.8, 0, 0.9, 0.9, 1], [50, 0, -q[2], 20, 1.1, 1.1], [70, 0, -q[2], 30, 1.2, 1.2], [90, 0, -q[2] * 1.4, 40, 1, 1, 1], [100, 0, -q[2] * 1.6, 45, 0.9, 0.9, 0]], function (g) { var i, d = []; for (i = 0; i < 24; i++) { var r = i % 2 ? 10 : 15, t = Math.PI * i / 12; d.push(r * Math.cos(t), r * Math.sin(t)); } add(g, YELLOW, pg(g, d)); add(g, YELLOW, el(g, 0, 0, 9, 9)); }, { back: 1, size: a.t(0.7, 0.85, 1, 1.2) });
  }, function (a) { // they move when you're not looking
    var x = a.t(-24, -22, -10, -8), y = a.t(16, 18, 26, 28); a.k(x, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [18, 0, 0, 0, 1.12, 0.85], [28, 7, -7, 12, 0.95, 1.1], [38, 14, 1, 0, 1.12, 0.85], [48, 21, -6, 12, 0.95, 1.1], [58, 28, 2, 0, 1.12, 0.85], [66, 28, 2, 0, 1, 1], [92, 28, 2, 0, 1, 1, 1], [100, 28, 2, 0, 1, 1, 0]], function (g) { ln(g, [-2, 0, -3, 3]); ln(g, [4, 0, 5, 3]); add(g, PAPER, pg(g, [-5, -1, 2, 1, 2, -15, -5, -17])); add(g, steel, pg(g, [2, 1, 7, -2, 7, -18, 2, -15])); add(g, PAPER, pg(g, [-5, -17, 2, -15, 7, -18, 0, -20])); add(g, 'k', el(g, -3, -11.6, 0.8, 1) + el(g, 0, -11, 0.8, 1)); });
  });
  acts('oecharacter', play('swing', 'fly'), function (a) { // the crow is not impressed, then is
    var q = a.t([14, -11], [18, -18], [21, -23], [24, -25]); a.k(q[0], q[1], [[0, 24, -22, 0, -1, 1, 0], [10, 19, -17, 0, -1, 1, 1], [30, 0, 0, 0, -1, 1], [38, 0, 0, 20, -1, 1], [46, 0, 0, 0, -1, 1], [54, 0, 0, 20, -1, 1], [62, 0, 0, 0, -1, 1], [68, 0, -5, 0, 1, 1.2], [78, 10, -14, -14, 1, 0.8], [92, 24, -28, -14, 1, 1, 1], [100, 30, -34, -14, 1, 1, 0]], P.bird('#3A2F5B')); a.move('swing', [[0], [60], [66, 0, 0, 12], [74, 0, 0, -10], [84, 0, 0, 7], [92, 0, 0, -3], [100, 0, 0, 0]]);
  }, function (a) { // one more heave
    var x = a.t(-14, -18, -20, -6), y = a.t(18, 22, 24, 28); a.k(x, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [56, 0, 0, 0, 1, 1], [64, 2, -16, -40], [76, 3, -7, -80], [92, 3, -7, -80, 1, 1, 1], [100, 3, -7, -80, 1, 1, 0]], function (g) { add(g, PAPER, B.P(g, ['M', -6, 1, 'Q', -7, 8, 0, 11, 'Q', 7, 8, 6, 1, 'Q', 0, -4, -6, 1, 'z'])); add(g, PINK, B.P(g, ['M', -6, 1, 'Q', 0, -4, 6, 1, 'Q', 0, 5, -6, 1, 'z'])); add(g, TREE, pg(g, [-1, -1, -7, -9, -2, -7, 0, -13, 2, -7, 7, -9, 1, -1])); }, { clip: [x - 20, y, x + 40, y, x + 40, y - 40, x - 20, y - 40] });
    a.k(x - 11, y, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [20, 0, 0, -24], [28, 0, 0, -6], [38, 0, 0, -26], [46, 0, 0, -6], [56, 0, 0, -30], [66, -8, -1, -86], [80, -8, -1, -80], [92, -8, -1, -84, 1, 1, 1], [100, -8, -1, -84, 1, 1, 0]], ALL(man(BLUE, DIRT), function (g) { ln(g, [3, -7, 9, -7]); }));
  });
  acts('norse', function (a) { // row, then, house or no house
    a.play('swing'); var q = a.t([-12, 9, 7], [-14, 5, 9], [-16, 9, 11], [-14, 8, 10]), i, j; for (i = 0; i < 4; i++) { var f = []; for (j = 0; j < 5; j++) f.push([14 + j * 16, 0, 0, j % 2 ? 26 : -26]); a.s(q[0] + i * q[2], q[1] + i * q[2] * (a.T > 1 ? 0.42 : 0.06), f, function (g) { ln(g, [0, 0, -3, 13]); add(g, DIRT, pg(g, [-2, 10, -4.6, 9.4, -6.4, 17, -3.4, 17.6])); }); }
  }, function (a) { // who wants to know
    var d = a.t([0, 5], [-5.6, 6.3], [-6.6, 7.4], [-7, 3.8]); a.out(d[0], d[1], -10, a.t(11, 12, 13, 16), ALL(function (g) { add(g, DIRT, el(g, 0, -5, 5, 5)); }, man(RED, 0), function (g) { add(g, YELLOW, B.P(g, ['M', -3.6, -10, 'Q', 0, -2, 3.6, -10, 'z'])); add(g, steel, B.P(g, ['M', -3.8, -11, 'Q', 0, -17, 3.8, -11, 'z'])); add(g, PAPER, B.P(g, ['M', -3.4, -12, 'Q', -8, -12, -7, -18, 'Q', -5, -14.4, -2.6, -14, 'z']) + B.P(g, ['M', 3.4, -12, 'Q', 8, -12, 7, -18, 'Q', 5, -14.4, 2.6, -14, 'z'])); ln(g, [4, -7, 9, -17]); add(g, steel, B.P(g, ['M', 8, -16, 'Q', 13, -19, 12, -11, 'Q', 9.6, -11.6, 7, -12, 'z'])); }), [[34, 0, -4, -8], [42, 0, 0, 0, 1.12, 0.9], [50, 0, -4, 8, 1, 1], [58, 0, 0, 0, 1.12, 0.9], [66, 0, 0, 0, 1, 1]]);
  }, function (a) { // dead centre, more or less
    var x = a.t(24, 26, 26, 24), y = a.t(16, 22, 26, 27); a.prop(x, y, function (g) { ln(g, [-4, 0, 0, -10]); ln(g, [5, 0, 1, -10]); add(g, DIRT, el(g, 0, -11, 6, 7.4)); add(g, PAPER, el(g, 0, -11, 3.8, 4.8)); add(g, RED, el(g, 0, -11, 1.7, 2.1)); }); a.s(x - 44, y - 3, [[16, 0, 0, -16], [26, 0, 0, 18], [50, 0, 0, 0], [66, 0, -5, 0], [76, 0, 0, 0]], man(BLUE, MUTED)); a.toss(x - 40, y - 12, x - 2, y - 11, 14, function (g) { ln(g, [0, 5, 0, -5]); add(g, steel, B.P(g, ['M', 0, -5, 'Q', 6, -8, 6, 0, 'Q', 3, -1, 0, -1, 'z'])); }, { from: 24, to: 54, spin: 1080 });
  });

  // ---- 20
  acts('bestiary', play('blink', 'beat'), function (a) { // a paw comes out and feels about
    var q = a.t([-2, 9, 0.8], [-2, 12, 1], [-2, 14, 1.2], [-2, 9, 1.1]); a.k(q[0], q[1], [[0, 0, -4, 0, 0.3, 0.3, 0], [10, 0, -3, 0, 0.4, 0.4, 1], [28, -4, 3, 18, 1, 1], [40, -4, 6, 34], [50, 4, 6, -26], [60, -4, 6, 34], [70, 2, 5, -10], [88, 0, -3, 0, 0.4, 0.4, 1], [98, 0, -4, 0, 0.3, 0.3, 0], [100, 0, -4]], function (g) { add(g, '#B5552E', B.P(g, ['M', -5, -6, 'L', 5, -6, 'L', 6, 6, 'Q', 10, 9, 7, 13, 'Q', 0, 16, -7, 13, 'Q', -10, 9, -6, 6, 'z'])); add(g, PAPER, pg(g, [-6, 12.6, -5, 18, -3, 13.4]) + pg(g, [-1.4, 14, 0, 19, 1.4, 14]) + pg(g, [3, 13.4, 5, 18, 6, 12.6])); }, { size: q[2] });
  }, function (a) { // two heads, no agreement
    var q = a.t([-2, 11, 12], [-2, 15, 12], [-2, 18, 10], [-2, 13, 13]); a.out(q[0], q[1], -14, q[2], function (g) { add(g, TREE, B.P(g, ['M', 16, -6, 'Q', 8, -9, 5, -3, 'Q', 2, 2, -3, 0, 'L', -8, -12, 'L', -5, -13, 'L', 0, -5, 'L', 4, -15, 'L', 7, -14, 'L', 5, -4, 'Q', 9, -2, 16, -3, 'z'])); add(g, TREE, el(g, -8, -14, 4, 2.8) + el(g, 7, -16, 4, 2.8)); add(g, 'k', el(g, -9, -14.6, 0.7, 0.7) + el(g, 8, -16.6, 0.7, 0.7)); add(g, 'ln', pl(g, [-12, -14, -15, -15]) + pl(g, [11, -16, 14, -17])); }, [[34, 0, 0, 10], [44, 0, 0, -10], [54, 0, 0, 10], [66, 0, 0, -4]]);
  });
  acts('mytha', play('orbit', 'beat'), function (a) { // the middle one flares up
    var q = a.t([0, -12, 0.42], [0, -35, 0.6], [0, -48, 0.78], [0, -64, 1.05]); a.k(q[0], q[1], [[0, 0, 0, 0, 0.5, 0.5, 0], [12, 0, 0, 10, 0.7, 0.7, 1], [32, 0, 0, 40, 1.35, 1.35], [48, 0, 0, 70, 1, 1], [66, 0, 0, 100, 1.45, 1.45], [88, 0, 0, 130, 0.7, 0.7, 1], [100, 0, 0, 140, 0.5, 0.5, 0]], function (g) { var i; for (i = 0; i < 8; i++) { var t = Math.PI * i / 4, c = Math.cos(t), s = Math.sin(t); add(g, i % 2 ? RED : YELLOW, pg(g, [7 * c - 2.6 * s, 7 * s + 2.6 * c, 14 * c, 14 * s, 7 * c + 2.6 * s, 7 * s - 2.6 * c])); } add(g, YELLOW, el(g, 0, 0, 7.4, 7.4)); }, { size: q[2] });
  }, function (a) { // he'd put it down if he could
    var y = a.t(20, 20, 22, 28); a.go(-28, y - 4, 24, y + 3, ALL(man(DIRT, 0), function (g) { ln(g, [-3, -7, -6, -15]); ln(g, [3, -7, 6, -15]); add(g, WATER, el(g, 0, -21, 8, 8)); add(g, TREE, B.P(g, ['M', -5, -26, 'Q', 0, -27, 1, -23, 'Q', -2, -19, -5, -21, 'z']) + B.P(g, ['M', 2, -19, 'Q', 6, -20, 6, -17, 'Q', 4, -14.4, 1, -16, 'z'])); }), 8, 1.2);
  });
  acts('mythb', play('flick'), function (a) { // caught with a light
    var x = a.t(4, 6, 12, 10), y = a.t(12, 8, 16, 14), f = [[0, 0, 0, 0, 1, 1, 0]], i; for (i = 0; i <= 8; i++) f.push([8 + i * 10.4, -46 * i / 8, 9 * i / 8 - (i % 2 ? 3 : 0), i % 2 ? -10 : -4, 1, 1, 1]); f.push([100, -52, 10, 0, 1, 1, 0]); a.k(x, y, f, ALL(man(PAPER, DIRT), function (g) { ln(g, [3, -7, 8, -15]); add(g, RED, B.P(g, ['M', 6, -15, 'Q', 4, -21, 10, -26, 'Q', 13, -20, 10.4, -15, 'z'])); add(g, YELLOW, B.P(g, ['M', 7.4, -15, 'Q', 7, -19, 9.4, -21, 'Q', 11, -18, 9.6, -15, 'z'])); }));
  }, function (a) { // a man out of clay
    var x = a.t(-22, -20, -20, -8), y = a.t(16, 18, 22, 28); a.s(x, y, [[18, 0, 0, 10], [30, 0, 0, 0], [42, 0, 0, 10], [54, 0, 0, 0], [66, 0, 0, 10]], ALL(man(BLUE, 0), function (g) { ln(g, [3, -7, 9, -6]); ln(g, [3, -5, 9, -3]); })); a.k(x + 14, y, [[0, 0, 0, 0, 1.4, 0.2, 0], [8, 0, 0, 0, 1.4, 0.25, 1], [28, 0, 0, 0, 1.2, 0.5], [36, 0, 0, 0, 1.3, 0.45], [54, 0, 0, 0, 1, 1], [64, 0, -4, -8], [74, 0, 0, 8], [82, 0, -3, 0], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, '#B5704E', el(g, 0, -4.6, 3.6, 4.8)); add(g, '#B5704E', el(g, 0, -11.6, 3.2, 3.2)); ln(g, [-3, -6, -7, -9]); ln(g, [3, -6, 7, -9]); add(g, 'k', el(g, -1.2, -12, 0.5, 0.5) + el(g, 1.2, -12, 0.5, 0.5)); });
  });
  acts('fiction', play('swing'), function (a) { // out of chapter four, still running
    var y = a.t(20, 24, 26, 28); a.go(-24, y - 5, 40, y + 3, ALL(man(steel, MUTED), function (g) { ln(g, [-3, -7, -6, -11]); ln(g, [3, -7, 6, -11]); }), 7, 2.6); a.go(-44, y - 7, 20, y + 1, function (g) { add(g, TREE, B.P(g, ['M', -14, -2, 'Q', -8, -4, -6, -8, 'Q', -2, -12, 3, -9, 'L', 5, -15, 'Q', 8, -19, 14, -16, 'L', 13, -13, 'L', 8, -12, 'L', 7, -4, 'L', 6, 0, 'L', 3, 0, 'L', 2, -3, 'L', -3, -3, 'L', -4, 0, 'L', -7, 0, 'L', -7, -3, 'z'])); add(g, RED, pg(g, [-3, -9, -9, -19, -1, -15, 4, -18, 2, -9])); add(g, 'k', el(g, 9, -15.6, 0.7, 0.7)); }, 6, 1.6);
  }, function (a) { // the letters get out
    var d = a.t([10, 4], [-5.6, 4], [-5.4, 5], [-5.6, 2]), L = [[0, 0, 3, -8, 6, 0], [0, 0, 0, -8, 5, -6, 0, -4, 5, -1.6, 0, 0], [5, -7, 0, -7, 0, 0, 5, 0]]; [[-14, -20], [-2, -30], [10, -24], [-20, -34], [4, -42]].forEach(function (q, i) { var s = i * 9; a.k(d[0] - 2, d[1], [[0, 0, 0, 0, 0.3, 0.3, 0], [s, 0, 0, 0, 0.3, 0.3, 0], [s + 8, q[0] * 0.2, q[1] * 0.1, -20, 0.8, 0.8, 1], [s + 24, q[0] * 0.8 + 4, q[1] * 0.4, 16, 1.2, 1.2], [s + 40, q[0] - 3, q[1] * 0.75, -14, 1.2, 1.2, 1], [s + 56, q[0], q[1], 10, 1.2, 1.2, 0], [100, q[0], q[1]]], function (g) { add(g, [PAPER, YELLOW, PINK][i % 3], pg(g, [-3, -10.6, 9, -10.6, 9, 2.6, -3, 2.6])); ln(g, L[i % 3]); if (i % 3 === 0) ln(g, [1.2, -3, 4.8, -3]); }, { size: 0.8 }); });
  });
  acts('deculture', function (a) { // the long plait
    var q = a.t([10, -15, 17], [14, -35, 28], [14, -38, 30], [14, -44, 34]); a.play('wave'); a.k(q[0], q[1], [[0, 0, 0, 0, 1, 0.05, 0], [8, 0, 0, 0, 1, 0.08, 1], [34, 0, 0, 0, 1, 1], [46, 0, 0, 7], [58, 0, 0, -7], [70, 0, 0, 3], [90, 0, 0, 0, 1, 0.1, 1], [100, 0, 0, 0, 1, 0.05, 0]], function (g) { var i, n = Math.round(q[2] / 4.4); for (i = 0; i < n; i++) add(g, YELLOW, el(g, i % 2 ? 0.8 : -0.8, 2 + i * 4.4, 2.6, 2.7)); add(g, RED, el(g, 0, 2 + n * 4.4, 2, 1.6)); });
    a.s(q[0], q[1], [[30, 0, 0, -6], [60, 0, 0, 6], [80, 0, 0, 0]], function (g) { add(g, CAP, el(g, 0, -1, 2.8, 2.8)); add(g, YELLOW, B.P(g, ['M', -3, 0, 'Q', -3.4, -4.6, 0, -4.6, 'Q', 3.4, -4.6, 3, 0, 'Q', 1.8, -3, 0, -2.6, 'Q', -1.8, -3, -3, 0, 'z'])); });
  }, function (a) { // any princess will do
    var y = a.t(20, 20, 20, 22), f = [], i; for (i = 0; i <= 6; i++) f.push([i * 16.6, 50 * i / 6, 6 * i / 6 - (i % 2 ? 11 : 0), i % 2 ? -8 : 0, i % 2 ? 0.92 : 1.14, i % 2 ? 1.12 : 0.84, i % 6 ? 1 : 0]); a.k(-26, y, f, function (g) { add(g, TREE, el(g, -5, -1.6, 3, 2) + el(g, 5, -1.6, 3, 2)); add(g, TREE, B.P(g, ['M', -6, -1, 'Q', -7, -9, 0, -9, 'Q', 7, -9, 6, -1, 'z'])); add(g, PAPER, el(g, -3, -9.6, 2, 2) + el(g, 3, -9.6, 2, 2)); add(g, 'k', el(g, -2.6, -9.6, 0.8, 0.8) + el(g, 3.4, -9.6, 0.8, 0.8)); ln(g, [-3, -4, 3, -4]); add(g, YELLOW, pg(g, [-3.4, -11.6, -4, -16, -1.6, -13.6, 0, -17, 1.6, -13.6, 4, -16, 3.4, -11.6])); });
  }, function (a) { // the witch, on her way home
    var y = a.t(-34, -52, -64, -78), i, f = []; for (i = 0; i <= 8; i++) f.push([i * 12.5, 46 - 92 * i / 8, 14 * Math.sin(Math.PI * i / 4) , i % 2 ? 6 : -4, 1, 1, i % 8 ? 1 : 0]); a.k(0, y, f, function (g) { ln(g, [-14, 0, 14, 0]); add(g, YELLOW, pg(g, [10, -1, 19, -5, 18, 0, 19, 5, 10, 1])); add(g, 'k', B.P(g, ['M', -4, -9, 'L', 2, -9, 'Q', 3, -4, 9, -4, 'L', 5, 1, 'L', -4, 1, 'z'])); ln(g, [-3, -6, -9, -1]); add(g, CAP, el(g, -1.4, -11.6, 3, 3)); add(g, 'k', pg(g, [-7, -13.4, 5, -13, 2, -14.6, 5, -22, -4, -14.6])); }, { ease: 'linear' });
  });

  // ---- the epics of 16 to 20
  acts('e15', function (a) { // the dragon looks round to see who is in
    a.k(20, -28, [[0, -22, 6, 0, 1, 1, 0], [6, -22, 6, 0, 1, 1, 1], [26, 6, 0, 0], [36, 6, 0, 10], [46, 6, 0, -6], [56, 6, 0, 8], [66, 6, 0, 0], [92, -22, 6, 0, 1, 1, 1], [100, -22, 6, 0, 1, 1, 0]], function (g) { add(g, TREE, B.P(g, ['M', -10, 22, 'Q', 2, 16, 4, 0, 'Q', 4, -12, 14, -13, 'L', 24, -12, 'Q', 30, -9, 28, -4, 'L', 16, -2, 'Q', 13, 4, 12, 10, 'Q', 6, 28, -10, 32, 'z'])); add(g, YELLOW, pg(g, [10, -12, 8, -20, 15, -13]) + pg(g, [15, -13, 15, -20, 20, -12.6])); add(g, PAPER, el(g, 16, -9, 2.4, 2.4)); add(g, 'k', el(g, 17, -9, 1, 1.4) + el(g, 26, -8, 0.8, 0.8)); }, { back: 1, size: 1.2 });
  }, function (a) { // the royal coach
    a.go(-52, 16, 34, 28, function (g) { add(g, YELLOW, B.P(g, ['M', -11, -7, 'Q', -13, -20, 0, -20, 'Q', 13, -20, 11, -7, 'z'])); add(g, WATER, pg(g, [-5, -10, 5, -10, 4, -17, -4, -17])); add(g, CAP, el(g, 0, -12, 2.4, 2.6)); add(g, RED, pg(g, [-3, -20, -4, -25, -1.4, -22.6, 0, -26, 1.4, -22.6, 4, -25, 3, -20])); add(g, PAPER, el(g, -8, -4, 5, 5) + el(g, 8, -4, 5, 5)); add(g, 'ln', pl(g, [-12, -4, -4, -4]) + pl(g, [-8, -8, -8, 0]) + pl(g, [4, -4, 12, -4]) + pl(g, [8, -8, 8, 0])); ln(g, [13, -5, 22, -6]); B.at(g, 26, 1, 1, P.beast(PAPER, 7, 7, { neck: 0.9, ears: 3, tail: 3 })); }, 8, 1.2);
  }, function (a) { // out by the window on knotted sheets
    a.k(14, -52, [[0, 0, 0, 0, 1, 0.05, 0], [6, 0, 0, 0, 1, 0.08, 1], [24, 0, 0, 0, 1, 1], [40, 0, 0, 4], [56, 0, 0, -4], [72, 0, 0, 3], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { for (var i = 0; i < 6; i++) add(g, PAPER, pg(g, [-1.4, i * 9, 1.4, i * 9, 2.6, i * 9 + 5, 0.8, i * 9 + 9, -0.8, i * 9 + 9, -2.6, i * 9 + 5])); }); var f = [[0, 0, 0, 0, 1, 1, 0], [24, 0, 0, 0, 1, 1, 0]], i; for (i = 0; i <= 7; i++) f.push([28 + i * 8, i % 2 ? 1.6 : -1.6, i * 7.4, i % 2 ? 7 : -7, 1, 1, 1]); f.push([93, 6, 56, 0, 1, 1, 1], [100, 10, 58, 0, 1, 1, 0]); a.k(14, -42, f, ALL(man(PAPER, 0), function (g) { ln(g, [-3, -1.6, 3, -1.6]); ln(g, [-3.4, -4.4, 3.4, -4.4]); ln(g, [-2.6, -7, -1, -14]); ln(g, [2.6, -7, 1, -13]); }), { size: 1.1 });
  });
  acts('e16', function (a) { // somebody rubbed the lamp
    a.k(-34, 12, [[0, 0, 0, 0, 0.1, 0.05, 0], [14, 0, 0, 0, 0.1, 0.05, 1], [34, 0, 0, 0, 1.1, 1.15], [44, 0, 0, -5, 1, 1], [56, 0, 0, 5, 1, 1.05], [68, 0, 0, 0, 1, 1], [90, 0, 0, 0, 0.1, 0.05, 1], [98, 0, 0, 0, 0.1, 0.05, 0], [100, 0, 0]], function (g) { add(g, WATER, B.P(g, ['M', 0, 0, 'Q', -7, -8, 1, -13, 'Q', -10, -15, -9, -28, 'L', 9, -28, 'Q', 11, -16, 4, -12, 'Q', -2, -7, 0, 0, 'z'])); ln(g, [-8, -26, -13, -20, -4, -19]); ln(g, [8, -26, 13, -20, 4, -19]); add(g, WATER, el(g, 0, -33, 5, 5)); add(g, RED, B.P(g, ['M', -6, -35, 'Q', 0, -46, 6, -35, 'z'])); add(g, 'k', el(g, -1.8, -32.6, 0.8, 0.8) + el(g, 1.8, -32.6, 0.8, 0.8)); });
    a.s(-40, 22, [[10, 0, 0, -10], [16, 0, 0, 8], [22, 0, 0, -6], [28, 0, 0, 0]], function (g) { add(g, YELLOW, B.P(g, ['M', -9, -6, 'Q', -2, -11, 3, -6, 'Q', 8, -5, 13, -10, 'Q', 12, 0, 2, 1, 'L', -4, 1, 'Q', -9, -1, -9, -6, 'z'])); add(g, 'ln', B.P(g, ['M', -9, -6, 'Q', -15, -8, -13, -3, 'Q', -11, -1, -8, -2])); });
  }, function (a) { // the quick way across town
    var f = [], i; for (i = 0; i <= 8; i++) f.push([i * 12.5, -50 + 100 * i / 8, -16 * Math.sin(Math.PI * i / 8) + (i % 2 ? 3 : -3), i % 2 ? 8 : -8, 1, 1, i % 8 ? 1 : 0]); a.k(0, -44, f, ALL(function (g) { add(g, RED, B.P(g, ['M', -15, 0, 'Q', -8, -5, 0, 0, 'Q', 8, 5, 15, -1, 'L', 15, 3, 'Q', 8, 8, 0, 3, 'Q', -8, -1, -15, 4, 'z'])); add(g, YELLOW, pg(g, [-15, 0, -18, 1, -18, 4, -15, 4]) + pg(g, [15, -1, 18, -1, 18, 2, 15, 3])); }, put(0, 1, ALL(man(BLUE, 0), function (g) { add(g, PAPER, B.P(g, ['M', -4, -10, 'Q', -4, -16, 0, -16, 'Q', 4, -16, 4, -10.6, 'z'])); }))));
  }, function (a) { // up it comes, to the pipe
    a.prop(-32, 22, ALL(man(PAPER, RED), function (g) { ln(g, [3, -8, 11, -4]); add(g, YELLOW, el(g, 11, -4, 2, 1.7)); })); a.k(-13, 17, [[0, 0, 0, 0, 1, 0.05, 0], [10, 0, 0, 0, 1, 0.1, 1], [30, 0, 0, 0, 1, 1], [42, 0, 0, 12], [54, 0, 0, -12], [66, 0, 0, 12], [76, 0, 0, 0], [90, 0, 0, 0, 1, 0.1, 1], [100, 0, 0, 0, 1, 0.05, 0]], function (g) { add(g, TREE, B.P(g, ['M', -2.6, 0, 'Q', -8, -8, -1, -13, 'Q', 4, -17, -1, -23, 'L', 3, -25, 'Q', 9, -17, 3, -11, 'Q', -2, -7, 2.6, 0, 'z'])); add(g, TREE, el(g, -1, -25, 5, 3.6)); add(g, 'k', el(g, -3, -26, 0.8, 0.8)); ln(g, [-6, -24.6, -9.4, -25.6]); }); a.prop(-13, 24, function (g) { add(g, DIRT, B.P(g, ['M', -7, -8, 'Q', -9, 0, 0, 0, 'Q', 9, 0, 7, -8, 'z'])); add(g, 'k', el(g, 0, -8, 7, 2.4)); ln(g, [-7, -4, 7, -4]); });
  });
  acts('e17', function (a) { // a mime, and a rope that is not there
    a.k(-30, 26, [[0, -8, -1, 0, 1, 1, 0], [10, 0, 0, 0, 1, 1, 1], [20, 0, 0, 16], [32, -7, 0, -18], [42, -3, 0, 14], [54, -11, 0, -18], [64, -7, 0, 14], [76, -15, 0, -20], [82, -20, 0, -70], [92, -20, 0, -70, 1, 1, 1], [100, -20, 0, -70, 1, 1, 0]], ALL(function (g) { ln(g, [-3, -6, 8, -8]); ln(g, [3, -7, 11, -8]); }, man(PAPER, 'k'), function (g) { ln(g, [-3.4, -7, 3.4, -7]); ln(g, [-3.8, -4, 3.8, -4]); add(g, RED, pg(g, [-2.4, -9, 2.4, -9, 1.6, -7.6, -1.6, -7.6])); }), { size: 1.4 });
  }, function (a) { // the new bill goes up
    a.k(0, -62, [[0, 0, 0, 0, 1, 0.05, 0], [10, 0, 0, 0, 1, 0.08, 1], [52, 0, 0, 0, 1, 1], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (g) { add(g, YELLOW, pg(g, [-13, 0, 11, 0, 11, 44, -13, 44])); add(g, BLUE, el(g, -1, 13, 6, 6)); ln(g, [-9, 26, 7, 26]); ln(g, [-9, 31, 7, 31]); ln(g, [-5, 36, 3, 36]); }); a.s(20, -54, [[18, -14, 4, 0], [28, -26, 12, 0], [38, -10, 20, 0], [48, -26, 28, 0], [58, -10, 38, 0], [70, 2, 44, 0]], function (g) { ln(g, [0, 0, 18, 26]); add(g, DIRT, pg(g, [-7, -3, 5, -3, 5, 1, -7, 1])); add(g, PAPER, pg(g, [-7, -6, 5, -6, 5, -3, -7, -3])); }, { stay: 1 });
  }, function (a) { // madame and the poodle
    a.go(-46, 16, 26, 26, ALL(function (g) { add(g, PINK, pg(g, [-2.6, -8, 2.6, -8, 6, 0, -6, 0])); }, man(PINK, 0), function (g) { add(g, RED, el(g, 0, -13, 6, 1.7)); ln(g, [3, -7, 7, -7, 15, -6]); }, put(20, 1, function (g) { ln(g, [-4, -5, -4, 0]); ln(g, [3, -5, 3, 0]); add(g, PAPER, el(g, -5, -7, 3.6, 3.4) + el(g, 0, -6, 4, 2.4) + el(g, 3, -8, 3.6, 3.6)); add(g, PAPER, el(g, 6, -13, 3.2, 3) + el(g, -9, -11, 2, 2) + el(g, -4, -1, 1.7, 1.4) + el(g, 3, -1, 1.7, 1.4)); add(g, 'k', el(g, 7.4, -13, 0.6, 0.6) + el(g, 9.4, -12, 0.7, 0.7)); })), 9, 1.6, { size: 1.15 });
  });
  acts('e18', function (a) { // fishing in it, and something bites
    a.k(-52, 22, [[0, -6, -2, 0, 1, 1, 0], [10, 0, 0, 0, 1, 1, 1], [40, 0, 0, 6], [48, 0, 0, 14], [56, 0, 0, 6], [62, 0, 0, 14], [74, -2, 0, -22], [92, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], ALL(man(BLUE, YELLOW), function (g) { ln(g, [2, -7, 7, -9]); ln(g, [4, -5, 22, -32]); }), { size: 1.4 });
    a.k(-22, -24, [[0, 0, 0, 0, 0.1, 1, 0], [14, 0, 0, 0, 0.1, 1, 1], [30, 0, 0, 0, 1, 1], [62, 0, 0, 0, 1, 1, 1], [68, 0, 0, 0, 0.3, 1, 0], [100, 0, 0]], function (g) { ln(g, [0, 0, 18, -14]); });
    a.k(-6, -38, [[0, 0, 0, 0, 0.2, 0.2, 0], [60, 0, 0, 0, 0.2, 0.2, 0], [64, 0, 0, 40, 0.5, 0.5, 1], [76, -22, -16, 200, 1, 1], [90, -42, 34, 400, 1, 1, 1], [100, -46, 50, 460, 1, 1, 0]], function (g) { add(g, '#8A5A3C', B.P(g, ['M', -5, -9, 'L', 2, -9, 'L', 2, -1, 'Q', 10, 0, 10, 6, 'L', -5, 6, 'z'])); }, { size: 1.2 });
  }, function (a) { // a traveller comes through from somewhere else
    a.k(-6, -34, [[0, 0, 0, 0, 0.1, 0.1, 0], [10, 0, 0, 90, 0.2, 0.2, 1], [34, 0, 6, 340, 0.8, 0.8], [46, -8, 40, 360, 1.3, 1.3], [54, -8, 42, 360, 1.5, 1.1], [62, -8, 40, 372, 1.3, 1.3], [72, -8, 40, 350], [82, -8, 40, 360], [92, -8, 40, 360, 1.3, 1.3, 1], [100, -8, 40, 360, 1.3, 1.3, 0]], ALL(function (g) { add(g, '#8A5AA8', pg(g, [-3, -9, 3, -9, 6, 0, -6, 0])); }, man('#8A5AA8', 0), function (g) { add(g, '#8A5AA8', B.P(g, ['M', -4.4, -8, 'Q', -4.6, -16, 0, -17, 'Q', 4.6, -16, 4.4, -8, 'Q', 2.6, -13, 0, -13, 'Q', -2.6, -13, -4.4, -8, 'z'])); }));
  }, function (a) { // it takes whatever is lying about
    [[-46, 16, 0, 0], [40, 22, 12, 1], [-30, 28, 24, 2]].forEach(function (q) { a.k(-6, -38, [[0, q[0], q[1] + 38, 0, 1.2, 1.2, 0], [q[2] + 2, q[0], q[1] + 38, 0, 1.2, 1.2, q[2] ? 0 : 0], [q[2] + 10, q[0], q[1] + 38, 0, 1.2, 1.2, 1], [q[2] + 18, q[0] * 0.9, (q[1] + 38) * 0.9, 30], [q[2] + 38, q[0] * 0.3, (q[1] + 38) * 0.45, 260, 0.9, 0.9], [q[2] + 58, 0, 0, 620, 0.25, 0.25, 1], [q[2] + 66, 0, 0, 720, 0.05, 0.05, 0], [100, 0, 0, 720, 0.05, 0.05, 0]], [function (g) { add(g, '#8A5A3C', B.P(g, ['M', -4, -10, 'L', 2, -10, 'L', 2, -4, 'Q', 8, -4, 8, 0, 'L', -4, 0, 'z'])); }, function (g) { add(g, DIRT, el(g, 0, -4, 5, 5)); ln(g, [-5, -4, 5, -4]); }, function (g) { add(g, BLUE, pg(g, [-6, -8, 6, -8, 6, 0, -6, 0])); add(g, PAPER, pg(g, [-6, 0, 6, 0, 6, 1.8, -6, 1.8])); }][q[3]]); });
  });
  acts('e19', function (a) { // windfalls, and a customer
    [[-26, -62, 30, 0], [24, -66, 26, 12], [40, -58, 20, 24]].forEach(function (q) { var d = q[2] - q[1]; a.k(q[0], q[1], [[0, 0, 0, 0, 1, 1, 0], [2 + q[3], 0, 0, 0, 1, 1, 0], [8 + q[3], 0, 0, 12, 1, 1, 1], [14 + q[3], 0, 0, -12, 1, 1, 1, 'ease-in'], [34 + q[3], 0, d, 60, 1, 1, 1, 'ease-out'], [42 + q[3], 4, d - 12, 120, 1, 1, 1, 'ease-in'], [50 + q[3], 8, d, 180], [92, 8, d, 180, 1, 1, 1], [100, 8, d, 180, 1, 1, 0]], function (g) { add(g, RED, el(g, 0, 0, 4.4, 4.2)); ln(g, [0, -4, 1, -7]); }); });
    a.k(-62, 26, [[0, -8, -1, 0, 1, 1, 0], [30, -4, -1, 0, 1, 1, 1], [42, 6, 0, 4], [54, 16, 2, -4], [66, 26, 3, 4], [80, 34, 5, 0], [93, 36, 5, 0, 1, 1, 1], [100, 36, 5, 0, 1, 1, 0]], function (g) { add(g, '#8A5A3C', pg(g, [-11, 0, -12, -6, -8, -6, -7, -12, -3, -9, 0, -14, 3, -9, 6, -11, 7, -5, 12, -2, 8, 1])); add(g, 'k', el(g, 12, -2, 1.2, 1.1) + el(g, 7, -4, 0.8, 0.8)); });
  }, function (a) { // higher
    a.prop(-28, -84, function (g) { ln(g, [-6, 0, 6, 0]); }); a.s(-28, -84, [[16, 0, 0, 16], [32, 0, 0, -20], [50, 0, 0, 22], [68, 0, 0, -20], [86, 0, 0, 10]], ALL(function (g) { ln(g, [-5, 0, -5, 62]); ln(g, [5, 0, 5, 62]); add(g, DIRT, pg(g, [-7, 61, 7, 61, 7, 64, -7, 64])); }, put(0, 62, ALL(man(RED, 0), function (g) { ln(g, [-3, -7, -5, -12]); ln(g, [3, -7, 5, -12]); ln(g, [-1, 1, 3, 6]); }), 1.2)));
  }, function (a) { // a squirrel with an acorn
    a.k(2, 6, [[0, -30, 12, 0, 1, 1, 0], [8, -26, 11, 0, 1, 1, 1], [16, -16, 5, -14], [24, -8, 6, 6], [32, 0, -4, -80], [44, 4, -24, -96], [54, -4, -42, -80], [64, 4, -60, -96], [76, -2, -80, -84], [90, 0, -96, -90, 1, 1, 1], [100, 0, -102, -90, 1, 1, 0]], function (g) { add(g, '#B5552E', B.P(g, ['M', -5, -1, 'Q', -16, -2, -14, -10, 'Q', -12, -16, -7, -13, 'Q', -10, -8, -4, -5, 'z'])); add(g, '#B5552E', el(g, 0, -3.6, 6, 3.6)); add(g, '#B5552E', el(g, 7, -6.4, 3, 2.7)); add(g, 'k', el(g, 8, -7, 0.6, 0.6)); add(g, DIRT, el(g, 10.6, -4.6, 1.9, 2)); }, { size: 1.15 });
  });

  // ---- the bridge
  var at = BRIDGE.at, over = function (s, w) { return at(s, w, BRIDGE.deck(s)); };
  acts('bridge', function (a) { // a ship goes under: out from below the road early on, then away over the open water
    var o = at(0.46, 0, 0), fr = [[0, -5, 0], [6, -4, 1], [22, 0], [36, 2.6], [50, 4.2], [64, 5.8], [78, 7.3], [92, 8.8, 1], [100, 9.6, 0]].map(function (f, i) { var p = at(0.46, f[1], 0); return [f[0], p[0] - o[0], p[1] - o[1], i % 2 ? 2 : -2, 1, 1, f[2]]; });
    a.k(o[0], o[1], fr, function (g) {
      add(g, PAPER, pg(g, [-20, 3, 20, 3, 13, 7.5, -13, 7.5])); add(g, DIRT, pg(g, [-19, -6, 19, -6, 13, 5, -13, 5])); add(g, RED, pg(g, [-17.5, -3.5, 17.5, -3.5, 16, 0, -16, 0]));
      ln(g, [0, -6, 0, -38]); add(g, YELLOW, pg(g, [2, -36, 2, -9, 18, -10])); add(g, PAPER, pg(g, [-2, -33, -2, -9, -15, -10])); add(g, BLUE, pg(g, [0, -44, 9, -41, 0, -38]));
    }, { back: true, ease: 'linear' });
  }, function (a) { // a procession crosses, flags up, behind the near rail, cables and towers
    [0, 1, 2, 3, 4, 5].forEach(function (i) {
      var s0 = 0.3 + i * 0.036, o = over(s0, 0.6), fr = [], j;
      for (j = 0; j <= 10; j++) { var p = over(s0 + j * 0.022, 0.6); fr.push([j * 10, p[0] - o[0], p[1] - o[1] - (j % 2 ? 3 : 0), 0, 1, 1, j && j < 10 ? 1 : 0]); }
      a.k(o[0], o[1], fr, man([BLUE, RED, TREE, YELLOW][i % 4], INK, P.stick(24, [YELLOW, BLUE, RED, PAPER][i % 4])), { ease: 'linear', size: 1.35 });
    });
    a.k(0, 0, [[0, 0, 0], [100, 0, 0]], BRIDGE.near);
  }, function (a) { // fireworks over the towers
    [[0.27, -30, 0, YELLOW], [0.73, -40, 14, RED], [0.5, -70, 28, PAPER], [0.36, -10, 42, PINK], [0.64, -14, 50, YELLOW]].forEach(function (q) {
      var p = at(q[0], 0, 175 + q[1] * -0.5), f = q[2];
      a.k(p[0], p[1], [[0, 0, 46, 0, 0.1, 0.1, 0], [f + 1, 0, 46, 0, 0.12, 0.12, 1, 'ease-out'], [f + 14, 0, 0, 0, 0.12, 0.12, 1, 'ease-out'], [f + 32, 0, 0, 20, 1.25, 1.25, 1], [f + 46, 0, 5, 26, 1.4, 1.4, 0], [100, 0, 5, 26, 1.4, 1.4, 0]], function (g) { var i, d = ''; for (i = 0; i < 10; i++) { var t = i * Math.PI / 5, x = Math.cos(t), y = Math.sin(t); d += pl(g, [x * 7, y * 7, x * 17, y * 17]); add(g, q[3], el(g, x * 21, y * 21, 3, 3)); } add(g, 'ln', d); });
    });
  });
})();
