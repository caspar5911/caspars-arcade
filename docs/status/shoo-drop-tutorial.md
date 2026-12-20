# Shoo! DROP controls and tutorial

The default is Left and Low. Settings store `dropSide` and `dropHeight` alongside the existing booleans in `shoo-settings`. Middle and High lift the button by roughly 10% and 20% of the playfield height. Low keeps the old bottom offset.

The three lessons wait three seconds and require a full charge. An incoming slipper takes priority. The belly lesson gets a short introduction before target advice because the first dish sits beside Uncle. Time spent on other cues pauses its four-second timer. Each new flight retries unfinished lessons. A successful drop sets `shoo-dropped-present`, a block sets `shoo-blocked-slipper`, and a hit on either person sets the existing `shoo-landed-present`. The old `shoo-drop-lesson` recorded exposure only.

## Replay and checks

An inline Node search over seeds, flap intervals and drop ticks found seed 6. After the automatic launch, taps are at ticks 63, 126, 189, 252, 315, 378, 441, 534, 578, 647, 704, 730, 780, 825, 875 and 938. Drops are at 745 and 880. The two heists happen at 533 and 704, the slipper block at 755 and the Uncle hit for 50 points at 941. The silent 9.2-second loop skips the opening and slows the hits. Its clock, renderer and replay are separate from live play.

- `bash .team/check` passed all 36 test files. Deployment coverage verifies that the versioned build includes `tutorial.mjs` in the generated worker file list. The build already discovers all Shoo! modules.
- `node --test --test-isolation=none --test-name-pattern='DROP|tutorial|Daily coalesces' tests/shoo.test.mjs` passed eight tests including subtests.
- An additional inline Node check drove the recorded inputs through the app with mocked canvas, DOM and clock on Left and Right. Both runs passed settings, pause/resume, pointer handling and lesson completion checks.
- `git diff --check` passed. The engine, replay validation and server files are unchanged.

## Browser handoff

Chromium is blocked in the helper sandbox. Check 360×640, letterboxing and safe areas with `#dropSide` and `#dropHeight` in all six combinations. Verify that `#dropButton` only drops, `#dropLesson` follows the side, and the ring stays still with reduced motion. Use `?seed=6` for the recorded course. Check `#watchHow`, `#demoToggle` and `#resumeFlight` during the belly lesson, including Escape, keyboard focus, and returning to the paused position. Check the same demo in How to play with motion on and off.
