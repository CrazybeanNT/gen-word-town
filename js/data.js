import { AREA_GROUPS } from './art.js?v=31';
export function index(wordsJson, groupsJson) {
  const groups = groupsJson.groups, byW = {}, byGroup = {}, groupById = {};
  groups.forEach(g => { groupById[g.id] = g; byGroup[g.id] = []; });
  const synOf = {}; // word -> headwords that list it as a synonym
  wordsJson.words.forEach(w => { byW[w.w] = w; (byGroup[w.group] = byGroup[w.group] || []).push(w); w.syn.forEach(s => (synOf[s.w] = synOf[s.w] || []).push(w.w)); });
  const areaOf = {}; // group id -> area index (fog order)
  AREA_GROUPS.forEach((gs, a) => gs.forEach(g => { areaOf[g] = a; }));
  return { areaOf, words: wordsJson.words, fakes: wordsJson.fakes || [], stub: !!wordsJson.stub, groups, groupById, byW, byGroup, synOf, areas: AREA_GROUPS };
}
