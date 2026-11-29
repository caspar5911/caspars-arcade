# Will It Fit learning by playing

The owner still could not tell what to do after the navigation cleanup. The opening needed to demonstrate packing, rather than only remove menus or offer written instructions. A concrete problem in the previous coach was that selecting an item dismissed its target guide.

Implemented on `codex/will-it-fit-learn-by-playing`:

- The welcome headline states the objective: Pack everything into the suitcase.
- An incomplete first campaign bag becomes a guided lesson. One active item is highlighted at a time: camera, paperback, keys. Other unplaced items are dimmed and cannot be selected until their step.
- Selecting the item keeps a bright green target with Tap here. The next instruction is Tap the green space. Correct placement advances the lesson; wrong items or locations do not charge moves or hints. Zip appears only when all three belongings are packed.
- Story, move/rating statistics, side panels and extra packing controls are hidden during this first lesson. Subsequent trips retain normal packing controls and freely chosen arrangements.
- Old incomplete first bags remain supported, even if the old coach-dismissed flag is set. Guidance uses disposable engine copies to find a valid continuation around alternate placements. An impossible partial arrangement gets an explicit Start this bag again action. Existing placements are never silently moved.
- Show me how to play in Menu and the existing Help action open a separate interactive practice suitcase. It teaches all three items using ordinary HTML buttons and green target cells, without changing real saved progress. A `?learn=1` link opens it directly and consumes the parameter once.
- Sound can be toggled from Menu while the first lesson's usual settings strip is hidden.

## Evidence

All 158 Node tests passed, including four new opening-state tests covering object order, selection phase, completion, alternate partial arrangements, impossible arrangements and absence of mutation to real moves/hints/placements.

Packaged release 917 passed independent Chromium QA: the complete first bag through touch at 320px, 390px and 1440px; wrong taps without charges; partial reload; keyboard completion; a noncanonical saved camera arrangement; impossible partial recovery; and normal controls on trip 2. Practice completed through touch and keyboard without changing real save bytes. Menu/Help practice closure restored focus correctly, and direct practice links preserved accompanying trip links.

The first lesson, selected green target and practice images were visually inspected. They fit the tested phone viewport without horizontal overflow; practice fit within 390 × 844. No JavaScript errors were observed. Screenshots are under `/tmp/fit-opening-*`. Independent QA browser/server were stopped.

Packaged release 918 also passed the targeted Menu sound check: muting during the first lesson persisted after reload and stayed synchronized with the normal trip's Sound button. The seven-row menu fit at 320 × 844 without overflow or JavaScript errors.

No production deployment, payment, tracking or save schema change. Physical phones and observed new-player studies are still not represented by browser emulation. The public arcade has not received these changes; use the local preview to evaluate them.
