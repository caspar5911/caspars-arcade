# Wah, So Looooong! round 3

## Complete release checklist

| Item | Status |
| --- | --- |
| Three photos with previews and skippable reveals | Done. Four-second previews, up to 12 seconds per capture and up to six seconds to review. The shutter still records two columns per 60 Hz tick, even while held. |
| Bishan Park and Marina Bay | Done. The park has landscaped banks and trees. The bay has the three towers, rooftop deck and lotus museum. Outings alternate between locations. The original 780 × 438 arcade cover uses the in-game park art. |
| Nine authored behaviour patterns | Done. The opener has three steady glides. The middle has three acceleration and dive profiles. The finale has three family, U-turn and tourist profiles. |
| Daily River and Random Practice | Done. New daily challenges use the player's local calendar date. Versioned daily links recreate the date and schedule. The schedule cycles through 54 location/pattern lineups and choices within a pattern are seeded. The tests follow all three captures on each of 28 consecutive dates. |
| Guidance and warnings | Done. The first photo tracks the belly with a ring, the film shows “Stretching!”, and the last two seconds cue a sweep. Bubbles and text warn of dives. Text warns of U-turns and approaching tourists. Reviews offer a recovery tip for blank or partial shots. |
| Results and three-photo strip | Done. An animated tape and body outline mark the measured segment. Reviews show captions, counts and deductions. The strip opens on the highest-adjusted-score photo, with the earlier photo winning a tie. |
| Records and gallery | Done. The game saves total best, longest measured body, the latest 28 played daily dates, settings and help completion. Round-two records migrate. The separate six-photo gallery supports deletion and reports a full gallery or failed save. Storage is optional. |
| Best-photo PNG and text | Done. A 960 × 350 PNG includes the caption and adjusted score. Native file sharing falls back to PNG download, and text sharing falls back to clipboard or selectable text. The text reports the outing total plus the best photo’s own score and length, and links back to the game or the same daily challenge. |

An edge finish with one head and one tail earns +25%. Finishing short reduces the adjusted score by 25%. Each tourist crossing the measured otter costs 3 m. The sharing and records distinguish adjusted score from raw length. On the round-two simulations with round-three content, the tracking median was 84.6 m versus 1.2 m sweeping (70.50×, target ≥3×), edge finishing beat following until timeout on 320/320 opening photos, and imperfect tracking produced 320/320 recognisable openers and 0/320 wholly blank outings. Recognition here means at least 2.4 m of continuous body with a head or tail from that otter.

## Pages integration

Keep the manifest `draft` for now. The versioned map uses `modules: ''`, `meta: 'wah-so-looooong-build'`, `worker: 'sw.js'` and an empty extra file list. Game output files are:

- Game root: `index.html`, generated `version.json`, generated `sw.js` and `cover.png`.
- `assets/<build>/`: `app.mjs`, `camera.mjs`, `engine.mjs`, `progress.mjs`, `scene.mjs` and `style.css`.

The worker requires the numeric build marker in `index.html` to match before installing. Activation checks the cached page and all six runtime files before removing earlier caches. Navigation can open a newer build online and falls back to the complete cached build for stale responses or offline dated links.

## Verification

- Review fixes passed `bash .team/check` (34 test files, 104.7 seconds) and `git diff --check`. Regressions exercise incomplete and stale worker upgrades, dated offline reopening, merging saves from stale tabs, local midnight and visibility updates, pulling back before the shutter reaches its target, and tourist overlap at the sampled column. The share test checks the existing click-time payload and verifies that late clipboard and native-share completions leave a restarted outing alone.
- Chromium verification for this review was blocked when the sandbox denied the loopback server and the escalation request was rejected.
- Round four: `bash .team/check` passed all 34 test files (96.2 seconds); `git diff --check` passed. The daily test checks local year/month/day formatting. Engine checks cover round-two balance, timestamped input, 28 consecutive dates, dive/turn classification, migration, corrupt saves, gallery capacity and share arithmetic.
- Simulated DOM and worker tests covered play with corrupt and unavailable storage, pause and canceled drag, constant per-outing canvas allocation over ten restarts, gallery deletion, PNG export dimensions and MIME type, share cancellation/download/text fallback, and offline daily reopening in a versioned worker fixture.
- Round four phone polish moves the start choices above first-visit instructions, hides keyboard hints unless a fine pointer is available, and disables selection/callouts in play and results while retaining selectable share text. Daily challenge dates use local calendar fields. Browser verification remains open: verify menu, play and results at 360 × 640, including horizontal scroll width, touch and keyboard, cover crop, strip readability, actual PNG output, browser memory and frame rate, native sharing, and Pages offline reopening and upgrades. Human playtesting still needs to establish speed matching by photo two (70%) and whether players keep or show a shot (60%). The manifest promotion, README and Pages integration stay with the lead.
