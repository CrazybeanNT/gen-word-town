// Run before pushing a release: bumps version.json, APP_VERSION and the service worker's cache name together,
// so open apps see "New version ready" and the new worker drops the old app-file cache.
// It also stamps ?v=<version> on every module URL: Safari reuses the modules it holds on a reload, so only new URLs
// let the Update button load new code. With --stamp it re-stamps the current version and bumps nothing.
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), stampOnly = args.includes('--stamp');
const root = args.find(a => a !== '--stamp') || path.join(__dirname, '..'), f = p => path.join(root, p);
const v = JSON.parse(fs.readFileSync(f('version.json'), 'utf8')).v + (stampOnly ? 0 : 1);
const edits = [['js/constants.js', /APP_VERSION = \d+/, 'APP_VERSION = ' + v], ['sw.js', /CACHE = 'wordtown_v\d+'/, `CACHE = 'wordtown_v${v}'`]]
  .map(([p, re, s]) => { const t = fs.readFileSync(f(p), 'utf8'); if (!re.test(t)) throw new Error(p + ': version pattern not found'); return [p, t.replace(re, s)]; });
if (!stampOnly) { edits.forEach(([p, t]) => fs.writeFileSync(f(p), t)); fs.writeFileSync(f('version.json'), JSON.stringify({ v }) + '\n'); }
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
for (const p of [...walk(f('js')).filter(p => p.endsWith('.js')), f('index.html')].filter(p => fs.existsSync(p))) {
  const t = fs.readFileSync(p, 'utf8'), s = t.replace(/((?:from|import)\s*\(?\s*)(['"])(\.{1,2}\/[^'"?]+?\.js)(?:\?v=\d+)?\2/g, `$1$2$3?v=${v}$2`)
    .replace(/((?:src|href)=")(js\/[^"?]+\.js)(?:\?v=\d+)?"/g, `$1$2?v=${v}"`);
  if (s !== t) fs.writeFileSync(p, s);
}
console.log('version ' + v);
