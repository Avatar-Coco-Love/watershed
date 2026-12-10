// Fire 2 (Build 31, spec docs/systems/fire.md § what a burn leaves): a fresh scar takes seed from a neighbouring wood
// FIRE_RESEED times as readily for FIRE_RESEED_YEARS years, then as any bare ground; the Forest sheet hatches scars in
// charcoal (dark under FIRE_SCAR_YEARS, faint to FIRE_SCAR_FAINT, then none) across the greens.
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const Fo = await import('../src/sim/forest.js');
  const { renderForestSheet } = await import('../src/render/forest.js');

  // § regrowth: a row of closed wood (y = 0) above a row of bare soil (y = 1). Half the bare row is a scar of the given
  // age (burn), half never burned. Count saplings that take on each half over many seeds, one year each.
  const N = 64;
  function seedings(burn) {
    let scar = 0, plain = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const fo = Fo.makeForest(N), soil = { depth: new Float32Array(N * N).fill(0.01), moist: new Float32Array(N * N) };
      for (let x = 0; x < N; x++) { fo.cover[x] = 0.3; fo.age[x] = 40; if (x < N / 2) fo.burn[N + x] = burn; }
      Fo.yearForest(fo, soil, null, null, seed, 7);
      for (let x = 1; x < N - 1; x++) if (fo.cover[N + x] > 0) { if (x < N / 2) scar++; else plain++; }
    }
    return { scar, plain };
  }
  const fresh = seedings(2 + 5), old = seedings(2 + C.FIRE_RESEED_YEARS), burning = seedings(1);
  const ratio = fresh.scar / fresh.plain;
  check(`a scar under ${C.FIRE_RESEED_YEARS} years takes seed about FIRE_RESEED (${C.FIRE_RESEED}) times as readily as bare ground`,
    Math.abs(ratio - C.FIRE_RESEED) < 0.25 * C.FIRE_RESEED, `${fresh.scar} vs ${fresh.plain} (×${ratio.toFixed(2)})`);
  check(`a scar ${C.FIRE_RESEED_YEARS} years old takes seed as bare ground does`, Math.abs(old.scar / old.plain - 1) < 0.2, `${old.scar} vs ${old.plain}`);
  check('a cell still burning gets no extra seed', Math.abs(burning.scar / burning.plain - 1) < 0.2, `${burning.scar} vs ${burning.plain}`);

  // § the Forest sheet: a grown wood with scars of four ages in four bands; read the pixels on and off the hatch lines.
  {
    const M = 30, fo = Fo.makeForest(M), soil = new Float32Array(M * M).fill(0.01), img = { data: new Uint8ClampedArray(M * M * 4) };
    fo.cover.fill(0.9); fo.age.fill(60);
    const ages = [3, C.FIRE_SCAR_YEARS + 5, C.FIRE_SCAR_FAINT + 5]; // years since the fire, by band of 10 rows
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) fo.burn[y * M + x] = x < 20 ? 2 + ages[(y / 10) | 0] : 0;
    renderForestSheet(img, M, fo, soil, null);
    const px = (x, y) => { const o = (y * M + x) * 4; return [img.data[o], img.data[o + 1], img.data[o + 2], img.data[o + 3]]; };
    const dark = p => p[0] < 60 && p[1] < 60;
    // (x + M − y) % 3 === 0 is on a hatch line; one step right is off it.
    const on = y => { for (let x = 0; x < 19; x++) if ((x + M - y) % 3 === 0) return [px(x, y), px(x + 1, y)]; };
    const [freshOn, freshOff] = on(4), [midOn] = on(14), [oldOn] = on(24), wood = px(25, 4);
    check('a fresh scar is hatched in charcoal across the greens (every third line, the greens between)',
      dark(freshOn) && freshOn[3] > 150 && !dark(freshOff) && freshOff[1] > freshOff[0], JSON.stringify({ freshOn, freshOff }));
    check(`a scar ${C.FIRE_SCAR_YEARS} to ${C.FIRE_SCAR_FAINT} years old has a fainter hatch`, dark(midOn) && midOn[3] < freshOn[3] && midOn[3] > 40, JSON.stringify(midOn));
    check(`past ${C.FIRE_SCAR_FAINT} years the scar is gone from the sheet`, !dark(oldOn) && oldOn[1] === wood[1], JSON.stringify({ oldOn, wood }));
  }
  return out;
}
module.exports = { run };
