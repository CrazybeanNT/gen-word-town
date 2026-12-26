export const APP_VERSION = 85; // bump with node tools/bump-version.js, never by hand
export const C = {
  SESSION_LEN: 15,
  MIX: { due: 0.6, fresh: 0.25, check: 0.15 }, // share of a session: due reviews, new words, mastered checks
  LOW_ACC: 0.7, // last session under this accuracy: fewer new words
  NEW_WHEN_LOW: 2,
  NEW_WHEN_BEHIND: [2, 1], // reviews due past one session's worth, past two
  OVERDUE_WHEN_BEHIND: 4, // slots kept for broken words, then the longest overdue, whatever their area
  NEW_PER_DAY: 20, // past this, the day's sessions are reviews only
  NEW_EXTRA: { step: 5, max: 10 }, // Learn 5 more: how many new words one tap adds once the day's are done, and how many in a day
  NEW_MAX: 10, // new words never fill empty review slots past this; the session runs shorter instead
  REALFAKE_MIN_LEN: 10, // sessions this long get one real-or-fake item for variety
  OLD_SHARE: 0.3, // share of a session's new words that may come from areas opened before the one being built
  RETRY_GAP: 3, // a missed word comes back this many items later, once
  MASTER_STABILITY: 7, // days of FSRS stability, plus a passed Fill-the-gap, = mastered
  RETENTION: 0.9,
  ROLLOVER_HOUR: 4, // a new day starts at 4am local
  LEVELS: 20, // building levels; a new look every 5
  XP: { correct: 5, combo: 2, comboFrom: 3, streakMax: 30 },
  FREEZE_EVERY_XP: 250, FREEZE_MAX: 2,
  BOSS: { size: 10, min: 8, winAcc: 0.8, xp: 100 }, // weekly boss: round size, fewest words to run it, share right to win, XP for a win
  SEAL_XP: 50, // one-time bonus for a root seal (every word in a family mastered)
  ROOT_CHIP: 'after', // a Root question's root chip ("greg · flock"): 'before' shows it with the clue; 'after' shows only the clue and puts the chip on the answer card, so letters can't be matched
  QUILL_KEEP_BEST: false, // false: the streak quill drops back when the streak resets; true: it keeps the best level reached
  SEA: { each: { epic1000: 1000, epic5000: 5000, epic10000: 10000, secret: 20000 }, count: 200, odds: [62.995, 24, 10.43, 2], pause: [6, 14] }, // what turns up on the open water, and count as many on land with the same odds, one time in two each: every single epic comes 1 time in this many, drawn first; all other times are shared between common, uncommon, rare and legendary by odds; then the seconds with nothing out before the next
  BACKUP_EVERY_DAYS: 7, // the village nudges an export once the last one (or the first day) is older than this
  PLACEMENT: { items: 40, fakeEvery: 7, startLvl: 3, passAcc: 0.7, minItems: 3, guessFakes: 0.5 }
};
