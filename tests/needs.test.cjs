// Salmon "what's missing" notes (Build 108, systems/salmon-notes.md, D-287). salmonNeed names the way where no stream
// reaches the mouth, shade on a bare stream that does, mud where shade stands on a silted bed, soon where gravel
// waits, none once a run comes; the autumn run sets it and the Worker sends it; the teller keeps the 3-year and
// 10-year rule, waits for anything else on the plate, shows nothing before Year 3, out of autumn and winter, or while
// fish came within SALMON_RETURN autumns. Build 128: rings share the teller and its gap, a run's end is told once with why, the
// next run is back. The words' fit at 320 px is checked in key.test. Fails on 0.3.107 (no salmonNeed) and 0.3.128 (rings, ends).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const Sa = await import('../src/sim/salmon.js');
  const W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js');
  const { makeNeeds, NEEDS, ENDS = {} } = await import('../src/ui/needs.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const { makeTreeWork } = await import('../src/ui/treework.js');

  // § a synthetic valley as tests/salmon.test.cjs: a stream down column 20 to the open bottom edge.
  const N = 60, cx = 30;
  const valley = ({ bottom = N - 1, wood = true, silt = 0 } = {}) => {
    const height = new Float32Array(N * N), water = W.makeWater(N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.4 - 0.002 * y + 0.004 * Math.abs(x - cx);
    for (let y = 0; y <= bottom; y++) { water.fy[y * N + cx] = C.RIVER_FLOW * 2; water.depth[y * N + cx] = 0.005; }
    const forest = Fo.makeForest(N), soil = { depth: new Float32Array(N * N).fill(0.01), siltYear: new Float32Array(N * N).fill(silt) };
    if (wood) forest.cover.fill(1);
    return { height, water, forest, soil };
  };
  const need = (v, run = 0) => Sa.salmonNeed(v.water, v.soil, v.forest, Sa.salmonWay(v.water, v.height, v.forest), run);
  check('no stream reaching the mouth: the way', need(valley({ bottom: 40 })) === 'way', need(valley({ bottom: 40 })));
  check('a bare stream that reaches the sea: shade', need(valley({ wood: false })) === 'shade', need(valley({ wood: false })));
  check('shade on a silted bed: mud', need(valley({ silt: 1 })) === 'mud', need(valley({ silt: 1 })));
  check('clean shaded gravel and no fish: soon', need(valley()) === 'soon', need(valley()));
  check('a run: no need', need(valley({ wood: false }), 20) === '');
  {
    const v = valley({ wood: false }); Sa.yearSalmon(v.forest, v.soil, v.height, v.water, 7, 3);
    check('the autumn run names the need', v.forest.need === 'shade', v.forest.need);
    const h = makeWaterHost(), t = valley({ bottom: 40 });
    h({ type: 'init', size: N, seed: 1, height: t.height, fx: t.water.fx, fy: t.water.fy, depth: t.water.depth });
    const r = h({ type: 'steps', n: 1 });
    check('the Worker sends the need (a word or empty)', typeof r.need === 'string');
    const fo = Fo.makeForest(N), tw = makeTreeWork(fo, N, { onScreen: () => false, relines: () => {} });
    tw.take({ seq: 0, cover: fo.cover, age: fo.age, dead: fo.dead, need: 'mud' }, 0, false);
    check('the main thread takes the need from a reply', fo.need === 'mud', fo.need);
    check('a new valley has no need yet, and it is not saved', Fo.makeForest(N).need === '');
  }
  // § the teller
  {
    const none = [0, 0, 0, 0, 0], at = (t, year, need, more = {}) => t.pick({ year, season: 2, need, salmon: none, busy: false, ...more });
    let t = makeNeeds();
    check('no note before Year 3', at(t, 2, 'way') === null && at(t, 3, 'way') === 'way');
    check('at most one note every 3 years', at(t, 4, 'shade') === null && at(t, 5, 'shade') === null && at(t, 6, 'shade') === 'shade');
    check('the same need again only after 10 years', at(t, 9, 'shade') === null && at(t, 15, 'shade') === null && at(t, 16, 'shade') === 'shade');
    t = makeNeeds();
    check('a changed need shows once 3 years allow', at(t, 3, 'way') === 'way' && at(t, 6, 'shade') === 'shade');
    t = makeNeeds();
    check('it waits for a hint, a first-time plate or another note, not counted as told', at(t, 4, 'way', { busy: true }) === null && t.told === '' && at(t, 4, 'way') === 'way');
    t = makeNeeds();
    check('not in spring or summer; autumn and winter', at(t, 4, 'way', { season: 0 }) === null && at(t, 4, 'way', { season: 1 }) === null && at(t, 4, 'way', { season: 3 }) === 'way');
    t = makeNeeds();
    check('not while fish came within SALMON_RETURN autumns', at(t, 8, 'shade', { salmon: [0, 20, 0, 0, 0] }) === null && at(makeNeeds(), 8, 'shade') === 'shade');
    check('no note for no need', at(makeNeeds(), 8, '') === null);
    check('each need has words under 80 letters', ['way', 'shade', 'mud', 'soon'].every(k => NEEDS[k] && NEEDS[k].length < 80));
  }
  // § Build 128: rings and needs in one teller, and the end of a run
  {
    const none = [0, 0, 0, 0, 0], run = [0, 20, 0, 0, 20], at = (t, year, need, more = {}) => t.pick({ year, season: 2, need, salmon: none, ring: false, busy: false, ...more });
    const ring = { ring: true }, fish = { salmon: run };
    let t = makeNeeds();
    check('a ring goes before the need: it says where', at(t, 5, 'soon', ring) === 'fishRing');
    check('a ring and a need share one gap', at(t, 6, 'soon', ring) === null && at(t, 7, 'soon') === null && at(t, 8, 'soon', ring) === 'soon');
    check('the ring again only after 10 years, though it came and went', at(t, 11, 'soon') === null && at(t, 14, 'soon', ring) === null && at(t, 15, 'soon', ring) === 'fishRing');
    t = makeNeeds();
    check('a ring waits its turn too: not before Year 3, nor in summer, nor on a busy plate', at(t, 2, 'way', ring) === null && at(t, 5, 'way', { ...ring, season: 1 }) === null && at(t, 5, 'way', { ...ring, busy: true }) === null && at(t, 5, 'way', ring) === 'fishRing');
    t = makeNeeds();
    const seen = []; for (let y = 3; y < 60; y++) if (at(t, y, '', { ...ring, ...fish })) seen.push(y);
    check('while salmon run the ring is told once a visit', seen.join() === '3', seen.join());
    for (const need of ['way', 'shade', 'mud', 'soon']) {
      t = makeNeeds(); at(t, 10, '', fish);
      check(`a run that died out says so, and why: ${need}`, at(t, 14, need) === need + 'End' && ENDS[need + 'End'].startsWith('The salmon run died out') && ENDS[need + 'End'].length < 80);
      check(`the end is told once, and stands for that need: ${need}`, at(t, 15, need) === null && at(t, 23, need) === null && at(t, 24, need) === need);
    }
    t = makeNeeds(); at(t, 9, 'shade'); at(t, 10, '', { ...fish, ...ring });
    check('the end does not wait for the gap, and goes before a ring', t.told === 'shade' && (at(t, 11, 'shade', ring) === 'shadeEnd'));
    check('... and the next note keeps its gap from it', at(t, 13, 'mud', ring) === null && at(t, 14, 'mud', ring) === 'fishRing');
    t = makeNeeds(); at(t, 10, '', fish);
    check('an end waits for the plate and for autumn, not counted as told', at(t, 14, 'mud', { busy: true }) === null && at(t, 15, 'mud', { season: 0 }) === null && at(t, 15, 'mud') === 'mudEnd');
    t = makeNeeds(); at(t, 10, '', fish); at(t, 14, 'mud', { busy: true });
    check('a run back before its end was told drops that end', at(t, 15, '', { ...fish, busy: true }) === null && at(t, 16, 'mud', fish) === null);
    t = makeNeeds();
    check('no end where no run was seen', at(t, 14, 'shade') === 'shade' && t.ran() === 'salmon');
    at(t, 20, '', fish); at(t, 24, 'shade');
    check('the run after an end is back, each time after a new end only', t.ran() === 'back' && t.ran() === 'salmon');
    const { ringWaits } = await import('../src/ui/invite.js');
    check('a ring already invited is not told', ringWaits({ fishRings: [4, 9], fishInvite: 4 }) && !ringWaits({ fishRings: [4], fishInvite: 4 }) && !ringWaits({ fishRings: [], fishInvite: -1 }));
  }
  return out;
}
module.exports = { run };
