# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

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

## PR 125 · v0.3.126 · Build: valley sweeps in minutes, not hours (2026-12-24)
- **What:** `tools/sweep.cjs` and `sweep.yml` (`systems/sweeps.md`, D-313): a screen here (16 seeds at most), a big sweep on up to 20 GitHub machines,
  results saved by key. The 60-minute limit and testing sized to the stakes are in CLAUDE.md, `ORCHESTRATION.md` and its brief. The game is unchanged.
- **Measured:** towers, seeds 129 to 256, both bots, 60 years: 35 min here, 4 min 38 s on GitHub, 3 s when asked again. Every line and both
  summaries match Build 124's own run to the last character, so the machines agree. A screen of 8 valleys: 70 s.
- **Observed:** this container cannot download artifact files (their host is closed to it), but it can read a job's log: the result is there.
- **Tests:** `sweeptool.test`, 12; `docs.test` lets a moved turn be named. The new test caught the join losing every line of `salmon-run`. 1966 in all, green.
- **Not checked:** `sea-run` and `salmon-run` on GitHub (sea ran here, salmon's lines only in the test); starting by hand, possible once on `main`.
- **Picks (Claude-led, change any with one line):** 16 seeds a screen, 256 a big sweep; saved 90 days; the last request stays in the tree;
  three tools fit now, the others join when next needed.
- **Moved word for word:** ROADMAP 125.
