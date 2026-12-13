# tideledger-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/E29A/tideledger-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/E29A/tideledger-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Tideledger: 36 Species, 5 Waters, 12 Baits, 9 Rods, 7-Day Market** — a complete
harbour fishing game in the browser. You are Wren Halloway, fishing seven days
under harbour-master Old Bram Cask toward the festival weigh-in.

Bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

## How it plays

1. Pick one of **5 waters** (Harbour Pier, Salt Estuary, Coral Reef, Deep Drop,
   Night Dock) with keys 1-5 or the selector strip. Weather and tide shift
   bite speed and rarity every day.
2. **Hold mouse / SPACE** to charge the cast along its dotted power arc,
   release to throw. Farther casts meet bigger fish.
3. Watch the bobber: nibbles tease, and on **BITE!** you click / SPACE inside
   the window to hook.
4. **Fight** the fish underwater: hold to reel, release when the tension gauge
   screams or the fish surges, or the line snaps.
5. Every catch is counted on a catch card and in the **36-species logbook**
   (rarity, weight, shiny variants).
6. At the **dusk market**, sell the creel, deliver daily orders, buy from the
   **12-bait wall** and **9-rod rack**, upgrade reel / line / ice box, read the
   price board and day ledger, then start the next day. Day 7 is the festival
   weigh-in: your heaviest fish is your glory.

Keyboard and mouse both play the whole game. WebAudio bleeps, localStorage
save, dawn / noon / dusk / night palettes, season quests, daily orders.
Original code, names and art; no libraries, no network requests — static
files under `game/` only.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand-in (writes `out/` with `game/`, `screenshots/` and `dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell and canvas
- `game/src/data.js` — 5 waters, 36 species, 12 baits, 9 rods, quests
- `game/src/state.js` — season state, seeded rolls, orders, day cycle, save
- `game/src/render.js` — harbour scene, fish shapes, HUD, fight view
- `game/src/panels.js` — catch card, logbook grid, dusk market, festival
- `game/src/audio.js` — WebAudio bleeps
- `game/src/main.js` — loop, cast/hook/fight logic, input, market actions
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit dossier library
- `screenshots/` — four real renders of the game (cast, fight, catch, market)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
