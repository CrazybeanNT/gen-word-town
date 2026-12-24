// ENVS[land] = { ground, air, things, glow, css } for every area; RIVER (river.js) is one of them.
// ground/air return raw SVG clipped to the area's diamond; the main feature runs along the open strips between the plots.
var ENVS = (function () {
  function sp(c, u, v) { return [c[0] + (u - v) * DX, c[1] + (u + v) * DY]; }
  function smooth(p) { // Catmull-Rom through the points, as cubic Beziers
    var d = 'M' + n1(p[0][0]) + ' ' + n1(p[0][1]), i;
    for (i = 0; i < p.length - 1; i++) {
      var a = p[i - 1] || p[i], b = p[i], q = p[i + 1], e = p[i + 2] || q;
      d += 'C' + n1(b[0] + (q[0] - a[0]) / 6) + ' ' + n1(b[1] + (q[1] - a[1]) / 6) + ' ' + n1(q[0] - (e[0] - b[0]) / 6) + ' ' + n1(q[1] - (e[1] - b[1]) / 6) + ' ' + n1(q[0]) + ' ' + n1(q[1]);
    }
    return d;
  }
  function sharp(p) { return 'M' + p.map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L'); }
  function diamond(c) { var h = STEP / 2; return 'M' + [sp(c, -h, -h), sp(c, h, -h), sp(c, h, h), sp(c, -h, h)].map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z'; }
  var E = STEP / 2 + 0.2; // lines start past the edge; the diamond clips them
  var LINES = {
    I: [[[0.02, -E], [0, -0.6], [0, 0], [0, 0.6], [-0.02, E]]],
    '-': [[[-E, 0.02], [-0.6, 0], [0, 0], [0.6, 0], [E, -0.02]]],
    star: [[[0, 0], [0, -E]], [[0, 0], [0, E]], [[0, 0], [E, 0]], [[0, 0], [-E, 0]]] // out from the centre plot
  };
  LINES['+'] = LINES.I.concat(LINES['-']);
  var CSS = '<style>@keyframes envflow{to{stroke-dashoffset:-120}}</style>';

  function fire(g, x, y, s) {
    add(g, RED, 'M' + X(g, x - 4 * s) + ' ' + Y(g, y) + 'Q' + X(g, x - 6 * s) + ' ' + Y(g, y - 7 * s) + ' ' + X(g, x) + ' ' + Y(g, y - 14 * s) + 'Q' + X(g, x + 6 * s) + ' ' + Y(g, y - 7 * s) + ' ' + X(g, x + 4 * s) + ' ' + Y(g, y) + 'z');
    add(g, YELLOW, el(g, x, y - 3.5 * s, 2 * s, 3 * s));
  }
  function dome(g, col, w, h, y0) { y0 = y0 || 1; add(g, col, 'M' + X(g, -w) + ' ' + Y(g, y0) + 'Q' + X(g, -w) + ' ' + Y(g, y0 - h) + ' ' + X(g, 0) + ' ' + Y(g, y0 - h) + 'Q' + X(g, w) + ' ' + Y(g, y0 - h) + ' ' + X(g, w) + ' ' + Y(g, y0) + 'z'); }
  var P = {
    tree: function (g) { tree(g); }, pine: function (g) { tree(g, true); }, rock: function (g) { rock(g); },
    bigrock: function (g) { g.s *= 1.6; rock(g); },
    snowpine: function (g) { tree(g, true); add(g, PAPER, pg(g, [-3.5, -26, 3.5, -26, 0, -33])); },
    redrock: function (g) { add(g, '#B04A2A', pg(g, [-12, 2, -10, -14, -2, -20, 8, -16, 12, 2])); add(g, 'sh', pg(g, [-2, -20, 8, -16, 12, 2, 0, 2])); },
    crate: function (g) { box(g, 0, 0, 5, 5, 8, DIRT); top(g, 0, 0, 5, 5, 8, DIRT); box(g, 10, 4, 4, 4, 6, RED); top(g, 10, 4, 4, 4, 6, RED); },
    barrel: function (g) { cyl(g, 0, 0, 4.5, 4.5, 10, DIRT); add(g, 'ln', 'M' + X(g, -4.5) + ' ' + Y(g, -4) + arcTo(g, 4.5, 0, 4.5, -4)); },
    bollard: function (g) { cyl(g, 0, 0, 2.5, 2.5, 6, MUTED); add(g, 'ln', pl(g, [0, -6, 9, -2, 14, 4])); },
    anchor: function (g) { add(g, 'ln', pl(g, [0, 0, 0, -18]) + pl(g, [-5, -14, 5, -14]) + 'M' + X(g, -8) + ' ' + Y(g, -6) + 'Q' + X(g, 0) + ' ' + Y(g, 6) + ' ' + X(g, 8) + ' ' + Y(g, -6)); add(g, PAPER, el(g, 0, -20, 2.5, 2.5)); },
    lamp: function (g) { ln(g, [0, 0, 0, -22]); var d = el(g, 0, -24, 3.2, 3.2); add(g, YELLOW, d); g.lit += d; },
    anvil: function (g) { add(g, 'k', pg(g, [-9, -9, 9, -9, 6, -5, 3, -5, 4, 0, -4, 0, -3, -5, -6, -5])); add(g, YELLOW, el(g, 6, -14, 1.5, 1.5) + el(g, 10, -11, 1.2, 1.2)); },
    brazier: function (g) { add(g, 'k', pg(g, [-5, -6, 5, -6, 3, 0, -3, 0])); fire(g, 0, -6, 1); g.lit += el(g, 0, -10, 4, 5); },
    stone: function (g) { add(g, '#B9B4AE', pg(g, [-4, 1, -5, -14, 0, -18, 4, -13, 4, 1])); add(g, 'sh', pg(g, [0, -18, 4, -13, 4, 1, 0, 1])); },
    sheep: function (g) { [-4, -1.6, 2, 4.2].forEach(function (x) { ln(g, [x, -3.6, x, 0]); }); add(g, PAPER, el(g, 0, -7, 6.5, 4.4)); add(g, 'k', el(g, 7.2, -4.6, 2.3, 2.8)); }, // grazing
    hay: function (g) { dome(g, YELLOW, 9, 15); add(g, 'ln', pl(g, [-6, -4, 6, -4])); },
    pennant: function (g) { ln(g, [0, 0, 0, -26]); add(g, RED, pg(g, [0, -26, 13, -22.5, 0, -19])); },
    flagb: function (g) { ln(g, [0, 0, 0, -26]); add(g, BLUE, pg(g, [0, -26, 13, -22.5, 0, -19])); },
    bush: function (g) { add(g, TREE, el(g, -5, -4, 5.5, 4.5) + el(g, 5, -4, 5.5, 4.5) + el(g, 0, -8, 6, 5)); },
    gorse: function (g) { add(g, TREE, el(g, -5, -4, 5.5, 4.5) + el(g, 5, -4, 5.5, 4.5) + el(g, 0, -8, 6, 5)); add(g, YELLOW, el(g, -4, -7, 1.6, 1.6) + el(g, 3, -10, 1.6, 1.6) + el(g, 6, -5, 1.6, 1.6)); },
    blossom: function (g) { add(g, DIRT, pg(g, [-2, 1, 2, 1, 2, -9, -2, -9])); add(g, '#FF9CC4', el(g, -6, -13, 7, 6.5) + el(g, 6, -13, 7, 6.5) + el(g, 0, -18, 9, 8)); add(g, PAPER, el(g, -3, -16, 1.4, 1.4) + el(g, 4, -19, 1.4, 1.4) + el(g, 5, -12, 1.4, 1.4)); },
    toad: function (g) { add(g, PAPER, pg(g, [-2.5, 1, 2.5, 1, 2, -7, -2, -7])); dome(g, RED, 8, 10, -6); add(g, PAPER, el(g, -3, -11, 1.6, 1.4) + el(g, 3, -13, 1.4, 1.2) + el(g, 4, -8.5, 1.2, 1)); },
    reeds: function (g) { add(g, '#4F8F5A', pg(g, [-7, 1, -5, -4, -6, -16, -2, -4, 0, -19, 2, -4, 5, -15, 5, -4, 7, 1])); add(g, '#7A4E2D', el(g, -6, -17, 1.5, 3.4) + el(g, 5, -16, 1.5, 3.4)); },
    column: function (g) { cyl(g, 0, 0, 4, 4, 22, PAPER); add(g, PAPER, pg(g, [-6, -22, 6, -22, 6, -25, -6, -25])); },
    urn: function (g) { add(g, '#C2683A', 'M' + X(g, -3) + ' ' + Y(g, 1) + 'Q' + X(g, -9) + ' ' + Y(g, -6) + ' ' + X(g, -3) + ' ' + Y(g, -13) + 'L' + X(g, 3) + ' ' + Y(g, -13) + 'Q' + X(g, 9) + ' ' + Y(g, -6) + ' ' + X(g, 3) + ' ' + Y(g, 1) + 'z'); add(g, 'ln', pl(g, [-5, -7, 5, -7])); },
    books: function (g) { box(g, 0, 0, 6, 4, 3, BLUE); box(g, 0, -3, 5.5, 3.5, 3, RED); box(g, 0, -6, 6, 4, 3, YELLOW); top(g, 0, -6, 6, 4, 3, PAPER); },
    bench: function (g) { add(g, DIRT, pg(g, [-10, -5, 6, 4, 6, 2, -10, -7])); ln(g, [-9, -5, -9, 0]); ln(g, [5, 4, 5, 9]); ln(g, [-10, -9, 6, 0]); },
    palm: function (g) {
      add(g, DIRT, pg(g, [-1.5, 1, 1.5, 1, 4, -24, 1, -24]));
      add(g, TREE, pg(g, [2, -24, -12, -20, -6, -26]) + pg(g, [2, -24, 16, -21, 10, -27]) + pg(g, [2, -24, -4, -33, 3, -30]) + pg(g, [2, -24, 10, -33, 6, -27]));
    },
    cactus: function (g) { add(g, TREE, pg(g, [-2, 1, 2, 1, 2, -20, -2, -20]) + pg(g, [-2, -8, -7, -8, -7, -15, -5, -15, -5, -10, -2, -10]) + pg(g, [2, -11, 7, -11, 7, -17, 5, -17, 5, -13, 2, -13])); },
    cairn: function (g) { add(g, '#B9B4AE', el(g, 0, -2, 7, 3.5)); add(g, '#CFCAC2', el(g, 0, -7, 5, 2.8)); add(g, '#B9B4AE', el(g, 0, -11, 3, 2)); },
    snowman: function (g) { add(g, PAPER, el(g, 0, -5, 6, 5.5)); add(g, PAPER, el(g, 0, -14, 4, 4)); add(g, RED, pg(g, [-4, -11, 4, -11, 4, -9.5, -4, -9.5])); add(g, YELLOW, pg(g, [0, -15, 5, -14, 0, -13])); },
    campfire: function (g) { add(g, DIRT, pg(g, [-7, 1, 7, -3, 7, -1, -7, 3]) + pg(g, [-7, -3, 7, 1, 7, 3, -7, -1])); fire(g, 0, -1, 0.9); g.lit += el(g, 0, -5, 4, 5); },
    stake: function (g) { add(g, DIRT, pg(g, [-6, 1, -5, -12, -3, -16, -2, -12, -1, 1]) + pg(g, [1, 2, 2, -10, 4, -14, 5, -10, 6, 2])); },
    rug: function (g) { add(g, RED, pg(g, [-12, -2, 2, 6, 12, 1, -2, -7])); add(g, 'ln', pg(g, [-8, -2, 2, 4, 8, 1, -2, -5])); },
    pot: function (g) { cyl(g, 0, 0, 5, 6, 7, '#C2683A'); add(g, TREE, el(g, 0, -10, 6, 4.5)); },
    bird: function (g) { add(g, 'ln', 'M' + X(g, -6) + ' ' + Y(g, -30) + 'Q' + X(g, -3) + ' ' + Y(g, -34) + ' ' + X(g, 0) + ' ' + Y(g, -30) + 'Q' + X(g, 3) + ' ' + Y(g, -34) + ' ' + X(g, 6) + ' ' + Y(g, -30)); }
  };
  // routes: loops of [u, v, seconds grazing]; CSS only, so the map can stand them still
  function flock(c, a, routes) {
    var V = 7, css = '', out = '';
    routes.forEach(function (r, n) {
      var P = r.map(function (w) { var q = sp(c, w[0], w[1]); return { x: q[0], y: q[1], g: w[2] }; }), T = 0, pos = [], legs = [[0, 'none']], head = [], id = 'fl' + a + '_' + n;
      P.forEach(function (p, k) { var q = P[(k + 1) % P.length]; p.walk = Math.hypot(q.x - p.x, q.y - p.y) / V; p.face = q.x < p.x ? -1 : 1; T += p.g + p.walk; });
      var t = 0;
      P.forEach(function (p, k) {
        var was = P[(k + P.length - 1) % P.length].face, at = 'translate(' + n1(p.x - P[0].x) + 'px,' + n1(p.y - P[0].y) + 'px) scaleX(';
        pos.push([t, at + was + ')'], [t + p.g - 0.3, at + was + ')'], [t + p.g, at + p.face + ')']);
        head.push([t, 'none'], [t + 0.4, 'translate(0.8px,3.6px)'], [t + p.g - 0.4, 'translate(0.8px,3.6px)'], [t + p.g, 'none']);
        for (var w = 0; w < p.walk; w += 0.25) legs.push([t + p.g + w, 'skewX(' + (w * 4 % 2 ? -22 : 22) + 'deg)']);
        legs.push([t + p.g + p.walk, 'none']); t += p.g + p.walk;
      });
      function keys(name, list) {
        css += '@keyframes ' + name + '{' + list.map(function (f) { return n1(Math.max(0, f[0]) / T * 100) + '%{transform:' + f[1] + '}'; }).join('') + '100%{transform:' + list[0][1] + '}}.' + name + '{animation:' + name + ' ' + n1(T) + 's linear infinite}';
      }
      keys(id + 'p', pos); keys(id + 'h', head); keys(id + 'l', legs);
      out += '<g transform="translate(' + n1(P[0].x) + ' ' + n1(P[0].y) + ')"><g class="' + id + 'p">' +
        '<ellipse rx="6" ry="1.8" fill="' + INK + '" fill-opacity="0.16" stroke="none"/>' +
        '<g transform="translate(0 -3.6)"><path class="' + id + 'l" d="M-4 0v3.6M-1.6 0v3.6M2 0v3.6M4.2 0v3.6" stroke-width="1.6"/></g>' +
        '<ellipse cy="-7" rx="6.5" ry="4.4" fill="' + PAPER + '" stroke-width="1.6"/><g class="' + id + 'h"><ellipse cx="6.4" cy="-8.2" rx="2.3" ry="2.8" fill="' + INK + '" stroke="none"/></g></g></g>';
    });
    return '<style>' + css + '</style>' + out;
  }
  // beads: SVG drawn at the origin; animateMotion carries it along the feature
  var B = {
    crate: function (i) { return '<rect x="-5" y="-5" width="10" height="10" fill="' + [RED, BLUE, YELLOW, PAPER][i % 4] + '"/>'; },
    wisp: function () { return '<circle r="6" fill="#F4FF9E" fill-opacity="0.35" stroke="none"/><circle r="3" fill="#F4FF9E" stroke="none"/>'; },
    person: function (i) { var col = [RED, BLUE, YELLOW, PAPER, TREE][i % 5]; return '<ellipse cy="-4" rx="3.4" ry="4.6" fill="' + col + '"/><circle cy="-11.5" r="3" fill="' + PAPER + '"/>'; },
    candle: function () { return '<rect x="-2" y="-6" width="4" height="7" fill="' + PAPER + '" stroke-width="1.5"/><path d="M0 -12q3 3 0 5q-3-2 0-5z" fill="' + YELLOW + '" stroke-width="1.2"/>'; },
    camel: function () { return '<path d="M-9 0v-6q2-6 6-4q3-6 7 0q4-2 4 2l4-5 3 1-4 8v4" fill="' + DIRT + '"/>'; },
    firefly: function () { return '<circle r="5" fill="#FFF27A" fill-opacity="0.35" stroke="none"/><circle r="2.2" fill="#FFF27A" stroke="none"/>'; }
  };

  function make(o) {
    var lines = o.lines || LINES[o.shape || 'I'];
    function paths(c) { return lines.map(function (l) { var p = l.map(function (q) { return sp(c, q[0], q[1]); }); return o.sharp ? sharp(p) : smooth(p); }); }
    function stroke(d, col, w, extra) { return '<path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '"' + (extra || '') + '/>'; }
    return {
      css: CSS, col: o.ground,
      ground: function (c, a) {
        var dp = diamond(c), s = '<clipPath id="ev' + a + '"><path d="' + dp + '"/></clipPath><g clip-path="url(#ev' + a + ')">', sk = '', i;
        s += '<path d="' + dp + '" fill="' + o.ground + '" stroke="none"/>';
        for (i = 0; i < 46; i++) { var q = sp(c, (hash(i, a + 31) - 0.5) * STEP, (hash(a + 37, i) - 0.5) * STEP), r = 1.5 + hash(i, a + 41) * 2; sk += 'M' + n1(q[0] - r) + ' ' + n1(q[1]) + 'a' + n1(r) + ' ' + n1(r * 0.6) + ' 0 1 0 ' + n1(2 * r) + ' 0a' + n1(r) + ' ' + n1(r * 0.6) + ' 0 1 0 ' + n1(-2 * r) + ' 0z'; }
        s += '<path d="' + sk + '" fill="' + o.speck + '" stroke="none"/>';
        var ms = paths(c);
        ms.forEach(function (m) {
          o.layers.forEach(function (L) { s += stroke(m, L[0], L[1], L[2]); });
          (o.flow || []).forEach(function (F) { s += stroke(m, F[0], F[1], ' stroke-dasharray="' + F[2] + '" stroke-linecap="' + (F[4] || 'round') + '"' + (o.moves ? ' style="animation:envflow ' + F[3] + 's linear infinite"' : '')); });
        });
        if (o.isle) { // the centre building stands on solid ground, rimmed only where it meets the band
          s += '<mask id="ft' + a + '">' + ms.map(function (m) { return stroke(m, '#fff', o.layers[0][1]); }).join('') + '</mask>';
          s += '<path d="M' + n1(c[0] - 44) + ' ' + n1(c[1]) + 'a44 24 0 1 0 88 0a44 24 0 1 0 -88 0z" fill="' + o.ground + '" mask="url(#ft' + a + ')"/>';
        }
        if (o.flock) s += flock(c, a, o.flock);
        ms.forEach(function (m) {
          if (o.bead) for (i = 0; i < o.bead.n; i++) s += '<g stroke-width="2">' + B[o.bead.kind](i) + '<animateMotion dur="' + o.bead.dur + 's" begin="-' + n1((i + 0.5) * o.bead.dur / o.bead.n) + 's" repeatCount="indefinite" path="' + m + '"/></g>';
        });
        return s + '</g>';
      },
      air: function () { return ''; },
      things: function (c, thing) { (o.props || []).forEach(function (p) { var q = sp(c, p[0], p[1]); thing(q[0], q[1], P[p[2]]); }); },
      glow: o.glow ? function (c) {
        var d = ''; lines.forEach(function (l) { for (var i = 0; i < l.length - 1; i++) for (var t = 0; t < 1; t += 0.5) {
          var u = l[i][0] + (l[i + 1][0] - l[i][0]) * t, v = l[i][1] + (l[i + 1][1] - l[i][1]) * t, m = Math.max(Math.abs(u), Math.abs(v));
          if (m > 0.5 && m < STEP / 2) { var q = sp(c, u, v); d += CI(n1(q[0]), n1(q[1]), 4); } // kept off the centre plot
        } });
        return d;
      } : null
    };
  }
  var ZIG = [[[0.05, -E], [-0.14, -0.9], [0.14, -0.55], [-0.12, -0.22], [0, 0], [0.14, 0.28], [-0.14, 0.62], [0.12, 0.95], [0, E]]];
  var JAG = [[[-E, 0.04], [-0.95, -0.12], [-0.68, 0.1], [-0.4, -0.1], [0, 0], [0.38, 0.12], [0.66, -0.1], [0.95, 0.12], [E, 0]]];
  var WAVE_I = [[[0.08, -E], [-0.1, -0.75], [0.08, -0.35], [0, 0], [-0.08, 0.35], [0.1, 0.75], [-0.06, E]]];
  var WAVE_H = [[[-E, 0.08], [-0.75, -0.1], [-0.35, 0.08], [0, 0], [0.35, -0.08], [0.75, 0.1], [E, -0.06]]];
  // moves: the band is a liquid or light and flows; ground stays still. isle: solid footing for the centre building
  // props sit in the arms the feature leaves free ('I' frees v = 0, '-' frees u = 0) or out at the edges;
  // (0.9, 0) stays clear for the secret lots and (0, -0.9) for the first area's tent
  return {
    river: RIVER,
    green: make({ ground: GRASS, speck: '#7DBB52', shape: '-', layers: [[INK, 30], ['#CFA36A', 26], ['#DDB884', 12]], isle: true,
      flock: [[[-1.05, 0.05, 4], [-0.62, 0.12, 3], [-0.8, 0.18, 5], [-0.95, 0, 2]], [[-0.6, 0.02, 5], [-0.9, 0.15, 3], [-1.1, 0.1, 4]]],
      props: [[0, 0.72, 'hay'], [0.08, 1.02, 'tree'], [-0.05, 0.5, 'sheep'], [1.12, -0.6, 'tree'], [0.04, -0.55, 'pennant']] }),
    wharf: make({ ground: '#A3B8C8', speck: '#8FA6B8', layers: [[INK, 46], ['#F2B544', 42], [INK, 42, ' stroke-dasharray="1.5 10" stroke-linecap="butt"']],
      bead: { kind: 'crate', n: 5, dur: 20 }, props: [[0.78, 0.02, 'crate'], [-0.8, 0, 'barrel'], [-0.52, 0.04, 'bollard'], [1.04, 0, 'anchor'], [-1.06, 0.02, 'crate']] }),
    gorge: make({ isle: true, ground: '#D2693F', speck: '#B9552F', layers: [[INK, 44], ['#7A2E2A', 40], ['#A63F2E', 24]], flow: [['#FFE45C', 30, '3 17', 2.2, 'butt']],
      props: [[-0.8, 0, 'redrock'], [-0.52, 0.06, 'cactus'], [0.55, 0, 'redrock'], [-1.06, 0.03, 'rock']] }),
    forge: make({ moves: true, isle: true, ground: '#5E5866', speck: '#4E4856', shape: '-', layers: [[INK, 40], ['#3A2F33', 36], ['#FF6A1A', 22]], flow: [['#FFD23F', 8, '14 10', 1.6]], glow: true,
      props: [[0, 0.76, 'anvil'], [0.02, -0.8, 'brazier'], [0, 1.04, 'crate'], [-0.03, -0.54, 'barrel'], [0.03, 0.5, 'stone']] }),
    cape: make({ moves: true, ground: '#5F7F86', speck: '#53727A', shape: 'star', layers: [[INK, 34], ['#FFF1A6', 30]], flow: [[PAPER, 10, '20 20', 2.5]], glow: true,
      props: [[1.13, 0.62, 'rock'], [-0.6, 1.13, 'bigrock'], [0.62, -1.13, 'pine'], [-1.13, -0.58, 'rock']] }),
    pass: make({ ground: '#A9B79B', speck: '#97A688', lines: ZIG, sharp: true, layers: [[INK, 26], ['#FFE6A6', 22]], flow: [[INK, 3.5, '3 9', 4]],
      props: [[0.8, 0, 'snowpine'], [-0.85, 0.02, 'pine'], [0.55, 0.04, 'cairn'], [-0.55, 0, 'rock'], [1.08, 0.05, 'rock']] }),
    quarter: make({ ground: '#C9876D', speck: '#B67459', shape: '-', layers: [[INK, 38], ['#FFF3B8', 34]],
      flow: [[MUTED, 2.5, '9 3 5 3 3 1', 5], [MUTED, 2.5, '5 3 9 3 2 2', 5]],
      props: [[0, 0.75, 'books'], [0.02, -0.8, 'lamp'], [0, -0.52, 'bench'], [0.04, 1.05, 'books']] }),
    mere: make({ moves: true, isle: true, ground: '#7E8A56', speck: '#6C7848', layers: [[INK, 44], ['#2E4F4A', 40], ['#3C6A60', 20]], flow: [['#9FD3B0', 2.5, '6 18', 5]],
      bead: { kind: 'wisp', n: 5, dur: 24 }, glow: true, props: [[-0.8, 0, 'reeds'], [0.55, 0, 'reeds'], [-1.05, 0.05, 'stone'], [-0.5, 0.04, 'toad']] }),
    theatre: make({ ground: '#E2D3B6', speck: '#CFBF9F', shape: '-', layers: [[INK, 34], [YELLOW, 30], ['#D9302A', 24]], flow: [['#FFF3B0', 4, '1 23', 2]],
      props: [[0, 0.75, 'urn'], [0.02, -0.8, 'lamp'], [0, -0.52, 'column'], [0.03, 1.05, 'bush']] }),
    agora: make({ ground: '#C2CAD6', speck: '#AEB7C5', shape: '+', layers: [[INK, 34], ['#2A6BFF', 30], [YELLOW, 18, ' stroke-dasharray="6 6" stroke-linecap="butt"']],
      bead: { kind: 'person', n: 5, dur: 32 }, props: [[1.13, 0.56, 'column'], [-0.56, 1.13, 'urn'], [0.56, -1.13, 'column'], [-1.13, -0.56, 'bush']] }),
    mount: make({ ground: '#9D88C6', speck: '#8B76B6', layers: [[INK, 32], ['#FFD54A', 28], [INK, 28, ' stroke-dasharray="2 8" stroke-linecap="butt" stroke-opacity="0.5"']],
      bead: { kind: 'candle', n: 5, dur: 26 }, glow: true, props: [[0.8, 0, 'pine'], [-0.8, 0, 'pine'], [0.55, 0, 'brazier'], [-0.55, 0, 'stone'], [1.08, 0, 'pennant']] }),
    fells: make({ moves: true, isle: true, ground: '#8A6248', speck: '#76523A', lines: JAG, sharp: true, layers: [[INK, 26], ['#3A2420', 22], ['#FF4D3D', 10]], flow: [[YELLOW, 4, '6 14', 1.2]], glow: true,
      props: [[0, 0.75, 'pennant'], [0.02, -0.8, 'stake'], [0, -0.52, 'rock'], [0.04, 1.04, 'campfire']] }),
    heights: make({ moves: true, isle: true, ground: '#E3ECF5', speck: '#CBD8E6', lines: WAVE_I, layers: [[INK, 30], ['#3DF2A6', 26], ['#B6FFE2', 8]], flow: [[PAPER, 4, '12 28', 3]], glow: true,
      props: [[0.8, 0, 'snowpine'], [-0.8, 0, 'snowpine'], [0.55, 0, 'snowman'], [-0.55, 0, 'flagb'], [1.06, 0, 'rock']] }),
    orchard: make({ ground: '#F0CFD9', speck: '#E3B9C6', shape: '-', layers: [[INK, 30], ['#FF5FA2', 26]], flow: [['#FFE1EE', 5, '3 9', 3]],
      props: [[0, 0.76, 'blossom'], [0.02, -0.82, 'blossom'], [0, -0.52, 'pot'], [0.04, 1.05, 'bench']] }),
    hold: make({ moves: true, isle: true, ground: '#77738A', speck: '#66627A', layers: [[INK, 40], ['#9C98AE', 36], [INK, 26], ['#2E7BFF', 22]], flow: [['#BFE0FF', 3, '8 16', 2.5]],
      props: [[-0.8, 0, 'pennant'], [-0.5, 0.04, 'barrel'], [0.55, 0, 'flagb'], [-1.05, 0.03, 'rock']] }),
    sands: make({ isle: true, ground: '#EDB35E', speck: '#DC9E48', shape: '-', layers: [[INK, 32], ['#18C2B0', 28], [YELLOW, 6]], bead: { kind: 'camel', n: 3, dur: 30 },
      props: [[0, 0.76, 'palm'], [0.02, -0.82, 'palm'], [0, -0.52, 'urn'], [0.04, 1.05, 'cactus'], [0.02, 0.5, 'rug']] }),
    boulevard: make({ ground: '#B5ADA0', speck: '#A29A8C', layers: [[INK, 36], [BLUE, 32], [PAPER, 20], [RED, 10]], bead: { kind: 'person', n: 4, dur: 30 },
      props: [[0.8, 0, 'lamp'], [-0.8, 0, 'lamp'], [0.55, 0, 'bench'], [-0.55, 0, 'tree'], [1.06, 0, 'pot']] }),
    heath: make({ ground: '#9A6EA2', speck: '#87598F', lines: WAVE_H, layers: [[INK, 28], ['#FFD23F', 24]], flow: [[PAPER, 3, '14 26', 2]],
      props: [[0, 0.75, 'stone'], [0.02, -0.8, 'gorse'], [0, -0.52, 'cairn'], [0.04, 1.04, 'gorse'], [0, 0.4, 'bird']] }),
    hollow: make({ isle: true, ground: '#3E7A4E', speck: '#356B43', layers: [[INK, 30], ['#2B4F35', 26], ['#C6F04E', 14]], bead: { kind: 'firefly', n: 7, dur: 22 }, glow: true,
      props: [[0.8, 0, 'pine'], [-0.8, 0, 'pine'], [0.55, 0, 'toad'], [-0.55, 0, 'toad'], [1.06, 0, 'tree']] })
  };
})();
