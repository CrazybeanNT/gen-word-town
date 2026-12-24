// Checks data/words.json and audio/ before a release: node tools/check-words.js (exits 1 on any problem)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'words.json'), 'utf8'));
const groups = JSON.parse(fs.readFileSync(path.join(root, 'data', 'groups.json'), 'utf8')).groups;
const errs = [], seen = new Set(), per = {};
const str = ['w', 'group', 'pos', 'say', 'm', 'ex', 'gap'], list = ['syn', 'ant', 'near'];
for (const w of data.words) {
  for (const k of str) if (typeof w[k] !== 'string' || !w[k].trim()) errs.push(w.w + ': missing ' + k);
  for (const k of list) if (!Array.isArray(w[k]) || w[k].some(x => !x || !x.w || !x.m)) errs.push(w.w + ': bad ' + k);
  if (!(w.lvl >= 1 && w.lvl <= 4)) errs.push(w.w + ': lvl ' + w.lvl);
  if (typeof w.gap === 'string' && w.gap.split('___').length !== 2) errs.push(w.w + ': gap needs one ___');
  if (w.gaps !== undefined && (!Array.isArray(w.gaps) || w.gaps.some(g => typeof g !== 'string' || g.split('___').length !== 2))) errs.push(w.w + ': each of gaps needs one ___');
  if (w.hook !== undefined && (typeof w.hook !== 'string' || !w.hook.trim())) errs.push(w.w + ': empty hook');
  // a Root question needs all three: root "form · gloss" (form as spelt in the word), clue, parts; a word with none is left out of Root
  const rq = ['root', 'clue', 'parts'].filter(k => w[k] !== undefined);
  if (rq.length && (rq.length < 3 || rq.some(k => typeof w[k] !== 'string' || !w[k].trim()))) errs.push(w.w + ': root, clue and parts go together');
  else if (rq.length && (w.root.split(' · ').length !== 2 || ![...w.w].map(c => c.normalize('NFD')[0]).join('').toLowerCase().includes(w.root.split(' · ')[0]))) errs.push(w.w + ': root form not in the word');
  if (seen.has(w.w)) errs.push('duplicate headword ' + w.w);
  seen.add(w.w); per[w.group] = (per[w.group] || 0) + 1;
  for (const f of ['.mp3', '.ex.mp3']) {
    const p = path.join(root, 'audio', w.w + f);
    if (!fs.existsSync(p) || !fs.statSync(p).size) errs.push('no audio ' + w.w + f);
  }
}
for (const g of groups) if (per[g.id] !== 10) errs.push(g.id + ' has ' + (per[g.id] || 0) + ' words');
for (const f of data.fakes) if (seen.has(f)) errs.push('fake is a word: ' + f);
if (errs.length) { console.error(errs.slice(0, 50).join('\n') + (errs.length > 50 ? '\n... ' + (errs.length - 50) + ' more' : '')); process.exit(1); }
console.log('ok: ' + data.words.length + ' words, ' + groups.length + ' families of 10, ' + data.fakes.length + ' fakes, all audio present');
