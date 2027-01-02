const assert = require('assert'), fs = require('fs'), path = require('path');
const { pathToFileURL } = require('url');
// same ?v= as the app's own imports, or a module would load twice and its state split
const V = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'version.json'), 'utf8')).v;
const R = f => import(pathToFileURL(path.join(__dirname, '..', 'js', f)).href + '?v=' + V);
let passed = 0;
const pass = name => { passed++; console.log('ok   ' + name); };
const fail = (name, e) => { console.log('FAIL ' + name + '\n  ' + String(e.stack || e).split('\n').slice(0, 8).join('\n  ')); process.exitCode = 1; };
function test(name, fn) { try { const r = fn(); if (r instanceof Promise) return r.then(() => pass(name), e => fail(name, e)); pass(name); } catch (e) { fail(name, e); } } // await a test whose body is async

(async () => {
  const { C, APP_VERSION } = await R('constants.js');
  const U = await R('update.js'), B = await R('screens/bank.js'), Tn = await R('screens/town.js'), Rw = await R('screens/reward.js'), Pl = await R('screens/play.js'), Col = await R('screens/collection.js'), St = await R('screens/stats.js'), { PEEK } = await R('peek.js');
  const { index } = await R('data.js'), { esc, markRoot, sheet, noteAdds } = await R('ui.js');
  const store = await R('store.js');
  const sch = await R('scheduler.js');
  const S = await R('session.js');
  const V = await R('village.js');
  const X = await R('xp.js');
  const P = await R('placement.js');
  const K = await R('streak.js');
  const Bs = await R('boss.js'), D = await R('days.js');
  const Art = await R('art.js'), Mp = await R('map.js');
  const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
  const data = index(read('words.json'), read('groups.json')), data0 = data;
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const T = 20000;
  const masterAll = (st, ws, day = T) => ws.forEach(w => { st.words[w.w] = { seen: 1, s: 3, gp: 1, f: { D: 5, S: 30, I: 30 }, last: day, due: day + 30, n: 3, ok: 3 }; });
  const openAll = st => { st.open = data.areas.map((x, a) => a); return st; }; // sessions, the boss and trouble words only use areas whose fog has lifted
  const areaWords = a => data.areas[a].flatMap(g => data.byGroup[g]);

  test('data: 1000 words, 100 groups, 20 areas of 5', () => {
    assert.strictEqual(data.words.length, 1000);
    assert.strictEqual(data.groups.length, 100);
    assert.strictEqual(data.areas.length, 20);
    assert.ok(data.areas.every(a => a.length === 5));
    assert.strictEqual(new Set(data.areas.flat()).size, 100);
    assert.ok(data.areas.flat().every(g => data.groupById[g]));
  });

  test('scheduler: mastery needs a passed gap and stability >= 7 days', () => {
    const r = {};
    assert.strictEqual(sch.typeFor(r, data.words[0]), 'intro');
    sch.grade(r, true, 'quickfire', T);
    assert.strictEqual(sch.status(r), 'learning');
    r.f.S = 50; // stable, but no gap passed yet
    assert.strictEqual(sch.isMastered(r), false);
    sch.grade(r, true, 'pick', T + 10);
    assert.strictEqual(sch.isMastered(r), false);
    sch.grade(r, true, 'gap', T + 40);
    assert.ok(r.f.S >= C.MASTER_STABILITY);
    assert.strictEqual(sch.status(r), 'mastered');
    assert.strictEqual(r.md, T + 40);
  });
  test('scheduler: gap passed but stability < 7 is still learning', () => {
    const r = {};
    sch.grade(r, true, 'gap', T);
    assert.ok(r.f.S < C.MASTER_STABILITY);
    assert.strictEqual(sch.status(r), 'learning');
  });
  test('scheduler: relapse sends a mastered word back to learning, re-mastery clears it', () => {
    const r = { seen: 1, s: 3, gp: 1, f: { D: 5, S: 30, I: 30 }, last: T, due: T + 30 };
    assert.strictEqual(sch.status(r), 'mastered');
    sch.grade(r, false, 'gap', T + 30);
    assert.strictEqual(sch.status(r), 'learning');
    assert.strictEqual(r.rl, 1);
    for (let i = 0; i < 8 && !sch.isMastered(r); i++) sch.grade(r, true, 'gap', r.due);
    assert.strictEqual(sch.status(r), 'mastered');
    assert.strictEqual(r.rl, 0);
  });
  test('scheduler: placement "known" word is mastered once its check passes, learning if it fails', () => {
    const a = { k: 1, due: T }, b = { k: 1, due: T };
    assert.strictEqual(sch.status(a), 'known');
    assert.strictEqual(sch.typeFor(a, data.words[0]), 'gap');
    sch.grade(a, true, 'gap', T); sch.grade(b, false, 'gap', T);
    assert.strictEqual(sch.status(a), 'mastered');
    assert.strictEqual(sch.status(b), 'learning');
  });

  const withDue = st => data.words.slice(500, 515).forEach(w => { st.words[w.w] = { seen: 1, s: 1, f: { D: 5, S: 3, I: 3 }, last: T - 5, due: T - 1 }; });
  test('session: mix is ~60% due, ~25% new, ~15% checks', () => {
    const st = openAll(store.blank());
    withDue(st); masterAll(st, data.words.slice(600, 640), T - 3);
    const p = S.plan(st, data, T, seeded(3));
    const kind = it => it.type === 'realfake' ? 'rf' : it.type === 'intro' ? 'new' : sch.status(st.words[it.w]) === 'mastered' ? 'check' : 'due';
    const count = k => p.items.filter(it => kind(it) === k).length;
    assert.deepStrictEqual([count('due'), count('new'), count('check'), count('rf')], [9, 4, 2, 1]);
  });
  test('session: fewer new words after a session under 70%', () => {
    const st = openAll(store.blank()); st.lastAcc = 0.5; withDue(st);
    assert.strictEqual(S.plan(st, data, T, seeded(4)).items.filter(i => i.type === 'intro').length, C.NEW_WHEN_LOW);
    const empty = store.blank(); empty.lastAcc = 0.5; // nothing due: the low-accuracy cap still holds
    assert.strictEqual(S.plan(empty, data, T, seeded(4)).items.filter(i => i.type === 'intro').length, C.NEW_WHEN_LOW);
  });
  test('session: new words come from the area being built first', () => {
    const st = store.blank();
    masterAll(st, areaWords(0));
    V.updateAreas(st, data, T);
    assert.strictEqual(st.areasDone, 1); V.chooseArea(st, 1);
    const area1 = new Set(areaWords(1).map(w => w.w));
    const fresh = S.plan(st, data, T, seeded(5)).items.filter(i => i.type === 'intro');
    assert.ok(fresh.length > 0 && fresh.every(i => area1.has(i.w)));
  });
  test('session: an empty review queue tops up to NEW_MAX new words and runs shorter', () => {
    const items = S.plan(store.blank(), data, T, seeded(6)).items;
    assert.strictEqual(items.filter(i => i.type === 'intro').length, C.NEW_MAX);
    assert.strictEqual(items.filter(i => i.type !== 'realfake').length, C.NEW_MAX);
    assert.ok(items.length < C.SESSION_LEN);
  });
  test('session: no more than NEW_PER_DAY new words a day; past it, sessions are reviews only', () => {
    const st = store.blank();
    let intros = 0;
    for (let k = 0; k < 10; k++) {
      const run = S.startRun(st, data, T, seeded(20 + k));
      while (run.i < run.items.length) { if (run.items[run.i].type === 'intro') intros++; S.answerItem(run, st, true); run.i++; }
      S.finish(run, st, data, T);
    }
    assert.strictEqual(intros, C.NEW_PER_DAY);
    const p = S.plan(st, data, T, seeded(40));
    assert.ok(p.capped && p.items.length > 0 && !p.items.some(i => i.type === 'intro'));
    assert.ok(S.plan(st, data, T + 1, seeded(41)).items.some(i => i.type === 'intro'));
    const want = []; // Learn 5 more: 5 at a time, 10 a day, never with reviews due; a bad session does not hide it
    for (let k = 0; k < 4; k++) {
      const n = S.moreNew(st, data, T); want.push(n);
      const run = S.startRun(st, data, T, seeded(50 + k), S.plan(st, data, T, seeded(50 + k), C.NEW_EXTRA.step).items);
      assert.strictEqual(run.items.filter(i => i.type === 'intro').length, n);
      while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; }
      S.finish(run, st, data, T);
    }
    assert.deepStrictEqual([want, st.days[T].fresh], [[5, 5, 0, 0], C.NEW_PER_DAY + C.NEW_EXTRA.max]);
    st.days[T].fresh = 28; assert.strictEqual(S.moreNew(st, data, T), 2);
    st.days[T].fresh = 20; assert.strictEqual(S.moreNew(st, data, T), 5);
    st.lastAcc = 0.5; assert.strictEqual(S.moreNew(st, data, T), 5); st.lastAcc = 1;
    Object.values(st.words)[0].due = T; assert.strictEqual(S.moreNew(st, data, T), 0);
    assert.strictEqual(S.moreNew(store.blank(), data, T), 0);
  });
  test('session: a missed word comes back later in the same session, once', () => {
    const st = store.blank(), run = S.startRun(st, data, T, seeded(6));
    const first = run.items[0].w, len = run.items.length;
    S.answerItem(run, st, false); run.i++;
    assert.strictEqual(run.items.length, len + 1);
    const again = run.items.findIndex((it, i) => i > 0 && it.w === first && it.retry);
    assert.ok(again > 1);
    run.i = again; S.answerItem(run, st, false);
    assert.strictEqual(run.items.length, len + 1);
  });
  test('session: questions are well formed', () => {
    const rnd = seeded(8);
    for (const w of data.words.filter(x => x.syn.length >= 2).slice(0, 50)) {
      const pick = S.buildQuestion({ w: w.w, type: 'pick' }, data, rnd);
      const ok = pick.tiles.filter(t => t.ok).length;
      assert.strictEqual(pick.tiles.length, 8);
      assert.ok(ok >= 2 && ok <= 4);
      assert.strictEqual(new Set(pick.tiles.map(t => t.w)).size, 8);
      const gap = S.buildQuestion({ w: w.w, type: 'gap' }, data, rnd);
      assert.strictEqual(gap.opts.length, 4);
      assert.strictEqual(gap.opts.filter(o => o.ok).length, 1);
    }
  });
  test('session: Fill the gap rotates through every sentence a word has', () => {
    const w = data.words[0], keep = w.gaps;
    w.gaps = ['First extra ___ here.', 'Second extra ___ here.'];
    try {
      const seen = new Set();
      for (let i = 0; i < 60; i++) { const q = S.buildQuestion({ w: w.w, type: 'gap' }, data); seen.add(q.before + '|' + q.after); }
      assert.strictEqual(seen.size, 3);
      assert.ok(seen.has('First extra | here.') && seen.has(w.gap.split('___').join('|')));
      w.gaps = ['She signed an ___ today.', 'A ___ came.'];
      const fronts = new Set(); for (let i = 0; i < 60; i++) fronts.add(S.buildQuestion({ w: w.w, type: 'gap' }, data).before);
      assert.ok(fronts.has('She signed a(n) ') && fronts.has('A(n) ')); // the article never hints at the answer
    } finally { if (keep === undefined) delete w.gaps; else w.gaps = keep; }
  });
  test('session: wrong answers never include synonyms of the target (noxious / nocuous)', () => {
    // fixture pair (the word lists may change): nocuous lists noxious as a synonym and both share "harmful"
    const fx = [
      { w: 'noxious', group: 'noc', lvl: 3, pos: 'adj', say: 'NOK-shus', m: 'harmful, poisonous', ex: 'Noxious fumes filled the room.', gap: 'The factory released ___ fumes.',
        syn: [{ w: 'toxic', m: 'poisonous' }, { w: 'poisonous', m: 'causing harm if taken in' }, { w: 'harmful', m: 'causing harm' }], ant: [{ w: 'harmless', m: 'causing no harm' }], near: [{ w: 'obnoxious', m: 'very unpleasant' }] },
      { w: 'nocuous', group: 'noc', lvl: 5, pos: 'adj', say: 'NOK-yoo-us', m: 'harmful', ex: 'A nocuous chemical.', gap: 'The spill left a ___ residue.',
        syn: [{ w: 'harmful', m: 'causing harm' }, { w: 'noxious', m: 'harmful, poisonous' }, { w: 'injurious', m: 'causing injury' }], ant: [{ w: 'harmless', m: 'causing no harm' }], near: [] }];
    const data = index({ words: data0.words.filter(x => x.w !== 'noxious' && x.w !== 'nocuous').concat(fx), fakes: data0.fakes }, read('groups.json'));
    const w = data.byW.noxious, rnd = seeded(10);
    const ban = S.banned(w, data);
    assert.ok(ban.has('nocuous') && ban.has('harmful') && ban.has('obnoxious') && ban.has('injurious'));
    assert.ok(S.banned(data.byW.nocuous, data).has('noxious'));
    for (let i = 0; i < 200; i++) for (const x of [w, data.byW.nocuous]) {
      const b = S.banned(x, data);
      assert.ok(S.buildQuestion({ w: x.w, type: 'gap' }, data, rnd).opts.every(o => o.ok || !b.has(o.w)));
      assert.ok(S.buildQuestion({ w: x.w, type: 'pick' }, data, rnd).tiles.every(t => t.ok || !b.has(t.w)));
      const q = S.buildQuestion({ w: x.w, type: 'quickfire' }, data, rnd);
      assert.ok(q.same || !b.has(q.b));
    }
  });
  test('session: a word with syn: [] never gets Pick, still masters through Fill the gap', () => {
    const base = data.words.find(x => x.syn.length >= 2);
    const w = Object.assign({}, base, { w: 'zeugmatest', syn: [], ant: [], near: [] });
    const d2 = Object.assign({}, data, { words: data.words.concat(w), byW: Object.assign({}, data.byW, { zeugmatest: w }) });
    const rnd = seeded(14), r = {};
    sch.grade(r, true, 'quickfire', T);
    for (let i = 0; i < 50; i++) assert.notStrictEqual(sch.typeFor(Object.assign({}, r, { s: 1 + i % 3 }), w, rnd), 'pick');
    for (let i = 0; i < 20; i++) {
      const q = S.buildQuestion({ w: w.w, type: 'quickfire' }, d2, rnd);
      assert.strictEqual(q.rel, 'def');
      assert.strictEqual(q.same, q.b === w.m);
    }
    assert.strictEqual(S.buildQuestion({ w: w.w, type: 'gap' }, d2, rnd).opts.length, 4);
    assert.ok(S.banned(w, d2).has(w.w));
    r.f.S = 30; sch.grade(r, true, 'gap', T + 30);
    assert.strictEqual(sch.status(r), 'mastered');
  });
  test('listen: only for practised words with audio, never on intro, and never passes Fill the gap', () => {
    const w = data.words[0], stub = Object.assign({}, w, { stub: true }), rnd = seeded(21), seen = new Set();
    const at = s => ({ seen: 1, s, f: { D: 5, S: 3, I: 3 }, last: T - 3, due: T });
    for (let i = 0; i < 300; i++) {
      const r = i % 2 ? at(i % 4) : { seen: 1, s: 3, gp: 1, f: { D: 5, S: 30, I: 30 }, last: T, due: T };
      seen.add(sch.typeFor(r, w, rnd));
      assert.notStrictEqual(sch.typeFor(r, stub, rnd), 'listen');
    }
    assert.ok(['listen', 'gap', 'pick', 'quickfire'].every(t => seen.has(t)), [...seen].join());
    assert.strictEqual(sch.typeFor({}, w, rnd), 'intro');
    for (const s of [0, 1, 2]) assert.notStrictEqual(sch.typeFor(at(s), w, rnd), 'listen'); // early stages keep their own type
    const r = at(2), q = S.buildQuestion({ w: w.w, type: 'listen' }, data, rnd);
    assert.strictEqual(q.opts.length, 4);
    assert.deepStrictEqual(q.opts.filter(o => o.ok).map(o => o.m), [w.m]);
    sch.grade(r, true, 'listen', T); r.f.S = 30; sch.grade(r, true, 'listen', T + 30);
    assert.ok(!r.gp && !sch.isMastered(r));
  });
  test('root: only for stage-3 reviews and mastered checks, never passes Fill the gap, wrong options prefer seen words from other groups', () => {
    const w = data.words.find(x => x.clue), rnd = seeded(8), seen = new Set();
    const at = s => ({ seen: 1, s, f: { D: 5, S: 3, I: 3 }, last: T - 3, due: T });
    for (let i = 0; i < 200; i++) seen.add(sch.typeFor(i % 2 ? at(3) : { seen: 1, s: 3, gp: 1, f: { D: 5, S: 30, I: 30 }, last: T, due: T }, w, rnd));
    assert.ok(seen.has('root') && seen.has('gap'));
    for (let i = 0; i < 100; i++) for (const r of [{}, { k: 1, due: T }, at(0), at(1), at(2)]) assert.notStrictEqual(sch.typeFor(r, w, rnd), 'root');
    const st = store.blank(), other = data.words.filter(o => o.group !== w.group).slice(0, 3);
    other.forEach(o => { st.words[o.w] = { seen: 1 }; });
    const q = S.buildQuestion({ w: w.w, type: 'root' }, data, rnd, st.words);
    assert.deepStrictEqual([q.root, q.meaning], w.root.split(' · '));
    assert.deepStrictEqual(q.opts.filter(o => o.ok).map(o => o.w), [w.w]);
    assert.deepStrictEqual(q.opts.filter(o => !o.ok).map(o => o.w).sort(), other.map(o => o.w).sort());
    assert.strictEqual(S.buildQuestion({ w: w.w, type: 'root' }, data, rnd).opts.filter(o => data.byW[o.w].group === w.group).length, 1);
    const r = at(2); sch.grade(r, true, 'root', T); r.f.S = 30; sch.grade(r, true, 'root', T + 30);
    assert.ok(!r.gp && !sch.isMastered(r));
  });
  test('root: at most one Root question per word family in a round, the others get another type they are ready for', () => {
    const g = data.groups.find(x => (data.byGroup[x.id] || []).length >= 4).id, ws = data.byGroup[g], always = () => 0.95; // 0.95 picks Root whenever a word can have it
    const roots = items => items.filter(it => it.type === 'root' && data.byW[it.w].group === g).length;
    const st = openAll(store.blank()); masterAll(st, ws); ws.forEach(w => { st.words[w.w].due = T; });
    const run = S.startRun(st, data, T, always), mine = run.items.filter(it => it.type !== 'realfake' && data.byW[it.w].group === g);
    assert.strictEqual(mine.length, ws.length);
    assert.strictEqual(roots(mine), 1);
    assert.ok(mine.every(it => ['root', 'gap', 'pick', 'listen'].includes(it.type)), mine.map(it => it.type).join());
    const br = store.blank(); ws.forEach(w => { br.words[w.w] = { seen: 1, s: 3, rl: 1, md: T - 9, f: { D: 5, S: 3, I: 3 }, last: T - 1, due: T, n: 5, ok: 4 }; });
    assert.strictEqual(roots(S.startRepair(br, data, g, T, always).items), 1);
  });
  test('root: a missed Root question comes back as Fill the gap', () => {
    const w = data.words[0], st = store.blank(); masterAll(st, [w]);
    const run = S.startRun(st, data, T, seeded(3), [{ w: w.w, type: 'root' }]);
    S.answerItem(run, st, false);
    assert.deepStrictEqual(run.items.map(it => [it.type, !!it.retry]), [['root', false], ['gap', true]]);
  });
  const rootCard = (w, ok, q) => { // renders a Root question for w, before and after answering
    const f0 = globalThis.fetch; globalThis.fetch = () => new Promise(() => {});
    try {
      const st = store.blank(), run = S.startRun(st, data, T, seeded(5), [Object.assign({ w, type: 'root' }, q ? { q } : {})]), ctx = { run, data, state: st };
      const before = Pl.render(ctx), it = run.items[0];
      Object.assign(it, { phase: 'done', ok, pick: ok ? w : it.q.opts.find(o => !o.ok).w });
      return { before, sheet: Pl.render(ctx).split('<div class="sheet"')[1], q: it.q };
    } finally { globalThis.fetch = f0; }
  };
  const chipBefore = fn => () => { const was = C.ROOT_CHIP; C.ROOT_CHIP = 'before'; try { fn(); } finally { C.ROOT_CHIP = was; } };
  test('root: with ROOT_CHIP before, the prompt shows only the root the word uses and its clue, and no option is highlighted', chipBefore(() => {
    const w = data.byW.egregious, { before, q } = rootCard(w.w, true);
    assert.deepStrictEqual([q.root, q.meaning, q.clue], ['greg', 'flock', 'Stands out from the flock, in a bad way']);
    assert.ok(before.includes('Which word fits this clue?') && before.includes('>greg<') && before.includes('>flock<') && before.includes(esc(w.clue)));
    assert.ok(!/pecus|cattle|grex/.test(before), 'the family\'s other root stays out');
    assert.ok(!before.includes('class="hi"'));
  }));
  test('root: with ROOT_CHIP before, the answer card highlights the root inside the word and shows the parts line instead of the family note', chipBefore(() => {
    const w = data.byW.egregious, g = data.groupById[w.group], { sheet } = rootCard(w.w, true);
    assert.ok(sheet.includes('e<span class="hi">greg</span>ious'), sheet);
    assert.ok(sheet.includes(esc(w.parts)) && sheet.includes(esc(w.ex)));
    assert.ok(!sheet.includes(esc(g.note)) && !sheet.includes('Root ·'));
    assert.ok(rootCard(w.w, false).sheet.includes('Memory hook'), 'a miss still shows the hook');
    assert.strictEqual(markRoot('Égalité', 'egal'), '<span class="hi">Égal</span>ité');
    assert.strictEqual(markRoot('abc', 'xyz'), 'abc');
    const st = store.blank(), run = S.startRun(st, data, T, seeded(5), [{ w: w.w, type: 'gap' }]), ctx = { run, data, state: st }; // other question types show the root and the parts line too
    Pl.render(ctx); Object.assign(run.items[0], { phase: 'done', ok: true, pick: w.w });
    const gap = Pl.render(ctx);
    assert.ok(gap.includes('Root · greg · flock') && gap.includes('class="hi"') && gap.includes(esc(w.parts)) && !gap.includes(esc(g.note)));
  }));
  test('answer card: a word without a parts line shows its family, and the note only when it adds something', () => {
    const card = w => sheet({ ok: true, title: 'Correct', word: w, group: data.groupById[w.group] }), plain = data.words.filter(w => !w.parts);
    const adds = plain.find(w => noteAdds(data.groupById[w.group])), repeats = plain.find(w => !noteAdds(data.groupById[w.group]));
    for (const w of [adds, repeats]) {
      const g = data.groupById[w.group], html = card(w);
      assert.ok(html.includes('Root · ' + esc(g.name)), w.w);
      assert.strictEqual(html.includes(`<div>${esc(g.note)}</div>`), w === adds, w.w);
    }
    assert.ok(!noteAdds(data.groupById.phone));
    data.words.forEach(w => assert.ok(!/undefined/.test(card(w)), w.w));
  });
  test('root: a word with no fair clue never gets a Root question; every clued word\'s data is complete', () => {
    const weak = data.words.filter(w => !w.clue), clued = data.words.filter(w => w.clue), rnd = seeded(4);
    assert.ok(weak.length && clued.length > weak.length, weak.length + ' weak');
    const ready = [{ seen: 1, s: 3, f: { D: 5, S: 3, I: 3 }, last: T - 3, due: T }, { seen: 1, s: 3, gp: 1, f: { D: 5, S: 30, I: 30 }, last: T, due: T }];
    for (const w of weak) for (let i = 0; i < 40; i++) assert.notStrictEqual(sch.typeFor(ready[i % 2], w, rnd), 'root', w.w);
    const st = store.blank(); masterAll(st, data.words); data.words.forEach(w => { st.words[w.w].due = T; });
    for (let i = 0; i < 20; i++) S.startRun(st, data, T, seeded(i + 1)).items.filter(it => it.type === 'root').forEach(it => assert.ok(data.byW[it.w].clue, it.w));
    for (const w of clued) {
      const [form, gloss] = w.root.split(' · ');
      assert.ok(gloss && w.parts.includes(' = ') && markRoot(w.w, form).includes('class="hi"'), w.w);
    }
  });
  test('root: with ROOT_CHIP after (the default), the question shows only the clue and the answer card carries the chip, highlight and parts', () => {
    const w = data.byW.egregious, was = C.ROOT_CHIP;
    assert.strictEqual(was, 'after');
    C.ROOT_CHIP = 'after';
    try {
      const { before, sheet } = rootCard(w.w, true);
      assert.ok(before.includes('Which word fits this clue?') && before.includes(esc(w.clue)));
      assert.ok(!before.includes('>greg<') && !before.includes('>flock<'), 'no chip before answering');
      assert.ok(sheet.includes('Root · greg · flock') && sheet.includes('e<span class="hi">greg</span>ious') && sheet.includes(esc(w.parts)));
      const old = rootCard(w.w, true, { root: 'grex · pecus', meaning: 'flock, cattle', opts: [{ w: w.w, m: w.m, ok: true }, { w: 'x', m: 'y', ok: false }] });
      assert.ok(old.before.includes('grex · pecus'), 'a question saved before clues still shows its root');
    } finally { C.ROOT_CHIP = was; }
  });
  test('root: no wrong option contains the root\'s letters', () => {
    const w = data.byW.egregious;
    for (let i = 0; i < 30; i++) S.buildQuestion({ w: w.w, type: 'root' }, data, seeded(i + 1)).opts.filter(o => !o.ok).forEach(o => assert.ok(!o.w.includes('greg'), o.w));
  });
  test('root: a v28 save with a Root question half-answered in the old format loads and plays', () => {
    const mem = { d: {}, getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
    const w = data.byW.egregious, old = { v: 2, created: T - 40, words: { [w.w]: { seen: 1, s: 3, gp: 1, f: { D: 5, S: 30, I: 30 }, last: T - 30, due: T, n: 4, ok: 4, md: T - 30 } }, xp: 500, days: {}, placement: { level: 1, known: 0, day: T - 40 }, areasDone: 0, open: [0], lastAcc: 0.9, freezes: 0, frozen: [], exported: T, persist: true, auto: true, quillBest: 0, seals: {}, boss: null, epics: {} };
    const oldQ = { root: 'grex · pecus', meaning: 'flock, cattle', opts: [{ w: w.w, m: w.m, ok: true }, ...data.words.filter(o => o.group !== w.group).slice(0, 3).map(o => ({ w: o.w, m: o.m, ok: false }))] };
    mem.setItem('wordtown', JSON.stringify(old));
    mem.setItem('wordtown.run', JSON.stringify({ items: [{ w: w.w, type: 'root', q: oldQ, phase: 'ask', sel: {} }, { w: w.w, type: 'root' }], i: 0, answers: [], combo: 0, pts: 0, graded: {}, retried: {}, st0: { [w.w]: 'mastered' }, before: {}, today: T, firstToday: true }));
    const st = store.load(mem), run = store.loadRun(mem);
    assert.strictEqual(st.xp, 500); assert.deepStrictEqual(st.words[w.w], old.words[w.w]);
    assert.ok(store.runFits(run, data));
    const f0 = globalThis.fetch; globalThis.fetch = () => new Promise(() => {});
    try {
      const ctx = { run, data, state: st, save() {}, render() {} };
      const h = Pl.render(ctx);
      assert.ok(h.includes('Which word comes from') && h.includes('grex · pecus'), 'the old question shows as it was asked');
      Pl.act.opt(ctx, { i: '0' });
      assert.ok(Pl.render(ctx).includes('Root ·'), 'and answers with the family note, as then');
      Pl.act.next(ctx);
      assert.ok(Pl.render(ctx).includes('Which word fits this clue?'), 'the next Root question is the new one');
    } finally { globalThis.fetch = f0; }
  });
  test('session: finishing awards XP and builds levels', () => {
    const st = store.blank(), run = S.startRun(st, data, T, seeded(9));
    const w = areaWords(0)[0];
    st.words[w.w] = { seen: 1, s: 3, gp: 1, f: { D: 5, S: 6, I: 6 }, last: T - 6, due: T };
    run.items = [{ w: w.w, type: 'gap' }];
    S.answerItem(run, st, true); run.i++;
    const res = S.finish(run, st, data, T);
    assert.ok(res.xp.total >= C.XP.correct);
    assert.deepStrictEqual(res.mastered, [w.w]);
    assert.deepStrictEqual(res.levelUps, [{ gid: w.group, from: 0, to: 2 }]);
  });

  test('seals: a whole family mastered wins its seal and the XP bonus once, even after a relapse and re-mastery', () => {
    const st = store.blank(), g = data.groups[0], ws = data.byGroup[g.id], last = ws[ws.length - 1];
    masterAll(st, ws.slice(0, -1));
    st.words[last.w] = { seen: 1, s: 3, gp: 1, f: { D: 5, S: 6, I: 6 }, last: T - 6, due: T };
    const session = (day, ok) => { const run = S.startRun(st, data, day, seeded(4)); run.items = [{ w: last.w, type: 'gap' }]; S.answerItem(run, st, ok); run.i++; return S.finish(run, st, data, day); };
    const a = session(T, true);
    assert.deepStrictEqual(a.seals, [g.id]);
    assert.strictEqual(a.xp.seal, C.SEAL_XP);
    assert.strictEqual(a.xp.total, a.xp.correct + a.xp.combo + a.xp.streak + C.SEAL_XP);
    assert.strictEqual(st.seals[g.id], T);
    const b = session(T + 1, true);
    assert.deepStrictEqual([b.seals, b.xp.seal], [[], 0]);
    session(st.words[last.w].due, false); // relapse
    assert.notStrictEqual(sch.status(st.words[last.w]), 'mastered');
    masterAll(st, [last]);
    const c = session(T + 200, true);
    assert.deepStrictEqual([c.seals, c.xp.seal, st.seals[g.id]], [[], 0, T]);
    assert.deepStrictEqual(store.migrate(JSON.parse(JSON.stringify(Object.assign(store.blank(), { seals: undefined })))).seals, {});
  });
  const learn = (st, ws, S = 3, extra = {}) => ws.forEach(w => { st.words[w.w] = Object.assign({ seen: 1, s: 2, f: { D: 5, S, I: S }, last: T - 1, due: T + 5 }, extra); });
  test('boss: picks the most-missed practised words first, at most 10, and counts each first miss once', () => {
    const st = openAll(store.blank()), ws = data.words.slice(0, 14);
    ws.forEach((w, i) => learn(st, [w], 3, { wr: i + 1 }));
    st.words[data.words[20].w] = { k: 1, wr: 99 }; // placement-known, never practised: not a boss word
    const picked = Bs.bossWords(st, data, T).map(w => w.w);
    assert.deepStrictEqual(picked, ws.slice(4).reverse().map(w => w.w));
    const run = S.startRun(st, data, T, seeded(2), [{ w: ws[0].w, type: 'gap' }, { w: ws[0].w, type: 'gap', retry: true }, { w: ws[1].w, type: 'gap' }]);
    S.answerItem(run, st, false); run.i++; S.answerItem(run, st, false); run.i++; S.answerItem(run, st, true);
    assert.deepStrictEqual([st.words[ws[0].w].wr, st.words[ws[1].w].wr], [2, 2]); // a retry doesn't count
  });
  test('trouble words: most missed first, weakest on a tie, never unpractised; practising them keeps the boss miss counts', () => {
    const st = openAll(store.blank()), ws = data.words.slice(0, 8);
    learn(st, ws.slice(0, 7), 3, { wr: 1 });
    Object.assign(st.words[ws[2].w], { wr: 4 }); Object.assign(st.words[ws[5].w], { wr: 2 }); st.words[ws[6].w].f.S = 1;
    learn(st, [ws[7]]); // practised, never missed
    st.words[data.words[20].w] = { k: 1, wr: 9 };
    assert.deepStrictEqual(S.troubleWords(st, data).map(w => w.w), [ws[2], ws[5], ws[6], ws[0], ws[1]].map(w => w.w));
    assert.deepStrictEqual(S.troubleWords(store.blank(), data), []);
    const wr = ws.map(w => st.words[w.w].wr), run = S.startTrouble(st, data, T, seeded(3));
    assert.deepStrictEqual(run.items.map(i => i.w).sort(), S.troubleWords(st, data).map(w => w.w).sort());
    assert.ok(!run.boss && !run.repair && run.items.every(i => i.type !== 'intro'));
    while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; }
    const res = S.finish(run, st, data, T);
    assert.ok(res.xp.total >= 5 * C.XP.correct);
    assert.deepStrictEqual(ws.map(w => st.words[w.w].wr), wr);
  });
  test('boss: under 8 missed words, the round fills with the weakest due or learning words', () => {
    const st = openAll(store.blank()), missed = data.words.slice(0, 3), weak = data.words.slice(10, 22);
    learn(st, missed, 20, { wr: 2 });
    weak.forEach((w, i) => learn(st, [w], 1 + i));
    masterAll(st, data.words.slice(30, 60)); // mastered and not due: never filler
    const picked = Bs.bossWords(st, data, T).map(w => w.w);
    assert.deepStrictEqual(picked, missed.concat(weak.slice(0, 7)).map(w => w.w));
    const run = Bs.startBoss(st, data, T, seeded(5));
    assert.strictEqual(run.items.length, 10);
    assert.ok(run.boss && run.items.every(it => it.type === 'gap'));
  });
  test('boss: a word beaten there gives way to others until it is missed again; its miss count stays for trouble words', () => {
    const st = openAll(store.blank()), ws = data.words.slice(0, 20);
    ws.forEach((w, i) => learn(st, [w], 3, { wr: 20 - i }));
    const names = d => Bs.bossWords(st, data, d).map(w => w.w), trouble = S.troubleWords(st, data).map(w => w.w);
    const first = names(T), run = Bs.startBoss(st, data, T, seeded(5)), lost = ws[4].w;
    while (run.i < run.items.length) { S.answerItem(run, st, run.items[run.i].w !== lost); run.i++; }
    S.finish(run, st, data, T);
    assert.deepStrictEqual(first, ws.slice(0, 10).map(w => w.w));
    assert.deepStrictEqual(names(T + 7), [lost, ...ws.slice(10, 19).map(w => w.w)]);
    assert.strictEqual(st.words[lost].due, T + 1);
    assert.deepStrictEqual(ws.map(w => st.words[w.w].wr), ws.map((w, i) => 20 - i + (w.w === lost ? 1 : 0)));
    assert.deepStrictEqual(S.troubleWords(st, data).map(w => w.w).sort(), trouble.sort());
    ws.forEach(w => { st.words[w.w].bw = st.words[w.w].wr; });
    S.answerItem(S.startRun(st, data, T + 1, seeded(6), [{ w: ws[0].w, type: 'gap' }]), st, false);
    assert.strictEqual(names(T + 7)[0], ws[0].w); // missed again: back at the top
  });
  test('boss: with every missed word beaten and mastered, beaten words still fill the round', () => {
    const st = openAll(store.blank()), ws = data.words.slice(0, 9);
    masterAll(st, data.words.slice(0, 60));
    ws.forEach(w => Object.assign(st.words[w.w], { wr: 2, bw: 2 }));
    assert.deepStrictEqual(Bs.bossWords(st, data, T).map(w => w.w).sort(), ws.map(w => w.w).sort());
  });
  test('boss: too few words skips the week; once played it waits for next Monday', () => {
    const st = openAll(store.blank());
    learn(st, data.words.slice(0, 4), 3, { wr: 1 }); learn(st, data.words.slice(4, 7));
    masterAll(st, data.words.slice(30, 60));
    assert.deepStrictEqual(Bs.bossWords(st, data, T), []);
    assert.strictEqual(Bs.startBoss(st, data, T).items.length, 0);
    learn(st, data.words.slice(7, 9));
    assert.strictEqual(Bs.bossWords(st, data, T).length, 9);
    const mon = T - D.weekday(T), run = Bs.startBoss(st, data, mon + 2, seeded(7));
    assert.ok(Bs.bossOpen(st, mon + 2));
    while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; }
    const res = S.finish(run, st, data, mon + 2);
    assert.deepStrictEqual([res.boss.won, res.xp.boss], [true, C.BOSS.xp]);
    assert.ok(!Bs.bossOpen(st, mon + 6) && !Bs.bossOpen(st, mon + 7), 'its boxes come first'); st.gear.box = null;
    assert.ok(!Bs.bossOpen(st, mon + 6) && Bs.bossOpen(st, mon + 7));
  });
  test('boss: playing it counts as one day of play, win or lose; the next session size is untouched', () => {
    const st = openAll(store.blank());
    learn(st, data.words.slice(0, 12), 3, { wr: 1 });
    [T - 2, T - 1].forEach(d => { st.days[d] = { sessions: 1, answers: 10, correct: 9, xp: 50 }; });
    st.lastAcc = 0.9;
    assert.deepStrictEqual([K.streak(st, T), K.alive(st, T + 1)], [2, false]); // skipping it changes nothing
    const run = Bs.startBoss(st, data, T, seeded(3));
    while (run.i < run.items.length) { S.answerItem(run, st, false); run.i++; }
    const res = S.finish(run, st, data, T);
    assert.deepStrictEqual([res.boss.won, res.xp.boss, res.xp.streak, res.streak, res.quill], [false, 0, 3, 3, { from: 2, to: 3 }]);
    assert.deepStrictEqual([K.streak(st, T), K.alive(st, T + 1), st.lastAcc], [3, true, 0.9]);
    const after = S.startRun(st, data, T, seeded(4)); S.answerItem(after, st, true);
    const r2 = S.finish(after, st, data, T); // a normal session later that day adds no second day or streak XP
    assert.deepStrictEqual([r2.streak, r2.xp.streak, r2.quill], [3, 0, null]);
    assert.deepStrictEqual(store.migrate(JSON.parse(JSON.stringify(Object.assign(store.blank(), { boss: undefined })))).boss, null);
  });
  test('areas: the 20 areas open in the planned order, five families each', () => {
    assert.deepStrictEqual(data.areas, [
      ['vert', 'ballein', 'grex', 'jac', 'pend'], ['capere', 'ten', 'manus', 'emere', 'levgrav'], ['loqui', 'voc', 'dic', 'rog', 'phone'],
      ['flu', 'plen', 'cad', 'lav', 'curr'], ['fac', 'torq', 'pung', 'acer', 'morph'], ['vid', 'spec', 'lux', 'phanein', 'krypt'],
      ['ambul', 'errvag', 'sequi', 'ped', 'oeadverb'], ['logos', 'graph', 'onym', 'schools', 'chron'], ['mors', 'noc', 'benemale', 'eudys', 'dutch'],
      ['theatre', 'rhetoric', 'frwit', 'path', 'frmood'], ['polis', 'demos', 'jus', 'anthrop', 'poly'], ['theos', 'sacer', 'fid', 'bible', 'pan'],
      ['pugn', 'frwar', 'frang', 'caed', 'tome'], ['sci', 'gnosis', 'anim', 'verus', 'demind'], ['nasc', 'plac', 'phil', 'frlove', 'frfood'],
      ['cracy', 'archy', 'caput', 'people', 'frpolitics'], ['arabic', 'southasia', 'farflung', 'italspan', 'places'],
      ['frmanner', 'frpeople', 'frart', 'frplace', 'yiddish'], ['oeland', 'oehall', 'oeverb', 'oecharacter', 'norse'],
      ['bestiary', 'mytha', 'mythb', 'fiction', 'deculture']]);
    assert.strictEqual(new Set(Art.AREAS.slice(0, 20).map(A => A.land)).size, 20); // every area has its own environment
  });
  test('areas: the first area lifts its fog at half its words (25 of 50), the second needs all 50 started', () => {
    const a0 = areaWords(0);
    assert.strictEqual(a0.length, 50);
    assert.strictEqual(V.needOf(0, a0.length), 25);
    assert.strictEqual(V.needOf(1, areaWords(1).length), 50);
    const st = store.blank();
    masterAll(st, a0.slice(0, 24)); assert.deepStrictEqual(V.updateAreas(st, data, T), []);
    masterAll(st, a0.slice(0, 25)); assert.deepStrictEqual(V.updateAreas(st, data, T), [1]);
  });
  test('art: every family has its own building, drawn at every stage, and a card picture', () => {
    for (const g of data.groups) {
      assert.ok(Art.BNAME[g.id], g.id + ' has no building');
      assert.ok(g.pic, g.id + ' has no picture line');
      assert.ok((Art.familyLandmarkPicture(g.id).match(/<path /g) || []).length > 5, g.id + ' draws too little');
    }
    const all = Art.hamlet({ done: 20, groups: data.areas });
    Art.AREAS.slice(0, 20).forEach((A, a) => assert.ok(new RegExp('id="(ev|rv)' + a + '"').test(all.env), 'area ' + a + ' has no ground'));
  });
  test('village: building level = round(20 x mastered / size)', () => {
    assert.deepStrictEqual([V.levelOf(10, 10), V.levelOf(5, 10), V.levelOf(1, 10), V.levelOf(10, 20), V.levelOf(19, 20)], [20, 10, 2, 10, 19]);
  });
  test('village: fog lifts only when the area is complete and the next is picked, and never comes back', () => {
    const st = store.blank();
    masterAll(st, areaWords(2)); // area 3 done before area 1
    assert.deepStrictEqual(V.updateAreas(st, data, T), []);
    const a0 = areaWords(0);
    const half = Math.ceil(a0.length / 2); // area 1 lifts at half its words
    masterAll(st, a0.slice(0, half - 1));
    assert.deepStrictEqual(V.updateAreas(st, data, T), []);
    masterAll(st, a0.slice(0, half));
    assert.deepStrictEqual(V.updateAreas(st, data, T), [1]);
    masterAll(st, a0);
    masterAll(st, areaWords(1));
    assert.deepStrictEqual(V.updateAreas(st, data, T), []); // area 2 waits to be picked
    V.chooseArea(st, 1);
    assert.deepStrictEqual(V.updateAreas(st, data, T), [2]);
    V.chooseArea(st, 2);
    assert.deepStrictEqual(V.updateAreas(st, data, T), [3]); // area 3 was already complete
    sch.grade(st.words[a0[0].w], false, 'gap', T + 30); // relapse in area 1
    const b = V.buildingInfo(st, data, a0[0].group, T + 30);
    assert.strictEqual(b.level, 20); assert.strictEqual(b.worn, 1); // damaged, but it keeps its level
    V.updateAreas(st, data, T + 30);
    assert.strictEqual(st.areasDone, 3);
  });

  test('areas: the player picks the next area from the fog beside an open one, new words come from it, old saves keep their areas', () => {
    const st = store.blank();
    assert.deepStrictEqual(V.choices(st), []); // area 1 is still being built
    masterAll(st, areaWords(0)); V.updateAreas(st, data, T);
    assert.deepStrictEqual(V.choices(st), [1, 2, 3, 4]);
    V.chooseArea(st, 9); V.chooseArea(st, 3); V.chooseArea(st, 1); // 9 is not beside an open area; one pick, then none until it is complete
    assert.deepStrictEqual([st.open, V.curArea(st), V.choices(st)], [[0, 3], 3, []]);
    const a3 = new Set(areaWords(3).map(w => w.w)), fresh = S.plan(st, data, T, seeded(5)).items.filter(i => i.type === 'intro');
    assert.ok(fresh.length > 0 && fresh.every(i => a3.has(i.w)));
    assert.deepStrictEqual(Art.hamlet({ done: 1, open: st.open }).areas.map(a => a.state).slice(0, 5), ['done', 'fog', 'fog', 'cur', 'fog']);
    masterAll(st, areaWords(3));
    assert.deepStrictEqual(V.updateAreas(st, data, T), [2]);
    assert.deepStrictEqual(V.choices(st), [1, 2, 4, 6, 7, 13]);
    const old = Object.assign(store.blank(), { v: 1, areasDone: 3 }), all = Object.assign(store.blank(), { v: 1, areasDone: 20 });
    delete old.open; delete all.open;
    const m = store.migrate(store.parseSave(JSON.stringify(old)));
    assert.deepStrictEqual([m.v, m.open, V.curArea(m), V.choices(m)], [2, [0, 1, 2, 3], 3, []]);
    assert.deepStrictEqual(Art.hamlet({ done: m.areasDone, open: m.open }).areas.map(a => a.state).slice(0, 5), ['done', 'done', 'done', 'cur', 'fog']);
    assert.deepStrictEqual([store.migrate(all).open.length, V.choices(store.migrate(all))], [20, []]);
  });
  test('session: placement checks an old save spread over weeks can be asked at once, so no area runs out of words', () => {
    const old = store.blank(), ws = areaWords(0).map(w => w.w);
    ws.forEach((w, i) => { old.words[w] = { k: 1, due: T + 1 + i }; });
    old.words[ws[0]] = { k: 0, seen: 1, s: 1, f: { D: 5, S: 9, I: 9 }, last: T, due: T + 9, n: 1, ok: 1 }; // answered already: keeps its date
    old.words[areaWords(1)[0].w] = { k: 1, due: T + 1 }; // in the fog: still waits for its area
    assert.strictEqual(S.plan(old, data, T, seeded(1)).counts.due, ws.length - 1);
  });
  test('store: a save file cannot swap the state prototype and must hold word objects', () => {
    const s = store.migrate(store.parseSave('{"words":{},"__proto__":{"hacked":1},"constructor":{"prototype":{"x":1}}}'));
    assert.strictEqual(Object.getPrototypeOf(s), Object.prototype); assert.strictEqual(s.hacked, undefined); assert.strictEqual({}.x, undefined);
    assert.throws(() => store.migrate(store.parseSave('{"words":null}')));
    assert.throws(() => store.migrate(store.parseSave('{"words":{"a":1}}')));
  });
  test('xp: titles on a rising curve', () => {
    assert.strictEqual(X.need(1), 0);
    for (let n = 2; n <= 100; n++) assert.ok(X.need(n) > X.need(n - 1));
    assert.deepStrictEqual([2, 10, 20, 50, 100].map(X.need), [110, 1630, 5150, 26510, 98110]);
    assert.strictEqual(X.titleAt(0), 1);
    assert.strictEqual(X.titleAt(X.need(100)), 100);
    assert.strictEqual(X.titleAt(X.need(50) - 1), 49);
    assert.strictEqual(X.titleName(14), 'Word Nerd');
  });
  test('xp: title 100 lands between 1,000 and 2,000 mastered words (simulated learner)', () => {
    const st = store.blank(), rnd = seeded(11);
    let day = T, m = 0;
    for (; day < T + 400 && m < 700; day++) {
      const run = S.startRun(st, data, day, rnd);
      while (run.i < run.items.length) {
        const r = st.words[run.items[run.i].w];
        let p = 0.85;
        if (r && r.f) p = Math.min(0.97, Math.max(0.55, Math.pow(1 + 19 / 81 * (day - r.last) / r.f.S, -0.5)));
        S.answerItem(run, st, rnd() < p); run.i++;
      }
      S.finish(run, st, data, day);
      const c = V.choices(st); if (c.length) V.chooseArea(st, c[Math.floor(rnd() * c.length)]);
      m = data.words.filter(w => sch.status(st.words[w.w]) === 'mastered').length;
    }
    const perWord = st.xp / m, at = X.need(100) / perWord;
    console.log('     ' + m + ' mastered after ' + (day - T) + ' days of one session, ' + perWord.toFixed(1) + ' XP per mastered word: title 100 at ~' + Math.round(at) + ' words');
    assert.ok(at >= 1000 && at <= 2000);
  });

  test('playthrough: all 1,000 words mastered, every area unlocks on a random pick, no Pick for words with < 2 synonyms', () => {
    const st = store.blank(), rnd = seeded(21), opened = [];
    let day = T, sessions = 0;
    let gate = 0; // the day the bridge test was ready
    const over = () => data.words.every(w => sch.isMastered(st.words[w.w]) || (st.words[w.w] || {}).rl);
    for (; day < T + 1500 && !(st.areasDone === data.areas.length && over()); day++) {
      if (!gate && st.areasDone === data.areas.length) gate = day;
      for (let k = 0; k < 3; k++) {
        const run = S.startRun(st, data, day, rnd);
        for (const it of run.items) if (it.type !== 'realfake' || it.real) assert.ok(V.isOpen(st, data, data.byW[it.w].group), it.w + ' is still in the fog');
        for (const it of run.items) if (it.type === 'pick') assert.ok(data.byW[it.w].syn.length >= 2, 'Pick for ' + it.w);
        while (run.i < run.items.length) {
          const it = run.items[run.i];
          if (it.type !== 'realfake') S.buildQuestion(it, data, rnd); // every question must build for every word
          S.answerItem(run, st, rnd() < 0.95); run.i++;
        }
        opened.push(...S.finish(run, st, data, day).opened); sessions++;
        const c = V.choices(st); if (c.length) for (const a of st.open.slice(1)) assert.ok(areaWords(a).every(w => ['learning', 'mastered'].includes(sch.status(st.words[w.w]))), 'a word is left behind in area ' + (a + 1));
        if (c.length) V.chooseArea(st, c[Math.floor(rnd() * c.length)]);
      }
    }
    assert.deepStrictEqual(opened, Array.from({ length: 20 }, (_, i) => i + 1));
    const left = data.words.filter(w => sch.status(st.words[w.w]) !== 'mastered').length;
    assert.ok(data.words.every(w => sch.isMastered(st.words[w.w]) || st.words[w.w].rl || data.areaOf[w.group] === 0), 'every word was mastered');
    assert.ok(V.villageState(st, data, day).b.slice(1).flat().every(b => b.level === 20), 'every building is full');
    assert.ok(gate && gate < day, 'the bridge test comes before the last word is mastered');
    assert.ok(day - T < 340, 'each area waits for its half to be mastered, and no longer: ' + (day - T) + ' days');
    console.log('     all 20 areas after ' + (day - T) + ' days, ' + sessions + ' sessions (3 a day, 95% right); ' + left + ' words not mastered at the end (relapsed), title ' + X.titleAt(st.xp));
  });
  test('placement: a perfect learner lands on level 4 (the top), everything below marked known', () => {
    const p = P.createPlacement(), rnd = seeded(12);
    for (let it; (it = P.nextItem(p, data, rnd));) P.answer(p, it, it.kind === 'pair' ? it.same : it.real);
    const res = P.result(p, data, T);
    assert.strictEqual(p.log.length, C.PLACEMENT.items);
    assert.strictEqual(res.level, 4);
    assert.ok(data.words.filter(w => w.lvl < 4).every(w => res.known.includes(w.w)));
    const st = store.blank(); P.applyResult(st, data, res, T);
    const dues = res.known.map(w => st.words[w].due);
    assert.ok(dues.every(d => d === T));
    assert.ok(res.known.every(w => sch.status(st.words[w]) === 'known'));
  });
  test('placement: after a level-3 placement, the first 5 sessions only build area 1 until it is complete', () => {
    const st = store.blank(), rnd = seeded(15), a0 = new Set(data.areas[0]);
    P.applyResult(st, data, { level: 3, guessing: false, known: data.words.filter(w => w.lvl < 3).map(w => w.w) }, T);
    let ups = 0;
    for (let d = 0; d < 5; d++) {
      const run = S.startRun(st, data, T + d, rnd), open = st.areasDone === 0;
      while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; }
      const res = S.finish(run, st, data, T + d);
      if (open) res.levelUps.forEach(u => { ups++; assert.ok(a0.has(u.gid), 'day ' + d + ': level-up in ' + u.gid + ', area ' + (data.areaOf[u.gid] + 1)); });
    }
    assert.ok(ups > 0);
  });
  test('placement: after a perfect level-3 placement, session 1 checks only area 1 and area 1 completes fast', () => {
    const st = store.blank(), rnd = seeded(16), a0 = new Set(data.areas[0]);
    P.applyResult(st, data, { level: 3, guessing: false, known: data.words.filter(w => w.lvl < 3).map(w => w.w) }, T);
    const first = S.startRun(st, data, T, rnd), checks = first.items.filter(it => it.type === 'gap' && sch.status(st.words[it.w]) === 'known');
    assert.ok(checks.length > 0 && checks.every(it => a0.has(data.byW[it.w].group)), 'session 1 checks: ' + checks.map(it => it.w));
    let day = T, run = first;
    for (; st.areasDone === 0 && day < T + 60; run = null) {
      run = run || S.startRun(st, data, day, rnd);
      while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; }
      S.finish(run, st, data, day++);
    }
    const days = day - T, cap = 10; // area 1 lifts at half its words, so the first fog clears in about a week
    console.log('     area 1 complete after ' + days + ' days of one all-right session a day');
    assert.ok(st.areasDone >= 1 && days <= cap, days + ' days');
  });
  test('placement: always wrong = level 0, nothing known; always yes = flagged as guessing', () => {
    let p = P.createPlacement(), rnd = seeded(13);
    for (let it; (it = P.nextItem(p, data, rnd));) P.answer(p, it, it.kind === 'pair' ? !it.same : !it.real);
    let res = P.result(p, data, T);
    assert.strictEqual(res.level, 0); assert.strictEqual(res.known.length, 0);
    p = P.createPlacement();
    for (let it; (it = P.nextItem(p, data, rnd));) P.answer(p, it, true);
    assert.strictEqual(P.result(p, data, T).guessing, true);
  });

  test('streak: counts played days, freezes bridge a gap they fully cover', () => {
    const st = store.blank();
    [T - 3, T - 2].forEach(d => { st.days[d] = { sessions: 1 }; });
    assert.strictEqual(K.alive(st, T), false);
    st.freezes = 1;
    assert.strictEqual(K.applyFreezes(st, T), 1);
    assert.strictEqual(K.alive(st, T), true);
    assert.strictEqual(K.streak(st, T), 2);
    st.days[T] = { sessions: 1 };
    assert.strictEqual(K.streak(st, T), 3);
    assert.strictEqual(K.earnFreezes(st, 240, 760), 2);
  });
  test('store: backup nudge shows after 7 days without an export, hides after one, never on a fresh save', () => {
    const st = store.blank(); st.created = T;
    assert.strictEqual(store.backupDue(st, T + 30), false);
    st.days[T] = { sessions: 1 };
    assert.strictEqual(store.backupDue(st, T + 7), false);
    assert.strictEqual(store.backupDue(st, T + 8), true);
    st.exported = T + 8;
    assert.strictEqual(store.backupDue(st, T + 15), false);
    assert.strictEqual(store.backupDue(st, T + 16), true);
  });
  test('store: delete then undo gives back the save exactly', () => {
    const mem = { d: {}, getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
    const st = store.blank(); st.xp = 321; st.words.abject = { seen: 1, s: 2 }; store.save(st, mem);
    const raw = mem.d[store.KEY];
    store.deleteSave(mem);
    assert.strictEqual(mem.d[store.KEY], undefined);
    assert.strictEqual(store.load(mem).xp, 0);
    const back = store.undoDelete(mem);
    assert.strictEqual(mem.d[store.KEY], raw);
    assert.deepStrictEqual(back, st);
  });
  test('update: bump-version moves version.json, APP_VERSION and the worker cache name together', () => {
    const os = require('os'), { execFileSync } = require('child_process'), root = path.join(__dirname, '..');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-bump-')); fs.mkdirSync(path.join(tmp, 'js'));
    ['version.json', 'sw.js', 'js/constants.js', 'js/main.js', 'index.html'].forEach(f => fs.copyFileSync(path.join(root, f), path.join(tmp, f)));
    const v = JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8')).v;
    execFileSync(process.execPath, [path.join(root, 'tools', 'bump-version.js'), tmp]);
    assert.strictEqual(JSON.parse(fs.readFileSync(path.join(tmp, 'version.json'), 'utf8')).v, v + 1);
    assert.ok(fs.readFileSync(path.join(tmp, 'js/constants.js'), 'utf8').includes('APP_VERSION = ' + (v + 1) + ';'));
    assert.ok(fs.readFileSync(path.join(tmp, 'sw.js'), 'utf8').includes(`CACHE = 'wordtown_v${v + 1}'`));
    assert.ok(fs.readFileSync(path.join(tmp, 'js/main.js'), 'utf8').includes(`from './data.js?v=${v + 1}'`));
    ['main', 'guard'].forEach(m => assert.ok(fs.readFileSync(path.join(tmp, 'index.html'), 'utf8').includes(`src="js/${m}.js?v=${v + 1}"`)));
    assert.ok(U.isNewer(APP_VERSION + 1) && !U.isNewer(APP_VERSION) && !U.isNewer(null));
    fs.rmSync(tmp, { recursive: true });
  });
  test('update: every module URL carries ?v=APP_VERSION and the worker installs past the HTTP cache', () => {
    // Safari reuses modules it already holds when Update reloads the page, so the old code would keep running
    const root = path.join(__dirname, '..'), walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
    const urls = [...walk(path.join(root, 'js')).filter(f => f.endsWith('.js')), path.join(root, 'index.html')]
      .flatMap(f => fs.readFileSync(f, 'utf8').match(/(?:from|import)\s*\(?\s*['"]\.{1,2}\/[^'"]+['"]|(?:src|href)="js\/[^"]+"/g) || []);
    assert.ok(urls.length > 50);
    assert.deepStrictEqual(urls.filter(u => !u.includes('.js?v=' + APP_VERSION)), []);
    assert.ok(fs.readFileSync(path.join(root, 'sw.js'), 'utf8').includes("new Request(u + '?v=' + V, { cache: 'reload' })"));
  });
  await test('update: Update reloads only once the new worker is in charge, and a failed download keeps the old version', async () => {
    const run = async ({ state, next, update = async () => {}, wait }) => {
      const log = []; let look;
      const w = state && { state, addEventListener: (t, f) => { look = f; }, postMessage: m => { log.push(m); w.state = 'activated'; log.push('active'); setTimeout(look); } };
      if (next) setTimeout(() => { w.state = next; look(); });
      const ok = await U.applyUpdate({ getRegistration: async () => ({ update, installing: w }) }, () => log.push('reload'), wait);
      return [ok, ...log];
    };
    const offline = async () => { throw new Error('offline'); };
    assert.deepStrictEqual(await run({ state: 'installing', next: 'installed' }), [true, 'activate', 'active', 'reload']);
    assert.deepStrictEqual(await run({ state: 'installed', update: offline }), [true, 'activate', 'active', 'reload']); // already downloaded
    assert.deepStrictEqual(await run({ state: 'installing', next: 'redundant' }), [false]);
    assert.deepStrictEqual(await run({ state: 'installing', wait: 20 }), [false]);
    assert.deepStrictEqual(await run({ update: offline }), [false]);
    assert.deepStrictEqual(await run({}), [true, 'reload']);
  });
  await test('update: a downloaded version waits for the session to end before it takes over', async () => {
    const log = []; let look, end;
    const w = { state: 'installed', addEventListener: (t, f) => { look = f; }, postMessage: m => { log.push(m); w.state = 'activated'; setTimeout(look); } };
    const done = U.applyUpdate({ getRegistration: async () => ({ update: async () => {}, waiting: w }) }, () => log.push('reload'), 20, () => end === true || new Promise(ok => { end = ok; }));
    await new Promise(r => setTimeout(r, 60)); // past the download's time limit
    assert.deepStrictEqual(log, []);
    const go = end; end = true; go();
    assert.ok(await done); assert.deepStrictEqual(log, ['activate', 'reload']);
  });
  test('update: Updated shows once, and only on the first start of a newer version', () => {
    const kept = was => { const o = was == null ? {} : { 'wordtown.version': String(was) }; return { getItem: k => o[k] ?? null, setItem: (k, v) => { o[k] = String(v); } }; };
    const twice = (hasSave, was) => { const ls = kept(was); return [U.justUpdated(hasSave, ls), U.justUpdated(hasSave, ls)]; };
    assert.deepStrictEqual(twice(true, APP_VERSION - 1), [true, false]);
    assert.deepStrictEqual(twice(true), [true, false]); // from a version that kept no note
    assert.deepStrictEqual(twice(false), [false, false]); // a first install
    assert.deepStrictEqual(twice(true, APP_VERSION), [false, false]);
    assert.strictEqual(U.justUpdated(true, { getItem() { throw new Error('blocked'); } }), false);
  });
  test('update: the button says what it does in every state, on the village and in Stats', () => {
    const at = (screen, o) => U.updHtml({ screen, ...o }), text = (...a) => at(...a).replace(/<[^>]+>/g, ''), taps = (...a) => at(...a).includes('data-act="update"');
    const S = [{}, { update: 99 }, { update: 99, updating: true }, { updated: true }, { update: 99, updateFailed: true }];
    assert.deepStrictEqual(S.map(o => text('town', o)), ['', 'Update · version 99', 'Updating…', 'Updated · version ' + APP_VERSION, 'No connection · try again']);
    assert.deepStrictEqual(S.map(o => text('stats', o)), ['', 'Update', 'Updating…', 'Updated', 'Try again']);
    for (const s of ['town', 'stats']) assert.deepStrictEqual(S.map(o => taps(s, o)), [false, true, false, false, true]);
    assert.ok(at('stats', {}).includes('data-act="check"') && at('town', { update: 0 }) === '');
  });
  await test('update: a new worker installs whole or not at all, and waits unless an untouched v33 cache is there', async () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
    const install = async (old, fail) => { // true: it waits
      const on = {}, added = []; let skipped = false, done;
      const caches = { keys: async () => Object.keys(old), open: async k => ({ addAll: async rs => { if (fail) throw new Error('drop'); added.push(...rs); }, match: async u => old[k] && old[k].includes(u) }) };
      new Function('self', 'caches', 'Request', src)({ addEventListener: (t, f) => { on[t] = f; }, skipWaiting: () => { skipped = true; } }, caches, class { constructor(u) { this.url = u; } });
      on.install({ waitUntil: p => { done = p; } });
      await done;
      assert.ok(added.length > 35 && added.every(r => r.url.endsWith('?v=' + APP_VERSION)));
      const waits = !skipped;
      on.message({ data: 'activate' });
      assert.ok(skipped);
      return waits;
    };
    await assert.rejects(install({}, true));
    assert.deepStrictEqual([await install({}), await install({ 'wordtown_v32': ['index.html'] }), await install({ 'wordtown-v33': ['./'] }), await install({ 'wordtown-v33': ['./', 'index.html'] })], [true, true, true, false]);
  });
  test('load: a page that never draws reloads itself once, then shows Tap to reload', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'guard.js'), 'utf8'), store = {};
    const page = (drawn, ev, ss = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } }) => {
      const on = {}, out = []; let tick;
      const late = drawn ? null : { classList: { add: c => out.push(c) } };
      new Function('document', 'sessionStorage', 'navigator', 'location', 'addEventListener', 'setTimeout', src)({ getElementById: () => late }, ss, { onLine: true }, { reload: () => out.push('reload') }, (t, f) => { on[t] = f; }, f => { tick = f; });
      if (ev) on.error({ target: { tagName: ev } });
      tick();
      return out;
    };
    assert.deepStrictEqual(page(false, 'SCRIPT'), ['reload']);
    assert.deepStrictEqual(page(false), ['on']);
    assert.deepStrictEqual(page(true, 'SCRIPT'), []); // drawn: the next failure may reload again
    assert.deepStrictEqual(page(false), ['reload']);
    assert.deepStrictEqual(page(false, null, { getItem() { throw new Error('blocked'); } }), ['on']);
  });
  test('load: index.html preloads every module the worker caches at install, and not the second island\'s art', () => {
    const mods = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').match(/js\/[\w\/-]+\.js/g).sort();
    assert.deepStrictEqual(mods('index.html'), mods('sw.js').filter(m => m !== 'js/art2.js' && !/^js\/(sea|land)\//.test(m)));
  });
  test('stats: the mastered and learning counts open the word bank on that tab', () => {
    const st = store.blank(), html = B.render({ state: st, data, today: T });
    assert.ok(html.includes('data-t="mastered" aria-pressed="true"'));
    B.openTab('learning');
    const h2 = B.render({ state: st, data, today: T });
    assert.ok(h2.includes('data-t="learning" aria-pressed="true"') && h2.includes('data-t="mastered" aria-pressed="false"'));
    st.freezes = 1; st.xp = X.need(12); const s = St.render({ state: st, data, today: T }), went = []; assert.ok(/<button data-act="bank" data-t="mastered"/.test(s) && /<button data-act="bank" data-t="learning"/.test(s) && s.includes('streak freeze<') && s.includes('Crossword Dabbler</h1>'));
    St.act.bank({ go: n => went.push(n) }, { t: 'mastered' }); assert.deepStrictEqual(went, ['bank']); assert.ok(B.render({ state: st, data, today: T }).includes('data-t="mastered" aria-pressed="true"'));
  });
  test('town: plot card roots pair each root with its own meaning, or stay as written', () => {
    const strip = h => h.replace(/<[^>]+>/g, '');
    assert.strictEqual(strip(Tn.roots('grex · pecus · flock, cattle')), 'grex flock · pecus cattle');
    assert.strictEqual(strip(Tn.roots('fides · faith, trust')), 'fides faith, trust');
    assert.strictEqual(strip(Tn.roots('lux · lumen · light')), 'lux · lumen · light');
    assert.strictEqual(strip(Tn.roots('Greek theatre')), 'Greek theatre');
  });
  test('day and night: the light follows the clock through dawn, day, sunset and night, a little each minute', () => {
    const { light, clockMin } = Mp, at = (h, m = 0) => light(h * 60 + m);
    assert.deepStrictEqual([at(6, 30).phase, at(12).phase, at(18, 30).phase, at(23).phase, at(3).phase], ['dawn', 'day', 'sunset', 'night', 'night']);
    const noon = at(12), night = at(23);
    assert.deepStrictEqual([noon.top, noon.bottom, noon.lamps, night.lamps], ['#ffffff', '#ffffff', 0, 1]); // the day as drawn
    assert.ok(!/stars|"sky"|glow/.test(Tn.render({ state: store.blank(), data, today: T })), 'no sun, moon or stars over the map');
    assert.ok(at(19, 0).lamps > 0.5 && at(7).lamps > 0 && at(7).lamps < 1); // lamps on by dusk, going out at dawn
    for (let m = 1; m < 1440; m++) { const a = light(m - 1), b = light(m); assert.ok(Math.abs(a.lamps - b.lamps) < 0.04, 'jump at minute ' + m); }
    assert.strictEqual(clockMin(new Date(2026, 0, 1, 18, 45)), 1125);
  });
  test('day and night: each drawn thing keeps its own lit parts and body, back to front, for the night glow mask', () => {
    const v = Art.hamlet({ done: 1, groups: data.areas, lv: data.areas.map(a => a.map(() => 20)), lit: { '0-0': 1, '0-1': 1, '0-3': 1, '0-4': 1 } });
    assert.ok(v.depth.every((t, i) => !i || t.y >= v.depth[i - 1].y));
    assert.strictEqual(v.depth.map(t => t.lit).join(''), v.lit);
    assert.ok(v.depth.filter(t => t.lit).length >= 2 && v.depth.every(t => !t.lit || t.body));
  });
  test('day and night: every building reviewed today has a light at every size, and a fallen one stays dark', () => {
    const ids = {}, worn = {}; data.areas.forEach((a, i) => a.forEach((g, k) => { ids[i + '-' + k] = 1; worn[i + '-' + k] = 4; }));
    for (const L of [1, 7, 12, 20]) {
      const v = Art.hamlet({ done: 20, groups: data.areas, lv: data.areas.map(a => a.map(() => L)), lit: ids }), at = t => Math.round(t.x) + ',' + Math.round(t.y), lit = {};
      v.depth.forEach(t => { lit[at(t)] = t.lit; });
      const dark = v.plots.filter(p => !lit[p.x + ',' + p.y]).map(p => p.group);
      assert.deepStrictEqual(dark, [], 'level ' + L);
      const f = Art.hamlet({ done: 20, groups: data.areas, lv: data.areas.map(a => a.map(() => L)), lit: ids, worn }), flit = {};
      f.depth.forEach(t => { flit[at(t)] = t.lit; });
      assert.deepStrictEqual(f.plots.filter(p => flit[p.x + ',' + p.y]).map(p => p.group), [], 'fallen, level ' + L);
    }
  });
  test('day and night: the lighthouse shines every night, not only when reviewed, and goes dark when it falls', () => {
    const a = data.areas.findIndex(gs => gs.includes('lux')), k = data.areas[a].indexOf('lux'), id = a + '-' + k;
    for (const L of [1, 12, 20]) {
      const lv = data.areas.map(gs => gs.map(() => L)), at = (v, p) => v.depth.find(t => Math.round(t.x) === p.x && Math.round(t.y) === p.y);
      const v = Art.hamlet({ done: 20, groups: data.areas, lv, lit: {} }), p = v.plots.find(q => q.id === id);
      assert.ok(at(v, p).lit, 'unreviewed, level ' + L);
      const f = Art.hamlet({ done: 20, groups: data.areas, lv, lit: { [id]: 1 }, worn: { [id]: 4 } });
      assert.ok(!at(f, f.plots.find(q => q.id === id)).lit, 'fallen, level ' + L);
    }
  });
  test('day and night: dawn and sunset follow Melbourne through the year, daylight saving included', () => {
    const { sunTimes, light } = Mp, near = (m, hh, mm) => Math.abs(m - (hh * 60 + mm)) <= 4;
    const dec = sunTimes(new Date(2026, 11, 21)), jun = sunTimes(new Date(2027, 5, 21)), mar = sunTimes(new Date(2027, 2, 20)), sep = sunTimes(new Date(2027, 8, 22));
    assert.ok(near(dec.rise, 5, 54) && near(dec.set, 20, 42) && near(jun.rise, 7, 35) && near(jun.set, 17, 8), JSON.stringify([dec, jun]));
    assert.ok(near(mar.set, 19, 32) && near(sep.set, 18, 13), JSON.stringify([mar, sep]));
    const before = sunTimes(new Date(2027, 3, 3)), after = sunTimes(new Date(2027, 3, 4)); // clocks go back on the first Sunday of April
    assert.ok(Math.abs(before.set - after.set - 60) <= 3);
    assert.deepStrictEqual([light(19 * 60 + 30, dec).phase, light(19 * 60 + 30, jun).phase, light(20 * 60 + 40, dec).phase, light(6 * 60, jun).phase], ['day', 'night', 'sunset', 'night']);
  });
  // pulled in 10% so a shared edge is not a clash
  const signPts = b => b.P.map(([x, y]) => [x * 0.9 + b.x * 0.1, y * 0.9 + b.y * 0.1]).concat([[b.x, b.y]], b.arm ? [0.4, 0.7, 1].map(t => [b.arm[0][0] + (b.arm[2][0] - b.arm[0][0]) * t, b.arm[0][1] + 0.6 + (b.arm[2][1] - 0.6 - b.arm[0][1] - 0.6) * t]) : []);
  const R3 = (i, k, s) => { const x = Math.sin(i * 12.9898 + k * 78.233 + s) * 43758.5453; return x - Math.floor(x); };
  const allSigns = n => { const s = {}; Art.AREAS.forEach((A, a) => [0, 1, 2, 3, 4].forEach(k => { s[a + '-' + k] = [n, '#2A3FDB', '#FFF9E8']; })); return s; };
  test('village signs: each sign hangs from a bracket on its own building, in sight; none covers another sign or the "?", and few touch another building, tree or lamp, at every level and damage state', () => {
    const polys = d => Art.shapes(d).map(s => s.p), inside = Art.inside, sign = allSigns('12'), bad = [], runs = [];
    let crowded = 0, all = 0; // a building behind its neighbours, with no clear wall, takes the least bad spot
    for (let L = 0; L <= 20; L++) runs.push([Art.AREAS.map(() => [L, L, L, L, L]), 0]);
    for (const L of [1, 5, 10, 15, 20]) for (const w of [2, 4]) runs.push([Art.AREAS.map(() => [L, L, L, L, L]), w]);
    for (const s of [1, 2, 3]) runs.push([Art.AREAS.map((_, i) => [0, 1, 2, 3, 4].map(k => Math.floor(R3(i, k, s) * 21))), 0]);
    for (const [lv, w] of runs) {
      const worn = {}; if (w) Object.keys(sign).forEach(id => { worn[id] = w; });
      const v = Art.hamlet({ done: 19, lv, worn, sign }), depth = v.depth.map(t => polys(t.body || '')), qs = v.secrets.filter(x => !x.found);
      const at = p => v.depth.findIndex(t => Math.round(t.x) === p.x && Math.round(t.y) === p.y);
      v.plots.forEach((p, i) => {
        const b = p.sign, me = at(p), tag = p.id + ' lv' + p.n + ' w' + w; if (!!b !== p.n > 0) { bad.push(tag + (b ? ' is empty but has a sign' : ' has no sign')); return; }
        if (!p.n) return;
        all++;
        if (!depth[me].some(P => inside(P, b.ax, b.foot))) bad.push(tag + " bracket off its building");
        const pts = signPts(b), hid = depth.slice(me + 1).some(D => D.some(P => inside(P, b.ax, b.foot)));
        if (hid && !b.tight) bad.push(tag + ' bracket hidden');
        if (v.plots.some((o, j) => j !== i && o.sign && pts.some(q => inside(o.sign.P, q[0], q[1])))) bad.push(tag + ' on another sign');
        if (qs.some(x => pts.some(([px, py]) => Math.abs(px - x.x) < 14 && py > x.y && py < x.y + 22))) bad.push(tag + ' on a ?');
        if (hid || depth.some((D, j) => j !== me && D.some(P => pts.some(q => inside(P, q[0], q[1]))))) crowded++; // a neighbour, tree or lamp
      });
    }
    assert.deepStrictEqual(bad, []);
    assert.ok(crowded < all * 0.03, crowded + ' of ' + all + ' signs touch another building or thing');
  });
  test('empty plots: nothing says what will be built until its first word is mastered', () => {
    const st = store.blank(), a = 1, gid = data.areas[a][0], names = data.areas[a].map((g, k) => Mp.bname(data, a, k));
    data.areas[0].forEach(g => masterAll(st, data.byGroup[g])); st.areasDone = 1; st.open = [0, a];
    const at = () => Mp.scene(st, data, T).v.plots.find(p => p.a === a && p.k === 0);
    assert.ok(!at().sign && !at().body);
    const lifted = Rw.unlock.render({ state: st, data, today: T }, { n: 1 });
    names.forEach(n => assert.ok(!lifted.includes(n), n));
    const w = data.byGroup[gid][0], card = () => Pl.render({ run: S.startRun(st, data, T, seeded(5), [{ w: w.w, type: 'intro' }]), data, state: st });
    const f0 = globalThis.fetch; globalThis.fetch = () => new Promise(() => {});
    try {
      assert.ok(!card().includes('class="pic"'), 'the New word card keeps the building back');
      masterAll(st, data.byGroup[gid].slice(1, 2));
      assert.ok(at().sign && at().body); assert.ok(card().includes('class="pic"'));
    } finally { globalThis.fetch = f0; }
  });
  test('village signs: on grown buildings most boards hang clear of the ground', () => {
    const sign = allSigns('12'), low = [];
    let n = 0;
    for (const L of [10, 15, 20]) for (const p of Art.hamlet({ done: 19, lv: Art.AREAS.map(() => [L, L, L, L, L]), sign }).plots) {
      const b = p.sign; if (b.tight) continue;
      n++; if (b.y + b.h / 2 + 1 > b.gy + 3) low.push(L + ' ' + p.id); // gy: the ground under the board
    }
    assert.ok(low.length < n * 0.2, low.length + ' of ' + n + ' boards reach into the ground: ' + low.slice(0, 8).join(', '));
  });
  test('village signs: no sign touches the fog, at every stage of the island', () => {
    const sign = allSigns('12'), bad = [];
    const mixes = [0, 4, 12, 20].map(L => Art.AREAS.map(() => [L, L, L, L, L])).concat([1, 2].map(s => Art.AREAS.map((_, i) => [0, 1, 2, 3, 4].map(k => Math.floor(R3(i, k, s) * 21)))));
    for (let done = 0; done < 19; done++) for (const lv of mixes) {
      const v = Art.hamlet({ done, lv, sign });
      assert.ok(v.clouds.length > 0);
      for (const p of v.plots.filter(p => p.n)) {
        const b = p.sign, pts = b.P.concat(b.arm || []);
        if (pts.some(([x, y]) => v.clouds.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r))) bad.push('done ' + done + ' ' + p.id + ' lv' + p.n);
      }
    }
    assert.deepStrictEqual([...new Set(bad)].slice(0, 12), []);
  });
  test('first area: its lane is still ground and leads into the barn\'s yard; liquids elsewhere still flow', () => {
    const v = Art.hamlet({ done: 0 }), first = v.env, all = Art.hamlet({ done: 20 }).env;
    assert.ok(!/style="animation:envflow/.test(first), 'nothing in the first area slides');
    assert.ok(!first.includes('mask="url(#ft0)"') && v.trails.svg.includes('fill="#CFA36A"') && Art.ENVS.green.geo(v.beside(0)).worn.length === 1, 'a yard under the centre building, in the lane\'s colours');
    assert.ok(/style="animation:envflow/.test(all), 'flowing liquids keep moving');
  });
  // each next area beside an open one, as the game allows
  const nbOf = a => Object.fromEntries(Object.entries(Art.SIDES).map(([s, d]) => [s, Art.CELLS.findIndex(c => c[0] === Art.CELLS[a][0] + d[0] && c[1] === Art.CELLS[a][1] + d[1])]));
  const orders = [...Array(5)].map((_, n) => { const rnd = seeded(97 + n * 31), o = [0]; while (o.length < 20) { const can = Art.AREAS.map((_, b) => b).filter(b => !o.includes(b) && o.some(a => Object.values(nbOf(a)).includes(b))); o.push(can[Math.floor(rnd() * can.length)]); } return o; });
  const centre = a => { const c = Art.CELLS[a], cu = (c[0] + c[1]) / 2 * Art.STEP, cv = (c[1] - c[0]) / 2 * Art.STEP; return [355 + (cu - cv) * 62, 630 + (cu + cv) * 34]; };
  const uvOf = (a, x, y) => { const [cx, cy] = centre(a); return [((x - cx) / 62 + (y - cy) / 34) / 2, ((y - cy) / 34 - (x - cx) / 62) / 2]; };
  test('area links: every link stays on open ground or runs out to sea; nothing reaches into fog, in any opening order', () => {
    const bad = [];
    for (const open of orders) for (let done = 0; done < 20; done++) {
      const v = Art.hamlet({ done, open }), fog = new Set(open.slice(done + 1));
      const wins = [...v.links.matchAll(/<clipPath id="lk[^"]*"><path d="M([^"]+)z"/g)];
      if (done) assert.ok(wins.length, 'links are windows onto the areas\' own lines');
      for (const m of wins) for (const [x, y] of m[1].split('L').map(p => p.split(' ').map(Number))) {
        if ([...fog].some(f => { const [u, w] = uvOf(f, x, y); return Math.max(Math.abs(u), Math.abs(w)) < 1.24; })) bad.push(open.join(',') + ' done ' + done + ' at ' + x + ',' + y);
      }
    }
    assert.deepStrictEqual(bad.slice(0, 5), []);
  });
  test('area links: every pair of open neighbours is linked from both sides, a liquid only meets a liquid, and the look depends on which areas are open, not the order', () => {
    const bad = [], seen = new Map();
    for (const open of orders) for (let done = 0; done < 20; done++) {
      const on = open.slice(0, done + 1), land = b => b >= 0 && on.includes(b) ? Art.AREAS[b].land : b < 0 ? 'sea' : 'fog';
      for (const a of on) {
        const nb = Object.fromEntries(Object.entries(nbOf(a)).map(([s, b]) => [s, land(b)])), mine = Art.ENVS[Art.AREAS[a].land].edges(nb);
        const native = Art.ENVS[Art.AREAS[a].land].edges(Object.fromEntries(Object.keys(nb).map(k => [k, 'fog']))); // what it draws with every side in fog
        for (const [s, b] of Object.entries(nbOf(a))) {
          if (b < 0 || !on.includes(b)) { if ((mine[s] || []).some(e => !e.mouth && !e.coast && !native[s])) bad.push((a + 1) + ' ' + s + ': an open-only link toward ' + nb[s]); continue; }
          const theirs = Art.ENVS[Art.AREAS[b].land].edges(Object.fromEntries(Object.entries(nbOf(b)).map(([k, c]) => [k, land(c)])))[{ 'u-': 'u+', 'u+': 'u-', 'v-': 'v+', 'v+': 'v-' }[s]] || [];
          if (!mine[s] || !mine[s].length) bad.push((a + 1) + ' ' + s + ' to ' + (b + 1) + ': no link');
          if ((mine[s] || []).some(e => e.water) && !theirs.some(e => e.water)) bad.push((a + 1) + ' ' + s + ' to ' + (b + 1) + ': water into dry ground');
        }
      }
      const key = on.slice().sort((p, q) => p - q).join(','), v = Art.hamlet({ done, open }), look = v.env + v.links + JSON.stringify(v.posts);
      if (done < 19 && seen.has(key) && seen.get(key) !== look) bad.push('order changes the look of ' + key); else seen.set(key, look);
    }
    assert.deepStrictEqual([...new Set(bad)].slice(0, 8), []);
  });
  test('area links: no lamp post where two dry lanes run together or where nothing crosses, one beside a pier, and the drawn posts are the lit ones', () => {
    const v = Art.hamlet({ done: 1, open: [0, 1] }), mid = [Math.round(355 - 77.5), Math.round(630 - 42.5)]; // the first area and the wharf share its back-left edge: their lanes run straight on into each other
    const on = (p, [x, y]) => Math.abs((p[0] - mid[0]) * 34 + (p[1] - mid[1]) * 62) < 80 && Math.hypot(p[0] - mid[0], p[1] - mid[1]) < 60 && (p[0] !== x || p[1] !== y); // on that edge, off the spot
    const f = Art.hamlet({ done: 0, open: [0, 1] }); // the wharf still in fog: no path crosses, so no post stands there
    assert.ok(!v.posts.some(p => on(p, mid) || (p[0] === mid[0] && p[1] === mid[1])), 'no post between them');
    assert.ok(v.trails.list.some(t => t.a === 0 && t.b === 1) && !f.trails.list.some(t => t.b === 1), 'one worn path joins them, and none while the other is in fog');
    assert.deepStrictEqual(f.posts, []); assert.strictEqual(v.posts.length, 1, 'one at the wharf\'s pier');
  });
  test('area joins: every line that reaches a border has its link there, no lamp post stands on a line or on scenery, and no link window leaves its border', () => {
    const bad = [], halfT = w => w / 2 / 0.843 / 70.7, OPP = { 'u-': 'u+', 'u+': 'u-', 'v-': 'v+', 'v+': 'v-' };
    for (const open of orders) for (let done = 0; done <= 20; done += done < 4 ? 1 : 3) {
      const v = Art.hamlet({ done, open }), on = open.slice(0, done + 1), land = b => b >= 0 && on.includes(b) ? Art.AREAS[b].land : b < 0 ? 'sea' : 'fog';
      const ends = a => Art.ENVS[Art.AREAS[a].land].edges(Object.fromEntries(Object.entries(nbOf(a)).map(([s, b]) => [s, land(b)])));
      const tag = open.join(',') + ' done ' + done + ': ';
      for (const a of on) for (const [s, es] of Object.entries(ends(a))) es.forEach((e, i) => {
        if (e.stones || !e.water && land(nbOf(a)[s]) !== 'sea') return; // worn paths join dry ground, with no window
        if (e.worn && e.coast) { const S = Art.SIDES[s]; if (!v.trails.list.some(t => t.a === a && t.p.some(q => { const [u, w] = uvOf(a, q[0], q[1]); return (S[2] ? w : u) * S[3] > 1.25; }))) bad.push(tag + 'a worn road stops short of its jetty'); return; }
        const id = 'lk' + a + s.replace('+', 'p').replace('-', 'm') + (v.links.includes('"lk' + a + s.replace('+', 'p').replace('-', 'm') + '_0"') ? '' : i) + '_0', m = v.links.match(new RegExp('<clipPath id="' + id + '"><path d="M([^"]+)z"'));
        if (!m) return ['', 0, i].some(n => v.links.includes('"lk' + a + s.replace('+', 'p').replace('-', 'm') + n + '_f"')) ? 0 : bad.push(tag + 'no link for area ' + (a + 1) + ' ' + s); // where it widens into a wider neighbour, or ends in the grass, that is its link
        const sea = land(nbOf(a)[s]) === 'sea';
        for (const [x, y] of m[1].split('L').map(p => p.split(' ').map(Number))) { // a window sits on the road; only a pier or a river mouth goes beyond it
          const [u, w] = uvOf(a, x, y), d = 1.25 - (Art.SIDES[s][2] ? w : u) * Art.SIDES[s][3];
          if (d > 0.36 || d < (sea ? -0.65 : -0.021)) bad.push(tag + 'area ' + (a + 1) + ' ' + s + ' window at ' + d.toFixed(2));
        }
      });
      for (const [x, y] of v.posts) {
        const sides = on.flatMap(a => Object.keys(Art.SIDES).map(s => { const [u, w] = uvOf(a, x, y), S = Art.SIDES[s]; return { a, s, d: Math.abs(1.25 - (S[2] ? w : u) * S[3]), t: S[2] ? u : w }; })).filter(q => q.d < 0.03 && Math.abs(q.t) < 1.2); // posts stand on whole pixels
        if (!sides.length) bad.push(tag + 'post off every border at ' + x + ',' + y);
        for (const q of sides) {
          const b = nbOf(q.a)[q.s], all = (ends(q.a)[q.s] || []).concat(b >= 0 && on.includes(b) ? ends(b)[OPP[q.s]] || [] : []);
          if (all.some(e => Math.abs(q.t - e.t) < (e.stones ? 0.12 : halfT(e.layers[0][1]) + 0.05))) bad.push(tag + 'post on a line at ' + x + ',' + y);
        }
      }
      if (/NaN/.test(v.env + v.links + v.ops.map(o => o.d).join(''))) bad.push(tag + 'something is drawn nowhere (NaN)');
      // what moves along a line comes and goes inside its area, clear of the border road, the links and a pier, so none of them ever cuts it
      const walkers = [...v.env.matchAll(/<animateMotion [^>]*path="([^"]+)"\/><animate attributeName="opacity"/g)];
      if (walkers.length !== (v.env.match(/<animateMotion/g) || []).length) bad.push(tag + 'a walker that does not fade at its ends');
      for (const m of walkers) for (const p of m[1].matchAll(/(-?[\d.]+) (-?[\d.]+)(?=[CL]|$)/g)) {
        const r = Math.min(...on.map(a => Math.max(...uvOf(a, +p[1], +p[2]).map(Math.abs))));
        if (r > 0.84) bad.push(tag + 'a walker reaches ' + r.toFixed(2) + ' from its centre');
      }
    }
    assert.deepStrictEqual([...new Set(bad)].slice(0, 8), []);
    const v = Art.hamlet({ done: 1, open: [1, 0] }); // the wharf's boardwalk: it ends square toward fog, a pier toward the sea
    assert.ok(!Art.ENVS.wharf.edges({ 'u-': 'sea', 'u+': 'green', 'v-': 'fog', 'v+': 'sea' })['v-'] && Art.ENVS.wharf.edges({ 'v-': 'fog', 'v+': 'sea' })['v+'][0].pier);
    assert.ok(!/id="lk1vm/.test(v.links) && /id="lk1vp0_0"/.test(v.links), 'only its pier runs past the border');
  });
  test('procession: on every shape of its road each candle is dark up to the middle and lit from there to the end, by day and by night, with nobody under a building or the middle ground', () => {
    const a = Art.AREAS.findIndex(A => A.land === 'mount'), [cx, cy] = centre(a), shapes = new Set();
    const frames = (css, id) => { const at = css.indexOf('@keyframes ' + id + '{'); return [...css.slice(at + id.length + 12, css.indexOf('}}', at) + 1).matchAll(/([\d.]+)%\{([^}]*)\}/g)].map(m => [+m[1], m[2]]); };
    const near = Object.keys(Art.SIDES).map(s => Art.CELLS.findIndex(c => c[0] === Art.CELLS[a][0] + Art.SIDES[s][0] && c[1] === Art.CELLS[a][1] + Art.SIDES[s][1])).filter(b => b >= 0);
    for (let set = 0; set < 1 << near.length; set++) for (const lv of [0, 1, 10, 20]) {
      const open = [a, ...near.filter((b, i) => set >> i & 1)], v = Art.hamlet({ done: open.length - 1, open, lv: Art.AREAS.map(() => [lv, lv, lv, lv, lv]) }), tag = open + ' at ' + lv, t = v.torches[0];
      const ins = Object.keys(Art.ENVS.mount.edges(v.beside(a))).filter(s => s !== 'v+'); shapes.add(ins.join());
      assert.strictEqual(v.marches.length, ins.length, tag + ': one way in from each lane'); assert.strictEqual(v.torches.length, 1);
      assert.ok(v.env.includes(t.css), 'the night keeps the day\'s time'); const ops = v.ops.filter(o => o.st === 'raw' && o.d.includes('mch' + a)).map(o => o.d).join('');
      assert.ok(ops && !v.env.includes('class="mch"') && !v.links.includes('class="mch"'), tag + ': walkers stand over the ground, among the buildings');
      const count = d => (d.match(/<g style="animation:mch\d+_\dl /g) || []).length; assert.strictEqual(count(ops), count(t.flames.map(f => f.d).join('')), tag + ': a flame at night for each by day');
      v.marches.forEach((p, r) => {
        for (const [x, y] of p) {
          assert.ok(Math.max(...uvOf(a, x, y).map(Math.abs)) <= (x > cx ? 0.84 : 1.2), tag + ': comes in clear of the border road, and goes no further than the shore');
          assert.ok(Math.abs(x - cx) / 33 + Math.abs(y - cy) / 18 > 1.05, tag + ': round the centre building, not through it');
        }
        const e = p[p.length - 1]; assert.ok(uvOf(a, e[0], e[1])[1] > 1.1, tag + ': walks on to the end of the road');
        const id = 'mch' + a + '_' + r, way = frames(t.css, id + 'p').map(([k, f]) => [k, +/\((-?[\d.]+)px/.exec(f)[1]]), lit = frames(t.css, id + 'l'), mid = way.find(q => q[1] <= cx + 0.05)[0];
        assert.ok(way.every(([k, x]) => k < mid ? x > cx : x < cx + 0.1), tag + ': passes the middle once');
        assert.ok(lit.every(([k, f]) => (k <= mid + 0.02) === f.includes('scale(0)')), tag + ': lit once past the middle, and never out again');
      });
    }
    assert.deepStrictEqual([...shapes].sort(), ['v-', 'v-,u+']);
  });
  test('footpaths: every standing building has a way to its area\'s lane, over open ground only, and none is laid before its building', () => {
    const bad = new Set(), behind = new Set(), all = n => Art.AREAS.map((_, a) => [0, 1, 2, 3, 4].map(k => typeof n === 'function' ? n(a, k) : n)), everyone = Art.AREAS.map((_, a) => a);
    const near = (p, a, b) => { const L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L)) : 0; return Math.hypot(p[0] - a[0] - (b[0] - a[0]) * t, p[1] - a[1] - (b[1] - a[1]) * t); };
    assert.ok(!Art.hamlet({ done: 19, open: everyone, lv: all(0) }).ways.length, 'bare ground has no paths');
    for (const [name, lv] of [['level 1', all(1)], ['level 5', all(5)], ['level 12', all(12)], ['level 20', all(20)], ['some', all((a, k) => (a + k) % 3 ? 3 + (a * 5 + k * 7) % 17 : 0)]]) {
      const st = { done: 19, open: everyone, lv, sign: allSigns('12') }, v = Art.hamlet(st);
      assert.deepStrictEqual(Art.hamlet(st).ways, v.ways, 'a redraw keeps the paths');
      for (const A of v.areas) {
        const a = A.i, [cx, cy] = centre(a), plots = v.plots.filter(p => p.a === a), built = plots.filter(p => p.n), ways = v.ways.filter(w => +w.id.split('-')[0] === a);
        const G = Art.ENVS[Art.AREAS[a].land].geo(Object.fromEntries(Object.entries(nbOf(a)).map(([s, b]) => [s, b < 0 ? 'sea' : Art.AREAS[b].land]))), px = q => [cx + (q[0] - q[1]) * 62, cy + (q[0] + q[1]) * 34];
        const lost = built.filter(p => !ways.some(w => w.id === p.id));
        if (lost.length) bad.add(name + ': no way for ' + lost.map(p => p.id));
        for (const w of ways) {
          const own = plots.find(p => p.id === w.id);
          if (!own || !own.n) { bad.add(name + ': a path before its building at ' + w.id); continue; }
          for (let k = 1; k < w.p.length; k++) for (let t = 0; t <= 1; t += 0.125) { // along it, past the stretch that leaves its own walls
            const x = w.p[k - 1][0] + (w.p[k][0] - w.p[k - 1][0]) * t, y = w.p[k - 1][1] + (w.p[k][1] - w.p[k - 1][1]) * t, [u, q] = uvOf(a, x, y);
            if (Math.max(Math.abs(u), Math.abs(q)) > 1.26) bad.add(name + ': ' + w.id + ' leaves its area');
            for (const p of plots) if (p !== own && Math.abs(x - p.x) / 62 + Math.abs(y - p.y) / 34 < (p.n ? 0.3 : 0.7)) bad.add(name + ': ' + w.id + ' crosses ' + (p.n ? 'the building' : 'the empty lot') + ' at ' + p.id);
            for (const L of G.wet) for (let i = 1; i < L.p.length; i++) if (near([x, y], px(L.p[i - 1]), px(L.p[i])) < L.w / 2 - 6) bad.add(name + ': ' + w.id + ' crosses water or lava');
            for (const p of built) { const s = p !== own && p.sign && p.sign.box; if (s && x > s[0] && x < s[2] && y > s[1] && y < s[3]) behind.add(name + ': ' + w.id + ' runs behind the sign of ' + p.id); } // its own hangs by its own door
          }
        }
      }
    }
    assert.deepStrictEqual([...bad].slice(0, 8), []);
    assert.ok(behind.size <= 3, 'behind another building\'s sign only as a last resort: ' + [...behind]); // 475 paths here, three with no other way
  });
  test('footpaths: the windmill\'s leaves by its own front door, and full grown among full neighbours its yard needs none', () => {
    const way = (n, o) => { const v = Art.hamlet({ done: 1, open: [0, 1], lv: [[n, o, o, o, o], [0, 0, 0, 0, 0]], sign: allSigns('10') }), p = v.plots.find(q => q.id === '0-0'), w = v.ways.find(q => q.id === '0-0').p; return w.map(q => [q[0] - p.x, q[1] - p.y]); };
    for (let n = 1; n <= 20; n++) for (const o of [0, 10, 20]) assert.ok(Math.abs(way(n, o)[0][0]) < 1, `level ${n} beside ${o}: starts ${way(n, o)[0][0].toFixed(1)} off the middle`);
    const w = way(20, 20); assert.ok(w.every((q, i) => !i || q[0] < w[i - 1][0] + 2 && q[0] > -30), 'out by the door and over to the yard, no hook round it: ' + JSON.stringify(w));
  });
  const both = await import('../js/art.js?paths'); (await import('../js/art2.js')).install(both);
  test('night: every light sits on something drawn, on both sides, at every size and damaged or not; none shines through what stands before it, and no light is strewn on the ground', () => {
    const wind = (ps, x, y) => { let w = 0; for (const p of ps) for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[j], [c, d] = p[i]; if ((b <= y) !== (d <= y) && x < a + (y - b) * (c - a) / (d - b)) w += d > b ? 1 : -1; } return w !== 0; }; // as SVG fills it: a hoop has a hole
    const polys = d => both.shapes(d).map(s => s.p), raw = d => [...d.matchAll(/ d="([^"]+)"/g)].flatMap(m => polys(m[1])), bad = new Set();
    for (const isle of [0, 1]) for (const n of [1, 5, 10, 15]) for (const w of [0, 2]) {
      const lit = {}, worn = {}, epics = {}, sign = {}; both.AREAS.forEach((_, a) => { epics[a] = 'lit'; for (let k = 0; k < 5; k++) { lit[a + '-' + k] = 1; sign[a + '-' + k] = ['12', '#fff', '#000']; if (w) worn[a + '-' + k] = w; } });
      const v = both.hamlet({ isle, done: isle ? 39 : 19, open: both.AREAS.map((_, i) => i), lv: both.AREAS.map(() => [n, n, n, n, n]), lit, worn, epics, sign, bridge: 'built' }), ops = {}; for (const id in v.parts) ops[v.parts[id].at] = [id, v.parts[id].ops];
      v.depth.forEach((t, i) => { if (!t.lit) return; const [id, own] = ops[i] || ['a prop', null], ink = own ? own.filter(o => typeof o.d === 'string' && !['sh', 'lb', 'end'].includes(o.st)).map(o => o.st === 'raw' ? raw(o.d) : polys(o.d)) : [polys(t.body)];
        for (const l of Mp.lights(t, own || [])) { const p = polys(l.d); let all = 0, on = 0; for (let a = 0.5; a < 6; a++) for (let b = 0.5; b < 6; b++) { const x = l.b[0] + (l.b[2] - l.b[0]) * a / 6, y = l.b[1] + (l.b[3] - l.b[1]) * b / 6; if (!wind(p, x, y)) continue; all++; if (ink.some(q => wind(q, x, y))) on++; } if (on < all * 0.5) bad.add(id + ' level ' + n); }
      });
      for (const g of v.glows) assert.ok((v.links + v.env).includes(g.d) && !/a[\d.]+ [\d.]+ 0 1 0/.test(g.s), 'a stream shines where it is drawn, with no dots on it');
    }
    assert.deepStrictEqual([...bad], []);
    const t = { lit: 'M0 0L4 0L4 4L0 4z' }, op = (st, d) => ({ st, d }), roof = 'M-9 -9L9 -9L9 9L-9 9z';
    assert.deepStrictEqual(Mp.lights(t, [op('k', t.lit), op('#C2361B', roof)])[0].over, [roof], 'a roof drawn over a window hides its light');
    assert.deepStrictEqual(Mp.lights(t, [op('#C2361B', roof), op('k', t.lit)])[0].over, [], 'one drawn before it does not');
  });
  await test('night: no light shines through the fog in front of it', async () => {
    const { resolveObjectURL } = require('buffer'), st = store.blank(); st.open = [0, 1, 4, 6]; st.areasDone = 3; [0, 1, 4, 6].forEach(a => masterAll(st, areaWords(a)));
    const s = Mp.scene(st, data, T), v = s.halves[0].v, night = await resolveObjectURL(s.halves[0].night).text(), free = night.slice(night.lastIndexOf('</mask>')).replace(/<g mask=.*?<\/g>/g, ''); let hid = 0;
    v.depth.forEach(t => t.lit && t.lit.match(/M[^M]*/g).forEach(d => { const [x0, y0, x1, y1] = Mp.reach(d), x = (x0 + x1) / 2, y = (y0 + y1) / 2; if (v.areas.some(A => A && A.state === 'fog' && A.y + 34 > t.y && v.depth.some(f => !f.lit && Math.abs(f.y - A.y - 34) < 1 && Math.abs(f.x - A.x) < 1 && Art.shapes(f.body).some(q => Art.inside(q.p, x, y))))) { hid++; assert.ok(!free.includes(d), 'a light at ' + x + ' ' + y + ' shows on a cloud'); } }));
    assert.ok(hid > 0, 'some light stands behind the fog');
    const ends = Art.shapes(v.glows[0].s.match(/ d="([^"]+)" fill=/)[1])[0].p, [mx, my, mw, mh] = night.match(/<mask id="m0" maskUnits="userSpaceOnUse" x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"/).slice(1).map(Number);
    assert.ok(v.glows.length === 1 && ends.every(([x, y]) => x > mx + 20 && y > my + 20 && x < mx + mw - 20 && y < my + mh - 20), 'the lava shines all the way out to its end in the sea');
  });
  test('layout: no building, epic, prop or sign covers another on screen, on both sides, at every size a building has', () => {
    const G = 2, bad = [], all = Art.AREAS.map((_, i) => i), ids = all.flatMap(a => [0, 1, 2, 3, 4].map(k => a + '-' + k));
    const cells = polys => {
      const out = new Set();
      for (const P of polys) {
        const xs = P.map(q => q[0]), ys = P.map(q => q[1]);
        for (let y = Math.ceil(Math.min(...ys) / G); y * G <= Math.max(...ys); y++) for (let x = Math.ceil(Math.min(...xs) / G); x * G <= Math.max(...xs); x++) if (Art.inside(P, x * G, y * G)) out.add(x * 5000 + y);
      }
      return out;
    };
    for (const isle of [0, 1]) for (const L of [1, 5, 10, 15]) { // a building's drawing changes at these levels only
      const v = both.hamlet({ isle, bridge: 'built', done: isle ? 39 : 19, open: all, lv: all.map(() => [L, L, L, L, L]), epics: Object.fromEntries(all.map(a => [a, 1])), sign: Object.fromEntries(ids.map(id => [id, [String(L), '']])) });
      const near = (o, t) => Math.abs(o.x - t.x) < 1 && Math.abs(o.y - t.y) < 1, things = v.depth.filter(t => t.body).map(t => {
        const p = v.plots.find(q => q.n && near(q, t)), e = v.epics.find(q => near(q, t));
        return { id: p ? p.id : e ? 'epic ' + e.a : 'prop', x: t.x, y: t.y, c: cells(Art.shapes(t.body).map(s => s.p)) };
      });
      v.plots.forEach(p => { if (p.sign) things.push({ id: 'sign ' + p.id, of: p.id, x: p.sign.x, y: p.sign.y, c: cells([p.sign.P]) }); });
      things.forEach((p, i) => things.slice(i + 1).forEach(q => {
        if (p.id === q.id || p.of === q.id || q.of === p.id || Math.abs(p.x - q.x) > 140 || Math.abs(p.y - q.y) > 190) return; // a sign hangs on its own building
        const [a, b] = p.c.size < q.c.size ? [p, q] : [q, p]; let n = 0;
        for (const c of a.c) if (b.c.has(c)) n++;
        if (n > 3 && n > a.c.size * 0.06) bad.push('level ' + L + ': ' + p.id + ' and ' + q.id + ' ' + Math.round(100 * n / a.c.size) + '%'); // outlines may just touch
      }));
    }
    assert.deepStrictEqual(bad, []);
  });
  test('art: every building at every stage and damage state is a whole drawing that stays by its plot, and never shrinks to a stub as it levels', () => {
    const lv = n => both.AREA_GROUPS.map(() => [n, n, n, n, n]), all = both.AREA_GROUPS.map((g, i) => i), size = {}, bad = [];
    for (const isle of [0, 1]) for (const [n, w] of [[1, 0], [1, 1], [5, 0], [5, 2], [5, 4], [10, 0], [10, 2], [10, 4], [15, 0], [15, 2], [15, 4]]) {
      const v = both.hamlet({ isle, done: isle ? 39 : 19, open: all, lv: lv(n), groups: both.AREA_GROUPS, worn: w ? Object.fromEntries(all.flatMap(a => [0, 1, 2, 3, 4].map(k => [a + '-' + k, w]))) : {}, epics: { bridge: { won: true } } });
      for (const p of v.plots) {
        const ops = v.parts[p.id].ops.filter(o => typeof o.d === 'string'), name = p.group + ' level ' + n + ' damage ' + w;
        if (ops.some(o => /NaN|undefined|Infinity/.test(o.d))) { bad.push(name + ': broken path'); continue; }
        const pts = ops.filter(o => !['clip', 'end', 'raw', 'sh'].includes(o.st)).flatMap(o => both.shapes(o.d)).flatMap(s => s.p), xs = pts.map(q => q[0] - p.x), ys = pts.map(q => q[1] - p.y);
        const [l, r, u, d] = [-Math.min(...xs), Math.max(...xs), -Math.min(...ys), Math.max(...ys)];
        if (l > 66 || r > 66 || u > 112 || d > 36) bad.push(name + ': outgrows its plot ' + [l, r, u, d].map(Math.round));
        if (l + r < 8 || u + d < 8) bad.push(name + ': draws too little');
        if (!w) { const was = size[p.id]; if (was && (l + r) * (u + d) < was * 0.4) bad.push(name + ': smaller than the stage before'); size[p.id] = (l + r) * (u + d); }
      }
    }
    assert.deepStrictEqual(bad, []);
  });
  test('village centres: every area has a yard round its centre building, its neighbours\' paths lead into it, and nothing loose stands about', () => {
    for (const isle of [0, 1]) for (const n of [1, 5, 12, 15, 20]) {
      const v = both.hamlet({ isle, done: isle ? 39 : 19, open: both.AREAS.map((_, i) => i), lv: both.AREAS.map(() => [n, n, n, n, n]) }), lost = v.plots.filter(p => p.n && !v.ways.some(w => w.id === p.id));
      assert.deepStrictEqual(lost.map(p => p.id), [], 'level ' + n + ': every building has a way to its yard');
      const ink = [...v.trails.svg.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(m => [+m[1], +m[2]]), len = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
      for (const w of v.ways.filter(w => w.p.length > 1 && len(w.p.slice(1)) >= 5)) { // each way the game lists is one it draws, all along
        assert.ok(w.in, 'level ' + n + ': no path drawn for ' + w.id);
        for (const [x, y] of w.p.slice(1)) assert.ok(ink.some(q => Math.hypot(q[0] - x, q[1] - y) < 12), 'level ' + n + ': the path of ' + w.id + ' is not where it is listed');
      }
      for (const { i } of v.areas.filter(Boolean)) {
        const E = both.ENVS[both.AREAS[i].land], G = E.geo(v.beside(i)), hub = G.yards.filter(h => !h.wet && Math.hypot(...h.h.slice(0, 2)) < 0.1);
        assert.strictEqual(hub.length, 1, both.AREAS[i].land + ' has one yard');
        for (const p of G.props) assert.ok(/plank|bridge|slab|gate/.test(p[2]) || [[-0.26, 0.42], [-0.32, 0.48]].some(q => q.includes(p[0]) && q.includes(p[1])), both.AREAS[i].land + ': a loose ' + p[2]);
      }
    }
  });
  test('worn paths: open neighbours are joined, and no path runs under a building or into water, whatever stands there; the hold\'s lanes stop clear of the moat\'s round end', () => {
    for (const isle of [0, 1]) for (const n of [1, 8, 20]) {
      const v = both.hamlet({ isle, done: isle ? 39 : 19, open: both.AREAS.map((_, i) => i), lv: both.AREAS.map(() => [n, n, n, n, n]) }), G = v.ground().geo;
      assert.ok(v.trails.list.filter(t => t.b >= 0).length > 20 && !/NaN|undefined/.test(v.trails.svg));
      for (const t of v.trails.list) for (const [x, y] of t.p) {
        assert.ok(!v.plots.some(p => p.girth && Math.abs(y - p.y) < p.girth[Math.round((x - p.x) / 3) + 40]), `${t.a}-${t.b} level ${n}: under a building`);
        assert.ok(![t.a, t.b].some(a => a >= 0 && G[a].wet.some(([p, q, X, Y, r]) => { const L = X * X + Y * Y, f = L ? Math.max(0, Math.min(1, ((x - p) * X + (y - q) * Y) / L)) : 0; return Math.hypot(x - p - X * f, y - q - Y * f) < r; })), `${t.a}-${t.b} level ${n}: in the water`);
      }
    }
    const H = Art.ENVS.hold.geo({ 'u-': 'mount', 'u+': 'agora', 'v-': 'mount', 'v+': 'sea' }), moat = H.wet[0];
    assert.strictEqual(H.dry.length, 2); for (const L of H.dry) { const e = L.p[L.p.length - 1]; assert.ok(Math.hypot((e[0] - e[1]) * 62, (e[0] + e[1]) * 34) > moat.w / 2 + L.w / 2, 'a lane of the hold ends clear of the moat'); }
  });
  test('coast: an open area\'s ground runs right to the sand on every side that faces the sea', () => {
    let sides = 0;
    for (const isle of [0, 1]) {
      const v = both.hamlet({ isle, done: isle ? 39 : 19, open: both.AREAS.map((_, i) => i) }), turf = both.shapes(v.coast.turf).map(s => s.p), own = [...v.env.matchAll(/<path clip-path="url\(#turf\)" d="([^"]+)"/g)].flatMap(m => both.shapes(m[1]).map(s => s.p));
      const on = (list, x, y) => list.some(p => both.inside(p, x, y));
      v.areas.forEach(A => Object.entries(both.SIDES).forEach(([s, d]) => {
        if (both.CELLS.some((c, i) => both.AREAS[i].isle === isle && c[0] === both.CELLS[A.i][0] + d[0] && c[1] === both.CELLS[A.i][1] + d[1])) return;
        sides++;
        for (let t = -0.8; t < 0.85; t += 0.1) { // the last bit at a corner is the grass between two areas
          const at = o => { const [u, w] = d[2] ? [t, o * d[3]] : [o * d[3], t]; return [A.x + (u - w) * 62, A.y + (u + w) * 34]; };
          let o = 1.1; while (on(turf, ...at(o + 0.02))) o += 0.02;
          assert.ok(on(own, ...at(o)), `area ${A.i} ${s}: grass between its ground and the sand`);
        }
      }));
    }
    assert.ok(sides > 20, sides + ' coast sides');
  });
  test('ground: no grass shows between two open areas, whichever of their neighbours are open, and none lies over an area it only meets at a corner', () => {
    let pairs = 0;
    for (const isle of [0, 1]) for (const skip of [0, 2, 3]) { // skip: every so many areas still under cloud
      const open = both.AREAS.map((_, i) => i).filter(i => both.AREAS[i].isle < isle || both.AREAS[i].isle === isle && !(skip && i % skip === 1)), v = both.hamlet({ isle, done: open.length - 1, open });
      const turf = both.shapes(v.coast.turf).map(s => s.p), own = [...v.env.matchAll(/<path clip-path="url\(#turf\)" d="([^"]+)"/g)].map(m => both.shapes(m[1]).map(s => s.p)), on = (list, p) => list.some(q => both.inside(q, ...p));
      const areas = v.areas.filter(A => A && A.state !== 'fog' && both.AREAS[A.i].isle === isle); assert.strictEqual(own.length, areas.length);
      areas.forEach((A, k) => {
        const at = (u, w) => [A.x + (u - w) * 62, A.y + (u + w) * 34], nb = v.beside(A.i);
        Object.entries(both.SIDES).forEach(([s, d]) => {
          if (nb[s] === 'sea' || nb[s] === 'fog') return;
          pairs++;
          for (let t = -1.2; t < 1.25; t += 0.1) for (const o of [1.1, 1.15, 1.2, 1.25]) { const p = d[2] ? at(t, o * d[3]) : at(o * d[3], t); if (on(turf, p)) assert.ok(own.some(g => on(g, p)), `area ${A.i} ${s}: grass between it and its neighbour`); }
        });
        for (const u of [-1.1, 1.1]) for (const w of [-1.1, 1.1]) own.forEach((g, j) => assert.ok(j === k || !on(g, at(u, w)), `area ${areas[j].i}'s ground lies over area ${A.i}`));
      });
    }
    assert.ok(pairs > 120, pairs + ' sides');
  });
  test('wharf: crates splash into the sea until its shipyard stands, and only then does a ship call for them', () => {
    const k = Art.AREA_GROUPS[1].indexOf(Art.ENVS.wharf.ship), wharf = lv => Art.hamlet({ done: 1, open: [0, 1], lv: [[5, 5, 5, 5, 5], lv] }).links;
    assert.ok(k >= 0, 'the wharf has its shipyard');
    const none = wharf([0, 0, 0, 0, 0]), others = wharf([0, 1, 2, 3, 4].map(i => i === k ? 0 : 20)), yard = wharf([0, 1, 2, 3, 4].map(i => i === k ? 1 : 0));
    for (const l of [none, others]) assert.ok(!l.includes('class="ship"') && l.includes('type="scale"'), 'no ship, a splash');
    assert.ok(yard.includes('class="ship"') && !yard.includes('type="scale"'), 'a ship, no splash');
    assert.ok(!Art.AREAS.some((A, a) => a !== 1 && (Art.ENVS[A.land] || {}).ship), 'only the wharf has one');
  });
  test('first area: the sheep roam it on legs, graze, and at every stage of the village keep to open ground, off the signs, apart, and in front of or behind things rightly', () => {
    const bad = new Set(), reach = {}, inside = Art.inside, sign = allSigns('12');
    const frames = (css, id) => { const at = css.indexOf('@keyframes ' + id + '{'); return [...css.slice(at + id.length + 12, css.indexOf('}}', at) + 1).matchAll(/([\d.]+)%\{transform:([^}]*)\}/g)].map(m => [+m[1], m[2]]); };
    const first = l => Art.AREAS.map((_, a) => a ? [0, 0, 0, 0, 0] : l), all = n => [n, n, n, n, n];
    const stages = [['empty', all(0)], ['one', [0, 0, 1, 0, 0]], ['some', [5, 0, 0, 15, 10]], ...[1, 5, 10, 15, 20].map(n => ['level ' + n, all(n)]), ['cracked', all(10), { worn: 2 }], ['fallen', all(5), { worn: 4 }],
      ['epic', all(10), { epics: { 0: 'lit' } }], ['next, grown', all(20), { done: 1, epics: { 0: 'lit' } }], ['next', all(10), { done: 1, epics: { 0: 'dark' } }], ['grown', all(20), { done: 6, epics: { 0: 'lit' } }], ['open', all(10), { done: 20 }],
      ...[1, 5, 10, 15, 20].flatMap(b => [['barn ' + b, [0, 0, b, 0, 0]], ['barn ' + b + ' among grown', [20, 20, b, 20, 20]], ['barn ' + b + ', next', [20, 20, b, 20, 20], { done: 1, epics: { 0: 'lit' } }]])]; // the barn's own plot is the third
    assert.strictEqual(Art.AREA_GROUPS[0][2], 'grex'); const herd = lv => 2 + [5, 10, 15].filter(n => lv >= n).length;
    for (const [name, lv, o = {}] of stages) {
      const each = n => Object.fromEntries([0, 1, 2, 3, 4].map(k => ['0-' + k, n])), st = { done: o.done || 0, cur: o.done ? all(0) : lv, lv: first(lv), sign, epics: o.epics, worn: o.worn && each(o.worn) };
      const v = Art.hamlet(st), css = v.env.slice(v.env.lastIndexOf('<style>')), [cx, cy] = centre(0), T = +/fl0_0p ([\d.]+)s linear/.exec(css)[1], ways = [], fail = w => bad.add(name + ': ' + w);
      if (!o.done) assert.ok(!v.env.includes('animateMotion'), 'nothing slides along the lane');
      assert.strictEqual(css, Art.hamlet(st).env.slice(v.env.lastIndexOf('<style>')), 'a redraw keeps their way');
      const plots = v.plots.filter(p => p.n), board = plots.map(p => { const at = 'M' + Math.round((p.sign.x - p.sign.w / 2) * 10) / 10 + ' '; return v.ops.findIndex(q => q.st === 'p' && q.d.startsWith(at)); });
      const things = v.depth.filter(d => d.body && Math.abs(d.x - cx) < 240 && Math.abs(d.y - cy) < 200).map(d => ({ y: d.y, P: Art.shapes(d.body).map(s => s.p) }));
      assert.strictEqual(v.flock.length, herd(lv[2]), name + ': one more sheep at each new look of the barn');
      for (const id of v.flock.map(f => f.id)) {
        const pos = frames(css, id + 'p').map(([t, m]) => [t, ...m.match(/-?[\d.]+/g).map(Number)]), copies = v.ops.map((q, i) => [i, q.st === 'raw' && (q.d.match(new RegExp(id + 'z\\d+')) || [])[0]]).filter(q => q[1]).map(([i, c]) => [i, frames(css, c)]), way = [];
        const go = frames(css, id + 'w'), late = +new RegExp(id + 'p [^}]*- ([\\d.]+)s\\)').exec(css)[1], step = (list, t) => list.filter(f => f[0] <= t).pop()[1];
        assert.ok(frames(css, id + 'h').some(f => f[1] !== 'none') && css.includes('skewX('), 'heads graze and legs step');
        for (let s = 0; s < T; s += 0.5) {
          const t = (s + late) % T / T * 100, k = pos.findIndex((p, i) => p[0] <= t && pos[i + 1][0] > t), a = pos[k], b = pos[k + 1], f = (t - a[0]) / (b[0] - a[0]), x = a[1] + (b[1] - a[1]) * f, y = a[2] + (b[2] - a[2]) * f, [u, w] = uvOf(0, x, y);
          const moving = Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.2, on = copies.filter(c => step(c[1], t) === 'none');
          way.push([x, y]);
          const at = v.flock[ways.length].at(s + 300 * T); if (Math.hypot(at[0] - x, at[1] - y) > 0.3) fail('is not where a tap would look for it');
          if (go.length && moving !== (step(go, t) === 'none') && Math.min(t - a[0], b[0] - t) > 0.05 && (b[0] - a[0]) * T > 40) fail('legs step only while it walks');
          if (moving && Math.abs(b[1] - a[1]) > 3.2 && (b[1] < a[1]) !== (a[3] < 0)) fail('walks backwards');
          if (Math.max(Math.abs(u), Math.abs(w)) > 1.255) fail('off the area');
          if (on.length !== 1) { fail(on.length + ' copies show at once'); continue; }
          if (v.clouds.some(c => Math.hypot(x - c[0], y - c[1]) < c[2] || Math.hypot(x - c[0], y - 7 - c[1]) < c[2])) fail('in the fog');
          if (things.some(d => d.y < y && d.P.some(P => inside(P, x - 4, y) || inside(P, x + 4, y)))) fail('stands on something');
          plots.forEach((p, i) => {
            if (Math.abs(y - p.y) > 0.5 && (on[0][0] > board[i]) !== (y > p.y)) fail('wrong side of ' + p.id);
            const [x0, y0, x1, y1] = p.sign.face; if (y > p.y && x + 8 > x0 && x - 8 < x1 && y > y0 && y - 11 < y1) fail('over the sign of ' + p.id);
          });
        }
        ways.push(way);
      }
      ways.forEach((w, n) => { if (ways.slice(0, n).some(o => w.some((p, i) => Math.hypot(p[0] - o[i][0], p[1] - o[i][1]) < 4))) fail('two run into each other'); });
      const xs = ways.flat().map(p => p[0]); reach[name] = Math.max(...xs) - Math.min(...xs);
    }
    assert.deepStrictEqual([...bad].slice(0, 12), []);
    assert.ok(reach.empty > 180 && reach['level 5'] > 140 && reach['level 10'] > 120, 'they cross the area: ' + JSON.stringify(reach));
  });
  test('first area: sheep that join leave the ways of those already there alone', () => {
    const walk = more => Art.ENVS.green.flock([0, 0], 0, () => true, () => true, [-20, 30], more), css = (w, id) => w.css.match(new RegExp('@keyframes ' + id + '[phwsz]\\d*\\{.*?\\}\\}\\.' + id + '[^}]*\\}', 'g')).join('');
    const few = walk(0), all = walk(3); assert.deepStrictEqual([few.sheep.length, all.sheep.length], [2, 5]);
    for (const id of ['fl0_0', 'fl0_1']) assert.strictEqual(css(few, id), css(all, id));
  });
  test('villagers: one per full, sound building, up to the cap and shared out; they keep off buildings, their fences and animals, signs, fog, sheep and each other, from the door step on, pass rightly in front and behind, and a redraw keeps their way', () => {
    const sign = allSigns('10'), bad = new Set(), inside = Art.inside, at = (o, t) => { t = (t + o.late) % o.T; const k = Math.max(0, o.F.findIndex((f, i) => i && f[0] > t) - 1), a = o.F[k], b = o.F[k + 1]; if (!a[3] && !b[3]) return null; const f = b[0] > a[0] ? Math.min(1, (t - a[0]) / (b[0] - a[0])) : 0; return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, o.gaps.filter(g => g[0] <= t).pop()[1]]; };
    const all = v => { for (const _ of v.people); return v; }, draw = (n, more) => all(Art.hamlet(Object.assign({ done: n - 1, cur: [20, 20, 20, 20, 20], sign, folk: 0 }, more)));
    assert.ok(!Art.hamlet({ done: 1, cur: [20, 20, 20, 20, 20], sign }).folk.length && !all(Art.hamlet({ done: 0, cur: [10, 15, 19, 5, 0], sign, folk: 0 })).folk.length, 'nobody before a building is full');
    assert.ok(!draw(1, { worn: { '0-0': 1 } }).folk.some(f => f.id === '0-0'), 'a cracked building keeps its villager in');
    assert.strictEqual(draw(2).env, draw(2).env);
    const st0 = openAll(store.blank()); st0.open = [0, 1]; st0.areasDone = 1; masterAll(st0, areaWords(0).concat(areaWords(1).filter(w => w.group !== data.areas[1][2])));
    Mp.scene(st0, data, T); masterAll(st0, data.byGroup[data.areas[1][2]]);
    const v1 = all(Mp.scene(st0, data, T).halves[0].v), one = v1.folk.find(f => f.id === '1-2'), when = one.out - (Date.now() / 1000 % 86400 + one.late) % one.T; assert.ok(when > 0 && when < 14, 'a newcomer is first due out of its door just after the first look at its full building: ' + when);
    const born = draw(20, { born: ['7-3', 0] }).folk; assert.ok(born.some(f => f.id === '7-3'), 'a newcomer is among those out');
    assert.ok(new Set(born.map(f => f.id.split('-')[0])).size >= 18, 'shared between the areas');
    for (const n of [1, 2, 3, 6, 20]) {
      const v = draw(n), W = v.folk, fail = w => bad.add(n + ' areas: ' + w), P = v.depth.map(d => ({ y: d.y, x: d.x, S: Art.shapes(d.body).map(s => s.p) })), gaps = v.ops.filter(o => o.folk), sheepT = 250;
      const yard = Object.fromEntries(v.plots.filter(q => v.parts[q.id]).map(q => { const ops = v.parts[q.id].ops, sign = 3; return [q.id, ops.slice(Mp.footing(ops), ops.length - sign).filter(o => typeof o.d === 'string' && o.st !== 'raw' && o.st !== 'sh').flatMap(o => Art.shapes(o.d).map(s => ({ p: s.p, line: o.st === 'ln' || o.st === 'lb' })))]; }));
      const seg = (p, x, y) => p.some((a, k) => { const b = p[k + 1]; if (!b) return false; const X = b[0] - a[0], Y = b[1] - a[1], L = X * X + Y * Y, f = L ? Math.max(0, Math.min(1, ((x - a[0]) * X + (y - a[1]) * Y) / L)) : 0; return Math.hypot(x - a[0] - X * f, y - a[1] - Y * f) < 1; });
      assert.ok(W.length <= 20 && W.length >= Math.min(20, n * 5) * 0.8, n + ' areas: ' + W.length + ' out');
      let about = 0;
      for (let t = 0; t < sheepT; t += 0.5) {
        const now = W.map(o => at(o, t)); about += now.filter(Boolean).length / sheepT / 2;
        now.forEach((p, i) => {
          if (!p) return; const [x, y, g] = p, o = W[i], T = (t + o.late) % o.T, from = o.F.filter(f => !f[3]).sort((a, b) => Math.hypot(a[1] - x, a[2] - y) - Math.hypot(b[1] - x, b[2] - y))[0], away = Math.hypot(from[1] - x, from[2] - y);
          if (v.clouds.some(c => Math.hypot(x - c[0], y - c[1]) < c[2])) fail(o.id + ' in the fog');
          v.plots.forEach(q => { const s = q.sign && q.sign.face; if (s && y > q.y && x + 4 > s[0] && x - 4 < s[2] && y > s[1] && y - 18 < s[3]) fail(o.id + ' over the sign of ' + q.id); });
          if (away > 13) v.plots.forEach(q => { if (Math.abs(q.x - x) < 80 && y > q.y && y < q.y + 60 && (yard[q.id] || []).some(s => s.line ? seg(s.p, x, y) : inside(s.p, x - 1, y - 1) && inside(s.p, x + 1, y - 1))) fail(o.id + ' walks through what stands at ' + q.id + ': ' + Math.round(x) + ' ' + Math.round(y)); });
          if (away > 62) P.forEach(d => { if (Math.abs(d.x - x) < 60 && d.y < y && d.S.some(S => inside(S, x - 2, y - 1) && inside(S, x + 2, y - 1))) fail(o.id + ' stands on something at ' + Math.round(x) + ' ' + Math.round(y)); });
          for (let j = 0; j < i; j++) if (now[j] && Math.abs(now[j][0] - x) < 7 && Math.abs(now[j][1] - y) < 4.5) fail(o.id + ' and ' + W[j].id + ' stacked');
          if (!gaps[g] || !gaps[g].d.includes('fk' + o.id.replace('-', '_') + 'z' + g)) fail(o.id + ' has no copy in its gap');
        });
      }
      assert.ok(about > W.length * 0.4, n + ' areas: only ' + about.toFixed(1) + ' of ' + W.length + ' about at a time');
    }
    assert.deepStrictEqual([...bad].slice(0, 12), []);
  });
  test('village: damaged buildings draw at every level without error', () => {
    for (const L of [1, 5, 10, 15, 20]) for (const n of [1, 2, 4]) {
      const m = {}; Art.AREAS.forEach((_, a) => [0, 1, 2, 3, 4].forEach(k => { m[a + '-' + k] = n; }));
      const st = { done: 20, lv: Art.AREAS.map(() => [L, L, L, L, L]), worn: m };
      assert.strictEqual(Art.hamlet(st).plots.length, 100);
    }
  });
  test('village taps: a tap on a building\'s board or on any part of it that shows picks that building, at every progress level', () => {
    const polys = d => Art.shapes(d).map(s => s.p), inside = Art.inside;
    const R = (i, k, s) => { const x = Math.sin(i * 12.9898 + k * 78.233 + s) * 43758.5453; return x - Math.floor(x); }, bad = [];
    const sign = {}; Art.AREAS.forEach((A, a) => [0, 1, 2, 3, 4].forEach(k => { sign[a + '-' + k] = ['10', '#2A3FDB', '#FFF9E8']; }));
    const mixes = [20, 8, 2].map(L => Art.AREAS.map(() => [L, L, L, L, L])).concat([1, 2].map(s => Art.AREAS.map((_, i) => [0, 1, 2, 3, 4].map(k => Math.floor(R(i, k, s) * 21)))));
    for (const lv of mixes) {
      const v = Art.hamlet({ done: 19, lv, sign }), order = v.plots.slice().sort((p, q) => p.y - q.y), shape = new Map(order.map(p => [p, polys(p.body || '')]));
      const qs = v.secrets.filter(x => !x.found).map(x => ({ id: 's' + x.a, x0: x.x - 14, x1: x.x + 14, y0: x.y, y1: x.y + 22 }));
      // a sign is part of its building's outline, so the board picks its own building wherever nothing stands in front of it
      const pick = (x, y) => { const t = qs.find(r => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1); if (t) return t.id; const b = order.slice().reverse().find(p => shape.get(p).some(P => inside(P, x, y))); return b ? b.id : ''; };
      for (const p of order.filter(p => p.n)) {
        const front = order.slice(order.indexOf(p) + 1).some(o => shape.get(o).some(Q => inside(Q, p.sign.x, p.sign.y)));
        if (!front && pick(p.sign.x, p.sign.y) !== p.id) bad.push(p.id + ' board -> ' + pick(p.sign.x, p.sign.y));
        for (const P of shape.get(p)) for (const [px, py] of P) {
          const x = px * 0.8 + p.x * 0.2, y = py * 0.8 + (p.y - 10) * 0.2; // a point just inside each corner of its drawing
          if (!shape.get(p).some(Q => inside(Q, x, y)) || order.slice(order.indexOf(p) + 1).some(o => shape.get(o).some(Q => inside(Q, x, y)))) continue;
          if (qs.some(r => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1)) continue; // hidden under a secret lot's "?"
          const who = pick(x, y); if (who !== p.id) bad.push(p.id + ' body -> ' + who);
        }
      }
    }
    assert.deepStrictEqual([...new Set(bad)].slice(0, 10), []);
  });
  test('town card: name, number, root and how many words are learned; the word list is closed until See words opens it', () => {
    const st = store.blank(), g = data.areas[0][1], ws = data.byGroup[g]; masterAll(st, ws.slice(0, 4));
    const v = Mp.scene(st, data, T).v, p = v.plots.find(x => x.group === g), show = open => Tn.card(Tn.plotInfo(st, data, p, V.buildingInfo(st, data, g, T), open));
    const shut = show(false), wide = show(true);
    assert.ok(shut.includes('>4/10<') && shut.includes('4 words learned · <button') && shut.includes('aria-expanded="false"') && shut.includes('See words') && /id="famwords" hidden/.test(shut));
    assert.ok(wide.includes('aria-expanded="true"') && wide.includes('Hide words') && !/id="famwords" hidden/.test(wide) && ws.every(w => wide.includes(esc(w.w))));
    assert.ok(![shut, wide].some(h => /Won back|Growing|Damaged/.test(h)));
    st.words[ws[0].w].rl = 1;
    assert.ok(/Damaged/.test(show(false)) && /data-act="repair"/.test(show(false)) && show(false).includes('3 words learned'));
    masterAll(st, ws); st.words = { [ws[0].w]: st.words[ws[0].w] }; assert.ok(show(false).includes('1 word learned'));
    assert.ok(!Tn.card(Tn.epicInfo(store.blank(), data, 0, T)).includes('See words')); // only a building has a list
  });
  const Fx = await R('fx.js'), css = fs.readFileSync(path.join(__dirname, '../css/app.css'), 'utf8');
  test('town map: the picked building is ringed, and only a tap makes it move, over a hole in the image', () => {
    const st = store.blank(); masterAll(st, areaWords(0));
    const { v } = Mp.scene(st, data, T).halves[0], mill = v.plots.find(p => p.group === 'vert');
    assert.ok(!/id="pin"/.test(Tn.render({ state: st, data, today: T })));
    const rest = Mp.live(v, mill.id, ''), own = Mp.live(v, mill.id, 0), actor = Mp.live(v, mill.id, 1), sad = Mp.live(v, mill.id, 'creak'), none = Mp.live(v, '', '');
    assert.ok(rest.ring.includes(Art.YELLOW) && rest.art === '' && !rest.hole && !/class="[^"]*(b-|m-)/.test(rest.ring));
    assert.ok(own.art.includes('m-spin') && own.ring.includes('ring1 away') && own.art.includes('class="b-nudge"') && !/b-|m-/.test(own.ring) && sad.ring.includes('ring1 away') && !rest.ring.includes('away') && !actor.art.includes('class="m ') && actor.art.includes('class="act"') && sad.art.includes('class="b-creak"') && !/class="(m|act)/.test(sad.art));
    assert.deepStrictEqual([none.ring, none.art, none.hole], ['', '', null]);
    const b = v.parts[mill.id].ops, h = own.hole; assert.ok(h[0] < mill.x && h[1] < mill.y - 60 && h[0] + h[2] > mill.x + 30 && h[1] + h[3] > mill.y && b.length);
    for (const p of v.plots.filter(p => p.n)) assert.ok(Mp.live(v, p.id, 0).ring, p.id);
    const [, clip, top] = own.art.match(/^([\s\S]*)<g class="infront">([\s\S]*)$/); // the building and all it moves come after the clouds, over a copy of it in its own place
    assert.ok(clip.includes('<g class="inplace">') && !/m-spin|act"/.test(clip.replace(/<style>[\s\S]*?<\/style>/g, '')) && top.includes('m-spin'));
    const ms = +/MOVE_MS = (\d+)/.exec(fs.readFileSync(path.join(__dirname, '../js/screens/town.js'), 'utf8'))[1];
    for (const px of [0.416, 0.7408, 1, 1.248, 3, 4.1]) { // on whole screen pixels and past the hole by one, or a hairline shows round the redrawn corner
      const { art, hole: [hx, hy, hw, hh] } = Mp.live(v, '0-0', 0, px), [x, y, w, h] = art.match(/id="patch"><rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/).slice(1).map(n => n * px);
      [x, y, x + w, y + h].forEach(n => assert.ok(Math.abs(n - Math.round(n)) < 1e-6, px + ': ' + n));
      assert.ok(Math.min(hx * px - x, hy * px - y, x + w - (hx + hw) * px, y + h - (hy + hh) * px) >= 1, String(px));
    }
    ['infront', 'inplace', 'away'].forEach(n => assert.ok(css.includes(`animation:${n} ${ms / 1000}s`), n));
    st.words[data.byGroup.vert[0].w].rl = 1; assert.ok(!Mp.scene(st, data, T).halves[0].v.parts[mill.id].ops.some(o => o.m), 'the parts of a damaged building stay put');
  });
  // all 120 of an island, epics too, at each of the four sizes
  const threeActs = isle => {
    const rule = n => css.includes('.' + n + '{'), kinds = new Set(), seen = new Map(), first = isle * 20, front = art => art.split('<g class="infront">')[1];
    [1, 5, 10, 15].forEach(lv => { const v = Art.hamlet({ isle, done: 40, open: Art.AREA_GROUPS.map((g, i) => i), lv: Art.AREA_GROUPS.map(() => [lv, lv, lv, lv, lv]), groups: Art.AREA_GROUPS, worn: {}, lit: {}, fresh: {}, epics: Object.fromEntries(Art.EPICS.map((e, a) => [a, 1])) });
      Object.values(v.parts).forEach(p => p.ops.forEach(o => { if (o.m) { kinds.add(o.m.k); assert.ok([o.m.x, o.m.y].every(Number.isFinite), o.m.k); } }));
      const mine = v.plots.filter(p => p.n).map(p => [p.id, p.group]).concat(Array.from({ length: 20 }, (_, i) => ['e' + (first + i), 'e' + (first + i)])); assert.strictEqual(new Set(mine.map(m => m[1])).size, 120);
      mine.forEach(([id, g]) => { assert.strictEqual(Mp.actCount(v, id), 3, g); assert.strictEqual(Art.ACTS[g].length, 3, g);
        const arts = [0, 1, 2].map(n => { const { art, hole } = Mp.live(v, id, n); assert.ok(!/NaN|undefined/.test(art) && /class="(m m-|act")/.test(front(art)), g + ' ' + n + ' at level ' + lv); assert.ok(hole[2] < 420 && hole[3] < 420, g + ' has a sane corner: ' + hole);
          assert.ok(!/class="bit"/.test(art), g + ' has a flight of bits'); return front(art).replace(/<style>[\s\S]*?<\/style>/g, '').replace(/\bact[a-z]?\d+\b/g, ''); });
        assert.strictEqual(new Set(arts).size, 3, g + ' plays the same thing twice at level ' + lv); }); });
    // a damaged building only creaks, sags or sheds dust, however far gone it is
    for (const worn of [1, 2, 4, 9]) { const v = Art.hamlet({ isle, done: 40, open: Art.AREA_GROUPS.map((g, i) => i), lv: Art.AREA_GROUPS.map(() => [10, 10, 10, 10, 10]), groups: Art.AREA_GROUPS, worn: Object.fromEntries(Art.AREA_GROUPS.flatMap((g, a) => g.map((_, k) => [a + '-' + k, worn]))) });
      v.plots.filter(p => p.n).forEach(p => ['', ...Fx.SAD].forEach(f => { const { art, ring } = Mp.live(v, p.id, f); assert.ok(ring && !/NaN|undefined|class="act/.test(art + ring), p.group + ' damaged ' + worn + ' ' + f); })); }
    // no act is another's, on this building or any other; the one-liners that set a building's own marked parts going differ in what they move, and a building has only one
    for (const [g, set] of Object.entries(Art.ACTS)) { const src = set.map(f => f.toString()), own = s => /apply/.test(s); assert.ok(src.filter(own).length < 2, g);
      src.forEach(s => { if (own(s)) return; assert.ok(!seen.has(s), g + ' plays what ' + seen.get(s) + ' plays'); seen.set(s, g); }); }
    const acts = fs.readFileSync(path.join(__dirname, `../art/acts-island${isle + 1}.js`), 'utf8'); kinds.forEach(k => assert.ok(rule('m-' + k) || acts.includes(`a.move('${k}'`), 'm-' + k));
  };
  test('effects: every building and epic of the first island has exactly three acts of its own, all different at every size, and every move marked in the art has its animation', () => {
    threeActs(0); const rule = n => css.includes('.' + n + '{');
    Fx.SAD.forEach(f => assert.ok(rule('b-' + f), f)); assert.ok(rule('b-nudge'));
  });
  test('effects: a tap plays one of the three acts, never the same twice in a row, all as often, and a damaged building only the sad ones', () => {
    const rnd = seeded(3), run = (id, worn, n = 3000) => Array.from({ length: n }, () => Fx.pick(id, 3, worn, rnd)), a = run('t1', false), w = run('t2', true), noRepeat = l => l.every((x, i) => !i || x !== l[i - 1]);
    assert.ok(noRepeat(a) && noRepeat(w)); [0, 1, 2].forEach(n => { const share = a.filter(x => x === n).length / a.length; assert.ok(share > 0.31 && share < 0.36, share); });
    assert.ok(w.every(f => Fx.SAD.includes(f)) && new Set(w).size === 3); assert.strictEqual(Fx.pick('one', 1, false, rnd), 0); assert.strictEqual(Fx.pick('one', 1, false, rnd), 0);
    const b = Array.from({ length: 60 }, () => Fx.vary('t', 3, rnd)); assert.ok(noRepeat(b) && new Set(b).size === 3); assert.ok(noRepeat(Array.from({ length: 20 }, () => Fx.vary('u', 2, rnd))));
    assert.deepStrictEqual(Object.keys(Fx).sort(), ['SAD', 'deal', 'dust', 'pick', 'spray', 'vary'], 'no other effect to reach from a tap');
    assert.ok(/^<svg width="140" height="140"/.test(Fx.spray(-1200, 2900, 0.25, true)) && !Tn.render.toString().includes("layer('spray')"), 'the splash is a small picture wherever it lands');
  });
  await test('tabs: the blue box slides from the last tab, and only when the tab changed', async () => {
    const { nav } = await R('ui.js'); nav('town');
    assert.ok(!/Practice|home/.test(nav('town')) && nav('town').match(/<button/g).length === 4 && !/ go"/.test(nav('town'))); assert.ok(/class="slide go g[01]" style="--n:-1" aria-current/.test(nav('bank'))); assert.ok(!/ go"/.test(nav('bank')));
  });
  const Sx = await R('sfx.js');
  test('sounds: each kind of press has its own, a right answer chimes and one that makes a building whole gets the flourish', () => {
    const st = store.blank(), g = data.areas[0][0], ws = data.byGroup[g]; masterAll(st, ws);
    const ctx = (screen, x = {}) => Object.assign({ state: st, data, today: T, screen }, x), of = (screen, act, x) => Sx.sound(ctx(screen, x), act);
    assert.deepStrictEqual(['tab', 'btab', 'plot', 'fog', 'start', 'words', 'check', 'qclose', 'sound'].map(a => of('town', a)), ['tab', 'tab', 'tok', 'tok', 'tap', 'tap', 'tap', 'tap', '']);
    assert.strictEqual(of('place', 'ans'), 'tap'); // the level test never says right or wrong
    const run = (phase, x = {}, i = 0) => ({ run: { i, items: [Object.assign({ w: ws[0].w, phase }, x), { w: ws[1].w }], answers: [] } });
    const says = (ok, grade, x) => { const c = ctx('play', run('done', x)); c.run.answers.push({ ok, g: grade }); return Sx.outcome(c, 'opt'); };
    for (const a of ['yn', 'opt', 'check']) { assert.strictEqual(of('play', a, run('ask')), null); assert.strictEqual(of('play', a, run('done')), ''); }
    assert.deepStrictEqual([of('play', 'tile', run('ask')), of('play', 'next', run('done')), of('play', 'next', run('done', {}, 1)), of('play', 'hear', run('ask'))], ['tap', 'tap', null, 'tap']);
    assert.deepStrictEqual([says(true), says(false), says(true, sch.Grade.HARD), says(true, undefined, { bld: 'mend' })], ['right', 'wrong', 'wrong', 'build']);
    st.words[ws[3].w].rl = 1; assert.strictEqual(says(true, undefined, { bld: 'mend' }), 'right', 'still cracked elsewhere'); st.words[ws[3].w].rl = 0;
    const reward = { round: false, mastered: [ws[0].w], epic: { won: true, more: [] } };
    assert.strictEqual(of('titles', 'cont', { reward }), 'build'); assert.strictEqual(of('titles', 'cont', { reward: Object.assign({}, reward, { mastered: [] }) }), 'tap');
    delete st.words[ws[5].w]; assert.strictEqual(of('titles', 'cont', { reward }), 'tap', 'not finished yet');
    assert.deepStrictEqual([Sx.outcome(ctx('epicEnd', { reward }), 'next'), Sx.outcome(ctx('titles', { reward }), 'next')], ['build', 'tap']);
  });
  await test('sounds: one voice a press, off is silent and remembered, a context that will not wake is replaced, and no audio is no error', async () => {
    const G = globalThis, was = ['AudioContext', 'localStorage'].map(k => [k, Object.getOwnPropertyDescriptor(G, k)]), made = [], real = Date.now; let now = 1e6, wakes = true;
    const param = () => ({ setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
    class Fake { constructor() { this.state = 'suspended'; this.currentTime = 0; this.starts = 0; this.closed = 0; made.push(this); }
      createGain() { return { gain: param(), connect() {} }; } createOscillator() { return { frequency: param(), connect() {}, start: () => { this.starts++; }, stop() {} }; }
      resume() { if (wakes) this.state = 'running'; return wakes ? Promise.resolve() : new Promise(() => {}); } close() { this.closed++; return Promise.resolve(); } }
    const d = {}, set = (k, value) => Object.defineProperty(G, k, { value, configurable: true, writable: true });
    try {
      Date.now = () => now; set('localStorage', { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = v; } });
      set('AudioContext', undefined); Sx.play('tap'); // no support
      set('AudioContext', class { constructor() { throw new Error('no device'); } }); Sx.play('tap');
      set('AudioContext', Fake); assert.ok(Sx.isOn(), 'on by default');
      Sx.play('tap'); await null; await null; assert.deepStrictEqual([made.length, made[0].starts], [1, 2]); // a note and its overtone
      Sx.play(''); Sx.play(null); assert.strictEqual(made[0].starts, 2);
      Sx.play('right'); assert.strictEqual(made[0].starts, 6);
      Sx.setOn(false); Sx.play('tap'); assert.deepStrictEqual([made[0].starts, d['wordtown.sound'], Sx.isOn()], [6, 'off', false]); Sx.setOn(true);
      made[0].state = 'interrupted'; wakes = false; Sx.play('tap'); now += 1500; wakes = true; Sx.play('tap'); await null; await null;
      assert.deepStrictEqual([made.length, made[0].closed, made[0].starts, made[1].starts], [2, 1, 6, 2]);
    } finally { Date.now = real; was.forEach(([k, p]) => p ? Object.defineProperty(G, k, p) : delete G[k]); }
  });
  await test('sounds: taps and words mix with music; the session is set before any sound, and goes back to ambient after a word', async () => {
    const G = globalThis, keys = ['AudioContext', 'localStorage', 'navigator', 'Audio', 'speechSynthesis', 'SpeechSynthesisUtterance', 'fetch'], was = keys.map(k => [k, Object.getOwnPropertyDescriptor(G, k)]);
    const log = [], set = (k, value) => Object.defineProperty(G, k, { value, configurable: true, writable: true }), took = () => log.splice(0), tick = () => new Promise(r => setTimeout(r));
    const param = () => ({ setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
    let type = 'auto', off = false, player, refuse = false, land;
    const audioSession = { get type() { return type; }, set type(t) { if (t !== type) log.push(t); type = t; } }, iPhone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)';
    const fresh = f => import(pathToFileURL(path.join(__dirname, '..', 'js', f)).href + '?mix'); // its own copy of the module, loaded with the fakes in place
    try {
      set('navigator', { audioSession, userAgent: iPhone }); set('localStorage', { getItem: () => off ? 'off' : null, setItem() {} });
      set('AudioContext', class { constructor() { log.push('context'); this.state = 'suspended'; this.currentTime = 0; } createGain() { return { gain: param(), connect() {} }; }
        createOscillator() { return { frequency: param(), connect() {}, start() {}, stop() {} }; } resume() { log.push('resume'); this.state = 'running'; return Promise.resolve(); } close() { return Promise.resolve(); } });
      set('Audio', class { constructor() { player = this; } play() { log.push(this.src.startsWith('data:') ? 'silent' : 'word'); return refuse ? Promise.reject(new Error('no')) : Promise.resolve(); } pause() { log.push('pause'); } });
      set('SpeechSynthesisUtterance', class { constructor(t) { this.text = t; } }); set('speechSynthesis', { getVoices: () => [], addEventListener() {}, cancel() {}, speak(u) { log.push('say ' + u.text); } });
      set('fetch', () => new Promise(r => { land = () => r({ ok: true, blob: async () => new Blob(['x'], { type: 'audio/mpeg' }) }); }));
      const Sf = await fresh('sfx.js'); type = 'auto'; took();
      off = true; Sf.play('tap'); assert.deepStrictEqual(took(), [], 'switched off');
      off = false; set('navigator', { userAgent: iPhone }); Sf.play('tap'); assert.deepStrictEqual(took(), [], 'an old iPhone stays quiet');
      set('navigator', { userAgent: 'Mozilla/5.0 (Macintosh) Safari', maxTouchPoints: 5 }); Sf.play('tap'); assert.deepStrictEqual(took(), [], 'an old iPad too');
      set('navigator', { audioSession, userAgent: iPhone }); Sf.play('tap'); await tick(); assert.deepStrictEqual(took(), ['ambient', 'context', 'resume']);
      Sf.play('tab'); assert.deepStrictEqual(took(), [], 'no silent clip, no speech, no new session');
      type = 'auto'; const Au = await fresh('audio.js'); assert.deepStrictEqual(took(), ['ambient'], 'set as the app loads');
      let then = 0; Au.play('w', false, 'w', () => { then++; }); assert.deepStrictEqual(took(), ['silent', 'say '], 'unlocked inside the tap, still ambient');
      land(); await tick(); await tick(); assert.deepStrictEqual(took(), ['transient', 'word']);
      Sf.play('tap'); assert.strictEqual(type, 'transient', 'a tap leaves the word alone');
      player.onended(); assert.deepStrictEqual([took(), then], [['ambient'], 1]);
      Au.play('w', false, 'w'); assert.deepStrictEqual(took(), ['transient', 'word']); Au.stop(); assert.deepStrictEqual(took(), ['pause', 'ambient']);
      refuse = true; Au.play('w', false, 'w'); await tick(); assert.deepStrictEqual(took(), ['transient', 'word', 'ambient', 'say w']); refuse = false;
      Au.play('v', false, 'v'); assert.deepStrictEqual(took(), [], 'unlocked once only'); Au.stop();
      set('navigator', { userAgent: iPhone }); took(); Au.play('w', false, 'w'); assert.deepStrictEqual(took(), ['word'], 'words still play without sessions');
    } finally { was.forEach(([k, p]) => p ? Object.defineProperty(G, k, p) : delete G[k]); }
  });
  test('sheep taps: four acts of their own, each with its sound, drawn in the sheep\'s place while its walk goes on', () => {
    const st = store.blank(); masterAll(st, areaWords(0)); const { v } = Mp.scene(st, data, T).halves[0], { EWE } = Art.KIT.env;
    assert.strictEqual(EWE.length, 4); assert.strictEqual(new Set(EWE.map(a => a.say)).size, 4);
    for (const a of EWE) assert.ok(a.ms >= 600 && a.ms <= 1500 && Sx.SOUNDS[a.say].notes.every(([, at, len]) => (at + len) * 1000 <= a.ms + 60), a.say);
    for (const clock of [0, 40, 90]) for (const one of Mp.flockAt(v, clock)) EWE.forEach((a, n) => {
      const { art, hole: [x, y, w, h] } = Mp.baa(v, one, n, 2, clock), others = v.flock.filter(f => f !== one.sheep);
      assert.ok(!/NaN|undefined/.test(art) && art.includes(a.art) && !art.includes(one.sheep.body) && others.every(f => art.includes(f.body)), 'only the tapped one');
      assert.ok(one.x - x > 30 && x + w - one.x > 30 && one.y - y > 30 && y + h - one.y > 10);
    });
    const rnd = seeded(5), run = Array.from({ length: 400 }, () => Fx.deal('t', 4, rnd));
    run.forEach((x, i) => { assert.ok(!i || x !== run[i - 1], 'never twice running'); if (i % 4 === 0) assert.strictEqual(new Set(run.slice(i, i + 4)).size, 4); });
    assert.ok(new Set(Array.from({ length: 100 }, (_, i) => run.slice(i * 4, i * 4 + 4).join(''))).size > 10, 'shuffled');
  });
  test('a right answer pops, a wrong one does not', () => {
    const w = data.words[0]; assert.ok(sheet({ ok: true, title: 'x', word: w }).includes('class="yay y')); assert.ok(!sheet({ ok: false, title: 'x', word: w }).includes('yay'));
  });
  test('answer card: every building at every level fits inside the card', () => {
    const out = [];
    for (const g of data.groups) for (let lv = 1; lv <= 20; lv++) for (const worn of [0, 2, 5]) {
      const svg = Art.familyLandmarkPicture(g.id, { lv, worn, vb: '70 4 160 124' }).replace(/<clipPath.*?<\/clipPath>/g, '');
      for (const m of svg.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) if (+m[1] < 70 || +m[1] > 230 || +m[2] < 4 || +m[2] > 128) { out.push(g.id + ' ' + lv); break; }
    }
    assert.deepStrictEqual(out, []);
  });
  test('town badges: the number always shows; its colour says not started, growing, complete or damaged', () => {
    const b = (x = {}) => Mp.badge(Object.assign({ size: 10, mastered: 0, worn: 0, level: 0 }, x));
    const st = [b(), b({ mastered: 4, level: 8 }), b({ mastered: 10, level: 20 }), b({ mastered: 8, worn: 2, level: 20 })];
    assert.deepStrictEqual(st.map(x => x.text), ['0/10', '4/10', '10/10', '8/10']);
    assert.deepStrictEqual(st.map(x => x.state.split(' ')[0]), ['Not', 'Growing', 'Complete', 'Damaged']);
    assert.strictEqual(b({ size: 12, mastered: 5, level: 8 }).text, '5/12');
    const lum = c => { const v = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    for (const x of st) { const [l1, l2] = [lum(x.bg), lum(x.color)].sort((p, q) => q - p); assert.ok((l1 + 0.05) / (l2 + 0.05) >= 4.5, x.state + ' contrast'); }
  });
  test('town pan: the centre stays over the island and the card follows the nearest open area, never a fog one', () => {
    const as = [{ i: 0, x: 100, y: 200, state: 'cur' }, { i: 1, x: 300, y: 200, state: 'fog' }, { i: 2, x: 200, y: 600, state: 'done' }];
    assert.deepStrictEqual(Mp.clampPan(as, -50, 900), [100, 600]);
    assert.deepStrictEqual(Mp.clampPan(as, 250, 300), [250, 300]);
    assert.strictEqual(Mp.nearestArea(as, 290, 210), 0);
    assert.strictEqual(Mp.nearestArea(as, 210, 500), 2);
  });
  test('town zoom: between the whole map and 4x, and the map point under the fingers stays under them', () => {
    const as = [{ i: 0, x: 100, y: 200, state: 'cur' }, { i: 1, x: 300, y: 200, state: 'fog' }, { i: 2, x: 200, y: 600, state: 'done' }];
    const vb = [0, 0, Art.W, Art.H];
    assert.strictEqual(Mp.zoomLimit(0.1, 390, 600, vb), Math.min(390 / Art.W, 600 / Art.H));
    const far = [-1000, 0, 2000, 1000], box = z => Mp.panBox(z, 400, 600, far).map(p => [p.x, p.y]); // the whole map fits at 0.2
    for (const z of [0.4, 0.75, 2]) { const [a, b] = Mp.panBox(z, 400, 600, far); assert.ok(a.x === -1000 && b.x === 1000 && a.y <= 0 && b.y >= 1000); } // zoomed in, every corner can be reached
    assert.deepStrictEqual(box(0.2), [[0, 500], [0, 500]]); assert.deepStrictEqual(box(0.16), box(0.2)); // all of it in view: it sits in the middle
    const land = [{ i: 0, y: 200 }, { i: 19, y: 1000 }, { i: 20, y: 900 }, { i: 39, y: 1500 }], y = (x, y, z = 0.75) => Math.round(Mp.shore(land, [x, y, z], 400, 800)[1]);
    assert.deepStrictEqual([y(500, 0, 0.75), y(500, 600, 0.75), y(500, 5000, 0.75)], [550, 600, 860]); // only a strip of sea past the near shore
    assert.deepStrictEqual([y(-900, 0, 0.75), y(-900, 5000, 0.75)], [1250, 1360]); // and past the far one
    assert.strictEqual(y(500, 0, 0.2), y(500, 5000, 0.2)); // all the land in view: it sits in the middle
    assert.strictEqual(y(500, y(500, 0, 0.75), 0.75), y(500, 0, 0.75)); // a second look never moves it
    const seen = (z, to) => { const c = Mp.reachable(land, [500, to, z], 400, 800, far)[1]; return [c - 416 / z, c + 384 / z]; }, whole = seen(0.2, 500); // the top and bottom of the screen on the map
    for (const z of [0.2, 0.3, 0.5, 0.75, 1, 2, 4]) assert.ok(seen(z, -1e5)[0] <= whole[0] + 1 && seen(z, 1e5)[1] >= whole[1] - 1, 'what shows with the whole map in view can be zoomed in on at ' + z);
    assert.strictEqual(y(500, y(500, 0, 1.5), 1.5), y(500, 0, 1.5));
    assert.strictEqual(Mp.zoomLimit(5, 390, 600, vb), 4);
    assert.strictEqual(Mp.zoomLimit(1.3, 390, 600, vb), 1.3);
    assert.deepStrictEqual(Mp.panZoom(as, [200, 400], 1, 2, [50, 0], [50, 0]), [225, 400, 2]);
    assert.deepStrictEqual(Mp.panZoom(as, [200, 400], 1, 1, [0, 0], [30, -20]), [170, 420, 1]); // a drag
    assert.deepStrictEqual(Mp.panZoom(as, [100, 600], 0.5, 0.5, [0, 0], [100, -100]), [100, 600, 0.5]); // clamped
  });
  test('store: autoplay setting defaults on, and old saves without it get the default', () => {
    assert.strictEqual(store.blank().auto, true);
    const old = store.blank(); delete old.auto; old.xp = 7;
    const m = store.migrate(JSON.parse(JSON.stringify(old)));
    assert.strictEqual(m.auto, true); assert.strictEqual(m.xp, 7);
    const off = store.blank(); off.auto = false;
    assert.strictEqual(store.migrate(JSON.parse(JSON.stringify(off))).auto, false); // an export with it off imports off
  });
  test('play: autoplay says the word on most screens, never giving a gap or a fake away', () => {
    const a = (phase, type, real) => Pl.autoClips({ phase, type, q: { real } });
    assert.deepStrictEqual(a('intro'), ['word', 'ex']);
    for (const t of ['quickfire', 'pick', 'listen']) for (const ph of ['ask', 'done']) assert.deepStrictEqual(a(ph, t), ['word'], t + ' ' + ph);
    for (const t of ['gap', 'root']) { assert.deepStrictEqual(a('ask', t), []); assert.deepStrictEqual(a('done', t), ['word']); }
    assert.deepStrictEqual(a('ask', 'realfake', true), []); assert.deepStrictEqual(a('done', 'realfake', true), ['word']);
    assert.deepStrictEqual(a('done', 'realfake', false), []);
  });
  test('stats: the last 7 days of mastered words come from each word\'s md, compared with the 7 before once both are full; reviews due tomorrow', () => {
    const st = openAll(store.blank()), ws = data.words.slice(0, 6), show = () => St.render({ state: st, data, today: T });
    masterAll(st, ws); st.days[T - 3] = { sessions: 1 };
    [T, T, T - 6, T - 7, T - 13, T].forEach((d, i) => { st.words[ws[i].w].md = d; });
    Object.assign(st.words[ws[5].w], { rl: 1 }); // broken: not mastered now
    const w = St.masteredWeek(st, data, T);
    assert.deepStrictEqual([w.days.map(x => x.n), w.days[6].d, w.sum, w.before, w.from], [[1, 0, 0, 0, 0, 0, 2], T, 3, 2, T - 3]);
    assert.ok(show().includes('+3') && show().includes('>Today<') && !show().includes('7 days before'));
    st.days[T - 12] = { sessions: 1 }; assert.ok(!show().includes('7 days before'));
    st.days[T - 13] = { sessions: 1 }; assert.ok(show().includes('1 more than the 7 days before'));
    const pages = () => show().split('scroll-snap-align').length - 1, dm = d => new Date(d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).replace('Sept', 'Sep');
    assert.strictEqual(pages(), 2); assert.ok(show().includes(`+2</span>`) && show().includes(`${dm(T - 13)} – ${dm(T - 7)}`) && show().includes(`>${dm(T - 9)}<`) && !show().includes(`>${dm(T - 6)}<`)); // older days are dates, the last 7 stay weekdays
    st.days[T - 14] = { sessions: 1 }; assert.strictEqual(pages(), 3);
    assert.ok(!St.render({ state: store.blank(), data, today: T }).includes('data-act="week"')); // a first week has nothing to scroll to
    assert.strictEqual(St.masteredWeek(store.blank(), data, T).sum, 0); assert.ok(St.render({ state: store.blank(), data, today: T }).includes('+0'));
    learn(st, data.words.slice(10, 13)); st.words[data.words[10].w].due = T + 1; st.words[data.words[11].w].due = T - 2; st.words[data.words[20].w] = { k: 1, due: T };
    assert.strictEqual(St.dueTomorrow(st, data, T), 2);
    st.open = [data.areaOf[data.words[10].group]]; assert.strictEqual(St.dueTomorrow(st, data, T), [10, 11].filter(i => st.open.includes(data.areaOf[data.words[i].group])).length); // the fog's reviews wait
  });
  test('collection: shows every quill level already reached and none beyond it', () => {
    const st = store.blank(); st.quillBest = 3;
    const h = Col.render({ state: st, data, today: T });
    assert.deepStrictEqual(['Level 1', 'Level 3', 'Level 4'].map(x => h.includes('>' + x + '<')), [true, true, false]);
  });
  test('play: a session loads every word\'s audio when it starts, so autoplay plays inside the tap', () => {
    const urls = [], f0 = globalThis.fetch; globalThis.fetch = u => { urls.push(String(u)); return new Promise(() => {}); };
    try {
      const st = Object.assign(store.blank(), { open: [1] }), run = S.startRun(st, data, 100, () => 0.3);
      Pl.render({ run, data, state: st });
      const ws = [...new Set(run.items.map(x => x.w).filter(w => data.byW[w]))];
      for (const w of ws) assert.ok(urls.includes('audio/' + encodeURIComponent(w) + '.mp3'), w);
    } finally { globalThis.fetch = f0; }
  });
  test('data: every word has its own memory hook of at most 10 words', () => {
    const ws = data.words;
    assert.strictEqual(new Set(ws.map(w => w.hook)).size, ws.length);
    for (const w of ws) assert.ok(w.hook && w.hook.trim().split(/\s+/).length <= 10, w.w + ': ' + w.hook);
  });
  test('play: a miss on a hooked word shows its memory hook instead of the example and Root; a correct answer and an unhooked word don\'t', () => {
    const f0 = globalThis.fetch; globalThis.fetch = () => new Promise(() => {});
    const card = (w, ok) => {
      const st = store.blank(), run = S.startRun(st, data, T, seeded(5), [{ w, type: 'gap' }]), ctx = { run, data, state: st };
      Pl.render(ctx);
      Object.assign(run.items[0], { phase: 'done', ok, pick: ok ? w : run.items[0].q.opts.find(o => !o.ok).w });
      return Pl.render(ctx).split('<div class="sheet"')[1];
    };
    try {
      const w = data.byW.egregious, plain = data.words.find(x => x !== data.byW.egregious && x.parts), hook = (h, x) => [h.includes('Memory hook'), !!x.hook && h.includes(esc(x.hook)), h.includes('Root ·'), h.includes(esc(x.ex))];
      const miss = card(w.w, false);
      assert.deepStrictEqual(hook(miss, w), [true, true, false, false]);
      assert.ok(miss.indexOf('Memory hook') > miss.indexOf('class="res no"') && miss.indexOf('Memory hook') < miss.indexOf(esc(w.m)), 'hook sits right under the verdict');
      assert.deepStrictEqual(hook(card(w.w, true), w), [false, false, true, true]);
      const kept = plain.hook;
      delete plain.hook;
      try { assert.deepStrictEqual(hook(card(plain.w, false), plain), [false, false, true, true]); } finally { plain.hook = kept; }
    } finally { globalThis.fetch = f0; }
  });
  test('reward: words mastered this session group by building, most first', () => {
    const g = data.groups[0].id, h = data.groups[1].id, wg = data.byGroup[g].map(w => w.w), wh = data.byGroup[h].map(w => w.w);
    assert.deepStrictEqual(Rw.byBuilding([wh[0], wg[0], wg[1]], data), [{ gid: g, words: [wg[0], wg[1]] }, { gid: h, words: [wh[0]] }]);
  });
  test('store: saves round-trip; unreadable saves are kept, not overwritten', () => {
    const mem = { d: {}, getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = v; } };
    const st = store.blank(); st.xp = 42; store.save(st, mem);
    assert.strictEqual(store.load(mem).xp, 42);
    mem.d[store.KEY] = '{oops';
    assert.strictEqual(store.load(mem).xp, 0);
    assert.ok(Object.keys(mem.d).some(k => k.startsWith(store.KEY + '.unreadable.')));
    assert.throws(() => store.migrate({ nope: 1 }));
  });
  test('store: a session in progress survives a reload and is cleared when it ends', () => {
    const mem = { d: {}, getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
    const st = store.blank(), run = S.startRun(st, data, T, seeded(5));
    S.answerItem(run, st, true); run.i++;
    store.saveRun(run, mem);
    assert.deepStrictEqual(store.loadRun(mem), JSON.parse(JSON.stringify(run)));
    const it = { w: 'abject', type: 'type', phase: 'ask', q: { before: 'a', after: 'b' } }; // saved mid-session by v6 to v8
    store.saveRun({ items: [it, { ...it, phase: 'done', ok: false, typed: 'abjekt' }] }, mem);
    const [ask, done] = store.loadRun(mem).items;
    assert.deepStrictEqual([ask.type, ask.q, done.type, done.pick, done.q.opts.length], ['gap', undefined, 'gap', 'abjekt', 1]);
    store.saveRun(null, mem);
    assert.strictEqual(store.loadRun(mem), null);
  });

  const Q = await R('quill.js');
  const playDay = (st, d) => { const run = S.startRun(st, data, d, seeded(d)); run.items.length = 1; S.answerItem(run, st, true); return S.finish(run, st, data, d); };
  test('quill: streak to level, from no streak to past day 1000', () => {
    assert.deepStrictEqual([0, 1, 7, 999, 1000, 5000].map(Q.quillLevel), [0, 1, 7, 99, 100, 100]);
    for (let L = 1; L <= 100; L++) { assert.ok(Q.DAY[L] > Q.DAY[L - 1]); assert.strictEqual(Q.quillLevel(Q.DAY[L]), L); assert.strictEqual(Q.quillLevel(Q.DAY[L] - 1), L - 1); }
    assert.strictEqual(Q.daysToNext(0, 0), 1);
    assert.strictEqual(Q.daysToNext(100, 1200), 0);
    assert.strictEqual(Q.nextText(7, 7), (Q.DAY[8] - 7) + ' day' + (Q.DAY[8] - 7 === 1 ? '' : 's') + ' to next upgrade');
  });
  test('quill: every level renders, and the home badge draws only the level reached', () => {
    for (let L = 1; L <= 100; L++) { assert.ok(Q.badge(L).includes('aria-label="Level ' + L + '"')); assert.ok(Q.badge(L, true).startsWith('<svg')); }
    assert.ok(Q.quillHtml(0, true).includes(' mute') && Q.quillHtml(0, true).includes('aria-label="Level 1"'));
    const u = Q.unlockHtml(6, 7);
    assert.ok(u.includes('Level 6"') && u.includes('Level 7"') && !/Level ([89]|\d\d)"/.test(u));
  });
  test('quill: the header quill shows the streak card\'s level and the day count, and a plain quill with no streak', () => {
    const st = store.blank(), text = h => h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    assert.strictEqual(text(Q.streakChip(st, T)), 'No streak Mumbler'); assert.ok(Q.streakChip(st, T).includes(' mute'));
    st.days[T] = { sessions: 1 }; assert.strictEqual(text(Q.streakChip(st, T)), '1 day Mumbler');
    st.days[T - 1] = { sessions: 1 }; st.quillBest = 5; assert.strictEqual(text(Q.streakChip(st, T)), '2 days Mumbler'); assert.ok(/aria-label="Streak quill, 2-day streak\. Mumbler"/.test(Q.streakChip(st, T)));
    assert.ok(Q.streakChip(st, T).includes('data-act="quill"'));
    assert.ok(!Q.streakChip(st, T).includes('newdot') && /, something new"/.test(Q.streakChip(st, T, true)) && Q.streakChip(st, T, true).includes('newdot'));
  });
  test('quill: the streak sheet shows how far the next title is, and says when there is none', () => {
    const st = store.blank(), at = xp => { st.xp = xp; return Q.quillSheet(st, T, '<p>rows</p>'); }, wide = h => +h.match(/class="bar "><i style="width:([\d.]+)%/)[1];
    assert.ok(/Next title<\/span><span[^>]*>Grunter</.test(at(0)) && at(0).includes('Title 1 of 120') && at(0).includes(X.need(2) + ' XP to go')); assert.strictEqual(wide(at(0)), 0);
    const lo = X.need(11), hi = X.need(12), mid = at((lo + hi) / 2); assert.ok(mid.includes('Crossword Dabbler') && mid.includes('Title 11 of 120') && mid.includes((hi - lo) / 2 + ' XP to go')); assert.strictEqual(wide(mid), 50);
    assert.strictEqual(wide(at(hi)), 0);
    for (const xp of [X.need(120), X.need(120) + 5000]) { const h = at(xp); assert.ok(h.includes('Top title') && h.includes(X.fmt(xp) + ' XP<') && !/Next title|to go|undefined|NaN/.test(h)); assert.strictEqual(wide(h), 100); }
    assert.ok(mid.indexOf('<p>rows</p>') > 0 && mid.indexOf('<p>rows</p>') < mid.indexOf('>Close<'));
  });
  test('quill: the level-up is reported once, on the streak day that reaches it', () => {
    const st = store.blank();
    assert.deepStrictEqual(playDay(st, T).quill, { from: 0, to: 1 });
    assert.strictEqual(playDay(st, T).quill, null); // second session the same day
    assert.deepStrictEqual(playDay(st, T + 1).quill, { from: 1, to: 2 });
    for (let d = T + 2; d < T + 8; d++) playDay(st, d);
    const ups = []; for (let d = T + 8; d < T + 20; d++) { const q = playDay(st, d).quill; if (q) ups.push(q.to); }
    assert.deepStrictEqual(ups, ups.filter((v, i) => ups.indexOf(v) === i)); // no level twice
    assert.strictEqual(st.quillBest, Q.quillLevel(K.streak(st, T + 19)));
  });
  test('quill: quillBest only rises, and the switch picks drop-back or keep-best', () => {
    const st = store.blank();
    for (let d = T; d < T + 12; d++) playDay(st, d);
    const best = st.quillBest;
    assert.strictEqual(best, Q.quillLevel(12));
    assert.strictEqual(C.QUILL_KEEP_BEST, false);
    const gap = T + 20, r = playDay(st, gap); // the streak broke: back to 1
    assert.strictEqual(st.quillBest, best);
    assert.strictEqual(K.streak(st, gap), 1);
    assert.strictEqual(Q.shownLevel(st, 1), 1);
    assert.deepStrictEqual(r.quill, { from: 0, to: 1 });
    C.QUILL_KEEP_BEST = true;
    try {
      assert.strictEqual(Q.shownLevel(st, 1), best);
      assert.strictEqual(playDay(st, gap + 1).quill, null); // level 2 is below the best: no upgrade
      assert.strictEqual(st.quillBest, best);
    } finally { C.QUILL_KEEP_BEST = false; }
  });
  test('store: a saved run naming a word no longer in the list is dropped', () => {
    const w = data.words[0].w, fake = data.fakes[0];
    assert.strictEqual(store.runFits({ items: [{ w, type: 'gap' }, { w: fake, type: 'realfake', real: false }] }, data), true);
    assert.strictEqual(store.runFits({ items: [{ w, type: 'gap' }, { w: 'somniloquy', type: 'pick' }] }, data), false);
    assert.strictEqual(store.runFits(null, data), false);
  });
  test('quill: old saves load with quillBest 0, and it survives an export round trip', () => {
    const old = store.blank(); delete old.quillBest;
    assert.strictEqual(store.migrate(JSON.parse(JSON.stringify(old))).quillBest, 0);
    const st = store.blank(); st.quillBest = 9;
    assert.strictEqual(store.migrate(store.parseSave(JSON.stringify(st))).quillBest, 9);
  });

  const g0 = data.areas[0][0], bw = data.byGroup[g0], one = (st, w, ok, day, run = S.startRun(st, data, day, seeded(day), [{ w: w.w, type: 'gap' }])) => { run.i = run.items.findIndex(it => it.w === w.w); S.answerItem(run, st, ok); return run.items[run.i]; };
  test('cracks: missing a mastered word breaks it and cracks its building at once; the building keeps its level', () => {
    const st = store.blank(); masterAll(st, bw);
    const it = one(st, bw[0], false, T + 30);
    assert.deepStrictEqual([it.bld, st.words[bw[0].w].rl, sch.status(st.words[bw[0].w])], ['crack', 1, 'learning']);
    const b = V.buildingInfo(st, data, g0, T + 30);
    assert.deepStrictEqual([b.worn, b.mastered, b.level], [1, bw.length - 1, 20]);
    assert.strictEqual(one(st, bw[0], false, T + 31).bld, undefined); // already broken: no second crack
  });
  test('cracks: damage follows broken words (1 cracks, 2-3 roof hole, 4+ half fallen), on every building, and opened areas stay open', () => {
    const pic = (g, d) => Art.familyLandmarkPicture(g, Object.assign({ lv: 20 }, d)).replace(/wtc\d+/g, 'id');
    for (const g of data.groups.map(x => x.id)) {
      const [c1, c2, c3, c4, c9] = [1, 2, 3, 4, 9].map(worn => pic(g, { worn }));
      assert.ok(c1 !== pic(g, {}) && c1 !== c2 && c2 === c3 && c3 !== c4 && c4 === c9, g);
      assert.ok(c4.includes('<clipPath'), g); // the fallen half is cut away, the rest stays
      for (const lv of [3, 8, 12, 20]) for (const d of [{ worn: 1 }, { worn: 2 }, { worn: 4 }]) assert.ok(!/NaN|undefined|Infinity|\de\d/.test(pic(g, Object.assign({ lv }, d))), g + lv); // sound at every size
    }
    const st = store.blank(); masterAll(st, areaWords(0)); V.updateAreas(st, data, T);
    areaWords(0).forEach(w => one(st, w, false, T + 30));
    assert.strictEqual(V.updateAreas(st, data, T + 30).length, 0);
    assert.strictEqual(st.areasDone, 1);
    assert.ok(V.villageState(st, data, T + 30).b[0].every(b => b.level === 20 && b.worn === b.size));
    const all = Art.hamlet({ done: 1, groups: data.areas, lv: data.areas.map(a => a.map(() => 20)), worn: { '0-0': 1, '0-1': 3, '0-2': 5 } });
    assert.strictEqual(all.plots.filter(p => p.a === 0 && p.built).length, 5);
    assert.ok(!Art.opsSvg(all.ops).includes('undefined'));
  });
  test('cracks: every building cracks its own way, and more broken words crack it further', () => {
    const cracks = (id, worn) => { // crack ink is the lone fill between a clip and its end; a roof hole adds a paper fill
      const ops = Art.hamlet({ done: 0, cur: [12, 9, 14, 7, 11], worn: { [id]: worn } }).ops;
      return ops.filter((o, i) => (o.st === 'k' || o.st === 'p') && ops[i - 1] && ops[i - 1].st === 'clip' && ops[i + 1] && ops[i + 1].st === 'end').map(o => o.d).join('');
    };
    const shape = d => { const n = d.match(/-?[\d.]+/g).map(Number); return n.map((v, i) => Math.round(v - n[i % 2])).join(); };
    const area = d => d.split('z').filter(Boolean).reduce((t, s) => { const n = s.match(/-?[\d.]+/g).map(Number); let a = 0; for (let i = 0; i < n.length; i += 2) { const j = (i + 2) % n.length; a += n[i] * n[j + 1] - n[j] * n[i + 1]; } return t + Math.abs(a) / 2; }, 0);
    const a1 = cracks('0-1', 1), b1 = cracks('0-3', 1);
    assert.ok(a1 && b1 && shape(a1) !== shape(b1));
    for (const id of ['0-1', '0-2', '0-3']) assert.ok(area(cracks(id, 2)) > area(cracks(id, 1)), id);
  });
  test('art: the rope bridge crosses a stream at every size, and it stays when the bridge is damaged', () => {
    for (const lv of [1, 7, 12, 20]) for (const worn of [0, 1, 4]) assert.ok(Art.familyLandmarkPicture('pend', { lv, worn }).includes('fill="#5DB8EA"'), lv + ' worn ' + worn);
  });
  test('cracks: tapping a damaged building lists the words that broke it, and Repair practises just those', () => {
    const st = store.blank(); masterAll(st, bw); one(st, bw[0], false, T + 30); one(st, bw[2], false, T + 30);
    const h = Tn.fixHtml(st, data, g0) + Tn.repairHtml(st, data, g0);
    assert.ok(h.includes(bw[0].w + ' · ' + bw[2].w) && h.includes('data-act="repair"') && h.includes('Repair · 2 words'));
    const run = S.startRepair(st, data, g0, T + 31, seeded(3));
    assert.deepStrictEqual(run.items.map(i => i.w).sort(), [bw[0].w, bw[2].w].sort());
    assert.strictEqual(run.repair, g0);
    assert.strictEqual(Tn.fixHtml(store.blank(), data, g0) + Tn.repairHtml(store.blank(), data, g0), '');
  });
  test('cracks: a right answer mends a broken word at once, even the day it broke; it comes back the next day as a check, and a miss there cracks it again', () => {
    const st = store.blank(); masterAll(st, bw); const d = T + 30; one(st, bw[0], false, d);
    const r = st.words[bw[0].w], f0 = JSON.stringify(r.f), run = S.startRepair(st, data, g0, d, seeded(3));
    assert.deepStrictEqual(run.items.map(i => i.w), [bw[0].w]);
    S.answerItem(run, st, true);
    assert.strictEqual(run.items[0].bld, 'mend');
    assert.deepStrictEqual([r.rl, r.due, sch.status(r), JSON.stringify(r.f)], [0, d + 1, 'mastered', f0]); // not a review: its stability stays where the miss left it
    assert.ok(S.plan(st, data, d + 1, seeded(1)).items.some(i => i.w === bw[0].w));
    assert.strictEqual(one(st, bw[0], false, d + 1).bld, 'crack');
    assert.strictEqual(r.rl, 1);
  });
  test('cracks: a repair round mends each broken word as it is answered right; the building is whole once the last is', () => {
    const st = store.blank(); masterAll(st, bw); one(st, bw[0], false, T + 30); one(st, bw[2], false, T + 30);
    const run = S.startRepair(st, data, g0, T + 30, seeded(3)), worn = [];
    while (run.i < run.items.length) { S.answerItem(run, st, true); worn.push(V.buildingInfo(st, data, g0, T + 30).worn); run.i++; }
    assert.deepStrictEqual(worn, [1, 0]);
    assert.strictEqual(Tn.repairHtml(st, data, g0), '');
  });
  test('cracks: the retry of a word missed in a normal session does not mend it', () => {
    const st = store.blank(); masterAll(st, bw);
    const run = S.startRun(st, data, T + 30, seeded(4), [{ w: bw[0].w, type: 'gap' }]);
    S.answerItem(run, st, false); run.i++;
    assert.ok(run.items[run.i].retry);
    S.answerItem(run, st, true);
    assert.deepStrictEqual([st.words[bw[0].w].rl, run.items[run.i].bld], [1, undefined]);
  });
  test('cracks: the card says nothing of words won back, before or after a building breaks again', () => {
    const st = store.blank(); masterAll(st, bw); one(st, bw[0], false, T + 30); one(st, bw[0], true, T + 31); one(st, bw[0], true, T + 32);
    assert.strictEqual(V.buildingInfo(st, data, g0, T + 40).worn, 0);
    assert.strictEqual(Tn.fixHtml(st, data, g0) + Tn.repairHtml(st, data, g0), '');
    one(st, bw[0], false, T + 50);
    assert.strictEqual(V.buildingInfo(st, data, g0, T + 50).worn, 1);
    assert.ok(!Tn.fixHtml(st, data, g0).includes('Won back'));
  });
  test('cracks: a mended word with low stability keeps the level and counts for its area; a broken one still counts', () => {
    const st = store.blank(), a0 = areaWords(0), need = V.needOf(0, a0.length);
    masterAll(st, a0.slice(0, need)); st.words[a0[0].w].f.S = 7;
    one(st, a0[0], false, T + 30);
    assert.strictEqual(V.villageState(st, data, T + 30).area(0).lifts, true); // a slip never holds back the fog
    one(st, a0[0], true, T + 31); one(st, a0[0], true, T + 32);
    const r = st.words[a0[0].w];
    assert.ok(r.f.S < C.MASTER_STABILITY, 'stability ' + r.f.S);
    assert.strictEqual(sch.status(r), 'mastered');
    assert.strictEqual(V.villageState(st, data, T + 32).area(0).lifts, true);
    assert.strictEqual(V.buildingInfo(st, data, a0[0].group, T + 32).level, V.levelOf(data.byGroup[a0[0].group].filter(w => st.words[w.w]).length, data.byGroup[a0[0].group].length));
  });
  test('cracks: a right answer in the boss or a later normal session mends at once too', () => {
    const st = store.blank(); masterAll(st, bw); one(st, bw[0], false, T + 30);
    learn(st, data.words.slice(500, 508), 3, { wr: 1 });
    const boss = Bs.startBoss(st, data, T + 31, seeded(2));
    assert.ok(boss.items.some(i => i.w === bw[0].w), 'in the boss');
    while (boss.i < boss.items.length) { S.answerItem(boss, st, true); boss.i++; }
    assert.deepStrictEqual([st.words[bw[0].w].rl, st.words[bw[0].w].due], [0, T + 32]);
    one(st, bw[1], false, T + 30);
    assert.strictEqual(one(st, bw[1], true, T + 31).bld, 'mend');
  });
  test('cracks: a repair does not count as the day\'s round; a word practised earlier that day mends but pays no XP, so a miss-and-repair loop earns nothing', () => {
    const st = store.blank(); masterAll(st, bw); one(st, bw[0], false, T + 30);
    const repair = day => { const run = S.startRepair(st, data, g0, day, seeded(day)); while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; } return S.finish(run, st, data, day); };
    const r0 = repair(T + 30);
    assert.deepStrictEqual([st.words[bw[0].w].rl, r0.xp.correct, st.days[T + 30].sessions, r0.streak], [0, 0, 0, 0]);
    Object.assign(st.words[bw[1].w], { rl: 1, gp: 0, md: T }); // broken on an earlier day
    assert.ok(repair(T + 31).xp.correct > 0);
    one(st, bw[1], false, T + 31);
    const r2 = repair(T + 31);
    assert.deepStrictEqual([st.words[bw[1].w].rl, r2.xp.correct, r2.xp.combo], [0, 0, 0]);
  });
  test('cracks: a repair\'s end screen shows its own building and area, mended or still broken, not the area being built', () => {
    const st = store.blank(); masterAll(st, areaWords(0)); st.open = [0, 1]; st.areasDone = 1;
    one(st, bw[0], false, T + 30); one(st, bw[2], false, T + 30);
    const repair = ok => { const run = S.startRepair(st, data, g0, T + 31, seeded(3)), order = run.items.map(i => i.w); while (run.i < run.items.length) { S.answerItem(run, st, ok(run.i)); run.i++; } const reward = S.finish(run, st, data, T + 31); return { order, reward, html: Rw.city.render({ state: st, data, today: T + 31, reward }) }; };
    const half = repair(i => i === 0);
    assert.strictEqual(half.reward.area, 0);
    assert.deepStrictEqual([half.reward.mended, half.reward.repair.left], [[half.order[0]], [half.order[1]]]);
    assert.ok(half.html.includes(Mp.AREAS[0].name) && !half.html.includes(Mp.AREAS[1].name) && half.html.includes('Area 1 of 20'));
    assert.ok(half.html.includes('1 mended') && half.html.includes('Still broken') && half.html.includes(half.order[1]));
    assert.ok(!/\+0 words|No new buildings|until area/.test(half.html));
    const none = repair(() => false);
    assert.ok(none.html.includes('Not mended yet') && none.html.includes('Still broken'));
    const all = repair(() => true);
    assert.ok(all.html.includes('>Mended<') && !all.html.includes('Still broken') && all.html.includes(half.order[1]));
    // a normal session still ends on the area being built
    const run = S.startRun(st, data, T + 32, seeded(1)); S.answerItem(run, st, true);
    assert.deepStrictEqual([S.finish(run, st, data, T + 32).area, S.finish(run, st, data, T + 32).repair], [1, null]);
  });
  test('cracks: a normal session\'s end screen lists the words it mended and cracked instead of "No new buildings yet"', () => {
    const st = store.blank(); masterAll(st, bw); one(st, bw[0], false, T + 30);
    const run = S.startRun(st, data, T + 31, seeded(2), [{ w: bw[0].w, type: 'gap' }, { w: bw[1].w, type: 'gap' }]);
    S.answerItem(run, st, true); run.i++; S.answerItem(run, st, false);
    const reward = S.finish(run, st, data, T + 31), html = Rw.city.render({ state: st, data, today: T + 31, reward });
    assert.deepStrictEqual([reward.mended, reward.cracked, reward.mastered], [[bw[0].w], [bw[1].w], []]);
    assert.ok(/>Mended<[^]*?>Cracked</.test(html) && html.includes(bw[0].w) && html.includes(bw[1].w) && !html.includes('No new buildings'));
    const quiet = S.startRun(st, data, T + 32, seeded(2), [{ w: bw[3].w, type: 'gap' }]); S.answerItem(quiet, st, true);
    assert.ok(Rw.city.render({ state: st, data, today: T + 32, reward: S.finish(quiet, st, data, T + 32) }).includes('No new buildings yet'));
  });
  test('seals: two seals won in one session count up, 1 of 100 then 2 of 100', () => {
    const st = store.blank(), [ga, gb] = data.areas[0]; st.seals[ga] = T; st.seals[gb] = T;
    const ctx = { state: st, data, unlockQueue: [{ seal: gb }] };
    assert.ok(Rw.seal.render(ctx, { seal: ga }).includes('Root seal · 1 of 100'));
    ctx.unlockQueue = [];
    assert.ok(Rw.seal.render(ctx, { seal: gb }).includes('Root seal · 2 of 100'));
  });
  const done = (before, after, x = {}) => ({ state: store.blank(), render() {}, reward: Object.assign({ xp: { total: after - before, n: 2, correct: 10, combo: 0, streak: 0 }, xpBefore: before, xpAfter: after, titleBefore: X.titleAt(before), titleAfter: X.titleAt(after), freezes: 0 }, x) });
  test('titles: the end screen says what was earned, whose title it is and how far the next one is', () => {
    const html = (...a) => Rw.titles.render(done(...a)), has = (h, ...ts) => ts.forEach(t => assert.ok(h.includes(t), t));
    const one = html(221, 321); has(one, '+100 XP', 'You earned a new title!', 'Pointer-at-Things', 'Next title', 'Um-er', '59 XP to go', 'See all titles', '>Continue<'); assert.ok(!/Also earned|token/.test(one));
    const none = html(281, 321); has(none, 'Your title', 'Your next title', '59 XP to go'); assert.ok(!none.includes('You earned'));
    has(html(0, 250, { freezes: 1 }), 'You earned 2 new titles!', 'Also earned: Grunter<', 'Streak freeze token earned');
    has(html(260, 321, { freezes: 2, xp: { total: 61, n: 2, correct: 10, combo: 0, streak: 1, seal: 50, boss: 100 } }), 'Streak freeze token × 2 earned', 'seal +50', 'boss +100');
    const top = X.need(X.TITLES), every = 'You have all 120 titles';
    for (const h of [html(top - 10, top), html(top + 10, top + 5000)]) { has(h, every, X.titleName(X.TITLES)); assert.ok(!/to go|undefined|NaN|next title/i.test(h)); }
  });
  test('titles: the list of all of them marks each as earned, yours or still to earn', () => {
    const c = done(281, 321); Rw.titles.act.rtab(c, { t: 'all' });
    let h = Rw.titles.render(c);
    assert.ok(h.includes('3 of 120 earned') && h.includes('3 of 10 earned') && h.includes('>Continue<'));
    assert.deepStrictEqual([h.match(/>Earned</g).length, h.match(/>Your title</g).length, h.match(/aria-current/g).length], [2, 1, 1]);
    assert.ok(/Um-er<\/span><span[^>]*>59 XP to go</.test(h) && /Next streak freeze token[^]*179 XP to go/.test(h));
    c.state.freezes = 2; assert.ok(!Rw.titles.render(c).includes('Next streak freeze token'), 'none to come while two are held');
    const last = done(X.need(120), X.need(120) + 10); h = Rw.titles.render(last); assert.ok(h.includes('120 of 120 earned') && h.match(/All 10 earned/g).length === 12);
    Rw.titles.act.rtab(c, { t: 'next' }); assert.ok(Rw.titles.render(c).includes('Session done'));
  });
  test('seals: leaving the end screen still shows a seal won this session, then the village', () => {
    const st = store.blank(), went = [], ctx = { state: st, data, reward: { seals: [g0], opened: [] }, go: (n, p) => went.push(p && p.seal ? n + ':' + p.seal : n) };
    Rw.city.act.cont(ctx); Rw.seal.act.cont(ctx);
    assert.deepStrictEqual(went, ['seal:' + g0, 'town']);
    ctx.reward.seals = []; Rw.city.act.cont(ctx); assert.deepStrictEqual(went.slice(2), ['town']);
    st.areasDone = 1; Rw.city.act.cont(ctx); assert.deepStrictEqual(went.slice(3), ['unlock']); // a choice of area waits first
  });
  await (async () => {
    const did = [], ctx = { state: store.blank(), save: () => did.push('save'), render: () => did.push('render'), toast: m => did.push(m), fit: async () => true };
    const had = globalThis.confirm, ls = Object.getOwnPropertyDescriptor(globalThis, 'localStorage'); globalThis.confirm = () => true; Object.defineProperty(globalThis, 'localStorage', { value: { setItem() {} }, configurable: true });
    await St.change(ctx, { target: { dataset: { in: 'import' }, files: [{ text: async () => JSON.stringify(Object.assign(store.blank(), { xp: 77 })) }] } });
    globalThis.confirm = had; if (ls) Object.defineProperty(globalThis, 'localStorage', ls); else delete globalThis.localStorage;
    test('backup: "Backup imported" shows after the screen redraws, so the redraw cannot wipe it', () => {
      assert.strictEqual(ctx.state.xp, 77);
      assert.deepStrictEqual(did, ['save', 'render', 'Backup imported']);
    });
  })();
  test('cracks: the answer card says the building is mended only once its last broken word is', () => {
    const f0 = globalThis.fetch; globalThis.fetch = () => new Promise(() => {});
    try {
      const st = store.blank(); masterAll(st, bw); one(st, bw[0], false, T + 30); one(st, bw[2], false, T + 30);
      const run = S.startRun(st, data, T + 31, seeded(3), [{ w: bw[0].w, type: 'gap' }, { w: bw[2].w, type: 'gap' }]), ctx = { run, data, state: st };
      const card = () => { Pl.render(ctx); S.answerItem(run, st, true); Object.assign(run.items[run.i], { phase: 'done', ok: true, pick: run.items[run.i].w }); return Pl.render(ctx); };
      const first = card(); run.i++; const second = card();
      assert.ok(first.includes('is mended · 1 left'));
      assert.ok(/Your [^<]* is mended</.test(second));
    } finally { globalThis.fetch = f0; }
  });
  test('cracks: old saves load; a broken word, even one half way through the old two-day repair (rp), is damaged and one repair round mends it', () => {
    const old = store.blank(); masterAll(old, bw); Object.assign(old.words[bw[1].w], { rl: 1, gp: 0, md: T }, { rl: 1, gp: 0, md: T, rp: T }); Object.assign(old.words[bw[3].w], { rl: 1, gp: 0, md: T });
    const st = store.migrate(store.parseSave(JSON.stringify(old))), b = V.buildingInfo(st, data, g0, T + 1);
    assert.deepStrictEqual([b.worn, b.level], [2, 20]);
    const run = S.startRepair(st, data, g0, T + 1, seeded(2));
    assert.strictEqual(run.items.length, 2);
    while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; }
    assert.deepStrictEqual([st.words[bw[1].w].rl, st.words[bw[3].w].rl, V.buildingInfo(st, data, g0, T + 1).worn], [0, 0, 0]);
  });

  test('cracks: a word right 5 times a day for 4 days, then missed, comes back the next day', () => {
    const r = {};
    for (let d = 0; d < 4; d++) for (let k = 0; k < 5; k++) sch.grade(r, true, k ? 'gap' : 'quickfire', T + d);
    assert.ok(r.due > T + 300);
    sch.grade(r, false, 'gap', T + 3);
    assert.deepStrictEqual([r.rl, r.due], [1, T + 4]);
  });
  test('cracks: a broken word an old save holds for months is due the day after its miss, with nothing else changed', () => {
    const old = store.blank(), far = { seen: 1, s: 2, gp: 0, rl: 1, md: T - 4, gold: 2, wr: 3, n: 22, ok: 21, f: { D: 6, S: 511, I: 511 }, last: T, due: T + 511 };
    masterAll(old, data.byGroup[data.areas[0][0]]);
    const w = bw[1].w; old.words[w] = far; old.xp = 900; old.words[bw[2].w].due = T + 400;
    const want = JSON.parse(JSON.stringify(old)); want.words[w].due = T + 1;
    const st = store.migrate(store.parseSave(JSON.stringify(old)));
    assert.deepStrictEqual(st, want);
    assert.deepStrictEqual(store.migrate(JSON.parse(JSON.stringify(st))), want);
    const run = S.startRun(st, data, T + 1, seeded(3));
    assert.ok(run.items.some(it => it.w === w && it.type !== 'realfake'));
    while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; }
    assert.deepStrictEqual([st.words[w].rl, V.buildingInfo(st, data, g0, T + 1).worn], [0, 0]);
  });

  const Ep = await R('epic.js'), { grow } = await R('data.js');
  const hasFar = fs.existsSync(path.join(__dirname, '..', 'data', 'words-b.json'));
  const farJson = hasFar ? { words: read('words-b.json'), groups: read('groups-b.json') } : require('../tools/stub-far.js')(); // made-up words stand in until the real file is merged
  const data40 = grow(data, farJson.words, farJson.groups);
  const start = ctx => { const c = Object.assign({ today: T }, ctx); return Tn.goHtml(c, null) + Tn.streakSheetRows(c); }; // all that replaced the Practice page
  // plays a challenge round as the UI does: decide(run, i) says whether answer i is right. cut: close the app after that many answers and resume from the saved copies
  const reload = st => store.migrate(store.parseSave(JSON.stringify(st)));
  const round = (st, a, day, decide = () => true, cut = -1, seed = 5, data = data0) => {
    let run = Ep.startEpic(st, data, a, day, seeded(seed));
    while (run.i < run.items.length) {
      if (run.answers.length === cut) { const saved = JSON.stringify(run); st = reload(st); run = JSON.parse(saved); }
      const ok = decide(run, run.answers.length), it = run.items[run.i];
      S.answerItem(run, st, ok, it.type === 'pick' ? (ok ? sch.Grade.GOOD : sch.Grade.AGAIN) : undefined); run.i++;
    }
    S.finish(run, st, data, day);
    return { st, run, e: Ep.settle(run, st, data, day) };
  };
  const normal = (st, day, ok = true, cut = -1, data = data0) => { // a normal day's session, every answer right (or wrong)
    let run = S.startRun(st, data, day, seeded(day)); run.ready = Ep.readyAreas(st, data, day);
    while (run.i < run.items.length) {
      if (run.answers.length === cut) { const saved = JSON.stringify(run); st = reload(st); run = JSON.parse(saved); }
      S.answerItem(run, st, ok); run.i++;
    }
    S.finish(run, st, data, day);
    return { st, run, e: Ep.settle(run, st, data, day) };
  };
  const readyAt = (a, D = data) => { // the ones before it already built; over the bridge, the whole first side and that one area
    const st = store.blank(), first = Math.min(a, 20); st.placement = { level: 2 }; st.open = [...Array(Math.min(a + 2, 20)).keys()].concat(a < 20 ? [] : [a]);
    for (const i of a < 20 ? [...Array(a + 1).keys()] : st.open) masterAll(st, D.areas[i].flatMap(g => D.byGroup[g]));
    V.updateAreas(st, D, T); for (let i = 0; i < first; i++) st.epics[i] = { won: true }; return st;
  };
  const a0 = areaWords(0), epicReady = () => readyAt(0);
  // how each challenge is won, by number from 1: the wins below are the only way the tests know the rules
  const WIN = {
    6: (st, a, day, cut, D) => normal(st, day, true, cut, D),
    7: (st, a, day, cut, D) => { let r; for (let d = 0; d < 3; d++) { r = round(st, a, day + d, undefined, d === 1 ? cut : -1, 5, D); st = r.st; } return r; },
    10: (st, a, day, cut, D) => round(st, a, day, (run, i) => i % 2 === 0, cut, 5, D),
    12: (st, a, day, cut, D) => { let r; for (let d = 0; d < 4; d++) { r = normal(st, day + d, d % 2 === 0, d === 2 ? cut : -1, D); st = r.st; } return r; },
    15: (st, a, day, cut, D) => { let r; for (let d = 0; d < 3; d++) { r = normal(st, day, d !== 1, d === 1 ? cut : -1, D); st = r.st; } return r; },
    19: (st, a, day, cut, D) => round(st, a, day, () => false, cut, 5, D)
  };
  const win = (st, a, day = T, cut = -1, D = data) => (WIN[Ep.ruleOf(a) + 1] || ((s, x, d, c) => round(s, x, d, undefined, c, 5, D)))(st, a, day, cut, D);
  test('where next: a tap only looks, the button lifts the fog, and every choice shows how hard it is', () => {
    const st = store.blank(); masterAll(st, a0); V.updateAreas(st, data, T);
    let saved = 0; const pick = V.choices(st), ctx = { state: st, data, today: T, p: { n: 1 }, save() { saved++; }, render() {} };
    const html = Rw.unlock.render(ctx, ctx.p);
    assert.ok(/data-act="pick" disabled/.test(html) && !html.includes('aria-pressed="true"'));
    for (const a of pick) { const l = V.areaLevel(data, a); assert.ok(html.includes(`${l.name} · ${l.hard} of ${l.of} words are harder`)); assert.ok(!html.includes(esc(Mp.AREAS[a].name)), 'the name stays hidden'); }
    Rw.unlock.act.pick(ctx, {}); assert.deepStrictEqual([st.open, saved], [[0], 0], 'nothing chosen yet');
    ctx.p.sel = pick[1];
    const on = Rw.unlock.render(ctx, ctx.p);
    assert.ok(!/data-act="pick" disabled/.test(on) && (on.match(/aria-pressed="true"/g) || []).length === 1); assert.deepStrictEqual(st.open, [0]);
    Rw.unlock.act.pick(ctx, {}); assert.deepStrictEqual([st.open, saved], [[0, pick[1]], 1]);
    assert.ok(Rw.unlock.render(ctx, ctx.p).includes('Fog lifted'));
    assert.strictEqual(new Set(data.areas.map((g, a) => V.areaLevel(data, a).name)).size, 3);
  });
  test('where next: every choice is in view on the map, whatever is open', () => {
    const rnd = seeded(8), areas = Mp.scene(store.blank(), data, T).v.areas;
    for (let i = 0; i < 40; i++) {
      const st = store.blank();
      for (let n = 1; n < 20; n++) {
        st.areasDone = n; const pick = V.choices(st);
        Rw.choiceView(areas, pick, st.open[n - 1], -1).pins.forEach(p => { const [x, y] = p.match(/-?[\d.]+/g).map(Number); assert.ok(Math.abs(x) <= 136 && Math.abs(y) <= 91, p); });
        V.chooseArea(st, pick[Math.floor(rnd() * pick.length)]);
      }
    }
  });
  test('session: with over a session of reviews due, 2 new words still come, 1 past two sessions, within the daily cap; placement checks do not count', () => {
    const st = openAll(store.blank()), ws = data.words.slice(0, 60), set = (n, rec) => ws.slice(0, n).forEach(w => { st.words[w.w] = rec(); });
    const seen = () => ({ seen: 1, s: 2, f: { D: 5, S: 2, I: 2 }, last: T - 3, due: T - 1 });
    const intros = p => p.items.filter(it => it.type === 'intro').length;
    set(15, seen); let p = S.plan(st, data, T, seeded(2)); assert.ok(!p.behind && p.counts.fresh > 2);
    for (const [n, fresh] of [[16, 2], [30, 2], [31, 1], [60, 1]]) {
      set(n, seen); p = S.plan(st, data, T, seeded(2));
      assert.deepStrictEqual([p.behind, p.counts.fresh, intros(p), p.counts.checks, p.items.filter(it => it.type !== 'realfake').length], [true, fresh, fresh, 0, 15]);
      st.lastAcc = 0.5; assert.strictEqual(S.plan(st, data, T, seeded(2)).counts.fresh, fresh); st.lastAcc = null; // a bad session does not add any
    }
    assert.ok(Tn.goHtml({ state: st, data, today: T }, null).includes('Start · 15 words</b><span>14 to review · 1 new'));
    st.days[T] = { sessions: 5, fresh: C.NEW_PER_DAY - 1 }; assert.strictEqual(S.plan(st, data, T, seeded(2)).counts.fresh, 1);
    st.days[T].fresh++; p = S.plan(st, data, T, seeded(2)); assert.deepStrictEqual([p.counts.fresh, intros(p)], [0, 0]);
    const kn = store.blank(); a0.slice(0, 30).forEach(w => { kn.words[w.w] = { k: 1, due: T }; });
    p = S.plan(kn, data, T, seeded(2)); assert.ok(!p.behind && p.counts.fresh > 0);
  });
  test('session: reviews go broken words first, then the longest overdue, whatever their area', () => {
    const st = openAll(store.blank()), late = areaWords(12), rec = due => ({ seen: 1, s: 2, f: { D: 5, S: 2, I: 2 }, last: due - 2, due }), first = areaWords(0).slice(0, 40);
    first.forEach(w => { st.words[w.w] = rec(T - 1); });
    late.slice(0, 5).forEach((w, i) => { st.words[w.w] = rec(T - 60 + i); }); // the first is the longest overdue
    Object.assign(st.words[late[4].w] = rec(T), { rl: 1, md: T - 9 });
    const asked = () => S.plan(st, data, T, seeded(2)).items.filter(it => !['intro', 'realfake'].includes(it.type)).map(it => it.w);
    const got = asked(), far = got.filter(w => data.areaOf[data.byW[w].group] === 12);
    assert.deepStrictEqual([got.length, new Set(got).size, far.sort()], [14, 14, [0, 1, 2, 3, 4].map(i => late[i].w).sort()]);
    first.slice(10).forEach(w => { delete st.words[w.w]; }); // 15 due: not behind
    assert.ok(!S.plan(st, data, T, seeded(2)).behind);
    let day = T; for (; day < T + 7 && late.slice(0, 5).some(w => st.words[w.w].due < T); day++) { const run = S.startRun(st, data, day, seeded(day)); while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; } S.finish(run, st, data, day); }
    assert.ok(day < T + 7);
  });
  const credited = () => { const st = store.blank(); data.words.forEach(w => { st.words[w.w] = { k: 1, due: T }; }); return st; };
  test('session: words the placement test credited wait in the fog, and are asked once their area opens', () => {
    const st = credited(), asked = () => S.plan(st, data, T, seeded(2)).items.filter(it => it.type !== 'realfake').map(it => data.areaOf[data.byW[it.w].group]);
    assert.ok(asked().length === C.SESSION_LEN && asked().every(a => a === 0));
    masterAll(st, areaWords(0)); st.areasDone = 1;
    assert.ok(asked().every(a => a === 0));
    V.chooseArea(st, 2); const got = asked();
    assert.ok(got.filter(a => a === 2).length >= 9 && got.every(a => [0, 2].includes(a)), got.join());
    const run = Bs.startBoss(st, data, T, seeded(2)); assert.ok(run.items.every(it => !st.words[it.w].k));
  });
  test('fog: nothing in a session, the boss, trouble words or the reviews due comes from an area still in the fog', () => {
    const st = store.blank(); st.open = [0, 3]; st.areasDone = 1; masterAll(st, areaWords(0).slice(0, 40));
    learn(st, areaWords(7), 3, { wr: 5, due: T }); learn(st, areaWords(3).slice(0, 12), 3, { wr: 1, due: T }); masterAll(st, areaWords(9), T - 40); areaWords(5).forEach(w => { st.words[w.w] = { k: 1, due: T }; });
    const was = JSON.stringify(st.words), mine = w => st.open.includes(data.areaOf[data.byW[w].group]);
    for (let i = 1; i < 30; i++) assert.ok(S.plan(st, data, T, seeded(i)).items.every(it => it.type === 'realfake' && !it.real || mine(it.w)));
    assert.ok(Bs.bossWords(st, data, T).length && Bs.bossWords(st, data, T).every(w => mine(w.w)));
    assert.ok(S.troubleWords(st, data).length === 5 && S.troubleWords(st, data).every(w => mine(w.w)));
    assert.strictEqual(St.dueTomorrow(st, data, T), 12);
    assert.strictEqual(JSON.stringify(st.words), was); // the fog's words keep their records and still count
    assert.strictEqual(data.words.filter(w => sch.isMastered(st.words[w.w])).length, 90);
    V.updateAreas(st, data, T); st.open.push(7); assert.ok(S.troubleWords(st, data).every(w => data.areaOf[w.group] === 7), 'they come back when it opens');
  });
  test('session: 10 new words, at least 7 of them from the area being built, the rest left over from earlier areas; a short one still takes a leftover', () => {
    const st = store.blank(); masterAll(st, a0.slice(0, 25)); V.updateAreas(st, data, T); V.chooseArea(st, 2);
    const from = (n, a) => S.newWords(st, data, n).filter(w => data.areaOf[w.group] === a).length;
    assert.deepStrictEqual([[10, 2], [10, 0], [4, 2], [4, 0], [2, 0], [1, 2]].map(x => from(...x)), [7, 3, 3, 1, 1, 1]);
    masterAll(st, areaWords(2).slice(0, 46)); assert.deepStrictEqual([from(10, 2), from(10, 0)], [4, 6]); // the last few of an area leave room
    masterAll(st, areaWords(2)); V.updateAreas(st, data, T); assert.strictEqual(from(10, 0), 10); // while the next area waits to be picked
  });
  test('fog: after the first area it lifts once every word is started and half are mastered, a placement word counting only once checked; the 20th readies the bridge test once every word so far is started', () => {
    const st = store.blank(); masterAll(st, a0.slice(0, 25)); V.updateAreas(st, data, T); V.chooseArea(st, 1);
    const ws = areaWords(1), ar = () => V.villageState(st, data, T).area(1);
    learn(st, ws.slice(0, 6)); assert.deepStrictEqual([V.fogText(ar()), ar().got, Tn.where(st, data)], ['44 to start · 25 to master', 6, 'Area 2 of 20 · 44 to start · 25 to master']);
    learn(st, ws.slice(0, 49)); masterAll(st, ws.slice(0, 25)); st.words[ws[49].w] = { k: 1, due: T }; // half mastered, one not started: closed
    assert.deepStrictEqual([V.updateAreas(st, data, T), V.fogText(ar())], [[], '1 new word until area 3']);
    sch.grade(st.words[ws[49].w], false, 'gap', T); // checked and wrong: started all the same
    assert.deepStrictEqual([V.updateAreas(st, data, T), Tn.where(st, data)], [[2], 'Area 2 of 20 · choose the next']); assert.ok(V.choices(st).length);
    assert.strictEqual(Ep.epicState(st, data, 1, T), 'locked');
    const last = store.blank(); last.open = data.areas.map((x, a) => a); last.areasDone = 19; masterAll(last, data.words); delete last.words[areaWords(0)[7].w]; delete last.words[areaWords(19)[0].w]; // one in the first area, which only had to be half mastered
    assert.deepStrictEqual([V.updateAreas(last, data, T), Tn.where(last, data), Ep.epicState(last, data, 'bridge', T)], [[], 'Area 20 of 20 · 2 new words until the bridge test', 'locked']);
    learn(last, [areaWords(0)[7], areaWords(19)[0]]); // started is enough: mastered only the very last area asks for
    assert.deepStrictEqual([V.updateAreas(last, data, T), Tn.where(last, data), Ep.epicState(last, data, 'bridge', T)], [[20], 'All 20 areas open · bridge test ready', 'ready']);
    const end = store.blank(); end.open = [...Array(40).keys()]; end.areasDone = 39; masterAll(end, data40.words); learn(end, [areaWords(4)[0]]);
    assert.deepStrictEqual([V.updateAreas(end, data40, T), V.fogText(V.villageState(end, data40, T).area(39))], [[], '1 word to finish the village']);
    masterAll(end, data40.words); assert.deepStrictEqual(V.updateAreas(end, data40, T), [40]);
  });
  test('fog: every word started but under half mastered keeps it shut, a broken word counts as mastered, and a round still has words to ask', () => {
    const st = store.blank(), ws = areaWords(1), ar = () => V.villageState(st, data, T).area(1); masterAll(st, a0.slice(0, 25)); learn(st, a0.slice(25)); V.updateAreas(st, data, T); V.chooseArea(st, 1);
    learn(st, ws); assert.deepStrictEqual([V.updateAreas(st, data, T), V.choices(st), V.fogText(ar()), ar().got, ar().need], [[], [], 'Master 25 words to open area 3', 0, 25]);
    for (const day of [T, T + 1]) { const items = S.plan(st, data, day, seeded(4)).items; assert.ok(items.length >= 10 && items.every(i => i.type !== 'intro'), 'nothing new left, ' + items.length + ' to practise'); }
    masterAll(st, ws.slice(0, 24)); assert.deepStrictEqual([V.updateAreas(st, data, T), V.fogText(ar())], [[], 'Master 1 word to open area 3']);
    const slip = { ...st, words: { ...st.words, [ws[24].w]: { seen: 1, s: 2, f: { D: 5, S: 2, I: 1 }, last: T, due: T + 1, n: 4, ok: 3, rl: 1, md: T - 9 } } };
    assert.deepStrictEqual(V.updateAreas(slip, data, T), [2]);
    st.words[ws[24].w] = { seen: 1, s: 2, f: { D: 5, S: 6.5, I: 7 }, last: T - 7, due: T, n: 2, ok: 2 }; // one right gap from mastered
    const run = S.startRun(st, data, T, seeded(3), [{ w: ws[24].w, type: 'gap' }]); S.answerItem(run, st, true); run.i++;
    const html = Rw.city.render({ state: st, data, today: T, reward: S.finish(run, st, data, T) });
    assert.ok(st.areasDone === 2 && V.choices(st).length && html.includes('Next area ready to open') && html.includes('25 / 25') && html.includes('growx"'));
  });
  test('fog: a pick earned under the rule before v96 stays, and the area picked then needs its half mastered', () => {
    const st = store.blank(); st.open = [0, 1, 2, 3, 4]; st.areasDone = 5; masterAll(st, a0); [1, 2, 3, 4].forEach(a => { learn(st, areaWords(a)); masterAll(st, areaWords(a).slice(0, 16)); });
    const st2 = store.migrate(JSON.parse(JSON.stringify(st))); assert.deepStrictEqual([V.updateAreas(st2, data, T), st2.areasDone, st2.open], [[], 5, [0, 1, 2, 3, 4]]);
    const pick = V.choices(st2)[0]; assert.ok(Tn.where(st2, data).includes('choose the next')); const p = { n: 5, sel: pick }; assert.ok(Rw.unlock.render({ state: st2, data, today: T, p }, p).includes('Start every word here and master half to move on')); V.chooseArea(st2, pick); assert.strictEqual(st2.open.length, 6);
    learn(st2, areaWords(pick)); assert.deepStrictEqual([V.updateAreas(st2, data, T), V.choices(st2)], [[], []]);
    masterAll(st2, areaWords(pick).slice(0, 25)); assert.deepStrictEqual(V.updateAreas(st2, data, T), [6]);
  });
  test('fog: the end screen counts words started towards the fog, and an area is complete only when mastered; so is a secret lot', () => {
    const st = store.blank(); masterAll(st, a0); V.updateAreas(st, data, T); V.chooseArea(st, 2);
    const ws = areaWords(2), play = n => { const run = S.startRun(st, data, T, seeded(3), ws.filter(w => !st.words[w.w]).slice(0, n).map(w => ({ w: w.w, type: 'intro' }))); while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; } const reward = S.finish(run, st, data, T); return Rw.city.render({ state: st, data, today: T, reward }); };
    const some = play(6); assert.ok(some.includes('44 to start · 25 to master') && some.includes('6 / 50') && some.includes('growx"'));
    const all = play(44); assert.ok(all.includes('Master 25 words to open area 3') && all.includes('0 / 25') && !/omplete/.test(all));
    masterAll(st, ws.slice(0, 25)); assert.deepStrictEqual(V.updateAreas(st, data, T), [2]);
    const lot = () => Mp.scene(st, data, T).v.secrets.find(x => x.a === 2).found;
    V.chooseArea(st, V.choices(st)[0]); assert.strictEqual(lot(), false);
    const repair = () => { Object.assign(st.words[ws[0].w], { rl: 1, gp: 0, md: T }); const run = S.startRepair(st, data, ws[0].group, T + 1, seeded(3)); S.answerItem(run, st, true); run.i++; return Rw.city.render({ state: st, data, today: T + 1, reward: S.finish(run, st, data, T + 1) }); };
    const part = repair(); assert.ok(part.includes('25 words to master') && part.includes('25 / 50') && !/omplete/.test(part));
    masterAll(st, ws); assert.strictEqual(lot(), true); assert.ok(repair().includes('Area complete'));
  });
  test('session: an early check is right = mastered, wrong = an ordinary word to learn, back the next day, nothing cracked', () => {
    const st = credited(), w = areaWords(9)[0], u = areaWords(9)[1], run = S.startRun(st, data, T, seeded(2), [w, u].map(x => ({ w: x.w, type: 'gap' })));
    S.answerItem(run, st, false); run.i++; S.answerItem(run, st, true); run.i++;
    const r = st.words[w.w], res = S.finish(run, st, data, T);
    assert.deepStrictEqual([sch.status(r), !!r.rl, r.due, r.s, res.cracked, sch.status(st.words[u.w])], ['learning', false, T + 1, 0, [], 'mastered']);
    assert.deepStrictEqual([st.open, st.areasDone, V.buildingInfo(st, data, w.group, T).worn], [[0], 0, 0]);
  });
  test('fog: words practised before their area opens never show its name, building or picture line', () => {
    const st = credited(), ws = data.byGroup[data.areas[9][0]], g = data.groupById[ws[0].group], secret = [Mp.AREAS[9].name, Mp.bname(data, 9, 0), g.pic];
    const bare = html => secret.forEach(x => assert.ok(!html.toLowerCase().includes(x.toLowerCase()), x));
    const play = (ok, day) => { const run = S.startRun(st, data, day, seeded(2), ws.map(w => ({ w: w.w, type: 'gap' }))), ctx = { state: st, data, today: day, run, save() {}, render() {}, go() {} }; let html = '';
      for (; run.i < ws.length; run.i++) { Pl.render(ctx); Pl.act.opt(ctx, { i: run.items[run.i].q.opts.findIndex(o => o.ok === ok) }); html += Pl.render(ctx); }
      run.items.length = ws.length; ctx.reward = S.finish(run, st, data, day); return html + Rw.city.render(ctx) + (ctx.reward.seals.length ? Rw.seal.render(ctx, { seal: g.id }) : '') + Col.render(ctx) + Tn.render(ctx, {}); };
    const won = play(true, T); bare(won);
    assert.ok(won.includes('In the fog') && won.includes(ws[0].w) && st.seals[g.id]);
    const lost = play(false, T + 30); bare(lost); assert.ok(!/cracked/i.test(lost));
    const back = play(true, T + 31); bare(back); assert.ok(!/mended/i.test(back));
    st.words[ws[0].w] = {}; const intro = { state: st, data, today: T + 31, run: S.startRun(st, data, T + 31, seeded(2), [{ w: ws[0].w, type: 'intro' }]) };
    const hidden = Pl.render(intro); bare(hidden);
    st.open.push(9); assert.ok(Pl.render(intro).length > hidden.length); // open: the building shows
  });
  test('epics: the "?" plot opens only once every word in the area is mastered, not at the fog line, and never while a building is damaged', () => {
    const st = store.blank(); masterAll(st, a0.slice(0, 25)); V.updateAreas(st, data, T);
    assert.strictEqual(st.areasDone, 1); // the fog lifted at half
    assert.strictEqual(Ep.epicState(st, data, 0, T), 'locked');
    masterAll(st, a0); assert.strictEqual(Ep.epicState(st, data, 0, T), 'ready');
    Object.assign(st.words[a0[7].w], { rl: 1, gp: 0, md: T });
    assert.ok(V.buildingInfo(st, data, data.areas[0][0], T).worn);
    assert.strictEqual(Ep.epicState(st, data, 0, T), 'locked');
    for (let a = 1; a < 20; a++) assert.strictEqual(Ep.epicState(st, data, a, T), '', 'area ' + (a + 1) + ' is still in the fog');
    const next = V.choices(st)[0]; V.chooseArea(st, next);
    assert.strictEqual(Ep.epicState(st, data, next, T), 'locked');
  });
  test('epics: area 1 finished at half still introduces its other words, so its epic opens, while the next area keeps getting new words', () => {
    const st = store.blank(), rnd = seeded(31); masterAll(st, a0.slice(0, 25)); V.updateAreas(st, data, T);
    const next = V.choices(st)[0]; V.chooseArea(st, next);
    const nextIds = new Set(areaWords(next).map(w => w.w)), unseen = () => a0.filter(w => sch.status(st.words[w.w]) === 'new').length;
    let day = T;
    for (; day < T + 120 && Ep.epicState(st, data, 0, day) !== 'ready'; day++) {
      const run = S.startRun(st, data, day, rnd), had = unseen();
      if (had && areaWords(next).some(w => sch.status(st.words[w.w]) === 'new')) assert.ok(run.items.some(it => it.type === 'intro' && nextIds.has(it.w)), 'day ' + (day - T) + ': no new word from the next area');
      while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; }
      S.finish(run, st, data, day);
      if (had) assert.ok(unseen() < had, 'day ' + (day - T) + ': no leftover introduced');
    }
    assert.strictEqual(unseen(), 0);
    assert.strictEqual(Ep.epicState(st, data, 0, day), 'ready');
  });
  test('epics: rounds that draw on the areas so far use the areas in the order they opened, never one still in fog', () => {
    [8, 12, 16, 19].forEach(a => {
      const st = store.blank(); st.placement = { level: 2 }; st.open = [0, a]; masterAll(st, a0); masterAll(st, areaWords(a)); V.updateAreas(st, data, T);
      assert.strictEqual(Ep.epicState(st, data, a, T), 'ready', 'area ' + (a + 1));
      const run = Ep.startEpic(st, data, a, T, seeded(4));
      assert.ok(run.items.length && run.items.every(it => it.type === 'realfake' || [0, a].includes(data.areaOf[data.byW[it.w].group])), 'area ' + (a + 1));
    });
  });
  test('epics: 20 challenges, each with its own riddle in three tiers, and no two built the same way', () => {
    assert.strictEqual(Ep.CHALLENGES.length, 20);
    const all = Ep.CHALLENGES.flatMap(c => c.riddle);
    assert.strictEqual(new Set(all).size, 60);
    Ep.CHALLENGES.forEach((c, a) => { assert.ok(!!c.items !== !!c.watch, 'challenge ' + (a + 1)); assert.ok(c.riddle.every(t => t && !t.includes(Art.EPICS[a].name))); });
    const rounds = Ep.CHALLENGES.map((c, a) => c.items && Ep.startEpic(readyAt(a), data, a, T, seeded(3))).filter(Boolean);
    rounds.forEach(run => assert.ok(run.items.length >= 4 && run.items.every(it => it.type !== 'intro' && (data.byW[it.w] || it.type === 'realfake'))));
  });
  test('epics: the riddle gets clearer after 3 and 7 days open, counted from the first day the plot opened', () => {
    const st = readyAt(5); delete st.epics[5]; normal(st, T, false);
    assert.strictEqual(st.epics[5].o, T);
    const R = Ep.CHALLENGES[5].riddle;
    assert.deepStrictEqual([0, 2, 3, 6, 7, 40].map(d => Ep.riddle(st, 5, T + d)), [R[0], R[0], R[1], R[1], R[2], R[2]]);
    assert.ok(Tn.epicInfo(st, data, 5, T + 7).words.includes(R[2].replace(/’/g, '&#39;').slice(0, 20)) || Tn.epicInfo(st, data, 5, T + 7).words.includes(R[2].slice(0, 20)));
  });
  for (let a = 0; a < 20; a++) test(`epics: challenge ${a + 1}: winnable from a normal save, not before its area is finished, survives closing midway, old saves load`, () => {
    const { st: s1, e } = win(readyAt(a), a);
    assert.ok(e && e.won && Ep.epicState(s1, data, a, T + 9) === 'built', 'winnable');
    const built = Object.keys(s1.epics).filter(k => s1.epics[k].won);
    assert.deepStrictEqual(built.map(Number), [...Array(a + 1).keys()], 'builds only its own epic');
    const early = readyAt(a); delete early.words[areaWords(a)[11].w];
    assert.strictEqual(Ep.epicState(early, data, a, T), 'locked');
    if (Ep.isRound(a)) assert.strictEqual(round(early, a, T).e, null, 'a round on a locked plot counts for nothing');
    else { const { st: s2 } = win(early, a); assert.ok(!(s2.epics[a] || {}).won, 'not by accident before the area is finished'); }
    const { st: s3, e: e3 } = win(readyAt(a), a, T, 3);
    assert.ok(e3 && e3.won && Ep.epicState(s3, data, a, T + 9) === 'built', 'survives closing midway');
    const old = readyAt(a); delete old.epics; delete old.v;
    const s4 = reload(old); assert.strictEqual(Ep.epicState(s4, data, a, T), 'ready');
    const old2 = reload(Object.assign(readyAt(a), { epics: { [a]: { t: T - 1, won: false } } }));
    assert.ok(win(old2, a).e.won, 'an old-shape record still wins');
  });
  test('epics: a lost round cracks nothing, leaves every word record alone, keeps the streak day, and opens again the next game day', () => {
    Ep.CHALLENGES.forEach((c, a) => {
      if (!c.items) return;
      const st = readyAt(a), before = JSON.stringify(st.words), acc = st.lastAcc;
      const { st: s, e } = round(st, a, T, a === 18 ? () => true : () => false);
      assert.strictEqual(e.won, false, 'challenge ' + (a + 1));
      assert.strictEqual(JSON.stringify(s.words), before);
      assert.ok(data.areas[a].every(g => !V.buildingInfo(s, data, g, T).worn));
      assert.strictEqual(s.lastAcc, acc);
      assert.strictEqual(s.days[T].sessions, 1);
      assert.strictEqual(Ep.epicState(s, data, a, T), 'wait');
      assert.strictEqual(Ep.epicState(s, data, a, T + 1), 'ready');
      assert.ok(/again the next game day/.test(Tn.epicInfo(s, data, a, T).note));
    });
  });
  test('epics: a challenge done in normal play counts only for plots open when the session began', () => {
    const st = readyAt(5); st.epics[5] = { won: false };
    const { st: s } = normal(st, T, true);
    assert.ok(s.epics[5].won);
    const st2 = readyAt(5); const run = S.startRun(st2, data, T, seeded(2)); run.ready = [];
    run.items.forEach(() => { S.answerItem(run, st2, true); run.i++; }); S.finish(run, st2, data, T);
    assert.strictEqual(Ep.settle(run, st2, data, T), null);
  });
  test('epics: a damaged building darkens the built epic (no lights, no motion) until it is mended; it is never lost', () => {
    const { st } = win(epicReady(), 0);
    const lit = Mp.scene(st, data, T).halves[0].v;
    assert.deepStrictEqual([lit.epics[0].built, lit.epics[0].dark], [true, false]);
    assert.ok(/class="ep0f"/.test(Art.opsSvg(lit.ops)));
    assert.ok(lit.depth.some(t => t.lit && t.body) && lit.depth.every(t => !/[<>]/.test(t.body))); // its bulbs join the night mask; its moving chairs stay out of it
    Object.assign(st.words[a0[3].w], { rl: 1, gp: 0 });
    const dark = Mp.scene(st, data, T + 1).halves[0].v;
    assert.deepStrictEqual([dark.epics[0].built, dark.epics[0].dark], [true, true]);
    assert.ok(!/ep0f/.test(Art.opsSvg(dark.ops)));
    assert.ok(dark.lit.length < lit.lit.length);
    assert.strictEqual(Ep.epicState(st, data, 0, T + 1), 'built');
    assert.strictEqual(Tn.epicInfo(st, data, 0, T + 1, true).chip, 'Dark');
    const fix = S.startRepair(st, data, a0[3].group, T + 1, seeded(6));
    while (fix.i < fix.items.length) { S.answerItem(fix, st, true); fix.i++; }
    assert.strictEqual(Mp.scene(st, data, T + 1).v.epics[0].dark, false); // lit again the moment its area's last broken word is mended
  });
  test('epics: nothing of an epic shows before it is won: no drawing, name or line on the map, the card or behind the arrow', () => {
    const E0 = Art.EPICS[0], st = epicReady(), v = Mp.scene(st, data, T).halves[0].v, info = Tn.epicInfo(st, data, 0, T);
    assert.ok(!/ep0[bf]/.test(Art.opsSvg(v.ops)));
    assert.deepStrictEqual(Object.keys(v.epics[0]).sort(), ['a', 'built', 'dark', 'x', 'y']);
    assert.strictEqual(Mp.epicName(st, 0), '');
    assert.strictEqual(info.title, 'Mystery plot');
    const home = start({ state: st, data });
    for (const txt of [JSON.stringify(info), home]) assert.ok(!txt.includes(E0.name) && !txt.includes(E0.line));
    assert.ok(/Mystery plot · Gloaming Green/.test(home));
    const { st: s } = win(st, 0);
    assert.strictEqual(Tn.epicInfo(s, data, 0, T).title, E0.name);
    assert.ok(!/Mystery plot ·/.test(start({ state: s, data, today: T + 1 })));
  });
  test('epics: a challenge round ends after its own screen and the titles, never on the town screen of the area being built', () => {
    const st = epicReady(); st.open = [0, 1]; st.areasDone = 1; data.groups.forEach(g => { st.seals[g.id] = T; });
    const run = Ep.startEpic(st, data, 0, T, seeded(5)); S.answerItem(run, st, true);
    const went = [], ctx = { state: st, data, today: T, reward: S.finish(run, st, data, T), go: n => went.push(n) };
    assert.strictEqual(ctx.reward.round, true);
    Rw.titles.act.cont(ctx);
    assert.deepStrictEqual(went, ['town']);
    const normal = S.startRun(st, data, T, seeded(5)); S.answerItem(normal, st, true);
    ctx.reward = S.finish(normal, st, data, T); Rw.titles.act.cont(ctx);
    assert.deepStrictEqual(went, ['town', 'city']);
  });
  test('titles: a 30-letter title is sized to fit its longer half on a line of the end screen, and takes two short lines at most on the village', () => {
    const at = X.need(80), html = Rw.titles.render(done(at - 10, at));
    const size = +html.match(/font-size:(\d+)px[^>]*>Hippopotomonstro\u00ADsesquipedalian</)[1];
    assert.ok(size >= 18 && size * 0.62 * 16 <= 280, 'heading ' + size + 'px');
    const st = store.blank(); st.xp = at;
    const h = Q.streakChip(st, T); assert.ok(h.includes('>Hippopotomonstro-<br>sesquipedalian<')); assert.ok(St.render({ state: st, data, today: T }).includes('Hippopotomonstro\u00ADsesquipedalian</h1>')); assert.ok(Q.streakChip(store.blank(), T).includes('>Mumbler<'), 'a new player has a title from the start');
  });
  test('epics: a session that completes two watch challenges shows both epics, one after the other', () => {
    const st = store.blank(); st.open = data.areas.map((x, a) => a); st.areasDone = 20; masterAll(st, data.words);
    st.epics[14] = { won: false, p: { d: T, n: 2 } }; // two sessions already played today
    const run = S.startRun(st, data, T, seeded(1)); run.ready = Ep.readyAreas(st, data, T);
    while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; }
    const reward = S.finish(run, st, data, T); reward.epic = Ep.settle(run, st, data, T);
    assert.deepStrictEqual([reward.epic.a, reward.epic.more.map(e => e.a)], [5, [14]]);
    const went = [], ctx = { state: st, data, today: T, reward, go: n => went.push(n), render: () => went.push('render') };
    Rw.epicEnd.act.cont(ctx);
    assert.deepStrictEqual([went, ctx.reward.epic.a], [['render'], 14]);
    assert.ok(Rw.epicEnd.render(ctx).includes(Art.EPICS[14].name));
    Rw.epicEnd.act.cont(ctx);
    assert.deepStrictEqual(went, ['render', 'quillUp']); // the day's first session: the quill, then the titles
  });
  test('epics: the win screen raises the epic on its own layer; the map draws it in place', () => {
    const { st } = win(epicReady(), 0);
    const up = Mp.scene(st, data, T, { epicRise: 0 }).halves[0].v;
    assert.ok(/ep0f/.test(Art.opsSvg(up.rise)) && !/ep0f/.test(Art.opsSvg(up.ops)));
    assert.ok(/ep0f/.test(Art.opsSvg(Mp.scene(st, data, T).halves[0].v.ops)));
  });
  await test('epics: every epic stands clear: no fog cloud is drawn over it, even with every other area still in fog', () => {
    const cell = b => [(Art.CELLS[b][0] + Art.CELLS[b][1]) / 2 * Art.STEP, (Art.CELLS[b][1] - Art.CELLS[b][0]) / 2 * Art.STEP];
    Art.EPICS.slice(0, 20).forEach((E, a) => {
      const v = Art.hamlet({ done: 1, open: [a], groups: data.areas, cur: [20, 20, 20, 20, 20], epics: { [a]: 'lit' }, epicRise: a }), ep = v.epics.find(e => e.a === a);
      const pts = [...Art.opsSvg(v.rise).matchAll(/[ML](-?[\d.]+)[ ,](-?[\d.]+)/g)].map(m => [+m[1], +m[2]]);
      assert.ok(pts.length > 20 && pts.some(p => p[1] < ep.y - 60), 'area ' + (a + 1) + ' draws a tall epic');
      for (let b = 0; b < 20; b++) { // areas open in any order, so any other area can still be in fog
        if (b === a) continue;
        const [cu, cv] = cell(b);
        if (630 + (cu + cv) * 34 + 34 <= ep.y) continue; // drawn before the epic, so behind it
        Art.puffs(cu, cv).forEach(p => pts.forEach(q => assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) > p[2] + 2.5, 'area ' + (b + 1) + "'s fog covers epic " + (a + 1))));
      }
    });
  });

  // the far side's words and art are loaded only when the bridge is near
  const crypto = require('crypto'), fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'v39.json'), 'utf8'));
  const PORT = V.PORT, ISLE = V.ISLE;
  const sha = x => crypto.createHash('sha1').update(JSON.stringify(x)).digest('hex');
  const mem = raw => ({ d: { [store.KEY]: raw }, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } });
  // the marks on moving parts split a run of thin lines into several paths: joined up again, they must be the lines v39 drew
  const asDrawn = ops => ops.reduce((l, { m, ...o }) => { const p = l[l.length - 1]; if (p && p.st === o.st && p.q === o.q && ['sh', 'ln', 'lb', 'k', 'p'].includes(o.st)) p.d += o.d; else l.push(o); return l; }, []);
  const drawn = v => { const o = Object.assign({}, v); for (const k of ['isle', 'vb', 'bridge', 'mist', 'over', 'flock', 'people', 'torches', 'marches']) delete o[k]; delete o.parts; delete o.folk; o.env = o.env.replace(/<style>@keyframes fkleg.*?<\/style>/, ''); o.ops = o.ops.filter(q => !q.folk); o.ops = asDrawn(o.ops); return sha(o); }; // v39 drew one island and said nothing of which or of a bridge, nor listed each building's own drawing
  const beside = (a, b) => Math.abs(Art.CELLS[a][0] - Art.CELLS[b][0]) === 1 && Math.abs(Art.CELLS[a][1] - Art.CELLS[b][1]) === 1;
  const playOn = (st, D, day, rnd, acc = 0.95) => { // one session as the app runs it, then the next area picked if one waits
    const run = S.startRun(st, D, day, rnd); run.ready = Ep.readyAreas(st, D, day);
    while (run.i < run.items.length) { const it = run.items[run.i]; if (it.type !== 'realfake') S.buildQuestion(it, D, rnd); S.answerItem(run, st, rnd() < acc); run.i++; }
    const r = S.finish(run, st, D, day); Ep.settle(run, st, D, day);
    const c = V.choices(st, D);
    if (c.length) { const a = c[Math.floor(rnd() * c.length)]; assert.ok(a === PORT ? st.open.length === ISLE : st.open.some(b => beside(a, b)), 'area ' + (a + 1) + ' is not beside an open one'); V.chooseArea(st, a, D); }
    return r;
  };

  const named = await import('../js/art.js?named'); (await R('art2.js')).install(named); // its own copy, so the second island's names reach no other test
  test('villagers: every building of both sides has a look of its own, with something there is a drawing of in its hand', () => {
    const { FOLK, HELD } = named.KIT, all = named.AREA_GROUPS.flat(), looks = all.map(g => FOLK[g]);
    assert.deepStrictEqual(all.filter((g, i) => !looks[i] || !HELD[looks[i][5]] || /undefined/.test(named.folkPic(g))), []);
    assert.strictEqual(new Set(looks.map(L => L.slice(2, 6).join())).size, all.length);
  });
  test('fog: every area but the first has its own short glimpse, which gives away no name, building, root or word', () => {
    assert.strictEqual(PEEK.length, named.AREAS.length);
    assert.strictEqual(new Set(PEEK).size, PEEK.length);
    const toks = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z]+/g) || [], skip = new Set(['the', 'and', 'with', 'from', 'that', 'something', 'somebody', 'old', 'new']);
    const same = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));
    const everywhere = new Set([...named.AREAS.flatMap(A => toks(A.name)), ...data40.words.map(w => w.w.toLowerCase()), ...named.AREAS.flatMap(A => A.plots.flatMap(p => p.roots.flatMap(r => toks(r[0]))))]);
    // one line of the card on a 360 px phone: 304 px, which 44 letters of this type fill; wide letters need a look in WebKit
    for (const hint of [...PEEK, Tn.bridgeFog(store.blank(), data, T).words]) assert.ok(hint.length <= 44, hint + ' takes two lines');
    PEEK.forEach((hint, a) => {
      if (!a) return assert.strictEqual(hint, '');
      assert.ok(hint.length > 10 && hint.split(' ').filter(w => w !== '·').length < 12 && !/\.$/.test(hint), a + ' length');
      const own = [named.EPICS[a].name, ...data40.areas[a].map(g => named.BNAME[g]), ...named.AREAS[a].plots.flatMap(p => p.roots.map(r => r[1]))].flatMap(toks).concat(data40.areas[a].flatMap(g => data40.byGroup[g].map(w => w.w.toLowerCase())));
      for (const t of toks(hint)) if (t.length > 2 && !skip.has(t)) { assert.ok(!everywhere.has(t), a + ' uses ' + t); assert.ok(!own.some(o => o.length > 2 && !skip.has(o) && same(t, o)), a + ' gives away ' + t); }
    });
  });
  test('fog: its card says what lifts it by the real rule, and a pick that is waiting always shows with its button', () => {
    const st = store.blank(); st.open = [0, 1]; st.areasDone = 1;
    const say = (a, D = data) => Tn.fogInfo(st, D, V.villageState(st, D, T), a), left = V.villageState(st, data, T).area(1).left, fogs = data.areas.map((x, a) => a).filter(a => !st.open.includes(a));
    const promised = fogs.filter(a => say(a).note === left + ' to start · 25 to master');
    assert.ok(fogs.every(a => promised.includes(a) || say(a).note === 'Lift a fog next to it first') && fogs.every(a => !say(a).act && Tn.card(say(a)).includes(PEEK[a])));
    st.areasDone = 2; const ready = V.choices(st, data);
    assert.deepStrictEqual(promised, ready);
    assert.ok(ready.length && ready.length < fogs.length);
    for (const a of fogs) assert.strictEqual(say(a).act.includes('data-act="choose"'), ready.includes(a));
    assert.strictEqual(Tn.next({ state: st, data, today: T }).act, 'choose');
    let went; Tn.act.choose({ state: st, data, go: (n, p) => { went = [n, p.n, p.sel]; } });
    assert.deepStrictEqual(went, ['unlock', 2, -1]);
    st.open.push(ready[0]); assert.notStrictEqual(Tn.next({ state: st, data, today: T }).act, 'choose');
    const all = Object.assign(store.blank(), { open: Array.from({ length: 20 }, (x, i) => i), areasDone: 20, days: { [T]: { sessions: 1 } } }), won = Object.assign(store.blank(), all, { epics: { bridge: { won: true, t: T } } }), n = (s, d) => Tn.next({ state: s, data: d, today: T });
    assert.deepStrictEqual([n(all, data).act, n(all, data).a, n(won, data40).act], ['epic', 'bridge', 'choose']); assert.ok(!['choose', 'epic'].includes(n(won, data).act)); // over the bridge once its words are loaded
  });
  test('fog: a building that moves takes nothing from the clouds or anything else that reaches into its corner of the map', () => {
    const real = d => { // the bounds by walking along each path
      const b = [1e9, 1e9, -1e9, -1e9]; Art.shapes(d).forEach(s => s.p.forEach(([x, y]) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); })); return b; };
    let clouds = 0;
    for (const [done, open] of [[0, [0]], [1, [0, 1]], [4, [0, 1, 2, 3, 4]]]) for (const n of [1, 15]) {
      const v = Art.hamlet({ isle: 0, done, open, lv: Art.AREA_GROUPS.map(() => [n, n, n, n, n]), groups: Art.AREA_GROUPS, worn: {}, lit: {}, fresh: {}, epics: {}, sign: {} });
      const all = v.ops.filter(o => typeof o.d === 'string' && o.d && o.st !== 'raw').map(o => ({ o, b: real(o.d) })), rims = v.areas.filter(a => a.state === 'fog').map(a => Mp.cloudPath(v, a.i));
      for (const id of Object.keys(v.parts)) {
        const { art, hole: [x, y, w, h] } = Mp.live(v, id, 0);
        const P = v.parts[id], base = Mp.footing(P.ops, id[0] === 'e'), front = art.split('<g class="infront">')[1];
        assert.ok(id[0] === 'e' || n < 15 || base >= 3 || !(P.ops[0].k === 'w' && P.ops[0].q === 1 && P.ops[2].k === 't' && !P.ops[2].m), id);
        P.ops.slice(0, base).forEach(o => assert.ok(art.includes(`"${o.d}"`) && !front.includes(`"${o.d}"`), id + ': the ground it stands on stays under the clouds'));
        for (const { o, b } of all) if (!v.parts[id].ops.includes(o) && b[0] < x + w && x < b[2] && b[1] < y + h && y < b[3]) { assert.ok(art.includes(`"${o.d}"`), id + ' leaves out ' + o.d.slice(0, 40)); if (o.st === 'k' && rims.some(r => r.slice(0, 12) === o.d.slice(0, 12))) clouds++; }
      }
    }
    assert.ok(clouds > 50, clouds + ' clouds beside a building');
  });
  test('status strip: the village paints the page behind the clock like its sea, by the hour and light enough for black text, and every other screen puts the yellow back', async () => {
    const U = await R('ui.js'), was = globalThis.document, el = () => ({ style: { setProperty(k, x) { this[k] = x; } } }), meta = {}, html = el(), body = el();
    const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    globalThis.document = { documentElement: html, body, querySelector: () => meta };
    try {
      const at = h => Mp.strip(Mp.light(h * 60).top);
      assert.strictEqual(at(12), Art.WATER.toLowerCase()); assert.notStrictEqual(at(12), at(23));
      for (let h = 0; h < 24; h += 0.5) assert.ok((lum(at(h)) + 0.05) / 0.05 >= 4.5, h + ' ' + at(h));
      U.edge(at(23)); assert.deepStrictEqual([html.style.background, body.style.background, meta.content], Array(3).fill(at(23)));
      U.edge(); assert.deepStrictEqual([html.style.background, body.style.background, meta.content], ['', '', '#FFC72C']);
    } finally { globalThis.document = was; }
    const main = fs.readFileSync(path.join(__dirname, '../js/main.js'), 'utf8'); assert.ok(/app\.innerHTML = S\.render\(ctx, ctx\.p\);\s+if \(ctx\.screen !== 'town'\) edge\(\);/.test(main), 'in the same step as the screen');
  });
  test('village: the main button is the next area, then the day\'s round, more of the words due, the boss, a riddle to play, and then nothing more today', () => {
    const st = store.blank(), ctx = { state: st, data, today: T }, go = (c = ctx) => Tn.goHtml(c, null), N = () => Tn.next(ctx), dot = h => h.includes('newdot');
    st.exported = T;
    assert.deepStrictEqual([N().act, N().n], ['start', C.NEW_MAX]); assert.ok(go().includes('0 to review · 10 new') && !dot(go())); // a brand-new player
    masterAll(st, areaWords(0)); data.areas.flat().forEach(g => { st.seals[g] = T; }); st.areasDone = 1;
    assert.strictEqual(N().act, 'choose'); assert.ok(!/data-act="start"/.test(start(ctx)));
    st.open.push(1); st.days[T] = { sessions: 5, fresh: C.NEW_PER_DAY };
    const [w0, ...more] = areaWords(0); st.words[w0.w].due = T; [w0, ...more].slice(0, C.BOSS.min).forEach(w => { st.words[w.w].wr = 1; });
    assert.deepStrictEqual([N().label, N().sub], ['Keep going', 'Done today · optional']); assert.ok(dot(go()) && go().includes(', something new"') && Tn.streakSheetRows(ctx).includes('data-act="boss"'));
    st.words[w0.w].due = T + 1; assert.strictEqual(N().act, 'boss'); assert.ok(!dot(go()) && Tn.streakSheetRows(ctx).includes('Practise more') && Tn.streakSheetRows(ctx).includes('Learn 5 more'));
    st.boss = { wk: D.weekStart(T), won: true }; assert.ok(Ep.isRound(0)); assert.deepStrictEqual([N().act, N().a], ['epic', 0]); assert.ok(/data-act="epic" data-a="0"/.test(go()));
    st.epics[0] = { won: true }; assert.deepStrictEqual([N().act, N().label, N().sub], ['more', 'Learn 5 more', 'Done today · optional']); assert.ok(/class="btn main" data-act="more"/.test(go()) && Tn.streakSheetRows(ctx).includes('Practise more') && !Tn.streakSheetRows(ctx).includes('Learn 5 more'));
    st.days[T].fresh = C.NEW_PER_DAY + C.NEW_EXTRA.max; assert.strictEqual(N().sub, 'Done today · optional'); assert.ok(/class="btn main" data-act="start"/.test(go()) && go().includes('Practise more') && !dot(go()) && !Tn.streakSheetRows(ctx).includes('Practise more'));
    st.exported = T - 30; assert.ok(dot(go()) && /data-act="export"/.test(Tn.streakSheetRows(ctx)));
  });
  test('village: more reviews than a session holds still starts with them, and few new words', () => {
    const st = store.blank(), ctx = { state: st, data, today: T }; st.exported = T; masterAll(st, areaWords(0).slice(0, 20)); areaWords(0).slice(0, 20).forEach(w => { st.words[w.w].due = T; });
    assert.ok(Tn.goHtml(ctx, null).includes('13 to review · 2 new'));
    st.areasDone = 1; assert.ok(Tn.goHtml(ctx).includes('Pick the next area'));
  });
  const playRound = (st, day, seed = 3) => { const run = S.startRun(st, data, day, seeded(seed)); while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; } return S.finish(run, st, data, day); };
  const main = (st, day = T) => { const h = Tn.goHtml({ state: st, data, today: day }, null), m = h.match(/^<button class="btn main( \w+)?".*?<b>(.*?)<\/b><span>(.*?)<\/span>/); return [(m[1] || '').trim(), m[2], m[3]]; };
  const dueRec = due => ({ seen: 1, s: 2, f: { D: 5, S: 2, I: 2 }, last: due - 2, due }), DONE = 'Done today · optional';
  test('one round a day: blue with the real size of the round until one is finished, then done for the day; the streak counts as before', () => {
    const fresh = store.blank(); fresh.exported = T; assert.deepStrictEqual(main(fresh), ['blue', 'Start · 10 words', '0 to review · 10 new']); // a brand-new player
    fresh.days[T] = { sessions: 0, answers: 0, correct: 0, xp: 0, fresh: 3 }; assert.strictEqual(main(fresh)[0], 'blue'); // left halfway: not done
    assert.strictEqual(playRound(fresh, T).streak, 1); assert.deepStrictEqual(main(fresh), ['', 'Keep going', DONE]);
    assert.strictEqual(playRound(fresh, T).streak, 1); assert.strictEqual(playRound(fresh, T + 1).streak, 2); assert.strictEqual(main(fresh, T + 2)[0], 'blue');
    const behind = openAll(store.blank()); data.words.slice(0, 100).forEach(w => { behind.words[w.w] = dueRec(T - 5); }); // far behind: still one round
    assert.deepStrictEqual(main(behind), ['blue', 'Start · 15 words', '14 to review · 1 new']); playRound(behind, T); assert.deepStrictEqual(main(behind), ['', 'Keep going', DONE]);
    const calm = store.blank(); masterAll(calm, areaWords(0)); assert.deepStrictEqual(main(calm), ['blue', 'Start · 15 words', '15 to review · 0 new']); // nothing due: a round of words to keep fresh
    playRound(calm, T); calm.areasDone = 0; assert.notStrictEqual(main(calm)[0], 'blue');
    calm.areasDone = 1; assert.deepStrictEqual(main(calm).slice(0, 2), ['blue', 'Pick the next area']); calm.days = {}; assert.strictEqual(main(calm)[1], 'Pick the next area'); // before and after the round
  });
  test('one round a day: a repair leaves the day and the streak as they were, and the round after it counts once; days already in a save stay', () => {
    const st = openAll(store.blank()), gid = data.areas[0][0], ws = data.byGroup[gid]; masterAll(st, areaWords(0), T - 5); st.exported = T; st.days[T - 1] = { sessions: 1 }; // could be a repair from before
    const broken = () => ws.slice(0, 2).forEach(w => Object.assign(st.words[w.w], { rl: 1, gp: 0, md: T - 5 })), repair = day => { broken(); const run = S.startRepair(st, data, gid, day, seeded(3)); while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; } return S.finish(run, st, data, day); };
    const today = day => Q.quillSheet(st, day).includes('Today, not done yet');
    const r = repair(T); assert.deepStrictEqual([r.streak, r.quill, r.xp.streak, r.xp.correct > 0, r.mended.length, st.words[ws[0].w].rl], [1, null, 0, true, 2, 0]);
    assert.ok(main(st)[0] === 'blue' && main(st)[1].startsWith('Start') && today(T));
    const n = playRound(st, T); assert.deepStrictEqual([n.streak, n.xp.streak, st.days[T].sessions, main(st)[1], today(T)], [2, 2, 1, 'Keep going', false]);
    assert.strictEqual(repair(T).streak, 2); assert.deepStrictEqual([st.days[T].sessions, main(st)[1]], [1, 'Keep going']);
    repair(T + 1); assert.strictEqual(K.streak(st, T + 2), 0); st.freezes = 1; assert.strictEqual(K.applyFreezes(st, T + 2), 1); assert.strictEqual(K.streak(st, T + 2), 2); // a day of repairs alone is a missed day
  });
  test('one round a day: a round left early keeps its answers and XP but not the day or the streak; one played to its end counts, a lost boss too', () => {
    const st = store.blank(); st.exported = T; st.days[T - 1] = { sessions: 1 };
    const leave = n => { const run = S.startRun(st, data, T, seeded(3)); while (run.i < (n || run.items.length - 1)) { S.answerItem(run, st, true); run.i++; } const xp = st.xp; return [S.finish(run, st, data, T), run, st.xp - xp]; };
    const [r, run, xp] = leave(1); assert.deepStrictEqual([r.left, r.streak, r.quill, r.xp.streak, xp, st.words[run.items[0].w].seen, st.days[T].answers], [true, 1, null, 0, C.XP.correct, 1, 1]);
    assert.ok(main(st)[0] === 'blue' && main(st)[1].startsWith('Start') && Q.quillSheet(st, T).includes('Today, not done yet'));
    for (const s of ['titles', 'city']) { const h = Rw[s].render({ state: st, data, today: T, reward: r }); assert.ok(h.includes('Left early') && !h.includes('Session done'), s); }
    assert.strictEqual(leave(0)[0].left, true); assert.deepStrictEqual([st.days[T].sessions, main(st)[0]], [0, 'blue']); // the last question not answered
    const full = playRound(st, T); assert.deepStrictEqual([full.left, full.streak, full.xp.streak, st.days[T].sessions, main(st)[0] === 'blue'], [false, 2, 2, 1, false]);
    leave(1); assert.deepStrictEqual([st.days[T].sessions, K.streak(st, T)], [1, 2]);
    const b = store.blank(); masterAll(b, areaWords(0), T - 5); areaWords(0).slice(0, C.BOSS.size).forEach(w => { Object.assign(b.words[w.w], { wr: 2, due: T }); });
    const boss = n => { const run = Bs.startBoss(b, data, T, seeded(2)); while (run.i < (n || run.items.length)) { S.answerItem(run, b, false); run.i++; } return S.finish(run, b, data, T); };
    boss(1); assert.strictEqual(b.days[T].sessions, 0); assert.deepStrictEqual([boss(0).boss.won, b.days[T].sessions, K.streak(b, T)], [false, 1, 1]);
  });
  test('one round a day: words being learned come before placement checks across areas, and checks still get the places new words leave', () => {
    const st = store.blank(), early = areaWords(0).slice(0, 30), late = areaWords(3), asked = () => S.plan(st, data, T, seeded(2)).items.filter(it => !['intro', 'realfake'].includes(it.type)).map(it => st.words[it.w].seen ? 'learning' : 'check'), n = k => asked().filter(x => x === k).length;
    st.open = [0, 3]; early.forEach(w => { st.words[w.w] = { k: 1, due: T - 9 }; }); late.slice(0, 6).forEach(w => { st.words[w.w] = dueRec(T); });
    assert.deepStrictEqual([n('learning'), n('check')], [6, 5]); // and 4 new
    late.forEach(w => { st.words[w.w] = dueRec(T); }); assert.deepStrictEqual([n('learning'), n('check')], [14, 0]); // and 1 new
    areaWords(0).slice(30).forEach(w => { st.words[w.w] = { k: 1, due: T }; }); assert.deepStrictEqual([n('learning'), n('check')], [14, 1]); // no new words left: the area waits for its checks alone
  });
  test('titles: every one fits the village chip in two short lines, whole', () => {
    for (let n = 1; n <= X.TITLES; n++) { const t = X.titleName(n), l = X.titleLines(t); assert.ok(l.length <= 2 && l.every(x => x.length <= 17), t); assert.strictEqual(l.length < 2 ? l[0] : l[0].endsWith('-') && !t.includes('- ') && t.replace(/-/g, '') === (l[0] + l[1]).replace(/-/g, '') ? t : l.join(' '), t); assert.strictEqual(X.titleSoft(t).replace('\u00AD', ''), t); }
  });
  test('Practice is gone: no screen, file or way to it, and an unknown screen is the village', () => {
    const main = fs.readFileSync(path.join(__dirname, '../js/main.js'), 'utf8'); assert.ok(main.includes("ctx.screen = SCREENS[name] ? name : 'town'") && main.includes("ctx.run ? 'play' : !ctx.state.placement ? 'placeIntro' : back ? 'stats' : 'town'"));
    const js = path.join(__dirname, '../js'); for (const f of fs.readdirSync(js, { recursive: true }).filter(f => f.endsWith('.js'))) assert.ok(!/go\('home'\)|home\.js/.test(fs.readFileSync(path.join(js, f), 'utf8')), f);
  });
  test('fog: a picked one is outlined round its whole cloud, and it is that area\'s cloud, on both sides', () => {
    for (const isle of [0, 1]) {
      const st = store.blank(); if (isle) { st.open = Array.from({ length: 20 }, (x, i) => i).concat(PORT); st.areasDone = 20; st.epics.bridge = { won: true }; }
      const v = Mp.scene(st, data40, T).v, fogs = v.areas.filter(A => A.state === 'fog');
      assert.strictEqual(fogs.length, 19);
      for (const A of fogs) {
        const c = [...Mp.cloudPath(v, A.i).matchAll(/M([-\d.]+) ([-\d.]+)a([\d.]+)/g)].map(m => [+m[1] + +m[3], +m[2]]);
        assert.ok(c.length === 9 && c.every(([x, y]) => Math.abs(x - A.x) < 100 && Math.abs(y - A.y + 14) < 60), 'area ' + A.i);
        const r = Mp.fogRing(v, A.i, true);
        assert.ok(r.ring.includes('mask="url(#ringcut)"') && r.ring.includes(Art.YELLOW) && r.ring.includes('ring1 puff') && r.art.includes('class="puff"')); // the mask leaves the outer edge only
        assert.ok(!Mp.fogRing(v, A.i, false).art);
      }
    }
  });
  test('village: the map alone, with no tour or help button, and an old save that counted visits still opens', () => {
    const st = store.migrate(JSON.parse(JSON.stringify(Object.assign(store.blank(), { xp: 7, toured: 1, villageVisits: 1, villageDay: T })))), ctx = { state: st, data, today: T, p: {} };
    const first = Tn.render(ctx);
    assert.ok(/id="info"[^>]* hidden/.test(first) && !/areas complete|data-act="view"|until area|lit windows|<h1/.test(first) && Tn.goHtml(ctx).includes('data-act="quill"'));
    assert.ok(![first, St.render(ctx)].some(h => /data-act="tour"|How the village works/.test(h)));
    assert.strictEqual(st.xp, 7);
  });
  test('data: the second island adds 1,000 words in 100 families of 10 and 20 areas, with no headword twice across both', () => {
    assert.deepStrictEqual([data40.words.length, data40.groups.length, data40.areas.length, data.areas.length], [2000, 200, 40, 20]);
    assert.strictEqual(new Set(data40.words.map(w => w.w)).size, 2000);
    assert.strictEqual(new Set(data40.areas.flat()).size, 200);
    const farIds = new Set(farJson.groups.groups.map(g => g.id)), errs = [];
    assert.deepStrictEqual([...farIds].sort(), Art.AREA_GROUPS.slice(ISLE).flat().sort(), 'the families are the ones the areas are built from');
    for (const g of farJson.groups.groups) { if (data40.byGroup[g.id].length !== 10) errs.push(g.id + ' has ' + data40.byGroup[g.id].length + ' words'); for (const k of ['name', 'origin', 'note', 'pic']) if (!g[k]) errs.push(g.id + ': no ' + k); }
    for (const w of farJson.words.words) { // the rules of tools/check-words.js
      if (!farIds.has(w.group)) errs.push(w.w + ': family ' + w.group);
      for (const k of ['w', 'group', 'pos', 'say', 'm', 'ex', 'gap']) if (typeof w[k] !== 'string' || !w[k].trim()) errs.push(w.w + ': missing ' + k);
      for (const k of ['syn', 'ant', 'near']) if (!Array.isArray(w[k]) || w[k].some(x => !x || !x.w || !x.m)) errs.push(w.w + ': bad ' + k);
      if (!(w.lvl >= 1 && w.lvl <= 4)) errs.push(w.w + ': lvl ' + w.lvl);
      if (typeof w.gap === 'string' && w.gap.split('___').length !== 2) errs.push(w.w + ': gap needs one ___');
      if (w.gaps !== undefined && (!Array.isArray(w.gaps) || w.gaps.some(g => typeof g !== 'string' || g.split('___').length !== 2))) errs.push(w.w + ': each of gaps needs one ___');
      const rq = ['root', 'clue', 'parts'].filter(k => w[k] !== undefined);
      if (rq.length && (rq.length < 3 || rq.some(k => typeof w[k] !== 'string' || !w[k].trim()))) errs.push(w.w + ': root, clue and parts go together');
      else if (rq.length && (w.root.split(' · ').length !== 2 || ![...w.w].map(c => c.normalize('NFD')[0]).join('').toLowerCase().includes(w.root.split(' · ')[0]))) errs.push(w.w + ': root form not in the word');
      if (hasFar && !(w.hook && w.hook.trim().split(/\s+/).length <= 10)) errs.push(w.w + ': hook');
    }
    for (const f of data40.fakes) if (data40.byW[f]) errs.push('fake is a word: ' + f);
    if (hasFar) { assert.strictEqual(farJson.words.fakes.length, 300); assert.strictEqual(new Set(farJson.words.words.map(w => w.hook)).size, 1000); }
    assert.deepStrictEqual(errs.slice(0, 10), []);
    assert.ok(!read('words.json').stub && !(hasFar && farJson.words.stub), 'stub words are never committed');
    if (!hasFar) console.log('     data/words-b.json is not here yet: the second island was tested on made-up words');
  });
  test('merge-words: builds both app files, and fails on a headword twice across the islands, a family not of 10 or a word of an unknown family', () => {
    const os = require('os'), { spawnSync } = require('child_process'), root = path.join(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-merge-'));
    ['tools', 'data'].forEach(d => fs.mkdirSync(path.join(tmp, d)));
    ['merge-words.js', 'stub-far.js'].forEach(f => fs.copyFileSync(path.join(root, 'tools', f), path.join(tmp, 'tools', f)));
    ['words-1.json', 'words-2.json', 'words-3.json', 'words-4.json', 'words-5.json', 'groups.json'].forEach(f => fs.copyFileSync(path.join(root, 'data', f), path.join(tmp, 'data', f)));
    const merge = () => spawnSync(process.execPath, [path.join(tmp, 'tools', 'merge-words.js')], { encoding: 'utf8' }), put = (f, o) => fs.writeFileSync(path.join(tmp, 'data', f), JSON.stringify(o)), get = f => JSON.parse(fs.readFileSync(path.join(tmp, 'data', f), 'utf8'));
    assert.strictEqual(merge().status, 0); // no second island yet
    assert.deepStrictEqual(get('words.json'), read('words.json')); assert.ok(!fs.existsSync(path.join(tmp, 'data', 'words-b.json')));
    const stub = require('../tools/stub-far.js')(), parts = (ws = stub.words.words) => [0, 1, 2, 3, 4].forEach(i => put('words-' + (i + 6) + '.json', { words: ws.slice(i * 200, i * 200 + 200).map(w => Object.assign({}, w, { stub: undefined })), fakes: stub.words.fakes.slice(i * 60, i * 60 + 60) }));
    put('groups-b.json', { groups: stub.groups.groups.map(g => Object.assign({}, g, { words: [] })) }); parts();
    assert.strictEqual(merge().status, 0);
    assert.deepStrictEqual([get('words-b.json').words.length, get('words-b.json').fakes.length, get('groups-b.json').groups.every(g => g.words.length === 10), get('words.json').words.length], [1000, 300, true, 1000]);
    const twice = stub.words.words.slice(); twice[5] = Object.assign({}, twice[5], { w: data.words[0].w }); parts(twice);
    assert.ok(merge().status === 1 && /headword twice/.test(merge().stderr));
    parts(stub.words.words.slice(1)); assert.ok(/has 9 words, needs 10/.test(merge().stderr));
    const lost = stub.words.words.slice(); lost[0] = Object.assign({}, lost[0], { group: data.groups[0].id }); parts(lost);
    assert.ok(/no group with id/.test(merge().stderr));
    fs.rmSync(tmp, { recursive: true });
  });

  test('old saves: a v39 save loads exactly as it was saved, and the player is where they were, with a session waiting', () => {
    for (const k of ['mid', 'all']) {
      const { save, meta } = fx.saves[k], ls = mem(save), st = store.load(ls), was = Object.assign(JSON.parse(save), { sea: {}, seaDue: [], gear: store.blankGear() });
      assert.deepStrictEqual(st, was, k); // every word record, xp, open areas, areasDone, epics, seals, days, freezes
      for (const f of ['words', 'xp', 'open', 'areasDone', 'epics', 'seals', 'days', 'freezes', 'frozen', 'quillBest', 'boss', 'placement']) assert.ok(f in st && JSON.stringify(st[f]) === JSON.stringify(was[f]), k + ': ' + f);
      store.save(st, ls); assert.deepStrictEqual(JSON.parse(ls.d[store.KEY]), was, k + ': saved again as it was');
      assert.strictEqual(Object.keys(ls.d).length, 1, 'nothing set aside as unreadable');
      assert.deepStrictEqual([V.curArea(st), V.choices(st), V.choices(st, data), ['mastered', 'learning', 'known', 'new'].reduce((o, k) => Object.assign(o, { [k]: data.words.filter(w => sch.status(st.words[w.w]) === k).length }), {})], [meta.cur, meta.choices, meta.choices, meta.counts], k);
      const now = S.plan(st, data, meta.day, seeded(7)).items.filter(it => it.type !== 'realfake'); assert.ok(now.length >= 10 && now.every(it => V.isOpen(st, data, data.byW[it.w].group)), k + ': a full session, none of it from the fog');
      const old = S.startRun(st, data, meta.day, seeded(7), JSON.parse(JSON.stringify(meta.plan))), copy = store.load(mem(save)); while (old.i < old.items.length) { S.answerItem(old, copy, true); old.i++; }
      assert.ok(S.finish(old, copy, data, meta.day).xp.total > 0, k + ': a session planned by the old rules still finishes');
      const s = Mp.scene(st, data, meta.day), [near, far] = s.halves.map(h => h.v);
      assert.ok(!V.bridged(st) && !s.v.bridge && !far.plots.length, 'the bridge and all past it are in fog'); assert.strictEqual(drawn(near), meta.scene, k + ': the town is drawn as v39 drew it, its mended buildings as whole ones');
      V.updateAreas(st, data, meta.day); // on opening the village: every word of its area is already started
      assert.strictEqual(Tn.where(st, data), k === 'mid' ? 'Area 8 of 20 · choose the next' : 'All 20 areas open · bridge test ready', k);
    }
  });
  test('old saves: area 2 just opened under the old rule, words mastered in the fog, a session half done: nothing is lost and it plays on; a waiting pick stays', () => {
    const st = store.blank(), fog = areaWords(9).slice(0, 5); masterAll(st, a0); masterAll(st, fog); learn(st, areaWords(3).slice(0, 6)); st.open = [0, 3]; st.areasDone = 1;
    const ls = mem(JSON.stringify(st)), run = S.startRun(st, data, T, seeded(3), [...fog, ...areaWords(12).slice(0, 2)].map(w => ({ w: w.w, type: st.words[w.w] ? 'gap' : 'intro' }))); S.answerItem(run, st, true); run.i++;
    store.save(st, ls); store.saveRun(run, ls);
    const st2 = store.load(ls), run2 = store.loadRun(ls); assert.deepStrictEqual(st2, JSON.parse(JSON.stringify(st))); assert.ok(store.runFits(run2, data));
    while (run2.i < run2.items.length) { S.answerItem(run2, st2, true); run2.i++; }
    const reward = S.finish(run2, st2, data, T); assert.ok(Rw.city.render({ state: st2, data, today: T, reward }).includes('44 to start · 25 to master'));
    assert.deepStrictEqual([st2.open, st2.areasDone], [[0, 3], 1]); assert.ok(Object.keys(st.words).every(w => st2.words[w].seen));
    const wait = store.blank(); masterAll(wait, a0.slice(0, 25)); wait.areasDone = 1; V.updateAreas(wait, data, T); assert.deepStrictEqual([wait.areasDone, V.choices(wait)], [1, [1, 2, 3, 4]]);
  });
  test('old saves: a building an older version mended in gold draws as one never damaged, on both sides', () => {
    const { save, meta } = fx.saves.all, st = store.load(mem(save)), never = JSON.parse(save), rec = (s, w) => s.words[w.w] || {};
    const gilt = data.groups.map(g => g.id).filter(g => data.byGroup[g].some(w => rec(st, w).gold) && !data.byGroup[g].some(w => rec(st, w).rl));
    assert.ok(gilt.length > 5, 'the save holds mended buildings');
    for (const w in never.words) delete never.words[w].gold;
    for (const g of gilt) {
      const b = V.buildingInfo(st, data, g, meta.day);
      assert.deepStrictEqual(b, V.buildingInfo(never, data, g, meta.day), g);
      assert.strictEqual(Art.familyLandmarkPicture(g, { lv: b.level, worn: b.worn, gold: 3 }), Art.familyLandmarkPicture(g, { lv: b.level }), g);
      const ids = d => Art.familyLandmarkPicture(g, d).replace(/wtc\d+/g, 'id'); // each drawing numbers its own clip paths
      assert.strictEqual(ids({ lv: b.level, worn: 2, gold: 3 }), ids({ lv: b.level, worn: 2 }), g + ', broken again');
    }
    assert.strictEqual(drawn(Mp.scene(st, data, meta.day).halves[0].v), drawn(Mp.scene(never, data, meta.day).halves[0].v));
    const every = Object.fromEntries(data40.areas.flatMap((a, i) => a.map((g, k) => [i + '-' + k, 3])));
    for (const isle of [0, 1]) {
      const town = { isle, done: 40, open: [...Array(40).keys()], groups: data40.areas };
      assert.strictEqual(sha(Art.hamlet(Object.assign({ gold: every }, town))), sha(Art.hamlet(town)), 'side ' + (isle + 1));
    }
  });
  test('old saves: a hand-written save of the v39 shape loads with every field kept, and plays on', () => {
    const raw = '{"v":2,"created":19990,"words":{"' + a0[0].w + '":{"seen":1,"s":3,"gp":1,"f":{"D":5.1,"S":31.2,"I":30},"last":19998,"due":20028,"n":6,"ok":5,"md":19998,"wr":1,"bw":1,"gold":1},' +
      '"' + a0[1].w + '":{"seen":1,"s":3,"gp":0,"f":{"D":6,"S":2.5,"I":1},"last":19999,"due":20000,"n":4,"ok":3,"md":19996,"rl":1,"wr":2},"' + a0[2].w + '":{"k":1,"due":19990},"' + a0[3].w + '":{"seen":1,"s":1,"f":{"D":5,"S":1.2,"I":1},"last":19999,"due":20000,"n":1,"ok":1}},' +
      '"xp":1234,"days":{"19998":{"sessions":2,"answers":30,"correct":27,"xp":210,"fresh":8},"19999":{"sessions":1,"answers":15,"correct":15,"xp":120}},"placement":{"level":2,"known":175,"day":19990},"areasDone":1,"open":[0,3],' +
      '"lastAcc":0.9,"freezes":1,"frozen":[19995],"exported":19997,"persist":true,"auto":false,"quillBest":2,"seals":{"vert":19998},"boss":{"wk":19992,"won":true},"epics":{"0":{"won":false,"o":19998,"t":19999,"p":{"d":19999,"n":1}}},"toured":1}';
    const ls = mem(raw), st = store.load(ls);
    assert.deepStrictEqual(st, Object.assign(JSON.parse(raw), { sea: {}, seaDue: [], gear: store.blankGear() }));
    assert.deepStrictEqual([V.curArea(st), st.open, st.areasDone, st.xp, K.streak(st, 20000) >= 2], [3, [0, 3], 1, 1234, true]);
    const before = JSON.parse(raw), r = playOn(st, data, 20000, seeded(3), 1);
    assert.ok(r.xp.total > 0 && st.xp > 1234 && st.days[19998].xp === 210 && st.seals.vert === 19998 && st.epics[0].p.n === 1);
    for (const w of Object.keys(before.words)) assert.ok(st.words[w], w + ' is still there');
    store.save(st, ls); assert.deepStrictEqual(store.load(ls), st);
  });
  test('first side: every area keeps its place, name, families and drawing from v39, whatever is loaded', () => {
    assert.deepStrictEqual(Art.CELLS.slice(0, ISLE), fx.cells);
    assert.deepStrictEqual(Art.AREAS.slice(0, ISLE).map(A => [A.name, A.sec, A.land, A.meaning, A.hint, A.secret]), fx.areas);
    assert.deepStrictEqual([Art.AREA_GROUPS.slice(0, ISLE), data.areas, data40.areas.slice(0, ISLE)], [fx.groups, fx.groups, fx.groups]);
    const open = [0, 3, 1, 4, 2, 7, 13, 6, 5, 9, 8, 12, 10, 11, 14, 15, 16, 17, 18, 19], groups = fx.groups;
    const sts = { fresh: {}, cur: { done: 0, cur: [20, 12, 7, 3, 1], groups }, done5: { done: 5, open, cur: [20, 15, 10, 5, 0], groups, alive: true }, done20: { done: 20, groups },
      worn: { done: 12, open, groups, worn: { '0-0': 1, '3-2': 3, '4-4': 5 }, epics: { 0: 'lit', 3: 'dark' }, alive: true } };
    for (const k in sts) assert.strictEqual(drawn(Art.hamlet(sts[k])), fx.draw[k], k);
    for (const k of ['mid', 'all']) assert.strictEqual(drawn(Mp.scene(store.load(mem(fx.saves[k].save)), data40, fx.saves[k].meta.day).halves[0].v), fx.saves[k].meta.scene, k + ' with the far side loaded');
  });
  test('first side: with the far side loaded, sessions, choices and unlock rules are the same until the first is complete', () => {
    const { save, meta } = fx.saves.mid, st = store.load(mem(save)), rnd = seeded(9), mix = (D, day) => S.plan(st, D, day, seeded(day)).items.map(i => i.type === 'realfake' && !i.real ? 'fake' : i.type + ' ' + i.w); // which made-up word is shown may differ
    for (let d = meta.day; d < meta.day + 40; d++) {
      assert.deepStrictEqual(mix(data40, d), mix(data, d), 'day ' + d);
      assert.deepStrictEqual([V.choices(st, data40), V.villageState(st, data40, d).cur, V.villageState(st, data40, d).done], [V.choices(st), V.villageState(st, data, d).cur, V.villageState(st, data, d).done]);
      playOn(st, data, d, rnd);
    }
    assert.ok(st.areasDone > 7 && st.areasDone < ISLE, 'areas done: ' + st.areasDone);
    assert.strictEqual(V.needOf(0, 50), 25); assert.strictEqual(V.needOf(PORT, 50), 50);
  });
  test('map speed: drawing the first side lays out and draws nothing of the far one, loaded or not', () => {
    const st = store.load(mem(fx.saves.mid.save)), day = fx.saves.mid.meta.day;
    const t0 = Date.now(), a = Mp.scene(st, data, day, { fresh: { '0-0': 1 } }).halves[0].v, t1 = Date.now(), b = Mp.scene(st, data40, day, { fresh: { '0-1': 1 } }).halves[0].v, t2 = Date.now(); // fresh: so neither comes from the scene cache
    assert.deepStrictEqual([b.ops.length, b.plots.length, b.areas.length, b.clouds.length, b.depth.length], [a.ops.length, a.plots.length, 20, a.clouds.length, a.depth.length]);
    assert.ok(b.plots.every(p => p.a < ISLE) && b.areas.every(A => A.i < ISLE) && b.epics.every(e => e.a < ISLE));
    assert.ok(t2 - t1 < (t1 - t0) * 1.5 + 150, 'with the far side loaded: ' + (t2 - t1) + ' ms, without: ' + (t1 - t0) + ' ms');
    const far = Art.hamlet({ isle: 1, done: 20, open: st.open.concat([...Array(40).keys()].filter(i => !st.open.includes(i)).slice(0, 20 - st.open.length)), groups: data40.areas });
    assert.ok(far.plots.length === 0 && !far.env && far.ops.length <= 40 && far.areas.filter(Boolean).every(A => A.state === 'fog'), 'the far side in fog is only its clouds');
    console.log('     first side drawn in ' + (t1 - t0) + ' ms, ' + (t2 - t1) + ' ms with the far side loaded');
  });
  await test('loading: the far side\'s words and art are fetched only when needed, kept by the worker once fetched, and no audio is ever precached', async () => {
    const root = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(root, f), 'utf8'), sw = src('sw.js'), shell = /const SHELL = \[([\s\S]*?)\];/.exec(sw)[1], far = ['data/words-b.json', 'data/groups-b.json', 'js/art2.js'];
    for (const f of far) assert.ok(!shell.includes(f) && !src('index.html').includes(f.split('/')[1]), f + ' is not part of the first download');
    assert.ok(!shell.includes('audio/') && !src('index.html').includes('audio/'));
    assert.ok(/\['data\/words\.json', 'data\/groups\.json'\]\.map\(getJson\)/.test(src('js/main.js')) && !/^import[^\n]*art2/m.test(src('js/main.js')) && /import\('\.\/art2\.js\?v=\d+'\)/.test(src('js/main.js')));
    const boot = async (old, hit) => {
      const on = {}, added = [], put = [];
      const caches = { keys: async () => Object.keys(old), open: async k => ({ addAll: async rs => { added.push(...rs.map(r => r.url)); }, match: async u => typeof u === 'string' ? old[k] && old[k].includes(u) : hit, put: async r => { put.push(r.url); } }) };
      new Function('self', 'caches', 'Request', 'location', 'fetch', sw)({ addEventListener: (t, f) => { on[t] = f; }, skipWaiting() {} }, caches, class { constructor(u) { this.url = u; } }, { origin: 'https://x.test' }, async u => ({ ok: true, url: u, clone() { return this; } }));
      let done; on.install({ waitUntil: p => { done = p; } }); await done;
      const get = async u => { let res; on.fetch({ request: { method: 'GET', url: 'https://x.test/app/' + u }, respondWith: p => { res = p; } }); await res; };
      for (const u of ['data/words-b.json', 'data/groups-b.json', 'js/art2.js?v=' + APP_VERSION, 'js/main.js?v=' + APP_VERSION, 'data/words.json']) await get(u);
      return { added, put: put.map(u => u.replace('https://x.test/app/', '')) };
    };
    const first = await boot({}, undefined);
    assert.ok(!first.added.some(u => /words-b|groups-b|art2/.test(u)));
    assert.deepStrictEqual(first.put, ['data/words-b.json', 'data/groups-b.json', 'js/art2.js?v=' + APP_VERSION], 'kept on first fetch, and only these');
    const later = await boot({ wordtown_v39: ['data/words-b.json'] }, { ok: true });
    assert.deepStrictEqual(later.added.filter(u => /words-b|groups-b|art2/.test(u)), far.map(f => f + '?v=' + APP_VERSION), 'an update carries them over for a player already there');
    assert.deepStrictEqual(later.put, []);
  });

  // a save at the bridge test: all 20 areas open, every word started, and nothing past them
  const atBridge = () => { const st = store.blank(); st.placement = { level: 2 }; st.open = [...Array(ISLE).keys()]; learn(st, data.words); st.areasDone = ISLE - 1; assert.deepStrictEqual(V.updateAreas(st, data, T), [ISLE]); return st; };
  const missing = n => (run, i) => i >= n; // the first n answers wrong
  const farNames = Art.AREAS.slice(ISLE).map(A => A.name).concat(Art.BRIDGE.name, Art.BRIDGE.line, data40.areas.slice(ISLE).flat().map(g => Art.BNAME[g]).filter(Boolean)), bare = (html, what, but) => farNames.forEach(x => assert.ok(x === but || !html.includes(esc(x)), what + ' shows ' + x));
  test('far side: 20 areas in a block of 5 by 4, none beside the first side, reached only over the bridge, through one area', () => {
    const far = Art.CELLS.slice(ISLE), near = Art.CELLS.slice(0, ISLE);
    assert.deepStrictEqual([Art.CELLS.length, Art.AREAS.length, new Set(Art.CELLS.map(String)).size, new Set(Art.AREAS.map(A => A.land)).size, new Set(Art.AREAS.map(A => A.name)).size], [40, 40, 40, 40, 40]);
    assert.ok(Art.AREAS.every((A, a) => A.isle === (a < ISLE ? 0 : 1) && A.hint && A.meaning && A.plots.length === 5));
    for (let a = ISLE; a < 40; a++) { assert.ok(!near.some((c, b) => beside(a, b)), 'area ' + (a + 1)); const n = far.filter((c, i) => beside(a, ISLE + i)).length; assert.ok(n >= 2 && n <= 4, 'area ' + (a + 1) + ' has ' + n + ' neighbours'); }
    const v = Art.hamlet({ isle: 1, done: 40, open: [...Array(40).keys()], groups: data40.areas, bridge: 'built' }), B = v.vb;
    for (const A of v.areas.filter(Boolean)) assert.ok(A.x - 155 >= B[0] + 40 && A.x + 155 <= B[0] + B[2] - 40 && A.y - 85 >= B[1] + 40 && A.y + 85 <= B[1] + B[3] - 40, A.name + ' lies inside the picture');
    const b = Mp.reach(v.depth[v.parts.bridge.at].body); assert.ok(b[0] > B[0] && b[1] > B[1] && b[2] < B[0] + B[2] && b[3] < B[1] + B[3], 'the bridge lies inside the picture');
    const st = store.blank(); st.open = [...Array(19).keys()]; st.areasDone = 19;
    assert.ok(!V.choices(st, data40).some(a => a >= ISLE)); // one area of the first side still to open
    st.open.push(19); assert.deepStrictEqual(V.choices(st, data40), []);
    st.areasDone = 20; assert.deepStrictEqual(V.choices(st, data40), [], 'not before the bridge');
    V.chooseArea(st, PORT, data40); assert.strictEqual(st.open.length, 20);
    st.epics.bridge = { won: true, t: T };
    assert.deepStrictEqual([V.choices(st, data40), V.choices(st, data), V.choices(st)], [[PORT], [], []]);
    V.chooseArea(st, 30, data40); assert.strictEqual(st.open.length, 20);
    V.chooseArea(st, PORT, data40); assert.deepStrictEqual([st.open[20], V.choices(st, data40)], [PORT, []]);
    st.areasDone = 21; const next = V.choices(st, data40);
    assert.ok(next.length >= 2 && next.every(a => a >= ISLE && beside(a, PORT)));
    st.open = [...Array(40).keys()]; st.areasDone = 40; assert.deepStrictEqual(V.choices(st, data40), []);
  });
  test('bridge test: ready once all 20 areas are open and every word in them is started; one word from each, 18 right to pass, one try a game day', () => {
    const early = atBridge(); early.areasDone = 19; delete early.words[areaWords(8)[3].w]; V.updateAreas(early, data, T);
    assert.deepStrictEqual([Ep.epicState(early, data, 'bridge', T), Tn.bridgeFog(early, data, T).note, Tn.bridgeFog(early, data, T).act], ['locked', '1 new word until the bridge test', '']);
    const two = store.blank(); two.open = [0, 1]; two.areasDone = 1; assert.strictEqual(Tn.bridgeFog(two, data, T).note, '2 of 20 areas open · open them all for the bridge test');
    const st = atBridge(), fog = Tn.bridgeFog(st, data, T), N = d => Tn.next({ state: Object.assign({}, st, { days: { [d]: { sessions: 1 } } }), data, today: d });
    assert.ok(/data-act="epic" data-a="bridge"/.test(fog.act) && fog.note === 'Bridge test · 18 of 20 right lifts it'); assert.deepStrictEqual([N(T).act, N(T).a, N(T).label], ['epic', 'bridge', 'Bridge test']);
    for (const seed of [1, 2, 3]) { const run = Ep.startEpic(st, data, 'bridge', T, seeded(seed)); assert.strictEqual(run.items.length, 20); assert.strictEqual(new Set(run.items.map(it => data.areaOf[data.byW[it.w].group])).size, 20, 'one from each area'); }
    const lost = round(reload(st), 'bridge', T, missing(3));
    assert.deepStrictEqual([lost.e.won, lost.st.epics.bridge, lost.run.answers.length], [false, { won: false, t: T }, 3]); // the third miss ends it
    assert.deepStrictEqual([Ep.epicState(lost.st, data, 'bridge', T), Ep.epicState(lost.st, data, 'bridge', T + 1), V.total(lost.st, data), V.choices(lost.st, data40)], ['wait', 'ready', 20, []]);
    assert.ok(!Tn.bridgeFog(lost.st, data, T).act && /again tomorrow/.test(Tn.bridgeFog(lost.st, data, T).note) && Tn.next({ state: lost.st, data, today: T }).a !== 'bridge');
    assert.ok(Rw.epicEnd.render({ state: lost.st, data, today: T, reward: { epic: lost.e } }).includes('18 of 20 right'));
    const passed = round(lost.st, 'bridge', T + 1, missing(2), 7); // the app closed halfway
    assert.deepStrictEqual([passed.e.won, passed.st.epics.bridge, passed.run.answers.length, V.bridged(passed.st)], [true, { won: true, t: T + 1 }, 20, true]);
    assert.deepStrictEqual([Ep.epicState(passed.st, data, 'bridge', T + 9), V.choices(passed.st, data40)], ['built', [PORT]]);
    const end = Rw.epicEnd.render({ state: passed.st, data, today: T + 1, reward: { epic: passed.e } }); assert.ok(end.includes(esc(Art.BRIDGE.name)) && end.includes('Epic built · the bridge') && end.includes('class="rise epic span"'));
    const at = Mp.scene(passed.st, data, T + 1).v.bridge, [x, y] = Art.hamlet({ isle: 1, open: [], done: 20, groups: data40.areas }).vb;
    assert.ok(end.includes(`px;transform-origin:${at.x - x}px ${at.y + 6 - y}px"`), 'it rises from where it stands, counted from its picture\'s own corner');
  });
  test('bridge: in fog with all past it until the test is passed; then the bridge is clear and each far area keeps its fog until it is opened', () => {
    const st = atBridge(), two = store.blank(); two.open = [0, 1]; two.areasDone = 1;
    for (const s0 of [store.blank(), two, st]) for (const D of [data, data40]) {
      const s = Mp.scene(s0, D, T), far = s.halves[1].v, html = Tn.render({ state: s0, data: D, today: T, p: {} });
      assert.ok(!s.v.bridge && !far.parts.bridge && far.coast.sand && s.v.pan.filter(Boolean).length === 40 && !far.env && !far.plots.length && !far.secrets.length && !far.epics.length && !far.posts.length, 'over there only the shore shows round the fog, and the map reaches it');
      assert.ok(far.areas.filter(Boolean).every(A => A.state === 'fog'));
      assert.ok(far.mist.length >= 9 && s.v.areas.length === ISLE && s.v.vb[0] < 0, 'only the near areas can be picked, and the map takes in the far shore');
      bare(html, 'the map');
      const o = Mp.fogRing(s.halves[1].v, 'bridge', true); assert.ok(o.ring && o.art);
      bare(JSON.stringify(Tn.bridgeFog(s0, D, T)), 'the card');
      const own = far.areas.filter(Boolean).map(A => Mp.cloudPath(s.v, A.i)); // each far fog is tapped, ringed and hinted on its own, and never offered
      assert.ok(own.length === 20 && new Set(own).size === 20 && own.every(d => d) && own.join('') === Mp.ringsOf(far.clouds));
      far.areas.filter(Boolean).forEach(A => {
        const r = Mp.fogRing(s.v, A.i, true), i = Tn.fogInfo(s0, D, s.vs, A.i);
        assert.ok(r.ring.includes(`transform-origin:${A.x}px`) && r.art);
        assert.deepStrictEqual([i.note, i.act, i.chip], ['Build the bridge first', '', '?']); assert.ok(i.words);
      });
    }
    st.epics.bridge = { won: true, t: T };
    const s = Mp.scene(st, data40, T), far = s.halves[1].v, html = Tn.render({ state: st, data: data40, today: T, p: {} });
    assert.ok(s.v.bridge && far.parts.bridge && !far.mist.length && far.coast.sand);
    assert.deepStrictEqual([s.v.areas.filter(A => A.state === 'fog').length, far.plots.length], [20, 0], 'all 20 far areas are still in fog');
    bare(html.split(esc(Art.BRIDGE.name)).join(''), 'the map');
    V.chooseArea(st, PORT, data40); const on = Mp.scene(st, data40, T);
    assert.deepStrictEqual([on.v.areas[PORT].state, on.v.areas.filter(A => A.state === 'fog').length, on.v.plots.filter(p => p.a >= ISLE).length], ['cur', 19, 5]);
    const rise = Mp.scene(Object.assign(reload(st), { open: st.open.slice(0, ISLE) }), data40, T, { epicRise: 'bridge' }).halves[1]; assert.ok(rise.rise && rise.lift, 'the reward screen lifts the fog off the bridge');
  });
  const Sea = await R('sea.js'), Beach = await R('beach.js');
  const Sb = await R('screens/sightings.js'), late = ['sea', 'land'].flatMap(d => fs.readdirSync(path.join(__dirname, '../js', d)).map(f => d + '/' + f)), sides = [false, true];
  await test('sea: every art file is joined and kept for offline, ids are unique, and the tiers hold what they should', async () => {
    const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    for (const f of late) for (const [file, s] of [['js/sea.js', './' + f + '?v='], ['sw.js', "'js/" + f]]) assert.ok(src(file).includes(s), f + ' is not in ' + file);
    await Sea.load(); await Sea.load();
    if (!Sea.side(true).length) { // the land's art is not in yet: made-up things stand in for it
      console.log('SKIP land art: 200 stand-ins'); const words = data40.words.filter(w => /^[a-z]+$/.test(w.w));
      [100, 50, 30, 10, 5, 3, 1, 1].flatMap((n, t) => Array(n).fill(Sea.TIERS[t])).forEach((tier, i) => { const air = i % 5 === 4 || tier === 'secret';
        Sea.things.push({ id: 'land-' + i + '-', name: 'Stand-in number ' + i, word: words[i].w, fact: 'Only a stand-in: ' + words[i].w, src: '', tier, on: air ? 'air' : 'ground', ms: 20000, box: air ? [-100, -90, 100, 20] : [-24, -44, 24, 4], draw: () => `<g><path class="shade" d="M-9 0h18" stroke="#17153B" opacity=".16"/><path d="M-9 -30h18v28h-18z" fill="#FFC72C"/></g>` }); });
    }
    assert.strictEqual(new Set(Sea.things.map(k => k.id)).size, Sea.things.length); assert.ok(Sea.things.every(k => Sea.TIERS.includes(k.tier) && Sea.NAMES[k.tier] && k.name));
    for (const land of sides) { assert.deepStrictEqual(Sea.TIERS.map(t => Sea.side(land).filter(k => k.tier === t).length), [100, 50, 30, 10, 5, 3, 1, 1], land ? 'land' : 'sea'); assert.strictEqual(Sea.side(land).length, C.SEA.count); }
    assert.ok(Sea.side(true).every(k => k.id[0] === 'l' && ['ground', 'air'].includes(k.on)));
  });
  test('land: every thing keeps to the size there is room for, and its colours are ones the night can shade', () => {
    for (const { id, on, box: [l, u, r, d], draw } of Sea.side(true)) {
      assert.ok(l < r && u < d && (on === 'air' ? r - l <= 200 && d - u <= 110 : r - l <= 48 && d - u <= 48 && d >= 0 && d <= 4), id + ' box ' + [l, u, r, d]);
      const art = draw(), odd = /(?:fill|stroke|stop-color)[=:]"?\s*(?!none|#[\da-f]{6}\b|url\(|inherit)[^";}]+/i.exec(art); assert.ok(!odd, id + ' has ' + (odd || [])[0]);
      const by = Sea.dim(art, '#5A56BE').replace(/<[^>]*(?: class="lit"|stroke-opacity="\.35")[^>]*>/g, '').replace(/<[^>]+><\/(?:path|circle|ellipse|rect|line|polygon|polyline)>/g, ''); assert.ok(!/<style|class="shade"|#FFFFFF|#FFF9E8/i.test(by), id);
    }
    assert.strictEqual(Sea.dim('<style>a</style><path class="shade" d="M0 0"/><path fill="#ff8000" clip-path="url(#abcdef)"/>', '#808080'), '<g stroke="#0c0b1e"><path fill="#804000" clip-path="url(#abcdef)"/></g>');
    assert.strictEqual(Sea.dim('<path class="lit" d="M1 1" style="fill:#FF8000"/><path class="lit" d="M1 1" fill="#ffffff"/>', '#808080'), '<g stroke="#0c0b1e"><path class="lit" d="M1 1" style="fill:#FF8000"/><path  d="M1 1" fill="#FFC72C" stroke="#FFC72C" stroke-width="9" stroke-opacity=".35"/></g>', 'what is lit is not shaded');
    const own = '<path d="M1 1" fill="#FF8000"></path>'; assert.strictEqual(Sea.dim('<g fill="#ff8000">' + own + '</g>', '#808080'), '<g stroke="#0c0b1e"><g fill="#804000">' + own + '</g></g>', 'nor is what keeps its own colours by night'); assert.strictEqual(Sea.lights(own), own);
  });
  test('sea: all of it is drawn whole, moves by transform and opacity only, and no two things share a keyframe name', () => {
    const names = new Map();
    for (const k of Sea.things) {
      const art = k.draw(); assert.ok(!/NaN|undefined|<text/.test(art), k.id);
      for (const [, rule] of art.matchAll(/\d%\{([^}]*)\}/g)) for (const p of rule.split(';').filter(Boolean)) assert.ok(/^(transform|opacity|animation-timing-function):/.test(p.trim()), k.id + ' moves by ' + p);
      for (const [, n] of art.matchAll(/@keyframes ([\w-]+)/g)) { assert.ok(!names.has(n) || names.get(n) === k.id, n + ' is in ' + k.id + ' and ' + names.get(n)); names.set(n, k.id); }
      assert.ok(k.ms >= 18000 && k.ms <= 120000 && !(k.still * 1000 > k.ms), k.id + ' lasts ' + k.ms);
    }
  });
  test('sea: each fact is short and says its game word, no word more than twice, and what it claims has a source', () => {
    const uses = {};
    for (const k of Sea.things) {
      const w = !!k.on + k.word;
      assert.ok(data40.byW[k.word], k.id + ': no such word as ' + k.word); assert.ok(Sb.wordRange(k.fact, k.word), k.id + ' does not say ' + k.word);
      assert.ok(k.fact.length <= 120, k.id + ' is ' + k.fact.length + ' long'); assert.ok(k.src === '' || /^https?:\/\//.test(k.src), k.id + ' src');
      uses[w] = (uses[w] || 0) + 1; assert.ok(uses[w] <= 2, k.word + ' three times');
    }
    for (const [f, w, s] of [['Two terra firma', 'terra-firma', 'terra firma'], ['He was propelled', 'propel', 'propelled'], ['It hastily left', 'hasty', 'hastily'], ['A colony traversing it', 'traverse', 'traversing'], ['An impelling scene', 'pel', null]]) { const at = Sb.wordRange(f, w); assert.strictEqual(at && f.slice(...at), s); }
  });
  test('sea: the odds are exact, worked out over every draw, and a single thing is always likelier than one of a rarer kind', () => {
    const all = [5, 3, 1, 1].flatMap((n, i) => Array.from({ length: n }, () => ({ tier: Sea.TIERS[4 + i] }))), N = 200000, hits = {}, low = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) { const r = (i + 0.5) / N, t = Sea.top(r, all); hits[t] = (hits[t] || 0) + 1; low[Sea.roll(r)]++; }
    assert.deepStrictEqual([hits.epic1000, hits.epic5000, hits.epic10000, hits.secret], [N * 5 / 1000, N * 3 / 5000, N / 10000, N / 20000]);
    assert.ok(Math.abs(C.SEA.odds.reduce((a, b) => a + b) + 0.5 + 0.06 + 0.01 + 0.005 - 100) < 1e-9, 'the four and the top ones make 100');
    low.forEach((n, t) => assert.ok(Math.abs(n / N * hits[''] / N * 100 - C.SEA.odds[t]) < 0.002, Sea.TIERS[t]));
    const each = [100, 50, 30, 10].map((n, t) => C.SEA.odds[t] / 100 / n).concat(Object.values(C.SEA.each).map(n => 1 / n)); assert.ok(each.every((p, i) => !i || p < each[i - 1]), each.join(' '));
  });
  test('land: a turn goes to land or sea one time in two, and what is drawn then does not hang on which', () => {
    const N = 20000, tiers = v => { const n = {}; for (let i = 0; i < N; i++) { const rs = [v, (i + 0.5) / N, 0.3, 0.5], k = Sea.draw(() => rs.shift()); assert.strictEqual(!!k.on, v < 0.5); n[k.tier] = (n[k.tier] || 0) + 1; } return n; };
    const land = tiers(0.4999); assert.deepStrictEqual(land, tiers(0.5)); assert.deepStrictEqual([land.epic1000, land.epic5000, land.epic10000, land.secret], [N * 5 / 1000, N * 3 / 5000, N / 10000, N / 20000]);
    const had = Sea.side(true); had.forEach(k => Sea.things.splice(Sea.things.indexOf(k), 1)); try { assert.ok(!Sea.draw(() => 0.1).on, 'no land art yet: the sea has every turn'); } finally { Sea.things.push(...had); }
  });
  test('sea: every thing has room out at sea at 1x, 2x and 4x, ??? always whole; what nothing lights has no night layer', () => {
    const { halves } = Mp.scene(store.blank(), data, T), rnd = seeded(11), all = [...Sea.side(false), { id: 'x', tier: 'secret', box: [-300, -266, 300, 48] }];
    for (const z of [1, 2, 4]) for (const k of all) {
      const box = [-400 - 201 / z, 500 - 384 / z, -400 + 201 / z, 500 + 384 / z], hit = Sea.choose({ halves, box, upper: box }, rnd, k); // out at sea
      assert.ok(hit && hit.k === k, k.id + ' at ' + z + 'x');
      if (k.tier === 'secret') assert.ok([0, 1].every(i => [hit.x, hit.y][i] + k.box[i] * hit.f >= box[i] && [hit.x, hit.y][i] + k.box[i + 2] * hit.f <= box[i + 2]), 'whole at ' + z + 'x');
    }
    assert.deepStrictEqual(['<style>a</style><g><path d="M0 0"/></g>', '<g><g><path d="M0 0"/></g></g><clipPath id="q"><path d="M0 0"/></clipPath>'].map(Sea.lights), ['', '']);
    assert.deepStrictEqual([{ ms: 1000 }, { ms: 1000, still: 0.7 }].map(Sea.pose), [400, 700]);
    assert.ok(Sea.lights('<g><path d="M0 0"/></g><path d="M1 1"></path>') === '<path d="M1 1"></path>' && /d="M1 1" fill=/.test(Sea.lights('<path class="lit" d="M1 1" fill="#fff"/>')));
  });
  test('sightings: a tap counts once each time a thing turns up, the first ever is told apart, and the save keeps them through backups, old saves and ids it does not know', () => {
    const st = store.blank(), k = Sea.things[0], hit = { k };
    assert.deepStrictEqual([Sea.spot(st, hit, T), Sea.spot(st, hit, T), Sea.spot(st, { k }, T + 3)], [true, false, false]); assert.deepStrictEqual(st.sea, { [k.id]: { n: 2, d: T } });
    st.sea['x-later'] = { n: 1, d: T }; assert.deepStrictEqual(reload(st).sea, st.sea);
    const old = JSON.parse(JSON.stringify(st)); delete old.sea; delete old.seaDue; const was = store.migrate(old); assert.deepStrictEqual([was.sea, was.seaDue], [{}, []]);
    const bad = JSON.parse(JSON.stringify(st)); Object.assign(bad.sea, { a: 1, b: { n: -1, d: 2 }, c: { n: 1 }, e: null }); assert.deepStrictEqual(store.migrate(bad).sea, st.sea); bad.sea = [1]; assert.deepStrictEqual(store.migrate(bad).sea, {});
    st.seaDue = ['a', 'a']; assert.deepStrictEqual(reload(st).seaDue, ['a', 'a']); bad.seaDue = ['a', 5, null]; assert.deepStrictEqual(store.migrate(bad).seaDue, ['a']);
    const ls = { d: {}, getItem(q) { return this.d[q] ?? null; }, setItem(q, v) { this.d[q] = v; }, removeItem(q) { delete this.d[q]; } }; store.save(st, ls); store.deleteSave(ls); assert.deepStrictEqual(store.load(ls).sea, {});
  });
  test('sightings: the book hides what is not found, marks the game word of each find with its meaning a tap away, opens from Stats, and offers ??? again only once it is found', () => {
    const k = { id: 'x-secret', name: 'Hush now', word: Sea.things[0].word, fact: Sea.things[0].fact, src: '', tier: 'secret', ms: 90000, box: [-10, -10, 10, 10], draw: () => '' }, st = store.blank(), had = Sea.things.filter(q => q.tier === 'secret'); had.forEach(q => Sea.things.splice(Sea.things.indexOf(q), 1)); Sea.things.push(k);
    const ctx = { state: st, data: data40, today: T, p: {}, render() {}, go(to) { ctx.went = to; } }, page = (t, i = 0) => { Sb.render(ctx); Sb.act.side(ctx, { i: String(i) }); Sb.act.tier(ctx, { t }); return Sb.render(ctx); };
    try {
      let html = page('secret'); assert.ok(html.includes('???') && !/Hush now|Play again|20,000|data-act="replay"/.test(html) && html.includes('0 of 200'));
      for (const i of [0, 1]) for (const t of Sea.TIERS) { const h = page(t, i); assert.strictEqual((h.match(/0 of 200/g) || []).length, 2); assert.ok(!/data-id=/.test(h)); for (const q of Sea.things) assert.ok(!h.includes('>' + esc(q.name) + '<') && !h.includes(q.id), q.id + ' given away'); }
      for (const i of [0, 1]) {
        page('common', i); assert.deepStrictEqual(Sea.TIERS.map(Sb.chance), [159, 208, 288, 500, 1000, 5000, 10000, 20000]);
        for (const t of Sea.TIERS.slice(0, -1)) assert.ok(page(t, i).includes('Each one turns up 1 time in ' + Sb.chance(t).toLocaleString('en') + ' ' + ['sea', 'land'][i] + ' sightings<'), t + ' says its chance');
      }
      const on = Sea.side(true).find(q => q.tier === 'rare'); st.sea[on.id] = { n: 2, d: T };
      const there = page('rare', 1), here = page('rare'); assert.ok(there.includes(esc(on.name)) && there.includes('class="water soil" data-id="' + on.id) && there.includes('1 of 30') && there.includes('1 of 200')); assert.ok(!here.includes(on.id) && !here.includes('1 of 30'), 'a land find is not in the sea\'s book'); delete st.sea[on.id];
      st.sea[k.id] = { n: 1, d: T }; html = page('secret'); assert.ok(html.includes('Hush now') && html.includes('1 time in 20,000') && html.includes('data-act="replay" data-id="x-secret"'));
      for (const open of [[], [data40.areaOf[data40.byW[k.word].group]]]) { st.open = open; html = page('secret'); assert.ok(html.includes('data-act="mean"') && html.includes(esc(data40.byW[k.word].m))); }
      const row = /data-act="sightings".*?<\/button>/.exec(St.render(ctx))[0]; assert.ok(row.includes('1 of 400') && row.includes('<svg'));
      St.act.sightings(ctx); assert.strictEqual(ctx.went, 'sightings'); Sb.act.back(ctx); assert.strictEqual(ctx.went, 'stats'); assert.ok(!Tn.render(ctx).includes('Sightings'));
    } finally { Sea.things.splice(Sea.things.indexOf(k), 1, ...had); }
  });
  test('bridge: what crosses it moves all day, between the far towers and the near ones, through both gates; asked for less motion all of it stands still', () => {
    const st = reload(atBridge()); st.epics.bridge = { won: true, t: T };
    const far = Mp.scene(st, data40, T).halves[1].v, ops = far.parts.bridge.ops, at = q => ops.map((o, i) => q(o) ? i : -1).filter(i => i >= 0), has = n => at(o => o.st === 'raw' && o.d.includes('@keyframes ' + n + '{'));
    const tram = has('brtram'), clip = at(o => o.st === 'clip'), end = at(o => o.st === 'end'), flags = has('brflag');
    assert.deepStrictEqual([tram.length, clip.length, end.length, flags.length, has('brbulb').length], [3, 2, 2, 4, 2]);
    clip.forEach((c, i) => assert.ok(tram[i] < c && c < tram[i + 1] && tram[i + 1] < end[i], 'drawn again past gate ' + (i + 1)));
    assert.ok(flags[1] < tram[0] && end[1] < has('brbulb')[1] && has('brbulb')[1] < flags[2], 'the near cable passes behind the near towers and in front of the road');
    ops.filter(o => o.st === 'raw').forEach(o => assert.ok(/prefers-reduced-motion/.test(o.d) && !/NaN|undefined/.test(o.d)));
    for (const n of [0, 1, 2]) assert.ok(/<g style="--clock:-[\d.]+s"><g class="infront">/.test(Mp.live(far, 'bridge', n).art), 'a tap draws the crossing again at the same moment');
    const was = globalThis.matchMedia, B = globalThis.Blob, made = []; globalThis.Blob = class extends B { constructor(p, o) { super(p, o); made.push(p.join('')); } };
    try {
      const draw = () => { made.length = 0; const s = reload(st); s.open.push(PORT, 39, 38); Mp.scene(s, data40, T); // not a scene any test has drawn, which would come from the cache
        return made.filter(x => x.includes('brtram')); };
      assert.ok(draw().some(x => x.includes('<style>'))); globalThis.matchMedia = () => ({ matches: true }); const still = draw(); assert.ok(still.length && still.every(x => !x.includes('<style>')));
    } finally { globalThis.Blob = B; globalThis.matchMedia = was; }
  });
  test('sea: everything stays on open water in view for its whole way, clear of land, buildings, fog and the bridge; with only land in view nothing comes', () => {
    const two = store.blank(); two.open = [0, 1]; two.areasDone = 1;
    const built = reload(atBridge()); built.epics.bridge = { won: true, t: T }; const over = reload(built); V.chooseArea(over, PORT, data40);
    const rnd = seeded(3), seen = new Set(); let turn = 0;
    for (const [name, st, D] of [['fresh', store.blank(), data], ['area 2', two, data], ['bridge in fog', atBridge(), data], ['bridge built', built, data40], ['over the bridge', over, data40]]) {
      const s = Mp.scene(st, D, T), vs = s.halves.map(h => h.v), pts = vs.flatMap(v => v.depth.flatMap(t => Art.shapes(t.body).flatMap(q => q.p))); let n = 0;
      assert.strictEqual(Sea.choose({ halves: s.halves, box: [270, 560, 440, 700] }, rnd, Sea.side(false)[0]), null, name + ': in the middle of the town');
      for (const [w, h] of [[390, 600], [900, 1300], [2200, 3200]]) for (let i = 0; i < 120; i++) {
        const A = s.v.areas[Math.floor(rnd() * s.v.areas.length)], box = [A.x - w / 2, A.y - h / 2, A.x + w / 2, A.y + h / 2], hit = Sea.choose({ halves: s.halves, box, upper: box }, rnd, Sea.side(false)[turn++ % 200]); if (!hit) continue;
        const { k, x, y, f } = hit, [a, b, c, d] = [x + k.box[0] * f, y + k.box[1] * f, x + k.box[2] * f, y + k.box[3] * f], say = name + ': ' + k.id + ' at ' + x + ' ' + y; n++; seen.add(k.id);
        const part = (p, q, r, u) => (Math.min(q, u) - Math.max(p, r)) / (q - p); assert.ok(part(a, c, box[0], box[2]) > 0.38 && part(b, d, box[1], box[3]) > 0.38, say + ' is out of view');
        const X = q => Math.min(c, Math.max(a, q)), Y = q => Math.min(d, Math.max(b, q)); // the nearest point of its way
        for (const v of vs) {
          for (const A of v.areas.filter(Boolean)) for (let px = a; px <= c; px += 6) assert.ok(Math.abs(px - A.x) / 155 + Math.abs(Y(A.y) - A.y) / 85 > 1.28, say + ' is on the beach of area ' + (A.i + 1));
          for (let px = a; px <= c + 6; px += 6) for (let py = b; py <= d + 6; py += 6) assert.ok(!Beach.onSand(Math.min(px, c), Math.min(py, d), 17), say + ' is on a wide beach');
          for (const [px, py, r] of v.clouds.concat(v.mist)) assert.ok(Math.hypot(X(px) - px, Y(py) - py) > r, say + ' is in the fog');
        }
        assert.ok(!pts.some(([px, py]) => px > a && px < c && py > b && py < d), say + ' is behind something');
      }
      assert.ok(n > 60, name + ': only ' + n + ' found a place');
    }
    assert.strictEqual(seen.size, 200, 'each of them finds a place somewhere');
  });
  test('land: a thing on the ground stands on open ground of an open area, with nothing before it hidden, no sign covered and no fog or water under it; one in the air keeps to the open areas; both fit in view', () => {
    const full = store.blank(); masterAll(full, areaWords(0)); const two = store.blank(); two.open = [0, 2]; two.areasDone = 1; masterAll(two, areaWords(0));
    const all = reload(atBridge()); all.epics.bridge = { won: true, t: T }; for (let i = 0; i < ISLE; i++) all.epics[i] = { won: true, t: T }; const over = reload(all); V.chooseArea(over, PORT, data40);
    const rnd = seeded(5), inside = (px, py, [a, b, c, d]) => px > a && px < c && py > b && py < d;
    for (const [name, st, D] of [['fresh', store.blank(), data], ['one area full', full, data], ['two areas', two, data], ['all full', all, data], ['over the bridge', over, data40]]) {
      const s = Mp.scene(st, D, T), vs = s.halves.map(h => h.v), open = vs.flatMap(v => v.areas.filter(A => A && A.state !== 'fog')), shut = vs.flatMap(v => v.areas.filter(A => A && A.state === 'fog')), clouds = vs.flatMap(v => v.clouds.concat(v.mist));
      const bodies = vs.flatMap(v => v.depth.filter(t => t.body).map(t => ({ y: t.y, p: Art.shapes(t.body).map(q => q.p) }))), wet = vs.flatMap(v => Object.values(v.ground().geo).flatMap(g => g.wet)), n = { ground: 0, air: 0 }, at = new Set();
      const signs = vs.flatMap(v => v.plots.filter(p => p.sign).map(p => p.sign.box)); // every place there is, not only the ones drawn
      for (const f of [0.6, 0.28]) for (const [x, y] of Sea.places(s.halves, { on: 'ground', box: [-24, -44, 24, 4] }, f, [-1e9, -1e9, 1e9, 1e9], 1)) {
        const [a, b, c, d] = [x - 24 * f, y - 44 * f, x + 24 * f, y + 4 * f]; for (const [e, g, h, j] of signs) assert.ok(a >= h || c <= e || b >= j || d <= g, name + ': a sign is covered from ' + x + ' ' + y);
        for (const [px, py, X, Y, r] of wet) for (const m of [0, 0.5, 1]) assert.ok(Math.abs(px + X * m - x) > 24 * f || py + Y * m < d - 8 * f || py + Y * m > d, name + ': in water at ' + x + ' ' + y);
      }
      for (const f of [1, 0.6, 0.45, 0.28]) for (const [x, y] of Sea.places(s.halves, { on: 'air', box: [-80, -80, 80, 20] }, f, [-1e9, -1e9, 1e9, 1e9])) {
        const b = [x - 80 * f, y - 80 * f, x + 80 * f, y + 20 * f]; for (const [px, py, r] of clouds) assert.ok(Math.hypot(Math.min(b[2], Math.max(b[0], px)) - px, Math.min(b[3], Math.max(b[1], py)) - py) > r + 6 * f, name + ': over the fog from ' + x + ' ' + y);
      }
      const go = (x, y) => ({ at: [], box: [x - 268, y - 330, x + 268, y + 330] });
      for (const k of Sea.side(true)) for (let i = 0; i < (k.tier === 'common' ? 1 : 2); i++) {
        const A = open[Math.floor(rnd() * open.length)], { box } = go(A.x, A.y), now = { halves: s.halves, box, upper: box, go }, hit = i ? Sea.near(now, rnd, k) : Sea.choose(now, rnd, k); if (!hit && !i) continue; assert.ok(hit, name + ': nowhere for ' + k.id);
        const { x, y, f } = hit, [a, b, c, d] = k.box.map((q, j) => (j % 2 ? y : x) + q * f), say = `${name}: ${k.id} at ${x} ${y} x${f}`; n[k.on]++; at.add(x + ' ' + y);
        if (!i) assert.ok(a >= box[0] && b >= box[1] && c <= box[2] && d <= box[3], say + ' is not whole in view');
        for (const [px, py, r] of clouds) assert.ok(Math.hypot(Math.min(c, Math.max(a, px)) - px, Math.min(d, Math.max(b, py)) - py) > r, say + ' is in the fog');
        const over = (A, px, py, k) => Math.abs(px - A.x) / 155 + Math.abs(py - A.y) / 85 <= k;
        if (k.on === 'air') { for (let px = a; px <= c; px += 7) for (let py = b; py <= d; py += 7) { assert.ok(open.some(A => over(A, px, py, 1.55)), say + ' leaves the open areas'); assert.ok(!shut.some(A => over(A, px, py, 0.9)), say + ' is over a shut area'); } continue; } // 1.4 and the 8px cell it is worked out in
        for (const px of [a, (a + c) / 2, c]) assert.ok(open.some(A => over(A, px, d, 1.25)) || Beach.onSand(px, d, 15), say + ' stands off the land');
        const strip = [a, d - 8 * f, c, d];
        for (const t of bodies) for (const p of t.p) for (const [px, py] of p) { assert.ok(!inside(px, py, strip), say + ' stands in something'); if (t.y > d + 1) assert.ok(!inside(px, py, [a, b, c, d]), say + ' hides what is before it'); }
        for (const [px, py, X, Y] of wet) for (const m of [0, 0.5, 1]) assert.ok(!inside(px + X * m, py + Y * m, strip), say + ' stands in water');
        for (const v of vs) for (const p of v.plots) {
          if (!p.n) assert.ok(!inside(p.x, p.y, strip) && ![a, c].some(px => Math.abs(px - p.x) / 34 + Math.abs(d - p.y) / 19 < 0.95), say + ' stands on an empty plot');
          if (p.sign) { const [e, g, h, j] = p.sign.box; assert.ok(a >= h || c <= e || b >= j || d <= g, say + ' covers a sign'); }
        }
      }
      assert.ok(n.ground > 60 && n.air > 15 && at.size > 12, name + ': only ' + JSON.stringify(n) + ' in ' + at.size + ' places');
    }
  });
  test('beaches: a thing on land can stand on the wide sand of an open area, never on that of one in fog nor on what lies there, which only the second area has; the far side has none', () => {
    const two = store.blank(); two.open = [0, 1]; two.areasDone = 1;
    const far = (A, x, y) => Math.abs(x - A.x) / 155 + Math.abs(y - A.y) / 85, box = [-6, -12, 6, 0];
    for (const [name, st, some] of [['fresh', store.blank(), 0], ['area 2', two, 1], ['all open', atBridge(), 1]]) {
      const s = Mp.scene(st, data, T), [v, over] = s.halves.map(h => h.v), all = v.areas.filter(Boolean), things = Beach.lies(v);
      const on = Sea.places(s.halves, { on: 'ground', box }, 1, [-1e9, -1e9, 1e9, 1e9]).filter(([x, y]) => Beach.onSand(x, y, 0) && all.every(A => far(A, x, y) > 1.2));
      assert.strictEqual(on.length > 20, !!some, name + ': ' + on.length + ' places on the wide sand');
      assert.strictEqual(things.length > 0, !!some, name); assert.strictEqual(!!Beach.beach(v).small, !!some, name);
      for (const [x, y] of on) {
        assert.ok(all.reduce((b, A) => far(A, x, y) < far(b, x, y) ? A : b).state !== 'fog', name + ': on the beach of a shut area at ' + x + ' ' + y);
        assert.ok(!things.some(([a, b, c, d]) => x + 6 > a && x - 6 < c && y > b && y - 8 < d), name + ': stands on what lies there at ' + x + ' ' + y);
      }
      assert.ok(Object.values(Beach.beach(over)).every(d => !d) && !Beach.lies(over).length, 'the far side has no wide beach');
      const [X, Y, W, H] = v.vb; for (const p of Beach.SANDS) for (const [x, y] of p) assert.ok(x - 20 > X && x + 20 < X + W && y - 20 > Y && y + 20 < Y + H, 'a beach is cut off by the edge of the picture');
    }
  });
  test('sea: one timer while the village is open, none once it is left or the app is hidden, and nothing new while the map is dragged; ??? takes the whole map along and is owed until it is tapped', () => {
    const was = { setTimeout, clearTimeout, document: globalThis.document }, due = new Map(), on = {}, cls = new Set(), stage = []; let id = 0, drag = false;
    const node = () => ({ style: {}, setAttribute() {}, after(e) { stage.push(e); }, append(e) { stage.push(e); }, remove() { stage.splice(stage.indexOf(this), 1); } });
    const part = { id: 'sea', closest: () => null, get ownerSVGElement() { return this; }, getBoundingClientRect: () => ({ left: 0, top: 0, right: 9, bottom: 9, width: 9, height: 9 }) };
    const el = { sea: {}, sealit: {}, waves: node(), world: node(), map: Object.assign(node(), { classList: { contains: () => drag, add: c => cls.add(c), remove: c => cls.delete(c) }, querySelector: node, lastElementChild: node() }) };
    const fire = () => { const [k, f] = [...due].pop(); due.delete(k); f(); }, view = { halves: Mp.scene(store.blank(), data, T).halves, box: [-900, -1200, 1300, 2000], upper: [-900, -1200, 1300, 2000], kept: [], keep() {}, words: () => ['lucid'] }, look = () => view, idle = () => assert.deepStrictEqual([due.size, el.sea.innerHTML, stage.length, cls.size], [1, '', 0, 0]);
    globalThis.setTimeout = f => { due.set(++id, f); return id; }; globalThis.clearTimeout = k => due.delete(k);
    globalThis.document = { hidden: false, createElement: node, getElementById: k => el[k], querySelectorAll: q => q === '.stage' ? stage.slice() : /^#sea svg/.test(q) ? [part] : [], addEventListener: (t, f) => { on[t] = f; }, removeEventListener: (t, f) => { if (on[t] === f) delete on[t]; } };
    const k = { id: 'x-secret', name: 'x', tier: 'secret', ms: 90000, box: [-10, -10, 10, 10], cues: [[1, 'hush'], [2, 'end']], draw: () => '<path d="M0 0"/>', map: at => { k.at = at; return { css: 'a', low: 'b', tint: 'c', high: 'd', sky: 'e' }; }, calm: () => ({ css: 'calm' }) };
    try {
      const hide = h => { document.hidden = h; on.visibilitychange(); };
      Sea.start(look); Sea.start(look); idle();
      drag = true; fire(); idle(); drag = false;
      fire(); assert.ok(due.size >= 1 && /^<svg class="sea"/.test(el.sea.innerHTML)); fire(); idle();
      fire(); hide(true); assert.deepStrictEqual([due.size, el.sea.innerHTML], [0, '']); hide(false); assert.strictEqual(due.size, 1);
      const st = store.blank(); Sea.things.push(k); Object.defineProperty(view, 'kept', { get: () => st.seaDue }); view.keep = q => { st.seaDue = q; }; st.seaDue = [k.id];
      const plays = n => { fire(); assert.deepStrictEqual([stage.length, cls.has('secret'), due.size], [n, true, 3]); };
      Sea.start(look); plays(5); assert.deepStrictEqual([k.at.words, k.at.areas.length], [['lucid'], 1], 'only the open area is told of');
      hide(true); assert.deepStrictEqual([due.size, stage.length, cls.size, st.seaDue], [0, 0, 0, [k.id]], 'closed before the tap: still owed'); hide(false);
      plays(5); assert.deepStrictEqual([Sea.spot(st, Sea.under(1, 1), T), st.seaDue, st.sea[k.id]], [true, [], { n: 1, d: T }]); hide(true); hide(false); fire(); assert.strictEqual(cls.size, 0, 'tapped: owed no more');
      for (let i = 0; i < 2; i++) { Sea.replay(k.id); Sea.start(look); plays(5); Sea.spot(st, Sea.under(1, 1), T + 1); assert.deepStrictEqual([st.sea[k.id].n, st.seaDue.includes(k.id)], [1, false], 'playing it again does not count'); }
      globalThis.matchMedia = () => ({ matches: true }); Sea.replay(k.id); Sea.start(look); plays(1); assert.strictEqual(stage[0].textContent, 'calm');
      Sea.stop(); assert.deepStrictEqual([due.size, Object.keys(on)], [0, []]);
    } finally { if (Sea.things.includes(k)) Sea.things.splice(Sea.things.indexOf(k), 1); Object.assign(globalThis, was); delete globalThis.matchMedia; }
    assert.ok(/app\.innerHTML = S\.render[\s\S]{0,140}\s+stopSea\(\);/.test(fs.readFileSync(path.join(__dirname, '..', 'js/main.js'), 'utf8')));
  });
  test('sea: every draw is played once, on a phone that never pans, at any stage and through reloads; what finds no room gets the arrow, and the arrow leads to it', () => {
    const was = { setTimeout, clearTimeout, document: globalThis.document, random: Math.random, each: C.SEA.each }, extra = [[-300, -260, 300, 48], [-196, -260, 196, 48], [-100, -90, 100, 20], [-24, -44, 24, 4]].map((box, i) => ({ id: 'x-big' + i, name: 'x', on: ['', '', 'air', 'ground'][i], tier: ['secret', 'epic1000'][i % 2], ms: 1, box, noFlip: !(i % 2), draw: () => '<path d="M0 0"/>' })), had = Sea.things.filter(k => C.SEA.each[k.tier]);
    had.forEach(k => Sea.things.splice(Sea.things.indexOf(k), 1)); Sea.things.push(...extra); C.SEA.each = { epic1000: 8, epic5000: 1, epic10000: 1, secret: 12 };
    const due = new Map(), point = { style: { setProperty() {} } }, el = { sea: {}, sealit: {}, point, map: { classList: { contains: () => false, remove() {}, add() {} } } }; let id = 0;
    globalThis.setTimeout = (f, ms, ...a) => { due.set(++id, () => f(...a)); return id; }; globalThis.clearTimeout = k => due.delete(k);
    globalThis.document = { hidden: false, getElementById: k => el[k], querySelectorAll: () => [{ id: 'sea', closest: () => null, remove() {}, get ownerSVGElement() { return this; }, getBoundingClientRect: () => ({ left: 0, top: 0, right: 9, bottom: 9, width: 9, height: 9 }) }], addEventListener() {}, removeEventListener() {} };
    try {
      for (const n of [1, 2, 3, 4, 6, 8, 20]) for (const [VW, VH] of [[402, 768], [375, 595]]) for (const z of [0.75, 2, 4]) {
        const rnd = seeded(n * 100 + VW + z), st = store.blank(); Math.random = rnd; while (st.open.length < n) V.chooseArea(Object.assign(st, { areasDone: st.open.length }), V.choices(Object.assign(st, { areasDone: st.open.length }))[0], data);
        const s = Mp.scene(st, data, T), A = s.v.areas[s.v.cur] || s.v.areas[0], here = { areas: s.v.pan, VW, VH, vb: s.v.vb, z }, home = Mp.shore(here.areas, [A.x, A.y, z], VW, VH); [here.ax, here.ay] = home;
        let kept = [], arrows = 0; const seen = { land: 0, sea: 0 }; const drawn = [], shown = [], cut = [], box = () => [here.ax - VW / 2 / z, here.ay - (VH * 0.52 - 100) / z, here.ax + VW / 2 / z, here.ay + (VH * 0.48 - 82) / z], up = ([a, b, c, d]) => [a, b, c, d - 150 / z];
        const look = () => ({ halves: s.halves, box: box(), upper: up(box()), px: (x, y) => [x, y], go: (x, y, high) => Mp.viewOf(here, high ? up(box()) : box(), x, y), words: () => [], kept, keep(q) { if (q.length > kept.length) drawn.push(q[q.length - 1]); kept = q; } });
        Sea.start(look); let on = null;
        for (let i = 0; i < 90; i++) {
          assert.strictEqual(due.size, 1); const [k, f] = [...due][0]; due.delete(k); f();
          if (Sea.aimed()) {
            assert.ok(!point.hidden); arrows++; const to = look().go(...Sea.aimed()); assert.ok(Mp.reachable(here.areas, to.at, VW, VH, here.vb).every((q, i) => Math.abs(q - to.at[i]) < 1e-6), 'the map can go there');
            if (i % 3) { [here.ax, here.ay] = to.at; Sea.moved(); assert.ok(!Sea.aimed() && point.hidden && Sea.under(1, 1)); }
          }
          const now = Sea.under(1, 1); if (now && now !== on) { shown.push(now.k.id); if (now.k.tier === 'secret') { assert.ok(!el.sea.innerHTML.includes('scaleX'), 'noFlip'); const b = up(box()); if (!now.at) assert.ok([0, 1].every(j => [now.x, now.y][j] + now.k.box[j] * now.f >= b[j] && [now.x, now.y][j] + now.k.box[j + 2] * now.f <= b[j + 2]), '??? is whole in view'); Sea.spot(st, now, T); } }
          on = now; [here.ax, here.ay] = home; if (!Sea.aimed() && on && on.at) Sea.moved();
          assert.ok((el.sea.innerHTML || '').split('class="sea"').length < 3, 'one at a time'); if (now) seen[now.k.on ? 'land' : 'sea']++;
          assert.ok(kept.length <= 6, 'the queue stays short: ' + kept);
          if (i % 7 === 6 && !on) { Sea.stop(); Sea.start(look); }
        }
        assert.ok(shown.every((q, i) => q !== shown[i - 1] || q.startsWith('x-big')), 'the same one twice in a row');
        Sea.stop(); const left = kept.slice(), now = on && !on.spotted ? left.indexOf(on.k.id) : -1; if (now >= 0) left.splice(now, 1); const count = l => l.reduce((o, q) => Object.assign(o, { [q]: (o[q] || 0) + 1 }), {}), lost = count(drawn); for (const q of [...shown, ...left]) lost[q] = (lost[q] || 0) - 1;
        assert.ok(shown.length > 20 && Object.values(lost).every(q => q === 0), n + ' areas, ' + z + 'x: ' + JSON.stringify(Object.entries(lost).filter(q => q[1])) + ' ' + shown.length);
        if (n < 4 && z > 1) assert.ok(arrows > 5);
        assert.ok(seen.land > 5 && seen.sea > 5, JSON.stringify(seen));
      }
    } finally { extra.forEach(k => Sea.things.splice(Sea.things.indexOf(k), 1)); Sea.things.push(...had); C.SEA.each = was.each; Math.random = was.random; delete was.random; delete was.each; Object.assign(globalThis, was); }
  });
  test('sightings: one that leaves untapped is not in the book, a tap puts it there once, a part past the edge of its drawing takes no tap, and playing it again from the book records nothing', () => {
    const was = { setTimeout, clearTimeout, document: globalThis.document }, due = new Map(), el = { sea: {}, sealit: {}, map: { classList: { contains: () => false, remove() {}, add() {} } } }; let id = 0, at = [0, 9];
    const box = (left, right) => ({ left, top: 0, right, bottom: 9, width: right - left, height: 9 }), part = { id: 'sea', closest: () => null, getBoundingClientRect: () => box(...at), ownerSVGElement: { getBoundingClientRect: () => box(0, 9) } };
    const { halves } = Mp.scene(store.blank(), data, T), all = [-900, -1200, 1300, 2000], old = { n: 3, d: 5 }, st = store.blank(); st.sea.old = old;
    const look = () => ({ halves, box: all, upper: all, go: () => ({ at: [], box: all }), words: () => [], get kept() { return st.seaDue; }, keep(q) { st.seaDue = q; } }), fire = () => { const [k, f] = [...due][0]; due.delete(k); f(); };
    globalThis.setTimeout = (f, ms, ...a) => { due.set(++id, () => f(...a)); return id; }; globalThis.clearTimeout = k => due.delete(k);
    globalThis.document = { hidden: false, getElementById: k => el[k], querySelectorAll: q => /^#sea svg/.test(q) ? [part] : [], addEventListener() {}, removeEventListener() {} };
    try {
      Sea.start(look); let came = 0; for (let i = 0; i < 40; i++) { fire(); came += !!Sea.under(1, 1); } assert.ok(came > 10); assert.deepStrictEqual(st.sea, { old }, 'nobody tapped');
      while (!Sea.under(1, 1)) fire(); const hit = Sea.under(1, 1);
      at = [-90, -1]; assert.strictEqual(Sea.under(1, 1), null, 'out of sight'); at = [-90, 4]; assert.ok(Sea.under(26, 1) && !Sea.under(27, 1) && !Sea.under(-23, 1), '22 px round what can be seen'); at = [0, 9];
      assert.deepStrictEqual([Sea.spot(st, hit, T), Sea.spot(st, hit, T)], [true, false]); const book = { old, [hit.k.id]: { n: 1, d: T } }; assert.deepStrictEqual(st.sea, book); assert.deepStrictEqual(reload(st).sea, book);
      Sea.replay(hit.k.id); Sea.start(look); fire(); const again = Sea.under(1, 1); assert.strictEqual(again.k, hit.k); assert.ok(!Sea.spot(st, again, T + 1)); assert.deepStrictEqual(st.sea, book);
    } finally { Sea.stop(); Object.assign(globalThis, was); }
  });
  await test('sea: the map can be drawn before the sea has started', async () => {
    const was = globalThis.document, fresh = await import(require('url').pathToFileURL(path.join(__dirname, '..', 'js/sea.js')).href + '?fresh'); globalThis.document = { getElementById: () => null };
    try { fresh.moved(); } finally { globalThis.document = was; }
  });
  let chromium; try { ({ chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright-core')); } catch { console.log('SKIP page: the village opens in a real browser (set PLAYWRIGHT_PATH to run it)'); }
  if (chromium) await test('page: the village opens in a real browser with no error, and something comes up on the sea', async () => {
    const root = path.join(__dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
    const srv = require('http').createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); r.writeHead(fs.existsSync(f) ? 200 : 404, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); });
    await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
    const b = await chromium.launch({ executablePath: process.env.CHROME_SHELL || 'C:/Users/Nathan/AppData/Local/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe' });
    try {
      const p = await b.newPage({ viewport: { width: 402, height: 874 }, serviceWorkers: 'block' }), errs = [], save = Object.assign(store.blank(), { placement: { skipped: true } }); p.on('pageerror', e => errs.push(e.message));
      await p.addInitScript(s => localStorage.setItem('wordtown', s), JSON.stringify(save));
      await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForSelector('#map', { timeout: 15000 });
      await p.waitForFunction(() => document.querySelector('.sea') || !document.getElementById('point').hidden, null, { timeout: 60000 }).catch(e => errs.push(e.message));
      assert.deepStrictEqual(errs, []);
    } finally { await b.close(); srv.close(); }
  });
  if (chromium) await test('page: something in the air over a building has the tap, its shadow leaves it to the building, and only one thing is out', async () => {
    const root = path.join(__dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
    const srv = require('http').createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); r.writeHead(fs.existsSync(f) ? 200 : 404, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); });
    await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
    const b = await chromium.launch({ executablePath: process.env.CHROME_SHELL || 'C:/Users/Nathan/AppData/Local/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe' });
    try {
      const h = new Date().getUTCHours(), zone = t => { const o = (t - h + 36) % 24 - 12; return 'Etc/GMT' + (o ? (o > 0 ? '-' : '+') + Math.abs(o) : ''); };
      for (const hour of [12, 23]) for (const shade of ['', 'class="shade" ']) {
        const c = await b.newContext({ timezoneId: zone(hour), viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage(), save = Object.assign(store.blank(), { placement: { skipped: true }, seaDue: ['x-air'] }); masterAll(save, areaWords(0));
        await p.addInitScript(s => localStorage.setItem('wordtown', s), JSON.stringify(save));
        await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForSelector('#world', { timeout: 15000 });
        await p.evaluate(async shade => { const { things } = await import(document.querySelector('link[href*="js/sea.js"]').href); things.push({ id: 'x-air', name: 'x', fact: 'x', word: 'x', tier: 'common', on: 'air', ms: 60000, box: [-60, -40, 60, 20], draw: () => `<path ${shade}d="M-60 -40H60V20H-60z" fill="#2A3FDB"/>` }); }, shade);
        await p.waitForSelector('.sea', { state: 'attached', timeout: 40000 }); assert.strictEqual(await p.locator('.sea').count(), 1);
        const [x, y] = await p.evaluate(() => { const r = document.querySelector('.sea path').getBoundingClientRect(); for (let y = r.top + 2; y < r.bottom - 2; y += 2) for (let x = r.left + 2; x < r.right - 2; x += 2) if (document.elementFromPoint(x, y).closest('path[data-act="plot"]')) return [x, y]; });
        for (let i = 0; i < 2; i++) await p.touchscreen.tap(x, y); await p.waitForTimeout(200);
        const got = await p.evaluate(() => [(JSON.parse(localStorage.getItem('wordtown')).sea['x-air'] || {}).n, document.getElementById('info').hidden, ...[...document.querySelectorAll('#spray svg')].map(e => e.getBoundingClientRect().width <= 141)]);
        assert.deepStrictEqual(got, shade ? [undefined, false] : [1, true, true]); await c.close();
      }
    } finally { await b.close(); srv.close(); }
  });
  if (chromium) await test('page: pinching in on any corner of the whole map, in several goes, ends up close in on that corner', async () => {
    const root = path.join(__dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
    const srv = require('http').createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); r.writeHead(fs.existsSync(f) ? 200 : 404, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); });
    await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
    const b = await chromium.launch({ executablePath: process.env.CHROME_SHELL || 'C:/Users/Nathan/AppData/Local/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe' });
    try {
      const c = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage(), cdp = await c.newCDPSession(p);
      await p.addInitScript(s => localStorage.setItem('wordtown', s), JSON.stringify(Object.assign(store.blank(), { placement: { skipped: true } })));
      await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForSelector('#world', { timeout: 15000 });
      const pinch = async (x, y, d0, d1) => { const at = d => [-1, 1].map((s, id) => ({ x: x + s * d / 2, y, id })); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(d0) }); for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(d0 + (d1 - d0) * i / 6) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
      const under = (x, y) => p.evaluate(([x, y]) => { const w = document.getElementById('world'), r = w.getBoundingClientRect(), z = new DOMMatrix(getComputedStyle(w).transform).a; return [(x - r.left) / z, (y - r.top) / z, z]; }, [x, y]);
      for (const [x, y] of [[45, 150], [357, 150], [45, 640], [357, 640]]) {
        for (let i = 0; i < 3; i++) await pinch(201, 400, 320, 30);
        const was = await under(x, y); for (let i = 0; i < 4; i++) await pinch(x, y, 30, 72); const now = await under(x, y);
        assert.ok(was[2] < 0.2 && now[2] > 3, 'zoom ' + was[2] + ' to ' + now[2]); assert.ok(Math.hypot(now[0] - was[0], now[1] - was[1]) < 40, [x, y] + ' was over ' + was + ', is over ' + now);
      }
    } finally { await b.close(); srv.close(); }
  });
  test('sea: a very rare one nobody saw comes back on the next visit until it is seen, one that was seen does not; ??? counts from open water too, but not while the arrow still points to it', () => {
    const was = { setTimeout, clearTimeout, document: globalThis.document }, due = new Map(), el = { sea: {}, sealit: {}, map: { classList: { contains: () => false, remove() {}, add() {} } } }; let id = 0, k;
    globalThis.setTimeout = (f, ms, ...a) => { due.set(++id, () => f(...a)); return id; }; globalThis.clearTimeout = k => due.delete(k);
    globalThis.document = { hidden: false, getElementById: k => el[k], querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} };
    const fire = () => { const [k, f] = [...due][0]; due.delete(k); f(); }, { halves } = Mp.scene(store.blank(), data, T), land = [270, 560, 440, 700]; let box, st;
    const look = () => ({ halves, box, upper: box, px: (x, y) => [x, y], go: (x, y) => ({ at: [], box: [x - 300, y - 300, x + 300, y + 300] }), words: () => [], get kept() { return st.seaDue; }, keep(q) { st.seaDue = q; } });
    try {
      for (const tier of ['epic1000', 'epic5000', 'epic10000', 'secret', 'common']) {
        k = { id: 'x-' + tier, name: 'x', tier, ms: 1, box: [-20, -20, 20, 20], draw: () => '<path d="M0 0"/>' }; Sea.things.push(k); st = store.blank(); st.seaDue = [k.id]; const rare = tier !== 'common', own = () => st.seaDue.filter(q => q === k.id).length;
        for (let visit = 0; visit < (rare ? 3 : 1); visit++) {
          box = land; Sea.start(look); fire(); assert.ok(Sea.aimed(), tier + ' visit ' + visit);
          if (tier !== 'secret') fire(); assert.ok(el.sea.innerHTML && Sea.aimed()); assert.strictEqual(Sea.afloat(-700, 200), null);
          fire(); assert.deepStrictEqual([el.sea.innerHTML, own()], ['', +rare], tier + ' unseen');
        }
        if (rare) {
          st.seaDue = [k.id]; box = land; Sea.start(look); fire();
          if (tier === 'secret') { const [x, y] = Sea.aimed(); box = [x - 10, y - 90, x + 90, y + 90]; Sea.moved(); assert.ok(Sea.aimed(), 'its middle is in view and its edge is not: the arrow stays'); } else fire();
          box = [Sea.aimed()[0] - 90, Sea.aimed()[1] - 90, Sea.aimed()[0] + 90, Sea.aimed()[1] + 90]; Sea.moved(); assert.ok(!Sea.aimed());
          const open = Sea.afloat(-700, 200); assert.strictEqual(!!open, tier === 'secret'); assert.strictEqual(Sea.afloat(350, 630), null, 'land does not count');
          if (open) { Sea.spot(st, open, T); assert.strictEqual(Sea.afloat(-700, 200), null); } else fire();
          assert.strictEqual(own(), 0, tier + ' seen');
        }
        Sea.stop(); Sea.things.splice(Sea.things.indexOf(k), 1);
      }
    } finally { Sea.stop(); if (Sea.things.includes(k)) Sea.things.splice(Sea.things.indexOf(k), 1); Object.assign(globalThis, was); }
  });
  await test('sea lines: the village map has its own that move, the small maps still ones, and no cached map image holds any', async () => {
    const st = store.blank(), s = Mp.scene(st, data, T), { resolveObjectURL } = require('buffer');
    assert.ok(Tn.render({ state: st, data, today: T }).includes('<div id="waves"><i></i><i></i><i></i></div>'));
    for (const h of s.halves) {
      assert.ok(h.v.ripple && Mp.water(s).includes(h.v.ripple));
      for (const k of ['base', 'floor', 'night']) assert.ok(!(await resolveObjectURL(h[k]).text()).includes(h.v.ripple), k);
    }
  });
  test('bridge: 20 areas and 100 plots are counted until it is built, then 40 and 200; an old save already over there has it; export and import keep it', () => {
    const st = atBridge(), n = (s, D) => [V.total(s, D), +/of (\d+)<\/span><\/button>/.exec(St.render({ state: s, data: D, today: T }))[1]]; // the app holds only the first 20 areas until then
    assert.deepStrictEqual(n(st, data), [20, 100]); assert.strictEqual(V.total(st, data40), 20);
    const built = reload(st); built.epics.bridge = { won: true, t: T }; assert.deepStrictEqual(n(built, data40), [40, 200]);
    const old = reload(st); old.open.push(PORT); old.areasDone = 20; delete old.epics.bridge; // from before the bridge
    assert.ok(V.bridged(old) && Mp.scene(old, data40, T).v.bridge && Ep.epicState(old, data40, 'bridge', T) === 'built'); assert.deepStrictEqual([V.total(old, data40), V.curArea(old)], [40, PORT]);
    assert.ok(Mp.scene(old, data40, T).v.areas.filter(A => A.state === 'fog').length === 19 && Tn.next({ state: old, data: data40, today: T }).a !== 'bridge');
    for (const s of [st, built, old, round(reload(st), 'bridge', T, missing(3)).st]) { const back = reload(s), ls = mem(null); store.save(s, ls); assert.deepStrictEqual([back, store.load(ls)], [JSON.parse(JSON.stringify(s)), JSON.parse(JSON.stringify(s))]); assert.strictEqual(V.bridged(back), V.bridged(s)); }
    assert.strictEqual(Tn.where(built, data, T), 'Go online once to load the next areas');
  });
  test('bridge: a save with all 20 areas mastered still takes the test, then chooses to go over, with nothing given away', () => {
    const { save, meta } = fx.saves.all, day = meta.day, ctx = { data, today: day, p: { n: 20 }, save() {}, render() {} };
    ctx.state = store.load(mem(save)); assert.ok(start(Object.assign({}, ctx, { state: Object.assign({}, ctx.state, { days: { [day]: { sessions: 1 } } }) })).includes('Bridge test') && !V.choices(ctx.state, data40).length);
    const st = ctx.state = round(ctx.state, 'bridge', day).st; assert.ok(V.bridged(st));
    ctx.data = data40; P.creditFar(st, data40, day);
    const credited = data40.words.filter(w => data40.areaOf[w.group] >= ISLE && w.lvl < st.placement.level);
    assert.ok(credited.length > 0 && credited.every(w => sch.status(st.words[w.w]) === 'known') && st.placement.far === 1);
    const n = Object.keys(st.words).length; P.creditFar(st, data40, day + 1); assert.strictEqual(Object.keys(st.words).length, n, 'credited once');
    assert.ok(start(ctx).includes('Area 20 of 40 · choose the next'));
    const html = Rw.unlock.render(ctx, ctx.p);
    assert.ok(html.includes(esc(Art.AREAS[PORT].hint)) && /data-act="pick" disabled/.test(html) && (html.match(/data-act="look"/g) || []).length === 2); bare(html, 'the choice');
    Rw.unlock.act.pick(ctx, {}); assert.strictEqual(st.open.length, 20, 'nothing chosen before a look');
    ctx.p.sel = PORT; assert.ok(!/data-act="pick" disabled/.test(Rw.unlock.render(ctx, ctx.p)));
    Rw.unlock.act.pick(ctx, {}); assert.deepStrictEqual([st.open.length, st.open[20], V.curArea(st)], [21, PORT, PORT]);
    const lifted = Rw.unlock.render(ctx, ctx.p);
    assert.ok(lifted.includes('Fog lifted') && lifted.includes('Over the bridge') && lifted.includes(esc(Art.AREAS[PORT].name)) && lifted.includes('Area 20 of 40 · '));
    const s = Mp.scene(st, data40, day), mineP = s.v.plots.filter(p => p.a >= ISLE);
    assert.deepStrictEqual([mineP.length, mineP.some(p => p.built), s.v.areas.filter(A => A.state === 'done').length], [5, false, 20]); // empty until a word is mastered; the first side is all still there
    const home = start(ctx), town = Tn.render(ctx);
    assert.ok(home.includes('Area 21 of 40 · 50 to start · 25 to master'));
    Art.AREAS.slice(ISLE).map(A => A.name).filter(x => x !== Art.AREAS[PORT].name).forEach(x => assert.ok(!home.includes(esc(x)) && !town.includes(esc(x)), x));
    for (const h of [html, lifted, home, town]) assert.ok(!/\bisland|across the water|\blanding|\bsail\b/i.test(h.replace(/<style>[\s\S]*?<\/style>/g, '')), 'one map, one village');
    const fresh = S.plan(st, data40, day, seeded(5)).items.filter(i => i.type === 'intro'), mine = new Set(data40.areas[PORT].flatMap(g => data40.byGroup[g]).map(w => w.w));
    assert.ok(fresh.length > 0 && fresh.every(i => mine.has(i.w)), 'new words come from the first far area');
    const rnd = seeded(41); let d = day, opened = [];
    for (; d < day + 400 && st.areasDone < 23; d++) for (let k = 0; k < 3; k++) opened.push(...playOn(st, data40, d, rnd).opened);
    assert.deepStrictEqual(opened, [21, 22, 23]); assert.ok(st.open.slice(20).every(a => a >= ISLE));
    const was = JSON.parse(save); for (const w of Object.keys(was.words)) assert.ok(st.words[w] && st.words[w].n >= was.words[w].n, w); // nothing of the old save lost on the way
    assert.ok(st.xp > was.xp && Object.keys(was.seals).every(g => st.seals[g] === was.seals[g]) && Object.keys(was.epics).every(a => st.epics[a].won >= was.epics[a].won));
    assert.deepStrictEqual(reload(st), st);
    assert.ok(Rw.city.render({ state: st, data: data40, today: d, reward: playOn(st, data40, d, rnd) }).includes('of 40'));
    console.log('     three far areas done ' + (d - day) + ' days after crossing');
  });
  test('playthrough: a new player goes through all 40 areas, taking the bridge test when it is ready; every pick is beside an open area', () => {
    let st = store.blank(), day = T, D = data, sessions = 0, tries = 0, crossed = 0;
    const rnd = seeded(23), opened = [];
    for (; day < T + 3000 && st.areasDone < 40; day++) for (let k = 0; k < 3; k++) {
      opened.push(...playOn(st, D, day, rnd).opened); sessions++;
      if (Ep.epicState(st, D, 'bridge', day) !== 'ready') continue;
      const r = round(st, 'bridge', day, () => rnd() < 0.95, -1, 5 + tries++, D); st = r.st;
      if (r.e.won) { crossed = day; D = data40; P.creditFar(st, D, day); assert.deepStrictEqual(V.choices(st, D), [PORT]); V.chooseArea(st, PORT, D); }
    }
    assert.deepStrictEqual(opened, Array.from({ length: 40 }, (_, i) => i + 1));
    assert.deepStrictEqual([st.open.slice(0, ISLE).every(a => a < ISLE), st.open[ISLE], new Set(st.open).size, st.epics.bridge.won], [true, PORT, 40, true]);
    const left = D.words.filter(w => sch.status(st.words[w.w]) !== 'mastered').length, t = X.titleAt(st.xp);
    console.log('     bridge built on day ' + (crossed - T) + ' at try ' + tries + '; all 40 areas after ' + (day - T) + ' days, ' + sessions + ' sessions (3 a day, 95% right); ' + left + ' words not mastered at the end, title ' + t + ' of ' + X.TITLES);
    assert.ok(day - T < 680, 'each area waits for its half to be mastered, and no longer: ' + (day - T) + ' days');
    assert.ok(t > 60, 'titles keep coming');
    assert.ok(start({ state: st, data: D, today: day }).includes('All 40 areas complete'));
  });
  test('far side: its special plots open and are won by the same twenty rules, each once, with their own riddles, on that side\'s areas only', () => {
    const had = Art.EPICS.slice(), stub = { name: 'Test epic', line: 'A test line', at: [0, -0.9], draw() {} };
    for (let a = ISLE; a < 40; a++) if (!Art.EPICS[a]) Art.EPICS[a] = stub; // areas whose art is not drawn yet
    try {
      assert.deepStrictEqual([...Array(20).keys()].map(i => Ep.ruleOf(ISLE + i)).sort((x, y) => x - y), [...Array(20).keys()]);
      const first = new Set();
      for (let a = ISLE; a < 40; a++) {
        const st = readyAt(a, data40), tiers = [0, 3, 7].map(d => Ep.riddle(Object.assign({}, st, { epics: { [a]: { o: T - d } } }), a, T));
        assert.ok(new Set(tiers).size === 3 && !tiers.some(t => t.includes(Art.EPICS[a].name)), 'area ' + (a + 1)); first.add(tiers[0]);
        assert.strictEqual(Ep.isRound(a), Ep.isRound(Ep.ruleOf(a)));
        assert.strictEqual(Ep.epicState(st, data40, a, T), 'ready', 'area ' + (a + 1));
        if (Ep.isRound(a)) { const run = Ep.startEpic(st, data40, a, T, seeded(3)); assert.ok(run.items.length >= 1 && run.items.length <= 30 && run.items.every(it => it.type === 'realfake' || data40.areaOf[data40.byW[it.w].group] >= ISLE), 'area ' + (a + 1) + ': ' + run.items.length + ' items'); }
        const { st: s1, e } = win(st, a, T, -1, data40);
        assert.ok(e && e.won && Ep.epicState(s1, data40, a, T + 9) === 'built', 'area ' + (a + 1) + ' is winnable');
      }
      assert.strictEqual(first.size, 20);
      Ep.CHALLENGES.forEach(c => assert.ok(!first.has(c.riddle[0])));
    } finally { Art.EPICS.length = had.length; had.forEach((e, i) => { Art.EPICS[i] = e; }); }
  });
  test('far side: with no drawing of its own yet a family gets a plain building, and an area with no ground of its own still draws', () => {
    const lv = Art.AREAS.map(() => [1, 6, 12, 20, 0]), v = Art.hamlet({ isle: 1, done: 40, open: [...Array(40).keys()], lv, groups: data40.areas, sign: Object.fromEntries(Art.AREAS.flatMap((A, a) => [0, 1, 2, 3, 4].map(k => [a + '-' + k, ['7', '#000', '#fff']]))) });
    assert.strictEqual(v.plots.length, 100); assert.ok(v.plots.every(p => p.a >= ISLE && p.built === (p.k !== 4)));
    for (const p of v.plots) if (p.built) assert.ok(p.body && p.box[2] > p.box[0], p.id + ' is drawn');
    for (const g of data40.groups) assert.ok((Art.familyLandmarkPicture(g.id).match(/<path /g) || []).length >= 3, g.id);
    assert.ok(Mp.bname(data40, PORT, 0));
  });
  test('titles: 120 of them, the first 100 as they were, the last past the XP of 2,000 words', () => {
    assert.strictEqual(X.TITLES, 120);
    assert.deepStrictEqual([X.titleName(1), X.titleName(100), X.titleAt(X.need(100)), X.titleAt(X.need(120) + 1e6), X.titleAt(X.need(101) - 1)], ['Mumbler', 'Beyond Words', 100, 120, 100]);
    assert.strictEqual(new Set(X.TIERS.flatMap(t => t.titles)).size, 120);
    for (let n = 101; n <= 120; n++) assert.ok(X.need(n) > X.need(n - 1) && X.titleName(n).length <= 30);
  });

  await require('./gear.js')({ test, R, assert, data, store, seeded, masterAll, openAll, areaWords });

  (await R('art2.js')).install(Art); // last, as it adds the second island's names for good
  test('effects: every building and epic of the far side has its three acts too, and the bridge: 241 in all', () => { threeActs(1); assert.strictEqual(Object.keys(Art.ACTS).length, 241); assert.deepStrictEqual([Art.ACTS.bridge.length, new Set(Art.ACTS.bridge.map(String)).size], [3, 3]); });

  console.log('\n' + passed + ' passed' + (process.exitCode ? ', some FAILED' : ''));
})();
