// When the valley is saved (moved from main.js § save, Build 42): soon after a stroke is lifted or a button or key is
// pressed (at most once per SAVE_MIN_GAP), every AUTOSAVE_SECONDS while the clock runs, and when the page is hidden or
// closed. Storage may be missing (private mode, a sandboxed frame): then the valley just isn't kept (ui/store.js).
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
    save() {
      s.changed = false; s.since = 0; s.saving = null;
      return saveText(makeSave(...parts()));
    },
    slice() {
      if (!s.saving) { s.changed = false; s.since = 0; s.saving = saveSteps(...parts()); }
      const r = s.saving.next();
      if (r.done) { s.saving = null; saveText(r.value); }
    },
    tick(dt) { s.since = Math.min(s.since + dt, 1e6); },
    // A slice is due: one is under way, or (the brush idle) a change waited SAVE_MIN_GAP, or the running clock AUTOSAVE_SECONDS.
    due(idle, paused) {
      return !!s.saving || idle && (s.changed && s.since >= C.SAVE_MIN_GAP || !paused && s.since >= C.AUTOSAVE_SECONDS);
    },
  };
  return s;
}
