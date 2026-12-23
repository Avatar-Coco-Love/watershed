# Log, PR 119 (moved word for word from `LOG.md` in Build 121)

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
