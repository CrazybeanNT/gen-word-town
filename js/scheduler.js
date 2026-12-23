import { createDeck, Grade } from './vendor/femto-fsrs.js';
import { C } from './constants.js';
// One record per word in state.words:
// { seen, k (placement says known), s (stage: 0 quickfire, 1 pick, 2 gap, 3 mixed with typing), f: FSRS card {D,S,I}, due, last, n, ok, gp (passed a gap), rl (relapsed), md (day first mastered) }
const deck = createDeck({ requestedRetentionRate: C.RETENTION });
export { Grade };
export const isMastered = r => !!(r && r.seen && r.gp && r.f && r.f.S >= C.MASTER_STABILITY);
export function status(r) {
  if (!r || (!r.seen && !r.k)) return 'new';
  if (!r.seen) return 'known';
  return isMastered(r) ? 'mastered' : 'learning';
}
export function grade(r, ok, type, today, g = ok ? Grade.GOOD : Grade.AGAIN) {
  const was = isMastered(r);
  if (r.k && !r.seen) { // placement check: pass = mastered straight away, fail = learn it from the start
    r.f = deck.newCard(ok ? Grade.EASY : Grade.AGAIN);
    r.s = ok ? 3 : 0; r.gp = ok ? 1 : 0; r.k = 0;
  } else {
    const soft = !ok && g === Grade.HARD; // a close synonym typed: not right, but no lapse either
    r.f = r.f ? deck.gradeCard(r.f, Math.max(0, today - r.last), g) : deck.newCard(g);
    r.s = ok ? Math.min(3, (r.s || 0) + 1) : soft ? r.s || 0 : Math.max(0, (r.s || 0) - 1);
    if (ok && (type === 'gap' || type === 'type')) r.gp = 1;
    if (!ok && was && !soft) { r.gp = 0; r.rl = 1; } // relapse: back to learning, scaffolding on its building
  }
  r.seen = 1; r.last = today; r.due = today + Math.max(1, Math.round(r.f.I));
  r.n = (r.n || 0) + 1; r.ok = (r.ok || 0) + (ok ? 1 : 0);
  if (isMastered(r)) { r.rl = 0; if (!r.md) r.md = today; }
  return r;
}
export const canPick = w => (w.syn || []).length >= 2;
export function typeFor(r, w, rnd = Math.random) {
  if (!r || (!r.seen && !r.k)) return 'intro';
  if (!r.seen) return 'gap'; // placement check
  const quick = 'quickfire', pick = canPick(w) ? 'pick' : quick; // fewer than 2 synonyms: never Pick
  const typed = r.gp ? 'type' : 'gap'; // Finish the sentence only once a Fill the gap has passed
  if (isMastered(r)) { const x = rnd(); return x < 0.3 ? 'gap' : x < 0.6 ? typed : pick; }
  const s = r.s || 0;
  if (s === 0) return quick;
  if (s === 1) return pick;
  if (s === 2) return 'gap';
  const x = rnd();
  return x < 0.3 ? 'gap' : x < 0.5 ? typed : x < 0.8 ? pick : quick;
}
