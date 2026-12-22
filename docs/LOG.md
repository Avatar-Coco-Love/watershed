# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`; PR 87: `archive/log-pr87.md`; PR 88: `archive/log-pr88.md`; PR 89: `archive/log-pr89.md`; PR 90: `archive/log-pr90.md`; PR 91: `archive/log-pr91.md`; PR 92: `archive/log-pr92.md`; PR 93: `archive/log-pr93.md`; PR 94: `archive/log-pr94.md`; PR 95: `archive/log-pr95.md`; PR 96: `archive/log-pr96.md`; PR 97: `archive/log-pr97.md`; PR 98: `archive/log-pr98.md`; PR 99: `archive/log-pr99.md`; PR 100: `archive/log-pr100.md`; PR 101: `archive/log-pr101.md`; PR 102: `archive/log-pr102.md`; PR 103: `archive/log-pr103.md`; PR 104: `archive/log-pr104.md`; PR 105: `archive/log-pr105.md`; PR 106: `archive/log-pr106.md`; PR 107: `archive/log-pr107.md`; PR 108: `archive/log-pr108.md`; PR 109: `archive/log-pr109.md`; PR 110: `archive/log-pr110.md`; PR 111: `archive/log-pr111.md`; PR 112: `archive/log-pr112.md`; PR 113: `archive/log-pr113.md`; PR 114: `archive/log-pr114.md`; PR 115: `archive/log-pr115.md`; PR 116: `archive/log-pr116.md`.

## PR 117 · v0.3.118 · Build: every tap gets an answer (2026-12-22)
- **What:** B-027 fixed, all five rules of `systems/replies.md` (D-300): `key.js`, `hint.js`, `plant.js` (`miss`, from `forest.js`
  `whyNot`, which `canTake` now uses), `hud.js`. No save change; nothing a tool does to the valley changed.
- **Owner:** lake salmon should feed the shore trees (Q-055 a, D-299): Build 119; the meadows move to Build 121.
- **Tests:** new `replies.test`, 56; 34 fail on 0.3.117. `views.test`: a check that let news cut a reply short now asks the
  opposite; `key.test` now reads each note's own words (news no longer replaces a reply, so it would have measured the wrong line).
- **Fixed on the way:** by keyboard, a Plant or Invite press that did nothing ended a first-minute hint, as if done.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line):** beyond the spec: a reply lasts 5 s of real time, also while paused and with no hint
  (it was a season, 10 s at 1×); news told during a reply, or cut short by one, shows after it; time with the page hidden does not
  count; tapping Plant again also ends Clearing; with a mouse the 10× hint keeps "(or W)".
- **Moved word for word:** LOG PR 114, changelog 0.3.96 to 0.3.98, ROADMAP 114 to 116, Q-055.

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

## PR 119 · v0.3.120 · Build: lake salmon feed the shore trees (2026-12-22)
- **What:** `feedLakes` (`sim/salmon.js`), the river's `feedBanks` on a lake's shore, trees only, by how full it is; one new
  note (`stockFeeds`). No new number, no save change (D-299, D-302, D-303; `systems/stocked.md`).
- **Held, then changed:** first built with the soil too, as in a river. Over 100 years that made fed lakes a tenth smaller, so the merge
  waited for the owner: trees only (Q-058, D-303). Also answered: Q-056 and Q-057, both numbers stay (D-304).
- **Observed, as shipped:** 6 of 7 bands in. Missed: a fed lake's cells after 100 years, 66% on the 8 seeds set (band 95%); the control with
  no feeding gives 62%, and over Years 70 to 100 on 24 seeds fed lakes are no smaller. The river's feeding: identical (500 made-up valleys; `none`, 32 seeds).
- **Tests:** new `stockfeed.test`, 14; 10 fail on 0.3.119, 8 on the version with soil. `key.test`: the new note on every screen, 320 px too.
- **Tool:** `stock-run.cjs --against DIR` replays the same taps and planting on two builds; `--cost` times the feeding.
  A valley's far future hangs on a hair: any 100-year comparison needs a control, and lakes one by one, not a total.
- **Not checked:** a real phone or player; beyond 100 years.
- **Picks (Claude-led, change any with one line):** the note's words; a lake's marsh is not fed; where two lakes share a bank the older stock's feeds it.
- **Moved word for word:** LOG PR 116, ROADMAP 117 and 118, changelog 0.3.102, Build 119's spec, Q-056 to Q-058.
