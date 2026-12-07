# Decisions: tech (D-200 to D-299)

### D-200 Plain JS + Canvas 2D, no build step, no runtime dependencies (owner, 2026-12-06)
The simulation runs in pure modules (`src/sim/`) that can move into a Web Worker. Not chosen: WebGL (kept as a later option if
drawing gets slow), Godot (heavy web builds on phones, a build step).

### D-201 Tests: Node's built-in runner style, Playwright for the browser
`npm test` runs `tests/run.cjs`: every `tests/*.test.cjs`, one dot each, detail only on failure (Gloamdeep D-981: full output
once put 436 KB into a conversation). Playwright is the only dev tool, installed in CI and already present in cloud sessions.

### D-202 The map is a seeded heightmap drawn as contour bands
`src/sim/terrain.js` makes the land from a seed (value noise, several octaves, a valley carved down the middle).
`src/render/map.js` draws elevation tints, hill shading and contour lines every `CONTOUR_STEP`. Not chosen: tiles, sprites.

### D-203 The clock and the brush run on real seconds, each frame capped
The season clock advances by real seconds × speed; the brush by real seconds only, so shaping works while paused. Each frame
counts at most 0.25 s, so a hidden tab or a stalled phone never jumps time. Not chosen: a fixed-step game tick for the clock
(comes with the water simulation in M1, when the sim needs equal steps); brush strength scaled by game speed (10× would
make the brush ten times harder to control).

### D-205 One valley saved in localStorage as SAVE_FORMAT 1 (Claude-led, PR 4)
`src/sim/save.js` (pure) writes JSON: format, version, seed, size, the clock, and the heights as base64 Uint16 (steps of
1/65535; 175 KB for 256²). `src/ui/store.js` wraps localStorage in try/catch. Saved after a stroke, button or key (at
most every 0.5 s), every 5 s while the clock runs, and when the page is hidden or closed. On start the save loads unless
`?seed=` names another valley. Older formats pass through `UPGRADES[n]` step by step; newer or broken saves are refused
and a fresh valley starts. Not chosen: Float32 heights (twice the size, no visible gain); only the seed plus a list of
brush strokes (replay grows without end and breaks when brush numbers change); IndexedDB (async, more code, not needed
at this size). Cost: ~10 ms per save on a 4× throttled CPU; move it into the sim worker if the budget PR needs it.

### D-204 Contours are vector lines at screen resolution (Claude-led, PR 3)
`src/render/contours.js` traces each contour level with marching squares, caches segments in 16×16-cell chunks (a brush
stroke forgets only the chunks it touches), and strokes them with a fixed CSS-pixel width into a screen-sized layer. The
256 px image now holds only tints and shading. Not chosen: a larger contour image (memory grows with the square of zoom,
still blurs past it); redrawing contours per frame without a layer (about 35 ms a frame in headless software rendering).

### D-206 Water moves as "virtual pipes" in fixed steps per season (Claude-led, PR 5, Proposed)
Each cell keeps a depth and four outflows to its neighbours, driven by the drop in water surface; a fixed number of
steps per season keeps every speed the same valley (spec: `systems/water.md`). Not chosen: flow lines traced straight
downhill from each cell (fast, but no pooling or backing up behind a bank); the full shallow-water equations (closer to
real, too heavy for a phone at 10×); water as moving particles (pretty, but noisy and hard to keep deterministic).
