# Porty na silniki

Przenoś granice i nazwy parametrów, nie składnię. Status każdego portu jest podany wprost. Kod oznaczony jako nieuruchomiony sprawdź w swoim projekcie, zanim powiesz, że działa.

| Zagadnienie | Godot 4 | Unity 6 | Phaser | Three.js |
|---|---|---|---|---|
| Stały krok | `_physics_process` | `FixedUpdate` | `createLoop` | `createLoop` |
| Czas symulacji | suma `delta` | `Time.fixedTimeAsDouble` | `now` z pętli | `now` z pętli |
| Naciśnięcie | `is_action_just_pressed` | odczyt w `Update`, użycie w `FixedUpdate` | zdarzenie klawisza do bufora | zdarzenie klawisza do bufora |
| Kontakt z podłożem | `is_on_floor()` po `move_and_slide()` | rzut w dół lub kontakty | wynik kolizji | własna kolizja lub fizyka |
| Gładki obraz | interpolacja fizyki | `Rigidbody.interpolation` | `alpha` z `render` | `alpha` z `render` |

1. **Godot 4.** Status: składnia zgodna z [dokumentacją CharacterBody2D](https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html), kod nieuruchomiony w silniku.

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

   Akcje `jump`, `move_left` i `move_right` dodaj w mapie wejść. Przy monitorze powyżej 60 Hz włącz [interpolację fizyki](https://docs.godotengine.org/en/stable/tutorials/physics/interpolation/index.html).

2. **Unity 6.** Status: klasa `JumpAssist` skompilowana i przetestowana poza Unity na tych samych granicach co zestaw. Podłączenie do `MonoBehaviour` nieuruchomione.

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

   `FixedUpdate` może wykonać się zero lub kilka razy na klatkę. Naciśnięcie odczytane tylko tam potrafi zniknąć, dlatego zbiera je `Update`. Szczegóły opisuje [dokumentacja FixedUpdate](https://docs.unity3d.com/ScriptReference/MonoBehaviour.FixedUpdate.html).

3. **Phaser.** Status: podłączenie nieuruchomione, sam zestaw przetestowany w Node. Zestaw działa bez zmian.

   ```js
   import { createJump, createLoop } from './kit.mjs';

   create() {
     this.jump = createJump();
     this.sim = createLoop({ hz: 120, update: ({ now, dt }) => this.stepSim(now, dt), render: () => this.drawSprites() });
   }
   update(time, delta) { this.sim.frame(delta); }
   ```

   Wybierz jednego właściciela ruchu. Jeśli prędkością steruje [Arcade Physics](https://docs.phaser.io/phaser/concepts/physics/arcade), użyj samego `createJump` i podaj mu `body.blocked.down`.

4. **Three.js.** Status: ten sam wzorzec z `alpha` działa w demo na canvas. Wersja z rendererem WebGL nieuruchomiona.

   ```js
   const loop = createLoop({
     hz: 120,
     update: ({ now, dt }) => { before.copy(position); simulate(now, dt); },
     render: ({ alpha }) => { mesh.position.lerpVectors(before, position, alpha); renderer.render(scene, camera); },
   });
   let last = null;
   renderer.setAnimationLoop((t) => { loop.frame(last === null ? 0 : t - last); last = t; });
   ```

   Czas do [setAnimationLoop](https://threejs.org/docs/#api/en/renderers/WebGLRenderer.setAnimationLoop) przychodzi w milisekundach. Kolizje licz na uproszczonej bryle, nie na siatce modelu.

5. **Inny silnik.** Status: procedura, nie kod. Przepisz jedną funkcję. Przepisz też jej testy z `kit.test.mjs` i uruchom je w silniku, zanim podłączysz wejście. Rozbieżność na granicy najczęściej oznacza czas w sekundach zamiast w milisekundach albo pomiar zegarem systemowym. W Unreal wejście zbieraj przez [Enhanced Input](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine).
