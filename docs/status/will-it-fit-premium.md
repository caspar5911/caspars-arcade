# Will It Fit first premium pass

Implemented on `codex/will-it-fit-first-journey`, building on the unreleased journey/account branch.

## Player experience

- New guests start packing immediately. Returning players with completion records, older bags or signed-in accounts start on their journey; explicit puzzle links still open directly.
- The first five existing trips teach placement, rotation, pockets, rearrangement and irregular footprints. Context follows item selection, bottle rotation and a ready-to-zip bag.
- Packing emphasizes completion. Existing stars, scoring rules and best records are preserved, with mastery explained as an optional replay challenge.
- Invalid placements explain boundaries, wheel pockets or the named overlapping object. Asking for this explanation never invokes the solver or changes the bag.
- Home has a five-stop route and four keepsakes derived from existing campaign records. Later stops remain locked until their predecessors are completed; already completed shared trips remain replayable. Milestones appear after progress is earned.
- The first suitcase introduces the journey after completion. Daily completion now returns to Home as its button promises.
- Completed postcards can be downloaded as PNGs even where native file sharing is unavailable. Async generation is scoped to its own completion result.

## Verification

- `node --test`: 138 passed on Node 24.22.2.
- `node --check games/will-it-fit/public/app.mjs`: passed.
- Packaged release 905 built successfully with `scripts/build-pages.mjs`.
- Independent Chromium QA completed all five introductory trips through keyboard/item controls and zip actions, checked off-centre synthetic touch dragging, rotation guidance, invalid overlap feedback without a move charge, exact partial save/reload, first-win and daily-win Home navigation, direct trip links, backup export/preview/restore and PNG downloads.
- Downloaded postcard verified as a valid 1080 × 1440 PNG without native sharing.
- Home and packing screenshots at 320px, 390px and 1440px have no horizontal overflow. Phone, desktop and postcard images were visually inspected. No JavaScript errors observed.
- Temporary QA browser and server were stopped. Screenshots and test scripts live under `/tmp/fit-premium-*` and `/tmp/premium-package-qa.cjs` for this session.

## Limits and release dependencies

This completes the first product-quality slice, not the entire premium roadmap. It does not add expanded campaign content, a new daily catalog, install/offline caching, payment processing or tracking. Physical phones, screen readers, observed first-time player studies and live two-device synchronization remain unverified. Existing deterministic puzzle geometry and daily link mappings were preserved.

The journey frontend and compatible account backend still need release coordination. The backend's 379-test suite passed; no production deployment was performed during this work. Source changes are reviewable separately from publishing.
