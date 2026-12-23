import { C } from './constants.js';
import { status, grade, typeFor, isMastered, Grade } from './scheduler.js';
import { levelMap, updateAreas } from './village.js';
import { streak, earnFreezes } from './streak.js';
import { quillLevel, shownLevel } from './quill.js';
import { sessionXp, titleAt } from './xp.js';
import { newSeals } from './seals.js';
import { weekStart } from './days.js';

export function shuffle(a, rnd = Math.random) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pickOne = (a, rnd) => a[Math.floor(rnd() * a.length)];

// New words come from the area being built first, easiest first, so areas can be finished.
export function newWords(state, data, n) {
  const out = [];
  for (let a = Math.min(state.areasDone, data.areas.length - 1); a < data.areas.length && out.length < n; a++) {
    const ws = data.areas[a].flatMap(g => data.byGroup[g] || []).filter(w => status(state.words[w.w]) === 'new');
    out.push(...ws.sort((x, y) => x.lvl - y.lvl).slice(0, n - out.length));
  }
  return out;
}

export function plan(state, data, today, rnd = Math.random) {
  const L = C.SESSION_LEN, due = [], checks = [], ahead = [];
  for (const w of data.words) {
    const r = state.words[w.w], st = status(r);
    // placement-known words wait for their area to open, so the village builds outward from the open area
    if (st === 'new' || (st === 'known' && data.areaOf[w.group] > state.areasDone)) continue;
    if (r.due <= today) due.push(w);
    else if (st === 'mastered') checks.push(w);
    else if (st === 'learning') ahead.push(w);
  }
  const by = f => (a, b) => f(a) - f(b), rec = w => state.words[w.w];
  // mastery-earning picks go to the open area first, then outward in fog order, so the village builds from the start
  const area = w => data.areaOf[w.group];
  // within an area, placement checks first: a pass masters the word at once
  due.sort((a, b) => area(a) - area(b) || (rec(b).k || 0) - (rec(a).k || 0) || rec(a).due - rec(b).due);
  checks.sort(by(w => rec(w).last));
  ahead.sort((a, b) => area(a) - area(b) || rec(a).due - rec(b).due);
  const low = state.lastAcc !== null && state.lastAcc < C.LOW_ACC, nNew = low ? C.NEW_WHEN_LOW : Math.round(L * C.MIX.fresh);
  const nCheck = Math.min(Math.round(L * C.MIX.check), checks.length), nDue = L - nNew - nCheck; // unused check slots go to due words
  const d = due.slice(0, nDue);
  const fresh = newWords(state, data, Math.min(low ? nNew : C.NEW_MAX, nNew + nDue - d.length)); // a struggling learner gets no top-up
  const c = checks.slice(0, L - d.length - fresh.length);
  const extra = ahead.slice(0, L - d.length - fresh.length - c.length);
  const reviews = shuffle([...d, ...c, ...extra], rnd).map(w => ({ w: w.w, type: typeFor(rec(w), w, rnd) }));
  const items = reviews.slice(), step = (reviews.length + fresh.length) / Math.max(1, fresh.length);
  fresh.forEach((w, i) => items.splice(Math.min(items.length, Math.floor(i * step) + 1), 0, { w: w.w, type: 'intro' }));
  if (items.length >= C.REALFAKE_MIN_LEN && data.fakes.length) {
    const seen = data.words.filter(w => status(rec(w)) !== 'new' && status(rec(w)) !== 'known');
    const real = seen.length && rnd() < 0.5;
    items.splice(3 + Math.floor(rnd() * (items.length - 3)), 0, { w: real ? pickOne(seen, rnd).w : pickOne(data.fakes, rnd), type: 'realfake', real: !!real });
  }
  return { items, counts: { due: due.length, fresh: fresh.length, checks: c.length } };
}

// Never offered as a wrong answer for w: a wrong answer that also fits would be unfair.
export function banned(w, data) {
  const out = new Set([w.w, ...w.syn.map(x => x.w), ...w.near.map(x => x.w), ...(data.synOf[w.w] || [])]);
  w.syn.forEach(x => (data.synOf[x.w] || []).forEach(h => out.add(h)));
  [...out].forEach(h => { const o = data.byW[h]; if (o && h !== w.w && (o.syn.some(x => x.w === w.w) || o.syn.some(x => w.syn.some(y => y.w === x.w)))) o.syn.forEach(x => out.add(x.w)); });
  return out;
}
const unrelated = (w, data, ban) => data.words.filter(o => o.group !== w.group && !ban.has(o.w));

export function buildQuestion(it, data, rnd = Math.random) {
  if (it.type === 'realfake') return { real: it.real, m: it.real ? data.byW[it.w].m : 'not a real word' };
  const w = data.byW[it.w], [before, after] = w.gap.split('___');
  if (it.type === 'type') return { before, after: after || '' };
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
  return { opts: shuffle(opts, rnd), before, after: after || '' };
}

// letters only, so case, accents, spaces and hyphens never count as slips
export const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
// edit distance; two swapped neighbours count as one slip
export function dist(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Finish the sentence: 'right', 'typo' (counts as right), 'close' (a synonym: not right, graded softly) or 'wrong'.
// Every gap sentence takes the headword as written, so that is the only answer.
export function checkTyped(typed, w, data) {
  const t = norm(typed), a = norm(w.w);
  if (t === a) return 'right';
  if (!t) return 'wrong';
  if (w.syn.concat(w.near).some(x => norm(x.w) === t)) return 'close';
  if (Object.keys(data.byW).some(k => k !== w.w && norm(k) === t)) return 'wrong'; // another real word is no typo
  return dist(t, a) <= (a.length <= 7 ? 1 : 2) ? 'typo' : 'wrong';
}

export function startRun(state, data, today, rnd = Math.random, items = plan(state, data, today, rnd).items) {
  const st0 = {};
  items.forEach(it => { st0[it.w] = status(state.words[it.w]); });
  return { items, i: 0, answers: [], combo: 0, pts: 0, graded: {}, retried: {}, st0, before: levelMap(state, data, today), today, firstToday: !(state.days[today] && state.days[today].sessions) };
}
// Pick with misses but no wrong taps passes as Hard
export function answerItem(run, state, ok, g) {
  const it = run.items[run.i], w = it.w;
  if (it.type !== 'realfake' && !it.retry && !run.graded[w]) {
    grade(state.words[w] = state.words[w] || {}, ok, it.type === 'intro' ? 'quickfire' : it.type, run.today, g);
    run.graded[w] = 1;
  }
  if (!ok && g !== Grade.HARD && it.type !== 'realfake' && !it.retry) state.words[w].wr = (state.words[w].wr || 0) + 1; // misses feed the weekly boss
  run.combo = ok ? run.combo + 1 : g === Grade.HARD ? run.combo : 0; // a close synonym keeps the combo
  run.pts += ok ? 10 * run.combo : 0;
  run.answers.push({ w, type: it.type, ok });
  if (!ok && it.type !== 'realfake' && !run.retried[w] && !run.boss) { // missed words come back later in the session, once
    run.retried[w] = 1;
    run.items.splice(Math.min(run.i + 1 + C.RETRY_GAP, run.items.length), 0, { w, type: it.type === 'intro' ? 'quickfire' : it.type, retry: true });
  }
}
export function finish(run, state, data, today) {
  const n = run.answers.length, correct = run.answers.filter(a => a.ok).length;
  const q0 = shownLevel(state, streak(state, today));
  const day = state.days[today] = state.days[today] || { sessions: 0, answers: 0, correct: 0, xp: 0 };
  if (!run.boss) day.sessions++; // the weekly boss never counts toward the streak, won or lost
  day.answers += n; day.correct += correct;
  const st = streak(state, today), xp = sessionXp(run.answers, st, run.firstToday), xpBefore = state.xp;
  const boss = run.boss ? { won: correct >= Math.ceil(run.items.length * C.BOSS.winAcc), correct, n: run.items.length } : null;
  if (boss) state.boss = { wk: weekStart(today), won: boss.won };
  xp.boss = boss && boss.won ? C.BOSS.xp : 0; xp.total += xp.boss;
  state.quillBest = Math.max(+state.quillBest || 0, quillLevel(st));
  const q1 = shownLevel(state, st), seals = newSeals(state, data);
  seals.forEach(g => { state.seals[g] = today; });
  xp.seal = seals.length * C.SEAL_XP; xp.total += xp.seal;
  state.xp += xp.total; day.xp += xp.total;
  const freezes = earnFreezes(state, xpBefore, state.xp);
  if (!boss) state.lastAcc = n ? correct / n : null;
  const after = levelMap(state, data, today);
  const levelUps = Object.keys(after).filter(g => after[g] > run.before[g]).map(g => ({ gid: g, from: run.before[g], to: after[g] }));
  const mastered = Object.keys(run.graded).filter(w => run.st0[w] !== 'mastered' && isMastered(state.words[w]));
  const area = Math.min(state.areasDone, data.areas.length - 1), opened = updateAreas(state, data, today);
  return { area, xp, xpBefore, xpAfter: state.xp, titleBefore: titleAt(xpBefore), titleAfter: titleAt(state.xp), freezes, correct, n, levelUps, mastered, opened, seals, boss, streak: st, quill: q1 > q0 ? { from: q0, to: q1 } : null };
}
