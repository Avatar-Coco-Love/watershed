// The simulation's own thread (D-207): water steps run here, off the thread that draws and listens to fingers.
// Messages in:  { type: 'init', size, height }      a fresh valley (heights copied in)
//               { type: 'land', height }            the land changed (after a brush stroke)
//               { type: 'steps', n, rain, evaporation }  advance n fixed water steps
// Message out:  { type: 'water', steps, ms, depth, rainIn, evaporated, outflow }  after each 'steps' (depth is a copy)
// Build 6 ships it for the performance budget; Water 1 (Build 7) starts it from main.js.
import { makeWater, stepWater } from './water.js';

let height = null, water = null, steps = 0;
self.onmessage = ({ data: m }) => {
  if (m.type === 'init') { height = Float32Array.from(m.height); water = makeWater(m.size); steps = 0; }
  else if (m.type === 'land' && height) height.set(m.height);
  else if (m.type === 'steps' && water) {
    const t = performance.now();
    for (let i = 0; i < m.n; i++) stepWater(water, height, m.rain, m.evaporation);
    steps += m.n;
    const depth = water.depth.slice();
    self.postMessage({ type: 'water', steps, ms: performance.now() - t, depth,
      rainIn: water.rainIn, evaporated: water.evaporated, outflow: water.outflow }, [depth.buffer]);
  }
};
