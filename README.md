# Word Town

A personal vocabulary app: 1,000 words in 100 root groups. Every word you master builds a village of 20 areas × 5 buildings, one building per group. When an area's five buildings all reach level 20, you choose which neighbouring area the fog lifts off next. It's a static site, made for an iPhone home screen and served from GitHub Pages.

## Run locally

```
python -m http.server 8799 --directory ..   # from this folder; then open http://127.0.0.1:8799/gen-word-town/
node tests/run.js                            # logic tests (scheduler, session mix, village, XP curve, placement)
```

There is no build step. The app is plain ES modules and uses relative URLs only, so it works from any subpath. On the phone: open the Pages URL in Safari, Share, Add to Home Screen.

## Data

- `data/groups.json`: 100 groups (id, name, origin, note).
- `data/words-1.json` … `words-5.json`: the word entries (`w, group, lvl, pos, say, m, ex, gap, syn, ant, near`, and optionally `gaps`, `hook`: the memory hook a miss shows, and `root`, `clue`, `parts`: the Root question, see below), plus 60 `fakes` per file.
- Root questions show only the root a word uses (`root`, "form · gloss", the form spelt as in the word, e.g. "greg · flock" for egregious) and a short `clue` that leads from the root to the meaning; the answer card highlights the form inside the word and shows `parts` ("e- (out) + greg (flock) = out of the flock"). A word whose link to its root is too weak to clue fairly has none of the three and never gets a Root question.
- `node tools/merge-words.js` merges them into `data/words.json`, the only file the app loads. The word files decide which words belong to each group, and the script rewrites the word lists in groups.json to match. It fails unless every group has exactly 10 words, no headword appears twice, and every word names a real group.
- `node tools/merge-words.js --stub` is for development: it tops groups up with entries marked `[stub]` and leaves groups.json alone. While it's in use, Home shows a red "Stub word data" chip.

## Audio

`audio/<word>.mp3` and `audio/<word>.ex.mp3` (the example sentence), recorded with edge-tts:

```
.venv/Scripts/python tools/make-audio.py
```

If a file is missing, the app falls back to the phone's speech voice (en-AU when the phone has one). The service worker caches each clip the first time it plays.

## Village art

The drawing kit lives in `art/` as plain scripts: `village.js`, `towndata.js` (areas, names, meanings, `AREA_GROUPS`), `buildings.js`, `river.js` and `envs.js`. After changing any of them, run `node tools/build-art.js` to regenerate `js/art.js`.

## Other tools

- `node tools/bump-version.js` before pushing a release: bumps `version.json`, `APP_VERSION` and the service worker cache name, so open apps show "New version ready · Update". Update downloads the whole new version before switching; `js/guard.js` reloads a page that never draws, then offers "Tap to reload".
- `node tools/make-icons.js` renders `icons/icon.svg` to PNG. It needs `playwright-core`; point `PLAYWRIGHT_PATH` at an install if it isn't global.

## Progress

Progress is saved in localStorage under the key `wordtown` (plus `wordtown.run` for a session in progress and `wordtown.deleted` for Stats → Delete progress's undo). The save carries its own version number, and `js/store.js` runs migrations so an update never loses progress. iOS can clear a home-screen app's storage, so use Stats → Export now and then.

Tuning numbers (session size, mix, the mastery threshold, the XP curve) are all in `js/constants.js`.
