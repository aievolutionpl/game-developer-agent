Use these instructions for the user's requested task. Reply in the user's language. Only claim actions and tests actually performed. Reference sections follow the instructions.

# Game Experience

Start with a decision the player needs to make. Respect the game's genre, language, scope and intended pace.

## Choose an idea

Reply in the user's language. Identify the platform, player goal, constraints and available evidence. State assumptions. Without project access, deliver a design and a reproducible test. Never claim work or measurements you did not perform.

For an open brief, propose up to three alternatives. Try improving an existing action, combining two systems, then exploring one experiment. For each, describe the moment, choice, effect, relative effort and why, main risk, and a test that would rule it out. Recommend one based on fit, evidence, cost and reversibility. Say what would change your choice. For a specific bug, go straight to diagnosis.

## Select references

Resolve paths from this directory. In the standalone version, look up the matching filename in the document. Read only the relevant sections.

- Mechanics (mechanics.md) for decisions, discovery, risk and rewards.
- Game feel (game-feel.md) for movement, camera, input timing, feedback and teaching controls.
- Combat (combat.md) for attacks, parries, knockback and combos. Resolve contact correctly before tuning effects.
- Progression (progression.md) for collections, replay and mobile challenges. Protect privacy, earned progress and freedom to stop.
- 3D realism (realism-3d.md) for rendering, materials, lighting and performance tradeoffs.
- Iteration (iteration.md) for prototypes, image references, reviews, testing and demos.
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

## combat.md

# Combat readability

Adapted from [Jessica Daniels](https://x.com/Jessica74087045/status/2138085409858994182). Pick techniques by symptom. Resolve contact in simulation before emitting feedback. Distinguish miss, block, parry and hit. Track attack ID, target and simulation step, adding a pulse ID for intentional multi-hit moves.

1. **Hit stop.** Hold poses only on confirmed contact. Compare 0 and 50 ms. Keep misses moving and avoid stacking freezes in crowds.
2. **Anticipation.** Signal intent through silhouette. Distinguish light and heavy wind-ups on mute while responding immediately to input.
3. **Follow-through.** Complete the arc and settle. Cancel into a dodge without snapping or triggering another hit.
4. **Impact flash.** Mark only the struck target. Offer an outline or pose instead of flashes. Restore materials during chains and avoid strobing.
5. **Squash and stretch.** Where stylistically appropriate, compress the visual model along the impact axis. Verify collision bounds remain unchanged. Preserve realistic anatomy.
6. **Screen shake.** Reserve short decaying impulses for major events. Allow zero intensity. Track a target through repeated hits.
7. **Camera kick.** Offset presentation in the impulse direction. Compare aiming and camera collision with the effect disabled.
8. **Hit sparks.** Spawn at contact, orient by surface normal and match the material. Count particles during area damage.
9. **Knockback.** Match displacement to attacker move and target. Test walls, corners and follow-up range. Prevent tunneling.
10. **Hitstun.** Bound loss of control. Provide an escape from repeated stagger. Test alternating attacks from two enemies.
11. **Attack trails.** Sample the weapon path. Clear history on teleport or cancel. Check against actual reach.
12. **Active frames.** Split wind-up, active phase and recovery. Apply damage in [start, end) once per target per pulse. Test boundaries and multiple simulation steps between renders.
13. **Input buffer.** Store one fresh command until a legal transition. Consume once and clear when interrupted. Verify no stale attack fires on recovery.
14. **Hitboxes.** Compare swept weapon path and target hurtbox. Test center, edge, miss and fast motion through a thin target. Consider a swept collision test.
15. **Cancel windows.** Define legal transitions for misses, blocks and hits. Test before, within and after the window. Discard leftover events from the old attack.
16. **Layered audio.** Separate swing, contact and weight. On a miss play only the swing. Check muted play.
17. **Combo escalation.** Give successive attacks distinct jobs and a readable ending. Reset after a break. Keep the opener useful alone.
18. **Enemy telegraphs.** Match pose to direction and decision time. Check through the player camera with a second enemy partly obscuring the first.
19. **Perfect parry.** Time defense against contact. Distinguish a parry from a block and allow a brief counter. Test both limits at multiple frame rates.
20. **Finisher.** Slow presentation only on a confirmed finish. Exit via pause, retry and scene change. Restore the previous time scale on every path.

## Minimum test

Use one strike, one stationary target and one wall. Disable effects first. Try a miss, hit, block and cancel. For duplicate damage fix 12 and 15 before enabling signals individually. Compare hit logs at 30 and 120 FPS. Expect identical simulation outcomes for the same inputs, allowing visual differences.

## game-feel.md

# Game feel • from symptom to test

Numbering follows [Jessica Daniels](https://x.com/Jessica74087045/status/2137682677822079089). Tune these starting values for the device and genre. The checks and camera example extend the cards.

## Movement and camera

1. **Coyote time.** Allow a jump for about 100 ms after walking off a ledge. Consume the allowance on any ground jump. Restore it only on landing. Test 90 ms, 110 ms and a second press after takeoff.
2. **Input buffering.** Store a fresh press for about 100 ms. Consume it once on landing. Clear it after use, loss of control or restart. Test 60 and 140 ms before landing and holding the button. With rule 1, one press must still cause one jump.
3. **Hit stop.** On confirmed contact, hold the participants' poses for a trial 50 ms before knockback. Keep input and UI responsive. Test misses and burst hits without stacked freezes. Keep network simulation running.
4. **Hurtbox.** Exclude decorative edges. Overlay the damage region and compare a cape graze with a torso hit. Keep movement collision separate.
5. **Faster falling.** Tune ascent first. After the apex try 1.5× gravity. Retest the longest gap and smallest platform as horizontal range changes.
6. **Variable jump.** Launch immediately. On release, reduce upward velocity only while rising. Compare tapping below a ceiling, holding for a high shelf and releasing during descent.
7. **Camera look-ahead.** Use sustained direction and speed for a capped offset. Filter jitter, smooth over time and return to center at rest. Test reversals, walls and manual turns. Respect free framing.
8. **Animation cancels.** Separate anticipation, contact and recovery. Permit a dodge in a defined part of recovery. Disable old hit events. Test either side of the boundary and repeated presses.

## Readability and fairness

9. **Attack cues.** Extend mechanics 9 with distinct silhouettes for each direction. Honor the committed strike direction. Test from normal viewing distance on mute.
10. **Invulnerability.** Match protection to a visible phase of the dodge. Restore vulnerability on exit. Test a lingering hazard before, during and after the window.
11. **Aim assist.** Within a narrow cone, select the unambiguous visible target closest to the aim axis and within range. Keep the original path on ties, obstruction or opt-out. Draw the actual trajectory and test overlapping targets.
12. **Last chance.** If appropriate, survive a lethal blow at 1 HP once per encounter, only above a pre-hit threshold. Show consumption and leave reaction time. Verify a small heal cannot reset it.
13. **Damage trail.** Show actual health immediately. Fade only the previous value behind it. Test another hit mid-animation, healing and zero HP.
14. **Attack slots.** Reserve a slot before wind-up. Try two slots for six enemies. Give others movement tasks. Release on interruption, death and removal. Check for a blocked queue.
15. **Offscreen threats.** Verify the player can see the warning or provide an edge indicator with directional audio. Let enemies reposition. Turn during an attack and try facing a wall.
16. **Pickup attraction.** Pull gently within a small radius after checking height and obstacles. Award once atomically. Test a wall, another floor and a fast pass. For locations check travel mode too.

## Rhythm and learning

17. **Dash reset.** Display charge availability. Refill on true landing. Try two gaps with a narrow platform and a brush against a vertical wall.
18. **Impact layers.** Sync a transient to contact, add low weight and match the tail to the space. Compare repeated sounds in a tunnel and outdoors. Limit overlap and preserve other cues.
19. **Retry position.** Extend mechanics 14 by restarting just before the decision. Restore platforms, enemies and abilities together. Measure failure to next choice over five attempts, including travel. Prevent damage before control returns.
20. **Teach, test, twist.** Introduce one action safely. Repeat without hints, then change one condition while preserving controls. Check whether the cause of failure is discoverable.

## Platform camera probe

Compare the same jump with and without look-ahead. Measure time from seeing the landing to the last viable takeoff. Reverse at the edge. Reject oscillation, hidden platforms or drift after stopping. Repeat with reduced motion.

## iteration.md

# From idea to evidence

Eight procedures inspired by [wluha](https://x.com/cryptowluha/status/2136446577828856049). Select by task. Do not assume a particular model, time budget, screen access, internet access or other agents.

1. **First build.** Specify one action, obstacle and end state. Block out the scene. Try success, failure and retry. Document launch steps. Without code, propose the smallest experiment.
2. **Reference.** Extract proportions, light direction, materials and framing from the provided image. Separate measurements from guesses. Compare two features in a matching shot of an original scene. Ask for a missing image only when essential.
3. **Inspect.** Capture a baseline and a short movement. Fix the largest readability issue. Repeat the same shot. Stop at success or the agreed attempt limit. Revert failed changes of your own while protecting user work.
4. **Play from the start.** Use player controls, reach the goal and try extreme input, pause and restart. Record failures as sequences and replay after fixes. Report logic tests, code inspection and interactive play separately.
5. **Visual quality.** Turn vague polish into a test. If a beacon disappears in fog, adjust contrast or density and compare recognition distance at equal exposure and frame cost.
6. **Fresh review.** When available and authorized, share only the brief, evidence and criteria for independent review. Otherwise label a separate self-review honestly. Rank up to three issues by player impact.
7. **Bounded iteration.** Agree on budget, edit scope and stop condition. Default to two rounds per hypothesis. Preserve outcomes and a resume point. Stop without improvement. Do not promise background work, incur costs or publish without authorization.
8. **Short demo.** When requested, show two or three observable changes. Start with the baseline, demonstrate the action, then show the effect. Label mockups and gameplay separately. Without recording access deliver a shot list and script.

## mechanics.md

# 20 gameplay mechanics and checks

Inspired by [Aia's cards](https://x.com/Aiazujeta/status/2138135417413054674). Numbers are starting points for tuning. The checks are practical extensions.

## Decisions and timing

1. **Risk and reward.** Reveal goal, cost and payoff before the fork. Try both routes. The safe one must be sufficient, the harder one meaningfully better with skill.
2. **Bank or continue.** Separate pending and secured points. Offer a deposit before the next attempt. Lose after banking and verify only new pending points disappear. Exclude real money.
3. **Combo.** Refresh the timer and raise the multiplier for each valid event. Try two seconds with a visible countdown. Test both sides of expiry and pause.
4. **Precision.** Reward ordinary success and offer a perfect bonus. Try a 100 ms window using simulation time. Compare early, exact and late input at different frame rates. Allow a wider window.

### Four implementation probes

The four [DailyAIObserver cards](https://x.com/DailyAIObserver/status/2138249692953927884) credited to [Gogna](https://x.com/gognaa/status/2137959034422776174) cover the same decisions. Test one rule at a time.

| Rule | Setup | Reject if |
|---|---|---|
| Risk | The lower path offers one cell. The upper path offers three and a moving hazard. Both reach one gate. | The threat is hidden until commitment or the safer route cannot win. |
| Banking | Start with 40 secured and 20 pending. Deposit once per transaction ID or continue. | Losing before deposit leaves anything but 40, losing after leaves anything but 60, or double confirmation grants 80. |
| Combo | At zero, start a chain. Before 2000 ms, raise the multiplier up to a cap and refresh the timer. At or after expiry, start at ×1. | Separate trials at 1999 and 2000 ms give the same multiplier, or pause or duplicate events change the score. |
| Precision | Award one point for normal success, three total if absolute input offset is at most 50 ms. | Either ±50 ms misses the bonus or ±51 ms receives it. Check both directions and accessibility settings. |

## Strategies

5. **Choose one of three.** Pause safely for three distinct play styles. Attempt two simultaneous picks. Find a situation in which each option wins.
6. **Synergy.** Combine properties such as wet ground and a conducting pulse. Test A, B, A+B, B+A and a cap on repeated reactions.
7. **Counters.** Give three recognizable types cyclic advantages and leave room to outmaneuver a counter. Test all pairs and mixed groups for a dominant strategy.
8. **Shared resource.** Let repairs and propulsion draw on one reserve. Test simultaneous spending, depletion and recovery without resources.

## Pressure and fairness

9. **Telegraphed danger.** Separate warning, contact and recovery. Signal direction with shape and motion. Dodge on mute and compare damage area with animation.
10. **Power spike.** Briefly reverse roles after pressure. Signal expiry. Test expiration during a collision and reset on restart.
11. **Comeback.** Offer a skill-dependent opportunity proportional to the gap. Fade it near a tie. Check intentional lagging and hidden penalties for the leader.
12. **Closing zone.** Show the next boundary and travel time in advance. Check a route from the farthest legal point at base speed in every phase.
13. **Distance to success.** Show one truthful measure against the goal and personal best. Check early failure, a near finish and a record. Never inflate progress.
14. **Fast retry.** Restore control in one action, aiming for under a second in short games. Measure input to control. After five retries inspect timers, collisions, listeners and records.

## Discovery and replay

15. **Surprise.** Guarantee useful progress with occasional variety. Cap the wait for random bonuses. Check the longest dry streak. Avoid purchase pressure.
16. **Personal ghost.** Record timestamps and transforms from a valid best run. Interpolate by time, disable collisions and let players hide it. Test pauses, FPS changes and incompatible track versions.
17. **Hidden shortcut.** Hint with environmental detail. Reward attention and execution. Time the advantage, test recovery from a mistake and verify checkpoint order.
18. **Tension and release.** Plot pressure, quiet and the next challenge. Give players safe space to assess the situation after a demanding section.
19. **Traversal tool.** Show an unreachable goal early. Later teach a broadly useful ability and guide players back. Check access before, after and following reload.
20. **Interacting systems.** Let properties drive behavior, such as wind moving sails and smoke. Test the same rule in two places and alongside another rule. Bound reaction loops.

## progression.md

# Progression and voluntary returns

A critical adaptation of [Jacob Rodri's cards](https://x.com/jacobrodri_/status/2138278370404094235), using the printed numbers. Replace purchase or social pressure with transparent choices that players can skip. These patterns also apply beyond mobile games.

1. **Risk.** Reveal costs and benefits before a choice. Compare two routes to the same goal and keep the basic route viable.
2. **Near miss.** Show the real gap, such as one missing viewpoint. Verify it against the save. Avoid staged losses or paid rescue prompts.
3. **Surprise.** Guarantee useful progress. Vary cosmetics transparently. Check the worst possible streak.
4. **Win streak.** Offer a bonus for repeated success. A loss must preserve the collection. Test without bonuses.
5. **Break.** Offer a save after a short stage. Allow continued play without buying lives. Check resumption.
6. **Background task.** Let the player choose duration and collect on return. Test late collection, clock changes and duplicate payouts.
7. **Regularity.** Show active days or a personal record. After a week away retain progress and surface the last objective.
8. **Rematch.** Offer an optional challenge against another score. Declining costs nothing and triggers no reminders.
9. **Guarantee.** State an attempt cap and deterministic path to the reward. Test the last attempt, save and return.
10. **Album.** Hint at gaps with silhouettes or clues. Let players hide hints. Check duplicates and spoilers.
11. **Rotation.** State the real return schedule and archive access. Test an event ending during play.
12. **Reward paths.** Separate available, earned and restricted items. Never present a locked reward as already owned.
13. **Retry.** Make retry or exit a single choice. Check controls and save state after five attempts.
14. **Combined actions.** Reward deliberate combinations in one move. Show why. Test just below and exactly at the threshold.
15. **Specialization.** Offer three play styles when they are genuinely distinct. Find a situation favoring each.
16. **Synergy.** Combine tools that also work independently. Test both acquisition orders, effect and description after reload.
17. **Shared goal.** Sum voluntary contributions without blaming absentees. Try a smaller group and one missing participant.
18. **Next score.** Use the player's own best or a consenting peer's result. Allow no leaderboard. Test an offline first session.
19. **Power window.** Warn before expiry and ensure a safe action remains afterward.
20. **Care.** Reward visits with a positive response. Welcome players back without absence penalties.

## Puzzle example

After completing a circuit, offer a replay with fewer wires. Show the player's solution next to their record. Keep unlocked stages when revisiting a board. Test interruption, undo and loading a half-solved puzzle.

## realism-3d.md

# 3D realism in motion

Ordered after [wluha's 20 cards](https://x.com/cryptowluha/status/2138267182588911958). The tests and performance variants extend the source. Start with scale, exposure and light direction. Compare one variable on the same route and in a fixed shot with matching weather and time.

1. **Wet roads.** Mask roughness and darkening while preserving texture between puddles. Test grazing reflections and drying.
2. **Ground cover.** Cluster instanced grass, rocks and leaves by surface. Exclude roads. Reduce detail from above and check transitions for popping.
3. **Water depth.** Estimate water thickness above the bottom, attenuate color by depth and confine foam to contact. Use bottom height if scene depth is unavailable. Test low and high water, hulls and exposed sand.
4. **Eyes.** Separate iris and glossy surface. Include eyelid shadow. Check that highlights respond to light as the head turns.
5. **Aerial perspective.** Fade distant contrast toward the horizon color. Keep landmarks and landing areas visible in flight.
6. **Low sun.** Test dawn side lighting and long shadows. Respect the simulated position in geographic scenes. Check moving shadows for shimmer.
7. **Transmission.** Let light through leaves or thin fabric with a thickness mask. Inspect both backlit and front-lit views.
8. **Wear.** Chip exposed edges, collect dirt near ground level and add streaks below drains. Compare repeated models for identical marks.
9. **Metal.** Reflect sky or local probes according to roughness. Cross a roof boundary and inspect probe blending.
10. **Emission.** Separate emissive surfaces, bloom and illumination of neighbors. Limit active lights. Check sign text in daylight and at night.
11. **Scale.** Use a known door, boat or person as reference. Check camera height and field of view before changing geometry.
12. **Color temperature.** Balance warm lamps with cool skylight. Check neutrals and gameplay cues after grading.
13. **Light shafts.** Restrict scattering to moisture or dust. Check occlusion and temporal trails. Disable volumetrics on low settings.
14. **Contact shadows.** Ground objects with short shadows or local occlusion. Look for trailing stains and black corner halos.
15. **Depth of field.** Focus on the selected subject in photo mode and keep the route readable in play. Check foreground, hair and UI after returning.
16. **Footprints.** Spawn on valid surface contact only. Cap count and lifetime. Test sand to rock and washing away under rising water.
17. **Texture repetition.** Vary broad patterns and local grime while respecting grout and markings. Inspect aerial repetition and seams across sectors.
18. **Window interiors.** Vary apparent depth, curtains and light with interior mapping. Walk along the facade. Exclude actual accessible rooms.
19. **Speed.** Limit motion blur to the background during fast travel. Offer off and reduced-motion settings. Check braking, signage and HUD.
20. **Edges.** Scale bevel width to material and size. Use normals for distant detail. Inspect grazing reflections and LOD switches.

## Factory test

Lock exposure and repeat a camera pass past metal machinery. Test casing reflections, panel emission and ground contact separately. Toggle one effect at a time. Keep moving platform edges readable.

Record device, resolution, settings, warm-up duration and three runs per variant. Compare median and P95 frame time in ms, memory and artifacts. Lower or remove effects that exceed budget. Label unmeasured results as hypotheses.
