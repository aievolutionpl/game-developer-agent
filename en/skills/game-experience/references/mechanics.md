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
