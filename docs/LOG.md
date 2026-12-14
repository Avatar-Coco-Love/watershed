# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`.

## PR 68 · v0.3.68 · Build: Salmon 1 (2026-12-14)
- **What:** new `src/sim/salmon.js` (D-244), at the start of each autumn: the way up from the mouth (4 ways, no step
  over `SALMON_LEAP`, a dam leapt), gravel (a reached stream with shade, no silt this year, a stony bed), the run (the
  young of 4 years ago × 3, halved by a wet spring; strays 20 at 0.2 a year; capped at 4 a gravel cell; ponds count
  beside gravel). Silt this year in `soil.siltYear`. Saved with the trees (`SAVE_FORMAT` 9, upgrade 8 → 9 with none).
  Red chevrons on the gravel in autumn (`render/salmon.js`), the first run's note, the run on the Water key.
  New `tools/salmon-run.cjs`. The owner set a second run of 6 (68 to 73).
- **Measured:** `systems/salmon.md` § built (reach 0 to 76% by seed; first run Year 6 to 24 with planting; idle none;
  0.3 to 1.5 ms an autumn). Browser 390×844, No. 1: first run Year 13, 6 chevrons, note, key; no console errors. The
  plain share showed one chevron for a first run, so √share with at least 6.
- **Tests:** new `salmon.test.cjs` (39: the way, a leap, a dam, no way, a lake below its outlet; gravel and its five
  conditions; strays, return, cap, a wet spring, same seed; autumn and winter in `advanceWater`; the Worker; save
  8 → 9; chevrons; the main thread's relines and note). `key.test` +15 (the run on the Water key, the note at five
  sizes). `beaver2` reads the format as 8 or later. All `salmon` checks fail on 0.3.67 (no module).
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the 4-way climb with 1e-4 slack; ponds only beside gravel, a
  wetland counted by patch; the flood on the spring after spawning; the run at the start of autumn, chevrons gone in
  winter; chevrons 8 px, red `SALMON_INK` with a pale edge, one per 16 px, √share, at least 6; "· salmon: N" on the
  Water key; the note "Salmon are running up the river"; `decisions/life.md` split (D-238 to D-240 to
  `life-water.md`), CHANGELOG 0.2.50 to 0.2.54 and LOG PR 66 archived word for word; next up Build 69, Salmon 2.

## PR 69 · v0.3.69 · Build: Salmon 2 (2026-12-14)
- **What:** red rings where the run nearly reaches gravel (`fishRings` in `sim/salmon.js`, once a year: water off the
  way within 6 cells, or a step up to 0.04; each site tried as if invited, kept if it wins 6+ gravel cells, 3 at most).
  The Invite tool takes them too (`forest.fishInvite`, `SAVE_FORMAT` 10, upgrade 9 → 10): the water near an invited
  ring joins the way, and strays come at once when no fish came for 4 years. Spawned-out fish feed the banks within 2
  cells (soil, the land with it, faster growth, by the run's share), drawn as red dots all year. Three notes; How to
  play and the Invite button name both rings. Owner: the run's last four PRs (D-124), all recommendations (D-018, D-125).
- **Measured:** `systems/salmon.md` § Salmon 2 (rings on 6 of 8 seeds; invited, the first run comes up
  to 8 years sooner; without beavers the run is as big or bigger; 2.8 to 13 ms an autumn). Browser 390×844, No. 1
  (509 dabs by its streams): a red ring by Year 13, fed dots, tap with Invite gives the note; no console errors. Seen:
  176 blocks queued when the banks are first fed, so a new ring waited ~3 s half drawn: rings now go first.
- **Tests:** new `salmon2.test.cjs` (34: rings, invite, strays, feeding, Worker, save 9 → 10, tool, marks, queue);
  key (three new notes). `salmon2` fails on 0.3.68 (no `fishRings`).
- **Bugs:** B-017 (fixed): a note replacing another note kept the first one's words (the key's id held only "note").
  Seen while tapping a ring right after the ring's note.
- **Claude-led picks (change any with one line):** `SALMON_NEAR` 6, `SALMON_STEP` 0.04, `SALMON_RING_GAIN` 6,
  `SALMON_RINGS` 3, `SALMON_RING_APART` 10, `SALMON_FEED_R` 2, `SALMON_FEED_SOIL` 0.0002, `SALMON_FEED_GROW` 0.1
  (Proposed numbers); rings worked out at the run, not each season; red ring 13 px dotted with a chevron, solid when
  invited; red dots on fed banks, one per 9 px, kept all year; new rings relined first; notes "Red ring: salmon nearly
  reach clean gravel. Invite them there, or dig a way with Lower", "Invited: salmon climb here from next autumn",
  "Salmon feed the banks: red dots, woods grow faster", "Tap a dotted ring to invite beavers (brown) or salmon (red)";
  next up Audit 70.
