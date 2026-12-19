# Shoo! fun & fairness round (client-only, engine 5 unchanged)

From the astra (codex2) design review, 20 Dec 2026:
- Mobile drop button (bottom-left, shows charges); drops without flapping. Swipe ↓ still works.
- Cause-specific retry tips for the first 10 flights (top obstacle → fall between flaps; floor/bottom → flap sooner; slipper → dodge/block); "Let it fall between flaps" note at 1.0–2.5 s for the first 3 flights.
- Slippers: motion trail, orange arrows at the predicted crossing height, a warning chirp when a slipper is on course; "+15 ESCAPE" for the Wanted bonus renamed "+15 HEAT BONUS".
- Food multiplier (×1.25–×2.25) next to the belly meter; "FULL BELLY ×2.25" note when full.
- Every incomplete mission now counts on every run; "Pull off 2 heists" is featured first.

Verified: node --test (216 pass); Playwright on an emulated Pixel 7 (drop button drops without a flap, notes, tips, slipper cues render, no console errors). Not yet played on a real phone or listened to.
