// The sea arrows (Build 106, docs/systems/views.md § the sea arrows, D-286): on the Water sheet the arrows on water that
// reaches the mouth are drawn in strong ink, those on water that ends in a lake faded. Which water reaches the mouth is
// the salmon way with no leap limit and no invite, worked out once per new water; a pan reuses it.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const { findArrows, drawArrows, ARROW_INK } = await import('../src/render/arrows.js');
  const { seaWay, salmonWay } = await import('../src/sim/salmon.js');
  const { makeSea } = await import('../src/ui/sheets.js');
  const { KEYS, salmonNote } = await import('../src/ui/key.js');
  const { WHAT } = await import('../src/ui/views.js');

  // § headless: a 32-cell valley falling to the bottom edge (the mouth). A channel at x = 6 runs all the way down; a
  // river at x = 12 runs into a lake (rows 18 to 22) with dry land below it: a closed basin.
  const n = 32, N = n * n, height = new Float32Array(N);
  for (let i = 0; i < N; i++) height[i] = 1 - Math.floor(i / n) / n * 0.5;
  const water = (rimCut, steps) => {
    const depth = new Float32Array(N), flow = new Float32Array(N), fx = new Float32Array(N), fy = new Float32Array(N);
    const river = i => { flow[i] = fy[i] = C.RIVER_FULL; };
    for (let y = 0; y < n; y++) river(y * n + 6);
    for (let y = 2; y < 18; y++) river(y * n + 12);
    for (let y = 18; y <= 22; y++) for (let x = 10; x <= 14; x++) depth[y * n + x] = 0.011; // a shallow lake: its surface under the river coming in
    for (let y = 18; y <= 22; y++) river(y * n + 12);
    if (rimCut) for (let y = 23; y < n; y++) river(y * n + 12);
    return { depth, flow, fx, fy, steps };
  };
  const w1 = water(false, 300), view = { x: 0, y: 0, side: 320 };
  const m1 = seaWay(w1, height, null, n);
  const a1 = findArrows(n, w1.flow, w1.fx, w1.fy, view, 320, 320, undefined, m1);
  const chan = a1.filter(a => Math.floor(a.x) === 6), basin = a1.filter(a => Math.floor(a.x) === 12);
  check('the channel to the mouth has strong arrows, every one', chan.length > 3 && chan.every(a => a.sea === true), `${chan.length} arrows`);
  check('the closed basin\'s arrows are faded, every one', basin.length > 3 && basin.every(a => a.sea === false), `${basin.length} arrows`);
  check('with no mask every arrow is still found, none marked to the sea',
    findArrows(n, w1.flow, w1.fx, w1.fy, view, 320, 320).every(a => a.sea === false));

  const sea = makeSea(n, height);
  const s1 = sea.of(w1, null);
  findArrows(n, w1.flow, w1.fx, w1.fy, { x: -40, y: -20, side: 480 }, 320, 320, undefined, sea.of(w1, null));
  check('a pan or a zoom reuses the mask: worked out once per water', sea.made === 1 && sea.of(w1, null) === s1, `made ${sea.made}`);
  const w2 = water(true, 301), a2 = findArrows(n, w2.flow, w2.fx, w2.fy, view, 320, 320, undefined, sea.of(w2, null));
  const basin2 = a2.filter(a => Math.floor(a.x) === 12);
  check('a stroke that cuts the basin\'s rim turns its arrows strong after the next water',
    sea.made === 2 && basin2.length > 3 && basin2.every(a => a.sea), `made ${sea.made}, ${basin2.filter(a => a.sea).length}/${basin2.length} strong`);

  // An invited salmon ring by the channel (within SALMON_NEAR of the basin's lake) would bring fish over the land to
  // the lake; it is not water to the sea.
  const ring = { wet: null, beavers: [], fishInvite: 20 * n + 6 };
  const fishReach = salmonWay({ ...w1, size: n }, height, ring, C.OPEN_EDGES, Infinity)[20 * n + 12];
  const m3 = seaWay(w1, height, ring, n);
  check('an invited ring adds nothing to the sea (it would to the salmon\'s way)', fishReach === 1 && m3.every((v, i) => v === m1[i]), `fish ${fishReach}`);

  // Drawing: the faded ones first, then the strong ones on top, each in its own ink.
  const log = [], ctx = { save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {},
    stroke() { log.push([this.strokeStyle, this.lineWidth]); } };
  drawArrows(ctx, a1, view, n);
  const want = [[ARROW_INK.lake.halo, ARROW_INK.lake.haloW], [ARROW_INK.lake.ink, ARROW_INK.lake.inkW], [ARROW_INK.sea.halo, ARROW_INK.sea.haloW], [ARROW_INK.sea.ink, ARROW_INK.sea.inkW]];
  check('faded arrows are stroked first, the strong ones last and darker', JSON.stringify(log) === JSON.stringify(want) && ARROW_INK.sea.inkW > ARROW_INK.lake.inkW, JSON.stringify(log));

  // Words (both fit two lines at 320 px: key.test and views.test measure them at 5 sizes).
  check('the Water key says what the dark arrows mean', KEYS.water.note.startsWith('dark arrows: to the sea'), KEYS.water.note);
  check('in autumn the Water key reads "dark arrows: to the sea · salmon: N"',
    salmonNote(KEYS.water.note, 7) === 'dark arrows: to the sea · salmon: 7', salmonNote(KEYS.water.note, 7));
  check('the Water plate says dark arrows run to the sea, pale ones to a lake', WHAT.water === 'Water view: dark arrows run to the sea, pale ones to a lake.', WHAT.water);

  // § browser at phone size: a valley a few decades in shows both kinds; a pan keeps the mask.
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await ctx2.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'all'); localStorage.setItem('watershed.views', 'water soil forest change'); } catch (_) { /* none */ } });
    const page = await ctx2.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=1');
    await page.waitForFunction(() => window.__ws && window.__ws.link, null, { timeout: 10000 });
    await page.evaluate(() => { window.__ws.game.clock.seasons = 40; });
    await page.waitForFunction(() => window.__ws.water && window.__ws.water.steps >= 1200 && window.__ws.water.fx, null, { timeout: 60000 });
    await page.keyboard.press('w');
    await page.waitForFunction(() => window.__ws.arrows.length > 5 && window.__ws.arrows.sea, null, { timeout: 10000 });
    const got = await page.evaluate(() => { const a = window.__ws.arrows; window.__seaMask = a.sea; return { all: a.length, strong: a.filter(x => x.sea).length }; });
    check('Year 10 at 390×844 (seed 1): some arrows run to the sea, some end in a lake', got.strong > 0 && got.strong < got.all, JSON.stringify(got));
    await page.evaluate(() => { window.__ws.game.clock.paused = true; window.__ws.repaintWater(); }); // hold the water while zooming
    await page.waitForFunction(() => window.__ws.sweep == null, null, { timeout: 10000 });
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.evaluate(() => { window.__arrows = window.__ws.arrows; window.__seaMask = window.__arrows.sea; });
    await page.keyboard.press('+'); // zoom in (ui/input.js)
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const z = await page.evaluate(() => ({ found: window.__ws.arrows !== window.__arrows, same: window.__ws.arrows.sea === window.__seaMask }));
    check('a zoom finds new arrows but reuses the mask', z.found && z.same, JSON.stringify(z));
    check('the page draws the sea arrows with no error', errors.length === 0, errors.join(' | '));
    await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'watershed-sea-arrows-390.png') });
    await ctx2.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
