// Renders img/og.png (1200x630), the picture shown when a link to the site is shared, from the first
// screen of the site itself. Run from the repository: node design/og.cjs. Needs playwright.
const path = require('path');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), process.env.HOME + '/Documents/GitHub/c-hri-sw-u.github.io'] }));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', reducedMotion: 'reduce' });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await p.addStyleTag({ content: `
    header, .tap, .count, .hero .say p { display: none !important; }
    .hero { height: 630px; min-height: 0; padding-top: 54px; }
    .hero .icon { --side: 172px; }
    h1 { font-size: 82px; align-self: center; }
    .field { min-height: 0; }` });
  await p.evaluate(() => { document.querySelectorAll('#grades button').forEach((g, i) => { if (i === 5 || i === 2) g.click(); }); dispatchEvent(new Event('resize')); });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: path.join(__dirname, '..', 'img', 'og.png') });
  await b.close();
})();
