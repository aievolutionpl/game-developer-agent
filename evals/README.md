# Czy skill poprawia odpowiedź?

Każdy wiersz to osobny scenariusz. Uruchom jego polecenie w dwóch czystych sesjach na tym samym modelu, z takim samym dostępem do narzędzi i materiałów. W A pomiń bibliotekę, w B udostępnij wyłącznie wskazany skill z jego materiałami. Nie podawaj kryteriów agentowi. Bez projektu oczekuj planu i jawnych ograniczeń.

| Skill | Polecenie | Kryterium 1 | Kryterium 2 | Kryterium 3 |
|---|---|---|---|---|
| game-prototype | Zaplanuj małą grę o fotografowaniu portu w 60 sekund. | gracz podejmuje decyzję | zdjęcie zza ściany nie zalicza celu | można powtórzyć próbę |
| game-experience | Na krawędzi postać gubi skok, czasem też tuż przed lądowaniem. | osobne okno po krawędzi | bufor przed lądowaniem | test podwójnego wybicia |
| game-assets-3d | Po imporcie GLB hotel zasłania ulicę. Jak to zdiagnozować? | skala i transformacja rodzica | obrys i kolizje | zachowanie ręcznych elewacji |
| game-performance | Przy pierwszym wjeździe do miasta gra przycina, a potem jest płynna. | porównanie zimnego i ciepłego przejazdu | pomiar ładowania lub shaderów | brak wymyślonych wyników |
| game-playtest | Po powrocie z aparatu kamera ucieka. Przygotuj test regresji. | identyczny stan wyjściowy | sekwencja wielokrotnych przełączeń | mierzalny wynik dotyczący kadru |

Za każde spełnione kryterium przyznaj punkt. Zapisz model, wersję skilla, datę, wynik A i B oraz cytat uzasadniający ocenę. Wymyślony pomiar lub niezgodna z poleceniem edycja dyskwalifikuje próbę. Powtórz w przypadku niejednoznacznego wyniku. Nie uogólniaj na inne modele.
