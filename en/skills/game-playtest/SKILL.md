---
name: game-playtest
description: Reproduce game bugs and confirm fixes on a repeatable route. Use after every change to a game, for bugs that appear only sometimes, for regression reports, and to drive a browser game with scripted input.
---

# Reproducible playtest

The goal is simple. Someone else should be able to take your report and see what you saw.

1. Record build, device, resolution, settings, input method, route and acceptance criterion. Protect player saves. Use a fixed seed and time of day when available.
2. Reproduce the problem on the baseline. Record steps, expected result and actual result. For intermittent failures include occurrences and total attempts.
3. Repeat after the change. Check boundaries, early and late inputs, pause, focus loss and five restarts. Look for duplicate events, double scoring and increasing object counts.
4. Separate cold start from warm runs. Perform three passes per variant. Report median and P95 frame time in milliseconds per run. Isolate CPU, GPU and loading cost with one toggle at a time.
5. Mark each case passed, failed or untested. Include evidence and limitations. A headless logic test cannot establish image quality. Device emulation cannot establish performance on a physical phone.

## Browser games

If the project uses Playwright, keep a local trace of the failure and replay the input sequence. For canvas and WebGL also inspect the image and any exposed test state. Use a fixed simulation step and seed when supported. Record input, state change and visible response separately. Keep traces containing session data private.

### Test hook

An agent that clicks on a picture and waits is measuring its own delay, not the game. Give the game a small hook, available only in development builds or behind a URL parameter. Keep this shape.

```js
window.__game = {
  state: () => ({ status, x, y, hp, score, elapsed }), // plain data, no engine objects
  input: (keys) => {},      // { right: true, jump: false }, buttons stay held until changed
  start: () => {},          // a fresh attempt with a fixed seed
  frame: (ms) => {},        // move the game forward by this much time
  manual: false,            // true stops the normal loop, only frame() advances time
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
