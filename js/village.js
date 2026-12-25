import { C } from './constants.js?v=57';
import { status } from './scheduler.js?v=57';
import { CELLS, AREAS } from './art.js?v=57';
export const total = (state, data) => state.open.length > ISLE ? data.areas.length : ISLE;
export const ISLE = 20, PORT = AREAS.findIndex(A => A.port); // areas to an island; where the second island is landed on
export function levelOf(mastered, size) { return size ? Math.round(C.LEVELS * mastered / size) : 0; }
export function buildingInfo(state, data, gid, today) {
  const ws = data.byGroup[gid] || [];
  let mastered = 0, worn = 0, started = 0, lit = false;
  for (const w of ws) {
    const r = state.words[w.w];
    const st = status(r);
    if (st === 'mastered') mastered++;
    if (st === 'mastered' || st === 'learning') started++;
    if (r && r.rl) worn++;
    if (r && r.last === today) lit = true;
  }
  // broken words keep their level: a building is damaged, never shrunk
  return { gid, size: ws.length, mastered, worn, started, lit, level: levelOf(mastered + worn, ws.length) };
}
export function villageState(state, data, today) {
  const b = data.areas.map(gs => gs.map(g => buildingInfo(state, data, g, today)));
  const sum = (a, f) => b[a].reduce((n, x) => n + f(x), 0), words = a => sum(a, x => x.size);
  // a broken word still counts: a slip cracks its building but never holds back the fog
  const mastered = a => sum(a, x => x.mastered + x.worn);
  // what lifts the next fog. The first area: half its words mastered. After it: every word started.
  // The last area of an island: the whole island mastered, as nothing else would promise a finished island
  const area = a => {
    const i = state.open.indexOf(a), last = i % ISLE === ISLE - 1, by = a === 0 || last ? 'mastered' : 'started', of = last ? state.open.slice(i - ISLE + 1, i + 1) : [a];
    const need = of.reduce((n, x) => n + needOf(x, words(x)), 0), got = of.reduce((n, x) => n + Math.min(needOf(x, words(x)), by === 'started' ? sum(x, y => y.started) : mastered(x)), 0);
    return { words: words(a), mastered: mastered(a), by, last, next: i + 2, of, need, got, left: need - got, lifts: got >= need };
  };
  return { b, area, done: state.areasDone, cur: curArea(state) };
}
// the area being built: the last one opened, also while the next waits to be chosen
export const curArea = state => state.open[Math.min(state.areasDone, state.open.length - 1)];
export const rankOf = (state, a) => { const i = state.open.indexOf(a); return i < 0 ? state.open.length + a : i; };
export const isOpen = (state, data, gid) => state.open.includes(data.areaOf[gid]);
// how many of an area's words count towards the next fog: half in the first, so the first reward comes in about a week
export const needOf = (a, words) => a === 0 ? Math.ceil(words / 2) : words;
// state.open: the areas whose fog has lifted, in order; the first areasDone of them have earned the next one. Fog never comes back.
export function updateAreas(state, data, today) {
  const vs = villageState(state, data, today), opened = [];
  while (state.areasDone < state.open.length && vs.area(state.open[state.areasDone]).lifts) opened.push(++state.areasDone);
  return opened; // areasDone after each one just earned
}
export function levelMap(state, data, today) {
  const m = {};
  data.areas.forEach(gs => gs.forEach(g => { m[g] = buildingInfo(state, data, g, today).level; }));
  return m;
}
const beside = (a, b) => Math.abs(CELLS[a][0] - CELLS[b][0]) === 1 && Math.abs(CELLS[a][1] - CELLS[b][1]) === 1; // diamonds sharing an edge
// data: without it, or before the second island's words are loaded, only the first island's areas
export function choices(state, data) {
  const n = data ? data.areas.length : ISLE;
  if (state.areasDone < state.open.length || state.open.length >= n) return [];
  const near = CELLS.map((c, a) => a).filter(a => a < n && !state.open.includes(a) && state.open.some(b => beside(a, b)));
  return near.length ? near : [PORT]; // nothing left beside an open area: the first island is complete
}
export const fogText = ({ left, by, last, next }) => { const n = left + (by === 'started' ? ' new' : '') + ' word' + (left === 1 ? '' : 's'); return last ? n + ' to finish the island' : by === 'started' ? `${n} until area ${next}` : `Master ${n} to open area ${next}`; };
// how hard an area's words are, for the choice of the next one: hard = words of level 3 and up
export function areaLevel(data, a) {
  const l = data.areas[a].flatMap(g => data.byGroup[g] || []).map(w => w.lvl), avg = l.reduce((n, x) => n + x, 0) / l.length;
  const dots = avg < 2.3 ? 1 : avg < 2.7 ? 2 : 3;
  return { dots, name: ['Gentle', 'Medium', 'Hard'][dots - 1], hard: l.filter(x => x > 2).length, of: l.length };
}
// what has to happen before an area's fog can lift: 'pick' (now), 'next' (once the area being built has earned it) or 'later' (a fog beside it goes first)
export function fogRule(state, data, a) {
  const now = choices(state, data);
  return now.length ? (now.includes(a) ? 'pick' : 'later') : state.open.some(b => beside(a, b)) ? 'next' : 'later';
}
export function chooseArea(state, a, data) { if (choices(state, data).includes(a)) state.open.push(a); }
