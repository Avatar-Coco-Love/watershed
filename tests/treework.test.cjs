// The tree marks (ui/treework.js, Build 59: moved out of main.js with no change in play). Headless: trees from the
// Worker are taken only with the last stroke's seq and no stroke in hand; only blocks whose marks crossed a
// FOREST_MARK_STEP are queued, each once; off-screen blocks are dropped; one block is relined a frame. Build 77: blocks
// whose marks show as they are are passed over, and a long queue joins blocks side by side. The browser path is in
// forest*.test.cjs and fire.test.cjs.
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
  // § Build 77: blocks queued for the trees whose marks show as they are now are passed over; a long queue joins
  // the blocks beside the head within TREE_JOIN blocks a side.
  {
    const n = 128, N = n * n, per = n / ch, fo = { cover: new Float32Array(N), age: new Uint8Array(N), dead: new Float32Array(N) };
    let keys = new Map(); const got = [];
    const key = b => keys.get(b.y0 * 1000 + b.x0) || 0;
    const w = makeTreeWork(fo, n, { onScreen: () => true, relines: b => got.push(b), marks: key });
    const all = () => { const out = []; for (let by = 0; by < per; by++) for (let bx = 0; bx < per; bx++) out.push({ x0: bx * ch, y0: by * ch, x1: bx * ch + ch - 1, y1: by * ch + ch - 1, trees: true }); return out; };
    w.add(all().slice(0, 2));
    w.move();
    check('with a short queue one block is relined a frame', got.length === 1 && got[0].x1 - got[0].x0 === ch - 1 && w.queue.length === 1);
    w.move(); w.stroked(null);
    check('relined blocks are known once stroked', w.known === 2);
    got.length = 0; w.add(all().slice(0, 2)); w.move();
    check('a block whose marks show as they are is passed over, all in one frame', got.length === 0 && w.queue.length === 0 && w.passed === 2);
    keys.set(0, 7); w.add(all().slice(0, 2)); w.move();
    check('a block whose marks changed is relined', got.length === 1 && got[0].x0 === 0 && got[0].y0 === 0 && w.passed === 2);
    w.stroked({ x0: 0, y0: 0, x1: ch - 1, y1: ch - 1 });
    w.queue.length = 0; got.length = 0; w.add([{ ...all()[0], trees: false }]); w.move();
    check('anything else queued on a block makes it a must', got.length === 1);
    w.stroked({ x0: ch, y0: 0, x1: ch, y1: 0 });
    check('a stroke over part of a block forgets its marks', w.known === 1);
    w.queue.length = 0; w.add([{ ...all()[0], trees: true }]); w.add([{ x0: 0, y0: 0, x1: ch - 1, y1: ch - 1 }]); got.length = 0; w.move();
    check('a block queued for the trees, then for something else, is relined', got.length === 1);
    w.stroked(null); keys = new Map(all().map((b, k) => [b.y0 * 1000 + b.x0, k + 1]));
    got.length = 0; w.add(all()); w.move();
    const j = got[0], side = C.TREE_JOIN * ch;
    check('a long queue joins the blocks beside the head into one box TREE_JOIN blocks a side',
      got.length === 1 && j.x0 === 0 && j.y0 === 0 && j.x1 === side - 1 && j.y1 === side - 1 && w.queue.length === per * per - C.TREE_JOIN ** 2, JSON.stringify(j));
    w.stroked(j); keys.set(ch * 1000 + ch, 999); w.queue.length = 0; got.length = 0;
    w.add([...all().filter(b => b.x0 < side && b.y0 < side), ...all().filter(b => b.x0 >= 2 * side)]); w.move();
    check('joined blocks whose marks show as they are are passed over, the box shrinks to those that changed',
      got.length === 1 && got[0].x0 === ch && got[0].y0 === ch && got[0].x1 === 2 * ch - 1 && got[0].y1 === 2 * ch - 1, JSON.stringify(got[0]));
    w.queue.length = 0; w.add(all()); w.queue.splice(1, per * per); got.length = 0;
    const p0 = w.passed; w.take({ seq: 1, cover: fo.cover, age: fo.age, dead: fo.dead }, 1, false); w.move();
    check('new trees forget the marks relined but not yet stroked', got.length === 0 && w.passed === p0 + 1);
  }
  {
    const { marksKey, findAllMarks } = await import('../src/render/forest.js');
    const n = 64, N = n * n, fo = { size: n, cover: new Float32Array(N).fill(0.5), age: new Uint8Array(N), dead: new Float32Array(N) };
    const view = { x: 0, y: 0, side: 256 }, box = { x0: 16, y0: 16, x1: 31, y1: 31 }, k0 = marksKey(fo, null, view, box);
    const m = findAllMarks(fo, null, view, 64, 64, 128, 128).trees, i = Math.floor(m[1] / 4) * n + Math.floor(m[0] / 4);
    const far = fo.cover.slice(); far[2 * n + 2] = 1; const k1 = marksKey({ ...fo, cover: far }, null, view, box);
    const near = fo.cover.slice(); near[i] = 0; const k2 = marksKey({ ...fo, cover: near }, null, view, box);
    check('marksKey: the same for the same marks, changed when a mark in the block goes', k0 === k1 && k0 !== k2 && k0 === marksKey(fo, null, view, box), `${k0} ${k1} ${k2}`);
  }
  return out;
}
module.exports = { run };
