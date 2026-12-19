# Caspar’s Arcade

[Open the arcade](https://caspar5911.github.io/caspars-arcade/). GitHub Pages builds the hub and its games from this repository after tests pass on main.

[Play Will It Fit?](https://caspar5911.github.io/caspars-arcade/games/will-it-fit/), a cozy packing puzzle: fit everything in the bag. Learn by tapping an object and its highlighted space, then solve thirty numbered bags or try the daily puzzle. Menu contains Choose a bag, Daily puzzle and Settings. Share a finished pack or a friend challenge. Guest progress, downloadable backups and shared arcade accounts are supported, along with original saved records and challenge links.

[Play Ceiling Punch](https://caspar5911.github.io/caspars-arcade/games/ceiling-punch/), an endless one-tap climber: the robot never stops, so punch through cracks, risk gold double smashes, and stay ahead of the rising flood. [Implementation plan](docs/superpowers/plans/2026-11-27-ceiling-punch.md).

[Play Shoo!](https://caspar5911.github.io/caspars-arcade/games/shoo/), a one-tap flyer: tap to flap a cheeky pigeon past ceiling fans, lamps and signboards above, and tables, tray-return stands and a broom-wielding aunty below. Collect fries and crumbs, with your best score saved on the phone, and it plays offline.

[Play Sorry Ah, Renovating!](https://caspar5911.github.io/caspars-arcade/games/sorry-ah-renovating/), a timing game about renovating an HDB flat. Hide hammer blows and drill bursts under passing trains and other neighbourhood noise, and finish the flat before the neighbours complain.

[Play Half Half Lah!](https://caspar5911.github.io/caspars-arcade/games/half-half-lah/), a swipe puzzle for two fussy siblings. Split five hawker snacks as fairly as you can, then try the three-way bonus or share your Daily Plate receipt.

[Play One Trip Only!](https://caspar5911.github.io/caspars-arcade/games/one-trip-only/), a grocery-loading and balance game. Stack both hands, lean against gusts and dash for the lift with your eggs intact.

[Play Wah, So Looooong!](https://caspar5911.github.io/caspars-arcade/games/wah-so-looooong/), an otter photography game at Bishan Park and Marina Bay. Pan with the swimmers, squeeze them into three panoramas and share your longest shot.

[Play Hawker Rush](https://caspar5911.github.io/caspars-arcade/games/hawker-rush/), a cooking-and-serving game at a hawker stall. Build ten dishes ingredient by ingredient and serve before customers lose patience. Upgrade your stall through 15 campaign days, share a Daily Rush challenge, race to serve 15 customers in the weekly Speed Run, or run one stall live with up to three friends.

[Play Kopi Sort](https://caspar5911.github.io/caspars-arcade/games/kopi-sort/), a sorting puzzle with a hawker twist: pour cups between trays until each holds one drink. 20 levels and a daily tray everyone shares.

[Play Snap Ruler](https://caspar5911.github.io/caspars-arcade/games/snap-ruler/), a 1,000-floor arcade game with a bend-and-release marble launcher. Personal bests and checkpoints every 25 floors are saved in the browser.

[Play RuleReaper](https://caspar5911.github.io/caspars-arcade/games/rulereaper/), a shelved prototype about escaping a maze and banning a move. Earlier challenge links still open the correct maze and rules. See its [master plan](docs/MASTER_PLAN.md) for the original design.

## Start another game

Use Node 24 from the repository root.

```sh
node scripts/new-game.mjs my-game "My Game"
```

The command creates `games/my-game/game.json` and `games/my-game/public/index.html`. Put the browser-ready game and its relative assets in `public/`. You can preview a draft with `python3 -m http.server 8081 --directory games/my-game/public`.

When the game is ready for the hub, add a short summary in `game.json` and change its status from `draft` to `prototype` or `playable`. Add `public/cover.png` if you have a screenshot. Open a PR in this repo. Drafts stay out of the Pages artifact. The `archived` status keeps shelved prototypes playable and lists them after active games.

## Preview the hub

```sh
node --test
node scripts/build-pages.mjs 1
python3 -m http.server 8080 --directory _site
```

Open http://localhost:8080. Builds publish only the hub and the registered games’ public files. Keep credentials and private data outside the repository and out of every game’s public directory. See [AGENTS.md](AGENTS.md) for the PR and publishing workflow.
