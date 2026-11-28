# Will It Fit? substantial upgrade

The current version resembles a grid demonstration. The redesign makes handling familiar objects, learning clever arrangements, and completing trips the main experience.

## Product decisions

- Original illustrated travel objects have consistent footprints across puzzles.
- Thirty new puzzles across three destinations. A generous opening teaches placement, rotation and moving packed items through play.
- A passport tracks completed trips and earned stars. Better packing earns higher ratings using meaningful move and hint targets.
- The daily puzzle and friend links remain available. Existing links and saved progress remain readable.
- A larger, tactile suitcase, useful placement previews, soft item motion, sound and a more substantial lid-closing finish replace the prototype presentation.
- Responsive phone play and keyboard/screen-reader access remain required.

## Work ownership

1. Content and engine integration owns a new campaign module and tests. The original engine and original twelve levels remain the compatibility path. New puzzles expose the same puzzle shape, have constructive solutions, and use consistent object footprints. Generate offline at authoring time, persist authored puzzles, and validate every puzzle.
2. Artwork and rendering owns draw.mjs and a new sound module. Use a generated transparent object atlas, authored canvas suitcase materials, rotation, shadows, success particles, and chapter themes. Preserve exported function compatibility unless coordinated.
3. Main implementation owns app.mjs, index.html, style.css, save/progression, chapter passport, onboarding, controls, scoring, share formats and asset packaging.
4. Independent browser QA and review check the final interaction and both old/new entry points.

## Delivery checks

Run the full arcade suite and build. Verify actual phone touch interactions, all puzzle solutions, old and new share links, stored saves, restricted storage, every chapter, daily play, audio toggle and reduced motion. Inspect screenshots at 390 × 844, 320 × 568 and desktop. Update cover and status with evidence. Publish through a PR and the existing arcade workflow, using the user's continuing approval to improve the deployed game.
