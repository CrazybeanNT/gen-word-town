// --- the 20 areas in the order their fog lifts: [name, architecture (0 Latin, 1 French, 2 Old English, 3 Norse, 4 Greek), land, what the name means]
// Names may change: key nothing on them. AREA_GROUPS[i] lists the 5 word families (data/groups.json ids) built in area i, plot order.
// The app can read AREA_GROUPS and GROUP_NAME without the drawing code.
var AREA_ROWS = [
  ["Gloaming Green",2,"plain","twilight, dusk"],
  ["Verbatim Quarter",0,"plain","word for word"],
  ["Apogee Heights",4,"hills","the highest point"],
  ["Flâneur Boulevard",1,"plain","an idle stroller"],
  ["Wassail Wharf",2,"harbour","a drinking toast, revelry"],
  ["Berserk Fells",3,"hills","in a wild frenzy"],
  ["Sinecure Forum",0,"plain","a paid job with no work"],
  ["Hoi Polloi Agora",4,"plain","the common people"],
  ["Ennui Gardens",1,"lake","weary boredom"],
  ["Bosky Hollow",2,"forest","thickly wooded"],
  ["Lustral Baths",0,"lake","purifying"],
  ["Catharsis Theatre",4,"hills","an emotional release"],
  ["Ransack Fjord",3,"cliffs","to plunder"],
  ["Pecuniary Market",0,"plain","relating to money"],
  ["Bon Vivant Vines",1,"hills","someone who lives well"],
  ["Polymath Academy",4,"plain","someone who knows a lot about many subjects"],
  ["Wanhope Mere",2,"lake","despair (an old word)"],
  ["Lucullan Villas",0,"hills","lavishly luxurious"],
  ["Halcyon Cove",4,"harbour","calm, peaceful"],
  ["Cape Ne Plus Ultra",0,"cliffs","the very peak; nothing lies beyond"]
];
var AREA_GROUPS = [
  ["grex","ballein","vert","jac","pend"],
  ["loqui","dic","voc","rog","vid"],
  ["theos","archy","gnosis","krypt","mythb"],
  ["frmanner","frpeople","frwit","frplace","ambul"],
  ["dutch","bible","fiction","yiddish","capere"],
  ["norse","caed","frang","ten","acer"],
  ["jus","pugn","fid","sacer","caput"],
  ["demos","polis","cracy","rhetoric","onym"],
  ["frlove","frmood","frart","plac","lav"],
  ["oecharacter","oehall","oeverb","deculture","errvag"],
  ["flu","nasc","anim","benemale","verus"],
  ["theatre","path","eudys","phone","phanein"],
  ["farflung","arabic","southasia","italspan","places"],
  ["fac","sequi","curr","levgrav","manus"],
  ["frfood","frpolitics","frwar","plen","emere"],
  ["logos","graph","chron","schools","tome"],
  ["oeland","oeadverb","demind","people","noc"],
  ["bestiary","sci","torq","pung","mytha"],
  ["anthrop","phil","morph","pan","poly"],
  ["mors","cad","lux","spec","ped"]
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
  // day 30: three areas complete, French Boulevard at 38 of 100 after today's three words
  day30: { done: 3, cur: [12, 10, 9, 4, 3], fresh: { 0: 1, 1: 1, 4: 1 }, alive: true },
  reward: { done: 3, cur: [12, 10, 9, 4, 3], fresh: { 0: 1, 1: 1, 4: 1 }, jump: 1, alive: true },
  unlock: { done: 4, cur: [0, 0, 0, 0, 0], alive: true, lift: true },
  // mid-game: eight areas complete, Ennui Gardens half built (50 of 100)
  mid: { done: 8, cur: [20, 14, 9, 7, 0], alive: true },
  day150: { done: 15, cur: [20, 17, 11, 6, 0], worn: { '6-3': 2, '11-0': 1 }, alive: true }
};
