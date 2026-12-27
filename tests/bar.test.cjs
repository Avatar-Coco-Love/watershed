// Browser: the tool bar in one row (Build 39, D-113). Where the full bar would wrap (a portrait phone), the three sheet
// buttons fold into one that steps map → water → soil → forest → change (Build 47), and the speeds into one that steps 1× → 3× → 10× → 30× (Build 142).
// Phones 360 px and wider keep one row of 44 px targets; landscape and PC keep the full bar. At 320 px the compact
// bar's groups join into one plate (Build 41) so it stays one row; with the Animals tool (Build 67) Raise and Lower share one place.
const { serve } = require('./serve.cjs');
const SIZES = [[390, 844, true], [320, 568, true], [375, 667, true], [360, 740, true], [844, 390, true], [568, 320, true], [820, 1180, true], [768, 1024, true], [1280, 800, false]];

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  const look = page => page.evaluate(() => {
    const bar = document.getElementById('bar'), shown = [...bar.querySelectorAll('button')].filter(b => b.offsetParent);
    const v = window.__ws.view, r = bar.getBoundingClientRect();
    return { compact: bar.classList.contains('compact'), rows: new Set([...bar.children].map(g => Math.round(g.getBoundingClientRect().top))).size,
      small: Math.min(...shown.map(b => Math.min(b.offsetWidth, b.offsetHeight))), n: shown.length,
      inside: r.left >= 0 && r.right <= innerWidth + 0.5 && shown.every(b => b.getBoundingClientRect().right <= innerWidth + 0.5), below: r.top >= Math.min(v.y + v.side, r.top) };
  });
  try {
    for (const [w, h, touch] of SIZES) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(srv.url + '?seed=3');
      await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
      const a = await look(page), portrait = h > w && w < 600, small = w < 600; // a tablet upright shows the full bar (30× too, Build 142); a short landscape phone folds too since the Change button (Build 47)
      check(`${w}×${h}: the tool bar is one row of 44 px targets`, a.rows === 1 && a.small >= 44 && a.inside, JSON.stringify(a));
      check(`${w}×${h}: ${portrait || small ? 'compact (one sheet and one speed button)' : 'the full bar'}`, a.compact === (portrait || small) && a.n >= (portrait || small ? 7 : 13) && a.n <= (portrait || small ? 8 : 14), JSON.stringify(a));
      if (portrait && w === 390) {
        const sheets = [], speeds = [];
        for (let i = 0; i < 5; i++) { await page.tap('#sheet-step'); sheets.push(await page.evaluate(() => window.__ws.game.sheet + ':' + document.getElementById('sheet-step').textContent)); }
        check('390: the sheet button steps water, soil, forest, change, then back to the map, named for what shows', sheets.join() === 'water:Water,soil:Soil,forest:Forest,change:Change,map:Map', sheets.join());
        await page.tap('#pause');
        for (let i = 0; i < 4; i++) { await page.tap('#speed-step'); speeds.push(await page.evaluate(() => { const c = window.__ws.game.clock; return c.speed + (c.paused ? 'p' : '') + ':' + document.getElementById('speed-step').textContent; })); }
        check('390: the speed button steps 3×, 10×, 30×, 1× and plays if paused', speeds.join() === '3:3×,10:10×,30:30×,1:1×', speeds.join());
        for (let i = 0; i < 4; i++) { await page.tap('#sheet-step'); }
        check('390: one row still with the widest sheet name showing', (await look(page)).rows === 1);
        await page.keyboard.press('2');
        check('390: keys still work and the speed button follows them', (await page.textContent('#speed-step')) === '3×');
      }
      if (w === 320) { // Build 41: the joined bar; the widest labels (Change, Play, 30×; Build 47) must keep it one row
        check('320: the groups join into one plate', await page.evaluate(() => document.getElementById('bar').classList.contains('joined')));
        for (let i = 0; i < 4; i++) await page.tap('#sheet-step');
        await page.keyboard.press('4'); await page.tap('#pause');
        const t = await look(page), labels = await page.evaluate(() => ['sheet-step', 'pause', 'speed-step'].map(id => document.getElementById(id).textContent).join());
        check('320: one row of 44 px targets with Change, Play and 30× showing', t.rows === 1 && t.small >= 44 && t.inside && labels === 'Change,Play,30×', labels + ' ' + JSON.stringify(t));
        // Build 67: the Invite tool makes eight; Raise and Lower share one place, the land tool in use showing.
        const land = async () => page.evaluate(() => window.__ws.game.tool + ':' + [...document.querySelectorAll('#bar [data-tool]')].filter(b => b.offsetParent).map(b => b.textContent).join('/'));
        const turns = [await land()];
        await page.tap('[data-tool="raise"]'); turns.push(await land());
        await page.tap('[data-tool="lower"]'); turns.push(await land());
        await page.tap('[data-tool="invite"]'); turns.push(await land());
        check('320: Raise and Lower share one button that turns between them; Plant and Animals show', turns.join() ===
          'raise:Raise/Plant/Animals,lower:Lower/Plant/Animals,raise:Raise/Plant/Animals,invite:Raise/Plant/Animals', turns.join());
        check('320: still one row of 44 px targets', (await look(page)).rows === 1);
      }
      check(`${w}×${h}: no errors`, errors.length === 0, errors.join(' | '));
      await ctx.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
