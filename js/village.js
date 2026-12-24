import { C } from './constants.js';
import { status } from './scheduler.js';
export function levelOf(mastered, size) { return size ? Math.round(C.LEVELS * mastered / size) : 0; }
export function buildingInfo(state, data, gid, today) {
  const ws = data.byGroup[gid] || [];
  let mastered = 0, worn = 0, scaf = 0, gold = 0, lit = false;
  for (const w of ws) {
    const r = state.words[w.w];
    if (status(r) === 'mastered') mastered++;
    if (r && r.rl) { worn++; if (r.rp) scaf++; }
    if (r && r.gold) gold++;
    if (r && r.last === today) lit = true;
  }
  // broken words keep their level: a building is damaged, never shrunk
  return { gid, size: ws.length, mastered, worn, scaf, gold, lit, level: levelOf(mastered + worn, ws.length) };
}
export function villageState(state, data, today) {
  const b = data.areas.map(gs => gs.map(g => buildingInfo(state, data, g, today)));
  const area = a => {
    // a broken word still counts: a slip cracks its building but never holds back the fog
    const words = b[a].reduce((n, x) => n + x.size, 0), mastered = b[a].reduce((n, x) => n + x.mastered + x.worn, 0), need = needOf(a, words);
    return { words, mastered, need, left: Math.max(0, need - mastered), complete: mastered >= need };
  };
  return { b, area, done: state.areasDone, cur: Math.min(state.areasDone, data.areas.length - 1) };
}
// so the first reward comes in about a week
export const needOf = (a, words) => a === 0 ? Math.ceil(words / 2) : words;
// Fog only lifts in order: area n+1 opens when area n is complete. Never closes again.
export function updateAreas(state, data, today) {
  const vs = villageState(state, data, today), opened = [];
  while (state.areasDone < data.areas.length && vs.area(state.areasDone).complete) opened.push(++state.areasDone);
  return opened; // indexes of areas whose fog just lifted (== count of completed areas)
}
export function levelMap(state, data, today) {
  const m = {};
  data.areas.forEach(gs => gs.forEach(g => { m[g] = buildingInfo(state, data, g, today).level; }));
  return m;
}
export const wordsBefore = (data, a) => data.areas.slice(0, a).reduce((n, gs, i) => n + needOf(i, gs.reduce((m, g) => m + (data.byGroup[g] || []).length, 0)), 0);
