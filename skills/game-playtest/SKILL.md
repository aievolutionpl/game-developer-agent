---
name: game-playtest
description: Zagraj w grę, obejrzyj ją i popraw w pętli zbuduj, zagraj, popraw. Używaj zawsze, gdy budujesz lub zmieniasz grę, zanim powiesz, że działa, a także przy błędach pojawiających się czasem, testach regresji i automatycznym graniu w przeglądarce. Play a browser game with scripted input, take and judge screenshots, reproduce bugs, verify fixes and compare builds in a build, play, fix loop.
---
# Zagraj, zanim powiesz, że działa

Kod, który się uruchamia, to jeszcze nie gra. Dopiero granie pokazuje, że skok jest za niski, wróg zlewa się z tłem, a wyjście wisi poza ekranem.

`SKILL` oznacza folder tego skilla.

## Pętla zbuduj, zagraj, popraw

1. **Zapisz oczekiwania przed budową.** Od trzech do sześciu zdań o tym, co gracz zrobi i zobaczy. Zamień je w plan `plan.json`. Na starym kodzie plan ma zawieść.
2. **Zbuduj najmniejszą wersję**, która może te zdania spełnić.
3. **Zagraj.** Narzędzie otwiera grę, naciska przyciski, sprawdza stan i robi zrzuty. Potrzebuje Node 22 oraz Chrome lub Edge. Niczego nie instaluje.

   ```bash
   node SKILL/scripts/play.mjs folder-gry --plan plan.json --out playtest/01
   ```

4. **Otwórz `playtest/01/sheet.png` i obejrzyj go.** Narzędzie wykryje błąd, brak pliku, pusty lub czarny obraz i niespełnione zdanie. Nie wykryje brzydoty ani nudy. Zapytaj siebie, czy obcy człowiek po dwóch sekundach wie, kim jest, dokąd iść i czego unikać.
5. **Wybierz jeden najgorszy problem.** Kolejność to awaria, sterowanie, kamera, czytelność, cel, a na końcu wygląd. Zapisz go jednym zdaniem i popraw.
6. **Zagraj tym samym planem do nowego folderu** i porównaj oba arkusze. Jeśli jest gorzej, wycofaj zmianę.

Skończ, gdy plan przechodzi i dwa kolejne przeglądy obrazu nie pokazują nic, co przeszkadza grać. Zatrzymaj się też po pięciu rundach albo gdy ten sam problem wraca drugi raz. Wtedy powiedz, co zostało. Nie poprawiaj planu tylko po to, żeby przeszedł.

Jeśli wolno ci użyć drugiego agenta, daj mu same zrzuty i sterowanie, bez kodu i bez listy oczekiwań. Autor widzi to, co chciał zbudować. W [badaniu Play2Code](https://arxiv.org/abs/2605.28258) taka pętla z niezależnym graczem spełniła o 14,6 punktu procentowego więcej wymagań niż zwykły agent piszący kod.

### Plan

```json
{ "steps": [
  { "do": "start" },
  { "wait": 300 },
  { "shot": "początek" },
  { "hold": ["right"], "ms": 900 },
  { "expect": "state.x > 200", "why": "Postać biegnie w prawo" },
  { "tap": "jump", "ms": 200 },
  { "expect": "state.y < 500", "why": "Postać odrywa się od ziemi" },
  { "shot": "skok" },
  { "repeat": 5, "steps": [{ "do": "start" }] },
  { "expect": "state.score === 0", "why": "Restart zeruje wynik" }
] }
```

| Krok | Działanie |
|---|---|
| `hold`, `tap` | trzymaj lub naciśnij przyciski przez `ms` |
| `wait` | przesuń czas gry |
| `shot` | zrzut z podpisem |
| `expect` | warunek na danych z `state()`, `why` opisuje go dla człowieka |
| `do` | `start` albo własny kod na stronie |
| `click` | selektor lub punkt `[x, y]` |
| `repeat` | powtórz `steps` |

Bez planu narzędzie samo naciska typowe klawisze i robi sześć zrzutów. Własne klawisze dopisz w planie, na przykład `"keys": { "jump": "ArrowUp" }`. Wyniki trafiają do `report.json`. Kod wyjścia 0 to brak problemów, 1 to znalezione problemy, 2 to gra, której nie udało się otworzyć.

Grę z Godot lub Unity wyeksportuj do przeglądarki albo przejdź tę samą pętlę we własnym silniku. Liczy się kolejność, a nie narzędzie.

## Próba porównawcza

Cel jest prosty. Ktoś inny ma dostać twój raport i zobaczyć to samo co ty.

1. Zapisz wersję, urządzenie, rozdzielczość, ustawienia, wejście, trasę i warunek akceptacji. Zachowaj zapis użytkownika. Wybierz stan testowy z ustalonym ziarnem i porą dnia, jeśli są dostępne.
2. Odtwórz błąd na wersji wyjściowej. Odnotuj kroki, oczekiwany wynik i wynik obserwowany. Gdy błąd jest nieregularny, podaj liczbę wystąpień na liczbę prób.
3. Po zmianie powtórz tę samą sekwencję. Sprawdź granicę działania, zbyt wczesne i spóźnione wejście, pauzę, utratę fokusu i pięć restartów. Zweryfikuj brak powielonych zdarzeń, punktów i narastania liczby obiektów.
4. Dla wydajności oddziel zimny start od rozgrzanej sceny. Wykonaj po trzy przejazdy. Raportuj medianę i P95 czasu klatki w milisekundach dla każdej próby. Dla regresji izoluj koszt CPU, GPU lub ładowania danych przez pojedyncze przełączniki.
5. Oznacz każdy scenariusz jako zaliczony, niezaliczony lub niewykonany. Podaj dowód i ograniczenia. Test logiki bez renderowania nie potwierdza jakości obrazu. Emulacja nie potwierdza wyniku na fizycznym telefonie.

## Uchwyt testowy

Jeżeli projekt korzysta z Playwright, zachowaj lokalnie ślad nieudanej próby i odtwórz sekwencję wejść. Dla canvas lub WebGL sprawdź też obraz oraz dostępny w testach stan gracza. Przy stałym ziarnie użyj kontrolowanego kroku symulacji, jeśli wspiera go projekt. Zapisuj moment wejścia, zmianę stanu i widoczną reakcję. Nie publikuj śladów zawierających dane sesji.

Agent, który klika w obraz i czeka, mierzy własne opóźnienie, a nie grę. Dodaj do gry mały uchwyt, dostępny tylko w wersji deweloperskiej lub z parametrem w adresie. Zachowaj ten kształt.

```js
window.__game = {
  state: () => ({ status, x, y, hp, score, elapsed }), // zwykłe dane, bez obiektów silnika
  input: (keys) => {},      // { right: true, jump: false }, przyciski trzymane do zmiany
  start: () => {},          // świeża próba ze stałym ziarnem
  frame: (ms) => {},        // przesuń grę o tyle czasu
  manual: false,            // true zatrzymuje zwykłą pętlę, czas przesuwa tylko frame()
  ready: true,              // false, dopóki wczytują się modele i tekstury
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
