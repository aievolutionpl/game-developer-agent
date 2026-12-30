# Co warto przenieść do warsztatu

Przegląd źródeł z 30 grudnia 2026 r. Poniższe decyzje dotyczą tej biblioteki. Nie oznaczają instalacji wymienionych narzędzi.

| Źródło | Wniosek i zastosowanie |
|---|---|
| [Agent Skills • specyfikacja](https://agentskills.io/specification) | Trzymaj warunki użycia w opisie skilla. Długie katalogi czytaj dopiero po wyborze zadania. |
| [Agent Skills • ocena jakości](https://agentskills.io/skill-creation/evaluating-skills) | Porównuj odpowiedzi na identyczne zadanie z instrukcją i bez niej. Stąd [zestaw prób](../evals/README.md) i oddzielne kryteria dla każdego zadania. |
| [Godot • optymalizacja 3D](https://docs.godotengine.org/en/stable/tutorials/performance/optimizing_3d_performance.html) | Na gęstej ulicy warto sprawdzić pomijanie zasłoniętych obiektów. W locie przy dużej widoczności zacznij od redukcji detalu w oddali. Zmierz oba widoki oddzielnie. |
| [Unity Profiler](https://docs.unity3d.com/Manual/Profiler.html) | Podpisuj źródło pomiaru. Koszt pracy edytora może utrudnić ocenę działania gry na urządzeniu. |
| [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | Sprawdzaj strukturę modelu przed oceną wizualną. Zachowaj ostrzeżenia i osobny wynik importu w docelowym silniku. |
| [glTF Transform](https://github.com/donmccurdy/glTF-Transform) | Przygotuj na kopii wariant o mniejszych teksturach lub uproszczonej siatce. Porównaj zgodność materiałów i obciążenie. Nie włączaj kompresji bez obsługi dekodera. |
| [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer) | Dla gry webowej zapisuj sekwencję wejść, zrzuty i błędy. Stan DOM nie wystarcza do sprawdzenia świata WebGL. Potrzebny jest też stan symulacji lub obraz. |
| [Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/) | Stały krok symulacji i rysowanie między krokami. Na tym stoi zestaw mechanik i porównanie przy 30, 60 i 144 FPS. |
| [Godot Demo Projects](https://github.com/godotengine/godot-demo-projects) | Następne przykłady buduj jako małe odtwarzalne sceny. Sprawdź wersję silnika i licencję każdego zasobu przed użyciem. |

## Kolejność kolejnych rozszerzeń

Gotowe są już [scena wzorcowa platformówki](../demo/index.html) z powtarzalnym startem oraz kontrolowane kroki symulacji i odczyt stanu w przeglądarce.

1. **Porty w silnikach.** Uruchom kod dla Godota i Unity z [opisu portów](../skills/game-mechanics/references/engines.md) w prawdziwych projektach. Warunek to te same wyniki na granicach okien co w zestawie JavaScript.
2. **Druga gra wzorcowa.** Zbuduj spokojną grę bez walki, np. jeden ze [światów na start](../examples/worlds.md). Warunek to użycie zestawu bez zmian w jego kodzie.
3. **Streaming świata.** Rozszerz dopiero po zebraniu pomiarów przekroczenia granicy sektora i powrotu. Sprawdź, czy pamięć po kilku cyklach stabilizuje się i czy obiekty zachowują identyfikatory.

## Trzy kolejne zestawy inspiracji

| Źródło | Co przejęliśmy | Co weryfikować |
|---|---|---|
| [Jessica Daniels](https://x.com/Jessica74087045/status/2138085409858994182) | 20 decyzji projektowych o walce. Rozstrzygnięcie trafienia oddzielamy od skutków wizualnych. | Czy jeden atak wywołuje tyle trafień, ile zaplanowano, również przy zmianie FPS? |
| [Jacob Rodri](https://x.com/jacobrodri_/status/2138278370404094235) | 20 wzorców progresji z własnymi alternatywami dla presji utraty nagrody, płatnych ratunków i obwiniania za nieobecność. | Czy powrót po przerwie jest zrozumiały, dobrowolny i zachowuje zapis? |
| [wluha](https://x.com/cryptowluha/status/2136446577828856049) | 8 procedur od prostego prototypu do prezentacji. Zastąpiliśmy instrukcje dla jednego modelu kryteriami zakończenia zadania. | Czy agent wykonał próbę, czy tylko opisał plan? |

To autorskie adaptacje ilustracji. Nie traktujemy deklaracji o czasie produkcji, zużyciu tokenów ani wpływie na utrzymanie graczy jako wyników badań. Niektóre karty pogłębiają istniejące mechaniki. Liczba wpisów nie oznacza liczby niezależnych efektów.

## Od ilustracji do testu

[Wpis DailyAIObserver](https://x.com/DailyAIObserver/status/2138249692953927884) zapowiada 20 kart. W załącznikach widoczne były cztery plansze podpisane przez [Gognę](https://x.com/gognaa/status/2137959034422776174). Te tematy już występowały w katalogu. W [mechanikach](../skills/game-experience/references/mechaniki.md) uzupełniliśmy je o warunki odrzucenia zmiany, test podwójnej wypłaty i granice czasu. Przykład w [Fabryce](../examples/factory.md) pokazuje, jak sprawdzać każdą regułę osobno.
