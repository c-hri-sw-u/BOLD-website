// Renders design/og.html to img/og.png at 1200x630. Needs playwright.
const path = require('path');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), process.env.HOME + '/Documents/GitHub/c-hri-sw-u.github.io'] }));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.emulateMedia({ colorScheme: 'light' });
  await p.goto('file://' + path.join(__dirname, 'og.html'));
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(__dirname, '..', 'img', 'og.png') });
  await b.close();
})();
