# Log, PR 128 (moved word for word from `LOG.md` in Build 131)

## PR 128 · v0.3.129 · Build: salmon notes that agree, and say when a run ends (2026-12-25)
- **What:** the red ring joined the needs' teller (`ui/needs.js`): one gap, one memory. A run empty 4 autumns says it died out and why; the next says
  "back" (`systems/salmon-notes.md`). No sim change (8 valleys, 80 years: every other number the same as 0.3.128), no save change.
- **Screen** (new bot `light`, 10 dabs in Years 3 and 4; seeds 17 to 24, 80 years): ring notes a valley 8 → 1 (median; 15 → 2 at most). Runs died
  out 4 times, on 2 of 8 valleys; each end was told, 3 "clean again" and 1 "too little shade", and each return said "back".
- **Observed:** the sweep tool's key knew only `src/sim`, so a changed teller would have handed back an old result: it now also covers the `src/ui` file a tool reads.
- **Tests:** 51 new: `needs.test` 20, `key.test` 30 (5 sizes), `sweeptool.test` 1. 46 fail on 0.3.128; the other 5 ("the end is told once", "a run back drops it") guard
  the new code: they fail with an end left pending. 2026 in all, green.
- **Not checked:** a real phone or player; an end met in ordinary play in the browser (the numbers were set by hand there; the screen met them headless).
- **Picks (Claude-led, change any with one line):** a ring already invited to is not named; an end ignores the 3-year gap, counts as that need told, and if the plate is
  busy waits for the next autumn (dropped if fish come first); no ring note before Year 3, as for needs.
- **Moved word for word:** LOG PR 123, ROADMAP 128.
