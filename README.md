# Kingdoms Reimagined — v0.2.0 playable alpha

An independent browser medieval city-builder with original source and architecture. Inspired by Kingdoms and Castles; unaffiliated with Lion Shield. No proprietary assets.

[Play](https://snowyfox820.github.io/kingdoms-and-castles-reimagined/) · [Asset studio](https://snowyfox820.github.io/kingdoms-and-castles-reimagined/?inspect=house) · [Economy rules](docs/ECONOMY.md) · [Validation](docs/VALIDATION-v020.md) · [Roadmap](docs/ROADMAP.md)

## Start a settlement

Eight adult settlers begin with finite supplies in the keep. Build a hovel, two farms, forester, quarry, granary and stockpile on clear land near the keep. Workers physically deliver materials and construct buildings. Add housing as supplies grow; prepare food for winter. Click buildings for inventories, worker controls and housing upgrades. Click citizens for age, health, hunger, happiness and task details. Foresters need nearby trees, mines/quarries nearby deposits, fishing huts coastal access.

There are 24 catalogue entries including keep and road. These implement early settlement roles, production/storage, town happiness services and structural fortification. Defence has no combat. Hovel, cottage and manor provide 4, 8 and 16 beds. See `src/catalog.js` for every cost, footprint, workforce, capacity and production recipe.

## Controls and saves

Left drag / one finger: orbit. Right or Shift-drag: pan. Wheel/pinch: zoom. WASD/arrows: move. Q/E: turn. R: rotate placement. Home: centre. Escape: inspect/cancel. Space: pause. Speed controls: pause, 1×, 3×, 10×. Hidden tabs suspend simulation; there is no offline progress.

Save/load use browser-local storage. Export saves for a portable backup; import validates occupancy and inventories. v0.1.0 saves migrate existing structures and remaining timber/stone into the new economy. Generating a new island replaces the unsaved world. Autosave and comprehensive schema migrations are future work.

## Run and test

Serve this directory with `python3 -m http.server 8080` and open localhost:8080. Gameplay requires WebGL2 and a network connection for pinned Three.js 0.170.0. No gameplay build step. `npm install`, `npm test`, and `npm run test:browser` run the deterministic simulation and actual Chromium UI tests. The browser tests require an HTTP server and Playwright Chromium. `/tests/` also runs the simulation checks in a browser.

Benchmark records actual frame intervals, p95, draw calls, triangles, viewport, population, buildings and speed. Keep the tab visible; hiding it cancels the measurement. Capture PNG exports the actual rendered world.

## Architecture

- `src/catalog.js`: costs, capacities, recipes and building roles.
- `src/world.js`: pure deterministic 10 Hz simulation, command validation, households, task dispatch, resource ledger, local inventories, construction and persistence.
- `src/path.js`: four-neighbour road-weighted routes cached by world occupancy revision.
- `src/assets.js`: original shared-geometry architecture factories.
- `src/render.js`: orthographic input, instanced terrain/architecture, pooled citizen/cargo rendering and lighting.
- `src/main.js`: UI, fixed-step accumulator, saves, screenshots and benchmark.

Worker tasks are demand-based and shared between construction, transport and production; this is an early labour system, not a comprehensive permanent-profession AI. Local stock, construction deliveries and carried goods obey a tested conservation ledger.

## Blender assets

`npm run assets:export` exports the exact runtime meshes into `assets/meshes.json`. `blender --background --factory-startup --python-exit-code 1 --python tools/blender_export.py` builds an editable scene, GLB and actual CPU-rendered catalogue. CI provides the generated outputs as `original-blender-architecture` artifacts. It checks all three outputs exist and fails on Python errors. The authored asset factories remain the gameplay source; Blender serves inspection and editable export, rather than an unsupported claim that every model was hand sculpted.

## Current limits

Combat, raids, soldiers, active weapon towers, fire/firefighting, rivals, diplomacy and research are deferred. Wall columns stack to four levels and gatehouses allow walking through wall lines. Mounted defences, stairs and continuous wall-walk navigation are not implemented. Quarry and mine currently share the finite rock-deposit layer. Trees regrow on the felled tile; seasonal farms have no fully animated growth-stage model yet. Real mobile hardware, large-city GPU performance, long-run memory and accessibility remain unverified.

GitHub Actions deploys the static project to Pages. POLIS is a separate repository and is not modified.
