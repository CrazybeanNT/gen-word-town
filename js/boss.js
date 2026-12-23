import { C } from './constants.js';
import { status } from './scheduler.js';
import { weekStart } from './days.js';
import { startRun, shuffle } from './session.js';
// [] = no boss this week
export function bossWords(state, data, today) {
  const rec = w => state.words[w.w], S = w => rec(w).f.S;
  const seen = data.words.filter(w => ['learning', 'mastered'].includes(status(rec(w))));
  const out = seen.filter(w => rec(w).wr > 0).sort((a, b) => rec(b).wr - rec(a).wr || S(a) - S(b)).slice(0, C.BOSS.size);
  if (out.length < C.BOSS.min) out.push(...seen.filter(w => !out.includes(w) && (status(rec(w)) === 'learning' || rec(w).due <= today)).sort((a, b) => S(a) - S(b)).slice(0, C.BOSS.size - out.length));
  return out.length >= C.BOSS.min ? out : [];
}
export const bossOpen = (state, today) => !state.boss || state.boss.wk !== weekStart(today);
export function startBoss(state, data, today, rnd = Math.random) {
  const items = shuffle(bossWords(state, data, today), rnd).map(w => ({ w: w.w, type: state.words[w.w].gp ? 'type' : 'gap' }));
  return Object.assign(startRun(state, data, today, rnd, items), { boss: true, firstToday: false });
}
