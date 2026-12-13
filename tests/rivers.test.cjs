// River lines (systems/shores.md, Shores 2, Build 38): rivers traced as smooth lines along their course, wider where
// more water runs, kept in the shore blocks and retraced only where the flow changed; and in the game, drawn.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const S = await import('../src/render/shores.js');
  const R = C.RIVER_LINE, n = 64, N = n * n;
  const pieces = sh => { const p = []; for (let cy = 0; cy < sh.n; cy++) for (let cx = 0; cx < sh.n; cx++) p.push(...S.riverPieces(sh, cx, cy)); return p; };
  // A water: { depth, flow, fx, fy } from a function giving [flow east, flow south] per cell.
  const waterOf = (fn, depth = new Float32Array(N)) => {
    const fx = new Float32Array(N), fy = new Float32Array(N), flow = new Float32Array(N);
    for (let i = 0; i < N; i++) { const [a, b] = fn(i % n, Math.floor(i / n)); fx[i] = a; fy[i] = b; flow[i] = Math.hypot(a, b); }
    return { depth, flow, fx, fy };
  };
  const traced = (w, chunk) => { const sh = S.makeShores(n, chunk); S.setWater(sh, w, true); return { sh, p: pieces(sh) }; };

  // § a straight channel three cells wide, strongest down its middle row, running east from x 4 to 59
  const channel = f => (x, y) => x >= 4 && x <= 59 ? (y === 30 ? [f, 0] : y === 29 || y === 31 ? [f * 0.6, 0] : [0, 0]) : [0, 0];
  const f1 = R.min + (R.top - R.min) * 0.15, one = traced(waterOf(channel(f1))).p;
  let onMid = true, x0 = 1e9, x1 = -1e9;
  for (let i = 0; i < one.length; i += 7) {
    for (const j of [1, 5]) if (Math.abs(one[i + j] - 30.5) > 1e-6) onMid = false;
    x0 = Math.min(x0, one[i], one[i + 4]); x1 = Math.max(x1, one[i], one[i + 4]);
  }
  check('a straight channel gives one line, down its strongest row', one.length > 0 && onMid, `${one.length / 7} pieces`);
  check('… from end to end', x0 <= 5 && x1 >= 59, `x ${x0} to ${x1}`);
  const widths = p => { let w = 0; for (let i = 0; i < p.length; i += 7) w = Math.max(w, p[i + 6]); return w; };
  const two = traced(waterOf(channel(f1 * 2))).p;
  check('doubling the flow widens it', widths(two) > widths(one), `width step ${widths(one)} → ${widths(two)}`);
  check('a dry bed gives none', traced(waterOf(channel(R.min * 0.9))).p.length === 0);
  // a short trickle (three cells) is a flicker, not a brook
  check('a trickle three cells long gives none', traced(waterOf((x, y) => y === 20 && x >= 10 && x <= 12 ? [f1, 0] : [0, 0])).p.length === 0);

  // § Shores 3 (Build 49): a lone brook under RIVER_LINE.alone cells on a flat draws nothing; the same brook running
  // into a lake draws, and so does one as long as RIVER_LINE.alone
  const brook = (len, x0 = 20) => (x, y) => y === 20 && x >= x0 && x < x0 + len ? [f1, 0] : [0, 0];
  check('a lone 6-cell brook on a flat draws nothing', traced(waterOf(brook(6))).p.length === 0);
  check(`a lone brook ${R.alone} cells long draws`, traced(waterOf(brook(R.alone))).p.length > 0);
  const pond = Float32Array.from({ length: N }, (_, i) => i % n >= 26 && i % n <= 34 && Math.abs(Math.floor(i / n) - 20) <= 4 ? C.WATER_SHOW * 3 : 0);
  check('the same 6-cell brook running into a lake draws', traced(waterOf(brook(7), pond)).p.length > 0);
  check('… and one running off the map edge', traced(waterOf(brook(6, n - 6))).p.length > 0);
  const tribs = (x, y) => y === 30 && x >= 4 && x <= 59 ? [f1 * 3, 0] : x === 30 && y >= 24 && y < 30 ? [0, f1] : [0, 0];
  const tp = traced(waterOf(tribs)).p; let offRow = 0;
  for (let i = 0; i < tp.length; i += 7) if (tp[i + 1] < 29.5) offRow++;
  check('… and one joining a stronger river', offRow > 0, offRow + ' pieces off the river');

  // § a river ends at a lake's shore: none of its pieces inside the open water
  const lakeDepth = Float32Array.from({ length: N }, (_, i) => i % n >= 40 ? C.WATER_SHOW * 3 : 0);
  const into = traced(waterOf(channel(f1), lakeDepth)).p;
  let inLake = 0, xm = 0;
  for (let i = 0; i < into.length; i += 7) { xm = Math.max(xm, into[i], into[i + 4]); if (into[i] > 41 || into[i + 4] > 41) inLake++; }
  check('a river ends at the lake it runs into', into.length > 0 && inLake === 0 && xm >= 39, `reaches x ${xm}, ${inLake} pieces in the lake`);

  // § a winding river traced whole or block by block gives the same pieces (none lost or doubled at block edges)
  const wind = (x, y) => { const c = 32 + 9 * Math.sin(x / 7); return Math.abs(y - Math.round(c)) === 0 ? [f1 * (1 + x / 40), f1 * Math.cos(x / 7) * 1.2] : Math.abs(y - c) < 1.6 ? [f1 * 0.4, 0] : [0, 0]; };
  const key = (p, i) => Array.from(p.slice(i, i + 7), v => v !== v ? 'n' : v.toFixed(4)).join(',');
  const set = p => { const a = []; for (let i = 0; i < p.length; i += 7) a.push(key(p, i)); return a.sort().join('|'); };
  const whole = traced(waterOf(wind), n).p, blocks = traced(waterOf(wind), 16).p;
  check('a winding river is the same traced whole or block by block', whole.length > 70 && set(whole) === set(blocks), `${whole.length / 7} and ${blocks.length / 7} pieces`);

  // § only blocks near a change in the flow are retraced, and the same water again retraces none
  const w0 = waterOf(wind), sh = S.makeShores(n); S.setWater(sh, w0, true); pieces(sh);
  const before = sh.rcache.slice(), w1 = waterOf((x, y) => x >= 56 ? [0, 0] : wind(x, y)); // the river's last cells dry
  S.setWater(sh, w1);
  const queued = sh.queue.length; let boxes = 0;
  while (sh.queue.length) if (S.stepShores(sh, 1)) boxes++;
  const kept = sh.rcache.filter((c, k) => c === before[k]).length;
  check('the river drying at its end retraces only the blocks there', queued > 0 && queued <= 6 && boxes > 0 && kept >= sh.rcache.length - 6, `queued ${queued}, redrawn ${boxes}, kept ${kept} of ${sh.rcache.length}`);
  check('the same flow again retraces nothing', S.setWater(sh, waterOf((x, y) => x >= 56 ? [0, 0] : wind(x, y))) === 0 && sh.queue.length === 0);
  // a load: the depth comes back before any flow; the rivers keep their lines until the next flow
  const kept2 = pieces(sh).length; S.setWater(sh, { depth: w1.depth, flow: null, fx: null, fy: null });
  check('a water with no flow yet (after a load) keeps the river lines', pieces(sh).length === kept2 && kept2 > 0);

  // § in the game: rivers traced and drawn at the opening zoom, no errors
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return out.concat([{ name: 'playwright is available', ok: false }]); }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } }), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.goto(srv.url + '?seed=14&new=1');
    await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 15000 });
    await page.evaluate(() => { window.__ws.game.clock.seasons = 4 * 6 + 0.3; }); // Year 7, spring
    const piecesIn = () => { let k = 0; for (const c of window.__ws.shores.rcache) if (c) k += c.length / 7; return k; };
    await page.waitForFunction(`(${piecesIn})() > 300`, null, { timeout: 20000 }).catch(() => {});
    const info = await page.evaluate(`({ pieces: (${piecesIn})() })`);
    check('in the game the rivers get lines', info.pieces > 300, info.pieces + ' pieces');
    await page.waitForTimeout(500);
    check('in the game: no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
