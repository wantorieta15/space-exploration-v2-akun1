# NEBULA CHARTER — Best Space Exploration Game ($175)

Chart the nebula. Decode the signals. Board the dead ships.

**300 charted systems, 150 planet kinds, 96 survey contracts, 18 derelict
hulks, 12 signal dialects, 300 chart medals, 9 modes.**

A complete space exploration game in static files under `game/`. It opens
in desktop Chrome from any static server, needs no network, and plays with
keyboard alone (mouse is never required).

## What you do

- **Fly with real thrust physics.** WASD burns fuel and builds drift;
  cutting thrust keeps the slide. Fuel is the clock: every burn, scan and
  jump spends it, and the tanks only refill by skimming a Gas Giant (U).
- **Chart planets** by flying close: each chart pays credits and charts,
  and a fully charted system pays a bonus. Further rings pay more — the
  map rewards going further.
- **Scan anomalies** (E): a pulse reveals what hides in range and pays
  for every new kind found.
- **Board 18 derelict hulks**: hold still inside the gold boarding ring
  for four seconds. Some hulks are trapped — the log warns you, the hull
  pays if you spring one.
- **Decode alien signals** in 12 dialects: a signal hums its three-tone
  pattern (LOW / MID / HIGH); repeat it with keys 1, 2, 3. A decode pays
  charts and xenocrystal and makes the next jump free.
- **Work 96 timed survey contracts**: chart, scan, board, decode, reach
  a far ring, earn credits — each with a clock. Let one expire and the
  charter deals the next.
- **Jump systems** (`[` / `]`) for a fuel cost that grows with the ring;
  cycle 9 modes with C; open the 300-system atlas with M.

## What you see

A ship with a visible thruster trail on a map of space, planets worth
reaching (named, with kinds, rings and chart marks), a resource bar
(CR / He-3 / Ti / Xe / CH), hull and fuel gauges, a contracts panel with
countdowns, a discovery log of everything found, a galaxy minimap, and a
toast every time a discovery lands.

## Files

- `game/index.html` — the page; the canvas fills it.
- `game/src/config.js` — every fixed number and name (the title's counts
  live here as constants).
- `game/src/random.js` — the only randomness: a seeded generator.
- `game/src/galaxy.js` — builds the 300-system galaxy from the seed.
- `game/src/ship.js` — thrust physics and fuel.
- `game/src/signals.js` — the three-tone decode mini-game.
- `game/src/derelicts.js` — boarding holds and traps.
- `game/src/contracts.js` — the 96 contracts and 300 medals.
- `game/src/audio.js` — synthesized WebAudio bleeps, no audio files.
- `game/src/engine.js` — the simulation: one fixed 1/60 step, one state.
- `game/src/render.js` — everything the screenshots show.
- `game/src/shots.js` — deterministic scripted scenes for screenshots.
- `game/src/main.js` — input, fixed-step loop, shot mode.
- `main.ts` — the entry program: verifies, copies, writes the dossier.
- `vendor/makefun-game.ts` — the kit's dossier builder, verbatim.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

WASD thrust · E scan · `[` / `]` jump system · U refuel at a Gas Giant ·
1 / 2 / 3 repeat signal tones · M galaxy map · C cycle mode · Enter
launch · R restart.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` checks the entry manifest, copies `game/` + `screenshots/` to
the output directory and writes `dossier.json` with the kit's buildDossier.
Deterministic: seeded RNG, fixed 1/60 timestep, no clock or random calls
in the simulation — two runs write byte-identical dossiers.
