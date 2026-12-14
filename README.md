# Kingdoms Reimagined — v0.2.1

Independent medieval city-builder with original Blender architecture and a browser simulation. Inspired by Kingdoms and Castles; unaffiliated with Lion Shield, with no extracted proprietary assets.

[Play](https://snowyfox820.github.io/kingdoms-and-castles-reimagined/) · [Asset Studio](https://snowyfox820.github.io/kingdoms-and-castles-reimagined/?inspect=house) · [Release assessment](docs/v021/ACCEPTANCE.md) · [Development record](docs/v021/PROGRESS.md) · [Scale standard](docs/v021/VISUAL_STANDARD.md) · [Economy](docs/ECONOMY.md)

## Play

Eight settlers arrive with finite supplies. Build housing and two farms, then a forester, quarry, granary and stockpile. Citizens carry materials into construction sites before building them. Goods remain in local inventories or with their carriers. Keep food reserves for winter and add housing as the settlement grows. If timber runs out before a forester is built, use **Harvest trees**: available workers gather marked trees and haul wood into storage.

Click a structure or citizen to inspect it. Left-drag orbits, right / Shift-drag pans, wheel / pinch zooms. WASD/arrows move, Q/E turn, R rotates a building plan, Space pauses and Escape cancels placement. Settings contains save/load, portable save export/import, graphics options, help and developer tools.

Existing v0.2.0 saves retain their footprints, inventories, tasks, routes, citizens and construction progress. Migration changes the version tag without overwriting the original saved text. Browser quotas can block local saving; export a backup instead. POLIS saves are never removed.

## Architecture and assets

`tools/build_assets_v021.py` is the modelling source. Blender creates custom wall panels with openings, inset frames, arches, physical roof slabs/courses, independently composed workshops, modular castle pieces and vegetation. The exported GLB catalogue, a shared flat-colour 512px palette atlas, actual rendered thumbnails, editable `.blend`, metadata and multi-angle previews are in `assets/v021` and `docs/v021/renders`. Both the game and Asset Studio load those exported meshes.

The renderer caches static instances per chunk, updates foliage separately from land, interpolates citizens and pools their meshes. The simulation uses fixed 10 Hz ticks, occupancy/reservation indexes and cached road-weighted A* routes. Failed routes are cached until occupancy changes. Graphics settings do not change the simulation.

## Run and verify

Serve the repository over HTTP (`python3 -m http.server 8080`), then open localhost:8080. WebGL2 and network access to pinned Three.js 0.170.0 are required. Install development dependencies with `npm install`; run `npm test` and `npm run test:browser`. Browser checks require Playwright Chromium and the static server.

Rebuild assets with Blender plus NumPy: `blender --background --factory-startup --threads 2 --python-exit-code 1 --python tools/build_assets_v021.py`. Local macOS Blender background startup has a Metal initialisation fault in this environment; the Ubuntu CPU CI path is verified. The Pages workflow stores generated source/assets as a recoverable Git commit before deploying them.

## Inspection and demonstrations

Asset Studio supports model families, side-by-side comparisons, front/rear/side/top/isometric views, wireframe, silhouette, greyscale, bounds, tile grid, citizen scale references and mesh/file metrics. Hide/reveal names supports visual identification practice; no human recognition rate is claimed.

`?demo=village`, `?demo=town` and `?demo=fortress` are explicitly synthetic visual scenes. `?stress=25&benchmark=1` (also 1/100/250/500) loads fixed benchmark fixtures; they are not naturally grown survival achievements. The archived `benchmarks/v020/` lab supplies comparable old-version scenes up to its original capacity. Developer benchmark uses five seconds of warm-up and 30 seconds of steady-state frame intervals. Large-city frame-rate goals are targets, not assumed results; see the acceptance record for measured environments and limits.

## Remaining scope

Raids/combat, rivals, diplomacy, research, fire/firefighting, wall-walk navigation and autosave remain outside this reconstruction. Some detailed assets exceed the initial triangle budgets. True grayscale texture processing, full seasonal crop lifecycle, shoreline collision certification and long memory soaks need further work. The normal immigration cap remains 150; larger populations are labelled stress fixtures. Exact performance and visual acceptance is recorded with its evidence, rather than inferred from successful compilation.
