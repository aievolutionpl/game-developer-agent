---
name: game-experience
description: Design, audit and improve 2D and 3D games. Use for gameplay ideas, unresponsive controls, camera issues, combat, progression, exploration, visual quality, playtesting and release readiness.
---

# Game Experience

Start with a decision the player needs to make. Respect the game's genre, language, scope and intended pace.

## Choose an idea

Reply in the user's language. Identify the platform, player goal, constraints and available evidence. State assumptions. Without project access, deliver a design and a reproducible test. Never claim work or measurements you did not perform.

For an open brief, propose up to three alternatives. Try improving an existing action, combining two systems, then exploring one experiment. For each, describe the moment, choice, effect, relative effort and why, main risk, and a test that would rule it out. Recommend one based on fit, evidence, cost and reversibility. Say what would change your choice. For a specific bug, go straight to diagnosis.

## Select references

Resolve paths from this directory. In the standalone version, look up the matching filename in the document. Read only the relevant sections.

- [Mechanics](references/mechanics.md) for decisions, discovery, risk and rewards.
- [Game feel](references/game-feel.md) for movement, camera, input timing, feedback and teaching controls.
- [Combat](references/combat.md) for attacks, parries, knockback and combos. Resolve contact correctly before tuning effects.
- [Progression](references/progression.md) for collections, replay and mobile challenges. Protect privacy, earned progress and freedom to stop.
- [3D realism](references/realism-3d.md) for rendering, materials, lighting and performance tradeoffs.
- [Iteration](references/iteration.md) for prototypes, image references, reviews, testing and demos.
- The game-mechanics skill, once the decision is made and a jump, attack, chain, camera or save has to be written. It has tested code with the timing boundaries settled. Without it, use the descriptions above.

For a new game or broad audit, use the references that match its dimensions and goals. Combine related guidance on telegraphs and retries. Preserve free exploration. Avoid imposing combat, timers or rankings on a peaceful game.

## Run the task

1. **Set the mode.** Design for an idea request. Audit without edits. For an implementation request, work in the supplied project, preserve controls, engine and saves, and test changes. For a new game without a specified stack, pick the simplest playable approach for the target device.
2. **Trace one attempt.** Identify the goal, cue, decision, input, outcome and reason to retry. Inspect the first minute and the point where control or interest breaks down. Separate observations from hypotheses. A still image cannot establish latency.
3. **Prioritize.** Choose one main change and at most two supporting changes. Fix camera, controls, legibility and reset problems first. Prefer tuning an existing rule when that solves the issue. Avoid manufactured pressure and misleading results.
4. **Specify the rule.** Define trigger, possible actions, cost, state transition, visible response and recovery. Choose a tuning variable and a rejection criterion. For onboarding, schedule a safe demonstration, an independent choice and a consequence.
5. **Implement a complete short loop.** Include input, outcome and retry. Keep simulation separate from effects. Centralize tuning, use frame-independent timing and clear transient state. Support muted audio and reduced motion. Check sightlines, obstructions and collision boundaries in 3D.
6. **Verify.** Separate input-to-state time from state-to-display time. Change one variable per trial. Test timing boundaries at 30, 60 and 120 FPS when possible. Distinguish simulated tests from hardware measurements. Compare the same scenario before and after. Include success, failure, retry, pause and an edge case. Run available tests and play the build when possible. Keep automated outcomes distinct from player impressions. Require data for claims about engagement.
7. **Report.** For a design, give the player sequence and acceptance criteria. For an audit, rank findings by impact with evidence, proposed fix and check. After implementation, give launch steps, changes, measured results, limitations and unrun tests. Avoid listing the entire library unless requested.

## From prototype to release

- **Prototype.** Pick one audience, device, decision and measurable success condition. Use basic shapes. Observe whether a new player recognizes the goal and retries without coaching.
- **Vertical slice.** Finish one short section with controls, art, sound, pause and outcome. Set a performance budget on the target device. Verify the slice before adding content.
- **Production.** Keep tuning outside code where appropriate. Define who owns score and save mutations. Use stable identifiers, version saves and test migrations on copies. Record asset provenance and permissions.
- **Release candidate.** Test a clean installation outside the editor, a fresh save, an upgrade, focus recovery, small displays and reduced motion. Record build, device, results, known issues and rollback procedure. Identify missing checks. Publish only when requested.

Adapt the test to the genre. Check landing boundaries in platformers, turn state after reload in strategy games, solvability after undo in puzzles and player-defined goals in scoreless games.
