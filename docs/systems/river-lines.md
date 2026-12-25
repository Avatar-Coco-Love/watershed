# River lines: there from the first look, and smooth up close (spec, Design 126, D-314)

Status: **Proposed**, Claude-led (a bug, and how a line is drawn, within D-101's map). No sim change, no save change.
How river lines work today: `shores.md` § Shores 2, `src/render/rivers.js`.

## § Build 127
### Seen (0.3.126, played by script)
- **B-033: a valley left paused opens with no rivers.** Pause, close, open again: lakes and marsh are there, every river is
  missing until Play is tapped (No. 2, Year 8, 390×844; still missing after 18 s). The save has the flow (`fx`, `fy`); the page
  starts with `flow: null` (`main.js`, § water) and draws rivers only from the Worker's next water, which a paused clock never asks for.
- **Up close the lines are stiff.** A river two cells wide draws as a sawtooth, and bends are quarter circles between straight
  runs (No. 11, Year 61, 1280×800, zoomed in 5×): the line goes through cell centres, and the strongest cell flips from side to side.

### What to build
1. **Rivers on load.** Make `flow` from the saved `fx`, `fy` (`Math.hypot`, as `flowAt`). Tried in a scratch copy: the soft blue
   bed of the rivers comes back; the **ink lines still do not**, also with `shores.js` taking a null flow. Find why first (look at who
   calls `setNow` and `give` on a paused load). A save with no flow (`fx` null, before format 11) opens as today.
2. **Smooth lines.** In `traceRivers`, a cell's point is no longer its centre but half its centre, a quarter the strongest drawn
   cell above it and a quarter the one below; ends keep their centre. Every piece uses the same point, so joins and block edges meet.
   Tried in a scratch copy (No. 11 and No. 2, Year 18): the sawtooth is a gentle line and corners round off; a line moves at most
   half a cell, so it stays on its blue bed.

### What must not change
Which cells are drawn, the widths, the sea arrows, the chevrons; the fit view's look. `REACH` may need one or two more cells
(a point now reads its neighbours' neighbours): a block retraced alone must equal the same block in a whole trace.

### Testing it needs
- `npm test`; **no valley sweep** (nothing in the sim moves). New tests, each failing on 0.3.126: a valley saved paused and
  opened shows river ink before any step, at 390×844 and with the Water sheet; a hand-made zigzag traces nearly straight; a block
  alone equals the whole.
- One screenshot up close and one fitted at 390×844, before and after, from one save.
- `npm run perf` once against 0.3.126, the same hour. The scratch copy traced about a third slower (389 blocks 6.8 → 9.4 ms, 369 blocks
  12.9 → 17.2, unthrottled); remember each cell's upstream as `down` is, and keep it under a tenth, or say so.

### Not chosen
Loose ends and double lines on flat marsh (they are real threads of flow; hiding more of them is a second look, after this);
curving the water itself (the sim's four ways: D-298).
