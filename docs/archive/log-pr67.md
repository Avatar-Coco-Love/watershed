# Log archive: PR 67 (moved word for word from LOG.md in Build 69)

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
