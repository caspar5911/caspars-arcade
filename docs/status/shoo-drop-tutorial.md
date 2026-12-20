# Shoo! DROP controls and tutorial

The default is Left and Low. Settings store `dropSide` and `dropHeight` alongside the existing booleans in `shoo-settings`. Middle and High lift the button by roughly 10% and 20% of the playfield height. Low keeps the old bottom offset.

The three lessons wait three seconds and require a full charge. An incoming slipper takes priority. The belly lesson gets a short introduction before target advice because the first dish sits beside Uncle. Time spent on other cues pauses its four-second timer. Each new flight retries unfinished lessons. A successful drop sets `shoo-dropped-present`, a block sets `shoo-blocked-slipper`, and a hit on either person sets the existing `shoo-landed-present`. The old `shoo-drop-lesson` recorded exposure only.

## In-flight guidance and results

The DROP caption sits under the score and belly at the top of the play area. It temporarily uses the space for score targets and the local-only note. The caption has no controls and ignores pointer events. A resize observer measures the lower edge against the renderer’s screen coordinates. If there is too little room above world y=120, the pigeon or high fries, the caption hides. The thin arrow, lane chevrons and target rings draw behind the course.

After each of the first three flights that actually showed the belly caption, results offer **Watch how to drop**. The shortcut restarts the inline How to play demo, scrolls it into view and focuses its playback control. The offer count uses `shoo-drop-demo-offers`. How to play keeps the demo available independently of this count. The in-flight demo dialog and its pause path are gone.

## Replay and checks

The 9.2-second demo uses seed 9. After the automatic launch, flap at ticks 63, 126, 189, 252, 315, 378, 441, 533, 547, 629, 659, 681, 707, 773, 803, 837 and 901. Drop at ticks 707 and 855. Heists occur at 533 and 665. The warning starts at tick 629. The block at tick 733 starts the highlight ring and **SPLAT! Blocked** caption. The next 25 ticks take 600 ms (0.347×). The second present lands on Uncle at tick 922 for 50 points.

The engine throws from behind the bird. The pigeon flaps away as it drops and the slipper meets the present below it. At the block, bird and slipper centres are 125.91 world units apart, leaving 103.31 between hit circles. The splat itself is 102.54 units from the edge of the bird’s hit circle. The replay uses the original engine, without a shield save or a crash. Motion reduction steps through six stills.

- `bash .team/check` passed all 36 test files.
- `node --test --test-isolation=none --test-name-pattern='lesson|DROP|tutorial|Daily coalesces' tests/shoo.test.mjs` passed 14 tests including subtests. Coverage includes static markup and CSS checks, mocked app input, results visibility, playback timing and replay clearance.
- `git diff --check` passed. The engine, replay validation and server files are unchanged.

## Browser handoff

Chromium verification is pending with the lead. Check 360×640, letterboxing, safe areas and large text. On `?seed=9`, tap through the caption to flap and check that the second plate stays visible. Check both DROP sides and all three heights. Confirm that the results shortcut reveals the demo and moves keyboard focus to Pause or Next frame. Check the warning, block ring and Uncle hit with motion on and off.
