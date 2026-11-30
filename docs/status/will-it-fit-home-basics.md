# Will It Fit home basics

The owner found the minimal home missing basic game controls. This pass restores them without returning to the previous travel/collection dashboard.

Home retains the illustrated bag, literal goal and large Play/Continue action. A short instruction explains tapping an item and a space. How to play and Choose a bag are visible secondary buttons, with a quiet Sound/Settings row underneath. Daily and account tools remain in their existing destinations.

All direct buttons reuse existing game actions. Practice does not modify the saved bag. Dialogs return focus to their visible launch buttons. Sound uses the shared state and updates text, accessible labels and pressed state on Home, in Settings and during packing. No puzzle, storage, backup or account contract changes.

## Verification

- `node --test`: 163 passed on Node 24.22.2.
- Syntax checks for app.mjs and journey.mjs and `git diff --check` passed.
- Baseline browser check failed because Home lacked How to play; the same check passed on packaged release 928.
- Primary packaged QA covers visible controls, 44px targets, practice isolation, chooser/settings entry and focus, sound synchronization/reload, restored Continue, first-bag completion and direct links. Screenshots at 320 × 568, 320 × 844, 390 × 844, 768 × 1024 and 1440 × 1000 were captured; phone and desktop images were visually inspected. The large-text check exposed and verified fixes for header/grid overflow.
- Independent code review found no issues. Independent packaged QA completed all practice items without changing save bytes; checked Settings → Practice/Account, chooser selection and visible focus return; synchronized packing sound with Home across reload; checked keyboard tab order and visible denied-storage warning; and confirmed an open Menu at 320px with 200% text has no clipped bounds.
- No JavaScript errors were observed. Temporary QA browsers and servers were stopped. Main screenshots are `/tmp/fit-home-basics-*`; independent screenshots are `/tmp/review-fit-320-*`.

These are browser emulation and code checks, not a physical-device or observed new-player study. No backend changes were needed.
