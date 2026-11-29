# Will It Fit cozy packing

The owner approved replacing the travel/journey framing with a literal, cozy packing puzzle.

## Player-facing changes

- Home shows an empty suitcase and the actual three introductory objects on a quiet tabletop. Its goal is Fit everything in the bag, with Play/Continue. The scene is drawn using existing game art; no destination photograph or panorama is loaded.
- The menu groups Choose a bag, Daily puzzle and Settings. Settings contains the interactive practice, sound and save/account controls.
- Campaign levels display Bag 1 through Bag 30. Original saved puzzles display Original bag N, and dated puzzles display Daily puzzle with their date. The chooser is a simple numbered grid with Ready, Packed or Locked states.
- Play uses literal packing instructions. The travel sidebar, locations, stories, passport, souvenir collection, milestones, destination gates and weekly stamp goals are removed from the active UI. The daily calendar remains a way to select earlier puzzles, not a reward system.
- Completion says Everything fits! and offers Next bag. Bag 1 proceeds directly to Bag 2. The last bag offers the chooser; daily completion returns Home. Optional star mastery stays behind result extras, with existing best records retained.
- Share images show the completed bag on warm paper at 1080 × 1440. The account/backup copy uses progress and bags. The arcade thumbnail is an actual screenshot of the new Bag 2 interface.

## Compatibility

Puzzle geometry, immutable IDs, dated daily mappings, storage keys, backup versions, account routes and request contracts are unchanged. Existing `trip`, `bag` and `daily` links still work. The new labels are presentation only. Legacy derived helpers and internal identifier names are retained for compatibility; they are not rendered as a travel system.

Destination WebP files are no longer packaged into new release assets. Build tests verify that all packing modules and the object atlas match the source release and that those unused scenes are absent.

## Verification

- All 158 Node tests pass on Node 24.22.2.
- Packaged release 921 passed independent Chromium checks: guided first bag → Bag 2; normal tools; Settings sound; practice without save changes; settings/modal focus; old campaign/original/daily/daily2/daily3 links; exact backup recovery; plain completion and PNG download. No destination image requests or visible travel-theme copy were found in the exercised screens, including account and restore preview.
- Home, play, completion, settings and chooser were checked at 320px, 390px and 1440px. Phone home and the exported image were visually reviewed.
- A discovered Original bag tile clipping issue was fixed by naming the chooser Original bags and using short Bag N tiles with full accessible Original bag N names. Targeted release 922 checks passed at 320px and 390px. The ambiguous teaching-arc fraction on Bag 2 was also removed.
- Screenshots are under `/tmp/fit-cozy-*`; `/tmp/fit-cozy-packed.png` is the actual downloaded result. QA browser/server were stopped.

Production is unchanged. Browser emulation does not establish physical-phone or first-time-player usability. The local preview remains guest-only without a configured production account endpoint.
