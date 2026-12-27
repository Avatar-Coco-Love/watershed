# Time: current rules

Status: real time with pause and 1× / 3× / 10× / 30×, and 2 minutes a year at 1×, are **Confirmed** (D-103, D-324). The rest is
**Proposed**. Code: `src/sim/clock.js`.

- Time is counted in seasons: Spring, Summer, Autumn, Winter; four make a year. The game starts in Spring, Year 1.
- At 1× a season lasts `SEASON_SECONDS` (30) real seconds. A year and 500 years take: 1× 2 minutes and 16⅔ hours; 3× 40 s and 5½ hours;
  10× 12 s and 1⅔ hours; 30× 4 s and 33 minutes.
- **Reading older notes:** before 0.3.143 a season was 10 s and 10× the fastest. "At 10×" in anything measured or written before then is
  today's 30×, its "3×" is roughly today's 10×, and its "1×" is today's 3×. `npm run perf` compares its "30×" lines with the old "10×".
- The valley itself does not know the clock: a game year is the same 120 water steps, so the same seed gives the same valley at every speed.
- What the player waits for does not slow with the clock (Build 142): land and saplings show at once; the water on the map is repainted at
  least every `WATER_REDRAW_REST_SECONDS` (1 s), a step or two at a time; news stays `NOTE_SEASONS` (a third of a season: 10 s at 1×) and
  `NOTE_SECONDS` (5 s) at least; hints, replies, sounds and animals run in real seconds. What does wait for the season's end at 1× (up to 30 s):
  tree growth, worn land and marsh. New circles for beavers come once a year, for salmon in autumn.
- Pause stops the clock. Picking a speed also plays. Keys: Space pauses, 1 / 2 / 3 / 4 pick 1× / 3× / 10× / 30×.
- A save keeps its speed's number: a valley saved at the old 10× opens at 10×, now three times slower (D-324).
- A long frame (the tab hidden, a slow phone) counts as at most `MAX_FRAME_SECONDS`, so time never jumps (D-203).
- Each season shows on the map (autumn woods, winter frost and ice): `systems/seasons.md` (D-109).
- The clock plate (top right) shows season and year; it turns italic while paused, and the Pause button reads "Play".
