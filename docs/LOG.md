# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`.

## PR 66 · v0.3.66 · Build: Beavers 1 (2026-12-14)
- **What:** new `src/sim/beaver.js` (D-242), run at each year's end after the wetland count: if fewer than 3 colonies,
  a seeded draw (0.1 a year) gives the wooded gentle stream with the most wood, 12+ cells from the others, a colony;
  each colony tops its dam (soil, tallied in `forest.built`) back to `BEAVER_DAM` over the bed below every year; one
  whose woods are all gone ends. Colonies ride in the Worker's reply and the save (`SAVE_FORMAT` 7, upgrade 6 → 7 with
  none). Dam bar, ticks and lodge drawn in the tree marks' pass (`render/forest.js`); a new colony relines its box and
  shows "Beavers have dammed a stream" in the key's plate for a season (`ui/key.js`). New `tools/beaver-run.cjs`.
- **Measured** (256², seeds 1 to 4, 100 years; novice, idle and a streamside bot that plants one wood by the gentle
  stream nearest the centre in Year 2): idle never; novice first colony Year 7 to 11; streamside 8, 9, 25, 26 years
  after planting (32 to 104 s at 10×). Browser at 390×844 (seeds 1, 3; four 1.2 s Plant holds round the stream):
  9.4 and 8.4 years, 38 and 34 s at 10×, note shown, pond visible behind the dam a season later, no console errors.
  Ponds a year on −15 to +15 open cells (0 to 24 deeper by half `WATER_SHOW`); wetland within 6 cells 10 years on
  more than the before at 20 of 24 dams; wet-spring flow below a dam 2 to 27× lower, dry-summer flow lower too (Q-038).
  Rivers and open water within 0.2 points of the before. Cost under 0.15 ms a year (a scan 0.5 to 1.1 ms, draw years only).
  Tried and dropped: `BEAVER_DAM` 0.008 and 0.012 (ponds 0 to 3 cells), the dam ending at the first dry bank (water
  ran round it), sites only where both dam ends meet a bank as high (almost none on these floors), a site at a
  stream's last cell into a lake (flat surface, steep bed: the bed-gentle test).
- **Tests:** new `beaver.test.cjs` (26: none without woods, on a steep stream, a big river, a lake or short of wood;
  6 seeds within 20 years; cap and spacing; same seed same colonies; dam across the flow at its height, tallied, back
  after a Lower stroke, ended by fire; deeper water above a dam in a year; `advanceWater` brings them; save round trip,
  6 → 7, a broken colony dropped; marks). `key.test.cjs` +12 (the note at five sizes, gone a season on). All fail on
  0.3.65 (no module). 941 in all.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** `BEAVER_DAM` 0.02, `BEAVER_DAM_WIDE` 7 (Proposed); the crest over
  the bed below; the dam out to a bank as high; the bed-gentle test; 4-way dams; a colony ends below `FOREST_GONE` of
  wood in reach; lodge 6 px, ticks 3 px, drawn over the trees; the note in the key's plate; `BEAVER_INK`; LOG PRs 63 and 64,
  the spec's Design 65 sections and three old asks archived word for word; next up Build 67, Beavers 2.

## PR 67 · v0.3.67 · Build: Beavers 2 (2026-12-14)
- **What:** colonies eat the wood nearest their dam (`BEAVER_EAT` cover a year, left as deadwood) and leave when the
  wood within reach falls under half of `BEAVER_WOOD`; a left dam is no longer topped up (Q-033 a). Sites close to ready
  show a dotted ring; a new Invite tool (bar, key I, `ui/invite.js`) taps a ring and a colony comes the next spring
  (Q-035 a). The Worker sends rings each season; the invite is saved (`SAVE_FORMAT` 8, upgrade 7 → 8 with none). At
  320 px Raise and Lower share one bar button (`tight`). Notes for leaving and inviting. D-243.
- **Measured** (`tools/beaver-run.cjs`, 256², seeds 1 to 4, 100 years): the spec's `BEAVER_EAT` 0.5: no colony ever
  left (woods regrow faster). 2: novice still never. **3 (built):** novice stays 14 to 61 years (most 30 to 50, aim 20
  to 60), streamside 3 to 47; a colony back within 12 cells 7 to 70 years after the last came (aim 50 to 150, low);
  a left dam's crest under half in 1 to 7 years by the stream's own wear (aim 5 to 20: no decay needed). An inviter bot
  (novice planting, invites the first ring each spring): invited to young woods, stays 2 to 15 years; later 20 to 54 (Q-039).
  `BEAVER_LEAVE` 0.25 tried: stays a little longer, invited ones as short. Fire near dams: no fresh scars within 8
  cells in either run (too few fires to tell). Browser 390×844, seeds 1 and 3 (two 1 s Plant holds by a stream): a
  ring 0.3 years later, invite tapped, colony at the ring the next spring (1 s at 10×), notes shown, no console errors.
- **Tests:** new `beaver2.test.cjs` (31: eating, leaving, rings, invites, Worker, save 7 → 8, drawing, tap reach,
  browser tap, click, I and Enter); bar (320: shared land button), key (four new notes), beaver (cap every year).
  `beaver2` fails on 0.3.66 (no `ui/invite.js`).
- **Bugs:** none new. Seen: Space or Enter on a focused bar button presses it (B-004's rule), so a test blurs first.
- **Claude-led picks (change any with one line):** `BEAVER_EAT` 3 (Proposed number); trees nearest the dam go first,
  whole cells; rings at sites with half of `BEAVER_WOOD` or more, the most wooded first, as many as the cap leaves;
  ring 12 px dotted in the dam ink, invited ring solid with the lodge; a tap within 22 px (44 px target); the Invite
  brush a 22 px circle with a lodge; notes "Beavers have left their pond", "Invited: beavers come next spring", "Tap a
  dotted ring by a stream to invite beavers", "No stream is close yet: plant woods by a gentle stream"; the invite
  saved as format 8 (salmon's run moves to 9); Raise and Lower share a button at 320 px; next up Build 68, Salmon 1.
