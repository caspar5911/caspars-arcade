# Shoo! engine 6 release (20 Dec 2026, build 427)

Leaderboards start fresh (engine 5 runs are refused). Database backup: ~/backups/shoo-engine6-20261220-0507.

- One-hit kopi-cup shield (from ~15 s, then every 30–38 s; "SAVED!" + 1 s invulnerability).
- Fairer slippers: 0.6 s wind-up with a red "!", 1.1 s flight aimed at the pigeon's current height, hit only at the marked crossing, 2/3/4 slippers per chase, 0.8 s head start.
- Safe opening crumb trail (65-tick rhythm): tap rhythms 63–67 ticks clear gate one on 2,000/2,000 seeds.
- Honest WANTED ×N (only when another dish is reachable in time), DROP shows whole presents and works from the keyboard, How to play lists computer controls. Hub status: Playable.

Verified: RuleReaper node --test 233 pass; HawkerHaggle pytest 473 pass; live assets/427/engine.mjs is byte-identical to server/hh/shoo_rules/engine.mjs (minus its header); the public ticket reports engine 6; Playwright phone emulation shows no errors. Not yet done: a real-phone playtest with sound, iPhone Safari / Android Chrome, offline reopen and cached-release upgrade on a device.
