# Validation record — v0.1.0

## Browser and automated checks

- Chrome on the user's Mac, observed viewport 1512 × 771, renderer pixel ratio capped at 1.5. Device context: user's M5 MacBook Pro; hardware model was not separately instrumented during measurement.
- Live GitHub Pages island and asset inspection scenes rendered successfully.
- Browser logic regression runner: **10/10 passed**.
- GitHub CI run [49204029754](https://github.com/snowyfox820/kingdoms-and-castles-reimagined/actions/runs/49204029754): **passed**, including Node logic tests, actual Chromium browser smoke tests, screenshots and benchmark capture. CI artifacts contain full-page settlement and cottage screenshots. This run tested refinement commit 4c63d60; subsequent static cache-key changes do not change those geometries.
- Manual live checks: cottage placement deducted 12 wood/4 stone; road deducted 1 wood; tower deducted 5 wood/18 stone; wall deducted 5 stone; wall demolition reduced building count without a refund.
- Manual save/load: placed cottage → Save → Generate island (count returned to 1) → Load (count returned to 2, resources 228 wood/176 stone).
- Orbit drag, wheel zoom and D keyboard navigation changed the actual camera view. Right-drag panning and physical touchscreen gestures have handlers but were not independently verified in this session.
- Captured the actual rendered cottage and island with the implemented Capture PNG control. These are renderer captures rather than generated concept images.

## Measured baseline

[Raw benchmark JSON](evidence/benchmark-v0.1.0.json), sampled with the tab visible for five seconds:

| Metric | Result |
|---|---:|
| Frames | 601 |
| Average FPS | 120 |
| p95 frame interval | 9.2 ms |
| Render calls | 45 |
| Triangles | 30,010 |
| Viewport | 1512 × 771 |
| Pixel ratio | 1.5 |
| Buildings | 3 |
| Seed | 1426 |

This is a small-scene browser frame-interval measurement, not a GPU profiler, energy test or a large-city benchmark. The scene contains a keep, cottage and road; there is no citizen simulation. No claim is made about 1,000-building or 2,000-citizen performance. CI runs on a different machine and its FPS must not be compared directly with this laptop measurement.

## Visual comparison

| Reference observation | Implemented observation | Remaining gap |
|---|---|---|
| Readable warm roofs and pale framed walls | Cottage uses broad terracotta roof courses, cream gable, dark timber and shutters | More side/rear openings, richer roof edge and stone detailing |
| Repeated recognisable houses | Every cottage uses one shared model factory | Only one housing tier exists |
| Pale crenellated stone defences | Keep, wall and watchtower have distinct footprints and heights | Joined walls, detailed masonry and stacking are planned |
| Natural green land and blue coast | Seeded coast, broad grass patches, conifers and deposits | Water is static, coastline is blocky and forest shapes are repetitive |
| Clear screen-edge UI | Separate build, resources and introduction panels | More world space on small screens, contextual inspectors and accessibility audit |

The screenshot comparison prompted actual changes to roof slopes, plaster gables, default asset camera, lighting and broad terrain colouring. This is an initial visual foundation, not full visual parity with a finished commercial game.

## Evidence

![Original cottage rendered in the asset studio](evidence/cottage-v0.1.0.png)

![Original island with placed cottage and road](evidence/settlement-v0.1.0.png)

## Limits and follow-up

- Local serving could not bind a socket within the execution sandbox. Actual browser tests used Pages; CI served the same source via HTTP.
- No mobile-device certification, Safari/Firefox testing, memory soak or large-settlement measurement yet.
- No villagers, production/consumption, roads/pathfinding effects, construction labour, stacking, raids, AI, diplomacy, research, seasons or disasters.
- Save/load is browser-local and depends on storage availability. Import/export and migrations are planned.
- Three.js is pinned but currently CDN-hosted; cold offline launch is unsupported.
- Full contemporary building and research parity audit remains open; the source-based inventory and uncertainties are explicit in RESEARCH.md.
