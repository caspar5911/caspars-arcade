# Sorry Ah, Renovating! · Round 2

The first MRT arrives at 2.20s and lasts 2.90s. Hammer stays in slot one so short sounds remain useful. Slot two offers longer jobs with increasing frequency, including tile work when the offer generator sees room for it. Hidden streaks add 20% of base job points per link after the first, rounded down and capped at 80%. Hammer therefore earns one point throughout. Suspicion decays by 4.8 points per second, and physical completion takes 115 base points.

| Acceptance target | Scripted result across 1,000 seeds |
| --- | --- |
| At least 90% hide the first job | 97.3% |
| 55–75% survive 90 seconds | 71.7% |
| 20–40% finish the flat | 25.8% |
| Mixed-job median at least 30% above hammer-only | 204 vs 118, up 72.9% |
| No unavoidable idle stretch above 5s | 2.82s maximum ready wait, 4.57s maximum between start opportunities including run edges |

The first-attempt bot tries once per sound, reacts with deterministic timing variation, skips some sounds and sometimes chooses an oversized job. The skilled bots act at the first concealed opportunity and the mixed bot takes the highest-value job it can fully hide at that tick. These runs establish reproducible tuning proxies. First-time player behaviour and enjoyment still need observation.

Hold and release works with touch, mouse, Space and Enter. An expired preview asks for a fresh hold. Focus loss or a hidden tab pauses the clock, drops held and queued inputs, and requires an explicit resume. Split impact marks and plain-language timing cues cover colour differences. Cover labels, hit labels, complaint text and score pops accompany audio. The worksite gets a small eased recoil, with stronger motion reserved for exposed hits and complaints. Reduced motion keeps text cues and removes recoil and shake. Mute and motion settings persist.

Verification used the repository's Node 24 setup. The focused Node command `node --test --test-isolation=none tests/sorry-ah-renovating*.test.mjs` passed 11 tests in under one second, including simulated DOM input and muted feedback. `bash .team/check` passed all 27 test files in 84.4 seconds. The two game test files completed in 1.21 and 0.26 seconds in that run. Chromium remains for the lead to verify, especially real pointer capture, muted legibility and fit at 360×640, and whether the larger-job timing feels tense enough to encourage retries. The draft still needs progression and release work from jobs 3 and 4.
