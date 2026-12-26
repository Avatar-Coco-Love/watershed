// The worn land (ui/wornwork.js, Build 53: moved out of main.js with no change in play). Headless: worn land from the
// Worker is taken only with the last stroke's seq and no stroke in hand, only blocks moved past LAND_REDRAW_DELTA are
// queued, and LAND_REDRAW_BLOCKS of them redrawn a frame. The browser path is in erosion.test.cjs.
async function run() {
  const C = await import('../src/config.js');
  const { makeWornWork } = await import('../src/ui/wornwork.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const n = 64, N = n * n, chunk = C.CONTOUR_CHUNK;
  const terrain = { size: n, height: Float32Array.from({ length: N }, (_, i) => (i % n) / n) };
  const redrawn = [];
  const ww = makeWornWork(terrain, { redraw: b => { redrawn.push(b); ww.mark(b); } });
  check('nothing is queued at first', ww.worn === 0 && ww.queue.length === 0 && ww.drawn.every((v, i) => v === terrain.height[i]));
  // Worn land: three cells far apart moved well past the delta, one barely moved.
  const height = terrain.height.slice(), far = [0, n * (n - 1) + n - 1, Math.floor(n / 2) * n + 3];
  for (const i of far) height[i] += C.LAND_REDRAW_DELTA * 4;
  const tiny = 5 * n + n - 5; height[tiny] += C.LAND_REDRAW_DELTA / 2;
  check('a reply from an older stroke is set aside', !ww.take({ seq: 1, height }, 2, false) && ww.worn === 0 && terrain.height[0] !== height[0]);
  check('a reply while a stroke is in hand is set aside', !ww.take({ seq: 2, height }, 2, true) && ww.worn === 0 && terrain.height[0] !== height[0]);
  check('the last stroke\'s reply is taken', ww.take({ seq: 2, height }, 2, false) && ww.worn === 1 && terrain.height.every((v, i) => v === height[i]));
  const blocks = new Set(far.map(i => Math.floor(i / n / chunk) * chunk * 1000 + Math.floor((i % n) / chunk) * chunk));
  check('only blocks moved past the delta are queued', ww.queue.length === blocks.size && ww.queue.every(b => blocks.has(b.y0 * 1000 + b.x0)), JSON.stringify(ww.queue));
  ww.move();
  check('a frame redraws LAND_REDRAW_BLOCKS blocks', redrawn.length === Math.min(C.LAND_REDRAW_BLOCKS, blocks.size) && ww.queue.length === blocks.size - redrawn.length);
  let frames = 1; while (ww.queue.length && frames < 100) { ww.move(); frames++; }
  check('the queue empties', ww.queue.length === 0 && redrawn.length === blocks.size && frames === Math.ceil(blocks.size / C.LAND_REDRAW_BLOCKS));
  check('redrawn blocks are noted as drawn', far.every(i => ww.drawn[i] === height[i]) && ww.drawn[tiny] !== height[tiny]);
  check('the same land again queues nothing', ww.take({ seq: 2, height: height.slice() }, 2, false) && ww.queue.length === 0 && ww.worn === 2);

  // § fairness (B-034, Audit 130): at 10× more blocks move each season than are redrawn in one. Every block gets its turn, the
  // longest waiting first; on screen before off it, and those off it are not forgotten.
  {
    const all = (n / chunk) ** 2, seen = [], land = { size: n, height: new Float32Array(N) };
    const w = makeWornWork(land, { redraw: b => { seen.push(b.y0 * n + b.x0); w.mark(b); } });
    let h = land.height, seasons = 0;
    const season = (ww, frames) => { h = h.map(v => v + C.LAND_REDRAW_DELTA * 2); ww.take({ seq: 0, height: h }, 0, false); for (let k = 0; k < frames; k++) ww.move(); };
    const frames = Math.floor(all / 4 / C.LAND_REDRAW_BLOCKS), turns = all / (frames * C.LAND_REDRAW_BLOCKS);
    for (; seasons < turns; seasons++) season(w, frames);
    check('all the land moving every season, each block is redrawn in turn', new Set(seen).size === all && seen.length === all, `${new Set(seen).size} of ${all}`);
    const half = n / 2, on = [], off = [], z = makeWornWork({ size: n, height: new Float32Array(N) }, { onScreen: b => b.y0 >= half, redraw: b => { (b.y0 >= half ? on : off).push(b.y0 * n + b.x0); z.mark(b); } });
    season(z, 1);
    check('a frame redraws a block on screen first, and one off it', on.length === C.LAND_REDRAW_BLOCKS && off.length === C.LAND_REDRAW_BLOCKS, `${on.length} on, ${off.length} off`);
  }
  return out;
}
module.exports = { run };
