# Will It Fit premium product roadmap

## Product direction

**Latest approved direction overrides the earlier travel roadmap:** this is a simple cozy packing puzzle. Keep Will It Fit?, the literal goal Fit everything in the bag, numbered bags and Everything fits! completion. Remove journey/passport/destination/souvenir systems from player-facing screens. Menu groups Choose a bag, Daily puzzle and Settings. Keep the guided packing lesson and preserve all historical saves/links through immutable internal identifiers. Evidence is in `docs/status/will-it-fit-cozy-packing.md`. Earlier travel concepts below are historical proposals, not future implementation instructions.

Build a tactile, collectible travel puzzle: a satisfying little getaway in which every object has a place and every finished suitcase becomes a memory. Target short phone sessions, with deeper optional mastery. Preserve the distinctive illustrated travel setting and deterministic packing rules.

Latest owner feedback: group secondary features into menus. The first page must contain only an illustrated welcome, Play/Continue and Menu. This is also the normal entry for new guests; explicit puzzle links still enter play directly. Menu contains Passport, Daily bags, saves/accounts and arcade navigation. Progress, collections and weekly catch-up stay inside those destinations. During packing, keep Undo, Rotate and Hint visible; put infrequent actions elsewhere. Each result should have one clear way forward. Future features must not accumulate new competing Home cards. Test discoverability as well as functionality. Evidence is in `docs/status/will-it-fit-menu-home.md`, following the earlier `docs/status/will-it-fit-simple-play.md` pass.

Premium quality is the product target, not a revenue or valuation forecast. Prioritize observable improvements to play before content volume or commercialization.

Further owner feedback: menu simplification did not explain how to play. The first bag must now demonstrate one action at a time with persistent item and placement highlights. Do not dismiss a guide merely because the learner selected an item. Keep the goal literal, and teach interactions through play before revealing extra controls. Menu/Help must provide a safe interactive practice with no effect on real progress. See `docs/status/will-it-fit-learn-by-playing.md`.

## Current evidence

- Thirty campaign trips, three illustrated destinations, nine object illustrations, deterministic rules, solver hints, touch and keyboard controls, postcards and daily challenges exist.
- Journey home, milestones, backup/restore and account-scoped save integration are on `codex/will-it-fit-journey`; the frontend has 130 passing tests and browser checks at 320/390/1440px.
- Compatible backend commit `8786ef8` has 379 passing tests. Neither component was deployed during this continuation. Live two-device synchronization remains to verify.
- Daily challenges reuse a fixed pool of 27 campaign layouts with rotation and seeded orientations. Expansion must preserve old daily links.
- Ratings grant three stars for one placement per piece with no hints; exploration can lower the rating. New progression should celebrate completion and offer mastery separately without downgrading old earned records.
- Home displays all milestone and save information from the start. The next revision should reveal secondary detail when it becomes relevant.

## Delivery order

The independent daily catalog, weekly catch-up itinerary, retained weekly stamps and text-only challenges are implemented in the follow-up replay-value pass. See `docs/status/will-it-fit-daily-voyages.md` for actual verification and limits. Install/offline caching, expanded campaign content and player research remain future work.

### 0. Establish the release baseline

Finish the existing journey release before changing its save format. Verify signup, existing Hawker credentials, two-device progression, offline edits, conflicting bags, logout, password changes and deletion in an isolated test account/environment. Verify built assets and old links, not only source previews. Record rollback steps and release ordering: compatible backend first, then frontend.

Deliverable: reviewed journey release with evidenced live verification when publishing is authorized. Retain existing saves and working guest play.

### 1. Make the first five minutes exceptional

Build a complete five-trip reference experience before scaling the campaign.

- Start normal visits on the minimal Play/Continue welcome screen, per the latest owner feedback. One action opens the suitcase; direct puzzle links bypass the welcome screen.
- Teach pick/place, rotation, irregular shapes and moving a packed object through successive playable puzzles. Each tutorial introduces one idea and supports touch, tap and keyboard.
- Tune pickup, grip preservation, rotation around a predictable anchor, bounded snapping and invalid-placement feedback. Never silently move an unrelated object to make a drop succeed.
- Differentiate small object sounds, suitcase fabric and the zip/stamp finish. Respect mute and reduced motion; haptics are optional enhancement where supported.
- Rework rewards to celebrate a packed bag. Keep existing stars and records; show efficient-pack mastery as an optional replay goal. Decide and test any rating migration explicitly.
- Give stuck players a useful next step: explain overlap/bounds, suggest an item, then offer a placement hint. Solver budget exhaustion must never be presented as proof that a bag is impossible.

Acceptance: first-time testers can complete the introduction without spoken instructions; no lost or unexpected placements in touch checks; pause/reload survives at every tutorial stage. Physical phone testing is required in addition to emulation.

### 2. Make the journey worth collecting

- Replace generic repetition with authored chapter arcs: introduction, variation, surprise, challenge and a destination finale.
- Build a spatial route view with named stops and clearly signposted next departure; keep a simple accessible list alternative.
- Award destination-specific souvenirs and short illustrated travel memories for actual completions. Introduce a small persistent travel narrative through belongings and postcards.
- Prototype new object silhouettes and irregular bag outlines one at a time. Reuse the existing occupancy engine where possible. Add special rules only when a tested prototype improves play.
- Create a content validation/report tool: witness correctness, item connectivity, board coverage, rotation requirements, search budget and human-rated difficulty. More items alone is not proof of better difficulty.
- Preserve the existing thirty trip IDs. Put revised or expanded puzzles behind new immutable IDs so old saves and shared challenges keep their meaning.

Acceptance: a polished chapter has a clear difficulty curve in observed play, varied solutions and a distinctive finale. Expand toward 60–90 authored trips only after that chapter meets the quality bar.

### 3. Give players a reason to return and invite a friend

- Add a versioned daily catalog independent of the campaign, with validated witnesses and repeat checks. Never change the current `daily`/`daily2` mapping retroactively.
- Build a weekly travel itinerary from a small set of daily bags, with a keepsake for participation and forgiving catch-up rather than a reset penalty.
- Let a completed suitcase produce a spoiler-free challenge link and attractive postcard. The recipient reaches the same puzzle immediately; no login gate.
- Show personal bests and optional friend comparisons only when trustworthy and useful. Competitive public rankings require server validation and abuse controls before release.
- Test the complete share-to-play loop on actual browsers and supported native sharing surfaces.

Acceptance: links reproduce the exact puzzle; completing/resharing works as a guest; daily date changes use Singapore consistently; completion rewards remain available after reconnect.

### 4. Deliver dependable app behavior

- Add installable web app metadata, icons and a deliberate offline/update strategy. Cache a complete, versioned asset set; keep account operations network-only and avoid caching credentials.
- Provide clear offline/save states, update notices between bags, and recovery after interrupted loads. Never update the running game halfway through a pack.
- Audit low-end phone performance, startup asset bytes, memory use, drag frame time, contrast, keyboard navigation, screen reader alternatives, large text and reduced motion.
- Separate controller responsibilities in the growing app module where it reduces coupling: navigation, packing interaction, results and account presentation. Keep pure engine/progress modules testable.

Acceptance: cold load, airplane-mode reopen, interrupted update and account expiry behave predictably; old links and progress survive each release. Define measured budgets from a reference phone before optimizing.

### 5. Validate demand and choose a business model

Recruit an initial small group for observed sessions. Record where players hesitate, whether they choose another bag, and what they remember. Start with consented observation and voluntary feedback. Tracking requires separate owner approval.

Working product questions: do players finish the first bag, choose a second, return for a daily, and send a challenge someone actually plays? Establish a baseline before choosing numeric improvement targets; small samples do not establish retention or revenue.

Preferred commercial hypothesis: a generous free introduction and daily mode, with optional one-time destination packs if testing demonstrates demand. Prototype the offer as a nonfunctional design first. Do not add payment code, ads, consumable hints, subscriptions or store infrastructure in the initial quality pass. Final pricing and distribution need current market research and owner approval.

## First implementation batch

Implementation evidence for the first quality slice is in `docs/status/will-it-fit-premium.md`. The five existing introductory puzzles now have contextual guidance, new guests start in play, completion rewards lead into the journey, and existing records derive route progress and keepsakes. This does not mark the remaining roadmap stages complete.

1. Complete journey release verification and refresh its evidence notes.
2. Build first-visit/returning-player navigation and the five-trip teaching arc.
3. Tune the packing gestures, feedback and optional mastery presentation as one reviewable slice.
4. Produce phone and desktop captures, run regression tests, and conduct observed play before expanding content.

## Delivery discipline

Keep one focused branch/PR per slice and preserve immutable puzzle/save contracts. Run the complete Node suite for each PR, relevant backend tests for server changes, and browser checks on the packaged build. Report actual physical-device coverage separately. Review assets for visual consistency and collision readability. No new services, payment/tracking integrations, paid resources or production deployment without the required owner authorization.

This document is a proposed roadmap. It does not claim the future phases are implemented or tested.
