// Merges data/words-1.json ... words-5.json into data/words.json.
// The word files decide which words are in each group; groups.json supplies id, name, origin and note,
// and its word lists are rewritten from the merge so the two files agree.
//   node tools/merge-words.js          strict: fails unless every group has exactly 10 words, no headword twice, no unknown group
//   node tools/merge-words.js --stub   development only: tops groups up to 10 with clearly marked stubs from groups.json; leaves groups.json alone
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'data'), stubMode = process.argv.includes('--stub'), PER_GROUP = 10;
const groupsFile = path.join(dir, 'groups.json');
const groupsJson = JSON.parse(fs.readFileSync(groupsFile, 'utf8')), groups = groupsJson.groups;
const errors = [], warnings = [];
let words = [], fakes = [], files = 0;
for (let i = 1; i <= 5; i++) {
  const f = path.join(dir, 'words-' + i + '.json');
  if (!fs.existsSync(f)) { (stubMode ? warnings : errors).push('missing ' + path.basename(f)); continue; }
  try { const d = JSON.parse(fs.readFileSync(f, 'utf8')); words.push(...(d.words || [])); fakes.push(...(d.fakes || [])); files++; }
  catch (e) { errors.push(path.basename(f) + ': ' + e.message); }
}
const groupIds = new Set(groups.map(g => g.id)), seen = new Set();
for (const w of words) {
  if (seen.has(w.w)) errors.push('headword twice: ' + w.w);
  seen.add(w.w);
  if (!groupIds.has(w.group)) errors.push(w.w + ': no group with id ' + w.group);
}
// a deterministic random source so stub output doesn't churn between runs
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let stubbed = 0;
if (stubMode) {
  for (const g of groups) {
    const mine = words.filter(w => w.group === g.id);
    if (mine.length > PER_GROUP) { const extra = new Set(mine.slice(PER_GROUP)); words = words.filter(w => !extra.has(w)); }
    for (const x of g.words) {
      if (words.filter(w => w.group === g.id).length >= PER_GROUP) break;
      if (seen.has(x.w)) continue;
      const sibs = g.words.filter(y => y.w !== x.w).slice(0, 3);
      words.push({ w: x.w, group: g.id, lvl: x.lvl, pos: 'adj', say: x.w, stub: true,
        m: '[stub] meaning of ' + x.w, ex: '[stub] An example sentence using ' + x.w + '.',
        gap: '[stub] The missing word here is ___ (' + x.w + ').',
        syn: sibs.map(y => ({ w: y.w, m: '[stub] sibling in ' + g.id })), ant: [], near: [] });
      seen.add(x.w); stubbed++;
    }
  }
  while (fakes.length < 300) {
    const a = words[Math.floor(rnd() * words.length)].w, b = words[Math.floor(rnd() * words.length)].w;
    const f = a.slice(0, Math.ceil(a.length / 2)) + b.slice(Math.floor(b.length / 2));
    if (!seen.has(f) && !fakes.includes(f) && /^[a-z]+$/.test(f)) fakes.push(f);
  }
}
const perGroup = {};
words.forEach(w => { perGroup[w.group] = (perGroup[w.group] || 0) + 1; });
groups.forEach(g => { if (perGroup[g.id] !== PER_GROUP) errors.push('group ' + g.id + ' has ' + (perGroup[g.id] || 0) + ' words, needs ' + PER_GROUP); });
// shape problems the app copes with badly: reported, not fatal
for (const w of words) {
  for (const k of ['pos', 'say', 'm', 'ex', 'gap']) if (typeof w[k] !== 'string' || !w[k]) warnings.push(w.w + ': missing ' + k);
  if (!(w.lvl >= 1 && w.lvl <= 5)) warnings.push(w.w + ': lvl should be 1-5');
  if (typeof w.gap === 'string' && w.gap.split('___').length !== 2) warnings.push(w.w + ': gap needs exactly one ___');
  if (w.gaps !== undefined && (!Array.isArray(w.gaps) || w.gaps.some(g => typeof g !== 'string' || g.split('___').length !== 2))) warnings.push(w.w + ': each of gaps needs one ___');
  if (w.hook !== undefined && (typeof w.hook !== 'string' || !w.hook.trim())) warnings.push(w.w + ': empty hook');
  // a Root question needs all three: root "form · gloss" (form as spelt in the word), clue, parts; a word with none is left out of Root
  const rq = ['root', 'clue', 'parts'].filter(k => w[k] !== undefined);
  if (rq.length && (rq.length < 3 || rq.some(k => typeof w[k] !== 'string' || !w[k].trim()))) warnings.push(w.w + ': root, clue and parts go together');
  else if (rq.length && (w.root.split(' · ').length !== 2 || ![...w.w].map(c => c.normalize('NFD')[0]).join('').toLowerCase().includes(w.root.split(' · ')[0]))) warnings.push(w.w + ': root form not in the word');
  for (const k of ['syn', 'ant', 'near']) if (!Array.isArray(w[k]) || w[k].some(x => !x || !x.w || !x.m)) warnings.push(w.w + ': bad ' + k);
}
if (new Set(fakes).size !== fakes.length) warnings.push('duplicate fakes');
if (fakes.length !== 300) warnings.push(fakes.length + ' fakes, expected 300');
fakes.filter(f => seen.has(f)).forEach(f => warnings.push('fake is a real word: ' + f));
const show = (label, a) => a.length && console.error(label + ':\n  ' + a.slice(0, 40).join('\n  ') + (a.length > 40 ? '\n  ... ' + (a.length - 40) + ' more' : ''));
show('warnings', warnings);
if (errors.length) { show('errors', errors); process.exit(1); }
const gi = {}; groups.forEach((g, i) => { gi[g.id] = i; });
words = words.map((w, i) => [w, i]).sort((a, b) => gi[a[0].group] - gi[b[0].group] || a[1] - b[1]).map(x => x[0]);
fs.writeFileSync(path.join(dir, 'words.json'), JSON.stringify(stubbed ? { stub: true, words, fakes } : { words, fakes }));
if (!stubMode) {
  groups.forEach(g => { g.words = words.filter(w => w.group === g.id).map(w => ({ w: w.w, lvl: w.lvl })); });
  fs.writeFileSync(groupsFile, JSON.stringify(groupsJson, null, 1) + '\n');
}
console.log('data/words.json: ' + words.length + ' words (' + stubbed + ' stubbed) from ' + files + ' files, ' + fakes.length + ' fakes' + (stubMode ? '' : '; groups.json word lists updated'));
