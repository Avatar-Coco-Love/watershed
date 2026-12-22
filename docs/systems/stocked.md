# Stocked salmon: the bots' questions (Build 116), and how your salmon fare (Build 118)

The rule is the owner's (D-295; `salmon.md` § stocked). Its numbers (`STOCK_*`, `src/config.js`) are Shared and Proposed.
**No range was approved, so none may change without the owner.** Specced in Design 115.

## Build 116 (done): measure the numbers (bots; nothing changes for the player unless a bug is found)
A tool, `tools/stock-run.cjs`, on `tools/salmon-run.cjs`'s pattern: 256², land 2, **32 seeds, 30 years**, one table line
a bot. First 8 seeds for a look, then the 32 once (some 10 minutes: in the background, nothing beside it).
**Bots.** Each stocks what a player can see: drawn open water, picked by a seeded draw, from Year 3.
- `none`: plants as the novice, never stocks. The base line.
- `novice`: 5 random woods a year (as `salmon-run.cjs`), and one tap of Invite a year on any drawn water, till Year 12.
- `keeper`: does what the reply says: stocks the 3 largest lakes in Year 3 and plants round their shores.
- `bare`: stocks the same 3 lakes, plants nothing.
- `flood`: 24 taps on one lake in Year 3, no trees: can stocking be forced?

**Questions, and the result that would lead to a change.** Inside its band a number stays and D-295 gets "measured".
| # | Question | Keep if | Else |
| --- | --- | --- | --- |
| 1 | Do salmon stay for a player who does as told? `keeper`'s stocks alive (or joined to the run) after 10 years | 70% or more | ask: `STOCK_SHADE`, `STOCK_CELLS` |
| 2 | Does an unknowing player see some live and some go? `novice`, the same | 15 to 60% | ask |
| 3 | Do bare lakes empty in "a few years"? `bare`, median years to none | 3 to 7 | ask: the halving |
| 4 | How long from 20 fish to a full lake? median | 5 to 15 years | ask: `STOCK_GROW` |
| 5 | How many drawn lakes are too small, or dry up within 10 years? | under a third | Build 118's words; ask `STOCK_CELLS` |
| 6 | Does stocking replace the run's own path? `novice` against `none`: first run's median year, Year 30's run | at most 4 years sooner, at most 1.5× | ask: `STOCK_FISH` into the run |
| 7 | Does `flood` beat `keeper` at Year 10? | no | ask: a cap a lake |
| 8 | Is the reply true? "stockedRun" that joined within 5 years; "stockedLake" that stayed a lake's | 70% of each | Build 118's words (Claude) |

Question 8 has a hint already: in No. 1 a shaded lake told "they stay if ..." sent its salmon to the run a year later.
**When a band is missed:** try 2 or 3 values of that one number (`--set`), leave `config.js` as it is, and queue one
question with the measured table, the recommended value first. The bands are Claude's, Proposed: they say when to ask, not what is right.
**Allowed without the owner:** a bug, where the code does not do what D-295 says (with a test); the tool; words.
Also note the cost of one autumn's `yearStocks` with 24 stocks at 256².

### Measured (Build 116: 32 seeds, 30 years, 256², 5 bots; no number changed, no bug found)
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

## Build 118: your salmon tell you how they fare (Claude: wording, UI, look; the rule does not change)
**Seen:** the reply is the same for a pond of 4 cells (it can never hold them) and a lake of 437. Then silence: 20, 10,
5, 2, 1, none, with no word; or the lake's fish are gone because they joined the run, good news that looks like a loss.
Pillar 2: no hidden number decides your fate; pillar 3: you should see why.
- **One pure answer**, `stockState` in `sim/stock.js`, that `yearStocks` itself uses, so words and rule can't part:
  `run` (on the way, gravel there), `soon` (on the way, no gravel yet), `small`, `bare`, `grows`, `full`.
- **The reply says which,** and the count when some were there already:
  - grows: "Salmon added: 20. This lake suits them, they will grow"
  - bare: "Salmon added: 20. Plant trees along this shore or half go each year"
  - small: "Salmon added: 20, but this water is too small to keep them"
  - run and soon: today's "Salmon added: next autumn they run upstream if ..."
- **News, once each a stock** (kept for the visit only), at most one an autumn, the first of:
  - the first halving: "Salmon are dwindling in a lake: plant trees along its shore" (or "... it is too small")
  - joined the run: "Your salmon left their lake to join the autumn run"
  - full: "A lake is full of salmon"
  It gives way to a first run, a red ring or beavers, and comes before a salmon need. Build 117's rules carry it.
- **On the map:** fish in water that does not suit them are drawn paler, so you see which lake to plant.
- Sent with the autumn reply; nothing saved, `SAVE_FORMAT` stays 15. If 116 left a question open, build on today's numbers.
- **Tests:** each state by a hand-made lake; the state agrees with what `yearStocks` does next (many seeds); each note
  once; paler fish where bare; the reply on a pond, a bare and a wooded lake by touch at 390×844; 320 px, two lines.
- **Not chosen:** a number beside every lake (clutter; the map reads by marks); refusing a tap on a pond (D-295: any
  water); a fish panel. What lake salmon give back: Build 119, below.

## Build 119: lake salmon feed the shore trees (Owner, D-299; answers Q-055 a)
Confirmed: a lake with many salmon feeds the trees on its shore, the same feeding as a river's run gives its banks
(`salmon.md`; `forest.fed`). Any new number is Shared, Proposed. The rest is specced in that Build.
