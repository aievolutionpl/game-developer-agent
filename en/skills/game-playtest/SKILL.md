---
name: game-playtest
description: Play a game, look at it and improve it in a build, play, fix loop. Use whenever you build or change a game, before saying that it works, and also for bugs that appear only sometimes, for regression reports, and to drive a browser game with scripted input and screenshots.
---

# Play it before you say it works

Code that runs is not a game yet. Only playing shows that the jump is too low, the enemy blends into the background and the exit is off screen.

`SKILL` means the folder of this skill.

## Build, play, fix

1. **Write expectations before building.** Three to six sentences about what the player will do and see. Turn them into `plan.json`. The plan should fail on the old code.
2. **Build the smallest version** that could satisfy those sentences.
3. **Play.** The tool opens the game, presses buttons, checks state and takes screenshots. It needs Node 22 and Chrome or Edge. It installs nothing.

   ```bash
   node SKILL/scripts/play.mjs game-folder --plan plan.json --out playtest/01
   ```

4. **Open `playtest/01/sheet.png` and look at it.** The tool finds errors, missing files, empty or black pictures and failed expectations. It cannot find ugly or boring. Ask whether a stranger would know after two seconds who they are, where to go and what to avoid.
5. **Pick the single worst problem.** The order is crash, control, camera, readability, goal, and looks last. Write it down in one sentence and fix it.
6. **Play the same plan into a new folder** and compare both sheets. If it got worse, undo the change.

Stop when the plan passes and two looks in a row show nothing that gets in the way of playing. Also stop after five rounds, or when the same problem returns a second time. Then say what is left. Never change the plan just to make it pass.

If you may use a second agent, give it only the screenshots and controls, without code or the list of expectations. An author sees what they meant to build. In the [Play2Code study](https://arxiv.org/abs/2605.28258) a loop with an independent player met 14.6 percentage points more requirements than an ordinary coding agent.

### Plan

```json
{ "steps": [
  { "do": "start" },
  { "wait": 300 },
  { "shot": "opening" },
  { "hold": ["right"], "ms": 900 },
  { "expect": "state.x > 200", "why": "The player runs right" },
  { "tap": "jump", "ms": 200 },
  { "expect": "state.y < 500", "why": "The player leaves the ground" },
  { "shot": "jump" },
  { "repeat": 5, "steps": [{ "do": "start" }] },
  { "expect": "state.score === 0", "why": "Restart clears the score" }
] }
```

| Step | What it does |
|---|---|
| `hold`, `tap` | hold or press buttons for `ms` |
| `wait` | move game time forward |
| `shot` | a screenshot with a caption |
| `expect` | a condition on data from `state()`, `why` explains it to a person |
| `do` | `start` or your own code on the page |
| `click` | a selector or a point `[x, y]` |
| `repeat` | repeat `steps` |

Without a plan the tool presses common keys and takes six screenshots. Add your own keys to the plan, for example `"keys": { "jump": "ArrowUp" }`. Results go to `report.json`. Exit code 0 means no problems, 1 means problems were found, 2 means the game could not be opened.

Export a Godot or Unity game to the browser, or run the same loop inside your engine. The order matters, not the tool.

## Reproducible comparison

The goal is simple. Someone else should be able to take your report and see what you saw.

1. Record build, device, resolution, settings, input method, route and acceptance criterion. Protect player saves. Use a fixed seed and time of day when available.
2. Reproduce the problem on the baseline. Record steps, expected result and actual result. For intermittent failures include occurrences and total attempts.
3. Repeat after the change. Check boundaries, early and late inputs, pause, focus loss and five restarts. Look for duplicate events, double scoring and increasing object counts.
4. Separate cold start from warm runs. Perform three passes per variant. Report median and P95 frame time in milliseconds per run. Isolate CPU, GPU and loading cost with one toggle at a time.
5. Mark each case passed, failed or untested. Include evidence and limitations. A headless logic test cannot establish image quality. Device emulation cannot establish performance on a physical phone.

## Test hook

If the project uses Playwright, keep a local trace of the failure and replay the input sequence. For canvas and WebGL also inspect the image and any exposed test state. Use a fixed simulation step and seed when supported. Record input, state change and visible response separately. Keep traces containing session data private.

An agent that clicks on a picture and waits is measuring its own delay, not the game. Give the game a small hook, available only in development builds or behind a URL parameter. Keep this shape.

```js
window.__game = {
  state: () => ({ status, x, y, hp, score, elapsed }), // plain data, no engine objects
  input: (keys) => {},      // { right: true, jump: false }, buttons stay held until changed
  start: () => {},          // a fresh attempt with a fixed seed
  frame: (ms) => {},        // move the game forward by this much time
  manual: false,            // true stops the normal loop, only frame() advances time
  ready: true,              // false while models and textures are loading
};
```

Order of a test. Set `manual` to true, call `start`, give input, advance time, read state. Compare state with an expected value and look at the picture separately. If the game uses the game-mechanics kit, recorded inputs also run without a browser through `replay`.

Test the test. Switch the fix off and make sure the check fails. A check that always passes guards nothing.

## Report

```text
Build and device:     [commit, browser or hardware, resolution]
Steps:                [inputs with timing, or a recording file]
Expected / actual:    [values]
Frequency:            [x of y attempts]
Passed:               [list with evidence]
Failed:               [list with evidence]
Not run:              [list with reasons]
```
