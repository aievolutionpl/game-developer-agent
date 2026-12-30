---
name: game-performance
description: Investigate stutter, frame time spikes, memory growth and streaming problems in games. Use to compare builds, diagnose low FPS, tune LOD or optimize 3D scenes, even when the user only says the game lags or feels choppy.
---

# Isolate the cost of a change

1. Record target platform, build, resolution, frame cap, sync, dynamic scaling and power mode. The frame budget in milliseconds is 1000 divided by target FPS. Ask about missing details only when they prevent measurement. With a description alone, provide a measurement plan.
2. Reproduce the symptom. Measure cold start, sector crossing and a warmed route separately. Match camera movement, NPC activity and weather. Separate editor captures from player builds.
3. Capture a profiler trace. Mark expensive frames. Use these probes to guide investigation. Each result needs confirmation.

| Symptom | Change one variable | Inspect |
|---|---|---|
| Slow near water | Reduce reflection resolution only | Extra GPU pass time |
| Costly crowd outside the view | Freeze AI updates in a test copy | CPU script and physics time |
| Spike entering a district | Repeat the route after loading | I/O, decompression, shader compilation and GPU uploads |
| Wide map view | Adjust distant building LOD alone | Triangles, draw calls and popping |
| Memory grows on return | Enter and exit five times | References to removed objects, textures and pools |

4. Make one reversible change. Test occlusion in dense areas and distance detail in open terrain. Avoid batching solely by material when one visible part would force the whole scene to render.
5. Capture at least three paired A/B runs. Alternate which starts first. Match route duration and retain individual frame times in ms. Compare medians, P95 and worst spikes. Report memory and visual tradeoffs separately. If available, run tools/frames.py from the library root. Otherwise sort ascending and take position ceil(0.95 × sample count), counting from one.
6. Keep the change if it meets the target without reducing readability. Flag uncertainty when differences sit within run-to-run variation. Restore diagnostic toggles. Make no FPS claims without measurements.

## Before you measure

Check that the game does not speed up with the monitor. If the outcome depends on FPS, fix the simulation step with game-mechanics first. Otherwise you are comparing two different games.

## Report

```text
Frame budget:           [ms at the target FPS]
Route and conditions:   [identical for A and B]
Median / P95 / max:     [A and B, three runs each]
Most expensive item:    [from the profiler, CPU or GPU]
Change and its cost:    [what you gain, what looks worse]
Confidence:             [outside or within run-to-run spread]
```
