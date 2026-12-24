# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

## PR 121 · v0.3.122 · Build: curved meadows, built but off (2026-12-23)
- **What:** land 3 (`floodRound`, `sim/terrain.js`): filled beds whose contours curve. `makeTerrain`, the save's `land` and the Worker take 3. No
  save format change. **New valleys are still land 2**, so the player sees nothing new.
- **Gates (32 seeds):** sea at Year 10 **22, needed 24: failed**. Novice, land 2 then land 3: sea at Year 30 23, 24; first run Year 7, **8: failed**
  (more than a tenth); run 10,300, 10,700. Raised 8,105, 8,042. On 96 more valleys: sea 76, 69. All in `systems/meadows.md`.
- **Observed:** 45° contour pieces on the beds 99% → 4.6% (hills 4.7%); looked at No. 2, 3, 5, 7, 11 at 390×844: it reads as land. The spec's 25 was
  one lucky draw of the noise: seven draws gave 19 to 23. A design number from one draw needs a few more before it is a gate.
- **Tried after the failure, not built in:** `FILL_DROP` 6e-4 meets every river gate and raises 5% more cells: Q-059 (a).
- **Tests:** `land.test`: land 3 pinned, curved, only in lakes, no pits, under 100 ms, saved, made by the Worker. The contour measure gives land 2 99%, so it
  fails on the old beds.
- **Not checked:** a real phone or player; land 3 past Year 60.
- **Picks (Claude-led, change any with one line):** the code stays in, off, so an answer is a small build; a page of before and after pictures for Q-059.
- **Moved word for word:** LOG PR 119, changelog 0.3.103, ROADMAP 120 and 121.

## PR 122 · v0.3.123 · Build: the towers' fix, built but off (2026-12-23)
- **What:** `scourBeds` can spread what it lays (`layOver`, `SCOUR_LAY`), a bend's lone heap can slide (`MEANDER_HEAP`). Both 0: the land is
  today's to the last bit (two valleys, 12 years). No save change. The player sees nothing new.
- **Gates (32 seeds to Year 60, fresh runs of both):** towers 32 → 0 valleys, idle and novice: met. First run Year 7, 7: met. Sea: idle met; novice
  Year 30 23 → **20: failed**. Cells rivers moved onto 23,185 → **18,712: failed** (soil the bends moved, −8%, is within). All: `systems/erosion.md` § towers.
- **Observed:** B-032 is every valley, not 6 of 8, and has a second cause, the beaches: with `SCOUR_RATE` 0 all 32 still had one (up to 0.09).
  The gate never said which look or which count of "bends moved": all of them were held to it. Looked at No. 2, 9 and 16 at 390×844: clear lakes.
- **Tried on the way** (idle, 32 seeds): the river's edge as a limit too (bends −20%); the scour alone (towers to 0.08 left, from beaches); beaches slid only
  where laid (5 valleys left). Four versions on the same 32 seeds, so Build 123 is judged on seeds nobody has looked at.
- **Tests:** `tower.test`, 10; 6 fail on 0.3.122. Today's towers in a saved valley wear down once it is on. 1949 in all, green.
- **Not checked:** a real phone or player; the fix past Year 60; the wash's 8 ms (Node) on a throttled phone.
- **Picks (Claude-led, change any with one line):** the code stays in, off; slack water is `SILT_MIN_DEPTH` deep or more; a heap may stand 0.01.
- **Moved word for word:** ROADMAP 121 and 122, changelog 0.3.104 and 0.3.105.

## PR 123 · v0.3.124 · Build: curved meadows on for new valleys (2026-12-24)
- **What:** new valleys (New valley, a link, Today's valley) are land 3 with its own fall, `FILL_DROP_ROUND` 6e-4 (Q-059 a, D-309). Lands 1 and 2 are
  byte for byte as they were; no save format change. From the inbox: both answers adopted (D-309, D-310), in the order it suggests.
- **Gates (32 seeds, fresh runs):** sea at Year 10 24 (needed 24): met. Novice, sea at Year 30 25 (land 2: 23), first run Year 7: met. Cells raised
  +5%: **missed, accepted by the owner** in Q-059.
- **Observed:** on 128 valleys nobody had looked at, 93 reach the sea at Year 10, land 2's 101; the novice's run there is 11% smaller, not bigger. 6e-4 had been
  picked on the seeds it was judged on. Built as the owner chose; 7e-4 measured too (199 of 256, land 2 201): Q-061. A number picked on some seeds is judged on others.
- **Old saves:** two valleys played 6 years in 0.3.123 and loaded here keep every height, their land number and their own Year 1 (Change sheet).
- **Looked at** No. 2 and 7 at 390×844, before and after: the straight lines are gone.
- **Tests:** `land.test`: land 3 pinned again, new valleys land 3, a land 2 save keeps its land in the browser, at most 5% more cells raised over 12 valleys. 3 fail on 0.3.123. 1952 in all, green.
- **Not checked:** a real phone or player; Today's valley on 24 December differs between those who started it before and after this version.
- **Picks (Claude-led, change any with one line):** land 3 has a number of its own, so land 2 cannot move; `tower-run.cjs --land` (3 unless asked).
- **Moved word for word:** LOG PR 120, D-285, Q-049, Q-059 and Q-060, the inbox note.
