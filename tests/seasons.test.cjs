// Seasons on the map, slice 1 (Build 32, spec docs/systems/seasons.md): the woods turn amber and rust through autumn,
// frost whitens the land in winter (most on the heights, least under a wood), and still lakes pale toward ice while
// rivers keep their ink. Nothing shows in spring or summer, and a map drawn without a season looks as before.
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const { ramp, seasonLook } = await import('../src/render/seasons.js');
  const { renderWater } = await import('../src/render/water.js');

  // § when: the looks by moment of the year (seasons since the start: 0 spring, 1 summer, 2 autumn, 3 winter)
  const at = s => { const l = seasonLook(s); return `${l.autumn.toFixed(2)}/${l.frost.toFixed(2)}`; };
  check('a ramp rises, holds and falls', ramp(0, [1, 2, 3, 4]) === 0 && ramp(1.5, [1, 2, 3, 4]) === 0.5 && ramp(2.5, [1, 2, 3, 4]) === 1 && ramp(3.75, [1, 2, 3, 4]) === 0.25);
  const spring = seasonLook(0.5), summer = seasonLook(1.4), autumn = seasonLook(2.5), winter = seasonLook(3.5);
  check('spring and mid-summer show neither', spring.autumn + spring.frost + summer.autumn + summer.frost === 0, `${at(0.5)} ${at(1.4)}`);
  check('mid-autumn: the woods fully turned, no frost yet', autumn.autumn === 1 && autumn.frost === 0, at(2.5));
  check('mid-winter: full frost, the leaves gone', winter.frost === 1 && winter.autumn === 0, at(3.5));
  check('frost lingers into the first days of spring, then thaws', seasonLook(4.05).frost > 0 && seasonLook(4.3).frost === 0 && seasonLook(100.05).frost > 0, `${at(4.05)} ${at(4.3)}`);
  check('every year looks the same at the same moment', at(2.6) === at(2.6 + 4 * 37) && at(3.4) === at(3.4 + 4 * 211));

  // § on the sheet: a 4-cell row: a low bare cell, a high bare cell, a closed wood (low), a still lake; then a river.
  const n = 8, N = n * n, depth = new Float32Array(N), flow = new Float32Array(N), height = new Float32Array(N), cover = new Float32Array(N);
  const LOW = 0, HIGH = 1, WOOD = 2, LAKE = 3 * n + 3, RIVER = 7 * n + 1; // the lake: a 3×3 pool, centre (3, 3)
  height[HIGH] = 0.9; cover[WOOD] = 1;
  for (let y = 2; y <= 4; y++) for (let x = 2; x <= 4; x++) depth[y * n + x] = C.WATER_DEEP;
  flow[RIVER] = C.RIVER_FULL;
  const paint = look => { const img = { data: new Uint8ClampedArray(N * 4) }; renderWater(img, n, depth, flow, look && { ...look, height, cover }); return img.data; };
  const px = (d, i) => [...d.slice(i * 4, i * 4 + 4)];
  const plain = paint(null), sum = paint(summer), aut = paint(autumn), win = paint(winter);
  check('without a season, or in summer, the sheet is just the water', plain.every((v, k) => v === sum[k]) && px(plain, LOW)[3] === 0 && px(plain, WOOD)[3] === 0);
  const w = px(aut, WOOD);
  check('autumn: a wood gets a warm wash (red over blue), bare land none', w[3] > 100 && w[0] > w[2] + 80 && px(aut, LOW)[3] === 0, px(aut, WOOD).join());
  const fl = px(win, LOW), fh = px(win, HIGH), fw = px(win, WOOD);
  check('winter: frost whitens the land, the heights more than the low ground', fl[3] > 0 && fh[3] > fl[3] * 2 && fh[0] > 240, `low ${fl[3]}, high ${fh[3]}`);
  check('winter: a wood keeps off most of the frost', fw[3] < fl[3], `wood ${fw[3]}, open ${fl[3]}`);
  const lk = px(win, LAKE), lk0 = px(plain, LAKE), rv = px(win, RIVER), rv0 = px(plain, RIVER);
  check('winter: a still lake pales toward ice; a river keeps its ink', lk[0] > lk0[0] + 40 && lk[3] === lk0[3] && rv.join() === rv0.join(), `lake ${lk0.join()} → ${lk.join()}`);
  // § kept between repaints: the wash is rebuilt when the trees come back (a new cover array), not only when the look moves.
  const felled = new Float32Array(N), img = { data: new Uint8ClampedArray(N * 4) };
  renderWater(img, n, depth, flow, { ...winter, height, cover: felled });
  check('a wood felled since the last repaint frosts like open land at once', img.data[WOOD * 4 + 3] === fl[3], `${img.data[WOOD * 4 + 3]} vs ${fl[3]}`);
  return out;
}
module.exports = { run };
