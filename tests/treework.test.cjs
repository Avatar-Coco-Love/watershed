// The tree marks (ui/treework.js, Build 59: moved out of main.js with no change in play). Headless: trees from the
// Worker are taken only with the last stroke's seq and no stroke in hand; only blocks whose marks crossed a
// FOREST_MARK_STEP are queued, each once; off-screen blocks are dropped; one block is relined a frame. The browser
// path is in forest*.test.cjs and fire.test.cjs.
async function run() {
  const C = await import('../src/config.js');
  const { makeTreeWork, marksOf, markStep } = await import('../src/ui/treework.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const n = 64, N = n * n, ch = C.CONTOUR_CHUNK, S = C.FOREST_MARK_STEP;
  const forest = { cover: new Float32Array(N).fill(S * 0.2), age: new Uint8Array(N), dead: new Float32Array(N) };
  const relined = []; let shown = () => true;
  const tw = makeTreeWork(forest, n, { onScreen: b => shown(b), relines: b => relined.push(b) });
  check('marks start as drawn from the trees, nothing queued', tw.queue.length === 0 && tw.drawn.every((m, i) => m === markStep(forest.cover[i])));
  check('marksOf matches markStep per cell', marksOf({ cover: Float32Array.of(0, S * 0.99, S, S * 2.5) }).join() === '0,0,1,2');
  check('a wetland cell adds 128 to its marks (marsh tufts), a cell soaked under WETLAND_YEARS does not',
    marksOf({ cover: Float32Array.of(S, S, 0, 0), wet: Int8Array.of(C.WETLAND_YEARS, C.WETLAND_YEARS - 1, -1, 0) }).join() === '129,1,128,0');
  // Grown trees: three cells far apart crossed a step, one grew but stayed in its step.
  const cover = forest.cover.slice(), far = [0, N - 1, Math.floor(n / 2) * n + 3];
  for (const i of far) cover[i] = S * 1.5;
  const tiny = 5 * n + n - 5; cover[tiny] = S * 0.9;
  const r = seq => ({ seq, cover: cover.slice(), age: new Uint8Array(N).fill(3), dead: new Float32Array(N) });
  check('a reply from an older stroke is set aside', !tw.take(r(1), 2, false) && forest.cover[0] !== cover[0] && tw.queue.length === 0);
  check('a reply while a stroke is in hand is set aside', !tw.take(r(2), 2, true) && forest.cover[0] !== cover[0]);
  check('the last stroke\'s reply is taken, cover, age and dead', tw.take(r(2), 2, false) && forest.cover[0] === cover[0] && forest.age[0] === 3 && forest.dead.length === N);
  const block = i => Math.floor(i / n / ch) * ch * 1000 + Math.floor((i % n) / ch) * ch, blocks = new Set(far.map(block));
  check('only blocks whose marks crossed a step are queued', tw.queue.length === blocks.size && tw.queue.every(b => blocks.has(b.y0 * 1000 + b.x0)) && !blocks.has(block(tiny)), JSON.stringify(tw.queue));
  check('the new marks count as drawn', far.every(i => tw.drawn[i] === 1));
  tw.add([{ x0: 0, y0: 0, x1: ch - 1, y1: ch - 1 }]);
  check('a block already queued is not queued again', tw.queue.length === blocks.size);
  tw.move();
  check('a frame relines one block, first in first out', relined.length === 1 && relined[0].x0 === 0 && relined[0].y0 === 0 && tw.queue.length === blocks.size - 1);
  shown = b => b.x0 === 0 && b.y0 === 0; tw.add([{ x0: 0, y0: 0, x1: ch - 1, y1: ch - 1 }]); // behind two off-screen blocks
  tw.prune();
  check('off-screen blocks at the head are dropped, the one on screen kept', tw.queue.length === 1 && tw.queue[0].x0 === 0 && tw.queue[0].y0 === 0, JSON.stringify(tw.queue));
  tw.move(); tw.move();
  check('the queue empties', tw.queue.length === 0 && relined.length === 2);
  tw.clear(far[0]);
  check('a burned cell\'s marks count as gone', tw.drawn[far[0]] === 0);
  forest.cover[7] = S * 3; tw.planted({ x0: 7, y0: 0, x1: 7, y1: 0 });
  check('a Plant dab notes its box as drawn, nothing queued', tw.drawn[7] === 3 && tw.queue.length === 0);
  forest.cover.set(cover); tw.reset();
  check('a stroke taken back redraws the marks from the trees', tw.drawn[7] === 0 && tw.drawn[far[0]] === 1 && tw.drawn !== null);
  return out;
}
module.exports = { run };
