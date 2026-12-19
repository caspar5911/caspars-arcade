# Half Half Lah! Round 3

The manifest remains draft. Round 3 implements the seven game-specific Complete release items. Release evidence for browser behaviour, enjoyment and hub promotion is pending.

## Complete release checklist

| Item | Status | Evidence |
| --- | --- | --- |
| Five scored dishes and a separate three-way bonus | Done | The receipt and share split the regular score out of 500 from the two-cut bonus out of 100. Average error and Perfect count cover the regular dishes. |
| 14 authored silhouettes and three valid topping arrangements per dish | Done | Added ondeh-ondeh, pandan waffle, kuih lapis, tau kwa, Nyonya dumpling, butterfly bun and ang ku kueh. Tests check containment for all 42 combinations, including the ring hole. |
| Daily Plate, Random Practice and untimed training | Done | Training offers three stationary exercises covering a regular cut, a weighted cut and thirds. First-launch instructions can be reopened from the menu. |
| Stationary opening, rotation, asymmetry, drift and weights | Done | Widened the two opening dishes for balance. Later plates are tilted, with asymmetric silhouettes, then drift and weighted toppings. The bonus holds still. |
| 28 distinct daily menus and unique dishes within a run | Done | Verified 28 consecutive local calendar dates across New Year. A deterministic mixed-radix selection orders distinct silhouettes. Version 1 URLs reproduce the dated menu and disclose no cut positions. |
| Illustrated topping values, cut preview, reveal and sibling reactions | Done | A matching topping swatch accompanies the multiplier, the cut guide uses solid and dashed lines, and the existing separation and animated reveal ends with both siblings cheering for strictly under 0.5 pp error. Misses show a written scoring explanation. |
| Local records, streak, history and five-square share | Done | Versioned progress preserves the best average and Perfect count and the best receipt for each date. Replays of historical plates are available from the menu. Share supports native, clipboard and selectable text, with the bonus listed separately. |

## Offline and Pages handoff

Use the `half-half-lah-build` meta tag and top-level modules. Copy `app.mjs`, `controls.mjs`, `engine.mjs`, `progress.mjs` and `style.css` into `assets/<build>/`. Generate root `index.html` and `version.json` and substitute the build and the exact five asset paths into root `sw.js`. No extra runtime assets. The worker also supports direct local preview and serves the game page offline for dated links after a successful install.

The worker checks the fetched index build marker before caching a release and keeps the previous cache until the new HTML and assets finish installing. Saves merge records from other tabs and write only settings that the player changes. Restarting or leaving a run discards pending share feedback for its receipt. The menu refreshes the local Daily Plate date when the tab becomes visible and at local midnight.

## Verification and open release evidence

| Seeded bot measure | Target | Round 3 |
| --- | --- | --- |
| Novice valid first swipe | ≥85% | 273/300 (91.0%) |
| Novice median run error | 3–6 pp | 5.46 pp |
| Practiced median run error | <3 pp | 2.21 pp |
| Novice Perfect cuts | 5–15% | 79/1,500 (5.27%) |
| Apparently valid novice crossings rejected | <5% | 0/1,375 |

Node 24.22.2 passed all 21 targeted tests via `node --test --test-isolation=none tests/half-half-lah*.test.mjs`. Coverage includes 10,000 area conservation checks, all topping layouts, daily uniqueness and invalid dates, a midnight boundary, training with unavailable storage, save validation and streaks, share arithmetic and mocked development and production worker caches. The full suite passed via `bash .team/check` (31 test files, 84.07 seconds). `node --check` passed for the app and worker, and `git diff --check` passed. A Node mock-DOM smoke check covered blocked storage and service worker registration, a linked daily run through results, the selectable share fallback and starting untimed training.

Browser launch is blocked in this workspace. Chromium verification, actual offline reopening and build upgrades, native share and Apple/Android behaviour, 360×640 fit and phone frame rates remain pending. Human playtesting still needs to verify enjoyment and weighted-result comprehension. Hub cover capture and crop checks, Pages integration, README and promotion remain with the lead.

The review fixes have Node regression coverage for stale HTML and failed asset installs, saves from two tabs, delayed share completions after restart, and local-date refresh through a simulated clock and visibility event. All 11 release tests and all 34 test files in `bash .team/check` passed.
