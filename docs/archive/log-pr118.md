# Log, PR 118 (moved word for word from `LOG.md` in Audit 120)

## PR 118 · v0.3.119 · Build: your salmon tell you how they fare (2026-12-22)
- **What:** `stockState` (`sim/stock.js`), one answer that the yearly rule, the reply, the news and the paler fish all read
  (D-301; `systems/stocked.md`). Words in the new `ui/stockwords.js`; `key.news` for news that waits its turn. No save change.
- **The rule is unchanged:** old and new `yearStocks` on 600 made-up maps (4,800 autumns, 20 taps each) and 6 whole
  valleys (128², 15 years, land, water, soil and trees too): identical. No `STOCK_*` number changed.
- **Observed:** the old reply looked past the salmon's leap: water above a high fall was told "upstream". It now asks the run's own way.
- **Tests:** new `stock2.test`, 24; 22 fail on 0.3.118 (the other two are "no errors"). `replies.test` leaves the salmon's news out.
- **Perf** (`npm run perf` once each, nothing beside it; no stocked fish in its valley), work p95 / gap p95, 0.3.118 → 0.3.119:
  10× 9.2 / 28.3 → 8.4 / 26.4, fire front 12.0 / 28.2 → 11.0 / 28.0, Water sheet 13.8 / 31.5 → 10.1 / 28.2, growing wood
  19.1 / 38.6 → 18.6 / 41.6, brush 8.4 / 18.5 → 8.0 / 18.3, pinch 7.2 / 19.1 → 7.7 / 20.4, wheel 7.4 / 18.7 → 6.9 / 20.3.
  Single runs: no clear change. The Worker's extra look at the gravel: 0.8 to 1.0 ms a season (Node). Seen beside it, not new:
  placing the fish takes 11 to 33 ms with all 24 stocks in, once a season and at each tap. For Audit 120.
- **Not checked:** a real phone or player; whether players notice the paler fish.
- **Picks (Claude-led, change any with one line):** every word; the paler ink (`FISH_PALE`, an adjustment of your fish);
  "Try a bigger lake" (3 of 4 drawn lakes are big enough); a dwindling note for a river without gravel; one note for all
  salmon it is true of, what was not said comes next autumn if still true; a full lake is news only when they grew to fill it.
- **Moved word for word:** LOG PR 115, changelog 0.3.99 to 0.3.101, the specs of 116 and 118. Next up Build 119, specced.

