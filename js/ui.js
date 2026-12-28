import { vary } from './fx.js?v=94';
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = {
  x: 'M6 6l12 12M18 6L6 18', back: 'M14.5 6l-6 6 6 6', arrow: 'M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5', bolt: 'M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z',
  pack: 'M6 20V10a6 6 0 0 1 12 0v10zM10 4.3V2.8h4v1.5M9.5 20v-5.5h5V20M9.5 10h5',
  book: 'M5 5.5h5a2 2 0 0 1 2 2V19a2 2 0 0 0-2-2H5V5.5zM19 5.5h-5a2 2 0 0 0-2 2V19a2 2 0 0 1 2-2h5V5.5z',
  bars: 'M5 20v-6M12 20V5M19 20v-10', town: 'M4 11l8-6 8 6M6 10v9h12v-9M10 19v-5h4v5',
  sound: 'M4 9v6h4l5 4V5L8 9H4zM16.5 8.5a5 5 0 0 1 0 7', check: 'M5 12.5l4.5 4.5L19 7.5',
  flame: 'M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1 1.5 2 3 2 0-3-1-5 0-7z',
  search: 'M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0zM16 16l4.5 4.5',
  rank: 'M4 19h16M5 16L4 7l5 4 3-6 3 6 5-4-1 9z', freeze: 'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9',
  down: 'M12 4v11M7 10.5l5 5 5-5M5 20h14', refresh: 'M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5', scope: 'M3.2 18.0L7.1 14.1L9.9 16.9L6.0 20.8zM6.4 13.4L10.7 8.5L15.5 13.3L10.6 17.6zM9.8 7.7L14.4 2.3L21.7 9.6L16.3 14.2z', up: 'M12 20V9M7 13.5l5-5 5 5M5 4h14', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'
};
export const ic = (n, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"></path></svg>`;
export const ICON_PATH = P;
export const WAVE = '<svg width="36" height="22" viewBox="0 0 32 20" fill="none" stroke="#17153B" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7c4-4 8 4 12 0s8-4 12 0M4 15c4-4 8 4 12 0s8-4 12 0"></path></svg>';
// font size that keeps a word on one line in a stamp about this wide (Bricolage 800 averages ~0.62em a letter)
export const fit = (w, max, width) => Math.max(18, Math.min(max, Math.floor(width / (String(w).length * 0.62))));
// the strip behind the phone's clock takes the page's own background (iOS 26 passes over theme-color, others read it): the map's colour on the village, yellow elsewhere
export function edge(color = '') {
  const D = document, m = D.querySelector('meta[name=theme-color]');
  D.documentElement.style.background = D.body.style.background = color;
  if (m) m.content = color || '#FFC72C';
}
const TABS = [['town', 'town', 'Village'], ['bank', 'book', 'Words'], ['gear', 'pack', 'Equipment'], ['stats', 'bars', 'Stats']];
let tabWas = -1; // the tab the blue box slides from
export function nav(cur) {
  const n = TABS.findIndex(t => t[0] === cur), from = tabWas < 0 ? n : tabWas; tabWas = n;
  return `<nav class="main" aria-label="Main">${TABS.map(([id, i, l]) => `<button data-act="tab" data-to="${id}"${id === cur ? ` class="slide${from === n ? '' : ' go g' + vary('tab ' + id, 2)}" style="--n:${from - n}" aria-current="page"` : ''}>${ic(i)}<span>${l}</span></button>`).join('')}</nav>`;
}
export const hear = (w, ex, label) => `<button class="btn sq" data-act="hear" data-w="${esc(w)}"${ex ? ' data-ex="1"' : ''} aria-label="${esc(label)}">${ic('sound')}</button>`;
export const autoBtn = on => `<button class="btn${on ? ' on blue' : ''}" data-act="auto" aria-pressed="${on}" aria-label="Play the word automatically" style="flex-shrink:0;height:44px;padding:0 12px;font-size:14px">Auto</button>`;
export const bar = (pct, cls = '') => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
// e<span class="hi">greg</span>ious; accents don't block the match
export function markRoot(w, form) {
  const i = form ? [...w].map(c => c.normalize('NFD')[0]).join('').toLowerCase().indexOf(form.toLowerCase()) : -1;
  return i < 0 ? esc(w) : esc(w.slice(0, i)) + `<span class="hi">${esc(w.slice(i, i + form.length))}</span>` + esc(w.slice(i + form.length));
}
// a family note that only repeats the family's name ("phone · sound, voice", "From Greek phone, sound, voice") is left out
const tokens = s => s.toLowerCase().match(/[\p{L}]+/gu) || [];
export const noteAdds = g => { const known = new Set([...tokens(g.name), 'from', 'greek', 'latin', 'and', 'or', 'to', 'the', 'a', 'of']); return tokens(g.note).some(t => !known.has(t)); };
export function sheet({ ok, title, word, group, fake, act = 'next', note = '', yay = ok, cheer, chip = word && word.root }) {
  const parts = word && word.parts;
  const hook = !ok && !fake && word.hook; // on a miss the hook takes the example's and Root's place, so the card stays short
  const body = fake ? `<div style="font-size:16px;line-height:23px"><b style="font-weight:800">${esc(fake)}</b> · not a real word</div>` : `
    <div class="row"><div class="grow" style="font-size:16px;line-height:23px"><b style="font-weight:800">${parts ? markRoot(word.w, word.root.split(' · ')[0]) : esc(word.w)}</b> · ${esc(word.m)}</div>${hear(word.w, false, 'Hear ' + word.w)}</div>
    ${hook ? '' : `<div class="row"><div class="grow muted" style="font-size:14px;line-height:20px">“${esc(word.ex)}”</div>${hear(word.w, true, 'Hear the example')}</div>
    ${parts ? `<div class="root">${chip ? `<div class="lbl">Root · ${esc(chip)}</div>` : ''}<div style="line-height:19px">${esc(word.parts)}</div></div>` : group ? `<div class="root"><div class="lbl">Root · ${esc(group.name)}</div>${noteAdds(group) ? `<div>${esc(group.note)}</div>` : ''}</div>` : ''}`}`;
  return `<div class="sheet" role="dialog" aria-label="${esc(title)}">
    <div class="res ${ok ? 'ok' : 'no'}">${yay ? `<span class="yay y${cheer ?? vary('yay', 4)}">${ic('check')}</span>` : ic(ok ? 'check' : 'x')}${esc(title)}</div>${hook ? `<div class="root hook" style="background:#FFF1B8"><div class="lbl">Memory hook</div><div style="font-size:16px;line-height:22px;font-weight:700">${esc(hook)}</div></div>` : ''}${note}${body}
  </div><div class="pin"><button class="btn big blue" data-act="${act}">Continue</button></div>`;
}
