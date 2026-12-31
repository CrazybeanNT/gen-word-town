// Button sounds, made in code: one small mallet voice for all of them, so they sound like one family.
import { buildingInfo, isOpen } from './village.js?v=95';
import { Grade } from './scheduler.js?v=95';
import { session } from './audio.js?v=95';
// each note: [Hz, start, length, loudness], in seconds; an overtone gives it the wooden knock
export const SOUNDS = {
  tap: { over: 3, notes: [[520, 0, 0.06, 0.15]] },
  tab: { over: 3, notes: [[784, 0, 0.045, 0.09]] },
  tok: { over: 2.7, notes: [[330, 0, 0.075, 0.2]] },
  right: { over: 4, notes: [[784, 0, 0.2, 0.15], [1047, 0.09, 0.28, 0.16]] },
  wrong: { over: 2, notes: [[262, 0, 0.3, 0.16]] },
  build: { over: 4, notes: [[523, 0, 0.2, 0.12], [659, 0.055, 0.2, 0.12], [784, 0.11, 0.22, 0.12], [1047, 0.165, 0.28, 0.15]] },
  plop: { over: 1.5, notes: [[294, 0, 0.07, 0.2], [440, 0.05, 0.08, 0.14], [1175, 0.13, 0.16, 0.07]] },
  spot: { over: 4, notes: [[294, 0, 0.07, 0.2], [587, 0.09, 0.18, 0.12], [784, 0.18, 0.18, 0.12], [1175, 0.27, 0.22, 0.13], [1568, 0.38, 0.36, 0.12]] },
  skim: { over: 1.5, notes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [392 * 1.09 ** i, i * 0.09, 0.09, 0.14 - i * 0.008]) },
  drum: { over: 1.5, notes: Array.from({ length: 14 }, (_, i) => [147, i * 0.055, 0.06, 0.05 + i * 0.011]) },
  hush: { over: 2, notes: [[196, 0, 2.6, 0.06], [294, 0.5, 2.6, 0.05]] },
  glow: { over: 3, notes: [[392, 0, 1.6, 0.05], [494, 0.4, 1.6, 0.05], [587, 0.8, 2, 0.05]] },
  key: { over: 2.7, notes: [[1175, 0, 0.5, 0.05], [1568, 0.16, 0.9, 0.05]] },
  open: { over: 2, notes: [[262, 0, 1.8, 0.07], [392, 0.25, 1.8, 0.06], [523, 0.5, 2.2, 0.06]] },
  write: { over: 2.7, notes: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [[784, 880, 988, 1175][i % 4], i * 0.17, 0.3, 0.03]) },
  page: { over: 1.5, notes: [[330, 0, 0.16, 0.05], [440, 0.1, 0.18, 0.05], [659, 0.22, 0.5, 0.04]] },
  peak: { over: 2, notes: [[262, 0, 3, 0.07], [392, 0.12, 3, 0.06], [523, 0.24, 3, 0.06], [659, 0.4, 3, 0.06], [784, 0.6, 3, 0.06], [1047, 0.9, 3.4, 0.06], [1568, 1.4, 3, 0.03]] },
  fold: { over: 2, notes: [[784, 0, 1, 0.05], [587, 0.3, 1, 0.05], [494, 0.6, 1.4, 0.05]] },
  end: { over: 3, notes: [[392, 0, 1.6, 0.05], [294, 0.5, 1.8, 0.05], [196, 1.1, 2.8, 0.06]] },
  // a tapped sheep: a bleat, a puff of wool, over and back up, a mouthful and a trot
  baa: { over: 2, notes: [0, 1, 2, 3, 4, 5, 6].map(i => [440 - i * 9, 0.1 + i * 0.055, 0.09, 0.13 - i * 0.012]) },
  poof: { over: 1.5, notes: [[165, 0, 0.12, 0.2], [880, 0.09, 0.1, 0.06], [1175, 0.16, 0.1, 0.05], [988, 0.25, 0.12, 0.04]] },
  roll: { over: 2, notes: [[392, 0.05, 0.12, 0.12], [330, 0.16, 0.12, 0.12], [262, 0.28, 0.16, 0.14], [330, 0.98, 0.1, 0.1], [440, 1.08, 0.16, 0.12]] },
  munch: { over: 2.7, notes: [0.14, 0.25, 0.36, 0.47].map(t => [220, t, 0.05, 0.14]).concat([0.66, 0.8, 0.93, 1.07, 1.2, 1.36].map((t, i) => [i % 2 ? 415 : 370, t, 0.05, 0.09])) }
};
// draws a sound into an audio context (the phone's, or an offline one) and returns its volume knob
export function draw(ac, kind, t, tune = 1) {
  const out = ac.createGain(), { over, notes } = SOUNDS[kind];
  out.connect(ac.destination);
  for (const [hz, at, len, loud] of notes) for (const [f, l, v] of [[hz * tune, len, loud], [hz * tune * over, len * 0.4, loud * 0.25]]) {
    const o = ac.createOscillator(), g = ac.createGain(), t0 = t + at;
    o.frequency.setValueAtTime(f * 1.04, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + 0.02);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t0 + l);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + l);
  }
  return out;
}
// one voice: a new sound fades the last one out, so quick taps never pile up
export function strike(ac, kind, t, last, tune) {
  if (last) { last.gain.setValueAtTime(1, t); last.gain.linearRampToValueAtTime(0, t + 0.012); }
  return draw(ac, kind, t, tune);
}
const KEY = 'wordtown.sound'; // on this phone, not in the save: a backup or a fresh start leaves it as it is
export const isOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };
export const setOn = on => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} };

// an iPhone or iPad too old for audio sessions would stop the music for a tap: no button sounds there
const wouldInterrupt = () => !navigator.audioSession && (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

let ac = null, last = null, asked = 0; // asked: when a sleeping context was first told to wake
function drop() { const old = ac; ac = last = null; if (old) old.close().catch(() => {}); }
export function play(kind) { // call from a tap: iOS starts sound only inside one
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!kind || !AC || !isOn() || wouldInterrupt()) return;
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'transient') session('ambient'); // a word may still be playing
    const now = Date.now();
    if (ac && ac.state !== 'running' && asked && now - asked > 1000) drop(); // a call or another app took it and it will not wake
    if (!ac) { ac = new AC({ latencyHint: 'interactive' }); asked = 0; }
    const mine = ac, go = () => { if (mine === ac) last = strike(mine, kind, mine.currentTime, last, 0.985 + Math.random() * 0.03); };
    if (mine.state === 'running') { asked = 0; return go(); }
    asked = asked || now;
    mine.resume().then(() => { if (Date.now() - now < 250) go(); }).catch(() => {}); // later than that it would be a sound out of nowhere
  } catch (e) { ac = last = null; }
}
// iOS can hand back a context that says it runs but is silent once the app has been away or the phone locked: start afresh on the next tap
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) drop(); });

const TABS = ['tab', 'btab', 'rtab'], ANSWERS = ['yn', 'opt', 'check'];
const whole = (ctx, gid) => { const b = isOpen(ctx.state, ctx.data, gid) && buildingInfo(ctx.state, ctx.data, gid, ctx.today); return b && !b.worn ? b : null; };
// the sound of a press, known before it acts; '' for none, null when only its outcome tells (then ask outcome())
export function sound(ctx, act) {
  const run = ctx.run, r = ctx.reward;
  if (ctx.screen === 'play' && run) {
    if ((ANSWERS.includes(act) || act === 'tile') && run.items[run.i].phase !== 'ask') return ''; // already answered: nothing happens
    if (ANSWERS.includes(act) || act === 'quit' || (act === 'next' && run.i + 1 >= run.items.length)) return null;
  }
  if (act === 'sound') return ''; // the switch speaks for itself
  if (act === 'cont' && ctx.screen === 'epicEnd' && r.epic.more && r.epic.more.length) return 'build';
  if (act === 'cont' && ctx.screen === 'titles' && !r.round && r.mastered.some(w => { const b = whole(ctx, ctx.data.byW[w].group); return b && b.mastered === b.size; })) return 'build'; // the next screen shows it finished
  return TABS.includes(act) ? 'tab' : act === 'plot' || act === 'fog' ? 'tok' : 'tap';
}
export function outcome(ctx, act) {
  if (!ANSWERS.includes(act)) return ctx.screen === 'epicEnd' && ctx.reward.epic.won ? 'build' : 'tap';
  const run = ctx.run, it = run.items[run.i], a = run.answers[run.answers.length - 1];
  if (it.bld === 'mend' && whole(ctx, ctx.data.byW[it.w].group)) return 'build';
  return a.ok && a.g !== Grade.HARD ? 'right' : 'wrong'; // a pick with some missed is shown as not quite
}
