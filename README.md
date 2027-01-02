# Word Town

A personal vocabulary app: 2,000 words in 200 root groups, on one map of 40 areas × 5 buildings, one building per group. Every word you master builds a village. Areas 21 to 40 lie across a strait, in fog with the bridge to them, until the bridge test is passed; their words and art are downloaded only when the test is near. Sessions only use words from areas whose fog has lifted. Once every word in the newest area has been started and half of them mastered (in the first area, only half mastered), you choose which neighbouring area the fog lifts off next; buildings in earlier areas keep growing as their words are mastered. Once the first 20 areas are open and every word in them is started, the bridge test is ready: 20 words, one from each area, 18 right to pass, one try a day. It's a static site, made for an iPhone home screen and served from GitHub Pages.

## Run locally

```
python -m http.server 8799 --directory ..   # from this folder; then open http://127.0.0.1:8799/gen-word-town/
node tests/run.js                            # logic tests (scheduler, session mix, village, XP curve, placement; with PLAYWRIGHT_PATH set to a playwright-core install, also the app in a real browser)
```

There is no build step. The app is plain ES modules and uses relative URLs only, so it works from any subpath. On the phone: open the Pages URL in Safari, Share, Add to Home Screen.

## Data

- `data/groups.json`, `data/groups-b.json`: 100 groups each (id, name, origin, note), one file per side of the bridge.
- `data/words-1.json` … `words-5.json` (areas 1 to 20), `words-6.json` … `words-10.json` (21 to 40): the word entries (`w, group, lvl, pos, say, m, ex, gap, syn, ant, near`, and optionally `gaps`, `hook`: the memory hook a miss shows, and `root`, `clue`, `parts`: the Root question, see below), plus 60 `fakes` per file.
- Root questions show only the root a word uses (`root`, "form · gloss", the form spelt as in the word, e.g. "greg · flock" for egregious) and a short `clue` that leads from the root to the meaning; the answer card highlights the form inside the word and shows `parts` ("e- (out) + greg (flock) = out of the flock"). A word whose link to its root is too weak to clue fairly has none of the three and never gets a Root question.
- `node tools/merge-words.js` merges them into `data/words.json` and `data/words-b.json`, the two files the app loads, the second only when the bridge is near. The word files decide which words belong to each group, and the script rewrites the word lists in the groups files to match. It fails unless every group has exactly 10 words, no headword appears twice across both files, and every word names a real group.
- `node tools/merge-words.js --stub` is for development: it tops groups up with entries marked `[stub]` and leaves groups.json alone; with no files for areas 21 to 40 it writes made-up ones (`tools/stub-far.js`). While it's in use, Stats shows a red "Stub word data" chip.

## Audio

`audio/<word>.mp3` and `audio/<word>.ex.mp3` (the example sentence), recorded with edge-tts:

```
.venv/Scripts/python tools/make-audio.py
```

If a file is missing, the app falls back to the phone's speech voice (en-AU when the phone has one). The service worker caches each clip the first time it plays.

## Village art

The drawing kit lives in `art/` as plain scripts: `village.js`, `towndata.js` (areas, names, meanings, `AREA_GROUPS`), `buildings.js`, `river.js`, `envs.js`, `folk.js` (the villagers of full buildings; the second island's are in `island2/folk.js`) and `sea.js` (the first 18 things that turn up on the open water; the other 182 are in `js/sea/`, and the 200 seen on land in `js/land/`; `js/sea.js` fetches both once the village is open). After changing any of them, run `node tools/build-art.js` to regenerate `js/art.js`.

## Other tools

- `node tools/bump-version.js` before pushing a release: bumps `version.json`, `APP_VERSION` and the service worker cache name, so open apps show "Update · version N" above Start. Update downloads the whole new version before switching; `js/guard.js` reloads a page that never draws, then offers "Tap to reload".
- `node tools/make-icons.js` renders `icons/icon.svg` to PNG. It needs `playwright-core`; point `PLAYWRIGHT_PATH` at an install if it isn't global.

## Progress

Progress is saved in localStorage under the key `wordtown` (plus `wordtown.run` for a session in progress and `wordtown.deleted` for Stats → Delete progress's undo). The save carries its own version number, and `js/store.js` runs migrations so an update never loses progress. iOS can clear a home-screen app's storage, so use Stats → Export now and then.

Tuning numbers (session size, mix, the mastery threshold, the XP curve) are all in `js/constants.js`.
