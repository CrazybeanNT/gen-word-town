// Little things that turn up on the open sea, play once and go; js/sea.js picks one and finds it a place. Drawn in map pixels about 0, 0 on the waterline, y down.
// tier: 0 common to 3 legendary; ms: how long it plays; box: [left, top, right, bottom] of all it ever covers; draw: gives its markup, moving by transform and opacity only
var SEA = (function () {
  var KINDS = [], css, n, MS, DEEP = '#3F62B5', SKIN = '#6F87C9', GLASS = '#7FD1B0', FUR = '#9A6B45', ICE = '#CFEBFA', ROSE = '#E8705A', JADE = '#2FA58C', DUSK = '#4B4F8F', GHOST = '#D3F2E6';
  function kind(name, tier, ms, box, draw) { KINDS.push({ name: name, tier: tier, ms: ms, box: box, draw: function () { css = ''; n = 0; MS = ms; var art = draw(); return '<style>' + css + '</style>' + art; } }); }
  // fn's shapes, k times their size
  function d(fn, k) { var g = pen(0, 0, (k || 1) / Z); fn(g); return opsSvg(g.ops); }
  function P(a) { return KIT.P(pen(0, 0, 1 / Z), a); }
  function shape(col, a) { return '<path d="' + P(a) + '" fill="' + col + '"/>'; }
  function line(col, w, a) { return '<path d="' + P(a) + '" fill="none" stroke="' + col + '" stroke-width="' + w + '"/>'; }
  function oval(col, x, y, rx, ry) { return shape(col, ['M', x - rx, y, 'Q', x - rx, y - ry, x, y - ry, 'Q', x + rx, y - ry, x + rx, y, 'Q', x + rx, y + ry, x, y + ry, 'Q', x - rx, y + ry, x - rx, y, 'z']); }
  function dot(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + INK + '" stroke="none"/>'; }
  function round(col, x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + col + '"/>'; }
  function lamp(a) { return '<path class="lit" d="' + P(a) + '" fill="' + YELLOW + '"/>'; } // shines at night
  function lampAt(x, y, r) { return lamp(['M', x - r, y - r, 'L', x + r, y - r, x + r, y + r, x - r, y + r, 'z']); }
  function put(x, y, inner, more) { return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ')' + (more || '') + '">' + inner + '</g>'; }
  // inner goes through the frames (keyed() in acts.js). o.pin: what it turns about; o.ms: one round of a loop; o.late: a share of a round it is ahead by
  function move(fr, inner, o) {
    o = o || {}; var id = 'sea' + n++, pin = o.pin || [0, 0]; css += keyed(id, fr, 1);
    return '<g style="transform-origin:' + pin[0] + 'px ' + pin[1] + 'px;animation:' + id + ' ' + (o.ms || MS) + 'ms ' + (o.ease || 'ease-in-out') + (o.ms ? ' ' + -Math.round((o.late || 0) * o.ms) + 'ms infinite' : '') + ' both">' + inner + '</g>';
  }
  function sway(deg, up, ms, inner, pin, late) { return move([[0, 0, 0, -deg], [50, 0, -up, deg], [100, 0, 0, -deg]], inner, { ms: ms, pin: pin, late: late }); }
  function show(t0, t1, inner, t) { t = t || 3; return move((t0 ? [[0, 0, 0, 0, 1, 1, 0], [t0, 0, 0, 0, 1, 1, 0]] : [[0, 0, 0, 0, 1, 1, 0]]).concat([[t0 + t, 0, 0, 0, 1, 1, 1], [t1 - t, 0, 0, 0, 1, 1, 1], [t1, 0, 0, 0, 1, 1, 0]], t1 < 100 ? [[100, 0, 0, 0, 1, 1, 0]] : []), inner); }
  // only what is above the waterline at y shows; rx: half the width of what sticks out, for a rounded front edge
  function above(inner, rx, y) {
    var id = 'seac' + n++; rx = rx || 0; y = y || 0;
    return '<clipPath id="' + id + '"><path d="M-400 -400H400V' + y + 'H' + rx + (rx ? 'A' + rx + ' ' + n1(rx * 0.3) + ' 0 0 1 ' + -rx + ' ' + y : '') + 'H-400z"/></clipPath><g clip-path="url(#' + id + ')">' + inner + '</g>';
  }
  function foam(x, y, w) { return line(PAPER, 2, ['M', x - w, y, 'Q', x - w * 0.8, y + w * 0.34, x, y + w * 0.36, 'Q', x + w * 0.8, y + w * 0.34, x + w, y, 'M', x - w - 7, y + 3, 'L', x - w - 3, y + 6, 'M', x + w + 7, y + 3, 'L', x + w + 3, y + 6]); }
  // from moment t (percent): a ring that spreads and drops that fly
  function splash(x, y, r, t, many) {
    var pc = 100 / MS, o = '<path d="M' + -r + ' 0a' + r + ' ' + n1(r * 0.36) + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + n1(r * 0.36) + ' 0 1 0 ' + -2 * r + ' 0z" fill="none" stroke="' + PAPER + '" stroke-width="2.5"/>', i, k = many || 5;
    function at(q) { return Math.min(100, n1(t + q * pc)); }
    var hid = t ? [[0, 0, 0, 0, 0.3, 0.3, 0], [t, 0, 0, 0, 0.3, 0.3, 0]] : [[0, 0, 0, 0, 0.3, 0.3, 0]];
    o = move(hid.concat([[at(90), 0, 0, 0, 0.45, 0.45, 1], [at(900), 0, 0, 0, 1.1, 1.1, 0]], at(900) < 100 ? [[100]] : []), o, { ease: 'ease-out' });
    for (i = 0; i < k; i++) {
      var u = k > 1 ? i / (k - 1) * 2 - 1 : 0, h = r * (1.35 - Math.abs(u) * 0.6) * (0.7 + 0.6 * hash(i, r + x)), q = n1(Math.max(1.8, r * 0.11) * (1.2 - Math.abs(u) * 0.35)), dx = u * r * 0.95;
      o += move((t ? [[0, 0, 0, 0, 1, 1, 0], [t, 0, 0, 0, 1, 1, 0, 'ease-out']] : [[0, 0, 0, 0, 1, 1, 0, 'ease-out']]).concat([[at(60), dx * 0.2, -h * 0.35, 0, 1, 1, 1, 'ease-out'], [at(330), dx * 0.6, -h, 0, 1, 1, 1, 'ease-in'], [at(720), dx, 2, 0, 1, 1, 1], [at(760), dx, 2, 0, 1, 1, 0]], at(760) < 100 ? [[100]] : []), '<circle r="' + q + '" fill="' + PAPER + '" stroke-width="1.6"/>');
    }
    return put(x, y, o);
  }
  function bubbles(x, y, t, w) {
    return [0, 1, 2, 3].map(function (i) { var a = Math.min(94, t + i * 1.7); return put(x + (i % 2 ? 1 : -1) * (w || 6) * (0.4 + i * 0.2), y, move([[0, 0, 0, 0, 0.3, 0.3, 0], [a, 0, 0, 0, 0.3, 0.3, 0], [a + 2, 0, -2, 0, 1, 1, 1], [Math.min(99, a + 6), 0, -5, 0, 1.25, 1.25, 0], [100]], '<circle r="' + (3 - i * 0.4) + '" fill="' + PAPER + '" stroke-width="1.4"/>')); }).join('');
  }
  // a leap from x0 to x1, h high, between two moments; low: how deep it starts; a: how it is turned at the start, and the other way at the end
  function leap(x0, x1, h, t0, t1, a, low, inner) {
    var fr = [], i, u; low = low || 0;
    if (t0) fr.push([0, x0, low, a, 1, 1, 0], [t0 - 0.1, x0, low, a, 1, 1, 0]);
    for (i = 0; i <= 8; i++) { u = i / 8; fr.push([n1(t0 + (t1 - t0) * u), n1(x0 + (x1 - x0) * u), n1(low - (h + low) * 4 * u * (1 - u)), n1(a * (1 - 2 * u)), 1, 1, 1]); }
    if (t1 < 100) fr.push([t1 + 0.1, null, null, null, 1, 1, 0], [100]);
    return move(fr, inner, { ease: 'linear' });
  }
  function swim(x0, x1, inner) { return move([[0, x0, 0, 0, 1, 1, 0], [7, x0 + (x1 - x0) * 0.07, 0, 0, 1, 1, 1], [93, x0 + (x1 - x0) * 0.93, 0, 0, 1, 1, 1], [100, x1, 0, 0, 1, 1, 0]], inner, { ease: 'linear' }); }

  // ---- common
  kind('fish', 0, 3400, [-62, -52, 62, 16], function () {
    var f = shape('#F28C28', ['M', -13, 0, 'Q', -2, -9, 9, 0, 'Q', -2, 9, -13, 0, 'z']) + shape('#F28C28', ['M', 7, 0, 'L', 16, -6, 14, 0, 16, 6, 'z']) + line(INK, 1.6, ['M', -4, -4, 'Q', -1, 0, -4, 4]) + dot(-8, -1.4, 1.3);
    return above(leap(46, 2, 40, 6, 38, 42, 16, f) + leap(-8, -46, 28, 52, 80, 42, 16, f)) + splash(42, 1, 11, 6) + splash(4, 1, 13, 36) + splash(-10, 1, 10, 52) + splash(-44, 1, 12, 77);
  });
  kind('ducks', 0, 9500, [-92, -28, 80, 14], function () {
    function duck(col, k, late) { return foam(0, 1, 6.5 * k) + sway(3, 1.4, 900, d(PROP.duck(col), k), [0, 0], late); }
    return swim(-34, 44, put(14, 0, duck(PAPER, 1.9, 0)) + put(-12, 3, duck(YELLOW, 1, 0.3)) + put(-28, 1, duck(YELLOW, 1, 0.6)) + // the last one falls behind and hurries after
      move([[0, -42, 3], [25, -42, 3], [55, -58, 4], [62, -58, 4], [78, -41, 3], [100, -41, 3]], duck(YELLOW, 1, 0.1)));
  });
  kind('bottle', 0, 8000, [-34, -42, 34, 16], function () {
    var b = shape(GLASS, ['M', -7, 14, 'L', -7, -8, 'Q', -7, -13, -3, -15, 'L', -3, -23, 3, -23, 3, -15, 'Q', 7, -13, 7, -8, 'L', 7, 14, 'z']) + shape(DIRT, ['M', -2.6, -23, 'L', -3, -28, 3, -28, 2.6, -23, 'z']) + shape(PAPER, ['M', -3.5, 8, 'L', -3.5, -9, 3.5, -9, 3.5, 8, 'z']) + line(RED, 2.4, ['M', -3.5, -2, 'L', 3.5, -2]);
    var star = shape(PAPER, ['M', 0, -8, 'L', 2, -2, 8, 0, 2, 2, 0, 8, -2, 2, -8, 0, -2, -2, 'z']);
    return above(move([[0, 0, 36, 24], [9, 0, -8, 24], [15, 0, 3], [21, 0, 0], [84, 0, 0], [100, 0, 40, 24]], sway(9, 2.5, 1900, b, [0, 4])), 9, 2) + show(6, 92, foam(0, 2, 11)) + splash(0, 1, 13, 5) + bubbles(0, 1, 91) +
      put(13, -25, move([[0, 0, 0, 0, 0, 0], [45, 0, 0, 0, 0, 0], [52, 0, 0, 60, 1, 1], [60, 0, 0, 120, 0, 0], [100]], star));
  });
  kind('paperboat', 0, 9500, [-76, -36, 76, 16], function () {
    var b = shape(PAPER, ['M', -10, -8, 'L', 0, -24, 10, -8, 'z']) + line(INK, 1.4, ['M', 0, -24, 'L', 1, -8]) + shape(PAPER, ['M', -19, -10, 'L', 19, -10, 11, 3, -11, 3, 'z']) + shape(BLUE, ['M', -15.3, -4, 'L', 15.3, -4, 13.4, -1, -13.4, -1, 'z']);
    return move([[0, -54, 0, 0, 1, 1, 0], [6, -48, 0, 0, 1, 1, 1], [80, 44], [100, 52]], above(move([[0], [78, 0, 0], [86, 0, 6, 24], [96, 0, 34, 40], [100, 0, 34, 40]], sway(6, 1.6, 1500, b, [0, 2]), { ease: 'ease-in' }), 12, 2) + show(0, 95, foam(0, 2, 15)), { ease: 'linear' }) + bubbles(51, 1, 90, 8);
  });
  kind('gull', 0, 9000, [-90, -98, 90, 16], function () {
    var wing = shape(PAPER, ['M', -7, -10, 'Q', -9, -30, -25, -41, 'Q', -17, -40, -9, -34, 'Q', 4, -24, 6, -9, 'z']) + shape(MUTED, ['M', -25, -41, 'Q', -17, -40, -9, -34, 'L', -15, -31, 'Q', -19, -37, -25, -41, 'z']);
    var body = shape(PAPER, ['M', -22, -9, 'Q', -8, -13, 2, -13, 'Q', 5, -20, 12, -18, 'Q', 17, -15, 13, -9, 'Q', 8, 1, -4, 1, 'Q', -14, 0, -22, -9, 'z']) + shape('#F28C28', ['M', 15, -15.5, 'L', 23, -13, 15, -11, 'z']) + dot(11, -14.5, 1.4);
    var catchIt = show(46, 100, put(23, -12, shape(SKIN, ['M', -3, 0, 'Q', 1, -5, 6, 0, 'L', 9, -3, 9, 3, 6, 0, 'Q', 1, 5, -3, 0, 'z'])), 0.5);
    var flap = move([[0, 0, 0, 0, 1, 1], [50, 0, 0, 0, 1, -0.55], [100, 0, 0, 0, 1, 1]], wing, { ms: 340, pin: [0, -9] }), rest = shape(PAPER, ['M', -21, -11, 'Q', -8, -16, 3, -8, 'Q', -6, -2, -21, -11, 'z']) + line(MUTED, 3, ['M', -20, -10.6, 'L', -14, -8.6]);
    var bird = body + catchIt + show(0, 23, flap, 0.5) + show(22, 75, rest, 0.5) + show(74, 100, flap, 0.5);
    return show(20, 76, foam(0, 1, 15)) + move([[0, -58, -46, 12, 1, 1, 0], [5, -44, -36, 12, 1, 1, 1], [20, 0, -2, -6, 1, 1, 1, 'ease-out'], [23, 0, 0, 0], [74, 0, 0, 0], [77, 4, -6, -16, 1, 1, 1, 'ease-in'], [96, 50, -42, -10, 1, 1, 1], [100, 58, -48, -10, 1, 1, 0]], above(move([[0], [36, 0, 0, 0], [40, 0, 4, 62], [47, 0, 4, 62], [52, 0, 0, 0], [100]], bird, { pin: [0, -4] }), 0, 3)) + splash(0, 1, 13, 20) + splash(10, 1, 9, 38);
  });
  kind('turtle', 0, 10000, [-74, -34, 80, 18], function () {
    var head = shape(GRASS, ['M', 14, 2, 'L', 21, -12, 'Q', 23, -19, 30, -18, 'Q', 37, -16, 35, -10, 'Q', 33, -5, 27, -7, 'L', 25, 3, 'z']) + dot(30, -13, 1.6), shell = shape(TREE, ['M', -23, 3, 'Q', -20, -19, 0, -20, 'Q', 18, -19, 22, 3, 'z']) + line(INK, 1.6, ['M', -8, -18.6, 'L', -11, -9, -20, -6, 'M', -11, -9, 'L', -6, 2, 'M', 9, -18, 'L', 11, -9, 19, -7, 'M', 11, -9, 'L', 7, 2, 'M', -11, -9, 'L', 11, -9]);
    function flipper(x, late) { return put(x, 2, move([[0, 0, 0, -18], [50, 0, 0, 22], [100, 0, 0, -18]], shape(GRASS, ['M', 0, 0, 'Q', -9, 1, -16, 8, 'Q', -6, 9, 5, 2, 'z']), { ms: 1300, late: late })); }
    var t = move([[0, 0, 18], [10, 0, 0], [46, 0, 0], [54, 0, 9], [62, 0, 9], [70, 0, 0], [100]], head) + shell;
    return move([[0, -38], [84, 34], [100, 42]], above(move([[0, 0, 26, 0], [9, 0, 0, 0], [84, 0, 0, 0], [90, 0, -2, 12], [100, 0, 44, 34]], sway(2, 1, 1600, t)), 20, 1) + show(5, 92, flipper(14, 0) + flipper(-10, 0.4) + foam(0, 3, 24)), { ease: 'linear' }) + bubbles(48, 0, 92, 10);
  });

  // ---- uncommon
  kind('dolphins', 1, 5600, [-128, -80, 128, 22], function () {
    function dol(col) { return shape(col, ['M', 30, 2, 'Q', 24, -4, 19, -6, 'Q', 6, -13, -10, -7, 'L', -26, 0, 'L', -37, -8, -34, 1, -39, 8, -25, 5, 'Q', -6, 9, 12, 6, 'Q', 22, 5, 30, 2, 'z']) + shape(PAPER, ['M', 25, 2.5, 'Q', 8, 1, -14, 3.6, 'Q', 6, 8, 25, 2.5, 'z']) + shape(col, ['M', 2, -10, 'Q', -4, -20, -11, -20, 'Q', -8, -13, -8, -7.6, 'z']) + shape(col, ['M', 5, 3, 'Q', 0, 12, -7, 13, 'Q', -4, 7, -3, 3, 'z']) + dot(18, -2, 1.6); }
    var a = dol(SKIN), b = put(0, 0, dol(DEEP), ' scale(.8)');
    return above(leap(-84, -6, 46, 12, 44, -44, 26, b) + leap(12, 84, 40, 56, 86, -44, 26, b)) + splash(-78, -1, 13, 12) + splash(-10, -1, 15, 41) + splash(80, -1, 14, 83) +
      above(leap(-98, -8, 52, 4, 38, -46, 28, a) + leap(6, 88, 50, 48, 80, -46, 28, a), 0, 5) + splash(-90, 6, 15, 4) + splash(-12, 6, 18, 35, 7) + splash(14, 6, 14, 48) + splash(82, 6, 18, 77, 7);
  });
  kind('angler', 1, 11500, [-52, -66, 66, 24], function () {
    var hull = shape('#C98F52', ['M', -34, -10, 'L', 25, -10, 'L', 31, -13, 'Q', 27, 2, 18, 6, 'L', -24, 6, 'Q', -32, 2, -34, -10, 'z']) + line(INK, 1.6, ['M', -32, -4, 'L', 26, -4]);
    var man = d(function (g) { add(g, RED, el(g, 0, -8, 6, 8)); add(g, PAPER, el(g, 0, -20, 5.4, 5.4)); add(g, YELLOW, el(g, 0, -23, 9, 2.6)); add(g, YELLOW, pg(g, [-5, -24, 5, -24, 3, -30, -3, -30])); add(g, 'k', el(g, 2.6, -20, 0.8, 0.8)); });
    var rod = line(INK, 2.4, ['M', 4, -17, 'Q', 26, -36, 43, -48]), boot = shape(MUTED, ['M', -5, 0, 'L', 4, 0, 4, 12, 13, 15, 13, 20, -5, 20, 'z']) + line(INK, 1.4, ['M', -5, 16.5, 'L', 12, 16.5]);
    var catchIt = above(put(43, 0, move([[0, 0, 4], [44, 0, 4], [56, 0, -30], [59, 0, -28], [74, 0, -28], [80, 0, 30], [100, 0, 30]], line(INK, 1.3, ['M', 0, -60, 'L', 0, 0]) + move([[0, 0, 0, -10], [50, 0, 0, 12], [100, 0, 0, -10]], boot, { ms: 900 }), { ease: 'ease-out' })), 0, 4);
    var wire = show(0, 47, above(line(INK, 1.3, ['M', 43, -48, 'L', 43, 4]), 0, 4) + move([[0], [28, 0, 0], [30, 0, 4], [32, 0, 0], [36, 0, 0], [38, 0, 6], [40, 0, 0], [43, 0, 9], [100]], round(RED, 43, 2, 3.6)), 1);
    var pull = move([[0], [42, 0, 0, 0], [46, 0, 0, 3], [52, 0, 0, -4], [57, 0, 0, 0], [77, 0, 0, 0], [79, 0, 0, -3], [82, 0, 0, 0], [100]], put(-6, -7, man) + rod, { pin: [-6, -7] });
    // the line hangs in a window from the rod's tip down, so it never shows above it
    return show(0, 100, sway(1.6, 1.2, 2600, pull + '<svg x="20" y="-50" width="46" height="80" viewBox="20 -50 46 80">' + show(44, 81, catchIt, 1) + '</svg>' + wire + hull) + foam(-3, 5, 31), 5) + splash(43, 4, 9, 45) + splash(43, 4, 10, 78);
  });
  kind('fin', 1, 9500, [-110, -58, 110, 20], function () {
    var fin = shape(SLATE, ['M', -13, 2, 'Q', -9, -20, 8, -27, 'Q', 5, -12, 11, 2, 'z']) + line(INK, 1.5, ['M', -4, -6, 'L', 0, -9]);
    var fish = shape(YELLOW, ['M', 17, 15, 'Q', 10, 1, -5, 2, 'Q', -14, 5, -17, 12, 'L', -27, 4, -26, 25, -17, 18, 'Q', 4, 32, 17, 15, 'z']) + oval(PAPER, 8, 11, 4.4, 4.8) + dot(9.4, 11, 2) + line(INK, 1.6, ['M', 11, 18.5, 'Q', 8, 20, 6, 18]) + shape(PAPER, ['M', -9, 1, 'L', 12, 1, 12, 5, -9, 5, 'z']);
    var it = above(move([[0, 0, 30], [5, 0, 0], [56, 0, 0], [62, 0, -20], [65, 0, -17], [86, 0, -17], [92, 0, 34], [100]], move([[0], [66, 0, 0, 0, 1, 1], [70, 0, 0, 0, -1, 1], [78, 0, 0, 0, -1, 1], [82, 0, 0, 0, 1, 1], [100]], fish + fin, { ease: 'step-end' })), 14, 1);
    return move([[0, -80, 0, 0, 1, 1], [30, 66, 0, 0, 1, 1], [33, 70, 0, 0, -1, 1], [52, -4, 0, 0, -1, 1], [55, -6, 0, 0, 1, 1], [100]], it + show(3, 92, foam(0, 2, 15)) + show(4, 54, line(PAPER, 2, ['M', -20, 1, 'L', -36, -3, 'M', -20, 6, 'L', -34, 9])), { ease: 'linear' }) + splash(-6, 1, 15, 57) + splash(-6, 1, 14, 89) + bubbles(-6, 0, 92);
  });
  kind('otter', 1, 11000, [-70, -40, 70, 24], function () {
    var body = shape(FUR, ['M', -32, -4, 'Q', -46, -8, -52, -2, 'Q', -44, 5, -30, 4, 'Q', -8, 10, 16, 5, 'L', 18, -7, 'Q', -8, -17, -32, -4, 'z']) + shape('#E3C9A2', ['M', -22, -5, 'Q', -4, -14, 15, -7, 'L', 14, -2, 'Q', -6, 2, -22, -5, 'z']) + shape(FUR, ['M', -29, -3, 'Q', -36, -16, -27, -17, 'Q', -22, -13, -23, -5, 'z']);
    var head = round(FUR, 13.5, -15, 2.4) + round(FUR, 34.5, -15, 2.4) + oval(FUR, 24, -9, 12, 11) + oval('#E3C9A2', 24, -5, 8.4, 5.4) + line(INK, 1.1, ['M', 14, -6, 'L', 5, -8, 'M', 14, -3.5, 'L', 5, -2.5, 'M', 34, -6, 'L', 43, -8, 'M', 34, -3.5, 'L', 43, -2.5]) + oval(INK, 24, -8, 2.2, 1.6) + dot(19, -11, 1.4) + dot(29, -11, 1.4);
    var shell = shape(ROSE, ['M', -7, 0, 'Q', -8, -10, 0, -11, 'Q', 8, -10, 7, 0, 'z']) + line(INK, 1.3, ['M', -3, 0, 'L', -4, -8, 'M', 0, 0, 'L', 0, -10, 'M', 3, 0, 'L', 4, -8]);
    var tap = move([[0, 0, 0], [45, 0, -9], [70, 0, 0], [100, 0, 0]], put(-3, -13, shell) + shape(FUR, ['M', 10, -10, 'L', 1, -17, 'L', 4, -21, 'L', 13, -14, 'z']), { ms: 560 }), open = put(-12, -13, move([[0], [100, 0, 0, -50]], shell, { ms: 1e5 })) + put(6, -13, shell) + put(-1, -14, round(PAPER, 0, 0, 3.6));
    return swim(-14, 14, sway(2.5, 2, 2200, above(body + show(0, 62, tap, 1) + show(60, 100, open, 1), 0, 6) + move([[0], [66, 0, 0, 0], [70, 0, 0, -12], [74, 0, 0, 4], [78, 0, 0, -12], [82, 0, 0, 0], [100]], head, { pin: [16, -4] })) + foam(-8, 4, 34));
  });
  kind('periscope', 1, 8500, [-36, -58, 36, 18], function () {
    var pipe = shape(YELLOW, ['M', -6, 40, 'L', -6, -34, 6, -34, 6, 40, 'z']) + line(INK, 1.6, ['M', -6, -10, 'L', 6, -10, 'M', -6, -14, 'L', 6, -14]);
    var top = shape(YELLOW, ['M', -8, -28, 'L', -8, -42, 'Q', -8, -47, -3, -47, 'L', 15, -47, 15, -30, 6, -30, 6, -28, 'z']) + oval(PAPER, 15, -38.5, 4.6, 8.4) + move([[0, 0, 0], [30, 0, -2], [60, 0, 2], [100, 0, 0]], oval(BLUE, 15.8, -38.5, 2.6, 4.2), { ms: 1700 }) + '<ellipse class="lit" cx="15" cy="-38.5" rx="4" ry="7" fill="none" stroke="none"/>';
    return above(move([[0, 0, 56], [10, 0, 0], [13, 0, 3], [84, 0, 0], [87, 0, -4], [94, 0, 60], [100]], pipe + move([[0], [24, 0, 0, 0, 1, 1], [30, 0, 0, 0, -1, 1], [48, 0, 0, 0, -1, 1], [54, 0, 0, 0, 1, 1], [66, 0, 0, 0, 1, 1], [70, 0, 0, 0, -1, 1], [76, 0, 0, 0, -1, 1], [80, 0, 0, 0, 1, 1], [100]], top)), 6, 1) + show(4, 93, foam(0, 1, 11)) + splash(0, 1, 13, 3) + splash(0, 1, 12, 88) + bubbles(0, 0, 91);
  });

  // ---- rare
  kind('whale', 2, 9000, [-124, -136, 124, 32], function () {
    var w = shape(DEEP, ['M', 62, -4, 'Q', 58, -24, 26, -25, 'Q', -16, -26, -46, -5, 'L', -68, -18, -65, 0, -72, 15, -46, 8, 'Q', -12, 28, 30, 23, 'Q', 60, 18, 62, -4, 'z']) + shape(PAPER, ['M', 61, 4, 'Q', 34, 3, 8, 11, 'Q', -8, 16, -20, 15.6, 'Q', 6, 25, 32, 22.6, 'Q', 56, 18, 61, 4, 'z']) + line(INK, 1.5, ['M', 54, 9, 'Q', 32, 9, 8, 17, 'M', 48, 14, 'Q', 32, 15, 14, 20.5]) + dot(43, -4, 2.6) + shape(DEEP, ['M', 20, 6, 'Q', 8, 24, -9, 31, 'Q', -8, 14, 3, 6, 'z']);
    var fluke = shape(DEEP, ['M', -7, 44, 'Q', -3, 8, -5, -14, 'Q', -20, -20, -36, -38, 'Q', -14, -40, 0, -25, 'Q', 14, -40, 36, -38, 'Q', 20, -20, 5, -14, 'Q', 3, 8, 7, 44, 'z']) + line(PAPER, 2, ['M', -26, -33, 'Q', -12, -31, -3, -20, 'M', 26, -33, 'Q', 12, -31, 3, -20]);
    return above(move([[0, -46, 96, -74], [8, -42, 92, -72, 1, 1, 1, 'ease-out'], [24, -14, -62, -40, 1, 1, 1, 'ease-in-out'], [30, 4, -68, -8, 1, 1, 1, 'ease-in'], [43.9, 42, 60, 46, 1, 1, 1], [44, 42, 60, 46, 1, 1, 0], [100]], w), 0, 6) + splash(-34, 6, 34, 11, 7) + splash(34, 8, 46, 39, 9) + splash(30, 4, 30, 44, 7) +
      above(put(26, 0, move([[0, 0, 70], [58, 0, 70], [68, 0, 0], [72, 0, 0, -9], [77, 0, 0, 9], [82, 0, 0, -6], [86, 0, 0, 0], [97, 0, 76, 0], [100]], fluke, { pin: [0, 20] })), 0, 8) + show(60, 96, foam(26, 7, 14)) + splash(26, 7, 20, 93);
  });
  kind('octopus', 2, 12000, [-104, -122, 104, 30], function () {
    function arm(x, side, late) { // out of the water, curling at the tip
      var p = ['M', 0, 30, 'Q', side * 6, -8, side * 18, -20, 'Q', side * 32, -34, side * 20, -46, 'Q', side * 10, -52, side * 8, -42], spots = [[4, 6], [9, -8], [18, -19], [25, -30]].map(function (q) { return '<circle cx="' + side * q[0] + '" cy="' + q[1] + '" r="2" fill="' + PAPER + '" stroke="none"/>'; }).join('');
      return put(x, 4, move([[0, 0, 0, -6 * side], [50, 0, 0, 9 * side], [100, 0, 0, -6 * side]], line(INK, 15, p) + line(ROSE, 11, p) + spots, { ms: 1800, late: late }));
    }
    var head = shape(ROSE, ['M', -27, 34, 'Q', -20, 6, -28, -14, 'Q', -36, -50, 0, -52, 'Q', 36, -50, 28, -14, 'Q', 20, 6, 27, 34, 'z']) + oval('#F3A08F', -14, -38, 6, 4) + oval(PAPER, -10, -15, 7.5, 9) + oval(PAPER, 10, -15, 7.5, 9) + move([[0, -2, -3], [33, 0, -4], [66, 2, -3], [100, -2, -3]], dot(-10, -14, 3.4) + dot(10, -14, 3.4), { ms: 1500 }) + line(INK, 2, ['M', -6, 1, 'Q', 0, 6, 6, 1]);
    var balls = [RED, YELLOW, BLUE, GRASS].map(function (col, i) { return move([0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { var u = k / 8; return [n1(u * 82), n1(62 - 124 * u), n1(-46 - 62 * 4 * u * (1 - u))]; }).concat([[91, 0, -38], [100, 62, -46]]), round(col, 0, 0, 7), { ms: 2000, late: i / 4, ease: 'linear' }); }).join('');
    function rise(t, h, inner) { return move([[0, 0, h], [t, 0, h], [t + 9, 0, -5], [t + 12, 0, 0], [86, 0, 0], [96, 0, h], [100]], inner); }
    return show(18, 86, balls, 2) + above(rise(2, 100, arm(-34, -1, 0) + arm(34, 1, 0.25)) + rise(5, 100, sway(2, 3, 1800, head)), 0, 4) + above(rise(9, 100, arm(-54, -1, 0.5) + arm(54, 1, 0.75)), 0, 13) +
      show(8, 93, foam(0, 5, 28) + foam(-54, 12, 10) + foam(54, 12, 10)) + splash(0, 4, 30, 5, 7) + splash(-54, 12, 14, 10) + splash(54, 12, 14, 11) + splash(0, 6, 30, 91, 7) + bubbles(0, 4, 93, 20);
  });
  kind('submarine', 2, 13000, [-118, -92, 118, 30], function () {
    var hull = shape(YELLOW, ['M', -56, -4, 'Q', -56, -26, -26, -27, 'L', 34, -27, 'Q', 66, -24, 68, -3, 'Q', 64, 16, 34, 19, 'L', -26, 19, 'Q', -54, 18, -56, -4, 'z']) + shape(RED, ['M', -54, -12, 'L', -74, -24, -74, 12, -55, 4, 'z']) + line(INK, 1.6, ['M', -30, -27, 'Q', -36, -4, -30, 19, 'M', 42, -26, 'Q', 48, -4, 42, 18]) +
      [-14, 6, 26].map(function (x) { return round(PAPER, x, -9, 7.4) + '<circle class="lit" cx="' + x + '" cy="-9" r="4.6" fill="' + BLUE + '"/>'; }).join('');
    var tower = shape(YELLOW, ['M', -14, -26, 'L', -10, -48, 18, -48, 22, -26, 'z']) + line(INK, 1.6, ['M', -12.6, -34, 'L', 20.6, -34]), scope = line(INK, 6.5, ['M', 14, -46, 'L', 14, -66, 'L', 21, -66]) + line(YELLOW, 3, ['M', 14, -46, 'L', 14, -66, 'L', 21, -66]);
    var man = d(function (g) { add(g, BLUE, el(g, 0, -4, 7, 9)); add(g, PAPER, el(g, 0, -17, 5.8, 5.8)); add(g, PAPER, pg(g, [-6.4, -20, 6.4, -20, 7.4, -26, -7.4, -26])); add(g, 'k', pg(g, [-6.4, -19, 9, -19, 6.4, -21, -6.4, -21])); add(g, 'k', el(g, 2.6, -16, 0.8, 0.8)); }) + move([[0, 0, 0, -22], [50, 0, 0, 26], [100, 0, 0, -22]], line(INK, 6, ['M', 6, -6, 'L', 15, -17]) + line(BLUE, 2.6, ['M', 6, -6, 'L', 15, -17]) + round(PAPER, 16, -18, 3), { ms: 640, pin: [6, -6] });
    var lid = put(-6, -48, move([[0], [22, 0, 0, 0], [27, 0, 0, -108], [66, 0, 0, -108], [71, 0, 0, 0], [100]], shape(RED, ['M', 0, 0, 'L', 1, -4, 18, -4, 19, 0, 'z'])));
    var crew = above(put(3, -46, move([[0, 0, 32], [27, 0, 32], [34, 0, -3], [37, 0, 0], [60, 0, 0], [66, 0, 32], [100]], man)), 0, -47);
    return move([[0, -22], [22, -8], [72, 14], [100, 26]], above(move([[0, 0, 96, -7], [16, 0, 5, -2], [20, 0, 9, 0], [78, 0, 9, 0], [96, 0, 102, 9], [100]], sway(1.2, 1.5, 2600, scope + crew + tower + lid + hull)), 66, 1) + show(12, 88, foam(2, 3, 66)), { ease: 'linear' }) + splash(-10, 6, 40, 7, 7) + splash(18, 8, 38, 82, 7) + bubbles(20, 6, 92, 22);
  });
  kind('iceberg', 2, 13000, [-116, -116, 116, 40], function () {
    var berg = shape(ICE, ['M', -72, 8, 'L', -64, -22, -44, -34, -34, -70, -14, -82, -2, -62, 14, -52, 26, -32, 62, -8, 70, 8, 'Q', 0, 26, -72, 8, 'z']) + shape(PAPER, ['M', -34, -70, 'L', -14, -82, -2, -62, 14, -52, 26, -32, 62, -8, 30, -6, 6, -22, -8, -44, -24, -52, 'z']) + line(INK, 1.5, ['M', -64, -22, 'L', -44, -16, -34, 6, 'M', -44, -16, 'L', -24, -52, 'M', 6, -22, 'L', -4, 8]);
    function pen1(late) { return sway(5, 0, 1000 + late * 300, d(function (g) { add(g, '#F28C28', el(g, -3, 0, 3, 1.6) + el(g, 3, 0, 3, 1.6)); add(g, INK, el(g, 0, -10, 7, 10)); add(g, PAPER, el(g, 1.4, -8, 4.4, 7)); add(g, INK, el(g, 0, -21, 5.4, 5.4)); add(g, '#F28C28', pg(g, [4, -22, 10, -20, 4, -18.6])); add(g, 'p', el(g, 2, -22, 1.5, 1.5)); }), [0, 0], late); }
    var slide = move([[0, -12, -78, 0], [34, -12, -78, 0], [38, -4, -62, 58, 1, 1, 1, 'ease-in'], [47, 28, -32, 66, 1, 1, 1, 'linear'], [53, 66, -14, 78, 1, 1, 1, 'linear'], [58, 84, 26, 110], [100]], pen1(0.2));
    var back = put(88, 4, move([[0, 0, 34], [66, 0, 34], [71, 0, 2], [74, 0, 7], [90, 0, 7], [97, 0, 36], [100]], pen1(0.6)));
    return swim(-14, 6, sway(1.3, 1.5, 3400, put(-52, -28, pen1(0)) + berg + put(-14, -36, pen1(0.8)) + put(28, -13, pen1(0.4))) + foam(-2, 10, 70) + above(slide, 0, 10) + above(back, 0, 6) + show(69, 95, foam(88, 6, 10)) + splash(82, 9, 22, 55, 7));
  });

  // ---- legendary
  kind('serpent', 3, 15000, [-164, -146, 164, 34], function () {
    function hump(x, w, h, late, t) { // rises and falls after the one before it
      var p = [], i; for (i = 1; i < 6; i++) { var a = Math.PI * i / 6, X0 = -Math.cos(a) * w, Y0 = 8 - Math.sin(a) * (h + 8), q = 7; p.push(shape(YELLOW, ['M', X0 - q * Math.sin(a), Y0 - q * 0.2 * Math.cos(a), 'L', X0 - Math.cos(a) * 11, Y0 - Math.sin(a) * 12, X0 + q * Math.sin(a), Y0 + q * 0.2 * Math.cos(a) + (a > 1.6 ? 4 : 0), 'z'])); }
      var arch = p.join('') + shape(JADE, ['M', -w, 40, 'L', -w, 8, 'Q', -w, -h, 0, -h, 'Q', w, -h, w, 8, 'L', w, 40, w - 19, 40, w - 19, 8, 'Q', w - 20, 19 - h, 0, 19 - h, 'Q', 20 - w, 19 - h, 19 - w, 8, 'L', 19 - w, 40, 'z']) + [-0.6, -0.2, 0.2, 0.6].map(function (u) { return line(INK, 1.5, ['M', u * w - 3, 10 - h * (1 - u * u * 0.55), 'Q', u * w, 14 - h * (1 - u * u * 0.55), u * w + 3, 10 - h * (1 - u * u * 0.55)]); }).join('');
      return put(x, 0, above(move([[0, 0, 80], [t, 0, 80], [t + 10, 0, 0], [84 + t / 4, 0, 0], [94 + t / 4, 0, 80], [100, 0, 80]], move([[0, 0, 0], [50, 0, 13], [100, 0, 0]], arch, { ms: 2400, late: late })), 0, 7) + show(t + 4, 92, foam(0, 7, w + 3)));
    }
    var neck = ['M', -22, 40, 'Q', -20, -14, -6, -42, 'Q', 8, -78, 0, -92, 'L', 22, -92, 'Q', 32, -66, 18, -34, 'Q', 8, -8, 10, 40, 'z'], spikes = [[-20, -8], [-13, -30], [-4, -51], [2, -71]].map(function (q) { return shape(YELLOW, ['M', q[0] + 3, q[1] - 8, 'L', q[0] - 11, q[1] - 6, q[0] - 1, q[1] + 8, 'z']); }).join('');
    var jaw = put(14, -92, move([[0], [40, 0, 0, 0], [44, 0, 0, 16], [58, 0, 0, 16], [62, 0, 0, 0], [100]], shape(JADE, ['M', -4, -2, 'L', 34, 2, 'Q', 30, 11, 8, 10, 'z'])));
    var head = jaw + shape(JADE, ['M', -4, -88, 'Q', -8, -112, 14, -115, 'Q', 28, -115, 34, -103, 'L', 50, -98, 'Q', 55, -90, 47, -87, 'L', 14, -85, 'z']) + oval(PAPER, 20, -103, 5.6, 6) + dot(22, -102.4, 2.5) + dot(47, -95, 1.4) + shape(YELLOW, ['M', 0, -112, 'L', -2, -128, 6, -121, 11, -132, 16, -121, 24, -127, 21, -112, 'Q', 10, -116, 0, -112, 'z']) + line(INK, 1.6, ['M', -4, -88, 'Q', 4, -84, 14, -85]);
    var puffs = [0, 1, 2].map(function (i) { return put(58, -92, move([[0, 0, 0, 0, 0.3, 0.3, 0], [42 + i * 4, 0, 0, 0, 0.3, 0.3, 0], [45 + i * 4, 10, -2, 0, 0.8, 0.8, 1], [56 + i * 3, 34, -12 - i * 5, 0, 1.4, 1.4, 0], [100]], '<circle r="7" fill="' + PAPER + '"/>')); }).join('');
    var rider = put(-26, -39, d(PROP.man(RED, BLUE, PROP.stick(12, YELLOW)), 1.05)); // someone has caught a lift
    var ride = put(0, 0, above(move([[0, 0, 80], [10, 0, 80], [20, 0, 0], [86.5, 0, 0], [96.5, 0, 80], [100, 0, 80]], move([[0, 0, 0], [50, 0, 13], [100, 0, 0]], rider, { ms: 2400, late: 0.35 })), 0, 7));
    return move([[0, -22], [100, 16]], hump(-112, 21, 23, 0, 16) + ride + hump(-72 + 46, 28, 38, 0.35, 10) + put(44, 0, above(move([[0, 0, 150], [3, 0, 150], [15, 0, -6], [19, 0, 0], [84, 0, 0], [95, 0, 150], [100]], move([[0, 0, 0, -2], [50, 0, 4, 3], [100, 0, 0, -2]], spikes + shape(JADE, neck) + [-4, -22, -40, -58, -76].map(function (y, i) { return line(INK, 1.5, ['M', [0, 1, 8, 13, 14][i], y, 'L', [9, 14, 20, 25, 26][i], y - 1]); }).join('') + head + puffs, { ms: 3000 })), 14, 9) + show(8, 92, foam(-5, 10, 22))), { ease: 'linear' }) +
      splash(26, 8, 30, 5, 7) + splash(-44, 6, 26, 13, 7) + splash(-128, 6, 20, 19) + splash(56, 8, 34, 88, 9);
  });
  kind('isle', 3, 17000, [-160, -146, 160, 40], function () {
    var shell = shape(TREE, ['M', -98, 14, 'Q', -92, -22, -56, -34, 'L', 52, -34, 'Q', 88, -24, 96, 14, 'z']) + line(INK, 1.8, ['M', -70, -28, 'L', -58, -8, -84, 8, 'M', -58, -8, 'L', -22, -8, -10, -32, 'M', -22, -8, 'L', -12, 12, 'M', 32, -32, 'L', 26, -8, -22, -8, 'M', 26, -8, 'L', 34, 12, 'M', 26, -8, 'L', 62, -8, 70, -26, 'M', 62, -8, 'L', 84, 8]);
    var land = shape(DIRT, ['M', -68, -30, 'Q', -40, -50, 0, -50, 'Q', 44, -50, 64, -30, 'Q', 0, -18, -68, -30, 'z']) + '<path d="' + P(['M', -56, -33, 'Q', -34, -50, 0, -50, 'Q', 36, -50, 52, -33, 'Q', 0, -23, -56, -33, 'z']) + '" fill="' + GRASS + '"/>';
    var house = d(function (g) { box(g, 0, 0, 13, 11, 15, PAPER); add(g, 'k', pg(g, [-9, 4, -4, 6.7, -4, -4, -9, -6.7])); gable(g, 0, 0, 13, 11, 15, 12, RED, PAPER, 3); }, 1), win = lamp(['M', 7, -4, 'L', 12, -7, 12, -13, 7, -10, 'z']);
    var light = d(function (g) { cyl(g, 0, 0, 9, 6, 44, PAPER); add(g, RED, pg(g, [-8, -12, 8, -12, 7.2, -22, -7.2, -22])); }) + lampAt(0, -50, 5) + d(function (g) { cone(g, 0, 0, 8, 55, 9, BLUE); });
    var palm = line(INK, 7, ['M', 0, 0, 'Q', 2, -16, 9, -28]) + line('#C98F52', 3.6, ['M', 0, 0, 'Q', 2, -16, 9, -28]) + sway(4, 0, 1700, [[-20, 6], [-14, -11], [6, -16], [21, -4], [17, 11]].map(function (q) { return shape(TREE, ['M', 9, -29, 'Q', 9 + q[0] * 0.5 - q[1] * 0.35, -33 + q[1] * 0.5, 9 + q[0], -29 + q[1], 'Q', 9 + q[0] * 0.5 + q[1] * 0.2, -26 + q[1] * 0.6, 9, -29, 'z']); }).join(''), [9, -29]);
    var smoke = [0, 0.33, 0.66].map(function (l) { return put(-30, -78, move([[0, 0, 0, 0, 0.4, 0.4, 0], [20, 2, -5, 0, 0.7, 0.7, 1], [100, 13, -30, 0, 1.3, 1.3, 0]], '<circle r="5" fill="' + PAPER + '" stroke-width="1.6"/>', { ms: 2700, late: l, ease: 'linear' })); }).join('');
    var top = put(34, -36, light) + smoke + put(-26, -35, house + win) + put(4, -30, palm) + put(-52, -31, d(PROP.man(BLUE, YELLOW), 1.1)) + put(18, -28, sway(0, 4, 700, d(PROP.man(RED), 1)));
    var head = shape(GRASS, ['M', 70, 30, 'Q', 84, 0, 96, -30, 'Q', 98, -58, 122, -58, 'Q', 146, -56, 146, -38, 'Q', 144, -22, 122, -22, 'Q', 112, 0, 112, 30, 'z']) + oval(PAPER, 126, -43, 6, 7) + move([[0, -2, 0], [60, -2, 0], [64, 2, 0], [100, 2, 0]], dot(126, -42, 3), { ms: 4000 }) + move([[0, 0, 0, 0, 1, 0], [91, 0, 0, 0, 1, 0], [94, 0, 0, 0, 1, 1], [97, 0, 0, 0, 1, 1], [100, 0, 0, 0, 1, 0]], oval(GRASS, 126, -43, 6, 7), { ms: 2600, pin: [126, -50] }) + line(INK, 2, ['M', 145, -34, 'Q', 134, -28, 126, -30]) + line(INK, 1.5, ['M', 97, -14, 'L', 106, -11, 'M', 92, 0, 'L', 102, 3]);
    function flipper(x, w, late) { return put(x, 10, move([[0, 0, 0, -12], [50, 0, 0, 14], [100, 0, 0, -12]], shape(GRASS, ['M', 0, 0, 'Q', -20 * w, 0, -36 * w, 18, 'Q', -14 * w, 24, 14 * w, 4, 'z']), { ms: 2800, late: late })); }
    // first a small island, then what carries it
    var up = [[0, 0, 128], [9, 0, 46], [12, 0, 50], [26, 0, 50], [38, 0, 8], [42, 0, 12], [82, 0, 12], [97, 0, 150], [100]];
    return move([[0, -14], [38, -10], [100, 12]], above(move(up, sway(0.8, 2, 3600, move([[0, -44, 66], [40, -44, 66], [50, 2, -3], [54, 0, 0], [66, 0, 0, 0], [71, -4, 0, -7], [77, -4, 0, -7], [82, 0, 0, 0], [100]], head, { pin: [90, 20] }) + shell + land + top)), 92, 4) + show(41, 85, flipper(58, 1, 0) + flipper(-58, 0.9, 0.4)) + show(5, 38, foam(0, 2, 68)) + show(34, 90, foam(0, 2, 94)), { ease: 'linear' }) +
      splash(-6, 6, 34, 3, 7) + splash(-8, 12, 72, 30, 9) + splash(96, 12, 24, 45, 7) + splash(8, 12, 72, 88, 9) + bubbles(8, 8, 93, 30);
  });
  kind('phantom', 3, 16000, [-150, -166, 150, 34], function () {
    var hull = shape(DUSK, ['M', -80, -44, 'L', -52, -42, -46, -28, 48, -28, 62, -40, 92, -46, 'Q', 78, 0, 54, 16, 'L', -58, 16, 'Q', -76, -6, -80, -44, 'z']) + line(INK, 1.6, ['M', -70, -18, 'L', 72, -18, 'M', -65, -6, 'L', 66, -6]) + shape(INK, ['M', -30, -18, 'L', -14, -18, -18, -9, -23, -12, -27, -6, 'z']) + line(GHOST, 2, ['M', -77, -36, 'L', -54, -34]) +
      [-60, 10, 30, 50].map(function (x) { return lampAt(x, -23 + (x < 0 ? -9 : 0), 3.6); }).join('');
    function mast(x, h, w) { // a torn sail that fills and falls slack
      var y = -h + 10, b = h * 0.55, sail = shape(GHOST, ['M', -w, y, 'L', w, y, 'Q', w + 12, y + b * 0.5, w - 2, y + b, 'L', w * 0.62, y + b - 8, w * 0.3, y + b + 3, 0, y + b - 9, -w * 0.4, y + b + 1, -w * 0.7, y + b - 7, -w - 2, y + b - 1, 'Q', -w + 9, y + b * 0.5, -w, y, 'z']) + shape(WATER, ['M', w * 0.2, y + b * 0.3, 'L', w * 0.6, y + b * 0.36, w * 0.42, y + b * 0.62, 'z']);
      return line(INK, 6, ['M', x, -24, 'L', x, -h - 6]) + line(MUTED, 2.6, ['M', x, -24, 'L', x, -h - 6]) + put(x, 0, move([[0, 0, 0, 0, 1, 1], [50, 0, 0, 0, 1.06, 0.95], [100, 0, 0, 0, 1, 1]], sail, { ms: 2300, pin: [0, y], late: x / 100 }) + line(INK, 4, ['M', -w - 4, y, 'L', w + 4, y]));
    }
    var flag = put(0, -132, move([[0, 0, 0, 0, 1, 1], [50, 0, 0, 0, 0.8, 1.1], [100, 0, 0, 0, 1, 1]], shape(INK, ['M', 0, 0, 'L', 26, 3, 20, 8, 27, 14, 0, 16, 'z']) + '<circle cx="9" cy="7" r="3.4" fill="' + PAPER + '" stroke="none"/><path d="M4 12L14 14M14 11L4 14" stroke="' + PAPER + '" stroke-width="1.6"/>', { ms: 700 }));
    function ghost(x, y, late) { return put(x, y, move([[0, 0, 0, -4], [50, 0, -7, 5], [100, 0, 0, -4]], shape(PAPER, ['M', -9, 8, 'L', -9, -10, 'Q', -8, -22, 0, -22, 'Q', 8, -22, 9, -10, 'L', 9, 8, 5, 4, 1, 8, -3, 4, 'z']) + dot(-3, -12, 1.9) + dot(4, -12, 1.9) + oval(INK, 0.5, -5, 1.8, 2.4), { ms: 1900, late: late })); }
    var stem = line(INK, 5, ['M', 86, -44, 'L', 118, -62]) + line(MUTED, 2, ['M', 86, -44, 'L', 118, -62]) + shape(GHOST, ['M', 114, -61, 'L', 40, -108, 66, -50, 78, -56, 84, -48, 'z']);
    var wheel = line(INK, 2, ['M', -72, -46, 'L', -72, -62]) + round(MUTED, -72, -62, 7);
    var fog = [[-96, 6, 17], [-62, 12, 21], [-22, 14, 19], [20, 14, 22], [62, 12, 20], [98, 6, 16]].map(function (q, i) { return put(q[0], q[1], move([[0, -7, 0], [50, 7, -3], [100, -7, 0]], '<ellipse rx="' + q[2] + '" ry="' + n1(q[2] * 0.55) + '" fill="' + PAPER + '" stroke="none" opacity=".8"/>', { ms: 3300, late: i * 0.37 })); }).join('');
    var ship = stem + ghost(-32, -34, 0.2) + mast(-44, 96, 24) + mast(4, 126, 30) + put(4, 0, flag) + wheel + ghost(-60, -46, 0.6) + ghost(66, -44, 0) + hull;
    return move([[0, -26], [100, 18]], above(move([[0, -10, 180, -24], [4, -10, 176, -24], [20, 0, -8, -9], [27, 0, 4, 3], [32, 0, 0, 0], [80, 0, 0, 0, 1, 1, 1], [97, 0, 150, 10, 1, 1, 0.5], [100]], sway(1.8, 3, 3200, ship)), 0, 14) + show(12, 96, fog, 8), { ease: 'linear' }) + splash(-22, 12, 46, 8, 9) + bubbles(14, 8, 93, 40);
  });
  return KINDS;
})();
