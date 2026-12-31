// The villagers: one comes to live by each building that is full and sound. FOLK[group] = [skin, hair, hat, hat colour, top, item, job]; a group with no row gets a plain look from its name.
// Drawn facing right, feet at 0, 0. Like the sheep they are CSS only and keep to --clock.
var FOLK = {
  vert: [0, 3, 'floppy', PAPER, BLUE, 'sack', 'lift', 1], ballein: [1, 0, 'helm', '#B9C4CC', RED, 'spear', 'lift'], grex: [2, 0, 'straw', YELLOW, TREE, 'crook', 'wave'],
  jac: [3, 0, 'band', RED, DIRT, 'stone', 'lift'], pend: [0, 2, 'wool', BLUE, YELLOW, 'rope', 'haul'], capere: [2, 0, 'flat', MUTED, '#E8743B', 'hook', 'wave'],
  ten: [1, 0, 'beard', '', MUTED, 'hammer', 'hit', 2], manus: [3, 0, 'sailor', PAPER, PAPER, 'bar', 'haul', 3], emere: [0, 1, 'scarf', RED, TEAL, 'fish', 'wave', 1], levgrav: [1, 3, 'bowler', INK, YELLOW, 'scales', 'lift'],
  loqui: [3, 0, 'cap', BLUE, YELLOW, 'horn', 'wave'], voc: [2, 0, 'floppy', RED, TREE, 'horn', 'wave'], dic: [1, 3, 'top', INK, RED, 'scroll', 'lift'], rog: [0, 1, 'none', '', TEAL, 'book', 'lift'], phone: [0, 3, 'cap', RED, BLUE, 'bell', 'wave'],
  flu: [3, 3, 'floppy', PAPER, DIRT, 'sack', 'lift', 1], plen: [2, 0, 'straw', DIRT, TEAL, 'pail', 'lift'], cad: [1, 2, 'wool', TEAL, BLUE, 'pail', 'lift'], lav: [0, 1, 'scarf', BLUE, PAPER, 'basket', 'wave', 1], curr: [0, 3, 'straw', YELLOW, RED, 'oar', 'haul', 3],
  fac: [3, 0, 'beard', '', RED, 'tongs', 'hit', 2], torq: [2, 0, 'flat', '#8A4A24', TREE, 'rope', 'haul'], pung: [1, 2, 'band', YELLOW, MUTED, 'hammer', 'hit', 2], acer: [0, 0, 'wool', RED, DIRT, 'axe', 'hit', 2], morph: [0, 3, 'helm', '#B9C4CC', '#E8743B', 'ladle', 'lift', 2],
  vid: [3, 0, 'sailor', PAPER, BLUE, 'glass', 'lift'], spec: [2, 3, 'helm', '#B9C4CC', TREE, 'glass', 'lift'], lux: [1, 2, 'cap', YELLOW, PAPER, 'lamp', 'lift', 3], phanein: [0, 0, 'hood', RED, '#E8743B', 'torch', 'wave'], krypt: [0, 2, 'band', BLUE, MUTED, 'sack', 'lift', 3],
  ambul: [3, 3, 'wool', '#E8743B', TREE, 'staff', 'lift'], errvag: [2, 3, 'hood', DIRT, TEAL, 'staff', 'lift'], sequi: [1, 1, 'cap', MUTED, BLUE, 'flag', 'wave'], ped: [0, 0, 'flat', TREE, '#8A4A24', 'boot', 'lift', 2], oeadverb: [0, 2, 'straw', YELLOW, '#E8743B', 'scroll', 'lift'],
  logos: [3, 0, 'bun', '', YELLOW, 'box', 'lift'], graph: [2, 3, 'band', PAPER, MUTED, 'book', 'lift', 2], onym: [1, 1, 'bowler', BLUE, PAPER, 'tag', 'lift'], schools: [0, 3, 'none', '', TREE, 'book', 'lift'], chron: [0, 2, 'top', MUTED, DIRT, 'clock', 'lift'],
  mors: [3, 0, 'hood', MUTED, DIRT, 'lamp', 'lift'], noc: [2, 0, 'wool', RED, PAPER, 'basket', 'wave'], benemale: [1, 1, 'scarf', YELLOW, TEAL, 'pail', 'lift'], eudys: [0, 3, 'bowler', RED, BLUE, 'mask', 'lift'], dutch: [0, 1, 'cap', BLUE, '#E8743B', 'flower', 'wave'],
  theatre: [3, 0, 'laurel', TREE, PAPER, 'mask', 'lift'], rhetoric: [2, 0, 'top', BLUE, YELLOW, 'horn', 'wave'], frwit: [1, 0, 'point', RED, TEAL, 'puppet', 'wave'], path: [0, 3, 'scarf', RED, PAPER, 'heart', 'lift'], frmood: [0, 1, 'hood', BLUE, MUTED, 'brolly', 'lift'],
  polis: [3, 3, 'top', INK, BLUE, 'key', 'lift'], demos: [2, 3, 'bun', '', RED, 'scroll', 'lift'], jus: [1, 0, 'floppy', PAPER, INK, 'scales', 'lift'], anthrop: [0, 2, 'none', '', DIRT, 'hammer', 'hit'], poly: [0, 1, 'flat', MUTED, TREE, 'basket', 'wave'],
  theos: [3, 3, 'laurel', YELLOW, PAPER, 'lamp', 'lift'], sacer: [2, 0, 'hood', '#8A4A24', DIRT, 'candle', 'lift'], fid: [1, 0, 'beard', '', BLUE, 'stone', 'lift'], bible: [0, 2, 'hood', MUTED, DIRT, 'book', 'lift'], pan: [0, 0, 'laurel', TREE, TEAL, 'flower', 'wave'],
  pugn: [3, 3, 'helm', '#B9C4CC', BLUE, 'shield', 'lift'], frwar: [2, 0, 'floppy', BLUE, RED, 'flag', 'wave'], frang: [1, 3, 'band', '#E8743B', DIRT, 'stone', 'lift'], caed: [0, 2, 'flat', RED, TREE, 'axe', 'hit'], tome: [0, 0, 'point', TEAL, YELLOW, 'axe', 'hit'],
  sci: [3, 0, 'bun', '', PAPER, 'flask', 'lift'], gnosis: [2, 3, 'hood', TREE, DIRT, 'book', 'lift'], anim: [1, 3, 'cap', '#8A4A24', RED, 'balloon', 'wave'], verus: [0, 1, 'top', TEAL, MUTED, 'mirror', 'lift'], demind: [0, 0, 'straw', TREE, RED, 'clock', 'lift'],
  nasc: [3, 0, 'cap', PAPER, TEAL, 'basket', 'lift'], plac: [2, 0, 'scarf', TEAL, YELLOW, 'mug', 'lift'], phil: [1, 3, 'straw', DIRT, PAPER, 'bird', 'lift'], frlove: [0, 1, 'sailor', PAPER, RED, 'oar', 'haul', 3], frfood: [0, 3, 'floppy', PAPER, PAPER, 'cake', 'lift', 1],
  cracy: [3, 3, 'crown', YELLOW, RED, 'staff', 'lift'], archy: [2, 0, 'band', YELLOW, '#E8743B', 'stone', 'lift'], caput: [1, 2, 'bun', '', TREE, 'brush', 'lift'], people: [0, 1, 'cap', DIRT, TEAL, 'brush', 'lift'], frpolitics: [0, 3, 'top', INK, MUTED, 'flag', 'wave'],
  arabic: [3, 0, 'hood', BLUE, YELLOW, 'glass', 'lift'], southasia: [2, 0, 'scarf', '#E8743B', TEAL, 'lamp', 'lift'], farflung: [1, 2, 'hood', YELLOW, DIRT, 'sack', 'lift'], italspan: [0, 0, 'bun', '', PAPER, 'bell', 'wave'], places: [0, 3, 'cap', TREE, '#E8743B', 'globe', 'lift'],
  frmanner: [3, 0, 'top', INK, TEAL, 'brolly', 'lift'], frpeople: [2, 3, 'flat', INK, PAPER, 'mug', 'lift', 1], frart: [1, 2, 'flat', RED, BLUE, 'brush', 'lift'], frplace: [0, 0, 'cap', '#B9C4CC', DIRT, 'hammer', 'hit'], yiddish: [0, 2, 'floppy', PAPER, TREE, 'bread', 'lift', 1],
  oeland: [3, 3, 'wool', TREE, DIRT, 'spade', 'haul'], oehall: [2, 3, 'beard', '', RED, 'mug', 'lift'], oeverb: [1, 1, 'hood', PAPER, MUTED, 'stone', 'lift'], oecharacter: [0, 0, 'straw', '#8A4A24', '#E8743B', 'pitchfork', 'haul'], norse: [0, 2, 'helm', '#B9C4CC', TEAL, 'oar', 'haul'],
  bestiary: [3, 0, 'straw', TREE, YELLOW, 'pail', 'lift'], mytha: [2, 3, 'point', BLUE, MUTED, 'globe', 'lift'], mythb: [1, 1, 'laurel', YELLOW, '#E8743B', 'torch', 'wave'], fiction: [0, 3, 'point', TREE, RED, 'book', 'lift'], deculture: [0, 2, 'crown', YELLOW, TEAL, 'flower', 'wave'],
  duc: [3, 0, 'cap', YELLOW, BLUE, 'pail', 'lift'], mitt: [2, 0, 'cap', BLUE, RED, 'flag', 'wave'], ferre: [1, 1, 'wool', YELLOW, MUTED, 'key', 'lift'], trah: [0, 3, 'helm', '#B9C4CC', DIRT, 'rope', 'haul'], pell: [0, 1, 'sailor', PAPER, PAPER, 'coal', 'haul', 3]
};
var HELD = {}, folkFigure, folkInk, folkPic, folkGround, folkOut = (function () {
  var CAP = 20, V = 13; // how many are out at once on one side of the bridge; px a second
  var SKIN = ['#FFD9B8', '#E8B088', '#B87848', '#7E4E30'], HAIR = ['#3A2F33', '#8A4A24', '#D9702B', '#CFCAC2'];
  function f(col, d, w) { return '<path d="' + d + '" fill="' + col + '" stroke-width="' + (w || 1.3) + '"/>'; }
  function rod(d, col, w) { return '<path d="' + d + '" stroke-width="' + (w + 1.8) + '"/><path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '"/>'; }
  var HATS = {
    floppy: function (c) { return f(c, 'M-3.6 -16q-2.6 -5.4 2.4 -5.6q5.6 -.6 5.6 5.2z'); }, helm: function (c) { return f(c, 'M-3.9 -15.2q0 -5.4 4.3 -5.4q4.4 0 4.4 5.4zM.4 -20.6v-1.8'); },
    straw: function (c) { return f(c, 'M-2.6 -17q.4 -4 3 -4q2.8 0 3.2 4z') + f(c, 'M-6.6 -16.4a7 1.9 0 1 0 14 0a7 1.9 0 1 0 -14 0z'); }, band: function (c) { return f(c, 'M-3.4 -15.6q.4 -2.6 3.8 -2.8q3.6 0 4 2.6zM-3.4 -15.8l-3 .2l1.2 2.4z'); },
    wool: function (c) { return f(c, 'M-3.6 -15.8q0 -5 4 -5q4.2 0 4.2 5z') + f(PAPER, 'M-1.1 -21.2a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0z', 1); }, flat: function (c) { return f(c, 'M-4 -16q-.4 -3.6 4 -3.8q3.6 0 4.2 2.6l3 1.2z'); },
    beard: function (c, hair) { return f(hair, 'M-3 -13.6q.2 4.8 3.8 5q3.4 -.4 3.2 -4.4q-3.6 1.6 -7 -.6z', 1); }, sailor: function (c) { return f(c, 'M-3 -18h6.8l.6 -2.4h-8z') + f(BLUE, 'M-3.4 -16.2h7.6v-2h-7.6z', 1); },
    scarf: function (c) { return f(c, 'M-3.6 -11.6q-1.2 -7.4 4 -7.4q3.4 0 3.8 2.8q-3.6 -.4 -5 1.8q-.8 1.8 -2.8 2.8zM-3.4 -12l-2.2 2.4'); }, bowler: function (c) { return f(c, 'M-2.8 -16.6q0 -4.4 3.2 -4.4q3.4 0 3.4 4.4zM-4.8 -16.6h10.4'); }, none: function () { return ''; },
    cap: function (c) { return f(c, 'M-3.8 -15.6q.2 -4.8 4.2 -4.8q3.6 0 3.8 4zM.8 -15.4h7'); }, hood: function (c) { return f(c, 'M-4.4 -11.4q-1.6 -9.6 5 -9.6q3.6 .2 4 4q-4.4 -1 -5.6 1.8q-.6 2 .2 4z'); },
    top: function (c) { return f(c, 'M-2.8 -16.6v-6.4h6.6v6.4zM-5 -16.6h11'); }, point: function (c) { return f(c, 'M-3.8 -15.8Q-1 -19 -2.4 -25Q3.4 -22 4.6 -15.8z'); },
    crown: function (c) { return f(c, 'M-3.4 -16v-5l2.2 2.4l1.6 -3l1.6 3l2.2 -2.4v5z'); }, bun: function (c, hair) { return f(hair, 'M-4.6 -18.6a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0z', 1.1); },
    laurel: function (c) { return '<path d="M-3.4 -15.4q3.6 -1.8 7.4 -.4" stroke-width="3.2"/><path d="M-3.4 -15.4q3.6 -1.8 7.4 -.4" stroke="' + c + '" stroke-width="1.6" stroke-dasharray="1.6 .9"/>'; }
  };
  // what a hand holds, the hand at 0, 0
  folkInk = [f, rod];
  var ITEMS = Object.assign(HELD, {
    sack: function () { return f(PAPER, 'M-2.6 3.6q-1.6 -6 1 -7.4l-.8 -2.2h4.4l-.8 2.2q3 1.4 1.4 7.4z'); }, spear: function () { return rod('M0 7V-11', DIRT, 1) + f('#CFCAC2', 'M-1.8 -10.4L0 -15l1.8 4.6z', 1); },
    crook: function () { return rod('M0 7V-9q0 -3.6 2.4 -3.4q2.2 .4 1.4 3', DIRT, 1.1); }, stone: function () { return f('#B9B4AE', 'M-2.6 1.6l-.6 -3.6l2.8 -2.4l3.8 1l.8 3.4l-2.8 2.4z'); },
    rope: function () { return f(DIRT, 'M-2.4 1a3.6 4.2 0 1 0 7.2 0a3.6 4.2 0 1 0 -7.2 0zM-.4 1a1.6 2.1 0 1 0 3.2 0a1.6 2.1 0 1 0 -3.2 0z', 1.1); }, hook: function () { return '<path d="M0 0v4.6q0 2.6 2.2 2.4q1.8 -.4 1.4 -2.2" stroke-width="1.6"/>'; },
    hammer: function () { return rod('M0 1.6V-6', DIRT, 1.1) + f('#B9C4CC', 'M-2.4 -5.4h5.6v-3.2h-5.6z', 1.1); }, bar: function () { return rod('M-5 4.4L6 -4.4', DIRT, 1.3); },
    fish: function () { return f('#8FC6D8', 'M0 -1q-2.6 -3 0 -7.4q3 3.6 1 7.4l1.6 2.2h-4z', 1.1); }, scales: function () { return '<path d="M0 0V-6M-4.4 -5.4L4.4 -6.2" stroke-width="1.3"/>' + f(YELLOW, 'M-6.6 -2.4h4.4q-.4 2 -2.2 2t-2.2 -2zM2.2 -3.2h4.4q-.4 2 -2.2 2t-2.2 -2z', 1) + '<path d="M-4.4 -5.4v3M4.4 -6.2v3" stroke-width=".8"/>'; },
    basket: function () { return f(DIRT, 'M-2.8 .6h5.8l-.8 4h-4.2zM-2 .6q2.1 -4 4.2 0', 1.1); }, none: function () { return ''; },
    horn: function () { return f(YELLOW, 'M-1.4 -1l6.6 -4.2v8l-6.6 -2.4z'); }, scroll: function () { return f(PAPER, 'M-2.4 3.4v-7.6h5v7.6z') + '<path d="M-3.2 -4.4h6.6M-3.2 3.6h6.6" stroke-width="2"/>'; },
    book: function () { return f(RED, 'M-3 2.6v-6.6h6.4v6.6z') + '<path d="M-1.2 -4v6.4" stroke-width="1"/>'; }, bell: function () { return f(YELLOW, 'M-2.8 3q1.4 -1.4 1.2 -4q.2 -2 1.6 -2t1.6 2q-.2 2.6 1.2 4z') + '<path d="M0 3.4v1" stroke-width="1.8"/>'; },
    pail: function () { return f('#B9C4CC', 'M-3 2.4h6.2l-.9 5h-4.4z') + '<path d="M-2.8 2.4Q0 -2.6 3 2.4" stroke-width="1"/>'; }, oar: function () { return rod('M-3.4 7L3 -7', DIRT, 1.1) + f(RED, 'M1.6 -5.6l1.6 -6l3 1.2l-2.4 5.8z', 1.1); },
    tongs: function () { return '<path d="M-1 3L3.4 -6M1.4 3L-.4 -6" stroke-width="1.4"/>' + f('#E8743B', 'M-1.4 -5.6h5.4v-3h-5.4z', 1.1); }, axe: function () { return rod('M0 4V-7', DIRT, 1.1) + f('#B9C4CC', 'M.2 -8h2q2.4 0 3 -1.2v6q-.8 -1.4 -3 -1.4h-2z', 1.1); },
    ladle: function () { return rod('M0 -4V4', '#B9C4CC', 1) + f('#E8743B', 'M-2.8 4h5.6q0 3.4 -2.8 3.4t-2.8 -3.4z', 1.1); }, glass: function () { return f(YELLOW, 'M-2 -.4l5.6 -3.6l1.6 2.6l-5.8 3.4z', 1.1) + f('#B9C4CC', 'M3 -4.6l2.6 -1.6l2.2 3.4l-2.6 1.6z', 1.1); },
    lamp: function () { return f(YELLOW, 'M-2.2 1.6h4.4v4.8h-4.4z', 1.2) + '<path d="M-2.8 1.4h5.6M-2.8 6.6h5.6M-1.6 1Q0 -2 1.6 1" stroke-width="1.2"/>'; }, torch: function () { return rod('M0 4V-4', DIRT, 1.3) + f('#E8743B', 'M-2.4 -5q-.6 -3 2 -6.4q3.6 3 2.6 6.4z', 1.1); },
    staff: function () { return rod('M0 7V-10', DIRT, 1.1) + f(YELLOW, 'M-1.8 -11a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z', 1); }, flag: function () { return rod('M0 4V-9', DIRT, .9) + f(RED, 'M.6 -9.4h6l-1.6 2.4l1.6 2.4h-6z', 1.1); },
    boot: function () { return f('#8A4A24', 'M-2 -4h3.4v4q3 .2 3 2.8h-6.4z', 1.2); }, box: function () { return f(DIRT, 'M-3 2.6v-6h6.4v6z') + '<path d="M-3 -.6h6.4" stroke-width="1"/>'; },
    tag: function () { return f(PAPER, 'M-3 2v-4.4h7v4.4z', 1.2) + '<path d="M-1.4 -.2h3.8" stroke="' + BLUE + '" stroke-width="1.2"/>'; }, clock: function () { return f(PAPER, 'M-3.4 -.6a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0z') + '<path d="M.3 -3v2.6h1.8" stroke-width="1"/>'; },
    flower: function () { return rod('M0 4V-3', TREE, .9) + f(RED, 'M-2.4 -5a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0z', 1.1) + f(YELLOW, 'M-.7 -5a.7 .7 0 1 0 1.4 0a.7 .7 0 1 0 -1.4 0z', .4); }, mask: function () { return f(PAPER, 'M-3 -4.4h6.6q.4 6.4 -3.3 7.4q-3.7 -1 -3.3 -7.4z', 1.2) + '<path d="M-1.2 -2.2v.6M1.8 -2.2v.6M-1.2 .4q1.5 1.2 3 0" stroke-width="1"/>'; },
    puppet: function () { return '<path d="M-2 -1L-2.4 3M2.6 -1L3 3M-3 -1.4h6.6" stroke-width=".9"/>' + f(RED, 'M-1.6 7.6l.6 -4h2.6l.6 4z', 1) + f('#E8B088', 'M-1.2 3a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0z', .9); }, heart: function () { return f(RED, 'M0 3.4q-4.4 -3 -3.4 -5.8q1.6 -2.2 3.4 .2q1.8 -2.4 3.4 -.2q1 2.8 -3.4 5.8z', 1.2); },
    brolly: function () { return rod('M0 3V-9', DIRT, .8) + f(BLUE, 'M-6 -8.6q1 -6 6 -6t6 6q-3 -1.6 -6 0q-3 -1.6 -6 0z', 1.2); }, key: function () { return '<path d="M0 1V7M0 6.8h2M0 4.6h1.6" stroke-width="1.5"/>' + '<path d="M-1.8 -.8a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z" fill="' + YELLOW + '" stroke-width="1.1"/>'; },
    candle: function () { return f(PAPER, 'M-1.2 1.6v-6h2.6v6z', 1.1) + f('#E8743B', 'M-.8 -5.4q-.4 -1.6 .9 -3.2q1.4 1.6 .8 3.2z', .9) + '<path d="M-2.8 1.8h5.8" stroke-width="1.6"/>'; }, shield: function () { return f(YELLOW, 'M-3 -5h7.4q.6 7 -3.7 9.4q-4.3 -2.4 -3.7 -9.4z') + '<path d="M.7 -5V4" stroke="' + RED + '" stroke-width="1.6"/>'; },
    flask: function () { return f(TREE, 'M-.8 -5.4v3l-2.4 5.2h6.8l-2.4 -5.2v-3z', 1.2) + '<path d="M-1.6 -5.6h3.6" stroke-width="1.3"/>'; }, balloon: function () { return '<path d="M0 0V-9" stroke-width=".8"/>' + f(RED, 'M-3.4 -13a3.4 4 0 1 0 6.8 0a3.4 4 0 1 0 -6.8 0z', 1.2); },
    mirror: function () { return rod('M0 3V-2', DIRT, 1) + f('#BFE3F2', 'M-2.8 -5.4a2.8 3.4 0 1 0 5.6 0a2.8 3.4 0 1 0 -5.6 0z', 1.2); }, mug: function () { return f(YELLOW, 'M-2.4 2.4v-5.6h4.8v5.6z', 1.2) + f(PAPER, 'M-2.8 -2.8q0 -2 2.8 -1.8q2.8 -.2 2.8 1.8z', 1) + '<path d="M2.6 -1.8h1.6v3h-1.6" stroke-width="1"/>'; },
    bird: function () { return f(PAPER, 'M-3.4 -1.4q2.8 .8 3.4 -2.4q1.6 -2 3 0l1.4 .8l-1.4 .4q0 3.8 -3.2 3.8q-2.4 0 -3.2 -2.6z', 1.1); }, cake: function () { return f(PAPER, 'M-3 -.6v-3h6.4v3z', 1.1) + f(RED, 'M-.8 -4.6a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z', .8) + '<path d="M-4 -.2h8.4" stroke-width="1.6"/>'; },
    taper: function () { return f(PAPER, 'M-1.5 1.6v-7.4h3v7.4z', 1.1) + '<path d="M0 -6v-1.4" stroke-width="1"/><path d="M-3 1.8h6" stroke-width="1.6"/>'; }, // a candle not lit yet
    brush: function () { return rod('M0 4V-4', DIRT, .9) + f(BLUE, 'M-1.4 -4.4h3q.2 -2.6 -1.4 -5q-1.8 2.4 -1.6 5z', 1); }, globe: function () { return f('#5DB8EA', 'M-3.2 -1a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0z', 1.2) + f(TREE, 'M-1.4 -2.8q1.8 -.8 2.6 .4q-.4 2.4 -2 2.2z', .5); },
    bread: function () { return f('#D9A066', 'M-3.6 1.6q-.6 -4.6 4 -4.6t4 4.6z', 1.2) + '<path d="M-1 -2l.6 1.6M1.4 -2l.4 1.6" stroke-width=".8"/>'; }, spade: function () { return rod('M0 -8V3', DIRT, 1.1) + f('#B9C4CC', 'M-2 3h4v3q-2 2.6 -4 0z', 1.1) + '<path d="M-1.6 -8h3.2" stroke-width="1.6"/>'; },
    pitchfork: function () { return rod('M0 7V-6', DIRT, 1) + '<path d="M-2.4 -11v3.4q0 1.6 2.4 1.6t2.4 -1.6v-3.4M0 -11v5" stroke-width="1.2"/>'; }, coal: function () { return rod('M-4 -4L2 3', DIRT, 1) + f('#B9C4CC', 'M.6 3.6l2.8 -2.4l3 3.2l-3.6 1.6z', 1.1) + f(INK, 'M2 1.6l2 -1.8l1.8 2.2z', .8); }
  });
  function lookOf(gid) {
    if (FOLK[gid]) return FOLK[gid];
    for (var n = 7, i = 0; i < gid.length; i++) n = (n * 31 + gid.charCodeAt(i)) % 9973;
    function one(list, k) { return list[Math.floor(hash(n, k) * list.length)]; }
    return [one([0, 1, 2, 3], 1), one([0, 1, 2, 3], 2), one(['none', 'wool', 'flat', 'straw', 'scarf'], 3), one([RED, BLUE, YELLOW, TREE], 4), one([RED, BLUE, YELLOW, TREE, TEAL, PAPER], 5), one(['basket', 'none'], 6), 'wave'];
  }
  function figure(L, walks) { // on the move, or at its job
    var skin = SKIN[L[0]], hair = HAIR[L[1]], sleeve = L[4], arm = 'M0 0L4.9 2.3', leg = ' d="M0 0v4.4" stroke-width="2.6"/>';
    var legs = walks ? '<g transform="translate(-1.6 -4.6)"><path class="fkleg"' + leg + '</g><g transform="translate(1.7 -4.6)"><path class="fkleg" style="animation-direction:alternate-reverse"' + leg + '</g>' : '<path d="M-1.6 -4.6v4.4M1.7 -4.6v4.4" stroke-width="2.6"/>';
    return legs + '<g' + (walks ? ' class="fkbob"' : '') + '>' + f(L[4], 'M-4.1 -4.2Q-4.8 -11 .2 -11.4Q5 -11 4.3 -4.2z') +
      (L[7] === 1 ? f(PAPER, 'M.4 -9.4h3.4l.5 5.2h-4.6z', 1) : L[7] === 2 ? f('#8A4A24', 'M.2 -9.6h3.6l.5 5.4h-4.8z', 1) : L[7] === 3 ? '<path d="M-3 -8.7h6M-3.2 -6.2h6.6" stroke="' + BLUE + '" stroke-width="1.2"/>' : '') +
      f(skin, 'M-3.4 -14.4a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0z') + (L[2] === 'beard' ? '' : f(hair, 'M-3 -12.2Q-5 -18.6 .6 -18.3Q3.6 -18.3 4 -15.8Q.6 -16.6 -.8 -14.6Q-1.2 -12.6 -3 -12.2z', 1)) + HATS[L[2]](L[3], hair) +
      '<path d="M1.4 -14v.5M3 -14v.5" stroke-width="1.2"/><g transform="translate(.6 -9.2)"><g class="' + (walks && L[6] !== 'bear' ? 'fkarm' : 'fk' + L[6]) + '"><path d="' + arm + '" stroke-width="4"/><path d="' + arm + '" stroke="' + sleeve + '" stroke-width="1.9"/>' +
      '<g transform="translate(5.4 2.5)">' + ITEMS[L[5]]() + f(skin, 'M-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0z', 1) + '</g></g></g></g>';
  }
  var CSS = '@keyframes fkleg{0%{transform:skewX(-26deg)}100%{transform:skewX(26deg)}}.fkleg{animation:fkleg .32s ease-in-out infinite alternate}@keyframes fkbob{0%,100%{transform:none}50%{transform:translateY(-.9px)}}.fkbob{animation:fkbob .32s ease-in-out infinite}' +
    '@keyframes fkarm{0%{transform:rotate(-7deg)}100%{transform:rotate(9deg)}}.fkarm{animation:fkarm .64s ease-in-out infinite alternate}@keyframes fkwave{0%{transform:rotate(12deg)}100%{transform:rotate(-38deg)}}.fkwave{animation:fkwave .7s ease-in-out infinite alternate}' +
    '@keyframes fkhit{0%,20%{transform:rotate(-70deg)}45%,60%{transform:rotate(42deg)}100%{transform:rotate(-70deg)}}.fkhit{animation:fkhit .9s ease-in infinite}@keyframes fklift{0%,15%{transform:none}50%,70%{transform:translateY(-5px)}100%{transform:none}}.fklift{animation:fklift 1.8s ease-in-out infinite}' +
    '@keyframes fkhaul{0%,100%{transform:translateX(1.6px)}50%{transform:translate(-3.4px,1px)}}.fkhaul{animation:fkhaul 1.2s ease-in-out infinite}';
  folkFigure = figure;
  folkPic = function (gid, walks) { return figure(lookOf(gid), walks); };

  function off(segs, x, y) { // how far outside the nearest of these lines' edges
    for (var b = 1e9, i = 0; i < segs.length; i++) { var s = segs[i]; if (Math.abs(x - s[0] - s[2] / 2) - Math.abs(s[2]) / 2 > 45 || Math.abs(y - s[1] - s[3] / 2) - Math.abs(s[3]) / 2 > 45) continue; var L = s[2] * s[2] + s[3] * s[3], t = L ? Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / L)) : 0; b = Math.min(b, Math.sqrt((x - s[0] - s[2] * t) * (x - s[0] - s[2] * t) + (y - s[1] - s[3] * t) * (y - s[1] - s[3] * t)) - s[4]); }
    return b;
  }
  function segsOf(p, half, into) { for (var k = 0; k < p.length - 1; k++) into.push([p[k][0], p[k][1], p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1], half]); }
  function readWalks(css) {
    return (css.match(/@keyframes fl\w+p\{.*?\}\}/g) || []).map(function (k) {
      var id = /fl\w+/.exec(k)[0], a = new RegExp('\\.' + id + '\\{animation:' + id + ' ([\\d.]+)s linear calc\\(var\\(--clock,0s\\) - ([\\d.]+)s').exec(css), F = [];
      if (!a) return null;
      k.replace(/([\d.]+)%\{transform:translate\((-?[\d.]+)px,(-?[\d.]+)px/g, function (m, t, x, y) { F.push([t / 100 * a[1], +x, +y]); });
      return { T: +a[1], late: +a[2], F: F, wide: 13 };
    }).filter(Boolean);
  }
  function at(F, t) { for (var k = F.length - 2; k > 0 && F[k][0] > t; k--); var a = F[k], b = F[k + 1], f = b[0] > a[0] ? Math.min(1, (t - a[0]) / (b[0] - a[0])) : 0; return a[3] === 0 && b[3] === 0 ? null : [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; } // null: indoors

  // the ground under it all, in map pixels, by area: its dry lines, its water, what is laid on it, and the ways its crates run
  folkGround = function (w) {
    var geo = {}, crates = [];
    Object.keys(w.mid).forEach(function (a) {
      var G = w.land(+a), c = w.mid[a], q = { c: c, dry: [], wet: [], props: [], yards: [], nb: w.sides(+a), plots: w.plots.filter(function (p) { return Math.abs(p.x - c[0]) < 260 && Math.abs(p.y - c[1]) < 160; }) }; geo[a] = q;
      if (!G) return;
      function put(list, into) { list.forEach(function (L) { segsOf(curvePts(L.p.map(function (v) { return uvPx(c, v); }), L.sharp), (L.verge || L.w) / 2, into); }); }
      put(G.dry, q.dry); put(G.wet, q.wet); q.props = G.props; q.yards = G.yards.filter(function (h) { return h.wet; }).map(function (h) { var o = uvPx(c, h.h); return [o[0], o[1], (h.sq ? h.sq * DX * 2 : h.h[2]) + h.w / 2, (h.sq ? h.sq * DY * 2 : h.h[3]) + h.w / 2]; });
    });
    (w.env.match(/<animateMotion[^>]* path="[^"]+"/g) || []).filter(function (m, i, all) { var d = / path="[^"]+"/.exec(m)[0]; return !i || all[i - 1].indexOf(d) < 0; }).forEach(function (m) { shapes(/ path="([^"]+)"/.exec(m)[1]).forEach(function (s) { segsOf(s.p, 0, crates); }); });
    (w.marches || []).forEach(function (p) { segsOf(p, 0, crates); });
    return { geo: geo, crates: crates };
  };

  // w: what hamlet has laid out. Returns { css, layers: [svg per gap], who: [{ id, late, T, out }] }. It takes seconds on a phone, so it stops at every yield for the caller to go on when there is time
  return function* (w) {
    var full = w.plots.filter(function (p) { return p.done && !p.worn && !p.risen; }), by = {}, who = [], r, css = CSS, layers = [];
    if (!full.length) return null; // a cracked building's villager stays home until it is mended
    full.forEach(function (p) { (by[p.a] = by[p.a] || []).push(p); });
    // fair shares: one from each area, then a second from each, up to the cap; w.turn moves everybody's place along
    var as = Object.keys(by); as = as.slice(w.turn % as.length).concat(as.slice(0, w.turn % as.length));
    for (r = 0; r < 5; r++) as.forEach(function (a) { if (by[a][r]) who.push(by[a][(r + Math.floor(w.turn / as.length)) % by[a].length]); });
    if (w.born) who.sort(function (p, q) { return (q.id === w.born[0]) - (p.id === w.born[0]); });
    who = who.slice(0, w.cap || CAP);

    yield;
    var laid = folkGround(w), geo = laid.geo, crates = laid.crates, paths = [], cost = new Map(), W = 4000, sheep = readWalks(w.env), T = sheep.length ? sheep[0].T * (sheep[0].T < 160 ? 2 : 1) : 160, done = sheep.slice(), taken = sheep.map(function (s) { return [s.F[0][1], s.F[0][2]]; }), out = [];
    w.ways.forEach(function (p) { segsOf(p.p, 2.5, paths); });

    function xy(i) { return gp((Math.floor(i / W) - W / 2) / 20, (i % W - W / 2) / 20); }
    function cell(x, y) { var px = (x - CX) / DX, py = (y - CY) / DY; return (Math.round((px + py) * 10) + W / 2) * W + Math.round((py - px) * 10) + W / 2; }
    function price(i) { // what a step here costs, 0 for nowhere to stand: lanes and footpaths before open ground, off the crates' way, where they can be seen
      var c = cost.get(i); if (c == null) cost.set(i, c = look(i)); return c;
    }
    var feet = {};
    function footOf(p, x) { // the lowest a building's drawing comes, a villager's half width to either side of x
      var g = p.paint, F = feet[p.id] = feet[p.id] || {}, k = Math.round((x - g.x0) / g.S), i, j;
      if (F[k] == null) for (F[k] = -1e9, i = k - Math.ceil(3 / g.S); i <= k + Math.ceil(3 / g.S); i++) if (i >= 0 && i < g.w) for (j = g.h - 1; j >= 0; j--) if (g.bits[j * g.w + i]) { F[k] = Math.max(F[k], g.y0 + j * g.S); break; }
      return F[k];
    }
    function fog(x, y) { return w.clouds.some(function (f) { return Math.hypot(x - f[0], y - f[1]) < f[2] + 5 || Math.hypot(x - f[0], y - 16 - f[1]) < f[2] + 6; }); }
    var stands = {}, yards = {}, sills = {};
    function open(i, own) { // may one step here, own: in that building's yard too
      if (!own) return price(i);
      var Y = yards[own.id] = yards[own.id] || new Map(), c = Y.get(i); if (c == null) Y.set(i, c = look(i, own)); return c;
    }
    function solid(p, x, y, sill) { // on what stands in a building's yard, fences and animals too: all of its drawing but the ground it is laid on
      var S = stands[p.id], k = 0, i, d, mine = p.mine || p.rops || [];
      if (!S) {
        S = stands[p.id] = [];
        while (k < mine.length) { var o = mine[k], r = typeof o.d === 'string' && o.d && o.st !== 'raw' && o.st !== 'clip' ? spread(shapes(o.d)) : null; if (!r || o.m || !(r.w >= (o.q === 1 ? 50 : 72) && r.h < r.w * 0.56) && !(k && o.st === 'sh')) break; k++; }
        mine.slice(k).forEach(function (o) { if (typeof o.d === 'string' && o.st !== 'raw' && o.st !== 'sh') shapes(o.d).forEach(function (q) { S.push({ p: q.p, b: spread([q]), fill: SOLID(o.st) }); }); });
      }
      return S.some(function (q) {
        if (sill && sill[2].indexOf(q) >= 0 && Math.hypot(x - sill[0], y - sill[1]) < 11) return false; // the wall round the door it is at
        if (x < q.b.x0 - 4 || x > q.b.x1 + 4 || y < q.b.y0 - 2 || y > q.b.y1 + 4) return false;
        if (q.fill && (inside(q.p, x, y) || inside(q.p, x, y - 2) || inside(q.p, x - 3, y - 1) || inside(q.p, x + 3, y - 1))) return true;
        if (q.fill) return false;
        for (i = 0; i < q.p.length - 1; i++) if (q.p[i][1] !== q.p[i + 1][1] || q.p[i][0] !== q.p[i + 1][0]) { d = off([[q.p[i][0], q.p[i][1], q.p[i + 1][0] - q.p[i][0], q.p[i + 1][1] - q.p[i][1], 0]], x, y); if (d < 3.5) return true; } // a villager's width, and what a way drifts from its cells
        return false;
      });
    }
    function look(i, own) { // own: crossing that building's yard
      var q = xy(i), x = q[0], y = q[1], a, g = null, u, v;
      for (a in geo) { var px = (x - geo[a].c[0]) / DX, py = (y - geo[a].c[1]) / DY; u = (px + py) / 2; v = (py - px) / 2; if (Math.max(Math.abs(u), Math.abs(v)) <= STEP / 2 + 0.001) { g = geo[a]; break; } }
      if (!g) return 0;
      var edge = 0; // on the road round the area
      for (var s in SIDES) { var d = STEP / 2 - (SIDES[s][2] ? v : u) * SIDES[s][3]; if (d < 0.14 && (g.nb[s] === 'fog' || g.nb[s] === 'sea')) return 0; if (d < 0.09) edge = 1; }
      if (g.plots.some(function (p) {
        var s = p.sign && p.sign.box;
        return p.n ? (p !== own && (y < p.y ? p.y - y < p.girth[Math.round((x - p.x) / 3) + 40] - 4 : y < footOf(p, x) + 2)) || (p === own || y >= p.y - 6) && Math.abs(x - p.x) < 80 && y < p.y + 60 && solid(p, x, y, p === own && sills[p.id]) || s && y > p.y - 3 && x + 5.5 > s[0] && x - 5.5 < s[2] && y + 1 > s[1] && y - 20 < s[3] : Math.abs(x - p.x) / DX + Math.abs(y - p.y) / DY < 0.76;
      })) return 0;
      if (off(crates, x, y) < 10 || grazes.some(function (q) { return Math.abs(x - q[0]) < 14 && Math.abs(y - q[1]) < 7; }) || fog(x, y) || w.lp.some(function (q) { return Math.abs(x - q[0]) < 9 && y > q[1] - 3 && y < q[1] + 24; }) ||
        w.epics.some(function (e) { return Math.hypot(x - e.x, (y - e.y) / K) < (e.built ? 29 : 11); }) || w.secrets.some(function (e) { return Math.abs(x - e.x) < 18 && Math.abs(y - e.y) < 12; })) return 0;
      if (!edge && (off(g.wet, x, y) < 4 || g.yards.some(function (h) { return Math.hypot((x - h[0]) / (h[2] + 4), (y - h[1]) / (h[3] + 4)) < 1; }))) return 0; // water has its bridges on the road
      if (g.props.some(function (p) { var du = Math.abs(u - p[0]), dv = Math.abs(v - p[1]); return /^fence/.test(p[2]) ? dv < 0.2 && du < 0.44 && !(p[2] === 'fenceo' && du < 0.045) : !/^(w?gate|slab|plank|bridge)/.test(p[2]) && du * DX + dv * DY < 13; })) return 0;
      return (edge || off(g.dry, x, y) < -3 || off(paths, x, y) < 0 ? 1 : 2.6) + (hid(x, y) ? 1.5 : 0);
    }
    function hid(x, y) { return w.plots.some(function (p) { return p.y > y && Math.abs(p.x - x) < 70 && (onG(p.paint, x, y - 4) || onG(p.paint, x, y - 12)); }); }
    var cut = [], known = new Map(); // ground found to be shut in; ways found
    function* route(s, e) { var k = s + ' ' + e; if (!known.has(k)) { var r = yield* find(s, e); known.set(k, r); known.set(e + ' ' + s, r && r.slice().reverse()); } return known.get(k); }
    function* find(s, e) { // the cheapest way between two cells, pulled straight where that costs no more
      if (cut.some(function (c) { return c.has(s) !== c.has(e); })) return null;
      var dist = new Map([[s, 0]]), from = new Map(), shut = new Set(), heap = [[0, s]], goal = xy(e), n = 0;
      function push(v) { var k = heap.length, p; heap.push(v); while (k && heap[p = (k - 1) >> 1][0] > v[0]) { heap[k] = heap[p]; k = p; } heap[k] = v; }
      function pop() { var top = heap[0], last = heap.pop(), k = 0, m = heap.length, a; if (m) { while ((a = 2 * k + 1) < m) { if (a + 1 < m && heap[a + 1][0] < heap[a][0]) a++; if (heap[a][0] >= last[0]) break; heap[k] = heap[a]; k = a; } heap[k] = last; } return top; }
      while (heap.length && n++ < 6000) {
        if (n % 400 === 0) yield;
        var cur = pop()[1]; if (cur === e) break; if (shut.has(cur)) continue; shut.add(cur);
        for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) {
          var t = cur + a * W + b, c = t !== cur && !shut.has(t) && price(t); if (!c) continue;
          var d = dist.get(cur) + Math.hypot((a - b) * DX / 20, (a + b) * DY / 20) * c;
          if (!(dist.get(t) <= d)) { var q = xy(t); dist.set(t, d); from.set(t, cur); push([d + Math.hypot(q[0] - goal[0], q[1] - goal[1]) * 1.3, t]); }
        }
      }
      if (cur !== e) { if (!heap.length) cut.push(shut); return null; }
      var way = [e]; while (way[way.length - 1] !== s) way.push(from.get(way[way.length - 1])); way.reverse();
      function free(i, j) { var p = xy(way[i]), q = xy(way[j]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), sum = 0, t, c; for (t = 1; t < L; t += 1.5) { c = price(cell(p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L)); if (!c) return false; sum += c * 1.5; } return sum <= (dist.get(way[j]) - dist.get(way[i])) * 1.04 + 2; }
      var pull = [xy(s)]; for (var i = 0, j; i < way.length - 1; i = j) { for (j = Math.min(way.length - 1, i + 60); j > i + 1 && !free(i, j); j--); pull.push(xy(way[j])); }
      return pull;
    }
    var doors = {};
    function doorOf(p) { // where one steps out of a building, and the first clear ground (via: the bends on the way there)
      if (doors[p.id] !== undefined) return doors[p.id];
      var best = null, i, j, k, c, q, v, near = 120, c0 = cell(p.x, p.y);
      (p.holes || []).forEach(function (h) { // over the yard, round whatever stands in it
        if (!h.door) return;
        var dx = h.k ? h.k > 0 ? -DX : DX : 0, L = Math.hypot(dx, DY), from = new Map(), dist = new Map(), todo = [];
        solid(p, h.x, h.y); sills[p.id] = [h.x, h.y, stands[p.id].filter(function (q) { return [0, 1.5, 3].some(function (t) { var x = h.x + dx / L * t, y = h.y + DY / L * t; return inside(q.p, x, y) || inside(q.p, x - 3, y - 1) || inside(q.p, x + 3, y - 1) || off([].concat(q.p.slice(1).map(function (e, n) { return [q.p[n][0], q.p[n][1], e[0] - q.p[n][0], e[1] - q.p[n][1], 0]; })), x, y) < 2.5; }); })];
        for (k = 2; k < 9 && !todo.length; k++) { c = cell(h.x + dx / L * k, h.y + DY / L * k); if (open(c, p)) { todo.push(c); from.set(c, -1); dist.set(c, k); } }
        for (k = 0; k < todo.length && k < 1200; k++) {
          c = todo[k]; q = xy(c); if (best && dist.get(c) >= best.v) continue;
          if (price(c) && !hid(q[0], q[1])) { for (var way = [], e = c; e !== -1; e = from.get(e)) way.unshift(e); best = { x: h.x + dx / L, y: h.y + DY / L, c: c, v: dist.get(c), via: pullOver(way.slice(0, -1), p), p: p }; continue; }
          for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) { var t = c + i * W + j, o = xy(t); v = dist.get(c) + Math.hypot(o[0] - q[0], o[1] - q[1]); if (v < 80 && !(dist.get(t) <= v + 0.01) && open(t, p)) { dist.set(t, v); from.set(t, c); todo.push(t); } }
        }
      });
      if (!best) for (i = -20; i <= 20; i++) for (j = -20; j <= 20; j++) { // no door, or shut in by its own fence: round from behind the building, or from the edge of its yard
        c = c0 + i * W + j; q = xy(c); v = Math.hypot(q[0] - p.x, (q[1] - p.y) * 1.4); if (v >= near || v > 60 || !price(c) || hid(q[0], q[1])) continue;
        var back = null; for (var a = -6; a <= 6; a++) for (var b = -6; b <= 6; b++) { var h = c + a * W + b, z = xy(h), l = Math.hypot(z[0] - q[0], z[1] - q[1]); if (l < 24 && (!back || l < back[0]) && p.y > z[1] && onG(p.paint, z[0], z[1] - 4) && onG(p.paint, z[0], z[1] - 14) && price(h) && clearLine(h, c, null)) back = [l, z]; }
        if (!back) { if (v + 60 < near) { near = v + 60; best = { x: q[0], y: q[1], c: c, via: [], p: p, open: 1 }; } } else { near = v; best = { x: back[1][0], y: back[1][1], c: c, via: [], p: p, open: 1 }; }
      }
      return doors[p.id] = best;
    }
    function clearLine(s, e, own) { var p = xy(s), q = xy(e), L = Math.hypot(q[0] - p[0], q[1] - p[1]); for (var t = 1; t < L; t++) if (!open(cell(p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L), own)) return false; return true; }
    function pullOver(way, own) { var out = [], i, j; if (way.length) out.push(xy(way[0])); for (i = 0; i < way.length - 1; i = j) { for (j = way.length - 1; j > i + 1 && !clearLine(way[i], way[j], own); j--); out.push(xy(way[j])); } return out; }
    function busy(q) { return w.plots.some(function (p) { var D = p.n && Math.abs(p.x - q[0]) < 90 && Math.abs(p.y - q[1]) < 70 && doorOf(p), o = D && xy(D.c); return o && Math.abs(o[0] - q[0]) < 11 && Math.abs(o[1] - q[1]) < 7; }); } // before somebody's door
    function spot(x, y, near, far, seed) { // open ground beside a lane, in plain sight
      for (var k = 0, best = null, top = 0; k < 90; k++) {
        var a = hash(seed, k) * 6.283, d = near + (far - near) * hash(k, seed + 3), c = cell(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7), q = xy(c), v;
        if (!price(c) || hid(q[0], q[1]) || hid(q[0] - 6, q[1]) || hid(q[0] + 6, q[1]) || off(crates, q[0], q[1]) < 14 || taken.some(function (o) { return Math.abs(o[0] - q[0]) < 14 && Math.abs(o[1] - q[1]) < 8; })) continue;
        v = 1 + (q[1] > y ? 0.6 : 0) + (price(c) > 1 ? 1.2 : 0) - (busy(q) ? 1.2 : 0) - (sheep.some(function (o) { return o.film.some(function (e, i) { return i % 4 === 0 && Math.abs(e[0] - q[0]) < 14 && Math.abs(e[1] - q[1]) < 8; }); }) ? 1.5 : 0) + hash(k, seed + 9) * 0.8; if (v > top) { top = v; best = c; }
      }
      return best;
    }
    function* errands(p, seed, tries) { // out of the door, to work, to see somebody, a look about, home: stops until the time is filled
      var D = doorOf(p); yield; if (!D) return null;
      for (var near = 0; near < w.plots.length; near++) { var o = w.plots[near]; if (o.n && doors[o.id] === undefined && Math.abs(o.x - p.x) < 330 && Math.abs(o.y - p.y) < 300) { doorOf(o); yield; } } // its errands ask for these
      var P = [{ x: D.x, y: D.y, g: 7, in: 1, own: D.open ? null : p }], cur = D, t = 0, k, job = 0, turn = 0;
      function* go(c, stop, door) { // along to a cell, and in at a door if it has one
        var way = yield* route(cur.c, c); if (!way) return false;
        if (cur.via) cur.via.forEach(function (q) { P.push({ x: q[0], y: q[1], g: 0, own: cur.open ? null : cur.p }); });
        way.slice(cur.p ? 0 : 1).forEach(function (q) { P.push({ x: q[0], y: q[1], g: 0 }); });
        if (door) door.via.slice().reverse().forEach(function (q) { P.push({ x: q[0], y: q[1], g: 0, own: door.open ? null : door.p }); });
        if (door) P.push({ x: door.x, y: door.y, own: door.open ? null : door.p });
        Object.assign(P[P.length - 1], stop); cur = door || { c: c }; return true;
      }
      function sum() { t = 0; P.forEach(function (q, i) { var o = P[(i + 1) % P.length]; q.len = i < P.length - 1 ? Math.hypot(o.x - q.x, o.y - q.y) / V : 0; t += q.g + q.len; }); return t; }
      var work = spot(D.x, D.y, 14, 48 + 6 * tries, seed); if ((work == null || !(yield* go(work, { g: 11, job: 1 }))) && (tries < 5 || !(yield* go(D.c, { g: 11, job: 1 })))) return null; // shut in by its neighbours: it works on its own doorstep
      yield;
      var mates = w.plots.filter(function (q) { return q.n && q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 230; }).map(function (q) { return [hash(q.x + seed, q.y) + (q.a !== p.a && seed % 2 ? 0.5 : 0), q]; }).sort(function (a, b) { return b[0] - a[0]; });
      for (k = 0; k < 14 && mates.length && sum() < T * (0.62 - 0.07 * tries); k++) {
        yield; var m = doorOf(mates[k % mates.length][1]), n = P.length, was = cur, about; yield; if (!m || !(yield* go(m.c, { g: 5, in: 1 }, m))) continue;
        about = spot(m.x, m.y, 20, 70, seed + 40 + k); yield; if (about != null) yield* go(about, { g: 5, job: k % 2 });
        yield; var back = P.length, c0 = cur; if (!(yield* go(D.c, {}, D)) || sum() > T - 12) { P.length = n; cur = was; continue; }
        P.length = back; cur = c0;
      }
      if (!(yield* go(D.c, {}, D))) return null; P.pop(); // the last step is the first again
      P.forEach(function (q, i) { var o = P[(i + 1) % P.length]; q.len = Math.hypot(o.x - q.x, o.y - q.y) / V; q.dx = o.x - q.x; });
      return P;
    }
    // null when the round, with its waits for others to pass, is over room
    function waits(P, start, tall, room) {
      var S = [], held = [], n = 0, end = 0; P.forEach(function (q, i) { if (q.g) S.push(i); });
      function clear(x, y, t) { var i = Math.round((start + t) / DT) % N, k, q; for (k = 0; k < done.length; k++) { q = done[k].film[i]; if (q && Math.abs(x - q[0]) < (done[k].wide || 10) && Math.abs(y - q[1]) < (done[k].wide ? 6 : tall)) return false; } return true; }
      function leg(j, t) { // when it gets there, or 0
        for (var i = S[j], to = j + 1 < S.length ? S[j + 1] : P.length, q, o, u; i < to; i++) { q = P[i]; o = P[(i + 1) % P.length]; for (u = 0; u < q.len + DT; u += DT) if (!clear(q.x + (o.x - q.x) * Math.min(1, u / (q.len || 1)), q.y + (o.y - q.y) * Math.min(1, u / (q.len || 1)), t + Math.min(u, q.len))) return 0; t += q.len; }
        o = P[to % P.length]; return clear(o.x, o.y, t + DT) && clear(o.x, o.y, t + 2 * DT) ? t : 0;
      }
      function step(j, t) {
        if (j === S.length) { end = t; return t < room; }
        var q = P[S[j]], g = j ? q.g : 0, d, u = t, to;
        for (d = 0; d <= (j ? 60 : 0); d++) {
          for (; !q.in && u < t + g + d; u += DT) if (!clear(q.x, q.y, u)) return false;
          if (++n > 400) return false;
          if ((!q.in || clear(q.x, q.y, t + g + d - DT) && clear(q.x, q.y, t + g + d - 2 * DT)) && (to = leg(j, t + g + d))) { held[j] = d; if (step(j + 1, to)) return true; }
        }
        return false;
      }
      if (!step(0, 0)) return null;
      S.forEach(function (i, j) { if (j) P[i].g += held[j]; }); return end;
    }
    function timed(P) { // when it is where
      var t = 0, face = 1, i; P.T = T;
      for (i = 0; i < 2; i++) P.forEach(function (q) { q.was = face; if (Math.abs(q.dx) > 2) face = q.dx < 0 ? -1 : 1; q.face = face; });
      t = 0; P.forEach(function (q) { q.t = t; t += q.g + q.len; });
      P.F = []; P.forEach(function (q, i) { // [when, x, y, facing or 0 indoors]
        var o = P[(i + 1) % P.length], turn = Math.min(0.16, q.len / 2), f = q.len ? turn / q.len : 0;
        if (q.in) P.F.push([q.t, q.x, q.y, i ? q.was : 0], [q.t + (i ? 0.35 : 0), q.x, q.y, 0], [q.t + q.g - 0.35, q.x, q.y, 0], [q.t + q.g, q.x, q.y, q.face]);
        else if (q.g) P.F.push([q.t, q.x, q.y, q.was], [q.t + q.g - 0.16, q.x, q.y, q.was], [q.t + q.g, q.x, q.y, q.face]);
        else { P.F.push([q.t, q.x, q.y, q.was]); if (q.was !== q.face) P.F.push([q.t + turn, q.x + (o.x - q.x) * f, q.y + (o.y - q.y) * f, q.face]); }
      });
      P.F.push([P.T - 0.35, P[0].x, P[0].y, P[P.length - 1].face], [P.T, P[0].x, P[0].y, 0]);
      if (P.F[P.F.length - 3][0] > P.T - 0.35) P.F[P.F.length - 2][0] = P.F[P.F.length - 3][0];
      return P;
    }
    var DT = 0.25, N = Math.round(T / DT);
    function film(o) { var a = [], i, t; for (i = 0; i < N; i++) { t = (i * DT + o.late) % o.T; a.push(at(o.F, t)); } return a; }
    var grazes = []; // where a sheep stands so long that waiting for it to move on is no use: they walk round it
    done.forEach(function (o) {
      o.film = film(o); var n = {}; o.film.forEach(function (q) { var k = Math.round(q[0]) + ' ' + Math.round(q[1]); n[k] = (n[k] || 0) + 1; });
      for (var k in n) if (n[k] * DT > 25) grazes.push(k.split(' ').map(Number));
    });
    yield;

    // for each thing, what it covers and its place in depth: a villager near it goes in a gap before or after it
    var boxes = []; for (r = 0; r < w.depth.length; r++) if (w.depth[r].body) { yield; boxes.push(boxOf(w.depth[r])); }
    function boxOf(d) { var b = spread(shapes(d.body)); return { x0: b.x0 - 9, x1: b.x1 + 9, y0: b.y0 - 2, y1: b.y1 + 24, y: d.y, at: w.ys.findIndex(function (y) { return Math.abs(y - d.y) < 0.005; }) }; }
    function gapsFor(P) { // [[when, gap]]: as few gaps as will do, each held for as long as it is right
      var on = [], lo = 0, hi = w.ys.length, from = 0;
      P.forEach(function (p, k) {
        var q = P[(k + 1) % P.length], n = Math.max(1, Math.ceil(p.len * V / 2)), i;
        for (i = 0; i <= n; i++) {
          var x = p.x + (q.x - p.x) * i / n, y = p.y + (q.y - p.y) * i / n, a = 0, b = w.ys.length, own = p.own && i < n / 2 || !p.own && !q.own ? p.own : q.own || p.own;
          boxes.forEach(function (o) { if (x < o.x0 || x > o.x1 || y < o.y0 || y > o.y1) return; if (y > o.y || own && Math.abs(own.y - o.y) < 0.005) a = Math.max(a, o.at + 1); else b = Math.min(b, o.at); });
          if (Math.max(a, lo) <= Math.min(b, hi)) { lo = Math.max(a, lo); hi = Math.min(b, hi); } else { on.push([from, lo, hi]); lo = Math.min(a, b); hi = Math.max(a, b); from = p.t + (i ? p.g : 0) + p.len * i / n; }
        }
      });
      on.push([from, lo, hi]);
      on.forEach(function (o, i) { if (o[3] != null) return; var a = o[1], b = o[2], same = [o]; on.slice(i + 1).forEach(function (e) { if (e[3] == null && Math.max(a, e[1]) <= Math.min(b, e[2])) { a = Math.max(a, e[1]); b = Math.min(b, e[2]); same.push(e); } }); same.forEach(function (e) { e[3] = b; }); });
      return on.map(function (o) { return [o[0], o[3]]; });
    }
    var base = done.length, spots = taken.length, tries, set = [], best0 = [];
    function* place(list) { // everybody's round, one after the other, each clear of those before; returns who found none
      done.length = base; taken.length = spots; set = []; var none = [];
      for (var i = 0; i < list.length; i++) {
        var p = list[i], isNew = w.born && p.id === w.born[0], day = [], end = 0, at0 = 0, k, s, P, gap, took;
        for (k = 0; k < (day.length ? 24 : 14) && end < T * 0.75; k++) { // out and back, and out again, until most of its day is filled
          if (!(P = yield* errands(p, p.x * 3 + p.y + k * 17, k % 7))) continue;
          for (s = 0, took = 0; s < (day.length ? 12 : isNew ? 60 : 32) && !took; s++) {
            yield; gap = day.length ? 6 + s * 3 : 0; if (!day.length) at0 = isNew ? w.born[1] % T + s : (hash(p.x, k) + s / 32) * T; // a newcomer is first seen coming out of its door
            took = waits(P, at0 + end + gap, day.length || k < 7 ? 15 : 8, T - 3 - end - gap);
          }
          if (took) { P[0].g = gap; day = day.concat(P); end += gap + took; }
        }
        if (!day.length) { none.push(p); continue; }
        P = day; P[0].g = T - end; timed(P);
        var best = { P: P, late: ((T - end - at0) % T + T) % T }, post = P.filter(function (q) { return q.job; })[0];
        taken.push([post.x, post.y]); done.push({ film: film({ F: P.F, T: T, late: best.late }) }); set.push({ p: p, best: best, post: post });
      }
      return none;
    }
    for (tries = 0; tries < 2; tries++) { // those left without a way go first the next time; whoever still has none, or the one left over, stays in
      var left = yield* place(who); if (set.length > best0.length) best0 = set; if (left.length < 2) break;
      who = left.concat(who.filter(function (p) { return left.indexOf(p) < 0; }));
    }
    for (r = 0; r < best0.length; r++) { yield; show(best0[r]); }
    function show(one) {
      var p = one.p, best = one.best, post = one.post;
      var P = best.P, R = P.T, id = 'fk' + p.id.replace('-', '_'), L = lookOf(p.group), lt = n1(best.late), on = gapsFor(P), go = [], rest = [];
      out.push({ id: p.id, late: lt, T: R, out: P[0].g - 0.35, F: P.F, gaps: on });
      function keys(name, list, how) { css += '@keyframes ' + name + '{' + list.map(function (q) { return +(q[0] / R * 100).toFixed(3) + '%{transform:' + q[1] + '}'; }).join('') + (list[list.length - 1][0] < R ? '100%{transform:' + list[0][1] + '}' : '') + '}.' + name + '{animation:' + name + ' ' + +R.toFixed(3) + 's ' + how + ' calc(var(--clock,0s) - ' + lt + 's) infinite}'; }
      function flips(list) { return list.filter(function (q, i) { return !i || q[1] !== list[i - 1][1]; }).map(function (q) { return [q[0], q[1] ? 'none' : 'scale(0)']; }); }
      keys(id + 'p', P.F.map(function (q) { return [q[0], 'translate(' + n1(q[1]) + 'px,' + n1(q[2]) + 'px) scaleX(' + q[3] + ')']; }), 'linear');
      P.forEach(function (q) { if (q.g) rest.push([q.t, 1]); rest.push([q.t + q.g, 0]); });
      keys(id + 's', flips(rest), 'step-end'); keys(id + 'w', flips(rest.map(function (q) { return [q[0], 1 - q[1]]; })), 'step-end');
      function gapAt(t) { return on.filter(function (o) { return o[0] <= t + 0.001; }).pop()[1]; }
      var home = gapAt(post.t + post.g / 2);
      on.map(function (o) { return o[1]; }).filter(function (g, i, all) { return all.indexOf(g) === i; }).forEach(function (g) {
        keys(id + 'z' + g, flips(on.map(function (o) { return [o[0], o[1] === g ? 1 : 0]; })), 'step-end');
        var stops = P.some(function (q) { return q.g && !q.in && gapAt(q.t + q.g / 2) === g; });
        layers[g] = (layers[g] || '') + '<g class="' + id + 'z' + g + '"' + (g === home ? '' : ' transform="scale(0)"') + '><g class="' + id + 'p" transform="translate(' + n1(post.x) + ' ' + n1(post.y) + ')"><ellipse rx="5" ry="1.7" fill="' + INK + '" fill-opacity="0.16" stroke="none"/>' +
          '<g class="' + id + 'w" transform="scale(0)">' + figure(L, 1) + '</g>' + (stops ? '<g class="' + id + 's">' + figure(L) + '</g>' : '') + '</g></g>';
      });
    }
    return { css: '<style>' + css + '</style>', layers: layers, who: out };
  };
})();
