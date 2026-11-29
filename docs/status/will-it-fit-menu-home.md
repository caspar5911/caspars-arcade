# Will It Fit menu-based welcome

The owner requested fewer choices and less content on the first page, with additional features grouped into menus.

Implemented on `codex/will-it-fit-menu-home`:

- Normal visits, including a brand-new guest, start on a minimal illustrated welcome screen: a short heading, Play/Continue and Menu. Shared puzzle links retain direct entry into the requested bag.
- Menu groups Home, Passport, Daily bags, Save & account and Back to Caspar's Arcade. Daily play and weekly catch-up live in a separate Daily bags dialog.
- The first page no longer includes a daily card, weekly disclosure, routine save note, story paragraph, chapter label or arcade footer. Real save warnings remain visible.
- Native details navigation supports keyboard activation. Escape and outside clicks close it; menu actions close it before opening their destinations. Modal closure returns focus to the visible Menu control.
- The tutorial animation stops on initial Home and its start cancels an earlier loop, so opening the first bag cannot duplicate the animation loop.

Validation: all 154 Node tests passed, including the revised first-visit policy and unchanged shared-link behavior. Packaged build 913 passed independent Chromium checks for fresh Home → Play and guide, restored Continue and exact partial saves, direct trip links, keyboard Menu/escape/outside closure, Passport/account/daily dialog focus return, daily selection and weekly resume. No JavaScript errors or horizontal overflow at 320px, 390px or 1440px. Fresh Home and open-menu screenshots were visually reviewed. Screenshots are under `/tmp/fit-menu-*`; QA browser/server were stopped.

No production deployment, puzzle rule change or save format change. The local preview is for guest play; live account verification and physical-device testing remain separate release checks.
