import { isMastered } from './scheduler.js?v=33';
// a seal stays won even if a word later relapses
export const newSeals = (state, data) => data.groups.filter(g => !state.seals[g.id] && (data.byGroup[g.id] || []).length && data.byGroup[g.id].every(w => isMastered(state.words[w.w]))).map(g => g.id);
// "bene · male · well, badly" -> root "bene · male", meaning "well, badly"
export function rootParts(name) {
  const p = name.split(' · ');
  return p.length > 1 ? { root: p.slice(0, -1).join(' · '), meaning: p[p.length - 1] } : { root: name, meaning: '' };
}
