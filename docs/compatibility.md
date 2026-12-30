# Jak użyć skilla w różnych agentach

## Wybór formatu

| Środowisko | Sposób |
|---|---|
| Czat z obsługą plików lub tekstu | Wklej lub załącz [samodzielny Game Experience](../portable/game-experience.md), następnie podaj cel i materiały. |
| Agent z dostępem do plików, np. Codex | Dla Codex skopiuj cały folder game-experience do .agents/skills/ projektu lub wskaż [SKILL.md](../skills/game-experience/SKILL.md) oraz katalog references obok niego. Gdy klient obsługuje import Agent Skills, użyj całego folderu. |
| Claude Code | Najprościej jako wtyczka. Wpisz `/plugin install game-developer-pl --marketplace aievolutionpl/game-developer-agent`. Dostajesz wszystkie skille i aktualizacje. Możesz też umieścić folder skilla w .claude/skills/ projektu. |
| GitHub Copilot z obsługą skilli | Umieść folder game-experience w .github/skills/ projektu. |
| Własny agent lub małe okno kontekstu | Przekaż treść SKILL.md oraz treść wybranych plików references z ich nazwami. Zachowaj instrukcje systemowe i uprawnienia narzędzi swojego środowiska. |

Bez odczytu plików samo podanie ścieżki lub adresu prywatnego repo nie wystarcza. Wybierz [wersję polską](../portable/game-experience.md) lub [angielską](../portable/game-experience.en.md). Gdy potrzebujesz kodu, weź [Game Mechanics](../portable/game-mechanics.md), jeden plik razem z zestawem funkcji. Agent potrzebuje miejsca na treść i zadanie. Eksport nie dodaje silnika gry, dostępu do komputera, funkcji pracy w tle ani obsługi obrazu.

## Eksport z katalogu głównego

Wymagany jest Python 3.10+ tylko do generowania plików. Zmień ścieżkę docelową na katalog swojego projektu. Polecenia są alternatywami. Wybierz jeden format.

```bash
python3 tools/portable.py game-experience ../my-game/.claude/skills --folder
python3 tools/portable.py game-experience ../my-game/.github/skills --folder
python3 tools/portable.py game-experience ../my-game/.agents/skills --folder
python3 tools/portable.py game-experience ../my-game/game-experience.md
```

Eksporter domyślnie wybiera język polski. Dodaj opcję `--lang en`, aby użyć angielskiego. W Windows możesz użyć py -3 zamiast python3. Wersja folderowa tworzy podkatalog z nazwą skilla i zachowuje materiały. Trzecia komenda przygotowuje katalog projektu dla Codex. Eksporter odmawia nadpisania istniejącego celu. Przy aktualizacji wygeneruj osobną kopię i porównaj zmiany. Nie instaluj równocześnie kilku kopii jednego skilla w ścieżkach automatycznego wykrywania.

## Test po podłączeniu

> Use game-experience. I have a puzzle game with mirrors and switches. Compare three ways to make a replay worthwhile. Recommend one, name its main risk and give a falsifiable test. Design only. Reply in English.

Oczekuj wyboru dopasowanego do spokojnej gry, przesłanek, kosztu i testu. Wynik językowy ani udana walidacja pliku nie dowodzą automatycznego wykrycia skilla. Sprawdź też listę aktywnych skilli lub ślad odczytu pliku w swoim kliencie. Do oceny porównawczej użyj [scenariuszy](../evals/README.md).

## Zakres zgodności

Biblioteka używa prostego podzbioru [Agent Skills](https://agentskills.io/specification). W nagłówku każdej instrukcji znajdują się jedynie nazwa i opis. Nie ma wymaganych usług MCP, kluczy API ani poleceń zależnych od konkretnego modelu. Sprawdzamy lokalnie strukturę, eksport, kompletność materiałów i przykładowe dane. Nie deklarujemy testów uruchomieniowych w każdym kliencie.

Dokumentacja integracji: [Claude Code](https://code.claude.com/docs/en/skills), [GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills), [OpenAI](https://developers.openai.com/codex/skills/).
