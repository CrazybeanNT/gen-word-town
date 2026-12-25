import { C } from './constants.js?v=46';
// Freeze tokens bridge missed days without adding to the streak.
const played = (s, d) => !!(s.days[d] && s.days[d].sessions);
export function streak(s, today) {
  let n = 0, d = played(s, today) ? today : today - 1;
  while (played(s, d) || s.frozen.includes(d)) { if (played(s, d)) n++; d--; }
  return n;
}
export const lastPlayed = s => Object.keys(s.days).filter(d => s.days[d].sessions).reduce((m, d) => Math.max(m, +d), -1);
// Rain on the village means a broken streak.
export function alive(s, today) {
  const last = lastPlayed(s);
  return last < 0 || played(s, today) || played(s, today - 1) || s.frozen.includes(today - 1);
}
// On opening the app: spend tokens on the missed days, but only if that bridges the whole gap.
export function applyFreezes(s, today) {
  const last = lastPlayed(s);
  if (last < 0) return 0;
  const gap = [];
  for (let d = last + 1; d < today; d++) if (!s.frozen.includes(d)) gap.push(d);
  if (!gap.length || gap.length > s.freezes) return 0;
  s.frozen.push(...gap); s.freezes -= gap.length;
  return gap.length;
}
export function earnFreezes(s, xpBefore, xpAfter) {
  const n = Math.floor(xpAfter / C.FREEZE_EVERY_XP) - Math.floor(xpBefore / C.FREEZE_EVERY_XP);
  const got = Math.max(0, Math.min(n, C.FREEZE_MAX - s.freezes));
  s.freezes += got;
  return got;
}
