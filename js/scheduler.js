import { createDeck, Grade } from './vendor/femto-fsrs.js?v=37';
import { C } from './constants.js?v=37';
// One record per word in state.words:
// { seen, k (placement says known), s (stage: 0 quickfire, 1 pick, 2 gap, 3 mixed), f: FSRS card {D,S,I}, due, last, n, ok, gp (passed a gap), rl (broken: a mastered word missed), gold (times mended), md (day first mastered), wr (first misses, ever), bw (wr when last beaten in the boss) }
const deck = createDeck({ requestedRetentionRate: C.RETENTION });
export { Grade };
// once mastered, a word stays mastered until it is missed; a mended word counts again even if FSRS stability is still low
export const isMastered = r => !!(r && r.seen && !r.rl && (r.md || (r.gp && r.f && r.f.S >= C.MASTER_STABILITY)));
export function status(r) {
  if (!r || (!r.seen && !r.k)) return 'new';
  if (!r.seen) return 'known';
  return isMastered(r) ? 'mastered' : 'learning';
}
export function grade(r, ok, type, today, g = ok ? Grade.GOOD : Grade.AGAIN) {
  const was = isMastered(r), mend = ok && r.rl;
  if (r.k && !r.seen) { // placement check: pass = mastered straight away, fail = learn it from the start
    r.f = deck.newCard(ok ? Grade.EASY : Grade.AGAIN);
    r.s = ok ? 3 : 0; r.gp = ok ? 1 : 0; r.k = 0;
  } else if (mend) { r.rl = 0; r.gold = (r.gold || 0) + 1; } // mended with gold at once; its schedule stays as the miss left it
  else {
    r.f = r.f ? deck.gradeCard(r.f, Math.max(0, today - r.last), g) : deck.newCard(g);
    r.s = ok ? Math.min(3, (r.s || 0) + 1) : Math.max(0, (r.s || 0) - 1);
    if (ok && type === 'gap') r.gp = 1;
    if (!ok && was) { r.gp = 0; r.rl = 1; r.md = r.md || today; } // broken: its building cracks
  }
  r.seen = 1; r.last = today; r.due = today + (mend || !ok ? 1 : Math.max(1, Math.round(r.f.I))); // a missed word, or one just mended, comes back tomorrow: many right answers in a day can stretch its interval past a year
  r.n = (r.n || 0) + 1; r.ok = (r.ok || 0) + (ok ? 1 : 0);
  if (!r.md && isMastered(r)) r.md = today;
  return r;
}
export const canPick = w => (w.syn || []).length >= 2;
export function typeFor(r, w, rnd = Math.random, root = true) {
  if (!r || (!r.seen && !r.k)) return 'intro';
  if (!r.seen) return 'gap'; // placement check
  const quick = 'quickfire', pick = canPick(w) ? 'pick' : quick; // fewer than 2 synonyms: never Pick
  const listen = w.stub ? pick : 'listen'; // stub words have no audio clip
  const top = root && w.clue ? 1 : 0.9; // root is the last tenth of each mix; a word with no fair clue never gets one
  if (isMastered(r)) { const x = rnd() * top; return x < 0.6 ? 'gap' : x < 0.75 ? pick : x < 0.9 ? listen : 'root'; }
  const s = r.s || 0;
  if (s === 0) return quick;
  if (s === 1) return pick;
  if (s === 2) return 'gap';
  const x = rnd() * top;
  return x < 0.5 ? 'gap' : x < 0.65 ? pick : x < 0.8 ? quick : x < 0.9 ? listen : 'root';
}
