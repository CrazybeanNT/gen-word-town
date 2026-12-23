// Run before pushing a release: bumps version.json, APP_VERSION and the service worker's cache name together,
// so open apps see "New version ready" and the new worker drops the old app-file cache.
const fs = require('fs'), path = require('path');
const root = process.argv[2] || path.join(__dirname, '..'), f = p => path.join(root, p);
const v = JSON.parse(fs.readFileSync(f('version.json'), 'utf8')).v + 1;
const edits = [['js/constants.js', /APP_VERSION = \d+/, 'APP_VERSION = ' + v], ['sw.js', /CACHE = 'wordtown-v\d+'/, `CACHE = 'wordtown-v${v}'`]]
  .map(([p, re, s]) => { const t = fs.readFileSync(f(p), 'utf8'); if (!re.test(t)) throw new Error(p + ': version pattern not found'); return [p, t.replace(re, s)]; });
edits.forEach(([p, t]) => fs.writeFileSync(f(p), t));
fs.writeFileSync(f('version.json'), JSON.stringify({ v }) + '\n');
console.log('version ' + v);
