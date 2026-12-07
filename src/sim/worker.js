// The simulation's own thread (D-207): water steps run here, off the thread that draws and listens to fingers.
// Messages in:  { type: 'init', size, height, depth?, steps? }  a valley (heights copied in; a saved depth and step count)
//               { type: 'land', height }            the land changed (after a brush stroke)
//               { type: 'steps', n }                advance n fixed water steps (each with its own season's weather)
// Message out:  { type: 'water', steps, ms, depth, flow, fx, fy, rainIn, evaporated, outflow }  after each 'steps' (copies;
//               fx, fy: the season-long flow east and south, for the overlay's arrows)
// The same messages drive the main-thread stand-in (ui/waterlink.js) where a Worker can't start.
import { makeWater, advanceWater, flowAt } from './water.js';

export function makeWaterHost() {
  let height = null, water = null;
  return function handle(m) {
    if (m.type === 'init') {
      height = Float32Array.from(m.height); water = makeWater(m.size);
      if (m.depth && m.depth.length === water.depth.length) water.depth.set(m.depth);
      water.steps = m.steps | 0;
    } else if (m.type === 'land' && height) height.set(m.height);
    else if (m.type === 'steps' && water) {
      const t = performance.now();
      advanceWater(water, height, m.n);
      const depth = water.depth.slice(), flow = new Float32Array(depth.length);
      for (let i = 0; i < flow.length; i++) flow[i] = flowAt(water, i);
      return { type: 'water', steps: water.steps, ms: performance.now() - t, depth, flow, fx: water.fx.slice(), fy: water.fy.slice(),
        rainIn: water.rainIn, evaporated: water.evaporated, outflow: water.outflow };
    }
    return null;
  };
}

// Inside a Worker: answer each message (the buffers are handed over, not copied).
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  const handle = makeWaterHost();
  self.onmessage = ({ data }) => { const r = handle(data); if (r) self.postMessage(r, [r.depth.buffer, r.flow.buffer, r.fx.buffer, r.fy.buffer]); };
}
