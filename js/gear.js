// Equipment: what is worn, what it does to a round, to its XP and to what turns up, and the boxes a boss win brings.
// The items are in gear-items.js, what they say in gear-words.js, the screens in screens/gear.js.
import { C } from './constants.js?v=93';
import { ITEMS, SETS, GROUPS } from './gear-items.js?v=93';
import { HEADLINES, SERIAL, STOPS, LEFT } from './gear-words.js?v=93';
import { KIT, KIT_DAY } from './store.js?v=93';
import { status, isMastered, typeFor } from './scheduler.js?v=93';
import { banned, shuffle, startRun, typed } from './session.js?v=93';
import { isOpen, buildingInfo } from './village.js?v=93';
import { weekStart } from './days.js?v=93';
import { streak, earnFreezes } from './streak.js?v=93';
import { rootParts } from './seals.js?v=93';
import { things, draw, TIERS } from './sea.js?v=93';

const copy = x => JSON.parse(JSON.stringify(x)), uniq = a => [...new Set(a)], cap = s => s[0].toUpperCase() + s.slice(1);
const BUDGET = 35; // XP a slot can pay in a day, with the XP of the questions its item adds
export const kit = (state, id) => state.gear.st[id] = state.gear.st[id] || copy(KIT[id]);
// worn now: [{ id, slot, copy }]. One pair of boots can stand for two others, and one pocket thing for another item (copy: it is not a piece of a set)
export function worn(state) {
  const g = state.gear, out = [], add = (id, slot, copy) => { if (ITEMS[id] && !out.some(w => w.id === id)) out.push(copy ? { id, slot, copy } : { id, slot }); };
  for (const slot in GROUPS) add(g.on[slot], slot);
  if (g.on.boots === 'b3' && kit(state, 'b3').ad === g.day.d) kit(state, 'b3').as.forEach(id => add(id, 'boots'));
  if (g.on.pocket === 'p2' && kit(state, 'p2').d === g.day.d) add(kit(state, 'p2').as, 'pocket', true);
  return out;
}
export const has = (state, id) => worn(state).some(w => w.id === id);
const setIn = (list, key) => SETS[key].slice(1).every(id => list.some(w => w.id === id && !w.copy));
export const setOn = (state, key) => setIn(worn(state), key);
// the pieces of a set worn but for one, once all of it is owned
export const stitched = state => { const on = worn(state).filter(w => !w.copy).map(w => w.id); return Object.values(SETS).map(s => s.slice(1)).filter(ids => ids.every(id => state.gear.own[id] != null) && ids.filter(id => on.includes(id)).length === ids.length - 1).flatMap(ids => ids.filter(id => on.includes(id))); };

const DAILY = { hat: ['h1', 'h2', 'h3', 'h4', 'h5', 'h7', 'h8', 'h9', 'h10', 'h11', 'h12'], tool: ['t1', 't2', 't4', 't5', 't9', 't11'], boots: ['b1', 'b2', 'b5', 'b6', 'b7', 'b8', 'b9', 'b11'], pocket: ['p5', 'p7', 'p8', 'p11', 'p12', 'p14'] }; // these work on the day they are put on
export const COPIED = Object.values(DAILY).flat();
// a new game day: the day's counts start again and the changing items change. Never during a round, so one that runs past 4am ends on its own day
export function daily(state, data, today, rnd = Math.random) {
  const g = state.gear, was = JSON.stringify(g);
  if (today > g.day.d || today < g.day.d - 7) g.day = Object.assign(copy(KIT_DAY), { d: today }); // the clock put back a little is the same day still
  const d = g.day.d, own = Object.keys(g.own).filter(id => ITEMS[id]);
  if (g.on.boots === 'b3') { const s = kit(state, 'b3'); if (s.days >= 10 && s.ad !== d) { s.ad = d; s.as = shuffle(own.filter(id => ITEMS[id].g === 'boots' && id !== 'b3'), rnd).slice(0, 2); } }
  if (g.on.pocket === 'p2') {
    const s = kit(state, 'p2'), on = Object.values(g.on), can = own.filter(id => COPIED.includes(id) && !on.includes(id) && ready(state, data, today, id));
    if (s.d !== d) { s.d = d; if (can.every(id => s.had.includes(id))) s.had = []; s.as = shuffle(can.filter(id => !s.had.includes(id)), rnd)[0] || ''; if (s.as) s.had.push(s.as); }
  }
  return JSON.stringify(g) !== was;
}
// dressed for the day once its first full round is done: only an empty slot, or what was won today, can still go on
export const canWear = (state, id, today) => { const g = state.gear, slot = ITEMS[id].g; return g.own[id] != null && g.on[slot] !== id && (!g.day.done || !g.on[slot] || g.own[id] === today); };
export function wear(state, data, id, today, rnd) { // the name of a set worn whole for the first time, or ''
  if (!canWear(state, id, today)) return '';
  state.gear.on[ITEMS[id].g] = id; daily(state, data, today, rnd);
  const key = Object.keys(SETS).find(k => !state.gear.sets[k] && setOn(state, k)); if (!key) return '';
  state.gear.sets[key] = today; return SETS[key][0];
}
export const takeOff = (state, slot) => { if (!state.gear.day.done) delete state.gear.on[slot]; };

// XP: at most BUDGET a slot a day; over: a prize that took days, or great luck, on top of it
function pay(state, slot, n, over) {
  if (over) return n;
  const x = state.gear.day.xp, p = Math.max(0, Math.min(n, BUDGET - (x[slot] || 0))); x[slot] = (x[slot] || 0) + p; return p;
}
export function payNow(state, today, id, n) { // away from a round
  const w = worn(state).find(w => w.id === id), p = w ? pay(state, w.slot, n) : 0, was = state.xp, day = state.days[today] = state.days[today] || { sessions: 0, answers: 0, correct: 0, xp: 0 };
  state.xp += p; day.xp += p; earnFreezes(state, was, state.xp); return p;
}
// one "once a day" use a slot, two for the boots that stand for two
export const unused = (state, id) => { const u = state.gear.day.used, w = worn(state).find(w => w.id === id); return !!w && !u[id] && (u[w.slot] || 0) < (state.gear.on[w.slot] === 'b3' ? 2 : 1); };
export function use(state, id) { const u = state.gear.day.used, w = worn(state).find(w => w.id === id); if (u[id] || !w) return; u[id] = 1; u[w.slot] = (u[w.slot] || 0) + 1; }

// ---- words that may show outside a round: answered today, or mastered and not up for review or a check soon, so nothing here gives an answer away
export function safe(state, data, today) {
  const rec = w => state.words[w] || {}, next = data.words.filter(w => isMastered(rec(w.w)) && rec(w.w).due > today).sort((a, b) => rec(a.w).last - rec(b.w).last).slice(0, 5).map(w => w.w);
  return w => !!data.byW[w] && (rec(w).seen && rec(w).last === today || isMastered(rec(w)) && rec(w).due > today + 2 && !next.includes(w));
}
const todays = (state, data) => uniq([...state.gear.day.miss, ...state.gear.day.right]).filter(w => data.byW[w]);
// n words whose meaning can not also fit w: of its kind if there are enough
export function others(w, data, n, rnd = Math.random) {
  const ban = banned(w, data), pool = data.words.filter(o => o.group !== w.group && !ban.has(o.w)), like = pool.filter(o => o.pos === w.pos);
  return shuffle(like.length >= n ? like : pool, rnd).slice(0, n);
}
export const four = (w, data, rnd) => shuffle([w, ...others(w, data, 3, rnd)], rnd).map(o => ({ w: o.w, m: o.m, ok: o === w }));

// ---- a round
const lvl = (data, it) => data.byW[it.w] ? data.byW[it.w].lvl : 0;
export const begun = (state, data, gid) => isOpen(state, data, gid) && buildingInfo(state, data, gid, 0).level > 0;
// the round's questions with what is worn added: before the run starts, as that notes where each word stands
export function dress(state, data, today, items, rnd = Math.random) {
  const on = worn(state), is = id => on.some(w => w.id === id), day = state.gear.day; items = items.map(it => ({ ...it }));
  if (!items.length) return items;
  if (is('t12')) wantedNow(state, data, today); // a new week's list is up before the first answer
  const inside = (list, add) => add.forEach(it => list.splice(Math.floor(rnd() * list.length), 0, it)); // before the last one
  if (is('b5') && !day.used.b5) {
    const asked = new Set(items.map(it => it.w)), rec = w => state.words[w.w], ok = w => rec(w) && rec(w).seen && rec(w).last !== today && !asked.has(w.w);
    const gids = data.groups.map(g => g.id).filter(g => begun(state, data, g) && data.byGroup[g].some(ok)), gid = gids.includes(day.call) ? day.call : shuffle(gids, rnd)[0];
    const ws = shuffle((data.byGroup[gid] || []).filter(ok), rnd); if (setOn(state, 'tea')) ws.sort((a, b) => rec(a).last - rec(b).last);
    const fam = new Set(items.filter(it => it.type === 'root').map(it => data.byW[it.w].group)), from = Math.max(0, items.length - 6);
    for (const it of typed(state, ws.slice(0, 3), rnd, fam)) items.splice(from + Math.floor(rnd() * (items.length - from)), 0, { ...it, add: 'b5' });
  }
  if (is('b7')) { const at = items.map((it, i) => i).filter(i => items[i].type !== 'realfake'), up = at.map(i => items[i]).sort((a, b) => lvl(data, a) - lvl(data, b)); at.forEach((i, k) => { items[i] = up[k]; }); }
  if (is('b9')) {
    const ok = safe(state, data, today), asked = new Set(items.map(it => it.w)), can = data.words.filter(w => isMastered(state.words[w.w]) && isOpen(state, data, w.group) && !asked.has(w.w) && ok(w.w));
    inside(items, shuffle(can, rnd).slice(0, 3).map(w => ({ w: w.w, type: 'gap', add: 'b9', free: 1, q: { back: 1, before: w.m, after: '', opts: six(w, data, rnd) } })));
  }
  if (is('h7') && data.fakes.length) {
    const got = kit(state, 'h7').got, wall = data.fakes.filter(f => !got.includes(f)), known = data.words.filter(w => ['learning', 'mastered'].includes(status(state.words[w.w])) && isOpen(state, data, w.group)), asked = new Set(items.map(it => it.w));
    const fakes = shuffle((wall.length > 1 ? wall : data.fakes).filter(f => !asked.has(f)), rnd), real = shuffle(known.filter(w => !asked.has(w.w)), rnd);
    inside(items, [0, 1].map(i => real[i] && rnd() < 0.5 ? { w: real[i].w, type: 'realfake', real: true, add: 'h7' } : { w: fakes[i], type: 'realfake', real: false, add: 'h7' }));
  }
  if (is('h10') && !day.used.h10 && day.tries < 2 && !items[items.length - 1].add) items[items.length - 1].fin = 1;
  return items;
}
// w and five more, two or more of the six from one family
function six(w, data, rnd) {
  const ban = banned(w, data), pool = shuffle(data.words.filter(o => o.group !== w.group && !ban.has(o.w)), rnd), kin = shuffle(data.byGroup[w.group].filter(o => o !== w && !ban.has(o.w)), rnd).slice(0, 2);
  const pair = kin.length ? kin : pool.filter(o => o.group === pool[0].group).slice(0, 2), like = pool.filter(o => o.pos === w.pos && !pair.includes(o));
  return shuffle([w, ...pair, ...like, ...pool.filter(o => o.pos !== w.pos && !pair.includes(o))].slice(0, 6), rnd).map(o => ({ w: o.w, m: o.m, ok: o === w }));
}
// a run that ends when it is left does not save the run of right answers: it is moved at every answer
export function answered(run, state, it) {
  const g = state.gear, is = id => (run.gear || []).some(w => w.id === id);
  if (run.answers.length === 1) {
    if (run.gear) { run.try = ++g.day.tries; if (run.items.some(x => x.add === 'b5')) g.day.used.b5 = 1; }
    if (run.game === 't3') kit(state, 't3').d = run.today;
    if (run.game === 'b11') use(state, 'b11');
  }
  if (is('b6')) { const s = kit(state, 'b6'); s.n = run.combo; s.best = Math.max(s.best, s.n); }
}
export const dressRun = (run, state) => { run.gear = worn(state); if (run.gear.some(w => w.id === 'b6')) run.combo = run.rope = kit(state, 'b6').n; if (run.gear.some(w => w.id === 'p12') && !state.gear.day.tries) run.canBet = 1; if (run.gear.some(w => w.id === 'b8')) run.usual = usual(state.gear.last); return run; };

// ---- after the first miss, two sentences: the word's own example, never a gap line, as the second try can ask one; and one where another word belongs
export const canSave = (run, it) => (run.gear || []).some(w => w.id === 'p5') && !run.stone && !it.ok && !it.retry && it.type !== 'realfake' && !run.answers.slice(0, -1).some((a, i) => !a.ok && !run.items[i].retry && run.items[i].type !== 'realfake');
export function pair(w, data, run, rnd = Math.random) {
  const asked = new Set(run.items.map(it => it.w)), o = others(w, data, 60, rnd).find(o => !asked.has(o.w)), wrong = o.gap.replace(/\b([Aa])n? ___/, (s, a) => a + (/^[aeiou]/.test(w.w) ? 'n' : '') + ' ___').replace('___', w.w);
  return shuffle([{ t: w.ex, ok: 1 }, { t: cap(wrong), ok: 0 }], rnd);
}
export function saveRunOf(run, state, ok) {
  run.stone = 1; if (!ok) return;
  const it = run.items[run.i]; run.answers[run.i].saved = 1; run.combo = it.had || 0;
  if (run.gear.some(w => w.id === 'b6')) kit(state, 'b6').n = run.combo;
}

// ---- the end of a round
export const HANDS = [['Nothing much', 0], ['A pair', 5], ['Two pair', 10], ['Three of a kind', 15], ['A flush', 20], ['A full house', 30], ['Four of a kind', 50], ['Five of a kind', 100]];
export function hand(cards) { // [{ group, lvl }], a rank in HANDS
  const by = k => { const n = {}; cards.forEach(c => { n[c[k]] = (n[c[k]] || 0) + 1; }); return Object.values(n).sort((a, b) => b - a); }, [a = 0, b = 0] = by('group');
  return a > 4 ? 7 : a > 3 ? 6 : a > 2 && b > 1 ? 5 : (by('lvl')[0] || 0) > 4 ? 4 : a > 2 ? 3 : b > 1 ? 2 : a > 1 ? 1 : 0;
}
export const beats = w => w.say.split(/[- ]/).length;
// three lines of 5, 7 and 5 beats from the words in their order: { l, g: 1 when none was left out between }
export function poem(ws) {
  const LINES = [5, 7, 5], go = (i, line, left, got, tight) => {
    if (!left) { if (line === 2) return got; return go(i, line + 1, LINES[line + 1], [...got, []], tight); }
    for (let j = i; j < (tight ? i + 1 : ws.length) && j < ws.length; j++) { const n = beats(ws[j]); if (n <= left) { const r = go(j + 1, line, left - n, [...got.slice(0, -1), [...got[got.length - 1], ws[j].w]], tight); if (r) return r; } }
    return null;
  };
  for (let i = 0; i < ws.length; i++) { const r = go(i, 0, 5, [[]], true); if (r) return { l: r.map(x => x.join(' ')), g: 1 }; }
  const r = go(0, 0, 5, [[]], false); return r && { l: r.map(x => x.join(' ')), g: 0 };
}
export const HARD_LETTERS = 'jkqxz', TRAY = [...'abcdefghijklmnopqrstuvwxyz'].filter(c => !HARD_LETTERS.includes(c));
// the day's recipe: three kinds of word, by the day's number
const KINDS = [['a verb', w => w.pos === 'verb'], ['a word from Greek', (w, d) => (d.groupById[w.group] || {}).origin === 'greek'], ['10 letters or more', w => w.w.length > 9], ['6 letters or fewer', w => w.w.length < 7], ['a double letter', w => /(\w)\1/.test(w.w)], ['starts with a vowel', w => /^[aeiou]/.test(w.w)], ['a level 4 word', w => w.lvl === 4], ['no letter E', w => !/e/.test(w.w)], ['ends in Y', w => /y$/.test(w.w)], ['four syllables', w => beats(w) === 4]];
const seeded = n => () => ((n = Math.imul(n ^ n >>> 15, 2246822519) + 2654435769 | 0) >>> 0) / 4294967296;
export const recipe = today => shuffle(KINDS, seeded(today + 7)).slice(0, 3);
export function cook(kinds, words, data) { // the most places filled, each by its own word
  let best = [];
  const go = (i, got) => { if (got.filter(Boolean).length > best.filter(Boolean).length) best = got; if (i === kinds.length) return; for (const w of words) if (!got.includes(w) && data.byW[w] && kinds[i][1](data.byW[w], data)) { go(i + 1, [...got, w]); if (best.filter(Boolean).length === 3) return; } go(i + 1, [...got, '']); };
  go(0, []); return kinds.map((k, i) => best[i] || '');
}
const DISHES = [(a, b, c) => `${cap(a)} stew with a side of ${b} and a pinch of ${c}`, (a, b, c) => `Slow-roast ${a} in ${b} sauce, served with ${c}`, (a, b, c) => `${cap(a)} pie, ${b} on top, ${c} to finish`, (a, b, c) => `Cold ${a} soup with ${b} dumplings and grated ${c}`];
export const usual = last => last.length < 3 ? null : last.slice().sort((a, b) => a - b)[Math.floor(last.length / 2)];
export function headline(words, data, rnd = Math.random) {
  const by = p => shuffle(words.map(w => data.byW[w]).filter(w => w && w.pos === p), rnd), pool = { a: by('adj'), n: by('noun'), v: by('verb') };
  const t = shuffle(HEADLINES, rnd).find(t => ['a', 'n', 'v'].every(k => (t.match(new RegExp('{' + k + '}', 'gi')) || []).length <= pool[k].length)); if (!t) return '';
  return t.replace(/{(\w)}/g, (s, c) => { const w = pool[c.toLowerCase()].pop().w.replace(/-/g, ' '); return c < 'a' ? cap(w) : w; }).replace(/\b([Aa]) (?=[aeiou])/g, '$1n ');
}
const LETTERS = [...'abcdfghklmprstw']; // five or more Common things start with each
export const wantedNow = (state, data, today) => { // the week's three most missed words, five with the whole set on
  const s = kit(state, 't12'), wk = weekStart(today), n = setOn(state, 'case') ? 5 : 3; if (s.wk !== wk) Object.assign(s, { wk, ids: [], got: [], paid: 0 });
  if (s.ids.length < n) {
    const rec = w => state.words[w.w], owed = w => (rec(w).wr || 0) - (rec(w).bw || 0), seen = data.words.filter(w => rec(w) && rec(w).seen && isOpen(state, data, w.group) && !s.ids.includes(w.w));
    s.ids.push(...seen.sort((a, b) => owed(b) - owed(a) || rec(a).f.S - rec(b).f.S).slice(0, n - s.ids.length).map(w => w.w));
  }
  return s;
};
export const champion = (state, today) => { const s = kit(state, 't3'), b = state.boss; return !!b && b.won && b.wk === weekStart(today) && s.wk !== b.wk && s.d !== today; };
export const lap = (state, today) => setOn(state, 'lap') && kit(state, 't3').wk === weekStart(today);
const firsts = run => run.answers.map((a, i) => ({ ...a, it: run.items[i] })).filter(a => !a.it.retry);
const normal = run => !!run.gear && !run.boss && !run.repair && !run.trouble && run.epic == null;
export const isFull = run => normal(run) && run.answers.length === run.items.length && firsts(run).filter(a => !a.it.add).length >= 10;
// answers that count for the round's own XP: what an item added counts towards its slot, and past the budget pays nothing
export const paidAnswers = (run, state) => !run.gear ? run.answers : run.answers.filter((a, i) => { const add = run.items[i].add, w = add && run.gear.find(w => w.id === add); if (!w || !a.ok) return true; const x = state.gear.day.xp, n = C.XP.correct + C.XP.combo; if ((x[w.slot] || 0) + n > BUDGET) return false; pay(state, w.slot, n); return true; });
// all that is worn does at the end: { xp, rows: [{ id, xp, t, s, show, x }] }, the rows for the end screen
export function finishGear(run, state, data, today, { mastered, seals }, rnd = Math.random) {
  const rows = []; if (!normal(run)) { diaryEvents(run, state, data, today); return { xp: 0, rows }; }
  const g = state.gear, day = g.day, on = run.gear, slotOf = id => (on.find(w => w.id === id) || {}).slot, is = slotOf;
  const row = (id, t, s, n = 0, over, more = {}) => rows.push({ id, t, s, xp: n ? pay(state, slotOf(id), n, over) : 0, ...more });
  if (is('b6')) { // every 25th in a row
    let n = run.rope || 0, hits = 0; run.answers.forEach(a => { if (a.saved) return; n = a.ok ? n + 1 : 0; if (n && n % 25 === 0) hits++; });
    if (hits) row('b6', `${kit(state, 'b6').n >= 25 ? kit(state, 'b6').n : 25} right in a row`, 'Longest run: ' + kit(state, 'b6').best, 20 * hits);
  }
  diaryEvents(run, state, data, today);
  if (!isFull(run)) return { xp: rows.reduce((n, r) => n + r.xp, 0), rows };
  const F = firsts(run), right = F.filter(a => a.ok && a.it.type !== 'realfake'), W = right.map(a => data.byW[a.w]), misses = F.filter(a => !a.ok && !a.saved).length, clean = !misses && run.try <= 2, first = !day.done;
  const rightW = W.map(w => w.w);
  // the day's counts first: the rest reads them
  day.right = uniq([...day.right, ...rightW]); day.miss = uniq([...day.miss, ...F.filter(a => !a.ok && a.it.type !== 'realfake').map(a => a.w)]);
  let c = run.rope || 0; run.answers.forEach(a => { if (a.saved) return; c = a.ok ? c + 1 : 0; day.best = Math.max(day.best, c); });
  if (is('h1')) {
    const cards = W.slice(-7), up = run.bet != null && setIn(on, 'card') ? 1 : 0, r = Math.min(7, hand(cards) + up), s = kit(state, 'h1'); s.best = Math.min(7, Math.max(s.best, r));
    row('h1', HANDS[r][0], 'Best ever: ' + HANDS[s.best][0].toLowerCase(), HANDS[r][1], r > 5, { show: 'hand', x: cards.map(w => [w.w, rootParts(data.groupById[w.group].name).root, w.lvl]) });
  }
  let verse = null;
  if (is('h2') && (verse = poem(W))) { const s = kit(state, 'h2'); s.poems = [...s.poems, { d: today, ...verse }].slice(-50); row('h2', verse.g ? 'A golden poem' : 'A poem', '', verse.g ? 30 : 5, false, { show: 'poem', x: verse }); }
  if (is('h3') && clean) { day.clean = 1; row('h3', 'Not one miss', 'Look up tonight'); }
  if (is('h4') && run.calls) row('h4', `${run.calls} call${run.calls === 1 ? '' : 's'} right`, '', run.calls * (run.calls + 1));
  if (is('h5')) {
    const h = headline(rightW, data, rnd), born = data.words.filter(w => [30, 100, 365].includes(today - (state.words[w.w] || {}).md) && !day.bday.includes(w.w)).slice(0, Math.max(0, 3 - day.bday.length));
    if (h) row('h5', h, '', 0, false, { show: 'news' });
    born.forEach(w => { day.bday.push(w.w); row('h5', cap(w.w), `${today - state.words[w.w].md} days since you mastered it`, 5); });
  }
  if (is('h6')) { const n = streak(state, today) % 7; row('h6', n || !streak(state, today) ? `Holiday in ${7 - n} day${n === 6 ? '' : 's'}` : 'Today is a holiday', n ? '' : 'More rare sightings until 4am'); }
  if (is('h7')) {
    const s = kit(state, 'h7'), got = uniq(F.filter(a => a.ok && a.it.type === 'realfake' && !a.it.real).map(a => a.w)).filter(w => !s.got.includes(w)), was = s.got.length; s.got.push(...got);
    if (got.length) row('h7', `Not fooled by ${got.join(', ')}`, s.got.length + ' caught', got.length * 3 + (Math.floor(s.got.length / 10) - Math.floor(was / 10)) * 25);
  }
  const fin = F.find(a => a.it.fin);
  if (is('h10') && fin && run.try <= 2 && !day.used.h10) {
    const s = kit(state, 'h10'); day.used.h10 = 1;
    if (fin.ok) { const n = 10 + 5 * Math.min(4, s.n++); row('h10', 'A fine finale', `Next one: +${Math.min(30, n + 5)} XP`, n); if (setIn(on, 'top')) day.par = shuffle(things.filter(k => state.sea[k.id] && !k.map), rnd).slice(0, 3).map(k => k.id); }
    else { s.n = 0; row('h10', 'The finale fell flat', 'Next one: +10 XP'); }
  }
  if (is('h11')) { const xp = right.map(a => steeped(a.it, today) * (a.it.add === 'b5' && setIn(on, 'tea') ? 2 : 1)), n = xp.reduce((a, b) => a + b, 0); if (n) row('h11', `${xp.filter(Boolean).length} well-steeped words`, '', n); }
  if (is('h12') && !day.used.h12) {
    const k = recipe(today), dish = cook(k, day.right, data), n = dish.filter(Boolean).length;
    if (n === 3) { day.used.h12 = 1; row('h12', DISHES[today % DISHES.length](...dish.map(w => w.replace(/-/g, ' '))), 'Today’s dish is cooked', 25); } else row('h12', `${n} of 3 in the pot`, 'Still to find: ' + k.filter((x, i) => !dish[i]).map(x => x[0]).join(', '));
  }
  if (is('t5')) { const s = kit(state, 't5'); s.n = Math.min(3, s.n + 1); row('t5', `${s.n} to blow`, 'Call back a find from the Sightings book'); }
  if (is('t6')) { const s = kit(state, 't6'), got = things.filter(k => state.sea[k.id] && k.word && !s.ids.includes(k.id) && isMastered(state.words[k.word])).slice(0, 3); s.ids.push(...got.map(k => k.id)); if (got.length) row('t6', got.map(k => k.name).join(', '), 'Gilded in the Sightings book', 10 * got.length); }
  if (is('t7')) {
    const s = kit(state, 't7'), wk = weekStart(today), was = {}; if (s.wk !== wk) Object.assign(s, { wk, n: {} });
    W.forEach(w => { was[w.group] = was[w.group] || s.n[w.group] || 0; s.n[w.group] = (s.n[w.group] || 0) + 1; });
    const up = Object.keys(was).filter(id => was[id] < 5 && s.n[id] >= 5 && begun(state, data, id)); if (up.length) row('t7', `${up.length} building${up.length === 1 ? '' : 's'} in flower`, `${blooms(state, data, today).length} this week`, 4 * up.length);
  }
  let printed = false;
  if (is('t10')) {
    const s = kit(state, 't10'), all = [...rightW.join('').replace(/[^a-z]/g, '')], gems = [...HARD_LETTERS].filter(c => all.includes(c) && !s.got.includes(c)); s.got = uniq([...s.got, ...all]).sort().join('');
    s.long = uniq([...s.long, ...rightW]).sort((a, b) => b.length - a.length).slice(0, 3); printed = TRAY.every(c => s.got.includes(c));
    if (gems.length) row('t10', `Rare letters: ${gems.join(', ').toUpperCase()}`, '', 5 * gems.length);
    if (printed) { row('t10', s.long.map(w => w.replace(/-/g, ' ')).join(' · ').toUpperCase(), 'The front page is out', 60, true, { show: 'news', x: setIn(on, 'print') ? verse : null }); s.n++; s.got = ''; s.long = []; }
    else row('t10', `${TRAY.filter(c => s.got.includes(c)).length} of ${TRAY.length} letters`, '', 0, false, { show: 'tray', x: s.got });
  }
  if (is('t12')) {
    const s = wantedNow(state, data, today), got = rightW.filter(w => s.ids.includes(w) && !s.got.includes(w)); s.got.push(...got);
    got.forEach(w => row('t12', cap(w), 'Caught', 15)); if (got.length && setIn(on, 'case')) diaryEv(state, today, ...got.map(w => 'case:' + w));
    if (!s.paid && s.ids.length && s.got.length === s.ids.length && !(state.boss && state.boss.wk === s.wk)) { s.paid = 1; row('t12', 'All of them caught', 'Before the boss, too', 25, true); }
  }
  if (is('b2')) { const s = kit(state, 'b2'), q = mastered.map(w => data.byW[w].group).filter(id => isOpen(state, data, id)).slice(0, 3); s.q.push(...q.map(gid => ({ g: gid, id: '' }))); if (q.length) row('b2', `${q.length} visitor${q.length === 1 ? '' : 's'} on the way`, 'Follow the arrow in the village'); }
  if (g.on.boots === 'b3') { const s = kit(state, 'b3'); if (s.d !== today && s.days < 10) { s.d = today; s.days++; if (s.days === 10) row('b3', LEFT[3], 'From tomorrow they wake as other boots you own'); else if (s.days % 3 === 0) row('b3', LEFT[s.days / 3 - 1], ''); } }
  if (is('b4')) {
    const s = kit(state, 'b4'), n = Math.min(W.length, 40 - (day.used.miles || 0)), end = STOPS[STOPS.length - 1][0], was = s.m; day.used.miles = (day.used.miles || 0) + n; s.m += n;
    const met = STOPS.flatMap(x => [x, [x[0] + end, ...x.slice(1)]]).filter(x => was < x[0] && s.m >= x[0]), next = STOPS.find(x => x[0] > s.m % end) || STOPS[0];
    met.forEach(x => row('b4', x[1], x[2], 60, true)); row('b4', `${s.m.toLocaleString('en')} miles`, `${next[0] - s.m % end} to the next place`);
  }
  if (is('b5')) { const n = right.filter(a => a.it.add === 'b5').length; if (n) row('b5', `${n} right on your visit`, '', 2 * n); }
  if (is('b7')) { const n = W.reduce((n, w) => n + [0, 1, 2, 4][w.lvl - 1], 0); if (n) row('b7', 'To the top', 'Harder words paid more', n); }
  const own = F.filter(a => !a.it.add), share = own.filter(a => a.ok).length / own.length;
  if (is('b8') && run.try <= 2 && !day.used.b8) { const u = usual(g.last), s = kit(state, 'b8'); if (u == null) row('b8', 'Finding your usual score', `${3 - g.last.length} more round${g.last.length === 2 ? '' : 's'} to go`); else { day.used.b8 = 1; if (share > u) s.n++; row('b8', share > u ? 'You beat your usual score' : share === u ? 'Neck and neck' : 'Your usual score got away', `${s.n} won`, share > u ? 20 : share === u ? 8 : 0); } }
  g.last = [...g.last, share].slice(-7);
  if (is('p3')) { const s = kit(state, 'p3'), all = SERIAL.length * 20; if (s.d !== today && s.n < all) { s.d = today; s.n = Math.min(all, s.n + (printed && setIn(on, 'print') ? 2 : 1)); row('p3', '', '', 0, false, { show: 'story', x: s.n - 1 }); } }
  if (is('p4')) { const s = kit(state, 'p4'); if (first) s.n = Math.min(120, s.n + 15); if (clean && s.n) { row('p4', 'The box breaks open', 'Not one miss', s.n, true); s.n = 0; } else row('p4', `${s.n} XP inside`, 'A round with no miss breaks it open'); }
  if (run.stone) row('p5', run.answers.some(a => a.saved) ? 'Your run was saved' : 'Not this time', '');
  if (is('p6') && seals.length) { day.seal = 1; row('p6', 'A family complete', 'More rare sightings until 4am'); }
  if (is('p7')) { const s = kit(state, 'p7'); if (!day.letters) day.letters = uniq(rightW.map(w => w[0])).filter(c => LETTERS.includes(c)).slice(0, 3).join(''); row('p7', [...day.letters].join(' · ').toUpperCase(), day.got.length < day.letters.length ? 'Find one of each in the village' : `${s.n} knots tied`); }
  if (is('p8') && day.stones < 3) { day.stones++; row('p8', 'One throw', 'Tap open water'); }
  if (is('p9')) { const s = kit(state, 'p9'); if (s.id && mastered.length) { s.n += mastered.length; row('p9', 'Your wish grows', `${mastered.length} mastered today`); } }
  if (is('p10')) { const s = kit(state, 'p10'), w = shuffle(rightW, rnd)[0]; s.from = s.from || today; if (w) s.w[today] = s.w[today] || w; }
  if (is('p11') && day.page < 0) { const s = kit(state, 'p11'), left = PAGES.map((x, i) => i).filter(i => !s.had.includes(String(i))); if (!left.length) { s.had = []; left.push(...PAGES.keys()); } day.page = shuffle(left, rnd)[0]; s.had.push(String(day.page)); row('p11', PAGES[day.page][0], 'Until 4am'); }
  if (is('p12') && run.bet != null) row('p12', misses <= run.bet ? 'Called it' : 'Not quite', `You said ${run.bet ? run.bet + ' at most' : 'none'} · ${misses} missed`, misses <= run.bet ? BETS[run.bet] : 0, true);
  if (is('p13') && first) { const s = kit(state, 'p13'); s.next = s.next || egg(state, rnd); if (s.next) { s.n++; if (s.n >= 10) { s.pets.push(s.next); s.sit = s.next; row('p13', 'It hatched', (things.find(k => k.id === s.next) || {}).name || ''); s.n = 0; s.next = egg(state, rnd); } else row('p13', `Day ${s.n} of 10`, s.n > 7 ? 'Something is moving in there' : 'Nice and warm'); } }
  day.done = 1;
  return { xp: rows.reduce((n, r) => n + r.xp, 0), rows };
}
export const BETS = [60, 30, 18, 14]; // XP for a call of this many misses at most
const egg = (state, rnd) => (shuffle(things.filter(k => TIERS.indexOf(k.tier) < 3 && !k.map && state.sea[k.id] && !kit(state, 'p13').pets.includes(k.id)), rnd)[0] || {}).id || '';
export const steeped = (it, today) => it.was && it.was.m ? Math.min(12, Math.floor((today - it.was.last) / 5)) : 0;
export const blooms = (state, data, today) => { const s = kit(state, 't7'); return has(state, 't7') && s.wk === weekStart(today) ? Object.keys(s.n).filter(id => s.n[id] >= 5 && data.groupById[id] && begun(state, data, id)) : []; };
const diaryEv = (state, today, ...ev) => { if (ev.length && has(state, 'p10')) { const s = kit(state, 'p10'); s.from = s.from || today; s.ev[today] = uniq([...(s.ev[today] || []), ...ev]).slice(0, 6); } };
function diaryEvents(run, state, data, today) {
  const b = run.items.filter(it => it.bld && isOpen(state, data, data.byW[it.w].group)).map(it => it.bld + ':' + data.byW[it.w].group);
  diaryEv(state, today, ...b, ...(run.boss ? [state.boss && state.boss.won ? 'won' : 'lost'] : []));
}

// ---- what turns up on the map
const holiday = (state, today) => state.gear.day.done && has(state, 'h6') && streak(state, today) > 0 && streak(state, today) % 7 === 0;
const lucky = state => state.gear.day.seal && has(state, 'p6');
export const parties = (state, today) => ({ bunting: !!holiday(state, today), sparks: !!(state.gear.day.clean && has(state, 'h3')) });
// the one door for rarity: never above twice the plain chance of a Rare or better. The extra comes out of Common, Legendary stays at 4.5% or less, and the top tiers, drawn first, are not touched
export function tilt([c, u, r, l], m = 1, lean = false) {
  const all = (r + l) * Math.min(2, m), L = Math.min(4.5, l * Math.min(2, m) * (lean ? 1.5 : 1));
  return [c - (all - r - l), u, all - L, L];
}
const half = (state, today) => !!(holiday(state, today) || lucky(state)); // the waits are halved
// with the waits halved more turn up in an hour, so 1.7 there keeps a Rare or better under twice as often by the hour too
export const luck = (state, today) => Math.min(half(state, today) ? 1.7 : 2, 1 + (holiday(state, today) ? 0.6 : 0) + (lucky(state) ? 0.8 : 0) + (has(state, 't3') && kit(state, 't3').left > 0 ? 0.8 : 0));
// what sort of visitor the day brings: its name, then which things, or which side of the shore
const low = k => k.name.toLowerCase();
export const PAGES = [['A sea day'], ['A land day'], ['Look up: a day for things that fly', k => k.on === 'air'], ['A day for things with their feet on the ground', k => k.on === 'ground'], ['A day for long names', k => k.name.length >= 18], ['A day for short names', k => k.name.length <= 9],
  ['A day for one-word names', k => !/ /.test(k.name)], ['A day for A to F', k => /^[a-f]/.test(low(k))], ['A day for double letters', k => /(\w)\1/.test(low(k))], ['A day for old friends', (k, s) => !!s.sea[k.id]], ['A day for words you know', (k, s) => isMastered(s.words[k.word])], ['A day for words you have not met', (k, s) => status(s.words[k.word]) === 'new']];
export function weigher(state) {
  const day = state.gear.day, on = worn(state).map(w => w.id), is = id => on.includes(id), lift = is('h9') ? Math.floor((day.best + (setOn(state, 'play') ? day.skim : 0)) / 5) : 0;
  const page = is('p11') && PAGES[day.page] && PAGES[day.page][1], str = is('p7') ? [...day.letters].filter(c => !day.got.includes(c)) : [], wish = is('p9') ? kit(state, 'p9') : null;
  if (!lift && !page && !str.length && !(wish && wish.id) && !(is('t9') && day.right.length)) return null;
  return k => Math.min(30, (lift && k.on === 'air' ? 1 + 3 * lift : 1) * (page && page(k, state) ? 12 : 1) * (str.includes(low(k)[0]) ? 8 : 1) * (is('t9') && day.right.includes(k.word) ? 25 : 1) * (wish && wish.id === k.id ? Math.min(30, 3 + 3 * wish.n) : 1));
}
export const heavy = w => (ks, r) => { const ws = ks.map(w); r *= ws.reduce((a, b) => a + b, 0); return ks[ws.findIndex(n => (r -= n) < 0)] || ks[ks.length - 1]; };
const land = state => { const p = has(state, 'p11') ? state.gear.day.page : -1; return p === 0 ? 0.15 : p === 1 ? 0.85 : 0.5; };
const BOAT = { id: 'boat', boat: true, name: '', tier: 'common', ms: 26000, box: [-34, -46, 34, 12], draw: () => ITEMS.p1.art.replace(/^/, '<g transform="translate(-32 -48)">') + '</g>' };
let passed = {}; // boats that went by untapped, and when
// what the map asks for as something is due out there; keep: saves
export function look(state, data, today, keep) {
  const day = state.gear.day, w = weigher(state), g = { odds: tilt(C.SEA.odds, luck(state, today), !!(day.clean && has(state, 'h3'))), land: land(state), pick: w && heavy(w), half: half(state, today) };
  const one = id => things.find(k => k.id === id);
  g.drew = () => { const s = state.gear.st.t3; if (s && s.left > 0 && has(state, 't3')) { s.left--; keep(); } };
  g.guest = rnd => {
    if (has(state, 'b10') && day.done && !day.used.b10) { const k = one(caller(state, data, today, rnd, keep)); if (k) return { k, key: 'b10' }; }
    const q = has(state, 'b2') && kit(state, 'b2').q[0]; if (q) { if (!one(q.id)) { q.id = draw(rnd, g).id; keep(); } return { k: one(q.id), key: 'b2', group: q.g }; }
    const b = has(state, 'p1') && boatsDue(state, data, today).find(b => !(Date.now() - passed[b.w] < 180e3)); if (b) return { k: { ...BOAT, word: b.w }, key: 'p1:' + b.w };
    const p = one(day.par[0]); return p ? { k: p, key: 'par', spotted: true } : null;
  };
  g.gone = key => { if (key === 'b10') day.used.b10 = 1; else if (key === 'b2') kit(state, 'b2').q.shift(); else if (key === 'par') day.par.shift(); else passed[key.slice(3)] = Date.now(); keep(); };
  return g;
}
// tonight's promised visitor, drawn once a day and saved
export function caller(state, data, today, rnd = Math.random, keep = () => {}) {
  const s = kit(state, 'b10'); if (s.d !== today || !s.id) { s.d = today; s.id = draw(rnd, look(state, data, today, keep)).id; keep(); } return s.id;
}
// its fact, with every word of its name blotted, and its hard word unless that may show
export function clue(k, data, ok) {
  const ws = (k.name.toLowerCase().match(/[a-z]{3,}/g) || []).filter(w => !['the', 'and', 'with', 'for'].includes(w)); if (k.word && !ok(k.word)) ws.push(k.word.toLowerCase().slice(0, -1));
  return k.fact.replace(/[A-Za-z]+(?:[-’'][A-Za-z]+)*/g, t => ws.some(w => t.toLowerCase().includes(w.replace(/s$/, ''))) ? '▇▇▇▇' : t);
}
export const boatsDue = (state, data, today) => { const ok = safe(state, data, today); return state.gear.day.done ? kit(state, 'p1').at.filter(b => b.d <= today && ok(b.w)) : []; };
export function launchable(state, data, today) { const s = kit(state, 'p1'), day = state.gear.day; return !day.done || day.sent || s.at.length >= 8 ? [] : todays(state, data).filter(w => !s.at.some(b => b.w === w) && !(today - s.paid[w] < 30)); }
export function launch(state, data, today, w) { if (!launchable(state, data, today).includes(w)) return; kit(state, 'p1').at.push({ w, d: today + 7 }); state.gear.day.sent = 1; }
export function boatHome(state, today, w, ok) {
  const s = kit(state, 'p1'), b = s.at.find(b => b.w === w); if (!b || b.d > today) return 0; if (!ok) { b.d = today + 3; return 0; }
  s.at = s.at.filter(x => x !== b); s.paid[w] = today; if (setOn(state, 'mail') && !state.gear.day.used.b1) state.gear.day.extra = 1; return payNow(state, today, 'p1', 15);
}
// a sighting tapped for the first time: what it does, { knot, wish, heard }
export function tapped(state, k, today) {
  const day = state.gear.day, out = {}, c = low(k)[0];
  if (has(state, 't9') && day.right.includes(k.word)) out.heard = k.word;
  if (has(state, 'p7') && day.letters.includes(c)) Object.assign(out, tie(state, today, c));
  const w = has(state, 'p9') && kit(state, 'p9'); if (w && w.id === k.id) { Object.assign(w, { id: '', n: 0, d: today }); out.wish = true; }
  return out;
}
export function tie(state, today, c) { const day = state.gear.day; if (!day.letters.includes(c) || day.got.includes(c)) return {}; day.got += c; if (day.got.length < day.letters.length) return { letter: c }; kit(state, 'p7').n++; return { knot: payNow(state, today, 'p7', 20) }; }
export function whistle(state, id, today) { const s = kit(state, 't5'), k = things.find(k => k.id === id), day = state.gear.day; if (!has(state, 't5') || !s.n || !k || !state.sea[id]) return null; s.n--; if (has(state, 'p7') && !day.whistled) { const r = tie(state, today, low(k)[0]); if (r.letter || r.knot != null) day.whistled = 1; return r; } return {}; }
export function wish(state, tier, onLand, today, rnd = Math.random) { const s = kit(state, 'p9'), ks = things.filter(k => k.tier === tier && !k.on === !onLand && !state.sea[k.id]); if (!has(state, 'p9') || s.id || s.d === today || TIERS.indexOf(tier) > 3 || !ks.length) return false; Object.assign(s, { id: shuffle(ks, rnd)[0].id, n: 0 }); return true; }
export function skim(state, today) { const day = state.gear.day, s = kit(state, 'p8'); if (!has(state, 'p8') || day.given >= day.stones) return 0; day.given++; const n = Math.max(1, Math.min(40, day.best)); day.skim = Math.max(day.skim, n); s.best = Math.max(s.best, n); return n; }

// ---- what waits on the map after the round
export function ticket(state, data, today, rnd = Math.random) { const day = state.gear.day, ws = todays(state, data).filter(w => state.words[w].last === today); if (!has(state, 't1') || day.asks >= 10 || !ws.length) return null; const w = data.byW[ws[day.asks % ws.length]], same = rnd() < 0.5; return { w: w.w, m: same ? w.m : others(w, data, 1, rnd)[0].m, same }; }
export function fib(state, data, rnd = Math.random) { // three words, the last one lending its meaning to one of them
  const day = state.gear.day, ws = shuffle(todays(state, data), rnd); if (day.fib.length !== 4 && ws.length >= 3) { day.fibAt = Math.floor(rnd() * 3); const w = data.byW[ws[day.fibAt]]; day.fib = [...ws.slice(0, 3), others(w, data, 1, rnd)[0].w]; }
  return day.fib.length === 4 && day.fib.every(w => data.byW[w]) ? day.fib.slice(0, 3).map((w, i) => ({ w, m: data.byW[i === day.fibAt ? day.fib[3] : w].m, fib: i === day.fibAt })) : null;
}
export function fibDone(state, today, ok) { if (!unused(state, 'h8')) return 0; use(state, 'h8'); const s = kit(state, 'h8'); s.n = ok ? (today - s.d === 1 ? s.n : 0) + 1 : 0; s.d = today; return ok ? payNow(state, today, 'h8', 5 + 5 * Math.min(4, s.n)) : 0; }
export function cipher(state, data) { const day = state.gear.day; if (!day.spell) { const ws = todays(state, data).filter(w => /^[a-z]{4,}$/.test(w)), miss = ws.filter(w => day.miss.includes(w)); day.spell = (miss.length ? miss : ws.sort((a, b) => state.words[a].f.S - state.words[b].f.S))[0] || ''; } return data.byW[day.spell]; }
export function spelt(state, today, ok) { const day = state.gear.day; if (!unused(state, 't11')) return 0; if (!ok) { day.spellTry++; return 0; } use(state, 't11'); return payNow(state, today, 't11', day.spellTry ? 5 : 15); }
export function parcels(state, data, today, rnd = Math.random) {
  const day = state.gear.day; if (day.mail.length) return day.mail;
  const ok = safe(state, data, today), by = {}; shuffle(data.words, rnd).forEach(w => { if (!by[w.group] && isMastered(state.words[w.w]) && begun(state, data, w.group) && ok(w.w)) by[w.group] = w.w; });
  const ws = Object.values(by); return Object.keys(by).length < 4 ? [] : day.mail = ws.slice(0, 4); // the fourth goes out only with the whole set
}
export const mailCount = state => state.gear.day.extra ? 4 : 3;
export function deliver(state, data, today, gid) { // { ok, xp, done, right: the door, once it shows itself }
  const day = state.gear.day, w = data.byW[day.mail[day.mailAt]], ok = w.group === gid, n = [8, 5, 2][day.mailTry] || 0; if (ok && !day.mailTry) day.mailOne++;
  if (!ok && ++day.mailTry < 3) return { ok, xp: 0 };
  let xp = ok ? payNow(state, today, 'b1', n * (day.mailAt > 2 ? 2 : 1)) : 0; day.mailAt++; day.mailTry = 0;
  if (day.mailAt === 3 && day.mailOne === 3) xp += payNow(state, today, 'b1', 6);
  const done = day.mailAt >= mailCount(state); if (done) use(state, 'b1'); return { ok, xp, done, right: w.group };
}
export const shellWords = (state, data) => todays(state, data).slice(0, 5);
export function shellDone(state, today) { if (!unused(state, 'p14')) return 0; use(state, 'p14'); return payNow(state, today, 'p14', 10); }
export function smudge(state, data, today) { // the story is over: one word of an old line to put back
  const s = kit(state, 'p3'), lines = SERIAL.flatMap(x => x.slice(1)); if (!has(state, 'p3') || s.n < lines.length || !state.gear.day.done || state.gear.day.used.p3) return null;
  const ok = safe(state, data, today), can = lines.map((l, i) => [i, /\[([^\]]+)\]/.exec(l)[1]]).filter(([, w]) => isMastered(state.words[w]) && ok(w)); if (!can.length) return null;
  const [i, w] = can[today % can.length]; return { line: lines[i], w, opts: four(data.byW[w], data, seeded(today)) };
}
export function smudgeDone(state, today, ok) { state.gear.day.used.p3 = 1; return ok ? payNow(state, today, 'p3', 5) : 0; }

// ---- the two rounds of its own: never graded, and never the day's round
const askable = (state, data, today) => data.words.filter(w => { const r = state.words[w.w]; return r && r.seen && isOpen(state, data, w.group) && (r.last === today || r.due > today + 2); });
export function gameWords(state, data, id, today, rnd = Math.random) { const ws = askable(state, data, today); return id === 't3' ? ws.sort((a, b) => b.lvl - a.lvl || state.words[a.w].f.S - state.words[b.w].f.S).slice(0, 10) : shuffle(ws, rnd).slice(0, 60); }
export const gameOpen = (state, data, id, today) => state.gear.day.done && has(state, id) && (id === 't3' ? champion(state, today) && gameWords(state, data, id, today).length === 10 : unused(state, id) && gameWords(state, data, id, today).length > 0);
export function startGame(state, data, id, today, rnd = Math.random) {
  const items = shuffle(gameWords(state, data, id, today, rnd), rnd).map(w => ({ w: w.w, type: typeFor(state.words[w.w], w, rnd) }));
  return Object.assign(startRun(state, data, today, rnd, items), { epic: 'game', game: id, lives: id === 'b11' && lap(state, today) ? 1 : 0 });
}
export function endGame(run, state, today) {
  const n = run.answers.filter(a => a.ok).length;
  if (run.game === 't3') {
    const won = n === run.items.length && run.answers.length === n, s = kit(state, 't3'); if (won) { Object.assign(s, { wk: weekStart(today), won: s.won + 1, left: 20 }); const day = state.days[today] = state.days[today] || { sessions: 0, answers: 0, correct: 0, xp: 0 }, was = state.xp; state.xp += 100; day.xp += 100; earnFreezes(state, was, state.xp); }
    return { game: 't3', title: won ? 'Champion beaten' : 'The champion stands', rows: [{ id: 't3', t: `${n} of ${run.items.length} right`, s: won ? 'The next 20 sightings are luckier' : 'One miss ends it · try again tomorrow', xp: won ? 100 : 0 }] };
  }
  const s = kit(state, 'b11'), best = n > s.best, xp = payNow(state, today, 'b11', 2 * n); s.best = Math.max(n, s.best);
  return { game: 'b11', title: best ? 'A new record' : 'Rally over', rows: [{ id: 'b11', t: `${n} in the rally`, s: 'Record: ' + s.best, xp }] };
}

// ---- boxes
export function ready(state, data, today, id) { // worth having now
  const ws = Object.values(state.words), found = Object.keys(state.sea).length, met = () => ws.filter(r => r.seen).length, known = () => ws.filter(isMastered).length, own = Object.keys(state.gear.own), at = f => data.groups.filter(g => isOpen(state, data, g.id) && f(buildingInfo(state, data, g.id, 0))).length;
  switch (id) {
    case 'b1': return at(b => b.level > 0) >= 5;
    case 't8': return at(b => b.size && b.mastered === b.size && !b.worn) >= 1;
    case 't6': return found >= 10;
    case 'b11': case 't3': return met() >= 20;
    case 'p6': return known() >= 20;
    case 't5': case 'p13': return found >= 5;
    case 'p9': return found >= 1;
    case 'h11': return ws.filter(r => isMastered(r) && today - r.last >= 5).length >= 10;
    case 'b9': return known() >= 10;
    case 'p2': return own.filter(x => COPIED.includes(x)).length >= 3;
    case 'b3': return own.filter(x => ITEMS[x] && ITEMS[x].g === 'boots' && x !== 'b3').length >= 2;
    case 'p1': return today - state.created >= 6;
  }
  return true;
}
// one win's boxes: groups with nothing owned first, then three different groups; 15 in 100 rare, and one rare by the third win
export function drawBoxes(state, data, today, rnd = Math.random) {
  const g = state.gear, left = Object.keys(ITEMS).filter(id => g.own[id] == null), fit = left.filter(id => ready(state, data, today, id)), pool = fit.length < 3 ? left : fit, n = Math.min(3, left.length), ids = [];
  const of = (rare, slot) => pool.filter(id => !ids.includes(id) && (slot == null || ITEMS[id].g === slot) && (rare == null || ITEMS[id].rare === rare)), one = a => a[Math.floor(rnd() * a.length)], none = slot => !Object.keys(g.own).some(id => ITEMS[id] && ITEMS[id].g === slot);
  while (ids.length < n) {
    const can = Object.keys(GROUPS).filter(s => of(null, s).length), used = s => ids.some(id => ITEMS[id].g === s), fresh = can.filter(s => !used(s)), empty = fresh.filter(none), slot = one(empty.length ? empty : fresh.length ? fresh : can), rare = rnd() < 0.15;
    ids.push(one(of(rare, slot).length ? of(rare, slot) : of(null, slot)));
  }
  g.n++;
  if (g.n >= 3 && !g.rare && ids.length && !ids.some(id => ITEMS[id].rare)) { const at = shuffle(ids.map((x, i) => i), rnd), i = at.find(i => of(true, ITEMS[ids[i]].g).length); if (i != null) ids[i] = one(of(true, ITEMS[ids[i]].g)); }
  if (ids.some(id => ITEMS[id].rare)) g.rare = 1;
  return ids.length ? { wk: weekStart(today), ids, open: ids.map(() => 0) } : null;
}
export function keep(state, id, today) { const b = state.gear.box; if (!b || !b.ids.includes(id) || b.open.some(o => !o)) return false; state.gear.own[id] = today; state.gear.box = null; return true; }
export const total = Object.keys(ITEMS).length, owned = state => Object.keys(state.gear.own).filter(id => ITEMS[id]);
