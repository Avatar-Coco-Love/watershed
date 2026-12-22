// Goals' machinery (Build 111, systems/scenarios.md § checking, D-292, src/sim/goals.js): each kind of goal, and the
// edges the spec left open. The goals here are plain test data, not content. Fails on 0.3.110 (no goals.js).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const G = await import('../src/sim/goals.js');
  const reach = { kind: 'reach', reading: 'a', op: '>=', value: 5 }, hold = { ...reach, kind: 'hold', span: 2 }, keep = { ...reach, kind: 'keep' };
  // play(goal, [[year, value], ...]): the goal's state after those looks, through JSON between each (as a save would).
  const play = (g, looks) => { let s = G.makeGoals([g]); for (const [y, a] of looks) s = JSON.parse(JSON.stringify(G.stepGoals([g], s, { a }, y))); return s[0]; };
  const seasons = (from, n, a) => Array.from({ length: n }, (_, i) => [from + i / 4, a]);
  const show = s => JSON.stringify(s);

  // § the year
  check('goalYear: Year 1 spring is 1, Year 3 autumn 3.5, and a hair under a season is that season',
    G.goalYear(0) === 1 && G.goalYear(10.9) === 3.5 && G.goalYear(10 - 1e-12) === 3.5);

  // § reach
  check('a Reach ticks when met, stamped with the whole year', play(reach, [[1, 4], [3.75, 5]]).ticked === 3);
  check('a Reach stays ticked, first year kept', play(reach, [[2, 5], [3, 0], [4, 9]]).ticked === 2);
  const low = { ...reach, op: '<=' };
  check('<= ticks at or under the value, not over', play(low, [[1, 6]]).ticked === null && play(low, [[2, 5]]).ticked === 2 && play(low, [[2, -1]]).ticked === 2);

  // § hold
  let s = play(hold, seasons(1, 8, 5));
  check('a Hold of 2 years is not full after 8 seasonal looks (1.75 years)', s.ticked === null && s.held === 1.75, show(s));
  s = play(hold, seasons(1, 9, 5));
  check('it ticks on the look 2 years after the first, the bar full', s.ticked === 3 && s.held === 2, show(s));
  s = play(hold, [...seasons(1, 8, 5), [3, 4]]);
  check('a Hold that fails empties', s.held === 0 && s.ticked === null, show(s));
  s = play(hold, [...seasons(1, 8, 5), [3, 4], ...seasons(3.25, 9, 5)]);
  check('and fills again from nothing', s.ticked === 5 && play(hold, [...seasons(1, 8, 5), [3, 4], ...seasons(3.25, 8, 5)]).ticked === null, show(s));
  check('a ticked Hold stays ticked', play(hold, [...seasons(1, 9, 5), [4, 0]]).ticked === 3);
  s = play(hold, Array(40).fill([1, 5]));
  check('looking again in the same season adds nothing', s.held === 0 && s.ticked === null, show(s));
  s = play(hold, [[1, 5], [1.25, 5], [3, 5]]);
  check('skipped seasons between two met looks count', s.ticked === 3, show(s));
  s = play(hold, [[2, 5], [2.5, 5], [2, 5], [2.5, 5]]);
  check('a year going back adds nothing, and is not counted twice', s.held === 0.5, show(s));

  // § keep
  s = play(keep, [[1, 5], [2.5, 4], [3, 9]]);
  check('a Keep breaks the first time it fails, once for good', s.broken === 2 && play(keep, [[1, 5], [2, 4], [3, 9], [4, 0]]).broken === 2, show(s));
  s = play(keep, [[1, 0], [2, 0]]);
  check('a Keep not met yet waits, unbroken', s.broken === null && !s.begun, show(s));
  check('it begins once met, and can break from then on', play(keep, [[1, 0], [2, 5]]).begun && play(keep, [[1, 0], [2, 5], [3, 0]]).broken === 3);

  // § by
  const by = { ...reach, by: 10 };
  check('all of year `by` is in time', (r => r.ticked === 10 && !r.late)(play(by, [[9, 0], [10.75, 5]])));
  s = play(by, [[10.75, 0], [11, 0]]);
  check('`by` passed unmet: late, not closed', s.late && s.ticked === null && s.broken === null, show(s));
  s = play(by, [[11, 0], [15, 5]]);
  check('a late goal still ticks, stamped with its year', s.late && s.ticked === 15, show(s));
  check('a goal ticked in time never turns late', !play(by, [[4, 5], [20, 0]]).late);
  s = play({ ...hold, by: 3 }, seasons(2.5, 9, 5));
  check('a Hold must be full by `by`; its bar goes on filling after', s.late && s.ticked === 4, show(s));

  // § readings that are missing or not a number
  const odd = [undefined, null, NaN, Infinity, -Infinity, '9'];
  const looks = (g, before, a) => { let t = before; for (let k = 0; k < 4; k++) t = G.stepGoals([g], t, a === undefined ? {} : { a }, 3 + k); return t[0]; };
  check('a missing or odd reading ticks nothing (>= and <=)', odd.every(a => looks(reach, G.makeGoals([reach]), a).ticked === null && looks(low, G.makeGoals([low]), a).ticked === null));
  const begun = G.stepGoals([keep], G.makeGoals([keep]), { a: 5 }, 1);
  check('nor breaks a Keep', odd.every(a => looks(keep, begun, a).broken === null));
  const half = [play(hold, [[1, 5], [2, 5]])];
  check('nor empties or fills a Hold', odd.every(a => { const h = looks(hold, half, a); return h.held === 1 && h.ticked === null; }));
  let t = G.stepGoals([hold], half, {}, 5); t = G.stepGoals([hold], t, { a: 5 }, 9);
  check('time without a reading is not counted when it comes back', t[0].held === 1 && G.stepGoals([hold], t, { a: 5 }, 10)[0].ticked === 10, show(t[0]));
  check('a year that is not a number changes nothing', odd.every(y => show(G.stepGoals([hold], half, { a: 0 }, y)[0]) === show(half[0])));

  // § the state
  const frozen = Object.freeze(G.makeGoals([reach, hold, keep]).map(Object.freeze)), was = show(frozen);
  const next = G.stepGoals([reach, hold, keep], frozen, { a: 5 }, 1);
  check('the state passed in is not changed', show(frozen) === was && show(next) !== was && next.every((n, i) => n !== frozen[i]));
  check('a state shorter than the goals (one added later) starts the new one fresh', G.stepGoals([reach, keep], [], { a: 5 }, 2)[0].ticked === 2);

  // § done
  const all = [reach, hold, keep], end = looks2 => { let st = G.makeGoals(all); for (const [y, a] of looks2) st = G.stepGoals(all, st, { a }, y); return G.goalsDone(all, st); };
  check('not done until the Hold is full', !end([[1, 5], [2, 5]]).done);
  check('done, no Keep broken', show(end([[1, 5], [3, 5]])) === '{"done":true,"broken":[]}', show(end([[1, 5], [3, 5]])));
  check('a broken Keep is named and does not stop the end', show(end([[1, 5], [2, 0], [3, 5], [5, 5]])) === '{"done":true,"broken":[2]}');
  check('a Keep never met yet holds the end back', !G.goalsDone([reach, { ...keep, reading: 'b' }], G.stepGoals([reach, { ...keep, reading: 'b' }], [], { a: 5, b: 0 }, 1)).done);
  check('no goals (a free valley) is never done', !G.goalsDone([], []).done);

  // § a slip in the data is caught when the scenario is made
  const slips = [{ ...reach, kind: 'win' }, { ...reach, reading: '' }, { ...reach, op: '>' }, { ...reach, value: NaN }, { ...reach, span: 3 },
    { ...hold, span: 0 }, { ...hold, span: undefined }, { ...keep, by: 9 }, { ...reach, by: 9.5 }, { ...reach, by: NaN }];
  const threw = slips.filter(g => { try { G.makeGoals([reach, g]); return false; } catch (e) { return /^goal 2: ./.test(e.message); } });
  check('a goal with a slip in it is refused, by its place in the list', threw.length === slips.length, `${threw.length} of ${slips.length}`);

  // § a real valley, headless: 12 years, a wood planted in Year 3, one look a season.
  const { makeTerrain } = await import('../src/sim/terrain.js'), W = await import('../src/sim/water.js'), S = await import('../src/sim/soil.js');
  const F = await import('../src/sim/forest.js'), { countWet } = await import('../src/sim/wetland.js'), { fireCounts } = await import('../src/sim/fire.js'), C = await import('../src/config.js');
  const goals = [{ kind: 'reach', reading: 'woods', op: '>=', value: 0.1 }, { kind: 'hold', reading: 'woods', op: '>=', value: 0.05, span: 3 },
    { kind: 'keep', reading: 'bare', op: '<=', value: 0.95 }, { kind: 'reach', reading: 'unread', op: '>=', value: 0 }];
  const valley = () => {
    const n = 64, land = makeTerrain(5, n), water = W.makeWater(n, 5), soil = S.makeSoil(land.height, n), forest = F.makeForest(n), rows = [];
    let st = G.makeGoals(goals);
    for (let q = 0; q < 48; q++) {
      if (q === 8) for (const [x, y] of [[16, 16], [40, 16], [16, 40], [40, 40]]) F.plantDab(forest, soil.depth, water.depth, x, y, 12, 1);
      const fire = fireCounts(forest.burn), share = W.waterShare(water);
      const r = { woods: F.forestShares(forest).wooded, bare: S.soilShares(soil).bare, open: share.open, wet: countWet(forest.wet), burning: fire.burning };
      rows.push(r); st = G.stepGoals(goals, st, r, G.goalYear(q));
      W.advanceWater(water, land.height, C.WATER_STEPS_PER_SEASON, true, soil, forest);
    }
    return { st, rows };
  };
  const v = valley(), first = v.rows.findIndex(r => r.woods >= 0.1), from = v.rows.findIndex((r, q) => v.rows.slice(q, q + 13).length === 13 && v.rows.slice(q, q + 13).every(x => x.woods >= 0.05));
  check('a real valley: every reading is a number', v.rows.every(r => Object.values(r).every(Number.isFinite)), show(v.rows[47]));
  check('the wood ticks its Reach the season it is wide enough, and its Hold on the 12th season after it began to hold', first > 8 && from >= 8 &&
    v.st[0].ticked === Math.floor(G.goalYear(first)) && v.st[1].ticked === Math.floor(G.goalYear(from + 12)), `first ${first}, from ${from}, ${show(v.st.slice(0, 2))}`);
  check('the Keep is kept, the goal with no reading waits, so it is not done', v.st[2].begun && v.st[2].broken === null && v.st[3].ticked === null && !G.goalsDone(goals, v.st).done);
  check('the same valley twice gives the same state', show(valley().st) === show(v.st));
  return out;
}
module.exports = { run };
