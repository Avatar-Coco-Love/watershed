# Time-lapse: the valley's 500 years in a few seconds, and a picture to share

Next: it ends today, `valley-now.md` (Build 137). Status: **Proposed** (Design 85, D-264, D-265; asked for by the owner in D-259). Build 87 built in 0.3.87 (D-267). Pillars 3 (slow cause, visible
effect) and 7 (made to be shared, `VISION.md`). The look stays the living topographic map (D-101, Confirmed); how the
frames and the picture are drawn inside it is Claude-led. Code to come: `src/sim/lapse.js` (take and read a frame,
pure), `src/ui/lapse.js` (the store, the plate, the player), `src/render/lapse.js` (a frame and the share picture).

## What the player sees (the goal)
Every 10 years the valley is quietly noted. From the Menu, **Time-lapse** plays the valley from Year 1 to now in about
ten seconds: lakes fill, woods creep up the slopes and burn back, rivers wander. When the clock first reaches Year
500 the time-lapse opens by itself, once, and plays. **Share** makes one picture (the valley now, large, with a strip
of earlier years under it) to post or save. Play goes on after Year 500: the free valley has no ending (`scenarios.md`).

Options weighed (Design 85, D-264): `archive/timelapse-options.md`.

## Build 87: Time-lapse 1 and the share picture
**Frames** (`sim/lapse.js`, pure): `takeFrame(terrain, water, forest, soil)` → `Uint8Array(2 × 64 × 64)`, each byte
pair a 4×4 block of the 256² map: byte 0 the mean land height × 255; byte 1 bits 0–1 woods (mean cover under 0.1,
0.4, 0.7, or more), bit 2 open water on over half the block (depth > `WATER_SHOW`), bit 3 a river cell in it
(`levelOf(flow) > 0`, `render/rivers.js`), bit 4 wetland on over half, bit 5 bare rock on over half. `readFrame`
unpacks it. Size and spacing in `config.js` § lapse: `LAPSE_SIZE` 64, `LAPSE_EVERY` 10, `LAPSE_KEEP` 60.
**When:** as Autumn begins (woods full, no snow or ice) of Year 1 and every Year divisible by 10, on the main thread
from the season's synced layers (under 1 ms; check it). Past `LAPSE_KEEP` frames every other one between the first
and the last is dropped, so a long valley keeps an even spread.
**Store** (`ui/lapse.js`): one `localStorage` key a frame, `watershed.lapse.<year>`, base64 (~11 KB), plus
`watershed.lapse` = { format 1, seed, years, shown500 }; each access in try/catch; a frame is written once, never in
a frame that holds a save slice. A New valley clears them; a store from another seed is ignored and cleared. Storage
full: frames stay in memory for this visit. An older save has no frames: the lapse starts with Year 1 remade from the
seed (as the Change sheet does) and then the frames from now on. No `SAVE_FORMAT` change (the valley's save is untouched).
**Drawing** (`render/lapse.js`): a frame as the map is drawn, at 64 px, then scaled up smoothly: the height tints and
hill shade of `render/map.js` (shade scaled by 4 for the coarser cells), woods as a green wash by their step, open
water and rivers in the map's water blue, wetland tufts a darker green, bare rock pale. Between two frames a
cross-fade. No contours in frames (64² lines jitter); measured in this Design: 64² reads as the valley, softly.
**The plate:** the menu's paper plate style, opened from a Menu row **Time-lapse** (shown once a frame after Year 1
exists) or by itself at Year 500. The frame square fills the plate's width (max 480 px); under it the year
("Year 230"), a scrub bar the full width (44 px tall), then **Play/Pause**, **Share**, **Close** (each ≥ 44 px).
Plays at 5 frames a second, stops on the last. Keys: Space play/pause, ← → a frame, S share, Esc close.
Opening pauses the clock; closing restores the pause state from before (as the menu does, `menu.md`).
**Share picture** (1080 × 1350, drawn in code at each tap, never a file in the repo): the valley now at full detail in
a 1000 px square (the Map sheet's own drawing: `renderMapImage`, the water, the woods' marks, `drawContours`), a strip
of five frames under it (Year 1, then four spread evenly to now) each labelled with its year, and a footer line:
"Watershed · Survey sheet No. <seed> · Year <now>" and the facts woods %, wetlands %, salmon run (`forestShares`,
`countWet`, `forest.salmon[4]`). Fonts: the page's serif stack. Share with `navigator.share({ files })` where
`navigator.canShare` allows; else a download `watershed-<seed>-year-<now>.png`; if both are blocked (the playtest
Artifact's frame), the picture opens in the plate to press-and-hold save.
**Debug:** `window.__ws.lapse` = { frames, open(), card() } for tests.
**Tests** (`tests/lapse.test.cjs`): `takeFrame` is deterministic and 8192 bytes, and its bits match a hand-made
valley; thinning past `LAPSE_KEEP` keeps the first and last; the store round-trips, survives a throwing `localStorage`,
ignores another seed's frames; an older save opens with Year 1 from the seed; the plate's buttons are ≥ 44 px and
inside the screen at 390×844, 320×568 and 844×390; opening pauses and closing restores (also when already paused); at
Year 500 it opens once, not again after a reload; `card()` is 1080 × 1350 and not blank. Check by hand: the page
hidden and shown with the plate open, and a frame not dropped at 10× (`npm run perf` once).
**Wording** (Claude-led, change any with one line): the row "Time-lapse", the buttons, "Year N" under the frame,
the footer line above. A line of story on the picture is the owner's (Q-045); the build ships without one.

**As built (0.3.87, D-267):** shade at the map's strength per block; rivers a light wash; `every` in the index doubles
when the store is thinned; Year 500 opens when crossed during a visit; Share's picture shows in the plate inside a frame.

## Build 88: Time-lapse 2, the years that mattered (Design 85's pick, D-265)
Marks along the scrub bar for the valley's big moments, so the lapse tells its story through the land itself: a blue
tick for each wet year and an ochre one for each dry spell (both from the seed, `sim/weather.js`: nothing stored), a
red tick where a fire burnt more than 2% of the valley, a brown one where the first beaver dam of a valley stood, a
silver one for the first salmon run. Fires, dams and runs are noted with each frame (a byte of flags in the frame's
store entry: `watershed.lapse` gets `marks`, its format 2, a format-1 store reads with no marks). A tap on a tick (≥ 44 px
target, ticks closer than that share one) jumps to that frame; the year line then says what happened in plain words
("Year 212 · a wet year", "Year 340 · fire"). The share picture's strip prefers frames at marked years.
**Moved to Build 89 (D-268):** a **sheet switch** on the plate (Map / Forest / Water, the frame's own bits drawn as
those sheets draw them).
Tests: ticks from the seed match `isWetYear`/`isDryYear`; a fire over 2% sets the flag; a tap jumps; a format-1
store loads. Fallback if Build 87 slips: 88 builds How to play following a turned phone (`ROADMAP.md` M2, Debt).

**As built (0.3.88, D-268):** marks are [year, kind] pairs in the index (format 2), not a byte per frame; a fire is
looked at as each Winter begins (`LAPSE_FIRE_SHARE` 0.02); a tap jumps to the first frame at or after the mark; a
group says its most telling mark; while scrubbing the line names a fire, dam or run in the frame's span; Shift+← →.

## Build 89: Time-lapse 3, the sheet switch (D-268)
Three buttons under the year line, **Map / Forest / Water** (≥ 44 px, the current one pressed), drawing the frame's
own bits as those sheets draw them: Map as now; Forest the woods steps strong over a pale land, rock and wetland as
the Forest sheet's; Water the open water and rivers strong, land pale. Kept for the visit (not stored). The share
picture stays the Map. Tests: each switch changes the drawn frame; buttons ≥ 44 px inside 390×844, 320×568, 844×390.

**As built (0.3.89, D-270):** as specced; keys F, W, M; Forest woods 0.6 / 0.8 / 0.92 in the Forest sheet's greens.
