---
name: game-npc-ai
description: Projektuj i diagnozuj percepcję, patrol, walkę, poszukiwanie i nawigację postaci niezależnych.
---
# NPC AI

1. Rozdziel obserwację, pamięć, decyzję i wykonanie. Podejrzenie zapisuj wraz ze źródłem, czasem i pozycją. Aktualizuj cel tylko na podstawie dostępnych bodźców.

2. Zapisz tabelę stan, warunek, następny stan, efekt wejścia i przerwanie. Przykład patrolu po wykryciu przechodzi w pościg, po utracie wzroku szuka w ostatnim punkcie, po upływie czasu wraca. Śmierć przerywa każdy stan i zwalnia rezerwacje.

3. Przy braku ścieżki ogranicz liczbę ponowień i wybierz bezpieczny punkt. Loguj czas, poprzedni stan, powód i cel przy zmianie. Limituj zapytania na klatkę według pomiaru grupy.

4. Porównaj otwarty korytarz, ścianę, dźwięk bez widoku i wczytanie podczas pościgu. Oddaj tabelę przejść, dziennik rozbieżności i koszt dla jednego NPC oraz tłumu. Bez pomiaru pozostaw koszt nieznany.

## Wybierz jeden katalog według problemu

- [Decyzje NPC](references/behavior.md)
