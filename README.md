# Game Developer Agent

**5 skilli dla agentów AI budujących gry 2D i 3D · 100 wpisów projektowych i 8 procedur · testy lokalne**

Od pierwszej grywalnej sceny po diagnozę przycięć. Daj agentowi ten katalog oraz dostęp do kodu gry. Agent dobierze procedurę do problemu, wprowadzi zmianę w projekcie i opisze, co udało się sprawdzić.

[Instrukcja dla agenta](AGENTS.md) · [Przykład Jersey 3D](examples/jersey.md) · [Źródła i decyzje](docs/research.md) · [Zgłoś poradę](CONTRIBUTING.md)

## Wybierz sposób użycia

**[Game Experience do wklejenia w czacie](portable/game-experience.md)** · [Import do agenta](docs/compatibility.md) · [Testy porównawcze](evals/README.md)

**English quick start.** Attach the standalone Markdown file or point your agent at the complete skill folder. The instructions are primarily in Polish. Ask a multilingual agent to reply in your language.

> Use Game Experience. Suggest three distinct improvements to my game. Compare the player decision, implementation cost and main risk. Pick one and design a small test that could prove it wrong. Do not edit files.

## Start w jednej minucie

Sklonuj repozytorium obok katalogu gry. Do prywatnego repo potrzebujesz dostępu na GitHubie.

```bash
git clone https://github.com/aievolutionpl/game-developer-agent.git
```

Otwórz oba katalogi w środowisku agenta. Wklej polecenie i podmień nazwę folderu gry.

> Przeczytaj game-developer-agent/AGENTS.md. Gra jest w ./jersey-3d. Po przejściu ze spaceru do trybu fotograficznego kamera przesuwa kadr. Odtwórz błąd, znajdź przyczynę i wprowadź najmniejszą poprawkę. Sprawdź pięć przełączeń w obie strony, także po obrocie przy ścianie. Podaj wynik przed i po oraz testy, których nie udało się wykonać.

Repozytorium dostarcza instrukcje i narzędzia. Uruchamiasz je w swoim agencie i silniku gry. Możesz też wskazać agentowi pojedynczy plik SKILL.md wraz z jego katalogiem. Do czytania porad nie potrzebujesz Pythona.

## Wybierz zadanie

| Co chcesz osiągnąć | Otwórz | Czego oczekiwać |
|---|---|---|
| Mam pomysł, chcę w niego zagrać | [Game Prototype](skills/game-prototype/SKILL.md) | Jedna scena, decyzja, wynik i powtórka |
| Gracz gubi cel albo walczy z kamerą | [Game Experience](skills/game-experience/SKILL.md) | Diagnoza, poprawka i przypadek graniczny |
| Budynek GLB wygląda źle po imporcie | [Game Assets 3D](skills/game-assets-3d/SKILL.md) | Ocena skali, materiałów, kolizji i LOD |
| Przy wjeździe do miasta obraz się zacina | [Game Performance](skills/game-performance/SKILL.md) | Pomiar CPU, GPU lub ładowania oraz porównanie wariantów |
| Chcę wiedzieć, czy poprawka działa | [Game Playtest](skills/game-playtest/SKILL.md) | Kroki odtworzenia, wynik i lista regresji |

## Biblioteka technik

| [Projektowanie gry](skills/game-experience/references/mechaniki.md) | [Game feel](skills/game-experience/references/game-feel.md) | [Realizm 3D](skills/game-experience/references/realizm-3d.md) |
|---|---|---|
| Ryzyko i nagroda, sekrety, progresja, powrót po porażce | Buforowanie wejścia, reakcja kamery, kolizje, dźwięk | Głębia wody, mokry asfalt, mgła, szkło i oświetlenie |

| Dodatkowy katalog | Zastosowanie |
|---|---|
| [Walka • 20](skills/game-experience/references/combat.md) | Kontakt, obrona, odrzut, okna czasowe i ograniczenie efektów |
| [Progresja • 20](skills/game-experience/references/progression.md) | Kolekcje, dobrowolne powroty i uczciwe wyzwania |
| [Praca agenta • 8](skills/game-experience/references/iteration.md) | Prototyp, analiza obrazu, iteracja, recenzja i demo |

Najpierw sprawdź jeden objaw. Na przykład płaska woda w porcie może wymagać korekty widoczności dna. Dodawanie kosztownych odbić przed takim testem utrudni ustalenie, co poprawiło obraz.

## Przykład • Jersey 3D

**Cel** to czytelne płycizny w St Aubin podczas odpływu. [Scenariusz terenowy](examples/jersey.md) prowadzi od tego samego ujęcia przy trzech poziomach wody do osobnej próby na telefonie.

> Przeprowadź wyłącznie audyt portu. Wskaż dowody z kodu lub nagrania. Zaproponuj jedną zmianę materiału wody, wariant dla telefonu i test wykrywający pianę na odsłoniętym piasku. Nie zmieniaj symulacji pływów.

## Porównaj dwie wersje gry

W katalogu repozytorium uruchom przykład z Pythonem 3.10+ bez instalowania zależności.

```bash
python3 tools/frames.py examples/before.csv examples/after.csv
```

**Przykład na danych syntetycznych.** To krótkie serie do nauki obsługi narzędzia. Nie są pomiarami Jersey 3D.

| Przejazd | P95 przed | P95 po | Zmiana |
|---|---:|---:|---:|
| 1 | 14 ms | 12 ms | −14,29% |
| 2 | 15 ms | 13 ms | −13,33% |
| 3 | 16 ms | 14 ms | −12,50% |

P95 to czas, którego nie przekracza co najmniej 95% klatek w próbie. Niższy czas oznacza szybsze klatki. Narzędzie pokazuje również medianę i maksimum. Mediana procentowych zmian P95 w tym przykładzie wynosi −13,33%.

Dla własnych danych przygotuj dwa CSV z nagłówkiem `run,frame_ms`. Każdy wiersz to jedna klatka, np. `port-1,16.7`. Użyj tych samych identyfikatorów przejazdów w obu plikach. Zapisuj pełną trasę na tym samym sprzęcie i przy tych samych ustawieniach. Skrypt porównuje dostarczone próbki, sam nie rejestruje obrazu ani czasu klatek. Ostrzeżenie o małej próbie jest wskazówką, a nie testem istotności.

## Jak sprawdzamy jakość

```bash
python3 tools/check.py
python3 -m unittest discover -s tests -v
```

Pierwsze polecenie kontroluje katalogi, odnośniki i zestaw scenariuszy. Drugie sprawdza obliczenia, obsługę błędów, eksport oraz aktualność wersji do czatu. [Ocena odpowiedzi agenta](evals/README.md) wymaga osobnej próby z wybranym modelem.

Nową technikę dodaj przez [szablon zgłoszenia](.github/ISSUE_TEMPLATE/technique.md). Dołącz źródło, objaw i sposób sprawdzenia rezultatu. [Zasady rozwoju biblioteki](CONTRIBUTING.md) wyjaśniają, kiedy oznaczyć rozwiązanie jako sprawdzone.
