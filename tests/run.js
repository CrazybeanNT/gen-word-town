const assert = require('assert'), fs = require('fs'), path = require('path');
const { pathToFileURL } = require('url');
const R = f => import(pathToFileURL(path.join(__dirname, '..', 'js', f)).href);
let passed = 0;
function test(name, fn) { try { fn(); passed++; console.log('ok   ' + name); } catch (e) { console.log('FAIL ' + name + '\n  ' + String(e.stack || e).split('\n').slice(0, 3).join('\n  ')); process.exitCode = 1; } }

(async () => {
  const { C } = await R('constants.js');
  const { index } = await R('data.js');
  const store = await R('store.js');
  const sch = await R('scheduler.js');
  const S = await R('session.js');
  const V = await R('village.js');
  const X = await R('xp.js');
  const P = await R('placement.js');
  const K = await R('streak.js');
  const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
  const data = index(read('words.json'), read('groups.json')), data0 = data;
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const T = 20000;
  const masterAll = (st, ws, day = T) => ws.forEach(w => { st.words[w.w] = { seen: 1, s: 3, gp: 1, f: { D: 5, S: 30, I: 30 }, last: day, due: day + 30, n: 3, ok: 3 }; });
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

  const withDue = st => data.words.slice(500, 540).forEach(w => { st.words[w.w] = { seen: 1, s: 1, f: { D: 5, S: 3, I: 3 }, last: T - 5, due: T - 1 }; });
  test('session: mix is ~60% due, ~25% new, ~15% checks', () => {
    const st = store.blank();
    withDue(st); masterAll(st, data.words.slice(600, 640), T - 3);
    const p = S.plan(st, data, T, seeded(3));
    const kind = it => it.type === 'realfake' ? 'rf' : it.type === 'intro' ? 'new' : sch.status(st.words[it.w]) === 'mastered' ? 'check' : 'due';
    const count = k => p.items.filter(it => kind(it) === k).length;
    assert.deepStrictEqual([count('due'), count('new'), count('check'), count('rf')], [9, 4, 2, 1]);
  });
  test('session: fewer new words after a session under 70%', () => {
    const st = store.blank(); st.lastAcc = 0.5; withDue(st);
    assert.strictEqual(S.plan(st, data, T, seeded(4)).items.filter(i => i.type === 'intro').length, C.NEW_WHEN_LOW);
  });
  test('session: new words come from the area being built first', () => {
    const st = store.blank();
    masterAll(st, areaWords(0));
    V.updateAreas(st, data, T);
    assert.strictEqual(st.areasDone, 1);
    const area1 = new Set(areaWords(1).map(w => w.w));
    const fresh = S.plan(st, data, T, seeded(5)).items.filter(i => i.type === 'intro');
    assert.ok(fresh.length > 0 && fresh.every(i => area1.has(i.w)));
  });
  test('session: an empty review queue tops up to NEW_MAX new words and runs shorter', () => {
    const items = S.plan(store.blank(), data, T, seeded(6)).items;
    assert.strictEqual(items.filter(i => i.type === 'intro').length, C.NEW_MAX);
    assert.strictEqual(items.length, C.NEW_MAX);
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

  test('village: building level = round(20 x mastered / size)', () => {
    assert.deepStrictEqual([V.levelOf(10, 10), V.levelOf(5, 10), V.levelOf(1, 10), V.levelOf(10, 20), V.levelOf(19, 20)], [20, 10, 2, 10, 19]);
  });
  test('village: fog lifts only when the area is complete, in order, and never comes back', () => {
    const st = store.blank();
    masterAll(st, areaWords(2)); // area 3 done before area 1
    assert.deepStrictEqual(V.updateAreas(st, data, T), []);
    const a0 = areaWords(0);
    masterAll(st, a0.slice(0, a0.length - 1));
    assert.deepStrictEqual(V.updateAreas(st, data, T), []);
    masterAll(st, a0);
    assert.deepStrictEqual(V.updateAreas(st, data, T), [1]);
    masterAll(st, areaWords(1));
    assert.deepStrictEqual(V.updateAreas(st, data, T), [2, 3]); // area 3 was already complete
    sch.grade(st.words[a0[0].w], false, 'gap', T + 30); // relapse in area 1
    const b = V.buildingInfo(st, data, a0[0].group, T + 30);
    assert.strictEqual(b.level, 18); assert.strictEqual(b.worn, 1);
    V.updateAreas(st, data, T + 30);
    assert.strictEqual(st.areasDone, 3);
  });

  test('xp: 100 titles on a rising curve', () => {
    assert.strictEqual(X.need(1), 0);
    for (let n = 2; n <= 100; n++) assert.ok(X.need(n) > X.need(n - 1));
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
      m = data.words.filter(w => sch.status(st.words[w.w]) === 'mastered').length;
    }
    const perWord = st.xp / m, at = X.need(100) / perWord;
    console.log('     ' + m + ' mastered after ' + (day - T) + ' days of one session, ' + perWord.toFixed(1) + ' XP per mastered word: title 100 at ~' + Math.round(at) + ' words');
    assert.ok(at >= 1000 && at <= 2000);
  });

  test('playthrough: all 1,000 words mastered, every area unlocks in order, no Pick for words with < 2 synonyms', () => {
    const st = store.blank(), rnd = seeded(21), opened = [];
    let day = T, sessions = 0;
    for (; day < T + 1500 && st.areasDone < data.areas.length; day++) {
      for (let k = 0; k < 3; k++) {
        const run = S.startRun(st, data, day, rnd);
        for (const it of run.items) if (it.type === 'pick') assert.ok(data.byW[it.w].syn.length >= 2, 'Pick for ' + it.w);
        while (run.i < run.items.length) {
          const it = run.items[run.i];
          if (it.type !== 'realfake') S.buildQuestion(it, data, rnd); // every question must build for every word
          S.answerItem(run, st, rnd() < 0.95); run.i++;
        }
        opened.push(...S.finish(run, st, data, day).opened); sessions++;
      }
    }
    assert.deepStrictEqual(opened, Array.from({ length: 20 }, (_, i) => i + 1));
    const left = data.words.filter(w => sch.status(st.words[w.w]) !== 'mastered').length;
    console.log('     all 20 areas after ' + (day - T) + ' days, ' + sessions + ' sessions (3 a day, 95% right); ' + left + ' words not mastered at the end (relapsed), title ' + X.titleAt(st.xp));
  });
  test('placement: a perfect learner lands on level 5, everything below marked known', () => {
    const p = P.createPlacement(), rnd = seeded(12);
    for (let it; (it = P.nextItem(p, data, rnd));) P.answer(p, it, it.kind === 'pair' ? it.same : it.real);
    const res = P.result(p, data, T);
    assert.strictEqual(p.log.length, C.PLACEMENT.items);
    assert.strictEqual(res.level, 5);
    assert.ok(data.words.filter(w => w.lvl < 5).every(w => res.known.includes(w.w)));
    const st = store.blank(); P.applyResult(st, data, res, T);
    const dues = res.known.map(w => st.words[w].due);
    assert.ok(Math.min(...dues) === T && Math.max(...dues) < T + C.VERIFY_DAYS);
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
  test('store: saves round-trip; unreadable saves are kept, not overwritten', () => {
    const mem = { d: {}, getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = v; } };
    const st = store.blank(); st.xp = 42; store.save(st, mem);
    assert.strictEqual(store.load(mem).xp, 42);
    mem.d[store.KEY] = '{oops';
    assert.strictEqual(store.load(mem).xp, 0);
    assert.ok(Object.keys(mem.d).some(k => k.startsWith(store.KEY + '.unreadable.')));
    assert.throws(() => store.migrate({ nope: 1 }));
  });

  console.log('\n' + passed + ' passed' + (process.exitCode ? ', some FAILED' : ''));
})();
