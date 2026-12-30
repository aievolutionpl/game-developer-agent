---
name: game-assets-3d
description: Find, build and check realistic 3D assets for a game. Use when a game needs models, textures, skies or props, when a scene looks like plastic, cheap or like a pile of grey boxes, when free CC0 assets should be downloaded, when a model must be built in Blender or a Three.js scene lit, and when a GLB, glTF or FBX is too big, rotated, black, clips through walls or loses its animations.
---

# Realistic 3D assets

Realism comes mostly from scans, light and true scale, and only then from triangle count. So look for a finished scan first, and build what does not exist or what should be the signature of your game.

`SKILL` means the folder of this skill. The tools need Node 22, and building models needs Blender. The forge was checked in versions 5.2 and 5.3.

## 1. Write down what you need

Make a short list before downloading anything. For each model note its role, true size in metres and the distance the player sees it from. Choose one place, one time of day and three main colours. Twenty nice models from different worlds look worse than five from one.

| Thing | Route |
|---|---|
| Barrel, shelf, rock, lamp, floor, wall, sky | download |
| Story crate, machine, door, player vehicle | build in Blender with scanned textures |
| Animated character, face, animal | find a licensed model or ask the user. Do not assemble one from blocks |

## 2. Download free assets

```bash
node SKILL/scripts/assets.mjs search "barrel" --type model --preview preview
node SKILL/scripts/assets.mjs get polyhaven:Barrel_01 --res 1k --out assets
```

Search with one or two English words. The type is `model`, `texture` or `hdri`, a photographed sky that lights the scene. **Look at the preview before downloading**, because a name says little. Start with 1k and take 2k only for things seen up close.

The tool uses only Poly Haven and ambientCG. Everything there is CC0, so it may be used in commercial games too. Author and source go to `assets.json` and `CREDITS.md`. When you see `WRONG SCALE`, load the model with the given scale.

Other libraries and their licences are in [references/sources.md](references/sources.md). Open it when nothing fits here. Do not download models with an unclear licence or models taken from other games.

## 3. Build your own model

Write a recipe and run the forge. `SKILL/assets/reactor-crate.py` is an example. Copy it into the project and change it.

```bash
blender -b --factory-startup -P SKILL/scripts/forge.py -- recipe.py --out assets/models/crate/crate.glb --textures assets/textures
```

A recipe uses `box`, `cylinder`, `pipe`, `bolts`, `material`, `glow` and `finish`. The forge does the rest. It rounds edges, removes faces nobody can see, unwraps UVs and bakes everything into one material.

Work from large to small:

1. **Shape.** Two or three big forms at true size. The silhouette should be recognisable without textures.
2. **Construction.** Add what holds the object together. Frame, feet, hinges, handle, bolts. Every part needs a reason.
3. **Material.** Start from a downloaded scan, never from a flat colour. `under` shows metal below paint, `wear` chips the edges, `dirt` fills corners, `streaks` adds water marks.
4. **One accent.** A small lamp or label where the eye can rest.

[references/realism.md](references/realism.md) explains how to choose values and avoid the plastic look. Read it before the first recipe and whenever a scene looks fake.

## 4. Look at the model in the game

Copy `SKILL/assets/stage.mjs` and `SKILL/assets/viewer.html` into the project. The first file is also a good start for a Three.js scene. It sets up light from a real sky, a shadow, filmic colour and sharp textures.

```bash
node SKILL/scripts/inspect-model.mjs assets/models/crate/crate.glb --height 0.88
node SKILL/../game-playtest/scripts/play.mjs . --page "viewer.html?model=assets/models/crate/crate.glb&sky=assets/hdris/NAME/NAME.hdr&floor=assets/textures/NAME&metres=3" --plan SKILL/assets/look.json --out look
```

The second path leads to the game-playtest skill next to this folder. **Open `look/sheet.png` and really look at it.** The inspector counts triangles, but it will not notice that a crate has lost its front wall.

Answer six questions. Fix the worst one, build again and compare with the previous picture.

- [ ] Can you tell what it is without textures?
- [ ] Is no wall missing and nothing floating?
- [ ] Does the gloss change across the surface?
- [ ] Is wear where someone touches or hits it, or where water runs?
- [ ] Does the size match the object beside it?
- [ ] Next to a scanned model, does it still belong?

Stop when every answer is yes, or after four rounds. Then say what still stands out.

## 5. Check a model before import

This part applies to every model, including one from the user.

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
