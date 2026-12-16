# The Midnight Clockmaker — Spot the Difference

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/akuntestinger/midnight-clockmaker-spot-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/akuntestinger/midnight-clockmaker-spot-difference/reward.svg)

A spot-the-difference game set in a clockmaker's world after midnight, built
for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).
Every pixel is drawn procedurally on canvas — no image assets, no network
requests, no build step. Open `game/index.html` in desktop Chrome and play.

## The three levels

1. **The Workshop** — 7 differences, 3:00. Amber lamplight, teal planks, a
   sleeping cat, a grandfather clock, and a great wall clock that cannot
   decide what time it is.
2. **The Gear Tower** — 10 differences, 4:00. Copper gears layered over a
   stained-glass arch, counterweight chains, a rosette window, and an owl
   that may or may not have moved in.
3. **Midnight Station** — 12 differences, 5:00. Rain on the platform, a
   steaming train with lit windows, a passenger under an umbrella, and a
   puddle that remembers the lamplight — or doesn't.

## How to play

- The left panel is the **ORIGINAL**, the right panel is **CHANGED**. Click a
  difference on **either** panel to ring it in gold on both.
- The big counter in the HUD always shows how many differences are **TO GO**;
  the timer bar drains and turns red under 30 seconds.
- A wrong click costs **5 seconds** and breaks your streak. Consecutive
  finds build a streak bonus (+25 per link).
- **HINT** (3 per level) makes one quarter of the scene glow — it narrows
  the search without pointing at the exact spot. Using a hint also resets
  your current streak.
- Finish with time to spare for a time bonus and up to three stars; best
  stars per level are remembered between visits.
- Keyboard: arrow keys move the reticle, `[` / `]` switch panel, **Enter**
  marks, **H** hints, **1/2/3** jump between levels, **R** restarts.
- Sound is synthesized live with WebAudio: soft ticks, rising chimes as
  your streak grows, a low thud for misses, and a small fanfare at the end.

## Screenshots

The four screenshots in `screenshots/` are real frames of the game, posed
deterministically through the built-in staging hooks
(`game/index.html?shot=cover|hint|pressure|complete`).

## Project layout

- `game/index.html` + `game/styles.css` — page shell and HUD.
- `game/js/differences.js` — level definitions and every difference's
  position, radius and label.
- `game/js/draw/primitives.js` — shared procedural drawing: clock faces with
  Roman numerals, toothed gears, lamps, the cat, the owl, the pigeon…
- `game/js/scenes/workshop.js`, `tower.js`, `station.js` — one scene painter
  per level; both panels come from the same function, with the changed
  panel applying exactly the listed differences and nothing else (seeded
  decoration is identical on both sides).
- `game/js/state.js` — game state, marking, particles, gold rings, hint
  quadrant, miss flash.
- `game/js/hud.js`, `input.js`, `audio.js`, `main.js` — HUD/overlay,
  mouse+keyboard, synthesized sound, bootstrap and screenshot staging.
- `main.ts` — Node 22 entry point: copies `game/` and `screenshots/` into
  `MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.json` via
  `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
