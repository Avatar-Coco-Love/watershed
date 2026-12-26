// The brush's size and speed, a tap that is only a tap, and trees that stand where they were put (Build 113, D-294).
// Pure: ui/brush.js and the marks of one planted cell at every zoom. Browser, at phone size and on a PC: the plate, a
// tap against a hold, one tree under the finger, a fast drag with no gaps, keys, and what is remembered.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), B = await import('../src/ui/brush.js');
  const { makeForest, plantDab } = await import('../src/sim/forest.js'), { findAllMarks } = await import('../src/render/forest.js');

  check('unreadable or odd choices read as the defaults', ['', '{', '7', '{"land":9,"plant":-1,"speed":"x"}'].every(t => { const r = B.readBrush(t); return r.land === C.BRUSH_SIZE_START && r.plant === C.BRUSH_SIZE_START && r.speed === 0; }));
  check('kept choices are read back', JSON.stringify(B.readBrush('{"land":0,"plant":4,"speed":2}')) === '{"land":0,"plant":4,"speed":2}');
  const rs = C.BRUSH_SIZES.map((_, i) => B.radiusCells('raise', i, 2.3));
  check('each size is bigger than the last', rs.every((r, i) => !i || r > rs[i - 1]), rs.map(r => r.toFixed(1)).join());
  check('Plant at its smallest is one cell at any zoom', [1, 2.3, 17].every(k => B.radiusCells('plant', 0, k) === C.TREE_CELLS));
  const way = B.pathPoints(0, 0, 10, 0, 2);
  check('a drag is shaped at most half a radius apart, up to its end', way.length === 10 && way[9][0] === 10, JSON.stringify(way));

  const n = 64, soil = new Float32Array(n * n).fill(0.1);
  let bad = [];
  for (const k of [1, 1.5, 2.4, 4, 8, 17]) for (const [x, y] of [[20, 20], [21, 33], [46, 7], [50, 51]]) {
    const f = makeForest(n); plantDab(f, soil, null, x, y, C.TREE_CELLS, C.PLANT_FULL);
    const v = { x: 0, y: 0, side: n * k }, t = findAllMarks(f, null, v, 0, 0, n * k, n * k).trees;
    if (f.cover.filter(c => c > 0).length !== 1 || t.length !== 2 || Math.floor(t[0] / k) !== x || Math.floor(t[1] / k) !== y) bad.push([k, x, y, t.length / 2]);
  }
  check('one tree planted shows as one mark on its own cell, at every zoom', !bad.length, JSON.stringify(bad));

  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [...out, { name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  const open = async (w, h, touch) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=3'); await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 10000 });
    await page.evaluate(() => { window.__ws.game.clock.paused = true; });
    return { page, errors };
  };
  try {
    for (const [w, h, touch] of [[390, 844, true], [320, 568, true], [568, 320, true], [844, 390, true], [1280, 800, false]]) {
      const { page, errors } = await open(w, h, touch);
      const r = await page.evaluate(() => {
        const q = id => document.getElementById(id).getBoundingClientRect(), v = window.__ws.view, p = q('brush');
        const hit = b => p.left < b.right - 0.5 && p.right > b.left + 0.5 && p.top < b.bottom - 0.5 && p.bottom > b.top + 0.5;
        return { over: ['bar', 'title', 'clock', 'hint', 'menu-btn'].filter(id => hit(q(id))).concat(hit({ left: v.x, top: v.y, right: v.x + v.side, bottom: v.y + v.side }) && v.side < innerWidth ? ['map'] : []),
          small: [...document.querySelectorAll('#brush button')].filter(b => b.offsetWidth < 44 || b.offsetHeight < 44).length, inside: p.left >= 0 && p.right <= innerWidth && p.top >= 0 };
      });
      check(`${w}×${h}: the brush plate is on screen, 44 px, and covers nothing`, !r.over.length && !r.small && r.inside, JSON.stringify(r));
      check(`${w}×${h}: no errors`, !errors.length, errors.join(' | '));
      await page.context().close();
    }

    const { page, errors } = await open(1280, 800, false);
    const spot = await page.evaluate(() => { // a row of 21 cells that take saplings, on land low enough to raise
      const { terrain: t, soil, water, view: v } = window.__ws, n = t.size;
      for (let y = 30; y < n - 30; y += 4) for (let x = 30; x < n - 30; x += 4) {
        let ok = true;
        for (let X = x - 10; X <= x + 10; X++) { const i = y * n + X; if (soil.depth[i] < 0.004 || water.depth[i] > 1e-3 || t.height[i] > 0.7) { ok = false; break; } }
        if (ok) return { x, y, i: y * n + x, k: v.side / n, px: v.x + (x + 0.5) * v.side / n, py: v.y + (y + 0.5) * v.side / n };
      }
      return null;
    });
    check('the valley has an open spot to test on', !!spot);
    const at = () => page.evaluate(i => window.__ws.terrain.height[i], spot.i);
    const press = async ms => { const a = await at(); await page.mouse.move(spot.px, spot.py); await page.mouse.down(); await page.waitForTimeout(ms); await page.mouse.up(); return await at() - a; };
    const tap = await press(120), hold = await press(1200);
    check('a quick press adds a tap and no more', Math.abs(tap - C.BRUSH_SPEEDS[0].tap) < 1e-4, tap.toFixed(4));
    check('Gentle: over a second held is a rise of a few contour lines, not a mountain', hold > tap * 2 && hold < C.CONTOUR_STEP * 3, hold.toFixed(4));
    await page.click('#brush-speed'); await page.click('#brush-speed');
    const strong = await press(1200);
    check('Strong lifts far faster', (await page.textContent('#brush-speed')) === 'Strong' && strong > hold * 3, strong.toFixed(4));

    const planted = () => page.evaluate(() => { const c = window.__ws.forest.cover, o = []; for (let i = 0; i < c.length; i++) if (c[i] > 0) o.push(i); return o; });
    await page.keyboard.press('p'); await page.keyboard.press('['); await page.keyboard.press('[');
    check('[ makes Plant one tree', (await page.textContent('#brush-size')) === '1 tree');
    await page.mouse.click(spot.px, spot.py);
    const one = await planted();
    check('a tap plants one tree, on the cell under the pointer', one.length === 1 && one[0] === spot.i, `${one} for ${spot.i}`);
    await page.mouse.move(spot.px - 8 * spot.k, spot.py); await page.mouse.down(); await page.mouse.move(spot.px + 8 * spot.k, spot.py); await page.mouse.up();
    const row = await planted();
    check('a fast drag plants a line with no gaps', row.length === 17 && row.every((i, q) => i === spot.i - 8 + q), `${row.length}`);
    await page.keyboard.press('r'); await page.waitForTimeout(60);
    check('the land tools keep a size of their own', (await page.textContent('#brush-size')) === 'Size 3');
    await page.keyboard.press(']'); await page.keyboard.press('i'); await page.waitForTimeout(60);
    check('with Animals the plate hides', await page.evaluate(() => getComputedStyle(document.getElementById('brush')).visibility === 'hidden'));
    await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.game);
    const kept = [await page.textContent('#brush-size'), await page.textContent('#brush-speed')]; await page.keyboard.press('p'); await page.waitForTimeout(60); kept.push(await page.textContent('#brush-size'));
    check('sizes and speed are remembered', kept.join() === 'Size 4,Strong,1 tree', kept.join());
    check('PC: no errors', !errors.length, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
