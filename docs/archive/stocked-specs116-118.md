# The specs of Builds 116 and 118 (moved word for word from `systems/stocked.md` in Build 118)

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

# The spec of Build 119 (moved word for word from `systems/stocked.md` in Build 119)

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
