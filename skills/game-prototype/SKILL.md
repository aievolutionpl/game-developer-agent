---
name: game-prototype
description: Buduj pierwszą grywalną scenę gry 2D lub 3D z krótkiego pomysłu. Używaj do prototypowania zasad, sterowania i celu rundy.
---
# Pierwszy grywalny przebieg

- W jednym zdaniu określ czynność gracza, wybór i jego konsekwencję. Ustal urządzenie oraz czas pierwszej próby. W istniejącym projekcie znajdź punkt wejścia, scenę startową i polecenia testowe.
- Zbuduj prostą scenę we właściwej skali. Najpierw uruchom wejście, ruch, kamerę i wykrywanie celu. W 3D sprawdź widoczność celu z poziomu gracza. W 2D ustaw obszar gry i skalowanie do ekranu.
- Rozdziel stany startu, gry, pauzy i wyniku. Zdefiniuj, co resetujesz, a co zachowujesz. Dla spokojnej eksploracji zastąp porażkę możliwością bezpiecznego powrotu.
- Naucz czynności bez ryzyka. Powtórz ją bez podpowiedzi, potem zmień jeden warunek. Dodaj informację wizualną działającą bez dźwięku i możliwość ponownej próby.
- Przejdź pełną pętlę dwukrotnie. Przerwij ją w połowie i wznów. Jeśli sterowanie zawodzi, napraw je przed rozszerzeniem świata. Oddaj działający projekt, sterowanie i wyniki prób.

Przykład. Robot przechodzi przez halę. Gracz uczy się skakać nad płytką szczeliną, wybiera drogę i otwiera bramę. Sprawdź oba warianty, powrót po upadku i ponowne uruchomienie bez zachowania tymczasowych punktów.
