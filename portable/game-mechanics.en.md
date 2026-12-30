Use these instructions for the user's requested task. Reply in the user's language. Only claim actions and tests actually performed. Reference sections follow the instructions.

# Game Mechanics

Take a proven rule instead of writing one from scratch. Most mechanics bugs live at the boundaries. A swing counts twice, a jump depends on FPS, a combo keeps running during pause. The kit in `scripts/kit.mjs` settles those boundaries, and `scripts/kit.test.mjs` covers them.

## Pick a rule by symptom

| The player says | Kit function | Start with | The test that settles it |
|---|---|---|---|
| “I pressed jump and fell off the ledge” | `createJump` | `coyoteMs` 100 | 90 ms works, 110 ms does not |
| “I pressed just before landing and nothing happened” | `createJump` | `bufferMs` 100 | 60 ms works, 140 ms does not |
| “Sometimes the game misses a quick press” | `createInput` | `sample` once per step | a tap between two steps works once |
| “Every jump is the same height” | `createJump` | `cutFactor` 0.5 | a tap peaks lower than a hold |
| “One hit takes my whole health bar” | `createAttack` | 60 / 90 / 180 ms | one hit per target at 30 and 120 Hz. Pass `tickMs` when the game does not run at 120 Hz |
| “Parry feels random” | `resolveContact` | `parryMs` 110 | one result per contact, both boundaries |
| “My attack is ignored near the end of the last one” | `createBuffer` | 120 ms | the command fires once, then expires |
| “They all hit me at once” | `createTokens` | 1 or 2 slots | the slot returns on death. An attacker repeats `acquire` every step, or the lease runs out |
| “Bullets pass through walls” | `sweep` | the whole path | a thin wall at top speed |
| “My chain breaks early or never ends” | `createCombo` | 2000 ms | 1999 ms extends, 2000 ms resets. A respawned enemy needs `forget` or a new id |
| “Losing takes the wrong points” | `createBank` | transaction id | 40 stays, 60 after banking, never 80 |
| “Perfect timing is unfair” | `timingGrade` | ±50 ms | ±50 yes, ±51 no, `assist` widens it |
| “The drop never comes” | `createPity` | limit 10 | the worst streak ends at the limit |
| “The camera shows what is behind me” | `createLookAhead` | 140 px | returns to zero after stopping |
| “The screen shake makes me sick” | `createShake`, `createHitStop` | strength 0 to 1 | same game result at strength 0 |
| “The game speeds up on a better monitor” | `createLoop`, `damp` | 120 Hz | same result at 30, 60 and 144 FPS |
| “The update wiped my save” | `createSave` | version 1 | an old, a corrupt and a newer file |
| “I want to race my best run” | `createGhost` | sample every 50 ms | the ghost refuses another track version |

## Put it in the game

1. **Look for an existing rule.** Search the project before adding anything. Two jump buffers in one game are worse than none. If a rule exists and only its boundary is wrong, fix it in place.
2. **Write the test before the code.** Take it from the last column. It has to fail on the current version. If it passes, you are looking in the wrong place.
3. **Bring over only what you need.** In a JavaScript project copy `scripts/kit.mjs`, or one export with the helpers at the top of the file. For another engine read the ports (engines.md) and rewrite the logic, keeping parameter names and boundaries.
4. **Connect it in one place.** Each entry in the recipes (recipes.md) gives the call order, the trap and a check. Open only the one you use.
5. **Show evidence.** Run `node --test` on the kit and the test from step 2. Play the same inputs through `replay` at 30, 60 and 144 FPS. If you could not run the code, say so.

## Four rules that hold it together

- **Simulation time, not the clock.** Every function takes `now` in milliseconds from the game loop. System time keeps running during pause and breaks chains, attacks and replays.
- **Windows are half open.** A 100 ms window covers 0 to just under 100. Two neighbouring windows are never active together. `timingGrade` is the exception, its limits count as inside.
- **One input, one effect.** A press, a hit and a payout are used up the first time. That is why targets, impulses and transactions have ids.
- **Effects never decide.** Shake, hit stop and sound read events. Deleting the whole visual layer must not change the result.

## What to hand back

```text
Symptom and cause:      [one sentence, with the place in the code]
Rule and parameters:    [function, values, why these]
Files changed:          [list]
Test before / after:    [command, result on the old and new version]
30 / 60 / 144 FPS:      [match, differ or not checked]
For a person to tune:   [parameter and range]
```

For every rule working together, see [the Factory game](https://github.com/aievolutionpl/game-developer-agent/tree/main/demo). Its logic, free of graphics, is in `demo/sim.mjs`.

The kit does not replace human judgement. A test can confirm that a window lasts 100 ms. Whether the jump feels good is decided by someone holding the controller.

## engines.md

# Engine ports

Carry over boundaries and parameter names, not syntax. Every port states its status. Check code marked as not run in your own project before you call it working.

| Topic | Godot 4 | Unity 6 | Phaser | Three.js |
|---|---|---|---|---|
| Fixed step | `_physics_process` | `FixedUpdate` | `createLoop` | `createLoop` |
| Simulation time | sum of `delta` | `Time.fixedTimeAsDouble` | `now` from the loop | `now` from the loop |
| Press | `is_action_just_pressed` | read in `Update`, use in `FixedUpdate` | key event into a buffer | key event into a buffer |
| Ground contact | `is_on_floor()` after `move_and_slide()` | downward cast or contacts | collision result | own collision or physics |
| Smooth picture | physics interpolation | `Rigidbody.interpolation` | `alpha` from `render` | `alpha` from `render` |

1. **Godot 4.** Status: syntax follows the [CharacterBody2D documentation](https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html), code not run in the engine.

   ```gdscript
   extends CharacterBody2D

   @export var speed := 330.0
   @export var jump_speed := 860.0
   @export var fall_factor := 1.5
   @export var cut_factor := 0.5
   @export var coyote_ms := 100.0
   @export var buffer_ms := 100.0

   var _now := 0.0            # simulation time, stops when the tree is paused
   var _grounded_at := -INF
   var _pressed_at := -INF
   var _rising := false

   func _physics_process(delta: float) -> void:
   	_now += delta * 1000.0
   	if is_on_floor():
   		_grounded_at = _now
   		_rising = false
   	if Input.is_action_just_pressed("jump"):
   		_pressed_at = _now

   	if _now - _pressed_at < buffer_ms and _now - _grounded_at < coyote_ms:
   		velocity.y = -jump_speed
   		_pressed_at = -INF
   		_grounded_at = -INF
   		_rising = true
   	if _rising and not Input.is_action_pressed("jump"):
   		_rising = false
   		if velocity.y < 0.0:
   			velocity.y *= cut_factor

   	velocity += get_gravity() * delta * (fall_factor if velocity.y > 0.0 else 1.0)
   	velocity.x = Input.get_axis("move_left", "move_right") * speed
   	move_and_slide()

   func clear_jump() -> void: # call on death and on every loss of control
   	_grounded_at = -INF
   	_pressed_at = -INF
   	_rising = false
   ```

   Add `jump`, `move_left` and `move_right` to the input map. On monitors above 60 Hz turn on [physics interpolation](https://docs.godotengine.org/en/stable/tutorials/physics/interpolation/index.html).

2. **Unity 6.** Status: the `JumpAssist` class was compiled and tested outside Unity on the same boundaries as the kit. The `MonoBehaviour` wiring was not run.

   ```csharp
   /// Same boundaries as createJump in kit.mjs. Times in milliseconds. No Unity types, so it is easy to test.
   public sealed class JumpAssist
   {
       const double Never = double.NegativeInfinity, Eps = 1e-6;
       readonly double coyoteMs, bufferMs, leaveMs;
       double groundedAt = Never, pressedAt = Never, jumpedAt = Never;
       bool rising;

       public JumpAssist(double coyoteMs = 100, double bufferMs = 100, double leaveMs = 150)
       { this.coyoteMs = coyoteMs; this.bufferMs = bufferMs; this.leaveMs = leaveMs; }

       static bool Within(double elapsed, double size) =>
           elapsed >= -Eps && (System.Math.Abs(elapsed) < Eps || elapsed < size - Eps);

       public (bool jump, bool cut) Step(double now, bool grounded, bool pressed, bool held)
       {
           // A ground cast still hits the floor for a few steps after takeoff. Ignore it until we have left.
           if (!grounded || !Within(now - jumpedAt, leaveMs)) jumpedAt = Never;
           if (grounded && jumpedAt == Never) { groundedAt = now; rising = false; }
           if (pressed) pressedAt = now;
           bool jump = Within(now - pressedAt, bufferMs) && Within(now - groundedAt, coyoteMs);
           if (jump) { pressedAt = Never; groundedAt = Never; jumpedAt = now; rising = true; }
           bool cut = rising && !held;
           if (cut) rising = false;
           return (jump, cut);
       }

       public void Clear() { groundedAt = Never; pressedAt = Never; jumpedAt = Never; rising = false; }
   }
   ```

   ```csharp
   void Update()
   {
       if (jumpAction.WasPressedThisFrame()) pressed = true;   // keep it until the next physics step
       held = jumpAction.IsPressed();
   }

   void FixedUpdate()
   {
       var (jump, cut) = assist.Step(Time.fixedTimeAsDouble * 1000, IsGrounded(), pressed, held);
       pressed = false;
       var v = body.linearVelocity;                            // Unity 6. Older versions use velocity
       if (jump) v.y = jumpSpeed;
       if (cut && v.y > 0) v.y *= 0.5f;
       body.linearVelocity = v;
   }
   ```

   `FixedUpdate` can run zero or several times per frame. A press read only there can vanish, so `Update` collects it. See the [FixedUpdate documentation](https://docs.unity3d.com/ScriptReference/MonoBehaviour.FixedUpdate.html).

3. **Phaser.** Status: wiring not run, the kit itself is tested in Node. The kit works unchanged.

   ```js
   import { createJump, createLoop } from './kit.mjs';

   create() {
     this.jump = createJump();
     this.sim = createLoop({ hz: 120, update: ({ now, dt }) => this.stepSim(now, dt), render: () => this.drawSprites() });
   }
   update(time, delta) { this.sim.frame(delta); }
   ```

   Pick one owner of movement. If [Arcade Physics](https://docs.phaser.io/phaser/concepts/physics/arcade) controls velocity, use `createJump` alone and give it `body.blocked.down`.

4. **Three.js.** Status: the same `alpha` pattern runs in the canvas demo. The WebGL renderer version was not run.

   ```js
   const loop = createLoop({
     hz: 120,
     update: ({ now, dt }) => { before.copy(position); simulate(now, dt); },
     render: ({ alpha }) => { mesh.position.lerpVectors(before, position, alpha); renderer.render(scene, camera); },
   });
   let last = null;
   renderer.setAnimationLoop((t) => { loop.frame(last === null ? 0 : t - last); last = t; });
   ```

   [setAnimationLoop](https://threejs.org/docs/#api/en/renderers/WebGLRenderer.setAnimationLoop) passes time in milliseconds. Compute collisions on a simple shape, not on the model mesh.

5. **Another engine.** Status: a procedure, not code. Rewrite one function. Rewrite its tests from `kit.test.mjs` as well and run them in the engine before connecting input. A mismatch at a boundary usually means seconds instead of milliseconds, or a system clock. In Unreal collect input with [Enhanced Input](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine).

## recipes.md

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

## scripts/kit.mjs

```js
/**
 * Game mechanics kit. Plain JavaScript, no dependencies, no engine.
 *
 * Conventions shared by every module:
 * - `now` is SIMULATION time in ms. It stops on pause. Never pass Date.now().
 * - Windows are half open. A 100 ms window accepts 0 to 99.99 ms and rejects 100.
 *   timingGrade is the one exception. Its limits are inclusive.
 * - Modules decide outcomes. They never draw, play audio or read the keyboard.
 */

const EPS = 1e-6;
const NEVER = -Infinity;
const within = (elapsed, size) => elapsed >= -EPS && (Math.abs(elapsed) < EPS || elapsed < size - EPS);
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// ---------------------------------------------------------------- time

/** Fixed step loop. Feed it real frame time, it runs whole simulation ticks. */
export function createLoop({ hz = 120, update, render, maxSteps = 12 }) {
  const step = 1000 / hz;
  let acc = 0, tick = 0, paused = false;
  return {
    step,
    get tick() { return tick; },
    get now() { return tick * step; },
    get paused() { return paused; },
    pause() { paused = true; acc = 0; },
    resume() { paused = false; acc = 0; },
    /** Returns the number of ticks that ran. Time beyond maxSteps is dropped, not replayed. */
    frame(realMs) {
      let ran = 0;
      if (!paused) {
        acc += Number.isFinite(realMs) ? clamp(realMs, 0, step * maxSteps) : 0;
        while (acc >= step - EPS && !paused) {
          update({ tick, now: tick * step, dt: step });
          tick += 1; ran += 1; acc -= step;
        }
      }
      render?.({ alpha: clamp(acc / step, 0, 1), now: tick * step });
      return ran;
    },
  };
}

/** Seeded random numbers. Save `state` with the game so a reload cannot reroll. */
export function createRng(seed = 1) {
  let s = seed >>> 0;
  return {
    get state() { return s; },
    set state(v) { s = v >>> 0; },
    next() {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}

/**
 * Collects key events between ticks. A tap that starts and ends between two ticks still
 * counts as held for one tick, so a fast press is never lost.
 */
export function createInput() {
  const down = new Set(), tapped = new Set();
  return {
    press(name) { if (!down.has(name)) tapped.add(name); down.add(name); },
    release(name) { down.delete(name); },
    /** Call once per simulation tick. Returns { name: true } for every active button. */
    sample() {
      const now = {};
      for (const name of [...down, ...tapped]) now[name] = true;
      tapped.clear();
      return now;
    },
    /** Call on pause and on focus loss, or a key released elsewhere stays stuck. */
    clear() { down.clear(); tapped.clear(); },
  };
}

// ---------------------------------------------------------------- movement

/**
 * Coyote time, jump buffer and variable height behind one decision.
 * Call once per tick with `grounded` from the last collision pass.
 * `jump` means set the takeoff speed. `cut` means multiply upward speed by cutFactor.
 *
 * Many engines still report ground for a few ticks after takeoff. That contact is ignored until
 * the player has left the ground once, or until leaveMs passes, for example under a low ceiling.
 */
export function createJump({ coyoteMs = 100, bufferMs = 100, variable = true, cutFactor = 0.5, leaveMs = 150 } = {}) {
  let groundedAt = NEVER, pressedAt = NEVER, jumpedAt = NEVER, rising = false;
  return {
    cutFactor,
    step({ now, grounded, pressed, held }) {
      if (!grounded || !within(now - jumpedAt, leaveMs)) jumpedAt = NEVER;
      if (grounded && jumpedAt === NEVER) { groundedAt = now; rising = false; }
      if (pressed) pressedAt = now;
      const jump = within(now - pressedAt, bufferMs) && within(now - groundedAt, coyoteMs);
      if (jump) { pressedAt = NEVER; groundedAt = NEVER; jumpedAt = now; rising = true; }
      const cut = variable && rising && !held;
      if (cut) rising = false;
      return { jump, cut };
    },
    /** Call on death, restart, cutscene or any loss of control. */
    clear() { groundedAt = NEVER; pressedAt = NEVER; jumpedAt = NEVER; rising = false; },
  };
}

/** Remembers one recent command, such as an attack pressed during recovery. */
export function createBuffer({ windowMs = 120 } = {}) {
  let action = null, at = NEVER;
  return {
    press(name, now) { action = name; at = now; },
    /** Returns true once, then forgets. */
    take(name, now) {
      if (action !== name || !within(now - at, windowMs)) return false;
      action = null; at = NEVER;
      return true;
    },
    clear() { action = null; at = NEVER; },
  };
}

/** First contact of a moving box with a still box, 0 to 1, or null. Stops fast objects tunnelling. */
export function sweep(box, dx, dy, wall) {
  let enter = 0, leave = 1;
  for (const [pos, size, d] of [['x', 'w', dx], ['y', 'h', dy]]) {
    const near = wall[pos] - (box[pos] + box[size]);
    const far = wall[pos] + wall[size] - box[pos];
    if (d === 0) {
      if (near >= 0 || far <= 0) return null;
    } else {
      const a = near / d, b = far / d;
      enter = Math.max(enter, Math.min(a, b));
      leave = Math.min(leave, Math.max(a, b));
    }
  }
  return enter < leave ? enter : null;
}

// ---------------------------------------------------------------- combat

/**
 * Startup, active, recovery. One hit per target per impulse, whatever the tick rate.
 * An active phase shorter than one tick could fall between two ticks and never hit, so it lasts
 * at least tickMs. Pass the real length of your tick if the game does not run at 120 Hz.
 */
export function createAttack({ startupMs = 60, activeMs: wantedMs = 90, recoveryMs = 180, cancelMs = 90, tickMs = 1000 / 120 } = {}) {
  const activeMs = Math.max(wantedMs, tickMs);
  let startedAt = NEVER;
  const hits = new Set();
  const total = startupMs + activeMs + recoveryMs;
  const phase = (now) => {
    const t = now - startedAt;
    if (t < -EPS || t >= total - EPS) return 'idle';
    if (t < startupMs - EPS) return 'startup';
    return t < startupMs + activeMs - EPS ? 'active' : 'recovery';
  };
  return {
    phase,
    progress: (now) => clamp((now - startedAt) / total, 0, 1),
    start(now) {
      if (phase(now) !== 'idle') return false;
      startedAt = now; hits.clear();
      return true;
    },
    /** True only for the first contact with this target. Bump `impulse` for a deliberate multi hit. */
    hit(target, now, impulse = 0) {
      const key = `${impulse}:${target}`;
      if (phase(now) !== 'active' || hits.has(key)) return false;
      hits.add(key);
      return true;
    },
    canCancel: (now) => phase(now) === 'recovery' && now - startedAt >= startupMs + activeMs + cancelMs - EPS,
    cancel() { startedAt = NEVER; hits.clear(); },
  };
}

/** One answer per contact. Invulnerable beats parry, parry beats block, block beats hit. */
export function resolveContact({ now, guardAt = NEVER, guarding = false, invulnerable = false, parryMs = 110 }) {
  if (invulnerable) return 'miss';
  if (guarding && within(now - guardAt, parryMs)) return 'parry';
  return guarding ? 'block' : 'hit';
}

/**
 * Limits how many enemies attack at once. The lease frees slots nobody released.
 * An attacker keeps its slot by calling acquire again on every tick of the attack.
 */
export function createTokens({ max = 2, leaseMs = 3000 } = {}) {
  const held = new Map();
  const sweepOld = (now) => { for (const [id, until] of held) if (now >= until - EPS) held.delete(id); };
  return {
    acquire(id, now) {
      sweepOld(now);
      if (!held.has(id) && held.size >= max) return false;
      held.set(id, now + leaseMs);
      return true;
    },
    release(id) { held.delete(id); },
    count(now) { sweepOld(now); return held.size; },
    clear() { held.clear(); },
  };
}

// ---------------------------------------------------------------- score and risk

/**
 * Chain multiplier. Repeated event ids are ignored, so one pickup never counts twice.
 * When something comes back, such as a respawned enemy, give it a new id or call forget(id).
 */
export function createCombo({ windowMs = 2000, max = 5 } = {}) {
  let count = 0, at = NEVER;
  const seen = new Set();
  const alive = (now) => count > 0 && within(now - at, windowMs);
  return {
    hit(id, now) {
      if (seen.has(id)) return 0;
      seen.add(id);
      count = alive(now) ? Math.min(max, count + 1) : 1;
      at = now;
      return count;
    },
    multiplier: (now) => (alive(now) ? count : 1),
    /** 1 right after a hit, 0 when the chain ends. Draw this, do not run a second timer. */
    remaining: (now) => (alive(now) ? clamp(1 - (now - at) / windowMs, 0, 1) : 0),
    forget(id) { seen.delete(id); },
    clear() { count = 0; at = NEVER; seen.clear(); },
  };
}

/** Push your luck. Pending points are at risk, secured points are not. */
export function createBank({ secured = 0, pending = 0, applied = [] } = {}) {
  const done = new Set(applied);
  return {
    get secured() { return secured; },
    get pending() { return pending; },
    add(points) { pending += points; },
    /** The same transaction id pays once, even after a reload. */
    bank(txId) {
      if (done.has(txId)) return 0;
      done.add(txId);
      const paid = pending;
      secured += paid; pending = 0;
      return paid;
    },
    lose() { const lost = pending; pending = 0; return lost; },
    snapshot: () => ({ secured, pending, applied: [...done] }),
  };
}

/** Compares input with a cue. Limits are inclusive. `offset` below 0 means early. */
export function timingGrade(inputMs, cueMs, { perfectMs = 50, goodMs = 120, assist = 1 } = {}) {
  const offset = inputMs - cueMs, distance = Math.abs(offset) - EPS;
  if (distance <= perfectMs * assist) return { grade: 'perfect', offset };
  return { grade: distance <= goodMs * assist ? 'good' : 'miss', offset };
}

/** Random bonus with a guaranteed ceiling. Tell the player what `limit` is. */
export function createPity({ chance = 0.1, limit = 10, rng, misses = 0 }) {
  return {
    get misses() { return misses; },
    get guaranteedIn() { return limit - misses; },
    roll() {
      const win = rng.next() < chance || misses + 1 >= limit;
      misses = win ? 0 : misses + 1;
      return win;
    },
  };
}

// ---------------------------------------------------------------- presentation

/** Smoothing that gives the same curve at 30 and 144 FPS. Lerp with a fixed factor does not. */
export const damp = (from, to, lambda, dtMs) => to + (from - to) * Math.exp((-lambda * dtMs) / 1000);

/** Camera offset in the direction of travel. Returns to zero when the player stops. */
export function createLookAhead({ distance = 140, fullSpeed = 300, minSpeed = 40, lambda = 4 } = {}) {
  let offset = 0;
  return {
    get offset() { return offset; },
    step(speed, dtMs) {
      const want = Math.abs(speed) < minSpeed ? 0 : distance * clamp(speed / fullSpeed, -1, 1);
      offset = damp(offset, want, lambda, dtMs);
      return offset;
    },
    clear() { offset = 0; },
  };
}

/** Screen shake from one 0 to 1 value. `strength` 0 switches it off for players who need that. */
export function createShake({ maxOffset = 14, decayPerSecond = 1.8, strength = 1 } = {}) {
  let trauma = 0;
  return {
    strength,
    get trauma() { return trauma; },
    add(amount) { trauma = clamp(trauma + amount, 0, 1); },
    step(now, dtMs) {
      trauma = Math.max(0, trauma - (decayPerSecond * dtMs) / 1000);
      const power = trauma * trauma * maxOffset * this.strength;
      return { x: power * Math.sin(now * 0.091 + 1.3), y: power * Math.sin(now * 0.117) };
    },
  };
}

/** Freezes poses after a confirmed hit. Overlapping hits take the longest pause, never the sum. */
export function createHitStop() {
  let left = 0;
  return {
    add(ms) { left = Math.max(left, ms); },
    /** Give it frame time, get back the time that animations may advance. */
    step(dtMs) { const used = Math.min(left, dtMs); left -= used; return dtMs - used; },
    get active() { return left > 0; },
  };
}

// ---------------------------------------------------------------- memory

/** Records your best run and plays it back by time, so frame rate does not matter. */
export function createGhost({ track, everyMs = 50 }) {
  let samples = [];
  return {
    record(now, x, y) {
      const last = samples.at(-1);
      if (!last || now - last[0] >= everyMs - EPS) samples.push([now, x, y]);
    },
    at(now) {
      if (!samples.length) return null;
      let i = samples.findIndex((s) => s[0] > now);
      if (i === 0) return { x: samples[0][1], y: samples[0][2] };
      if (i < 0) { const s = samples.at(-1); return { x: s[1], y: s[2] }; }
      const a = samples[i - 1], b = samples[i], k = (now - a[0]) / (b[0] - a[0]);
      return { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k };
    },
    save: () => ({ track, samples: samples.slice() }),
    /** Refuses a recording made on a different version of the level. */
    load(data) {
      if (data?.track !== track || !Array.isArray(data.samples)) return false;
      if (!data.samples.every((s) => Array.isArray(s) && s.length === 3 && s.every(Number.isFinite))) return false;
      samples = data.samples.slice();
      return true;
    },
    clear() { samples = []; },
  };
}

/** Fills missing fields at every depth. Lists and values from the save win. */
const withDefaults = (base, data) => {
  if (!isPlain(base) || !isPlain(data)) return data === undefined ? structuredClone(base) : data;
  const out = { ...data };
  for (const key of Object.keys(base)) out[key] = withDefaults(base[key], data[key]);
  return out;
};

/** Versioned saves. On failure you get a reason and the untouched text, so nothing is overwritten. */
export function createSave({ version, migrations = {}, defaults = {} }) {
  return {
    write: (data) => JSON.stringify({ version, data }),
    read(text) {
      if (text == null) return { ok: true, fresh: true, data: structuredClone(defaults) };
      let saved;
      try { saved = JSON.parse(text); } catch { return { ok: false, reason: 'corrupt', text }; }
      if (!Number.isInteger(saved?.version) || saved.data == null) return { ok: false, reason: 'corrupt', text };
      if (saved.version > version) return { ok: false, reason: 'newer', text };
      let data = saved.data;
      for (let v = saved.version; v < version; v += 1) {
        if (!migrations[v]) return { ok: false, reason: `no migration from ${v}`, text };
        try { data = migrations[v](data); } catch (error) { return { ok: false, reason: `migration from ${v} failed`, error, text }; }
      }
      return { ok: true, fresh: false, data: withDefaults(defaults, data) };
    },
  };
}

// ---------------------------------------------------------------- evidence

/**
 * Plays a script of inputs against a fresh game at a chosen display rate.
 * script: [{ tick, input }] in tick order. An input stays held until the next entry.
 * Run it at 30, 60 and 144 and compare the results. They must match.
 */
export function replay({ create, script, ticks, hz = 120, fps = 60 }) {
  const game = create();
  let i = 0, input = {};
  const loop = createLoop({
    hz,
    maxSteps: hz,
    update: (time) => {
      if (time.tick >= ticks) return;
      while (i < script.length && script[i].tick <= time.tick) { input = script[i].input; i += 1; }
      game.step(input, time);
    },
  });
  while (loop.tick < ticks) loop.frame(1000 / fps);
  return game;
}
```
