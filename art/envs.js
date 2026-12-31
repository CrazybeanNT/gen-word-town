// ENVS[land] = { ground, air, things, glow, css } for every area; glow: what of its ground shines at night; RIVER (river.js) is one of them.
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
  function sharp_(p) { return 'M' + p.map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L'); }
  function diamond(c) { var h = STEP / 2; return 'M' + [sp(c, -h, -h), sp(c, h, -h), sp(c, h, h), sp(c, -h, h)].map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z'; }
  var E = STEP / 2 + 0.2; // lines start past the edge; the diamond clips them
  var WALK = STEP / 2 - 0.42, BUTT = ' stroke-linecap="butt"';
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
  // n sheep wander the whole area on closed walks, each its own way round, stopping to graze. clear(x, y): may one stand here; shown(x, y): would it be seen;
  // ys: the depths of what stands there, so a sheep has one copy per layer it walks through and only the right one shows. CSS only, so the map can stand them still
  // the first n share a walk's length; more join one by one on walks of that length, so those already there keep their ways
  function flock(c, a, n, more, props, clear, shown, ys) {
    var V = 7, G = 25, M = 2 * G + 1, ok = [], xy = [], spots = [], css = '', layers = [], best = null, i, j, k;
    function dist(p, q) { var x = p[0] - q[0], y = p[1] - q[1]; return Math.sqrt(x * x + y * y); }
    function open(x, y) {
      var u = ((x - c[0]) / DX + (y - c[1]) / DY) / 2, v = ((y - c[1]) / DY - (x - c[0]) / DX) / 2;
      return clear(x, y) && !(props || []).some(function (p) { return /^fence/.test(p[2]) ? Math.abs(u - p[0]) < 0.42 && v > p[1] - 0.2 : Math.abs(u - p[0]) * DX + Math.abs(v - p[1]) * DY < 14; });
    }
    for (i = 0; i < M * M; i++) { // a grid of the ground, 20 cells to a plot
      var q = xy[i] = sp(c, (Math.floor(i / M) - G) / 20, (i % M - G) / 20);
      ok[i] = open(q[0], q[1]); if (ok[i] && i % 5 === 0 && shown(q[0], q[1])) spots.push(i);
    }
    function reach(s) { // the way back to s from everywhere it can walk to
      var from = [], todo = [s], h, d, e; from[s] = s;
      for (h = 0; h < todo.length; h++) for (d = -1; d <= 1; d++) for (e = -1; e <= 1; e++) {
        var y = todo[h] % M + e, t = todo[h] + d * M + e;
        if (y >= 0 && y < M && ok[t] && from[t] == null) { from[t] = todo[h]; todo.push(t); }
      }
      return from;
    }
    function straight(p, q) { for (var L = dist(p, q), t = 2; t < L; t += 2) { var x = (p[0] + (q[0] - p[0]) * t / L - c[0]) / DX, y = (p[1] + (q[1] - p[1]) * t / L - c[1]) / DY; if (!ok[Math.round((x + y) * 10 + G) * M + Math.round((y - x) * 10 + G)]) return false; } return true; }
    function walk(start, seed, apart, stops) { // apart: each keeps to its own end
      var near = spots.map(function (t) { return dist(xy[t], xy[start]); }), pts = [], cur = start, s = 0, i, j; // near: from each spot to the closest stop so far
      do {
        var from = reach(cur), to = start, top = 0;
        if (s++ < (stops == null ? 12 : stops)) spots.forEach(function (t, k) { // on to somewhere new, not too far off
          if (from[t] == null || near[k] < 10 || apart && starts.some(function (o) { return dist(xy[o], xy[t]) < dist(xy[start], xy[t]); })) return;
          var w = 40 + Math.min(near[k], 80) * (0.5 + hash(k + seed, s)) - dist(xy[cur], xy[t]) * 0.35;
          if (w > top) { top = w; to = t; }
        });
        var way = [to]; while (way[way.length - 1] !== cur) way.push(from[way[way.length - 1]]);
        way = way.reverse().map(function (t) { return xy[t]; });
        pts.push({ x: way[0][0], y: way[0][1], g: 4 + 6 * hash(s, seed) });
        for (i = 0; i < way.length - 1; i = j) { for (j = way.length - 1; j > i + 1 && !straight(way[i], way[j]); j--); if (j < way.length - 1) pts.push({ x: way[j][0], y: way[j][1], g: 0 }); }
        near = near.map(function (d, k) { return Math.min(d, dist(xy[spots[k]], xy[to])); }); cur = to;
      } while (cur !== start);
      return pts;
    }
    function time(P, T) { // when it is where; T: stretch the grazing so the walk lasts this long
      var face = 1, t = 0, k;
      P.forEach(function (p, k) { var q = P[(k + 1) % P.length]; p.len = dist([p.x, p.y], [q.x, q.y]) / V; p.dx = q.x - p.x; });
      for (k = 0; k < 2; k++) P.forEach(function (p) { p.was = face; if (Math.abs(p.dx) > 3) face = p.dx < 0 ? -1 : 1; p.face = face; if (p.g < 1) p.g = p.was === face ? 0 : 0.3; });
      if (T) { var graze = 0, all = 0; P.forEach(function (p) { all += p.g + p.len; if (p.g > 1) graze += p.g; }); P.forEach(function (p) { if (p.g > 1) p.g *= 1 + (T - all) / graze; }); }
      P.forEach(function (p) { p.t = t; t += p.g + p.len; });
      P.T = t; return P;
    }
    function where(P, t) { for (var k = P.length - 1; P[k].t > t; k--); var p = P[k], q = P[(k + 1) % P.length], f = p.len ? Math.max(0, t - p.t - p.g) / p.len : 0; return [p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f]; }
    // the fold may be cut in parts by buildings and fog: the first starts in the largest, the next as far off as it can in any part worth walking
    var part = {}, starts = []; spots.forEach(function (s) { if (part[s]) return; var f = reach(s), in_ = spots.filter(function (t) { return f[t] != null; }); in_.forEach(function (t) { part[t] = in_.length; }); });
    if (!spots.length) return { css: '', layers: [], sheep: [] };
    var big = Math.max.apply(null, spots.map(function (s) { return part[s]; })), home = spots.filter(function (s) { return part[s] > big / 3; });
    function far(luck) { return home.reduce(function (b, s) { var v = starts.length ? Math.min.apply(null, starts.map(function (o) { return dist(xy[o], xy[s]); })) + (luck ? luck(s) : 0) : part[s] + hash(s, 5); return v > b[1] ? [s, v] : b; }, [home[0], -1])[0]; }
    function track(P, T) { time(P, T); P.late = 0; for (var t = 0, w = []; t < T; t += 0.5) w.push(where(P, t)); return w; }
    function settle(P, mine, others) { // sets off when that keeps it furthest from the others: returns its track from there, and how near they ever come
      var top = -1;
      for (var late = 0; late < mine.length; late += 6) {
        var g = 1e9; others.forEach(function (o) { for (var t = 0; g > top && t < o.length; t++) g = Math.min(g, dist(o[t], mine[(t + late) % mine.length])); });
        if (g > top) { top = g; P.late = late / 2; }
      }
      return { seen: mine.slice(P.late * 2).concat(mine.slice(0, P.late * 2)), gap: top };
    }
    for (i = 0; i < n; i++) starts.push(far());
    for (k = 0; k < 13 && !(best && best.gap > 17 - k * 1.3); k++) { // all take the same time round, so how near two ever come is known: each sets off when that keeps it furthest from the ones before
      var W = starts.map(function (s, i) { return time(walk(s, k * 10 + i, k > 9)); }), T = Math.max.apply(null, W.map(function (P) { return P.T; })), gap = 1e9;
      var seen = W.map(function (P) { return track(P, T); });
      for (i = 1; i < n; i++) { var s = settle(W[i], seen[i], seen.slice(0, i)); seen[i] = s.seen; gap = Math.min(gap, s.gap); }
      if (!best || gap > best.gap) best = { W: W, T: T, gap: gap, seen: seen };
    }
    for (i = n; i < n + more; i++) { // one that finds no long way clear of the rest keeps to a shorter one on ground they leave alone, at worst standing there
      var join = null, calm = null;
      for (k = 0; k < 16 && !(join && join.gap > 15 - k * 0.4); k++) {
        if (k === 8) calm = spots.map(function (s) { return [best.seen.reduce(function (m, w) { for (var t = 0; t < w.length; t += 3) m = Math.min(m, dist(w[t], xy[s])); return m; }, 1e9), s]; }).sort(function (p, q) { return q[0] - p[0]; });
        var st = calm ? calm[Math.min((k - 8) % 3 * 4, calm.length - 1)][1] : far(k && function (s) { return hash(s, k + i) * 12 * k; });
        var P = time(walk(st, k * 10 + i, false, calm ? [3, 2, 1, 1, 1, 1, 0, 0][k - 8] : 7 - Math.floor(k / 2)));
        if (P.T > best.T) continue;
        var got = settle(P, track(P, best.T), best.seen);
        if (!join || got.gap > join.gap) join = { P: P, st: st, seen: got.seen, gap: got.gap };
      }
      starts.push(join.st); best.W.push(join.P); best.seen.push(join.seen);
    }
    function keys(name, list, how, late) {
      css += '@keyframes ' + name + '{' + list.map(function (f) { return +(f[0] / best.T * 100).toFixed(3) + '%{transform:' + f[1] + '}'; }).join('') + '100%{transform:' + list[0][1] + '}}.' + name + '{animation:' + name + ' ' + n1(best.T) + 's ' + how + ' calc(var(--clock,0s) - ' + late + 's) infinite}';
    }
    function layer(y) { for (var i = 0; i < ys.length && ys[i] <= y; i++); return i; }
    var sheep = best.W.map(function (P, n) {
      var id = 'fl' + a + '_' + n, body = ewe(id), pos = [], head = [], go = [], rest = [], on = [];
      P.forEach(function (p, k) {
        var q = P[(k + 1) % P.length], t = p.t, xy = 'translate(' + n1(p.x) + 'px,' + n1(p.y) + 'px) scaleX(', cross = [0];
        pos.push([t, xy + p.was + ')']);
        if (p.g) pos.push([t + p.g - 0.3, xy + p.was + ')'], [t + p.g, xy + p.face + ')']);
        if (p.g > 1) { head.push([t, 'none'], [t + 0.4, 'translate(0.8px,3.6px)'], [t + p.g - 0.4, 'translate(0.8px,3.6px)'], [t + p.g, 'none']); go.push([t, 'scale(0)'], [t + p.g, 'none']); rest.push([t, 'none'], [t + p.g, 'scale(0)']); }
        ys.forEach(function (y) { if ((y - p.y) * (y - q.y) < 0) cross.push((y - p.y) / (q.y - p.y)); });
        on.push([t, layer(p.y)]);
        cross.sort(function (e, f) { return e - f; }).forEach(function (f, i) { on.push([t + p.g + p.len * f, layer(p.y + (q.y - p.y) * (f + (cross[i + 1] || 1)) / 2)]); });
      });
      keys(id + 'p', pos, 'linear', P.late); keys(id + 'h', head, 'linear', P.late); keys(id + 'w', go, 'step-end', P.late); keys(id + 's', rest, 'step-end', P.late);
      on.map(function (o) { return o[1]; }).filter(function (l, i, all) { return all.indexOf(l) === i; }).forEach(function (l) {
        keys(id + 'z' + l, on.filter(function (o, i) { return !i || (o[1] === l) !== (on[i - 1][1] === l); }).map(function (o) { return [o[0], o[1] === l ? 'none' : 'scale(0)']; }), 'step-end', P.late);
        layers[l] = (layers[l] || '') + '<g class="' + id + 'z' + l + '"' + (on[0][1] === l ? '' : ' transform="scale(0)"') + '><g class="' + id + 'p" transform="translate(' + n1(P[0].x) + ' ' + n1(P[0].y) + ')">' + body + '</g></g>';
      });
      return { id: id, body: body, late: P.late, at: function (s) { var T = +n1(best.T); return where(P, (s + P.late) % T / T * best.T); } }; // at: where it is, by the walk's clock in seconds: rounds as long as the CSS has them, or a day's worth would drift
    });
    return { css: '<style>@keyframes flstep{0%{transform:skewX(-24deg)}100%{transform:skewX(24deg)}}.flstep{animation:flstep .4s ease-in-out infinite alternate}' + css + '</style>', layers: layers, sheep: sheep };
  }
  var SHADE = '<ellipse rx="6" ry="1.8" fill="' + INK + '" fill-opacity="0.16" stroke="none"/>', STAND = '<path d="M-4 0v3.6M-1.6 0v3.6M2 0v3.6M4.2 0v3.6"/>',
    STEPS = '<path class="flstep" d="M-4 0v3.6M2 0v3.6"/><path class="flstep" style="animation-direction:alternate-reverse" d="M-1.6 0v3.6M4.2 0v3.6"/>',
    WOOL = '<ellipse cy="-7" rx="6.5" ry="4.4" fill="' + PAPER + '" stroke-width="1.6"/>', FACE = '<ellipse cx="6.4" cy="-8.2" rx="2.3" ry="2.8" fill="' + INK + '" stroke="none"/>';
  function legs(d) { return '<g transform="translate(0 -3.6)" stroke-width="1.6">' + d + '</g>'; }
  function ewe(id) { // one that walks and grazes
    return SHADE + legs('<g class="' + id + 's">' + STAND + '</g><g class="' + id + 'w" transform="scale(0)">' + STEPS + '</g>') + WOOL + '<g class="' + id + 'h">' + FACE + '</g>';
  }
  // what a tapped sheep does, drawn in its own place while its walk carries on under it: { say: its sound, ms, art }
  var LOOK = '<g transform="translate(0.6 -2.6)">' + FACE + '<circle cx="7" cy="-8.8" r="0.8" fill="' + PAPER + '" stroke="none"/></g>', // head up
    CRY = '<path d="M12.4 -14.6l3-2.4M13.4 -11.4h4M12.4 -8.4l3 2" stroke-width="1.6"/>',
    FLUFF = '<path d="M-7.6 -3.4a3.6 3.6 0 0 1 -2.4 -5.4a3.8 3.8 0 0 1 4 -5.2a4.4 4.4 0 0 1 7 -1.6a4.2 4.2 0 0 1 6.4 2.6a3.7 3.7 0 0 1 2 5.6a3.6 3.6 0 0 1 -3 4a4.4 4.4 0 0 1 -6.4 1a4.6 4.6 0 0 1 -7.6 -1z" fill="' + PAPER + '" stroke-width="1.6"/>';
  function eweAct(ms, say, css, art) {
    var n = 'ewe-' + say; // .ewe-hop-a{0%{..}}: part a of the act, its frames
    return { say: say, ms: ms, art: '<style>' + Object.keys(css).map(function (k) { return '@keyframes ' + n + '-' + k + '{' + css[k] + '}.' + n + '-' + k + '{animation:' + n + '-' + k + ' ' + ms + 'ms ease-in-out both}'; }).join('') + '</style>' + art(function (k, d, o) { return '<g class="' + n + '-' + k + '"' + (o ? ' style="transform-origin:' + o + '"' : '') + '>' + d + '</g>'; }) };
  }
  var TUFTS = [[-15, -11, -21, 1], [-8, -20, -13, -6], [3, -23, 5, -8], [13, -17, 19, -3], [-18, -3, -24, 6]];
  var EWE = [
    // two hops and a baa
    eweAct(950, 'baa', { up: '0%,100%{transform:none}9%{transform:scale(1.12,.8)}28%{transform:translateY(-15px) scale(.94,1.08)}46%{transform:scale(1.14,.8)}66%{transform:translateY(-8px)}84%{transform:scale(1.08,.88)}',
      sh: '0%,9%,46%,84%,100%{transform:none}28%{transform:scale(.6)}66%{transform:scale(.78)}', kick: '0%,9%,46%,84%,100%{transform:none}28%{transform:scale(1.5,.8)}66%{transform:scale(1.3,.9)}',
      cry: '0%,12%{transform:scale(0)}24%,60%{transform:none}42%{transform:scale(.8)}74%,100%{transform:scale(0)}' },
    function (g) { return g('sh', SHADE) + g('up', g('kick', legs(STAND), '0 -3.6px') + WOOL + LOOK + g('cry', CRY, '9px -11px')); }),
    // startled: all its wool stands on end and some flies off
    eweAct(1150, 'poof', Object.assign({ up: '0%,34%,100%{transform:none}14%{transform:translateY(-7px)}', fat: '0%{transform:scale(.8)}12%{transform:scale(1.4)}20%{transform:scale(1.22)}26%{transform:scale(1.34)}60%{transform:scale(1.26)}82%{transform:scale(.8,.7)}83%,100%{transform:scale(0)}',
      shake: '0%,28%,64%,100%{transform:none}34%,46%,58%{transform:translateX(-1.2px)}40%,52%{transform:translateX(1.2px)}' }, TUFTS.reduce(function (o, t, i) {
      o['t' + i] = '0%,6%{transform:translate(0,-8px) scale(0)}30%{transform:translate(' + t[0] + 'px,' + t[1] + 'px) scale(1.1);animation-timing-function:ease-in}72%{transform:translate(' + t[2] + 'px,' + t[3] + 'px)}88%,100%{transform:translate(' + t[2] + 'px,' + (t[3] + 2) + 'px) scale(0)}'; return o; }, {})),
    function (g) { return SHADE + g('up', g('shake', legs(STAND) + WOOL + g('fat', FLUFF, '0 -7px') + LOOK)) + TUFTS.map(function (t, i) { return g('t' + i, '<path d="M-2.6 1a1.9 1.9 0 0 1 .8 -3a2.2 2.2 0 0 1 3.8 .4a1.7 1.7 0 0 1 -.2 3z" fill="' + PAPER + '" stroke-width="1.3"/>'); }).join(''); }),
    // over on its back, legs in the air, and up again
    eweAct(1400, 'roll', { turn: '0%{transform:none}7%{transform:rotate(-14deg)}28%{transform:translateY(2.6px) rotate(180deg)}38%{transform:translateY(2.6px) rotate(166deg)}48%{transform:translateY(2.6px) rotate(194deg)}58%{transform:translateY(2.6px) rotate(170deg)}66%{transform:translateY(2.6px) rotate(180deg)}86%{transform:rotate(372deg)}94%,100%{transform:rotate(360deg)}',
      a: '0%,28%,68%,100%{transform:none}36%,52%{transform:skewX(-32deg)}44%,60%{transform:skewX(32deg)}', b: '0%,28%,68%,100%{transform:none}36%,52%{transform:skewX(32deg)}44%,60%{transform:skewX(-32deg)}' },
    function (g) { return SHADE + g('turn', legs(g('a', '<path d="M-4 0v3.6M2 0v3.6"/>') + g('b', '<path d="M-1.6 0v3.6M4.2 0v3.6"/>')) + WOOL + FACE, '0 -7px'); }),
    // looks up with its mouth full, chews, then trots round in a circle
    eweAct(1500, 'munch', { head: '0%{transform:translate(.2px,5px)}10%,17%,24%,31%,38%,100%{transform:none}13.5%,20.5%,27.5%,34.5%{transform:translate(.5px,1.6px)}', grass: '0%,24%{transform:none}38%,100%{transform:scale(0)}',
      still: '0%,40%{transform:none}40.1%,97%{transform:scale(0)}97.1%,100%{transform:none}', trot: '0%,40%{transform:scale(0)}40.1%,97%{transform:none}97.1%,100%{transform:scale(0)}',
      way: '0%,40%{transform:none;animation-timing-function:ease-out}54%{transform:translate(13px,-3.5px);animation-timing-function:ease-in}69%{transform:translate(0,-7px);animation-timing-function:ease-out}84%{transform:translate(-13px,-3.5px);animation-timing-function:ease-in}97%,100%{transform:none}',
      face: '0%,52%{transform:none}56%,82%{transform:scaleX(-1)}86%,100%{transform:none}', bob: '0%,40%,49%,58%,67%,76%,85%,97%,100%{transform:none}44%,53%,62%,71%,80%,91%{transform:translateY(-2.4px)}' },
    function (g) { return g('way', g('face', SHADE + g('bob', legs(g('still', STAND) + g('trot', STEPS)) + WOOL + g('head', LOOK + g('grass', '<path d="M9.6 -9.6q3 0 3.6 3M9.6 -9.6q3.4 -1.6 5 .4M9.6 -9.6q1 1.6 .8 4" stroke="' + TREE + '" stroke-width="1.5"/>', '9.6px -9.6px'))))); })
  ];
  EWE.still = SHADE + legs(STAND) + WOOL + LOOK + CRY; // for whoever asked for less motion
  // beads: SVG drawn at the origin; animateMotion carries it along the feature
  var B = {
    crate: function (i) { return '<path d="M-7 -4L0 0V7L-7 3z" fill="' + DIRT + '"/><path d="M0 0L7 -4V3L0 7z" fill="#C9A468"/><path d="M0 -8L7 -4L0 0L-7 -4z" fill="' + [DIRT, DIRT, YELLOW][i % 3] + '"/>'; }, // cargo for the ship
    wisp: function () { return '<circle r="6" fill="#F4FF9E" fill-opacity="0.35" stroke="none"/><circle r="3" fill="#F4FF9E" stroke="none"/>'; },
    person: function (i) { var col = [RED, BLUE, YELLOW, PAPER, TREE][i % 5]; return '<ellipse cy="-4" rx="3.4" ry="4.6" fill="' + col + '"/><circle cy="-11.5" r="3" fill="' + PAPER + '"/>'; },
    camel: function () { return '<path d="M-9 0v-6q2-6 6-4q3-6 7 0q4-2 4 2l4-5 3 1-4 8v4" fill="' + DIRT + '"/>'; },
    firefly: function () { return '<circle r="5" fill="#FFF27A" fill-opacity="0.35" stroke="none"/><circle r="2.2" fill="#FFF27A" stroke="none"/>'; }
  };

  // kept to --clock, so the night's flames (map.js) stay on the candles
  var PACE = 6, ROUND_S = 36, COMES = [0, 0.1, 0.19, 0.42, 0.52, 0.72, 0.82], // px a second; seconds between two visits of the same walker; when each reaches the middle, as a share of that: uneven, so they walk in small groups
    CLOAKS = ['#8A4A24', '#4E4856', '#B9B4AE', '#8A4A24', '#5E7A8A', '#4E4856', '#B9B4AE'], CUP = [-6, -13.4]; // where the flame is, from the walker's feet
  function marchWay(c, lane, back) { // its line in map pixels, from a lane given from the centre out, through the ground before the centre building
    var l = lane.filter(function (p) { var x = (p[0] - c[0]) / DX, y = (p[1] - c[1]) / DY, r = Math.max(Math.abs(x + y), Math.abs(y - x)) / 2; return r > 0.5 && r < (back ? 1.2 : 0.82); }); // in from just inside the border road, out to the jetty
    l = l.filter(function (p, i) { return i % 4 === 0 || i === l.length - 1; });
    return back ? l : l.reverse();
  }
  function marchRoutes(c, o, lanes) { // lanes: { side: its points }; a side with none laid takes the straight line
    function lane(s) { return marchWay(c, lanes[s] && lanes[s].length > 3 ? lanes[s] : (s === o.out ? [0.55, 0.85, 1.15] : [0.55, 0.68, 0.81]).map(function (d) { return sp(c, SIDES[s][2] ? 0 : SIDES[s][3] * d, SIDES[s][2] ? SIDES[s][3] * d : 0); }), s === o.out); }
    return Object.keys(lanes).filter(function (s) { return s !== o.out; }).map(function (s) {
      return curvePts(lane(s).concat(o.round[s].concat([[4, 24], [-14, 23]]).map(function (q) { return [c[0] + q[0], c[1] + q[1]]; }), lane(o.out)));
    });
  }
  // ys: the depths there, a layer before each and one after the last; boxes: [x0, y0, x1, y1, its place in ys] of what stands there
  function march(c, a, routes, ys, boxes) {
    var css = '', layers = [], flames = [], stones = '', id = 'mch' + a;
    function pct(t) { return +(t / ROUND_S * 100).toFixed(2) + '%'; }
    function keys(name, list) { css += '@keyframes ' + name + '{' + list.map(function (q) { return pct(q[0]) + '{' + q[1] + '}'; }).join('') + '}'; }
    routes.forEach(function (p, r) {
      var at = [0], i, mid = 0, on = [], lo = 0, hi = ys.length, from = 0, n = id + '_' + r;
      for (i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / PACE);
      for (i = 1; i < p.length && !mid; i++) if (p[i][0] <= c[0]) mid = at[i];
      var end = at[at.length - 1], go = p.map(function (q, i) { return [at[i], 'transform:translate(' + n1(q[0]) + 'px,' + n1(q[1]) + 'px)']; });
      keys(n + 'p', go.concat([[ROUND_S, go[go.length - 1][1]]]));
      keys(n + 'f', [[0, 'opacity:0'], [1.2, 'opacity:1'], [end - 1.2, 'opacity:1'], [end, 'opacity:0'], [ROUND_S, 'opacity:0']]);
      keys(n + 'l', [[0, 'transform:scale(0)'], [mid, 'transform:scale(0)'], [mid + 0.4, 'transform:scale(1.8)'], [mid + 1, 'transform:none'], [ROUND_S, 'transform:none']]);
      p.forEach(function (q, i) { // as few layers as will do, each held for as long as it is right
        var x = 0, y = ys.length; boxes.forEach(function (b) { if (q[0] < b[0] - 9 || q[0] > b[2] + 9 || q[1] < b[1] - 2 || q[1] > b[3] + 24) return; if (q[1] > ys[b[4]]) x = Math.max(x, b[4] + 1); else y = Math.min(y, b[4]); });
        if (Math.max(x, lo) <= Math.min(y, hi)) { lo = Math.max(x, lo); hi = Math.min(y, hi); } else { on.push([from, hi]); lo = Math.min(x, y); hi = Math.max(x, y); from = at[i]; }
      });
      on.push([from, hi]);
      var used = on.map(function (o) { return o[1]; }).filter(function (l, i, all) { return all.indexOf(l) === i; });
      if (used.length > 1) used.forEach(function (l) { keys(n + 'z' + l, on.concat([[ROUND_S, on[on.length - 1][1]]]).map(function (o) { return [o[0], 'transform:' + (o[1] === l ? 'none' : 'scale(0)') + ';animation-timing-function:step-end']; })); });
      COMES.forEach(function (share, k) {
        if (k % routes.length !== r) return;
        var late = n1((mid - share * ROUND_S + 2 * ROUND_S) % ROUND_S), i = 0, tall = [1, 0.92, 1.05, 0.96][k % 4]; while (i < at.length - 1 && at[i] < late) i++; // stood still, for whoever asked for less motion
        function run(kind) { return 'style="animation:' + n + kind + ' ' + ROUND_S + 's linear calc(var(--clock,0s) - ' + late + 's) infinite"'; }
        var out = late > end, still = on.filter(function (o) { return o[0] <= late; }).pop()[1];
        function wrap(l, inner) { var g = '<g ' + run('f') + (out ? ' opacity="0"' : '') + '><g ' + run('p') + ' transform="translate(' + n1(p[i][0]) + ' ' + n1(p[i][1]) + ')"><g transform="scale(' + tall + ')">' + inner + '</g></g></g>'; return used.length > 1 ? '<g ' + run('z' + l) + (l === still ? '' : ' transform="scale(0)"') + '>' + g + '</g>' : g; }
        function fire(d) { return '<g transform="translate(' + CUP.join(' ') + ')"><g ' + run('l') + (late < mid ? ' transform="scale(0)"' : '') + '>' + d + '</g></g>'; }
        used.forEach(function (l) {
          layers[l] = (layers[l] || '') + wrap(l, '<ellipse rx="5" ry="1.7" fill="' + INK + '" fill-opacity="0.16" stroke="none"/><g class="mch" transform="scale(-1 1)">' + folkFigure([k % 4, k % 3, 'hood', CLOAKS[k], CLOAKS[k], 'taper', 'bear'], 1) + '</g>' +
            fire('<circle cy="-2" r="7" fill="' + YELLOW + '" fill-opacity=".4" stroke="none"/><path d="M0 -6.4q3.4 3.8 0 6.4q-3.4 -2.6 0 -6.4z" fill="' + YELLOW + '" stroke-width="1.1"/>'));
          flames[l] = (flames[l] || '') + wrap(l, fire('<circle cy="-2" r="13" fill="url(#pool)" stroke="none"/><path d="M0 -6.4q3.4 3.8 0 6.4q-3.4 -2.6 0 -6.4z" fill="' + YELLOW + '" stroke="none"/>'));
        });
      });
    });
    var flagstones = [];
    routes.forEach(function (p) {
      p.forEach(function (q, i) {
        var e = p[i + 1] || q, b = p[i ? i - 1 : 0], L = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1;
        [-1, 1].forEach(function (s) {
          var h = hash(Math.round(q[0]) + s * 7, Math.round(q[1])), w = s * (3 + 3 * h), x = q[0] - (e[1] - b[1]) / L * w, y = q[1] + (e[0] - b[0]) / L * w, R = 3.4 + 2.6 * hash(Math.round(q[1]), Math.round(q[0]) + s), d = [], k;
          if (h < 0.2 || flagstones.some(function (o) { return Math.hypot(o[0] - x, (o[1] - y) * 1.6) < (o[2] + R) * 0.98; })) return;
          flagstones.push([x, y, R]);
          for (k = 0; k < 6; k++) { var t = (k + 0.5 * hash(k + flagstones.length, 3)) / 6 * 2 * Math.PI, z = R * (0.8 + 0.25 * hash(k, flagstones.length)); d.push(n1(x + z * Math.cos(t)) + ' ' + n1(y + z * 0.62 * Math.sin(t))); }
          stones += 'M' + d.join('L') + 'z';
        });
      });
    });
    css += '@keyframes fkleg{0%{transform:skewX(-26deg)}100%{transform:skewX(26deg)}}@keyframes fkbob{0%,100%{transform:none}50%{transform:translateY(-.9px)}}.mch .fkleg{animation:fkleg .6s ease-in-out infinite alternate}.mch .fkbob{animation:fkbob .6s ease-in-out infinite}';
    return { css: '<style>' + css + '</style>', layers: layers, flames: flames, stones: '<path d="' + stones + '" fill="#DDD6CB" stroke-opacity=".45" stroke-width="1.3"/>' };
  }

  // a gate across a lane at side s: posts either side; shut, two rails and a brace between them; open, the leaf swung back along the lane
  function gate(g, s, open) {
    var A = SIDES[s], w = uvLocal(g, A[2] ? 0.27 : 0, A[2] ? 0 : 0.27), n = uvLocal(g, A[2] ? 0 : -A[3] * 0.24, A[2] ? -A[3] * 0.24 : 0), a = [-w[0], -w[1]], b = w;
    function post(q) { add(g, DIRT, pg(g, [q[0] - 1.6, q[1] + 1, q[0] + 1.6, q[1] + 1, q[0] + 1.6, q[1] - 15, q[0] - 1.6, q[1] - 15])); }
    var back = a[1] < b[1] ? a : b, front = back === a ? b : a, e = [b[0] + n[0], b[1] + n[1]];
    post(back);
    add(g, 'ln', open ? pl(g, [b[0], b[1] - 4, e[0], e[1] - 4]) + pl(g, [b[0], b[1] - 10, e[0], e[1] - 10]) + pl(g, [e[0], e[1] - 2, e[0], e[1] - 12])
      : pl(g, [a[0], a[1] - 4, b[0], b[1] - 4]) + pl(g, [a[0], a[1] - 10, b[0], b[1] - 10]) + pl(g, [a[0], a[1] - 4, b[0], b[1] - 10]));
    post(front);
  }
  function fence(g, open) {
    var u = uvLocal(g, 1, 0), v = uvLocal(g, 0, -0.16), at = function (t) { return [u[0] * t, u[1] * t]; }, d = '';
    [[-0.32, -0.08], [0.08, 0.32]].forEach(function (r) { var p = at(r[0]), q = at(r[1]); d += pl(g, [p[0], p[1] - 4, q[0], q[1] - 4]) + pl(g, [p[0], p[1] - 8, q[0], q[1] - 8]); });
    var m = at(-0.08), k = at(0.08), e = [k[0] + v[0], k[1] + v[1]];
    d += open ? pl(g, [k[0], k[1] - 4, e[0], e[1] - 4]) + pl(g, [k[0], k[1] - 8, e[0], e[1] - 8]) + pl(g, [e[0], e[1] - 2, e[0], e[1] - 9])
      : pl(g, [m[0], m[1] - 4, k[0], k[1] - 4]) + pl(g, [m[0], m[1] - 8, k[0], k[1] - 8]) + pl(g, [m[0], m[1] - 4, k[0], k[1] - 8]);
    add(g, 'ln', d);
    [-0.32, -0.2, -0.08, 0.08, 0.2, 0.32].forEach(function (t) { var q = at(t); add(g, DIRT, pg(g, [q[0] - 1.3, q[1] + 1, q[0] + 1.3, q[1] + 1, q[0] + 1.3, q[1] - 11, q[0] - 1.3, q[1] - 11])); });
  }
  P.gate = function (g, s) { gate(g, s, 0); }; P.gateo = function (g, s) { gate(g, s, 1); };
  P.fence = function (g) { fence(g, 0); }; P.fenceo = function (g) { fence(g, 1); };
  P.fons = function (g) { cyl(g, 0, 0, 13, 13, 5, '#CFCAC2'); add(g, TEAL, el(g, 0, -5, 10.5, 10.5 * K)); cyl(g, 0, -5, 2.5, 2.5, 9, '#CFCAC2'); add(g, FOAM, el(g, 0, -15, 4.5, 2.6)); add(g, 'ln', pl(g, [-3, -16, -6, -9]) + pl(g, [3, -16, 6, -9])); };
  P.tap = function (g) { box(g, 0, 0, 7, 7, 13, '#4E4856'); top(g, 0, 0, 7, 7, 13, '#3A2F33'); add(g, 'k', el(g, -6, -6, 3.4, 3)); add(g, '#FF6A1A', el(g, -6, -5.5, 2.4, 2)); g.lit += el(g, -6, -6, 4, 3.4); };
  P.scree = function (g) { var o = [g.ox, g.oy, g.s]; [[-9, 1, 0.55], [7, -2, 0.5], [1, 5, 0.6]].forEach(function (q) { g.ox = o[0] + q[0] * o[2]; g.oy = o[1] + q[1] * o[2]; g.s = o[2] * q[2]; rock(g); }); g.ox = o[0]; g.oy = o[1]; g.s = o[2]; };
  P.plank = function (g) { bridge(g, 13); };
  P.bridge = function (g, s) { bridge(g, 24, !SIDES[s][2]); };
  P.slab = function (g, s) {
    var A = SIDES[s], w = uvLocal(g, A[2] ? 0.3 : 0, A[2] ? 0 : 0.3), o = uvLocal(g, A[2] ? 0 : 0.09, A[2] ? 0.09 : 0);
    add(g, '#9A8E86', pg(g, [-w[0] - o[0], -w[1] - o[1] - 3, w[0] - o[0], w[1] - o[1] - 3, w[0] + o[0], w[1] + o[1] - 3, -w[0] + o[0], -w[1] + o[1] - 3]));
    add(g, 'ln', pl(g, [-o[0], -o[1] - 3, o[0], o[1] - 3]));
  };
  P.wgate = function (g, s) {
    var A = SIDES[s], w = uvLocal(g, A[2] ? 0.24 : 0, A[2] ? 0 : 0.24), d = '', i;
    for (i = -2; i <= 2; i++) d += pl(g, [w[0] * i / 3, w[1] * i / 3 - 16, w[0] * i / 3, w[1] * i / 3 - 8]);
    box(g, -w[0], -w[1], 3.5, 3.5, 16, '#B9B4AE'); top(g, -w[0], -w[1], 3.5, 3.5, 16, '#CFCAC2');
    add(g, 'ln', d); add(g, '#B9B4AE', pg(g, [-w[0], -w[1] - 15, w[0], w[1] - 15, w[0], w[1] - 20, -w[0], -w[1] - 20]));
    box(g, w[0], w[1], 3.5, 3.5, 16, '#B9B4AE'); top(g, w[0], w[1], 3.5, 3.5, 16, '#CFCAC2');
  };
  function alongEdge(s, q) { return SIDES[s][2] ? q[0] : q[1]; }
  function sideOf(q) { return Math.abs(q[0]) > Math.abs(q[1]) ? (q[0] < 0 ? 'u-' : 'u+') : (q[1] < 0 ? 'v-' : 'v+'); }
  function reach(q) { return Math.max(Math.abs(q[0]), Math.abs(q[1])); }
  // an arm meets its edge square on
  function split(lines) {
    var arms = {}, fixed = [];
    lines.forEach(function (l) {
      var k = 0, i; for (i = 1; i < l.length; i++) if (Math.hypot(l[i][0], l[i][1]) < Math.hypot(l[k][0], l[k][1])) k = i;
      if (Math.hypot(l[k][0], l[k][1]) > 0.05) return fixed.push(l);
      if (k > 0) arms[sideOf(l[0])] = l.slice(0, k + 1).reverse();
      if (k < l.length - 1) arms[sideOf(l[l.length - 1])] = l.slice(k);
    });
    Object.keys(arms).forEach(function (s) { var a = arms[s], e = a[a.length - 1]; if (reach(e) >= E - 0.01 && Math.abs(alongEdge(s, e)) < 0.1) a[a.length - 1] = edgeUV(s, 0, E); });
    return { arms: arms, fixed: fixed };
  }
  function trim(arm, d) { // an arm cut where it reaches d out from the centre, its end left round
    for (var i = 1; i < arm.length; i++) if (reach(arm[i]) >= d) { var a = arm[i - 1], b = arm[i], f = (d - reach(a)) / (reach(b) - reach(a)); return arm.slice(0, i).concat([[a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]]); }
    return arm;
  }
  function keep(l, d) { // a line with both ends cut back to d out from the centre: where walkers turn round, a figure's height short of the border road and its links
    var a = l.slice(), k, p, q, f;
    for (k = 0; k < 2; k++, a.reverse()) while (a.length > 1 && reach(a[0]) > d) {
      p = a[0]; q = a[1]; if (reach(q) > d) { a.shift(); continue; }
      f = (d - reach(q)) / (reach(p) - reach(q)); a[0] = [q[0] + (p[0] - q[0]) * f, q[1] + (p[1] - q[1]) * f];
    }
    return a;
  }
  function closed(nb, s) { return !nb || nb[s] === 'sea' || nb[s] === 'fog'; }

  // o.arms: sides drawn always (default every arm of the band); o.only: sides drawn only toward an open neighbour, in the band's own style;
  // toward fog a dry arm ends at the road (o.fogCut: short of it), toward the sea it needs o.coast (a jetty) or o.mouth (a liquid running out, 1 or what stands over it);
  // o.spur: {side: {p: from the edge inward, layers, pads}} drawn only toward an open neighbour; o.hub: a paved yard or square at the centre, else trodden ground (trails, village.js; o.yard: its size, if not YARD's); o.deck: planks round it; o.pool: where the liquid gathers
  // o.props: only what a line needs to cross or end; anything else would stand about loose. o.pair: one thing that suits the area, either side of its centre
  var YARD = [0, 0, 34, 15]; // the trodden ground every centre building stands in
  function make(o) {
    var HUB = o.hub || o.yard || YARD, laid = !o.hub || o.worn, AT = o.pairAt || [-0.26, 0.42], PROPS = (o.props || []).concat(o.pair ? [[AT[0], AT[1], o.pair], [AT[1], AT[0], o.pair]] : []);
    var base = split(o.lines || LINES[o.shape || 'I']), NAT = base.arms, FIX = base.fixed, liquid = (o.kind || 'path') !== 'path' && o.kind, lava = liquid === 'lava';
    var FLOW = (o.flow || []).map(function (F) { return [F[0], F[1], ' stroke-dasharray="' + F[2] + '" stroke-linecap="' + (F[4] || 'round') + '"' + (o.moves ? ' style="animation:envflow ' + F[3] + 's linear infinite"' : '')]; });
    function plan(nb) {
      var on = {}, ends = {}, spurs = [], lines = [], far = {};
      (o.arms || Object.keys(NAT)).concat(o.only || []).forEach(function (s) {
        var arm = NAT[s], st = nb ? nb[s] : 'land', end = arm[arm.length - 1];
        if (reach(end) >= E - 0.01) {
          if ((o.only || []).indexOf(s) >= 0 && closed(nb, s)) return;
          if (st === 'sea' && !(o.coast && s in o.coast) && !(o.mouth && o.mouth[s])) return;
          var cut = (o.cut && o.cut[s]) || (st === 'fog' && o.fogCut && o.fogCut[s]);
          if (cut) arm = trim(arm, cut);
          else {
            ends[s] = [{ arm: arm, worn: o.worn, layers: o.layers, flow: FLOW, sharp: o.sharp, t: alongEdge(s, end), water: liquid, mouth: st === 'sea' && o.mouth && !!o.mouth[s], coast: st === 'sea' && o.coast && s in o.coast, pier: st === 'sea' && !!(o.pier && o.pier[s]) }];
            if (ends[s][0].mouth || ends[s][0].pier) far[s] = edgeUV(s, alongEdge(s, end), STEP / 2 + 0.75); // it runs straight on past the beach
          }
        }
        on[s] = arm;
      });
      Object.keys(o.spur || {}).forEach(function (s) {
        var q = o.spur[s]; if (closed(nb, s)) return;
        spurs.push(q); (ends[s] = ends[s] || []).push({ layers: q.layers || o.layers, l: q.p, worn: 1, sharp: q.sharp, t: alongEdge(s, q.p[0]), water: !!q.water });
      });
      [['u-', 'u+'], ['v-', 'v+']].forEach(function (k) { // opposite arms join into one line, so beads and flow run end to end
        var a = on[k[0]], b = on[k[1]];
        if (a && far[k[0]]) a = a.concat([far[k[0]]]);
        if (b && far[k[1]]) b = b.concat([far[k[1]]]);
        if (a && b) lines.push(a.slice().reverse().concat(b.slice(1))); else if (a || b) lines.push(a || b);
        k.forEach(function (s) { if (on[s] && ends[s] && !ends[s][0].l) ends[s][0].l = lines[lines.length - 1]; });
      });
      return { lines: lines.concat(FIX), ends: ends, spurs: spurs };
    }
    function dock(nb, ship) { // where the line its walkers follow runs out on a pier: the side, the line turned to end there, how many walk it and their timing
      var P = plan(nb), r = null;
      if (o.bead && nb) Object.keys(P.ends).forEach(function (s) { if (nb[s] !== 'sea' || !P.ends[s].some(function (e) { return e.pier; })) return; P.lines.forEach(function (l, j) {
        var S = SIDES[s], out = function (p) { return (S[2] ? p[1] : p[0]) * S[3] > 1; }, k = Math.ceil(o.bead.n / P.lines.length);
        if (!out(l[0]) && !out(l[l.length - 1])) return;
        r = { s: s, l: out(l[0]) ? l.slice().reverse() : l, j: j, k: k, ship: ship, T: ship ? 48 : o.bead.dur, lead: ship ? 2.6 : o.bead.dur / k, skip: 0 };
        if (o.deck) { r.skip = (WALK + o.deck + 0.08) / 2 / WALK; r.l = [edgeUV(s, 0, o.deck + 0.08), edgeUV(s, 0, 3)]; } // the crates start off the deck's edge, never through what stands on it; skip: the share of the walk left out
      }); });
      return r;
    }
    function path(c, l, sharp) { var p = l.map(function (q) { return sp(c, q[0], q[1]); }); return sharp ? sharp_(p) : smooth(p); }
    function bed(c, l) { return path(c, lava ? l.map(function (q, i) { return reach(q) ? q : (i = l[i ? i - 1 : 1], [i[0] * 0.5, i[1] * 0.5]); }) : l, o.sharp); }
    function stroke(d, col, w, extra) { return '<path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '"' + (extra || '') + '/>'; }
    function oval(c, h) { var q = sp(c, h[0], h[1]); return 'M' + n1(q[0] - h[2]) + ' ' + n1(q[1]) + 'a' + h[2] + ' ' + h[3] + ' 0 1 0 ' + 2 * h[2] + ' 0a' + h[2] + ' ' + h[3] + ' 0 1 0 ' + -2 * h[2] + ' 0z'; }
    function pad(d, L) { return L[2] ? '' : '<path d="' + d + '" fill="' + L[0] + '" stroke="' + L[0] + '" stroke-width="' + L[1] + '"/>'; } // a dashed layer would scribble over a yard
    return {
      css: CSS, col: o.ground, speck: o.speck, kind: o.kind || 'path',
      edges: function (nb) { return plan(nb).ends; },
      ship: o.ship, // the building whose standing brings a ship to the pier
      geo: function (nb) { // the ground as a footpath sees it (footpaths, village.js)
        var P = plan(nb), wetMain = !!liquid || !!o.footWet, G = { dry: [], wet: [], stones: [], yards: [], worn: laid && !o.deck ? [HUB] : [], bank: wetMain && !lava, foot: o.foot || { col: o.layers[1][0] } };
        function ln(L) { var w2 = L[2] && !L[2][2] && L[2][1] < L[1][1] ? L[2][1] : L[1][1] - 8; return { w: L[0][1], col: L[1][0], ext: (L[0][1] - L[1][1]) / 2 + Math.max(1, Math.min(4, (L[1][1] - w2) / 2 - 0.5)) }; } // ext: how far in its plain edge reaches
        function put(into, p, L, sharp, worn) { var q = ln(L); q.p = p; q.sharp = sharp; q.worn = worn; into.push(q); } // worn: laid by trails (village.js)
        P.lines.forEach(function (l) { put(wetMain ? G.wet : G.dry, l, o.walk ? o.layers.slice(o.walk) : o.layers, o.sharp, o.worn); }); // walk: the first layer a footpath meets, past any trim outside it
        P.spurs.forEach(function (q) {
          put(q.water ? G.wet : G.dry, q.p, q.layers || o.layers, q.sharp, !q.water); if (!q.water) (q.pads || []).forEach(function (h) { G.worn.push(h); });
          (q.pads || []).forEach(function (h) { var y = ln(q.layers); y.h = h; y.wet = !!q.water; G.yards.push(y); });
        });
        if (o.pool) { var w = ln(o.layers); w.h = o.pool; w.wet = 1; G.yards.push(w); }
        var y = ln(o.layers); if (laid) y.w = 28; y.h = HUB; y.sq = o.deck || HUB[4] && HUB[4].r; y.run = !!o.deck; if (o.deck) y.w = 4; G.yards.push(y);
        G.props = PROPS.filter(function (p) { var tag = p[3], s = tag && tag.slice(-2); return !(tag && (tag.length === 3) === closed(nb, s)); });
        return G;
      },
      links: function (c, a, nb, ship) {
        var P = plan(nb), E = P.ends, s = '', D = dock(nb, ship);
        if (lava) o.layers.concat(FLOW).forEach(function (L) { s += '<g clip-path="url(#ev' + a + ')">' + stroke(P.lines.map(function (l) { return bed(c, l); }).join(''), L[0], L[1], L[2]) + '</g>'; }); // over the trodden yard, so it is seen to come out from under the building
        Object.keys(E).forEach(function (k) { E[k].forEach(function (e, i) { s += crossing(c, 'lk' + a + k.replace('+', 'p').replace('-', 'm') + i, k, e, nb ? nb[k] : 'land', path(c, e.l, e.sharp)); }); });
        if (D) { // the crates run on along the pier, above it and the road: off its end into the sea, or onto the ship moored there
          var T = D.T, kept = keep(D.l, WALK), end = kept[kept.length - 1], S = SIDES[D.s], tt = S[2] ? end[0] : end[1], len = 0, i;
          var at = function (d) { var q = edgeUV(D.s, tt, STEP / 2 + d); return sp(c, q[0], q[1]); }, xy = function (p, dx, dy) { return n1(p[0] + (dx || 0)) + ' ' + n1(p[1] + (dy || 0)); };
          for (i = 1; i < kept.length; i++) len += Math.hypot((kept[i][0] - kept[i - 1][0] - kept[i][1] + kept[i - 1][1]) * DX, (kept[i][0] - kept[i - 1][0] + kept[i][1] - kept[i - 1][1]) * DY);
          var p0 = sp(c, end[0], end[1]), p1 = at(PIER - 0.1), M = at(PIER + 0.62), dx = -14, dy = 44; /* out to sea, down the screen */
          var tA = D.ship ? o.bead.dur / T : 0, tB = tA + Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / (len / (1 - D.skip) / o.bead.dur) / T, tC = tB + 0.6 / T, lead = tA ? [[0, 0], [tA - 0.0005, 0]] : [];
          var anim = function (attr, fr, begin) { if (fr[fr.length - 1][0] < 1) fr.push([1, fr[fr.length - 1][1]]); return '<animate' + attr + ' dur="' + T + 's" begin="' + begin + 's" repeatCount="indefinite" values="' + fr.map(function (f) { return f[1]; }).join(';') + '" keyTimes="' + fr.map(function (f) { return +Math.min(1, f[0]).toFixed(4); }).join(';') + '"/>'; };
          var move = function (fr, begin) { return anim('Transform attributeName="transform" type="translate"', fr, begin); }, fade = function (fr, begin) { return anim(' attributeName="opacity"', fr, begin); };
          if (D.ship) { // moored while the crates come aboard, then away with them and back empty
            var ops = []; boat(pen(0, 0, 2.4, ops), o.coast[D.s]);
            s += '<g class="ship" opacity="0">' + opsSvg(ops) + move([[0, xy(M, dx, dy)], [8 / T, xy(M, dx, dy)], [14 / T, xy(M)], [32.5 / T, xy(M)], [37 / T, xy(M, dx, dy)]], 0) + fade([[0, 0], [8 / T, 0], [10 / T, 1], [35.5 / T, 1], [37 / T, 0]], 0) + '</g>';
          }
          for (i = 0; i < D.k; i++) {
            var b = -n1(D.lead * i + (D.ship ? 0 : D.lead / 2) + T), slot = [[-21, -12], [-10, -12], [1, -12], [-15.5, -22], [-4.5, -22]][(D.k - 1 - i) % 5], go = (tA ? [[0, xy(p0)]] : []).concat([[tA, xy(p0)], [tB, xy(p1)]]);
            if (D.ship) {
              go.push([tC, xy(M, slot[0], slot[1])], [(32.5 + D.lead * i) / T, xy(M, slot[0], slot[1])], [(37 + D.lead * i) / T, xy(M, slot[0] + dx, slot[1] + dy)]);
              s += '<g stroke-width="2" opacity="0">' + B[o.bead.kind](i) + move(go, b) + fade(lead.concat([[tA, 1], [(35.5 + D.lead * i) / T, 1], [(37 + D.lead * i) / T, 0]]), b) + '</g>';
            } else {
              var sea = at(PIER + 0.1); sea[1] += 9; go.push([tC, xy(sea)]);
              s += '<g stroke-width="2" opacity="0">' + B[o.bead.kind](i) + move(go, b) + fade(lead.concat([[tA, 1], [tC - 0.2 / T, 1], [tC, 0]]), b) + '</g>' +
                '<g transform="translate(' + xy(sea, 0, 3) + ')"><g opacity="0" fill="none" stroke="' + PAPER + '" stroke-width="2"><path d="M-7 0a7 3.2 0 1 0 14 0a7 3.2 0 1 0 -14 0zM-4 -4l-3 -6M0 -5v-7M4 -4l3 -6"/>' +
                anim('Transform attributeName="transform" type="scale"', [[0, 0.3], [tC - 0.1 / T, 0.3], [tC + 0.9 / T, 1.5]], b) + fade([[0, 0], [tC - 0.1 / T, 0], [tC, 1], [tC + 0.5 / T, 1], [tC + 0.9 / T, 0]], b) + '</g></g>';
            }
          }
        }
        return s;
      },
      ground: function (c, a, nb, ship, met) {
        var P = plan(nb), cuts = {};
        Object.keys(P.ends).forEach(function (k) { P.ends[k].forEach(function (e) { if (!e.arm || e.worn || e.water || !nb || nb[k] === 'sea') return; var d = met && met[k] ? 0.3 : 0.05; cuts[k] = [alongEdge(k, armAt(e.arm, k, d)), halfT(o.layers[0][1] - 2) + 0.12, d, o.layers.some(function (l) { return /dash/.test(l[2]); })]; }); });
        var dp = notched(c, cuts), s = '<clipPath id="ev' + a + '"><path d="' + dp.d + '"/></clipPath><g clip-path="url(#ev' + a + ')">', sk = '', i;
        for (i = 0; i < 46; i++) { var q = sp(c, (hash(i, a + 31) - 0.5) * 2.1, (hash(a + 37, i) - 0.5) * 2.1), r = 1.5 + hash(i, a + 41) * 2; sk += 'M' + n1(q[0] - r) + ' ' + n1(q[1]) + 'a' + n1(r) + ' ' + n1(r * 0.6) + ' 0 1 0 ' + n1(2 * r) + ' 0a' + n1(r) + ' ' + n1(r * 0.6) + ' 0 1 0 ' + n1(-2 * r) + ' 0z'; }
        s += '<path d="' + sk + '" fill="' + o.speck + '" stroke="none"/>';
        var ms = (o.worn ? [] : P.lines).map(function (l) { return path(c, l, o.sharp); }), m = ms.join(''), hub = o.pool ? oval(c, o.pool) : !laid && (o.hub[4] ? o.hub[4](c) : oval(c, o.hub)), deck = o.deck && square(o.deck)(c);
        var ss = P.spurs.filter(function (q) { return q.water; }), n = Math.max.apply(null, [o.layers.length].concat(ss.map(function (q) { return q.layers.length; })));
        ss.forEach(function (q) { if (q.under || (q.water && !liquid)) q.layers.forEach(function (L) { s += stroke(path(c, q.p, q.sharp), L[0], L[1], L[2]); (q.pads || []).forEach(function (h) { s += pad(oval(c, h), L); }); }); }); // water, or a lane of another make, lies under the band, which keeps its outline across it
        for (i = 0; i < n; i++) { // layer by layer, so arms, spurs and yards join with no seams
          ss.forEach(function (q) { var L = q.layers[i]; if (!L || q.under || (q.water && !liquid)) return; s += stroke(path(c, q.p, q.sharp), L[0], L[1], L[2]); (q.pads || []).forEach(function (h) { s += pad(oval(c, h), L); }); });
          var L = o.layers[i]; if (!L) continue;
          if (m && !lava) s += stroke(m, L[0], L[1], L[2]);
          if (hub) s += pad(hub, L);
          if (deck && L[2]) s += '<clipPath id="dk' + a + '"><path d="' + square(o.deck - 0.034)(c) + '"/></clipPath><g clip-path="url(#dk' + a + ')">' + stroke(path(c, [[0, 0], [0, -E]]), L[0], 60, L[2]) + '</g>'; // the pier's own planks run on back under the building
          else if (deck) s += '<path d="' + square(o.deck - (i ? 0.034 : 0))(c) + '" fill="' + L[0] + '" stroke="none"/>';
        }
        if (m && !lava) FLOW.forEach(function (F) { s += stroke(m, F[0], F[1], F[2]); });
        var D = dock(nb, ship);
        if (o.bead) P.lines.forEach(function (l, j) { // split along the lines, so a junction adds no walkers; each comes into view and fades inside the area, never under the road
          var k = Math.ceil(o.bead.n / ms.length), d = path(c, keep(l, WALK), o.sharp), t;
          if (D && D.j === j) { // on to the pier: no fade at that end, the crate is handed on to the one drawn above the pier
            var fe = +(o.bead.dur / D.T).toFixed(4), f0 = +(fe * D.skip).toFixed(4), f1 = +(f0 + 0.07 * fe * (1 - D.skip)).toFixed(4); d = path(c, keep(D.l, WALK), o.sharp);
            for (i = 0; i < k; i++) { t = '" begin="' + -n1(D.lead * i + (D.ship ? 0 : D.lead / 2) + D.T) + 's" repeatCount="indefinite" '; s += '<g stroke-width="2">' + B[o.bead.kind](i) + '<animateMotion dur="' + D.T + t + 'calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;' + f0 + ';' + fe + ';1" ' + 'path="' + d + '"/><animate attributeName="opacity" dur="' + D.T + t + 'values="0;0;1;1' + (fe < 1 ? ';0;0' : '') + '" keyTimes="0;' + f0 + ';' + f1 + ';' + fe + (fe < 1 ? ';' + (fe + 0.0005) + ';1' : '') + '"' + '/></g>'; }
            return;
          }
          for (i = 0; i < k; i++) { t = '" begin="-' + n1((i + 0.5) * o.bead.dur / k) + 's" repeatCount="indefinite" '; s += '<g stroke-width="2">' + B[o.bead.kind](i) + '<animateMotion dur="' + o.bead.dur + t + 'path="' + d + '"/><animate attributeName="opacity" dur="' + o.bead.dur + t + 'values="0;1;1;0" keyTimes="0;0.07;0.93;1"/></g>'; }
        });
        return s + '</g>' + dp.caps;
      },
      air: function () { return ''; },
      march: o.march ? { routes: function (c, lanes) { return marchRoutes(c, o.march, lanes); }, walk: march } : null,
      flock: o.flock ? function (c, a, clear, shown, ys, more) { return flock(c, a, o.flock, more, o.props, clear, shown, ys); } : null, fold: o.fold,
      things: function (c, thing, nb, ship) {
        function at(q, fn) { var p = sp(c, q[0], q[1]); thing(p[0], p[1], fn); }
        PROPS.forEach(function (p) {
          var tag = p[3], s = tag && tag.slice(-2);
          if (tag && (tag.length === 3) === closed(nb, s)) return; // 'v+': only while that side is closed; '+v+': only while it is open
          at(p, function (g) { P[p[2]](g, s); });
        });
        var pl = plan(nb);
        Object.keys(SIDES).forEach(function (s) {
          var st = nb ? nb[s] : 'land', e = pl.ends[s] && pl.ends[s][0], arm = NAT[s];
          if (o.gates && s in o.gates && st !== 'sea') at(edgeUV(s, 0, o.gates[s]), function (g) { gate(g, s, st !== 'fog'); });
          if (st === 'sea' && e && e.pier && ship) return; // the ship takes the mooring
          if (st === 'sea' && e && e.pier) at(edgeUV(s, e.t - (SIDES[s][2] ? 1 : -1) * (halfT(o.layers[0][1]) + 0.2), STEP / 2 + PIER - 0.1), function (g) { boat(g, o.coast[s]); }); // moored beside the pier
          else if (st === 'sea' && e && e.coast) at(edgeUV(s, e.t, E - 0.1), function (g) { jetty(g, s, o.coast[s]); });
          if (st === 'sea' && e && e.mouth && P[o.mouth[s]]) at(edgeUV(s, e.t, STEP / 2), function (g) { P[o.mouth[s]](g, s); });
        });
      },
      glow: o.glow ? function (c, a, nb) { // the lit stream as the night shows it, in its own colours: a soft light on the ground beside it, then the stream. It stands still, so the night image is drawn once
        var P = plan(nb), id = 'gl' + a, L = o.layers[2], d = P.lines.map(function (l) { return bed(c, l); }).join(''), cut = diamond(c), spill = '';
        Object.keys(P.ends).forEach(function (s) { var e = P.ends[s][0]; if (!e.mouth) return; cut = 'M' + [[-0.6, -1.25], [0.6, -1.25], [0.6, SHORE + 0.32], [-0.6, SHORE + 0.32]].map(function (q) { var p = uvPx(c, edgeUV(s, e.t + q[0], 1.25 + q[1])); return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z'; spill = '<path d="' + tongue(c, s, e.t) + '" fill="' + L[0] + '" stroke="none"/>'; });
        function run(w) { return '<g clip-path="url(#' + id + ')">' + stroke(d, L[0], w) + '</g>' + spill; }
        return { d: d, c: c, at: 'M' + P.lines.map(function (l) { return l.map(function (q) { return sp(c, q[0], q[1]).map(n1).join(' '); }).join('L'); }).join('L'), s: '<clipPath id="' + id + '"><path d="' + cut + '"/></clipPath><g filter="url(#spread)" opacity=".6">' + run(L[1] * 2.6) + '</g>' + run(L[1]) + '<g clip-path="url(#' + id + ')">' + (o.flow || []).map(function (F) { return stroke(d, F[0], F[1], ' stroke-dasharray="' + F[2] + '"'); }).join('') + '</g>' };
      } : null
    };
  }
  var JAG_E = [[[0, 0], [0.38, 0.12], [0.66, -0.1], [0.95, 0.12], [E, 0]]]; // the lava runs out to the sea only
  var HEIGHTS = [[[0.06, -1.0], [-0.1, -0.75], [0.08, -0.35], [0, 0], [-0.12, 0.35], [-0.12, 0.7]]]; // a stream from its spring to the tarn, wholly inside
  var WAVE_H = [[[-E, 0.08], [-0.75, -0.1], [-0.35, 0.08], [0, 0], [0.35, -0.08], [0.75, 0.1], [E, -0.06]]];
  var FORGE = [[[0, 0], [-0.4, 0.03], [-0.85, -0.08], [-E, 0]]]; // from the furnace at the centre out to the sea
  function square(r) { var f = function (c) { return 'M' + [[-r, -r], [r, -r], [r, r], [-r, r]].map(function (q) { var p = sp(c, q[0], q[1]); return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z'; }; f.r = r; return f; }
  var LANE_GREEN = [[INK, 22], ['#CFA36A', 18], ['#DDB884', 8]], FOOT = [[INK, 14], ['#DDB884', 10]], STONE_PATH = [[INK, 16], ['#B9B4AE', 12]], WAR = [[INK, 18], ['#9A8A7A', 14]];
  var BROOK = [[INK, 16], ['#2E4F4A', 12], ['#3C6A60', 6]];
  // props sit where the feature leaves room ('I' frees v = 0, '-' frees u = 0), never on a link;
  // (0.9, 0) stays clear for the secret lots
  KIT.env = { make: make, P: P, B: B, LINES: LINES, E: E, BUTT: BUTT, square: square, sp: sp, smooth: smooth, fire: fire, gate: gate, FOOT: FOOT, BROOK: BROOK, STONE_PATH: STONE_PATH, LANE_GREEN: LANE_GREEN, WAR: WAR, EWE: EWE };
  return {
    river: RIVER,
    green: make({ ground: GRASS, speck: '#7DBB52', shape: '-', layers: [[INK, 30], ['#CFA36A', 26], ['#DDB884', 12]], hub: [0, 0, 34, 15],
      worn: 1, spur: { 'v-': { p: [[0, -E], [-0.04, -1.08], [-0.1, -0.88]], layers: FOOT }, 'v+': { p: [[0, E], [0.04, 1.0], [-0.04, 0.72], [0, 0.42]], layers: FOOT } },
      flock: 2, fold: 'grex' }),
    wharf: make({ ground: '#A3B8C8', speck: '#8FA6B8', layers: [[INK, 46], ['#F2B544', 42], [INK, 42, ' stroke-dasharray="1.5 10" stroke-linecap="butt"']], deck: 0.386, arms: ['v+'], coast: { 'v+': PAPER }, pier: { 'v+': 1 },
      spur: { 'u+': { p: [[E, 0], [0.85, 0.05], [0.39, 0]], layers: FOOT }, 'v-': { p: [[0, -E], [0.04, -0.85], [0, -0.39]], layers: FOOT } }, // up to the boardwalk's edge
      foot: { col: '#C6D1D9' }, ship: 'capere', // pale flagstones on the quay; the shipyard brings the ship
      bead: { kind: 'crate', n: 5, dur: 20 } }),
    gorge: make({ foot: { col: '#B9B4AE' }, ground: '#D2693F', speck: '#B9552F', layers: [[INK, 44], ['#7A2E2A', 40], ['#A63F2E', 24], ['#D9A066', 6]], 
      spur: { 'u-': { p: [[-E, 0], [-1.0, 0.13], [-0.7, 0.11], [-0.45, 0]], layers: STONE_PATH }, 'u+': { p: [[E, 0], [0.7, 0], [0.42, 0]], layers: STONE_PATH, pads: [[0.9, 0, 22, 12]] } },
      pair: 'cactus' }),
    forge: make({ foot: { col: '#8A8494' }, moves: true, kind: 'lava', ground: '#5E5866', speck: '#4E4856', lines: FORGE, mouth: { 'u-': 1 }, layers: [[INK, 28], ['#3A2F33', 24], ['#FF6A1A', 15]], flow: [['#FFD23F', 6, '14 10', 1.6]], glow: true,
      spur: { 'v-': { p: [[0, -E], [0.04, -0.85]], layers: FOOT }, 'u+': { p: [[E, 0], [0.85, 0.03]], layers: FOOT } },
      pair: 'brazier' }),
    cape: make({ moves: true, ground: '#5F7F86', speck: '#53727A', shape: 'star', only: ['u-', 'u+', 'v-', 'v+'], hub: [0, 0, 28, 12], layers: [[INK, 34], ['#FFF1A6', 30]], flow: [[PAPER, 10, '20 20', 2.5]],
      pair: 'lamp' }),
    pass: make({ ground: '#A9B79B', speck: '#97A688', worn: 1, layers: [[INK, 26], ['#FFE6A6', 22]],
      spur: { 'u-': { p: [[-E, 0], [-0.7, 0.03], [-0.42, 0]], layers: [[INK, 22], ['#FFE6A6', 18]] }, 'u+': { p: [[E, 0], [0.7, -0.02], [0.42, 0]], layers: [[INK, 22], ['#FFE6A6', 18]] },
        'v-': { p: [[-0.13, -E], [-0.18, -1.12]], layers: [[INK, 44], [TEAL, 40]], water: true, pads: [[-0.18, -1.12, 30, 15]] } },
      pair: 'lamp' }),
    quarter: make({ ground: '#C9876D', speck: '#B67459', shape: '-', layers: [[INK, 38], ['#FFF3B8', 34]], coast: { 'u+': false },
      flow: [[MUTED, 2.5, '9 3 5 3 3 1', 5], [MUTED, 2.5, '5 3 9 3 2 2', 5]],
      spur: { 'v+': { p: [[0.02, 1.5], [0.02, 1.1], [0, 0.95]], layers: RIVER.wet, water: true } },
      pair: 'lamp' }),
    mere: make({ foot: { col: DIRT }, moves: true, kind: 'water', ground: '#7E8A56', speck: '#6C7848', layers: [[INK, 44], ['#2E4F4A', 40], ['#3C6A60', 20]], flow: [['#9FD3B0', 2.5, '6 18', 5]],
      cut: { 'v-': 0.8 }, mouth: { 'v+': 1 },
      spur: { 'v-': { p: [[0, -E], [0, -1.0], [0, -0.78]], layers: BROOK, water: true }, 'u+': { p: [[E, 0], [0.62, 0], [0.3, 0]], layers: [[INK, 16], [DIRT, 12], [INK, 12, ' stroke-dasharray="1.5 6" stroke-linecap="butt"']] } },
      bead: { kind: 'wisp', n: 5, dur: 24 },
      props: [[0, -1.25, 'plank', '+v-']], pair: 'lamp' }),
    theatre: make({ ground: '#E2D3B6', speck: '#CFBF9F', shape: '+', only: ['u-', 'u+', 'v-', 'v+'], hub: [0, 0, 30, 14], layers: [[INK, 34], [YELLOW, 30], ['#D9302A', 24]], flow: [['#FFF3B0', 4, '1 23', 2]],
      pair: 'column' }),
    agora: make({ foot: { col: '#F4EEDF' }, ground: '#C2CAD6', speck: '#AEB7C5', shape: '+', hub: [0, 0, 0, 0, square(0.42)], layers: [[INK, 34], ['#F4EEDF', 30], ['#D8CDB6', 30, ' stroke-dasharray="2 12" stroke-linecap="butt"']], // marble paving, its slab joints in a darker stone
      gates: { 'u-': 1.0, 'u+': 1.0, 'v+': 1.0 },
      bead: { kind: 'person', n: 5, dur: 32 }, pair: 'column' }),
    mount: make({ ground: '#9D88C6', speck: '#8B76B6', worn: 1, layers: [[INK, 32], ['#D9AE34', 28]], shape: '+', arms: ['v-', 'v+'], only: ['u+'],
      coast: { 'v+': '#FFD54A' },
      march: { out: 'v+', round: { 'v-': [[36, -3], [27, 14]], 'u+': [[24, 21]] } }, pair: 'brazier' }), // round: from each lane in, past the braziers to the front of the centre building
    fells: make({ foot: { col: '#9A8A7A' }, moves: true, kind: 'lava', ground: '#8A6248', speck: '#76523A', lines: JAG_E, sharp: true, mouth: { 'u+': 1 }, layers: [[INK, 26], ['#3A2420', 22], ['#FF4D3D', 10]], flow: [[YELLOW, 4, '6 14', 1.2]], glow: true,
      spur: { 'u-': { p: [[-E, 0], [-0.8, 0.02], [-0.42, 0]], layers: WAR }, 'v+': { p: [[0, E], [0.02, 0.8], [0, 0.42]], layers: WAR } },
      pair: 'pennant' }),
    heights: make({ foot: { col: '#C5D3E4' }, footWet: 1, moves: true, ground: '#E3ECF5', speck: '#CBD8E6', lines: HEIGHTS, layers: [[INK, 30], ['#3DF2A6', 26], ['#B6FFE2', 8]], flow: [[PAPER, 4, '12 28', 3]], pool: [-0.12, 0.76, 13, 6],
      spur: { 'u-': { p: [[-E, 0], [-0.8, 0]], layers: FOOT }, 'v+': { p: [[0, E], [0.3, 1.0], [0.3, 0.5]], layers: FOOT } },
      pair: 'flagb' }),
    orchard: make({ ground: '#F0CFD9', speck: '#E3B9C6', shape: '-', layers: [[INK, 30], ['#FF5FA2', 26]], flow: [['#FFE1EE', 5, '3 9', 3]],
      spur: { 'v-': { p: [[0, -E], [0, -0.38]], layers: [[INK, 20], ['#FF5FA2', 17]] }, 'v+': { p: [[0, E], [0, 1.15], [-0.5, 0.93]], layers: BROOK, water: true } },
      pair: 'blossom' }),
    hold: make({ foot: { col: '#B9B4AE' }, moves: true, kind: 'water', ground: '#77738A', speck: '#66627A', lines: [[[0, 0], [0, 0.6], [0, E]]], mouth: { 'v+': 'wgate' }, layers: [[INK, 40], ['#9C98AE', 36], [INK, 26], ['#2E7BFF', 22]], flow: [['#BFE0FF', 3, '8 16', 2.5]],
      spur: { 'v-': { p: [[0, -E], [0.01, -0.7], [0.02, -0.48]], layers: [[INK, 20], ['#B9B4AE', 16]] }, 'u-': { p: [[-E, 0], [-0.62, 0], [-0.48, 0]], layers: [[INK, 20], ['#B9B4AE', 16]] } }, // both stop clear of the moat's round end, so each keeps its own closed end
      pair: 'pennant' }),
    sands: make({ ground: '#EDB35E', speck: '#DC9E48', shape: '+', arms: ['u+'], only: ['u-', 'v+'], coast: { 'u+': '#18C2B0' }, layers: [[INK, 32], ['#F4D9A2', 28], ['#18C2B0', 6, ' stroke-dasharray="5 7" stroke-linecap="butt"']], bead: { kind: 'camel', n: 3, dur: 30 },
      pair: 'palm' }),
    boulevard: make({ foot: { col: '#E4DDD0' }, ground: '#B5ADA0', speck: '#A29A8C', shape: '-', coast: { 'u+': BLUE }, layers: [[INK, 36], [BLUE, 32], [PAPER, 20], [RED, 10]], bead: { kind: 'person', n: 4, dur: 30 },
      pair: 'lamp' }),
    heath: make({ ground: '#9A6EA2', speck: '#87598F', lines: WAVE_H, layers: [[INK, 28], ['#FFD23F', 24]], flow: [[PAPER, 3, '14 26', 2]], coast: { 'u-': RED },
      pair: 'gorse' }),
    hollow: make({ ground: '#3E7A4E', speck: '#356B43', shape: '+', arms: ['v-'], only: ['v+', 'u+'], layers: [[INK, 30], ['#2B4F35', 26], ['#C6F04E', 14]], bead: { kind: 'firefly', n: 7, dur: 22 },
      pair: 'toad' })
  };
})();
