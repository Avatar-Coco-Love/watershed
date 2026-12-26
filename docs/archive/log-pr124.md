# Log, PR 124 (moved word for word from `LOG.md` in Build 129)

## PR 124 · v0.3.125 · Build: the towers' fix, second try, built but off (2026-12-24)
- **What:** `sim/lay.js` (new): a flood's soil is laid half as a delta, half over the lowest beds, and what finds no room runs on down the river or out at
  the mouth; any lone pillar slides down. Both switches 0: the land is today's to the last bit (two valleys, 20 years). No save change.
- **Gates:** tuned on seeds 1 to 64, rule and gates committed, then seeds 129 to 256 once. 11 of 12 met: no towers in 256 runs (today: all 256). **Missed:**
  idle, sea at Year 60 84 → 93, +10.7%; 92 allowed. Not moved, not retuned. All: `systems/erosion.md` § towers. The owner's call: Q-062.
- **Observed:** a "within a tenth" gate on a count near 90 is about as wide as chance; six such counts together miss one now and then even for a good
  version. A first version made soil from nothing (the delta's height search started too high): the tower tool says nothing of it, `slip` did.
- **Slow:** ~10 sweeps of 32 to 256 valleys, 6 to 50 minutes each, one after another on 4 cores: most of the hours (D-312, Build 125).
- **Old saves** (4 valleys, lands 2 and 3, 14 to 30 years of 0.3.124): load the same to the last cell; once on, their towers go within a year.
- **Tests:** `tower.test` rewritten for the new rule (switched on in a copy) and the gates tool. 1954 in all, green.
- **Not checked:** the new lakes by eye, a real phone or player, past Year 60, the fix with a player shaping the land.
- **Picks (Claude-led, change any with one line):** the delta's numbers (`SCOUR_FAN*`, `SCOUR_EDGE`); rock pillars slide too; the gates are a tool.
- **Moved word for word:** LOG PR 121, D-249, ROADMAP 123 and 124, changelog 0.3.106 and 0.3.107, the first fix's measurements.
