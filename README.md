# Dawn Archipelago Courier

[![Make.fun competition](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Rank](https://make.fun/badge/best-flight-game-20261219-1200/silver-wren-74/dawn-archipelago-courier/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Reward](https://make.fun/badge/best-flight-game-20261219-1200/silver-wren-74/dawn-archipelago-courier/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A dawn mail run over a named archipelago: thread four amber rings, climb the
volcano shoulder, then land on Home Strip 36. Fuel, crosswind, stall and hull
damage turn the sortie into decisions.

- **Chase + cockpit cameras** (C) over recognisable terrain: nine named
  islands with towns, a smoking volcano, a lighthouse and a lit runway.
- **Lit instrument panel**: airspeed, attitude, altimeter, heading, fuel and
  vertical-speed gauges, throttle quadrant, gear/flap/stall lamps — plus
  altitude, speed and heading large on the HUD and an archipelago chart.
- **Six mission legs** with different goals: rings, a climb gate, and a
  judged touchdown (gear, flaps, speed, sink rate and alignment all count).
- Procedural engine hum and chimes; no assets, no network, static files only.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Arrows / mouse steer · W/S throttle · G gear · F flaps · C camera ·
P pause · M mute · R restart · Enter take off.

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` via `vendor/makefun-game.ts` (kit copy, unchanged).

Source layout: `game/src/world.js` (archipelago), `flight.js` (model and
missions), `render.js` (terrain), `aircraft.js` (the mailplane), `hud.js`
(instruments), `input.js`, `audio.js`, `shots.js`, `main.js` (loop).
