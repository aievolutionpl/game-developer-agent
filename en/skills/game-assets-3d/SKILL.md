---
name: game-assets-3d
description: Review 3D assets before import into a game. Use when a model is the wrong size, rotated, black, clips through walls or loses animation, and for GLB, glTF, FBX, PBR materials, collision, levels of detail and texture budgets.
---

# From source asset to test scene

1. Record creator, origin, permissions, version, asset ID and intended use. Flag unresolved rights before distribution. Work on a copy. Preserve the original, material bindings and identifiers used by saves.
2. Identify the format and engine. For glTF or GLB, run the local Khronos glTF Validator if available. Keep warnings and errors. Check external textures, required extensions and runtime decoding support. Keep private assets off online validators. For other formats inspect the target importer report.
3. Place a known length in an isolated scene. Measure bounds after parent transforms. Check axes, forward direction, pivot, normals and negative scale. For geographic assets verify coordinate systems and vertical datum. Label estimated dimensions.
4. Inspect UVs, reflections and seams under side lighting. For standard glTF check sRGB sampling for base color and emission, linear sampling for normals, roughness and metallic data. Compare close and gameplay distances. GLB file size alone cannot establish GPU memory use.
5. Build a simple collider with open passages. Enable collision overlays. Walk through doors, along walls and up stairs. Check the trailing camera. Preserve rigs, clips and sockets for animated models.
6. Optimize one copy first. Compare LOD silhouettes, shimmer, draw cost and memory. Test compression on the target device. Revert atlasing or merging if it breaks animation, independent variants or culling.
7. Report format, scale, collision and performance separately for each asset. List blockers and unrun checks. A valid file can still import incorrectly.

## Verdict

```text
Asset and purpose:  [file, where it stands in the game]
Format:             [validator errors and warnings, or “not run”]
Scale:              [measured size, reference, difference]
Collision:          [door, wall, stairs, camera]
Animation:          [clips before and after]
Cost:               [triangles, textures, draw calls]
Rights:             [creator, licence, what is missing]
Decision:           accept / fix / reject, with one reason
```
