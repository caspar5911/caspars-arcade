# Will It Fit simpler play

The owner identified unnecessary complexity after the premium and daily passes. The packing rules were simple, but Home presented too many competing cards and the result offered too many simultaneous actions.

Implemented on `codex/will-it-fit-simple-play`:

- Home leads with Start/Continue/Next bag and Today's bag. Weekly catch-up is behind More daily bags. Redundant route and destination grids and the large account promotion are removed from Home.
- Passport retains the chapter trip list and destination artwork. Its optional Your progress & keepsakes disclosure contains statistics, keepsakes and milestones.
- Save/account access remains in navigation. Save problems still surface as explicit messages; the phone header no longer truncates a second save-status line.
- Undo, Rotate and Hint remain visible during packing. Unpack and Reset sit behind the keyboard-accessible More tools disclosure.
- The result leads with Next bag; sharing, postcard downloads and replay are grouped in a disclosure that resets for the next puzzle.
- No puzzle, save, rating or daily mapping changes.

Verification: all 154 Node tests passed; packaged release 910 built successfully. Independent Chromium QA exercised native details with keyboard Enter, Unpack/Undo/Reset, Hint, Passport collection and trip selection, Save/account and backup download/preview/restore, daily and weekly catch-up, result extras and replay. Focus moved to the trip heading after selecting a bag and returned to Save after closing account controls. No JavaScript errors or horizontal overflow at 320px, 390px or 1440px.

Home fit inside the tested 844px-high phone viewports at both 320px and 390px widths. Home, packing and result screenshots were visually inspected. These are emulated browser checks, not an observed first-time player study. Images are under `/tmp/fit-simple-*`; the independent QA browser and server were stopped. Production was not changed.
