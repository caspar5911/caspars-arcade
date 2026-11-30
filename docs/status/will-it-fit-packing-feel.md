# Will It Fit packing feel

This pass improves the existing packing interaction while preserving the simple home, controls and rules.

- Legal placement previews show the exact footprint with a green outline and a check mark. Illegal previews use red outlines and retain exact conflicting-cell marks. Legality still comes only from the engine.
- Successful items settle visually for 240ms, with no change to logical coordinates. Reduced motion returns the exact static pose. Existing redraw scheduling is bounded and canceled on puzzle changes.
- Placement sounds distinguish keys, soft objects, books and hard objects. Unknown kinds keep the existing placement sound. Mute and optional haptics retain their existing contract.
- The completion screen shows the actual packed arrangement in a small canvas instead of a generic check. Next bag remains the primary action. The preview redraws on resize and art readiness without writing progress or showing a canonical solution.

No new puzzle, mode, menu, reward system, save field, backend service or dependency was added. Old records, links, hint counts and scoring remain unchanged.

## Verification

- `node --test`: 165 passed on Node 24.22.2. The new motion test first failed with an identity-only implementation, then passed with bounded settling; it checks reduced motion, invalid timing and return to identity. Build checks include source equality for motion.mjs.
- App/audio syntax checks and `git diff --check` passed.
- The existing packaged Home/practice/chooser/mute/save/link regression check passed on release 930.
- Independent packaged QA verified valid/invalid previews, no move charge on rejected placement, bounded settlement, rapid place/undo/reset, keyboard opening → Bag 2, reduced-motion identity and image export.
- Ordinary, original and daily result previews were checked at 320 × 568, 390 × 844 and 1440 × 1000. Original and daily canvas pixels matched an independent invocation with the actual saved arrangement. Large-text results remained scroll-reachable.
- Visual review caught an initial inherited absolute-canvas positioning bug. An explicit flow regression failed on release 929 and passed on 930 after the preview was put into normal document flow. The title, bag, details and primary button are now disjoint. Corrected phone results were visually reviewed.
- Actual Web Audio scheduling was inspected: material profiles produced distinct node/frequency patterns; muted and immediately muted calls scheduled no sound. These checks do not establish perceived audio quality on physical speakers or real-phone haptics.
- Chromium CDP touch drags at both 25% and 75% grip saved the exact intended position and rotation with one move and displayed the valid check. Invalid preview/rejection was verified through keyboard input; the additional invalid touch-drag harness was not established. The independent review has no open confirmed defects after the layout fix, and its browser/server were stopped.

Screenshots are `/tmp/feel-review-valid.png`, `/tmp/feel-review-invalid.png` and `/tmp/feel-review-result-ordinary-*.png`. Physical-device and observed-player testing remain separate. Release verification is recorded in the PR receipt.
