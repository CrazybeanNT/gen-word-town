// What plays on a tap: each thing has its own few effects, one is picked at random and never the same twice in a row.
const was = {};
export function vary(key, n, rnd = Math.random) { // 0..n-1
  const w = was[key], i = w === undefined ? Math.floor(rnd() * n) : (w + 1 + Math.floor(rnd() * (n - 1))) % n;
  return was[key] = i;
}
const packs = {};
export function deal(key, n, rnd = Math.random) { // 0..n-1, each once in a shuffled round before any comes again
  const p = packs[key] = packs[key] || { left: [], last: -1 };
  if (!p.left.length) { p.left = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i; i--) { const j = Math.floor(rnd() * (i + 1)); [p.left[i], p.left[j]] = [p.left[j], p.left[i]]; } if (p.left[n - 1] === p.last) p.left.unshift(p.left.pop()); }
  return p.last = p.left.pop();
}
export const SAD = ['creak', 'dust', 'sag'];
// what a tapped building plays: one of its own n acts (art/acts.js) by number, or, damaged, one of the sad ones
export const pick = (id, n, worn, rnd) => worn ? SAD[vary(id + ' worn', 3, rnd)] : vary(id, n, rnd);
// a damaged building sheds a little dust; each bit: x, y from its top middle, dx, dy, delay in ms
export const dust = (X, Y) => [[-18, 8, -26, 40, 0], [0, 4, -4, 48, 120], [16, 10, 24, 38, 60], [6, 12, 10, 46, 240]].map(([x, y, dx, dy, ms]) =>
  `<g transform="translate(${X + x} ${Y + y})"><path class="bit" style="--x:${dx}px;--y:${dy}px;--s:1.5;--t:${ms}ms" d="M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z" fill="#CBB994" stroke-width="1.6"/></g>`).join('');
export const spray = (x, y, perPixel, first, dusty) => `<svg width="140" height="140" viewBox="-70 -70 140 140" aria-hidden="true" style="position:absolute;left:${x - 70}px;top:${y - 70}px;transform:scale(${perPixel});pointer-events:none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">` + [[-30, -26, 0], [-14, -40, 40], [10, -42, 20], [28, -28, 60], [-36, -4, 80], [36, -6, 30]].map(([dx, dy, ms], i) =>
  `<path class="bit" style="--x:${dx}px;--y:${dy}px;--s:.8;--t:${ms}ms" d="${first && i % 2 ? 'M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2z' : 'M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z'}" fill="${first && i % 2 ? '#FFC72C' : dusty ? '#CBB994' : '#FFF9E8'}" stroke-width="1.6"/>`).join('') + '</svg>';
