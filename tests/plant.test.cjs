// The Plant dab (ui/plant.js, Build 98: moved out of main.js with no change in play). Headless: a dab on good soil
// plants, is kept, tells the marks, repaints the Forest sheet only when it shows, and relines; a dab on rock or under
// open water plants nothing and is not kept; release sends the dabs once; a stroke taken back drops them; `takesAt`
// reads a screen point through the view. The browser path is in forest*.test.cjs and brush.test.cjs.
async function run() {
  const C = await import('../src/config.js');
  const { makeForest, drownDepth } = await import('../src/sim/forest.js');
  const { makePlant } = await import('../src/ui/plant.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const n = 32, N = n * n, forest = makeForest(n);
  const soil = { depth: new Float32Array(N).fill(C.SOIL_BARE * 4) };
  for (let y = 0; y < n; y++) for (let x = 0; x < 8; x++) soil.depth[y * n + x] = 0; // rock on the left
  const wt = { depth: new Float32Array(N) };
  for (let y = 0; y < n; y++) for (let x = 24; x < n; x++) wt.depth[y * n + x] = drownDepth() * 2; // a lake on the right
  let water = null, shown = false;
  const planted = [], painted = [], relined = [];
  const p = makePlant(forest, n, { soil, water: () => water, planted: b => planted.push(b), forestShown: () => shown,
    paintForest: b => painted.push(b), relines: b => relined.push(b) });
  const box = p.dab(16, 16, 3, C.PLANT_TAP);
  check('a dab on good soil plants and returns its box', !!box && forest.cover[16 * n + 16] > 0, JSON.stringify(box));
  check('it is kept, tells the marks and relines', p.dabs.length === 1 && planted.length === 1 && relined.length === 1);
  check('the Forest sheet is not repainted when it does not show', painted.length === 0);
  water = wt; shown = true;
  p.dab(14, 14, 2, C.PLANT_TAP);
  check('with the Forest sheet showing and water in, the dab repaints it', painted.length === 1);
  check('a dab on rock plants nothing and is not kept', p.dab(3, 16, 2, C.PLANT_TAP) === null && p.dabs.length === 2);
  check('a dab under open water plants nothing', p.dab(28, 16, 2, C.PLANT_TAP) === null && p.dabs.length === 2);
  const sent = [], link = { plant: d => sent.push(d) };
  p.send(link); p.send(link);
  check('release sends the stroke\'s dabs once, in one message', sent.length === 1 && sent[0].length === 2 && p.dabs.length === 0);
  p.dab(16, 16, 3, C.PLANT_TAP); p.clear(); p.send(link);
  check('a stroke taken back drops its dabs', sent.length === 1);
  const view = { x: 100, y: 50, side: n * 10 }, at = (x, y) => p.takesAt(view, view.x + (x + 0.5) * 10, view.y + (y + 0.5) * 10);
  check('takesAt: good soil yes, rock no, open water no, off the map no',
    at(16, 16) && !at(3, 16) && !at(28, 16) && !p.takesAt(view, 90, 60) && !p.takesAt(view, view.x + view.side + 1, 60));
  return out;
}
module.exports = { run };
