// Word and example audio: audio/<w>.mp3 and audio/<w>.ex.mp3, fetched as blobs (so iOS never sends range
// requests to the service worker), falling back to speechSynthesis with an en-AU voice when a file is missing.
const blobs = new Map(), ready = new Map(), player = typeof Audio !== 'undefined' ? new Audio() : null;
const src = (w, ex) => 'audio/' + encodeURIComponent(w) + (ex ? '.ex' : '') + '.mp3';
function get(url) {
  if (!blobs.has(url)) blobs.set(url, fetch(url).then(r => r.ok ? r.blob() : null).then(b => b && b.size && /audio|octet/.test(b.type || 'audio') ? URL.createObjectURL(b) : null)
    .catch(() => null).then(u => { ready.set(url, u); return u; }));
  return blobs.get(url);
}
export function prefetch(w) { get(src(w)); get(src(w, true)); }
let voice = null;
function pickVoice() {
  const vs = speechSynthesis.getVoices(), au = vs.filter(v => v.lang.replace('_', '-') === 'en-AU');
  voice = au.find(v => /william/i.test(v.name)) || au[0] || vs.find(v => /^en/.test(v.lang)) || null;
}
if (typeof speechSynthesis !== 'undefined') { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); }
export function speak(text, then) {
  if (typeof speechSynthesis === 'undefined') return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-AU'; if (voice) u.voice = voice;
  if (then) u.onend = then;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function start(url, text, then) {
  player.src = url;
  player.onended = then || null;
  player.play().catch(e => { if (e.name !== 'AbortError') speak(text, then); }); // AbortError: stop() or a newer clip cut it off
}
let seq = 0; // a clip still loading when the question changes must not start late
// then: runs when this clip finishes, unless stop() or another play() came first
export function play(w, ex, text, then) {
  const url = src(w, ex), my = ++seq, next = then && (() => { if (my === seq) then(); });
  if (ready.has(url)) return ready.get(url) ? start(ready.get(url), text, next) : speak(text, next);
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.speak(new SpeechSynthesisUtterance('')); // unlock TTS inside the tap for the async fallback
  get(url).then(u => { if (my === seq) u ? start(u, text, next) : speak(text, next); });
}
export function stop() {
  seq++;
  if (player) player.pause();
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
// iOS lets an audio element play outside a tap only once it has played inside one: call from the tap that starts a session
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
let unlocked = false;
export function unlock() {
  if (unlocked || !player) return;
  unlocked = true;
  player.src = SILENT; player.play().catch(() => {});
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.speak(new SpeechSynthesisUtterance(''));
}
