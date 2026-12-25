# Sweeps: many valleys at once, without the wait (Build 125, D-312, D-313)

A sweep grows many valleys headless and prints one line for each. How much testing a change needs: `ORCHESTRATION.md` § Testing valleys.

## Use
- **Screen**, on this machine, 16 seeds at most: `node tools/sweep.cjs screen --tool tower-run --from 1 --seeds 8 --years 60 --bots idle`
- **Big**, on GitHub Actions, 256 seeds at most: `node tools/sweep.cjs big --tool tower-run --from 129 --seeds 128 --years 60 --bots idle,novice`.
  A saved result comes back at once. If there is none, it writes `tools/sweep-request.json`: commit it with the `src` it is about, push, and
  run the same command with `--wait`. One request a push; the file staying in the tree is harmless.
- `--set SCOUR_LAY=1;MEANDER_HEAP=0.015` tries config numbers. `--commit <full id>` runs that commit's `src`, for a "before" (tower-run only).
- The result is a text file in `.sweeps/` (not in git), as one machine would print it. `tools/tower-gates.cjs before.txt after.txt` reads two.
- Tools that fit: `tower-run`, `sea-run` (its times in ms differ every run), `salmon-run`. The last two give valley lines only, no joined summary.

## How it works
- **The key:** a hash of `src/sim`, `config.js` without its version and comments, the tool's code, any `src/ui` file it reads (`salmon-run`: `ui/needs.js`) and the settings. Same key, same valleys.
  Seeds are part of it: other seeds are another result.
- **`.github/workflows/sweep.yml`:** `plan` checks the request and stops if the key is saved; up to 20 machines of 4 cores take the seeds;
  `join` fails if a valley is missing or doubled, prints the result in its log and keeps it 90 days as the artifact `sweep-<key>`.
- The tool reads the result from the `join` job's log: artifact files live on a host these sessions may not reach. Nothing is committed.
- It starts when a `claude/` branch pushes a changed request, never on an ordinary push or on `main`; or by hand, once it is on `main`.
  It may only read. The request goes through the file or env and is checked, never put in a shell line (`sweeptool.test`).

## Measured (24 December 2026)
- Towers, seeds 129 to 256, both bots, 60 years (256 valleys): 35 minutes on 4 cores here, **4 min 38 s** on GitHub from push to result
  (19 of 20 machines began within half a minute, each took 2 to 3.5 minutes). Asked again: 3 seconds.
- The 256 lines and both summaries are the same to the last character as this container's: the machines agree.
- A screen here: 4 valleys in 37 s, 8 in 70 s; 16 should take about 2 and a half minutes, per bot.

## Later
- The other tools (`meander-run`, `stock-run`, `wetland-run`, `beaver-run`, `snow-run`, `drought-run`, `fire-run`) join when next needed:
  take `--from`, `--seeds`, `--years`, `--bots`, print one line a valley, and add the name to `TOOLS`. With `--out` and `report`, a summary too.
