# Will It Fit Journey Implementation Plan

> **For agentic workers:** Use focused parallel workers for the independent server and progress modules, with the main worker owning UI integration and final release. Use test-driven development for save behavior and independent final review.

**Goal:** Make Will It Fit a cohesive travel puzzle with a journey home, reliable progress recovery and one arcade login across devices.

**Architecture:** Keep buildless ES modules and deterministic puzzles. A pure progress module validates and merges saves; a sync controller uses the existing arcade service with a dedicated game namespace. UI stays in the current app with distinct home and packing views.

**Tech Stack:** HTML/CSS/canvas, ES modules, Node 24 tests, existing Python FastAPI/SQLite backend.

**Spec:** `docs/superpowers/specs/2026-11-29-will-it-fit-journey-design.md`

## Global Constraints

- Preserve old links, local records and partial bags.
- No new services, paid resources, tracking, payments or runtime AI.
- Shared identity with isolated game saves; never overwrite Hawker Rush progress.
- No credentials in source, logs, URLs or backup files.
- Browser minimum width 320px, keyboard interaction and reduced motion supported.

## Review Focus

- Account changes during a pending fetch must not apply data or status from the old account.
- Concurrent writers must not both succeed from the same revision.
- Storage denial must remain playable and must not claim persistence.
- Cloud conflicts must retain best records and preserve alternate partial games.
- Home navigation must save the current bag and not break explicit puzzle links.

## Task 1 — Namespaced server saves

Files in HawkerHaggle: `server/hh/rush_accounts.py`, `server/hh/api.py`, new account/progress tests and deployment notes.

- [ ] Add failing tests for shared credentials, separate saves, atomic revisions, rejection of unknown game and all-game account deletion.
- [ ] Implement `/ai/arcade/account/{what}` aliases and `/ai/arcade/will-it-fit/progress[/save]` using existing identity and a separate table.
- [ ] Run targeted tests and complete backend suite, report any baseline failures separately.
- [ ] Review and install via existing service only after passing checks; preserve backward compatibility.

## Task 2 — Progress, backup and sync modules

Files: new `progress.mjs`, `sync.mjs`, `tests/will-it-fit-progress.test.mjs`, `tests/will-it-fit-sync.test.mjs`.

- [ ] Write failing tests for normalization/migration, validated partial bags, backup parsing, best-record merge, local storage failures, identity isolation and pending requests.
- [ ] Implement documented module contracts with explicit storage/sync state and bounded input.
- [ ] Add account-scoped local save keys, previous snapshot recovery, guest retention, versioned backups and revision retries.
- [ ] Run module tests and hand integration contract to app owner.

## Task 3 — Journey interface and integration

Files: `index.html`, `style.css`, `app.mjs`; optional new focused `journey.mjs` for UI/account presentation.

- [ ] Build home, destination cards, earned milestones, passport, account and backup interface with accessible navigation.
- [ ] Integrate progress module into persistence and restore, preserving old query boot behavior.
- [ ] Wire shared accounts and honest local/cloud status. Export backup and preview validated restores before applying.
- [ ] Keep packing controls and old daily links operational; do not add login friction to guest play.
- [ ] Run full Node suite and browser checks including two device saves and offline/reconnect.

## Task 4 — Review, packaging and release

- [ ] Independent code/security review with fixes verified by tests.
- [ ] Inspect screenshots at desktop, 390px and 320px widths.
- [ ] Update status and README with actual evidence.
- [ ] Commit, PR, pass CI and merge under existing publishing authorization.
- [ ] Verify live home, guest resume, cloud routes, account isolation and assets, then stop owned previews.
