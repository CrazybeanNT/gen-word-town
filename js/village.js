import { C } from './constants.js?v=96';
import { status } from './scheduler.js?v=96';
import { CELLS, AREAS } from './art.js?v=96';
export const ISLE = 20, PORT = AREAS.findIndex(A => A.port); // areas to each side of the bridge; the far one the bridge lands at, the first to open over there
// the bridge's record sits with the epics'. A save from before the bridge that already has far areas counts as having built it
export const bridged = state => !!(state.epics.bridge && state.epics.bridge.won) || state.open.some(a => a >= ISLE);
export const total = (state, data) => bridged(state) ? data.areas.length : ISLE;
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
  // The last area before the bridge: every word so far started, which readies the bridge test. The very last: every word mastered
  const area = a => {
    const i = state.open.indexOf(a), gate = i === ISLE - 1, last = i === 2 * ISLE - 1, all = gate || last, by = last || (a === 0 && !gate) ? 'mastered' : 'started', of = all ? state.open.slice(0, i + 1) : [a];
    const goal = x => all ? words(x) : needOf(x, words(x)), need = of.reduce((n, x) => n + goal(x), 0), got = of.reduce((n, x) => n + Math.min(goal(x), by === 'started' ? sum(x, y => y.started) : mastered(x)), 0);
    const half = halfOf(words(a)), toMaster = by === 'started' && !gate ? Math.max(0, half - mastered(a)) : 0, at = { words: words(a), mastered: mastered(a), gate, last, next: i + 2, of, lifts: got >= need && !toMaster };
    return by === 'started' && !gate && got >= need ? { ...at, by: 'mastered', need: half, got: half - toMaster, left: toMaster, toMaster: 0 } : { ...at, by, need, got, left: need - got, toMaster };
  };
  return { b, area, done: state.areasDone, cur: curArea(state) };
}
// the area being built: the last one opened, also while the next waits to be chosen
export const curArea = state => state.open[Math.min(state.areasDone, state.open.length - 1)];
export const rankOf = (state, a) => { const i = state.open.indexOf(a); return i < 0 ? state.open.length + a : i; };
export const isOpen = (state, data, gid) => state.open.includes(data.areaOf[gid]);
const halfOf = words => Math.ceil(words / 2);
// how many of an area's words count towards the next fog: half in the first, so the first reward comes in about a week
export const needOf = (a, words) => a === 0 ? halfOf(words) : words;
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
// data: without it, or before the far side's words are loaded, only the first side's areas
export function choices(state, data) {
  const n = data ? data.areas.length : ISLE;
  if (state.areasDone < state.open.length || state.open.length >= n) return [];
  if (state.open.length === ISLE) return bridged(state) ? [PORT] : [];
  return CELLS.map((c, a) => a).filter(a => a < n && !state.open.includes(a) && state.open.some(b => beside(a, b)));
}
export const fogText = ({ left, by, gate, last, next, toMaster }) => { if (toMaster) return `${left} to start · ${toMaster} to master`; const n = left + (by === 'started' ? ' new' : '') + ' word' + (left === 1 ? '' : 's'); return last ? n + ' to finish the village' : gate ? n + ' until the bridge test' : by === 'started' ? `${n} until area ${next}` : `Master ${n} to open area ${next}`; };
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
