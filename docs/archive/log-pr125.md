# Log, PR 125 (moved word for word from `LOG.md` in Audit 130)

## PR 125 · v0.3.126 · Build: valley sweeps in minutes, not hours (2026-12-24)
- **What:** `tools/sweep.cjs` and `sweep.yml` (`systems/sweeps.md`, D-313): a screen here (16 seeds at most), a big sweep on up to 20 GitHub machines,
  results saved by key. The 60-minute limit and testing sized to the stakes are in CLAUDE.md, `ORCHESTRATION.md` and its brief. The game is unchanged.
- **Measured:** towers, seeds 129 to 256, both bots, 60 years: 35 min here, 4 min 38 s on GitHub, 3 s when asked again. Every line and both
  summaries match Build 124's own run to the last character, so the machines agree. A screen of 8 valleys: 70 s.
- **Observed:** this container cannot download artifact files (their host is closed to it), but it can read a job's log: the result is there.
- **Tests:** `sweeptool.test`, 12; `docs.test` lets a moved turn be named. The new test caught the join losing every line of `salmon-run`. 1966 in all, green.
- **Not checked:** `sea-run` and `salmon-run` on GitHub (sea ran here, salmon's lines only in the test); starting by hand, possible once on `main`.
- **Picks (Claude-led, change any with one line):** 16 seeds a screen, 256 a big sweep; saved 90 days; the last request stays in the tree;
  three tools fit now, the others join when next needed.
- **Moved word for word:** ROADMAP 125.
