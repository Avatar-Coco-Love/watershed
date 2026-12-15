# Snowmelt 1 and 2: measured (moved word for word from `systems/snowmelt.md` in PR 86)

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

