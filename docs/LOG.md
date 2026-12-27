# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

## PR 141 · v0.3.142 · Build: the beavers' circles stay put, and only yours count (2026-12-27; a playtest fix, ahead of the plan)
- **From play:** the owner's girlfriend, at 1×: circles say "too many", vanish quickly, come back quickly. Reproduced on 8 valleys (`tools/brown-rings.cjs`, new; 60 years): median 3 months, 131 vanishings a valley, 17 of 61 taps in vain.
- **What:** circles are chosen once a year and hold their place (`sim/beaver.js` § rings, `systems/beaver-rings.md`); every tap is kept and honoured; the player's three places are their own (D-322, owner); circles show only with their
  animal chosen (D-323, owner). Save format 16.
- **Now,** the same 8 valleys: median 31 years, none under a year, 2 vanishings a valley in 60 years, 70 of 70 taps brought beavers. Colonies that come by themselves: 31, as before. With a tap every 3 years a valley holds 4 to 5 colonies, not 2 to 3: more dams and ponds.
- **B-039, fixed:** a circle could show with a quarter missing for some seconds in a busy valley: its redraw kept its old place at the end of the queue, and could be dropped for a block of trees that starts at the same corner.
- **Looked at** 390×844: Beavers chosen (circles), Plant (none; the invited place keeps its lodge mark).
- **Tests:** `beaverrings.test` (new, 25), fails on 0.3.141; `animals`, `beaver2`, `salmon2`, `firsts` and `key.test` follow the new rules. 2319 in all, green.
- **Not checked:** a real phone or player; the look and speed of a valley with six colonies.
- **Picks (Claude-led, change any with one line):** 5 failing years before a circle goes; 10 years before a poor one gives way; limits 3 times looser to stay than to come; red circles hide too; the wording of "All 3 of your beaver families live here",
  of the first-time line, of the red circle's note, and of "No beavers came: the woods by the circle are gone"; beavers that come by themselves prefer a stream away from your circles.
- **Moved word for word:** LOG PR 139, changelog 0.3.123, D-241.

## PR 142 · v0.3.143 · Build: a slower clock, and a 30× speed (2026-12-27; a playtest fix)
- **From play:** the owner's girlfriend finds the valley changes far too fast at 1×. Owner: 2 minutes a year at 1×, and 30× as fast as the old 10× (D-324, Q-005 answered). Split: Build 143 slows the land's own wear.
- **What:** `SEASON_SECONDS` 30, `SPEEDS` 1, 3, 10, 30, key 4, a fourth button on the full bar. No simulation file changed: a game year is the same 120 steps.
- **Three things leaned on the old clock, now in real time or a share of a season:** the map's water waited for 6 steps (6 s at 1×): now also any new step a second after the last repaint.
  In the spring melt of a wet year (No. 1, Year 9, looked at every half second) the largest change at once was 39% of the screen before, 24% with a 2 s wait, 19% with 1 s. News sat a whole season (30 s): now a third, 10 s as before.
  The timed save's longer gap goes with the fastest speed, now 30×.
- **First two minutes at 1×** (390×844, No. 1, side by side with 0.3.142): the hints come at the same seconds; at 30 s the map shows hardly any water where the old one had streams, so Q-063. First snow at 90 s.
- **Performance** (`npm run perf`, 2 runs each in turn, old 10× against new 30×), work p95: plain 8.2, 15.4 → 9.9, 11.3; water sheet 8.5, 11.3 → 10.0, 10.9; fire 13.3, 15.9 → 15.3, 15.2; growing wood 28.7, 23.6 → 19.3, 25.5: level
  within the noise of a busy machine. Idle at 1×, repainting each second: 3.5 (before: 3.0, 4.2).
- **Bar:** one row, 44 px or more, at 320 to 1280 px (568, 768 and 820 too). A window 600 to about 750 px wide now folds to the compact bar (the fourth speed button does not fit).
- **Tests:** `pace.test` (new, 6; 3 fail on 0.3.142), `clock.test` one more; `bar.test` two tablets; live tests that meant the fastest speed use 30×.
- **Not checked:** a real phone or player; a wild fire watched at 1× (it now moves a step a second); the sounds by ear.
- **Picks (Claude-led, change any with one line):** old saves keep their speed's number, so one at 10× slows too; repaint after 1 s; news a third of a season; the hint on a full bar still says 10× (a year in 12 s); m2's message to share says 30×.
- **Moved word for word:** changelog 0.3.124 and 0.3.125, two "Play" lines from PROGRESS, Q-005.

## PR 143 · v0.3.144 · Build: the land wears about 3 times slower a year (2026-12-27; a playtest fix)
- **From play:** the owner's girlfriend finds the land changes too fast. Owner: about 3 times slower a year (D-325; Q-012, Q-015, Q-022 answered).
- **What:** the five wear rates a fifth of the old. Screened a third, a quarter and a fifth (8 seeds, 60 years, idle and novice): land moved 2.1, 2.6 and 3.0 times less; seeds with a river to the sea and first runs level.
- **One big sweep** (seeds 129 to 256, idle and novice, 60 years) against the recorded result of Build 124: sea at Year 10 190 → 184 of 256, Year 30 185 → 182, Year 60 184 → 192; no tower (tallest 0.015); first run Y7 as before.
  Rivers moved onto 45% fewer cells. (The 191 of 256 in Q-061 is another set of seeds, idle only.)
- **250 years** (novice, seeds 1 to 4): soil stays sane (`systems/soil.md`); a run every year once it starts; as many fish up to Year 100 (818,000 against 845,000 in all), 26% fewer over Years 100 to 250. Only 4 valleys; worth a look at the next Audit.
- **What leaned on the old rates:** `SALMON_SILT` stays a 30th of `SILT_RATE`; `CHANGE_STEPS` a third, so a Year-15 valley shows as much as before (an old valley shows darker); a left dam stands about 12 years, not 1 to 7;
  woods against bare rock show after some 90 years, not 30 to 60. Wet years' rain, silt on marsh, fire scars and the time-lapse needed nothing. No `land` version and no new save format: the rates are not saved.
- **Looked at** 390×844, Nos. 2 and 3 at Years 5, 25 and 60, before and after: contours and lake shores hold their shape far better. Rivers and lakes still shift with the weather, so Q-064.
- **PR 142's performance, checked:** 3 runs each in turn, nothing else running, work p95: plain 10.5, 10.6, 10.8 at the old 10× → 8.0, 9.7, 13.2 at 30×; water sheet 10.1, 9.6, 10.8 → 8.2, 10.7, 8.8; fire 14.2, 13.4, 16.4 → 9.9, 12.6, 11.2;
  growing wood 21.9, 15.9, 20.3 → 16.8, 14.9, 12.9. No real rise: nothing to fix.
- **Tests:** `wear.test` (new, 3; 2 fail on the old rates). `soil.test` looks after 100 years, not 20 (a fifth of the wash, 5 times as long); `forest.test` after 90, not 30; `tower.test`'s floods carry the same soil as before. 2336 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line):** a fifth, not a third; `SALMON_SILT` 2e-5; `CHANGE_STEPS` 0.0015, 0.0027, 0.004.
- **Planned:** Design 145, the long valley with biomes (the owner's idea; to be designed, not yet built).
- **Moved word for word:** three ROADMAP items, LOG PR 140, changelog 0.3.126 and 0.3.127, three questions, PROGRESS lines.
