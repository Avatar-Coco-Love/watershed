# Log, PR 121 (moved word for word from `LOG.md` in Build 124)

## PR 121 · v0.3.122 · Build: curved meadows, built but off (2026-12-23)
- **What:** land 3 (`floodRound`, `sim/terrain.js`): filled beds whose contours curve. `makeTerrain`, the save's `land` and the Worker take 3. No
  save format change. **New valleys are still land 2**, so the player sees nothing new.
- **Gates (32 seeds):** sea at Year 10 **22, needed 24: failed**. Novice, land 2 then land 3: sea at Year 30 23, 24; first run Year 7, **8: failed**
  (more than a tenth); run 10,300, 10,700. Raised 8,105, 8,042. On 96 more valleys: sea 76, 69. All in `systems/meadows.md`.
- **Observed:** 45° contour pieces on the beds 99% → 4.6% (hills 4.7%); looked at No. 2, 3, 5, 7, 11 at 390×844: it reads as land. The spec's 25 was
  one lucky draw of the noise: seven draws gave 19 to 23. A design number from one draw needs a few more before it is a gate.
- **Tried after the failure, not built in:** `FILL_DROP` 6e-4 meets every river gate and raises 5% more cells: Q-059 (a).
- **Tests:** `land.test`: land 3 pinned, curved, only in lakes, no pits, under 100 ms, saved, made by the Worker. The contour measure gives land 2 99%, so it
  fails on the old beds.
- **Not checked:** a real phone or player; land 3 past Year 60.
- **Picks (Claude-led, change any with one line):** the code stays in, off, so an answer is a small build; a page of before and after pictures for Q-059.
- **Moved word for word:** LOG PR 119, changelog 0.3.103, ROADMAP 120 and 121.
