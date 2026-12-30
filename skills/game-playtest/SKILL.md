---
name: game-playtest
description: Odtwarzaj usterki gier, porównuj wydajność i weryfikuj zmiany mechanik, grafiki lub sterowania na powtarzalnej trasie.
---
# Próba porównawcza

1. Zapisz wersję, urządzenie, rozdzielczość, ustawienia, wejście, trasę i warunek akceptacji. Zachowaj zapis użytkownika. Wybierz stan testowy z ustalonym ziarnem i porą dnia, jeśli są dostępne.
2. Odtwórz błąd na wersji wyjściowej. Odnotuj kroki, oczekiwany wynik i wynik obserwowany. Gdy błąd jest nieregularny, podaj liczbę wystąpień na liczbę prób.
3. Po zmianie powtórz tę samą sekwencję. Sprawdź granicę działania, zbyt wczesne i spóźnione wejście, pauzę, utratę fokusu i pięć restartów. Zweryfikuj brak powielonych zdarzeń, punktów i narastania liczby obiektów.
4. Dla wydajności oddziel zimny start od rozgrzanej sceny. Wykonaj po trzy przejazdy. Raportuj medianę i P95 czasu klatki w milisekundach dla każdej próby. Dla regresji izoluj koszt CPU, GPU lub ładowania danych przez pojedyncze przełączniki.
5. Oznacz każdy scenariusz jako zaliczony, niezaliczony lub niewykonany. Podaj dowód i ograniczenia. Test logiki bez renderowania nie potwierdza jakości obrazu. Emulacja nie potwierdza wyniku na fizycznym telefonie.

## Gry przeglądarkowe

Jeżeli projekt korzysta z Playwright, zachowaj lokalnie ślad nieudanej próby i odtwórz sekwencję wejść. Dla canvas lub WebGL sprawdź też obraz oraz dostępny w testach stan gracza. Przy stałym ziarnie użyj kontrolowanego kroku symulacji, jeśli wspiera go projekt. Zapisuj moment wejścia, zmianę stanu i widoczną reakcję. Nie publikuj śladów zawierających dane sesji.
