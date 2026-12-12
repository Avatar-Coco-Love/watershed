# Wetlands: where water stands slow (options, Design 45)

Status: **Open** (Shared: mechanics and balance; the owner set M3's order in D-112). The choices are Q-030 in
`QUESTIONS.md`. M3 starts after M2's Learn step (D-112), so nothing here is built yet. No names or story here: a
wetland is the pitch's own word (D-100); anything named beyond that is the owner's.

## Why
The pitch promises beavers whose dams make wetlands (D-100), and D-112 builds wetlands first, so beavers have
something to make. In Design 45 (No. 21, Year 10) the valley floor already has the ground for them: shallow,
slow water spread around the lake heads and where streams meet the flats, drawn today as a soft blue blur.

## What a wetland is (any option below)
- **Where:** a cell becomes wetland after it stays soaked (moisture near 1) with shallow water (under the lake step,
  `OVERLAY_DEEP`) and slow flow (under `RIVER_FLOW`) for most of `WETLAND_YEARS` (3) years in a row; it goes back to
  dry land after as many years without. One byte a cell (years soaked, signed), saved (`SAVE_FORMAT` 5 → 6, an
  upgrade step that starts every cell at 0, plus a test).
- **On the map (Claude-led look, within D-101):** the survey symbol for marsh: short tufts of three strokes in rows,
  in the water's ink, over a faint blue-green wash; a Life or Wetland sheet can come later.
- **Measured before building:** share of each valley that becomes wetland in 100 years on seeds 1 to 4 (aim: 1 to
  4%, mostly lake heads and stream flats), and how a dry year and a wet year move it.

## The choice (Q-030): what a wetland does
- **(a, recommended) A sponge and a firebreak:** it holds water and lets it go slowly (each wetland cell keeps
  `WETLAND_HOLD` of its water through a season, so streams below it run longer into a dry summer); it catches silt
  (floods lay twice the silt there); it does not burn, so a fire stops at its edge; trees do not take on it. Each
  touches a system that exists (water, silt, fire, forest), so it pays back pillar 1 from day one.
- **(b) A mark first:** the wetland is drawn and counted, but changes nothing yet; what it does comes in a second
  slice after the owner has seen where wetlands form. Smaller first step; less to feel.
- **(c) Only with beavers:** no wetlands on their own; they appear only behind a beaver dam (Q-002), so the two
  arrive together. Fewer moving parts, but the valley has no wetlands until beavers come.

## Slices (if a or b is picked)
1. **Wetlands 1:** the soaked-years count in the Worker, the save step, the tufts on the map (b stops here).
2. **Wetlands 2 (a):** holding water, catching silt, stopping fire, no trees; each measured over seeds 1 to 4 with
   the novice bot, and `tools/fire-run.cjs` re-run (fires should shrink a little near wet valley floors).
