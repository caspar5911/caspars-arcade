# Shoo! engine 10

Fries and obstacle close calls build one combo. The multiplier caps at ×3, and the best combo records the full count. A gap with neither award resets the combo. The shield save keeps its existing behavior, and mission progress keeps the same stored mission IDs.

Live flights ease back to full speed after close calls and slipper near-misses. The client scales elapsed frame time while the engine and replay keep their fixed ticks. Each heist starts or refreshes WANTED and triggers Uncle’s next line, a crowd sound, a burst at the plate, and a score pop.

The recorded tray-return replay moved from 312 to 320 because its second close call scored 16 instead of 8. The recorded slipper chase and Daily ghost fixture scores stayed the same. `bash .team/check` on Node 24 passed all 36 test files with zero failures, including the golden level hash and the frame-clock check with Reduce motion on and off. `git diff --check` passed.

Chromium, device vibration, and the audio mix still need browser QA. Ranked flights depend on the leaderboard replay service running engine 10.
