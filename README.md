# Turkey Run — The Great Thanksgiving Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/miologalo/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/miologalo/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete, original, offline browser game: a turkey escaping becoming
Thanksgiving dinner, chased by the farmer, dodging ovens and carving knives
across the farmyard, the cornfield and the kitchen.

## How to play

- **Move:** Arrow keys / WASD
- **Dash:** Space (a burst of speed that pushes the farmer back)
- **Pause:** P · **Mute:** M · **Start / restart:** Enter or click the button

Run **1,500 m** to escape. The farmer creeps closer every second — hitting
an oven, a knife, a fence or a hay bale costs a life and lets him lunge.
Eat corn to score and push him back, grab a golden feather for a shield,
and find the rare gravy boat to win a life back. Three lives, one turkey,
zero mercy from the carving knife.

## What is in the game

- Title screen, live HUD (score, distance, lives, stage, dash meter and a
  farmer-proximity bar), pause screen, and caught / escaped end screens
  with restart.
- Three stages that grow harder: the farmyard, the cornfield, the kitchen.
- A farmer who chases, gains on every hit, and shouts when he is close.
- Hazards: hay bales, fences, pumpkins, pots, ovens and spinning carving
  knives. Pickups: corn, golden feathers, gravy boats.
- Synthesized sound (WebAudio): gobbles, flaps, clucks, thuds, a caught
  sting and an escape fanfare. No audio files, no network requests.
- Fully offline: every script, image and sound is a file under `game/`.

## Play it locally

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/` — the playable game (`index.html` + `src/`, one file per job)
- `screenshots/` — renders of the game itself (title, farmyard run,
  kitchen run, caught end screen)
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from
  the kit

Built for the [turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01)
on make.fun.
