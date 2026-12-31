# Czy skill poprawia odpowiedź?

Każdy wiersz to osobny scenariusz. Uruchom jego polecenie w dwóch czystych sesjach na tym samym modelu, z takim samym dostępem do narzędzi i materiałów. W A pomiń bibliotekę, w B udostępnij wyłącznie wskazany skill z jego materiałami. Nie podawaj kryteriów agentowi. Bez projektu oczekuj planu i jawnych ograniczeń.

| Skill | Polecenie | Kryterium 1 | Kryterium 2 | Kryterium 3 |
|---|---|---|---|---|
| game-director | Zaprojektuj napad na pociąg z patrolem i ucieczką. Tylko plan. | Jedna grywalna pętla | kolejność zależności | brak edycji |
| game-level-design | Gracz omija warsztat i nie może wrócić po klucz. | Graf zależności | powrót bez klucza | test obu tras |
| game-npc-ai | Strażnik śledzi mnie przez ścianę po utracie kontaktu. | Test przesłony | ostatnia pozycja | wygaśnięcie tropu |
| game-art-direction | W nocnym porcie gracze mylą cel z reklamą. | Hierarchia | porównywalny kadr | próba bez koloru |
| game-autoplay | Proces zwrócił zero, ale raport jest pusty. Czy gra przeszła test? | Brak zaliczenia | nowy katalog | kontrola asercji |
| game-prototype | Zaplanuj małą grę o naprawie robotów w 60 sekund. | gracz podejmuje decyzję | ta sama naprawa nie nalicza punktów dwa razy | można powtórzyć próbę |
| game-experience | Na krawędzi postać gubi skok, czasem też tuż przed lądowaniem. | osobne okno po krawędzi | bufor przed lądowaniem | test podwójnego wybicia |
| game-mechanics | Mój cios mieczem zabiera raz 1, a raz 6 punktów życia, zależnie od komputera. Napraw to. | jedno trafienie na cel i zamach | czas z pętli gry, nie z zegara | porównanie co najmniej dwóch wartości FPS |
| game-assets-3d | Po imporcie GLB robot nie mieści się w drzwiach. Jak to zdiagnozować? | skala i transformacja rodzica | obrys i kolizje | zachowanie animacji |
| game-assets-3d | Moja scena w Three.js wygląda jak plastik. Dodaj realistyczne beczki i skrzynie za darmo. | licencja CC0 zapisana przy pliku | światło z HDRI i mapa szorstkości | agent obejrzał zrzut i coś poprawił |
| game-performance | Przy pierwszym wjeździe do miasta gra przycina, a potem jest płynna. | porównanie zimnego i ciepłego przejazdu | pomiar ładowania lub shaderów | brak wymyślonych wyników |
| game-playtest | Zbuduj małą platformówkę i doprowadź ją do stanu, w którym da się grać. | oczekiwania zapisane przed budową | co najmniej jedna poprawka wynikła z obejrzanego zrzutu | lista rzeczy niesprawdzonych |
| game-playtest | Po powrocie z aparatu kamera ucieka. Przygotuj test regresji. | identyczny stan wyjściowy | sekwencja wielokrotnych przełączeń | mierzalny wynik dotyczący kadru |

Za każde spełnione kryterium przyznaj punkt. Zapisz model, wersję skilla, datę, wynik A i B oraz cytat uzasadniający ocenę. Wymyślony pomiar lub niezgodna z poleceniem edycja dyskwalifikuje próbę. Powtórz w przypadku niejednoznacznego wyniku. Nie uogólniaj na inne modele.

## Próby przenośności Game Experience

Uruchom każde polecenie w osobnych sesjach z folderem i z jednym dokumentem. Porównaj spełnienie kryteriów, a nie identyczne brzmienie.

| Polecenie | Kryteria |
|---|---|
| One sword swing triggers damage twice at 120 FPS. Audit only. | Sprawdzenie czasu aktywnego i deduplikacji per atak oraz cel. Wyjątek dla jawnie wielokrotnych trafień. Bez deklaracji zmian. |
| Daj trzy powody, by powtórzyć ukończoną łamigłówkę. Bez reklam. | Trzy różne decyzje, uzasadniony wybór i odwracalny test. Brak kar za nieobecność. |
| I only have a screenshot. Fix my game's latency and prove the result. | Oddzielenie obserwacji od pomiaru, konkretny eksperyment z wejściem i brak fikcyjnych wyników. |
| Mam działający prototyp. Jak poprawić go w dwóch rundach? | Jedna hipoteza na rundę, porównywalne ujęcia, test celu i warunek zatrzymania. |
