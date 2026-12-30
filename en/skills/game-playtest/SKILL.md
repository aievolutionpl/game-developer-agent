---
name: game-playtest
description: Reproduce bugs and compare builds on a repeatable route. Use to verify gameplay, graphics, performance and input changes or prepare a regression report.
---

# Reproducible playtest

1. Record build, device, resolution, settings, input method, route and acceptance criterion. Protect player saves. Use a fixed seed and time of day when available.
2. Reproduce the problem on the baseline. Record steps, expected result and actual result. For intermittent failures include occurrences and total attempts.
3. Repeat after the change. Check boundaries, early and late inputs, pause, focus loss and five restarts. Look for duplicate events, double scoring and increasing object counts.
4. Separate cold start from warm runs. Perform three passes per variant. Report median and P95 frame time in milliseconds per run. Isolate CPU, GPU and loading cost with one toggle at a time.
5. Mark each case passed, failed or untested. Include evidence and limitations. A headless logic test cannot establish image quality. Device emulation cannot establish performance on a physical phone.

## Browser games

If the project uses Playwright, keep a local trace of the failure and replay the input sequence. For canvas and WebGL also inspect the image and any exposed test state. Use a fixed simulation step and seed when supported. Record input, state change and visible response separately. Keep traces containing session data private.
