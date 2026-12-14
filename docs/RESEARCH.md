# Reference research — 14 December 2026

## Method and confidence

This is an initial feature audit, not a claim of exhaustive reverse engineering. Only public descriptions, documentation and visible gameplay were consulted. No game files, decompiled code or extracted assets were used. Exact costs, radii, timing curves and newer additions require continued verification. The building inventory below is a parity planning baseline; community categories include templates and decorations, so page counts must not be interpreted as exact building counts.

Primary references:
- [Developer-published Steam page](https://store.steampowered.com/app/569480/Kingdoms_and_Castles/) — individual villagers/resources, settlement happiness, winter food, taxation, stacked castle blocks, tower-height range, raids, procedural clouds and forest growth.
- [Developer War & Diplomacy announcement](https://store.steampowered.com/news/app/569480/view/6028653879546090385) — AI diplomacy and tribute. Text coverage is limited in retrieval; do not infer precise algorithms.
- [Developer announcements archive](https://store.steampowered.com/news/posts/?appids=569480&feed=steam_community_announcements) — evolving release surface; ongoing audit required.
- [Three.js official documentation](https://threejs.org/docs/) and [Babylon.js specifications](https://www.babylonjs.com/specifications/) — renderer comparison.

Secondary references:
- [Building category](https://kingdomsandcastles.fandom.com/wiki/Category:Buildings) and [Getting Started](https://kingdomsandcastles.fandom.com/wiki/Getting_Started_Guide).
- [Peasants](https://kingdomsandcastles.fandom.com/wiki/Peasants), [Road](https://kingdomsandcastles.fandom.com/wiki/Road), [Cottage](https://kingdomsandcastles.fandom.com/wiki/Cottage), [Manor](https://kingdomsandcastles.fandom.com/wiki/Manor), [Great Library](https://kingdomsandcastles.fandom.com/wiki/Great_Library), [AI Kingdoms](https://kingdomsandcastles.fandom.com/wiki/AI_Kingdoms).
- [Public long-form gameplay](https://www.youtube.com/watch?v=IdgeqvPITT0), BaronVonGames, “I Spent Over 200 YEARS Building This Empire”. Visually inspected the paused late-game fortress at approximately 1:23:48. This is a sampled visual reference, not a full playthrough analysis.

Some wiki pages were inaccessible directly; indexed excerpts provided only bounded evidence. Numerical values below are candidates, not balancing constants.

## Systems analysis

| Area | Public reference behaviour | Independent implementation approach | Verification still needed |
|---|---|---|---|
| Housing | Hovel, cottage, manor; residents consume supplies; household workers collect them | Explicit beds, household inventory and fetch jobs | Immigration/departure curves and service radii |
| Citizens | Individuals work and move resources; needs and happiness matter | Stable citizen IDs, home/work assignment, bounded task queues, deterministic choices | Lifespans, disease transmission, exact job precedence |
| Population | Happiness and free beds influence arrivals | Periodic arrivals gated by food, beds and happiness | Exact thresholds; wiki suggests roughly 60% |
| Production | Wood, quarry stone, iron, charcoal, tools/armaments; distinct food chains | Production recipes with local input/output storage and explicit hauling | Exact yields and staffing for every recipe |
| Food | Seasonal farms/orchards, grain processing, fish/pork and distribution | Producer → storage → market → household, spoilage and harvest timing | Wiki bread output excerpts conflict (4 versus 5); no value adopted |
| Construction | Workers deliver materials and build; demolition frees plots | Reserve costs, hauling tickets, work progress, cancellation accounting | Refund ratios and original construction duration |
| Roads | Access expands building reach; movement improves on upgraded roads | Connected road graph plus weighted tile pathfinding | Exact access exceptions and speed multipliers |
| Castles | Blocks stack into walls/towers; height affects weapons | Per-cell vertical occupancy, support validation and exposed parapet generation | Height limits, adjacency rules and stairs |
| Military | Towers, archers, swordsmen, siege; raiders, ogres, dragons, wolves | Defensive city-builder first, clear warning/reporting, bounded combat updates | Unit stats, target selection and difficulty scaling |
| AI kingdoms | Independent settlements, envoys, relations, agreements and conflict | Same resource rules for all kingdoms; separate territory/visibility | Personality model, treaty scope and AI economy details |
| Research | Great Library purchases kingdom upgrades | Data-driven unlock graph and persistent modifiers | Exhaustive upgrade names, dependencies and costs |
| Terrain | Procedural islands, water, fertile ground, deposits and forests | Seeded generator with traversability, fertility and resource layers | Latest large-map modes and terrain parameters |
| Seasons | Summer/winter cycle, harvests, clouds, forest regrowth | Simulation calendar separate from cosmetic interpolation | Seasonal durations and weather distributions |
| Disasters | Fire, plague, lightning and raids threaten infrastructure | Spread graphs, water/fire jobs, recovery and accessible reports | Probabilities and disaster tuning |
| Camera | Elevated freely oriented view of a grid-based world | Orthographic orbit about current target, pan, bounded zoom | Exact original key bindings; our bindings are documented independently |
| Interface | Full-screen world, bottom build categories, resource/citizen summary, contextual building panel | Legible persistent summary, build palette and contextual inspector | Full interaction audit, keyboard accessibility and touch usability |

## Building inventory and upgrade coverage

Names are reference taxonomy for planning; final original models and UI need not reproduce proprietary art or text. Each entry is planned unless marked otherwise in ROADMAP.

| Family | Inventory to audit and implement | Upgrade/progression work |
|---|---|---|
| Housing and streets | Hovel, Cottage, Manor; Road, Stone Road; Well | Housing capacity/service expectations; road upgrade; verify whether housing is replacement or direct upgrade |
| Civic and happiness | Town Square, Tavern, Large Tavern, Garden, Chapel, Church, Cathedral, Library, Great Library, Theatre, Jousting Arena, Bath House, Clinic, Hospital, Cemetery, Cemetery Caretaker, Fire Brigade, Fountain, Large Fountain | Knowledge tiers, health coverage, festivals, grand-building prerequisites |
| Agriculture and food | Farm, Orchard, Windmill, Baker, Small Granary, Granary, Small Market, Market, Swineherd, Butcher, Fishing Hut, Fishmonger, Produce Storage | Seasonal yields, processing recipes, storage and distribution capacity |
| Raw materials and industry | Forester, Quarry, Iron Mine, Charcoal Maker, Blacksmith, Mason, Small Stockpile, Stockpile, Rock Removal | Tools versus armaments, repairs, forestry regrowth, capacity upgrades |
| Castle and military | Keep, Wood Castle Block, Castle Block, Castle Stairs, Stone Gate, Archer Tower, Ballista Tower, Greek Fire Emplacement, Treasure Room, Chamber of War, Great Hall, Moat, Barracks, Archer School | Vertical stacking, connected parapets, taxation, military unlocks, tower-height effects |
| Diplomacy and siege | Hall of Diplomacy, Siege Workshop | Envoys, tribute/gifts, treaties, siege production; exact footprints pending |
| Maritime and water | Dock, Cargo/Transport Ship, Outpost, Pier, Bridge, Stone Bridge, Drawbridge, Noria, Aqueduct, Reservoir | Ship routes/capacity, settlement expansion, irrigation and water connections |
| Decoration and special | Statues: Lord Levi, Queen Barbara, Lord Nextraztus, Victory Valkyrie; newer/special structures | Decorative effects and current-release completeness need verification; dragon-related additions are not yet audited |

Not an exhaustive claim for current game versions: confirm contemporary additions against developer changelogs before closing the catalogue checklist. Numeric building costs, worker counts and footprints should be documented individually with dates and source links during each milestone.

## Visual observations and target

The observed fortress frame uses broad green fields, square-cut coastline, blue water, compact repeated timber houses, warm roof planes and pale masonry. Buildings remain readable at settlement scale. Dense towns have generous roof silhouettes rather than noisy photo textures. Walls form continuous crenellated runs and tall corner structures. The UI leaves most of the world visible and separates status, categories and contextual detail.

Our original cottage uses cream plaster, dark framing, a broad warm terracotta gable, chimney, shutters, small window divisions and a stone plinth. The same factory serves every cottage; orientation changes are allowed, random architectural variants are not. Keep and walls use desaturated stone with crenellations and recessed openings. Materials are colour geometry, not repainted screenshots.

Comparison acceptance: capture house close-up and settlement view; compare roof pitch, readable wall/roof contrast, timber scale, shadow grounding and silhouette. The current house is a visual prototype, not a demonstrated match to the reference game's complete architectural quality. Coast transitions, joined walls, foliage diversity, animated water and detailed keep masonry need further work.

## Renderer decision

| Candidate | Strengths for this project | Trade-off | Decision |
|---|---|---|---|
| Three.js | Orthographic camera, InstancedMesh, procedural geometry, direct control, small architecture surface | Gameplay/editor systems must be authored | Selected; pinned 0.170.0 module |
| Babylon.js | Integrated scene/animation/tooling and WebGL/WebGPU support | More engine concepts than needed for the first custom grid renderer | Viable alternative; not implemented |
| Raw WebGL | Maximum control | Shader, resource lifecycle and tooling burden | Reject for maintainability |
| Godot web export | Integrated scene editor and scripting | Export/runtime pipeline less direct for a plain static modular JS project | Deferred; no benchmark claim |

Selection is based on feature fit and maintenance, not a measured cross-engine speed contest. Benchmark target: 60 FPS on the development laptop for the default island; later 2,000 active citizens and 1,000 buildings should stay inside a 16.7 ms average frame budget on a declared test device. This is a target, not a result.
