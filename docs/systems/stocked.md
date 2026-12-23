# Stocked salmon: measured (Build 116), how they fare (Build 118), and the shore they feed (Build 119)

The rule is the owner's (D-295; `salmon.md` § stocked). Its numbers (`STOCK_*`, `src/config.js`) are Shared: `STOCK_SHADE` 0.25
and `STOCK_FISH` 20 are Confirmed (D-304), the rest Proposed. **None may change without the owner.** Specs of 116, 118 and 119: `archive/stocked-specs116-118.md`.

## Measured
`tools/stock-run.cjs`, bots: `none` never stocks; `novice` plants 5 random woods and taps Invite on any drawn water once a
year, to Year 12; `keeper` stocks the 3 largest lakes in Year 3 and plants their shores; `bare` stocks them, plants
nothing; `flood` puts 24 taps in one lake. The questions: 1 `keeper`'s stocks alive after 10 years (70% or more); 2 `novice`'s
(15 to 60%); 3 `bare`'s years to none (3 to 7); 4 years from 20 fish to a full lake (5 to 15); 5 drawn lakes too small or
dried within 10 years (under a third); 6 `novice` against `none`, first run (at most 4 years sooner) and Year 30's run (at most
1.5×); 7 does `flood` beat `keeper` at Year 10 (no); 8 is the reply of 0.3.117 true (70% each). The bands are Claude's, Proposed.

### Results (Build 116: 32 seeds, 30 years, 256², 5 bots; no number changed, no bug found)
| # | Result | Band |
| --- | --- | --- |
| 1 | `keeper` 100% after 10 years (96 of 96: 77 in a lake, 19 joined the run) | in |
| 2 | `novice` **79%** (252 of 320: 183 joined, 69 in a lake). Told "run": 126 of 129; told "lake": 126 of 191 | **missed**, kept (D-304) |
| 3 | `bare` 5 years (88 of 96 taps; the other 8 took 6) | in |
| 4 | 7 years (`keeper`, 76 of 77 filled); `novice` 12, on shores it never planted on purpose | in |
| 5 | 26% of 1,630 lakes (430 small, 1 dried); 22% of those of 4 cells or more | in |
| 6 | First run Year 5 against 6.5: in. Year 30's run 4,860 against 702: **6.9×** (seed by seed 1.08×) | **missed**, kept (D-304) |
| 7 | No: 1 salmon against 511 (medians); more on 0 of 32 valleys | in |
| 8 | "Run" joined 93% (128 of 137); "lake" stayed 84% (315 of 375; `novice` alone 75%) | in |

6 was read as the ratio of the medians. One autumn is one of four year-classes, so it swings; Years 27 to 30 together:
2.8× (seed by seed 2.6×). The gravel still caps the run: stocks fill the four classes sooner, they don't lift the cap.
Tried (`--set`, 32 seeds each; "4 years" is Years 27 to 30 together, medians):
| `STOCK_FISH` | 2 `novice` | 6 Year 30 | 4 years | | `STOCK_SHADE` | 2 `novice` | 1 `keeper` | 4 `keeper` filled by Year 13 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **20** (now) | 79% | 6.9× | 2.8× | | **0.25** (now) | 79% | 100% | 76 of 77 by Year 30 |
| 10 | 73% | 6.9× | 2.2× | | 0.4 | 66% | 98% | 53 of 75 |
| 5 | 68% | 5.2× | 1.5× | | 0.5 | 64% | 95% | 32 of 72 |
| 2 | 61% | 2.1× | 0.9× | | 0.6 | 60% | 81% | 18 of 59 |

One autumn's `yearStocks` with 24 stocks in 24 waters: median 0.7 to 1.2 ms, p95 up to 1.9 (seeds 1 to 3, Node, alone). Placing the fish then (`stockSpots`): 0.6 to 1.2 ms since Audit 120.

## Built (Build 118, D-301; Claude: wording, UI, look; the rule did not change)
- **One pure answer**, `stockState` (`sim/stock.js`), which `yearStocks` itself uses: `run` (on the run's way, gravel there),
  `soon` (on the way, no gravel yet), `small`, `bare`, `grows`, `full`. The way is the salmon's own (`salmonWay`: leaps, dams, an
  invited ring); `forest.room` is the spawners the gravel holds, counted again each season while there are stocks.
- **The reply** (`ui/stockwords.js`): "Salmon added: 20." or, with some there already, "Salmon added: now 40 here.", then
  - grows: "This water suits them, they will grow"; full: "This water is full: it can hold 218"
  - bare: "Plant trees on a quarter of this shore, or half go each year"
  - small: "Too small for them: half go each year. Try a bigger lake" (3 of 4 drawn lakes are big enough)
  - run and soon: "Next autumn they run upstream, given clean, shaded gravel"
  A lake's reply never says they stay: one in six went on to the run (question 8).
- **News**, one an autumn, each kind once a stock (for the visit, not saved), the first true of: "The salmon you added are
  dwindling: plant trees along their shore" / "their water is too small" / "their river needs clean, shaded gravel";
  "... have joined the autumn run"; "... now fill their lake" (only when they grew to it). `forest.stockNews` goes out once,
  with the autumn's reply; `key.news` holds it until no other note is up, before a salmon need.
- **Paler fish** (`FISH_PALE`) where they would halve next autumn (`forest.fishPale`); a loaded valley shows them at once.
- Tests: `tests/stock2.test.cjs`.

## Built (Build 119, D-299, D-302, D-303): lake salmon feed the shore trees
**Confirmed:** the trees only, not the soil (D-303). They grow as a run makes its banks' trees grow. No new number.
- **The rule:** `feedLakes` (`sim/salmon.js`), once an autumn after the run's own feeding, calls `feedBanks` with the lake's
  water in the gravel's place and no soil: trees within `SALMON_FEED_R` of it gain `SALMON_FEED_GROW` × c(1 − c) × fish ÷ the most
  the lake holds (`yearStocks` hands over each water that suits its salmon, after the year's change).
- Bare or small water, and salmon that joined the run, feed nothing. The lake's own water and marsh, and what the run fed this
  autumn, are passed over; no cell is fed twice. `forest.fed` stays the run's. Nothing saved; `SAVE_FORMAT` stays 15.
- **News**, once a stock: "The salmon you added now fill their lake and feed its woods" (`stockFeeds`), in place of "now fill their
  lake" (`stockFull`, kept for a lake whose woods the run feeds already). No new mark on the map.
- Tests: `tests/stockfeed.test.cjs`; the note at 320 px: `tests/key.test.cjs`.

### Measured, as shipped (`tools/stock-run.cjs --against <a worktree of 0.3.119>`: the same taps and planting, off and on)
| Band (set before; none moved) | Off → on | |
| --- | --- | --- |
| `keeper`: cover within 2 cells of its lakes: more, at most 1.5× | Year 10 1.13×, Year 30 1.17× (more on 32, then 29 of 32) | in |
| `none`, `bare`: identical to the last bit | 32 of 32 each; no lake of `bare` ever suited them | in |
| The valley's woods, `novice`: within 2% | Year 10 +0.1%, Year 30 +0.4% | in |
| A fed lake's cells after 100 years: 95% or more | 8 seeds: **66%** all together (control 62%), lake by lake 95% | **missed**, by chance |
| `keeper`'s stocks alive after 10 years: within 5 points | 100% and 100% (`novice` 79% and 78%) | in |
| `keeper`'s run in Year 30: within 10% | medians 20 and 20; all together 1.02× (four years 1.04×) | in |
| One autumn, 24 stocks: under 2 ms more | feeding: median 0.6 to 0.7 ms, p95 at most 1.3 (seeds 1 to 3, Node, alone) | in |

The Year 100 total can't tell feeding from chance: one river joining a lake is thousands of cells. So `keeper`, 24 seeds, 100 years, beside a
control (no feeding, every 97th cell of the start land 0.00001 higher). Years 70 to 100, against off:
| | Lake cells: all together, lake by lake | Lakes smaller, larger | Cover by the lakes | Run, Years 81 to 100 |
| --- | --- | --- | --- | --- |
| **Trees only** (shipped) | 1.00×, 1.04× | 19, 22 | 1.06× | 1.06× |
| Soil too, as a river (tried, D-303) | 0.86×, 0.90× | 29, 12 | 1.09× | 1.06× |
| Control | 0.97×, 1.00× | 20, 16 | 1.03× | 1.04× |

By 30 years the soil version's lakes had not shrunk yet: only the long run showed it. The shipped code matches the version measured here
bit for bit (6 of the 24 seeds run again).
