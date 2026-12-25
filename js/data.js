import { AREA_GROUPS } from './art.js?v=52';
export function index(wordsJson, groupsJson) {
  const groups = groupsJson.groups, byW = {}, byGroup = {}, groupById = {};
  groups.forEach(g => { groupById[g.id] = g; byGroup[g.id] = []; });
  const synOf = {}; // word -> headwords that list it as a synonym
  wordsJson.words.forEach(w => { byW[w.w] = w; (byGroup[w.group] = byGroup[w.group] || []).push(w); w.syn.forEach(s => (synOf[s.w] = synOf[s.w] || []).push(w.w)); });
  const areaOf = {}; // group id -> area index (fog order)
  AREA_GROUPS.forEach((gs, a) => gs.forEach(g => { areaOf[g] = a; }));
  const far = AREA_GROUPS.findIndex(gs => !gs.every(g => groupById[g])); // the second island's areas count only once its families are loaded
  return { areaOf, words: wordsJson.words, fakes: wordsJson.fakes || [], stub: !!wordsJson.stub, groups, groupById, byW, byGroup, synOf, areas: far < 0 ? AREA_GROUPS : AREA_GROUPS.slice(0, far) };
}
export const grow = (data, w, g) => index({ words: [...data.words, ...w.words], fakes: [...data.fakes, ...(w.fakes || [])], stub: data.stub || !!w.stub }, { groups: [...data.groups, ...g.groups] });
