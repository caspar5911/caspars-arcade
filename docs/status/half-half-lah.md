# Half Half Lah! Round 2

- Scoring and drawing use the same contained topping shapes. The ring has an authored crispy strip clear of its hole. Egg and crispy areas count 3× and prawn areas count 4×. The reveal explains how many percentage points topping value shifted and to whom.
- A pointer hold locks the visible plate pose while the 11-second dish timer or 12-second bonus timer keeps running. Release uses the preview's geometry. A solid line indicates a valid cut, a dashed line indicates an incomplete cut, and each dish still allows one retry. Cancellation clears the gesture. Backgrounding or losing focus pauses the run until Resume.
- The board supports keyboard aiming, settings persist, and reduced motion stops drift and uses static reveals. The reveal uses a brief visual hold followed by eased separation, counting shares, and a stronger Perfect reaction. The plate, reactions and text give visual equivalents for the audio cues.

| Measure | Target | Seeded result |
| --- | --- | --- |
| Valid first swipe | ≥85% | 273/300 (91.0%) |
| Novice median run error | 3–6 pp | 5.73 pp |
| Practiced median run error | <3 pp | 2.19 pp |
| Novice Perfect cuts | 5–15% | 76/1,500 (5.07%) |
| Apparently valid novice crossings rejected | <5% | 0/1,375 |

Each bot played 300 five-dish runs. The novice aims near the visible plate center with wider offset error and occasional early release. The practiced bot estimates weighted area from a coarse visual sample and aims with less offset error. These are scripted proxies for human input. Geometry checks cover 17 topping and silhouette combinations over 1,000 menus and 10,000 forward and reverse cuts, with conservation tolerance of 1e-8 area units. Node tests also cover canvas coordinate mapping and a held moving plate through preview, release and timeout.

A Node mock-DOM smoke check exercised cancellation, keyboard commit, blur and visibility pause, explicit resume, and settings writes. Browser launch was blocked by the task environment. Chromium verification at 360×640 is pending for touch cancellation, keyboard bonus play, background/resume, readability and feel. Human playtesting still needs to establish whether at least 70% can explain a weighted result and whether the bot assumptions match real novices.

Verification passed with Node 24. `node --test --test-isolation=none tests/half-half-lah*.test.mjs` passed all 14 tests in 1.33 seconds. `bash .team/check` passed all 27 test files in 83.92 seconds. `node --check games/half-half-lah/public/app.mjs` and `git diff --check` passed.
