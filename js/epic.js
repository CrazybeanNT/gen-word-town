import { C } from './constants.js';
import { status, typeFor } from './scheduler.js';
import { startRun, shuffle } from './session.js';
import { epicBuilt } from './map.js';
import { EPICS } from './art.js';
const areaWords = (data, a) => data.areas[a].flatMap(g => data.byGroup[g] || []);
// '' (no epic here, or the area is still in the fog), 'locked', 'ready', 'wait' (lost today: again the next game day) or 'built'
export function epicState(state, data, a, today) {
  if (!EPICS[a] || a > state.areasDone) return '';
  if (epicBuilt(state, a)) return 'built';
  // a broken word is not mastered, so this also means no building in the area is damaged
  if (!areaWords(data, a).every(w => status(state.words[w.w]) === 'mastered')) return 'locked';
  const e = state.epics[a];
  return e && e.t >= today ? 'wait' : 'ready';
}
export const epicProgress = (state, data, a) => { const ws = areaWords(data, a); return { n: ws.length, mastered: ws.filter(w => status(state.words[w.w]) === 'mastered').length }; };
// the same number from every family, so the round spans the whole area
export function startEpic(state, data, a, today, rnd = Math.random) {
  const per = C.EPIC.size / data.areas[a].length;
  const ws = shuffle(data.areas[a].flatMap(g => shuffle(data.byGroup[g] || [], rnd).slice(0, per)), rnd);
  return Object.assign(startRun(state, data, today, rnd, ws.map(w => ({ w: w.w, type: typeFor(state.words[w.w], w, rnd) }))), { epic: a });
}
