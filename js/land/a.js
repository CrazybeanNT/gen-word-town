import { INK, PAPER, YELLOW, RED, MUTED } from '../art.js?v=81';
// Sightings on land, entries shaped like js/sea.js's plus on: 'ground' (feet on y 0) or 'air' (its shadow on the ground is part of the art, class shade).
// Map pixels, y down; moves by transform and opacity only; every keyframe and clip id starts with the entry's id.
const ORANGE = '#F28C28', CORAL = '#E8705A', DEEP = '#3F62B5', GREY = '#9AA8C4', STONE = '#7C89A8', COAL = '#2D2B52', DUSK = '#4A4776', CREAM = '#F3E3C2', TAN = '#D9A86C', FUR = '#9A6B45', BARK = '#6E4A33', PINK = '#F4A6A0', LEAF = '#3D9A50', LIME = '#8BCB5E', ICE = '#CFEBFA', SKY = '#5DB8EA';
const LIST = [];
let ID, MS, css, n, made;
const n1 = v => Math.round(v * 10) / 10;
// still: the second of the play to show where nothing may move
// box: what shows of it at any moment; fit: [size, shift right] that bring the drawing inside the box
function add(id, name, fact, word, src, ms, box, [k, dx], draw, still, on = 'ground') { LIST.push({ id, name, fact, word, src, tier: 'common', on, ms, still, box, draw() { ID = id; MS = ms; css = ''; n = 0; made = {}; const art = draw(); return `<style>${css}</style><g transform="translate(${dx} 0) scale(${k})">${art}</g>`; } }); }

const sh = (col, d) => `<path d="${d}" fill="${col}"/>`;
const ln = (col, w, d) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
const rope = (col, w, d) => ln(INK, w + 3.4, d) + ln(col, w, d); // a limb: a thick line with an outline
const ov = (col, x, y, rx, ry = rx, a) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${rx}" ry="${ry}" fill="${col}"${a ? ` transform="rotate(${a} ${x} ${y})"` : ''}/>`;
const spot = (col, x, y, r, ry) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${r}" ry="${ry || r}" fill="${col}" stroke="none"/>`;
const spots = (col, r, list) => list.map(([x, y]) => spot(col, x, y, r)).join('');
const eye = (x, y, r) => spot(INK, x, y, r) + spot(PAPER, x + r * 0.3, y - r * 0.35, n1(r * 0.4));
const tint = (col, d) => `<path d="${d}" fill="${col}" stroke="none"/>`; // colour with no outline
const at = (x, y, inner, more) => `<g transform="translate(${n1(x)} ${n1(y)})${more || ''}">${inner}</g>`;
const dim = (o, inner) => `<g opacity="${o}">${inner}</g>`;
const big = (k, inner) => `<g transform="scale(${k})">${inner}</g>`;
const shade = (rx, x = 0, y = 0.6, ry = n1(rx * 0.17)) => `<ellipse class="shade" cx="${n1(x)}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}" opacity=".16" stroke="none"/>`;
// a ring of points: spines, manes, tail fans
const zig = (cx, cy, rx, ry, a0, a1, k, h) => Array.from({ length: 2 * k + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / (2 * k)) * Math.PI / 180, f = i % 2 ? 1 + h : 1; return (i ? 'L' : 'M') + n1(cx + Math.cos(a) * rx * f) + ' ' + n1(cy + Math.sin(a) * ry * f); }).join('') + 'z';

// ---- motion: frames are [when, x, y, turn, scale x, scale y, opacity, easing]; what is left out stays as it was.
// "When" is in seconds of the whole play, or in percent of a round where o.ms makes it a loop
function keyed(fr) {
  const was = [0, 0, 0, 0, 1, 1, 1], all = fr.map(f => { for (let i = 1; i < 7; i++) if (f[i] != null) was[i] = f[i]; return [...was]; });
  const has = (i, v) => all.some(f => f[i] !== v), go = has(1, 0) || has(2, 0), turn = has(3, 0), size = has(4, 1) || has(5, 1), fades = has(6, 1);
  const body = all.map((f, i) => {
    const how = (go ? `translate(${n1(f[1])}px,${n1(f[2])}px)` : '') + (turn ? `rotate(${n1(f[3])}deg)` : '') + (size ? `scale(${f[4]},${f[5]})` : '');
    return `${+fr[i][0].toFixed(2)}%{${[how && 'transform:' + how, fades && 'opacity:' + f[6], fr[i][7] && 'animation-timing-function:' + fr[i][7]].filter(Boolean).join(';')}}`;
  }).join('');
  if (!made[body]) { made[body] = `${ID}-${n++}`; css += `@keyframes ${made[body]}{${body}}`; }
  return made[body];
}
// o.pin: what it turns about; o.ms: one round of a loop; o.late: the share of a round it is ahead by
function move(fr, inner, o = {}) {
  if (!o.ms) { fr = fr.map(f => [Math.min(100, f[0] * 1e5 / MS), ...f.slice(1)]); if (fr[0][0]) fr.unshift([0, ...fr[0].slice(1, 7)]); if (fr[fr.length - 1][0] < 100) fr.push([100]); }
  const id = keyed(fr), [px, py] = o.pin || [0, 0];
  return `<g style="${px || py ? `transform-origin:${px}px ${py}px;` : ''}animation:${id} ${o.ms || MS}ms ${o.ease || 'ease-in-out'}${o.ms ? ` ${-Math.round((o.late || 0) * o.ms)}ms infinite` : ''} both">${inner}</g>`;
}
const sway = (deg, up, ms, inner, pin, late) => move([[0, 0, 0, -deg], [50, 0, -up, deg], [100, 0, 0, -deg]], inner, { ms, pin, late });
const flap = (from, to, ms, inner, pin, late) => move([[0, 0, 0, 0, 1, from], [50, 0, 0, 0, 1, to], [100, 0, 0, 0, 1, from]], inner, { ms, pin, late });
const show = (t0, t1, inner, t = 0.3) => move([[t0, 0, 0, 0, 1, 1, 0], [t0 + t, 0, 0, 0, 1, 1, 1], [t1 - t], [t1, 0, 0, 0, 1, 1, 0]], inner); // there from t0 to t1
const cut = (t0, t1, inner) => show(t0, t1, inner, 0.004);
const poses = (list, end = MS / 1000) => list.map(([t, art], i) => cut(t, i < list.length - 1 ? list[i + 1][0] + 0.004 : end, art)).join(''); // one drawing after another
const life = inner => show(0, MS / 1000, inner, 0.7);
const rep = (t0, dt, k, frames) => Array.from({ length: k }, (_, i) => frames.map(([t, ...f]) => [t0 + i * dt + t, ...f])).flat(); // the same few frames, k times
const blink = (ms, inner, pin, late) => move([[0, 0, 0, 0, 1, 1], [93, 0, 0, 0, 1, 1], [96, 0, 0, 0, 1, 0.1], [100, 0, 0, 0, 1, 1]], inner, { ms, pin, late });
// a limb that swings while its owner walks: spans of [from, to] in seconds; s: which foot goes first
const step = (spans, inner, pin, s = 1, deg = 18, dt = 0.4) => move([[0, 0, 0, 0], ...spans.flatMap(([a, b]) => { const k = Math.max(2, 2 * Math.round((b - a) / dt)); return [[a, 0, 0, 0], ...Array.from({ length: k }, (_, i) => [a + (i + 0.5) * (b - a) / k, 0, 0, (i % 2 ? -s : s) * deg]), [b, 0, 0, 0]]; })], inner, { pin });
const leg = (spans, col, w, x, y, s, deg, foot = 0) => step(spans, rope(col, w, `M${x} ${y}L${x} ${-w / 2 - 1}${foot ? `L${x + foot} ${-w / 2 - 1}` : ''}`), [x, y], s, deg);
// a blob that flies off from second t and is gone
const puff = (x, y, r, t, dx, dy, s = 0.8, col = PAPER) => at(x, y, move([[t, 0, 0, 0, 0.3, 0.3, 0], [t + s * 0.15, dx * 0.3, dy * 0.3, 0, 0.9, 0.9, 1, 'ease-out'], [t + s, dx, dy, 0, 1.4, 1.4, 0]], `<circle r="${r}" fill="${col}" stroke-width="1.2"/>`));
const dust = (x, t, w = 8, col = CREAM) => [-1, -0.4, 0.4, 1].map((u, i) => puff(x + u * w * 0.4, -1, 1.6 + i % 2 * 0.6, t + i * 0.03, u * w * 0.7, -3 - i % 2 * 2, 0.7, col)).join('');
const bang = (x, y, t, s = 1) => move([[t, 0, 3, 0, 0.3, 0.3, 0], [t + 0.12, 0, 0, 0, 1.2, 1.2, 1], [t + 0.3, 0, 0, 0, 1, 1], [t + s, 0, 0, 0, 1, 1, 1], [t + s + 0.25, 0, -3, 0, 1, 1, 0]], ln(INK, 5, `M${x} ${y - 9}L${x} ${y - 4}M${x} ${y}L${x} ${y}`) + ln(YELLOW, 2.4, `M${x} ${y - 9}L${x} ${y - 4}M${x} ${y}L${x} ${y}`), { pin: [x, y] }); // startled
const heart = 'M0 5Q-7.4 -0.6 -5 -4.6Q-2 -7 0 -3Q2 -7 5 -4.6Q7.4 -0.6 0 5z', note = (x, y, t, dx = 6, dy = -10) => at(x, y, move([[t, 0, 0, 0, 0.5, 0.5, 0], [t + 0.25, dx * 0.2, dy * 0.25, -8, 1, 1, 1], [t + 0.9, dx * 0.7, dy * 0.7, 8], [t + 1.4, dx, dy, 0, 1, 1, 0]], ln(INK, 1.6, 'M1.6 0L1.6 -7L5 -5.6') + spot(INK, 0, 0, 2, 1.6)));
const zed = (x, y, t) => at(x, y, move([[t, 0, 0, 0, 0.4, 0.4, 0], [t + 0.5, 2, -3, 6, 0.8, 0.8, 1], [t + 1.6, 1, -9, -6, 1.1, 1.1, 1], [t + 2.2, 4, -12, 0, 1.2, 1.2, 0]], ln(INK, 4, 'M-2 -2L2 -2L-2 2L2 2') + ln(PAPER, 1.6, 'M-2 -2L2 -2L-2 2L2 2')));
// something that flies: its shadow keeps below it, on the ground gy, and moves up and down only a little
const fly = (fr, art, rx, gy, o) => move(fr.map(([t, x, y, , , , a]) => [t, x, y == null ? y : y * 0.25, null, null, null, a]), shade(rx, 0, gy, n1(rx * 0.3)), o) + move(fr, art, o);
const soar = inner => show(0, MS / 1000, inner, 0.9);

add('la-hedgehog', 'Hedgehog', 'A hedgehog is its own bulwark: it rolls into a tight ball with its spines pointing out all round.', 'bulwark', 'https://en.wikipedia.org/wiki/Hedgehog', 21000, [-24, -34, 24, 4], [0.93, 0.1], () => {
  const SP = [[0.8, 4.2], [15.6, 19.4]], HIDE = '#EBCB9C';
  const spines = (d, ticks) => sh(BARK, d) + ln(TAN, 1.4, ticks);
  const legs = [-8, 0, 7].map((x, i) => leg(SP, HIDE, 2.4, x, -4, i % 2 ? 1 : -1, 26, 1)).join('');
  const nose = move([[4.2, 0, 0, 0], ...rep(4.4, 0.4, 4, [[0, 0, 0, -9], [0.2, 0, 0, 3]]), [6.2, 0, 0, 0]], sh(HIDE, 'M3 -15Q12 -14 19 -6Q20 -2 15 -1L4 -1z') + spot(INK, 19, -5.6, 2.3) + ln(INK, 1.2, 'M12 -3.4Q14 -2.6 16 -3.6') + blink(2600, eye(11, -9, 1.9), [11, -9]) + ov(HIDE, 4.6, -14, 2.8, 3.2), { pin: [4, -6] });
  const walker = legs + sh(HIDE, 'M-14 -5Q-12 -1 -6 -1L8 -1L8 -13L-14 -9z') + nose + spines(zig(-3, -9, 13, 12, 168, 335, 8, 0.24), 'M-10 -9L-12 -11M-6 -14L-8 -17M-3 -8L-5 -11M0 -15L-1 -18M3 -9L2 -12');
  const ball = spines(zig(0, -12, 10.5, 10.5, 0, 360, 13, 0.27), 'M-5 -13L-8 -15M0 -17L0 -21M5 -13L8 -15M-4 -7L-6 -4M4 -7L6 -4M0 -11L0 -14');
  const peep = move([[12.4, 0, 0, 0, 0.2, 0.2, 0], [12.7, 0, 0, 0, 1, 1, 1], [14.5]], sh(HIDE, 'M1 -13Q9 -15 14 -9Q12 -4 3 -6z') + spot(INK, 14, -9, 2) + eye(8, -11, 1.7), { pin: [2, -10] });
  const leaf = sh(ORANGE, 'M-6 2Q-4 -5 6 -4Q4 4 -6 2z') + ln(INK, 1, 'M-8 3L3 -2');
  const falling = move([[4.6, 8, -30, 0, 1, 1, 0], [5, 4, -28, 30, 1, 1, 1], [5.6, -8, -24, -20], [6.3, 0, -20, 10], [6.6, -1, -20, 0], [6.8, -1, -20, 0, 1, 1, 1], [7, 0, -24, 40, 1, 1, 1], [8, 14, -4.6, 120, 1, 1, 1], [9.4, 14, -4.6, 120, 1, 1, 1], [10.2, 14, -4.6, 120, 1, 1, 0]], leaf);
  return life(move([[0.8, -5], [4.2, 1], [6.6, 1, 0], [6.8, 1, -5], [7, 1, 0], [15.6, 1, 0], [19.4, -3]], shade(15) + poses([[0, walker], [6.85, move([[7, 0, 0, 0], [7.6, 0, 0, 0], [8.6, 5, 0, 60], [10, -7, 0, -80], [11.2, 2, 0, 20], [12, 0, 0, 0]], ball, { pin: [0, -12] }) + peep], [14.5, move([[14.5, 0, 0, 0, 0.8, 1.1], ...rep(14.7, 0.16, 5, [[0, -1, 0, 0, 1, 1], [0.08, 1]]), [15.6, 0]], walker)]])) + falling + dust(1, 6.95, 9));
}, 13.4);
add('la-fox', 'Fox', 'A fox’s hearing is so acute that it can pounce on a mouse hidden under the snow.', 'acute', 'https://www.nationalgeographic.com/science/phenomena/2011/01/11/foxes-use-the-earths-magnetic-field-as-a-targeting-system/', 20000, [-24, -41, 24, 4], [0.8, -0.5], () => {
  const RUST = '#E2762F', SP = [[0.6, 3], [15.8, 18.8]];
  const tail = sway(7, 0, 1500, sh(RUST, 'M-11 -14Q-22 -18 -21 -7Q-20 0 -12 -4Q-9 -8 -8 -11z') + sh(PAPER, 'M-21 -8Q-21 0 -14 -3Q-16 -7 -21 -8z'), [-10, -12]);
  const head = move([[3.2, 0, 0, 0], [3.8, 0, 1, 18], [5, 0, 1, 18], [5.3, 0, 0, -14], [6.4, 0, 0, -14], [6.8, 0, 1, 20], [8, 0, 1, 20], [8.3, 0, 0, 0]], sh(RUST, 'M5 -19L5 -30L11 -25L17 -30L17.5 -20Q22 -16 23 -12Q18 -9 13 -10Q6 -11 5 -19z') + sh(PAPER, 'M23 -12Q18 -9 13 -10Q10 -11 9 -13Q15 -12 17 -16z') + sh(COAL, 'M6.6 -26.6L5 -30L8.4 -27.4zM14.6 -27.4L17 -30L17.2 -26z') + spot(INK, 22.4, -12.6, 1.9) + blink(2700, eye(14.4, -18, 1.7), [14.4, -18]), { pin: [8, -14] });
  const legs = [[-8, 1], [-4, -1], [6, -1], [10, 1]].map(([x, s]) => step(SP, rope(COAL, 2.4, `M${x} -8L${x} -2.4`), [x, -9], s, 22)).join('');
  const body = sh(RUST, 'M-12 -14Q-4 -19 8 -18Q13 -14 12 -7Q2 -5 -10 -6Q-14 -8 -12 -14z') + tint(PAPER, 'M12 -12Q13 -8 11 -8L6 -7.4Q9 -10 12 -12z');
  const up = tail + legs + body + head;
  // after the leap: head first in the ground, legs and tail in the air
  const hind = (x, late) => sway(14, 0, 420, rope(COAL, 2.4, `M${x} -23L${x * 2.3} -30L${x * 1.7} -36`), [x, -23], late);
  const dug = hind(-4, 0) + sway(9, 0, 420, sh(RUST, 'M-3 -24Q-7 -37 1 -45Q8 -51 11 -42Q12 -33 4 -24z') + sh(PAPER, 'M1 -45Q8 -51 11 -42Q8 -44 6 -41Q4 -45 1 -45z'), [0, -24], 0.2) + sh(RUST, 'M-6 -1Q-8 -10 -9 -17Q-8 -27 0 -27Q8 -27 9 -17Q8 -10 6 -1z') + tint(PAPER, 'M5.4 -2L2.6 -2Q5 -9 6 -16Q8 -12 5.4 -2z') + hind(4, 0.5) + rope(COAL, 2.4, 'M-6 -8L-11 -2') + rope(COAL, 2.4, 'M6 -8L11 -2') + sh(CREAM, 'M-13 1Q-12 -4 -8 -3Q-5 -7 -1 -4Q4 -7 7 -3Q12 -4 13 1z');
  const mouse = (x, more = '') => ov(GREY, x, -3.4, 4.6, 3.4) + ov(PINK, x - 2, -6.6, 1.9) + ln(INK, 1.2, `M${x + 4.6} -2.6Q${x + 8} -5 ${x + 8} -1`) + spot(INK, x - 2.8, -3.6, 0.9) + more;
  return life(shade(16) + poses([[0, move([[0.6, -5, 0], [3, -1, 0], [8.4, -1, 0], [8.8, -3, 1, 6], [9.3, -3, 1.4, 8, 1, 1, 1, 'ease-out'], [9.8, -2, -14, -14, 1, 1, 1, 'ease-in'], [10.2, 0, -8, 70]], up, { pin: [0, -8] })], [10.2, dug], [13.4, move([[13.4, 0, -6, 20], [13.8, 0, 0, 0], ...rep(14, 0.16, 6, [[0, -1, 0, -3], [0.08, 1, 0, 3]]), [15.2, 0, 0, 0], [15.8, 0], [18.8, 4]], up, { pin: [0, -8] })]]) + dust(0, 10.2, 12) + move([[11.4, 12, 6, 0, 1, 1, 0], [11.5, 12, 2, 0, 1, 1, 1], [11.9, 12, 0], [13, 12, 0], [13.15, 13, -4], [13.3, 14, 0], [14.6, 16, 0], [15.4, 17, 0, 0, 1, 1, 0]], mouse(0)) + puff(8, -20, 1.6, 3.9, 4, -3) + puff(8, -20, 1.6, 7, 4, -3));
}, 4.6);
add('la-rabbit', 'Rabbit', 'A happy rabbit leaps up and twists in mid-air, a contortion known as a binky.', 'contortion', 'https://www.chewy.com/education/small-pet/rabbit/why-do-rabbits-binky', 19000, [-21, -44, 21, 4], [0.81, -0], () => {
  const WOOL = '#C9A27A';
  const ears = move([[0], [40, 0, 0, 0], [50, 0, 0, -12], [60, 0, 0, 0], [100]], sh(WOOL, 'M4 -19Q-3 -32 1 -34Q7 -33 9 -20z') + sh(WOOL, 'M7 -19Q7 -33 11 -34Q15 -31 12 -19z') + tint(PINK, 'M9.6 -21Q9.4 -30 11 -31.4Q13 -29 11.4 -21z'), { ms: 1700, pin: [8, -20] });
  const nose = move([[0, 0, 0], [50, 0, -0.7], [100, 0, 0]], spot('#C2566A', 16.4, -14.4, 1.7, 1.3), { ms: 260 });
  const sit = ov(PAPER, -13, -6, 4.4) + sh(WOOL, 'M-12 -1Q-15 -14 -4 -16Q4 -17 6 -8L7 -1z') + ov(WOOL, -5, -6, 7, 6) + rope(WOOL, 2.6, 'M-8 -2L0 -2') + rope(WOOL, 2.4, 'M6 -8L8 -2') + ears + ov(WOOL, 9, -15, 7.6, 6.4) + tint(PAPER, 'M12 -10.4Q17 -11 16.4 -14Q13 -14 10 -11z') + nose + blink(2400, eye(11, -16.4, 1.9), [11, -16.4]);
  // stretched out in the air, kicking
  const fly = ov(PAPER, -14, -9, 4) + rope(WOOL, 3, 'M-9 -7L-18 -1') + rope(WOOL, 2.6, 'M7 -9L14 -5') + sh(WOOL, 'M-13 -10Q-6 -18 6 -15Q11 -10 6 -6Q-6 -3 -13 -10z') + sh(WOOL, 'M7 -17Q-4 -27 -7 -23Q-6 -18 5 -13z') + ov(WOOL, 10, -14, 7, 6) + spot('#C2566A', 16.6, -13.4, 1.6, 1.3) + eye(12, -15.4, 1.8);
  const hop = (t, x0, x1, h, a, twist) => [[t, x0, 0, 0, 1, 0.8], [t + 0.12, x0, -3, -14 * a, 1, 1, 1, 'ease-out'], [t + 0.36, (x0 + x1) / 2, -h, twist, 1, 1.06, 1, 'ease-in'], [t + 0.62, x1, -2, 12 * a, 1, 1], [t + 0.7, x1, 0, 0, 1, 0.8], [t + 0.85, x1, 0, 0, 1, 1]];
  const J = [[2.6, -5, 3, 12, 1, 20], [5.6, 3, 3, 24, 1, 200], [6.6, 3, -4, 20, -1, -34], [7.6, -4, 4, 24, 1, 46], [12.4, 4, 4, 26, 1, 340], [13.4, 4, -3, 18, -1, -30]], T = J.map(j => j[0]);
  const all = [[0, -5, 0, 0], ...J.flatMap(([t, a, b, h, s, w]) => w > 180 ? [[t, a, 0, 0, 1, 0.8], [t + 0.12, a, -3, 0, 1, 1, 1, 'ease-out'], [t + 0.36, a, -h, 14, 1, 1.06, 1, 'ease-in-out'], [t + 0.46, a, -h - 1, -20, -1, 1.06], [t + 0.56, a, -h + 2, 12, 1, 1.06, 1, 'ease-in'], [t + 0.76, b, -1, 0, 1, 1], [t + 0.84, b, 0, 0, 1, 0.8], [t + 0.98, b, 0, 0, 1, 1]] : hop(t, a, b, h, s, w))];
  const inAir = T.flatMap((t, i) => [[t + 0.1, fly], [t + (J[i][5] > 180 ? 0.8 : 0.66), sit]]);
  const wash = move([[9, 0, 0, 0, 1, 1, 0], [9.05, 0, 0, 0, 1, 1, 1], ...rep(9.1, 0.4, 6, [[0, 0, 0, 0], [0.2, 0, -3, -12]]), [11.6, 0, 0, 0, 1, 1, 1], [11.65, 0, 0, 0, 1, 1, 0]], rope(WOOL, 2.4, 'M7 -6L14 -11'), { pin: [6, -6] });
  return life(shade(13) + move(all, poses([[0, sit], ...inAir]) + wash, { pin: [0, -6] }) + T.map((t, i) => dust(J[i][2], t + 0.7, 8)).join(''));
}, 5.98);
add('la-mole', 'Mole', 'A mole cannot be claustrophobic: it spends almost all its life in narrow tunnels.', 'claustrophobic', 'https://mammal.org.uk/british-mammals/mole', 21000, [-24, -34, 24, 4], [0.84, -0], () => {
  const EARTH = '#7A5238', hill = (x, w, h) => sh(EARTH, `M${x - w} 0Q${x - w * 0.7} ${-h * 0.5} ${x - w * 0.35} ${-h}Q${x} ${-h * 1.2} ${x + w * 0.35} ${-h}Q${x + w * 0.7} ${-h * 0.5} ${x + w} 0Q${x} 4 ${x - w} 0z`) + spots('#A5744E', 1.3, [[x - w * 0.4, -h * 0.35], [x + w * 0.3, -h * 0.55], [x + w * 0.1, -h * 0.15]]);
  const grow = (x, w, h, t) => move([[t, 0, 0, 0, 0.5, 0, 0], [t + 0.1, 0, 0, 0, 0.6, 0.1, 1], [t + 0.4, 0, 0, 0, 0.9, 0.7], [t + 0.7, 0, 0, 0, 0.85, 0.6], [t + 1.1, 0, 0, 0, 1.06, 1.1], [t + 1.3, 0, 0, 0, 1, 1]], hill(x, w, h), { pin: [x, 0] });
  const mole = late => sh(COAL, 'M-8 4L-8 -7Q-7 -16 0 -16Q7 -16 8 -7L8 4z') + ov(PINK, 0, -9.6, 3, 2.4) + spots(INK, 0.7, [[-1, -9.6], [1, -9.6]]) + ln(MUTED, 1, 'M-4 -8L-9 -9M-4 -7L-9 -6M4 -8L9 -9M4 -7L9 -6') + ln(PAPER, 1.4, 'M-4.6 -12.4L-3 -12.4M3 -12.4L4.6 -12.4') + [-1, 1].map(s => sway(14, 0, 500, sh(PINK, `M${s * 6} -1Q${s * 7} -7 ${s * 12} -8L${s * 11.4} -5L${s * 14} -4.6L${s * 11.6} -2.4L${s * 13} 0Q${s * 9} 2 ${s * 6} -1z`), [s * 6, 0], late + (s > 0 ? 0.5 : 0))).join('');
  const up = (x, y, t0, t1, late, k = 1) => { const id = `${ID}-c${n++}`; return `<clipPath id="${id}"><path d="M${x - 16} -40H${x + 16}V${y}H${x - 16}z"/></clipPath><g clip-path="url(#${id})">` + at(x, y, big(k, move([[t0, 0, 24, 0], [t0 + 0.5, 0, 3], [t0 + 1.2, 0, 4], [t0 + 1.5, 0, 0], [t0 + 1.9, 0, 0, -9], [t0 + 2.4, 0, 0, 9], [t0 + 2.9, 0, 0, 0], [t1 - 0.4, 0, 0, 0], [t1, 0, 24, 0]], mole(late)))) + '</g>'; };
  const dirt = (x, t) => [-1, -0.3, 0.5, 1].map((u, i) => puff(x + u * 2, -7, 1.7, t + i * 0.1, u * 9, -7 + i % 2 * 3, 0.7, EARTH)).join('');
  return life(shade(20) + grow(-12, 10, 8, 0.4) + up(-12, -7, 1.8, 6.2, 0) + grow(12, 10, 7, 6.6) + up(12, -6, 8.2, 11.4, 0.3) + grow(0, 11, 10, 11.8) + up(0, -9, 13.4, 20, 0.6, 1.1) + dirt(-12, 0.8) + dirt(-12, 1.8) + dirt(12, 7) + dirt(12, 8.2) + dirt(0, 12.2) + dirt(0, 13.4) + bang(-2, -26, 14.6, 0.8));
}, 16);
add('la-badger', 'Badger', 'Badgers are conscientious about housework: they clear out old bedding and carry in fresh.', 'conscientious', 'https://en.wikipedia.org/wiki/European_badger', 21000, [-24, -24, 24, 4], [0.9, -0.6], () => {
  const SP = [[0.6, 4.6], [14.2, 18.6]], FURS = '#8D93AE', HAY = '#E3BC55';
  const legs = [[-11, 1], [-6, -1], [3, -1], [8, 1]].map(([x, s]) => leg(SP, COAL, 3, x, -6, s, 24)).join('');
  const body = sh(FURS, 'M-16 -8Q-16 -19 -3 -19Q9 -19 11 -11Q10 -4 3 -4L-11 -4Q-16 -4 -16 -8z') + tint(COAL, 'M-15 -5Q-3 -7 10 -7Q8 -4 3 -4L-11 -4z') + ln(STONE, 1.4, 'M-9 -14L-11 -11M-3 -15L-5 -12M3 -14L1 -11') + sh(PAPER, 'M-15 -14Q-21 -14 -21 -9Q-17 -8 -15 -9z');
  const head = sh(PAPER, 'M4 -16Q9 -21 14 -17Q22 -12 22 -7Q18 -4 11 -5Q4 -7 4 -16z') + tint(COAL, 'M7 -17Q13 -18 19 -9Q12 -10 7 -13z') + ov(COAL, 6, -17.6, 2.4) + spot(PAPER, 6, -18, 1) + spot(INK, 21.6, -7.6, 2.1) + spot(PAPER, 14.6, -12.4, 1.2);
  const hay = ov(HAY, 0, 0, 9, 6) + ln(INK, 1.1, 'M-7 -2L-11 -6M-3 -4L-5 -9M3 -4L6 -9M7 -2L11 -5M-6 3L-11 4M6 3L11 4M-5 0L5 -2M-4 3L4 1');
  const nod = move([[4.8, 0, 0, 0], ...rep(5, 0.7, 5, [[0, 0, 0, 10], [0.35, 0, -2, -12]]), [8.6, 0, 0, 0], [9, 0, 0, 14], [10, 0, 0, -10], [13.8, 0, 0, -8], [14.2, 0, 0, 0]], head, { pin: [5, -11] });
  // the bundle: carried out, shaken well, laid down and patted flat, picked up again
  const bundle = move([[0.6, 13, -5], [4.6, 16, -5], ...rep(5, 0.7, 5, [[0, 16, -4, 12], [0.35, 16, -9, -14]]), [8.6, 16, -5, 0], [9, 14, -4, 0], [10.2, 14, -4, 0, 1.1, 0.8], ...rep(10.4, 0.5, 6, [[0, 14, -3, 0, 1.15, 0.6], [0.25, 14, -4, 0, 1.05, 0.9]]), [13.8, 14, -4, 0, 1, 1], [14.2, 14, -5], [18.6, 11, -5]], big(0.8, hay));
  const pat = move([[10, 0, 0, 0, 1, 1, 0], [10.1, 0, 0, 0, 1, 1, 1], ...rep(10.4, 0.5, 6, [[0, 0, 0, 14], [0.25, 0, 0, -30]]), [13.6, 0, 0, 0, 1, 1, 1], [13.7, 0, 0, 0, 1, 1, 0]], rope(COAL, 3, 'M4 -9L12 -9'), { pin: [4, -9] });
  return life(shade(18) + move([[0.6, -3], [4.6, 0], [14.2, 0], [18.6, -3]], sway(1, 0.5, 900, legs + body + nod, [0, 0]) + pat + bundle) + rep(5.3, 0.7, 5, [[0]]).map(([t], i) => puff(16, -12, 1.6, t, 4 - i * 2, -8, 0.8, HAY) + puff(14, -12, 1.3, t + 0.1, -5 + i, -7, 0.8, CREAM)).join(''));
}, 6);
add('la-skunk', 'Spotted skunk', 'The spotted skunk gives fair warning of its acrid spray: first it does a handstand.', 'acrid', 'https://en.wikipedia.org/wiki/Eastern_spotted_skunk', 20000, [-24, -38, 24, 4], [0.8, -1], () => {
  const SP = [[0.6, 3], [15.6, 18.6]];
  const tail = late => sway(9, 0, 900, sh(COAL, 'M-10 -8Q-24 -10 -21 -25Q-18 -32 -12 -26Q-10 -18 -6 -11z') + sh(PAPER, 'M-21.4 -22Q-20 -31 -14 -28Q-10 -24 -11 -18Q-16 -16 -18 -22Q-20 -19 -21.4 -22z'), [-8, -9], late);
  const stripes = tint(PAPER, 'M-8 -13Q-2 -16 3 -14L2 -12Q-3 -13 -8 -11zM-7 -8L-3 -10L-2 -8L-6 -6zM1 -10L4 -11L4 -8L1 -7.6z');
  const head = sh(COAL, 'M4 -13Q8 -20 14 -16Q20 -12 20 -8Q15 -5 8 -6z') + ov(COAL, 7, -16, 2.4) + spot(PAPER, 12.4, -14.4, 1.8) + spot(PINK, 19.6, -8.8, 1.8) + blink(2300, eye(14.6, -10.6, 1.5) + ln(PAPER, 0.8, 'M13 -11Q14.6 -13 16.4 -11'), [14.6, -10.6]);
  const body = sh(COAL, 'M-12 -7Q-12 -16 -2 -16Q8 -16 9 -9Q8 -3 2 -3L-7 -3Q-12 -3 -12 -7z') + stripes;
  const legs = [[-8, 1], [-4, -1], [2, -1], [6, 1]].map(([x, s]) => leg(SP, COAL, 2.6, x, -5, s, 24, 1)).join('');
  const walk = tail(0) + legs + body + head;
  // up on its front paws: tail spread wide like a plume, back feet waving
  const plume = sway(6, 0, 600, sh(COAL, 'M-3 -26Q-16 -30 -13 -41Q-7 -45 -1 -40Q6 -46 11 -40Q12 -30 4 -26z') + sh(PAPER, 'M-13 -39Q-9 -44 -2 -40Q6 -46 11 -39Q8 -36 5 -38Q2 -34 -1 -37Q-6 -34 -8 -37Q-11 -35 -13 -39z'), [0, -26]);
  const kick = s => sway(16, 0, 460, rope(COAL, 2.6, `M${s * 4} -23L${s * 9} -28L${s * 8} -32`), [s * 4, -23], s > 0 ? 0.5 : 0);
  const stand = plume + kick(-1) + kick(1) + rope(COAL, 2.6, 'M-4 -9L-6 -2') + rope(COAL, 2.6, 'M4 -9L6 -2') + sh(COAL, 'M-6 -10Q-8 -26 0 -27Q8 -26 6 -10Q0 -6 -6 -10z') + tint(PAPER, 'M-4.6 -22L-2.4 -24L-2.4 -15L-4.6 -13zM4.6 -22L2.4 -24L2.4 -15L4.6 -13zM-1 -21L1 -21L1 -17L-1 -17z') + ov(COAL, 0, -8, 6.4, 5.6) + ov(COAL, -5.4, -4.6, 2) + ov(COAL, 5.4, -4.6, 2) + spot(PAPER, 0, -5.4, 1.6) + spot(PINK, 0, -11.4, 1.6) + eye(-3, -8.6, 1.3) + eye(3, -8.6, 1.3);
  const totter = move([[6, 0, 0, 6], ...rep(6.4, 1.4, 3, [[0, 0, 0, -7], [0.7, 0, 0, 7]]), [10.4, 0, 0, 0]], stand, { pin: [0, 0] });
  const fly = move([[3, 24, -34, 0, 1, 1, 0], [3.4, 20, -30, 0, 1, 1, 1], [4.4, 14, -24], [5, 17, -28], [5.6, 14, -25], [6.4, 19, -33], [7.4, 14, -36], [8.6, 19, -27], [9.6, 16, -34], [10.6, 22, -38, 0, 1, 1, 1], [11, 24, -42, 0, 1, 1, 0]], flap(1, 0.3, 120, ov(ICE, -1.6, -2, 2.4, 1.5, 30) + ov(ICE, 1.8, -2, 2.4, 1.5, -30)) + spot(INK, 0, 0, 1.8));
  const act = poses([[0, move([[3.4, 0, 0, 0], [4.2, 0, 0, -4], [5, 0, 0, 2], [5.5, 0, 0, 16], [5.8, 2, -4, 60]], walk, { pin: [4, 0] })], [5.8, totter], [10.6, move([[10.6, 0, -6, 34], [11, 0, 0, 0], ...rep(11.6, 0.5, 3, [[0, 0, 0, 0], [0.12, 0, -2, 0], [0.24, 0, 0, 0]]), [15.6, 0]], walk, { pin: [4, 0] })]]);
  return life(shade(15) + move([[0.6, -3], [3, 0], [15.6, 0], [18.6, 3]], act)) + fly + dust(4, 11, 9);
}, 8);
add('la-armadillo', 'Nine-banded armadillo', 'Frighten a nine-banded armadillo and it goes ballistic: it can jump a metre straight up.', 'ballistic', 'https://en.wikipedia.org/wiki/Nine-banded_armadillo', 19000, [-24, -44, 24, 3], [0.75, 0.2], () => {
  const PLATE = '#B9A58C', SP = [[0.6, 3.4], [6, 7], [14.6, 18]];
  const legs = air => [[-8, 1], [-4, -1], [5, -1], [9, 1]].map(([x, s]) => air ? rope(PINK, 2.2, `M${x} -5L${x + s * 4 * (x < 0 ? -1 : 1)} ${s > 0 ? 0 : 1}`) : leg(SP, PINK, 2.2, x, -5, s, 26, 1)).join('');
  const shell = sh(PLATE, 'M-14 -4Q-15 -18 -1 -19Q11 -18 12 -5Q0 -2 -14 -4z') + ln(INK, 1.3, 'M-7 -3.6Q-9 -12 -5 -18M-3 -3.4Q-4 -12 -1 -18.6M1 -3.4Q1 -12 3 -18M5 -3.6Q6 -11 6 -16') + spots('#8F7C66', 0.9, [[-11, -7], [-10.4, -11], [-9, -14], [9, -8], [8.6, -12], [10, -6]]);
  const tail = stiff => sway(stiff ? 2 : 7, 0, 700, rope(PLATE, 2.4, stiff ? 'M-13 -6L-22 -12' : 'M-13 -5Q-19 -5 -22 -1'), [-13, -5]);
  const head = move([[3.4, 0, 0, 0], ...rep(3.6, 0.6, 4, [[0, 0, 1, 14], [0.3, 0, 0, 4]]), [6, 0, 0, 0], [7, 0, 0, 0], ...rep(7.1, 0.5, 2, [[0, 0, 1, 14], [0.25, 0, 0, 4]]), [8.2, 0, 0, 0]], sh(PINK, 'M9 -19L8 -13L12 -14zM13 -18L12 -13L15 -13z') + sh(PLATE, 'M8 -13Q14 -16 18 -9L22 -4Q20 -2 17 -3Q11 -3 8 -6z') + ln(INK, 1.1, 'M10 -11Q13 -12 15 -10') + spot(INK, 21.4, -3.8, 1.5) + blink(2100, eye(14.6, -7.8, 1.5), [14.6, -7.8]), { pin: [9, -8] });
  const frog = `<g stroke-width="1.3">` + ln(INK, 1.8, 'M3 -2L5.6 -0.4') + sh(YELLOW, 'M-5 -1Q-4 -6 1 -7Q6.6 -7 6.6 -3.6Q5 -1 -1 -0.6z') + sh(YELLOW, 'M-1 -1Q-2 -6 -7 -5.4Q-7 -2 -3.6 -0.6zM-6 -0.8L-9.4 -0.8') + ov(YELLOW, 1.4, -7.4, 2, 2) + ov(YELLOW, 5.4, -7.2, 1.9, 1.9) + spots(INK, 1, [[1.8, -7.6], [5.8, -7.4]]) + '</g>';
  // a small frog lands beside it, and up it goes
  const visitor = move([[7.6, 18, -26, 0, 1, 1, 0], [7.7, 18, -24, 0, 1, 1, 1, 'ease-in'], [8.2, 20, 0, 0, 1, 0.7], [8.4, 20, 0, 0, 1, 1], [9.6, 20, 0, 0, 1, 1], [9.7, 20, 0, 0, 1, 1.25], [11, 20, 0, 0, 1, 1], [12.4, 20, 0, 0, 1, 0.8], [12.6, 21, -9, 0, 1, 1, 1], [12.9, 22, 0, 0, 1, 1, 1], [13.6, 22, 0, 0, 1, 1, 0]], frog);
  const walk = tail(0) + legs(0) + shell + head, flung = tail(1) + legs(1) + shell + head;
  return life(move([[8.3, 0, 0, 0, 1, 1], [8.7, 0, 0, 0, 0.6, 1], [9.1, 0, 0, 0, 1, 1]], shade(15)) + move([[0.6, -4, 0], [3.4, -1, 0], [6, -1, 0], [7, 0, 0], [8.2, 0, 0, 0, 1, 1], [8.3, 0, 0, 0, 1.05, 0.7, 1, 'ease-out'], [8.7, -1, -16, -8, 0.95, 1.1, 1, 'ease-in'], [9.1, -2, 0, 0, 1.08, 0.75], [9.3, -2, 0, 0, 1, 1], [9.5, -2, -3], [9.65, -2, 0], [14.6, -2, 0], [18, -5, 0]], poses([[0, walk], [8.34, flung], [9.08, walk]])) + visitor) + bang(3, -43, 8.36, 0.7) + dust(0, 9.1, 13);
}, 8.7);
add('la-pangolin', 'Pangolin', 'The pangolin is an aberration among mammals: no other is covered in scales.', 'aberration', 'https://www.worldwildlife.org/stories/what-is-a-pangolin', 22000, [-24, -33, 24, 3], [0.83, -1], () => {
  const SC = '#B07A45', SP = [[0.8, 4.4], [12.4, 16.4]], DUN = '#E0B78C';
  const row = (y, x0, x1, k, late) => Array.from({ length: k }, (_, i) => { const x = x0 + (x1 - x0) * i / (k - 1); return `M${n1(x - 3)} ${y}Q${n1(x - 3)} ${y + 5} ${n1(x)} ${y + 6}Q${n1(x + 3)} ${y + 5} ${n1(x + 3)} ${y}`; }).join('');
  const tail = move([[4.4, 0, 0, 0], [5.2, 0, 0, 6], [12, 0, 0, 6], [12.4, 0, 0, 0]], sway(3, 0, 1400, sh(SC, 'M-4 -16Q-13 -14 -21 -2Q-22 1 -18 0Q-8 0 1 -6z') + ln(INK, 1.2, 'M-8 -13Q-10 -9 -7 -4M-12 -10Q-13 -6 -11 -2M-16 -6Q-17 -3 -15 -1'), [0, -8]), { pin: [0, -8] });
  const legs = [[-1, 1], [4, -1]].map(([x, s]) => leg(SP, DUN, 3.2, x, -6, s, 22, 2)).join('');
  // walks on its back legs, front paws held together as if it had something to ask
  const paws = move([[0, 0, 0, 0], ...rep(1, 0.7, 5, [[0, 0, 0, -8], [0.35, 0, 0, 8]]), [4.6, 0, 0, 0], [13, 0, 0, 0], ...rep(13.2, 0.7, 4, [[0, 0, 0, -8], [0.35, 0, 0, 8]]), [16.4, 0, 0, 0]], rope(DUN, 2.4, 'M6 -20L13 -17') + ln(INK, 1.2, 'M14 -18L17 -17M14 -16.6L16.6 -14.6'), { pin: [6, -20] });
  const head = move([[4.6, 0, 0, 0], [5.2, 0, 0, 24], [7, 0, 0, 30], [7.6, 0, 0, -8], [9, 0, 0, -8], [9.4, 0, 0, 26], [11.6, 0, 0, 26], [12.2, 0, 0, 0], [17, 0, 0, -10], [19, 0, 0, 4], [20, 0, 0, 0]], sh(SC, 'M0 -26Q0 -36 8 -35Q14 -33 14 -28Q8 -22 2 -22z') + sh(DUN, 'M9 -32Q16 -32 21 -25Q15 -24 9 -25z') + ln(INK, 1.1, 'M3 -31Q6 -30 6 -26M7 -33Q9 -32 9 -29') + spot(INK, 20.6, -25.4, 1.4) + blink(2500, eye(12.4, -28.4, 1.6), [12.4, -28.4]), { pin: [4, -25] });
  const lick = move([[9.5, 0, 0, 0, 0.1, 1, 0], [9.6, 0, 0, 0, 0.3, 1, 1], ...rep(9.7, 0.4, 5, [[0, 0, 0, 0, 1, 1], [0.2, 0, 0, 0, 0.3, 1]]), [11.7, 0, 0, 0, 0.1, 1, 1], [11.75, 0, 0, 0, 0.1, 1, 0]], ln(INK, 2.8, 'M17 -15L21 -4') + ln(PINK, 1.2, 'M17 -15L21 -4'), { pin: [17, -15] });
  const body = sh(SC, 'M-5 -8Q-8 -24 1 -28Q9 -27 9 -16Q10 -7 5 -4Q-2 -3 -5 -8z') + tint(DUN, 'M7 -24Q9.4 -15 7 -7Q5 -5 3.4 -5Q6 -14 4 -24z') + ln(INK, 1.2, row(-24, -2, 3, 2) + row(-18.5, -4, 3, 3) + row(-13, -4, 3, 3));
  const ants = [0, 1, 2, 3, 4].map(i => move([[5 + i * 0.4, 21 - i * 1.4, 0, 0, 1, 1, 0], [5.4 + i * 0.4, 20 - i * 1.4, 0, 0, 1, 1, 1], [9.8 + i * 0.4, 17 + i, 0, 0, 1, 1, 1], [9.9 + i * 0.4, 17 + i, -3, 0, 1, 1, 0]], spots(INK, 1.2, [[-1.6, -1], [0.4, -1.4], [2.2, -1]]))).join('');
  return life(shade(15) + ants + move([[0.8, -4], [4.4, 0], [12.4, 0], [16.4, -3]], move([[0, 0, 0, 0], ...rep(0.8, 0.4, 9, [[0, 0, 0, -1.5], [0.2, 0, -1, 1.5]]), [4.6, 0, 0, 0], [5.2, 0, 0, 14], [11.8, 0, 0, 14], [12.4, 0, 0, 0], ...rep(12.5, 0.4, 9, [[0, 0, 0, -1.5], [0.2, 0, -1, 1.5]]), [16.4, 0, 0, 0]], tail + legs + body + head + lick + paws, { pin: [0, 0] })));
}, 3);
add('la-flamingo', 'Flamingo', 'Some of a flamingo’s pink is cosmetic: in the breeding season it spreads coloured oil on its feathers.', 'cosmetic', 'https://en.wikipedia.org/wiki/Greater_flamingo', 21000, [-19, -44, 19, 3], [0.87, -2], () => {
  const ROSE = '#F58CA0', HOT = '#E8566F';
  const down = ln(INK, 4.6, 'M1 -20L1 0M1 0L6 0') + ln(ROSE, 1.8, 'M1 -20L1 0M1 0L6 0') + spot(HOT, 1, -10, 1.8);
  const fold = move([[3, 0, 0, 0], [3.6, 0, 0, -8], [4.4, 0, 0, 0], [15, 0, 0, 0], [15.6, 0, 0, 30], [16.4, 0, 0, 30], [17, 0, 0, 0]], ln(INK, 4.6, 'M-3 -20L-9 -13L0 -12') + ln(ROSE, 1.8, 'M-3 -20L-9 -13L0 -12'), { pin: [-3, -20] });
  const body = sh(ROSE, 'M-16 -22Q-13 -31 -2 -30Q8 -30 9 -24Q7 -17 -3 -17Q-11 -17 -16 -22z');
  const wing = move([[8.8, 0, 0, 0], [9.2, 0, -1, 8], [12, 0, -1, 8], [12.4, 0, 0, 0], ...rep(16, 0.3, 4, [[0, 0, -2, 30], [0.15, 0, 0, 0]])], sh(HOT, 'M-16 -22Q-9 -29 1 -27Q3 -21 -5 -19Q-11 -19 -16 -22z') + ln(INK, 1.1, 'M-11 -22Q-6 -22 -2 -24'), { pin: [1, -25] });
  const beak = 'M1 -3Q7 -3 7 2Q6 6 3 6Q4 2 0 2z';
  const headArt = ov(ROSE, 0, 0, 4.6, 4.2) + sh(CREAM, beak) + tint(INK, 'M6.6 1Q6.4 6 3 6Q4.2 3 3.4 1.6z') + blink(2600, eye(0.6, -1, 1.3), [0.6, -1]);
  const neck = d => ln(INK, 7, d) + ln(ROSE, 3.6, d);
  const tall = neck('M5 -25Q17 -28 9 -34Q3 -40 10 -43') + at(12, -42, headArt), preen = neck('M5 -25Q16 -30 9 -37Q2 -41 -3 -35') + at(-5, -33, headArt, ' scale(-1 1) rotate(28)');
  const rub = move([[9, 0, 0, 0], ...rep(9.1, 0.5, 5, [[0, 0, 0, 5], [0.25, -2, 2, -7]]), [11.8, 0, 0, 0]], preen, { pin: [7, -32] });
  const asleep = neck('M5 -25Q13 -30 8 -34Q2 -36 -3 -29') + at(-5, -27, ov(ROSE, 0, 0, 4.6, 4.2) + ln(INK, 1.4, 'M-2 -1Q0 1 2 -1'));
  const shine = [[-12, -30, 11.9], [-4, -33, 12.2], [2, -28, 12.5]].map(([x, y, t]) => at(x, y, move([[t, 0, 0, 0, 0, 0, 0], [t + 0.2, 0, 0, 0, 1.2, 1.2, 1], [t + 0.7, 0, 0, 45, 0, 0, 0]], sh(PAPER, 'M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1z').replace('/>', ' stroke-width="1"/>')))).join('');
  return life(shade(12) + sway(1.2, 0, 2600, down + fold + body + poses([[0, move([[5, 0, 0, 0], [5.6, 0, 0, -6], [6.6, 0, 0, 6], [7.4, 0, 0, 0]], tall, { pin: [5, -25] })], [8.8, rub], [11.9, tall], [13, tall], [17.4, asleep]]) + wing + shine, [1, 0])) + zed(-6, -34, 18);
}, 9.7);
add('la-penguins', 'Adélie penguins', 'Some Adélie penguins have the chutzpah to steal stones for their nest from the one next door.', 'chutzpah', 'https://antarcticsun.usap.gov/science/4684', 22000, [-24, -39, 24, 4], [0.77, -2.1], () => {
  const wing = (s, ms, late) => sway(ms ? 24 : 2, 0, ms || 1500, sh(COAL, `M${s * 6} -17Q${s * 12} -12 ${s * 11} -5Q${s * 7} -7 ${s * 6} -11z`), [s * 6, -16], late);
  const bird = (o = {}) => sh(ORANGE, 'M-6 0L-5 -3L-1 -3L-1 0zM1 0L1 -3L5 -3L6 0z') + sh(COAL, 'M-7 -3Q-9 -15 -6 -21Q-6 -29 0 -29Q6 -29 6 -21Q9 -15 7 -3Q0 0 -7 -3z') + tint(PAPER, 'M-5 -4Q-6.6 -14 -3 -19Q0 -17 3 -19Q6.6 -14 5 -4Q0 -2 -5 -4z') + wing(-1, o.flap, 0) + wing(1, o.flap, 0.5) + ov(PAPER, 1.6, -23.6, 2.6) + spot(INK, o.look || 2, -23.6, 1.2) + sh(CORAL, 'M4 -24L10 -21.6L4 -20.4z') + (o.more || '');
  const pebble = (x, y, r = 2.9) => ov(GREY, x, y, r, n1(r * 0.8)).replace('/>', ' stroke-width="1.5"/>') + spot(PAPER, x - 0.7, y - 0.7, 0.6);
  const nest = [[-18, -1], [-14, 0], [-9, 0], [-4, 0], [-16, -3.4], [-11, -3.6], [-6, -3.4]].map(p => pebble(...p)).join('');
  const heap = [[13, 0], [18, 0]].map(p => pebble(...p)).join('');
  // the owner dozes on its heap; the other waddles over, takes one, and is back home whistling before it is missed
  const owner = at(-11, -4, poses([[0, bird({ look: 1.4 })], [5, bird({ look: 1.4, more: spot(PAPER, 1.6, -23.6, 2) + ln(INK, 1.3, 'M-0.6 -23.6L3.6 -23.6') })], [12.6, bird({ look: 2.6, flap: 260 })], [17.6, bird({ look: 1.4 })]]));
  const wad = (a, b, x0, x1, s) => { const k = Math.round((b - a) / 0.5) * 2; return Array.from({ length: k + 1 }, (_, i) => [a + (b - a) * i / k, x0 + (x1 - x0) * i / k, i % 2 ? -1 : 0, i === k ? 0 : i % 2 ? 8 : -8, s, 1]); };
  const pinch = cut(7.4, 11.9, pebble(11, -20.4)), thief = move([[0, 14, 0, 0, -1, 1], [2, 14], ...wad(4.6, 6.6, 14, 4, -1), [7, 4, 0, -26], [7.5, 4, 0, -30], [8, 4, 0, 0], [8.3, 4, 0, 0, -1, 1], [8.36, 4, 0, 0, 1, 1], ...wad(8.4, 10.6, 4, 14, 1), [11.4, 13, 0, 12], [11.9, 13, 0, 14], [12.4, 14, 0, 0, 1, 1], [12.46, 14, 0, 0, -1, 1], [14, 14, 0, 0], ...rep(14.2, 1, 4, [[0, 14, 0, -5], [0.5, 14, 0, 5]]), [19, 14, 0, 0]], bird({ look: 2.4 }) + pinch);
  return life(shade(11, -12) + move([[4.6, 0], [6.6, -8], [8.4, -8], [10.6, 0]], shade(8, 14)) + nest + owner + heap + cut(12, 22, pebble(15.6, -3)) + thief) + bang(-12, -36, 12.7, 0.9) + note(12, -30, 14.4, -5, -8) + note(18, -30, 16, 4, -8);
}, 7.9);
add('la-kangaroo', 'Kangaroo and joey', 'A joey has a cushy start in life: nearly eight months of rides in its mother’s pouch.', 'cushy', 'https://en.wikipedia.org/wiki/Red_kangaroo', 21000, [-20, -44, 20, 3], [0.75, -0.4], () => {
  const ROO = '#C6794A';
  const tail = sway(3, 0, 1600, sh(ROO, 'M-6 -12Q-13 -8 -21 -3Q-23 0 -19 0Q-9 0 -2 -6z'), [-4, -8]);
  const legs = sh(ROO, 'M-8 -6Q-9 -17 0 -16Q6 -13 3 -6L2 -4L11 -3.4Q13 0 9 0L-3 0Q-7 -1 -8 -6z');
  const torso = sh(ROO, 'M-7 -12Q-7 -23 2 -31L9 -30Q13 -20 9 -11Q3 -6 -4 -7z') + tint(CREAM, 'M8.6 -28Q12 -20 8.4 -12Q6 -9 4 -9Q8 -19 5 -27z');
  const head = move([[4, 0, 0, 0], [4.6, 0, 1, 26], [7, 0, 1, 26], [7.6, 0, 0, 0], [15.4, 0, 0, 0], [15.8, 0, 1, 26], [17.4, 0, 1, 22], [18, 0, 0, 0]], move([[0], [30, 0, 0, 0], [36, 0, 0, -14], [42, 0, 0, 0], [100]], sh(ROO, 'M3 -35Q-3 -42 0 -45Q6 -44 7 -36zM7 -36Q5 -45 9 -46Q12 -42 11 -35z') + tint(PINK, 'M8.6 -37Q8 -43 9.2 -44Q10.6 -41 10 -36.6z'), { ms: 2300, pin: [6, -35] }) + sh(ROO, 'M2 -30Q1 -38 9 -37Q14 -36 20 -29.6Q19 -26 13 -26.6Q9 -25 7 -26z') + spot(INK, 19.2, -29.6, 1.9) + blink(2600, eye(11, -32.6, 1.7), [11, -32.6]) + ln(INK, 1.1, 'M14 -28L17 -28'), { pin: [5, -28] });
  const joey = sh('#E3A573', 'M-3 -5Q-9 -10 -8.4 -12.6Q-4 -13 -0.6 -7zM3 -5Q9 -10 8.4 -12.6Q4 -13 0.6 -7z').replace('/>', ' stroke-width="1.4"/>') + tint(PINK, 'M-4 -7Q-7 -10 -7 -11.6Q-4.6 -11 -3 -8zM4 -7Q7 -10 7 -11.6Q4.6 -11 3 -8z') + ov('#E3A573', 0, -4, 4.6, 4.2).replace('/>', ' stroke-width="1.4"/>') + spots(INK, 1, [[-1.6, -4.6], [2, -4.6]]) + spot(INK, 0.4, -2.4, 1.2, 0.9);
  const popped = move([[2, 0, 16, 0, 1, 1, 0], [2.15, 0, 12, 0, 1, 1, 1], [2.6, 0, -1], [3, 0, 0], [7.4, 0, 0, 0], [8, 0, 0, 14], [9, 0, 0, -8], [9.7, 0, 0], [9.95, 0, 12, 0, 1, 1, 1], [10.05, 0, 16, 0, 1, 1, 0], [15, 0, 16, 0, 1, 1, 0], [15.1, 0, 12, 0, 1, 1, 1], [15.4, 0, 0], [15.8, 0, 0, 12], [17.6, 0, 0, 0], [18.4, 0, 0], [18.9, 0, 12, 0, 1, 1, 1], [19, 0, 16, 0, 1, 1, 0]], joey);
  const pid = `${ID}-c${n++}`;
  const pouch = `<clipPath id="${pid}"><path d="M-6 -50H24V-20L14 -15V-11Q14 -6 7 -7Q1 -8 -6 -12z"/></clipPath><g clip-path="url(#${pid})">${at(9, -14, big(1.2, popped))}</g>` + sh(ROO, 'M0 -14Q7 -9 13 -15Q14 -8 8 -5Q1 -6 0 -14z');
  const arm = move([[4.4, 0, 0, 0], [5, 0, 0, 26], [5.6, 0, 0, 12], [6.2, 0, 0, 26], [7.2, 0, 0, 0], ...rep(10, 0.5, 8, [[0, 0, 0, 0], [0.2, 0, 0, 12]]), [14.4, 0, 0, 0]], rope(ROO, 2.4, 'M7 -27L13 -24L17 -26'), { pin: [6, -25] });
  const hop = (t, x0, x1) => [[t, x0, 0, 0, 1.04, 0.86, 1, 'ease-out'], [t + 0.35, (x0 + x1) / 2, -8, 5, 0.98, 1.05, 1, 'ease-in'], [t + 0.68, x1, 0, 0, 1.04, 0.86], [t + 0.9, x1, 0, 0, 1, 1]];
  const J = [[10.4, -2, 1], [11.6, 1, 4], [12.8, 4, 0], [13.8, 0, -2]];
  return life(shade(15) + move([[0, -2, 0], [10.3, -2, 0, 0, 1, 1], ...J.flatMap(j => hop(...j))], tail + torso + arm + head + pouch + legs)) + J.map(([t, , x]) => dust(x, t + 0.68, 10)).join('');
}, 8.4);
add('la-sloth', 'Sloth on the ground', 'About once a week a sloth makes one compulsory trip down to the ground: it needs the loo.', 'compulsory', 'https://en.wikipedia.org/wiki/Three-toed_sloth', 24000, [-24, -26, 24, 4], [0.85, -2.5], () => {
  const HAIR = '#A89070', MOSS = '#9DB36A';
  const claws = (x, y, s = 1) => ln(INK, 3.4, `M${x} ${y}l${s * 5} 1M${x} ${y + 1.6}l${s * 4.4} 1.6`) + ln(CREAM, 1.3, `M${x} ${y}l${s * 5} 1M${x} ${y + 1.6}l${s * 4.4} 1.6`);
  const R = [[1, 3], [5, 7], [13.6, 15.6], [17.6, 19.6]];
  // one arm at a time, as if there were all the day for it
  const arm = move([[0, 0, 0, 0], ...R.flatMap(([a, b]) => [[a, 0, 0, 0], [a + 0.8, 1, -3, -26], [b - 0.3, 5, 0, -2], [b + 1.6, 0, 0, 0]])], rope(HAIR, 4.4, 'M5 -9L12 -3L15 -2') + claws(16, -2.6), { pin: [5, -9] });
  const back = move([[0, 0, 0, 0], ...R.flatMap(([a, b]) => [[b, 0, 0, 0], [b + 0.8, 2, -1, -10], [b + 1.6, 0, 0, 0]])], rope(HAIR, 4.4, 'M-10 -7L-15 -2L-11 -1') + claws(-10, -2), { pin: [-10, -7] });
  const arm2 = move([[8.4, 0, 0, 0], [9.6, 0, 0, -74], [11.6, 0, 0, -74], [12.6, 0, 0, 0]], move([[9.6, 0, 0, 0], ...rep(9.8, 0.8, 2, [[0, 0, 0, -14], [0.4, 0, 0, 14]]), [11.6, 0, 0, 0]], rope('#97805F', 4.4, 'M2 -9L8 -2L11 -1') + claws(12, -1.6), { pin: [2, -9] }), { pin: [2, -9] });
  const face = move([[3, 0, 0, 0], [7.4, 0, 0, 0], [8.4, 0, -2, -10], [12, 0, -2, -10], [12.8, 0, 0, 0], [20.4, 0, 0, 0], [21.4, 0, 3, 10]], ov(HAIR, 13, -12, 7.6, 7) + ov(CREAM, 14.6, -11.6, 5.6, 4.8) + ln(FUR, 2.6, 'M10.6 -12.6L13 -13M16.8 -13L19 -12.4') + blink(5200, eye(12.6, -12.8, 1.2) + eye(17.4, -12.8, 1.2), [15, -12.8]) + spot(INK, 15.4, -10.6, 1.6, 1.1) + ln(INK, 1.2, 'M12 -9.4Q15 -6.6 18.4 -9.4'), { pin: [8, -9] });
  const body = sh(HAIR, 'M-16 -4Q-18 -17 -5 -18Q7 -18 10 -8Q7 -2 -3 -2Q-12 -1 -16 -4z') + ln('#7F6A4E', 1.4, 'M-11 -13L-13 -8M-6 -15L-8 -9M0 -15L-1 -10') + ln(MOSS, 2, 'M-9 -16L-10 -13M-3 -17L-4 -14M3 -15L3 -12');
  const moth = move([[8, 22, -22, 0, 1, 1, 0], [8.6, 16, -24, 0, 1, 1, 1], [9.4, 6, -21], [10.4, -2, -25], [11.4, -5, -19], [15, -4, -18.6], [18, -2, -18.6], [18.8, -8, -24], [20, -20, -26, 0, 1, 1, 0]], flap(1, 0.4, 300, sh(CREAM, 'M0 0Q-6 -6 -6 -1Q-5 2 0 0Q6 -6 6 -1Q5 2 0 0z')));
  return life(shade(19) + move([[0, -5], ...R.flatMap(([a, b], i) => [[b, -5 + i * 2.4], [b + 1.6, -2.6 + i * 2.4]])], arm2 + back + body + arm + face + moth));
}, 10.5);
add('la-dormouse', 'Hazel dormouse', 'A dormouse in winter looks comatose: it hibernates in a nest on the ground from October to April.', 'comatose', 'https://en.wikipedia.org/wiki/Hazel_dormouse', 22000, [-24, -32, 24, 4], [0.91, -1.6], () => {
  const GOLD = '#E0A04C', nest = sh(FUR, 'M-19 -6Q-20 2 -8 2L8 2Q20 2 19 -6Q10 -2 0 -2Q-10 -2 -19 -6z') + ln(TAN, 1.6, 'M-15 -1Q-8 1 0 0M2 1Q9 1 15 -2M-6 -0.6L-11 -3M7 -1L12 -4');
  const leaf = (x, y, a, col) => at(x, y, sh(col, 'M-7 0Q-3 -6 7 -1Q3 5 -7 0z') + ln(INK, 1, 'M-6 0L4 -0.8'), ` rotate(${a})`);
  const back = sh(BARK, 'M-19 -6Q-14 -12 0 -12Q14 -12 19 -6Q10 -1 0 -1Q-10 -1 -19 -6z');
  // breathes slowly, curled round its own tail; the nut it was hugging rolls out, and it feels about for it without waking
  const curl = move([[0, 0, 0, 0, 1, 1], [45, 0, 0, 0, 1.05, 1.09], [100, 0, 0, 0, 1, 1]], sh(GOLD, 'M-13 -7Q-14 -21 0 -21Q14 -21 13 -7Q8 -2 0 -2Q-8 -2 -13 -7z') + ln(INK, 1.2, 'M-8 -15Q-5 -18 -1 -18') + ov(GOLD, -1, -16, 3.6, 4) + spot(PINK, -1, -15.6, 1.8, 2.2), { ms: 3400, pin: [0, -4] });
  const head = move([[0, 0, 0, 0], [13.4, 0, 0, 0], [14, 0, -5, -8], [14.8, 0, -5, -8], [15.6, 0, -4, 6], [17, 0, -4, 6], [18, 0, 0, 0]], sh(GOLD, 'M-1 -10Q2 -17 9 -15Q17 -12 16 -6Q12 -2 5 -3Q-1 -5 -1 -10z') + ov(GOLD, 3, -15, 3.4, 3.6) + spot(PINK, 3.2, -14.6, 1.8) + spot('#C2566A', 16.2, -7, 1.6) + ln(INK, 1, 'M12 -6L18 -3M12 -5.4L16 -1.4') + poses([[0, ln(INK, 1.8, 'M8 -9.6Q10 -7.8 12 -9.6')], [14, eye(10, -9.6, 2)], [14.7, ln(INK, 1.8, 'M8 -9.6L12 -9.6')], [15.1, eye(10, -9.6, 2)], [17.2, ln(INK, 1.8, 'M8 -9.6Q10 -7.8 12 -9.6')]]), { pin: [3, -8] });
  const tail = sway(4, 0, 3400, ln(INK, 7.4, 'M-11 -4Q-4 1 8 -2') + ln(GOLD, 4.4, 'M-11 -4Q-4 1 8 -2') + ln(FUR, 1, 'M-8 -3L-7 -1M-3 -1.6L-2 0M2 -1.4L3 0.4'), [-11, -4]);
  const nut = move([[5.6, 9, -7, 0], [6, 13, -9, 60], [6.6, 18, -5, 160, 1, 1, 1, 'ease-in'], [7, 20, -2, 220], [15.6, 20, -2, 220], [16.6, 11, -5, 0], [21, 11, -5, 0]], sh(BARK, 'M-4 -1Q-4 5 0 5Q4 5 4 -1z') + sh(TAN, 'M-4.6 0Q-4 -4 0 -4Q4 -4 4.6 0z'));
  const paw = move([[7.6, 0, 0, -40, 1, 1, 0], [7.8, 0, 0, -20, 1, 1, 1], ...rep(8, 0.9, 3, [[0, 0, 0, 0], [0.3, 0, 0, 16], [0.6, 0, 0, -8]]), [15.2, 0, 0, 0], [15.6, 0, 0, 12], [16.6, 0, 0, -30, 1, 1, 1], [17, 0, 0, -40, 1, 1, 0]], rope(GOLD, 2, 'M9 -5L16 -4'), { pin: [9, -5] });
  return life(shade(19) + back + leaf(-15, -9, -30, ORANGE) + leaf(15, -9, 200, '#C8892B') + curl + nut + paw + head + tail + nest + leaf(-11, 0, 12, ORANGE) + leaf(9, 0, -14, RED)) + [1, 3.4, 9.6, 12, 18.6].map(t => zed(12, -18, t)).join('') + puff(4, -20, 1.4, 13.6, 3, -5);
}, 4.4);
add('la-panda', 'Giant panda', 'A giant panda has the gut of a carnivorous animal, yet about 99% of its diet is bamboo.', 'carnivorous', 'https://en.wikipedia.org/wiki/Giant_panda', 21000, [-24, -42, 24, 3], [0.77, -7.4], () => {
  const cane = (x, y, a, len) => at(x, y, ln(INK, 5, `M0 0L0 ${-len}`) + ln(LEAF, 2.2, `M0 0L0 ${-len}`) + ln(INK, 1.2, `M-1.6 ${-len * 0.4}L1.6 ${-len * 0.4}`) + sh(LIME, `M0 ${-len}Q-8 ${-len - 1} -9 ${-len - 6}Q-2 ${-len - 6} 0 ${-len}zM0 ${-len}Q2 ${-len - 8} 8 ${-len - 8}Q8 ${-len - 2} 0 ${-len}z`), ` rotate(${a})`);
  const seat = ov(PAPER, 0, -11, 14, 12.4) + sh(COAL, 'M-13 -17Q-8 -23 0 -23Q8 -23 13 -17Q12 -12 8 -13Q0 -16 -8 -13Q-12 -12 -13 -17z');
  const foot = (s, late) => sway(6, 0, 900, ov(COAL, s * 10.6, -4, 5.4, 5.8) + spot(PINK, s * 10.8, -3, 2.2) + spots(PINK, 0.9, [[s * 10.6 - 2.8, -6.4], [s * 10.6, -7.4], [s * 10.6 + 2.8, -6.4]]), [s * 8, 0], late);
  const chew = move([[0, 0, 0], [50, 0, 1], [100, 0, 0]], ov(PAPER, 0, -23.4, 5, 3.4) + sh(INK, 'M-2 -25.4L2 -25.4L0 -23.6z') + ln(INK, 1.1, 'M-2.4 -22.4Q0 -21 2.4 -22.4'), { ms: 420 });
  const face = move([[8.4, 0, 0, 0], [9, 0, 0, -9], [10, 0, 0, -9], [10.6, 0, 0, 9], [11.6, 0, 0, 9], [12.2, 0, 0, 0], [16.6, 0, 0, 0], [17, 0, 0, 6]], ov(COAL, -8.6, -35, 4, 4) + ov(COAL, 8.6, -35, 4, 4) + ov(PAPER, 0, -27.4, 11.6, 10) + ov(COAL, -5, -27.6, 3.2, 4, 28).replace('/>', ' stroke="none"/>') + ov(COAL, 5, -27.6, 3.2, 4, -28).replace('/>', ' stroke="none"/>') + blink(2900, spots(PAPER, 1.5, [[-4.6, -28], [4.6, -28]]) + spots(INK, 0.8, [[-4.3, -28], [4.9, -28]]), [0, -28]) + chew, { pin: [0, -20] });
  // eats one cane down, looks for more, finds it on its own head
  const bite = (t, d, k, more) => move([[t, 0, 0, 0, 1, 1, 0], [t + 0.05, 0, 0, 0, 1, 1, 1], ...rep(t + 0.6, 1.5, k, [[0, 0, 0, 0], [0.4, -4, -4, -16], [1, -4, -4, -16], [1.3, 0, 0, 0]]), [d, 0, 0, 0, 1, 1, 1], [d + 0.05, 0, 0, 0, 1, 1, 0]], more, { pin: [10, -12] });
  const arm = rope(COAL, 5, 'M10 -17L14 -12L8 -10');
  const hat = move([[13.2, 0, 0, 0, 1, 1, 1], [13.6, 0, -3, 20, 1, 1, 1], [13.7, 0, -3, 20, 1, 1, 0]], cane(5, -31, 46, 14));
  const search = move([[8.2, 0, 0, 0, 1, 1, 0], [8.3, 0, 0, 0, 1, 1, 1], [12.4, 0, 0, 0], [13.2, 0, 0, -120], [13.7, 0, 0, -120], [14.3, 0, 0, 0, 1, 1, 1], [14.35, 0, 0, 0, 1, 1, 0]], arm, { pin: [10, -17] });
  const left = move([[8.4, 0, 0, 0], ...rep(12, 0.24, 4, [[0, 0, 0, 10], [0.12, 0, 0, 0]]), [13.2, 0]], rope(COAL, 5, 'M-10 -17L-14 -11L-7 -9'), { pin: [-10, -17] });
  const falls = [1.4, 2.9, 4.4, 5.9, 15.2, 16.7, 18.2].map((t, i) => puff(5, -20, 1.5, t + 0.4, i % 2 ? 7 : -6, 12, 0.9, LIME)).join('');
  return life(shade(17) + seat + foot(-1, 0) + foot(1, 0.5) + left + hat + face + bite(0, 8.2, 5, cane(9, -9, -6, 16) + arm) + search + bite(14.3, 21, 4, cane(9, -9, -6, 15) + arm) + falls) + bang(17, -31, 13.3, 0.7);
}, 3);
add('la-meerkats', 'Meerkats', 'While the other meerkats dig for food, an attentive sentry stands up tall to look out for danger.', 'attentive', 'https://en.wikipedia.org/wiki/Meerkat', 21000, [-24, -40, 24, 4], [0.81, -0], () => {
  const SANDY = '#DDB27C';
  const head = (turn = '') => ov(SANDY, 0, 0, 5.4, 5) + sh(COAL, 'M-5 -2Q-7 -5 -4 -5zM5 -2Q7 -5 4 -5z') + sh(CREAM, 'M0 -2Q6 -1 8 2.4Q4 4 0 3.4z') + spot(INK, 7.8, 2, 1.3) + ov(BARK, 2, -0.8, 2.1, 1.9).replace('/>', ' stroke="none"/>') + blink(2400, eye(2.2, -0.8, 1.2), [2, -0.8]) + turn;
  const look = [[1, 0, 0, 0, 1, 1], [2.4, 0, 0, 0, 1, 1], [2.5, 0, 0, 0, -1, 1], [4.4, 0, 0, 0, -1, 1], [4.5, 0, 0, 0, 1, 1], [6.4, 0, 0, 0, 1, 1], [6.5, 0, 0, 0, -1, 1], [7.8, 0, 0, 0, -1, 1], [7.9, 0, 0, 0, 1, 1], [14.6, 0, 0, 0, 1, 1], [14.7, 0, 0, 0, -1, 1], [16.4, 0, 0, 0, -1, 1], [16.5, 0, 0, 0, 1, 1]];
  const tall = ln(INK, 4.4, 'M-3 -3Q-9 -3 -11 -1') + ln(SANDY, 1.8, 'M-3 -3Q-9 -3 -11 -1') + sh(SANDY, 'M-5 0Q-7 -10 -4 -21L4 -21Q7 -10 5 0z') + tint(CREAM, 'M-2.6 -4Q-3 -12 -1.6 -19L2.4 -19Q3.6 -12 3 -4z') + rope(SANDY, 1.8, 'M-4 -17L-1 -11') + rope(SANDY, 1.8, 'M4 -17L2 -11');
  const stone = sh(STONE, 'M-10 2Q-11 -6 -4 -7L5 -7Q11 -5 10 2z') + ln(PAPER, 1.2, 'M-6 -3L-2 -4');
  const guard = at(0, -6, tall + at(0, -25, move(look, head())));
  // the diggers: paws going, dirt flying; at the alarm all shoot upright, then back to work
  const dig = (s, late) => sh(SANDY, 'M-10 0Q-12 -11 -3 -11Q5 -10 7 -4L5 0z') + ln(INK, 4.2, 'M-9 -6Q-14 -8 -13 -13') + ln(SANDY, 1.7, 'M-9 -6Q-14 -8 -13 -13') + move([[0, 0, 0, 0], [50, 0, 1.6, 6], [100, 0, 0, 0]], at(5, -7, head(), ' rotate(26)'), { ms: 340, late }) + sway(24, 0, 240, rope(SANDY, 1.8, 'M3 -4L8 0'), [3, -4], late);
  const digger = (x, s, late) => at(x, 0, poses([[0, dig(s, late)], [8.6 + late * 0.3, move([[8.6, 0, 1, 0, 1, 0.6], [8.9, 0, -2, 0, 1, 1.05], [9.05, 0, 0, 0, 1, 1]], big(0.86, tall + at(0, -25, move([[10, 0, 0, 0, 1, 1], [10.1, 0, 0, 0, -1, 1], [11.4, 0, 0, 0, -1, 1], [11.5, 0, 0, 0, 1, 1]], head()))))], [13 + late * 0.8, dig(s, late)]]), ` scale(${s} 1)`);
  const soil = [1, 2.2, 3.4, 4.6, 5.8, 7, 14.6, 15.8, 17, 18.2, 19.2].map((t, i) => puff(-19, -2, 1.6, t, -4, -7, 0.6, TAN) + puff(19, -2, 1.6, t + 0.5, 4, -7, 0.6, TAN)).join('');
  return life(shade(20) + digger(-14, -1, 0) + digger(14, 1, 0.5) + stone + guard + soil) + bang(12, -34, 8.4, 0.9);
}, 10.2);
add('la-beetle', 'Dung beetle', 'One African dung beetle is an astral navigator: it steers by the glow of the Milky Way.', 'astral', 'https://en.wikipedia.org/wiki/Dung_beetle', 22000, [-24, -36, 24, 4], [0.79, 1], () => {
  const SHELL = '#3C4F9A', ball = ov(FUR, 0, 0, 10, 10) + spots(BARK, 1.8, [[-5, -4], [4, -6], [6, 3], [-3, 5], [0, 0]]) + ln(TAN, 1.8, 'M-7 -6Q-4 -9 0 -9');
  const R = [[1, 5], [8, 9.6], [15, 19.6]], X = [[0, -2], [1, -2], [5, 3], [8, 3], [9.6, 1], [15, 1], [19.6, -3]];
  const legs = [[-4, 0], [0, 0.5], [4, 0]].map(([x, l]) => sway(16, 0, 360, rope(COAL, 1.3, `M${x} -4L${x - 2} 0`), [x, -4], l)).join('');
  // head down, back legs up on the ball
  const bug = legs + sh(SHELL, 'M-9 -5Q-8 -13 1 -13Q9 -11 9 -5Q4 -2 -4 -2Q-8 -2 -9 -5z') + ln(INK, 1.2, 'M-7 -9Q0 -6 8 -8M0 -12L2 -4') + ln('#8FA3E8', 1.8, 'M-4 -10.4Q-1 -11.4 2 -11') + at(-10, -5, ov(SHELL, 0, 0, 4.4, 3.8) + sh(COAL, 'M-4 -1L-8 -2L-5 1L-8 3L-3 2.6z') + eye(-0.4, -1.4, 1.2));
  const kick = s => sway(20, 0, 300, rope(COAL, 1.3, `M7 -7L11 ${-14 + s * 3}`), [7, -7], s * 0.5);
  const push = bug + kick(0) + kick(1);
  const pushing = at(-9, 0, big(1, push), ' rotate(8)');
  const roll = move([[0, 0, 0, 0], [1, 0, 0, 0], [5, 0, 0, 90], [8, 0, 0, 90], [9.6, 0, 0, 130], [15, 0, 0, 130], [19.6, 0, 0, 20]], ball);
  // up on top for a look at the stars and a turn on the spot
  const climb = move([[4.96, -9, 0, 8, 1, 1, 0], [5, -9, 0, 8, 1, 1, 1], [5.6, -8, -10, 60], [6.2, 9, -19, 0], [10.4, 9, -19, 0], [10.5, 8, -19, 0, -1, 1], [11.6, 8, -19, 0, -1, 1], [11.7, 9, -19, 0, 1, 1], [13.2, 9, -19, 0, 1, 1], [14, -8, -11, 60], [14.6, -9, 0, 8, 1, 1, 1], [14.64, -9, 0, 8, 1, 1, 0]], bug);
  const star = (x, y, t) => at(x, y, move([[t, 0, 0, -20, 0, 0, 0], [t + 0.4, 0, 0, 0, 1.1, 1.1, 1], [t + 2.6, 0, 0, 20, 0.9, 0.9, 1], [t + 3, 0, 0, 40, 0, 0, 0]], sh(YELLOW, 'M0 -5L1.8 -1.8L5 0L1.8 1.8L0 5L-1.8 1.8L-5 0L-1.8 -1.8z').replace('/>', ' stroke-width="0.8"/>')));
  const steady = move([[5, 0, 0], [6.2, 0, 0, 0], ...rep(6.4, 0.6, 4, [[0, 0, 0, -5], [0.3, 0, 0, 5]]), [9.7, 0, 0, 0]], roll);
  return life(move(X, show(-1, 5.8, shade(18, -2)) + show(5.6, 14.6, shade(11, 9)) + show(14.4, 23, shade(18, -2)) + at(9, -10, steady) + cut(0, 5, pushing) + cut(14.6, 22, pushing) + climb, { ease: 'ease-in-out' })) + star(-14, -27, 7) + star(-8, -35, 7.6) + star(17, -36, 8.2) + star(2, -38, 11);
}, 8.6);
add('la-caterpillars', 'Processionary caterpillars', 'Pine processionary caterpillars travel nose to tail, in one long contiguous line.', 'contiguous', 'https://en.wikipedia.org/wiki/Pine_processionary', 20000, [-24, -22, 24, 4], [0.87, 0.7], () => {
  const one = (i, lead) => {
    const segs = [-4, -1.4, 1.2, 4].map((x, k) => move([[0, 0, 0], [50, 0, -1.8 + Math.abs(k - 1.5) * 0.8], [100, 0, 0]], ov(k === 3 ? '#8A4A2E' : i % 2 ? YELLOW : ORANGE, x, -3.4, 3.6, 3.5).replace('/>', ' stroke-width="1.5"/>') + (k === 3 ? '' : ln(INK, 1.2, `M${x} -6.8L${x - 0.6} -9.4`)), { ms: 700, late: k * 0.12 + i * 0.2 })).join('');
    return segs + spot(PAPER, 5.2, -4, 1.7) + spot(INK, 5.7, -4, 0.9) + (lead || '');
  };
  // over a stone and down again, one after another; then the leader stops and the line bumps up behind it
  const stone = sh(STONE, 'M-13 1.6Q-9 -4.6 0 -5Q9 -4.6 13 1.6z') + ln(PAPER, 1.2, 'M-6 -1.4L-2 -2.6');
  const path = (x0, x1, a, b) => { const fr = []; for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10, h = Math.abs(x) < 17 ? 5 * Math.cos(x / 17 * Math.PI / 2) : 0; fr.push([a + (b - a) * i / 10, x, -h, Math.abs(x) < 17 ? Math.sin(x / 17 * Math.PI / 2) * 24 : 0]); } return fr; };
  const who = [0, 1, 2].map(i => { const s = 13 - i * 12; return move(path(s - 8, s, 1, 9).concat([[9.6 + i * 0.25, s + (i ? 1.4 : 0), null, null], [10 + i * 0.25, s, null, null], [13.6, s, null, null], ...path(s, s - 7, 13.6, 19)]), at(0, 0, one(i, i ? '' : move([[0, 0, 0, 0], [9.4, 0, 0, 0], ...rep(10, 1, 3, [[0, 0, 0, -20], [0.5, 0, 0, 14]]), [13.4, 0, 0, 0]], ln(INK, 1.2, 'M5 -5L7 -9M6 -4.6L9 -7.6'), { pin: [5, -4] })))); });
  return life(shade(21) + stone + who.reverse().join('')) + bang(13, -13, 9.2, 0.8);
}, 6);
add('la-goats', 'Fainting goat', 'Startled fainting goats go stiff and may topple over, albeit only until their muscles relax.', 'albeit', 'https://en.wikipedia.org/wiki/Fainting_goat', 20000, [-24, -44, 24, 4], [0.9, 0], () => {
  const SP = [[0.6, 2.6], [15.6, 18.4]];
  const legs = st => [[-9, 1], [-5, -1], [4, -1], [8, 1]].map(([x, s]) => st ? rope(PAPER, 2.4, `M${x} -9L${x * 1.25} -2`) + ln(INK, 3, `M${x * 1.25} -2L${x * 1.27} -1`) : step(SP, rope(PAPER, 2.4, `M${x} -9L${x} -2.4`) + ln(INK, 3, `M${x} -2L${x} -1.4`), [x, -9], s, 20)).join('');
  const body = sh(PAPER, 'M-13 -13Q-13 -21 -3 -21L6 -21Q13 -18 11 -11Q9 -7 0 -7Q-13 -6 -13 -13z') + tint(COAL, 'M-13 -13Q-13 -20.6 -4 -21Q-1 -14 -7 -8Q-13 -8 -13 -13z') + sh(COAL, 'M-12 -17Q-17 -22 -16 -25Q-12 -24 -10 -19z');
  const head = (x = '', o = {}) => (o.nod ? inner => move(o.nod, inner, { pin: [8, -20] }) : inner => inner)(sh(TAN, 'M9 -28Q4 -36 6 -39Q11 -37 12 -29z') + sh(PAPER, 'M6 -19Q6 -30 13 -30Q18 -29 21 -21Q20 -17 16 -18Q11 -16 6 -19z') + tint(COAL, 'M8 -28Q11 -31 14 -29Q12 -24 9 -24z') + sh(COAL, 'M8 -26Q2 -28 1 -24Q4 -21 9 -23z') + sh(CREAM, 'M16 -17.6Q17 -13 15 -11Q12 -14 13 -17z') + spot(PINK, 20, -21, 1.3) + ln(INK, 1.1, 'M16 -18.6L19 -19') + x);
  const open = blink(2500, eye(14, -24.6, 1.7), [14, -24.6]), wide = spot(PAPER, 14, -24.6, 3) + spot(INK, 14.6, -24.6, 1.2), chew = [[2.8, 0, 0, 0], ...rep(3, 0.7, 4, [[0, 0, 1, 34], [0.35, 0, 0, 28]]), [6, 0, 0, 0]];
  const well = legs(0) + body + head(open, { nod: chew }), stiff = legs(1) + body + head(wide);
  // a leaf drifts down, touches its back, and over it goes
  const leaf = move([[4.4, -6, -42, 0, 1, 1, 0], [4.8, 0, -40, 30, 1, 1, 1], [5.6, -9, -34, -30], [6.4, -3, -28, 20], [7, -5, -23, 0], [7.4, -5, -23, 0], [7.8, -12, -14, -60], [8.4, -17, -2, -10], [12.4, -17, -2, -10, 1, 1, 1], [13, -17, -2, -10, 1, 1, 0]], sh(LEAF, 'M-5 0Q-1 -5 5 -1Q2 4 -5 0z') + ln(INK, 1, 'M-6 1L2 -1'));
  const flat = [[-9, -4], [-5, -1], [4, 2], [8, 5]].map(([x, d]) => rope(PAPER, 2.4, `M${x} -11L${x + d} -23`) + ln(INK, 3, `M${x + d} -23L${x + d * 1.1} -24.4`)).join('') + at(0, 6, body) + at(4, 13, head(wide), ' rotate(4)');
  const down = move([[7.1, 0, 0, 0, 1, 1], [7.25, 0, -3, 0, 1, 1.05], [7.5, 0, 0, 0, 1, 1], [7.9, 0, 0, 5], [8.2, 0, 0, -4], [8.7, 0, 0, -16, 1, 1, 1, 'ease-in'], [8.95, 0, -2, -40]], stiff, { pin: [-8, 0] });
  const lies = move([[8.95, 0, -5, 0], [9.1, 0, 0, 0], [9.25, 0, -1.4, 0], [9.4, 0, 0, 0], [12.4, 0, 0, 0], ...rep(12.5, 0.24, 5, [[0, 0, 0, -3], [0.12, 0, 0, 3]]), [13.8, 0, 0, 0], [14, 0, -2, 0]], at(-4, 0, flat));
  return life(shade(17) + move([[0.6, -2], [2.6, 0], [15.6, 0], [18.4, -2]], poses([[0, well], [7.1, down], [8.94, lies], [14, move([[14, 0, 0, 0, 1, 0.8], [14.2, 0, -3, 0, 1, 1.05], [14.4, 0, 0, 0, 1, 1]], well)]]))) + leaf + bang(-8, -28, 7.1, 0.6) + dust(0, 9.1, 16);
}, 8);
add('la-donkey', 'Donkey', 'A donkey’s bray is a clarion call: it can be heard from more than three kilometres away.', 'clarion', 'https://en.wikipedia.org/wiki/Donkey', 20000, [-24, -37, 24, 3], [0.73, -2], () => {
  const ASH = '#8F8BA0', SP = [[0.6, 2.8]];
  const tail = sway(14, 0, 1100, ln(INK, 4.4, 'M-14 -20Q-20 -16 -19 -8') + ln(ASH, 1.8, 'M-14 -20Q-20 -16 -19 -8') + sh(COAL, 'M-20.6 -9Q-22 -3 -18.6 -2Q-16 -5 -17.6 -9z'), [-14, -20]);
  const legs = [[-11, 1], [-7, -1], [4, -1], [8, 1]].map(([x, s]) => step(SP, rope(ASH, 3, `M${x} -11L${x} -2.6`) + ln(COAL, 4, `M${x} -2L${x} -1.6`), [x, -11], s, 18)).join('');
  const body = sh(ASH, 'M-15 -15Q-15 -24 -4 -23L6 -24Q13 -20 11 -13Q8 -8 0 -8Q-15 -7 -15 -15z') + tint(PAPER, 'M-10 -9.4Q0 -6 8 -10Q4 -8.4 0 -8.6Q-6 -8.4 -10 -9.4z') + ln(COAL, 2, 'M1 -23L2 -16');
  const ear = (x, a, late) => move([[2.8, 0, 0, a], [3.6, 0, 0, a + 14], [4.6, 0, 0, a - 40], [9.6, 0, 0, a - 44], [10.2, 0, 0, a], [12, 0, 0, a + 20], [12.4, 0, 0, a], [13.6, 0, 0, a - 40], [16.6, 0, 0, a - 40], [17.2, 0, 0, a]], sh(ASH, `M${x - 2.6} -34Q${x - 4.4} -43 ${x} -47Q${x + 4} -43 ${x + 2.4} -34z`) + tint(PINK, `M${x - 0.8} -36Q${x - 1.8} -42 ${x} -44.6Q${x + 1.8} -42 ${x + 0.9} -36z`), { pin: [x, -34] });
  // each call: head back for the hee, down for the haw
  const B = (t, k) => rep(t, 1.2, k, [[0, 0, 0, -4], [0.35, -1, 0, -34], [0.6, -1, 0, -34], [0.85, 1, 1, 6], [1.1, 1, 1, 2]]);
  const J = (t, k) => rep(t, 1.2, k, [[0, 0, 0, 0], [0.3, 0, 0, 22], [0.6, 0, 0, 16], [0.8, 0, 0, 30], [1.1, 0, 0, 6]]);
  const jaw = move([[0, 0, 0, 0], [4.8, 0, 0, 0], ...J(5, 4), [9.8, 0, 0, 0], [13.6, 0, 0, 0], ...J(13.8, 2), [16.4, 0, 0, 0]], sh(PAPER, 'M12 -22.6L21 -19Q20 -15.6 16 -17Q12 -18 11 -20z') + tint('#C2566A', 'M13 -21.4L19 -19L14 -19z'), { pin: [11, -22] });
  const head = move([[0, 0, 0, 0], [3, 0, 0, 0], [3.8, 0, 1, 12], [4.8, 0, 0, 0], ...B(5, 4), [10, 0, 0, 0], [13.6, 0, 0, 0], ...B(13.8, 2), [16.6, 0, 0, 0]], ear(4, -10, 0) + jaw + sh(ASH, 'M3 -20Q0 -30 5 -35Q12 -37 15 -31L21 -25Q24 -21 20 -19.6L12 -20.6Q8 -18 6 -15z') + sh(PAPER, 'M16.6 -28L21 -25Q24 -21 20 -19.6L14.6 -20.4Q14 -25 16.6 -28z') + spot(INK, 20, -23, 1.1) + sh(COAL, 'M1 -22Q-3 -32 4 -36Q6 -35 5 -33Q1 -29 4 -21z') + blink(2300, eye(11, -29.6, 1.9), [11, -29.6]) + ear(8, 8, 0.4), { pin: [4, -20] });
  const waves = [5.2, 6.4, 7.6, 8.8, 14, 15.2].map(t => [0, 0.18, 0.36].map((d, i) => move([[t + d, 0, 0, 0, 0.6, 0.6, 0], [t + d + 0.15, 0, 0, 0, 0.8, 0.8, 1], [t + d + 0.7, 5, -3, 0, 1.2, 1.2, 0]], ln(INK, 1.8, `M${19 + i * 2} -${37 + i * 3}Q${24 + i * 2} -${34 + i * 2} ${23 + i * 2} -${28}`), { pin: [16, -30] })).join('')).join('');
  return life(shade(17) + move([[0.6, -3], [2.8, 0]], move([[5, 0, 0], ...rep(5, 1.2, 4, [[0, 0, 0, 0], [0.35, 0, -1, -2], [0.85, 0, 0, 1]]), [10, 0, 0, 0], ...rep(13.8, 1.2, 2, [[0, 0, 0, 0], [0.35, 0, -1, -2], [0.85, 0, 0, 1]]), [16.4, 0, 0, 0]], tail + legs + body + head, { pin: [-6, 0] })) + waves) + puff(-4, -26, 1.4, 11.4, -3, -5);
}, 5.4);
add('la-dog', 'Dog at play', 'A dog’s bow is an amicable one: front down and tail up means it would like to play.', 'amicable', 'https://en.wikipedia.org/wiki/Dog_communication', 19000, [-24, -36, 24, 3], [0.76, -0.1], () => {
  const COAT = '#F0D9A8', PATCH = '#B9713F', wag = (ms, x, y, a) => at(x, y, sway(26, 0, ms, sh(PATCH, 'M-2 1Q-9 -7 -5 -14Q-1 -11 2 -2z') + tint(PAPER, 'M-5.4 -13Q-7 -9 -4 -8L-2.6 -11z'), [0, 0]), ` rotate(${a})`);
  const head = (pant) => sway(4, 0, 700, sh(COAT, 'M-6 0Q-7 -9 1 -10Q8 -9 9 -4L14 -2.6Q15 2 9 3Q-1 5 -6 0z') + spot(INK, 13.8, -2.4, 2) + sh(PATCH, 'M-3 -9Q-10 -9 -9 1Q-5 4 -1 -4z') + eye(4, -4.6, 1.8) + (pant ? flap(1, 0.6, 260, sh(CORAL, 'M6 3Q6 8 9 8Q11 6 10 2.6z'), [8, 3]) : ln(INK, 1.2, 'M8 1Q11 1.4 13 0')), [-4, 0]);
  const stand = wag(300, -12, -14, -20) + [[-10, 0], [-6, 0], [5, 0], [9, 0]].map(([x]) => rope(COAT, 2.8, `M${x} -8L${x} -2L${x + 1.6} -2`)).join('') + sh(COAT, 'M-13 -12Q-12 -18 -3 -17L8 -18Q12 -13 10 -7Q0 -5 -11 -7Q-14 -8 -13 -12z') + tint(PATCH, 'M-7 -17Q0 -18 3 -16.4Q1 -10 -5 -12z') + ln(RED, 2.6, 'M5 -18Q9 -17 11 -13') + at(10, -21, head(false));
  const bow = wag(190, -11, -20, -6) + rope(COAT, 2.8, 'M-10 -10L-11 -2L-9 -2') + rope(COAT, 2.8, 'M-6 -10L-6 -2L-4 -2') + sh(COAT, 'M-14 -16Q-13 -22 -7 -21Q2 -16 10 -10Q11 -4 5 -4Q-4 -5 -10 -9Q-14 -11 -14 -16z') + tint(PATCH, 'M-7 -20Q-1 -17 3 -13.6Q-1 -9 -6 -13z') + rope(COAT, 2.8, 'M4 -4L14 -2') + rope(COAT, 2.8, 'M1 -4L9 -1.6') + ln(RED, 2.6, 'M4 -14Q9 -12 9 -7') + at(9, -13, head(true));
  const T = [[2.4, -2, 2], [6, 2, -3], [9.6, -3, 3], [14, 3, 0]]; // each bow ends in a spring to one side
  const go = [[0, -2, 0], ...T.flatMap(([t, a, b]) => [[t, a, 0, 0, 1, 1], [t + 0.15, a, 0, 0, 1.03, 0.92], [t + 0.3, a, 0, 0, 1, 1], [t + 1.4, a, 0, 0, 1, 1], [t + 1.5, a, 0, 0, 1, 1.04], [t + 1.6, a, 0, 0, 1, 1], [t + 2, a, 0, 0, 1, 0.92, 1, 'ease-out'], [t + 2.25, (a + b) / 2, -11, 0, 1, 1.05, 1, 'ease-in'], [t + 2.5, b, 0, 0, 1.03, 0.9], [t + 2.7, b, 0, 0, 1, 1]])];
  const spin = move([[12.3, 0, 0, 0, 1, 1], [12.5, 0, 0, 0, -1, 1], [12.9, 0, 0, 0, -1, 1], [13.1, 0, 0, 0, 1, 1]], poses([[0, stand], ...T.flatMap(([t]) => [[t + 0.05, bow], [t + 2.05, stand]])]));
  return life(shade(17) + move(go, spin)) + T.map(([t, , b]) => dust(b, t + 2.5, 12)).join('');
}, 3.2);
add('la-anteater', 'Giant anteater', 'A giant anteater pays each nest a cursory visit: a minute at most, but up to 200 nests a day.', 'cursory', 'https://en.wikipedia.org/wiki/Giant_anteater', 21000, [-24, -32, 24, 4], [0.77, 1.5], () => {
  const HIDE = '#8C7F76', DARK = '#3A3548', SP = [[0.6, 3], [16.6, 19]];
  const tail = sway(4, 0, 1300, sh(DARK, 'M-11 -17Q-20 -26 -24 -16Q-25 -5 -20 -1L-18 -3L-16 -0.6L-14 -3Q-11 -8 -8 -12z') + ln(HIDE, 1.4, 'M-20 -17L-21 -6M-16 -17L-17 -6'), [-10, -14]);
  const legs = [[-9, 1], [-5, -1]].map(([x, s]) => leg(SP, DARK, 3.4, x, -8, s, 18, 1)).join('') + [[3, -1], [7, 1]].map(([x, s]) => step(SP, rope(PAPER, 3.2, `M${x} -9L${x} -3`) + ln(COAL, 5.4, `M${x} -2.6L${x + 1} -2.4`), [x, -9], s, 18)).join('');
  const body = sh(HIDE, 'M-12 -10Q-13 -20 -3 -20Q7 -20 11 -14L9 -8Q-2 -5 -12 -10z') + sh(DARK, 'M10 -8Q6 -12 -2 -16Q5 -17 12 -12z') + ln(PAPER, 1.6, 'M-3 -17Q5 -18 12 -13.4');
  const nod = move([[3, 0, 0, 0], [3.8, 0, 0, 12], [4.6, 0, 0, 7], [5.2, 0, 0, 12], [10, 0, 0, 12], [10.4, 0, -2, -14], ...rep(10.6, 0.3, 4, [[0, 0, -2, -18], [0.15, 0, -2, -8]]), [12, 0, 0, 0], [13, 0, 0, -4], [16, 0, 0, 0]], sh(HIDE, 'M8 -14Q10 -19 14 -17Q22 -12 24 -7.6Q23 -5.6 20 -7Q14 -9 9 -9z') + ov(HIDE, 10, -16.4, 2) + eye(13.4, -13.4, 1.4) + spot(INK, 23.4, -7.2, 1.2) + move([[5.2, 0, 0, 0, 0, 1, 0], [5.3, 0, 0, 0, 0.3, 1, 1], ...rep(5.4, 0.36, 12, [[0, 0, 0, 0, 1, 1], [0.18, 0, 0, 0, 0.2, 1]]), [9.8, 0, 0, 0, 0, 1, 1], [9.85, 0, 0, 0, 0, 1, 0]], ln(INK, 3, 'M22.6 -6.6L28 -5') + ln(PINK, 1.3, 'M22.6 -6.6L28 -5'), { pin: [22.6, -6.6] }), { pin: [9, -13] });
  const mound = sh('#B8693F', 'M11 1Q13 -7 17 -9Q19 -12 21 -9Q26 -6 27 1z') + spots('#7A4228', 1.3, [[17, -4], [21, -6], [23, -2]]);
  const ants = [0, 1, 2, 3, 4, 5].map(i => move([[8.4 + i * 0.25, 20, -9, 0, 1, 1, 0], [8.6 + i * 0.25, 20 - i % 2 * 2, -9, 0, 1, 1, 1], [9.8 + i * 0.2, i % 2 ? 13 : 26, -1 - i % 3, 0, 1, 1, 1], [11.6 + i * 0.3, i % 2 ? 17 : 23, -4], [13 + i * 0.3, 20, -9, 0, 1, 1, 1], [13.1 + i * 0.3, 20, -9, 0, 1, 1, 0]], spots(INK, 1, [[-1.4, 0], [0.2, -0.3], [1.6, 0]]))).join('');
  return life(shade(20) + move([[0.6, -6], [3, -4], [10, -4], [10.5, -6], [16.6, -6], [19, -3]], tail + legs + body + nod) + mound + ants) + bang(3, -26, 10.1, 0.7);
}, 6);
add('la-woodcock', 'American woodcock', 'A woodcock rocks back and forth as it walks, to a slow cadence that only it can hear.', 'cadence', 'https://en.wikipedia.org/wiki/American_woodcock', 20000, [-24, -26, 24, 4], [0.73, -2.2], () => {
  const RUSTY = '#C88350';
  // the body rocks while head and feet keep their place; one slow step to every two rocks
  const S = Array.from({ length: 9 }, (_, i) => 1 + i * 1.1), W = S.filter(t => t < 6 || t > 11.5);
  const rock = [[0, 0, 0, 0], ...W.flatMap(t => [[t, 0, 0, 0], [t + 0.2, 2, 0.6, 2], [t + 0.4, -2, -0.6, -2], [t + 0.6, 2, 0.6, 2], [t + 0.8, -2, -0.6, -2], [t + 1, 0, 0, 0]])];
  const foot = (x, s) => move([[0, 0, 0], ...W.flatMap((t, i) => i % 2 === s ? [[t + 0.5, 0, 0, 0], [t + 0.75, 1, -3, -20], [t + 1, 0, 0, 0]] : [])], ln(INK, 4.2, `M${x} -7L${x} 0L${x + 4} 0`) + ln(PINK, 1.6, `M${x} -7L${x} 0L${x + 4} 0`), { pin: [x, -7] });
  const body = sh(RUSTY, 'M-14 -9Q-18 -10 -18 -6Q-14 -3 -9 -4Q-2 -1 6 -5Q11 -9 9 -15Q3 -19 -6 -16Q-12 -14 -14 -9z') + sh(BARK, 'M-15 -8Q-8 -17 2 -15Q3 -9 -4 -7Q-10 -6 -15 -8z') + ln(CREAM, 1.3, 'M-11 -9Q-6 -13 0 -13M-8 -8Q-3 -10 0 -10.6') + ln(BARK, 1.1, 'M5 -11L7 -9M4 -8L6 -6.6');
  const head = move([[6.6, 0, 0, 0], [7.2, 0, 2, 26], ...rep(7.4, 0.5, 4, [[0, 0, 5, 34], [0.25, 0, 2, 28]]), [9.5, 0, 0, 0], [10, 0, 0, -8], [11.2, 0, 0, 0]], sh(RUSTY, 'M3 -14Q3 -24 10 -24Q17 -23 16 -17Q12 -11 5 -11z') + ln(BARK, 2, 'M7 -23L8 -20M10.6 -23.6L11 -20.6') + rope(TAN, 1.4, 'M16 -18L27 -13') + eye(10.4, -18, 2.2), { pin: [6, -14] });
  const worm = move([[9.1, 18, 0, 0, 1, 0, 0], [9.2, 18, 0, 0, 1, 0.4, 1], [9.5, 25, -9, 30, 1, 1, 1], [10, 25, -14, 70], [10.6, 24, -14, 100, 1, 1, 1], [10.9, 17, -15, 100, 0.3, 0.3, 1], [10.95, 17, -15, 100, 0.3, 0.3, 0]], sway(20, 0, 300, ln(INK, 4, 'M0 0Q3 -3 0 -5Q-3 -7 0 -10') + ln(PINK, 1.8, 'M0 0Q3 -3 0 -5Q-3 -7 0 -10')));
  const notes = [1.6, 3.8, 12.6, 14.8].map((t, i) => note(-10 + i * 3, -20, t, -3, -7)).join('');
  return life(shade(14, -3) + move([[0, -8], [1, -8], [5.6, -3], [12, -3], [16, 1]], foot(-4, 0) + foot(2, 1) + move(rock, body, { pin: [0, -4] }) + head + worm) + notes);
}, 1.6);
add('la-cranes', 'Dancing cranes', 'Red-crowned cranes keep up a conjugal dance: a pair bow, leap and call together, year after year.', 'conjugal', 'https://birdnote.org/node/12830', 22000, [-24, -35, 24, 2], [0.71, -0], () => {
  const wing = (s, col) => sh(PAPER, `M${s * 2} -22Q${s * 7} -36 ${s * 15} -35L${s * 17} -30L${s * 15} -26L${s * 15} -22L${s * 11} -19L${s * 4} -17z`) + sh(COAL, `M${s * 15} -35L${s * 17} -30L${s * 15} -26L${s * 15} -22L${s * 11} -19L${s * 10} -24z`);
  const neck = 'M4 -21Q10 -25 7 -31Q6 -35 8 -37';
  const body = legsUp => ln(INK, 3.8, legsUp ? 'M-1 -14L-5 -8L-9 -9M2 -14L2 -6L-1 -4' : 'M-1 -14L-1 0L2 0M2 -14L3 0L6 0') + ln(STONE, 1.4, legsUp ? 'M-1 -14L-5 -8L-9 -9M2 -14L2 -6L-1 -4' : 'M-1 -14L-1 0L2 0M2 -14L3 0L6 0') + sh(COAL, 'M-7 -20Q-13 -18 -11 -11Q-7 -12 -3 -15z') + sh(PAPER, 'M-9 -20Q-4 -25 4 -23Q7 -18 2 -14Q-5 -13 -9 -20z');
  const head = ln(INK, 6.4, neck) + ln(COAL, 3, neck) + ov(PAPER, 9, -38, 3.6, 3) + spot(RED, 8.6, -40.6, 2.2, 1.3) + sh(STONE, 'M12 -39L17 -37.2L12 -36.4z') + spot(INK, 10, -38.2, 0.9);
  const bend = (T, at0 = 108) => move([[0, 0, 0, 0], ...T.flatMap(t => [[t, 0, 0, 0], [t + 0.5, 0, 0, at0], [t + 0.9, 0, 0, at0], [t + 1.4, 0, 0, -8], [t + 1.8, 0, 0, 0]])], head, { pin: [4, -21] });
  const crane = (B, L, sing) => {
    const open = [...L.map(t => [t - 0.1, t + 1.1]), ...sing].sort((a, b) => a[0] - b[0]);
    const wings = (s, late) => move([[0, 0, 0, 0, 0.1, 0.5, 0], ...open.flatMap(([a, b]) => [[a, 0, 0, 0, 0.1, 0.5, 0], [a + 0.2, 0, 0, 0, 1, 1, 1], [(a + b) / 2, 0, 0, s * 14, 1, 0.9, 1], [b - 0.2, 0, 0, 0, 1, 1, 1], [b, 0, 0, 0, 0.1, 0.5, 0]])], wing(s), { pin: [0, -19] });
    const jump = [[0, 0, 0, 0], ...L.flatMap(t => [[t, 0, 0, 0, 1, 1], [t + 0.12, 0, 0, 0, 1, 0.9, 1, 'ease-out'], [t + 0.5, 0, -8, -6, 1, 1, 1, 'ease-in'], [t + 0.9, 0, 0, 0, 1, 0.92], [t + 1.05, 0, 0, 0, 1, 1]])];
    return move(jump, wings(-1) + poses([[0, body(0)], ...L.flatMap(t => [[t + 0.14, body(1)], [t + 0.86, body(0)]])]) + bend(B) + wings(1));
  };
  const sing = [[17.4, 20.4]];
  const a = at(-13, 0, big(0.8, crane([1.4, 8.2], [4, 6.4, 13.4], sing))), b = at(13, 0, big(0.8, crane([3.2, 10.4], [5.2, 6.4, 14.4], sing)), ' scale(-1 1)');
  return life(shade(10, -13) + shade(10, 13) + a + b) + [17.8, 18.8, 19.6].map((t, i) => at(0, -36, move([[t, 0, 0, 0, 0.4, 0.4, 0], [t + 0.3, 0, -1, 0, 1, 1, 1], [t + 1.1, 0, -5, 0, 1.1, 1.1, 0]], sh(RED, heart)))).join('');
}, 6.9);
add('la-wombat', 'Wombat', 'A wombat’s insides configure its droppings into cubes, which are less likely to roll away.', 'configure', 'https://en.wikipedia.org/wiki/Wombat', 21000, [-24, -22, 24, 4], [0.89, -4.1], () => {
  const WOM = '#A17F63', SP = [[0.6, 2.8], [4.6, 5.6], [7.4, 8.4], [15.4, 18.6]];
  const cube = sh(BARK, 'M-3.6 -5.6L0 -7.4L3.6 -5.6L3.6 -1.4L0 0.4L-3.6 -1.4z') + ln(INK, 1.4, 'M-3.6 -5.6L0 -3.8L3.6 -5.6M0 -3.8L0 0') + tint(FUR, 'M-2.4 -5.6L0 -6.6L2.4 -5.6L0 -4.6z');
  const legs = [[-8, 1], [-4, -1], [5, -1], [9, 1]].map(([x, s]) => leg(SP, WOM, 4, x, -5, s, 18)).join('');
  const body = sh(WOM, 'M-13 -8Q-14 -20 -1 -20Q12 -20 13 -10Q12 -3 3 -3L-7 -3Q-12 -3 -13 -8z') + ln(FUR, 1.6, 'M-8 -15L-10 -12M-3 -17L-5 -14M3 -17L1 -14') + sway(12, 0, 600, ov(WOM, -13, -8, 2.2, 1.8), [-12, -8]);
  const head = move([[2.8, 0, 0, 0], [3.2, 0, 1, 8], [4.2, 0, 0, 0], [5.8, 0, 0, 0], [6, 0, 1, 8], [7, 0, 0, 0], [10.6, 0, 0, 0], ...rep(11, 0.6, 3, [[0, 0, 1, 12], [0.3, 0, 0, 0]]), [14, 0, 0, 0]], sh(WOM, 'M2.6 -15Q1 -20 4 -20.4Q7 -20 7.6 -17zM15 -18Q17 -21 19.4 -19.6Q21 -17.6 19 -14z') + ov(WOM, 11.4, -11, 9.6, 7.8) + tint(COAL, 'M9.6 -11.6Q14.4 -14.2 19 -11.6Q19 -7.6 14.4 -7.4Q9.6 -7.6 9.6 -11.6z') + ln(MUTED, 1.2, 'M12.4 -11.4Q14.4 -12.2 16.4 -11.4') + ln(INK, 1.2, 'M14.4 -7.4L14.4 -6Q12.6 -4.8 11 -5.8M14.4 -6Q16 -4.8 17.4 -5.8') + blink(2300, eye(6.6, -12.6, 1.5) + eye(19, -13.4, 1.3), [9, -13]), { pin: [6, -12] });
  // three cubes in a row behind it, then it turns round and stacks them
  const D = [[3.8, -17], [6.6, -10], [9.2, -3]];
  const strain = move([[0, 0, 0, 0, 1, 1], ...D.flatMap(([t]) => [[t - 0.7, 0, 0, 0, 1, 1], [t - 0.3, 0, 0, 0, 0.95, 1.06], [t, 0, 0, 0, 1.03, 0.96], [t + 0.25, 0, 0, 0, 1, 1]])], body, { pin: [0, 0] });
  const P = [[-15, 0], [-8, 0], [-11.5, -7]];
  const cubes = D.map(([t, x], i) => move([[t - 0.05, x + 1, -6, 0, 0.4, 0.4, 0], [t, x, -6, 0, 0.8, 0.8, 1, 'ease-in'], [t + 0.25, x, 0, 0, 1, 1], [t + 0.35, x, -1.6], [t + 0.45, x, 0], [11 + i * 0.6, x, 0, 0], [11.3 + i * 0.6, (x + P[i][0]) / 2, i === 2 ? -11 : -2, 0], [11.55 + i * 0.6, P[i][0], P[i][1], 0]], cube)).join('');
  const walk = move([[0, -4, 0, 0, 1, 1], [0.6, -4], [2.8, -2, 0], [4.6, -2], [5.6, 5], [7.4, 5], [8.4, 11], [10, 11, 0, 0, 1, 1], [10.3, 11, 0, 0, -1, 1], [15, 11, 0, 0, -1, 1], [18.6, 13, 0, 0, -1, 1]], big(0.9, legs + strain + head));
  return life(shade(20) + walk + cubes) + puff(-12, -16, 1.4, 13.4, -4, -6) + puff(-8, -16, 1.4, 13.6, 4, -6);
}, 14);
add('la-frill', 'Frilled lizard', 'A frilled lizard is all bravado: it spreads its frill, hisses, then runs away on two legs.', 'bravado', 'https://en.wikipedia.org/wiki/Frilled_lizard', 20000, [-24, -34, 24, 4], [0.75, -0.1], () => {
  const HIDE = '#C99A5B', ruff = k => at(4, -24, big(k, sh(ORANGE, zig(0, 0, 14, 13.4, 0, 360, 9, 0.12)) + ln(RED, 2, 'M0 -4L0 -11M5 -3L9 -8M-5 -3L-9 -8M6 1L12 2M-6 1L-12 2M4 5L8 10M-4 5L-8 10') + spots(CREAM, 1.2, [[-6, -8], [6, -8], [-10, 5], [10, 5]])));
  const tail = sway(8, 0, 700, ln(INK, 6.6, 'M-3 -7Q-12 -8 -18 -2') + ln(HIDE, 3.2, 'M-3 -7Q-12 -8 -18 -2'), [-3, -7]);
  const legs = 'M-2 -8L-6 -4L-3 -1L1 -1', leg2 = 'M4 -8L8 -4L6 -1L10 -1';
  const body = sh(HIDE, 'M-6 -6Q-7 -18 1 -23L7 -23Q9 -14 7 -7Q0 -3 -6 -6z') + tint(CREAM, 'M3 -21Q7 -14 5 -8L2 -7Q4 -14 1 -20z') + rope(HIDE, 2, 'M5 -18L12 -14L14 -16') + rope(HIDE, 2, 'M-1 -18L4 -13L7 -14');
  const headQuiet = sh(HIDE, 'M-1 -27Q2 -32 9 -30L16 -26Q17 -23 13 -22L3 -21Q-2 -22 -1 -27z') + ln(INK, 1.2, 'M9 -24L15.6 -24.4') + eye(7, -27.2, 1.7), folded = sh(ORANGE, 'M0 -26Q-6 -22 -4 -13Q2 -14 6 -21z') + ln(INK, 1.1, 'M-1 -22L-3 -15M2 -21L0 -15');
  const headLoud = ov(HIDE, 4, -25, 7.6, 7) + sh('#F2B6A8', 'M-1.6 -25Q4 -29 9.6 -25Q9 -17 4 -16.6Q-1 -17 -1.6 -25z') + ln(PAPER, 1.6, 'M0 -24.6L1 -23M8 -24.6L7 -23') + sway(8, 0, 160, sh(CORAL, 'M2 -18Q4 -23 6 -18Q4 -16.6 2 -18z'), [4, -18]) + eye(0, -28.6, 1.6) + eye(8, -28.6, 1.6);
  const calm = tail + rope(HIDE, 2.6, legs) + rope(HIDE, 2.6, leg2) + folded + body + headQuiet;
  const proud = tail + rope(HIDE, 2.6, legs) + rope(HIDE, 2.6, leg2) + move([[5.4, 0, 0, 0, 0.1, 0.3], [5.75, 0, 0, 0, 1.12, 1.12], [5.95, 0, 0, 0, 1, 1], ...rep(6.2, 0.9, 3, [[0, 0, 0, -3, 1, 1], [0.45, 0, 0, 3, 1.05, 1.05]]), [9, 0, 0, 0, 1, 1]], ruff(1), { pin: [4, -24] }) + body + headLoud;
  // a flat-out run on the spot, legs whirling, on two feet
  const whirl = (s) => move([[0, 0, 0, -50], [50, 0, 0, 50], [100, 0, 0, -50]], rope(HIDE, 2.6, 'M0 -9L3 -4L0 -0.6L4 -0.6'), { ms: 260, late: s, pin: [0, -9] });
  const run = whirl(0) + whirl(0.5) + at(0, 0, tail + body + folded + headQuiet, ' translate(0 -1.8) rotate(-10)') + '';
  const dashes = [0, 0.33, 0.66].map(l => move([[0, 0, 0, 0, 1, 1, 0], [30, -3, 0, 0, 1, 1, 1], [100, -12, 0, 0, 1, 1, 0]], ln(PAPER, 1.8, `M-10 ${-6 - l * 24}l-6 0`), { ms: 420, late: l })).join('');
  const flee = cut(9.3, 16.6, move([[9.3, 0, 0, 0, -1, 1], [10.6, -4, 0, 0, -1, 1], [12.4, -4, 0, 0, -1, 1], [12.5, -4, 0, 0, 1, 1], [14.6, 4, 0, 0, 1, 1], [14.7, 4, 0, 0, -1, 1], [16.6, 0, 0, 0, -1, 1]], dashes + move([[0, 0, 0], [50, 0, -2.4], [100, 0, 0]], run, { ms: 130 })));
  const nod = move([[16.6, 0, 0, 0, 1, 1], ...rep(17, 0.5, 4, [[0, 0, 0, 0, 1.03, 0.94], [0.25, 0, 0, 0, 1, 1]]), [19, 0, 0, 0, 1, 1]], calm);
  return life(shade(15) + poses([[0, move([[2, 0, 0, 0], [2.6, 0, 0, 6], [4.4, 0, 0, 6], [5.2, 0, 0, 0]], calm)], [5.4, move([[5.4, 0, 2, 0], [5.7, 0, -2, 0], [6, 0, 0, 0], ...rep(6.2, 0.9, 3, [[0, -1, 0, -2], [0.45, 2, 0, 2]]), [9, 0, 0, 0]], proud)], [9.3, ''], [16.6, nod]]) + flee) + [9.5, 10.6, 12.5, 14.7].map(t => dust(0, t, 10)).join('');
}, 7);
add('la-redpanda', 'Red panda', 'A red panda may look coy, but give it a fright and it stands up tall with its paws in the air.', 'coy', 'https://nationalzoo.si.edu/center-for-species-survival/news/meet-new-red-pandas', 20000, [-24, -37, 24, 3], [0.79, 1.5], () => {
  const RUST = '#C9552E', SP = [[0.6, 3], [15.4, 18]];
  const tail = up => sway(up ? 4 : 7, 0, 1200, ln(INK, 11, up ? 'M-4 -5Q-14 -4 -17 -16' : 'M-9 -10Q-18 -12 -18 -22') + ln(RUST, 7.4, up ? 'M-4 -5Q-14 -4 -17 -16' : 'M-9 -10Q-18 -12 -18 -22') + ln('#F0A070', 3, up ? 'M-10.6 -9L-7.6 -2.6M-17 -10L-11.6 -7M-20 -15L-14 -15' : 'M-13 -14.6L-12 -8M-20 -14L-14.6 -16M-21.4 -20L-15 -20'), [-6, -7]);
  const head = up => ov(PAPER, -7, -8, 3.6, 3.6) + ov(PAPER, 7, -8, 3.6, 3.6) + ov(RUST, 0, 0, 10, 8.6) + tint(PAPER, 'M-9 1Q-8 -3 -5 -1Q-5 4 -7 5.4zM9 1Q8 -3 5 -1Q5 4 7 5.4z') + tint(PAPER, 'M-6 -5Q-4.4 -7 -3 -4.6zM6 -5Q4.4 -7 3 -4.6z') + ov(PAPER, 0, 3.4, 4.4, 3.4) + spot(INK, 0, 2, 1.7, 1.2) + (up ? ov(INK, 0, 5.4, 1.2, 1.5) : ln(INK, 1.1, 'M-2 4.6Q0 6 2 4.6')) + blink(2700, eye(-4, -0.8, 1.7) + eye(4, -0.8, 1.7), [0, -0.8]);
  const legs = [[-8, 1], [-4, -1], [4, -1], [8, 1]].map(([x, s]) => leg(SP, COAL, 3.4, x, -6, s, 20)).join('');
  const look = move([[3, 0, 0, 0], [3.8, 0, 0, -12], [5, 0, 0, -12], [5.6, 0, 1, 10], [7, 0, 1, 10], [7.6, 0, 0, 0]], at(10, -17, head(0)), { pin: [8, -14] });
  const walk = tail(0) + legs + sh(RUST, 'M-12 -9Q-12 -18 -1 -18Q10 -18 11 -11Q9 -4 0 -5Q-11 -4 -12 -9z') + look;
  // paws up, as big as it can make itself, which is not very
  const arm = s => move([[8.4, 0, 0, s * 60], [8.8, 0, 0, s * -8], ...rep(9, 0.5, 6, [[0, 0, 0, s * -8], [0.25, 0, 0, s * 8]]), [12.4, 0, 0, 0], [13.4, 0, 0, s * 70]], rope(COAL, 4.2, `M${s * 6} -19L${s * 12} -28`), { pin: [s * 6, -19] });
  const tall = tail(1) + rope(COAL, 4.4, 'M-4 -6L-5 -2') + rope(COAL, 4.4, 'M4 -6L5 -2') + arm(-1) + arm(1) + sh(COAL, 'M-7 -5Q-10 -21 0 -23Q10 -21 7 -5Q0 -1 -7 -5z') + at(0, -28, head(1));
  const fly = move([[7.4, 22, -32, 0, 1, 1, 0], [7.8, 18, -28, 0, 1, 1, 1], [8.2, 13, -22], [8.6, 17, -29], [9.6, 20, -36], [10.4, 13, -40], [11.2, 18, -34], [12.2, 8, -42], [13, 0, -38], [15, 0, -37.6], [15.4, 8, -40], [16.4, 20, -42, 0, 1, 1, 0]], flap(1, 0.3, 180, sh(YELLOW, 'M0 0Q-5 -6 -5 -1Q-4 2 0 0Q5 -6 5 -1Q4 2 0 0z')));
  return life(shade(15) + move([[0.6, -5], [3, -2], [15.4, -2], [18, -5]], poses([[0, walk], [8.4, move([[8.4, 0, 0, 0, 1, 0.7], [8.7, 0, 0, 0, 1, 1.06], [8.9, 0, 0, 0, 1, 1], ...rep(9.4, 1.2, 3, [[0, 0, 0, -4], [0.6, 0, 0, 4]]), [13, 0, 0, 0], [13.4, 0, 0, 0, 1.05, 0.8]], tall)], [13.4, walk]]))) + fly;
}, 10);
add('la-hares', 'Boxing hares', 'A boxing altercation between two hares is often a female telling a male to leave her alone.', 'altercation', 'https://en.wikipedia.org/wiki/European_hare', 20000, [-24, -42, 24, 4], [0.84, -0.6], () => {
  const hare = (col, ph) => {
    const paw = (late, y) => move([[4.4, 0, 0, 20], ...rep(4.6 + late, 0.36, 10, [[0, 0, 0, 24], [0.12, 0, 0, -30], [0.24, 0, 0, 10]]), [8.6, 0, 0, 24], [11.2, 0, 0, 24], ...rep(11.4 + late, 0.36, 9, [[0, 0, 0, 24], [0.12, 0, 0, -30], [0.24, 0, 0, 10]]), [15, 0, 0, 30]], rope(col, 2, `M3 ${y}L10 ${y - 4}`), { pin: [3, y] });
    const ears = move([[4, 0, 0, 0], [4.6, 0, 0, -18], ...rep(5, 0.5, 7, [[0, 0, 0, -12], [0.25, 0, 0, -26]]), [8.8, 0, 0, 0], [11.2, 0, 0, 0], ...rep(11.6, 0.5, 6, [[0, 0, 0, -12], [0.25, 0, 0, -26]]), [15, 0, 0, 0]], sh(col, 'M-1 -30Q-6 -42 -3 -44Q2 -41 3 -30z') + tint(COAL, 'M-4.4 -41Q-4 -45 -2 -42.6L-2.6 -39.6z') + sh(col, 'M2 -30Q0 -43 4 -45Q8 -41 6 -29z') + tint(COAL, 'M1.6 -41.6Q2 -45.4 4.4 -44.6Q6.6 -42 6.6 -40z'), { pin: [2, -30] });
    const tall = ov(PAPER, -7, -7, 3) + rope(col, 3, 'M0 -7L-5 -2L4 -2') + sh(col, 'M-6 -5Q-7 -18 0 -23L5 -22Q8 -12 5 -5Q0 -2 -6 -5z') + tint(CREAM, 'M3.6 -20Q6.6 -12 4 -6L1.6 -5.6Q3.6 -12 1.6 -20z') + ears + paw(0, -18) + paw(0.18, -16) + ov(col, 3, -26.6, 6, 5.4) + tint(CREAM, 'M5 -23.6Q9 -24 8.8 -26.4Q6 -26 5 -23.6z') + spot('#C2566A', 8.8, -26.6, 1.2) + blink(2400, eye(4.6, -28, 1.6), [4.6, -28]);
    const down = move([[0, 0, 0, 0], [50, 0, 0, 4], [100, 0, 0, 0]], rope(col, 2, 'M3 -8L5 -1.6') + at(0, -4, ov(PAPER, -9, -8, 3) + sh(col, 'M-9 -2Q-11 -14 -2 -14Q5 -14 6 -7L5 -2z') + sh(col, 'M4 -18Q-6 -31 -8 -27Q-7 -19 3 -14z') + tint(COAL, 'M-7.2 -26.4Q-6.6 -29.2 -3 -25.4L-4.6 -20.6Q-6.8 -23 -7.2 -26.4z') + ov(col, 7, -14.6, 5.8, 5) + tint(CREAM, 'M8.6 -11.6Q12.6 -12 12.4 -14Q10 -14 8.6 -11.6z') + spot('#C2566A', 12.6, -14.6, 1.2) + eye(8.4, -16, 1.5)) + rope(col, 2.6, 'M-3 -8L-9 -5L-6 -1.8L0 -1.8'), { ms: 1300, late: ph });
    return poses([[0, down], [3.6, tall], [8.8, down], [11, tall], [15.2, down]]);
  };
  const F = [[0, 0, 0, 0], [3.5, 0, 0], [3.7, 0, -3], [3.9, 1, 0], ...rep(4.6, 0.72, 5, [[0, 1, 0, -3], [0.36, -1, -2, 3]]), [8.6, 0, 0, 0], [8.9, -1, 0], [10.9, -1, 0], [11.1, 0, -3], [11.3, 1, 0], ...rep(11.6, 0.72, 4, [[0, 1, 0, -3], [0.36, -1, -2, 3]]), [15, 0, 0, 0]];
  return life(shade(20) + at(-13, 0, move(F, hare('#B98A5A', 0))) + at(13, 0, move(F.map(([t, x, y, a]) => [t, x == null ? x : -x, y, a]).map(f => f), move([[16.6, 0, 0, 0, 1, 1], [16.8, 0, 0, 0, -1, 1], [18.4, 0, 0, 0, -1, 1]], hare('#D6A871', 0.5))), ' scale(-1 1)')) + [5, 6.2, 7.4, 11.8, 13, 14.2].map((t, i) => puff(i % 2 ? -2 : 2, -22, 1.7, t, i % 2 ? -4 : 4, -10, 0.9, CREAM)).join('') + dust(0, 3.9, 16) + dust(0, 11.3, 16);
}, 5.2);
add('la-magpie', 'Magpie and mirror', 'A magpie knows itself in a mirror, a feat of cognition that few birds can match.', 'cognition', 'https://en.wikipedia.org/wiki/Eurasian_magpie', 21000, [-24, -33, 24, 4], [0.75, 3.3], () => {
  const bird = ln(INK, 3.6, 'M-1 -6L-1 0L2 0M3 -6L3 0L6 0') + sh('#2F6E8F', 'M-7 -13L-21 -8Q-22 -5 -18 -5L-5 -8z') + sh(COAL, 'M-9 -11Q-7 -18 2 -20Q2 -27 9 -27Q14 -26 14 -21L12 -14Q8 -5 0 -5Q-8 -6 -9 -11z') + tint(PAPER, 'M9 -12Q7 -6 0 -6Q-3 -7 -4 -8Q4 -8 9 -12z') + ov(PAPER, 0, -14.4, 4.4, 2.8, -20).replace('/>', ' stroke-width="1.4"/>') + sh(DEEP, 'M-9 -11Q-6 -14 -2 -13Q-3 -8 -8 -9z');
  const beak = sh(STONE, 'M13.4 -24L20 -21L13.4 -20z'), look = blink(2300, spot(PAPER, 9.8, -22.6, 1.7) + spot(INK, 10.2, -22.6, 1), [10, -22.6]);
  const mag = bird + beak + look, dot = spot(YELLOW, 6.6, -18, 1.9);
  const glass = 'M7 -3L7 -24Q7 -32 14.6 -32Q22 -32 22 -24L22 -3z', id = `${ID}-c${n++}`;
  // sees the spot in the glass, cranes, then brushes it off itself
  const N = (dx) => [[0, 0, 0, 0], [3, 0, 0, 0], [3.4, 0, 0, 12], [4.4, 0, 0, 12], [4.8, 0, 0, -10], [6, 0, 0, -10], [6.4, 0, 0, 0], ...rep(7, 0.8, 2, [[0, 0, 0, 0], [0.2, 0, -3, 0], [0.4, 0, 0, 0]]), [9, 0, 0, 0], [9.4, -1, 0, 14], [10.8, -1, 0, 14], [11.2, 0, 0, 0], [15.6, 0, 0, 0], ...rep(15.8, 0.7, 3, [[0, 0, 0, 0], [0.2, 0, -4, -6], [0.4, 0, 0, 0]]), [18, 0, 0, 0]];
  const scratch = cut(11.8, 14.6, move([[0, 0, 0, -8], [50, 0, 0, 16], [100, 0, 0, -8]], ln(INK, 3.4, 'M2 -8L7 -12L6.6 -16'), { ms: 240, pin: [2, -8] }));
  const spotOn = move([[13.6, 0, 0, 0, 1, 1, 1], [14.6, -7, 14, 0, 1, 1, 1], [15.4, -7, 14, 0, 1, 1, 0]], dot);
  const own = move(N(), mag + spotOn + scratch, { pin: [1, 0] });
  const other = move(N(), mag + spotOn, { pin: [1, 0] });
  const mirror = `<clipPath id="${id}"><path d="${glass}"/></clipPath>` + sh(ICE, glass) + `<g clip-path="url(#${id})">${dim(0.85, at(26, -1, big(0.86, other), ' scale(-1 1)'))}</g>` + ln(PAPER, 1.6, 'M16 -28L19 -23M17.4 -29L20 -25') + ln(INK, 5.6, glass + 'M6 0L7 -4M23 0L22 -4') + ln(YELLOW, 2.4, glass + 'M6 0L7 -4M23 0L22 -4');
  return life(shade(20) + mirror + at(-11, 0, own)) + bang(-15, -28, 6.5, 0.8) + note(-12, -30, 16.4, -4, -5);
}, 6.2);
add('la-capybara', 'Capybara', 'A capybara is so amiable that birds hop up and use its back as a perch.', 'amiable', 'https://en.wikipedia.org/wiki/Capybara', 21000, [-24, -44, 24, 3], [0.86, -0.9], () => {
  const HIDE = '#B07F52';
  const legs = [-11, -6, 4, 9].map(x => rope(HIDE, 3.4, `M${x} -6L${x} -2.6`)).join('');
  const body = sh(HIDE, 'M-15 -10Q-16 -23 -3 -23Q9 -23 12 -15Q12 -4 2 -4L-8 -4Q-15 -4 -15 -10z') + ln(BARK, 1.4, 'M-10 -16L-12 -13M-5 -19L-7 -16M0 -18L-2 -15M-7 -10L-9 -8');
  const chew = move([[0, 0, 0], [50, 0.6, 0.9], [100, 0, 0]], sh('#9C6D45', 'M13 -21L20 -21Q23.6 -20 23 -14Q22 -10 18 -10L12 -11z') + ln(INK, 1.2, 'M22 -18.6L20 -17.6M15 -12.6Q18 -14 21.6 -13') + ln(LEAF, 1.8, 'M18 -11.6L22 -8M18 -11.6L20 -7.4'), { ms: 640 });
  const head = move([[8, 0, 0, 0], [8.6, 0, -1, -8], [10, 0, -1, -8], [10.6, 0, 0, 0], [15.6, 0, 0, 0], [16, 0, 1, 8], [19, 0, 1, 8]], ov(HIDE, 7, -26, 2.2, 2.6) + sh(HIDE, 'M3 -14Q2 -27 10 -27L18 -23.6Q20 -17 17 -11Q14 -9 10 -9Q5 -9 3 -14z') + chew + poses([[0, blink(2900, eye(11.6, -20.4, 1.7), [11.6, -20.4])], [16, ln(INK, 1.7, 'M9.6 -20Q11.6 -18.4 13.6 -20')]]) + ov(HIDE, 4.6, -24.6, 2.4, 2.8), { pin: [5, -14] });
  const bird = (col, wing) => sway(3, 0.6, 900, ln(INK, 1.3, 'M-1 -2L-1 1M1.4 -2L1.4 1') + sh(col, 'M-4 -4L-9 -3L-5 -7Q-2 -9 0 -9Q1 -13 4 -12.6Q7 -12 7 -9Q7 -3 1 -2Q-3 -2 -4 -4z') + sh(ORANGE, 'M6.6 -10.6L10.4 -9L6.8 -8z') + spot(INK, 4.6, -10, 1) + flap(1, wing ? -0.8 : 0.9, wing ? 160 : 1200, tint(COAL, 'M-4 -6Q-1 -9 2 -6Q0 -3 -4 -4z'), [0, -6]));
  // one after another they come down; the last lands on its head
  const land = (t, x, y, col, s, off) => move([[t, x - 7 * s, y - 9, 0, s, 1, 0], [t + 0.3, x - 6 * s, y - 8, 0, s, 1, 1], [t + 1, x - 1.5 * s, y - 2], [t + 1.2, x, y, 0, s, 1], [off, x, y, 0, s, 1, 1], [off + 0.2, x, y - 2, 0, s, 1], [off + 0.9, x + 5 * s, y - 7, 0, s, 1, 1], [off + 1.3, x + 7 * s, y - 9, 0, s, 1, 0]], cut(t, t + 1.2, bird(col, 1)) + cut(t + 1.2, off + 0.1, bird(col, 0)) + cut(off + 0.1, off + 1.4, bird(col, 1)));
  const hold = move([[2.7, 0, 0, 0, 1, 1], [2.85, 0, 0, 0, 1.02, 0.95], [3.1, 0, 0, 0, 1, 1], [5.2, 0, 0, 0, 1, 1], [5.35, 0, 0, 0, 1.02, 0.95], [5.6, 0, 0, 0, 1, 1], [8, 0, 0, 0, 1, 1], [8.15, 0, 0, 0, 1.02, 0.95], [8.4, 0, 0, 0, 1, 1]], legs + body + head);
  return life(shade(17) + hold + land(1.5, -9, -22, YELLOW, 1, 18.4) + land(4, 0, -23, SKY, -1, 17.8) + land(6.8, 9.6, -27, CORAL, 1, 17.2));
}, 11);
add('la-giraffe', 'Giraffe', 'Cardiovascular marvel: a giraffe’s heart pumps at about twice the pressure ours needs.', 'cardiovascular', 'https://en.wikipedia.org/wiki/Giraffe', 22000, [-24, -41, 24, 3], [0.82, -1.6], () => {
  const HIDE = '#F1C25B', PATCHES = '#B8692E';
  const front = s => move([[3, 0, 0, 0], [3.6, 0, 0, s * 13], [4.4, 0, 0, s * 13], [5, 0, 0, s * 26], [14, 0, 0, s * 26], [14.6, 0, 0, s * 10], [15, 0, 0, 0]], rope(HIDE, 2.2, `M${5 + s * 1.6} -15L${5 + s * 1.6} -2.4`) + ln(COAL, 3, `M${5 + s * 1.6} -2L${5 + s * 1.6} -1.4`), { pin: [5 + s * 1.6, -15] });
  const hind = rope(HIDE, 2.2, 'M-8 -13L-8.4 -2.4') + rope(HIDE, 2.2, 'M-4 -13L-4 -2.4') + ln(COAL, 3, 'M-8.4 -2L-8.4 -1.4M-4 -2L-4 -1.4');
  const tail = sway(12, 0, 1000, ln(INK, 1.8, 'M-10 -18Q-14 -14 -13 -9') + spot(COAL, -13, -8, 1.7, 2.4), [-10, -18]);
  const body = sh(HIDE, 'M-11 -14Q-11 -20 -4 -20.6L6 -24Q11 -20 9 -14Q6 -10 -2 -11Q-11 -10 -11 -14z') + tint(PATCHES, 'M-8 -18L-5 -19L-4 -16L-7 -15zM-2 -19L2 -20L3 -16L-1 -15zM-5 -14L-2 -14.4L-2 -12L-5 -12zM4 -20L7 -21L8 -17L5 -16z');
  const neck = tint(HIDE, 'M3 -17L6 -39L10.6 -39L10 -16z') + ln(INK, 2, 'M3 -17L6 -39L10.6 -39L10 -16') + tint(PATCHES, 'M5.6 -34L9 -35L9.6 -31.6L6 -31zM5 -29L8 -28.6L8.6 -25L5 -25.6zM6 -23L9.4 -22L9 -19L5 -20z') + ln(BARK, 2, 'M3.4 -20L6 -38');
  const head = move([[2.6, 0, 0, 0], [5, 0, 0, 0], [6, 0, 0, -48], [13.4, 0, 0, -48], [14.8, 0, 0, 0], ...rep(15.6, 0.5, 5, [[0, 0, 0, 0], [0.25, 0, 0, 7]]), [18.4, 0, 0, 0]], ln(INK, 4, 'M7 -42L6.6 -46M10 -42L10.4 -46') + ln(HIDE, 1.6, 'M7 -42L6.6 -46M10 -42L10.4 -46') + spots(COAL, 1.7, [[6.5, -46.6], [10.5, -46.6]]) + sh(HIDE, 'M6 -40L1 -42L5 -43z') + sh(HIDE, 'M5 -38Q5 -43 10 -43Q14 -42 19 -36Q18 -33 14 -34L7 -34.6z') + tint(CREAM, 'M15.6 -39L18.4 -36Q17.6 -34 14.6 -34.8z') + spot(INK, 17, -36.6, 0.8) + blink(2500, eye(10.6, -39.6, 1.6), [10.6, -39.6]), { pin: [8, -39] });
  // legs apart in two goes, then all that neck comes down to drink
  const bow = move([[4.8, 0, 0, 0], [6.4, 0, 2, 94], [7.4, 0, 2, 91], ...rep(7.6, 0.9, 6, [[0, 0, 2, 91], [0.45, 0, 2, 94]]), [13.2, 0, 2, 92], [14.6, 0, 0, -8], [15.2, 0, 0, 0]], neck + head, { pin: [6, -18] });
  const dip = move([[3, 0, 0, 0], [5, 0, 4, 6], [14, 0, 4, 6], [15, 0, 0, 0]], tail + body, { pin: [-6, -13] });
  const bowl = ov(SKY, 15.6, -4.4, 5.4, 1.7), lip = sh(STONE, 'M10.2 -4.4Q15.6 -1.6 21 -4.4L19 1L12.2 1z');
  return life(at(-9, 0, shade(17, 4) + front(-1) + front(1) + hind + dip + at(15, 0, bowl) + bow + at(15, 0, lip) + [8, 9.8, 11.6].map((t, i) => puff(31, -6, 1.3, t, i % 2 ? 3 : -5, -6, 0.7, SKY)).join(''))) + move([[15.6, 0, 0, 0, 0, 0, 0], ...rep(15.7, 0.5, 5, [[0, 0, 0, 0, 0.8, 0.8, 1], [0.2, 0, 0, 0, 1.25, 1.25, 1]]), [18.4, 0, 0, 0, 0, 0, 0]], at(-14, -31, sh(RED, heart)), { pin: [-14, -31] });
}, 2);
add('la-beaver', 'Beaver', 'An assiduous gnawer, the beaver never wears its teeth out: they keep growing all its life.', 'assiduous', 'https://en.wikipedia.org/wiki/Beaver', 20000, [-24, -38, 24, 3], [0.8, -1.9], () => {
  const COATB = '#8A5A3A';
  const tail = move([[7.8, 0, 0, 0], ...rep(8, 0.5, 3, [[0, 0, 0, 0], [0.2, 0, 0, 26], [0.36, 0, 0, 0]]), [9.8, 0, 0, 0], [16, 0, 0, 0], ...rep(16.2, 0.5, 4, [[0, 0, 0, 0], [0.2, 0, 0, 26], [0.36, 0, 0, 0]]), [18.4, 0, 0, 0]], sh('#5A4A52', 'M-10 -4Q-16 -9 -22 -5Q-24 -1 -19 0Q-13 1 -9 -1z') + ln(INK, 1, 'M-20 -5L-16 -1M-16 -6L-12 -1M-21 -2L-17 -6M-17 0L-13 -5'), { pin: [-9, -2] });
  const bite = T => move(T, ov(COATB, -6, -28, 2.6) + sh(COATB, 'M-8 -20Q-8 -30 1 -30Q8 -29 11 -23Q10 -18 3 -17Q-6 -16 -8 -20z') + ov('#B98A5E', 7, -21, 4.6, 3.6) + spot(INK, 10.4, -24, 2, 1.6) + sh(ORANGE, 'M7 -18L10.4 -18.4L10.4 -14L7.4 -14z').replace('/>', ' stroke-width="1.4"/>') + blink(2600, eye(3, -25, 1.7), [3, -25]), { pin: [-3, -20] });
  const gn = (a, k) => rep(a, 0.32, k, [[0, 0, 0, 6], [0.16, 2, 1, 14]]);
  const head = bite([[1.4, 0, 0, 0], ...gn(1.6, 8), [4.4, 0, 0, 0], [5, 0, 0, -10], [5.6, 0, 0, 0], ...gn(5.8, 6), [7.8, 0, 0, -8], [9.8, 0, 0, -8], [10.4, 0, 0, 0], ...gn(10.6, 8), [13.4, 0, 0, 0], [14, 0, 0, -16], [15.6, 0, 0, -10], [16, 0, 0, 0]]);
  const body = sh(COATB, 'M-11 -3Q-12 -19 -2 -21Q7 -19 6 -4Q0 0 -11 -3z') + rope('#5A4A52', 2.6, 'M-2 -1L5 -1') + ln(BARK, 1.4, 'M-7 -12L-9 -9M-3 -9L-5 -6');
  const arm = rope(COATB, 2.4, 'M1 -14L9 -12');
  // the stump gets thinner in three stages, then the top comes down
  const stump = k => sh('#C99A68', `M12 0L12 -5L${12 + k * 1.5} -10L12 -14L12 -15L20 -15L20 -14L${20 - k * 1.5} -10L20 -5L20 0Q16 2 12 0z`) + tint(CREAM, `M${12.8 + k * 1.2} -7.6L${12.9 + k * 1.5} -10L${12.8 + k * 1.1} -12.6L${19.2 - k * 1.1} -12.6L${19 - k * 1.5} -10L${19.2 - k * 1.2} -7.6z`) + ln(BARK, 1.2, 'M14 -3L14 -1M17.6 -4L17.6 -1');
  const top = sh('#C99A68', 'M12 -14L12 -26L20 -27L20 -14Q16 -13 12 -14z') + ov(CREAM, 16, -26.6, 4, 1.7) + ln(BARK, 1.2, 'M14.4 -23L14.4 -18M17.8 -23L17.8 -17') + sh(LEAF, 'M12 -22Q6 -27 5 -21Q8 -18 12 -21z');
  const fell = move([[4.2, 0, 0, 0], [4.4, 0, 0, 2], [7.7, 0, 0, 2], [13.2, 0, 0, 2], [13.6, 0, 0, -3], [13.9, 0, 0, 4], [14.6, -2, 6, 92, 1, 1, 1, 'ease-in'], [14.75, -2, 5, 88], [14.9, -2, 6, 90], [16.2, -2, 6, 90, 1, 1, 1], [16.8, -2, 6, 90, 1, 1, 0]], top, { pin: [18, -11] });
  const chips = [1.8, 2.6, 3.4, 6, 6.9, 10.8, 11.6, 12.4].map((t, i) => puff(11, -11, 1.5, t, -4 - i % 3 * 3, i % 2 ? 7 : -5, 0.7, CREAM)).join('');
  const stub = sh('#C99A68', 'M12 0L12 -5L15 -9.6L16 -8L17.4 -9.8L20 -5L20 0Q16 2 12 0z') + tint(CREAM, 'M13 -5L15 -8.4L16 -7L17.4 -8.4L19 -5z');
  return life(at(-3, 0, shade(19) + tail + body + poses([[0, stump(0)], [2.8, stump(1)], [6.8, stump(1.7)], [11.8, stump(2.2)], [13.7, stub]]) + fell + head + arm + chips)) + bang(-4, -32, 14, 0.8);
}, 3);
add('la-frogs', 'Poison frog and tadpole', 'A strawberry poison frog must commute: she carries her tadpoles on her back to a pool of water.', 'commute', 'https://en.wikipedia.org/wiki/Strawberry_poison-dart_frog', 20000, [-24, -33, 24, 4], [0.89, 2.9], () => {
  const HOT = '#E4432F', BLUE = '#3E5FC4';
  const hind = up => rope(BLUE, 3, up ? 'M-7 -5L-13 -3L-17 -1' : 'M-7 -5L-12 -9L-10 -2L-15 -1.6'), fore = up => rope(BLUE, 2.4, up ? 'M5 -6L11 -2' : 'M5 -6L7 -2L10 -1.6');
  const frog = up => hind(up) + sh(HOT, 'M-12 -5Q-10 -13 0 -14Q4 -19 10 -17Q16 -14 14 -9Q10 -4 0 -3.6Q-9 -2 -12 -5z') + tint(CORAL, 'M13 -9Q9 -5 1 -4.6Q7 -7 13 -9z') + spots(INK, 1, [[-6, -8], [-2, -11], [2, -8], [6, -12]]) + move([[0, 0, 0, 0, 1, 1], [50, 0, 0, 0, 1.25, 1.2], [100, 0, 0, 0, 1, 1]], tint('#F27A62', 'M7 -8Q11 -10 13.4 -9Q11 -5.6 7 -8z'), { ms: 520, pin: [9, -8] }) + ov(HOT, 8.6, -16.6, 3.4, 3.4) + blink(2300, eye(9.2, -16.8, 2), [9, -16.8]) + ln(INK, 1.2, 'M8 -10Q12 -10 14 -11.4') + fore(up);
  const tad = at(-1, -14, sway(6, 0, 420, ln(INK, 2.6, 'M-1 -1.4Q-5 -5 -8 -1.4T-13 0') + ov(COAL, 0, -1, 2.8, 2.3).replace('/>', ' stroke-width="1.4"/>'), [0, 0]));
  const HOP = (t, a, b, h) => [[t, a, 0, 0, 1, 0.8], [t + 0.12, a, -2, -14, 1, 1, 1, 'ease-out'], [t + 0.38, (a + b) / 2, -h, 0, 1, 1, 1, 'ease-in'], [t + 0.64, b, -1, 12, 1, 1], [t + 0.72, b, 0, 0, 1, 0.8], [t + 0.9, b, 0, 0, 1, 1]];
  const J = [[1.6, -9, -6, 8], [3.6, -6, -3, 9], [6, -3, -1, 9]], K = [[13.6, -5, -7, 8], [15.2, -7, -9, 8]];
  const fr = [[0, -9, 0], ...J.flatMap(j => HOP(...j)), [8, -1, 0, 0], [8.6, -2, -3, -16], [9.6, -2, -3, -16], [10.2, -1, 0, 0], [12.7, -1, 0, 0], [13.3, -5, 0, 0], ...K.flatMap(j => HOP(...j))];
  // the pool is a rain-filled leaf cup; in goes the passenger, and round it swims
  const cup = sh(LEAF, 'M9 1Q5 -6 8 -8Q14 -5 19 -8Q23 -6 19 1Q14 3 9 1z'), water = ov(SKY, 14, -6, 5.6, 1.9), rim = sh(LIME, 'M8 -8Q8 -3 14 -3Q20 -3 20 -8Q24 -5 19 1Q14 3 9 1Q5 -4 8 -8z') + ln(LEAF, 1.2, 'M14 -2L14 1M10 -3L11 0M18 -3L17 0');
  const ride = cut(0, 8.9, tad), slide = move([[8.84, -3, -14, 0, 1, 1, 0], [8.9, -3, -14, 0, 1, 1, 1], [9.4, 6, -17, 20], [9.8, 14, -8, 80, 1, 1, 1], [9.86, 14, -8, 80, 1, 1, 0]], big(0.9, ln(INK, 2.4, 'M-1 0Q-5 -1 -9 1') + ov(COAL, 0, 0, 3, 2.5).replace('/>', ' stroke-width="1.4"/>') + spot(PAPER, 1, -0.6, 0.7)));
  const swim = move([[10.6, 14, -6, 0, 1, 1, 0], [11, 14, -6.6, 0, 1, 1, 1], ...rep(11.2, 1.6, 5, [[0, 11.6, -6.6, 0, -1, 1], [0.7, 11.6, -6.6, 0, -1, 1], [0.8, 16.4, -6.6, 0, 1, 1], [1.5, 16.4, -6.6, 0, 1, 1]])], spot(COAL, 0, 0, 2.4, 1.7) + eye(1, -0.6, 0.8));
  const air = [...J, ...K].flatMap(([t]) => [[t + 0.1, frog(1)], [t + 0.66, frog(0)]]);
  return life(shade(19) + cup + water + swim + move(fr, poses([[0, frog(0)], ...air]) + ride, { pin: [0, -4] }) + slide + rim) + [0, 1, 2].map(i => puff(14, -8, 1.5, 9.8 + i * 0.05, (i - 1) * 6, -9, 0.7, SKY)).join('') + move([[11.6, 0, 0, 0, 0.3, 0.3, 0], [12, 0, -3, 0, 1, 1, 1], [13, 0, -8, 0, 1.1, 1.1, 0]], at(3, -22, sh(RED, heart)), { pin: [3, -22] });
}, 5);
add('la-emu', 'Emu dad and chicks', 'An abstinent dad: while an emu sits on the eggs for eight weeks, he hardly eats or drinks.', 'abstinent', 'https://en.wikipedia.org/wiki/Emu', 21000, [-24, -41, 24, 4], [0.81, -1.3], () => {
  const SHAG = '#8A6A52', SP = [[0.6, 3], [14, 17.6]];
  const legs = [[-6, 1], [0, -1]].map(([x, s]) => step(SP, ln(INK, 4.4, `M${x} -13L${x} 0L${x + 4} 0`) + ln(STONE, 1.8, `M${x} -13L${x} 0L${x + 4} 0`), [x, -13], s, 22)).join('');
  const plume = sh(SHAG, 'M-18 -12L-15 -14L-19 -17L-14 -19Q-10 -28 0 -26Q9 -24 7 -16L4 -12L2 -9L-1 -12L-4 -8L-7 -11L-10 -8L-12 -11L-16 -8z') + ln(BARK, 1.4, 'M-12 -18L-14 -14M-7 -21L-9 -16M-2 -22L-3 -17M2 -19L1 -15');
  const neck = 'M4 -20Q10 -28 7 -36';
  const head = T => move(T, ln(INK, 6.8, neck) + ln('#6C87B8', 3.4, neck) + sh(COAL, 'M2 -38Q3 -45 9 -44Q14 -42 13 -37Q8 -34 4 -36z') + ln(INK, 1.4, 'M4 -43L1 -46M6 -44L5 -48M9 -44L10 -47') + sh(STONE, 'M12.6 -41L19 -38L12.6 -36.6z') + blink(2300, eye(9.6, -40, 1.8).replace(INK, ORANGE) + spot(INK, 9.8, -40, 0.9), [9.6, -40]), { pin: [4, -21] });
  const nod = head([[3, 0, 0, 0], [3.6, 0, 0, -10], [4.6, 0, 0, 12], [5.6, 0, 0, 0], [7.4, 0, 0, 0], [8, 0, 2, 88], ...rep(8.4, 0.8, 2, [[0, 0, 2, 88], [0.4, 0, 2, 80]]), [10.4, 0, 0, 0], ...rep(11, 0.7, 3, [[0, 0, 0, -6], [0.35, 0, 0, 6]]), [13.4, 0, 0, 0]]);
  const chick = (flapping) => ln(INK, 1.4, 'M-1.6 -3L-1.6 0L0 0M1.4 -3L1.4 0L3 0') + sh(CREAM, 'M-6 -4Q-6 -9 0 -9Q1 -14 5 -13.6Q9 -13 8 -9Q7 -2 1 -2Q-5 -2 -6 -4z') + ln(BARK, 1.5, 'M-5 -5.6Q-1 -8 3 -5M-3.6 -3.6Q0 -5 3 -3.4M3 -12.6L4 -9') + sh(ORANGE, 'M7.6 -12L11 -10.4L7.6 -9.6z') + spot(INK, 5.8, -11.4, 1) + (flapping || '');
  const hop = (t, k) => rep(t, 0.4, k, [[0, 0, 0, 0], [0.2, 0, -3, -6]]);
  const A = move([[0, -5], [3, -2], [14, -2], [17.6, -6]], move([[0, 0, 0, 0], ...hop(0.6, 6), [3.2, 0, 0], [5, 0, 0], ...hop(5.2, 4), [7, 0, 0], ...hop(14, 9), [18, 0, 0, 0]], chick()));
  const B = move([[0, 0], [3, 0], [6, 0], [7, 5], [10.6, 5], [11.4, 0], [14, 0], [17.6, 0]], move([[0, 0, 0, 0], ...hop(0.8, 5), [3.2, 0, 0], ...hop(6, 3), [7.6, 0, 0], [10.6, 0, 0], ...hop(10.7, 2), [12, 0, 0], ...hop(14.2, 8), [18, 0, 0, 0]], chick()));
  return life(shade(19) + at(0, 0, move([[0.6, -5], [3, -2], [14, -2], [17.6, -5]], move([[0, 0, 0], ...rep(0.6, 0.6, 4, [[0, 0, 0], [0.3, 0, -1]]), [3, 0, 0], ...rep(14, 0.6, 6, [[0, 0, 0], [0.3, 0, -1]]), [17.8, 0, 0]], legs + plume + nod))) + at(-13, 1, A) + at(11, 1, B)) + move([[8.8, 0, 0, 0, 0.3, 0.3, 0], [9.2, 0, -2, 0, 1, 1, 1], [10.6, 0, -7, 0, 1, 1, 0]], at(2, -26, sh(RED, heart)), { pin: [2, -26] });
}, 8.8);
add('la-ferret', 'Dancing ferret', 'An excited ferret goes berserk: it leaps about with an arched back, and often crashes into things.', 'berserk', 'https://en.wikipedia.org/wiki/Weasel_war_dance', 19000, [-24, -30, 24, 4], [0.76, 2.4], () => {
  const WOOL = '#E9D8B4', MASK = '#6B4F43';
  const face = sh(WOOL, 'M-5 1Q-7 -8 1 -8Q7 -7 11 -1Q10 3 4 3Q-3 5 -5 1z') + tint(MASK, 'M0 -5.6Q5 -6 8 -2.4Q4 0 0 -1z') + ov(WOOL, -3.4, -6.6, 2.4) + spot(PINK, 10.4, -1, 1.5) + eye(4.4, -3.4, 1.4) + ln(INK, 1, 'M7 1.6Q5 2 4 1');
  const tail = (x, y, a) => at(x, y, sway(16, 0, 220, sh(MASK, 'M2 -2Q-6 -6 -13 -3Q-15 0 -12 2Q-5 3 2 2z') + ln(INK, 1, 'M-10 -4L-11 -6M-6 -5L-6 -7M-9 2L-10 4M-5 2.6L-5 4.6'), [0, 0]), ` rotate(${a})`);
  const foot = (x, y, dx = 1) => rope(MASK, 2.6, `M${x} ${y}L${x + dx} -1.6`);
  const long = tail(-13, -7, 0) + foot(-10, -5) + foot(-6, -5) + foot(5, -5) + foot(9, -5) + sh(WOOL, 'M-14 -7Q-13 -13 -3 -12Q6 -14 11 -11Q12 -5 5 -4Q-4 -5 -10 -4Q-15 -4 -14 -7z') + at(11, -12, face);
  const arch = tail(-8, -7, 24) + foot(-7, -5, -1) + foot(-4, -5) + foot(5, -5, -1) + foot(8, -5) + sh(WOOL, 'M-10 -4Q-12 -22 1 -23Q12 -22 10 -5Q8 -3 4 -5Q4 -13 0 -13Q-4 -13 -4 -5Q-7 -2 -10 -4z') + at(9, -10, face, ' rotate(24)');
  const ball = ov(RED, 0, -5, 5, 5) + ln(PAPER, 1.6, 'M-4.6 -6Q0 -3 4.6 -6') + spot(PAPER, -1.6, -7.6, 1);
  const hops = (t, xs, s) => xs.flatMap((x, i) => [[t + i * 0.42, i ? xs[i - 1] : xs[0], 0, 0, s, 0.85, 1, 'ease-out'], [t + i * 0.42 + 0.2, (x + (i ? xs[i - 1] : x)) / 2, -9 - i % 2 * 3, i % 2 ? 12 : -12, s, 1.05, 1, 'ease-in'], [t + i * 0.42 + 0.4, x, 0, 0, s, 0.85]]);
  const fr = [[0, -5, 0, 0, 1, 1], [1, -5, 0, 0, 1, 1], [2.4, -2, 0, 0, 1, 1], [3, -2, 0, 0, 1, 1], ...hops(3.3, [0, -3, -6, -4], 1), [5.2, -4, 0, 0, 1, 1], ...hops(5.5, [-6, -2, 2, 4, 6], -1), [7.7, 6, 0, 0, -1, 1], ...hops(8, [4, 0, -3, 0, 3], 1), [10.2, 4, -6, 40, 1, 1], [10.5, 5, -10, 180, 1, 1], [10.8, 3, 0, 350, 1, 1], [11, 2, 0, 360, 1, 1], [11.05, 2, 0, 0, 1, 1], [12, 2, 0, 0, 1, 1], ...hops(12.6, [0, -3, 1, -2], -1), [14.4, -2, 0, 0, 1, 1], [16, -2, 0, 0, 1, 1], [17.6, -5, 0, 0, 1, 1]];
  const toy = move([[2, 16, 0, 0], [2.4, 16, 0, 0], [3, 18, 0, 90], [7.4, 18, 0, 90], [10.3, 18, 0, 90], [10.5, 15, -16, -60], [10.9, 17, 0, -160], [11.1, 17, -4, -200], [11.3, 18, 0, -240], [15.4, 18, 0, -240], [16, 17, 0, -200]], ball, { pin: [0, -5] });
  return life(shade(19) + move(fr, poses([[0, long], [2.9, arch], [11, long], [12.5, arch], [14.4, sway(1, 0.6, 900, long)]]), { pin: [0, -8] }) + toy) + [3.7, 6, 8.4, 10.8, 13].map((t, i) => dust([0, -2, 4, 6, 0][i], t, 10)).join('');
}, 3.5);
add('la-peacock', 'Peacock', 'To captivate a peahen, a peacock fans out his train and shivers it until it rustles.', 'captivate', 'https://en.wikipedia.org/wiki/Indian_peafowl', 21000, [-24, -31, 24, 3], [0.69, 0], () => {
  const TEAL = '#2C9C8A', INDIGO = '#3551B8';
  const eyeSpot = (a, r, k = 1) => { const x = Math.cos(a) * r, y = Math.sin(a) * r; return at(x, y, ov(YELLOW, 0, 0, 3 * k, 3.4 * k).replace('/>', ' stroke-width="1.2"/>') + spot(TEAL, 0, 0.3, 2 * k) + spot(INDIGO, 0, 0.7, 1.2 * k), ` rotate(${n1(a * 180 / Math.PI + 90)})`); };
  // nine plumes opening out from the middle one after another, like a hand of cards
  const plume = (i, j) => { const a = (i - 4) * 21, shut = [-99 - i * 0.6, 0.62, [1, 0.73, 0.47][Math.floor(j / 3)]]; return move([[3.4, 0, 0, ...shut], [3.5, 0, 0, ...shut], [5.4, 0, 0, a + 4, 1, 1], [5.8, 0, 0, a, 1, 1], ...rep(7, 0.16, 12, [[0, 0, 0, a - 1.6, 1, 1], [0.08, 0, 0, a + 1.6, 1, 1]]), [9.2, 0, 0, a, 1, 1], ...rep(12, 0.16, 14, [[0, 0, 0, a - 1.6, 1, 1], [0.08, 0, 0, a + 1.6, 1, 1]]), [14.6, 0, 0, a, 1, 1], [17, 0, 0, a, 1, 1], [18.4, 0, 0, ...shut]], sh(i % 2 ? '#3FAE6A' : '#4DBE7A', 'M-1 0L-6 -23Q-6 -31 0 -31.6Q6 -31 6 -23L1 0z') + ln(INK, 1, 'M0 -4L0 -17') + eyeSpot(-Math.PI / 2, 25) + eyeSpot(-Math.PI / 2, 15.6, 0.6)); };
  const fan = at(0, -10, [0, 8, 1, 7, 2, 6, 3, 5, 4].map(plume).join(''));
  const legs = ln(INK, 3.6, 'M-2.4 -6L-2.4 0L-5 0M2.4 -6L2.4 0L5 0') + ln(TAN, 1.4, 'M-2.4 -6L-2.4 0L-5 0M2.4 -6L2.4 0L5 0');
  const wing = s => move([[4.8, 0, 0, 0], [5.6, 0, 0, s * -24], ...rep(7, 0.32, 6, [[0, 0, 0, s * -28], [0.16, 0, 0, s * -20]]), [9.2, 0, 0, s * -24], [17.4, 0, 0, s * -24], [18.4, 0, 0, 0]], sh('#B98A5E', `M${s * 4} -14Q${s * 10} -13 ${s * 9} -5Q${s * 5} -5 ${s * 4} -9z`), { pin: [s * 4, -13] });
  const bird = legs + wing(-1) + wing(1) + sh(INDIGO, 'M-6 -9Q-7 -15 -2.6 -18L-2.6 -24L2.6 -24L2.6 -18Q7 -15 6 -9Q4 -4 0 -4Q-4 -4 -6 -9z') + ln(SKY, 1.3, 'M-3.6 -10Q-2 -8.6 0 -10Q2 -8.6 3.6 -10M-2 -13Q0 -11.6 2 -13') + move([[2, 0, 0, 0], [2.4, 0, 0, -12], [3, 0, 0, 0], [9.6, 0, 0, 0], [10, 0, 0, -14], [10.8, 0, 0, -14], [11.2, 0, 0, 14], [11.8, 0, 0, 14], [12.2, 0, 0, 0], [15, 0, 0, 0], [15.4, 0, 2, 0], [15.8, 0, 0, 0]], ln(INK, 1.3, 'M0 -30L-4 -35M0 -30L0 -36M0 -30L4 -35') + spots(SKY, 1.6, [[-4, -35], [0, -36.4], [4, -35]]) + ov(INDIGO, 0, -26, 4.8, 4.6) + tint(PAPER, 'M-4 -27.6Q-2 -29.4 -0.8 -27Q-2 -24 -4 -25zM4 -27.6Q2 -29.4 0.8 -27Q2 -24 4 -25z') + eye(-2.3, -26.6, 1.1) + eye(2.3, -26.6, 1.1) + sh(STONE, 'M-1.6 -25L1.6 -25L0 -21.6z').replace('/>', ' stroke-width="1.4"/>'), { pin: [0, -22] });
  return life(shade(17) + move([[0, 0, 0, 0], ...rep(12, 1.3, 2, [[0, 0, 0, 0], [0.4, 0, 0, -4], [0.9, 0, 0, 4]]), [14.8, 0, 0, 0]], fan + bird, { pin: [0, 0] }));
}, 8);
add('la-chinchilla', 'Chinchilla in the dust', 'A chinchilla’s ablution of choice is a roll in fine dust: water would only mat its thick fur.', 'ablution', 'https://en.wikipedia.org/wiki/Chinchilla', 20000, [-24, -35, 24, 4], [0.93, 0.3], () => {
  const FLUFF = '#A9AEC6', tray = sh('#D8B98C', 'M-20 -3Q-20 -7 0 -7Q20 -7 20 -3L18 2Q0 4 -18 2z') + tint(CREAM, 'M-17 -4Q-8 -7 0 -6.4Q10 -7 17 -4Q8 -1.6 0 -1.6Q-9 -1.6 -17 -4z'), lip = sh('#C79F6C', 'M-20 -3Q0 1.4 20 -3L18 2Q0 4 -18 2z');
  const ear = (x, late) => sway(6, 0, 700, ov(FLUFF, x, -22.4, 3.6, 4.2) + spot(STONE, x + 0.3, -22, 1.9, 2.4), [x, -19], late);
  const sit = sway(6, 0, 900, sh(STONE, 'M-8 -3Q-22 -1 -22 -13Q-22 -25 -13 -27Q-7 -27 -8 -22Q-13 -20 -12.6 -14Q-12 -9 -6 -10z') + ln(FLUFF, 1.6, 'M-18 -8L-15.6 -9.6M-19 -14L-16 -14M-17.4 -20L-15 -18.4M-13 -24L-11.6 -22.6'), [-9, -7]) + ov(FLUFF, -2, -10, 10.4, 8.4) + tint(PAPER, 'M4 -4Q9 -6 8 -10Q3 -9 -1 -3Q2 -2.4 4 -4z') + ear(1, 0) + ear(8, 0.4) + ov(FLUFF, 6, -15, 7.4, 6.6) + ln(INK, 1, 'M11 -12L18 -14M11 -11L18 -10') + spot(PINK, 13, -14, 1.4) + blink(2300, eye(7.6, -16.4, 2.1), [7.6, -16.4]) + rope(FLUFF, 1.8, 'M6 -7L10 -5');
  const round = ov(FLUFF, 0, 0, 10.4, 9.4) + tint(PAPER, 'M-6 5Q0 10 6 5Q0 3 -6 5z') + ov(FLUFF, -4, -9, 3.2, 3.6) + ov(FLUFF, 5, -9, 3.2, 3.6) + spots(STONE, 1.7, [[-4, -9], [5, -9]]) + ln(INK, 1.6, 'M-4.6 -2Q-3 -0.6 -1.4 -2M2.6 -2Q4 -0.6 5.6 -2') + spot(PINK, 0.6, 0.4, 1.4) + rope(FLUFF, 1.8, 'M-7 5L-11 7') + rope(FLUFF, 1.8, 'M7 5L11 7') + sh(STONE, 'M-5 7Q-7 15 2 15Q12 14 11 6Q8 4 7 7Q6 9 2 8.6z');
  const roll = (t, k) => rep(t, 0.9, k, [[0, -6, -14, 0], [0.45, 6, -14, 360], [0.46, 6, -14, 0], [0.9, -6, -14, -360], [0.899, -6, -14, -360]].slice(0, 4));
  const spinA = t => move([[t, 0, -14, 0], [t + 0.7, 6, -13, 360, 1, 1, 1], [t + 1.5, -6, -13, -360], [t + 2.3, 6, -13, 360], [t + 3.1, -5, -13, -360], [t + 3.7, 0, -14, 0]], round, { pin: [0, 0] });
  const shake = t => [[t, 0, 0, 0], ...rep(t + 0.2, 0.14, 7, [[0, -1.2, 0, -4], [0.07, 1.2, 0, 4]]), [t + 1.3, 0, 0, 0]];
  const upA = move([[1, 0, 0, 0], [1.6, 0, 0, 10], [2.4, 0, 0, 10], [3, 0, 0, 0], [3.2, 0, -5, 0], ...shake(7.6), ...shake(14.8), [17, 0, 0, 0]], sit, { pin: [0, -6] });
  const clouds = [[3.6, 3], [10.8, 3]].flatMap(([a]) => Array.from({ length: 9 }, (_, i) => puff(i % 3 * 8 - 8, -6, 2.6, a + i * 0.38, (i % 3 - 1) * 9, -14 - i % 2 * 5, 1.1, CREAM))).join('') + [7.8, 15].map(t => [-1, -0.5, 0.5, 1].map((u, i) => puff(u * 8, -14, 2, t + i * 0.1, u * 12, -9 - i % 2 * 5, 1, CREAM)).join('')).join('');
  return life(shade(20) + tray + at(0, -3, poses([[0, upA], [3.3, spinA(3.3)], [7, upA], [10.6, spinA(10.6)], [14.3, upA]])) + lip + clouds);
}, 5);
add('la-echidna', 'Echidna', 'The echidna is an anomaly: a mammal that lays eggs. Only the platypus does the same.', 'anomaly', 'https://en.wikipedia.org/wiki/Echidna', 21000, [-24, -29, 24, 3], [0.71, 1.9], () => {
  const DARK = '#4B3B38', SP = [[0.6, 3], [13.6, 17]];
  const quills = zig(-3, -7, 12.6, 10.6, 160, 372, 10, 0.42), second = zig(-3, -7, 8, 6.4, 165, 365, 8, 0.5);
  const legs = [-9, -2, 5].map((x, i) => leg(SP, DARK, 3, x, -4, i % 2 ? 1 : -1, 22, 1)).join('');
  const snout = move([[3, 0, 0, 0], ...rep(3.4, 0.7, 3, [[0, 0, 1, 8], [0.35, 0, 0, -4]]), [5.8, 0, 0, 0], [12.2, 0, 0, 0], [12.6, 0, 0, -8], [13.4, 0, 0, 0]], sh('#8A6A58', 'M4 -11Q9 -14 12.6 -9Q18 -6.4 26 -8.6Q27.6 -7.4 26 -6Q18 -3.4 10 -3Q4 -4 4 -11z') + spot(INK, 26, -7.4, 0.9) + blink(2400, eye(10, -8.6, 1.7), [10, -8.6]), { pin: [5, -7] });
  const body = big(1, sh(TAN, quills) + sh(DARK, second) + ln(TAN, 1.3, 'M-9 -9L-11 -11M-5 -11L-6 -14M0 -11L0 -14M4 -9L6 -11'));
  // the egg: found by its side, sniffed, and out comes a tiny snout
  const egg = sh(PAPER, 'M-5 -4Q-5 -11 0 -11Q5 -11 5 -4Q4 0 0 0Q-4 0 -5 -4z');
  const rock = [[4, 0, 0, 0], ...rep(6.4, 0.5, 5, [[0, 0, 0, -10], [0.25, 0, 0, 10]]), [9.2, 0, 0, 0]];
  const lower = sh(PAPER, 'M-5 -5L-2.6 -3.4L0 -5.4L2.6 -3.4L5 -5Q5 0 0 0Q-5 0 -5 -5z'), cap = move([[9.4, 0, 0, 0], [9.6, 1, -7, 20], [10, 4, -2, 100], [10.2, 4, -2, 100, 1, 1, 1], [12.4, 4, -2, 100, 1, 1, 1], [13, 4, -2, 100, 1, 1, 0]], sh(PAPER, 'M-5 -5L-2.6 -3.4L0 -5.4L2.6 -3.4L5 -5Q4.6 -11 0 -11Q-4.6 -11 -5 -5z'), { pin: [0, -6] });
  const baby = move([[9.4, 0, 0, 0, 0.5, 0.5], [9.8, 0, -1, 0, 1, 1.1], [10.1, 0, 0, 0, 1, 1], [10.6, 0, 0, -10], [11.4, 0, 0, 10], [12.2, 0, 0, 0], ...rep(14, 0.7, 5, [[0, 0, 0, -7], [0.35, 0, -1, 7]]), [18, 0, 0, 0]], sh(PINK, 'M4 -2Q5 -10.6 0 -10.8Q-3.4 -10.6 -4 -8.4Q-7.4 -8.4 -7.6 -6.6Q-7.4 -4.8 -4 -5L-3.6 -2z') + ln(INK, 1.1, 'M-2.6 -7.6Q-1.6 -6.8 -0.6 -7.6') + spot(INK, -7, -6.8, 0.6), { pin: [0, -3] });
  const nest = at(18, 0, big(1.1, poses([[0, move(rock, egg + show(7.4, 9.6, ln(INK, 1.3, 'M-5 -5L-2.6 -3.4L0 -5.4L2.6 -3.4L5 -5'), 0.1), { pin: [0, 0] })], [9.4, cap + baby + lower]])));
  return life(shade(18, -14) + shade(7, 18) + move([[0.6, -15], [3, -12], [5.8, -12], [6.4, -14], [13.6, -14], [17, -12]], big(0.92, legs + body + snout)) + nest) + bang(-14, -25, 9.5, 0.8) + at(18, -19, move([[11, 0, 0, 0, 0.3, 0.3, 0], [11.4, 0, -1, 0, 1, 1, 1], [12.4, 0, -6, 0, 1, 1, 0]], sh(RED, heart)));
}, 11.5);
add('la-hognose', 'Hognose snake', 'With great bravura a hognose snake plays dead: turn it the right way up and it flops back over.', 'bravura', 'https://en.wikipedia.org/wiki/Hognose_snake', 21000, [-24, -30, 24, 4], [0.94, -0.7], () => {
  const SK = '#C9A468', D = 'M-19 -2Q-15 -9 -10 -4Q-5 1 0 -4Q5 -9 9 -4';
  const patches = (d, col, w, dash) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="butt"/>`;
  const coil = (d, belly) => ln(INK, 9.6, d) + ln(belly ? CREAM : SK, 6.2, d) + (belly ? patches(d, '#D9B98A', 6.2, '1.2 3.2') : patches(d, BARK, 5, '4 5'));
  const face = (dead) => sh(SK, 'M-4 -4Q-3 -7 3 -6.4L9 -7L9.6 -4Q9 1 3 1.4Q-4 2 -4 -4z') + (dead ? ln(INK, 1.5, 'M1.6 -5L4.6 -2M4.6 -5L1.6 -2') + ln(INK, 1.1, 'M4 0L9 -1') : ln(INK, 1.2, 'M3 -0.6L9 -1.4') + eye(3.4, -3.6, 1.6));
  const tongue = move([[0, 0, 0, 0, 0, 1], [60, 0, 0, 0, 0, 1], [66, 0, 0, 0, 1, 1], [72, 0, 0, 0, 0.7, 1], [78, 0, 0, 0, 1, 1], [84, 0, 0, 0, 0, 1], [100, 0, 0, 0, 0, 1]], ln(CORAL, 1.5, 'M9 -3L14 -3L17 -5M14 -3L17 -1'), { ms: 1300, pin: [9, -3] });
  const alive = coil(D) + move([[0, 0, 0, 0], [50, 0, 0, -10], [100, 0, 0, 0]], ln(INK, 9.6, 'M9 -4Q12 -8 8 -13') + ln(SK, 6.2, 'M9 -4Q12 -8 8 -13') + at(8, -15, tongue + face(0)), { ms: 1900, pin: [9, -4] });
  // flat as a cobra and hissing, then the great death scene, eye open a crack to see who is looking
  const hood = coil(D) + sway(5, 0, 500, sh(SK, 'M5 -4Q-1 -10 3 -18L13 -18Q17 -10 12 -4z') + ln(BARK, 2.4, 'M4 -8Q8 -6 13 -8M4 -13Q8 -11 13 -13') + at(7, -20, tongue + face(0)), [9, -4]);
  const lax = ln(CORAL, 2.4, 'M8 -1Q12 1 13 4');
  const dead = coil('M-19 -4Q-15 1 -10 -3Q-5 -8 0 -3Q4 1 9 -3', 1) + at(11, -4, lax + face(1), ' rotate(8) scale(1 -1)');
  const peek = coil('M-19 -4Q-15 1 -10 -3Q-5 -8 0 -3Q4 1 9 -3', 1) + at(11, -4, lax + face(0), ' rotate(8) scale(1 -1)');
  const up = coil(D) + at(12, -5, face(0));
  const writhe = move([[7, 0, 0, 0, 1, 1], [7.3, 0, -7, 14, 1, -1], [7.6, 0, -4, -9, 1, 1], [7.9, 0, -7, 11, 1, -1], [8.3, 0, -8, -6, 1, 1]], coil(D) + at(12, -5, face(0)), { pin: [0, -5] });
  const flop = t => move([[t, 0, 0, 0, 1, 1], [t + 0.7, 0, 0, 0, 1, 1], [t + 0.95, 0, -8, 0, 1, 0.1], [t + 1.2, 0, 0, 0, 1, -0.4]], up, { pin: [0, -4] });
  const leaf = move([[10, 20, -28, 0, 1, 1, 0], [10.3, 17, -26, 20, 1, 1, 1], [11, 8, -20, -20], [11.8, 14, -12, 20], [12.4, 6, -8, 0], [12.9, 6, -8, 0, 1, 1, 1], [13.2, 6, -18, 40], [13.8, -4, -4, 90], [16, -4, -4, 90, 1, 1, 1], [16.6, -4, -4, 90, 1, 1, 0]], sh(ORANGE, 'M-5 0Q-1 -5 5 -1Q2 4 -5 0z') + ln(INK, 1, 'M-6 1L2 -1'));
  return life(shade(20) + poses([[0, alive], [4, hood], [7, writhe], [8.3, dead], [12.7, flop(12.7)], [13.9, move([[13.9, 0, -2, 0], [14, 0, 0, 0]], dead)], [15.6, peek], [16.4, dead], [17.4, peek], [18.2, move([[18.2, 0, -4, 0, 1, 0.3], [18.5, 0, 0, 0, 1, 1]], alive)]]) + leaf) + dust(0, 8.3, 14) + dust(0, 14, 12);
}, 8.9);
add('la-okapi', 'Okapi', 'To Europeans the okapi was a cryptid, the African unicorn, until 1901 proved it real.', 'cryptid', 'https://www.discovermagazine.com/4-animals-once-thought-to-be-mysterious-cryptids-that-turned-out-to-be-real-49961', 21000, [-23, -44, 23, 3], [0.88, -0.5], () => {
  const COCOA = '#6B3F33', SP = [[0.6, 3], [14.4, 17.4]];
  const band = (x, front) => step(SP, rope(PAPER, 3, `M${x} -13L${x} -2.6`) + ln(COAL, 3, `M${x - 1.4} -11.6L${x + 1.4} -11.6M${x - 1.4} -8L${x + 1.4} -8`).replace('stroke-width="3"', 'stroke-width="1.7"') + ln(INK, 4, `M${x} -2.2L${x} -1.6`), [x, -13], front, 18);
  const legs = band(-10, 1) + band(-6, -1) + band(4, -1) + band(8, 1);
  const tail = sway(14, 0, 900, ln(INK, 2.2, 'M-13 -20Q-17 -16 -16 -11') + spot(COAL, -16, -10, 1.7, 2.6), [-13, -20]);
  const body = sh(COCOA, 'M-14 -14Q-15 -22 -6 -22L4 -24Q12 -22 11 -14Q8 -9 0 -10Q-12 -8 -14 -14z') + ln(PAPER, 1.7, 'M-13.4 -16L-8 -17M-13.4 -13L-7 -14M-11.6 -10.6L-6 -11.4');
  const nodT = [[3, 0, 0, 0], [3.8, 0, 0, -10], [5.6, 0, 0, -10], [6.2, 0, 0, 6], [7, 0, 0, 0], [13, 0, 0, 0]];
  const head = move([[0], [40, 0, 0, 0], [46, 0, 0, -16], [52, 0, 0, 0], [100]], sh(COCOA, 'M4 -36Q-3 -39 -2 -43Q4 -44 8 -38z') + tint(PINK, 'M4 -37.6Q0 -39 0 -41.6Q3 -42 6 -38.4z'), { ms: 1900, pin: [6, -36] }) + sh(CREAM, 'M7 -40L7 -45L9.6 -45L10 -40zM11 -40L12 -44.6L14.4 -44L13.6 -39z').replace('/>', ' stroke-width="1.6"/>') + sh(COCOA, 'M5 -32Q4 -41 11 -41Q16 -40 21 -33Q21 -29 16 -29.6L10 -29z') + sh(PAPER, 'M16 -37.6L21 -33Q21 -29 16 -29.6Q13 -31 13.6 -35z') + spot(INK, 19.6, -33.6, 1.1) + cut(0, 8.7, blink(2500, eye(11, -36, 1.9), [11, -36])) + cut(8.7, 12.2, ln(INK, 1.5, 'M9 -36Q11 -34.6 13 -36')) + cut(12.2, 21, eye(11, -36, 1.9));
  // licks its own eye clean, as a real one can
  const lick = move([[8, 0, 0, 0, 0, 0, 0], [8.1, 0, 0, 0, 0.3, 0.3, 1], [8.6, 0, 0, 0, 1, 1], [9, 0, 0, -5, 1, 1], ...rep(9.2, 0.6, 5, [[0, 0, 0, -5, 1, 1], [0.3, 0, 0, 4, 1, 1]]), [12.2, 0, 0, 0, 0.6, 0.6, 1], [12.5, 0, 0, 0, 0, 0, 1], [12.55, 0, 0, 0, 0, 0, 0]], ln(INK, 3.4, 'M19.6 -30.4Q25.6 -31 23.4 -36.4Q20 -42.4 14.4 -40.4Q12.4 -39.4 12.6 -37.6') + ln('#7C90DC', 1.7, 'M19.6 -30.4Q25.6 -31 23.4 -36.4Q20 -42.4 14.4 -40.4Q12.4 -39.4 12.6 -37.6'), { pin: [19.6, -30.4] });
  const neck = sh(COCOA, 'M0 -22Q4 -28 5 -36L12 -31Q12 -22 9 -16z');
  return life(shade(16) + move([[0.6, -4], [3, -1], [14.4, -1], [17.4, -4]], tail + legs + body + move(nodT, neck + head + lick, { pin: [5, -20] }))) + [13.2, 13.5, 13.8].map((t, i) => at(12 + i * 4 - 2, -46 + i % 2 * 3, move([[t, 0, 0, 0, 0, 0, 0], [t + 0.25, 0, 0, 0, 1, 1, 1], [t + 1, 0, 0, 50, 0, 0, 0]], sh(YELLOW, 'M0 -3L0.8 -0.8L3 0L0.8 0.8L0 3L-0.8 0.8L-3 0L-0.8 -0.8z').replace('/>', ' stroke-width="1"/>')))).join('');
}, 6.5);
add('la-cows', 'Best friends', 'Cows feel camaraderie: one left on her own calms down faster if it is a friend who comes back.', 'camaraderie', 'https://en.wikipedia.org/wiki/Cattle', 21000, [-24, -35, 24, 3], [0.86, -0], () => {
  const cow = (coat, patch, T, ears) => [-7, -3, 4, 8].map(x => rope(coat, 2.6, `M${x} -7L${x} -2.4`) + ln(INK, 3.6, `M${x} -2L${x} -1.6`)).join('') + sway(12, 0, 1100, ln(INK, 2, 'M-10 -17Q-14 -12 -12 -7') + spot(COAL, -12, -6, 1.7, 2.4), [-10, -17]) + ov(PINK, -2, -6.6, 3.2, 2.2) + sh(coat, 'M-11 -9Q-12 -19 -4 -19L6 -19Q12 -17 11 -10Q9 -6 0 -6.6Q-10 -6 -11 -9z') + tint(patch, 'M-9 -17.6Q-3 -19 0 -17.8Q0 -12 -5 -11.6Q-9 -12 -9 -17.6zM5 -18Q10 -17 10 -12Q6 -11 4 -14z') +
    move(T, sh(coat, 'M4 -19L4 -24Q9 -26 14 -23L15 -14Q14 -11 10 -11Q6 -11 5 -15z') + tint(patch, 'M4.6 -23Q8 -25.4 9 -24L8.6 -17L5 -16z') + ln(INK, 4, 'M5.6 -25Q4 -27 5 -29M13 -25Q15 -27 14 -29') + ln(CREAM, 1.6, 'M5.6 -25Q4 -27 5 -29M13 -25Q15 -27 14 -29') + sway(9, 0, 1300, sh(coat, 'M4.6 -22Q-1 -24 -1 -20Q2 -18 4.8 -19.6z'), [4.6, -21], ears) + sh(PINK, 'M5 -15Q10 -17 15 -15Q16 -10 10 -10Q4 -10 5 -15z') + spots(INK, 0.9, [[8, -13], [12, -13]]) + blink(2500, eye(7.4, -19, 1.4) + eye(12.4, -19, 1.4), [10, -19], ears), { pin: [5, -17] });
  const L = [[0, 0, 0, 0], [6.6, 0, 0, 0], [7.2, 3, -2, -8], ...rep(7.4, 0.8, 5, [[0, 3, -2, -8], [0.3, 4, -4, -18], [0.6, 3, 0, 0]]), [11.6, 3, -1, 0], [12.4, 0, 0, 0], [16, 0, 0, 0], [16.4, 0, 0, 10], [19, 0, 0, 10]];
  const R = [[0, 0, 0, 0], [7, 0, 0, 0], [7.6, 0, 2, 12], [11.6, 0, 2, 12], [12.2, 0, 0, 0], [13, 3, -2, -8], ...rep(13.2, 0.8, 3, [[0, 3, -2, -8], [0.3, 4, -4, -18], [0.6, 3, 0, 0]]), [15.8, 0, 0, 0], [16.4, 0, 0, 10], [19, 0, 0, 10]];
  // one alone and restless; then her friend is back
  const alone = move([[0, 0, 0], ...rep(1, 0.5, 5, [[0, 0, 0], [0.25, 0, -1.4]]), [3.6, 0, 0]], cow(PAPER, COAL, [[0, 0, 0, 0], [1, 0, 0, -10], [1.8, 0, 0, 12], [2.6, 0, 0, -10], [3.4, 0, 0, 0], [4, 0, 0, 0], [4.2, 0, -1, -8], ...L.slice(1)], 0));
  const pal = move([[3.4, 7, 0, 0, 1, 1, 0], [4, 5, 0, 0, 1, 1, 1], [4.4, 4, -1.4], [4.8, 3, 0], [5.2, 2, -1.4], [5.6, 1, 0], [6, 0, 0]], cow('#C98A5A', '#8E5636', R, 0.5));
  const hearts = [8.4, 10, 13.8].map((t, i) => at(-1 + i * 2, -27, move([[t, 0, 0, 0, 0.3, 0.3, 0], [t + 0.3, 0, -1, 0, 1, 1, 1], [t + 1.3, i % 2 ? 2 : -2, -7, 0, 1.1, 1.1, 0]], sh(RED, heart)))).join('');
  return life(shade(11, -12) + at(-12, 0, big(0.92, alone))) + show(3.4, 21, shade(11, 12) + at(12, 0, big(0.92, pal), ' scale(-1 1)'), 0.7) + hearts;
}, 8.6);
add('la-swift', 'Swift', 'A swift needs no bivouac: it can sleep on the wing and go ten months without landing.', 'bivouac', 'https://en.wikipedia.org/wiki/Common_swift', 20000, [-79, -71, 79, 25], [1, 3.1], () => {
  const SOOT = '#4B4365';
  const bird = (ms, late, glide, shut) => { const w = (d, from, to) => glide ? sh(SOOT, d) : flap(from, to, ms, sh(SOOT, d), [2, -1], late); return w('M6 -2Q4 -16 -14 -24Q-9 -12 -5 -1z', 1, 0.25) + sh(SOOT, 'M15 0Q14 -5 8 -5Q0 -6 -10 -2L-22 -6L-17 0L-22 5L-9 3Q4 5 11 3Q15 2 15 0z') + tint(CREAM, 'M13 1.6Q9 3.4 6 2.6Q9 0.6 13 1.6z') + (shut ? ln(PAPER, 1.3, 'M8.4 -2Q10 -0.8 11.6 -2') : spot(PAPER, 10, -2, 1.6) + spot(INK, 10.4, -2, 0.9)) + w('M7 1Q0 14 -18 18Q-12 8 -4 1z', 0.3, 1); };
  // three race round; one of them gives up, shuts its eyes and naps as it glides
  const lap = (cx, cy, rx, ry, t0, t1, k, a0) => { const N = Math.round(k * 12), fr = []; for (let i = 0; i <= N; i++) { const u = a0 + Math.PI * 2 * k * i / N, dx = -Math.sin(u) * rx, dy = Math.cos(u) * ry, s = dx >= 0 ? 1 : -1; fr.push([t0 + (t1 - t0) * i / N, cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, Math.atan2(dy, Math.abs(dx) + 6) * 57.3 * s * 0.6, s, 1, 1]); } return fr; };
  const flips = fr => fr.flatMap((f, i) => i && fr[i - 1][4] !== f[4] ? [[f[0] - 0.01, f[1], f[2], f[3], fr[i - 1][4], 1, 1], f] : [f]);
  const one = (fr, art, k) => fly(flips(fr), big(k, art), 12 * k, 22, { ease: 'linear' });
  const a = one(lap(0, -24, 62, 20, 0, 20, 6, 0), bird(150, 0), 0.8), b = one(lap(4, -26, 52, 24, 0, 20, 5, 2.4), bird(150, 0.4), 0.7);
  const early = lap(-2, -28, 56, 18, 0, 6, 2, 4), last = early[early.length - 1], late = lap(-2, -28, 56, 18, 16, 20, 1.3, 4);
  const nap = [...early, [6.6, last[1] + 6, last[2] + 2, 0, 1, 1, 1], [8.6, -20, -34, 4, 1, 1, 1], [10.6, -4, -28, -4], [12.6, 10, -34, 4], [14.2, 20, -29, 0], [15.4, -10, -40, -14, 1, 1, 1], ...late.slice(1)];
  const c = fly(flips(nap), poses([[0, bird(150, 0.2)], [6.8, bird(0, 0, 1)], [7.8, bird(0, 0, 1, 1)], [14.4, bird(140, 0)]]), 15, 22, { ease: 'linear' });
  return soar(a + b + c) + zed(-8, -44, 8.4) + zed(4, -42, 10.6) + zed(16, -46, 12.6) + bang(24, -42, 14.3, 0.6);
}, 10, 'air');
add('la-hummingbird', 'Hummingbird', 'A hummingbird’s cardiac rate is a blur: its heart can beat more than 1,200 times a minute.', 'cardiac', 'https://en.wikipedia.org/wiki/Hummingbird', 20000, [-69, -75, 69, 25], [1, -0.2], () => {
  const JADE = '#2FA37A', MINT = '#7FD6A8';
  const wing = (late, col, a) => at(-1, -5, move([[0, 0, 0, 0, 1, 1], [50, 0, 0, 0, 0.9, -0.75], [100, 0, 0, 0, 1, 1]], sh(col, 'M-3 0Q-14 -10 -17 -25Q-4 -23 5 -2z') + ln(INK, 1, 'M-1 -3L-12 -20M1 -3L-7 -21'), { ms: 90, late }), ` rotate(${a})`);
  const bird = wing(0.5, ICE, 14) + sh('#23805F', 'M-7 6L-22 16L-15 16L-17 21L-9 17L-3 9z') + sh(JADE, 'M-9 8Q-11 -4 0 -8Q3 -17 11 -16Q18 -14 16 -7Q12 0 8 5Q2 13 -5 11z') + tint(PAPER, 'M13 -4Q9 1 6 5Q1 11 -4 10Q3 2 7 -4z') + sh('#D6336C', 'M8 -5Q15 -4 16.4 -8Q15 0 9 1Q5 -1 8 -5z') + ln(MINT, 1.4, 'M-5 2L-3 5M-3 -2L-1 1M4 -12L6 -9') + ln(INK, 3.4, 'M16 -10L35 -7') + eye(11, -11, 2) +
    move([[0, 0, 0, 0, 1, 1], [40, 0, 0, 0, 1.35, 1.35], [100, 0, 0, 0, 1, 1]], big(0.62, sh(RED, heart)), { ms: 240, pin: [0, 0] }) + wing(0, ICE, 0);
  // a flower on its stem: it drinks, backs off, comes at it from below, and once upside down
  const STEM = 'M20 6Q27 16 21 34Q18 46 20 56';
  const flower = shade(9, 50, 22, 2.7) + at(30, -35, sway(1.5, 0, 2400, sh(LEAF, 'M22 30Q32 28 36 16Q24 16 22 30zM20 44Q8 42 4 30Q18 30 20 44z') + rope(LEAF, 1.6, STEM) + ln(INK, 4.6, 'M8 0Q16 0 20 6') + ln(LEAF, 2, 'M8 0Q16 0 20 6') + sh(ORANGE, 'M10 -3L-2 -5Q-8 -11 -9 -5Q-14 -2 -9 1Q-10 8 -3 5L10 3Q13 0 10 -3z') + ln(CORAL, 1.5, 'M7 0L-2 0M-4 -4L-7 -7M-4 3L-6 5') + sh(LIME, 'M10 -3Q13 -5 14 0Q13 4 10 3z'), [20, 56]));
  const B = [[0, -46, -40, 0, 1, 1, 0], [1, -38, -34, 0, 1, 1, 1], [2.2, -30, -36, -6], [3, -22, -32, 0], [4, -18, -31, 2], [5, -13, -28, 0], [5.4, -13, -28, 0], [6, -34, -34, -16], [6.6, -40, -26, -10], [7.6, -36, -22, 0], [8.6, -14, -10, -24], [10, -8, -16, -26], [11, -9, -14, -24], [11.6, -42, -12, 0], [12.4, -44, -34, 0], [12.8, -30, -40, -20, 1, 0.2], [13.2, -14, -46, 0, 1, -1], [13.6, -13, -43, 2, 1, -1], [14.8, -12, -41, 4, 1, -1], [15.1, -24, -34, -10, 1, 0.2], [15.4, -38, -36, 0, 1, 1], [16.5, -34, -34, 0, 1, 1], [18, -10, -40, -10, 1, 1, 1], [19.4, 20, -48, -14, 1, 1, 0]];
  return soar(flower + fly(B, sway(2, 1.4, 700, bird), 13, 22) + [4, 9.6, 14].map((t, i) => puff([18, 14, 16][i], [-35, -35, -35][i], 1.6, t, 3, 7, 0.9, YELLOW)).join(''));
}, 4, 'air');
add('la-eagle', 'Golden eagle', 'Behind that aquiline beak is a show-off: a courting golden eagle drops a stick, dives and catches it.', 'aquiline', 'https://en.wikipedia.org/wiki/Golden_eagle', 21000, [-77, -80, 77, 30], [0.93, 11.8], () => {
  const UMBER = '#7A4E33', GILT = '#D99A3D';
  const wing = (s, from, to, ms) => { const d = 'M3 -4Q10 -20 28 -25L46 -24L41 -19L47 -17L40 -13L45 -9L36 -7L38 -2Q20 4 2 5z'; return at(0, 0, flap(from, to, ms, sh(UMBER, d) + tint(FUR, 'M6 -4Q14 -18 28 -22L34 -21Q20 -12 8 -1z') + ln(INK, 1.2, 'M41 -19L30 -14M40 -13L28 -9M36 -7L25 -4'), [0, 0]), ` scale(${s} 1)`); };
  const bird = (beat, stick) => (beat ? wing(-1, 1, -0.55, 620) + wing(1, 1, -0.55, 620) : wing(-1, 1, 0.86, 1900) + wing(1, 1, 0.86, 1900)) + sh(UMBER, 'M-5 8L-10 22L-4 20L0 24L4 20L10 22L5 8z') + ln(PAPER, 1.8, 'M-6.6 17L6.6 17') + sh(UMBER, 'M-7 -4Q-8 10 0 13Q8 10 7 -4Q4 -11 0 -11Q-4 -11 -7 -4z') + ln(TAN, 1.3, 'M-3 2L-2 5M3 2L2 5M0 5L0 8') + sh(YELLOW, 'M-4.6 10L-2 10L-2 14L-5 14zM4.6 10L2 10L2 14L5 14z').replace('/>', ' stroke-width="1.4"/>') + (stick ? twig(14) : '') + sh(GILT, 'M-6 -7Q-7 -19 1 -19Q8 -19 8 -13Q7 -7 5 -5Q0 -2 -6 -7z') + sh(YELLOW, 'M6 -16Q14 -17 14 -9.6Q12 -11 7 -10.4z') + tint(COAL, 'M10.6 -15.4Q13.6 -14.6 13.4 -10.6Q12 -11.6 10 -11.4z') + eye(3.4, -13.6, 1.7) + ln(INK, 1.5, 'M1 -16.6L6 -15.4');
  const twig = y => ln(INK, 5.6, `M-14 ${y}L13 ${y + 1}M4 ${y}L9 ${y - 5}`) + ln(TAN, 2.2, `M-14 ${y}L13 ${y + 1}M4 ${y}L9 ${y - 5}`);
  // lets go, folds up, drops past the stick and is there to meet it. Twice
  const D = [[5, -30, -44, 0], [12.4, 26, -46, 0]];
  const W = [[0, -52, -34, 8, 1, 1, 0], [1, -46, -36, 6, 1, 1, 1], [3, -36, -46, -4], [5, -30, -44, 0], [5.5, -30, -46, 0], [6, -26, -44, 24], [6.9, -12, -14, 30], [7.3, -8, -10, 0], [8.6, 6, -30, -12], [10.4, 22, -44, -8], [12.4, 26, -46, 0], [12.9, 26, -47, 0], [13.4, 24, -46, -24], [14.4, 8, -12, -30], [14.8, 4, -9, 0], [16, -10, -26, 12], [18, -22, -42, 6], [19.6, -10, -48, -6, 1, 1, 1], [20.9, 10, -54, -8, 1, 1, 0]];
  const fall = (t, x0, y0, t1, x1, y1) => move([[t, x0, y0, 0, 1, 1, 0], [t + 0.02, x0, y0, 0, 1, 1, 1, 'ease-in'], [t1, x1, y1, x1 > x0 ? 360 : -360, 1, 1, 1], [t1 + 0.02, x1, y1, 0, 1, 1, 0]], twig(0), { ease: 'linear' });
  const art = poses([[0, bird(0, 1)], [5, bird(0, 0)], [7.3, bird(1, 1)], [10.6, bird(0, 1)], [12.4, bird(0, 0)], [14.8, bird(1, 1)], [17.8, bird(0, 1)]]);
  return fly(W, big(0.9, art), 32, 24) + fall(5, -30, -30, 7.3, -8, 3) + fall(12.4, 26, -32, 14.8, 4, 4);
}, 3, 'air');
add('la-bat', 'Bat and moth', 'A bat’s hunt is auditory: it listens for echoes. Some tiger moths click back to jam them.', 'auditory', 'https://www.smithsonianmag.com/science-nature/how-one-moth-species-can-jam-bats-sonar-systems-10208105/', 20000, [-92, -74, 92, 22], [1, 1.4], () => {
  const PLUM = '#6A5380', SKINW = '#8E6FA0';
  const wing = s => at(0, 0, flap(1, -0.6, 260, sh(SKINW, 'M4 -3Q10 -18 26 -19Q32 -10 33 2Q28 -3 23 3Q18 -3 13 5Q9 1 4 5z') + ln(INK, 1.3, 'M6 -3L23 3M8 -6L26 -19M7 -4L13 5'), [4, 0]), ` scale(${s} 1)`);
  const bat = wing(-1) + wing(1) + sh(PLUM, 'M-6 -3Q-8 9 0 12Q8 9 6 -3z') + sh(PLUM, 'M-7 -9L-10 -22L-2 -14zM7 -9L10 -22L2 -14z') + tint(PINK, 'M-6.6 -12L-8.4 -18L-4 -13.6zM6.6 -12L8.4 -18L4 -13.6z') + ov(PLUM, 0, -7, 8, 7) + eye(-3.2, -8, 1.8) + eye(3.2, -8, 1.8) + spot(PINK, 0, -5, 1.8, 1.2) + sh(INK, 'M-3 -2.4Q0 -3.4 3 -2.4Q0 1.4 -3 -2.4z') + tint(PAPER, 'M-2 -2.6L-1 -0.8L0 -2.7zM2 -2.6L1 -0.8L0 -2.7z');
  const moth = flap(1, 0.3, 170, sh(CREAM, 'M0 0Q-5 -11 -13 -8Q-14 1 -3 3zM0 0Q5 -11 13 -8Q14 1 3 3z') + tint(RED, 'M-10 -6Q-6 -7 -4 -2Q-9 -1 -10 -6zM10 -6Q6 -7 4 -2Q9 -1 10 -6z') + sh(ORANGE, 'M-2 2Q-8 9 -2 9zM2 2Q8 9 2 9z'), [0, 1]) + ln(INK, 5, 'M0 -3L0 6') + ln(FUR, 2.2, 'M0 -3L0 6') + ln(INK, 1.1, 'M0 -4L-4 -9M0 -4L4 -9');
  const M = [[0, 40, -20, 0, 1, 1, 0], [1, 34, -26, 0, 1, 1, 1], [2.4, 44, -36], [3.8, 32, -28], [5, 42, -40], [6.2, 20, -14], [7.4, 4, -30], [8.6, -14, -18], [10, -36, -34], [11.4, -46, -20], [12.6, -36, -44], [13.8, -20, -30], [15.2, -4, -44], [16.8, 18, -30], [18.4, 42, -44, 0, 1, 1, 1], [19.6, 60, -52, 0, 1, 1, 0]];
  const B = [[0, -60, -40, 0, 1, 1, 0], [1, -50, -30, 0, 1, 1, 1], [2.2, -40, -38], [3.4, -30, -24], [4.8, -12, -34], [5.6, 14, -38, 12], [6, 44, -40, 16], [6.8, 56, -26, 0], [7.8, 44, -38, -6], [9.2, 22, -26, -8], [10.6, -4, -36, -6], [11.6, -18, -26, -10], [12.2, -44, -22, -12], [13, -56, -38, 0], [14.2, -46, -28], [15.6, -48, -38], [16.8, -44, -28], [18.4, -50, -40, 0, 1, 1, 1], [19.6, -54, -52, 0, 1, 1, 0]];
  const call = (x, y, s, t, col) => [0, 0.16, 0.32].map((d, i) => at(x, y, move([[t + d, 0, 0, 0, 0.5, 0.5, 0], [t + d + 0.15, 4 * s, 0, 0, 0.8, 0.8, 1], [t + d + 0.8, 24 * s, 0, 0, 1.5, 1.5, 0]], ln(INK, 4, `M0 -8Q${6 * s} 0 0 8`) + ln(col, 1.8, `M0 -8Q${6 * s} 0 0 8`)))).join('');
  const jam = (x, y, t) => [-60, 0, 60, 120, 180, 240].map(a => at(x, y, move([[t, 0, 0, 0, 0.4, 0.4, 0], [t + 0.12, 0, 0, 0, 1, 1, 1], [t + 0.5, 0, 0, 0, 1.3, 1.3, 0]], ln(INK, 4, 'M13 0L18 0') + ln(YELLOW, 1.8, 'M13 0L18 0')), ` rotate(${a})`)).join('');
  const dizzy = at(-46, -50, show(13.2, 17, sway(0, 2, 700, [0, 120, 240].map((a, i) => move([[0, 14, 0], [25, 0, 4], [50, -14, 0], [75, 0, -4], [100, 14, 0]], spot(INK, 0, 0, 3) + spot(YELLOW, 0, 0, 1.8), { ms: 1500, late: i / 3 })).join(''))));
  return fly(M, big(0.8, moth), 8, 22) + fly(B, bat, 17, 22) + call(-32, -34, 1, 2, ICE) + call(-20, -30, 1, 3.8, ICE) + jam(40, -38, 5) + jam(36, -32, 5.4) + call(20, -28, -1, 9, ICE) + call(-6, -34, -1, 10.6, ICE) + jam(-44, -24, 11.5) + jam(-41, -32, 11.9) + dizzy;
}, 3.9, 'air');
add('la-macaws', 'Scarlet macaws', 'A flock of scarlet macaws is a cacophony: their extremely loud calls are often given as they fly.', 'cacophony', 'https://wildambience.com/wildlife-sounds/scarlet-macaw/', 20000, [-84, -81, 84, 28], [0.99, 17.2], () => {
  const bird = (body, ms, late, call) => { const wing = (s, k) => flap(1, -0.7, ms, sh(body, 'M8 -4Q8 -24 -8 -33L-12 -28L-16 -28L-16 -22L-20 -20L-17 -15Q-14 -6 -6 0z') + tint(YELLOW, 'M4 -8Q2 -20 -8 -26L-13 -19Q-8 -10 -2 -4z') + tint(DEEP, 'M-8 -31L-12 -26L-15 -26L-15 -21L-18 -19L-16 -15L-10 -17Q-12 -24 -8 -31z'), [0, -2], late); return at(3, 2, wing(1), ' scale(.86)') + sh(DEEP, 'M-8 0L-38 9L-30 3L-36 2z') + sh(body, 'M-8 -4L-34 1L-28 4L-8 5z') + sh(body, 'M-10 -3Q0 -10 10 -9Q14 -15 20 -12Q24 -8 20 -3Q12 5 0 6Q-10 6 -10 -3z') + sh(PAPER, 'M14 -9Q18 -12 20 -9Q21 -5 16 -4z').replace('/>', ' stroke-width="1.2"/>') + spot(INK, 17.4, -8, 1.3) + move([[0, 0, 0, 0], [30, 0, 0, call ? 18 : 4], [60, 0, 0, 0], [100, 0, 0, 0]], sh(COAL, 'M18 -4Q22 -3 21 1L17 -1z'), { ms: 900, late, pin: [18, -4] }) + sh(CREAM, 'M20 -11Q29 -10 26 0Q24 -4 19 -4z') + wing(1); };
  const squawk = (x, y, t) => at(x, y, move([[t, 0, 0, 0, 0.4, 0.4, 0], [t + 0.12, 2, 0, 0, 1.1, 1.1, 1], [t + 0.5, 3, 0, 0, 1, 1, 1], [t + 0.75, 6, 0, 0, 1.1, 1.1, 0]], ln(INK, 5, 'M0 -7L6 -11M2 0L10 0M0 7L6 11') + ln(YELLOW, 2.2, 'M0 -7L6 -11M2 0L10 0M0 7L6 11')));
  // they keep together, change places, and all wheel at once; one that was left behind has to hurry
  const path = (x, y, late) => { const T = [[0, -14, 6, 0, 1, 1, 0], [1, -8, 3, 0, 1, 1, 1], [3, 0, -4, -4], [5, 6, 3, 3], [7, 12, -3, -3], [8.6, 18, 0, 0], [9, 19, -3, -14, 1, 1], [9.25, 18, -5, -8, 0.15, 1], [9.5, 16, -5, 8, -1, 1], [11, 4, 0, 4], [13, -4, 5, -3], [14.6, -12, -2, 4], [15, -13, -4, 12, -1, 1], [15.25, -12, -5, 6, -0.15, 1], [15.5, -10, -5, -8, 1, 1], [17, 2, 0, -4], [18.6, 10, -6, -8, 1, 1, 1], [19.7, 18, -14, -10, 1, 1, 0]]; return T.map(([t, a, b, ...r], i) => [i && i < T.length - 1 ? t + late : t, x + a, y + b, ...r]); };
  const one = (x, y, k, late, ms, col, call) => fly(path(x, y, late), big(k, bird(col, ms, late * 2, call)), 20 * k, 26);
  const slow = [[2.4, -78, -16, -6, 1, 1, 0], [3.2, -74, -18, -8, 1, 1, 1], [6, -60, -14, -4], [8.6, -50, -18, 0], [9.6, -46, -20, 0, 1, 1], [9.9, -46, -20, 0, 0.15, 1], [10.2, -48, -20, 0, -1, 1], [13, -66, -12, 6], [14.9, -72, -14, 4, -1, 1], [15.2, -72, -16, 4, -0.15, 1], [15.5, -70, -16, 0, 1, 1], [18.4, -44, -20, -8, 1, 1, 1], [19.6, -34, -26, -10, 1, 1, 0]];
  return one(-38, -44, 0.8, 0.12, 520, '#E0402F', 1) + one(18, -46, 0.84, 0.3, 500, '#E0402F', 0) + fly(slow, big(0.62, bird('#E0402F', 300, 0.1, 1)), 12, 26) + one(-6, -22, 1, 0, 560, '#E0402F', 1) + [[22, -36, 3], [-8, -50, 4.6], [48, -40, 6.6], [22, -34, 11.6], [30, -38, 16.8]].map(([x, y, t]) => squawk(x, y, t)).join('');
}, 5, 'air');
add('la-skylark', 'Skylark', 'A skylark sings its cadenza in mid-air, for two or three minutes and sometimes over twenty.', 'cadenza', 'https://en.wikipedia.org/wiki/Eurasian_skylark', 22000, [-57, -83, 57, 21], [1, 1.4], () => {
  const STRAW = '#C99F66';
  const bird = (up) => { const wing = (s, late) => at(0, -2, up ? flap(1, -0.6, 200, sh(STRAW, 'M4 0Q8 -16 -4 -25Q-9 -20 -12 -20L-12 -15L-15 -12Q-12 -4 -5 1z') + ln(BARK, 1.5, 'M-3 -20L-9 -16M-1 -15L-10 -10M0 -9L-8 -5'), [0, 0], late) : sh(STRAW, 'M4 0Q8 -16 -4 -25Q-9 -20 -12 -20L-12 -15L-15 -12Q-12 -4 -5 1z') + ln(BARK, 1.5, 'M-3 -20L-9 -16M-1 -15L-10 -10M0 -9L-8 -5'), s); return wing(' translate(4 1) rotate(14) scale(.9)', 0) + sh(BARK, 'M-9 1L-24 4L-20 7L-22 10L-8 6z') + ln(PAPER, 1.3, 'M-10 6L-20 8.6') + sh(STRAW, 'M-11 3Q-6 -6 5 -7Q8 -14 14 -12Q20 -10 18 -3Q14 7 3 8Q-8 9 -11 3z') + tint(PAPER, 'M17 -2Q12 6 3 7Q-5 8 -8 5Q4 4 9 -3z') + spots(BARK, 0.9, [[8, 0], [11, 1.6], [6, 3], [12, -2]]) + sh(STRAW, 'M8 -11L4 -17L10 -14.6L13 -12z') + move([[0, 0, 0, 0], [50, 0, 0, 10], [100, 0, 0, 0]], sh(STONE, 'M18 -6L22 -4L17.6 -3.6z'), { ms: 300, pin: [18, -5] }) + sh(STONE, 'M17.6 -9L24 -8L18 -5.8z') + eye(14, -7.6, 1.6) + wing('', 0.1); };
  // up it goes in steps, singing all the way, hangs at the top, then comes down on open wings like a parachute
  const P = [[0, -28, 0, 0, 1, 1, 0], [1, -24, -4, -10, 1, 1, 1], [3, -10, -16, -14], [4, 2, -18, -4], [5, 12, -18, 0, 1, 1], [5.2, 13, -19, 0, -1, 1], [7, -2, -32, 14, -1, 1], [8.4, -14, -34, 2, -1, 1], [8.6, -15, -35, 0, 1, 1], [10.4, 2, -50, -14], [12, 14, -54, -2], [14, 6, -52, 2], [16, 10, -55, -4], [16.4, 10, -54, 0], [18.6, 18, -32, 4], [20.4, 22, -8, 6, 1, 1, 1], [21.5, 24, 2, 0, 1, 1, 0]];
  const notes = Array.from({ length: 20 }, (_, i) => { const t = 1.2 + i * 0.74, k = P.findIndex(f => f[0] > t), [a, b] = [P[k - 1], P[k]], u = (t - a[0]) / (b[0] - a[0]), x = a[1] + (b[1] - a[1]) * u, y = a[2] + (b[2] - a[2]) * u; return note(x + (i % 2 ? 22 : -18), y - 6, t, i % 2 ? 16 : -16, -8 - i % 3 * 3).replaceAll('stroke-width="1.6"', 'stroke-width="2"'); }).join('');
  const drop = move([[0, 0, 0, 0], ...rep(16.6, 1, 4, [[0, 0, 0, -7], [0.5, 0, 0, 7]])], bird(0), { pin: [0, -20] });
  return fly(P, poses([[0, bird(1)], [16.4, drop]]), 13, 16) + notes;
}, 12, 'air');
add('la-kestrel', 'Kestrel', 'A kestrel has such visual acuity that it can spot a beetle from about 50 metres away.', 'acuity', 'https://woodlandtrust.org.uk/trees-woods-and-wildlife/animals/birds/kestrel/', 20000, [-60, -81, 60, 27], [0.99, 15.3], () => {
  const BRICK = '#C46A3C', SLATE = '#7F92B8';
  const wd = 'M4 0Q10 -14 28 -20Q36 -20 40 -15L31 -9L33 -6L25 -4L26 0L18 0L17 4L4 6z';
  const wing = (s, ms) => at(0, -3, flap(1, 0.35, ms, sh(BRICK, wd) + tint(COAL, 'M26 -18Q35 -19 38 -15L30 -10L24 -9z') + spots(COAL, 1.1, [[12, -4], [17, -8], [20, -3], [11, 1], [15, 1]]), [0, 0]), ` scale(${s} 1)`);
  const tail = fan => at(0, 9, (sh(SLATE, fan ? 'M-4 0L-13 17Q0 24 13 17L4 0z' : 'M-4 0L-5 20Q0 22 5 20L4 0z') + ln(COAL, 3, fan ? 'M-11 14Q0 19.6 11 14' : 'M-4 17L4 17')));
  const head = ov(SLATE, 0, -12, 6.8, 6.4) + tint(CREAM, 'M-5 -10Q0 -5 5 -10Q3 -5 0 -5Q-3 -5 -5 -10z') + ln(COAL, 1.8, 'M-4 -11L-4.6 -7M4 -11L4.6 -7') + sh(YELLOW, 'M-2 -11.6Q0 -13 2 -11.6L0 -7.6z').replace('/>', ' stroke-width="1.4"/>') + blink(4100, eye(-3.4, -13.4, 1.7) + eye(3.4, -13.4, 1.7), [0, -13]);
  const trunk = sh(CREAM, 'M-6 -8Q-8 6 0 12Q8 6 6 -8z') + ln(BARK, 1.6, 'M-3 -3L-3 -1M1 -2L1 0M3 2L3 4M-2 3L-2 5M0 7L0 8.4');
  const bird = (ms, fan) => tail(fan) + wing(-1, ms) + wing(1, ms) + trunk;
  // the wind pushes the body about; the head stays nailed to one spot in the air. Down a step, still nothing. Down again, look, and off
  const buffet = [[0, 0, 0, 0], [20, 1.4, 1, 5], [40, -1.6, -0.6, -6], [60, 1, 1.4, 3], [80, -1, 0, -4], [100, 0, 0, 0]];
  const P = [[0, -20, -56, 0, 0.8, 0.8, 0], [1.2, -8, -46, 0, 1, 1, 1], [6, -8, -46], [6.5, -4, -34], [10.4, -4, -34], [11, -1, -20], [15.4, -1, -20], [15.8, -1, -22], [17, -18, -40, -16], [18.6, -30, -50, -12, 1, 1, 1], [19.8, -36, -58, -10, 0.8, 0.8, 0]];
  const body = (ms, fan) => move(buffet, bird(ms, fan), { ms: 1300, pin: [0, -10] });
  const art = poses([[0, body(300, 1)], [6, bird(900, 0)], [6.5, body(260, 1)], [10.4, bird(900, 0)], [11, body(220, 1)], [15.6, bird(420, 0)]]);
  const beetle = move([[2, 24, 22, 0, 1, 1, 0], [2.6, 20, 22, 0, 1, 1, 1], [6, 8, 23], [9, 2, 22], [12, -2, 23], [12.1, -2, 23], [12.8, -2, 23], [13.6, -2, 20], [14.2, 8, 12], [15.4, 26, -4, 0, 1, 1, 1], [16.4, 38, -16, 0, 1, 1, 0]], sway(6, 0, 300, poses([[0, ''], [13, flap(1, 0.3, 80, ov(ICE, 4, -5, 4, 2, -40) + ov(ICE, -1, -6, 4, 2, 50), [0, -3])]]) + sh('#7A2F3A', 'M-5 0Q-5 -6 1 -6Q6 -5 6 0z') + ln(INK, 1.2, 'M1 -5.6L0 0M-4 0L-5 2M0 0L0 2M4 0L5 2M6 -3L9 -4')));
  const cone = show(11.4, 13, ln(PAPER, 1.4, 'M-4 -31L-6 12M2 -31L3 12'), 0.2).replace('stroke-width="1.4"', 'stroke-width="1.4" stroke-dasharray="2 5"');
  return beetle + fly(P, art + head, 26, 24) + cone;
}, 3, 'air');
add('la-bumblebee', 'Bumblebee', 'The old tale that science says bumblebees cannot fly is bunkum.', 'bunkum', 'https://en.wikipedia.org/wiki/Bumblebee', 20000, [-67, -74, 67, 26], [1, 5.2], () => {
  const wing = (a, late) => at(-1, -9, flap(1, 0.2, 90, sh(ICE, 'M0 0Q-13 -9 -13 -17Q-5 -22 1 -13Q4 -6 0 0z') + ln(INK, 1, 'M-1 -3L-8 -15M0 -5L-3 -14'), [0, 0], late), ` rotate(${a})`);
  const fuzz = zig(-1, 0, 14.4, 11.4, 0, 360, 20, 0.09), id = `${ID}-c${n++}`;
  const bee = wing(26, 0.5) + ln(INK, 2, 'M-5 10L-7 14M1 11L0 15M6 10L7 14') + `<clipPath id="${id}"><path d="${fuzz}"/></clipPath>` + sh(YELLOW, fuzz) + `<g clip-path="url(#${id})">${tint(COAL, 'M-8 -14L-1 -14Q1 0 -1 14L-8 14Q-6 0 -8 -14z') + tint(PAPER, 'M-18 -14L-11 -14Q-9 0 -11 14L-18 14z') + tint(COAL, 'M5 -14L10 -14L10 14L5 14Q7 0 5 -14z')}</g>` + ln(INK, 2, fuzz) + ov(COAL, 13, -1, 6.6, 6.8) + spot(PAPER, 15, -2.6, 2.7) + spot(INK, 15.8, -2.6, 1.5) + ln(PAPER, 1.2, 'M14 3Q16.4 4 18 2.4') + ln(INK, 1.8, 'M14 -7Q15 -12 19 -12M10.6 -7Q10 -13 13 -14') + spots(INK, 1.4, [[19, -12], [13, -14]]) + ov(ORANGE, -2, 9, 3.4, 2.6) + wing(0, 0);
  // off it goes, wobbles, loops the loop, stalls with a wide eye, carries on
  const loop = (t0, t1, cx, cy, r) => Array.from({ length: 13 }, (_, i) => { const a = Math.PI / 2 - Math.PI * 2 * i / 12; return [t0 + (t1 - t0) * i / 12, cx + Math.cos(a) * r, cy + Math.sin(a) * r, -30 * i, 1, 1, 1]; });
  const P = [[0, -54, -4, 0, 1, 1, 0], [1, -48, -8, -8, 1, 1, 1], [2, -40, -20, -6], [3, -30, -10, 10], [4, -18, -14, -8], ...loop(4.8, 6.8, 0, -28, 15), [6.82, 0, -13, 0], [7.8, 16, -20, -10], [8.8, 30, -14, 6], [10, 40, -22, 0, 1, 1], [10.2, 41, -23, 0, -1, 1], [11.2, 26, -30, 8, -1, 1], [11.8, 18, -30, 0, -1, 1], [12.2, 18, -8, -14, -1, 1], [12.6, 18, -6, 0, -1, 1], [13.4, 10, -24, 10, -1, 1], [15, -14, -18, -4, -1, 1], [16.6, -34, -30, 8, -1, 1], [17, -36, -30, 0, -1, 1], [17.2, -36, -30, 0, 1, 1], [18.6, -14, -34, -10, 1, 1, 1], [19.7, 4, -44, -14, 1, 1, 0]];
  const trail = [[-44, -15, 1.7], [-36, -15, 2.6], [-26, -11, 3.5], [-12, -14, 4.5], [2, -13, 4.9], [13, -21, 5.3], [14, -34, 5.6], [4, -43, 5.9], [-10, -40, 6.2], [-15, -28, 6.5], [-9, -16, 6.8], [8, -17, 7.4], [22, -18, 8.4], [34, -18, 9.5]].map(([x, y, t]) => move([[t + 0.2, 0, 0, 0, 0.4, 0.4, 0], [t + 0.5, 0, 0, 0, 1, 1, 1], [t + 2.4, 0, 0, 0, 1, 1, 1], [t + 3.2, 0, 0, 0, 0.4, 0.4, 0]], spot(PAPER, x, y, 1.7), { pin: [x, y] })).join('');
  const pollen = [12.2, 12.3, 12.5, 13.5, 13.7].map((t, i) => puff(18 + i * 3 - 8, -4, 1.5, t, i * 4 - 8, 8, 0.9, YELLOW)).join('');
  return trail + fly(P, sway(4, 1.6, 420, bee), 13, 22) + pollen + bang(16, -44, 11.7, 0.6);
}, 8.8, 'air');
add('la-fireflies', 'Fireflies', 'Some fireflies all flash together, as if every one of them carried the same chronometer.', 'chronometer', 'https://en.wikipedia.org/wiki/Firefly', 22000, [-81, -64, 81, 22], [1, -1.1], () => {
  // each to its own time at first, then one after another falls in, and at last all as one
  const S = [[-54, -30, 1.1], [-34, -12, 1], [-30, -42, 0.9], [-10, -26, 1.2], [4, -46, 0.9], [14, -10, 1.1], [32, -32, 1.2], [50, -46, 0.9], [56, -14, 1]];
  const bug = (i) => {
    const own = [2 + i * 0.47 % 2.2, 3.6 + i * 0.71 % 2.4, 6 + i * 0.53 % 1.8].filter(t => t < 8.2), all = [9.6, 11.6, 13.6, 15.6, 17.6, 19.4], T = [...own, ...all].sort((a, b) => a - b).filter((t, k, l) => !k || t - l[k - 1] > 1);
    const glow = g => move([[0, 0, 0, 0, 0.5, 0.5, 0], ...T.flatMap(t => [[t, 0, 0, 0, 0.5, 0.5, 0], [t + 0.25, 0, 0, 0, 1.1, 1.1, 1], [t + 0.6, 0, 0, 0, 1, 1, 1], [t + 1, 0, 0, 0, 0.6, 0.6, 0]])], g, { pin: [-6, 2] });
    const halo = `<circle class="lit" cx="-6" cy="2" r="11" fill="${YELLOW}" stroke="none" opacity=".3"/><circle class="lit" cx="-6" cy="2" r="7" fill="#FFE68A" stroke="none" opacity=".6"/>`, lamp = `<ellipse class="lit" cx="-6" cy="2" rx="4" ry="3.2" fill="#FFF3B0" stroke="none"/>`;
    return glow(halo) + flap(1, 0.2, 110, ov(ICE, -3, -6, 3, 6, -34) + ov(ICE, 2, -6.4, 2.8, 5.6, 14), [0, -1], i * 0.3 % 1) + ov(LIME, -6, 2, 4.4, 3.6) + glow(lamp) + sh(COAL, 'M-5 -2Q0 -5 5 -2Q6 2 1 3.4Q-4 4 -5 -2z') + ov(RED, 6, -0.6, 3, 2.8) + spot(INK, 7, -1.2, 1) + ln(INK, 1.1, 'M7 -3Q9 -6 11 -6M6 -3Q7 -7 9 -8');
  };
  return soar(S.map(([x, y, k], i) => { const s = i % 2 ? -1 : 1, w = 7 + i % 3 * 3, D = Array.from({ length: 9 }, (_, j) => [j * 2.75, x + Math.sin(j * 1.7 + i) * w, y + Math.cos(j * 1.3 + i * 2) * 6, Math.sin(j + i) * 10, s, 1, 1]); return fly(D, big(k, bug(i)), 6 * k, 20); }).join(''));
}, 10.1, 'air');
add('la-kite', 'Red kite and washing', 'A red kite may commandeer washing for its nest: Shakespeare warned people to mind their linen.', 'commandeer', 'https://en.wikipedia.org/wiki/Red_kite', 21000, [-75, -78, 75, 30], [1, 3.6], () => {
  const RUST = '#C45A35';
  const wing = (s, beat) => { const d = 'M4 -4Q12 -18 26 -18L36 -23Q48 -24 54 -18L46 -15L50 -11L42 -10L43 -6L34 -5L32 -1Q18 5 4 5z'; return at(0, 0, beat ? flap(1, -0.5, 640, sh(RUST, d) + tint(PAPER, 'M27 -15L38 -19L40 -11L31 -7z') + tint(COAL, 'M38 -22Q47 -23 51 -18L45 -15.6L48 -12L41 -11L39 -18z'), [0, 0]) : flap(1, 0.84, 1700, sh(RUST, d) + tint(PAPER, 'M27 -15L38 -19L40 -11L31 -7z') + tint(COAL, 'M38 -22Q47 -23 51 -18L45 -15.6L48 -12L41 -11L39 -18z'), [0, 0]), ` scale(${s} 1)`); };
  const bird = beat => sway(7, 0, 1200, sh('#E0763F', 'M-4 8L-15 29L-6 25L0 19L6 25L15 29L4 8z') + ln(INK, 1.1, 'M-3 14L-9 24M3 14L9 24'), [0, 8]) + wing(-1, beat) + wing(1, beat) + sh(RUST, 'M-6 -4Q-7 9 0 13Q7 9 6 -4z') + ln(COAL, 1.4, 'M-2.4 1L-2 4M2.4 1L2 4M0 6L0 9') + ov(PAPER, 0, -9, 6.4, 6) + ln(STONE, 1.2, 'M-3 -13L-3.4 -11M0 -14L0 -12M3 -13L3.4 -11') + blink(3300, spots(YELLOW, 2, [[-3, -9.4], [3, -9.4]]) + spots(INK, 1.1, [[-3, -9.4], [3, -9.4]]), [0, -9]) + sh(YELLOW, 'M-1.8 -8Q0 -9.4 1.8 -8L0 -3.4z').replace('/>', ' stroke-width="1.4"/>') + sh(YELLOW, 'M-4.6 10L-2 10L-2 15L-5 15zM4.6 10L2 10L2 15L5 15z').replace('/>', ' stroke-width="1.4"/>');
  // a length of line with the wash still pegged to it
  const peg = x => sh(TAN, `M${x - 1.2} -3L${x + 1.2} -3L${x + 1.2} 3L${x - 1.2} 3z`).replace('/>', ' stroke-width="1.2"/>');
  const sock = sh(PAPER, 'M-3 0L4 0L4 10L10 13Q10 18 5 18Q-3 17 -3 12z') + ln(RED, 2, 'M-2 3.6L3 3.6M-2 7.6L3 7.6') + ln(INK, 1.2, 'M4 10Q1 12 2 15');
  const shirt = sh(SKY, 'M-7 0L-2 0Q0 3 2 0L7 0L13 6L9 10L7 8L7 18L-7 18L-7 8L-9 10L-13 6z') + ln(PAPER, 1.6, 'M0 5L0 15');
  const pants = sh(PINK, 'M-8 0L8 0L10 11L2 11L0 7L-2 11L-10 11z') + spots(PAPER, 1.3, [[-4, 4], [4, 4], [0, 3], [-6, 8], [6, 8]]);
  const hang = (x, y, late, art) => at(x, y, sway(11, 0, 900, art, [0, 0], late) + peg(-2));
  const lost = 9.4;
  const line = sway(5, 0, 1500, ln(INK, 2, 'M0 14Q-16 20 -42 18M0 14Q16 20 36 17') + hang(-31, 18, 0, pants) + hang(0, 15, 0.3, big(0.6, shirt)) + cut(0, lost, hang(28, 18, 0.6, sock)), [0, 14]);
  const P = [[0, -34, -48, 6, 1, 1, 0], [1, -30, -46, 4, 1, 1, 1], [3, -14, -40, -6], [5, 6, -46, -3], [7, 20, -40, 5], [9, 24, -34, 10], [9.5, 24, -38, -8], [11, 16, -46, -4], [12.4, 4, -36, -10], [13.4, -10, -26, -14], [14.4, -18, -28, 6], [16, -10, -44, 8], [18, 8, -48, 4], [19.4, 16, -52, 2, 1, 1, 1], [20.8, 22, -58, 0, 1, 1, 0]];
  const fallen = move([[lost - 0.02, 48, -20, 10, 1, 1, 0], [lost, 48, -20, 10, 1, 1, 1], [10.4, 40, -12, -30], [11.4, 50, -4, 26], [12.4, 40, 4, -26], [13.2, 46, 10, 80], [17, 46, 10, 80, 1, 1, 1], [18, 46, 10, 80, 1, 1, 0]], sock);
  const sockShade = move([[lost, 46, 0, 0, 0.6, 1, 0], [10.4, 44, 0, 0, 0.8, 1, 1], [13.2, 46, 0, 0, 1, 1], [17, 46, 0, 0, 1, 1, 1], [18, 46, 0, 0, 1, 1, 0]], shade(9, -6, 20, 2.6));
  return sockShade + fallen + fly(P, big(0.8, poses([[0, bird(0)], [3.4, bird(1)], [5.4, bird(0)], [9.2, bird(1)], [11, bird(0)], [14.2, bird(1)], [17.4, bird(0)]]) + line), 32, 26);
}, 5, 'air');
export default LIST;
