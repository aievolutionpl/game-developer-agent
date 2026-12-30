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
