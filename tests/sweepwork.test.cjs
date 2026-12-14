// The water sweep (ui/sweep.js, Build 51: moved out of main.js with no change in play). Headless: a sweep paints a
// sheet in WATER_SWEEP_BANDS bands that end exactly as one whole paint, copies only what changed, and says when it ends.
// The browser path is in sweep.test.cjs.
async function run() {
  const C = await import('../src/config.js');
  const { makeSweep } = await import('../src/ui/sweep.js');
  const { renderWater, renderDepthSheet } = await import('../src/render/water.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const n = 64, N = n * n, rnd = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  const water = { steps: 10, depth: Float32Array.from({ length: N }, (_, i) => rnd(i, 1) < 0.3 ? rnd(i, 2) * 0.05 : 0), flow: null };
  const img = { data: new Uint8ClampedArray(N * 4) }, puts = [], composed = [], damaged = [], done = [];
  const ctx = { putImageData: (_im, _x, _y, x, y, w, h) => puts.push({ x, y, w, h }) };
  const sw = makeSweep({ size: n, img, ctx, compose: (x, y, w, h) => composed.push({ x, y, w, h }), damage: b => damaged.push(b), done: wt => done.push(wt) });
  check('nothing is under way at first', !sw.job && !sw.shown);
  sw.start({ sheet: 'map', water, soil: {}, look: null });
  check('a started sweep shows its water', sw.job && sw.job.row === 0 && sw.shown === water);
  let bands = 0; while (sw.job && bands < 1000) { sw.band(); bands++; }
  check('a sweep takes WATER_SWEEP_BANDS frames', bands === C.WATER_SWEEP_BANDS, String(bands));
  const whole = renderWater({ data: new Uint8ClampedArray(N * 4) }, n, water.depth, new Float32Array(N), null);
  check('the sheet swept in bands is the sheet painted whole', img.data.every((v, i) => v === whole.data[i]));
  check('its end is heard once, with its water', done.length === 1 && done[0] === water);
  check('each changed box is copied, composed and redrawn', puts.length > 0 && puts.length === composed.length && composed.length === damaged.length);
  const before = puts.length;
  sw.start({ sheet: 'map', water, soil: {}, look: null }); sw.finish();
  check('the same water again copies nothing', puts.length === before && sw.box === null && done.length === 2);
  sw.start({ sheet: 'water', water, soil: {}, look: null }); sw.band();
  check('on the water sheet a band is redrawn whole across', sw.box && sw.box.x0 === 0 && sw.box.x1 === n - 1 && sw.job.row === Math.ceil(n / C.WATER_SWEEP_BANDS));
  sw.finish();
  const depth = renderDepthSheet({ data: new Uint8ClampedArray(N * 4) }, n, water.depth);
  // dry cells only clear their alpha, so the colour under a clear pixel doesn't count
  check('finish paints the rest at once', !sw.job && img.data.every((v, i) => v === depth.data[i] || depth.data[i - (i % 4) + 3] === 0 && i % 4 !== 3));
  img.data.fill(7); sw.put(2, 3, 4, 5);
  const px = new Uint32Array(img.data.buffer);
  check('put copies a box and notes it as drawn', puts[puts.length - 1].x === 2 && sw.drawn[3 * n + 2] === px[0] && sw.drawn[0] !== px[0]);
  return out;
}
module.exports = { run };
