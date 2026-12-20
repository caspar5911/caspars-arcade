# Shoo! DROP controls and tutorial

## DROP button placement

Settings → **Move DROP button** hides the menu and stops gameplay while the player drags with touch or mouse. **Done** saves the centre as fractions of the visible play area in `shoo-settings.dropPos` and returns to Settings. **Reset** restores the responsive left/low default and keeps placement open. Existing side and height preferences migrate from their original anchors at the current viewport size. Layout clamps the button after resize and keeps it clear of the HUD and placement controls. Node tests cover the default and Reset, clamped drag saves, invalid storage, legacy migration and resize with mocked layout. `bash .team/check` passed all 36 test files. Chromium QA remains with the lead.

## Interactive DROP lessons

After three seconds of flight, a full charge enables two one-time prompts. A safe slipper block takes priority. A safe head hit can trigger first if no block is available. Each successful block sets `shoo-drop-slipper-done` and a hit on either Uncle or Aunty sets `shoo-drop-head-done`. Prior successes recorded in `shoo-blocked-slipper` and `shoo-landed-present` also count. The guided present suppresses another prompt of the same type while it falls. Only actual engine events complete the lessons. The app skips freezes for flights with a Daily ghost, seeded debug flights, debug and FPS views, fast-forward and death previews.

At each eligible tick the tutorial checks for an incoming slipper or a reachable head in the current or next gate. For Uncle it uses the engine's existing aim check. For Aunty it checks horizontal range and lets the engine resolve her moving head. With a candidate it deep-copies the run once, drops one present and steps without flaps. The new present must produce the matching hit while the bird remains alive. A block must involve the incoming slipper by its arrival tick. The simulation stops on death, present removal or the deadline. A full fall from ceiling to floor bounds the work to 94 engine steps. With no candidate there is no clone or speculative step.

In a local Node 24 timing run, seed 9 took about 22 µs per call across ticks 629–696 with the head lesson complete and an incoming slipper. Ticks 533–536 with both lessons open averaged about 5 µs per call. These are medians of five warmed batches of at least 5,000 calls on saved tick states, excluding setup and rendering. Phone timings remain unmeasured.

The frame loop stops at the first qualifying tick, including partway through a long frame. The prompt spotlights the bird and target. Its arrow starts at the measured DROP button, which moves right temporarily if it would obscure either subject. Reduced motion keeps the ring steady. Hiding the tab preserves the prompt. Only DROP, S, ArrowDown or right-click spends a charge and runs the pending tick immediately, discarding elapsed wall time. Ordinary pauses still count down from three. The same ticket input recorder and post-crash validation handle both guided and ordinary drops.

## In-flight guidance and results

The four-second belly caption sits under the score, ignores pointer events and retires on the first successful drop (`shoo-dropped-present`). It hides where it would cover the bird or high food. A freeze takes over the caption area and focuses DROP.

After each of the first three flights that actually showed the belly caption, results offer **Watch how to drop**. The shortcut restarts the inline How to play demo, scrolls it into view and focuses its playback control. The offer count uses `shoo-drop-demo-offers`. How to play keeps the demo available independently of this count. The in-flight demo dialog and its pause path are gone.

## Replay and checks

The 9.2-second demo uses seed 9. After the automatic launch, flap at ticks 63, 126, 189, 252, 315, 378, 441, 533, 547, 629, 659, 681, 707, 773, 803, 837 and 901. Drop at ticks 707 and 855. Heists occur at 533 and 665. The warning starts at tick 629. The block at tick 733 starts the highlight ring and **SPLAT! Blocked** caption. The next 25 ticks take 600 ms (0.347×). The second present lands on Uncle at tick 922 for 50 points.

The engine throws from behind the bird. The pigeon flaps away as it drops and the slipper meets the present below it. At the block, bird and slipper centres are 125.91 world units apart, leaving 103.31 between hit circles. The splat itself is 102.54 units from the edge of the bird’s hit circle. The replay uses the original engine, without a shield save or a crash. Motion reduction steps through six stills.

The live app tests use ticket seed 9 and the demo flaps up to each freeze, then one DROP and no further inputs. With both lessons open, Uncle triggers at tick 536 and scores at 576. With the head lesson complete, the slipper triggers at 696 and blocks at 714. The pending replays score 162 and 284 respectively, matching the results screen.

- `bash .team/check` passed all 36 test files.
- `node --test --test-isolation=none --test-name-pattern='lesson|DROP|tutorial|Daily coalesces|prediction requires' tests/shoo.test.mjs` passed 22 tests including subtests. The mocked app checks all four DROP controls, ignored flaps, tab hiding, completion timing, replay inputs, Daily ghosts, completed lessons and ordinary pause countdowns. Engine-backed tests cover Aunty, crash rejection, older presents and prediction isolation.
- A separate Node sweep compared predictions against unconditional no-flap drops on 6,902 charged flight ticks using the demo taps on seeds 0–59. All matched, including 719 Uncle hits, 73 Aunty hits and 227 blocks.
- `git diff --check` passed. The engine, replay validation and server files are unchanged.

## Browser handoff

Chromium QA remains with the lead. Use a mocked seed 9 ticket on the normal game URL. The `?seed=9` debug view intentionally skips freezes. Check the two sequences above on a phone viewport and a letterboxed desktop, including large text, reduced motion, and placements on either side. Check dragging with touch and mouse, Reset and Done, and rotate with DROP near the top of the available area. Confirm that switching tabs leaves the highlighted button and caption visible, and that the results shortcut still focuses the inline demo.
