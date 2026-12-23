// --- the 20 areas in the order their fog lifts: [name, architecture (0 Latin, 1 French, 2 Old English, 3 Norse, 4 Greek), land, what the name means]
// Names may change: key nothing on them. AREA_GROUPS[i] lists the 5 word families (data/groups.json ids) built in area i, plot order.
// The app can read AREA_GROUPS and GROUP_NAME without the drawing code.
var AREA_ROWS = [
  ["Gloaming Green",2,"green","twilight, dusk"],
  ["Wassail Wharf",2,"wharf","a drinking toast, revelry"],
  ["Stentor Gorge",4,"gorge","a herald with a voice as loud as fifty men"],
  ["River",0,"river","flowing water"],
  ["Brazen Forge",0,"forge","bold and shameless; made of brass"],
  ["Cape Ne Plus Ultra",0,"cape","the very peak; nothing lies beyond"],
  ["Peregrine Pass",0,"pass","wandering; from far away"],
  ["Verbatim Quarter",0,"quarter","word for word"],
  ["Wanhope Mere",2,"mere","despair (an old word)"],
  ["Catharsis Theatre",4,"theatre","an emotional release"],
  ["Hoi Polloi Agora",4,"agora","the common people"],
  ["Numinous Mount",0,"mount","filled with a sense of the divine"],
  ["Berserk Fells",3,"fells","in a wild frenzy"],
  ["Apogee Heights",4,"heights","the highest point"],
  ["Bon Vivant Orchard",1,"orchard","someone who lives well"],
  ["Hegemony Hold",4,"hold","dominance of one group over others"],
  ["Simoom Sands",0,"sands","a hot, dusty desert wind"],
  ["Flâneur Boulevard",1,"boulevard","an idle stroller"],
  ["Fey Heath",2,"heath","otherworldly, enchanted"],
  ["Bosky Hollow",2,"hollow","thickly wooded"]
];
var AREA_GROUPS = [
  ["grex","ballein","vert","jac","pend"],
  ["capere","ten","manus","emere","levgrav"],
  ["loqui","voc","dic","rog","phone"],
  ["flu","plen","cad","lav","curr"],
  ["fac","torq","pung","acer","morph"],
  ["vid","spec","lux","phanein","krypt"],
  ["ambul","errvag","sequi","ped","oeadverb"],
  ["logos","graph","onym","schools","chron"],
  ["mors","noc","benemale","eudys","dutch"],
  ["theatre","rhetoric","frwit","path","frmood"],
  ["polis","demos","jus","anthrop","poly"],
  ["theos","sacer","fid","bible","pan"],
  ["pugn","frwar","frang","caed","tome"],
  ["sci","gnosis","anim","verus","demind"],
  ["nasc","plac","phil","frlove","frfood"],
  ["cracy","archy","caput","people","frpolitics"],
  ["arabic","southasia","farflung","italspan","places"],
  ["frmanner","frpeople","frart","frplace","yiddish"],
  ["oeland","oehall","oeverb","oecharacter","norse"],
  ["bestiary","mytha","mythb","fiction","deculture"]
];
// labels from groups.json
var GROUP_NAME = {"loqui":"loqui · to speak", "benemale":"bene · male · well, badly", "vert":"vertere · to turn", "fid":"fides · faith, trust", "anim":"animus · mind, spirit", "sequi":"sequi · to follow", "dic":"dicere · to say", "ambul":"ambulare · gradi · to walk, to step", "caed":"caedere · to cut, kill", "jac":"jacere · to throw", "pend":"pendere · to hang, weigh", "bestiary":"Latin animal adjectives", "grex":"grex · pecus · flock, cattle", "pugn":"pugna · bellum · polemos · fight, war", "spec":"specere · to look", "ten":"tenere · to hold", "noc":"nocere · nekros · harm, death", "mors":"mors · death", "lux":"lux · lumen · light", "verus":"verus · treowe · true", "fac":"facere · to make, do", "sci":"scire · to know", "voc":"vocare · to call", "rog":"rogare · quaerere · to ask", "jus":"jus · jurare · law, to swear", "flu":"fluere · to flow", "nasc":"nasci · to be born", "sacer":"sacer · sanctus · holy", "cad":"cadere · to fall", "levgrav":"levis · gravis · light, heavy", "ped":"pes · foot", "frang":"frangere · to break", "torq":"torquere · to twist", "pung":"pungere · to prick", "lav":"lavare · to wash", "vid":"videre · to see", "emere":"emere · sumere · to take, buy", "caput":"caput · head", "capere":"capere · to take, seize", "curr":"currere · to run", "acer":"acer · sharp", "errvag":"errare · vagari · to wander", "plac":"placere · gratia · to please", "plen":"plenus · plere · full, to fill", "manus":"manus · hand", "logos":"logos · word, reason", "path":"pathos · feeling, suffering", "phil":"philos · loving", "chron":"chronos · time", "cracy":"kratos · rule, power", "archy":"arkhein · to begin, rule", "graph":"graphein · to write", "morph":"morphe · forma · form", "pan":"pan · all", "eudys":"eu · dys · good, bad", "phone":"phone · sound, voice", "theos":"theos · deus · god", "demos":"demos · the people", "gnosis":"gnosis · knowledge", "anthrop":"anthropos · homo · human", "ballein":"ballein · to throw", "phanein":"phainein · to show", "onym":"onoma · name", "tome":"temnein · to cut", "krypt":"kryptos · hidden", "theatre":"Greek theatre", "rhetoric":"Greek figures of speech", "poly":"polys · many", "polis":"polis · city", "schools":"Greek schools of thought", "frmanner":"French · poise and manner", "frpeople":"French · types of people", "frmood":"French · moods and feelings", "frwit":"French · wit and talk", "frpolitics":"French · power and politics", "frart":"French · art and style", "frfood":"French · the table", "frwar":"French · war and manoeuvre", "frlove":"French · love and intrigue", "frplace":"French · places and rooms", "demind":"German · mind and mood", "deculture":"German · culture and politics", "oeadverb":"Old English · archaic adverbs", "norse":"Old Norse · loanwords", "oeverb":"Old English · be- and for- verbs", "oecharacter":"Old English · character", "oehall":"Old English · kin and hall", "oeland":"Old English · land and sky", "dutch":"Dutch · loanwords", "yiddish":"Yiddish · from German roots", "mytha":"Eponyms · myths", "mythb":"Eponyms · more myths", "people":"Eponyms · real people", "fiction":"Eponyms · fiction", "places":"Eponyms · places", "bible":"Eponyms · Bible and saints", "arabic":"Arabic · loanwords", "southasia":"South Asia and Persia · loanwords", "farflung":"Asia, Russia, Oceania, Americas · loanwords", "italspan":"Italian and Spanish · loanwords"};
var AREAS = AREA_ROWS.map(function (r, i) {
  return { name: r[0], sec: r[1], land: r[2], meaning: r[3], camp: i === 0, secret: i === 2 || i === 8 || i === 15,
    plots: AREA_GROUPS[i].map(function (id) {
      var n = GROUP_NAME[id], p = n.split(' · '), sp = n.indexOf(' ');
      // "loqui · to speak" -> roots "loqui", meaning "to speak"; "Greek theatre" -> "Greek", "theatre"
      return { type: '', group: id, roots: [p.length > 1 ? [p.slice(0, -1).join(' · '), p[p.length - 1]] : [n.slice(0, sp), n.slice(sp + 1)]] };
    }) };
});
var STATES = {
  day1: { done: 0, cur: [0, 0, 0, 0, 0], alive: true },
  // day 30: three areas complete, area 4 at 38 of 100 after today's three words
  day30: { done: 3, cur: [12, 10, 9, 4, 3], fresh: { 0: 1, 1: 1, 4: 1 }, alive: true },
  reward: { done: 3, cur: [12, 10, 9, 4, 3], fresh: { 0: 1, 1: 1, 4: 1 }, jump: 1, alive: true },
  unlock: { done: 4, cur: [0, 0, 0, 0, 0], alive: true, lift: true },
  // mid-game: eight areas complete, area 9 half built (50 of 100)
  mid: { done: 8, cur: [20, 14, 9, 7, 0], alive: true },
  day150: { done: 15, cur: [20, 17, 11, 6, 0], worn: { '6-3': 2, '11-0': 1 }, alive: true }
};
