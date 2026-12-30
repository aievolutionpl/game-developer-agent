# Testowy poziom • Fabryka

**Brief.** W grze platformowej robot ma dotrzeć do bramy. Gracz wybiera bezpieczny pomost albo szybszą drogę przez prasę. Próba trwa około minuty. To projekt poziomu i kryteria odbioru. Gotową wersję w przeglądarce znajdziesz w [demo](../demo/index.html), a jej zasady bez grafiki w [sim.mjs](../demo/sim.mjs).

## Zbuduj jeden fragment

| Etap | Działanie | Jak poznać, że działa |
|---|---|---|
| Nauka | Daj miejsce do próbnego skoku z podłogą poniżej. | Gracz samodzielnie wraca na pomost po upadku. |
| Wybór | Pokaż wolną trasę z jednym ogniwem i trudną z trzema. Najpierw zademonstruj ruch prasy. | Przed decyzją widać oba warianty i zagrożenie, również po wyciszeniu gry. |
| Konsekwencja | Na rozwidleniu ustaw punkt kontrolny. Na końcu wystarczy jedno ogniwo. | Każda droga prowadzi do wygranej. Po błędzie dostępne są obie opcje. |
| Wariant | Po pierwszej wygranej pozwól ponowić etap z ruchomym pomostem. | Gracz zna sterowanie i może odmówić bez utraty wyniku. |

## Cztery eksperymenty

Dodawaj osobno. Zapisz próbę bazową bez premii. Wybierz jeden wariant na iterację.

- **Ryzyko.** Sprawdź, czy gracz potrafi przed skokiem opisać koszt i nagrodę obu dróg. Jeśli nie, popraw kadr lub sylwetkę przeszkody.
- **Zapis.** W trybie punktowym terminal zabezpiecza zdobyte punkty. Sprawdź awarię po zatwierdzeniu i ponowne otwarcie. Jedna operacja daje jedną wypłatę.
- **Seria.** Połącz aktywacje generatorów. Mierz czas symulacji bez pauz. Porównaj aktywację tuż przed końcem i dokładnie na granicy.
- **Precyzja.** Zwykły skok wystarczy. Premia za synchronizację z sygnałem daje dodatkowe punkty. Wyświetl przyczynę premii. Sprawdź możliwość poszerzenia okna.

[Parametry i wartości oczekiwane](../skills/game-experience/references/mechaniki.md) · [Zasady sterowania](../skills/game-experience/references/game-feel.md)

## Raport do wypełnienia po próbie

| Próba | Wymaganie | Status początkowy |
|---|---|---|
| Zwycięstwo | Ukończenie każdą z dróg bez premii | Do sprawdzenia |
| Awaria | Pięć powtórek bez dubli punktów ani sygnałów | Do sprawdzenia |
| Dostępność | Czytelny sygnał bez dźwięku, koloru i drgań | Do sprawdzenia |
| Wydajność | Pomiar czasu klatki na sprzęcie docelowym przed i po | Do sprawdzenia |

Dołącz wersję gry, urządzenie, kroki odtworzenia i dowód. Jeśli masz tylko kod, oznacz próby interaktywne jako niewykonane.
