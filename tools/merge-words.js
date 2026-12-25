// Merges the word files into the two files the app loads, one per island:
//   data/words-1.json ... words-5.json  -> data/words.json    (families: data/groups.json)
//   data/words-6.json ... words-10.json -> data/words-b.json  (families: data/groups-b.json), fetched only once the first island is complete
// The word files decide which words are in each group; the groups file supplies id, name, origin, note and pic,
// and its word lists are rewritten from the merge so the two agree.
//   node tools/merge-words.js          strict: fails unless every group has exactly 10 words, no headword twice across both islands, no unknown group.
//                                      While none of the second island's files exist it is left out, with a note.
//   node tools/merge-words.js --stub   development only: tops groups up to 10 with clearly marked stubs from the groups file and leaves that file alone;
//                                      with none of the second island's files, writes a made-up island (tools/stub-far.js). Never commit stub output.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'data'), stubMode = process.argv.includes('--stub'), PER_GROUP = 10, FAKES = 300;
const HALVES = [{ from: 1, out: 'words.json', groups: 'groups.json' }, { from: 6, out: 'words-b.json', groups: 'groups-b.json' }];
const errors = [], warnings = [], seen = new Set(), writes = [], notes = [];
// a deterministic random source so stub output doesn't churn between runs
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const half of HALVES) {
  const groupsFile = path.join(dir, half.groups), names = [0, 1, 2, 3, 4].map(i => 'words-' + (half.from + i) + '.json'), have = names.filter(n => fs.existsSync(path.join(dir, n)));
  if (half.from > 1 && !have.length && !fs.existsSync(groupsFile)) {
    if (!stubMode) { notes.push('no second island yet: ' + names[0] + ' ... and ' + half.groups + ' are missing, ' + half.out + ' not written'); continue; }
    const far = require('./stub-far.js')();
    writes.push([path.join(dir, half.out), JSON.stringify(far.words)], [groupsFile, JSON.stringify(far.groups, null, 1) + '\n']);
    far.words.words.forEach(w => seen.add(w.w));
    notes.push('data/' + half.out + ': ' + far.words.words.length + ' made-up words (stub island)');
    continue;
  }
  if (!fs.existsSync(groupsFile)) { errors.push('missing ' + half.groups); continue; }
  const groupsJson = JSON.parse(fs.readFileSync(groupsFile, 'utf8')), groups = groupsJson.groups;
  let words = [], fakes = [], files = 0;
  for (const n of names) {
    const f = path.join(dir, n);
    if (!fs.existsSync(f)) { (stubMode ? warnings : errors).push('missing ' + n); continue; }
    try { const d = JSON.parse(fs.readFileSync(f, 'utf8')); words.push(...(d.words || [])); fakes.push(...(d.fakes || [])); files++; }
    catch (e) { errors.push(n + ': ' + e.message); }
  }
  const groupIds = new Set(groups.map(g => g.id));
  for (const w of words) {
    if (seen.has(w.w)) errors.push('headword twice: ' + w.w);
    seen.add(w.w);
    if (!groupIds.has(w.group)) errors.push(w.w + ': no group with id ' + w.group + ' in ' + half.groups);
  }
  let stubbed = 0;
  if (stubMode) {
    for (const g of groups) {
      const mine = words.filter(w => w.group === g.id);
      if (mine.length > PER_GROUP) { const extra = new Set(mine.slice(PER_GROUP)); words = words.filter(w => !extra.has(w)); }
      for (const x of g.words || []) {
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
    while (words.length && fakes.length < FAKES) {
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
  if (new Set(fakes).size !== fakes.length) warnings.push(half.out + ': duplicate fakes');
  if (fakes.length !== FAKES) warnings.push(half.out + ': ' + fakes.length + ' fakes, expected ' + FAKES);
  half.fakes = fakes;
  const gi = {}; groups.forEach((g, i) => { gi[g.id] = i; });
  words = words.map((w, i) => [w, i]).sort((a, b) => gi[a[0].group] - gi[b[0].group] || a[1] - b[1]).map(x => x[0]);
  writes.push([path.join(dir, half.out), JSON.stringify(stubbed ? { stub: true, words, fakes } : { words, fakes })]);
  if (!stubMode) {
    groups.forEach(g => { g.words = words.filter(w => w.group === g.id).map(w => ({ w: w.w, lvl: w.lvl })); });
    writes.push([groupsFile, JSON.stringify(groupsJson, null, 1) + '\n']);
  }
  notes.push('data/' + half.out + ': ' + words.length + ' words (' + stubbed + ' stubbed) from ' + files + ' files, ' + fakes.length + ' fakes' + (stubMode ? '' : '; ' + half.groups + ' word lists updated'));
}
HALVES.forEach(h => (h.fakes || []).filter(f => seen.has(f)).forEach(f => warnings.push('fake is a real word: ' + f)));
const show = (label, a) => a.length && console.error(label + ':\n  ' + a.slice(0, 40).join('\n  ') + (a.length > 40 ? '\n  ... ' + (a.length - 40) + ' more' : ''));
show('warnings', warnings);
if (errors.length) { show('errors', errors); process.exit(1); }
writes.forEach(([f, s]) => fs.writeFileSync(f, s));
notes.forEach(n => console.log(n));
