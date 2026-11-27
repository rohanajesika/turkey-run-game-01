# Gobble Run — The Great Thanksgiving Escape

[![make.fun competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![my rank](https://make.fun/badge/turkey-run-game-01/rohanajesika/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![my reward](https://make.fun/badge/turkey-run-game-01/rohanajesika/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

An original 2D canvas turkey escape game, entered in the
[make.fun "Make the best turkey escape game" bounty](https://make.fun/c/turkey-run-game-01).

Dinner is at six. You are the dinner. Play a very motivated turkey fleeing
Farmer Bramble across three zones — the Farmyard, the Barnyard and the
Kitchen Yard — dodging oven flame jets and swinging carving knives, hiding
behind hay bales to break the farmer's gaze, and dashing for the Freedom
Gate before he catches you.

## Play

Serve `game/` with any static file server and open `game/index.html` in a
desktop browser. No build step, no network requests: every sound is
synthesized with WebAudio and every sprite is drawn with canvas shapes.

- **← / →** or **A / D** — run
- **↑ / W / Space** — jump
- **↓ / S** — duck; duck behind a hay bale to hide
- **Shift / J** — peck-dash
- **Enter / click** — start and restart

Three lives. Corn is worth 50, pumpkins 150, and reaching the gate pays a
bonus for every life you kept.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit's dossier builder.
- `game/index.html` — the page.
- `game/js/` — the game, one job per file: `main.js` (states, camera,
  scoring), `world.js` (the three zones and their layout), `turkey.js`
  (the player), `farmer.js` (the farmer's chase/search/lunge brain),
  `hazards.js` (oven, knife and pickup collisions), `render.js` (all the
  drawing), `ui.js` (title, HUD, end screens), `input.js`, `audio.js`.
- `screenshots/` — renders of the game itself: title, a farmyard chase, the
  kitchen yard, and the escape.
- `vendor/makefun-game.ts` — the competition kit's dossier library, kept
  unchanged.

## License

MIT — see `LICENSE`.
