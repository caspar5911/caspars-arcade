# Will It Fit home basics implementation plan

> **For agentic workers:** Use inline execution for this single UI slice, with independent final review and browser verification.

**Goal:** Restore essential, easy-to-find home controls without returning to the crowded travel interface.

**Approved design:** Keep the illustrated bag and the large Play/Continue action. Add one short explanation, visible How to play and Choose a bag buttons, and a quiet Sound/Settings row. Keep daily puzzles and save/account tools in their existing destinations. Preserve the literal packing theme and every existing save/link contract. The user approved these basics and asked to implement them.

**Architecture:** Reuse the existing practice, chooser, settings dialog and mute handler. Add direct home entry points in index.html and journey.mjs. Synchronize home mute text, pressed state and accessible label through updateSound in app.mjs. Scope layout styling to the home controls.

**Tech stack:** Existing buildless HTML/CSS/ES modules and Node 24; no dependencies or backend changes.

## Review focus

- Direct practice and chooser entry must preserve the real active bag and return focus to their visible home launch buttons.
- Home mute must stay synchronized with Settings and the packing control after reload and account changes.
- All controls must fit at 320px without clipping; Play stays the visually dominant action.
- Keyboard navigation, reduced motion and 200% text must remain usable.
- Normal home entry and explicit puzzle links must keep their current behavior.

## Single implementation slice

- [x] Build baseline artifact and run a browser check that fails because visible home controls do not exist.
- [x] Add the short explanation and home controls, reusing existing actions and ensuring dialog focus return.
- [x] Style secondary actions and utility controls; preserve large touch targets and useful small-screen layout.
- [x] Run the same browser checks, including practice isolation, chooser navigation, mute persistence, direct links, narrow screens and larger text.
- [x] Run full `node --test`, build the packaged artifact and request independent review/QA.
- [ ] Record evidence, commit, PR and publish under the existing deployment authorization, then verify the live page.

## Execution evidence

Starting from current origin/main in the existing isolated RuleReaper-fit-polish worktree, branch codex/will-it-fit-home-basics. Implementing inline, with final independent review as required by repository instructions. No new gameplay or save fields.

Browser check on baseline failed with `homeLearn must exist on Home`; the same check passed on packaged release 928 after implementation. Large-text testing exposed header and grid intrinsic-width overflow; wrapping the header, retaining the menu at the right edge, and using a bounded grid track fixed the cause. The heading minimum and decorative question icon were adjusted so 200% text remains readable.

All 163 Node tests passed. Independent review found no substantive issues. Packaged QA verified complete practice isolation, dialog focus return, chooser navigation, home/packing/settings mute synchronization, reload, normal and 200% text, narrow/short screens, keyboard tab order and denied-storage warnings. See the status document for release evidence.
