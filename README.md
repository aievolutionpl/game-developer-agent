<div align="center">

**Polski**　 /　 [English](README.en.md)

</div>

![Game Developer Agent. Robot przeskakuje między pomostami w fabryce.](docs/images/banner.webp)

<div align="center">

**5 skilli**　 ·　 **100 technik projektowania**　 ·　 **8 procedur pracy**　 ·　 **2D i 3D**

[**Wersja do czatu**](portable/game-experience.md)　 /　 [**Integracja**](docs/compatibility.md)　 /　 [**Przykładowy poziom**](examples/factory.md)　 /　 [**Instrukcje dla agenta**](AGENTS.md)

</div>

# Game Developer Agent

**„Przecież nacisnąłem skok. Dlaczego spadłem?”** Jeśli gracz nacisnął przycisk odrobinę za wcześnie, gra może zapamiętać ten ruch do lądowania. Jeśli zrobił to tuż po zejściu z platformy, potrzebuje krótkiego okna na wybicie. Ten sam objaw, dwie różne poprawki.

Game Developer Agent pomaga przejść od takiej obserwacji do działającej zmiany i testu, który pokaże, czy problem wraca.

**Skill to instrukcja pracy dla agenta AI.** Podpowiada mu, co sprawdzić, jak dobrać poprawkę i po czym poznać, że działa. Ty określasz cel. Agent korzysta z dostępnego kodu i narzędzi. Silnik gry odpowiada za uruchomienie sceny.

![Proces agenta. Zadanie, wybór skilla, zmiana i test. Po błędzie powrót do poprawki.](docs/images/workflow.svg)

## Zacznij tutaj

| Masz… | Zrób pierwszy krok |
|---|---|
| Pomysł i zwykły czat | Otwórz [Game Experience w jednym pliku](portable/game-experience.md). Pobierz Markdown i załącz go do rozmowy albo wklej treść. |
| Grę i agenta z dostępem do plików | Podłącz wybrany folder ze skillem według instrukcji poniżej. Udostępnij też projekt gry. |
| Zespół lub własnego agenta | Zacznij od [AGENTS.md](AGENTS.md). Wskaż katalog biblioteki i osobno katalog gry. Dołączaj materiały odpowiednie do zadania. |

**Pierwszy prompt** · działa również bez kodu

```text
Użyj Game Experience. Projektuję platformówkę, w której robot naprawia fabrykę.
Gracz ma minutę na dotarcie do bramy. Zaproponuj trzy różne decyzje,
które urozmaicą drogę. Porównaj koszt i ryzyko. Wybierz jedną.
Opisz najprostszy test, który pokaże, czy pomysł jest zrozumiały.
Na razie tylko projekt, bez zmian w plikach.
```

> [!TIP]
> Dobry opis błędu zawiera sekwencję ruchów, oczekiwany wynik i jedną rzecz, której agent nie powinien zmieniać. Na przykład „Po puszczeniu skoku pod niskim sufitem robot zawisa. Ma zacząć spadać. Zachowaj wysokość pełnego skoku”.

## Jaki skill wybrać?

| Problem gracza lub twórcy | Skill | Co otrzymasz |
|---|---|---|
| „Mam pomysł, ale nie wiem, co zbudować najpierw” | [Game Prototype](skills/game-prototype/SKILL.md) | Małą scenę z celem, wyborem i możliwością powtórki |
| „Skok jest toporny, a poziom szybko nudzi” | [Game Experience](skills/game-experience/SKILL.md) | Diagnozę, warianty poprawy i test sterowania |
| „Po imporcie model nie mieści się w drzwiach” | [Game Assets 3D](skills/game-assets-3d/SKILL.md) | Kontrolę skali, materiałów, animacji i kolizji |
| „Przy pierwszym wejściu do hali obraz przycina” | [Game Performance](skills/game-performance/SKILL.md) | Plan pomiaru i porównanie CPU, GPU oraz ładowania |
| „Jak sprawdzić, czy poprawka niczego nie zepsuła?” | [Game Playtest](skills/game-playtest/SKILL.md) | Powtarzalne próby, dowody i listę niewykonanych testów |

> [!NOTE]
> Do pracy nad pomysłami wystarczy czat. Aby zmienić grę, agent potrzebuje dostępu do jej plików. Do potwierdzenia działania potrzebuje też możliwości uruchomienia gry lub wyników prób z urządzenia.

## Od brył do grywalnego poziomu

![Trzy ilustracje tego samego skoku. Prosta geometria, kontrola toru lotu i docelowa oprawa.](docs/images/process.webp)

*Grafika koncepcyjna. Od lewej widać układ poziomu, tor skoku i oprawę docelową.*

| 01 · Zbuduj | 02 · Sprawdź | 03 · Dopracuj |
|---|---|---|
| Ustaw dwie platformy, robota i bramę. Pozwól od razu spróbować ponownie. | Zaznacz obszary kolizji i punkt lądowania. Sprawdź skok chwilę przed krawędzią i tuż za nią. | Dodaj animację, dźwięk i światło. Powtórz test bez dźwięku i z wyłączonymi drganiami. |

### Cztery decyzje, które zmieniają rozgrywkę

**Ryzyko czy pewny wynik?** Dolna droga daje jedno ogniwo. Na górnej widać trzy i ruchomą prasę. Gracz powinien zauważyć zagrożenie, zanim wybierze trasę. Obie drogi prowadzą do bramy.

**Zapisać punkty czy iść dalej?** Terminal pozwala zabezpieczyć wynik. Porażka może zabrać jedynie niezapisaną pulę. Sprawdź, co się stanie, gdy gracz zatwierdzi wypłatę dwukrotnie.

**Utrzymać serię czy zwolnić?** Kolejne generatory odnawiają licznik. Jeśli seria trwa dwie sekundy, sprawdź oddzielnie 1999 i 2000 ms. Pauza powinna zatrzymać odliczanie.

**Zagrać bezpiecznie czy precyzyjnie?** Zwykły skok wystarcza do ukończenia poziomu. Zsynchronizowanie go z sygnałem daje premię. Gracz powinien wiedzieć, za co ją dostał.

[**Otwórz scenariusz Fabryki i kartę odbioru →**](examples/factory.md)

## Integracja krok po kroku

### 1. Przygotuj katalogi

Poniższe polecenia zakładają, że istniejący projekt nazywa się `my-game`. Otwórz terminal w folderze nadrzędnym gry. Jeżeli twój projekt ma inną nazwę, podmień ją w poleceniach.

```bash
git clone https://github.com/aievolutionpl/game-developer-agent.git
cd game-developer-agent
```

### 2. Podłącz jeden skill

Wybierz **jedną** z poniższych opcji. Skrypt wymaga Pythona 3.10+ bez dodatkowych pakietów. W Windows możesz zamienić `python3` na `py -3`. Ręcznie wystarczy skopiować cały folder `skills/game-experience` do wybranego katalogu skilli projektu.

<details open>
<summary><strong>Codex</strong> · .agents/skills/</summary>

```bash
python3 tools/portable.py game-experience ../my-game/.agents/skills --folder
```

Sprawdź, czy w projekcie gry istnieje `.agents/skills/game-experience/SKILL.md` oraz sąsiedni katalog `references`. Otwórz projekt gry w Codex i wybierz skill przez `$game-experience`, jeśli klient udostępnia listę skilli.

</details>

<details>
<summary><strong>Claude Code</strong> · .claude/skills/</summary>

```bash
python3 tools/portable.py game-experience ../my-game/.claude/skills --folder
```

Otwórz projekt gry i wywołaj `/game-experience` z treścią zadania.

</details>

<details>
<summary><strong>GitHub Copilot</strong> · .github/skills/</summary>

```bash
python3 tools/portable.py game-experience ../my-game/.github/skills --folder
```

W obsługiwanym trybie agenta otwórz projekt gry. Wymień nazwę skilla w poleceniu i sprawdź, czy agent odczytał instrukcję.

</details>

<details>
<summary><strong>Inny agent lub czat</strong> · pojedynczy plik Markdown</summary>

```bash
python3 tools/portable.py game-experience ../my-game/game-experience.md
```

Wskaż agentowi wygenerowany plik lub załącz [gotową wersję](portable/game-experience.md). Przy małym limicie kontekstu przekaż instrukcję SKILL.md i tylko potrzebny materiał z katalogu references.

</details>

**Wybór języka.** Domyślnie otrzymasz polską wersję. Dla angielskiej dodaj do polecenia `--lang en` lub otwórz [angielski przewodnik](README.en.md). Obie wersje mają te same nazwy skilli, dlatego w jednym miejscu instaluj jeden język.

Eksport tworzy kopię i chroni istniejące pliki przed nadpisaniem. Aby zaktualizować skill, przygotuj nową kopię w osobnym folderze i porównaj zmiany. Aby podłączyć inny skill, zastąp `game-experience` nazwą jego katalogu, np. `game-playtest`.

### 3. Sprawdź, czy agent używa instrukcji

```text
Użyj game-experience. Podaj nazwę odczytanego pliku lub sekcji.
Robot czasem nie skacze, gdy nacisnę przycisk tuż przed lądowaniem
albo tuż po zejściu z platformy. Rozróżnij te przypadki.
Przygotuj test, który wykryje podwójne wybicie. Nie zmieniaj kodu.
```

**Po czym poznać dobrą odpowiedź?** Agent rozróżni zapamiętanie wczesnego naciśnięcia od krótkiej tolerancji po zejściu z krawędzi. Wyjaśni, jak zużyć jedno naciśnięcie dokładnie raz. W kliencie z historią narzędzi sprawdź także odczyt plików. Sama trafna odpowiedź nie potwierdza aktywacji skilla.

[Pełna instrukcja integracji i dokumentacja klientów](docs/compatibility.md) · [Scenariusze porównawcze](evals/README.md)

## Kiedy przejść do następnego etapu?

| Etap | Co warto zobaczyć przed dalszą pracą |
|---|---|
| Prototyp | Nowy gracz rozumie cel, wykonuje ruch i umie ponowić próbę bez pomocy autora. |
| Grywalny fragment (vertical slice) | Jedna krótka scena łączy docelowy wygląd, sterowanie, dźwięk, pauzę i wynik na sprzęcie gracza. |
| Produkcja | Dodanie kolejnego poziomu nie wymaga przepisywania zasad. Stare zapisy nadal działają. |
| Wersja do wydania | Gra uruchamia się poza edytorem po czystej instalacji. Znasz ograniczenia i sposób powrotu do poprzedniej wersji. |

### Pięć zasad, które chronią projekt przed kosztownymi poprawkami

- **Najpierw decyzja gracza.** W strategii wybierz jeden dylemat ekonomiczny. W grze logicznej zacznij od jednego układu, który można rozwiązać i cofnąć.
- **Jedna zmiana na próbę.** Zachowaj tę samą trasę, urządzenie i ustawienia. Jeśli zmienisz kamerę i fizykę naraz, trudno będzie ustalić przyczynę poprawy.
- **Oddziel reguły od efektów.** Wynik ustala logika gry. Wyłączenie animacji lub dźwięku nie może zmienić liczby trafień ani nagród.
- **Projektuj powrót po błędzie.** Umożliwiaj przerwanie, wznowienie i ponowienie. Sprawdź, czy zapis po aktualizacji zachowuje postęp.
- **Przed wydaniem sprawdź gotową kompilację.** Zacznij od czystej instalacji na docelowym sprzęcie. Zapisz wersję, wyniki i znane ograniczenia. Sprawdź prawa do modeli, tekstur i dźwięków.

<details>
<summary><strong>Skopiuj brief do własnej gry</strong></summary>

```text
Gra i platforma: […]
Silnik, wersja i katalog gry: […]
Co gracz powinien zrobić w pierwszej minucie: […]
Co obecnie przeszkadza: […]
Co musi pozostać bez zmian: […]
Tryb pracy: pomysły / audyt / wdrożenie
Warunek odbioru: […]

Dobierz skill do problemu. Oddziel obserwacje od hipotez.
Przy wdrożeniu najpierw odtwórz problem, potem wykonaj najmniejszą
poprawkę i powtórz próbę. Podaj wynik przed i po, zmienione pliki
i czego nie udało się sprawdzić.
```

</details>

## Biblioteka technik

| Katalog | Co w nim znajdziesz |
|---|---|
| [20 mechanik gry](skills/game-experience/references/mechaniki.md) | Decyzje, ryzyko, serie, skróty i odkrywanie |
| [20 technik game feel](skills/game-experience/references/game-feel.md) | Kamera, sterowanie, skok i reakcje |
| [20 technik realizmu 3D](skills/game-experience/references/realizm-3d.md) | Światło, materiały, głębia i skala |
| [20 zasad walki](skills/game-experience/references/combat.md) | Kontakt, obrona, odrzut i czas reakcji |
| [20 zasad progresji](skills/game-experience/references/progression.md) | Kolekcje, nagrody i dobrowolne wyzwania |
| [8 procedur pracy agenta](skills/game-experience/references/iteration.md) | Od pierwszej sceny do recenzji i demonstracji |

## Warsztat testowy

<details>
<summary><strong>Porównaj płynność dwóch wersji gry</strong></summary>

Uruchom w głównym katalogu repozytorium.

```bash
python3 tools/frames.py examples/before.csv examples/after.csv
```

| Próba | P95 przed | P95 po | Zmiana |
|---|---:|---:|---:|
| 1 | 14 ms | 12 ms | −14,29% |
| 2 | 15 ms | 13 ms | −13,33% |
| 3 | 16 ms | 14 ms | −12,50% |

To dane syntetyczne. P95 to czas, którego nie przekracza co najmniej 95% klatek w próbie. Im mniej milisekund, tym lepiej. Sprawdź również maksymalny czas klatki, bo pojedyncze przycięcie może zniknąć w statystyce P95.

Dla własnych pomiarów przygotuj dwa pliki CSV z nagłówkiem `run,frame_ms`. Każdy wiersz opisuje jedną klatkę, np. `run-1,16.7`. Użyj tych samych identyfikatorów prób w obu plikach. Skrypt porównuje dostarczone pomiary. Do ich zebrania użyj profilera gry.

</details>

<details>
<summary><strong>Sprawdź strukturę biblioteki, eksport i obliczenia</strong></summary>

```bash
python3 tools/check.py
python3 -m unittest discover -s tests -v
```

Te polecenia testują bibliotekę. Sprawdzenie konkretnej gry wymaga osobnego uruchomienia i prób na urządzeniu docelowym.

</details>

---

[Źródła i decyzje projektowe](docs/research.md) · [Zasady współpracy](CONTRIBUTING.md) · [Zaproponuj technikę](.github/ISSUE_TEMPLATE/technique.md)
