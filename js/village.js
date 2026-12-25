import { C } from './constants.js?v=48';
import { status } from './scheduler.js?v=48';
import { CELLS, AREAS } from './art.js?v=48';
export const total = (state, data) => state.open.length > ISLE ? data.areas.length : ISLE;
export const ISLE = 20, PORT = AREAS.findIndex(A => A.port); // areas to an island; where the second island is landed on
export function levelOf(mastered, size) { return size ? Math.round(C.LEVELS * mastered / size) : 0; }
export function buildingInfo(state, data, gid, today) {
  const ws = data.byGroup[gid] || [];
  let mastered = 0, worn = 0, lit = false;
  for (const w of ws) {
    const r = state.words[w.w];
    if (status(r) === 'mastered') mastered++;
    if (r && r.rl) worn++;
    if (r && r.last === today) lit = true;
  }
  // broken words keep their level: a building is damaged, never shrunk
  return { gid, size: ws.length, mastered, worn, lit, level: levelOf(mastered + worn, ws.length) };
}
export function villageState(state, data, today) {
  const b = data.areas.map(gs => gs.map(g => buildingInfo(state, data, g, today)));
  const area = a => {
    // a broken word still counts: a slip cracks its building but never holds back the fog
    const words = b[a].reduce((n, x) => n + x.size, 0), mastered = b[a].reduce((n, x) => n + x.mastered + x.worn, 0), need = needOf(a, words);
    return { words, mastered, need, left: Math.max(0, need - mastered), complete: mastered >= need };
  };
  return { b, area, done: state.areasDone, cur: curArea(state) };
}
// the area being built: the last one opened, or the last one finished while the next waits to be chosen
export const curArea = state => state.open[Math.min(state.areasDone, state.open.length - 1)];
export const rankOf = (state, a) => { const i = state.open.indexOf(a); return i < 0 ? state.open.length + a : i; };
export const isOpen = (state, data, gid) => state.open.includes(data.areaOf[gid]);
// so the first reward comes in about a week
export const needOf = (a, words) => a === 0 ? Math.ceil(words / 2) : words;
// state.open: the areas whose fog has lifted, in order; the first areasDone of them are complete. Fog never comes back.
export function updateAreas(state, data, today) {
  const vs = villageState(state, data, today), opened = [];
  while (state.areasDone < state.open.length && vs.area(state.open[state.areasDone]).complete) opened.push(++state.areasDone);
  return opened; // the count of completed areas after each one just finished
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
// how hard an area's words are, for the choice of the next one: hard = words of level 3 and up
export function areaLevel(data, a) {
  const l = data.areas[a].flatMap(g => data.byGroup[g] || []).map(w => w.lvl), avg = l.reduce((n, x) => n + x, 0) / l.length;
  const dots = avg < 2.3 ? 1 : avg < 2.7 ? 2 : 3;
  return { dots, name: ['Gentle', 'Medium', 'Hard'][dots - 1], hard: l.filter(x => x > 2).length, of: l.length };
}
// what has to happen before an area's fog can lift: 'pick' (now), 'next' (once the area being built is complete) or 'later' (a fog beside it goes first)
export function fogRule(state, data, a) {
  const now = choices(state, data);
  return now.length ? (now.includes(a) ? 'pick' : 'later') : state.open.some(b => beside(a, b)) ? 'next' : 'later';
}
export function chooseArea(state, a, data) { if (choices(state, data).includes(a)) state.open.push(a); }
