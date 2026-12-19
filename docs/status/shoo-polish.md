# Shoo! client polish

The client now teaches swoops, slippers and presents during flight, keeps reaction captions readable, and shows a retry tip and mission progress on results. The music ducks under major sound effects and stops scheduled notes when playback is interrupted. A hidden flight waits for player input before continuing.

Daily ghost and pending-score handling share a replay validation after impact. Stored records are revalidated when their contents change. The client shows whether a flight has a ranking ticket at launch, uses landed presents in shares, and reports Daily rank on Daily saves. The engine remains version 5 and is byte-identical to the worktree baseline.

`bash .team/check` passed all 21 test files. Focused Node tests covered audio scheduling with a fake AudioContext, pause and resume, share stats, mission progress, Daily rank, and replay validation after the crash frame. A mocked canvas check covered both target states, a reaction after the uncle left the viewport, caption clamping, and cached text measurements.

The shell sandbox blocked Chromium at startup and the escalation request was rejected. Browser behavior, physical-phone performance, and speaker mix remain unverified.
