// Browser smoke: the page loads at phone and PC sizes with no errors and draws a map.
const { serve } = require('./serve.cjs');
const SIZES = [['phone portrait', 390, 844], ['phone landscape', 844, 390], ['PC', 1280, 800]];

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    for (const [label, w, h] of SIZES) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => m.type() === 'error' && errors.push(m.text()));
      await page.goto(srv.url + '?seed=3');
      await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
      check(`${label}: no errors`, errors.length === 0, errors.join(' | '));
      const info = await page.evaluate(() => {
        const c = document.getElementById('map'), ctx = c.getContext('2d');
        const d = ctx.getImageData(c.width / 2, c.height / 2, 1, 1).data;
        return { cw: c.width, ch: c.height, centre: [...d], version: document.getElementById('version').textContent,
          scroll: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight };
      });
      check(`${label}: canvas fills the screen`, info.cw >= w && info.ch >= h, `${info.cw}×${info.ch}`);
      check(`${label}: the map is drawn (centre is not paper or blank)`, info.centre.join() !== '233,226,207,255' && info.centre[3] === 255, info.centre.join());
      check(`${label}: version shown`, /^0\.\d+\.\d+$/.test(info.version), info.version);
      check(`${label}: no scrolling`, !info.scroll);
      await page.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
