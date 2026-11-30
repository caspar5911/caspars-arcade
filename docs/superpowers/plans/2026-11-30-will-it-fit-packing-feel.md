# Will It Fit packing feel

> Implement inline with test-first behavior checks and independent packaged browser review.

**Goal:** Make the existing packing interaction feel more satisfying without introducing any new rule, menu, reward currency or save field.

**Design:** Keep all current home controls and puzzles. Preview the exact footprint with a green outline/check when a drop is legal; retain precise conflicting-cell marks for invalid drops. Give a successful placement a short, bounded settling motion and use material-appropriate placement sounds. Replace the generic success check with a small canvas showing the actual packed bag. Keep Next bag the only primary result action. Respect muted audio and reduced motion, retain existing hint/scoring behavior, and preserve all old records and links.

**Approach:** Reuse existing canvas/Web Audio renderers. Geometry remains owned by the deterministic engine. The movement helper is pure and returns identity after its brief animation; it cannot alter collision state. The result preview draws current immutable puzzle/placement data and never schedules delayed navigation or writes to saved progress. No new dependencies or assets.

## Work

- [x] Write a failing test for bounded settlement behavior, including reduced motion, completed and invalid elapsed input.
- [x] Implement the small motion helper and integrate placement outline/settlement with existing redraw scheduling.
- [x] Add material placement sounds without changing the mute/haptic contract.
- [x] Render an immediate packed-bag result preview and preserve simple layout/primary action.
- [x] Run full Node tests and packaged browser checks for valid/invalid drops, touch, keyboard, completion, replay, mute and reduced motion.
- [ ] Obtain independent review, fix confirmed issues, record evidence and publish through the existing PR/CI workflow.

## Review focus

- Preview geometry and check marks must never imply an invalid drop is accepted; invalid drops never charge moves.
- Animation must not affect board coordinates, drag grip, saved placements, hints, undo or further input.
- Rapid placements and navigation must not leave redraw loops, stale previews or delayed sounds after muting.
- The packed preview must reproduce actual arrangement on current results across sizes, including original and dated puzzles.
- First-bag teaching and direct practice keep their existing simple behavior; reduced motion has no settling animation.

User intent is to improve fun while staying simple. This implements the packing-feel slice of the previously approved premium direction. Puzzle expansion and new modes are outside this pass.

Execution evidence is in `docs/status/will-it-fit-packing-feel.md`. A result layout regression discovered during visual review was fixed and pinned by an explicit non-overlap browser assertion before release. The full 165-test suite and packaged regression checks are green. Browser automation is not a substitute for testing whether real players find the game more enjoyable.
