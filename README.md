# Game Developer Agent

Warsztat dla agentów budujących gry 2D i 3D. Zawiera instrukcje, skille i przykłady testów. Działa z agentem, który potrafi czytać pliki projektu.

## Zacznij od jednego zadania

Otwórz ten katalog obok kodu gry i wskaż agentowi [AGENTS.md](AGENTS.md). Przy pracy w osobnym projekcie podaj też ścieżkę do jego źródeł.

> Przeczytaj AGENTS.md z game-developer-agent. W mojej grze 3D przejście ze spaceru do fotografowania przesuwa kadr. Odtwórz błąd, popraw kamerę i sprawdź pięć przełączeń w obie strony. Zachowaj sterowanie i pokaż wyniki.

| Zadanie | Od czego zacząć |
|---|---|
| Pierwsza grywalna scena | [Game Prototype](skills/game-prototype/SKILL.md) |
| Poprawa istniejącej gry | [Game Experience](skills/game-experience/SKILL.md) |
| Regresja lub spadki płynności | [Game Playtest](skills/game-playtest/SKILL.md) |

## Biblioteka

- [20 mechanik rozgrywki](skills/game-experience/references/mechaniki.md) • decyzje, progresja i eksploracja
- [20 technik game feel](skills/game-experience/references/game-feel.md) • kamera, sterowanie i reakcje
- [20 technik realizmu 3D](skills/game-experience/references/realizm-3d.md) • światło, materiały i otoczenie

Każdy katalog wskazuje źródło inspiracji. Niektóre zasady rozwijają ten sam problem z różnych stron. Parametry są punktami startowymi do prób.

## Rozwój

[Przykład Jersey 3D](examples/jersey.md) pokazuje, jak przełożyć pomysł na sprawdzalną zmianę. Nowe materiały zgłaszaj przez Issues, wybierając szablon „Nowa technika”. [Zasady oceny](CONTRIBUTING.md) pomagają odróżnić pomysł od potwierdzonego wyniku.

Uruchom lokalnie `python3 tools/check.py` z katalogu głównego. Test sprawdza strukturę kolekcji. Testy gier wykonuj oddzielnie w ich projektach.
