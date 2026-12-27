# Log PR 139 (moved word for word from `LOG.md` in Build 141)

## PR 139 · v0.3.140 · Build: lines at full width soon after a stroke, B-035 (2026-12-27)
- **What:** `ui/thinwork.js` (new) keeps which blocks were last stroked as drafts; `render/frame.js` tells it of each stroke of the line layer, and `main.js` § loop gives it every fourth
  free frame. No sim change, no save change; no sweep.
- **Reproduced** (No. 3, a wood end to end, 10×, 4× throttle, 390×844): 186 blocks still in the old queue 13 s after the lift. Most had been put right by tree marks passing over them, but
  11 (after one stroke) and 15 (after two) were truly thin all 13 s. Now 0 after 2 to 3 s.
- **Two more causes, both fixed:** a second stroke's list replaced the first's, so what still waited was lost; and while a brush is held every line is a draft, trees far from
  the finger too, so 57 to 163 blocks are thin at a lift, not only those under the stroke.
- **Cost:** `npm run perf`, 2 runs each in turn: level, but one new run at plain 10× had an 83 ms gap p95 (others 22 to 23). Not seen again in 4 more runs each (18 to 21 both), and no line is thin in that
  scenario. In the 3 s after a lift in that wood: work p95 +0.8 to +2.1 ms in 4 pairs (old 10.8 to 18.8, new 12.5 to 20.8), already over the 8 ms budget.
- **Looked at** 390×844, 3 s after a stroke in the wood, old and new side by side: no seams.
- **Tests:** `thinwork.test` (new, 15). Its browser part, run on 0.3.139, fails there (2908 colour values off a full restroke, limit 400). 2288 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line; D-320):** every fourth free frame; nearest the brush first; at most 2 × 2 blocks at once; no thin-line work while a brush is held or the view moves.
- **Moved word for word:** LOG PR 136, changelog 0.3.121, one "Play" line from PROGRESS, two ROADMAP lines.
