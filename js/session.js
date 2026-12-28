import { C } from './constants.js?v=91';
import { status, grade, typeFor, isMastered } from './scheduler.js?v=91';
import { levelMap, updateAreas, curArea, rankOf, isOpen } from './village.js?v=91';
import { streak, earnFreezes } from './streak.js?v=91';
import { quillLevel, shownLevel } from './quill.js?v=91';
import { sessionXp, titleAt } from './xp.js?v=91';
import { newSeals, rootParts } from './seals.js?v=91';
import { weekStart } from './days.js?v=91';
import { answered, paidAnswers, finishGear, drawBoxes } from './gear.js?v=91';

export function shuffle(a, rnd = Math.random) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pickOne = (a, rnd) => a[Math.floor(rnd() * a.length)];
// one Root question per word family a round: every word in a family gets the same Root prompt
export const typed = (state, ws, rnd, fam = new Set()) => ws.map(w => { const type = typeFor(state.words[w.w], w, rnd, !fam.has(w.group)); if (type === 'root') fam.add(w.group); return { w: w.w, type }; });

// New words come from the area being built, easiest first, so areas can be finished; never from the fog.
// The first area lifts its fog at half its words: the rest take a few of the slots, or its epic could never open.
export function newWords(state, data, n) {
  const fresh = a => data.areas[a].flatMap(g => data.byGroup[g] || []).filter(w => status(state.words[w.w]) === 'new').sort((x, y) => x.lvl - y.lvl);
  const from = done => state.open.filter((a, i) => data.areas[a] && i < state.areasDone === done).flatMap(fresh);
  const old = from(true), share = n > 1 ? Math.max(1, Math.floor(n * C.OLD_SHARE)) : 0, cur = from(false).slice(0, n - Math.min(old.length, share)); // at least one, or short sessions would leave them out for good
  return [...cur, ...old.slice(0, n - cur.length)];
}

export function plan(state, data, today, rnd = Math.random, asks = 0) { // asks: new words asked for past the day's limit
  const L = C.SESSION_LEN, due = [], checks = [], ahead = [];
  for (const w of data.words) {
    const r = state.words[w.w], st = status(r);
    if (st === 'new' || !isOpen(state, data, w.group)) continue; // a word in the fog waits for its area, however well it is known
    if (r.due <= today || st === 'known') due.push(w); // a placement check never waits: old saves spread them over weeks, which left an area with nothing to learn
    else if (st === 'mastered') checks.push(w);
    else if (st === 'learning') ahead.push(w);
  }
  const by = f => (a, b) => f(a) - f(b), rec = w => state.words[w.w];
  const area = w => rankOf(state, data.areaOf[w.group]);
  // words being learned before placement checks, whatever their area: one round a day must not leave them waiting
  const late = w => rec(w).seen ? rec(w).due : Infinity;
  due.sort((a, b) => (rec(b).rl || 0) - (rec(a).rl || 0) || late(a) - late(b) || area(a) - area(b) || rec(a).due - rec(b).due);
  checks.sort(by(w => rec(w).last));
  ahead.sort((a, b) => area(a) - area(b) || rec(a).due - rec(b).due);
  const used = (state.days[today] || {}).fresh || 0, left = Math.max(0, C.NEW_PER_DAY - used, Math.min(asks, C.NEW_PER_DAY + C.NEW_EXTRA.max - used));
  const low = !asks && state.lastAcc !== null && state.lastAcc < C.LOW_ACC, reviews = due.filter(w => rec(w).seen).length, behind = reviews > L; // more reviews due than one session holds: few new words and no early mastered checks until caught up
  const nNew = Math.min(left, behind ? C.NEW_WHEN_BEHIND[reviews > 2 * L ? 1 : 0] : low ? C.NEW_WHEN_LOW : Math.round(L * C.MIX.fresh));
  const nCheck = behind ? 0 : Math.min(Math.round(L * C.MIX.check), checks.length), nDue = L - nNew - nCheck; // unused check slots go to due words
  const d = due.slice(0, nDue);
  const fresh = newWords(state, data, Math.min(left, low || behind ? nNew : C.NEW_MAX, nNew + nDue - d.length)); // a struggling learner gets no top-up
  // places new words leave empty go to placement checks before more reviews: the next area waits for both
  const rest = due.slice(d.length);
  d.push(...[...rest.filter(w => !rec(w).seen), ...rest.filter(w => rec(w).seen)].slice(0, L - fresh.length - nCheck - d.length));
  const c = checks.slice(0, L - d.length - fresh.length);
  const extra = ahead.slice(0, L - d.length - fresh.length - c.length);
  const asked = typed(state, shuffle([...d, ...c, ...extra], rnd), rnd);
  const items = asked.slice(), step = (asked.length + fresh.length) / Math.max(1, fresh.length);
  fresh.forEach((w, i) => items.splice(Math.min(items.length, Math.floor(i * step) + 1), 0, { w: w.w, type: 'intro' }));
  if (items.length >= C.REALFAKE_MIN_LEN && data.fakes.length) {
    const seen = data.words.filter(w => status(rec(w)) !== 'new' && status(rec(w)) !== 'known' && isOpen(state, data, w.group));
    const real = seen.length && rnd() < 0.5;
    items.splice(3 + Math.floor(rnd() * (items.length - 3)), 0, { w: real ? pickOne(seen, rnd).w : pickOne(data.fakes, rnd), type: 'realfake', real: !!real });
  }
  return { items, counts: { due: due.length, fresh: fresh.length, checks: c.length }, capped: !left, behind };
}

// Never offered as a wrong answer for w: a wrong answer that also fits would be unfair.
export function banned(w, data) {
  const out = new Set([w.w, ...w.syn.map(x => x.w), ...w.near.map(x => x.w), ...(data.synOf[w.w] || [])]);
  w.syn.forEach(x => (data.synOf[x.w] || []).forEach(h => out.add(h)));
  [...out].forEach(h => { const o = data.byW[h]; if (o && h !== w.w && (o.syn.some(x => x.w === w.w) || o.syn.some(x => w.syn.some(y => y.w === x.w)))) o.syn.forEach(x => out.add(x.w)); });
  return out;
}
const unrelated = (w, data, ban) => data.words.filter(o => o.group !== w.group && !ban.has(o.w));

export function buildQuestion(it, data, rnd = Math.random, words = {}) {
  if (it.type === 'realfake') return { real: it.real, m: it.real ? data.byW[it.w].m : 'not a real word' };
  const w = data.byW[it.w];
  if (it.type === 'root') {
    const seen = o => words[o.w] && words[o.w].seen ? 1 : 0;
    const form = w.clue && rootParts(w.root).root.toLowerCase(); // a wrong option with the root's letters would also fit
    const wrong = shuffle(data.words.filter(o => o.group !== w.group && !(form && o.w.toLowerCase().includes(form))), rnd).sort((a, b) => seen(b) - seen(a)).slice(0, 3);
    // the family name is the fallback for a run saved before clues
    return Object.assign(rootParts(w.root || data.groupById[w.group].name), { clue: w.clue, opts: shuffle([w, ...wrong], rnd).map(o => ({ w: o.w, m: o.m, ok: o === w })) });
  }
  const ban = banned(w, data);
  if (it.type === 'intro' || it.type === 'quickfire') {
    const pool = unrelated(w, data, ban), other = pickOne(pool.filter(o => o.pos === w.pos), rnd) || pickOne(pool, rnd);
    if (!w.syn.length) // no synonyms: "means this?" against its own meaning or another word's
      return rnd() < 0.5 ? { b: w.m, same: true, rel: 'def' } : { b: other.m, same: false, rel: 'def' };
    const ants = w.ant.filter(x => !ban.has(x.w));
    if (rnd() < 0.5) { const p = pickOne(w.syn, rnd); return { b: p.w, bm: p.m, same: true, rel: 'syn' }; }
    if (ants.length) { const p = pickOne(ants, rnd); return { b: p.w, bm: p.m, same: false, rel: 'ant' }; }
    return { b: other.w, bm: other.m, same: false, rel: 'other' };
  }
  if (it.type === 'pick') {
    const right = shuffle(w.syn, rnd).slice(0, Math.min(4, Math.max(2, Math.round(2 + rnd() * 2)))).map(x => ({ w: x.w, m: x.m, ok: true }));
    const taken = new Set(ban), wrong = [], room = () => 8 - right.length - wrong.length;
    const add = x => { if (x && !taken.has(x.w) && room() > 0) { taken.add(x.w); wrong.push({ w: x.w, m: x.m, ok: false }); } };
    shuffle(w.ant, rnd).forEach(add);
    if (data.fakes.length) add({ w: pickOne(data.fakes, rnd), m: 'not a real word' });
    for (const o of shuffle(unrelated(w, data, ban).filter(o => Math.abs(o.lvl - w.lvl) <= 1), rnd)) { if (!room()) break; add(pickOne(o.syn, rnd)); }
    return { tiles: shuffle([...right, ...wrong], rnd) };
  }
  const opts = [{ w: w.w, m: w.m, ok: true }], taken = new Set(ban);
  const add = x => { if (opts.length < 4 && !taken.has(x.w)) { taken.add(x.w); opts.push({ w: x.w, m: x.m, ok: false }); } };
  const pool = unrelated(w, data, ban), like = pool.filter(o => o.pos === w.pos && Math.abs(o.lvl - w.lvl) <= 1);
  shuffle(like.length >= 3 ? like : pool, rnd).forEach(add);
  const gs = [w.gap, ...(w.gaps || [])], [before, after] = (gs.length > 1 ? pickOne(gs, rnd) : w.gap).split('___');
  // "a ___" or "an ___" would hint at the answer's first letter
  const shown = before.replace(/\b([Aa])n? $/, '$1(n) ');
  return { opts: shuffle(opts, rnd), before: shown, after: after || '' };
}

export const repairWords = (state, data, gid) => (data.byGroup[gid] || []).filter(w => state.words[w.w] && state.words[w.w].rl);
const startWords = (state, data, today, ws, rnd) => startRun(state, data, today, rnd, typed(state, shuffle(ws, rnd), rnd));
// a word practised earlier today mends but pays no XP, so missing and repairing it can't be farmed
export const startRepair = (state, data, gid, today, rnd = Math.random) => { const ws = repairWords(state, data, gid); return Object.assign(startWords(state, data, today, ws, rnd), { repair: gid, unpaid: ws.filter(w => state.words[w.w].last >= today).map(w => w.w) }); };
export function troubleWords(state, data, n = 5) {
  const rec = w => state.words[w.w];
  return data.words.filter(w => rec(w) && rec(w).seen && rec(w).wr > 0 && isOpen(state, data, w.group)).sort((a, b) => rec(b).wr - rec(a).wr || rec(a).f.S - rec(b).f.S).slice(0, n);
}
export const startTrouble = (state, data, today, rnd = Math.random) => Object.assign(startWords(state, data, today, troubleWords(state, data), rnd), { trouble: true });
// new words one more tap may add today: none until the day's are done, or with reviews still due
export function moreNew(state, data, today) {
  const { counts, capped } = plan(state, data, today, () => 0.5);
  return capped && !counts.due ? plan(state, data, today, () => 0.5, C.NEW_EXTRA.step).counts.fresh : 0;
}
export function startRun(state, data, today, rnd = Math.random, items = plan(state, data, today, rnd).items) {
  const st0 = {};
  items.forEach(it => { st0[it.w] = status(state.words[it.w]); });
  return { items, i: 0, answers: [], combo: 0, pts: 0, graded: {}, retried: {}, st0, before: levelMap(state, data, today), today, firstToday: !(state.days[today] && state.days[today].sessions) };
}
// Pick with misses but no wrong taps passes as Hard
export function answerItem(run, state, ok, g) {
  const it = run.items[run.i], w = it.w, epic = run.epic != null || !!it.free; // a challenge round leaves word records alone, so a miss there cracks nothing; so does a question an item added for practice
  const r0 = state.words[w]; if (!it.retry) it.was = { last: r0 ? r0.last : 0, m: !!r0 && isMastered(r0) }; it.had = run.combo; // before this answer
  if (!epic && it.type !== 'realfake' && !it.retry && !run.graded[w]) {
    const r = state.words[w] = state.words[w] || {}, rl = r.rl;
    grade(r, ok, it.type === 'intro' ? 'quickfire' : it.type, run.today, g);
    run.graded[w] = 1;
    if (it.type === 'intro') { const day = state.days[run.today] = state.days[run.today] || { sessions: 0, answers: 0, correct: 0, xp: 0 }; day.fresh = (day.fresh || 0) + 1; }
    it.bld = !rl && r.rl ? 'crack' : rl && !r.rl ? 'mend' : undefined; // what the answer did to its building
  }
  if (!epic && !ok && it.type !== 'realfake' && !it.retry) state.words[w].wr = (state.words[w].wr || 0) + 1; // misses feed the weekly boss
  if (run.boss && ok && state.words[w].wr) state.words[w].bw = state.words[w].wr; // beaten: only new misses rank it for the boss again
  run.combo = ok ? run.combo + 1 : 0;
  run.pts += ok ? 10 * run.combo : 0;
  run.answers.push({ w, type: it.type, ok, g }); answered(run, state, it);
  if (epic && !ok && run.again) run.items.push({ w, type: it.type });
  if (epic && ((!ok && run.lives != null && --run.lives < 0) || (run.row && run.combo >= run.row))) run.items.length = run.i + 1; // the round ends here
  if (!ok && it.type !== 'realfake' && !run.retried[w] && !run.boss && !epic) { // missed words come back later in the session, once
    run.retried[w] = 1;
    run.items.splice(Math.min(run.i + 1 + C.RETRY_GAP, run.items.length), 0, { w, type: it.type === 'intro' ? 'quickfire' : it.type === 'root' ? 'gap' : it.type, retry: true });
  }
}
export function finish(run, state, data, today, rnd = Math.random) {
  const n = run.answers.length, correct = run.answers.filter(a => a.ok).length;
  const q0 = shownLevel(state, streak(state, today));
  const day = state.days[today] = state.days[today] || { sessions: 0, answers: 0, correct: 0, xp: 0 };
  const left = n < run.items.length, counts = !left && !run.repair; // the day and the streak need a round played to its end, and never a repair
  if (counts) day.sessions++;
  day.answers += n; day.correct += correct;
  const st = streak(state, today), xp = sessionXp(run.unpaid ? run.answers.filter(a => !run.unpaid.includes(a.w)) : paidAnswers(run, state), st, run.firstToday && counts, run.rope), xpBefore = state.xp;
  const boss = run.boss ? { won: correct >= Math.ceil(run.items.length * C.BOSS.winAcc), correct, n: run.items.length } : null;
  if (boss) {
    const wk = weekStart(today), again = state.boss && state.boss.wk === wk && state.boss.won; state.boss = { wk, won: boss.won };
    if (boss.won && !again && !state.gear.box) state.gear.box = drawBoxes(state, data, today, rnd); // drawn and saved before any is shown
    boss.boxes = boss.won && !!state.gear.box;
  }
  xp.boss = boss && boss.won ? C.BOSS.xp : 0; xp.total += xp.boss;
  state.quillBest = Math.max(+state.quillBest || 0, quillLevel(st));
  const q1 = shownLevel(state, st), seals = newSeals(state, data);
  seals.forEach(g => { state.seals[g] = today; });
  xp.seal = seals.length * C.SEAL_XP; xp.total += xp.seal;
  const mastered = Object.keys(run.graded).filter(w => run.st0[w] !== 'mastered' && isMastered(state.words[w]) && state.words[w].md === today); // a mended word is not new
  const gear = finishGear(run, state, data, today, { mastered, seals }, rnd); xp.gear = gear.xp; xp.total += gear.xp;
  state.xp += xp.total; day.xp += xp.total;
  const freezes = earnFreezes(state, xpBefore, state.xp);
  const own = run.answers.filter((a, i) => !run.items[i].add); // what an item added is not held against the next round
  if (!boss && run.epic == null) state.lastAcc = own.length ? own.filter(a => a.ok).length / own.length : null;
  const after = levelMap(state, data, today);
  const levelUps = Object.keys(after).filter(g => after[g] > run.before[g]).map(g => ({ gid: g, from: run.before[g], to: after[g] }));
  const started = Object.keys(run.graded).filter(w => ['new', 'known'].includes(run.st0[w]));
  // a repair's end screen is about its building: what was mended, what is still broken, in the building's own area
  const did = k => run.items.filter(it => it.bld === k).map(it => it.w), mended = did('mend'), cracked = did('crack');
  const repair = run.repair ? { gid: run.repair, left: repairWords(state, data, run.repair).map(w => w.w) } : null;
  const area = repair ? data.areaOf[run.repair] : curArea(state), opened = updateAreas(state, data, today);
  return { left, area, repair, mended, cracked, round: run.epic != null, xp, xpBefore, xpAfter: state.xp, titleBefore: titleAt(xpBefore), titleAfter: titleAt(state.xp), freezes, correct, n, levelUps, mastered, started, opened, seals, boss, gear: gear.rows, streak: st, quill: q1 > q0 ? { from: q0, to: q1 } : null };
}
