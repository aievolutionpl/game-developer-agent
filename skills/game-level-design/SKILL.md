---
name: game-level-design
description: Projektuj układ poziomu, trasy eksploracji, skróty i przejazdy. Diagnozuj zagubienie, ślepe zaułki i niedostępne cele.
---
# Level Design

1. Zmierz prędkość, promień skrętu, skok i zasięg kamery. Przy braku danych oznacz wymiary jako hipotezy. Narysuj graf wejść, decyzji i wyjść. Przy krawędziach zapisz kierunek i wymagania.

2. Przejdź graf ze stanem ekwipunku. Klucz za własnym zamkiem lub skok bez drogi powrotnej wymaga korekty. Dodaj obejście albo punkt resetu. Porównaj koszt bezpiecznej i ryzykownej drogi.

3. W trybie wdrożenia zbuduj prostą geometrię w skali gracza. Z miejsca decyzji pokaż nagrodę i zagrożenie. Sprawdź wejście z przeciwnej strony, najwolniejszy ruch oraz najszybszy przejazd.

4. Oddaj graf, czasy tras, miejsca zawahania i próbę po wczytaniu. Rozdziel osiągalność przez automat od orientacji nowego gracza. Nie dekoruj przed potwierdzeniem przejścia.

## Wybierz jeden katalog według problemu

- [Otwarty świat](references/world.md)
- [Projekt poziomu](references/layout.md)
- [Pojazdy](references/vehicles.md)
