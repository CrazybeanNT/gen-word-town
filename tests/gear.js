// Equipment, by code only: no names here, so a failing line gives nothing away
module.exports = async ({ test, R, assert, data, store, seeded, masterAll, openAll, areaWords }) => {
  const G = await R('gear.js'), { ITEMS, SETS, GROUPS } = await R('gear-items.js'), W = await R('gear-words.js'), S = await R('session.js'), Bs = await R('boss.js'), Sea = await R('sea.js'), V = await R('village.js'), { weekStart } = await R('days.js'), { C } = await R('constants.js'), Gs = await R('screens/gear.js');
  await Sea.load();
  const T = 20000, IDS = Object.keys(ITEMS), eq = assert.deepStrictEqual, ok = assert.ok, clone = x => JSON.parse(JSON.stringify(x));
  // 300 words known, reviews due, ids worn
  const player = (ids = [], own = ids) => { const st = store.blank(); openAll(st); st.placement = { day: T - 60 }; st.created = T - 60; masterAll(st, data.words.slice(0, 300), T - 30); data.words.slice(0, 300).forEach((w, i) => Object.assign(st.words[w.w], { md: T - 60, due: i < 14 ? T : T + 40 })); G.daily(st, data, T); own.forEach(id => { st.gear.own[id] = T - 5; }); ids.forEach(id => { st.gear.on[ITEMS[id].g] = id; }); G.daily(st, data, T, seeded(3)); return st; };
  const start = (st, t = T, s = 5) => G.dressRun(S.startRun(st, data, t, seeded(s), G.dress(st, data, t, S.plan(st, data, t, seeded(s)).items, seeded(s + 1))), st);
  const play = (st, wrong = [], t = T, o = {}) => { const run = start(st, t, o.s); Object.assign(run, o.run); while (run.i < run.items.length) { const it = run.items[run.i], good = it.retry || !wrong.includes(run.i); S.answerItem(run, st, good); it.ok = good; if (o.after) o.after(run, it); run.i++; } return { run, res: S.finish(run, st, data, t, seeded(9)) }; };
  const rows = (r, id) => r.res.gear.filter(x => x.id === id), xp = (r, id) => rows(r, id).reduce((n, x) => n + x.xp, 0), done = (ids, own, wrong) => { const st = player(ids, own); return Object.assign(play(st, wrong), { st }); };
  // a finished run from bare answers, for rules about which words came up
  const fake = (st, ws, x = {}) => { st.gear.day.tries = 1; const items = ws.map(w => ({ w: w.w, type: 'gap', was: { last: T - 20, m: true } })); return Object.assign({ run: 1, try: 1, stake: 0, today: T, i: ws.length, items, answers: ws.map(w => ({ w: w.w, ok: true })), gear: G.worn(st) }, x); };
  const end = (st, run, x = { mastered: [], seals: [] }) => { const r = G.finishGear(run, st, data, T, x, seeded(4)); return { res: { gear: r.rows }, xp: r.xp }; };

  test('equipment: the table is whole, and every set can be worn at once', () => {
    eq(['hat', 'tool', 'boots', 'pocket'].map(g => IDS.filter(i => ITEMS[i].g === g).length), [12, 12, 11, 14]); eq(IDS.filter(i => ITEMS[i].rare).length, 12);
    for (const i of IDS) ok(ITEMS[i].name && ITEMS[i].joke && ITEMS[i].art.length > 80 && (ITEMS[i].plain || i === 'b3'), i);
    for (const s of Object.values(SETS)) eq(new Set(s.slice(1).map(i => ITEMS[i].g)).size, s.length - 1);
    for (const i of IDS) for (const j of IDS) if (i !== j) ok(!(ITEMS[i].joke + ITEMS[i].plain).toLowerCase().includes(ITEMS[j].name.toLowerCase()), i + ' names ' + j);
    for (const s of W.SERIAL) for (const l of s.slice(1)) for (const m of l.matchAll(/\[([^\]]+)\]/g)) ok(data.byW[m[1]], 'a word of the bank');
    ok(W.STOPS.every((s, i) => !i || s[0] > W.STOPS[i - 1][0]));
  });
  test('boxes: never owned, never two the same, empty groups first, a rare one by the third win, 3 then 2 then 1 then none', () => {
    const base = player();
    for (let s = 1; s <= 60; s++) {
      const st = clone(base), rnd = seeded(s * 77); let n = 0;
      for (let b; (b = G.drawBoxes(st, data, T, rnd)); n++) {
        const own = G.owned(st), left = IDS.length - own.length, groups = new Set(own.map(i => ITEMS[i].g));
        eq(b.ids.length, Math.min(3, left)); eq(new Set(b.ids).size, b.ids.length); ok(b.ids.every(i => st.gear.own[i] == null));
        ok(new Set(b.ids.map(i => ITEMS[i].g).filter(g => !groups.has(g))).size >= Math.min(3, 4 - groups.size)); if (n === 2) ok(st.gear.rare);
        st.gear.box = b; b.open.fill(1); ok(G.keep(st, b.ids[Math.floor(rnd() * b.ids.length)], T));
      }
      eq([n, G.owned(st).length], [49, 49]);
    }
  });
  const bossDay = st => { const run = Bs.startBoss(st, data, T, seeded(7)); while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; } return S.finish(run, st, data, T, seeded(8)); };
  test('boxes: a boss win brings them once, keeps its 100 XP; closing part way neither loses, rerolls nor doubles them; a loss brings none', () => {
    const st = player(), res = bossDay(st), ids = st.gear.box.ids.slice(); eq([res.boss.won, res.boss.boxes, res.xp.boss, ids.length], [true, true, 100, 3]);
    ok(!G.keep(st, ids[0], T), 'not before all are open'); st.gear.box.open[1] = 1;
    const m = store.migrate(store.parseSave(JSON.stringify(st))); eq(m.gear.box, st.gear.box); ok(!Bs.bossOpen(m, T + 7));
    m.gear.box.open.fill(1); ok(!G.keep(m, IDS.find(i => !ids.includes(i)), T)); ok(G.keep(m, ids[2], T)); ok(!G.keep(m, ids[1], T)); eq([G.owned(m), m.gear.box], [[ids[2]], null]); ok(Bs.bossOpen(m, T + 7));
    const all = player(); IDS.forEach(i => { all.gear.own[i] = 1; }); eq([bossDay(all).boss.boxes, all.gear.box], [false, null]);
    const lost = player(), run = Bs.startBoss(lost, data, T, seeded(7)); while (run.i < run.items.length) { S.answerItem(run, lost, false); run.i++; } S.finish(run, lost, data, T); eq(lost.gear.box, null);
    const was = player(); was.boss = { wk: weekStart(T), won: true }; ok(!Bs.bossOpen(was, T) && !was.gear.box, 'a win from before equipment gives nothing back');
  });
  test('rarity: never above double in any mix, Legendary under double, the top tiers as ever', () => {
    const [c, u, r, l] = C.SEA.odds, top = 100 - c - u - r - l;
    for (let n = 0; n < 32; n++) { const m = 1 + (n & 1 && 0.6) + (n & 2 && 0.8) + (n & 4 && 0.8) + (n & 16 && 0.8), o = G.tilt(C.SEA.odds, m, !!(n & 8)); ok(o[2] + o[3] + top <= 2 * (r + l + top) + 1e-9 && o[2] + o[3] + top < 26); ok(o[3] <= 4.5 + 1e-9 && o[3] + top < 2 * (l + top)); eq(o[1], u); ok(Math.abs(o.reduce((a, b) => a + b) - (100 - top)) < 1e-9 && o[0] > 0); }
    const st = player(['h6', 't3', 'b1', 'p6']); Object.assign(st.gear.day, { done: 1, seal: 1, clean: 1 }); G.kit(st, 't3').left = 20; for (let d = 0; d < 7; d++) st.days[T - d] = { sessions: 1, answers: 10, correct: 9, xp: 1 };
    eq(G.luck(st, T), 1.7); const o = G.look(st, data, T, () => {}).odds; ok(o[2] + o[3] + top < 25.5);
  });
  test('rarity by the hour: at most double too, whatever is worn, from how long each thing is out and the wait after it', () => {
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length, top = Sea.TIERS.slice(4).map(t => Sea.things.filter(k => k.tier === t).length / C.SEA.each[t]), all = top.reduce((a, b) => a + b), [a, b] = C.SEA.pause;
    const out = [false, true].map(land => Sea.TIERS.map(t => mean(Sea.things.filter(k => k.tier === t && !!k.on === land).map(k => k.ms / 1000)))), secs = Sea.TIERS.map((t, i) => (out[0][i] + out[1][i]) / 2), flat = mean(Sea.things.map(k => k.ms / 1000));
    // soon: this many of the waits in an hour cut to 3 seconds; even: every thing out equally long, the stricter sum
    const hour = (odds, wait, soon, even) => { const s = odds.reduce((x, y) => x + y), p = [...odds.map(o => o / s * (1 - all)), ...top], long = even ? flat : p.reduce((n, x, i) => n + x * secs[i], 0); return p.slice(2).reduce((x, y) => x + y) * (3600 + soon * (wait - 3)) / (long + wait); };
    for (let n = 0; n < 8; n++) {
      const st = player([n & 1 && 'h6', n & 2 && 't3', n & 4 && 'p6'].filter(Boolean)); st.gear.day.done = 1; if (n & 4) st.gear.day.seal = 1; if (n & 2) G.kit(st, 't3').left = 20; for (let d = 0; d < 7; d++) st.days[T - d] = { sessions: 1, answers: 10, correct: 9, xp: 1 };
      const g = G.look(st, data, T, () => {}), wait = (a + b) / 2 * (g.half ? 0.5 : 1); eq(g.half, !!(n & 5));
      for (const even of [false, true]) ok(hour(g.odds, wait, 14, even) <= 2 * hour(C.SEA.odds, (a + b) / 2, 0, even), n + ' ' + even);
    }
  });
  test('a sighting tapped while another card is open: what it does is done and saved at once, and its card comes when the open one closes', () => {
    const had = globalThis.document, cards = []; globalThis.document = { querySelectorAll: () => [], getElementById: () => ({ insertAdjacentHTML: (at, s) => cards.push(s) }) };
    try {
      for (const id of ['p9', 'p7', 't9', 't1']) {
        const st = player([id, id[0] === 't' ? 'h12' : 't12']); let saves = 0; const ctx = { state: st, data, today: T, save: () => saves++, toast: () => {} }, k = Sea.things.find(k => k.word && k.tier === 'rare'); play(st); Gs.arrived(ctx);
        if (id === 'p9') Object.assign(G.kit(st, 'p9'), { id: k.id, n: 2 }); if (id === 'p7') Object.assign(st.gear.day, { letters: k.name[0].toLowerCase() + 'zz', got: '' }); if (id === 't9') st.gear.day.right.push(k.word);
        Gs.mapAct.gear(ctx, { id: id[0] === 't' ? 'h12' : 't12' }); saves = 0; const open = cards.length; Gs.tapped(ctx, { k }, true, false);
        ok(saves > 0, id); eq(cards.length, open, id + ': the open card stays'); if (id === 'p9') eq(G.kit(st, 'p9').id, ''); if (id === 'p7') eq(st.gear.day.got, k.name[0].toLowerCase());
        Gs.mapAct.gclose(ctx); eq(cards.length, open + 1, id + ': then its own'); Gs.mapAct.gclose(ctx); eq(cards.length, open + 1); 
      }
    } finally { globalThis.document = had; }
  });
  test('a damaged save: whatever is wrong in the equipment, XP stays a number and a round ends', () => {
    const base = player(['h1', 't10', 'b4', 'p10'], ['h1', 't10', 'b4', 'p10', 'h6']); play(base); const BAD = ['x', '', null, -3, 3.7, NaN, true, {}, [], ['x'], { a: 'x' }, [[1]], 1e300, 999];
    const spots = (o, at = []) => Object.entries(o).flatMap(([k, v]) => [[...at, k], ...(v && typeof v === 'object' ? spots(v, [...at, k]) : [])]), all = spots(Object.assign(clone(base.gear), { day: { ...clone(base.gear.day), xp: { hat: 1, tool: 1 }, used: { miles: 3, h12: 1 } } })); ok(all.length > 60);
    for (const [i, at] of all.entries()) for (let j = 0; j < 3; j++) {
      const s = clone(base); Object.assign(s.gear.day, { xp: { hat: 1, tool: 1 }, used: { miles: 3, h12: 1 } }); const o = at.slice(0, -1).reduce((o, k) => o[k], s.gear), bad = BAD[(i + j * 5) % BAD.length]; o[at[at.length - 1]] = bad;
      const m = store.migrate(store.parseSave(JSON.stringify(s))), was = m.xp, tag = at.join('.') + ' = ' + JSON.stringify(bad); G.daily(m, data, T); play(m, [], T, { s: 6 }); ok(Number.isSafeInteger(m.xp) && m.xp > was, tag); ok(Object.values(m.gear.day.xp).every(Number.isSafeInteger), tag); Gs.diary(m, data, T);
    }
    const s = clone(base); s.gear.day.xp = { tool: 'x' }; s.gear.st.h1.best = 3.7; s.gear.st.p10.ev = 'x'; s.gear.st.p10.ev = { [T]: 'x' }; const m = store.migrate(s); eq([m.gear.day.xp, m.gear.st.h1.best, m.gear.st.p10.ev, m.gear.day.page], [{}, 0, {}, -1]);
  });
  test('weights: inside a tier only, 30 at most', () => {
    const st = player(['h9', 't9', 'b1', 'p11']); Object.assign(st.gear.day, { done: 1, best: 40, page: 2, right: Sea.things.map(k => k.word) }); const w = G.weigher(st); ok(Sea.things.every(k => w(k) <= 30 && w(k) >= 1) && Sea.things.some(k => w(k) === 30));
    const pick = G.heavy(k => (k === 'b' ? 3 : 1)), n = { a: 0, b: 0 }, r = seeded(5); for (let i = 0; i < 20000; i++) n[pick(['a', 'b'], r())]++; ok(Math.abs(n.b / 20000 - 0.75) < 0.02);
    eq(G.weigher(player()), null);
  });
  test('dress rules: free until the day’s first full round, then an empty slot or today’s win only; not owned, not worn', () => {
    const st = player(['h1'], ['h1', 'h5', 't1']); ok(!G.canWear(st, 'h2', T)); G.wear(st, data, 'h5', T); eq(st.gear.on.hat, 'h5'); play(st); G.takeOff(st, 'hat'); eq(st.gear.on.hat, 'h5');
    ok(!G.canWear(st, 'h1', T) && G.canWear(st, 't1', T)); st.gear.own.h7 = T; ok(G.canWear(st, 'h7', T)); G.daily(st, data, T + 1); ok(G.canWear(st, 'h1', T + 1));
    G.daily(st, data, T); eq(st.gear.day.d, T + 1, 'the clock put back is the same day');
  });
  test('budget: no slot pays above 35 a day, prizes apart, whatever is swapped or played again', () => {
    for (const ids of [['h7', 't11', 'b5', 'p7'], ['h11', 't10', 'b9', 'p14'], ['h4', 't6', 'b7', 'p2']]) { const st = player(ids, [...ids, 'h10', 'h12', 'b1']); for (let k = 0; k < 4; k++) play(st, [], T, { s: 5 + k }); for (const x of Object.values(st.gear.day.xp)) ok(x <= 35); }
  });
  test('loopholes: left early, trouble rounds, short rounds and a third try pay nothing for a clean round; a second round pays no daily prize twice', () => {
    const quit = player(['h3', 'b6', 'p4']), run = start(quit); S.answerItem(run, quit, false); run.i++; ok(!S.finish(run, quit, data, T).gear.length && !quit.gear.day.done); eq(quit.gear.day.tries, 1);
    const r2 = start(quit); S.answerItem(r2, quit, false); r2.i++; S.finish(r2, quit, data, T); const third = play(quit); eq([quit.gear.day.clean, xp(third, 'p4')], [0, 0]);
    const tr = player(['p4']), t = S.startTrouble(tr, data, T, seeded(2)); while (t.i < t.items.length) { S.answerItem(t, tr, true); t.i++; } ok(!(S.finish(t, tr, data, T).gear || []).length && !tr.gear.day.done);
    const sh = player(['h3']); ok(!end(sh, fake(sh, data.words.slice(0, 9))).res.gear.length);
    const top = player(['h10']); play(top); ok(!rows(play(top, [], T, { s: 6 }), 'h10').length);
  });
  test('learning: every review asked and every word’s record is the same whatever is worn', () => {
    const go = ids => { const st = player(ids); play(st, [2, 5]); return st; }, all = go([]);
    for (const id of IDS.filter(i => !['b5', 'b7', 'b9', 'h7'].includes(i))) eq(go([id]).words, all.words, id);
    for (const id of ['b9', 'h7']) { const st = player([id]), was = player(); play(st); play(was); eq(st.words, was.words, id); }
    const five = player(['b5']), before = player(); play(five); play(before); for (const w in before.words) if (before.words[w].last === T) eq(five.words[w], before.words[w]);
  });
  test('shown words: nothing on the map about a word up for review soon, unless answered today', () => {
    const st = player(['h8', 't11', 'b1', 'p14']); play(st); const safe = G.safe(st, data, T), due = w => { const r = st.words[w]; return r.last !== T && r.due <= T + 2; }; for (const w in st.words) if (safe(w)) ok(!due(w));
    const all = [...G.fib(st, data, seeded(3)).map(x => x.w), G.cipher(st, data).w, ...G.parcels(st, data, T, seeded(3)), ...G.shellWords(st, data), ...G.gameWords(st, data, 't3', T, seeded(1)).map(w => w.w), ...G.gameWords(st, data, 'b11', T, seeded(1)).map(w => w.w)]; ok(all.length > 60 && all.every(w => !due(w)));
  });
  test('saves: an old one gains empty equipment and nothing else; a broken one is mended; an id it does not know is kept but not worn; export carries it', () => {
    const old = player(); delete old.gear; const raw = clone(old), m = store.migrate(clone(old)); eq(m.gear, store.blankGear()); delete m.gear; eq(m, raw);
    for (const g of [null, 5, [], { own: 3, on: 'x', box: 7, day: [], st: { h1: 4, p3: null } }, { own: { h1: 'x' }, on: { hat: 't1', tool: 't1' }, box: { ids: ['z1'], open: 3 }, st: { h2: { poems: 5 } } }]) { const s = store.migrate(Object.assign(clone(raw), { gear: g })); ok(!Object.keys(s.gear.on).length && !s.gear.box); G.daily(s, data, T); ok(play(s).res.xp.total > 0); }
    const st = player(['h1', 'p3']); st.gear.own.z9 = T; play(st); const back = store.migrate(store.parseSave(JSON.stringify(st))); eq(back.gear, clone(st.gear)); ok(back.gear.own.z9 === T && !G.owned(back).includes('z9'));
  });
  test('a run saved before equipment plays on as if nothing is worn', () => { const st = player(['h10']), run = S.startRun(st, data, T, seeded(3)); while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; } const res = S.finish(run, st, data, T); ok(res.xp.total > 0 && !res.gear.length); });

  // ---- one for each item
  const word = (f, n = 1) => data.words.filter(f).slice(0, n), ten = data.words.slice(0, 12), item = (id, fn) => test('equipment ' + id, fn);
  const end2 = (st, t) => G.finishGear(Object.assign(fake(st, ten), { today: t }), st, data, t, { mastered: [], seals: [] }, seeded(2));
  item('h1', () => {
    const c = (g, l) => ({ group: g, lvl: l }), h = (gs, ls = [1, 2, 3, 4, 1, 2, 3]) => G.HANDS[G.hand([...gs].map((g, i) => c(g, ls[i])))][1];
    eq(['abcdefg', 'aabcdef', 'aabbcde', 'aaabcde', 'aaabbcd', 'aaaabcd', 'aaaaabc'].map(x => h(x)), [0, 5, 10, 15, 30, 50, 100]); eq(h('abcdefg', [1, 1, 1, 1, 1, 2, 3]), 20);
    const r = done(['h1']); eq(rows(r, 'h1')[0].x.length, 7);
  });
  item('h2', () => { const w = n => data.words.filter(w => G.beats(w) === n), a = [...w(5).slice(0, 1), ...w(4).slice(0, 1), ...w(3).slice(0, 1), ...w(3).slice(1, 2), ...w(2).slice(0, 1)]; const p = G.poem(a); eq([p.g, p.l.length], [1, 3]); eq(p.l.map(l => l.split(' ').reduce((n, x) => n + (data.byW[x] ? G.beats(data.byW[x]) : 0), 0)), [5, 7, 5]); eq(G.poem([w(4)[0], ...a.slice(0, 2), w(5)[1], ...a.slice(2)]).g, 0); eq(G.poem(w(4).slice(0, 3)), null); });
  item('h3', () => { const r = done(['h3']), o = G.look(r.st, data, T, () => {}).odds; ok(r.st.gear.day.clean && G.parties(r.st, T).sparks && Math.abs(o[3] - 3) < 1e-9); eq(o[2] + o[3], C.SEA.odds[2] + C.SEA.odds[3]); ok(!done(['h3'], ['h3'], [4]).st.gear.day.clean); });
  item('h4', () => { const st = player(['h4']); eq([1, 3, 5].map(calls => { const s = player(['h4']); return xp(end(s, fake(s, ten, { calls })), 'h4'); }), [2, 12, 30]); ok(!xp(play(st), 'h4')); });
  item('h5', () => { const st = player(['h5']); data.words.slice(100, 105).forEach(w => { st.words[w.w].md = T - 30; }); const r = play(st); eq(xp(r, 'h5'), 15); ok(rows(r, 'h5').some(x => x.show === 'news' && !/[{}]/.test(x.t))); });
  item('h6', () => { const st = player(['h6']); for (let d = 1; d < 7; d++) st.days[T - d] = { sessions: 1, answers: 10, correct: 9, xp: 1 }; ok(G.luck(st, T) === 1); play(st); ok(Math.abs(G.luck(st, T) - 1.6) < 1e-9 && G.look(st, data, T, () => {}).half && G.parties(st, T).bunting); });
  item('h7', () => { const r = done(['h7']), n = r.run.items.filter(it => it.add === 'h7').length, s = G.kit(r.st, 'h7'); eq(n, 2); ok(s.got.every(w => data.fakes.includes(w))); });
  item('h8', () => { const st = player(['h8']), got = []; for (let d = 0; d < 5; d++) { G.daily(st, data, T + d); st.gear.day.done = 1; st.gear.day.right = ten.map(w => w.w); eq(G.fib(st, data, seeded(d + 2)).filter(x => x.fib && x.m !== data.byW[x.w].m).length, 1); got.push(G.fibDone(st, T + d, true)); eq(G.fibDone(st, T + d, true), 0); } eq(got, [10, 15, 20, 25, 25]); G.daily(st, data, T + 5); eq(G.fibDone(st, T + 5, false), 0); });
  item('h9', () => { const st = player(['h9']); st.gear.day.best = 10; const w = G.weigher(st); eq([...new Set(Sea.things.map(k => (k.on === 'air') + ':' + w(k)))].sort(), ['false:1', 'true:7']); });
  item('h10', () => { const st = player(['h10']), got = [0, 1, 2, 3, 4, 5].map(d => { G.daily(st, data, T + d); return xp(play(st, [], T + d, { s: 5 + d }), 'h10'); }); eq(got, [10, 15, 20, 25, 30, 30]); const s2 = player(['h10']), run = start(s2), k = run.items.findIndex(it => it.fin); ok(k > 5); eq(xp(play(s2, [k]), 'h10'), 0); });
  item('h11', () => { eq([4, 5, 23, 200].map(n => G.steeped({ was: { last: T - n, m: true } }, T)), [0, 1, 4, 12]); eq(G.steeped({ was: { last: T - 50, m: false } }, T), 0); ok(xp(done(['h11']), 'h11') > 20); });
  item('h12', () => { const all = data.words; for (let d = 0; d < 40; d++) { const k = G.recipe(T + d), a = G.cook(k, data.words.map(w => w.w), data); ok(a.every(Boolean) && new Set(a).size === 3 && a.every((w, i) => k[i][1](data.byW[w], data))); } const st = player(['h12']); eq(xp(end(st, fake(st, all)), 'h12'), 25); eq(rows(end(st, fake(st, all)), 'h12').length, 0); });
  item('t1', () => { const r = done(['t1']); let n = 0, q; while ((q = G.ticket(r.st, data, T, seeded(n + 2)))) { eq(q.same, q.m === data.byW[q.w].m); r.st.gear.day.asks++; n++; } eq(n, 10); });
  item('t2', () => { const st = player(['t2']); eq(Gs.minute(st), null); st.gear.day.dial = 'night'; eq(Gs.minute(st), 0); st.gear.on = {}; eq(Gs.minute(st), null); });
  item('t3', () => {
    const st = player(['t3']); play(st); ok(!G.gameOpen(st, data, 't3', T)); st.boss = { wk: weekStart(T), won: true }; ok(G.gameOpen(st, data, 't3', T)); const words = clone(st.words), run = G.startGame(st, data, 't3', T, seeded(2)); eq([run.items.length, run.lives], [10, 0]); const was = st.xp;
    while (run.i < run.items.length) { S.answerItem(run, st, true); run.i++; } eq(G.endGame(run, st, T).rows[0].xp, 100); eq([st.xp - was, G.kit(st, 't3').left], [100, 20]); eq(st.words, words, 'nothing graded'); ok(!G.gameOpen(st, data, 't3', T + 1) && Math.abs(G.luck(st, T) - 1.8) < 1e-9);
    const g = G.look(st, data, T, () => {}); for (let i = 0; i < 20; i++) g.drew(); eq(G.luck(st, T), 1);
  });
  item('t4', () => { const st = player(['t4']); ok(G.has(st, 't4') && !G.weigher(st) && G.luck(st, T) === 1); });
  item('t5', () => { const st = player(['t5']); st.sea[Sea.things[0].id] = { n: 1, d: T }; for (let k = 0; k < 5; k++) play(st, [], T, { s: 5 + k }); eq(G.kit(st, 't5').n, 3); ok(G.whistle(st, Sea.things[0].id, T) && !G.whistle(st, Sea.things[1].id, T)); eq([G.kit(st, 't5').n, st.sea[Sea.things[0].id].n], [2, 1]); });
  item('t6', () => { const st = player(['t6']), ks = Sea.things.filter(k => k.word && st.words[k.word]).slice(0, 5); ks.forEach(k => { st.sea[k.id] = { n: 1, d: T }; }); eq([xp(play(st), 't6'), xp(play(st, [], T, { s: 6 }), 't6'), xp(play(st, [], T, { s: 7 }), 't6')], [30, 5, 0]); });
  item('t7', () => { const st = player(['t7']), g = data.byGroup[data.areas[0][0]]; eq(xp(end(st, fake(st, [...g, ...g].slice(0, 12))), 't7') > 0, true); ok(G.blooms(st, data, T).includes(g[0].group) && !G.blooms(st, data, T + 7).length); });
  await test('equipment t7: what stands by a sign covers no sign, with all of them up', async () => {
    const Mp = await R('map.js'), st = store.blank(); st.open = data.areas.map((x, i) => i); st.areasDone = 20; masterAll(st, data.words, T);
    for (const { v } of Mp.scene(st, data, T).halves) for (const p of v.plots.filter(p => p.sign)) { const [x, y] = Gs.beside(p, v); ok(!v.plots.some(q => q.sign && x < q.sign.box[2] && x + 22 > q.sign.box[0] && y < q.sign.box[3] && y + 22 > q.sign.box[1]), p.id); }
  });
  item('t8', () => { const st = player(['t8']); G.kit(st, 't8').names[data.areas[0][0]] = 'x'.repeat(40); eq(store.migrate(clone(st)).gear.st.t8.names[data.areas[0][0]].length, 24); st.gear.on = {}; ok(Gs.names(st)[data.areas[0][0]], 'the name stays with it off'); });
  item('t9', () => { const st = player(['t9']), k = Sea.things.find(k => k.word); st.gear.day.right = [k.word]; eq(G.weigher(st)(k), 25); eq(G.tapped(st, k, T).heard, k.word); });
  item('t10', () => { const st = player(['t10']), r = end(st, fake(st, data.words)); ok(rows(r, 't10').some(x => x.xp === 60)); eq(G.kit(st, 't10').got, ''); eq(rows(r, 't10')[0].xp, 5 * rows(r, 't10')[0].t.split(': ')[1].split(', ').length); });
  item('t11', () => { const a = done(['t11']).st; ok(G.cipher(a, data)); eq([G.spelt(a, T, true), G.spelt(a, T, true)], [15, 0]); const b = done(['t11']).st; G.cipher(b, data); eq([G.spelt(b, T, false), G.spelt(b, T, true)], [0, 5]); });
  item('t12', () => { const st = player(['t12']); ten.slice(0, 3).forEach(w => { st.words[w.w].wr = 5; }); eq(xp(end(st, fake(st, ten)), 't12'), 60); eq(xp(end(st, fake(st, ten)), 't12'), 0); });
  test('equipment t12: a new week starts with its own list, from the first answer', () => {
    const st = player(['t12']); Object.assign(G.kit(st, 't12'), { wk: weekStart(T) - 7, ids: ten.map(w => w.w), got: [], paid: 0 }); const run = start(st), s = G.kit(st, 't12'), now = s.ids.slice(); eq([s.wk, now.length, s.got], [weekStart(T), 3, []]);
    let chips = 0; while (run.i < run.items.length) { const it = run.items[run.i]; S.answerItem(run, st, true); it.ok = true; if (/Caught/.test(Gs.answerNote({ run, state: st }, it))) { chips++; ok(now.includes(it.w)); } run.i++; }
    eq(S.finish(run, st, data, T, seeded(9)).gear.filter(r => r.id === 't12' && r.s === 'Caught').length, chips);
  });
  item('b1', () => { const st = done(['b1']).st, m = G.parcels(st, data, T, seeded(4)); const g = i => data.byW[m[i]].group, no = '-'; eq([G.deliver(st, data, T, g(0)).xp, G.deliver(st, data, T, no).xp, G.deliver(st, data, T, g(1)).xp, G.deliver(st, data, T, g(2)).xp], [8, 0, 5, 8]); ok(!G.unused(st, 'b1')); const s2 = done(['b1']).st, m2 = G.parcels(s2, data, T, seeded(4)); eq([0, 1, 2].reduce((n, i) => n + G.deliver(s2, data, T, data.byW[m2[i]].group).xp, 0), 30); });
  item('b2', () => { const st = player(['b2']); end(st, fake(st, ten), { mastered: ten.slice(0, 5).map(w => w.w), seals: [] }); const g = G.look(st, data, T, () => {}), a = g.guest(seeded(3)); eq([a.key, a.group, G.kit(st, 'b2').q.length], ['b2', ten[0].group, 3]); eq(g.guest(seeded(9)).k.id, a.k.id); g.gone('b2'); eq(G.kit(st, 'b2').q.length, 2); });
  item('b3', () => { const st = player(['b3'], ['b3', 'b5', 'b9', 'b7']); for (let d = 0; d < 10; d++) { G.daily(st, data, T + d, seeded(d + 1)); eq(G.worn(st).length, 1); st.gear.day.tries = 0; end2(st, T + d); } G.daily(st, data, T + 10, seeded(3)); const w = G.worn(st).map(x => x.id); eq(w.length, 3); G.daily(st, data, T + 10, seeded(8)); eq(G.worn(st).map(x => x.id), w); });
  item('b4', () => { const st = player(['b4']); G.kit(st, 'b4').m = 20; const r = end(st, fake(st, ten)); eq([xp(r, 'b4'), G.kit(st, 'b4').m], [60, 32]); });
  item('b5', () => { const st = player(['b5']); const gid = data.areas[2][1]; st.gear.day.call = gid; const run = start(st), add = run.items.filter(it => it.add === 'b5'); eq(add.length, 3); ok(add.every(it => data.byW[it.w].group === gid) && !run.items[run.items.length - 1].add); });
  item('b6', () => { const st = player(['b6']); G.kit(st, 'b6').n = 20; eq(xp(play(st), 'b6'), 20); ok(G.kit(st, 'b6').n > 30); const s2 = player(['b6']); const run = start(s2); S.answerItem(run, s2, true); run.i++; eq(G.kit(s2, 'b6').n, 1); S.answerItem(run, s2, false); eq(G.kit(s2, 'b6').n, 0); });
  item('b7', () => { const st = player(['b7']), l = start(st).items.filter(it => it.type !== 'realfake').map(it => data.byW[it.w].lvl); eq(l, l.slice().sort()); ok(xp(play(st), 'b7') > 0); });
  item('b8', () => { eq(G.usual([1, 1]), null); eq(G.usual([0.5, 0.9, 0.7]), 0.7); const st = player(['b8']); st.gear.last = [0.8, 0.8, 0.8]; eq(xp(play(st), 'b8'), 20); const s2 = player(['b8']); s2.gear.last = [1, 1, 1]; eq(xp(play(s2), 'b8'), 8); });
  item('b9', () => { const st = player(['b9']), add = start(st).items.filter(it => it.add === 'b9'); eq(add.length, 3); for (const it of add) { eq([it.free, it.q.opts.length, it.q.opts.filter(o => o.ok).length, it.q.before], [1, 6, 1, data.byW[it.w].m]); const g = it.q.opts.map(o => data.byW[o.w].group); ok(new Set(g).size < 6); } });
  item('b10', () => { const st = player(['b10']), id = G.caller(st, data, T, seeded(3)); eq(G.caller(st, data, T, seeded(9)), id); const g = G.look(st, data, T, () => {}); eq(g.guest(seeded(2)), null); st.gear.day.done = 1; eq(g.guest(seeded(2)).k.id, id); g.gone('b10'); eq(g.guest(seeded(2)), null); for (const k of Sea.things) { const c = G.clue(k, data, () => false).toLowerCase(); ok(!c.includes(k.name.toLowerCase()), 'blotted'); } });
  item('b11', () => { const st = done(['b11']).st, run = G.startGame(st, data, 'b11', T, seeded(3)); eq([run.items.length, run.lives], [60, 0]); for (let i = 0; i < 9; i++) { S.answerItem(run, st, i < 8); run.i++; } eq(G.endGame(run, st, T).rows[0].xp, 16); eq([G.kit(st, 'b11').best, G.gameOpen(st, data, 'b11', T)], [8, false]); });
  item('p1', () => { const st = done(['p1']).st, w = G.launchable(st, data, T)[0]; G.launch(st, data, T, w); eq(G.launchable(st, data, T), []); eq([G.boatsDue(st, data, T + 6).length, G.boatHome(st, T, w, true)], [0, 0]); const b = G.kit(st, 'p1').at[0]; b.d = T; ok(G.look(st, data, T, () => {}).guest(seeded(2)).k.boat); eq(G.boatHome(st, T, w, false), 0); eq(b.d, T + 3); b.d = T; eq([G.boatHome(st, T, w, true), G.kit(st, 'p1').at.length], [15, 0]); ok(!G.launchable(st, data, T).includes(w)); });
  item('p2', () => { const st = player(['p2'], ['p2', 'h1', 'h4', 't11', 'h6']), seen = []; for (let d = 0; d < 3; d++) { G.daily(st, data, T + d, seeded(d + 4)); const a = G.worn(st).map(w => w.id); eq(a.length, 2); G.daily(st, data, T + d, seeded(d + 40)); eq(G.worn(st).map(w => w.id), a); seen.push(a[1]); } eq(seen.sort(), ['h1', 'h4', 't11']); ok(!G.worn(player(['p2'])).some(w => w.copy)); });
  item('p3', () => { const st = player(['p3']); play(st); eq(G.kit(st, 'p3').n, 1); play(st, [], T, { s: 6 }); eq(G.kit(st, 'p3').n, 1); ok(/smudge/.test(Array.from({ length: 80 }, (_, i) => Gs.storyLine(store.blank(), i)).join(''))); G.kit(st, 'p3').n = 80; masterAll(st, data.words, T); ok(G.smudge(st, data, T).opts.filter(o => o.ok).length === 1); eq([G.smudgeDone(st, T, true), G.smudge(st, data, T)], [5, null]); });
  item('p4', () => { const st = player(['p4']); eq(xp(play(st, [3]), 'p4'), 0); eq(G.kit(st, 'p4').n, 15); play(st, [3], T, { s: 6 }); eq(G.kit(st, 'p4').n, 15); G.daily(st, data, T + 1); eq(xp(play(st, [], T + 1), 'p4'), 30); G.kit(st, 'p4').n = 118; G.daily(st, data, T + 2); play(st, [3], T + 2); eq(G.kit(st, 'p4').n, 120); });
  item('p5', () => {
    const o = good => ({ after: (run, it) => { if (G.canSave(run, it)) { const two = G.pair(data.byW[it.w], data, run, seeded(3)); eq(two.filter(x => x.ok).length, 1); ok(two.find(x => x.ok).t === data.byW[it.w].ex && !run.items.some(i => i.w === it.w && i.q && two.some(x => x.t.includes(i.q.before) && x.t.includes(i.q.after) && i.q.before.length > 12))); G.saveRunOf(run, run.st, good); } } });
    const go = good => { const st = player(['p5']); const x = o(good); const f = x.after; x.after = (run, it) => { Object.defineProperty(run, 'st', { value: st, configurable: true }); f(run, it); }; return play(st, [6], T, x); };
    const a = go(true), b = go(false); ok(a.run.combo > b.run.combo && a.res.xp.total > b.res.xp.total); eq(a.run.answers[6].ok, false);
    ok(!G.canSave(a.run, { ok: false, type: 'gap' }), 'once a round');
  });
  item('p6', () => { const st = player(['p6']); end(st, fake(st, ten), { mastered: [], seals: ['x'] }); eq(G.luck(st, T), 1.7); ok(G.look(st, data, T, () => {}).half); G.daily(st, data, T + 1); eq(G.luck(st, T + 1), 1); });
  item('p7', () => { const st = done(['p7']).st, l = st.gear.day.letters; eq(l.length, 3); const k = c => Sea.things.find(k => k.name[0].toLowerCase() === c); eq(G.weigher(st)(k(l[0])), 8); eq([...l].map(c => G.tapped(st, k(c), T).knot || 0), [0, 0, 20]); ok(!G.tapped(st, k(l[0]), T).knot); });
  item('p8', () => { const st = done(['p8']).st; ok(st.gear.day.best > 9); eq([G.skim(st, T), G.skim(st, T)], [Math.min(40, st.gear.day.best), 0]); });
  item('p9', () => { const st = player(['p9']); ok(!G.wish(st, 'epic1000', false, T) && G.wish(st, 'rare', false, T, seeded(3)) && !G.wish(st, 'rare', false, T)); const s = G.kit(st, 'p9'), k = Sea.things.find(k => k.id === s.id); eq(G.weigher(st)(k), 3); end(st, fake(st, ten), { mastered: ten.slice(0, 2).map(w => w.w), seals: [] }); eq(G.weigher(st)(k), 9); s.n = 50; eq(G.weigher(st)(k), 30); ok(G.tapped(st, k, T).wish && !G.wish(st, 'rare', false, T)); });
  item('p10', () => { const st = player(['p10']); st.days[T - 3] = { sessions: 1, answers: 10, correct: 9, xp: 1 }; play(st); const a = Gs.diary(st, data, T); eq(a.length, 2); ok(a.every(e => e.l.length && !/[{}]|undefined/.test(e.l.join(' ')))); eq(Gs.diary(st, data, T), a); st.gear.on = {}; G.daily(st, data, T + 1); play(st, [], T + 1); eq(Gs.diary(st, data, T + 1)[0].l, ['Left at home.']); });
  item('p11', () => { const st = player(['p11']), seen = new Set(); for (let d = 0; d < 12; d++) { G.daily(st, data, T + d); end2(st, T + d); const p = st.gear.day.page; end2(st, T + d); eq(st.gear.day.page, p); seen.add(p); } eq(seen.size, 12); st.gear.day.page = 0; eq(G.look(st, data, T, () => {}).land, 0.15); });
  item('p12', () => { const t = (bet, wrong) => { const s = player(['p12']); return xp(play(s, wrong, T, { run: { bet } }), 'p12'); }; eq([t(0, []), t(1, [2]), t(2, [2]), t(3, []), t(0, [2]), t(undefined, [])], [60, 30, 18, 14, 0, 0]); const st = player(['p12']); ok(start(st).canBet); play(st); ok(!start(st).canBet); });
  item('p13', () => { const st = player(['p13']); Sea.things.slice(0, 4).forEach(k => { st.sea[k.id] = { n: 1, d: T }; }); for (let d = 0; d < 20; d++) { G.daily(st, data, T + d); end2(st, T + d); end2(st, T + d); } const p = G.kit(st, 'p13').pets; eq([p.length, new Set(p).size], [2, 2]); });
  item('p14', () => { const st = done(['p14'], ['p14'], [4]).st, w = G.shellWords(st, data); eq([w.length, w[0]], [5, st.gear.day.miss[0]]); eq([G.shellDone(st, T), G.shellDone(st, T)], [10, 0]); });
  test('sets: each adds what it says, a copied piece is no part of one, and the stitch waits for the whole set', () => {
    for (const k in SETS) { const ids = SETS[k].slice(1), st = player(ids); ok(G.setOn(st, k), k); ok(!G.stitched(st).length); delete st.gear.on[ITEMS[ids[0]].g]; eq(G.stitched(st).sort(), ids.slice(1).sort()); delete st.gear.own[ids[0]]; eq(G.stitched(st), []); }
    const w = player([], SETS.mail.slice(1)); G.wear(w, data, SETS.mail[1], T); ok(G.wear(w, data, SETS.mail[2], T)); eq(w.gear.sets.mail, T);
    const c = player(SETS.card.slice(1)); eq(xp(end(c, fake(c, data.words.filter((x, i) => i % 10 === 0).slice(0, 12), { bet: 3 })), 'h1') >= 5, true);
    const m = player(SETS.mail.slice(1)); play(m); G.kit(m, 'p1').at = [{ w: m.gear.day.right[0], d: T }]; G.boatHome(m, T, m.gear.day.right[0], true); eq(G.mailCount(m), 4);
    const cs = player(SETS.case.slice(1)); eq(G.wantedNow(cs, data, T).ids.length, 5); const tp = player(SETS.top.slice(1)); Sea.things.slice(0, 9).forEach(k => { tp.sea[k.id] = { n: 1, d: T }; }); play(tp); eq([tp.gear.day.par.length, G.look(tp, data, T, () => {}).guest(seeded(2)).spotted], [3, true]);
    const pr = player(SETS.print.slice(1)); end(pr, fake(pr, data.words)); eq(G.kit(pr, 'p3').n, 2); const pl = player(SETS.play.slice(1)); Object.assign(pl.gear.day, { best: 11, skim: 11 }); eq(Math.max(...Sea.things.map(G.weigher(pl))), 13);
    const lp = player(SETS.lap.slice(1)); G.kit(lp, 't3').wk = weekStart(T); ok(G.lap(lp, T)); const te = player(SETS.tea.slice(1)); ok(G.setOn(te, 'tea'));
  });
};
