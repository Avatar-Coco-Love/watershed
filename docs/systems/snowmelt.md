# Snowmelt: snow on the heights, melting into the streams in spring

Status: **Proposed** (Build 82, Snowmelt 1, D-258; Build 84, Snowmelt 2, woods shade the snow, D-262). Snowmelt is a mechanic (Shared); in the owner's run of 6 every
Shared question takes the recommended option (D-251), so Snowmelt 1 builds (a) below. Look stays within the living
topographic map (D-101, Confirmed). Code: `src/sim/snow.js` (melt, share), `stepWater`'s `snowing` (snowfall) and
`advanceWater` in `src/sim/water.js`; drawn by `snowWord` in `src/render/water.js`. Numbers: `config.js` § snow.
Tests: `tests/snow.test.cjs`. Measuring run: `tools/snow-run.cjs`. Earlier notes: `water.md` (winter rain
placeholder), `floods.md` § later, `seasons.md` (frost, ice).

## What the player sees (the goal)
In winter the high ground turns white: a survey sheet's snowfield, paper white with a fine blue stipple, deepest on
the peaks and fading at its edge. Through spring the white shrinks up the slopes, low ground first, and the streams
below run fuller into summer. A valley shaped higher (Raise) holds more snow; one cut down holds less.

## Options (Shared; (a) built)
- **(a, recommended, built) A snowpack above a snow line.** Winter's rain on high ground lies as snow instead of
  running: none below `SNOW_LINE[0]` of the land's height, all above `SNOW_LINE[1]`, a share between. In spring each
  cell melts an even share a step, gone `SNOW_GONE[0]` of the way through spring at the line's foot and by
  `SNOW_GONE[1]` at its top. Every drop is kept; snow is saved (format 12). Simple, readable, and a new link:
  heights → snow → the streams' timing.
- **(b) Snow by warmth (degree-days).** A temperature per cell from height and the day of the year; snow falls when
  cold anywhere, from late autumn, and melts by warmth, so warm spells thaw it mid-winter. Truer, but a new layer
  to tune and explain, and twice the cost a step. Not chosen now; a later slice could add it.
- **(c) No held snow: a spring melt pulse.** Extra spring rain on high ground, nothing stored. Cheapest, but nothing
  to see in winter and no link to the land's shape. Not chosen.

## Rules (built, Snowmelt 1)
- Only a valley with a seed snows (the game always has one; bare tests do not), only in winter.
- Snow neither runs, dries nor soaks; fire, soil wash and wetlands ignore it (later slices may not).
- **Woods shade it (Snowmelt 2, D-262):** a cell's gone-by step moves `SNOW_SHADE` (0.6) × its cover (to 1, a closed
  wood) of the way on to spring's end, never past it: a closed wood at the line's foot keeps its snow to 0.68 of
  spring instead of 0.2, on the peaks to 0.88 instead of 0.7. The cover is read each step, so a wood burnt in spring
  lets its snow go at once. Woods do not change how much snow falls.
- The melt goes onto its own cell before that step's rain; the pipes carry it downhill.
- Wet and dry years change winter's rain, so a dry winter lays 0.8 of the usual snow; wet winters are as usual (1×).
- Drawn only on dry land on the Map sheet; lakes keep their winter ice. Over the frost wash, which still shows below.

## Measured (`tools/snow-run.cjs`, 128², seeds 1 to 4, Years 4 to 30, water only, against 0.3.81)
- Snow at winter's end on 22 to 46% of the valley (over `SNOW_SHOW`); none lasts into summer.
- At the mouth, spring's top step: ordinary years +1 to +3%, wet years +0 to +2%; most river and open water in a
  spring within 1 point (floods stay in range). Summer outflow +0 to +3%.
- A headwater stream on ground above 0.6 (seeds 1 and 3; on 2 and 4 the tool picks another stream with snow on):
  winter flow −8 and −4%, spring −29 and −10%, summer +17 and +10%. The melt
  first refills the high ponds that winter would have kept full, so the high streams' water moves from winter and
  spring into late spring and summer: snow keeps the high streams running into summer.
- Frame cost (`npm run perf`, 4×, against 0.3.81 on the same machine): every scenario within run noise; the Worker's
  step 11.2 ms both. A save with snow lying is one more 16-bit layer (on hide: 117 → 133 ms all at once).

## Measured, Snowmelt 2 (`snow-run.cjs --wood 1`: a closed wood on all ground above 0.6, against 0.3.83 with the same wood)
- Snow lying at mid-spring: 24 → 42%, 29 → 37%, 6 → 24%, 6 → 19% of the valley (seeds 1 to 4); winter's end unchanged.
- Headwater stream: spring −3 to −4%, summer +0.2 to +1.5%; the mouth's spring top step and summer outflow within 2%.
  The melt moves later, but most of it still reaches the streams in spring: the visible part is the white lingering.

## Later slices (Proposed)
- **Snowmelt 2 (PR 84, built):** woods shade the snow (Q-044 a, D-260, D-262). **Snowmelt 3 (PR 86):**
  rain on snow in a wet spring brings the big melt flood at once (Q-044's b, D-259).
- A late-autumn first snow on the peaks; snow by warmth (option b); avalanches clearing a slope (needs the owner).
