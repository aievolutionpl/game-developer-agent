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
