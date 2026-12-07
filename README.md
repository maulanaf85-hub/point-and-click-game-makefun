[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/maulanaf85-hub/point-and-click-game-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/maulanaf85-hub/point-and-click-game-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Light of Emberwick

A point-and-click puzzle game for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): **5 puzzles, 8 hotspots, 1 lighthouse to relight.**

You are Wren, apprentice keeper of the Emberwick lighthouse. On a storm night the great lamp has gone dark and a ship is bearing down on the rocks. Talk to Old Bram, find the oil, the flint and a clean lens — and relight the lamp before the ship reaches the shore.

## How to play

- **Click a hotspot** — Wren walks there and acts. Click again to skip the walk.
- **Click an item in your satchel**, then click where to use it ("Use Brass Key on Sea Chest").
- **Tab / Shift-Tab** cycles hotspots, **Enter** uses the focused one.
- **1–4** select a satchel item, **M** mutes the sound, **H** shows help, **Esc** pauses.
- Wrong combinations get a witty answer, never silence. The dialogue typewriter is fast and click-to-complete.

## The puzzles

1. Talk to Old Bram — he tells you the lamp needs oil, flint and a clean lens.
2. Take the Brass Key from its hook, unlock the sea chest, take the Flint.
3. Take the Oil Can from the workbench.
4. Use Oil on the Lamp, then Flint on the Lamp — the lamp lights, but the beam is weak.
5. Take the Rag, use it on the Lens — the beam blazes, the ship turns away. You win.

Old Bram remembers what you did — his lines change after the key, the chest, the lamp and the win. The gull on the windowsill keeps score too. A ship creeps toward the rocks as the minutes pass; it never sinks you, but Bram's lines grow more urgent.

## Screenshots

Four renders of the game itself, taken in desktop Chrome at 1280×800:

1. `1-cover.jpg` — the lamp just lit, sparks in the air, Bram's line on screen.
2. `2-play.jpg` — Wren walking to the locked sea chest, key selected.
3. `3-puzzle.jpg` — the chest open, the flint just taken.
4. `4-end.jpg` — the beam sweeping the sea as the ship turns away.

## Play it

Static files, no network, no build step. Serve `game/` and open it:

```sh
node serve.ts
# open http://localhost:8080
```

Played with keyboard and mouse in desktop Chrome. All art is painted procedurally on canvas; all sound is synthesized with WebAudio — zero external assets.

## File map

```
main.ts                 hand-in program: copies game/ + screenshots/ to /output, writes dossier.json
serve.ts                tiny static server for local play-testing
vendor/makefun-game.ts  the kit's dossier library, unchanged
game/
  index.html            the page: one canvas, one module script
  src/config.js         sizes, palette, hotspot geometry, tuning
  src/audio.js          WebAudio synth: steps, chimes, creak, spark, rain
  src/dialogue.js       every line, and how Bram and the gull remember
  src/world.js          state, flags, puzzle rules, win check
  src/input.js          mouse hover/click, keyboard, Tab cycling
  src/render.js         the painted room, characters, inventory, screens
  src/walk.js           Wren's walk cycle and arrival
  src/shots.js          deterministic staged scenes for screenshots
  src/main.js           boot, fixed-step loop, ?shot= staging
screenshots/           4 renders of the game itself (cover = the lamp just lit)
```

## License

MIT — see [LICENSE](LICENSE).
