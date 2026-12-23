// Needs Playwright's headless shell. node tools/make-icons.js
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const SHELL = process.env.CHROME_SHELL || 'C:/Users/Nathan/AppData/Local/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe';
(async () => {
  const svg = fs.readFileSync(path.join(__dirname, '..', 'icons', 'icon.svg'), 'utf8');
  const b = await chromium.launch({ executablePath: SHELL });
  for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<style>html,body{margin:0}</style>${svg.replace('width="512" height="512"', `width="${size}" height="${size}"`)}`);
    await p.screenshot({ path: path.join(__dirname, '..', 'icons', name) });
    await p.close();
  }
  await b.close();
  console.log('icons written');
})();
