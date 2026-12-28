import { C } from './constants.js?v=91';
import { status } from './scheduler.js?v=91';
import { isOpen } from './village.js?v=91';
import { weekStart } from './days.js?v=91';
import { startRun, shuffle } from './session.js?v=91';
// [] = no boss this week
export function bossWords(state, data, today) {
  const rec = w => state.words[w.w], S = w => rec(w).f.S, owed = w => (rec(w).wr || 0) - (rec(w).bw || 0); // misses since the boss was last beaten on it
  const seen = data.words.filter(w => isOpen(state, data, w.group) && ['learning', 'mastered'].includes(status(rec(w))));
  const out = seen.filter(w => owed(w) > 0).sort((a, b) => owed(b) - owed(a) || S(a) - S(b)).slice(0, C.BOSS.size);
  const shaky = w => status(rec(w)) === 'learning' || rec(w).due <= today;
  // beaten words fill in last, so beating the boss never leaves it too few words
  if (out.length < C.BOSS.min) out.push(...seen.filter(w => !out.includes(w) && (shaky(w) || rec(w).wr > 0)).sort((a, b) => shaky(b) - shaky(a) || S(a) - S(b)).slice(0, C.BOSS.size - out.length));
  return out.length >= C.BOSS.min ? out : [];
}
export const bossOpen = (state, today) => !(state.gear && state.gear.box) && (!state.boss || state.boss.wk !== weekStart(today)); // last week's boxes first
export function startBoss(state, data, today, rnd = Math.random) {
  const items = shuffle(bossWords(state, data, today), rnd).map(w => ({ w: w.w, type: 'gap' }));
  return Object.assign(startRun(state, data, today, rnd, items), { boss: true });
}
