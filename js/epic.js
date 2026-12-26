import { status, typeFor, canPick, Grade } from './scheduler.js?v=79';
import { startRun, shuffle, banned } from './session.js?v=79';
import { epicBuilt } from './map.js?v=79';
import { ISLE, bridged } from './village.js?v=79';
import { EPICS, AREAS } from './art.js?v=79';
// Each area's "?" plot asks a riddle; working out what it wants and doing it builds the epic.
// A round challenge is played from the plot, once per game day. A watch challenge is done in normal play.
// Challenge play never grades words, so a miss there cracks nothing. state.epics[a] = { won, t: day of the last try, o: first day open, p: progress }
const areaWords = (data, a) => data.areas[a].flatMap(g => data.byGroup[g] || []);
const upTo = (state, a) => state.open.slice(0, state.open.indexOf(a) + 1).filter(b => AREAS[b].isle === AREAS[a].isle); // the areas opened so far on a's side of the bridge, a the last of them
const openWords = (state, data, a) => upTo(state, a).flatMap(i => areaWords(data, i));
const pickOne = (xs, rnd) => xs[Math.floor(rnd() * xs.length)];
const misses = run => run.answers.filter(x => !x.ok).length;
const done = run => run.answers.length === run.items.length;
const item = (state, w, rnd) => { const t = typeFor(state.words[w.w], w, rnd); return { w: w.w, type: t === 'intro' ? 'gap' : t }; }; // a word not met yet is asked, not taught
const as = type => w => ({ w: w.w, type });
const fake = (data, rnd) => ({ w: pickOne(data.fakes, rnd), type: 'realfake', real: false });
const real = w => ({ w: w.w, type: 'realfake', real: true });
function same(w, data, rnd) { // "same or opposite": a synonym or an antonym, half each
  const ants = w.ant.filter(x => !banned(w, data).has(x.w));
  const p = rnd() < 0.5 || !ants.length ? pickOne(w.syn, rnd) : pickOne(ants, rnd), s = w.syn.includes(p);
  return { w: w.w, type: 'quickfire', q: { b: p.w, bm: p.m, same: s, rel: s ? 'syn' : 'ant' } };
}
function means(w, data, rnd) {
  const ban = banned(w, data), pool = data.words.filter(o => o.group !== w.group && !ban.has(o.w)), other = pickOne(pool.filter(o => o.pos === w.pos), rnd) || pickOne(pool, rnd);
  const s = rnd() < 0.5;
  return { w: w.w, type: 'quickfire', q: { b: s ? w.m : other.m, same: s, rel: 'def' } };
}
function family(w, data, rnd) { // which of these comes from this root
  const ban = banned(w, data), a = data.areaOf[w.group];
  const others = shuffle(areaWords(data, a).filter(o => o.group !== w.group && !ban.has(o.w)), rnd).slice(0, 3);
  return { w: w.w, type: 'gap', q: { opts: shuffle([w, ...others].map(o => ({ w: o.w, m: o.m, ok: o === w })), rnd), before: data.groupById[w.group].name + ' · ', after: '' } };
}
const quizzable = w => w.syn.length > 0;
function cycle(state, data, ws, rnd, kinds) {
  return ws.map((w, i) => {
    const k = kinds[i % kinds.length];
    return k === 'realfake' ? (i % 2 ? fake(data, rnd) : real(w)) : k === 'pick' && !canPick(w) ? as('gap')(w) : k === 'same' ? same(w, data, rnd) : k === 'means' ? means(w, data, rnd) : k === 'family' ? family(w, data, rnd) : as(k)(w);
  });
}
const hard = (ws, rnd) => shuffle(ws, rnd).sort((x, y) => y.lvl - x.lvl);
const tally = (n, of) => '●'.repeat(n) + '○'.repeat(of - n);
// days in a row, or plays in one day: p = { d: last day counted, n }
const counter = (state, a, today, chain) => {
  const e = state.epics[a], p = e.p || { d: -1, n: 0 };
  e.p = { d: today, n: p.d === today ? (chain ? p.n : p.n + 1) : chain && p.d === today - 1 ? p.n + 1 : 1 };
  return e.p.n;
};

// round: items(state, data, a, today, rnd) gives the round, plus run rules (lives: misses allowed before it ends; again: a miss comes back last; row: ends once this many in a row)
// judge(run) is 'won', 'step' (progress, again the next day) or 'lost'. watch(run, state, a, today) is true once a normal session completes it.
// riddle: what the plot says, then clearer after 3 and 7 days open. of: steps, shown as a tally.
export const CHALLENGES = [
  { riddle: ['One root, one ride: go round without a stumble', 'Ride with one family, round and round, and never fall off', 'Get every word right in a round from a single family'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(data.byGroup[pickOne(data.areas[a], rnd)], rnd).slice(0, 6).map(w => item(state, w, rnd)) }),
    judge: run => done(run) && !misses(run) ? 'won' : 'lost' },
  { riddle: ['Weigh every word: leave nothing on the pan that does not belong, and nothing off it that does', 'Each pan must hold all its true matches and no stranger', 'Find every match in every pick, with no wrong tap'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(areaWords(data, a).filter(canPick), rnd).slice(0, 4).map(as('pick')) }),
    judge: run => done(run) && run.answers.every(x => x.ok && x.g === Grade.GOOD) ? 'won' : 'lost' },
  { riddle: ['Only true words carry; hollow ones fall silent', 'Tell the spoken from the made-up', 'Spot every real word and every fake one'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(shuffle(areaWords(data, a), rnd).slice(0, 4).map(real).concat([0, 1, 2, 3].map(() => fake(data, rnd))), rnd) }),
    judge: run => done(run) && !misses(run) ? 'won' : 'lost' },
  { riddle: ['Fill every bowl without a drop spilled, eight falls deep', 'The water must run unbroken, eight times over', 'Eight right in a row'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(areaWords(data, a), rnd).slice(0, 14).map(w => item(state, w, rnd)), row: 8 }),
    judge: run => run.combo >= 8 ? 'won' : 'lost' },
  { riddle: ['Twist the gear: every word meets its match or its mirror', 'Know a friend from its opposite, every time', 'Same or opposite? Answer every one right'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(areaWords(data, a).filter(w => w.ant.length && w.syn.length), rnd).slice(0, 8).map(w => same(w, data, rnd)) }),
    judge: run => done(run) && !misses(run) ? 'won' : 'lost' },
  { riddle: ['It lights only for a day with no shadow in it', 'Play your day’s words without a single slip', 'Finish a normal session with every answer right'],
    watch: run => run.answers.length >= 10 && !misses(run) },
  { riddle: ['No road is walked in one day', 'Three short walks, on three different days, without a stumble', 'Clear a short round on three different days'], of: 3,
    items: (state, data, a, today, rnd) => ({ items: shuffle(areaWords(data, a), rnd).slice(0, 4).map(w => item(state, w, rnd)) }),
    judge: (run, e) => !done(run) || misses(run) ? 'lost' : (e.p ? e.p.n : 0) + 1 >= 3 ? 'won' : 'step' },
  { riddle: ['Every word was born under a name: call each by its family', 'Which family does each word come from?', 'Match every word to its root'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(areaWords(data, a), rnd).slice(0, 6).map(w => family(w, data, rnd)) }),
    judge: run => done(run) && !misses(run) ? 'won' : 'lost' },
  { riddle: ['It hangs over the words that have hurt you most', 'Face the words you have missed most, and miss none', 'Get your most-missed words all right'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(openWords(state, data, a), rnd).sort((x, y) => ((state.words[y.w] || {}).wr || 0) - ((state.words[x.w] || {}).wr || 0) || y.lvl - x.lvl).slice(0, 8).map(w => item(state, w, rnd)) }),
    judge: run => done(run) && !misses(run) ? 'won' : 'lost' },
  { riddle: ['First a laugh, then a tear, then a laugh again', 'Right, then wrong, then right: let the masks take turns', 'Alternate a right answer and a wrong one, all the way through'],
    items: (state, data, a, today, rnd) => ({ items: cycle(state, data, shuffle(areaWords(data, a).filter(quizzable), rnd).slice(0, 8), rnd, ['quickfire', 'gap', 'realfake', 'gap']) }),
    judge: run => done(run) && run.answers.every((x, i) => x.ok === (i % 2 === 0)) ? 'won' : 'lost' },
  { riddle: ['Climb from the lowest shoulders to the highest; one slip and down you come', 'From easiest to hardest, without a fall', 'Get every word right as they get harder; one miss ends the climb'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(areaWords(data, a), rnd).slice(0, 12).sort((x, y) => x.lvl - y.lvl).map(w => item(state, w, rnd)), lives: 0 }),
    judge: run => done(run) && !misses(run) ? 'won' : 'lost' },
  { riddle: ['Faith is kept day after day', 'Come back, and keep coming back, four days running', 'Play a session on four days in a row'], of: 4,
    watch: (run, state, a, today) => counter(state, a, today, true) >= 4 },
  { riddle: ['The hardest foes of every land, and one wound to spare', 'The toughest words from everywhere; a second miss ends the fight', 'Get through the hardest words with one miss at most'],
    items: (state, data, a, today, rnd) => ({ items: hard(openWords(state, data, a), rnd).slice(0, 16).map(w => item(state, w, rnd)), lives: 1 }),
    judge: run => done(run) && misses(run) <= 1 ? 'won' : 'lost' },
  { riddle: ['Look past each word to what it truly means', 'Is that what it means? Know it, nearly every time', 'Judge each meaning, with one miss at most'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(areaWords(data, a), rnd).slice(0, 12).map(w => means(w, data, rnd)), lives: 1 }),
    judge: run => done(run) && misses(run) <= 1 ? 'won' : 'lost' },
  { riddle: ['A feast needs three sittings at one table', 'Sit down to play three times in one day', 'Play three sessions in one game day'], of: 3,
    watch: (run, state, a, today) => counter(state, a, today, false) >= 3 },
  { riddle: ['Whoever falls must rise again, but the keep has only so much patience', 'Missed words come back; clear them all before the gate shuts', 'Clear every word, with three misses at most on the way'],
    items: (state, data, a, today, rnd) => ({ items: shuffle(areaWords(data, a).filter(quizzable), rnd).slice(0, 8).map(as('gap')), again: true, lives: 3 }),
    judge: run => done(run) && misses(run) <= 3 ? 'won' : 'lost' },
  { riddle: ['Fly over every land you have opened, landing once in each', 'One word from every area, in order, none missed', 'Get one word from each area right, from the first area on'],
    items: (state, data, a, today, rnd) => ({ items: upTo(state, a).map(i => item(state, pickOne(areaWords(data, i), rnd), rnd)), lives: 0 }),
    judge: run => done(run) && !misses(run) ? 'won' : 'lost' },
  { riddle: ['Every style on one column: each kind of question, round and round', 'Get through every kind of question, more than once, without a miss', 'Answer each kind of question right, round after round'],
    items: (state, data, a, today, rnd) => ({ items: cycle(state, data, shuffle(areaWords(data, a).filter(quizzable), rnd).slice(0, 12), rnd, ['quickfire', 'pick', 'gap', 'realfake']) }),
    judge: run => done(run) && !misses(run) ? 'won' : 'lost' },
  { riddle: ['On the far side of the gate, every answer is turned around', 'To pass, be wrong on purpose', 'Answer every question wrong'],
    items: (state, data, a, today, rnd) => ({ items: cycle(state, data, shuffle(areaWords(data, a).filter(quizzable), rnd).slice(0, 10), rnd, ['quickfire', 'gap', 'means', 'realfake', 'same']) }),
    judge: run => done(run) && run.answers.every(x => !x.ok) ? 'won' : 'lost' },
  { riddle: ['Every tale on the island lives somewhere in its branches', 'Words from every area, in every kind of question', 'A long round from all twenty areas, with two misses at most'],
    items: (state, data, a, today, rnd) => ({ items: cycle(state, data, state.open.filter(b => AREAS[b].isle === AREAS[a].isle).flatMap((b, i) => shuffle(areaWords(data, b).filter(quizzable), rnd).slice(0, i % 2 ? 1 : 2)), rnd, ['gap', 'same', 'pick', 'means', 'family', 'realfake']), lives: 2 }),
    judge: run => done(run) && misses(run) <= 2 ? 'won' : 'lost' }
];
// the far side's areas, in order: which of the challenges above each plays by, and its own riddle
const FAR = [
  [16, ['A parcel from every stop along the road, and none dropped', 'One word from each area on this side of the bridge, in the order you opened them', 'Get one word right from each area opened on this side of the bridge, first to last']],
  [3, ['Eight stones, each resting on the last: one slip and they all come down', 'Set eight in place without a break', 'Get eight right in a row']],
  [13, ['Weigh each thought: is it what it claims to be?', 'Is that the meaning? Judge well, nearly every time', 'Say whether each meaning is right, with one miss at most']],
  [2, ['Some of what the tide carries was never written at all', 'Tell the true words from the forged ones', 'Pick out every real word and every made-up one']],
  [5, ['It never blinks, and opens only to a day without a flaw', 'Play a whole session and let nothing slip', 'Finish a normal session without one wrong answer']],
  [0, ['Take one thing alone, and take it whole', 'A single family, start to finish, without a fault', 'Get every word right in a round from one family']],
  [11, ['It is new every dawn: so must you be, four dawns running', 'Return each day, four days without a gap', 'Play a session four days in a row']],
  [10, ['From the least to the greatest, and one stumble topples the lot', 'Easiest first, hardest last, no falls', 'Get every word right as they get harder; a miss ends it']],
  [12, ['Only a sure hand draws it out: one slip is forgiven, not two', 'The hardest words on this side of the bridge, with one miss allowed', 'Get through the hardest words here with one miss at most']],
  [15, ['What falls on it, it bears and hands back: but only so many times', 'Missed words return; clear them before your misses run out', 'Clear every word, with three misses at most along the way']],
  [17, ['Every pipe has its own note: sound them all, again and again', 'Each kind of question, several times round, none missed', 'Answer every kind of question right, round after round']],
  [9, ['Fair, then foul, then fair again: so the needle swings', 'A right answer, then a wrong one, turn about', 'Alternate right and wrong answers to the end']],
  [6, ['It opens a little each morning, and it takes three', 'Three short rounds on three separate days, all clean', 'Clear a short round on three different days']],
  [14, ['One day, three sittings, and the thread never dropped', 'Come to play three times before the day is out', 'Play three sessions in one game day']],
  [1, ['Pay each debt in full, and not a coin too many', 'Every true match chosen, and nothing else', 'Find every match in every pick, with no wrong tap']],
  [4, ['As it turns, each word shows its twin or its mirror', 'Friend or opposite? Know which, every time', 'Same or opposite? Get every one right']],
  [8, ['It hangs where your worst slips gather', 'Meet the words you have missed most, and miss none now', 'Get your most-missed words all right']],
  [18, ['In here the right way is the one that looks wrong', 'To get through, choose wrongly every time', 'Answer every question wrong']],
  [7, ['Every sign hangs under its own guild', 'Say which family each word belongs to', 'Match every word to its root']],
  [19, ['A piece from every shore on this side of the bridge, and two at most lost to the tide', 'Words from every area here, in every kind of question', 'A long round from every area on this side of the bridge, with two misses at most']]
];
export const ruleOf = a => a < CHALLENGES.length ? a : FAR[a - CHALLENGES.length][0];
const ALL = CHALLENGES.concat(FAR.map(([rule, riddle]) => ({ ...CHALLENGES[rule], riddle })));
// the test that builds the bridge: one word from each area before it. a is 'bridge' wherever an epic has its area's number
export const BRIDGE_TEST = { words: ISLE, pass: ISLE - 2,
  items: (state, data, a, today, rnd) => ({ items: shuffle(state.open.slice(0, ISLE), rnd).map(i => item(state, pickOne(areaWords(data, i), rnd), rnd)), lives: 2 }),
  judge: run => done(run) && misses(run) <= 2 ? 'won' : 'lost' };
const ruleFor = a => a === 'bridge' ? BRIDGE_TEST : ALL[a];

// '' (no epic here, or the area is still in the fog), 'locked', 'ready', 'wait' (tried today: again the next game day) or 'built'
export function epicState(state, data, a, today) {
  if (a === 'bridge') return bridged(state) ? 'built' : state.areasDone < ISLE ? 'locked' : (state.epics.bridge || {}).t >= today ? 'wait' : 'ready';
  if (!EPICS[a] || !state.open.includes(a)) return '';
  if (epicBuilt(state, a)) return 'built';
  // a broken word is not mastered, so this also means no building in the area is damaged
  if (!areaWords(data, a).every(w => status(state.words[w.w]) === 'mastered')) return 'locked';
  const e = state.epics[a];
  return ALL[a].items && e && e.t >= today ? 'wait' : 'ready';
}
export const epicProgress = (state, data, a) => { const ws = areaWords(data, a); return { n: ws.length, mastered: ws.filter(w => status(state.words[w.w]) === 'mastered').length }; };
const ago = (state, a, today) => today - ((state.epics[a] || {}).o ?? today);
export const riddle = (state, a, today) => { const d = ago(state, a, today); return ALL[a].riddle[d >= 7 ? 2 : d >= 3 ? 1 : 0]; };
export const isRound = a => !!ALL[a].items;
export const steps = (state, a) => { const C = ALL[a], p = (state.epics[a] || {}).p; return C.of ? tally(Math.min(C.of, p ? p.n : 0), C.of) : ''; };
export const readyAreas = (state, data, today) => data.areas.map((x, a) => a).filter(a => epicState(state, data, a, today) === 'ready');
export function startEpic(state, data, a, today, rnd = Math.random) {
  const { items, ...rules } = ruleFor(a).items(state, data, a, today, rnd);
  return Object.assign(startRun(state, data, today, rnd, items), rules, { epic: a });
}
// after finish(): a round's result, or what a normal session did for the watch challenges open when it started. Gives { a, won, steps } or null.
export function settle(run, state, data, today) {
  let out = null;
  const rec = a => (state.epics[a] = state.epics[a] || { won: false });
  if (run.epic != null) {
    const a = run.epic;
    if (epicState(state, data, a, today) === 'ready') { // only an open plot's round counts
      const e = rec(a), r = ruleFor(a).judge(run, e);
      e.t = today; e.won = r === 'won';
      if (r === 'step') e.p = { d: today, n: (e.p ? e.p.n : 0) + 1 };
      out = { a, won: e.won, steps: r === 'step' ? steps(state, a) : '' };
    }
  } else if (!run.boss && !run.repair) for (const a of run.ready || []) {
    const C = ALL[a];
    if (!C.watch || epicState(state, data, a, today) !== 'ready') continue;
    rec(a);
    if (C.watch(run, state, a, today)) { state.epics[a].won = true; const w = { a, won: true, steps: '' }; if (out) (out.more = out.more || []).push(w); else out = w; } // a second epic built by the same session shows after the first
  }
  data.areas.forEach((x, a) => { const s = epicState(state, data, a, today); if ((s === 'ready' || s === 'wait') && rec(a).o == null) state.epics[a].o = today; });
  return out;
}
