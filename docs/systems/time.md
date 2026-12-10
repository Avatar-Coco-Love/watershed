# Time: current rules

Status: real time with pause and 1× / 3× / 10× is **Confirmed** (D-103). The rest is **Proposed**. Code: `src/sim/clock.js`.

- Time is counted in seasons: Spring, Summer, Autumn, Winter; four make a year. The game starts in Spring, Year 1.
- At 1× a season lasts `SEASON_SECONDS` real seconds (placeholder 10 s until Q-005: a year is 40 s, 500 years about
  5½ hours at 1× or 33 minutes at 10×).
- Pause stops the clock. Picking a speed also plays. Keys: Space pauses, 1 / 2 / 3 pick 1× / 3× / 10×.
- A long frame (the tab hidden, a slow phone) counts as at most `MAX_FRAME_SECONDS`, so time never jumps (D-203).
- Each season shows on the map (autumn woods, winter frost and ice): `systems/seasons.md` (D-109).
- The clock plate (top right) shows season and year; it turns italic while paused, and the Pause button reads "Play".
