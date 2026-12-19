# Caspar’s Arcade — completion plan for the four new games

**My recommendation is to keep all four in `draft` until their core mechanics have survived actual playtesting, then promote them individually to `playable`.** Give each a distinctive reason to return, a polished result worth sharing, and the same technical release discipline as Shoo! and Will It Fit?. Defer shared leaderboards until the scoring rules settle.

I inspected `main` at `332287f` and all four team branches. They still pointed to that commit, but their worktrees contained substantial uncommitted implementations. I also ran read-only Node simulations against those engines. Findings below refer to those evolving snapshots and should be rechecked when the builders commit.

## 1. Shared definition of done

### What the repository actually establishes

| Existing game | Hub status | Relevant precedent |
|---|---|---|
| Shoo! | `playable` | Endless, daily competition, missions, replay validation, local best, offline reopening |
| Will It Fit? | `playable` | 30 campaign bags, 28 daily layouts, guided learning, challenge links, backups and account sync |
| Kopi Sort | `prototype` | 20 levels, stars, daily tray, streaks and sharing |
| Hawker Rush | `prototype` | Campaign, daily and weekly competition, accounts, multiplayer, offline support |

Evidence: each game's `game.json:4`, `README.md:5-13`, `tests/will-it-fit-daily.test.mjs:45-114`, `games/kopi-sort/public/app.mjs:121-164`.

The important finding is that **feature count does not determine status**. Even Hawker Rush is labelled a prototype. The build accepts the manifest declaration without evaluating gameplay quality. I would establish the following release standard for these four.

### Required for `playable`

- [ ] **Complete game loop.** Start, meaningful decisions, escalating challenge, understandable success and failure, results, immediate restart, return to arcade. No unfinished controls or placeholder content.
- [ ] **Proven enjoyment.** The central action feels satisfying without unlocks or competition. Players understand why they succeeded or failed and voluntarily retry.
- [ ] **Onboarding.** First-launch three-step card, replayable help, an easy opening that teaches through play, contextual hints after mistakes. No tutorial interrupting every restart.
- [ ] **Difficulty and content.** A deliberately forgiving opening, a middle requiring skill and a demanding finish. Enough variation for ten consecutive runs without seeing essentially the same sequence.
- [ ] **Replayability.** Local personal best, fresh practice runs, and a dated daily challenge or equivalent substantial progression. Show improvement and near-misses.
- [ ] **Sharing.** Distinctive, truthful result text with a game link. Native share, clipboard and selectable-text fallback. Daily links reproduce the same challenge without revealing the solution. Preserve or version existing links.
- [ ] **Accessible feel.** Visual equivalents for every audio cue, persistent mute, reduced-motion support, readable contrast, non-colour indicators, keyboard alternatives, labelled controls and approximately 44px touch targets. No essential information conveyed through shake.
- [ ] **Phone reliability.** Fully usable at 360×640 and larger, safe-area aware, no accidental scrolling or obscured controls. Pause on backgrounding, clear held input on cancellation, resume safely. Target smooth 60fps and at least 30fps on a representative modest phone.
- [ ] **Saved progress.** Versioned, validated, game-specific storage for bests, settings, tutorial completion and daily results. Corrupt or unavailable storage must leave the game playable. Preserve higher records across restarts.
- [ ] **Offline play.** No external assets or required network calls. An already loaded game must work offline. For these releases, I would also require offline reopening after one successful online visit, following Shoo!'s example.
- [ ] **Hub membership.** Correct title, concise gameplay summary, `status: "playable"`, original `public/cover.png`, relative `../../` arcade link and README entry. Test the cover crop on phones and desktop.
- [ ] **Release evidence.** Deterministic engine tests, independent browser QA, successful Pages build and a `docs/status/<slug>.md` recording content, tuning, commands, results, browser coverage and open risks.

Useful precedents include `games/shoo/public/app.mjs:210-223,1036-1075`, `games/shoo/public/sw.js:1-50`, `games/will-it-fit/public/app.mjs:953-993` and `docs/status/shoo-engine6.md:5-10`.

### Nice-to-have after release

Shared leaderboards, accounts, cloud saves, achievements, cosmetics, installable PWA icons, elaborate campaigns, multiplayer and animated share cards. The otter game's photo export is an exception because the photograph is fundamental to its appeal.

### Playtest standard

These are proposed tuning targets, not existing repository policy. Use 10–15 unfamiliar players per game, ideally on their own phones, observing three attempts without coaching. Record anonymous aggregate observations manually, with no analytics added.

Across all four, aim for:

- At least 80% understand the main interaction within 20 seconds.
- At least 60% voluntarily start another run.
- At least 70% can explain their biggest mistake.
- Median third-attempt performance improves by at least 15%.
- A typical successful session lasts 60–90 seconds, with almost no compulsory waiting.

If players understand the game but decline another attempt, address the mechanic before adding content.

---

## 2. Sorry Ah, Renovating!

**The fun is getting away with something.** The player should notice an approaching train, gamble on a large job, watch the last impact narrowly disappear under cover and feel relieved when the neighbour settles down.

### Complete release

Keep the four jobs, five cover sounds, three neighbours and 90-second limit. Add:

- **Practice, Daily Flat and six renovation contracts**, each introducing a distinct condition such as scarce trains, short covers, demanding tile work or a noise-sensitive neighbour.
- Three 30-second difficulty stages. Guarantee an opening train and a safe tutorial job.
- At least 12 curated sound-pattern combinations feeding seeded schedules.
- A visible flat that progresses through six renovation milestones. Separate physical completion percentage from combo score.
- Three medals per contract, saved best score, cleanest completion and longest hidden streak.
- Sleeping faces, suspicious glances, rattling windows, complaint notices, officer arrival, comic dust and satisfying hidden-impact feedback. Make the share line count actual covers used.

### First problem to fix

The current scoring rewards repeated tiny jobs excessively. In 100 seeded runs, my perfect-cover hammer-only bot scored a median **318**, against **356** for a bot selecting the highest-value fully hidden job available. Their median renovation progress was 55.5 versus 119.5 points.

The flat combo bonus reaches five points even for a one-point hammer. The mixed-job bot also experienced a median longest idle stretch of **9.48 seconds**.

Evidence: draft `games/sorry-ah-renovating/public/engine.mjs:29-65,129-147`.

Try proportional combo bonuses and guarantee at least one realistically concealable offer within a rolling four-second window. Make a risky job a deliberate choice. Prevent refreshing offers from invalidating a held preview without warning.

### Acceptance targets

- 90% hide the first job successfully.
- 55–75% survive their first 90 seconds, with idle runs excluded.
- 20–40% finish the flat on their first attempt.
- Skilled mixed-job play beats hammer-only play by at least 30%.
- No unavoidable idle stretch longer than five seconds across 1,000 representative seeds.

**Cut first:** extra contract modifiers and complicated neighbour distinctions. Preserve the ghost preview and neighbour reactions.

### Helper jobs, in order

1. **Timing and balance.** Test exact cover boundaries, every drill tick, interrupted jobs, offer expiry, complaint three, decay and 1,000-seed bot comparisons.
2. **Interaction and feel.** Verify preview alignment, release, cancellation, expiry during a hold and muted feedback at 360×640. Playtest before proceeding.
3. **Progression.** Implement six contracts, medals, daily schedules and saved records. Test deterministic schedules and contract attainability.
4. **Presentation and sharing.** Finish the flat artwork, reactions, results, share arithmetic and accessibility. Verify a complete run on touch and keyboard.

**Leaderboard:** later, but the strongest first candidate. The replay is compact because it only needs the seed and timestamped job selections.

---

## 3. One Trip Only!

**The fun is knowingly making a bad decision, then somehow saving the groceries.** Every extra item should tempt the player while visibly worsening the walk.

### Complete release

Resolve the brief's timing conflict first. Three trips of 20–30 seconds loading plus 30–40 seconds walking would take 150–210 seconds. Adopt approximately **8/9/10 seconds loading and 11/12/13 seconds walking** across the three trips, as the draft already does.

Keep all eight grocery types and five hazards. Add:

- Three progressively harder trips with 8, 10 and 12 offers.
- Six seeded route arrangements with different hazard sequences and directions.
- Standard Run, Daily Shopping List and an optional single-trip practice.
- Visible hand stacks, projected imbalance, fragile-item warnings, multiplier and recoverable tilt.
- Stretching arms, increasingly desperate expressions, rolling oranges, collapsing bread, individual splats and an exaggerated relieved doorstep pose.
- Per-trip receipt showing loaded, delivered, lost and earned amounts. Save total best and most items delivered in one trip.

### First problem to fix

**Walking may currently be too easy to ignore.** Across seeds 1–100, a bot loading every item into the lighter hand and correctly timing DASH completed all three trips **100/100 times without steering**. Median score was 636, versus 695.5 with continuous corrective steering.

A cautious six-item-per-trip bot scored only 360 even with steering. Greed appears overwhelmingly advantageous.

Evidence: draft `games/one-trip-only/public/engine.mjs:2-6,82-88,116-134,173-214`.

Increase sustained instability at high total loads, strengthen directional hazards and make the multiplier depend partly on intact deliveries. Keep a recovery interval after each loss. Avoid making optimal play simply alternate hands and mash DASH.

### Acceptance targets

- 80–90% reach the first door, 40–60% finish all three trips initially.
- No-steering, full-load bot completes all three trips on fewer than 40% of seeds.
- Competent steering produces at least 25% higher median score on identical loads.
- At least half of testers deliberately skip or cash out early by their third attempt.
- One to four memorable losses per typical completed run.

**Cut first:** Auntie chat, additional routes and secondary item properties. If three trips feel repetitive, shorten the transitions and vary hazards before extending progression.

### Helper jobs, in order

1. **Balance model.** Add comparative bots for cautious, greedy, unsteered and corrective strategies. Test fragile stacks, heavier-hand drops, recovery, multiplier and timeout.
2. **Loading decisions.** Show projected balance and crush risks before commitment. At 360×640 verify rapid alternating taps, SKIP, GO and clear hand ownership.
3. **Walking and reactions.** Implement six routes and distinct hazard counterplay. Verify one-thumb steering and DASH without requiring simultaneous touches or leaving a stuck direction.
4. **Run progression and results.** Test three-trip totals, daily repeatability, casualty counts, personal bests and restart. Ensure a best-trip share never claims the sum of all trips.

**Leaderboard:** later. Stabilise the wobble model first. Record discrete steering transitions, loading choices and DASH ticks for eventual replay.

---

## 4. Half Half Lah!

**The fun is being absolutely certain a cut is fair, then discovering the extra 0.7% that starts a family argument.** This is my first choice for a polished public release.

### Complete release

- Five scored dishes plus one separate three-way bonus.
- Seven launch food shapes, expanded to **14 authored silhouettes** with at least three valid topping arrangements each.
- Daily Plate, Random Practice and a short untimed training selection.
- First dish stationary and simple, then rotation, asymmetric shapes, drift and weighted toppings.
- A 28-day tested daily selection with no identical menus and no repeated silhouette within a run.
- Clearly illustrated topping values, unmistakable cut preview, separated pieces, ticking percentages, sibling reactions and a simultaneous cheer below 0.5 percentage points.
- Saved best average error, perfect-cut count, daily streak and historical results. Five share squares describe the five regular dishes, with the bonus reported separately.

### First problem to fix

The scoring and drawing currently disagree. The renderer clips toppings to the food silhouette, but the engine adds full topping geometry to the score.

I found topping vertices outside the dish in **38 of 200 weighted dishes** across seeds 1–100. Seed 6 produces a chicken drumstick with a crispy-edge vertex at `[-32,34]` outside its outline.

Evidence: draft `games/half-half-lah/public/engine.mjs:114-117,171-181` and `public/app.mjs:154-184`.

Start by authoring toppings guaranteed to fit their assigned dishes, then test containment. Ensure the visible geometry and weighted calculation agree, including the ring's hole. Prefer simpler validated shapes over unreliable geometry.

### Acceptance targets

- 85% make a valid first swipe.
- First-run median error of 3–6 percentage points, falling below 3 after several attempts.
- Perfect cuts occur on roughly 5–15% of novice attempts.
- Fewer than 5% of apparently valid crossings are rejected.
- At least 70% understand why a weighted dish was uneven.

**Cut first:** drifting plates and the three-way bonus if they undermine trust or pacing. The reveal and sibling reactions are essential.

### Helper jobs, in order

1. **Geometry correctness.** Test square halves, reversed swipes, tangencies, partial crossings, concavity, holes, circle weights and two-cut thirds. Verify area conservation within numerical tolerance over 10,000 generated cuts.
2. **Interaction and reveal.** Verify touch coordinates at multiple canvas scales, moving-plate consistency, retry limits, cancellation and readable percentages at 360×640.
3. **Content and daily selection.** Author the remaining shapes and topping assignments. Test 28 consecutive dates, invalid dates, midnight rollover and historical menu reproduction.
4. **Results and progression.** Test exact colour and Perfect thresholds, average calculation, bonus separation, saved streaks and spoiler-free sharing.

**Leaderboard:** defer indefinitely unless requested by players. Daily squares and personal improvement are a better fit. Exact geometric scoring is also easily optimised by automated input, even with valid replay verification.

---

## 5. Wah, So Looooong!

**The fun is making a ridiculous photograph that someone immediately wants to show another person.** Prioritise the appearance and legibility of the resulting animal over competitive depth.

### Complete release

- Three photos per run, 12 seconds maximum capture each, with short previews and skippable reveals.
- Two illustrated locations, Bishan Park and Marina Bay.
- At least nine authored behaviour patterns across steady swimming, acceleration, dives, turns, families and photobombers.
- Daily River and Random Practice, with a 28-day sequence of tested combinations.
- Visible tracking guidance on the first photograph. Bubbles before dives, turn cues and approaching tourists.
- Animated measuring tape, silhouette highlights showing the scored body, head/tail counts, penalties, absurd captions and a selectable three-photo strip.
- Save personal length records and a small local gallery of up to six favourite photos, with deletion and storage-limit handling.
- Best-photo PNG with caption, native file sharing where supported, download and plain-text fallback.

### First problem to fix

The draft captures two columns every simulation tick, including when the shutter is stationary. A player can spend the entire capture tracking a body without reaching the right edge and receive maximum body length.

My 100-seed first-photo simulation produced **144 m** for precise body tracking ending in timeout, around **42 m** for a full-duration linear sweep and **1.4 m** for a two-second sweep. The trick works, but completing the panorama needs a meaningful incentive.

Evidence: draft `games/wah-so-looooong/public/engine.mjs:1-14,101-133`.

Try requiring the right edge for the complete-animal bonus and applying a modest incomplete-photo penalty. Explain the difference between raw length and adjusted score. Preserve the right-only shutter constraint. The otter turns around to create duplicate heads.

### Acceptance targets

- 80% capture a recognisable otter on photo one.
- 70% discover deliberate speed matching by photo two.
- Following beats a fast sweep by at least threefold.
- At least 60% of players want to keep or show a photo.
- Fewer than 10% finish a run without any recognisable photograph.
- No unbounded canvas or memory growth after ten restarts.

**Cut first:** second scenery set, gallery and additional photobombers. Preserve the live-to-photo transformation, tape reveal and export.

### Helper jobs, in order

1. **Capture and scoring.** Test stationary input, monotonic shutter, timeout, fixed-tick determinism, continuous same-otter runs, two heads, one-tail bonus, tourist penalty and scripted tracking.
2. **Camera interaction.** Verify identical records under simulated 30/60/120Hz rendering, dropped frames and interrupted dragging. At 360×640 keep both live view and developing photo visible.
3. **Art and behaviour.** Implement two locations and nine behaviour patterns. Compare rendered strips with engine classifications for representative overlaps, dives and turns.
4. **Results and export.** Verify correct best-photo selection, PNG dimensions, readable captions, unsupported sharing, cancellation, download, gallery limits and offline replay.

**Leaderboard:** lowest priority. Photo sharing is the natural competition. Continuous input produces larger replays, and optimising tracking can become less entertaining than deliberately producing bizarre results.

---

## 6. Shared online services and release sequencing

### Leaderboard policy

Ship all four with local records first. Design replay formats now so later integration remains possible.

Shoo! obtains server-issued tickets and submits versioned inputs. Hawker Rush validates dated challenges and submits complete action logs. See `games/shoo/public/leaderboard.mjs:1-4,83-99`, `games/shoo/public/ghost.mjs:10-22` and `games/hawker-rush/public/competition.mjs:20-38,92-122`.

Any future ranked mode should require:

- A single-use server ticket binding game, rules version, mode, seed and applicable date.
- Bounded, ordered, validated inputs and server-side deterministic replay.
- Rejection of malformed, expired, reused, mismatched or impossible runs.
- Independent server calculation of scores. Friendly challenge links cannot establish ranked provenance.
- Uninterrupted local play when configuration or the server is unavailable.

The server implementation is outside this repository. Existing client tests mock it (`tests/hawker-competition.test.mjs:42-74`). Account integration also requires an explicit contract, as demonstrated by `games/will-it-fit/public/sync.mjs:6-11`.

**Do not provision services, collect analytics, introduce personal identifiers or deploy without owner approval.** `AGENTS.md:3-8` governs all phases.

### Parallel work and integration

| Wave | Work | Ownership |
|---|---|---|
| 0 | Land builders' drafts, capture baseline test results and reproduce simulation findings | Four independent game owners |
| 1 | Phase 1 engine corrections per game | Four parallel jobs |
| 2 | Phase 2 interaction work and observed playtests | Four parallel jobs |
| 3 | Phase 3 content and progression after core acceptance | Four parallel jobs |
| 4 | Phase 4 presentation, sharing and game-specific QA | Four parallel jobs |
| 5 | Offline support, cover and release preparation | One additional job per game, parallel |
| 6 | Pages integration, README and promotion | One serialized integration owner |
| 7 | Independent artifact/browser verification | Separate QA owner per game |

Within each game, keep the numbered jobs sequential. Each owns its game directory, corresponding `tests/<slug>*.test.mjs` and game-specific status note. Use separate branches from current main, small commits and PRs. Never rewrite the builders' histories.

### Pages integration checklist

This deserves explicit work because changing `game.json` alone will publish an unversioned copy.

1. Add each slug to the `versioned` map in `scripts/build-pages.mjs:16-29`. Supply the matching development build meta tag, worker registration and extra asset list. The versioned builder copies top-level modules and CSS, with additional files explicitly listed (`:40-75`).
2. Extend `tests/deployment.test.mjs:32-115` with each card, cover, version manifest, versioned app, stylesheet, engine, additional modules and worker file list. Retain draft exclusion and stale-output removal coverage from `tests/scaffold.test.mjs:8-48`.
3. Capture real gameplay covers. Check central composition against `hub/style.css:34-35,64-65`. Cards populate automatically through `hub/index.html:17-19` and `scripts/build-pages.mjs:111-143`. No manual card markup should be necessary.
4. Add README entries and change approved manifests to `playable`. Keep unreleased games in `draft`.
5. Run the full verification sequence using Node 24.

```bash
bash .team/check
node scripts/build-pages.mjs 42
python3 -m http.server 8080 --directory _site
```

Verify the built artifact in Chromium at 360×640, 390×844 and desktop. Check keyboard, touch, muted play, reduced motion, share fallbacks, corrupted saves, background/resume, offline reopening and upgrade from build 42 to 43. Include actual Android Chrome and iPhone Safari coverage before declaring phone compatibility verified.

The existing workflow already runs tests, restricts Pages deployment to current main, waits for artifact availability and retries deployment (`.github/workflows/test.yml:9-24,38-82`). **I see no need to change the workflow.** Serialize any necessary workflow, hub, build-script, deployment-test and README edits.

### Build 42 integration evidence

All four manifests are playable and have hub cards and README entries. Half Half Lah! and One Trip Only! use original 960 × 540 illustrated covers. The Pages build verified that each game has a root cover, stamped worker and version manifest, with its runtime files under `assets/42/`. All 34 test files passed via `bash .team/check`, including deployment coverage of the exact worker file lists and scaffold coverage of draft exclusion.

Chromium verification remains open. The sandbox denied the local HTTP listener, and the approval request for the browser check failed. The build check covers artifact layout. Offline reopening, upgrades and phone compatibility still need browser coverage.

## Recommended release order

1. **Half Half Lah!** — strongest immediate daily-sharing proposition once geometry is trustworthy.
2. **Sorry Ah, Renovating!** — distinctive local humour and competitive depth once waiting and scoring are corrected.
3. **Wah, So Looooong!** — potentially the most shareable, with greater rendering and export risk.
4. **One Trip Only!** — needs the most evidence that its two mechanics reinforce each other.

All four can continue development concurrently regardless of release order.

**Verification performed for this opinion:** read-only Git, repository and worktree inspection, plus targeted Node 24 engine simulations over seeds 1–100. No files edited. I did not run the full test suite, Pages build or browser tests, since this was a read-only review of unfinished implementations. The human playtest targets remain hypotheses to validate.
