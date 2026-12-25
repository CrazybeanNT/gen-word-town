// Made-up words for the second island's 100 families (ids and names from art/towndata.js): stubFar() gives { words, groups }
// shaped like data/words-b.json and data/groups-b.json. Every text says [stub].
const fs = require('fs'), path = require('path');
module.exports = function stubFar(root = path.join(__dirname, '..')) {
  const { AREA_GROUPS, GROUP_NAME } = new Function(fs.readFileSync(path.join(root, 'art', 'towndata.js'), 'utf8') + '; return { AREA_GROUPS, GROUP_NAME };')();
  const ids = AREA_GROUPS.slice(20).flat(), word = (g, i) => ids[g] + '-stub-' + (i + 1), ref = (g, i) => ({ w: word(g, i), m: '[stub] meaning of ' + word(g, i) });
  const words = [], groups = ids.map(id => ({ id, name: GROUP_NAME[id], origin: 'stub', note: '[stub] family ' + id, pic: '[stub] picture for ' + id, words: [] }));
  ids.forEach((id, g) => {
    for (let i = 0; i < 10; i++) {
      const w = word(g, i), lvl = 1 + i % 4;
      // synonyms from its own family and an antonym from the next, so every kind of question can be built
      words.push({ w, group: id, lvl, pos: i % 2 ? 'noun' : 'adj', say: w, stub: true, m: '[stub] meaning of ' + w, ex: '[stub] An example sentence using ' + w + '.',
        gap: '[stub] The missing word here is ___ (' + w + ').', syn: [1, 2, 3].map(d => ref(g, (i + d) % 10)), ant: [ref((g + 1) % ids.length, i)], near: [] });
      groups[g].words.push({ w, lvl });
    }
  });
  const fakes = Array.from({ length: 300 }, (x, i) => 'stubfake' + String.fromCharCode(97 + i % 26) + String.fromCharCode(97 + Math.floor(i / 26)));
  return { words: { stub: true, words, fakes }, groups: { groups } };
};
