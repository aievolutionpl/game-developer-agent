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
