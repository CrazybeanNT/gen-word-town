// What plays on a tap: each thing has its own few effects, one is picked at random and never the same twice in a row.
const was = {};
export function vary(key, n, rnd = Math.random) { // 0..n-1
  const w = was[key], i = w === undefined ? Math.floor(rnd() * n) : (w + 1 + Math.floor(rnd() * (n - 1))) % n;
  return was[key] = i;
}
// how a whole building can move (the b-* rules in app.css); every other name is a flight of BITS over it
export const WHOLE = ['hop', 'wobble', 'squash', 'peek', 'spring'];
export const SAD = ['creak', 'dust', 'sag'];
// drawn at 0 0: [path, fill, size at the end], then how each bit goes: [x, y from the building's top middle, dx, dy, delay in ms]
const o = r => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, P = '#FFF9E8', Y = '#FFC72C', R = '#C2361B', B = '#2A3FDB', G = '#3D9A50', W = '#5DB8EA', M = '#4A4770';
const SPARK = 'M0-6L1.6-1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6-1.6z', STAR = 'M0-7L2-2.4L7-2.2L3 1L4.4 6L0 3.2L-4.4 6L-3 1L-7-2.2L-2-2.4z', BIRD = 'M-8-3Q-3-6 0 0Q3-6 8-3Q3-3 0 3Q-3-3-8-3z', HEART = 'M0 6Q-9-1-5-5Q-2-7 0-3Q2-7 5-5Q9-1 0 6z', NOTE = 'M-1 5a3 2.4 0 1 0-6 0a3 2.4 0 1 0 6 0zM-2 5V-7L5-9V-5L-1-3.4V5z', LEAF = 'M-5 0Q0-6 6 0Q0 5-5 0z', DROP = 'M0-6Q5 1 0 4Q-5 1 0-6z';
const up = (dy, xs) => xs.map((x, i) => [x, 4 - (i % 2) * 6, x * 0.5, dy - (i % 2) * 8, i * 90]), burst = (r, n, y = 0) => Array.from({ length: n }, (_, i) => { const a = -Math.PI * (0.08 + 0.84 * i / (n - 1)); return [0, y, Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r), 0]; });
export const BITS = {
  smoke: [[[o(5), P, 1.9]], up(-30, [-3, 4, 0])], steam: [[[o(3.5), P, 1.7]], up(-24, [-14, 10, -4, 16])],
  sparkle: [[[SPARK, P, 1.4], [SPARK, Y, 1.4]], up(-8, [-20, 16, -6, 22, 4])], sparks: [[[o(2), Y, 0.6], [o(1.6), R, 0.6]], burst(34, 7, 10)],
  stars: [[[STAR, Y, 1.1]], burst(38, 5, 6)], birds: [[[BIRD, P, 0.7], [BIRD, M, 0.7]], [[-10, 4, -44, -46, 0], [0, 0, 26, -54, 80], [10, 5, 52, -34, 150]]],
  crowsUp: [[[BIRD, '#17153B', 0.7]], [[-8, 4, -50, -36, 0], [4, 2, 14, -56, 90], [12, 6, 48, -42, 40]]],
  leaves: [[[LEAF, G, 1], [LEAF, Y, 1]], [[-16, 2, -34, 36, 0], [-2, -4, 16, 44, 120], [12, 0, 40, 30, 60], [20, 6, 24, 48, 200]]],
  petals: [[[LEAF, '#F59AB5', 1], [LEAF, P, 1]], [[-14, 0, -30, 40, 60], [2, -5, -8, 48, 0], [10, 2, 30, 36, 140], [18, 5, 40, 22, 200]]],
  splash: [[[DROP, W, 0.8]], burst(30, 7, 26)], bubbles: [[[o(3), W, 1.5], [o(2.2), P, 1.5]], up(-34, [-14, 8, -4, 16, 0])],
  notes: [[[NOTE, B, 1.1], [NOTE, R, 1.1]], up(-32, [-14, 12, 0])], hearts: [[[HEART, R, 1.2]], up(-32, [-12, 10, 0])],
  coins: [[[o(3.6), Y, 1]], burst(32, 6, 8)], confetti: [[['M-3-2H3V2H-3z', R, 1], ['M-3-2H3V2H-3z', B, 1], ['M-3-2H3V2H-3z', Y, 1]], burst(40, 8, 8)],
  wind: [[['M-10 0Q-4-5 2 0T12-1', '', 1]], [[-34, 14, 60, -4, 0], [-28, 28, 64, 2, 110], [-38, 40, 56, -2, 60]]], snow: [[[o(2.2), P, 1]], [[-20, -8, -6, 46, 0], [-6, -12, 6, 50, 120], [8, -8, -4, 48, 60], [20, -10, 5, 46, 180]]],
  zap: [[['M2-8L-4 1H0L-2 8L5-2H1z', Y, 1.3]], burst(28, 4, 4)], pages: [[['M-5-4L0-2L5-4V4L0 6L-5 4z', P, 1]], [[-10, 4, -36, -30, 0], [0, 0, 6, -44, 90], [10, 4, 40, -28, 160]]],
  dust: [[[o(4), '#CBB994', 1.5]], [[-18, 8, -26, 40, 0], [0, 4, -4, 48, 120], [16, 10, 24, 38, 60], [6, 12, 10, 46, 240]]]
};
// each building's own set, by what it is; the part that moves in its drawing, where it has one, comes on top (see mv() in art/village.js)
const SETS = {};
`vert wind birds wobble|ballein sparks peek wind|grex hearts birds hop|jac wobble stars spring|pend birds leaves wobble
capere splash birds spring|ten splash squash bubbles|manus wind notes spring|emere splash birds hop|levgrav coins wobble squash
loqui notes zap peek|voc notes birds spring|dic pages confetti hop|rog sparkle stars wobble|phone notes birds squash
flu splash leaves hop|plen bubbles splash wobble|cad splash sparkle birds|lav bubbles steam hop|curr splash wind wobble
fac sparks smoke squash|torq wind sparkle wobble|pung sparks zap spring|acer sparks stars squash|morph smoke sparkle peek
vid sparkle birds peek|spec birds stars spring|lux stars wind squash|phanein sparks smoke wobble|krypt coins bubbles peek
ambul leaves birds hop|errvag smoke wind squash|sequi steam sparks spring|ped sparkle leaves hop|oeadverb wind birds wobble
logos pages stars wobble|graph pages smoke spring|onym sparkle confetti hop|schools pages leaves squash|chron notes birds wobble
mors bubbles crowsUp squash|noc sparkle leaves spring|benemale coins splash hop|eudys confetti sparkle wobble|dutch splash petals peek
theatre confetti notes hop|rhetoric notes pages spring|frwit confetti stars wobble|path hearts petals squash|frmood splash leaves peek
polis confetti birds hop|demos pages stars squash|jus sparkle pages wobble|anthrop birds stars spring|poly notes smoke hop
theos sparkle birds squash|sacer notes sparkle hop|fid leaves stars wobble|bible birds notes spring|pan sparkle petals squash
pugn sparks wind hop|frwar smoke sparks squash|frang birds leaves wobble|caed leaves birds spring|tome sparkle wind peek
sci bubbles steam spring|gnosis sparkle leaves peek|anim confetti wind hop|verus sparkle stars wobble|demind notes snow spring
nasc birds hearts hop|plac petals bubbles squash|phil hearts sparkle spring|frlove hearts splash wobble|frfood hearts steam squash
cracy sparkle confetti squash|archy wind stars hop|caput birds sparkle peek|people petals birds hop|frpolitics confetti pages spring
arabic stars sparkle wobble|southasia petals sparkle spring|farflung wind coins squash|italspan notes petals hop|places birds wind wobble
frmanner sparkle confetti hop|frpeople steam notes spring|frart petals sparkle wobble|frplace stars birds squash|yiddish steam hearts hop
oeland leaves smoke squash|oehall smoke notes hop|oeverb stars wind wobble|oecharacter leaves sparkle peek|norse splash wind spring
bestiary leaves hearts peek|mytha stars sparkle wobble|mythb sparks smoke spring|fiction pages sparkle hop|deculture confetti stars squash
duc splash birds squash|mitt birds wind spring|ferre snow birds wobble|trah splash wind hop|pell steam splash peek
stare birds wind squash|sed sparkle stars peek|pon leaves birds wobble|claud sparkle coins spring|jung leaves splash hop
sent confetti notes hop|cred sparkle stars wobble|put stars pages squash|memor hearts splash spring|mon wind birds peek
scrib pages splash hop|leg pages sparkle squash|clam zap stars spring|orare notes birds wobble|littera pages hearts peek
corp sparkle confetti wobble|cor notes hearts squash|carn smoke steam hop|sangu crowsUp stars peek|ocul sparkle zap spring
terra smoke sparks squash|aqua splash bubbles wobble|ignis sparks smoke spring|aster stars smoke hop|mare splash birds squash
temp sparkle stars wobble|ann leaves birds hop|novsen leaves sparkle squash|dies sparkle birds spring|prim confetti stars hop
unus sparkle hearts hop|duo wind birds spring|magn leaves sparkle wobble|min confetti birds squash|par notes leaves hop
reg sparkle stars squash|lex pages zap wobble|dom birds sparkle spring|pot zap smoke hop|civ confetti birds peek
fort smoke birds squash|val coins sparkle spring|dur sparkle sparks wobble|vinc confetti petals hop|stru splash leaves peek
aud notes bubbles wobble|tang hearts sparkle hop|son notes sparkle squash|cand sparks sparkle spring|ard steam sparks wobble
am petals hearts hop|tim crowsUp stars peek|dol splash bubbles squash|rid confetti stars spring|pax leaves notes wobble
viv leaves bubbles spring|bio petals sparkle hop|san bubbles steam wobble|spir wind notes squash|genus hearts birds peek
labor leaves petals peek|tex sparkle petals wobble|fing splash birds squash|tend confetti notes hop|lig leaves notes spring
don confetti hearts hop|merc coins leaves wobble|deb coins hearts squash|solv coins wind spring|mut leaves sparkle peek
thesis pages stars wobble|agog notes pages hop|pher confetti notes spring|trop petals birds squash|stasis splash birds peek
psyche petals sparkle spring|mania confetti stars wobble|hypnos stars notes squash|physis leaves birds hop|kosmos stars sparkle peek
nomos notes sparkle spring|ergon leaves wind squash|hodos confetti birds hop|autos zap steam wobble|homos petals hearts peek
nautical splash birds wobble|building leaves sparkle squash|bookmaking pages smoke spring|music notes stars hop|games confetti hearts peek
japanese petals birds squash|hebrew pages sparkle wobble|celtic steam leaves spring|latinphrase leaves petals hop|lawfrench pages stars peek`.split(/[|\n]/).forEach(l => { const [id, ...fx] = l.split(' '); SETS[id] = fx; });
SETS.epic = ['sparkle', 'stars', 'birds', 'hop'];
export { SETS };
const met = {}, last = {}; // this visit: which buildings have been tapped, and what each played
// own: its drawing has a part that moves. That plays first, then about every other time
export function pick(id, gid, own, worn, rnd = Math.random) {
  const set = (worn ? SAD : SETS[gid] || SETS.epic).filter(f => f !== last[id]);
  const f = own && !worn && last[id] !== 'own' && (!met[id] || rnd() < 0.8) ? 'own' : set[Math.floor(rnd() * set.length)];
  if (!worn) met[id] = 1;
  return last[id] = f;
}
const bit = (d, fill, s, [x, y, dx, dy, ms], X0, Y0) => `<g transform="translate(${X0 + x} ${Y0 + y})"><path class="bit" style="--x:${dx}px;--y:${dy}px;--s:${s};--t:${ms}ms" d="${d}" fill="${fill || 'none'}" stroke-width="${fill ? 1.6 : 2.6}"/></g>`;
export const bits = (name, x, y) => { const [shapes, ways] = BITS[name]; return ways.map((w, i) => bit(...shapes[i % shapes.length], w, x, y)).join(''); };
