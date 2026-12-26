# Log, PR 127 (moved word for word from `LOG.md` in Audit 130)

## PR 127 · v0.3.128 · Build: rivers there on a paused load, and smooth up close (2026-12-25)
- **What:** B-033 fixed, and river lines smoothed (`systems/river-lines.md` § As built). No sim change, no save change.
- **B-033's cause:** the line layer was stroked before the saved water was in, and the "whole redraw" that followed only copied it. Lake shores were
  missing too, and a sheet changed while paused kept its old lines: one fix for all three (`fr.restroke`). The flow is also made from the save.
- **Observed:** the first smoothing traced 40% slower; finding each cell's inflows once brought it level. `npm run perf` twice each in turn against 0.3.127:
  within the noise (10× work p95 9.2 and 9.3 → 9.5 and 8.4 ms).
- **Looked at** No. 2, Year 18, 390×844, fitted and 5× up close, one save, before and after. Loose ends on the wide beds remain, as specced.
- **Tests:** `riverlines.test`, 9. Six fail on 0.3.127; with the flow given but no restroke the ink checks still fail. The "whole equals block" check holds
  on the old code too (it guards the new one): shown to fail with the inflows searched one cell short. 1975 in all, green.
- **Not checked:** a real phone or player; the high water's dashes by eye on a sheet change while paused.
- **Picks (Claude-led, change any with one line):** lines are stroked whole at each sheet change; on a tie the first inflow in reading order leads.
- **Moved word for word:** ROADMAP 127.
