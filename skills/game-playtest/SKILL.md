---
name: game-playtest
description: Odtwarzaj usterki gier i sprawdzaj, czy poprawka działa, na powtarzalnej trasie. Używaj po każdej zmianie w grze, przy błędach pojawiających się czasem, testach regresji i automatycznym graniu w przeglądarce. Reproduce game bugs, verify fixes, compare builds and drive a browser game with scripted input.
---
# Próba porównawcza

Cel jest prosty. Ktoś inny ma dostać twój raport i zobaczyć to samo co ty.

1. Zapisz wersję, urządzenie, rozdzielczość, ustawienia, wejście, trasę i warunek akceptacji. Zachowaj zapis użytkownika. Wybierz stan testowy z ustalonym ziarnem i porą dnia, jeśli są dostępne.
2. Odtwórz błąd na wersji wyjściowej. Odnotuj kroki, oczekiwany wynik i wynik obserwowany. Gdy błąd jest nieregularny, podaj liczbę wystąpień na liczbę prób.
3. Po zmianie powtórz tę samą sekwencję. Sprawdź granicę działania, zbyt wczesne i spóźnione wejście, pauzę, utratę fokusu i pięć restartów. Zweryfikuj brak powielonych zdarzeń, punktów i narastania liczby obiektów.
4. Dla wydajności oddziel zimny start od rozgrzanej sceny. Wykonaj po trzy przejazdy. Raportuj medianę i P95 czasu klatki w milisekundach dla każdej próby. Dla regresji izoluj koszt CPU, GPU lub ładowania danych przez pojedyncze przełączniki.
5. Oznacz każdy scenariusz jako zaliczony, niezaliczony lub niewykonany. Podaj dowód i ograniczenia. Test logiki bez renderowania nie potwierdza jakości obrazu. Emulacja nie potwierdza wyniku na fizycznym telefonie.

## Gry przeglądarkowe

Jeżeli projekt korzysta z Playwright, zachowaj lokalnie ślad nieudanej próby i odtwórz sekwencję wejść. Dla canvas lub WebGL sprawdź też obraz oraz dostępny w testach stan gracza. Przy stałym ziarnie użyj kontrolowanego kroku symulacji, jeśli wspiera go projekt. Zapisuj moment wejścia, zmianę stanu i widoczną reakcję. Nie publikuj śladów zawierających dane sesji.

### Uchwyt testowy

Agent, który klika w obraz i czeka, mierzy własne opóźnienie, a nie grę. Dodaj do gry mały uchwyt, dostępny tylko w wersji deweloperskiej lub z parametrem w adresie. Zachowaj ten kształt.

```js
window.__game = {
  state: () => ({ status, x, y, hp, score, elapsed }), // zwykłe dane, bez obiektów silnika
  input: (keys) => {},      // { right: true, jump: false }, przyciski trzymane do zmiany
  start: () => {},          // świeża próba ze stałym ziarnem
  frame: (ms) => {},        // przesuń grę o tyle czasu
  manual: false,            // true zatrzymuje zwykłą pętlę, czas przesuwa tylko frame()
};
```

Kolejność próby. Ustaw `manual` na true, wywołaj `start`, podaj wejście, przesuń czas, odczytaj stan. Porównuj stan z oczekiwaną wartością, a obraz oglądaj osobno. Jeśli gra używa zestawu z game-mechanics, zapisane wejścia odtworzysz też bez przeglądarki przez `replay`.

Sprawdź sam test. Wyłącz poprawkę i upewnij się, że próba zawodzi. Test, który przechodzi zawsze, niczego nie pilnuje.

## Raport

```text
Wersja i urządzenie:  [commit, przeglądarka lub sprzęt, rozdzielczość]
Kroki:                [wejścia z czasem albo plik z zapisem]
Oczekiwane / wynik:   [wartości]
Częstość:             [x na y prób]
Zaliczone:            [lista z dowodem]
Niezaliczone:         [lista z dowodem]
Niewykonane:          [lista z powodem]
```
