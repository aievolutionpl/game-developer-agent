Use these instructions for the user's requested task. Reply in the user's language. Only claim actions and tests actually performed. Reference sections follow the instructions.

# Game Mechanics

Weź sprawdzoną regułę zamiast pisać ją od zera. Większość błędów w mechanikach siedzi na granicach. Cios liczy się dwa razy, skok działa zależnie od FPS, seria biegnie podczas pauzy. Zestaw `scripts/kit.mjs` ma te granice rozstrzygnięte i pokryte testami w `scripts/kit.test.mjs`.

## Wybierz regułę po objawie

| Gracz mówi | Funkcja z zestawu | Zacznij od | Test, który to rozstrzyga |
|---|---|---|---|
| „Nacisnąłem skok i spadłem z krawędzi” | `createJump` | `coyoteMs` 100 | 90 ms działa, 110 ms nie działa |
| „Nacisnąłem tuż przed lądowaniem i nic” | `createJump` | `bufferMs` 100 | 60 ms działa, 140 ms nie działa |
| „Czasem gra nie widzi szybkiego naciśnięcia” | `createInput` | `sample` raz na krok | dotknięcie między dwoma krokami działa raz |
| „Każdy skok jest tak samo wysoki” | `createJump` | `cutFactor` 0,5 | dotknięcie daje niższy szczyt niż przytrzymanie |
| „Jeden cios zabiera całe życie” | `createAttack` | 60 / 90 / 180 ms | jedno trafienie na cel przy 30 i 120 Hz. Podaj `tickMs`, gdy gra nie działa w 120 Hz |
| „Parowanie działa losowo” | `resolveContact` | `parryMs` 110 | jeden wynik na kontakt, obie granice |
| „Atak nie wychodzi pod koniec poprzedniego” | `createBuffer` | 120 ms | polecenie odpala raz i wygasa |
| „Wszyscy biją mnie naraz” | `createTokens` | 1 lub 2 miejsca | miejsce wraca po śmierci. Atakujący ponawia `acquire` w każdym kroku, inaczej dzierżawa wygaśnie |
| „Pocisk przelatuje przez ścianę” | `sweep` | cały odcinek ruchu | cienka ściana przy największej prędkości |
| „Seria urywa się albo nie kończy” | `createCombo` | 2000 ms | 1999 ms przedłuża, 2000 ms zeruje. Odrodzony wróg wymaga `forget` lub nowego id |
| „Po porażce tracę nie to, co trzeba” | `createBank` | id transakcji | 40 zostaje, 60 po zapisie, nigdy 80 |
| „Perfekcyjne trafienie nie jest uczciwe” | `timingGrade` | ±50 ms | ±50 tak, ±51 nie, `assist` poszerza |
| „Nagroda nigdy nie wypada” | `createPity` | limit 10 | najgorsza seria kończy się na limicie |
| „Kamera pokazuje to, co za mną” | `createLookAhead` | 140 px | wraca do zera po zatrzymaniu |
| „Trzęsie mi ekranem” | `createShake`, `createHitStop` | siła 0 do 1 | wynik gry taki sam przy sile 0 |
| „Gra przyspiesza na lepszym monitorze” | `createLoop`, `damp` | 120 Hz | ten sam wynik przy 30, 60 i 144 FPS |
| „Aktualizacja skasowała zapis” | `createSave` | wersja 1 | stary, uszkodzony i nowszy plik |
| „Chcę ścigać się z własnym wynikiem” | `createGhost` | próbka co 50 ms | duch odmawia innej wersji trasy |

## Wdrożenie

1. **Znajdź istniejącą regułę.** Przeszukaj projekt, zanim coś dodasz. Dwa bufory skoku w jednej grze są gorsze niż żaden. Jeśli reguła istnieje i brakuje jej tylko granicy, popraw ją na miejscu.
2. **Zapisz test przed kodem.** Weź go z ostatniej kolumny tabeli. Ma zawieść na obecnej wersji. Jeśli przechodzi, szukasz w złym miejscu.
3. **Przenieś tylko potrzebną funkcję.** W projekcie JavaScript skopiuj `scripts/kit.mjs` lub wybrany eksport razem z pomocnikami z góry pliku. W innym silniku przeczytaj porty (engines.md) i przepisz logikę, zachowując nazwy parametrów i granice.
4. **Podłącz w jednym miejscu.** Przepis z kolejnością wywołań, pułapką i próbą znajdziesz w przepisach (recipes.md). Otwórz tylko ten, którego używasz.
5. **Pokaż dowód.** Uruchom `node --test` na zestawie i test z kroku 2. Odtwórz to samo wejście przez `replay` przy 30, 60 i 144 FPS. Bez uruchomienia napisz, że kod nie był uruchamiany.

## Cztery zasady, które trzymają to razem

- **Czas symulacji, nie zegar.** Każda funkcja dostaje `now` w milisekundach z pętli gry. Czas systemowy biegnie podczas pauzy i psuje serie, ciosy oraz powtórki.
- **Okna są półotwarte.** Okno 100 ms obejmuje czas od 0 do prawie 100. Dzięki temu dwa sąsiednie okna nigdy nie są aktywne naraz. Wyjątkiem jest `timingGrade`, gdzie granice wchodzą do okna.
- **Jedno wejście, jeden skutek.** Naciśnięcie, trafienie i wypłata zużywają się przy pierwszym użyciu. Stąd identyfikatory celu, impulsu i transakcji.
- **Efekt nie decyduje.** Drgania, pauza trafienia i dźwięk czytają zdarzenia. Usunięcie całej warstwy obrazu nie może zmienić wyniku.

## Co oddać

```text
Objaw i przyczyna:      [jedno zdanie, z miejscem w kodzie]
Reguła i parametry:     [funkcja, wartości, dlaczego takie]
Zmienione pliki:        [lista]
Test przed / po:        [polecenie, wynik na starej i nowej wersji]
30 / 60 / 144 FPS:      [zgodne, różne albo niesprawdzone]
Do strojenia przez człowieka: [parametr i zakres]
```

Działający przykład wszystkich reguł naraz to [gra Fabryka](https://github.com/aievolutionpl/game-developer-agent/tree/main/demo). Logika bez grafiki jest w `demo/sim.mjs`.

Zestaw nie zastąpi oceny człowieka. Test potwierdzi, że okno ma 100 ms. O tym, czy skok jest przyjemny, decyduje ktoś z padem w ręku.

## engines.md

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

## recipes.md

# Przepisy

Dwanaście podłączeń zestawu `kit.mjs`. Każdy przepis ma kolejność wywołań, pułapkę i próbę. Założenia o stałym kroku pochodzą z [Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/), a wygładzanie niezależne od klatek z [opisu Rory'ego Driscolla](https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/). Wartości startowe są propozycją do strojenia.

1. **Stały krok.** Symulacja liczy się zawsze co 1/120 s, obraz rysuje się tak często, jak pozwala monitor.

   ```js
   const loop = createLoop({ hz: 120, update: ({ now, dt }) => game.step(input, now, dt), render: draw });
   let last = performance.now();
   requestAnimationFrame(function tick(t) { loop.frame(t - last); last = t; requestAnimationFrame(tick); });
   ```

   Pułapka. Naciśnięcie i puszczenie między dwoma krokami znika, jeśli czytasz tylko stan klawisza. Zapamiętaj naciśnięcie do najbliższego kroku. Próba. Zatrzymaj kartę na minutę i wróć. Gra ma ruszyć od miejsca pauzy, a nie nadrabiać minutę.

2. **Skok.** Najpierw kolizje z poprzedniego kroku, potem decyzja, potem ruch.

   ```js
   const r = jump.step({ now, grounded: p.grounded, pressed, held });
   if (r.jump) p.vy = -JUMP_SPEED;
   if (r.cut && p.vy < 0) p.vy *= jump.cutFactor;
   ```

   Pułapka. Brak `clear()` po śmierci daje skok zaraz po odrodzeniu. Próba. Naciśnij skok, zgiń w ciągu 100 ms i sprawdź pierwszą klatkę po powrocie.

3. **Cios.** `start` zaczyna fazy, `hit` odpowiada na kontakt.

   ```js
   if (pressed && attack.start(now)) emit('swing');
   for (const e of enemies) if (overlap(blade, e) && attack.hit(e.id, now)) damage(e);
   ```

   Pułapka. Tablica trafionych czyszczona co klatkę przywraca błąd. Próba. Przytrzymaj wroga w ostrzu przez całą fazę kontaktu i policz trafienia przy 30 i 120 Hz.

4. **Obrona.** Zapisz chwilę wciśnięcia gardy, nie tylko jej stan.

   ```js
   if (guarding && guardAt === -Infinity) guardAt = now;
   if (!guarding) guardAt = -Infinity;
   const result = resolveContact({ now, guardAt, guarding, invulnerable });
   ```

   Pułapka. Bez zerowania `guardAt` szybkie klikanie gardy paruje wszystko. Próba. Garda 109 ms przed kontaktem paruje, 110 ms przed kontaktem blokuje.

5. **Kolejka ataków.** Wróg prosi o miejsce przed zapowiedzią ciosu, nie przed samym ciosem.

   ```js
   if (inRange && tokens.acquire(enemy.id, now)) enemy.attack.start(now);
   if (enemy.dead || enemy.stunned) tokens.release(enemy.id);
   ```

   Pułapka. Zabity w połowie zamachu wróg trzyma miejsce. Dzierżawa `leaseMs` naprawi to po czasie, ale zwolnij je od razu. Próba. Zabij atakującego i zmierz, kiedy zaatakuje następny.

6. **Seria i pasek.** Pasek rysuj z `remaining`, bez drugiego zegara.

   ```js
   const times = combo.hit(pickup.id, now);
   if (times) bank.add(10 * times);
   bar.width = combo.remaining(now) * 100 + '%';
   ```

   Pułapka. Osobna animacja paska rozjedzie się z regułą po pauzie. Próba. Zapauzuj w połowie serii na 5 s i wróć.

7. **Wynik zagrożony i zapisany.** Zapis dostaje własny identyfikator, porażka czyści tylko resztę.

   ```js
   terminal.onUse = () => bank.bank(`${terminal.id}:${visit}`);
   onDeath = () => bank.lose();
   ```

   Pułapka. Przedmiot zebrany i niezapisany musi wrócić na mapę, a zapisany nie może. Inaczej gracz nabija punkty, ginąc w kółko. Próba. Zabezpiecz wynik, zgiń, wróć po ten sam przedmiot.

8. **Gwarantowana nagroda.** Licznik porażek i stan losowania zapisuj razem z grą.

   ```js
   const pity = createPity({ chance: 0.1, limit: 10, rng, misses: save.misses });
   label.textContent = `Gwarancja za ${pity.guaranteedIn}`;
   ```

   Pułapka. Losowanie zapisane bez `rng.state` zachęca do wczytywania gry aż do skutku. Próba. Ustaw szansę 0 i policz próby. Bez płatnych losowań.

9. **Kamera.** Najpierw wyprzedzenie, potem wygładzenie, na końcu granice poziomu i drgania.

   ```js
   const goal = player.x + look.step(player.vx, dt) - view.w * 0.42;
   cam.x = clamp(damp(cam.x, goal, 9, dt), 0, level.w - view.w);
   ```

   Pułapka. `lerp(a, b, 0.1)` co klatkę daje inną kamerę przy 60 i 144 FPS. Próba. Szybko zmieniaj kierunek na krawędzi platformy. Miejsce lądowania ma pozostać w kadrze.

10. **Siła trafienia.** Pauza zatrzymuje animacje, drgania przesuwają obraz. Symulacja biegnie dalej.

    ```js
    onHit = () => { stop.add(60); shake.add(0.3); };
    animate(stop.step(dt));
    const offset = shake.step(now, dt);
    ```

    Pułapka. Zatrzymanie całej pętli gubi wejścia i rozjeżdża grę sieciową. Próba. Porównaj zapis stanu gry z efektami i bez nich. Mają być identyczne. Ustaw siłę 0, gdy system prosi o ograniczenie ruchu.

11. **Duch rekordu.** Nagrywaj w czasie próby, odtwarzaj w tym samym czasie próby.

    ```js
    ghost.record(run.elapsed, player.x, player.y);
    const g = rival.at(run.elapsed);
    ```

    Pułapka. Zmiana poziomu bez zmiany `track` puszcza ducha przez ściany. Próba. Wczytaj nagranie ze starej wersji trasy. `load` ma zwrócić fałsz.

12. **Zapis gry.** Odczyt nigdy nie nadpisuje pliku, którego nie rozumie.

    ```js
    const result = saves.read(storage.getItem(KEY));
    if (!result.ok) return showRecovery(result.reason, result.text);
    ```

    Pułapka. Pusty stan startowy zapisany po błędzie odczytu kasuje postęp gracza. Próba. Podstaw zapis z wersji poprzedniej, uciętej w połowie i nowszej. Każdy ma dać inną, zrozumiałą odpowiedź.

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
