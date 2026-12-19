# One Trip Only! Round 3

## Review follow-up

- Saves merge the latest browser records before writing, keeping the higher scores and single-trip count, combining dated records, and applying only the setting the player changed.
- The mode menu refreshes the local date at midnight and when the tab becomes visible. Dated challenge links keep their original date. The existing share flow captures the result on click and guards late completions after restart.
- The worker validates the numeric build marker from `index.html`, caches the assets before the page, and checks completeness before pruning the previous cache. If the network serves another build, navigation uses the matching cached page.
- With Node 24, `bash .team/check` passed all 34 test files and `node --test --test-isolation=none tests/one-trip-only*.test.mjs` passed 22 tests. The menu and worker regressions use Node stubs. Live browser coverage of rollover and offline upgrades remains open.

## Round 3 implementation

The manifest remains `draft`. Standard Run and Daily Shopping List have three deliveries. Single-trip practice ends after the first doorstep or failure. Daily lists use the player's local calendar date and a versioned link. Replaying a daily preserves its date and seed, including after midnight.

## Complete release checklist

| Item | Round 3 status |
| --- | --- |
| Timing, grocery types and hazards | Done. Kept all eight groceries and five hazards. Loading clocks are 8/9/10 s and nominal walks are 11/12/13 s. Walking allows 117/144/144 extra ticks at 60 Hz. |
| Three progressively harder trips | Done. Boots hold 8/10/12 offers. Heavier baskets and stronger wobble increase the stakes. Watermelon and chicken open every boot as usable counterweights. |
| Six seeded routes | Done. Sheltered Walkway, Car Park Loop, Wind Tunnel, Back Lane, Drop-off Bay and Service Ramp rotate across trips. Each orders the three approach hazards differently, with authored timings and push directions. Brace for the kerb, lean against sustained wind, stabilise exposed oranges at the scooter, time DASH at the lift and stay centred past Auntie. |
| Standard Run, Daily Shopping List and practice | Done. Both undated modes draw a fresh seed when restarted. The daily share link opens its dated list on the mode menu. |
| Loading and recovery feedback | Done. Both illustrated stacks show their groceries. Weight previews, crush warnings, projected and live multipliers, lean directions and recovering-grip text explain decisions. |
| Groceries and character reactions | Done. Arms stretch more under load. Expressions change with instability. Oranges roll separately, bread flattens, individual losses leave impact marks and a successful delivery ends in a raised-arm grin. Reduce FX keeps the text and stationary effects. |
| Trip receipts, local bests and sharing | Done. Receipts show loaded, delivered, lost and points for every attempted trip. A timeout also lists groceries still in hand. Egg cartons count as one loaded or lost grocery, with six eggs listed among the casualties. Standard and practice scores have separate records, each daily has its own best score, and the one-trip delivery record spans all modes. Share text names the actual best trip count and total score separately, includes real casualties and links back to the game. Native share falls back to clipboard and selectable text. |

## Playable release evidence

- The mode menu has replayable three-step help. It opens on the first visit and starting a run marks it seen; menu buttons precede it. Results provide failure hints, score comparisons and an immediate restart. The header links back to the arcade.
- Phone polish hides keyboard hints unless a fine pointer and hover are available, prevents selection/callouts while playing and on results except the selectable share fallback, and tightens narrow layouts. Daily date labels omit timezone text.
- Local storage uses version 1 under a game-specific key, validates individual fields and keeps daily records by date. Legacy score, sound, Reduce FX and tutorial keys migrate on save. Invalid or blocked storage leaves session play and records available.
- Clear control labels, arrow-key steering and loading, S/G/D shortcuts, labelled warnings, 44 px minimum targets and a persistent Reduce FX option accompany persistent sound settings. Blur or backgrounding clears input and requires explicit resume. Touch steering can be released to tap DASH with the same thumb.
- The Pages worker uses a versioned game-only cache, online-first page navigation and offline reopening for the dated entry point. Registration is guarded on numeric builds. The source preview uses local assets and the development build tag.
- Independent browser QA and observed enjoyment remain open. Chromium launch is blocked for this helper. The lead still needs to verify 360×640, larger phones and desktop, including touch and keyboard play, pause, muted/reduced FX, clipboard and native share, offline reopening and worker upgrade. Test the cover crop after capturing gameplay. Test frame rate on a modest phone. Human playtests still need to show players understand losses, voluntarily retry and deliberately skip or leave early.
- Cover capture, README listing, Pages integration and promotion are release follow-ups for the lead. Existing deployment tests run with the game excluded as a draft.

## Round 3 balance

Each profile ran 256 seeds. Loading and steering bots are the round-two tests. The capped novice takes at most 8/9/10 groceries, samples tilt every nine ticks and varies DASH timing. The first trip's clock allowance was tuned after the routes pushed the novice first-door rate above 90%. The lift window and later clock allowances were retained.

| Profile | First door | All three | Median score | Median loss events on completion |
| --- | ---: | ---: | ---: | ---: |
| Full, DASH only | 190/256 | 0/256 | 135 | — |
| Full, corrective | 256/256 | 256/256 | 696 | 3 |
| Six items, corrective | 256/256 | 256/256 | 350 | 1 |
| Capped novice | 217/256 (84.8%) | 122/256 (47.7%) | 377 | 3 |
| Full novice | 217/256 | 69/256 | 369.5 | 4 |

Corrective steering scored 416% more on identical full loads. The capped novice took a median 69.4 s to finish, with one to four loss events on 106 of 122 completions.

## Verification

- `bash .team/check` passed all 34 test files with Node 24. `git diff --check` passed.
- `node --test --test-isolation=none tests/one-trip-only*.test.mjs` with Node 24 passed 19 tests. The suite checks 28 consecutive dated lists across a year boundary, local date behavior in Asia/Singapore, all six routes, valid dated links, receipt arithmetic and timeouts, scooter counterplay, practice, versioned records and failed storage, truthful sharing and a stamped worker's offline fetch path.
- An inline Node DOM-stub smoke check passed guarded worker rejection, disabled storage, rapid alternating loads, explicit pause/resume, a practice delivery and receipt, selectable share fallback and restart. Browser coverage is pending.

## Pages handoff

Use the build meta name `one-trip-only-build`, top-level modules and worker `sw.js`. The exact versioned asset list is `assets/<build>/app.mjs`, `assets/<build>/engine.mjs`, `assets/<build>/progress.mjs`, `assets/<build>/render.mjs` and `assets/<build>/style.css`. The game root needs rewritten `index.html`, stamped `sw.js` and generated `version.json`. Add the separate root `cover.png` for the hub after capturing gameplay. The worker precaches the asset list and the game page.
