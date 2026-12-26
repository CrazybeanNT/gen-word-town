import { C } from './constants.js?v=64';
import { ISLE } from './village.js?v=64';
const P = C.PLACEMENT, TOP = 4; // the word list has no level-5 words
const pickOne = (a, rnd) => a[Math.floor(rnd() * a.length)];
// Real-or-fake items every few questions catch yes-guessing.
export function createPlacement() { return { lvl: P.startLvl, up: 0, asked: [], log: [] }; }
export function nextItem(p, data, rnd = Math.random) {
  const i = p.log.length;
  if (i >= P.items) return null;
  if ((i + 1) % P.fakeEvery === 0 && data.fakes.length) {
    const fake = Math.floor((i + 1) / P.fakeEvery) % 2 === 1; // alternate fake / real
    if (fake) return { kind: 'realfake', w: pickOne(data.fakes, rnd), real: false, lvl: p.lvl };
  }
  const pool = data.words.filter(w => w.lvl === p.lvl && !p.asked.includes(w.w) && w.syn.length && w.ant.length); // near words can be near-synonyms, so a "No" pair always uses an antonym
  const w = pickOne(pool.length ? pool : data.words.filter(x => !p.asked.includes(x.w) && x.syn.length), rnd);
  if ((i + 1) % P.fakeEvery === 0) return { kind: 'realfake', w: w.w, real: true, lvl: w.lvl };
  const same = rnd() < 0.5 || !w.ant.length;
  const partner = same ? pickOne(w.syn, rnd) : pickOne(w.ant, rnd);
  return { kind: 'pair', w: w.w, b: partner.w, same, lvl: w.lvl };
}
export function answer(p, item, yes) {
  const ok = item.kind === 'pair' ? yes === item.same : yes === item.real;
  p.log.push({ kind: item.kind, w: item.w, lvl: item.lvl, ok, real: item.real });
  if (item.kind === 'pair') {
    p.asked.push(item.w);
    if (ok) { if (++p.up === 2) { p.lvl = Math.min(TOP, p.lvl + 1); p.up = 0; } } else { p.lvl = Math.max(1, p.lvl - 1); p.up = 0; }
  }
  return ok;
}
// Level = highest level answered at 70%+ (3+ items). Known = every word below that level, plus pairs answered right.
export function result(p, data, today) {
  let level = 0;
  for (let l = 1; l <= TOP; l++) {
    const xs = p.log.filter(x => x.kind === 'pair' && x.lvl === l);
    if (xs.length >= P.minItems && xs.filter(x => x.ok).length / xs.length >= P.passAcc) level = l;
  }
  const fakes = p.log.filter(x => x.kind === 'realfake' && x.real === false);
  const guessing = fakes.length > 0 && fakes.filter(x => !x.ok).length / fakes.length >= P.guessFakes;
  if (guessing) level = Math.max(0, level - 1);
  const known = new Set(data.words.filter(w => w.lvl < level).map(w => w.w));
  if (!guessing) p.log.forEach(x => { if (x.kind === 'pair' && x.ok) known.add(x.w); });
  return { level, guessing, known: [...known] };
}
// the level found on the first side of the bridge credits the far side's easier words too, once, when they load
export function creditFar(state, data, today) {
  const p = state.placement;
  if (!p || p.far || data.areas.length <= ISLE) return;
  data.words.forEach(w => { if (w.lvl < p.level && data.areaOf[w.group] >= ISLE && !state.words[w.w]) state.words[w.w] = { k: 1, due: today }; });
  p.far = 1;
}
// All checks are due at once; each waits for its area to open, and the session plan takes the first opened first.
export function applyResult(state, data, res, today) {
  const ws = res.known.map(w => data.byW[w]).filter(Boolean).sort((a, b) => data.areaOf[a.group] - data.areaOf[b.group] || a.lvl - b.lvl);
  ws.forEach(w => { state.words[w.w] = Object.assign(state.words[w.w] || {}, { k: 1, due: today }); });
  state.placement = { level: res.level, known: ws.length, day: today };
}
