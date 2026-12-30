---
name: game-prototype
description: Buduj pierwszą grywalną scenę gry 2D lub 3D z krótkiego pomysłu. Używaj, gdy ktoś chce zrobić grę, zacząć projekt gry, sprawdzić zasady, sterowanie lub cel rundy, nawet jeśli nie mówi o prototypie. Turn a game idea into a first playable scene with a decision, an outcome and a retry.
---
# Pierwszy grywalny przebieg

- W jednym zdaniu określ czynność gracza, wybór i jego konsekwencję. Ustal urządzenie oraz czas pierwszej próby. W istniejącym projekcie znajdź punkt wejścia, scenę startową i polecenia testowe.
- Zbuduj prostą scenę we właściwej skali. Najpierw uruchom wejście, ruch, kamerę i wykrywanie celu. W 3D sprawdź widoczność celu z poziomu gracza. W 2D ustaw obszar gry i skalowanie do ekranu.
- Rozdziel stany startu, gry, pauzy i wyniku. Zdefiniuj, co resetujesz, a co zachowujesz. Dla spokojnej eksploracji zastąp porażkę możliwością bezpiecznego powrotu.
- Naucz czynności bez ryzyka. Powtórz ją bez podpowiedzi, potem zmień jeden warunek. Dodaj informację wizualną działającą bez dźwięku i możliwość ponownej próby.
- Przejdź pełną pętlę dwukrotnie. Przerwij ją w połowie i wznów. Jeśli sterowanie zawodzi, napraw je przed rozszerzeniem świata. Oddaj działający projekt, sterowanie i wyniki prób.

Przykład. Robot przechodzi przez halę. Gracz uczy się skakać nad płytką szczeliną, wybiera drogę i otwiera bramę. Sprawdź oba warianty, powrót po upadku i ponowne uruchomienie bez zachowania tymczasowych punktów.

## Pierwszy wycinek według gatunku

| Gatunek | Zbuduj najpierw | Decyzja gracza | Nie buduj jeszcze |
|---|---|---|---|
| Platformówka | dwie platformy, przepaść, meta | pewna droga czy szybsza | wrogów, sklepu, drugiego świata |
| Akcja | jeden wróg i ściana | atakować, unikać czy bronić | drzewka umiejętności |
| Logiczna | jeden układ i cofanie ruchu | która zmiana jako pierwsza | edytora poziomów |
| Strategia | jedna waluta i trzy tury | wydać teraz czy poczekać | dyplomacji, mapy świata |
| Wyścig | jeden zakręt i pomiar czasu | hamować czy ryzykować | garażu, sieci |
| Eksploracja | jeden cel widoczny z daleka | którędy pójść | ekwipunku, dziennika zadań |

W grze przeglądarkowej zacznij od stałego kroku i skoku z [game-mechanics](https://github.com/aievolutionpl/game-developer-agent/tree/main/skills/game-mechanics). Te dwa elementy najtrudniej dodać później.

Zatrzymaj się po pierwszym pełnym przebiegu i pokaż go. Rozbudowa przed pierwszą próbą człowieka utrwala błędy, których nikt jeszcze nie zauważył.
