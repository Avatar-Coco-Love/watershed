// Runs the valley's water off the main thread (D-207): starts the Worker, asks it for the steps the season clock owes,
// and hands back what it returns. Where a Worker can't start (an old browser, a sandboxed page), the same host runs
// here on the main thread instead, a few steps a frame, so the valley's water is the same either way.
import * as C from '../config.js';
import { makeWaterHost } from '../sim/worker.js';

// `start`: { size, seed, land, height, depth?, fx?, fy?, snow?, steps, soil?, forest? } (forest: the main thread's own trees, kept up to date). `onWater(reply)` gets each { steps, depth, flow, ... }.
export function makeWaterLink(start, onWater) {
  const link = { mode: 'worker', sent: start.steps, done: start.steps, busy: false, last: null, seq: 0 };
  let worker = null, host = null;
  const init = s => ({ type: 'init', size: s.size, seed: start.seed || 0, land: start.land, height: s.height, depth: s.depth || null, fx: s.fx || null, fy: s.fy || null, snow: s.snow || null, steps: s.steps, soil: s.soil || null, forest: s.forest || null, seq: link.seq });
  function useMainThread() {
    if (worker) { try { worker.terminate(); } catch (_) { /* already gone */ } worker = null; }
    link.mode = 'main'; host = makeWaterHost();
    // Pick up from the last water seen (or the start), so nothing is lost or counted twice.
    const from = link.last ? { size: start.size, height: start.height, depth: link.last.depth, fx: link.last.fx, fy: link.last.fy, snow: link.last.snow, steps: link.last.steps, soil: link.soil || start.soil, forest: start.forest } : start;
    host(init(from)); link.sent = link.done = from.steps; link.busy = false;
    if (link.wantBase) got(host({ type: 'base' })); // asked of the Worker that failed: asked again here
  }
  function got(r) {
    if (r.type === 'base') { link.wantBase = false; if (link.onBase) link.onBase(r.height); return; }
    link.busy = false; link.done = r.steps; link.last = r; if (r.soil) link.soil = r.soil; onWater(r);
  }
  try {
    worker = new Worker(new URL('../sim/worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = e => got(e.data);
    worker.onerror = e => { if (e && e.preventDefault) e.preventDefault(); useMainThread(); };
    worker.postMessage(init(start));
  } catch (_) { useMainThread(); }

  // Ask for the steps owed up to `target` (one batch in flight at a time; at most WATER_BATCH_MAX in one go).
  link.tick = target => {
    if (link.busy || target <= link.sent) return;
    const n = Math.min(target - link.sent, link.mode === 'main' ? C.WATER_MAIN_STEPS_PER_FRAME : C.WATER_BATCH_MAX);
    link.sent += n; link.busy = true;
    if (worker) worker.postMessage({ type: 'steps', n });
    else got(host({ type: 'steps', n }));
  };
  // The land changed: the water runs over the new heights from the next step on.
  // `seq` counts the strokes sent, so land coming back from before the latest stroke is known to be old (D-211).
  link.land = height => {
    start.height = height; link.seq++;
    if (worker) worker.postMessage({ type: 'land', height, seq: link.seq });
    else if (host) host({ type: 'land', height, seq: link.seq });
  };
  // A Plant stroke: the same dabs the main thread planted, so the Worker's trees match (systems/forest.md).
  link.plant = dabs => {
    link.seq++;
    if (worker) worker.postMessage({ type: 'plant', dabs, seq: link.seq });
    else if (host) host({ type: 'plant', dabs, seq: link.seq });
  };
  // Beavers 2: the player invited a colony to a ring's site (a cell); it comes the next spring if it still can.
  // Salmon 2: with `fish`, salmon to a red ring (sim/salmon.js).
  link.invite = (cell, fish = false) => {
    link.seq++;
    if (worker) worker.postMessage({ type: 'invite', cell, fish, seq: link.seq });
    else if (host) host({ type: 'invite', cell, fish, seq: link.seq });
  };
  // Build 114: the player put salmon in the water at a cell (sim/stock.js).
  link.stock = cell => {
    link.seq++;
    if (worker) worker.postMessage({ type: 'stock', cell, seq: link.seq });
    else if (host) host({ type: 'stock', cell, seq: link.seq });
  };
  // The valley's start land (the Change sheet): made once, off this thread where it can be; `link.onBase(height)` gets it.
  link.base = () => {
    if (link.wantBase) return;
    link.wantBase = true;
    if (worker) worker.postMessage({ type: 'base' });
    else if (host) got(host({ type: 'base' }));
  };
  return link;
}
