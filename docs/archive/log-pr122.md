# Log, PR 122 (moved word for word from `LOG.md` in Design 126)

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
