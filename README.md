# Midnight Clockmaker Atlas — 36 Scenes, 432 Differences, 6 Modes

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/akuntestinger/midnight-clockmaker-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/akuntestinger/midnight-clockmaker-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Entered in make.fun's [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) bounty.

A spot-the-difference game about a clockmaker whose workshop keeps changing
when nobody is looking. **36 scenes**, **432 differences** (exactly **12 per
scene**), and **6 modes** — all drawn procedurally on Canvas 2D, no images,
no network requests, no build step.

## The atlas: 36 scenes, 432 differences

Six clockmaker locations, each with its own silhouette and furniture, crossed
with six hours of the day, each with its own palette and light:

| Locations | Hours |
|---|---|
| Clockmaker Workshop | Dawn |
| Station Clock Tower | Noon |
| The Gear Hall | Dusk |
| Observatory Dome | Midnight |
| Harbor Lighthouse Clock | Storm |
| Market Square | Festival |

6 locations × 6 hours = **36 scenes**. Every scene hides exactly **12
differences** — 36 × 12 = **432 differences** in total. Differences are fair
and visible when you compare the panels: a gear changes colour or grows
different teeth, a clock tells a different time, a lantern goes dark, jars
change number, the cat faces the other way, the moon changes phase, and so
on. Scenes are generated from fixed seeds, so the atlas is identical on every
machine; finish a scene to unlock the next and earn up to 3 ★ per scene
(108 ★ across the atlas). Progress is saved in `localStorage`.

## The 6 modes

1. **Classic** — 5:00 on the clock, −5s per miss, 3 hints.
2. **Pressure** — 2:30, −15s per miss, 1 hint, but score counts double.
3. **Zen** — no timer, no penalties, 5 hints.
4. **Mirror** — the twin panel is flipped left-to-right; clicks are mapped
   back so what you see is what you pick.
5. **Daily Seed** — one seeded scene per day, the same for everyone.
6. **Endless** — procedurally seeded scenes back to back, cumulative score.

All modes share the same feel: streak bonuses, limited hints that flash the
right quadrant, a miss penalty with an ✕ marker and toast, gold rings on both
panels for every find, a magnifying loupe, WebAudio chimes, and a complete
screen with stars and atlas progress.

## How to play

Open `game/index.html` in a desktop browser (Chrome recommended). It runs
from `file://` — no server needed.

- **Click** either panel where something changed. Nearest difference wins;
  hit areas are generous for big objects.
- **H** hint · **L** loupe · **A** atlas · **R** restart · **1–6** switch mode
- Optional deep link: `game/index.html?scene=15&mode=mirror`
- `game/index.html?test=1` runs the built-in self-test (counts, clicking,
  miss penalty, hint, mirror mapping, atlas, loupe, completion, storage)
  and writes the results as JSON into the page.

## Project structure

```
game/
  index.html        page shell: HUD, two panels, atlas/complete overlays
  style.css         layout and chrome (fits a 1280×800 window)
  js/
    rng.js          seeded RNG (mulberry32) + date hashing
    scenes.js       6 locations × 6 hours = 36 scene definitions, prop layouts
    differences.js  exactly 12 mutations per scene (432 total), hit testing
    render.js       Canvas 2D painter: architecture, 40 prop types, light, rain
    audio.js        WebAudio chimes (find / miss / hint / complete)
    state.js        the 6 modes, scoring rules, saved progress, stars
    atlas.js        36-scene progress grid + mode cards
    input.js        pointer/keyboard, mirror un-flipping, loupe
    main.js         orchestration: HUD, timer, picking, hints, overlays
screenshots/        4 screenshots rendered from the real game (1280×800)
main.ts             copies game/ + screenshots/ to /output, writes dossier.json
vendor/             makefun-game.ts (supplied by the platform)
```

## License

MIT — see [LICENSE](LICENSE).
