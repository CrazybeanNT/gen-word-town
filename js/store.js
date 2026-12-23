import { dayNum } from './days.js';
export const KEY = 'wordtown', VERSION = 1;
export function blank() {
  return { v: VERSION, created: dayNum(), words: {}, xp: 0, days: {}, placement: null, areasDone: 0, lastAcc: null, freezes: 0, frozen: [] };
}
// MIGRATIONS[n] turns a version-n save into version n+1. Add one whenever the shape changes; never drop fields users have.
const MIGRATIONS = {};
export function migrate(s) {
  if (!s || typeof s !== 'object' || typeof s.words !== 'object') throw new Error('not a Word Town save');
  s.v = s.v || 1;
  while (s.v < VERSION) { s = MIGRATIONS[s.v](s); }
  return Object.assign(blank(), s);
}
export function load(ls = globalThis.localStorage) {
  const raw = ls.getItem(KEY);
  if (!raw) return blank();
  try { return migrate(JSON.parse(raw)); } catch (e) {
    ls.setItem(KEY + '.unreadable.' + Date.now(), raw); // keep the bytes; never overwrite progress silently
    return blank();
  }
}
export function save(s, ls = globalThis.localStorage) { ls.setItem(KEY, JSON.stringify(s)); }
