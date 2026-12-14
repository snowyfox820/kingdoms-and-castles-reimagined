# Development roadmap and feature parity checklist

Legend: [x] implemented; [~] partial foundation; [ ] planned. Completion refers to this project, not the reference game. Version numbers beyond 0.1.0 are proposed scope, not delivery dates.

## v0.1.0 — visual and technical foundation

- [x] Original procedural low-poly timber cottage with fixed silhouette.
- [x] Starting keep, road, wall and watchtower models.
- [x] Seeded island with water, forests, deposits and exposed coastline sides.
- [x] Orthographic orbit/pan/zoom, keyboard controls and touch input handlers.
- [x] Grid occupancy, placement previews, rotation, material charges and demolition.
- [x] Construction palette and shared-model inspection environment.
- [x] Versioned serialisation, validation and local save/load.
- [x] Instanced terrain and structural mesh batches.
- [x] Regression runner and repeatable benchmark export.
- [x] GitHub Pages-compatible static application and deployment workflow.
- [~] Visual acceptance: compare screenshots; further polishing expected.
- [~] Deterministic simulation: seeded terrain, pure world state, fixed 10 Hz clock; no citizen economy yet.
- [~] Mobile support: responsive layout and gesture code; real-device usability not certified.
- [ ] Offline deployment: vendor pinned renderer and licence.

## v0.2.0 — playable alpha

- [x] Individual citizen identities, ages, homes, jobs/tasks, positions, cargo and health/needs.
- [x] Deterministic route cache, road costs and visible movement.
- [x] Hovel/cottage/manor capacities, immigration, births, deaths and housing upgrades.
- [x] Local inventories, pickup/destination reservations and six-unit transport capacity.
- [x] Construction deliveries, labour/progress, cancellation and salvage.
- [x] Forester, quarry, mine, charcoal and blacksmith production chains.
- [x] Seasonal farm/orchard, fishing, grain/windmill/bakery, granary and market buffers.
- [x] Seasonal calendar and terrain appearance, pause / 1× / 3× / 10×.
- [x] Services, happiness factors, annual taxation, warnings and inspectors.
- [x] Four-level supported wall columns, adjacency battlements and road-replacing gatehouse.
- [x] Save/load, export/import and v0.1.0 migration.
- [x] 19 regressions including conservation, five-year survival, production chains and shortages.
- [x] Actual browser progression reached Year 13; 19 residents and 13 buildings.
- [~] Architectural expansion: original shared-geometry factories with distinctive role details; several workshops still share a cottage base.
- [~] Blender pipeline: exact-runtime-mesh export, editable source, GLB and CPU-render job; verified editable .blend, GLB and actual CPU render in CI; outputs checked in.
- [~] Employment is task-based rather than permanent profession assignment; children age before working.
- [~] Tree regrowth returns on the original felled tile; separate forester planting actions and crop growth animation remain planned.
- [ ] Autosave, broader save-schema validation and replay command log.
- [ ] Mounted defence, connected wall-walk movement, stairs, raids and combat.

## v0.3.0 — deepen food, seasons and town services (baseline exists in v0.2.0)

- [ ] Farms, orchards, harvest calendar, fertility, granaries and spoilage.
- [ ] Markets and household fetching, charcoal, windmill and bakery.
- [ ] Fishing, fishmonger, swineherd, butcher and produce storage.
- [ ] Hovel/cottage/manor distinctions, water, happiness and taxation.
- [ ] Wells, taverns, festivals, churches, libraries and health.
- [ ] Winter presentation, weather, forest lifecycle and seasonal consumption.
- [ ] Clear food-flow UI with production/consumption and local inventory.

## v0.4.0 — castles and threats

- [ ] Stackable wood/stone blocks, support rules, joined crenellations and stairs.
- [ ] Gates, road-under-gate navigation, moat and drawbridge.
- [ ] Archer/ballista/fire emplacement; height-dependent range.
- [ ] Barracks, archer school, squads and defensible city layouts.
- [ ] Viking landing warnings, wolves, ogres and dragons.
- [ ] Raid countdown/jump-to-threat, damage report and useful defeat explanations.
- [ ] Fire propagation, firefighting, plague, hospitals, cemeteries and masonry repairs.

## v0.5.0 — progression and maritime

- [ ] Treasure Room, Chamber of War, Great Hall and unlock graph.
- [ ] Great Library and individually verified research catalogue.
- [ ] Noria/aqueduct/reservoir connectivity and irrigation.
- [ ] Docks, piers, bridges, outposts, ships and trade routes.
- [ ] Transport carts, cargo capacity, loading and route scheduling.
- [ ] Advanced civic buildings, grand structures and original decorations.

## v0.6.0 — rival kingdoms

- [ ] Seeded archipelago, independent territories and fog of war.
- [ ] AI settlements use the same construction/resource/job rules.
- [ ] Envoys, gifts/tribute, relationships, agreements and alliances.
- [ ] War, siege workshop, invasions and recovery.
- [ ] AI on/off/count configuration; never add rivals silently to old saves.

## v0.7.0+ — parity and polish gates

- [ ] Audit all entries in RESEARCH building inventory against current developer releases.
- [ ] Per-building costs, dimensions, inputs/outputs, workers and unlock checklist.
- [ ] All research upgrades individually sourced and implemented.
- [ ] Main menu, new-world preview/options, tutorials, difficulty and pause/speed.
- [ ] Resource/citizen/building contextual inspectors, event history and actionable alerts.
- [ ] Input rebinding, accessible text, colour-blind indicators and touch usability.
- [ ] Animation for citizens, buildings, ships, foliage, clouds and water.
- [ ] Full-save migration, import/export, crash recovery and autosave.
- [ ] Chunked rendering, pooled geometry, shared path caches, worker scheduling if profiling justifies it.
- [ ] Fixed-workload performance scenes (1,000 buildings / 2,000 citizens), long-run memory measurements.
- [ ] Automated CI browser regression, replay hashes, economy invariants and screenshot comparisons.

## Release gates

1. Preserve prior saves or ship an explicit tested migration.
2. Run pure logic regressions and actual browser interaction checks.
3. Capture settlement and relevant asset screenshots at recorded viewport settings.
4. Record benchmark JSON and device/browser context; compare like-for-like scenes.
5. Update CHANGELOG, checklist and limitations; commit a working milestone.

No full-game parity claim until every system and the contemporary catalogue are verified. The first release prioritises original architecture and a useful foundation over a large placeholder catalogue.
