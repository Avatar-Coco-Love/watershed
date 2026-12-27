# Roadmap archive: the perf Debt item's history (moved word for word from ROADMAP.md in Audit 70)

- At 10× (4×, this container, 3 runs, medians) our work p95 is 7.3 ms (ok) but the frame gap p95 is 24 ms (budget 20;
  idle is 18 here); "10× with a fire front" work p95 11.3 ms. Next costs: autosave slices (5–10 ms), tree-mark blocks.
  Check on a real phone before more work. Audit 40 (3 runs, medians, work / gap p95 ms): 10× 7.5 / 20.6, water sheet
  8.1 / 19.5, fire front 9.9 / 23.7, pinch 6.2 / 50.4. Audit 50 (3 runs): 10× 9.2 / 25.3, water sheet 9.9 / 26.5, fire
  front 13.4 / 35.2, pinch 8.1 / 57.0; Audit 40's build the same hour (2 runs): 10× 10.1–10.8 / 25.5–28.7, water sheet
  10.5–13.6, fire front 12.5–14.4: the container is slower, not the game (D-017). Audit 60 (3 runs): 10× 9.2 / 22.3,
  water sheet 9.3 / 20.7, fire front 10.3 / 26.3, pinch 6.7 / 57.3; Audit 50's build: 10× 7.7–8.9 / 22.2–23.0. Build 61 (3 runs): pinch 7.2 / 53.2 → 5.6 / 19.3. Claude: code

Audit 70's line, moved word for word in Audit 80:
Audit 70 (one run each, work / gap):
  10× 12.2 / 24.2, fire front 14.4 / 32.2, pinch 7.1 / 18.8; Audit 60's build 11.7 / 25.2, 14.9 / 43.9, 9.3 / 68.2.

## Audit 80's perf line (moved word for word from `ROADMAP.md` Debt in Audit 90)
Audit 80 (3 runs, medians, work / gap):
  10× 11.4 / 23.1, fire front 12.9 / 25.9, pinch 8.6 / 18.5, growing wood 17.4 / 29.8; Audit 70's build (2 runs):
  10× 12.4–13.3 / 23.4–27.7, fire front 11.5–12.2 / 25.6–27.1, pinch 6.3–7.9 / 18.5–19.8.

## Audit 90's perf line (moved word for word from `ROADMAP.md` Debt in Audit 100)
Audit 90 (2 runs, work / gap p95):
  10× 8.5–9.7 / 21.9–25.3, fire front 11.2–12.8 / 24.0–26.9, pinch 6.4–6.9 / 18.7–18.9, growing wood 12.8–14.6 / 27.8–29.6;
  Audit 80's build (2 runs): 10× 7.8–10.3 / 21.5–24.8, fire front 10.9–12.1 / 22.2–24.5, pinch 6.6–7.0 / 18.5–18.7.

## Audit 100's perf line (moved word for word from `ROADMAP.md` Debt in Audit 110)
Audit 100 (2 runs, work / gap p95):
  10× 8.3–10.3 / 24.6–26.2, fire front 9.6–10.7 / 23.8–30.3, pinch 5.6–6.1 / 18.8–19.1, growing wood 10.8–13.0 / 24.6–31.1;
  Audit 90's build (2 runs): 10× 10.5–11.0 / 24.4–24.9, fire front 11.4–13.4 / 24.6–28.1, pinch 5.7–6.0 / 18.2–18.6.

## Audit 110's perf line (moved word for word from `ROADMAP.md` Debt in Audit 120)
Audit 110 (2 runs, work / gap p95):
  10× 9.0–9.3 / 23.8–23.9, water sheet 8.5–10.0 / 25.6–28.6, fire front 11.3–11.4 / 25.7–26.2, pinch 7.5–7.9 / 18.5–21.7,
  growing wood 12.2–14.1 / 26.5–31.1; Audit 100's build (2 runs): 10× 9.5–10.9 / 24.2–26.7, water sheet 9.9–11.8 /
  24.4–36.9, fire front 9.1–12.0 / 26.5–31.5, pinch 7.7–10.3 / 19.3–24.1, growing wood 13.8–15.2 / 29.3–32.4.

## Audit 120's perf line (moved word for word from `ROADMAP.md` Debt in Audit 130)
Audit 120 (2 runs, work / gap p95;
  this machine is faster, compare within a line): 10× 5.7–6.8 / 17.5–18.4, water sheet 6.8–7.2 / 17.6–19.0, fire front 7.3–7.3 / 17.5–18.9,
  pinch 5.0–5.0 / 17.6–17.8, growing wood 9.5–10.9 / 19.9–24.0; Audit 110's build (2 runs): 10× 6.7–6.9 / 18.0–18.9, water sheet
  6.5–7.6 / 17.4–17.9, fire front 7.1–7.7 / 17.6–17.7, pinch 5.3–6.3 / 18.0–18.4, growing wood 10.3–10.7 / 21.6–22.2.

## Audit 130's perf line (moved word for word from `ROADMAP.md` Debt in Audit 140)
Audit 130 (4 runs each, work / gap p95): 10× 8.4–10.1 / 19.2–26.0,
  water sheet 8.8–10.2 / 19.6–26.9, fire front 9.6–12.1 / 19.6–25.0, pinch 6.3–7.4 / 18.4–19.7, growing wood 16.0–16.9 / 26.6–32.3; Audit
  120's build: 7.7–9.7 / 20.2–22.8, 8.5–10.7 / 22.5–27.6, 9.0–11.1 / 19.3–22.9, 6.2–7.7 / 18.0–21.9, 13.6–18.6 / 26.3–39.0.

Moved from `ROADMAP.md` Debt in Build 143, word for word (Audit 140, work / gap p95, ms):
  10× 8.2–8.9 / 20.6–24.8, water sheet 8.2–9.0 / 21.9–25.0, fire front 9.5–11.9 / 21.5–26.2, pinch 6.0–6.7 / 18.4–18.8, growing wood 13.3–16.5 / 27.4–35.6;
  Audit 130's build: 7.3–8.0 / 20.0–21.7, 9.0–9.9 / 21.6–27.9, 10.1–12.5 / 21.1–26.0, 6.1–7.8 / 18.2–18.8, 16.3–19.7 / 33.8–46.3.
