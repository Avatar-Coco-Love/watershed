# Terrain: current rules

Status: **Proposed** unless marked. Code: `src/sim/terrain.js` (pure), drawn by `src/render/map.js`.

- The land is a heightmap, `MAP_SIZE`² cells (256², Q-003), heights 0..1, made from the seed (D-202).
- **Brush (terrain toy, PR 2):** a soft round brush of radius `BRUSH_SCREEN_PX` (36 px) on screen at any zoom, held between `BRUSH_MIN_CELLS` and `BRUSH_MAX_CELLS` cells (PR 8, B-001). Full effect at the centre, fading smoothly to
  nothing at the edge. Heights clamp to 0..1. A tap or click shapes `BRUSH_TAP` at once; holding adds `BRUSH_RATE` per real
  second. Raise and Lower are the two tools (the toy form of Q-001's "hands"; Q-001 still decides the real tool set).
- Shaping runs on real seconds, not game time, so it works the same while paused and at any speed (D-203).
- Only the changed box of cells (plus one cell around it) is redrawn.
- Controls: tap or click (hold to keep going); right-click or Shift+click does the opposite tool; R / L pick the tool;
  arrows move a keyboard brush, Enter or E holds it down (until the key lifts or the window loses focus, B-002).
- **Camera (PR 3):** zoom 1 fits the whole valley above the tool bar, clear of the title and clock plates (on a short landscape
  screen it sits between them, B-003); up to `MAX_ZOOM` (12×). Two fingers pinch to zoom
  and move together to pan; one finger always shapes. A second finger within `PINCH_GRACE_MS` (250 ms) of the first takes
  back the first finger's shaping (it was the start of a pinch). PC: the wheel zooms about the cursor (a trackpad pinch
  too), the middle button or Alt + drag pans, + / − zoom, 0 fits. A pinch, a mouse pan and the wheel move the drawn frame by a CSS
  transform and draw it sharp when they stop (D-237, D-274). Zoomed in, the map never leaves a paper gap inside the
  fit box, and the view follows the keyboard brush. Code: `src/ui/camera.js` (pure), `src/ui/input.js`.
- **Start view on a tall phone (Build 26, D-107, Claude-led layout; Proposed; built in PR 26):** at 390×844 the fitted square valley
  fills only ~41% of the screen (367 px square in a 390 × ~665 px free space between the plates and the bar). The free
  space becomes the fit box as a rectangle: zoom 1 still shows the whole valley (as now, centred in it), but the game
  opens (first load, reload, New valley) at the zoom where the valley fills the box's height, at most `START_ZOOM_MAX`
  (1.6), centred on the valley's middle: at 390×844 about 1.6×, a 587 px tall map showing ~62% of the width. Pinch
  out (or 0) shows the whole valley; zoomed in, no paper gap opens inside the box in either direction. Landscape and PC
  (box wider than tall, or within 15% of square) open at zoom 1 as now. The first-minute hint stays under the map or
  above the bar, never over it. Tests: at 390×844 the map covers ≥ 70% of the free box at start; 844×390 and 1280×800
  start at zoom 1; pinch out reaches the whole valley; New valley and a resize keep the rules; 320×568 too.
- **Contours (D-204):** traced as vector lines (marching squares) in 16×16-cell chunks, stroked at screen resolution
  into a layer that is redrawn whole only when the view moves, else just where the land changed.
