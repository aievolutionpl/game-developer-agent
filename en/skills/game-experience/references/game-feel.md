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
