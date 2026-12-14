# v0.2.1 release assessment

This is a working visual and technical reconstruction of the existing playable alpha. It does not complete every item of the large parity brief. POLIS was not edited.

## Implemented and verified

- Original Blender-authored catalogue for all 24 existing building types; independent industry compositions, consistent canonical models, shared palette, pierced openings, modular castle connections and four wall levels. Three cottage/two keep prototypes and two geometry refinement reviews are recorded in PROGRESS.md.
- Flat low-poly materials requested by the player: uniform colour swatches replace painted grain, brick seams, roof texture lines and plaster mottling. Geometry supplies architectural detail. All generated models, thumbnails and source scene share the same material pipeline.
- Compact HUD, actual model thumbnails, context-only inspectors, settings, save/import/export, camera controls and Asset Studio with angles, comparisons, scale references, bounds, silhouettes and wireframes.
- Chunk-local dirty building batches, separate terrain/foliage updates, pooled interpolated citizens, cached occupancy/reservations/failed routes, graphics presets and automatic downgrade cooldown.
- Existing deterministic economy, local inventories, hauling and staged construction retained. Free marked-tree harvesting recovers a zero-timber settlement through real walking, carrying and local delivery.
- All 23 local regression checks pass, including exact v0.2.0 save migration, generated GLB/UV/footprint validation and timber recovery conservation.
- Source 5d3f2ba passed GitHub Actions run [49244562409](https://github.com/snowyfox820/kingdoms-and-castles-reimagined/actions/runs/49244562409): generated assets, Node regressions and actual Chromium placement/construction, pause/static rebuild checks, save/regenerate/load, three desktop HUD sizes, village/town/fortress and Asset Studio screenshots. Captured screenshots are in the v021-browser-evidence artifact. Final flat-material source has its own subsequent run.
- A native Chrome playtest completed a cottage through actual worker construction and inspected its residents and stored food.

## Performance evidence and its limits

[ci-benchmarks.json](ci-benchmarks.json) contains the complete intermediate matched software-rendered Chromium results for 1/8, 25/40, 100/150, 250/400 and 500/1000 buildings/citizens, paused and active, after five seconds of warmup and thirty seconds of recording. The old version's 1000-citizen case is unsupported. These results precede the final failed-route cache and material changes. The harness completing successfully does not mean an FPS target passed.

For example, the intermediate active 100/150 case improved from 1.39 to 2.49 FPS in software rendering; 250/400 improved from 0.32 to 0.79 FPS. Those remain poor results and are not native Mac measurements. The intermediate paused 250/400 case regressed slightly (1.81 to 1.76 FPS), so there is no blanket performance-win claim.

Native Chrome smoke measurements of the 25/40 active fixture recorded 115 FPS in the archived v0.2.0 lab at 1512×827 and 120 FPS in v0.2.1 at 1512×771, both DPR 1.5. Viewports changed after interruption, so these are standalone observations, not a controlled before/after speed-up. The reconstruction observation had 40 calls, 46,686 triangles, 9.3 ms p95 and 9.4 ms p99 frame time. A complete matched native matrix remains incomplete.

[cpu-diagnostic.json](cpu-diagnostic.json) records the route-cache investigation; overlapping diagnostic processes prevent treating those numbers as controlled speed-up ratios. Render submission is CPU time, not GPU timing. Hardware power mode and thermal state were not controlled. No long-duration memory soak or physical mobile-device performance qualification is claimed.

## Partial or deferred criteria

- Normal immigration is still capped at 150. The 400/1000-citizen benchmark worlds are explicit synthetic stress fixtures, not proven natural settlements.
- Some residential triangle counts exceed the proposed budgets (final cottage 2,708, hovel 1,228, manor 3,496). Keep 3,708 and trees approximately 228 are within their initial targets. The final metadata is the authority for exact counts.
- Chunk frustum culling and graphics detail presets exist; distance-based mesh LOD does not.
- Studio greyscale uses a neutral replacement material, rather than preserving texture luminance. Individual five-angle normal renders are generated; all 24 assets do not have a full baked silhouette/greyscale render matrix. Interactive modes are available.
- No quantified blind recognition study or pixel-matched reference-game comparison. Historical supplied reference pixels were unavailable; scale targets are design choices from the brief.
- Crop progression remains tied to production work; seasonal agriculture and services remain the existing simplified simulation. Fishing coast edge cases need broader playtesting.
- Active military/raids, AI diplomacy, research, fire/disasters and the rest of the feature-parity roadmap remain planned.
- Full mobile gesture/device qualification, every rotated building coastal placement, and multi-hour economy/performance soak remain unfinished.

## Continuation priorities

Keep this source and saves intact. First complete a controlled native performance matrix with fixed viewport/power settings; then reduce residential geometry and investigate large-world rendering cost. Validate crop/shoreline interactions and perform a longer ordinary-play economy session before expanding the catalogue or raising the normal population cap.

Flat-material build and deployment completed successfully in run 49258218668. The generated palette image and native Chrome cottage/keep views were actually inspected; all palette swatches are uniform. Native captures are preserved under screenshots/. A repeating water highlight pattern seen during review was subsequently removed for a plain blue surface.
