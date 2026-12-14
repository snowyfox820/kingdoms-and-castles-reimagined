# v0.2.0 validation — 14 December 2026

## Simulation

19 actual Node checks pass: 18 deterministic/logic scenarios plus replay of the actual exported Year 13 browser save. Tests cover seeded generation, unique settlers, physical construction deliveries, material reservation limits, site cancellation, in-flight save/resume, legacy migration, road routes, five-year settlement survival/immigration, winter production, tree regrowth, real starvation, wall levels, housing upgrades, grain/flour/bread and iron/charcoal/tools chains, storage overflow, worker reassignment and road/gate replacement.

The resource ledger balances for every tracked resource in the tested scenarios. This is bounded regression coverage, not a proof for every world configuration.

## Actual browser progression

Chrome on the development Mac, 1512 × 771 viewport, pixel ratio 1.5. Placed hovel, two farms, granary, forester, quarry and stockpile using the normal visible construction interface. Citizens delivered materials, finished the buildings, worked and transported resources. At Year 6 the settlement had 12 residents and accumulating food/timber/stone. Added a cottage, well and three wall blocks; by Year 13 there were 19 residents, 20 beds, 13 structures and positive reserves. All six guided progression goals were visibly complete.

**The extended playtest found a real defect.** Non-food goods could fill the keep, blocking meals despite food elsewhere. The exported Year 13 state had 11 historical deaths. This was not a successful death-free long-run result. The keep now has a separate protected 80-unit pantry, and currency uses a separate treasury. The exact captured state (`tests/fixtures/settlement-year13.json`) then ran another 6,000 ticks (2.5 years) with no additional deaths, zero hunger for every citizen and a fully balanced ledger. This replay is a headless simulation regression; it is distinguished from the earlier browser session.

Browser save failed on this user's origin because storage was unavailable/full; Export save successfully produced the complete 254 KB state and it passed decode validation. No POLIS storage was removed. CI separately tests save → regenerate → load in a fresh browser. The interface now explains the blocked-storage fallback.

## Browser automation and evidence

[CI run 49213487184](https://github.com/snowyfox820/kingdoms-and-castles-reimagined/actions/runs/49213487184) passed actual Chromium interaction checks on the alpha. [CI run 49213801567](https://github.com/snowyfox820/kingdoms-and-castles-reimagined/actions/runs/49213801567) passed browser tests and verified Blender output. Browser checks include placement, completion through worker construction, pause, local save/load, actual scene screenshots, benchmark, cottage inspection and windmill model selection, with no captured page errors. The first run failed because an event-panel assertion was waiting on hidden text; the test now opens the panel. Failure evidence is captured automatically.

![Actual rendered settlement, captured from the live game](evidence/settlement-v0.2.0.png)

## Performance

[Raw measured baseline](evidence/benchmark-v0.2.0.json): 600 frames over approximately five seconds, 120 FPS, p95 9.3 ms, 137 draw calls, 44,294 triangles, 15 citizens, 13 buildings, 10× speed, 1512 × 771, pixel ratio 1.5. The renderer was then improved to pool citizens and carried goods into four instanced meshes, rather than separate meshes per individual; that change needs its own matched browser measurement before claiming a specific speed-up.

This is a small settlement result, not a large-city GPU or memory-soak benchmark. Safari, Firefox and real touchscreen hardware remain untested. Simulation tests check years of gameplay but do not establish rendering performance for thousands of buildings.

## Blender output

Background Blender on the local Mac crashed in Metal initialisation before running scripts. The desktop window opened, but native automation could not interact reliably. The supported fallback builds the same original runtime architecture in CI using Blender 5.0.1 on Ubuntu, CPU Cycles rendering, with NumPy installed for glTF export. The command explicitly fails on Python errors and checks that the .blend, .glb and render are all non-empty. Initial CI incorrectly allowed a missing NumPy failure; this was corrected and the actual output was subsequently verified.

The checked-in editable source and GLB contain the exact exported runtime geometry, arranged for catalogue inspection. Assets were authored procedurally, then imported into Blender, rather than all being hand sculpted in Blender. Several production buildings share a cottage base and need more architectural differentiation.

![Actual Blender CPU-rendered asset catalogue](evidence/blender-catalogue-v020.png)

## Complete, partial and deferred

| Area | Status | Practical boundary |
|---|---|---|
| Citizens, housing, needs, arrivals/births/deaths | Implemented | Task-based work; simple households and ageing |
| Production and physical logistics | Implemented | Shared priority dispatcher, bounded inventories, reservations and cargo |
| Construction and cancellation | Implemented | Delivered materials and worker progress; unused goods salvaged |
| Seasonal food and industry chains | Implemented | Simple seasonal pause; no elaborate crop growth animation |
| Services, happiness and taxation | Implemented | Radius-based wells, town square, church, market buffers |
| Three housing tiers and upgrades | Implemented | Expansion needs clear additional footprint and full new tier cost |
| Walls and gates | Partial | Four supported column levels and connection geometry; no mounted weapons or wall-walk navigation |
| Visual overhaul | Partial | Mixed forests, original architecture, seasons, instancing and Blender catalogue; more unique workshops and richer coast/water needed |
| Save/load | Implemented with limits | Fresh-context CI works; origin quotas can block saving, so export/import is provided |
| Raids, soldiers, active defence | Deferred | No superficial combat stats are presented |
| Fire station, fire response and disasters | Deferred | No inactive building is labelled functional |
| AI kingdoms, diplomacy, research | Deferred | Outside this core settlement release |
| Credit percentage | Unmeasurable here | No reliable live credit meter; no exact usage claim |
