import { C } from './constants.js?v=95';
export const TIERS = [
  { name: 'The Mumblers', titles: ['Mumbler', 'Grunter', 'Pointer-at-Things', 'Um-er', 'Small Talker', 'Plain Speaker', 'Sentence Finisher', 'Spell Checker', 'Word Noticer', 'Dictionary Owner'] },
  { name: 'The Dabblers', titles: ['Bookworm', 'Crossword Dabbler', 'Pun Apologist', 'Word Nerd', 'Synonym Seeker', 'Thesaurus Thumber', 'Comma Defender', 'Pocket Pedant', 'Etymology Tourist', 'Quiz Night Ringer'] },
  { name: 'The Wordsmiths', titles: ['Wordsmith', 'Phrase Turner', 'Metaphor Mixer', 'Idiom Collector', 'Simile Smith', 'Nuance Noticer', 'Adjective Hoarder', 'Verb Wrangler', 'Clause Juggler', 'Paragraph Tamer'] },
  { name: 'The Talkers', titles: ['Raconteur', 'Banterer', 'Quipster', 'Wit', 'Repartee Artist', 'Anecdotalist', 'Toastmaster', 'Smooth Talker', 'Silver Tongue', 'Spellbinder'] },
  { name: 'The Scholars', titles: ['Logophile', 'Bibliophile', 'Etymologist', 'Philologist', 'Grammarian', 'Rhetorician', 'Glossarist', 'Lexicon Keeper', 'Footnote Fiend', 'Lexicographer'] },
  { name: 'The Orators', titles: ['Orator', 'Speechifier', 'Declaimer', 'Elocutionist', 'Rhapsodist', 'Panegyrist', 'Polemicist', 'Sophist', 'Golden Mouth', 'Grandiloquent'] },
  { name: 'The Obscurists', titles: ['Archaist', 'Neologist', 'Word Hoarder', 'Logodaedalus', 'Verbivore', 'Wordmonger', 'Lexiphane', 'Logomach', 'Polysyllabist', 'Sesquipedalian'] },
  { name: 'The Magniloquent', titles: ['Magniloquent', 'Altiloquent', 'Perspicacious', 'Omnilegent', 'Pansophist', 'Polymath', 'Logolept', 'Verbal Virtuoso', 'Hyperpolysyllabic', 'Hippopotomonstrosesquipedalian'] },
  { name: 'The Nobility', titles: ['Living Thesaurus', 'Walking Dictionary', 'Human Lexicon', 'Word Whisperer', 'Syllable Sovereign', 'Duke of Diction', 'Baron of Verbosity', 'Archduke of Adjectives', 'Grand Vizier of Vocabulary', 'Lord of the Lexicon'] },
  { name: 'The Ineffable', titles: ['Oracle of Etymology', 'Keeper of Lost Words', 'Unabridged', 'Omniloquent', 'Panlexical', 'Floccinaucinihilipilificator', 'The Last Word', 'The Ineffable', 'Speechless', 'Beyond Words'] },
  { name: 'The Wordless', titles: ['Knowing Nod', 'Raised Eyebrow', 'Meaningful Pause', 'Eloquent Silence', 'Mind Reader', 'Telepath', 'Thought Itself', 'Pure Meaning', 'Unsayable', 'The Wordless'] },
  { name: 'The Legends', titles: ['Household Word', 'Byword', 'Figure of Speech', 'Dictionary Entry', 'Chapter and Verse', 'Living Legend', 'Stuff of Myth', 'Twice-Told Tale', 'The Whole Story', 'Full Stop'] }
];
export const TITLES = TIERS.length * 10;
// XP needed for title n: about one perfect session for the first, rising until title 100 lands around 1,500 mastered words and the last past 2,000.
export function need(n) { const m = n - 1; return Math.round((100 * m + 9 * m * m) / 10) * 10; }
export const titleName = n => TIERS[Math.floor((n - 1) / 10)].titles[(n - 1) % 10];
// where a word too long for one short line breaks
const BREAK = { Hyperpolysyllabic: 9, Hippopotomonstrosesquipedalian: 16, Floccinaucinihilipilificator: 15 };
export const titleSoft = t => BREAK[t] ? t.slice(0, BREAK[t]) + '\u00AD' + t.slice(BREAK[t]) : t;
// at most two lines, never cut
export function titleLines(t) {
  if (BREAK[t]) return [t.slice(0, BREAK[t]) + '-', t.slice(BREAK[t])];
  const gaps = [...t.matchAll(/ /g)].map(m => m.index);
  if (t.length <= 10 || !gaps.length) return [t];
  const at = gaps.reduce((a, b) => Math.abs(b - t.length / 2) < Math.abs(a - t.length / 2) ? b : a);
  return [t.slice(0, at), t.slice(at + 1)];
}
export function titleAt(xp) { let n = 1; while (n < TITLES && need(n + 1) <= xp) n++; return n; }
// from: right answers in a row before this round
export function sessionXp(answers, streakDays, firstToday, from = 0) {
  let combo = from, correct = 0, comboXp = 0;
  for (const a of answers) {
    if (a.saved) continue; // a miss that did not end the run
    if (a.ok) { combo++; correct++; if (combo >= C.XP.comboFrom) comboXp += C.XP.combo; } else combo = 0;
  }
  const parts = { correct: correct * C.XP.correct, combo: comboXp, streak: firstToday ? Math.min(streakDays, C.XP.streakMax) : 0, n: correct };
  return Object.assign(parts, { total: parts.correct + parts.combo + parts.streak });
}
export const fmt = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
