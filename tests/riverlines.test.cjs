// River lines there from the first look, and smooth up close (systems/river-lines.md, Build 127; B-033). A valley saved
// paused and opened again showed no river and no shore ink until Play: the line layer was stroked before the water was
// in, and a whole redraw only copied it. And a river two cells wide drew as a sawtooth.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const S = await import('../src/render/shores.js');
  const W = await import('../src/sim/water.js');
  const R = C.RIVER_LINE, n = 64, N = n * n, f = R.min + (R.top - R.min) * 0.3;
  const waterOf = fn => {
    const fx = new Float32Array(N), fy = new Float32Array(N);
    for (let i = 0; i < N; i++) [fx[i], fy[i]] = fn(i % n, Math.floor(i / n));
    return { depth: new Float32Array(N), flow: Float32Array.from(fx, (v, i) => Math.hypot(v, fy[i])), fx, fy };
  };
  const pieces = sh => { const p = []; for (let cy = 0; cy < sh.n; cy++) for (let cx = 0; cx < sh.n; cx++) p.push(...S.riverPieces(sh, cx, cy)); return p; };
  const traced = (w, chunk) => { const sh = S.makeShores(n, chunk); S.setWater(sh, w, true); return pieces(sh); };
  const set = p => { const a = []; for (let i = 0; i < p.length; i += 7) a.push(Array.from(p.slice(i, i + 7), v => v !== v ? 'n' : v.toFixed(4)).join(',')); return a.sort().join('|'); };

  // § smooth: a river two cells wide (rows 30 and 31) whose strongest cell flips from side to side at every step
  const zig = (x, y) => x >= 4 && x <= 59 && (y === 30 || y === 31) ? [y === 30 + (x & 1) ? f : f * 0.7, 0] : [0, 0];
  const z = traced(waterOf(zig)); let off = 0, ends = [];
  for (let i = 0; i < z.length; i += 7) for (const j of [0, 2, 4]) {
    const x = z[i + j], y = z[i + j + 1]; if (x !== x) continue;
    if (x > 7 && x < 57) off = Math.max(off, Math.abs(y - 31));
    if (x === 4.5 || x === 59.5) ends.push(y);
  }
  check('a zigzag of strongest cells is drawn nearly straight', z.length > 50 * 7 && off < 0.05, `${z.length / 7} pieces, ${off.toFixed(2)} cells off its middle`);
  check('… and its ends stay in the middle of their cells', ends.length === 2 && ends.every(y => y % 1 === 0.5), ends.join());

  // § blocks: rivers wandering at random, with side streams: whole, by block and retraced where they changed all agree
  let bad = [], many = 0;
  for (let s = 1; s <= 6; s++) {
    let r = s * 7919; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
    const fx = new Float32Array(N), fy = new Float32Array(N);
    for (let k = 0; k < 9; k++) for (let x = Math.floor(rnd() * 20), y = Math.floor(rnd() * n), g = f * (0.3 + rnd() * 2); x < n; x++) {
      const d = Math.floor(rnd() * 3) - 1; y = Math.max(1, Math.min(n - 2, y + d));
      fx[y * n + x] = g * (0.9 + rnd() * 0.2); fy[y * n + x] = g * d * 0.7; fx[(y + 1) * n + x] = g * 0.8;
    }
    const w = waterOf((x, y) => [fx[y * n + x], fy[y * n + x]]), whole = traced(w, n), blocks = traced(w, 16);
    many += whole.length / 7;
    if (set(whole) !== set(blocks)) bad.push(`river ${s} by block`);
    const sh = S.makeShores(n, 16); S.setWater(sh, w, true); pieces(sh); // then part of it dries, and only its blocks retrace
    S.setWater(sh, waterOf((x, y) => x > 30 && x < 36 && y > 14 && y < 50 ? [0, 0] : [fx[y * n + x], fy[y * n + x]]));
    while (sh.queue.length) S.stepShores(sh, 9);
    const kept = set(pieces(sh)); sh.rcache.fill(null);
    if (kept !== set(pieces(sh))) bad.push(`river ${s} after a change`);
  }
  check('smoothed lines are the same whole, by block and retraced only where they changed', !bad.length && many > 600, bad.join(', ') || `${many} pieces`);

  check('a flow is made from its two parts; a save without them has none', W.flowOf && Math.abs(W.flowOf({ fx: [3], fy: [4] })[0] - 5) < 1e-6 && W.flowOf({ fx: null, fy: null }) === null);

  // § in the game: a valley saved paused, then opened: its ink is on the screen before any step
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return out.concat([{ name: 'playwright is available', ok: false }]); }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    const ready = () => page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 15000 });
    await page.goto(srv.url + '?seed=2&new=1'); await ready();
    await page.evaluate(() => { const c = window.__ws.game.clock; c.seasons = 4 * 6 + 0.6; c.paused = true; }); // Year 7
    await page.waitForFunction(`window.__ws.water.steps >= ${Math.floor((4 * 6 + 0.6) * C.WATER_STEPS_PER_SEASON)}`, null, { timeout: 40000 }).catch(() => {});
    const steps = await page.evaluate(() => { window.__ws.save(); return window.__ws.water.steps; });
    // The share of the wider river pieces, and of the shore lines, with dark blue ink on the screen where they run.
    const ink = () => page.evaluate(async () => {
      const S = await import('./src/render/shores.js'), w = window.__ws, sh = w.shores, v = w.view, k = v.side / w.terrain.size;
      const c = document.querySelector('canvas:not([hidden])'), d = c.width / window.innerWidth, px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      const dark = (x, y) => { let l = 1e9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = 4 * ((Math.round((v.y + y * k) * d) + j) * c.width + Math.round((v.x + x * k) * d) + i); if (px[p + 2] > px[p] + 30) l = Math.min(l, px[p]); } return l < 75; };
      const r = [0, 0], s = [0, 0], inside = (x, y) => { const X = v.x + x * k, Y = v.y + y * k; return X > 4 && Y > 4 && X < window.innerWidth - 4 && Y < window.innerHeight - 4; };
      for (let cy = 0; cy < sh.n; cy++) for (let cx = 0; cx < sh.n; cx++) {
        const p = S.riverPieces(sh, cx, cy); for (let i = 0; i < p.length; i += 7) if (p[i + 6] >= 3 && inside(p[i], p[i + 1])) { r[1]++; if (dark(p[i], p[i + 1])) r[0]++; }
        const q = S.shoreSegments(sh, cx, cy); for (let i = 0; i < q.length; i += 4) if (inside(q[i], q[i + 1])) { s[1]++; if (dark(q[i], q[i + 1])) s[0]++; }
      }
      return { rivers: r, shores: s, steps: w.water.steps, paused: w.game.clock.paused, sheet: w.sheet, arrows: w.arrows.length, strokes: w.fullStrokes };
    });
    const inked = (a, most) => a[1] > 100 && a[0] / a[1] > most;
    await page.goto(srv.url); await ready(); await page.waitForTimeout(1500);
    const a = await ink();
    check('a valley opened paused shows its rivers in ink before any step', a.paused && a.steps === steps && inked(a.rivers, 0.9), JSON.stringify(a));
    check('… and its lakes\' shores', inked(a.shores, 0.7), JSON.stringify(a.shores));
    await page.keyboard.press('w'); await page.waitForFunction(() => window.__ws.sheet === 'water', null, { timeout: 5000 }).catch(() => {}); await page.waitForTimeout(500);
    const b = await ink();
    check('… on the Water sheet too, with its arrows', b.sheet === 'water' && b.steps === steps && inked(b.rivers, 0.8) && b.arrows > 5, JSON.stringify(b));
    check('… its lines stroked again with the sheet (the high water\'s dashes come and go while paused)', b.strokes > a.strokes, `${a.strokes} → ${b.strokes}`);
    check('in the game: no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
