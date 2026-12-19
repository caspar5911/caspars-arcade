# One Trip Only! Round 2

Loading shows the result of placing the current item in either hand, including the weight difference and fragile stack risk. Offers advance on each accepted tap. SKIP leaves the item behind and GO lets players leave the boot early. During the walk, directional warnings and the balance meter signal how to brace. Arrow keys steer or load, S skips, G starts walking and D dashes. Backgrounding or losing focus clears input and requires a tap or keyboard activation on Resume.

Above 15 kg, each additional kg adds 0.12 to the wobble amplitude on top of the 0.038 per kg baseline. The gust applies 1.2 lateral pressure for 45 progress ticks. At 50% tilt the player walks at half speed and can use up the 2.4 s clock allowance. Near-centre landings protect fragile stacks. After a loss, grip recovers for 36 ticks (0.6 s). The scoring multiplier adds 0.1 per weighted item, with intact deliveries counting for 75% of that weight and departures counting for 25%.

## Bot results

Each profile ran seeds 1–256. Full loads use the same lighter-hand rule in both steering profiles. The novice proxy samples the tilt every nine ticks and varies lift timing by seed and trip. Its capped profile skips later offers after 8, 9 and 10 placements respectively. The bots use the full loading clock.

| Profile | First door | Three doors | Median score | Median loss events on completion |
| --- | ---: | ---: | ---: | ---: |
| Full, DASH only | 202/256 | 1/256 (0.4%) | 135 | 12 |
| Full, corrective | 256/256 | 256/256 | 691 | 3 |
| Six items, corrective | 256/256 | 256/256 | 354 | 1 |
| Capped novice | 225/256 (87.9%) | 116/256 (45.3%) | 360.5 | 3 |
| Full novice | 225/256 | 80/256 (31.3%) | 384 | 4 |

The novice proxy meets the 80–90% first-door and 40–60% finish targets. Corrective steering raises the full-load median 412% against the 25% target. The unsteered full-load completion rate meets the below-40% target. Of 116 capped novice finishes, 106 had one to four loss events. Median duration was 69.2 s.

## Interaction choices and verification

Loading choices show text for crush risk and use 44 px or larger targets. Every sound has a text cue. Pickups stretch the bag briefly. Losses use a short shake and item-specific particles, and delivery gets a relieved pose. Steering and timers stay live through feedback. The persistent Reduce FX setting defaults to the system preference and uses stationary impact marks and text.

`bash .team/check` passed all 27 test files. `node --test --test-isolation=none tests/one-trip-only*.test.mjs` passed 11 tests in 0.76 s. A Node DOM-stub smoke check passed rapid alternating loads, cancellation and lost capture, blur and visibility pause, explicit resume and settings persistence. Chromium remains for lead QA at 360×640 and larger, including touch hit areas, text fit, audio and motion cues. Human testing should check whether half deliberately skip or leave early by attempt three, whether losses are memorable, and whether the bot completion rates reflect new players.
