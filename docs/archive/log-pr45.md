# Log, PR 45 (moved word for word from LOG.md in Build 49, near the cap)

## PR 45 · v0.2.45 · Design: a year at 390×844; specs for the Change sheet, high water, stray brooks, meanders, wetlands (2026-12-12)
- **What:** no gameplay code. Played 0.2.44 with Playwright at 390×844 (touch, 2× pixels), valley No. 21: five Plant
  taps, 10× to Year 10 with a screenshot each season, then the Water, Soil and Forest sheets. New specs:
  `systems/sheets.md` (Build 46 Change sheet, Build 47 high water), Shores 3 in `shores.md` (Build 48),
  `meanders.md` and `wetlands.md` as owner options. New questions Q-029 (meanders), Q-030 (wetlands), Q-031 (M3
  before M2's results). Inbox empty, no owner answers since PR 36: no question became a decision.
- **Observed:** no console errors. Spring green, autumn, winter frost on the heights all read; the hints step on as
  planned (a Plant tap in the first step, then W, ends them). Five taps make five lone trees; by Year 10 each is a
  small pale grove on the Forest sheet (Q-019's pace). Short river squiggles of 4 to 8 cells sit alone on the high
  flats (Shores 3). Land change since Year 1 (height, `makeTerrain(seed)` as baseline, the same land to the bit,
  38 ms to make): No. 3 Year 15: 12.5% of cells lost ≥ 0.004, 11.6% gained, 0.6% moved ≥ 0.012; No. 21 Year 15:
  16.3% / 14.8% / 1.5%: the Change sheet's steps must start finer than 0.004.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** D-115 order (Change sheet, high water, Shores 3); the name
  "Change" and key C; rust red lost, umber gained, steps 0.002 / 0.006 / 0.02 to tune; strokes count as change; the
  baseline made in the Worker; high water dashed, Water sheet only, not saved; lone brooks under 10 cells dropped;
  the recommendations Q-029 (a), Q-030 (a), Q-031 (a); LOG PR 41 archived word for word; next up Build 46.
