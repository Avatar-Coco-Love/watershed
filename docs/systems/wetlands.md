# Wetlands: where water stands slow (Design 45; Wetlands 1, PR 62)

Status: **Confirmed: option (a), a sponge and a firebreak** (owner, D-121; M3 starts now, D-120). Wetlands 1 is
built (D-238); Wetlands 2 is next. The numbers below are Proposed (Shared: balance). No names or story here: a
wetland is the pitch's own word (D-100); anything named beyond that is the owner's.

## Why
The pitch promises beavers whose dams make wetlands (D-100), and D-112 builds wetlands first, so beavers have
something to make. In Design 45 (No. 21, Year 10) the valley floor already has the ground for them: shallow,
slow water spread around the lake heads and where streams meet the flats, drawn today as a soft blue blur.

## What a wetland is (any option below)
- **Where:** a cell becomes wetland after it stays soaked (moisture ≥ `WETLAND_MOIST` 0.9) with shallow water (under
  `WETLAND_DEEP`, the open-water step: the spec's `OVERLAY_DEEP` measured 5 to 7.5%, half on shallow pond floors) and
  slow flow (under `RIVER_FLOW`) for most (`WETLAND_SHARE` 0.5 of 8 looks) of `WETLAND_YEARS` (3) years in a row; it
  goes back to dry land after as many years without. One byte a cell (`forest.wet`, years soaked, signed), saved
  (`SAVE_FORMAT` 5 → 6, an upgrade step that starts every cell at 0, plus a test).
- **On the map (Claude-led look, within D-101):** the survey symbol for marsh: short tufts of three strokes in rows,
  in the water's ink, over a faint blue-green wash; a Life or Wetland sheet can come later.
- **Measured (`node tools/wetland-run.cjs`, 256², seeds 1 to 4, 100 years, PR 62):** 1.9 to 4.4% of each valley is
  wetland, decade by decade (aim 1 to 4%); at Year 100, 45 to 64% lies within 3 cells of a lake or pond, 15 to 26%
  by a stream, the rest on wet flats. A dry year takes 0.13 to 0.20% of the valley off it; a wet year 0.02 to 0.17%
  (shallow marsh flooded to open water); an ordinary year adds 0.03 to 0.06%. With the novice bot, half the
  wetland carries trees (Wetlands 2: trees do not take on it).

## The choice (Q-030, answered (a), D-121): what a wetland does
- **(a, recommended) A sponge and a firebreak:** it holds water and lets it go slowly (each wetland cell keeps
  `WETLAND_HOLD` of its water through a season, so streams below it run longer into a dry summer); it catches silt
  (floods lay twice the silt there); it does not burn, so a fire stops at its edge; trees do not take on it. Each
  touches a system that exists (water, silt, fire, forest), so it pays back pillar 1 from day one.
- **(b) A mark first:** the wetland is drawn and counted, but changes nothing yet; what it does comes in a second
  slice after the owner has seen where wetlands form. Smaller first step; less to feel.
- **(c) Only with beavers:** no wetlands on their own; they appear only behind a beaver dam (Q-002), so the two
  arrive together. Fewer moving parts, but the valley has no wetlands until beavers come.

## Slices
1. **Wetlands 1 (built, PR 62):** the soaked-years count in the Worker, the save step, the tufts on the map.
2. **Wetlands 2 (a):** holding water, catching silt, stopping fire, no trees; each measured over seeds 1 to 4 with
   the novice bot, and `tools/fire-run.cjs` re-run (fires should shrink a little near wet valley floors).
