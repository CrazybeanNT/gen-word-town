import { dayNum } from './days.js?v=83';
import { C } from './constants.js?v=83';
export const KEY = 'wordtown', VERSION = 2;
export function blank() {
  return { v: VERSION, created: dayNum(), words: {}, xp: 0, days: {}, placement: null, areasDone: 0, open: [0], lastAcc: null, freezes: 0, frozen: [], exported: null, persist: null, auto: true, quillBest: 0, seals: {}, boss: null, epics: {}, sea: {}, seaDue: [] }; // seaDue: what was drawn for the sea and has not been played out yet
}
// MIGRATIONS[n] turns a version-n save into version n+1. Add one whenever the shape changes; never drop fields users have.
const MIGRATIONS = {
  1: s => Object.assign(s, { v: 2, open: Array.from({ length: Math.min((s.areasDone || 0) + 1, 20) }, (x, i) => i) }) // areas opened in the old fixed order
};
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
// a save file is outside input: keys like __proto__ would reach Object.assign and swap the state's prototype
export const parseSave = raw => JSON.parse(raw, (k, v) => BAD_KEYS.has(k) ? undefined : v);
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
export function migrate(s) {
  if (!isObj(s) || !isObj(s.words) || !Object.values(s.words).every(isObj)) throw new Error('not a Word Town save');
  s.v = s.v || 1;
  while (s.v < VERSION) { s = MIGRATIONS[s.v](s); }
  for (const r of Object.values(s.words)) if (r.rl && r.due > r.last + 1) r.due = r.last + 1; // before v35 a broken word could be scheduled a year out
  if (!isObj(s.sea)) s.sea = {}; // sightings: { id: { n: times, d: first day } }; an id this version does not know is kept
  for (const [id, r] of Object.entries(s.sea)) if (!isObj(r) || !(r.n > 0) || !Number.isFinite(r.d)) delete s.sea[id];
  s.seaDue = Array.isArray(s.seaDue) ? s.seaDue.filter(id => typeof id === 'string').slice(0, 20) : [];
  return Object.assign(blank(), s);
}
export function load(ls = globalThis.localStorage) {
  const raw = ls.getItem(KEY);
  if (!raw) return blank();
  try { return migrate(parseSave(raw)); } catch (e) {
    ls.setItem(KEY + '.unreadable.' + Date.now(), raw); // keep the bytes; never overwrite progress silently
    return blank();
  }
}
export function save(s, ls = globalThis.localStorage) { ls.setItem(KEY, JSON.stringify(s)); }
// the session in progress, so a reload or iOS killing the app resumes it instead of losing its XP and streak day
export const RUN_KEY = KEY + '.run';
export function saveRun(run, ls = globalThis.localStorage) { if (run) ls.setItem(RUN_KEY, JSON.stringify(run)); else ls.removeItem(RUN_KEY); }
export function loadRun(ls = globalThis.localStorage) {
  try {
    const run = JSON.parse(ls.getItem(RUN_KEY));
    // v6 to v8 could save a typed question: ask it as Fill the gap, or show it answered if it was
    if (run) for (const it of run.items) if (it.type === 'type') {
      it.type = 'gap';
      if (it.phase === 'done') { it.q.opts = [{ w: it.w, m: '', ok: true }]; it.pick = it.ok ? it.w : it.typed; } else delete it.q;
    }
    return run;
  } catch (e) { return null; }
}
// a run saved before a word-list update can name words that are gone
export const runFits = (run, data) => !!run && run.items.every(it => data.byW[it.w] || (it.type === 'realfake' && !it.real));
export const DELETED_KEY = KEY + '.deleted';
// raw copies, so an undo gives back the save byte for byte
export function deleteSave(ls = globalThis.localStorage) {
  const raw = ls.getItem(KEY);
  if (raw) ls.setItem(DELETED_KEY, raw);
  ls.removeItem(KEY); ls.removeItem(RUN_KEY);
}
export function undoDelete(ls = globalThis.localStorage) {
  const raw = ls.getItem(DELETED_KEY);
  if (raw) ls.setItem(KEY, raw);
  return load(ls);
}
export const backupDue = (s, today) => Object.values(s.days).some(d => d.sessions) && today - (s.exported == null ? s.created : s.exported) > C.BACKUP_EVERY_DAYS;
