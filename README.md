# Kingdoms Reimagined — v0.1.0

An independent medieval city-builder foundation with original source and procedural architectural assets. Inspired by Kingdoms and Castles; unaffiliated with Lion Shield. No extracted proprietary content.

## Run

Serve this directory over HTTP, for example `python3 -m http.server 8080`, then open http://localhost:8080. No build step or package installation for gameplay. CI tests use Node.js and Playwright. WebGL2 and an internet connection for the pinned Three.js module from jsDelivr are currently required. CDN dependency should be vendored before an offline release.

- Game: `index.html`
- Asset studio: `?inspect=house` (model selector includes every implemented structure)
- Regression tests: `tests/`
- Benchmark: click Benchmark; keep the tab visible for five seconds. JSON records viewport, FPS, p95 frame time, draw calls and triangles.

## Controls

Left drag or one-finger drag: orbit. Right drag or Shift-drag: pan. Wheel/pinch: zoom. WASD/arrows: move. Q/E: rotate view. R: rotate placement. Escape: clear tool. Home: centre. Click clear land to build. Saves are browser-local, not cloud saves.

## Scope

Working: terrain, forests/water, camera, instant grid construction, finite material budget, demolition, detailed house, keep, roads, walls/tower visuals, inspection, save/load. These are foundation behaviours rather than a full economy. No villagers or population statistics are fabricated. See [roadmap and parity checklist](docs/ROADMAP.md), [research](docs/RESEARCH.md), and [validation](docs/VALIDATION.md).

## Architecture

- `src/world.js`: serialisable deterministic state, seeded RNG, placement and fixed ticks. No rendering imports.
- `src/assets.js`: original model factories and shared materials.
- `src/render.js`: orthographic camera, instanced terrain/buildings, lighting and input.
- `src/main.js`: UI bindings, fixed-step accumulator, persistence and telemetry.
- `tests/regression.js`: pure logic tests, browser runner.

The simulation clock advances at 10 Hz; it currently tracks time only. Simulation randomness will use stored PRNG state, separate from visual animation. Future command logs and state hashes belong here, not in rendering. Road connectivity, worker tasks and pathfinding must be added before claiming population simulation.

## Deploy

The workflow deploys static files to GitHub Pages on pushes to main. In repository Settings → Pages select GitHub Actions as the build source. All application paths are relative, so the project works at `/kingdoms-and-castles-reimagined/`.
