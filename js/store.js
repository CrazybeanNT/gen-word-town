import { dayNum } from './days.js?v=96';
import { C } from './constants.js?v=96';
import { ITEMS } from './gear-items.js?v=96';
export const KEY = 'wordtown', VERSION = 2;
// Equipment. own: { id: day won }; on: { group: id worn }; box: a win's boxes, { wk, ids, open }, until one is kept; n: wins that gave boxes; rare: a rare find has been offered; sets: { matching set: day first worn }; last: the share right of the last 7 rounds
// day: what counts for one game day only, KIT_DAY; st: each item's own counts, KIT
export const KIT_DAY = { d: 0, done: 0, tries: 0, xp: {}, used: {}, right: [], miss: [], best: 0, skim: 0, clean: 0, seal: 0, bday: [], asks: 0, fib: [], fibAt: 0, spell: '', spellTry: 0, mail: [], mailAt: 0, mailTry: 0, mailOne: 0, extra: 0, call: '', sent: 0, letters: '', got: '', whistled: 0, given: 0, stones: 0, page: -1, dial: '', par: [] };
export const KIT = { h1: { best: 0 }, h2: { poems: [] }, h7: { got: [] }, h8: { n: 0, d: 0 }, h10: { n: 0 }, t3: { wk: 0, won: 0, left: 0, d: 0 }, t5: { n: 0 }, t6: { ids: [] }, t7: { wk: 0, n: {} }, t8: { names: {} }, t10: { got: '', long: [], n: 0 }, t12: { wk: 0, ids: [], got: [], paid: 0 },
  b2: { q: [] }, b3: { days: 0, d: 0, ad: 0, as: [] }, b4: { m: 0 }, b6: { n: 0, best: 0 }, b8: { n: 0 }, b10: { d: 0, id: '' }, b11: { best: 0 }, p1: { at: [], paid: {} }, p2: { d: 0, as: '', had: [] }, p3: { n: 0, d: 0 }, p4: { n: 0 }, p7: { n: 0 }, p8: { best: 0 }, p9: { id: '', n: 0, d: 0 }, p10: { from: 0, w: {}, ev: {} }, p11: { had: [] }, p13: { n: 0, next: '', pets: [], sit: '' } };
const copy = x => JSON.parse(JSON.stringify(x));
export const blankGear = () => copy({ own: {}, on: {}, box: null, n: 0, rare: 0, sets: {}, last: [], day: KIT_DAY, st: {} });
export function blank() {
  return { v: VERSION, created: dayNum(), words: {}, xp: 0, days: {}, placement: null, areasDone: 0, open: [0], lastAcc: null, freezes: 0, frozen: [], exported: null, persist: null, auto: true, quillBest: 0, seals: {}, boss: null, epics: {}, sea: {}, seaDue: [], gear: blankGear() }; // seaDue: what was drawn for the sea and has not been played out yet
}
// MIGRATIONS[n] turns a version-n save into version n+1. Add one whenever the shape changes; never drop fields users have.
const MIGRATIONS = {
  1: s => Object.assign(s, { v: 2, open: Array.from({ length: Math.min((s.areasDone || 0) + 1, 20) }, (x, i) => i) }) // areas opened in the old fixed order
};
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
// a save file is outside input: keys like __proto__ would reach Object.assign and swap the state's prototype
export const parseSave = raw => JSON.parse(raw, (k, v) => BAD_KEYS.has(k) ? undefined : v);
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const isNum = Number.isFinite, isStr = (x, n = 60) => typeof x === 'string' && x.length <= n, isStrs = x => Array.isArray(x) && x.every(y => isStr(y, 120));
// lists of more than plain words, and how long a list may be
const ROW = { poems: x => isObj(x) && isNum(x.d) && isStrs(x.l) && x.l.length === 3, q: x => isObj(x) && isStr(x.g) && isStr(x.id), at: x => isObj(x) && isStr(x.w) && isNum(x.d) }, MOST = { poems: 50, at: 8, pets: 400, got: 700, ids: 400 };
// a part that is not what it should be starts again; the rest is kept. Counts are whole numbers: text or a fraction in one would reach the XP, or stop a round from ending
const isCount = x => Number.isSafeInteger(x) && x >= 0, VALUE = { names: x => isStr(x, 1e4), w: x => isStr(x), ev: isStrs };
function repaired(got, like, key) {
  if (typeof like === 'number') return isCount(got) || key === 'page' && got === -1 ? got : like;
  if (typeof like === 'string') return isStr(got) ? got : like;
  if (Array.isArray(like)) return Array.isArray(got) ? got.filter(ROW[key] || (x => isStr(x))).slice(-(MOST[key] || 100)) : [];
  const out = {}; if (isObj(got)) for (const [k, v] of Object.entries(got)) if ((VALUE[key] || isCount)(v)) out[k] = key === 'names' ? v.slice(0, 24) : v;
  return out;
}
const fields = (got, like) => { const out = isObj(got) ? { ...got } : {}; for (const k in like) out[k] = repaired(out[k], like[k], k); return out; };
export function cleanGear(g) {
  if (!isObj(g)) return blankGear();
  const nums = x => repaired(x, {}, ''), out = Object.assign(blankGear(), g, { sets: nums(g.sets), day: fields(g.day, KIT_DAY), n: repaired(g.n, 0), rare: repaired(g.rare, 0), last: Array.isArray(g.last) ? g.last.filter(isNum).slice(-7) : [] });
  out.own = Object.fromEntries(Object.entries(isObj(g.own) ? g.own : {}).filter(([, d]) => isNum(d))); // an id this version does not know is kept, and not worn
  out.on = Object.fromEntries(Object.entries(isObj(g.on) ? g.on : {}).filter(([slot, id]) => isStr(id) && ITEMS[id] && ITEMS[id].g === slot && out.own[id] != null));
  out.st = {}; if (isObj(g.st)) for (const [id, x] of Object.entries(g.st)) if (isObj(x)) out.st[id] = Object.hasOwn(KIT, id) ? fields(x, KIT[id]) : x;
  const ids = isObj(g.box) && Array.isArray(g.box.ids) ? [...new Set(g.box.ids)].filter(id => isStr(id) && ITEMS[id] && out.own[id] == null).slice(0, 3) : [];
  out.box = ids.length ? { wk: repaired(g.box.wk, 0), ids, open: ids.map(id => Array.isArray(g.box.open) && g.box.open[g.box.ids.indexOf(id)] ? 1 : 0) } : null;
  return out;
}
export function migrate(s) {
  if (!isObj(s) || !isObj(s.words) || !Object.values(s.words).every(isObj)) throw new Error('not a Word Town save');
  s.v = s.v || 1;
  while (s.v < VERSION) { s = MIGRATIONS[s.v](s); }
  for (const r of Object.values(s.words)) if (r.rl && r.due > r.last + 1) r.due = r.last + 1; // before v35 a broken word could be scheduled a year out
  if (!isObj(s.sea)) s.sea = {}; // sightings: { id: { n: times, d: first day } }; an id this version does not know is kept
  for (const [id, r] of Object.entries(s.sea)) if (!isObj(r) || !(r.n > 0) || !Number.isFinite(r.d)) delete s.sea[id];
  s.seaDue = Array.isArray(s.seaDue) ? s.seaDue.filter(id => typeof id === 'string').slice(0, 20) : [];
  s.gear = cleanGear(s.gear);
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
