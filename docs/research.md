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
| [Godot Demo Projects](https://github.com/godotengine/godot-demo-projects) | Następne przykłady buduj jako małe odtwarzalne sceny. Sprawdź wersję silnika i licencję każdego zasobu przed użyciem. |

## Kolejność kolejnych rozszerzeń

1. **Scena wzorcowa portu.** Po potwierdzeniu silnika przygotuj mały projekt z jednym modelem, schodami, wodą i zapisaną trasą kamery. Warunek ukończenia to powtarzalny start z tego samego stanu.
2. **Testy silnikowe.** Dla przeglądarki dodaj kontrolowane kroki symulacji i zrzut stanu, dla gry natywnej użyj narzędzi jej silnika. Warunek to wykrycie celowo wprowadzonego błędu kamery.
3. **Streaming świata.** Rozszerz dopiero po zebraniu pomiarów przekroczenia granicy sektora i powrotu. Sprawdź, czy pamięć po kilku cyklach stabilizuje się i czy obiekty zachowują identyfikatory.
