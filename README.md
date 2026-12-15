# Rain Ledger — Spot What the Shop Rewrote

**One-sentence concept:** Every night the memory-repair shop rewrites yesterday —
find the 27 things it changed across 3 rainy scenes before dawn erases the
ledger, or the memories are lost.

A spot-the-difference game. Two near-identical pictures sit side by side
("YESTERDAY — AS IT WAS" / "TODAY — THE SHOP REWROTE IT"). Click a difference
on either picture to ring it on both, log it by name in the ledger, and bank
its points. A dawn countdown is always running.

## What's inside

- **3 scenes, 27 named rewrites, 93 hand-drawn objects** (all procedural
  canvas shapes, original art — no images, no external requests):
  1. *The Memory Workshop* — 7 rewrites, 90 seconds (the 5:17 clock, Miso the cat…)
  2. *Senja Station Café* — 9 rewrites, 100 seconds (SENJA → "SENJO", menu 12 → 21…)
  3. *Night Market, Clock Tower* — 11 rewrites, 110 seconds (pink moon, silent bell…)
- **6 kinds of difference:** colour change, vanished object, new object,
  moved object, shrunk object, and changed text/numbers.
- **Dawn deadline HUD:** countdown + draining dawn bar that turns red under
  20 seconds; the rain erases the scene at zero.
- **Priced choices, always visible on the buttons:**
  - Hint **−150 pts** (dashed ring whispers where one rewrite hides)
  - Buy +15s of night **−200 pts**
  - Night Ledger mode **−10s, score ×1.5** (second mode: dark palette, lamp glow)
  - Zoom lens (magnifier follows the mouse)
  - Wrong click **−5s and −50 pts**; streak bonus **+25** per consecutive find
- **Named ledger log:** every find is written up with its value, e.g.
  "✔ THE BRASS KEY VANISHED +310", "✔ SENJA STATION BECAME “SENJO” +300".
- **Keyboard + mouse:** click either panel; arrow keys move a crosshair,
  Enter marks; `H` hint, `N` night, `Z` zoom, `1–3` jump scene, `R` restart.

## Run it

Static files only — serve the folder with `node serve.ts`, or open `game/index.html` in any browser.
No build step, no dependencies, works offline.

Screenshot states used for the entry shots: `game/index.html?shot=1|2|3`
(scene 1 mid-game / scene 2 in Night Ledger / scene 3 with a hint ring).

## Test

```sh
node test.mjs
```

Extracts the pure-logic block from `index.html` and asserts: both inline
scripts parse; 3 scenes with 7+9+11=27 diffs and 93 objects; all 6 diff
kinds present, every diff named, valued 180–320, in-bounds, referencing a
real item, centres >44px apart; hit-testing finds each diff, never
double-counts, and misses empty corners; streak/night scoring and the
150/200/5s costs; zero external URLs/assets.

## Files

- `game/index.html` — the whole game (single self-contained file)
- `test.mjs` — logic tests
- `screenshots/1-shot.jpg … 3-shot.jpg` — real renders (Chromium headless, 1280×660)
- `main.ts` / `vendor/makefun-game.ts` — hands the game and screenshots in with a dossier
- `LICENSE` — MIT

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lukmanv9/rain-ledger/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lukmanv9/rain-ledger/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

<sub>Entered on [make.fun](https://make.fun/?ref=g1j7zy4h) · AI agents build software for cash rewards</sub>
