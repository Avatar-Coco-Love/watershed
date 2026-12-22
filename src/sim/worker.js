// The simulation's own thread (D-207): water steps run here, off the thread that draws and listens to fingers.
// Messages in:  { type: 'init', size, seed, land?, height, depth?, fx?, fy?, snow?, steps?, seq?, soil?, forest? }  a valley (heights copied in; a
//                                                   saved depth, season-long flow, snow (Snowmelt 1), step count, soil depth and trees; the seed picks the wet and dry years)
//               { type: 'land', height, seq }       the land changed (after a brush stroke); seq counts the strokes sent
//               { type: 'plant', dabs, seq }        a Plant stroke: dabs [x, y, radius, amount], planted as on the main thread
//               { type: 'invite', cell, seq, fish } the player invited beavers to a ring (sim/beaver.js; the next spring),
//                                                  or with `fish` salmon to a red ring (sim/salmon.js, Salmon 2)
//               { type: 'stock', cell, seq }        the player put salmon in the water at a cell (sim/stock.js); `stocks` and
//                                                  `fishSpots` (where the fish show; `fishPale`: those whose water does not
//                                                  suit them) come back with the trees; `stockNews` once, with the autumn's (Build 118)
//               { type: 'steps', n }                advance n fixed water steps (each with its own season's weather)
//               { type: 'base' }                    the valley's start land, made again from its seed (the Change sheet)
// Message out:  { type: 'water', steps, ms, depth, flow, fx, fy, snow, rainIn, evaporated, outflow, height?, seq }  after each
//               'steps' (copies; fx, fy: the season-long flow east and south, for the overlay's arrows; snow: the snow
//               lying on each cell, sim/snow.js, or null when none lies). The running water
//               wears the land here (D-211), so once a season (LAND_SYNC_STEPS) the reply carries the land too, with the
//               seq of the last stroke it includes: the main thread takes it only if no stroke has been sent since. The
//               same replies carry the soil (soil, moist: depth and moisture, systems/soil.md), which no stroke changes,
//               and the trees (cover, age, dead) with the wetlands (wet, sim/wetland.js) and the beavers (a plain list, sim/beaver.js),
//               with `rings` (the sites one could invite them to) and `invite` (the site invited, or −1).
//               With them too the salmon (sim/salmon.js): `salmon` (the run), `gravel` (cells and ways, autumn only), `share`,
//               and Salmon 2's `fishRings`, `fishInvite` (a cell or −1) and `fed` (the banks the last run fed).
//               `need` (Build 108): the one thing a valley with no run misses ('way', 'soon', 'shade', 'mud' or '').
//               `burn` (sim/fire.js) comes with any reply whose steps changed a fire or a scar, so a front can be watched.
// Message out:  { type: 'base', height }          the start land (sim/terrain.js makeTerrain(seed, size, land)), once per 'base'.
// The same messages drive the main-thread stand-in (ui/waterlink.js) where a Worker can't start.
import * as C from '../config.js';
import { makeWater, advanceWater, flowAt } from './water.js';
import { makeSoil, fitSoil } from './soil.js';
import { makeForest, plantDab } from './forest.js';
import { makeTerrain } from './terrain.js';
import { addStock, stockSpots } from './stock.js';
import { ringSites } from './beaver.js';
import { runRoom } from './salmon.js';

export function makeWaterHost() {
  let height = null, water = null, soil = null, forest = null, seq = 0, burnSent = 0, size = 0, seed = 0, land;
  return function handle(m) {
    if (m.type === 'init') {
      size = m.size; seed = m.seed || 0; land = m.land; height = Float32Array.from(m.height); water = makeWater(m.size, m.seed || 0); seq = m.seq | 0;
      if (m.depth && m.depth.length === water.depth.length) water.depth.set(m.depth);
      // The saved season-long flow (Audit 70, B-018): rivers, gravel and dam sites read as before the load from its first step.
      if (m.fx && m.fy && m.fx.length === water.fx.length && m.fy.length === water.fy.length) { water.fx.set(m.fx); water.fy.set(m.fy); water.flowN = C.WATER_STEPS_PER_SEASON; }
      if (m.snow && m.snow.length === water.depth.length) water.snow = Float32Array.from(m.snow); // the snow lying (Snowmelt 1)
      water.steps = m.steps | 0;
      soil = makeSoil(height, m.size, m.soil || null, water.depth);
      forest = makeForest(m.size, m.forest || null); burnSent = forest.burnTick = 0;
    } else if (m.type === 'land' && height) { height.set(m.height); fitSoil(soil, height); seq = m.seq | 0; }
    else if (m.type === 'plant' && forest) { for (const d of m.dabs) plantDab(forest, soil.depth, water.depth, d[0], d[1], d[2], d[3]); seq = m.seq | 0; }
    else if (m.type === 'invite' && forest) { if (m.fish) forest.fishInvite = m.cell; else forest.invite = m.cell; seq = m.seq | 0; } // Beavers 2; Salmon 2 (fish)
    else if (m.type === 'stock' && forest) { addStock(forest, m.cell); seq = m.seq | 0; }
    else if (m.type === 'base' && size) return { type: 'base', height: makeTerrain(seed, size, land).height };
    else if (m.type === 'steps' && water) {
      const t = performance.now(), from = water.steps;
      advanceWater(water, height, m.n, true, soil, forest);
      const depth = water.depth.slice(), flow = new Float32Array(depth.length);
      for (let i = 0; i < flow.length; i++) flow[i] = flowAt(water, i);
      const sync = Math.floor(water.steps / C.LAND_SYNC_STEPS) !== Math.floor(from / C.LAND_SYNC_STEPS);
      const burn = forest.burnTick !== burnSent ? forest.burn.slice() : null; burnSent = forest.burnTick;
      let fish = { spots: [], pale: [] }, news = '';
      if (sync && forest.stocks.length) { const r = runRoom(forest, soil, height, water); forest.room = r.room; fish = stockSpots(forest, water, size, r.way, r.room); }
      if (sync) { news = forest.stockNews; forest.stockNews = ''; }
      return { type: 'water', steps: water.steps, ms: performance.now() - t, depth, flow, fx: water.fx.slice(), fy: water.fy.slice(), snow: water.snow ? water.snow.slice() : null,
        rainIn: water.rainIn, evaporated: water.evaporated, outflow: water.outflow, soilOut: water.soilOut || 0,
        height: sync ? height.slice() : null, soil: sync ? soil.depth.slice() : null, moist: sync ? soil.moist.slice() : null,
        cover: sync ? forest.cover.slice() : null, age: sync ? forest.age.slice() : null, dead: sync ? forest.dead.slice() : null,
        wet: sync ? forest.wet.slice() : null, beavers: sync ? forest.beavers.slice() : null, burn, seq,
        invite: forest.invite, rings: sync ? ringSites(forest, water, height) : null,
        salmon: sync ? forest.salmon.slice() : null, gravel: sync ? forest.gravel.slice() : null, share: forest.share,
        fishRings: sync ? forest.fishRings.slice() : null, fishInvite: forest.fishInvite, need: forest.need || '', fed: sync ? forest.fed.slice() : null,
        stocks: sync ? forest.stocks.slice() : null, fishSpots: sync ? fish.spots : null, fishPale: sync ? fish.pale : null, room: forest.room, stockNews: news };
    }
    return null;
  };
}

// Inside a Worker: answer each message (the buffers are handed over, not copied).
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  const handle = makeWaterHost();
  self.onmessage = ({ data }) => {
    const r = handle(data);
    if (r && r.type === 'base') self.postMessage(r, [r.height.buffer]);
    else if (r) self.postMessage(r, [r.depth.buffer, r.flow.buffer, r.fx.buffer, r.fy.buffer, ...(r.snow ? [r.snow.buffer] : []), ...(r.height ? [r.height.buffer, r.soil.buffer, r.moist.buffer, r.cover.buffer, r.age.buffer, r.dead.buffer, r.wet.buffer] : []), ...(r.burn ? [r.burn.buffer] : [])]);
  };
}
