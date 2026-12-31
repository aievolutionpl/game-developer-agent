---
name: game-autoplay
description: Uruchamiaj powtarzalne testy gier webowych, Godot, Unity i Unreal. Sprawdzaj raporty oraz regresje.
---
# AutoPlay

1. Wybierz zaufany projekt i lokalne testy. Sprawdź wersję silnika, zależności i komendę. Plany web zawierają wykonywalne wyrażenia. Przejrzyj je przed startem. Użyj zapisu testowego, bez danych gracza.

2. Ustal wejścia, ziarno, stan początkowy i oczekiwany wynik. Zapisz przypadek poprawny, graniczny i pięć restartów. Podaj osobny katalog --out dla każdej próby. Skrypt scripts/run.py wymaga Python 3.10+. Instrukcje poniżej zakładają pełne repo.

3. Porównaj summary.json z surowym raportem i oczekiwaną listą przypadków. Brak silnika, asercji, danych lub niepełny przebieg oznacz jako niezweryfikowane. Przy błędzie sprawdź run.log. Powtórz po jednej poprawce. Nie myl błędu środowiska z błędem gry.

4. Oddaj wersję, polecenie, wyniki, ścieżki dowodów i braki. Obejrzyj zrzuty osobno. Automatyczny test logiki nie potwierdza jakości obrazu ani zabawy.

## Integracje

Z katalogu repozytorium uruchom wybrany przykład. Zastąp ścieżki i nazwę zestawu własnymi. Podaj --exe ze ścieżką programu, jeśli nie ma go w PATH. Po osobnej instalacji wskaż właściwą ścieżkę do run.py.

```bash
python3 skills/game-autoplay/scripts/run.py web . --page demo/ --plan demo/plan.json --out playtest/web1
python3 skills/game-autoplay/scripts/run.py godot examples/godot --out playtest/godot1
python3 skills/game-autoplay/scripts/run.py unity ./MyGame --mode PlayMode --out playtest/unity1
python3 skills/game-autoplay/scripts/run.py unreal ./MyGame/MyGame.uproject --suite Project.Gameplay --out playtest/ue1
```

- Web wymaga Node 22+, Chromium i sąsiedniego game-playtest lub --player ze ścieżką do play.mjs. Plan demo sprawdza ruch, skok, zdrowie i restart. Obejrzyj sheet.png i report.json.
- Godot 4 uruchamia skrypt SceneTree (--script autoplay.gd). Wypisz dla każdej próby linię GDA {"name":"gate","ok":true} z faktycznym wynikiem i zakończ quit(1) przy błędzie. Przykład testuje bramę bez renderowania.
- Unity wymaga zamkniętego projektu z Unity Test Framework i testami PlayMode lub EditMode. Opcjonalne --suite filtruje testy. Sprawdź results.xml i unity.log.
- Unreal wymaga zbudowanego projektu z włączonymi testami Automation, prefiksu --suite oraz edytora. Sprawdź index.json. Dostosuj --timeout w sekundach przy kompilacji shaderów.
- Unity i Unreal uruchamiają istniejące testy projektu. W tej wersji sprawdzono formaty na danych przykładowych. Pomiń wnioski o zgodności z konkretną wersją do próby w edytorze.
