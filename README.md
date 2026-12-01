# makefun-best-survival-game-20261130-2200

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/marketzredcuy/makefun-best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/marketzredcuy/makefun-best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**GULLROCK — Keep the Light Alive.** Wren, keeper of the Gullrock lighthouse, washes ashore on her own island with nothing but a hatchet. Six contracts stand between her and the rescue boat: gather driftwood, gather stone, build a campfire, gather food, build a shelter, then light the signal pyre on the lighthouse rock and live till dawn — while the Greyfang wolf pack hunts at night.

The game runs on the **EMBERCYCLE engine**: one clock drives the day/night cycle, and the cycle drives everything else. Hunger drains faster at night, warmth drains at night unless Wren stands by a fire, wolves only hunt after dark and fear firelight, and the rescue boat only comes at dawn after the pyre is lit. Health, hunger and warmth are always on screen, along with the contract list, a six-slot pack, and the day dial.

No libraries, no network, no build step: plain static files with synthesized WebAudio sound.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## How to play

WASD / arrows to move. Click to chop pines and driftwood, break boulders, pick berries, fish at the shore — and to swing the hatchet at wolves. Press B to open the build menu at the camp clearing (campfire, shelter, signal pyre), 1 / 2 / 3 to eat berries, fish or wolf meat. M toggles sound, P pauses, R restarts after the end.

## The Keeper's Contract

1. Gather 6 driftwood — chop pines in the north-west forest and logs on the beach.
2. Gather 4 stone — break the grey boulders.
3. Build a campfire — 6 wood, 4 stone. Warmth, light, and wolves keep their distance.
4. Gather 6 food — berries from the south-east bushes, fish at the south shore.
5. Build a shelter — 8 wood. Warmth drains half as fast inside at night.
6. Light the signal pyre — 10 wood, 4 stone, on the lighthouse rock — then survive the night till dawn. The boat comes at first light.

## Layout

- `game/index.html` — page and canvas
- `game/src/config.js` — tuning, costs, missions, palette
- `game/src/random.js` — seeded island layout
- `game/src/world.js` — world state and the EMBERCYCLE engine (cycle, vitals, gathering, building, wolves, missions)
- `game/src/render.js` — all canvas drawing: island, lighthouse, fires, wolves, HUD
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized sound effects
- `game/src/shots.js` — staged screenshot scenes (real game states)
- `game/src/main.js` — boot and fixed-step game loop
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — 4 real renders of the game's own code: day gathering, dusk campfire, night wolves, dawn rescue

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
