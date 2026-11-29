# Will It Fit daily voyages

Implemented on `codex/will-it-fit-daily-voyages`, building on the first premium pass.

## Changes

- An independent daily collection contains 28 named suitcases across the three destinations. Each uses four to seven familiar objects, a small number of edge pockets and two spare cells. Layouts are generated offline, named and committed as explicit immutable witnesses. Runtime selection performs no puzzle search or AI calls.
- The catalog repeats after 28 days. Tests exclude matching campaign witnesses and duplicate catalog layouts under rotations and reflections. Difficulty is structurally constrained; these puzzles have not been difficulty-rated by players.
- New links use `daily3-YYYY-MM-DD`. Existing `daily` and `daily2` date mappings and layouts are unchanged. New progress validation, backups, restoration, account descriptions and sharing recognize all three generations.
- Weekly itineraries start on Monday in Singapore. Elapsed days can be played as catch-up; future days stay closed. Any five different daily3 departures earn the week's stamp without a consecutive-day requirement. Earlier weekly stamps remain visible after Monday, derived from completion records.
- Reopening the current daily from Home or its weekly tile resumes the exact unfinished bag. As before, the game has one active bag; selecting a different puzzle replaces that active arrangement.
- A text-only Challenge a friend action sends the exact dated puzzle link without a solution image. Native sharing runs directly from the click; cancellation is respected and clipboard/manual-link fallbacks are available. Postcard sharing and downloads remain separate.
- Daily labels and weekly state refresh at Singapore midnight and on returning to the tab.

## Verification

- `node --test`: 153 passed on Node 24.22.2, including every new witness/hint sequence, geometric independence, date boundaries, progress restoration, backup/merge compatibility and weekly validation.
- `node scripts/build-pages.mjs 908 /tmp/fit-voyages-final`: passed.
- Independent Chromium checks used packaged release 908. A new daily's placements, moves and hints survived reload, backup restoration, Home → Daily and the same weekly tile. Original daily and daily2 links still opened their original modes, IDs and geometry.
- Five elapsed departures were completed through actual keyboard/item/zip controls to earn the weekly stamp. Future buttons were disabled and future injected records did not earn credit. A fake clock crossed Singapore midnight into Monday; the itinerary reset while the previous weekly stamp remained collected.
- Native text sharing contained only title/text/link, with no image files. Clipboard fallback, native cancellation and the same-puzzle URL were checked.
- Home and packing screenshots at 320px, 390px and 1440px showed no horizontal overflow. Phone images were visually inspected. No JavaScript errors were observed. Screenshots are under `/tmp/fit-voyages-{home,play}-{320,390,1440}.png`; temporary QA browser/server were stopped.

## Release and product limits

No production deployment, analytics, payment integration, paid resource or new backend service was introduced. Account release dependencies from the journey update still apply. Physical phones and live two-device syncing remain unverified. The local preview is for guest play and does not configure the production account service.

This pass improves repeat play and sharing. It does not establish commercial demand or measured retention. The next product check is observed play with new players: first-session completion, voluntary second bags, return visits and whether shared challenges get played.
