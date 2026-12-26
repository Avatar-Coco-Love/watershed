# Decisions: the time-lapse and its share picture (D-264 on)

Newest first. Spec: `systems/timelapse.md`. The owner asked for it in the fourth run of 6 (D-259).

### D-319 Design 135's picks: 136 news shows you where, 137 the lapse ends today, 138 the valley's numbers, 139 B-035 (Claude, 2026-12-26)
From sessions played as a new player (`LOG.md` PR 135), worst first. All Claude-led (UI, wording, a bug); none changes the valley. Specs: `systems/news.md`, `valley-now.md`.
Not chosen: steeper meadows (the owner's: Q-061); Scenarios 1 (Q-004); fallen wood in the rivers (`systems/links.md` D: new mechanics, after Scenarios);
a slower clock while a fire burns (mechanics, Shared); sharper time-lapse frames (four times the storage, D-264).

### D-270 Build 89's sheet switch picks (Claude, Build 89; D-268)
One row of three buttons, Map / Forest / Water, under the year line, the pressed one inked; F, W, M on keys (F or W
again goes back to the Map, as the game's own sheet keys do). Forest: the land paled by `OVERLAY_FADE`, woods steps in
the Forest sheet's three greens at 0.6 / 0.8 / 0.92, rock and open water as that sheet's, wetland a soft green. Water:
lakes 0.88, rivers the deep step at 0.85, wetland the damp step. Kept for the visit, never stored; the share picture
stays the Map. Not chosen: the switch following the game's shown sheet (the lapse is its own plate); Soil and Change
sheets (frames hold no soil depth beyond bare rock, and no start land per frame).

### D-268 Build 88 ships the marks; the sheet switch is Build 89 (Claude, Build 88; D-265)
The years that mattered are kept as [year, kind] pairs in the store's index (format 2), with `seen` for the first dam
and run; a format-1 store reads with no marks and notes what stands at its first look. A tap jumps to the first frame
at or after the mark; a group says its most telling mark. The Map / Forest / Water switch moves to PR 89 (one topic a
PR, each slice playable on its own). Not chosen: a flag byte in each frame's entry, as the
spec had it (thinning would drop marks with their frames; fires need their own year for the line); ticks in a row of
their own (a 44 px row more on a 568 px phone); weather words while playing (most decades have a wet year).

### D-267 Build 87's look and behaviour picks (Claude, Build 87; D-264)
Frames: the map's hill shade at its own strength per block; woods washes 0.2 / 0.38 / 0.55; rivers a light wash (0.32:
a river flag per 4×4 block at full blue drowned the frame); a thinned store doubles its spacing. Year 500 opens the
lapse only when the clock crosses it during a visit. In a frame that allows neither share nor download, the picture
shows in the plate to press and hold. The plate puts the frame beside the controls on a wide screen. Not chosen: a
hairline river drawn over the scaled frame (more code, little gain at 64²); opening at load for a save past Year 500.

### D-265 Design 85 picks PR 88: Time-lapse 2, the years that mattered (Claude, Design 85; D-259)
PR 88 marks the lapse's scrub bar with wet years, dry spells, big fires, the first dam and the first salmon run, a tap
jumps there, and the plate switches between the Map, Forest and Water sheets. Needs nothing from the owner (UI and
code are Claude-led; it reads systems already built). Chosen because it turns PR 87's frames into the valley's story
told by the land (pillars 2, 3, 7). Not chosen for 88: How to play following a turned phone (small; stays the
fallback if 87 slips); a late-autumn first snow (a fourth snow PR in a row); `main.js`'s split (nothing to play);
snowy and thin winters (Q-044 c, not picked by the owner for this run).

### D-264 Time-lapse 1: small frames noted as you play, the lapse opens once at Year 500, play goes on (Shared, taken as recommended; Design 85, D-259)
Mechanic (Shared, as recommended per D-259): (a) a 64×64 frame every 10 years, noted on the main thread as Autumn
begins, kept in its own storage keys beside the save (no `SAVE_FORMAT` change); at Year 500 the time-lapse opens once
and play goes on (the free valley has no ending, D-104). Not chosen: (b) replaying the seed and a stroke log (minutes
on a phone, breaks when rules change); (c) only a before/after picture; an ending screen at Year 500.
Claude-led picks: 64² (measured in Design 85 at 390×844 against 128²: softer but reads as the valley, a quarter of the
storage: ~11 KB a frame, ~560 KB for 51); 10 years apart; up to 60 kept, thinned evenly; one key a frame (no
1 MB rewrite each decade, Debt's autosave hitch); 5 frames a second with cross-fades; no contours in frames; the
share picture 1080 × 1350 (a phone post), the valley now at full detail plus a strip of five years; its wording.
A line of story on the picture waits on the owner (Q-045).
