---
name: game-mechanics
description: Przeczytaj, zanim odpowiesz lub napiszesz kod, gdy cios zabiera różną liczbę punktów życia, skok nie działa przy krawędzi, parowanie jest losowe, combo się urywa, zapis znika albo gra działa inaczej na innym komputerze, monitorze lub FPS. Zawiera przetestowany kod skoku, coyote time, bufora wejścia, ciosu, hitboxów, combo, zapisu, kamery, RNG i stałego kroku. Tested game mechanics code for jump, attack, parry, combo, save, camera, fixed timestep and engine ports to Godot, Unity, Phaser and Three.js.
---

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
3. **Przenieś tylko potrzebną funkcję.** W projekcie JavaScript skopiuj `scripts/kit.mjs` lub wybrany eksport razem z pomocnikami z góry pliku. W innym silniku przeczytaj [porty](references/engines.md) i przepisz logikę, zachowując nazwy parametrów i granice.
4. **Podłącz w jednym miejscu.** Przepis z kolejnością wywołań, pułapką i próbą znajdziesz w [przepisach](references/recipes.md). Otwórz tylko ten, którego używasz.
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
