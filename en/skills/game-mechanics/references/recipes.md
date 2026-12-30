# Recipes

Twelve ways to connect `kit.mjs`. Each one has the call order, the trap and a check. The fixed step approach follows [Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/), and frame independent smoothing follows [Rory Driscoll's write-up](https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/). Starting values are suggestions to tune.

1. **Fixed step.** The simulation always advances in 1/120 s steps. The picture is drawn as often as the monitor allows.

   ```js
   const loop = createLoop({ hz: 120, update: ({ now, dt }) => game.step(input, now, dt), render: draw });
   let last = performance.now();
   requestAnimationFrame(function tick(t) { loop.frame(t - last); last = t; requestAnimationFrame(tick); });
   ```

   Trap. A press and release between two steps disappears if you only read key state. Keep the press until the next step. Check. Hide the tab for a minute and return. The game should continue from the pause, not catch up a minute.

2. **Jump.** Collisions from the last step first, then the decision, then movement.

   ```js
   const r = jump.step({ now, grounded: p.grounded, pressed, held });
   if (r.jump) p.vy = -JUMP_SPEED;
   if (r.cut && p.vy < 0) p.vy *= jump.cutFactor;
   ```

   Trap. Without `clear()` on death the player jumps right after respawning. Check. Press jump, die within 100 ms and look at the first frame back.

3. **Attack.** `start` begins the phases, `hit` answers a contact.

   ```js
   if (pressed && attack.start(now)) emit('swing');
   for (const e of enemies) if (overlap(blade, e) && attack.hit(e.id, now)) damage(e);
   ```

   Trap. A hit list cleared every frame brings the bug back. Check. Hold an enemy inside the blade for the whole active phase and count hits at 30 and 120 Hz.

4. **Defence.** Store the moment guard was pressed, not only its state.

   ```js
   if (guarding && guardAt === -Infinity) guardAt = now;
   if (!guarding) guardAt = -Infinity;
   const result = resolveContact({ now, guardAt, guarding, invulnerable });
   ```

   Trap. If `guardAt` is never reset, tapping guard parries everything. Check. Guard 109 ms before contact parries, 110 ms before contact blocks.

5. **Attack queue.** An enemy asks for a slot before the wind-up, not before the strike.

   ```js
   if (inRange && tokens.acquire(enemy.id, now)) enemy.attack.start(now);
   if (enemy.dead || enemy.stunned) tokens.release(enemy.id);
   ```

   Trap. An enemy killed mid swing keeps its slot. The `leaseMs` lease repairs that eventually, but release it at once. Check. Kill the attacker and measure when the next one attacks.

6. **Chain and bar.** Draw the bar from `remaining`, without a second timer.

   ```js
   const times = combo.hit(pickup.id, now);
   if (times) bank.add(10 * times);
   bar.width = combo.remaining(now) * 100 + '%';
   ```

   Trap. A separate bar animation drifts away from the rule after a pause. Check. Pause halfway through a chain for 5 s and return.

7. **Points at risk and points secured.** Banking gets its own id, losing clears only the rest.

   ```js
   terminal.onUse = () => bank.bank(`${terminal.id}:${visit}`);
   onDeath = () => bank.lose();
   ```

   Trap. An item collected but not secured must return to the map, a secured one must not. Otherwise players farm points by dying. Check. Bank, die, then go back for the same item.

8. **Guaranteed reward.** Save the miss count and the random state with the game.

   ```js
   const pity = createPity({ chance: 0.1, limit: 10, rng, misses: save.misses });
   label.textContent = `Guaranteed in ${pity.guaranteedIn}`;
   ```

   Trap. A save without `rng.state` invites reloading until it works. Check. Set the chance to 0 and count attempts. No paid rolls.

9. **Camera.** Look ahead first, then smoothing, then level limits and shake.

   ```js
   const goal = player.x + look.step(player.vx, dt) - view.w * 0.42;
   cam.x = clamp(damp(cam.x, goal, 9, dt), 0, level.w - view.w);
   ```

   Trap. `lerp(a, b, 0.1)` on every frame gives a different camera at 60 and 144 FPS. Check. Change direction quickly at a platform edge. The landing spot should stay in view.

10. **Impact.** Hit stop freezes animation, shake moves the picture. The simulation keeps running.

    ```js
    onHit = () => { stop.add(60); shake.add(0.3); };
    animate(stop.step(dt));
    const offset = shake.step(now, dt);
    ```

    Trap. Stopping the whole loop drops inputs and desynchronises online play. Check. Compare the saved game state with and without effects. They must be identical. Use strength 0 when the system asks for reduced motion.

11. **Ghost of your best run.** Record in run time, play back in the same run time.

    ```js
    ghost.record(run.elapsed, player.x, player.y);
    const g = rival.at(run.elapsed);
    ```

    Trap. Editing the level without changing `track` sends the ghost through walls. Check. Load a recording from an old track version. `load` should return false.

12. **Save file.** Reading never overwrites a file it does not understand.

    ```js
    const result = saves.read(storage.getItem(KEY));
    if (!result.ok) return showRecovery(result.reason, result.text);
    ```

    Trap. Saving a blank starting state after a failed read erases the player's progress. Check. Supply a save from the previous version, one cut in half and one from the future. Each should give a different, clear answer.
