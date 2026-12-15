// Snowmelt 1 (Build 82, systems/snowmelt.md, D-258): winter's rain on high ground lies as snow, none on the low ground;
// through spring it melts into the streams, low ground first, all gone by summer; every drop is kept, batching changes
// nothing, a save keeps the snow (format 12) and a format-11 save loads with none; the map draws it white, stippled.
// Each fails on 0.3.81 (no sim/snow.js, no snow in stepWater, SAVE_FORMAT 11).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  let S;
  try { S = await import('../src/sim/snow.js'); } catch (e) { check('sim/snow.js exists', false, e.message); return out; }
  const SS = C.WATER_STEPS_PER_SEASON, Y = 4 * SS;

  // § share by height
  check('no snow below the line, all above it, a share between', S.snowShare(C.SNOW_LINE[0] - 0.01) === 0 && S.snowShare(C.SNOW_LINE[1] + 0.01) === 1 && Math.abs(S.snowShare((C.SNOW_LINE[0] + C.SNOW_LINE[1]) / 2) - 0.5) < 1e-9);
  check('the heights melt last', S.goneBy(C.SNOW_LINE[1]) > S.goneBy(C.SNOW_LINE[0]) && S.goneBy(1) <= SS && S.goneBy(0) > 0);

  // § a slope from a peak to the mouth, through a year with a seed (seed 1's first years are never wet or dry)
  const n = 32, N = n * n, slope = new Float32Array(N);
  for (let i = 0; i < N; i++) slope[i] = 0.9 - 0.6 * Math.floor(i / n) / (n - 1); // top row 0.9, bottom row 0.3
  const hi = 2 * n + 16, lo = (n - 3) * n + 16;
  const w = W.makeWater(n, 1);
  W.advanceWater(w, slope, 3 * SS); // spring, summer, autumn: no snow
  check('no snow lies before winter', !w.snow);
  W.advanceWater(w, slope, SS); // winter
  check('after winter snow lies on the heights', !!w.snow && w.snow[hi] > 0.9 * SS * C.RAIN[3] * C.RAIN_SCALE, w.snow && w.snow[hi].toExponential(2));
  check('... and none on the low ground', !!w.snow && w.snow[lo] === 0);
  check('the snow is kept in the valley total', Math.abs(W.waterTotal(w) - (w.rainIn - w.evaporated - w.outflow)) < 1e-6 * w.rainIn);
  const peak = w.snow ? w.snow[hi] : 0, mid = (C.SNOW_LINE[0] + 0.02 - 0.9) / -0.6 * (n - 1), midCell = Math.ceil(mid) * n + 16;
  W.advanceWater(w, slope, Math.ceil(SS * C.SNOW_GONE[0]) + 1); // early spring: the foot of the line is bare, the top is not
  check('early in spring the line\'s foot is bare and the heights still white', !!w.snow && w.snow[midCell] === 0 && w.snow[hi] > 0 && w.snow[hi] < peak, w.snow && `${w.snow[midCell]} ${w.snow[hi]}`);
  W.advanceWater(w, slope, SS - Math.ceil(SS * C.SNOW_GONE[0]) - 1);
  check('by summer all the snow has melted', !w.snow || w.snow.every(v => v === 0));
  check('melt keeps every drop', Math.abs(W.waterTotal(w) - (w.rainIn - w.evaporated - w.outflow)) < 1e-6 * w.rainIn);

  // § melt feeds the stream: the same valley at winter's end, with its snow and with the snow taken away; the melt
  // leaves by the mouth through spring and summer
  {
    const a = W.makeWater(n, 1); W.advanceWater(a, slope, Y); // to the end of the first winter
    const b = { ...a, depth: a.depth.slice(), out: a.out.map(o => o.slice()), fx: a.fx.slice(), fy: a.fy.slice(), surf: null, snow: null };
    const held = a.snow ? a.snow.reduce((s, v) => s + v, 0) : 0, o0 = a.outflow;
    W.advanceWater(a, slope, SS); W.advanceWater(b, slope, SS);
    const more = (a.outflow - o0) - (b.outflow - o0);
    W.advanceWater(a, slope, SS); W.advanceWater(b, slope, SS);
    const both = (a.outflow - o0) - (b.outflow - o0);
    check('the melt runs off: more leaves the mouth in spring, and most of the snow by summer\'s end', held > 0 && more > 0.2 * held && both > 0.8 * held, `${held.toFixed(4)} held, ${more.toFixed(4)} more in spring, ${both.toFixed(4)} by summer's end`);
  }
  // § batching: one step at a time or a year at once gives the same snow
  {
    const a = W.makeWater(n, 3), b = W.makeWater(n, 3);
    W.advanceWater(a, slope, Y + 10);
    for (let k = 0; k < Y + 10; k++) W.advanceWater(b, slope, 1);
    check('batching changes nothing', !!a.snow && a.snow.every((v, i) => v === b.snow[i]) && a.depth.every((v, i) => v === b.depth[i]));
  }
  check('no seed (bare tests) means no snow', (() => { const z = W.makeWater(n, 0); W.advanceWater(z, slope, Y); return !z.snow; })());

  // § save: format 12 keeps the snow; a format-11 save loads with none
  {
    const Sv = await import('../src/sim/save.js'), { makeTerrain } = await import('../src/sim/terrain.js');
    const t = makeTerrain(7, 16), m = 256, w2 = { steps: 99, depth: new Float32Array(m), snow: new Float32Array(m) };
    for (let i = 0; i < m; i++) w2.snow[i] = (i % 7) * 5e-5;
    const text = Sv.makeSave(t, { seasons: 3.5, speed: 1, paused: false }, w2), back = Sv.readSave(text);
    check(`the save format is 12 or later (SAVE_FORMAT ${C.SAVE_FORMAT})`, C.SAVE_FORMAT >= 12 && JSON.parse(text).format === C.SAVE_FORMAT);
    check('a save round-trips the snow', !back.error && !!back.water.snow && back.water.snow.every((v, i) => Math.abs(v - w2.snow[i]) < 1e-6), back.error);
    const v11 = JSON.parse(text); v11.format = 11; delete v11.water.snow;
    const up = Sv.readSave(JSON.stringify(v11));
    check('a format-11 save loads with its water and no snow', !!Sv.UPGRADES[11] && !up.error && up.water.snow === null && up.water.steps === 99, up.error);
    const bad = JSON.parse(text); bad.water.snow = '!!!';
    const br = Sv.readSave(JSON.stringify(bad));
    check('broken snow is dropped alone, the water kept', !br.error && br.water.snow === null && !!br.water.depth);
    const none = JSON.parse(Sv.makeSave(t, { seasons: 1, speed: 1, paused: false }, { steps: 9, depth: new Float32Array(m) }));
    check('a valley with no snow saves none', none.water.snow === null);
  }
  // § the worker carries the snow both ways
  {
    const { makeWaterHost } = await import('../src/sim/worker.js'), { makeTerrain } = await import('../src/sim/terrain.js');
    const t = makeTerrain(2, 32), h = makeWaterHost(), sn = new Float32Array(32 * 32).fill(1e-4);
    h({ type: 'init', size: 32, seed: 2, height: t.height, steps: 3 * SS + 5, snow: sn });
    const r = h({ type: 'steps', n: 1 });
    check('a loaded valley keeps its snow, and each reply carries it', !!r.snow && r.snow.length === 32 * 32 && r.snow.every(v => v >= 1e-4 - 1e-9));
  }
  // § drawing: white with a blue stipple, only on dry land with snow
  {
    const R = await import('../src/render/water.js'), size = 8, img = { data: new Uint8ClampedArray(size * size * 4) };
    const depth = new Float32Array(size * size), flow = new Float32Array(size * size), snow = new Float32Array(size * size).fill(C.SNOW_FULL);
    snow[size * 3 + 3] = 0; depth[size * 5 + 5] = 1; // a bare cell; a lake cell
    R.renderWater(img, size, depth, flow, { spring: 0, autumn: 0, frost: 0, snow });
    const px = i => Array.from(img.data.slice(i * 4, i * 4 + 4)), white = px(size * 1 + 1), dot = px(0);
    check('snow is paper white, nearly opaque where deep', white[0] === C.SNOW_WHITE[0] && white[3] === Math.round(255 * C.SNOW_ALPHA[1]), white.join());
    check('a stipple dot every few cells, in a quincunx', dot[0] === C.SNOW_DOT[0] && px(C.SNOW_DOT_EVERY)[0] === C.SNOW_DOT[0] && px(size * C.SNOW_DOT_EVERY + C.SNOW_DOT_EVERY / 2)[0] === C.SNOW_DOT[0] && px(size * C.SNOW_DOT_EVERY)[0] === C.SNOW_WHITE[0]);
    check('bare ground and lakes take no snow', px(size * 3 + 3)[3] === 0 && px(size * 5 + 5)[0] !== C.SNOW_WHITE[0]);
  }
  check('snow numbers are in range', C.SNOW_LINE[0] < C.SNOW_LINE[1] && C.SNOW_GONE[0] > 0 && C.SNOW_GONE[1] <= 1 && C.SNOW_SHOW < C.SNOW_FULL);
  return out;
}
module.exports = { run };
