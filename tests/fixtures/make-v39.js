// Run only on a v39 checkout (commit 2ef1bc7): node tests/fixtures/make-v39.js
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { pathToFileURL } = require('url');
const root = path.join(__dirname, '..', '..'), V = JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8')).v;
if (V !== 39) throw new Error('this checkout is v' + V + ', not v39');
const R = f => import(pathToFileURL(path.join(root, 'js', f)).href + '?v=' + V);
const read = f => JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8'));
const sha = x => crypto.createHash('sha1').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex');
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
(async () => {
  const { index } = await R('data.js'), store = await R('store.js'), S = await R('session.js'), Vl = await R('village.js'), P = await R('placement.js'), K = await R('streak.js');
  const Bs = await R('boss.js'), E = await R('epic.js'), Art = await R('art.js'), Mp = await R('map.js'), Hm = await R('screens/home.js');
  const data = index(read('words.json'), read('groups.json')), T = 20000, rnd = seeded(39), st = store.blank();
  st.created = T; st.toured = 1; st.persist = true;
  P.applyResult(st, data, { level: 2, guessing: false, known: data.words.filter(w => w.lvl < 2).map(w => w.w) }, T);
  const play = (run, day, acc) => {
    while (run.i < run.items.length) { S.answerItem(run, st, rnd() < acc); run.i++; }
    const r = S.finish(run, st, data, day); E.settle(run, st, data, day); return r;
  };
  const plain = () => { const c = JSON.parse(JSON.stringify(st)); for (const w in c.words) delete c.words[w].gold; return c; }; // v39 drew mended buildings with gold; the scene is kept as it draws without
  const meta = day => ({ day, cur: Vl.curArea(st), choices: Vl.choices(st), plan: S.plan(st, data, day, seeded(7)).items, counts: Hm.counts(st, data),
    where: /Word Town<\/span>\s*<span[^>]*>([^<]*)</.exec(Hm.render({ state: st, data, today: day }))[1], scene: sha(Mp.scene(plain(), data, day).v) });
  const snap = day => ({ save: JSON.stringify(st), meta: meta(day) });
  const saves = {};
  let day = T, after = 0;
  for (; day < T + 3000 && !saves.all; day++) {
    if ((day - T) % 37 === 36) continue; // a missed day now and then: freezes get used
    K.applyFreezes(st, day);
    for (let k = 0; k < 3; k++) {
      const run = S.startRun(st, data, day, rnd); run.ready = E.readyAreas(st, data, day);
      play(run, day, 0.93);
      const c = Vl.choices(st); if (c.length) Vl.chooseArea(st, c[Math.floor(rnd() * c.length)]);
    }
    if (Bs.bossOpen(st, day) && Bs.bossWords(st, data, day).length) play(Bs.startBoss(st, data, day, rnd), day, 0.9);
    const broken = data.groups.find(g => S.repairWords(st, data, g.id).length > 1);
    if (broken && day % 3 === 0) play(S.startRepair(st, data, broken.id, day, rnd), day, 0.9);
    for (const a of E.readyAreas(st, data, day)) if (E.isRound(a) && day % 2) play(E.startEpic(st, data, a, day, rnd), day, 0.97);
    if (!saves.mid && st.areasDone === 7 && Vl.choices(st).length === 0 && day % 5 === 0) saves.mid = snap(day + 1);
    if (st.areasDone === 20 && ++after > 20) saves.all = snap(day + 1); // three weeks on, so the last epics are tried too
  }
  if (!saves.mid || !saves.all) throw new Error('the play-through never got there: ' + Object.keys(saves) + ', ' + st.areasDone + ' areas');
  // hamlet() as tests call it; the saves' meta holds it as the map calls it
  const draw = {};
  const open = [0, 3, 1, 4, 2, 7, 13, 6, 5, 9, 8, 12, 10, 11, 14, 15, 16, 17, 18, 19];
  [['fresh', {}], ['cur', { done: 0, cur: [20, 12, 7, 3, 1], groups: data.areas }], ['done5', { done: 5, open, cur: [20, 15, 10, 5, 0], groups: data.areas, alive: true }],
    ['done20', { done: 20, groups: data.areas }], ['worn', { done: 12, open, groups: data.areas, worn: { '0-0': 1, '3-2': 3, '4-4': 5 }, epics: { 0: 'lit', 3: 'dark' }, alive: true }]]
    .forEach(([k, s]) => { draw[k] = sha(Art.hamlet(s)); });
  const out = { made: 'v39 (2ef1bc7)', T, cells: Art.CELLS, areas: Art.AREAS.map(A => [A.name, A.sec, A.land, A.meaning, A.hint, A.secret]), groups: Art.AREA_GROUPS, draw, saves };
  fs.writeFileSync(path.join(__dirname, 'v39.json'), JSON.stringify(out));
  console.log('v39.json', Object.keys(saves).map(k => k + ': day ' + (saves[k].meta.day - T) + ', ' + saves[k].save.length + ' bytes, ' + saves[k].meta.where), draw);
})();
