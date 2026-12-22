# Stocked salmon: measured (Build 116), how they fare (Build 118), and the shore they feed (Build 119)

The rule is the owner's (D-295; `salmon.md` § stocked). Its numbers (`STOCK_*`, `src/config.js`) are Shared and Proposed.
**No range was approved, so none may change without the owner.** Specs of 116 and 118: `archive/stocked-specs116-118.md`.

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
| 2 | `novice` **79%** (252 of 320: 183 joined, 69 in a lake). Told "run": 126 of 129; told "lake": 126 of 191 | **missed**, Q-056 |
| 3 | `bare` 5 years (88 of 96 taps; the other 8 took 6) | in |
| 4 | 7 years (`keeper`, 76 of 77 filled); `novice` 12, on shores it never planted on purpose | in |
| 5 | 26% of 1,630 lakes (430 small, 1 dried); 22% of those of 4 cells or more | in |
| 6 | First run Year 5 against 6.5: in. Year 30's run 4,860 against 702: **6.9×** (seed by seed 1.08×) | **missed**, Q-057 |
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

One autumn's `yearStocks` with 24 stocks in 24 waters: median 0.7 to 1.2 ms, p95 up to 1.9 (seeds 1 to 3, Node, alone).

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

## Build 119: lake salmon feed the shore trees (Owner, D-299; answers Q-055 a)
**Confirmed:** a lake with many salmon feeds the trees on its shore, the same feeding as a river's run gives its banks.
The rest is Proposed. No new number is needed; one that turns out to be is Shared: ask.
- **The rule, reused:** `feedBanks` (`sim/salmon.js`) with the lake's water cells in the gravel's place: land within
  `SALMON_FEED_R` (2) of the water gains `SALMON_FEED_SOIL` × share of soil, its trees `SALMON_FEED_GROW` × share × c(1 − c) of cover.
  The share, for a river the run's part of its gravel, is here fish ÷ `cap` (the most the lake holds): few fish feed a
  little, a full lake as a full run. So "many" needs no threshold.
- **What counts:** a stock's water after the year's change (`yearStocks`), if it `suits` them and they did not join the
  run (the run feeds its own banks). Water where they dwindle feeds nothing. Once an autumn, each body of water once.
- **Never twice:** a cell the run fed this autumn is not fed again by a lake. Keep `forest.fed` the run's (its note and
  save read it). Nothing saved: worked out each autumn, `SAVE_FORMAT` stays 15.
- **Seen:** shore woods close sooner, on the map and the Forest sheet. One new piece of news, last in line, once a stock,
  the first autumn the lake is full: "The salmon you added now fill their lake and feed its woods" (in place of "now fill their
  lake"). If no woods are near, today's words. No new mark: fed banks are not drawn (D-295).
- **Measure against today's woods** (`tools/stock-run.cjs`, 32 seeds, 30 years, 256², `keeper`, `bare`, `novice`, `none`; then 8
  seeds, 100 years): the same seeds and taps with the feeding off (0.3.119) and on. Bands (Claude's, Proposed; outside: ask):
  | What | Keep if |
  | --- | --- |
  | `keeper`: mean cover within 2 cells of its lakes, Years 10 and 30 | more than off, at most 1.5× |
  | `none` and `bare` | identical to off, to the last bit (`bare`: while no lake suits) |
  | the whole valley's woods, `novice` | within 2% |
  | a fed lake's cells after 100 years (the shore rises with its soil) | at least 95% of off |
  | `keeper`'s stocks alive after 10 years; Year 30's run | within 5 points; within 10% |
  | one autumn's cost, 24 stocks | under 2 ms more in the Worker |
- **Tests:** a full lake's shore gains exactly what a full run's bank does; half full, half; bare, small and joined feed
  nothing; a cell by both is fed once; no stocks, no change over 30 years; the note, once, two lines at 320 px.
