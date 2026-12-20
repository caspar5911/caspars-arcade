# What players actually keep playing in 2026

**Independent research review · 20 December 2026**  
**Web search available and used.** I read the existing research, examined the arcade's implementation, and researched retention, unsuccessful releases, player behaviour and competing games.

## Executive conclusion

I would still prototype **Cosmic Laundry** first, but I would change its central mechanic substantially.

The earlier research correctly identified the appeal of escalating combinations and physical comedy. What it underestimated is how crowded those categories have become, including on browser platforms, and how quickly even extremely successful games can lose their active audiences.

The opportunity is a **short, skill-based physics roguelike where players deliberately engineer spectacular accidents**. It should feel satisfying before the first upgrade, support experimentation after the hundredth game, and give friends something specific to challenge each other with.

There is a particularly important distinction for this arcade. Getting somebody to open a free URL is relatively easy. Getting them to remember that URL tomorrow is the difficult part.

### Evidence conventions

- **✓ Recorded** — platform statistics, observed public charts or published survey results.
- **≈ Estimated** — market intelligence, third-party modelling or derived figures.
- **Judgment** — my interpretation and design recommendations.

Public concurrent-player charts measure sustained activity. Only cohort retention data tells us directly whether the same individuals returned. I distinguish those throughout.

---

# 1. Which games actually retained their audiences?

## Steam — looking beyond launch weekend

I compared SteamDB's game records and review counts against historical monthly averages from Steam Charts. November is the latest complete month.

### Average concurrent Steam players in 2026

| Game | March | June | November | Steam reviews, Dec |
|---|---:|---:|---:|---:|
| Slay the Spire 2 | 279,412 | 81,992 | 78,131 | 272k |
| R.E.P.O. | 28,309 | 37,907 | 27,987 | 449k |
| PEAK | 18,061 | 13,182 | 12,950 | 398k |
| Schedule I | 15,837 | 9,637 | 7,211 | — |
| RV There Yet? | 3,950 | 2,383 | 3,048 | 94k |
| 9 Kings | 963 | 1,442 | 2,140 | 27k |
| Megabonk | 6,263 | 3,562 | 2,089 | 109k |
| BALL x PIT | 1,713 | 1,186 | 2,061 | 29k |
| Shape of Dreams | 2,368 | 1,638 | 1,563 | 22k |
| Super Battle Golf | 4,172 | 1,023 | 524 | 14k |

**✓ Recorded monthly averages, rounded.** Review counts are cumulative and rounded.

Historical sources, checked 20 December 2026 — [Slay the Spire 2](https://steamcharts.com/app/2868840), [R.E.P.O.](https://steamcharts.com/app/3241660), [PEAK](https://steamcharts.com/app/3527290), [Schedule I](https://steamcharts.com/app/3164500), [RV There Yet?](https://steamcharts.com/app/3949040), [9 Kings](https://steamcharts.com/app/2784470), [Megabonk](https://steamcharts.com/app/3405340), [BALL x PIT](https://steamcharts.com/app/2062430), [Shape of Dreams](https://steamcharts.com/app/2444750), [Super Battle Golf](https://steamcharts.com/app/4069520).

### Four particularly useful findings

**R.E.P.O. has extraordinary staying power.** Its November average was almost identical to March's, well over a year after release. PEAK also maintained a remarkably consistent audience between June and November. Both allow familiar mechanics to produce completely different incidents depending on the people playing.

**9 Kings deserves considerably more attention.** This tiny kingdom-building roguelike grew from 963 average concurrent players in March to 2,140 in November. Its November 1.0 release contributed substantially. Its interesting design property is that players assemble an interacting system in a very small space, then watch the consequences unfold. [SteamDB, 9 Kings](https://steamdb.info/app/2784470/charts/).

**Megabonk demonstrates the danger of relying on spectacle.** It averaged 61,407 concurrent players in October 2025 and 2,089 in November 2026. Nevertheless, 94.1% of its 109,000-plus Steam reviews were positive. People can thoroughly enjoy a game, recommend it and eventually exhaust its possibilities. [SteamDB, Megabonk](https://steamdb.info/app/3405340/charts/).

**BALL x PIT established a smaller, durable audience.** Its June average was 1,186, September 1,215 and October 1,231. November rose 67% alongside new content. Its initial October 2025 average was 21,737. That is a healthy commercial outcome, although it also illustrates how much continuing content can matter. [SteamDB, BALL x PIT](https://steamdb.info/app/2062430/charts/).

Super Battle Golf provides a useful counterexample to the assumption that funny multiplayer automatically sustains itself. Its average fell approximately 87% from March to November despite excellent reviews. [SteamDB](https://steamdb.info/app/4069520/charts/).

These examples are a selected comparison. They cannot establish a definitive worldwide retention ranking.

## Roblox — persistent worlds versus event-driven novelty

The difference becomes clearer when comparing ordinary activity instead of records set during scheduled events.

| Experience | Sept 2026 average | Oct 2026 average | October rank |
|---|---:|---:|---:|
| Brookhaven RP | 385,416 | 367,186 | 3 |
| 99 Nights in the Forest | 170,126 | 203,657 | 5 |
| Blox Fruits | 304,650 | 175,034 | 6 |
| Steal a Brainrot | 113,329 | 154,652 | 8 |
| Grow a Garden | 25,878 | 19,536 | 47 |

≈ Third-party concurrent-player tracking from [RoVitals September](https://rovitals.com/monthly/2026-09) and [October 2026](https://rovitals.com/monthly/2026-10).

Roblox's own [15 December 2026 annual report](https://about.roblox.com/newsroom/2026/12/the-2026-roblox-replay-what-players-searched-wore-and-watched-and-what-comes-next) ranks Brookhaven, Steal An Egg, 99 Nights, Blox Fruits and Adopt Me! highest by total hours.

**99 Nights is the example I would study.** Every session presents understandable objectives, escalating danger, decisions about resources and opportunities for friends to rescue each other. Failure generates knowledge for another attempt.

Grow a Garden remains substantial, but its extraordinary 2025 concurrency record would give a misleading impression of its October 2026 everyday audience.

## Mobile — actual retention evidence

[GameAnalytics' 2026 benchmarking report](https://www.gameanalytics.com/reports/2026-mobile-pc-gaming-benchmarks), covering 2025 performance, provides a useful reality check.

| Mobile benchmark | Median game | Top 1% |
|---|---:|---:|
| Day-one retention | ≈22% | 64–68% |
| Day-seven retention | Just under 4% | — |
| Day-30 retention | 0.7–0.8% | 13–15% |
| Session length | 3.1–3.5 min | Over 22 min |
| Daily playtime | ≈12 min | Over 94 min |

More revealingly, [Naavik's 22 February 2026 puzzle analysis](https://naavik.co/digest/how-niche-subgenres-are-reshaping-the-mobile-puzzle-market/) reports Sensor Tower estimates for US day-30 retention:

- **Screwdom — ≈17%**
- **Magic Sort! — ≈8%**
- **Color Block Jam — ≈4%**

Screwdom adds spatial manipulation and additional reasoning to a familiar removal puzzle. That difference is worth investigating, although acquisition sources, monetisation and audience composition also influence retention.

Meanwhile, Kingshot reached an estimated 1.3 million daily and 7.1 million monthly active users in AppMagic's 2025 data, reported by [Udonis, 15 June 2026](https://www.blog.udonis.co/mobile-marketing/mobile-games/kingshot). Its persistent construction and alliance systems give players ongoing commitments.

**The shared lesson:** durable games provide something that remains unfinished in the player's mind. An untested strategy, a dangerous situation they nearly escaped, a personal record or a friend they want to beat.

---

# 2. What failed, and how saturated are these genres?

The previous research concentrated on winners. Looking at unsuccessful games changes the probability assessment considerably.

## Survivors-likes — extremely crowded

SteamDB currently classifies **751 releases in 2026** under Bullet Heaven, compared with 118 in 2025. Tag adoption and retrospective classification affect those figures, so the apparent growth should be treated cautiously. [SteamDB release statistics, December 2026](https://steamdb.info/stats/releases/?tagid=723991).

Examples of releases that attracted almost no simultaneous audience:

- [Heroes Hooray Survivors](https://steamdb.info/app/4091370/charts/), November 2025 — ✓ three-player peak, seven reviews.
- [Survivors of Cloudacre](https://steamdb.info/app/4147730/charts/), December 2025 — ✓ three-player peak.
- [Galactic Seals Survivors](https://steamdb.info/app/3192660/charts/), March 2025 — ✓ three-player peak.

The problem for a new entrant is that automatic attacks, waves of enemies and random upgrades are already widely available. A different character or environment gives prospective players little reason to switch.

**Remaining opportunity:** introduce a distinctive action requiring continuous judgment. Aiming, redirecting, catching and manipulating trajectories are promising.

## Balatro-likes — extremely crowded

SteamDB records **674 roguelike deckbuilder releases in 2026**, versus 227 in 2025. The category includes many games outside the Balatro-inspired subset. [SteamDB release statistics](https://steamdb.info/stats/releases/?tagid=1091588).

[Scrongly](https://steamdb.info/app/3457930/charts/), released October 2025, is a particularly instructive example. A free, explicitly Balatro-inspired poker roguelite with unusual hand manipulation achieved a three-player concurrent peak and 17 reviews, 16 positive.

Free access and satisfied customers were insufficient to generate meaningful discovery.

**Remaining opportunity:** use combinations and escalating consequences in an activity that players already understand visually. Avoid requiring another vocabulary of cards, modifiers and currencies.

## Friendslop — strong demand, increasingly brutal competition

[Solarsuit Analytics' October 2026 study](https://analytics.solarsuit.games/posts/friendslop-virality-to-sales) examined 288 tagged friendslop releases from January 2025 through September 2026.

Its findings are sobering.

- 57% received fewer than 50 reviews.
- 8.7% exceeded 1,000 reviews.
- The researchers estimate approximately 230 releases for 2026, compared with 117 in 2025.

Games that substantially underperformed their pre-release wishlist expectations included CUFFBUST, Ultimate Sheep Raccoon, We Gotta Go and Friendly Steps. Their positive review percentages in the study ranged from 46% to 63%.

The study also found materially weaker customer reception among underperformers than successful games.

**My interpretation:** convincing somebody that a multiplayer premise looks funny is easier than consistently creating funny interactions once their friends arrive. Connection friction, downtime and repetitive objectives can rapidly consume the goodwill earned by a trailer.

## Brick-breaker roguelikes — moderate competition, rising quickly

[Brikkle](https://steamdb.info/app/4919580/charts/), August 2026, combined brick-breaking with roguelite progression and peaked at two concurrent players. [Momentum Fracture](https://steamdb.info/app/4558660/charts/), May 2026, combined brick-breaking and bullet hell and peaked at one.

These are much smaller products than BALL x PIT. Their public statistics establish limited reach but cannot establish why individuals stopped playing.

This is still a more attractive space than generic survivors-likes. However, adding upgrades to bouncing balls is already a familiar proposition.

## .io games — difficult for a small independent site

[Worm Wars](https://steamdb.info/app/3826650/charts/), released July 2025, recorded a two-player peak on Steam.

An independent real-time arena faces a structural problem. The product needs multiple active players before it becomes enjoyable, while attracting active players requires an already enjoyable product. Established portals have enormous distribution advantages.

**Remaining opportunity:** asynchronous opponents, recorded challenges and private friend groups. Avoid requiring public matchmaking.

These examples demonstrate weak audience reach or performance relative to expectations. Public data rarely establishes profitability or a definitive cause of commercial failure.

---

# 3. What younger players actually want

The [ESA's June 2026 US player survey](https://www.theesa.com/resources/essential-facts-about-the-us-video-game-industry/2026-data/) found that among Gen Z players:

- ✓ 70% identified having fun as a reason to play.
- ✓ 60% identified relaxation or passing time.
- ✓ 15% identified exercising their brain or keeping mentally sharp.

The [2025 ESA report, page 12](https://www.theesa.com/wp-content/uploads/2025/06/2025-Essential-Facts-Booklet-05-30-25-RGB.pdf#page=12) also reported that 79% of Gen Alpha and Gen Z players in its social-play breakdown played with friends.

This does not imply that young people dislike complicated games. It suggests that the immediate promise of entertainment matters more than selling a game as an intellectual exercise.

Combined with mobile session data, I would design around four motivations.

| Motivation | Practical design response |
|---|---|
| Relaxation | Start immediately, recover quickly from failure |
| Competence | Let players recognise how their decisions improved outcomes |
| Discovery | Allow surprising interactions between simple rules |
| Social connection | Give players outcomes worth sending to somebody |

The strongest games serve several motivations simultaneously.

For this arcade, a two-minute round is sensible. The more important question is whether somebody willingly spends ten minutes playing five rounds.

---

# 4. What works specifically in browsers?

## CrazyGames

A [15 May 2026 CrazyGames research release](https://www.gamespress.com/en-US/Browser-game-platform-CrazyGames-releases-extensive-analysis-of-US-bro) covering 1.74 billion US browser sessions and 862 million gameplay hours reported:

- ✓ Approximately **30 minutes per average session**.
- ✓ Weekday traffic 22% higher than weekends.
- Strong demand for hypercasual and puzzle experiences.

Its [popular games selection](https://www.crazygames.com/) includes Shell Shockers, Agar.io, Uno Online, Geometry Dash, Moto X3M and Smash Karts.

Its [developer documentation](https://developer.crazygames.com/sdk) explicitly identifies average playtime, retention, conversion to gameplay and click-through rate as launch evaluation metrics.

That makes the game's cover, first interaction and second round commercially important pieces of the same experience.

## Poki

Poki's [29 September 2026 analysis of US car games](https://poki.com/blog/game-intelligence-car-games) is probably the most useful browser-specific source I found.

Across 154 titles:

- Car games represented 10% of US plays.
- Driving platformers represented 7% of car titles but generated 30% of car plays.
- **Drive Mad accounted for 23.2% of category plays.**
- Smash Karts averaged 573 seconds per play, approximately 9.6 minutes.

The implied category average was approximately 5.5 minutes.

Drive Mad's developer attributes its popularity to immediately understandable controls, physical unpredictability, entertaining failure and quick restarts.

That is unusually relevant evidence for a solo Canvas developer. Elaborate progression is unnecessary when interacting with the game remains entertaining.

Poki's [current player-fit testing procedure](https://developers.poki.com/guide/how-testing-works) initially puts a game in front of approximately 500 players and evaluates playtime. Its [results guidance](https://developers.poki.com/guide/reading-results) specifically considers early abandonment and onboarding.

## itch.io and standalone sites

The [itch.io HTML5 popularity listing](https://itch.io/games/html5), checked 20 December, included Blokia Designer, Legendum and Skittering Pines. These represent simulation, incremental RPG and character-driven horror.

Itch is particularly useful for testing unusual concepts and identities. Its catalogue exceeds 900,000 HTML5 entries, including prototypes and jam submissions. Discovery requires a memorable premise and an appealing presentation. [Creator guidelines](https://itch.io/docs/creators/quality-guidelines).

For standalone multiplayer, [Semrush's 11 December 2026 report](https://www.semrush.com/website/skribbl.io/overview/) estimates 10.88 million November visits to Skribbl.io, averaging 10 minutes 52 seconds.

These figures use different session definitions. I could not verify comparable platform-wide average playtimes for itch.io or Poki.

**Practical conclusion:** browser players will stay surprisingly long when rounds are effortless to repeat. Design the first interaction for ten seconds and the available depth for twenty minutes.

---

# 5. Southeast Asia and Singapore

[Sensor Tower's Southeast Asian gaming report, Q1 2025](https://sensortower.com/blog/southeast-asia-mobile-gaming-2025) highlights the continuing strength of Mobile Legends, accessible mobile experiences and region-specific adaptation.

Singapore's Android usage rankings provide a more local picture.

| Singapore Android usage rank | Game |
|---|---|
| 1 | Mobile Legends: Bang Bang |
| 2 | Higgs Games Island |
| 3 | Roblox |
| 4 | Candy Crush Saga |

≈ [Similarweb, 6 August 2026 snapshot](https://www.similarweb.com/top-apps/google/singapore/games/top-free/). The page is dynamically updated, so rankings may subsequently change.

Its [7 August revenue ranking](https://www.similarweb.com/top-apps/google/singapore/games/top-grossing/) placed Kingshot first, followed by Rise of Castles, Roblox and Whiteout Survival.

For regional PC gaming, [Back2Gaming's Philippine PC café ranking, January 2026](https://www.back2gaming.com/games/most-played-games-in-pc-cafes-in-the-philippines/) placed VALORANT first, Dota 2 fourth and League of Legends ninth. [Niko Partners' Q1 2025 regional analysis](https://nikopartners.com/niko-partners-esports-charts-top-esports-titles-genres-q1-2025/) separately documents the importance of mobile MOBAs in Southeast Asian esports.

I could not verify an equivalent representative 2026 Singapore-only PC playtime ranking.

The useful regional signal is the coexistence of competitive social play, persistent progression and very accessible casual games.

I would support inexpensive Android phones, portrait orientation, limited text and easy sharing through messaging apps. A universal premise with optional local humour should travel well.

The arcade already establishes its Singapore identity through numerous existing games (`README.md:9–21`). Another local setting is optional.

---

# 6. What actually makes clips spread?

Two documented 2026 examples provide useful detail.

### A visual joke that viewers understand immediately

On 24 June 2026, a YouTube Short showed a MECCHA CHAMELEON player disguising themselves as a bee moving around a flower. It reportedly exceeded **29 million views in five days**. [Documented examples and original references](https://knowyourmeme.com/memes/subcultures/meccha-chameleon).

The viewer understands the deception, anticipates discovery and wants to see whether it works.

### A tiny social interaction that becomes a reusable joke

A GTA Online escape clip involving a driver's route into a tunnel and a passenger's unexpected reference to the Moose Man spread widely on TikTok in January 2026. People recreated it using drawings, cardboard models and other games. [February 2026 documentation](https://trending.knowyourmeme.com/editorials/guides/who-is-the-moose-man-the-memes-based-on-a-viral-gta-5-online-clip-explained).

Its appeal came from the relationship between the participants, comic timing and an easily repeatable setup.

For our arcade, I would design opportunities for these specific moments:

| Moment | Example |
|---|---|
| Apparent certain defeat | One remaining projectile saves the entire run |
| Unexpected escalation | A small impact produces an enormous cascade |
| Visible betrayal | A friend pulls the wrong cable |
| Impossibly close escape | A sleeping creature's eye opens, then slowly closes |
| Deliberate absurdity | A player constructs a completely unnecessary contraption that works |

My proposed clip structure is two seconds of understandable danger, several seconds of rising tension and a decisive payoff.

This is a creative hypothesis. The available examples provide evidence of successful clips, not a controlled study of recommendation algorithms.

---

# 7. Candidate games and their closest competitors

## A. Cosmic Laundry

**Competition — moderately high and increasing**

Closest competitors:

- [BALL x PIT, including its mobile edition](https://apps.apple.com/us/app/ball-x-pit/id6738703497).
- [PunBall](https://apps.apple.com/us/app/punball/id1585781366), combining projectile aiming, enemies and roguelite abilities.
- [Pop! Pow! Witch Pong!](https://www.crazygames.com/game/witch-pong), released May 2025, already combining magical projectiles, monster bricks and upgrades in a browser.
- [Idle Breakout](https://www.crazygames.com/game/idle-breakout), offering escalating automated destruction.

The original proposal at `docs/status/2026-game-trends-research.md:110–122` overlaps considerably with these.

**Distinctive twist:** make the washing machine itself the weapon.

Fire miniature planets into a circular drum. Drag sideways to rotate the drum, redirect moving projectiles, and briefly reverse its spin to throw everything in the opposite direction.

Upgrades change physical behaviour. Moons orbit planets, black holes pull projectiles together, and electric arcs connect nearby bodies.

Players should be able to intentionally set up a spectacular collision.

## B. Don't Wake It

**Competition — high in social physics, relatively open in phone-first cooperative transport**

Closest competitors include PEAK, R.E.P.O., Chained Together, the mobile [Tied Up!](https://apps.apple.com/ph/app/tied-up-co-op-rope-climb/id6832083146), and Poki's cooperative [Double Panda](https://poki.com/en/g/double-panda).

**Distinctive twist:** the sleeping creature is an expressive participant. It snores, rolls over, sneezes and grabs nearby objects. Players must respond together without disturbing it.

The creature's face communicates danger even to spectators.

This has the strongest natural comedy potential. It also has the largest risk of players opening the link alone and leaving.

Hawker Rush already implements host-controlled action replay and room messaging (`games/hawker-rush/public/coop.mjs:1–15`). Continuous physics would require additional work to tolerate network delay and maintain consistent behaviour.

## C. Pocket Disaster

**Competition — moderate**

Close alternatives include [Boom Land](https://apps.apple.com/us/app/boom-land/id550416735), its [browser edition](https://www.crazygames.com/game/boom-land-lite), [Rubble Trouble](https://poki.com/en/g/rubble-trouble) and [TNT Sandbox](https://poki.com/en/g/tnt-sandbox).

**Distinctive twist:** everyone receives the same miniature city and exactly three interventions. Players can share a replay showing how their three decisions unfolded.

Allow unlimited experimentation afterwards, with a distinct first-attempt score.

Existing daily generation provides a useful reference (`games/will-it-fit/public/engine.mjs:547–564`).

This is the best candidate for asynchronous competition. Its weakness is that once somebody finds a satisfying solution, tomorrow's board must provide the next reason to return.

## D. New idea — Last Bolt

**Competition — high for screw puzzles, lower for physical rescue puzzles**

Inspired by Screwdom's exceptional estimated retention, [Unscrew Jam 3D](https://www.crazygames.com/game/unscrew-jam-3d) and Screw Jam.

Remove bolts from unstable structures while keeping a terrified little creature safe. Every removed bolt changes how the structure moves. A falling beam might become a bridge or crush the rescue route.

The objective gives spatial reasoning an emotional consequence. This would be relatively approachable to casual players, although producing enough good levels could become expensive.

## E. New idea — Tiny Convoy

**Competition — moderate to high**

Inspired by Drive Mad, Moto X3M and cooperative vehicle games.

Drive an absurd modular vehicle across a short obstacle course. After each section, attach a new component such as a spring wheel, balloon, magnet or oversized engine. The vehicle becomes increasingly difficult and entertaining to control.

A daily track allows players to race friends' recorded attempts.

This combines Poki's strongest demonstrated physics category with the experimentation of roguelike builds. The engineering challenge is achieving satisfying vehicle handling across a large combination of parts.

---

# 8. Final recommendation

## Build Cosmic Laundry — with a controllable rotating drum

My ranking for this particular repository is below. These are design judgments, not measured probabilities.

| Candidate | Immediate fun | Replay potential | Sharing | Solo-dev feasibility |
|---|---|---|---|---|
| **Cosmic Laundry** | Excellent | Excellent | High | High |
| Pocket Disaster | High | High | Excellent | High |
| Tiny Convoy | Excellent | High | High | Medium |
| Don't Wake It | Excellent with friends | High | Excellent | Medium-low |
| Last Bolt | High | High | Medium | Medium |

The reasoning is straightforward.

1. **Browser evidence supports simple physical interaction.** Drive Mad demonstrates exceptional demand for readable controls, entertaining failures and immediate retries.
2. **Long-lived roguelikes reward experimentation.** Players can return to test strategies they have already imagined.
3. **Generic automatic combat is saturated.** Controlling the drum introduces a recognisable skill that remains relevant throughout a run.
4. **Mobile sessions accommodate a short complete experience.** Two minutes leave room for another attempt during an ordinary phone break.
5. **It works with one player.** Friends can participate through shared seeds and challenges without requiring simultaneous availability.
6. **The repository already has relevant building blocks.** Snap Ruler demonstrates pointer capture, release and cancellation (`games/snap-ruler/public/app.mjs:154–168`). Daily challenges and local records are established patterns.

Most importantly, this concept can be disproved cheaply.

## The two-minute fun test

Build one portrait Canvas arena with one circular washing drum, three enemy types, six upgrades and one boss.

| Time | What should happen |
|---|---|
| 0–10 seconds | Launch a planet and immediately understand its bounce |
| 10–30 seconds | Discover that rotating the drum changes trajectories |
| 30–60 seconds | Choose an upgrade and deliberately exploit it |
| 60–90 seconds | Combine abilities and recover from danger |
| 90–120 seconds | Face a spectacular final confrontation |

Give the prototype to ten people without explaining the controls.

### Proposed pass criteria

- Eight understand the basic interaction within ten seconds.
- Seven successfully redirect a projectile deliberately.
- Six voluntarily begin another run.
- Four attempt a different strategy on their second run.
- Three can describe a specific combination or technique they want to try.
- At least two independently want to show somebody what happened.

These are my proposed prototype thresholds. Ten people provide directional feedback, not statistical validation.

**The most important experiment is to temporarily disable drum control.** Compare the automatic version with the controllable version while keeping enemies and upgrades identical. If players barely notice the difference, the central mechanic has failed.

After that, give the successful version to a larger group and measure voluntary next-day returns through consented playtesting. A two-minute experiment establishes immediate fun. It cannot establish retention.

Leave out accounts, permanent upgrades, currencies, cosmetics, multiplayer infrastructure and elaborate menus until the core interaction passes.

The ideal reaction after a loss is:

> “Wait, I know how I could have made that work.”

That is the strongest reason to build this particular game.

---

**Review scope:** Read-only repository inspection and external research. No files changed, tests run or browser gameplay verification performed. Public charts and estimated market data have the limitations described above.