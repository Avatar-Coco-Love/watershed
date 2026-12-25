# Log, PR 123 (moved word for word from `LOG.md` in Build 128)

## PR 123 · v0.3.124 · Build: curved meadows on for new valleys (2026-12-24)
- **What:** new valleys (New valley, a link, Today's valley) are land 3 with its own fall, `FILL_DROP_ROUND` 6e-4 (Q-059 a, D-309). Lands 1 and 2 are
  byte for byte as they were; no save format change. From the inbox: both answers adopted (D-309, D-310), in the order it suggests.
- **Gates (32 seeds, fresh runs):** sea at Year 10 24 (needed 24): met. Novice, sea at Year 30 25 (land 2: 23), first run Year 7: met. Cells raised
  +5%: **missed, accepted by the owner** in Q-059.
- **Observed:** on 128 valleys nobody had looked at, 93 reach the sea at Year 10, land 2's 101; the novice's run there is 11% smaller, not bigger. 6e-4 had been
  picked on the seeds it was judged on. Built as the owner chose; 7e-4 measured too (199 of 256, land 2 201): Q-061. A number picked on some seeds is judged on others.
- **Old saves:** two valleys played 6 years in 0.3.123 and loaded here keep every height, their land number and their own Year 1 (Change sheet).
- **Looked at** No. 2 and 7 at 390×844, before and after: the straight lines are gone.
- **Tests:** `land.test`: land 3 pinned again, new valleys land 3, a land 2 save keeps its land in the browser, at most 5% more cells raised over 12 valleys. 3 fail on 0.3.123. 1952 in all, green.
- **Not checked:** a real phone or player; Today's valley on 24 December differs between those who started it before and after this version.
- **Picks (Claude-led, change any with one line):** land 3 has a number of its own, so land 2 cannot move; `tower-run.cjs --land` (3 unless asked).
- **Moved word for word:** LOG PR 120, D-285, Q-049, Q-059 and Q-060, the inbox note.
