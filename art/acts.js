// What a tapped building does. Each has three acts of its own and one plays per tap (js/fx.js). An act moves marked parts of the drawing (see mv())
// and sends on actors, the people, animals and goods that are not there at rest. Coordinates are the building's own, as in its drawing before grow().
var ACTS = {}; // by family, and by epic as 'e' + area: [act, act, act]
var PROP = (function () {
  var B = KIT, S = '#B9B4AE';
  function tool(fn) { return function (g) { fn(g); }; }
  var Q = {
    // someone: their coat, their hat, and what they hold, drawn from the hand
    man: function (col, hat, hold) { return function (g) {
      add(g, col, el(g, 0, -5, 3.5, 5)); add(g, PAPER, el(g, 0, -12.5, 3.2, 3.2));
      if (hat) add(g, hat, pg(g, [-3.6, -13.6, 3.6, -13.6, 2.2, -17.4, -2.2, -17.4]));
      if (hold) { ln(g, [1.5, -7, 5, -8]); B.at(g, 5, -8, 1, hold); }
    }; },
    stick: function (len, col) { return tool(function (g) { ln(g, [0, 4, 0, -len]); if (col) add(g, col, pg(g, [0, -len, 7, -len + 2.5, 0, -len + 5])); }); },
    hammer: tool(function (g) { ln(g, [0, 2, 3, -7]); add(g, MUTED, pg(g, [-1.5, -10, 7, -7.5, 6, -4.5, -2.5, -7])); }),
    broom: tool(function (g) { ln(g, [0, -8, 0, 7]); add(g, YELLOW, pg(g, [-1.5, 5, 1.5, 5, 3.5, 9, -3.5, 9])); }),
    fork: tool(function (g) { ln(g, [0, 7, 0, -9]); ln(g, [-2.5, -13, -2.5, -9, 2.5, -9, 2.5, -13]); ln(g, [0, -9, 0, -13]); }),
    spear: tool(function (g) { ln(g, [0, 7, 0, -12]); add(g, S, pg(g, [-1.8, -11, 0, -17, 1.8, -11])); }),
    shovel: tool(function (g) { ln(g, [-4, 3, 5, -1]); add(g, MUTED, pg(g, [4, -3, 10, -4.5, 9, 0.5, 5.5, 1])); }),
    sack: function (g) { add(g, PAPER, B.P(g, ['M', -4, 0, 'Q', -5.5, -6, -2, -8, 'L', 2, -8, 'Q', 5.5, -6, 4, 0, 'z'])); add(g, PAPER, pg(g, [-1.6, -8, -2.4, -11, 2.4, -11, 1.6, -8])); },
    crate: function (col) { return function (g) { box(g, 0, 0, 4, 4, 6, col || DIRT); top(g, 0, 0, 4, 4, 6, col || DIRT); }; },
    ball: function (r, col) { return function (g) { add(g, col, el(g, 0, 0, r, r)); add(g, 'ln', pl(g, [-r * 0.5, -r * 0.3, 0, -r * 0.6])); }; },
    barrel: function (g) { add(g, DIRT, el(g, 0, 0, 5, 5)); add(g, 'ln', el(g, 0, 0, 3, 3)); ln(g, [-3, 0, 3, 0]); },
    // four legs, seen from the side and facing right: body, how long, how tall, tail up or not
    beast: function (col, L, H, o) { o = o || {}; return function (g) {
      var y = -H; ln(g, [-L * 0.7, 0, -L * 0.7, y]); ln(g, [L * 0.6, 0, L * 0.6, y]); ln(g, [-L * 0.4, 0, -L * 0.4, y]); ln(g, [L * 0.85, 0, L * 0.85, y]);
      add(g, 'ln', B.P(g, ['M', -L * 0.9, y - 1, 'Q', -L * 1.5, y - 1, -L * 1.4, y - (o.tail == null ? 6 : o.tail)]));
      add(g, col, el(g, 0, y - 1, L, H * 0.55)); var nx = L * 0.9, ny = y - H * (o.neck || 0.5) - 1;
      if (o.neck) add(g, col, pg(g, [L * 0.4, y - 2, L * 0.95, y, nx + 2, ny, nx - 2, ny]));
      if (o.ears) add(g, col, pg(g, [nx - 2.4, ny - 1, nx - 1.6, ny - o.ears, nx, ny - 2]) + pg(g, [nx + 0.4, ny - 2, nx + 2, ny - o.ears, nx + 2.4, ny - 1]));
      add(g, col, el(g, nx, ny, 3, 2.7)); if (o.nose) add(g, col, el(g, nx + 3, ny + 1, 2.2, 1.6)); add(g, 'k', el(g, nx + 1, ny - 0.5, 0.5, 0.5));
      if (o.hold) B.at(g, nx + 3, ny + 1, 1, o.hold);
    }; },
    duck: function (col) { return function (g) { add(g, col, B.P(g, ['M', -7, -4, 'Q', -5, 1, 1, 0, 'Q', 5, -1, 4, -5, 'L', -3, -4, 'z'])); add(g, col, el(g, 4, -8, 2.6, 2.6)); add(g, '#F28C28', pg(g, [6, -8.6, 9.5, -7.5, 6, -6.6])); add(g, 'k', el(g, 4.6, -8.6, 0.5, 0.5)); }; },
    bird: function (col) { return function (g) { add(g, col, pg(g, [-4, -3, -9, -5, -8, -1.5])); add(g, col, el(g, 0, -3.5, 5, 3.2)); add(g, col, el(g, 4.5, -7, 2.4, 2.4)); add(g, YELLOW, pg(g, [6.5, -7.6, 10, -6.6, 6.5, -5.8])); add(g, 'k', el(g, 5, -7.6, 0.5, 0.5)); add(g, col, pg(g, [-3, -4, 2, -4, -4, -9])); }; },
    fish: function (col, s) { return function (g) { B.fish(g, 0, 0, s || 1, col); }; },
    all: function () { var a = arguments; return function (g) { for (var i = 0; i < a.length; i++) a[i](g); }; },
    put: function (x, y, fn, s) { return function (g) { B.at(g, x, y, s || 1, fn); }; }
  };
  return Q;
})();
function acts(id, a, b, c) { ACTS[id] = [a, b, c]; }
// plays act fn for a building at x, y drawn by ops. moves: by mark, its rule from app.css (1) or its own animation; back and front: what goes behind and before the building
var ACT_MS = 1100;
function staged(fn, x, y, T, ops, holes) {
  var g = pen(x, y, 1, []), s = g.s, css = '', n = 0, a, R = { moves: {}, back: '', front: '', raw: null };
  function frames(fr, o) { // [percent, dx, dy, turn, sx, sy, opacity, easing]; what a frame leaves out stays as it was
    var was = [0, 0, 0, 0, 1, 1, 1], id = 'act' + n++, fades = fr.some(function (f) { return f[6] != null; });
    css += '@keyframes ' + id + '{' + fr.map(function (f) {
      for (var i = 1; i < 7; i++) if (f[i] != null) was[i] = f[i];
      return f[0] + '%{transform:translate(' + n1(was[1] * s) + 'px,' + n1(was[2] * s) + 'px) rotate(' + was[3] + 'deg) scale(' + was[4] + ',' + was[5] + ')' + (fades ? ';opacity:' + was[6] : '') + (f[7] ? ';animation-timing-function:' + f[7] : '') + '}';
    }).join('') + '}';
    return id + ' ' + ACT_MS + 'ms ' + ((o || {}).ease || 'ease-in-out') + ' both';
  }
  a = {
    T: T,
    t: function () { return arguments[T - 1]; },
    // marked parts play their own rule, or the frames given
    play: function () { for (var i = 0; i < arguments.length; i++) R.moves[arguments[i]] = 1; },
    move: function (k, fr, o) { R.moves[k] = frames(fr, o); },
    speed: function (f, name) { R.raw = function (d) { return d.indexOf(name + '{') < 0 ? d : d.replace(/(\d*\.?\d+)s infinite/g, function (_, v) { return +(v / f).toFixed(3) + 's infinite'; }).replace(/animation-delay:-(\d*\.?\d+)s/g, function (_, v) { return 'animation-delay:-' + (v / f).toFixed(3) + 's'; }); }; }, // an epic's own motion, f times as fast
    // where a marked part turns, a door's step (i: which door), a window's sill
    mark: function (k, i) { var m = ops.filter(function (o) { return o.m && o.m.k === k; }).map(function (o) { return o.m; }).filter(function (m, j, l) { return l.indexOf(m) === j; })[i || 0]; return m && [(m.x - x) / s, (m.y - y) / s]; },
    door: function (i) { var h = holes.filter(function (q) { return q.door; })[i || 0]; return h && [(h.x - x) / s, (h.y - y) / s, h.k]; },
    win: function (i) { var h = holes.filter(function (q) { return !q.door; })[i || 0]; return h && [(h.x - x) / s, (h.y - y) / s, h.k, h.w / s, h.h / s]; },
    // an actor: draw paints it with its foot at 0, 0. o.pin: what it turns about; o.back: behind the building; o.clip: the only place it shows
    k: function (ax, ay, fr, draw, o) {
      o = o || {}; var out = [], h = pen(x + ax * s, y + ay * s, o.size || 1, out), pin = o.pin || [0, 0], svg; draw(h);
      svg = '<g class="act" style="transform-origin:' + X(h, pin[0]) + 'px ' + Y(h, pin[1]) + 'px;animation:' + frames(fr, o) + '">' + opsSvg(out) + '</g>';
      if (o.clip) { var id = 'actc' + n; svg = '<clipPath id="' + id + '"><path d="' + pg(g, o.clip) + '"/></clipPath><g clip-path="url(#' + id + ')">' + svg + '</g>'; }
      R[o.back ? 'back' : 'front'] += svg;
    },
    // there for the act: fades in as drawn, goes through the frames given, and ends as it began
    s: function (ax, ay, fr, draw, o) { a.k(ax, ay, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1]].concat(fr, (o || {}).stay ? [[93, null, null, null, null, null, 1], [100, null, null, null, null, null, 0]] : [[93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]]), draw, o); },
    // steps out of a door by dx, dy, does its turn (frames between 30 and 70) and goes back in
    out: function (ax, ay, dx, dy, draw, turn, o) { a.k(ax, ay, [[0, 0, 0, 0, 1, 1, 0], [7, 0, 0, 0, 1, 1, 1], [26, dx, dy]].concat((turn || []).map(function (f) { return [f[0], dx + (f[1] || 0), dy + (f[2] || 0), f[3] || 0, f[4] == null ? 1 : f[4], f[5] == null ? 1 : f[5]]; }), [[74, dx, dy, 0, 1, 1], [93, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]]), draw, o); },
    // up from behind an edge through ax, ay with slope k, by up, and down again
    pop: function (ax, ay, k, up, draw, turn, o) { var w = (o && o.w) || 9;
      a.k(ax, ay, [[0, 0, up], [22, 0, 0]].concat(turn || [], [[76, 0, 0, 0, 1, 1], [100, 0, up]]), draw, Object.assign({ clip: [ax - w, ay - w * k, ax + w, ay + w * k, ax + w, ay - 40, ax - w, ay - 40] }, o)); },
    // across, with n hops of h, in and out of sight at the ends
    go: function (x0, y0, x1, y1, draw, n, h, o) { var fr = [], i, m = (n || 4) * 2; o = o || {};
      for (i = 0; i <= m; i++) { var t = i / m; fr.push([n1(t * 100), (x1 - x0) * t, (y1 - y0) * t - (i % 2 ? (h == null ? 2 : h) : 0), (o.spin || 0) * t, 1, 1, i === 0 || i === m ? 0 : 1]); }
      a.k(x0, y0, fr, draw, Object.assign({ ease: 'linear' }, o)); },
    // thrown from x0, y0 to x1, y1, up high above the start, between two moments
    toss: function (x0, y0, x1, y1, up, draw, o) { o = o || {}; var f0 = o.from || 0, f1 = o.to || 100, fr = [], i, e = o.end == null ? 0 : o.end, dy = y1 - y0, b = -2 * up - Math.sqrt(4 * up * (up + Math.max(-up, dy))), c = dy - b;
      if (f0) fr.push([0, 0, 0, 0, 1, 1, o.start == null ? 0 : o.start], [f0 - 1, 0, 0, 0, 1, 1, o.start == null ? 0 : o.start]);
      for (i = 0; i <= 8; i++) { var t = i / 8; fr.push([n1(f0 + (f1 - f0) * t), (x1 - x0) * t, b * t + c * t * t, (o.spin || 0) * t, 1, 1, i || o.start ? 1 : 0]); }
      if (f1 < 100) fr.push([Math.min(99, f1 + 12), null, null, null, 1, 1, 1], [100, null, null, null, 1, 1, e]); else fr[fr.length - 1][6] = e;
      a.k(x0, y0, fr, draw, Object.assign({ ease: 'linear' }, o)); },
    // up by dy on a rope from ropeY and down again
    hoist: function (ax, ay, dy, ropeY, grip, draw) {
      var m = ay - grip, k = (m - dy - ropeY) / (m - ropeY);
      a.k(ax, ropeY, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [48, 0, 0, 0, 1, k], [66, 0, 0, 0, 1, k], [94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], function (h) { ln(h, [0, 0, 0, m - ropeY]); });
      a.k(ax, ay, [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1], [48, 0, -dy], [66, 0, -dy], [94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]], draw);
    },
    // stays put, turning n times by deg about pin
    wag: function (ax, ay, deg, n, draw, o) { var fr = [[0, 0, 0, 0, 1, 1, 0], [8, 0, 0, 0, 1, 1, 1]], i; for (i = 0; i < n; i++) fr.push([n1(12 + 78 * (i + 0.5) / n), 0, 0, deg], [n1(12 + 78 * (i + 1) / n), 0, 0, 0]); a.k(ax, ay, fr.concat([[94, 0, 0, 0, 1, 1, 1], [100, 0, 0, 0, 1, 1, 0]]), draw, o); },
    // there for the act, standing still
    prop: function (ax, ay, draw, o) { a.s(ax, ay, [], draw, o); }
  };
  fn(a); R.css = css; return R;
}
