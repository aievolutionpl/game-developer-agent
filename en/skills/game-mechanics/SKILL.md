---
name: game-mechanics
description: Read before answering or writing code when damage varies between computers, a jump fails at a ledge, parry feels random, a combo breaks, a save disappears, or a game behaves differently at 30 and 144 FPS. Contains tested code for jump, coyote time, input buffer, attack, hitbox, parry, combo, score banking, save file, camera, screen shake, seeded RNG and fixed timestep, with ports for Godot, Unity, Phaser and Three.js.
---

# Game Mechanics

Take a proven rule instead of writing one from scratch. Most mechanics bugs live at the boundaries. A swing counts twice, a jump depends on FPS, a combo keeps running during pause. The kit in `scripts/kit.mjs` settles those boundaries, and `scripts/kit.test.mjs` covers them.

## Pick a rule by symptom

| The player says | Kit function | Start with | The test that settles it |
|---|---|---|---|
| “I pressed jump and fell off the ledge” | `createJump` | `coyoteMs` 100 | 90 ms works, 110 ms does not |
| “I pressed just before landing and nothing happened” | `createJump` | `bufferMs` 100 | 60 ms works, 140 ms does not |
| “Sometimes the game misses a quick press” | `createInput` | `sample` once per step | a tap between two steps works once |
| “Every jump is the same height” | `createJump` | `cutFactor` 0.5 | a tap peaks lower than a hold |
| “One hit takes my whole health bar” | `createAttack` | 60 / 90 / 180 ms | one hit per target at 30 and 120 Hz. Pass `tickMs` when the game does not run at 120 Hz |
| “Parry feels random” | `resolveContact` | `parryMs` 110 | one result per contact, both boundaries |
| “My attack is ignored near the end of the last one” | `createBuffer` | 120 ms | the command fires once, then expires |
| “They all hit me at once” | `createTokens` | 1 or 2 slots | the slot returns on death. An attacker repeats `acquire` every step, or the lease runs out |
| “Bullets pass through walls” | `sweep` | the whole path | a thin wall at top speed |
| “My chain breaks early or never ends” | `createCombo` | 2000 ms | 1999 ms extends, 2000 ms resets. A respawned enemy needs `forget` or a new id |
| “Losing takes the wrong points” | `createBank` | transaction id | 40 stays, 60 after banking, never 80 |
| “Perfect timing is unfair” | `timingGrade` | ±50 ms | ±50 yes, ±51 no, `assist` widens it |
| “The drop never comes” | `createPity` | limit 10 | the worst streak ends at the limit |
| “The camera shows what is behind me” | `createLookAhead` | 140 px | returns to zero after stopping |
| “The screen shake makes me sick” | `createShake`, `createHitStop` | strength 0 to 1 | same game result at strength 0 |
| “The game speeds up on a better monitor” | `createLoop`, `damp` | 120 Hz | same result at 30, 60 and 144 FPS |
| “The update wiped my save” | `createSave` | version 1 | an old, a corrupt and a newer file |
| “I want to race my best run” | `createGhost` | sample every 50 ms | the ghost refuses another track version |

## Put it in the game

1. **Look for an existing rule.** Search the project before adding anything. Two jump buffers in one game are worse than none. If a rule exists and only its boundary is wrong, fix it in place.
2. **Write the test before the code.** Take it from the last column. It has to fail on the current version. If it passes, you are looking in the wrong place.
3. **Bring over only what you need.** In a JavaScript project copy `scripts/kit.mjs`, or one export with the helpers at the top of the file. For another engine read the [ports](references/engines.md) and rewrite the logic, keeping parameter names and boundaries.
4. **Connect it in one place.** Each entry in the [recipes](references/recipes.md) gives the call order, the trap and a check. Open only the one you use.
5. **Show evidence.** Run `node --test` on the kit and the test from step 2. Play the same inputs through `replay` at 30, 60 and 144 FPS. If you could not run the code, say so.

## Four rules that hold it together

- **Simulation time, not the clock.** Every function takes `now` in milliseconds from the game loop. System time keeps running during pause and breaks chains, attacks and replays.
- **Windows are half open.** A 100 ms window covers 0 to just under 100. Two neighbouring windows are never active together. `timingGrade` is the exception, its limits count as inside.
- **One input, one effect.** A press, a hit and a payout are used up the first time. That is why targets, impulses and transactions have ids.
- **Effects never decide.** Shake, hit stop and sound read events. Deleting the whole visual layer must not change the result.

## What to hand back

```text
Symptom and cause:      [one sentence, with the place in the code]
Rule and parameters:    [function, values, why these]
Files changed:          [list]
Test before / after:    [command, result on the old and new version]
30 / 60 / 144 FPS:      [match, differ or not checked]
For a person to tune:   [parameter and range]
```

For every rule working together, see [the Factory game](https://github.com/aievolutionpl/game-developer-agent/tree/main/demo). Its logic, free of graphics, is in `demo/sim.mjs`.

The kit does not replace human judgement. A test can confirm that a window lasts 100 ms. Whether the jump feels good is decided by someone holding the controller.
