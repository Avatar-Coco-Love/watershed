# Log archive: PR 69 (moved word for word from LOG.md in Build 71)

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
