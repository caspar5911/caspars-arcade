# Sorry Ah, Renovating! · Round 3

| Complete release item | Status |
| --- | --- |
| Practice, Daily Flat and six contracts | Implemented. Practice rolls a fresh schedule, the daily is keyed by local date, and all six contracts are available from the mode picker. The daily menu refreshes at local midnight and when the tab becomes visible. Key Collection raises the physical target, Track Maintenance has fewer trains, Quick Bursts shortens sound covers, Tile Overhaul requires four completed tile jobs, Light Sleeper doubles downstairs suspicion per exposed hit, and Quiet Estate lengthens quiet gaps. |
| Three 30-second stages and a safe opener | Implemented. Cover lengths, gaps and heavier offers ramp through Warm-up, Rush hour and Last chance. An opening train starts at 2.20s and lasts 2.90s. Hammer is always in slot one. The four jobs, five cover sounds, three neighbours and 90-second cap remain in play. |
| At least 12 curated sound-pattern combinations | Implemented 15 ordered sound pairs. Seeded choices and gaps generate different schedules. Contract conditions can replace or shorten covers. |
| Six visible renovation milestones and separate score | Implemented. The room progresses from bare through stripped walls, wiring, sealed walls, tiles, fittings and move-in ready. The flat percentage uses base work done. Hidden streak bonuses only increase the score. |
| Three medals per contract and saved records | Implemented. A surviving run earns bronze at 75%, silver when it meets the full objective, and gold when it also has zero complaints and a streak of at least 10 hidden jobs. Separate per-mode records keep best score, highest physical progress, cleanest 100% by complaint count and longest hidden streak. Daily records are keyed by date. The validated version 1 save imports the draft best and preferences when first used. |
| Neighbour and officer reactions, dust and hidden-impact feedback, accurate share line | Implemented sleeping and suspicious faces, window rattle, complaint notices, officer result, dust, hidden-hit labels and score pops. Muting and reduced motion preserve timing and reaction text. Results report progress, score, complaints, longest streak and near misses. Native sharing, clipboard and selectable text use actual distinct cover windows that masked an impact. Version 1 daily and contract links reopen the original challenge. |

## Playable checklist

The three-step help card opens on first launch and remains available from the mode picker. It teaches holding a job and releasing under cover. Heard hits and complaints give a timing hint. A result offers immediate restart, mode selection and the relative arcade link. Touch and mouse use pointer capture, and Space and Enter use hold and release. Offer expiry, pointer cancellation and backgrounding clear held input. Resuming requires an explicit action. Major controls have text labels and approximately 44px targets. The layout reserves safe-area insets, and the artwork and labels provide feedback with sound off. The original 960 × 540 cover is ready for the hub.

The game uses local files and synthetic audio. Its worker checks the fetched index build marker and caches the page and assets before replacing the previous cache. It serves them offline, including daily links with a query string. Worker registration failure leaves the game playable. Saves merge records from storage and write only the settings changed by the current action. Save failures leave records and settings available for the current session.

## Balance and verification

| Round 2 acceptance target | Round 3 scripted result across 1,000 seeds |
| --- | --- |
| At least 90% hide the first job | 97.3% |
| 55–75% survive 90 seconds | 72.5% |
| 20–40% finish the flat | 28.4% |
| Mixed-job median at least 30% above hammer-only | 207 vs 120, up 72.5% |
| No unavoidable idle stretch above 5s | 2.83s maximum ready wait and 4.56s maximum gap between start opportunities, including run edges |

The first-attempt bot tries once per sound with deterministic reaction variation, skips some sounds and sometimes picks an oversized job. Skilled bots act at the first concealed opportunity. The mixed bot takes the highest-value job it can hide at that tick. These runs cover tuning proxies. Enjoyment, understanding and voluntary retries still need unfamiliar players.

With Node 24, `node --test --test-isolation=none tests/sorry-ah-renovating*.test.mjs` passed 19 tests. They cover round-two balance, 28 distinct daily schedules over a year boundary, gold attainability for all contracts, save migration, stale-tab merges, invalid or blocked storage, result arithmetic and fallback sharing. Simulated DOM coverage includes cancellation, focus and visibility pauses, keyboard release, muted feedback, local midnight rollover and stale share completion after restart. Simulated worker coverage includes both asset layouts, stale index and missing asset rejection, cleanup and offline reopening at a daily URL.

`bash .team/check` passed all 34 test files in 91.8 seconds. `git diff --check` passed. Review coverage used simulated DOM and service-worker tests.

## Pages handoff and remaining checks

Keep the manifest at `draft`. The lead owns Pages integration, promotion, hub listing and README. The versioned game entry uses root modules, meta name `sorry-ah-renovating-build` and worker `sw.js`. Put `app.mjs`, `engine.mjs`, `progress.mjs`, `timeline.mjs` and `style.css` under `assets/<build>/`. Publish `index.html`, `sw.js` and `cover.png` at the game root and generate `version.json` there. Fill the worker build and asset list from the same build. The worker precaches the index and the five versioned runtime files.

Chromium launch was blocked in this sandbox. Check a complete run with real touch and keyboard at 360 × 640, pointer capture, accidental scrolling, muted legibility, reduced motion, modest-phone frame rate, native and clipboard sharing, offline reopening after an online visit, and the mobile and desktop cover crop. Then verify the integrated Pages output and record unfamiliar playtest results before promoting the game.
