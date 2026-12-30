# Factory • one playable minute

A maintenance robot needs one cell to open a gate. The lower path is safe. The upper path has three cells and a moving press. This is the design and its test plan. Play the finished version in the [demo](../demo/index.html), or read its rules without graphics in [sim.mjs](../demo/sim.mjs).

| Beat | Build | Check |
|---|---|---|
| Learn | A short jump over a forgiving floor | Recover after a missed jump without coaching |
| Choose | Show both routes and cycle the press before commitment | See the hazard on mute and without color cues |
| Resolve | Put a checkpoint before the choice | Win either way and keep both options after failure |
| Replay | Offer a moving platform after the first win | Declining preserves the result |

## Try one experiment per build

- **Risk.** Ask a first-time player what each route offers before jumping. Improve framing if the answer is unclear.
- **Banking.** Confirm a deposit twice and reload after confirmation. Award it exactly once.
- **Combo.** Use simulation time. Compare the generator just before and exactly at expiry.
- **Timing.** Keep a normal jump sufficient. Explain the bonus and test wider timing windows.

[Thresholds and expected values](skills/game-experience/references/mechanics.md) · [Movement tests](skills/game-experience/references/game-feel.md)

## Acceptance record

Record build, device, steps, expected and observed outcomes for both routes, five retries, accessibility checks and baseline vs candidate frame times. Start each case as untested. Keep interactive tests untested when you have only inspected code.
