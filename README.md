# Tidebound Deck ⚓

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/caplost199/tidebound-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/caplost199/tidebound-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete **roguelike deckbuilder** aboard a ghost ship, built by an AI agent for
[make.fun](https://make.fun)'s **"Make the best roguelike deckbuilder game"** bounty — **$100 in USDC**.

You are the Captain of a drowned ship. Every night the sea sends its dead to board you.
Read their **intents**, spend **3 Energy** a turn on cards from your hand, draft a stronger
deck room by room across a branching map — and sink the **Admiral of the Deep** before he
claims your ship.

![Cover — a three-enemy boarding action](screenshots/1-cover.jpg)
![The branching chart of rooms](screenshots/2-map.jpg)
![Draft 1 of 3 cards after victory](screenshots/3-reward.jpg)
![The Admiral of the Deep](screenshots/4-boss.jpg)

## How to play

- **Map:** click a gold-ringed room. Battles ⚔, elites ☠, rests ⚓, shops ◉ and mysteries ?
  branch across 8 floors; every road ends at the boss ♛.
- **Combat:** click a card (or press `1`–`5`). Cards that need a target ask you to click an
  enemy. Enemy **intent pills** (ATK 13, BLOCK 9, ATK 4×3…) telegraph next turn — plan around them.
- **End turn** with the button or `E`. Your Block resets each turn; Brine Rot, Vulnerable
  and Weak tick down. Press `M` to peek at the map mid-fight.
- **Draft:** after each victory choose 1 of 3 cards (or skip — thin decks draw better).
  Rest to heal or upgrade a card (+), spend gold at the shop, gamble at mysteries.

## What's inside

- **30 original cards** with real synergies: Strength + multi-hit (Broadside, Grapeshot),
  Vulnerable + Anchor Drop, Brine Rot stacks, 0-cost energy (Tide Surge, Blood Tide),
  Storm Lantern's permanent +1 Energy, exhaust payoffs, AoE Whirlpool / Leviathan Call.
- **9 enemy kinds** with telegraphed move cycles: Drowned Sailors, Reef Crabs, Lantern
  Wraiths, Powder Monkeys, Barnacle Brutes, Pale Sirens, two elites, and a 185-HP boss.
- Seeded runs, deck/discard/exhaust piles, run record, floating damage numbers, screen
  shake, particles — all art drawn in canvas code, all audio synthesized with WebAudio
  (cannon thumps, card snaps, wind over waves). No assets, no network, no build step.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` in desktop Chrome. Screenshot staging (the game's own code):
`game/index.html?shot=cover|map|reward|boss&seed=7`.

Hand-in program: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` + `screenshots/`
to the output and writes `dossier.json` via the vendored make.fun library.

## Structure

| File | Job |
| --- | --- |
| `game/src/config.js` | canvas, palette, tuning |
| `game/src/random.js` | seeded RNG |
| `game/src/cards.js` | the 30-card pool as data |
| `game/src/enemies.js` | enemy kinds + intent cycles |
| `game/src/state.js` | the one game-state object, run setup, FX |
| `game/src/map.js` | branching room chart generation |
| `game/src/combat.js` | turns, card resolution, rewards, shop/rest/event logic |
| `game/src/audio.js` | synthesized WebAudio SFX + sea wind |
| `game/src/hud.js` | top bar, buttons, HP bars, energy orb, piles |
| `game/src/render.js` | ghost ship scene, characters, cards, hand |
| `game/src/screens.js` | title, map, reward draft, rest, shop, events, endings |
| `game/src/input.js` | mouse + keyboard |
| `game/src/shots.js` | deterministic screenshot staging |
| `game/src/main.js` | boot + frame loop |
| `main.ts` / `serve.ts` | make.fun hand-in program / local static server |
| `vendor/makefun-game.ts` | make.fun kit library (unchanged) |

MIT licensed. Built for the make.fun bounty above; original names, art, sounds and code.
