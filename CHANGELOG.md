# Changelog

## 0.1.0 — 14 December 2026
- Original modular browser-based WebGL foundation, pinned Three.js 0.170.0.
- Seeded island generation, conifer forests, rocks, shore relief and water.
- Orthographic orbit, pan and zoom; keyboard navigation and touch gestures.
- Grid placement, valid/invalid preview, rotation, costs and protected-keep demolition.
- Detailed timber cottage, starting keep, road, castle wall and watchtower.
- Asset inspection scene using the same model factories as the game.
- Versioned browser-local save/load with validation.
- Fixed simulation tick, pure world module, browser regression suite and five-second benchmark export.
- GitHub Actions Pages deployment workflow.

This is a visual sandbox. Citizens, construction labour, replenishable resources, road connectivity, stacking, economy, seasons and combat are not implemented.

## 0.2.0-alpha.1 — living-settlement integration

- Individual citizens, household needs, employment, births/deaths and immigration.
- Deterministic pathfinding with road costs and route cache; visible workers and cargo.
- Local inventories, material reservations, physical hauling, construction and cancellation.
- 24 original architectural types, including three housing tiers, seasonal food and industry chains.
- Wells/services, happiness factors, taxes, seasons, pause/speed, building/citizen inspectors, save migration and import/export.
- Wall levels to four and passable gatehouses. Combat is not implemented.
- 15 simulation regressions, including a five-year self-sustaining settlement and resource conservation.
- Blender background startup is blocked by a Metal initialisation crash in this execution environment. Runtime geometry is original procedural work; Blender output is not claimed.

## 0.2.0-alpha.2 — validation and asset pipeline

- Gatehouses can replace roads; active routes replan around new construction.
- Adjacent walls omit internal battlements; upper-level removal preserves the supporting column.
- Full-chain production, storage/reassignment and road/gate regressions (18 total).
- Browser event-panel test corrected; failures now capture screenshots and page text.
- Reproducible exact-runtime-geometry export into an editable Blender scene, GLB and actual CPU-rendered catalogue, built on CI to avoid the local Metal startup failure.

## 0.2.0 — integrated playable alpha

- Long browser playtest reached Year 13 and exposed keep food starvation when non-food storage filled.
- Fixed protected keep pantry and separate treasury; actual captured save now passes 2.5 further years with no additional deaths and no hungry citizens.
- 19 passing regressions, with actual browser save fixture.
- Citizens/cargo now use four pooled instanced mesh batches; shared water geometry avoids rebuild allocation.
- Editable original architecture .blend, GLB and actual Blender CPU catalogue render included.
- Release documentation distinguishes observed tests, partial visuals, storage limits and deferred combat/disasters.

## 0.2.1 — visual, technical and UX reconstruction

- Architecture now originates in Blender Python and is loaded from exported GLB meshes in both game and Asset Studio. One shared flat-colour 512px palette atlas; actual model thumbnails, editable scene, geometry/UV/footprint metadata and preview renders.
- Three cottage and two keep prototypes reviewed; two geometric refinement passes corrected gables, foundations, structural framing, tower crowns and preview cameras.
- All 24 original types receive independent compositions. Existing footprints and all v0.2.0 save fields are preserved. Citizen height is now ~0.21 world units.
- Compact HUD, contextual inspectors, dismissible tutorial and settings-contained diagnostics replace the permanent website-style panels.
- Coherent greens/forest regions, six Blender tree variants, deposits, stumps/saplings, rich blue water and coastal shallows.
- Staged mesh visibility retains worker-driven construction; supported wall masks/stacking and road masks connect adjacent structures.
- Dirty chunk rendering, interpolated pooled citizens, indexed occupancy/reservations and heap-based routes. Graphics presets and a non-oscillating Auto downgrade mode.
- Free manual tree marking/harvesting provides a tested physical recovery path from zero wood, without injecting universal inventory resources.
- Asset Studio gains angles, wireframe/silhouette/greyscale, comparisons, scale references, bounds and mesh/file metrics.
- Synthetic village/town/fortress demonstrations and fixed-size benchmark fixtures are explicitly labelled.
- 23 local checks pass, including generated-asset validation. The final simulation source passed actual Chromium construction, save/load, HUD, demonstration and Asset Studio checks in CI run 49244562409.
- Materials revised at player request: removed wood grain, brick seams, roof patterns and plaster mottling; retained structural geometry and flat shading. Water now has a plain blue surface.
- See docs/v021/ACCEPTANCE.md for measured results and remaining limits.
