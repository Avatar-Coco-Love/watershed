// An Audit's profile (D-014, a tool since Audit 40: D-016): 10 s at 10× on a 4× throttled CPU, 390×844 at 2× pixels,
// seed 1 with the hints done; prints the top functions by self time. Run: `npm run profile` (add a number for the throttle).
const { serve } = require('../tests/serve.cjs');
(async () => {
  const { chromium } = require('playwright');
  const srv = await serve(), browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await page.addInitScript(() => localStorage.setItem('watershed.hints', 'all'));
  await page.goto(srv.url + '?seed=1');
  await page.waitForFunction(() => window.__ws && window.__ws.game);
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__ws.hud.actions.speed(10));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +process.argv[2] || 4 });
  await page.waitForTimeout(2000);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
  await cdp.send('Profiler.start');
  await page.waitForTimeout(10000);
  const { profile } = await cdp.send('Profiler.stop');
  const dt = {}, ids = profile.samples, deltas = profile.timeDeltas;
  const byId = new Map(profile.nodes.map(n => [n.id, n]));
  for (let i = 0; i < ids.length; i++) {
    const f = byId.get(ids[i]).callFrame, k = (f.functionName || '(anon)') + ' ' + f.url.split('/').pop() + ':' + (f.lineNumber + 1);
    dt[k] = (dt[k] || 0) + deltas[i] / 1000;
  }
  Object.entries(dt).sort((a, b) => b[1] - a[1]).slice(0, 10).forEach(([k, v]) => console.log(v.toFixed(0).padStart(6) + ' ms  ' + k));
  await browser.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
