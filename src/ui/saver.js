// When the valley is saved (moved from main.js § save, Build 42): soon after a stroke is lifted or a button or key is
// pressed (at most once per SAVE_MIN_GAP), every AUTOSAVE_SECONDS while the clock runs (AUTOSAVE_FAST_SECONDS at the
// fastest speed), and when the page is hidden or closed. A save the same as the last one written is not written again
// (Build 99: a key or button that changed nothing cost a ~30 ms storage write). Storage may be missing (private mode, a sandboxed frame): then the valley just isn't kept (ui/store.js).
// The autosave runs in slices, one a frame (sim/save.js `saveSteps`, Audit 30); save() writes at once and drops one
// under way.
import * as C from '../config.js';
import { makeSave, saveSteps } from '../sim/save.js';
import { saveText } from './store.js';

// § saver. parts() gives [terrain, clock, water, soil depth, forest] as they are now (water is replaced each reply).
export function makeSaver(parts) {
  const s = {
    changed: false, // something worth keeping happened since the last save
    since: 0, // seconds since the last save began
    saving: null, // the autosave under way, sliced
    last: null, // the text last written, so the same save is never written twice
    writes: 0, // storage writes made (tests and tools)
    write(text) {
      if (text === s.last) return true;
      const ok = saveText(text);
      if (ok) { s.last = text; s.writes++; }
      return ok;
    },
    save() {
      s.changed = false; s.since = 0; s.saving = null;
      return s.write(makeSave(...parts()));
    },
    slice() {
      if (!s.saving) { s.changed = false; s.since = 0; s.saving = saveSteps(...parts()); }
      const r = s.saving.next();
      if (r.done) { s.saving = null; s.write(r.value); }
    },
    tick(dt) { s.since = Math.min(s.since + dt, 1e6); },
    // A slice is due: one is under way, or (the brush idle) a change waited SAVE_MIN_GAP, or the running clock
    // AUTOSAVE_SECONDS (AUTOSAVE_FAST_SECONDS at the fastest speed).
    due(idle, paused, speed = 1) {
      const every = speed >= C.SPEEDS[C.SPEEDS.length - 1] ? C.AUTOSAVE_FAST_SECONDS : C.AUTOSAVE_SECONDS;
      return !!s.saving || idle && (s.changed && s.since >= C.SAVE_MIN_GAP || !paused && s.since >= every);
    },
  };
  return s;
}
