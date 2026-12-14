# v0.2.1 reconstruction progress

Current stage: baseline/diagnostics and architectural benchmark.

The attached 3,085-line brief is the acceptance specification. Existing 24 gameplay footprints are retained; cottage remains 2×2 and manor 3×2 to preserve saves. Proposed reduced floor/door/citizen heights are adopted within those plots using yards and secondary architecture, not stretched houses.

Confirmed source findings: main.js rebuilds all structure batches every 600 ms; rebuild includes cloned model trees and instancing buffers. Terrain and vegetation share a rebuild path. UI re-creates inspector controls on each status refresh. Resource-panel/title/sidebar consume substantial world area. Several workshops reuse the cottage. Citizens are ~0.49 units tall versus the requested ~0.21 units. Keep is a mostly solid cube.

Baseline: v0.2.0 commit 15922f813e142f00a7267e0332d5e51ae1355b76. Existing small-scene five-second evidence is not a substitute for the new 30-second fixtures. A baseline workflow measures five clearly labelled synthetic settlement workloads, paused and active, using matching camera/viewport. Unsupported old-version capacity is recorded as unsupported rather than bypassed.

Blender: local 4.5.3 availability established previously; background startup crashes during Metal initialisation. Ubuntu CPU Blender CI is a verified working route. v0.2.1 will originate models in Blender Python; old runtime-mesh export is retained only as historical material.

Reference limits: two supplied historical Library images did not return pixels. Do not claim measurements from those images. Use public official game screenshots and the brief's engineering targets, labelled accordingly.

Next steps: finish Blender residential prototypes, scale scene, material atlas and catalogue generation; inspect actual renders, refine cottage/keep twice, integrate GLB, redesign HUD, separate dirty rendering, run unchanged economic regressions and matched browser workloads. Record actual results before marking acceptance complete.

Continuation: read this file, docs/v021/VISUAL_STANDARD.md, CHANGELOG.md and current git status; do not edit POLIS. Use bundled Node at /Applications/ChatGPT.app/Contents/Resources/cua_node/bin/node. Publish source through GitHub connector when shell networking is unavailable. Never bypass declined browser uploads.

Architectural benchmark authored: Blender Python now creates actual pierced wall panels, inset frames, roof slabs/courses, arched gateways, stepped castle volumes and a single shared atlas. Three cottage prototypes and two keeps are exported and rendered for comparison. All 24 types have independent compositions; production types do not call the residential model factory. New source is generating on Ubuntu CPU Blender for actual visual review. Do not approve the models until those images and footprint checks pass.

Visual review pass 1 (actual Blender renders inspected): cottage prototype 2 has the clearest domestic entrance silhouette; keep prototype 2 has the stronger layered hall/courtyard/tower silhouette. Specific defects: unfilled triangular gable ends looked like black voids; full-plot residential stone plinths looked like giant paving tiles; keep prototype cameras clipped the corner towers; low-sample renders were noisy. Corrective geometry: enclosed plaster gables added to residences and keep; foundations now follow the residential masses with a separate dirt yard. Review cameras widened and CPU denoising enabled. All are actual changes prompted by renders, not colour-only regeneration. The combined runtime GLB is also now exported to share the atlas once across models.
