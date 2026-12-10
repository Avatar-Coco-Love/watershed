# Seasons on the map: current rules

Status: showing each year on the map, with the clock and every rate unchanged, is **Confirmed** (D-109, owner). What
shows and how it looks is **Proposed** and Claude-led (look details). Code: `src/render/seasons.js` (when),
`src/render/water.js` § seasons (how), numbers in `src/config.js` § seasons on the map.

## Why
A year passes in 40 s at 1× (4 s at 10×), and woods, soil and rivers change over decades: between two glances the map
looked the same. Each season now has its own face, so time passing reads at a glance, even paused.

## What shows (map sheet only; the Water, Soil and Forest sheets stay analytic)
- **Autumn: the woods turn.** Under each wood a warm wash, amber dappled with rust cell by cell, as strong as the cover
  (none under `FOREST_MARK_MIN`). It comes in through late summer, is full mid-autumn and gone early in winter
  (`AUTUMN_SHOW`). The tree marks stay ink, as a survey sheet's symbols.
- **Winter: frost.** A pale wash over dry land, thin on the valley floor (`FROST_LOW`), thick on the heights
  (`FROST_HIGH`, rising between the heights in `FROST_LINE`), and thinner under a wood (`FROST_UNDER_WOOD`: a closed
  canopy keeps off 60%). From late autumn, full all winter, thawing in the first days of spring (`FROST_SHOW`).
- **Winter: ice.** Still lakes (not their inked shore) go `ICE_MIX` of the way toward pale ice; rivers keep their ink,
  since they still run.
- **Spring: high water.** Not built yet (slice 2). Measured: open water in spring is only ~10–20% more than in summer
  (`config.js` § water: 5 to 6.5% against 4.5 to 6%), too little to read. To be designed in slice 2.

## Timing
- Read from the water's own step count (the water shown), not the clock, so the map never shows a season the water has
  not reached. The same at every speed; nothing here touches the simulation or the save.
- Each look is a ramp over the year: `[starts, full, fading, gone]` in seasons from the start of spring. The map sheet
  is repainted every `WATER_REDRAW_STEPS` (a fifth of a season), so a look comes in over two or three repaints.

## Cost (drawing budget, D-207)
- The season's wash is built into a cached layer of 32-bit pixels, rebuilt only when the look moves a ninth
  (`WASH_STEPS`) or the trees come back (once a season); a repaint copies it under the water. Measured at 4× throttle,
  256², over a year of repaints: `renderWater` p95 ~4 ms without seasons, ~5 ms with (built in full every repaint it
  was ~8 ms).
- Land reshaped in winter frosts by its new height at the next rebuild (within a season).

## Slices
1. **Build 32 (done):** autumn woods, winter frost and ice, on the map sheet.
2. **Next:** spring high water: a look that makes the spring flood read (options: rivers drawn wider in spring; a
   dotted high-water line kept through summer where spring water stood; a fresh-green wash on wet meadows).
