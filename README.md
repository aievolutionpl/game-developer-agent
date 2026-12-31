<div align="center">

**Polski**　 /　 [English](README.en.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/banner.webp">
  <img src="docs/images/hero.webp" alt="Game Developer Agent. Robot przeskakuje nad przepaścią do otwartej bramy." width="100%">
</picture>

### Od „mam pomysł na grę” do czegoś, w co chcesz zagrać jeszcze raz

Piękny zwiastun nie uratuje skoku, który nie działa. Ten zestaw uczy agenta AI tego, co gracze czują w palcach: kiedy wybaczyć błąd, jak zadać cios i dlaczego chce się spróbować znowu.

**300 technik**　·　**11 skilli**　·　**przetestowany kod mechanik**　·　**grywalny poziom**　·　**6 światów na start**

[**Zainstaluj**](#instalacja)　 ·　 [**Zagraj w demo**](#zagraj-w-demo)　 ·　 [**Sześć światów**](#jaką-grę-zrobisz)　 ·　 [**Wybierz skill**](#który-skill)　 ·　 [**Wersja do czatu**](portable/game-experience.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/world-duel.webp">
  <img src="docs/images/worlds.webp" alt="Sześć światów: pojedynek z kolosem, dolina z uśpioną maszyną, nocny rajd, wrak stacji, zaśnieżony port i miasto na żółwiu." width="100%">
</picture>

<sub>Grafika koncepcyjna AI. Sześć światów z opisem i promptem czeka <a href="#jaką-grę-zrobisz">niżej</a>.</sub>

</div>

## Ten sam przycisk, dwa wyniki

To, co odróżnia świetną grę od ładnej, trwa jedną dziesiątą sekundy. W każdej parze obie gry dostają identyczne wejścia. Różni je jedna reguła.

<table>
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lab-coyote-still.webp"><img src="docs/images/lab-coyote.webp" alt="Bez reguły robot spada, z regułą przeskakuje przepaść."></picture>

**Spóźniony skok.** Gracz nacisnął 75 ms za krawędzią. Dobra gra mu to wybacza.
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lab-buffer-still.webp"><img src="docs/images/lab-buffer.webp" alt="Bez reguły drugi skok przepada, z regułą robot odbija się od słupa."></picture>

**Zapamiętany skok.** Przycisk wciśnięty tuż przed lądowaniem działa po lądowaniu.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lab-variable-still.webp"><img src="docs/images/lab-variable.webp" alt="Bez reguły krótki skok jest za długi, z regułą robot trafia na środkową platformę."></picture>

**Regulowana wysokość.** Krótkie dotknięcie daje niski skok, przytrzymanie wysoki.
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lab-dedupe-still.webp"><img src="docs/images/lab-dedupe.webp" alt="Bez reguły jeden cios zadaje obrażenia wiele razy, z regułą dokładnie raz."></picture>

**Jeden cios, jedno trafienie.** Bez zabezpieczenia cios liczy się w każdym kroku gry.
</td>
</tr>
</table>

Nagrania powstały automatycznie z [działającego demo](demo/index.html). Test pilnuje, żeby każda gra z napisem OFF zawodziła, a każda z ON przechodziła.

## Jedna misja, pięć nowych skilli

> Użyj Game Director. Zaprojektuj ucieczkę z nocnego portu. Gracz może skrócić drogę przez oświetlony pomost lub po cichu obejść magazyn. Strażnik ma zgubić trop za ścianą. Pokaż, jak sprawdzić obie trasy bez minimapy.

**Level Design** ustala widoczność wyjścia. **NPC AI** sprawdza, co widzi strażnik. **Art Direction** oddziela światło celu od dekoracji. **AutoPlay** uruchamia przygotowane testy. To przykładowy brief. Gotowe próby poniżej dotyczą Fabryki i bramy.

[Integracje i wymagania](skills/game-autoplay/SKILL.md) · [Game Director](skills/game-director/SKILL.md)

| Web · Node 22+ · Chromium | Godot 4 · headless | Unity · Test Framework | Unreal · Automation |
|---|---|---|---|
| Demo i zrzuty | Test bramy | Własne testy, adapter sprawdzony na XML | Własne testy, adapter sprawdzony na JSON |

```bash
python3 skills/game-autoplay/scripts/run.py web . --page demo/ --plan demo/plan.json --out playtest/factory
python3 skills/game-autoplay/scripts/run.py godot examples/godot --out playtest/gate
```

## Instalacja

**Claude Code**, jedno polecenie w oknie rozmowy. Dostajesz wszystkie 11 skilli.

```text
/plugin install game-developer-pl --marketplace aievolutionpl/game-developer-agent
```

Potem wywołaj skill po nazwie i opisz zadanie, na przykład `/game-developer-pl:game-mechanics popraw mój skok`. Agent może też dobrać go sam, ale przy prostych pytaniach często odpowiada z pamięci.

<details>
<summary><strong>Codex, GitHub Copilot i inni agenci</strong></summary>

Pobierz repozytorium do folderu nadrzędnego swojej gry. Zamiast `my-game` wpisz nazwę jej folderu. Potrzebny jest Python 3.10 lub nowszy, w Windows wpisz `py -3` zamiast `python3`.

```bash
git clone https://github.com/aievolutionpl/game-developer-agent.git
cd game-developer-agent
```

| Agent | Polecenie |
|---|---|
| Codex | `python3 tools/portable.py game-mechanics ../my-game/.agents/skills --folder` |
| GitHub Copilot | `python3 tools/portable.py game-mechanics ../my-game/.github/skills --folder` |
| Claude Code bez wtyczki | `python3 tools/portable.py game-mechanics ../my-game/.claude/skills --folder` |

Aby dodać inny skill, zamień `game-mechanics` na jego nazwę z tabeli niżej. Eksport nie nadpisuje istniejących plików. [Więcej o zgodności](docs/compatibility.md)

</details>

<details>
<summary><strong>Zwykły czat, bez dostępu do plików</strong></summary>

Załącz do rozmowy jeden plik.

- [Game Experience](portable/game-experience.md), gdy szukasz pomysłów i diagnozy.
- [Game Mechanics](portable/game-mechanics.md), gdy potrzebujesz kodu. Kod jest w środku.

</details>

**Sprawdź, czy działa.** Wklej to zadanie w projekcie swojej gry.

```text
Mój skok czasem nie działa tuż przy krawędzi i tuż przed lądowaniem.
Znajdź przyczynę, napisz test, który teraz zawodzi, i popraw jedną rzecz.
Pokaż wynik przy 30, 60 i 144 FPS.
```

Dobra odpowiedź rozróżni te dwa przypadki i pokaże, że jedno naciśnięcie nie daje dwóch skoków.

## Który skill?

| Mówisz | Skill | Dostajesz |
|---|---|---|
| „Zaplanuj pierwszą grywalną misję” | [game-director](skills/game-director/SKILL.md) | Plan prac, zależności i warunki odbioru |
| „Gracz nie wie, którędy wrócić” | [game-level-design](skills/game-level-design/SKILL.md) | Plan tras i test przejścia |
| „Strażnik widzi mnie przez ścianę” | [game-npc-ai](skills/game-npc-ai/SKILL.md) | Stany, reakcje i przypadki graniczne |
| „Neony zasłaniają wyjście” | [game-art-direction](skills/game-art-direction/SKILL.md) | Paleta, kadry kontrolne i dostępność |
| „Powtórz test i zapisz wynik” | [game-autoplay](skills/game-autoplay/SKILL.md) | Uruchomienie prób i raport JSON |
| „Mam pomysł na grę, od czego zacząć?” | [game-prototype](skills/game-prototype/SKILL.md) | jedną grywalną scenę z decyzją i ponowną próbą |
| „Gra działa, ale nudzi” | [game-experience](skills/game-experience/SKILL.md) | diagnozę, trzy pomysły i test, który może je obalić |
| „Napisz porządny skok, cios albo combo” | [game-mechanics](skills/game-mechanics/SKILL.md) | sprawdzony kod z ustawionymi granicami czasu |
| „Gra wygląda jak zbiór szarych klocków” | [game-assets-3d](skills/game-assets-3d/SKILL.md) | darmowe modele i tekstury, własne rekwizyty z Blendera, realistyczne światło |
| „Gra tnie przy wejściu do miasta” | [game-performance](skills/game-performance/SKILL.md) | pomiar i najdroższy element klatki |
| „Zagraj w to i popraw, co nie działa” | [game-playtest](skills/game-playtest/SKILL.md) | pętlę zbuduj, zagraj, popraw, ze zrzutami i raportem |

Budujesz własnego agenta? Wskaż mu [AGENTS.md](AGENTS.md). Opisuje wybór skilla, uprawnienia i warunki ukończenia pracy.

## Realistyczne modele, bez kupowania assetów

<img src="docs/images/realism.webp" alt="Ten sam warsztat dwa razy. Po lewej szare bryły, po prawej skrzynie, beczki i regał z materiałami, światłem i cieniem." width="100%">

Jedna scena w przeglądarce, po lewej same kształty, po prawej to, co dodaje skill. Beczki, regał, skrzynka na narzędzia, lampa, ściana i podłoga to darmowe modele i tekstury z [Poly Haven](https://polyhaven.com), które agent sam znajduje i pobiera. Pomarańczową skrzynię zbudował w Blenderze [krótki przepis](skills/game-assets-3d/assets/reactor-crate.py).

- **Pobiera legalnie.** Tylko licencja CC0. Autor i źródło trafiają do pliku z podziękowaniami.
- **Mierzy każdy model.** Regał z tego obrazka miał w pliku 21 metrów wysokości. Narzędzie wykryło to i podało poprawną skalę.
- **Buduje to, czego nie ma.** Farba odpryskuje na krawędziach, brud zbiera się w kątach, a wszystko mieści się w jednym lekkim materiale.
- **Ogląda wynik.** Agent dostaje swój model z sześciu ujęć i poprawia go, dopóki pasuje do reszty.

<img src="docs/images/model-sheet.webp" alt="Sześć ujęć tej samej skrzyni. Przód, tył, góra, zbliżenie, widok z odległości gry i sama bryła bez tekstur." width="100%">

Pobieranie wymaga Node 22, a budowanie modeli darmowego [Blendera](https://www.blender.org/download/).

## Jak pracuje agent

<img src="docs/images/workflow.svg" alt="Odtwórz problem, napisz test, który zawodzi, zmień jedną rzecz i pokaż dowód. Nieudana próba wraca do zmiany." width="100%">

Agent nie kończy na tym, że kod się uruchamia. Otwiera grę, naciska przyciski, ogląda zrzuty, poprawia najgorszą rzecz i gra jeszcze raz.

Test powstaje przed poprawką i musi najpierw zawieść. Po dwóch nieudanych próbach agent zatrzymuje się i mówi, co wykluczył, zamiast zgadywać dalej.

## Zagraj w demo

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/play-still.webp">
  <img src="docs/images/play.webp" alt="Robot zbiera ogniwa pod prasą, paruje cios drona, uruchamia generatory i wbiega w bramę." width="100%">
</picture>

Fabryka to krótki poziom złożony z tych samych reguł, które dostaje twój agent. Dolna droga jest pewna, górna daje trzy ogniwa. Każdą regułę możesz wyłączyć w trakcie gry i od razu poczuć różnicę.

```bash
python3 -m http.server 8000
```

Uruchom to w folderze repozytorium i otwórz `http://localhost:8000/demo/`. Gra nie potrzebuje instalacji ani budowania.

## Jaką grę zrobisz?

Sześć oryginalnych światów, każdy zbudowany wokół jednej trudnej decyzji. Kliknij obraz, a dostaniesz opis pierwszej sceny, test pomysłu i prompt dla agenta.

<table>
<tr>
<td width="50%" valign="top">
<a href="examples/worlds.md#zegar-i-ostrze"><img src="docs/images/world-duel.webp" alt="Zegar i ostrze. Pojedynek z kolosem z brązu, w którym obrona jest najlepszym atakiem."></a>

**Zegar i ostrze.** Pojedynek z kolosem z brązu, w którym obrona jest najlepszym atakiem.

*Odbić cios w ostatniej chwili i dostać okno na kontrę, czy zablokować pewnie i stracić pozycję?*
</td>
<td width="50%" valign="top">
<a href="examples/worlds.md#uśpiona-maszyna"><img src="docs/images/world-explore.webp" alt="Uśpiona maszyna. Wędrówka przez dolinę, w której cel widać od pierwszej minuty, a drogę trzeba wymyślić."></a>

**Uśpiona maszyna.** Wędrówka przez dolinę, w której cel widać od pierwszej minuty, a drogę trzeba wymyślić.

*Iść grzbietem i widzieć więcej, czy rzeką i oszczędzić siły zwierzęcia?*
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="examples/worlds.md#mokra-linia"><img src="docs/images/world-race.webp" alt="Mokra linia. Nocne rajdy, w których najszybszy tor jazdy jest też najbardziej śliski."></a>

**Mokra linia.** Nocne rajdy, w których najszybszy tor jazdy jest też najbardziej śliski.

*Ściąć zakręt po kałuży i zyskać pół sekundy, czy pojechać szeroko i utrzymać przyczepność?*
</td>
<td width="50%" valign="top">
<a href="examples/worlds.md#pęknięty-kręgosłup"><img src="docs/images/world-station.webp" alt="Pęknięty kręgosłup. Spacer po wraku stacji, gdzie światło słońca jest zarazem paliwem i zagrożeniem."></a>

**Pęknięty kręgosłup.** Spacer po wraku stacji, gdzie światło słońca jest zarazem paliwem i zagrożeniem.

*Naładować skafander w pełnym słońcu, czy zostać w cieniu i stracić tlen?*
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="examples/worlds.md#śnieg-pamięta"><img src="docs/images/world-stealth.webp" alt="Śnieg pamięta. Skradanka, w której zdradzają cię nie strażnicy, lecz własne ślady."></a>

**Śnieg pamięta.** Skradanka, w której zdradzają cię nie strażnicy, lecz własne ślady.

*Biec prosto po świeżym śniegu, czy nadłożyć drogi po lodzie, który nie zostawia śladów?*
</td>
<td width="50%" valign="top">
<a href="examples/worlds.md#miasto-na-skorupie"><img src="docs/images/world-strategy.webp" alt="Miasto na skorupie. Budujesz miasto na grzbiecie żółwia, który sam wybiera, dokąd płynie."></a>

**Miasto na skorupie.** Budujesz miasto na grzbiecie żółwia, który sam wybiera, dokąd płynie.

*Dobudować młyn i nakarmić ludzi, czy zostawić ogród, dzięki któremu żółw omija sztormy?*
</td>
</tr>
</table>

*Grafika koncepcyjna wygenerowana przez AI. Pokazuje kierunek, nie gotowe gry. Prawdziwa rozgrywka z tego repozytorium to nagrania powyżej.*

## Co jest w zestawie mechanik

Jeden plik JavaScript bez zależności, [kit.mjs](skills/game-mechanics/scripts/kit.mjs).

| Ruch | Walka | Wynik | Obraz | Pamięć |
|---|---|---|---|---|
| spóźniony i zapamiętany skok | fazy ciosu | seria | wyprzedzenie kamery | zapis z migracją |
| regulowana wysokość | parowanie i blok | wynik zagrożony i zapisany | drgania z wyłącznikiem | duch rekordu |
| wykrywanie szybkich obiektów | kolejka ataków wrogów | ocena precyzji | pauza trafienia | losowanie z ziarnem |
| stały krok symulacji | bufor poleceń | gwarantowana nagroda | wygładzanie bez wpływu FPS | odtwarzanie wejść |

```js
const jump = createJump({ coyoteMs: 100, bufferMs: 100 });

// w każdym kroku symulacji
const r = jump.step({ now, grounded, pressed, held });
if (r.jump) player.vy = -JUMP_SPEED;
if (r.cut && player.vy < 0) player.vy *= jump.cutFactor;
```

[12 przepisów z pułapkami](skills/game-mechanics/references/recipes.md) · [Porty na Godot, Unity, Phaser i Three.js](skills/game-mechanics/references/engines.md)

> [!NOTE]
> Zestaw i demo mają testy automatyczne. Klasa C# dla Unity jest skompilowana i sprawdzona poza silnikiem. Kod dla Godota i podłączenia w silnikach nie były jeszcze uruchamiane, o czym mówi status przy każdym porcie.

## Biblioteka technik · 300 technik i 8 osobnych procedur

| Katalog | Pomoże, gdy chcesz |
|---|---|
| [20 mechanik](skills/game-experience/references/mechaniki.md) | dać graczowi ciekawszą decyzję |
| [20 technik game feel](skills/game-experience/references/game-feel.md) | poprawić sterowanie i kamerę |
| [20 zasad walki](skills/game-experience/references/combat.md) | uczynić starcie czytelnym |
| [20 zasad progresji](skills/game-experience/references/progression.md) | zachęcić do powrotu bez presji |
| [20 technik realizmu 3D](skills/game-experience/references/realizm-3d.md) | poprawić światło, materiały i skalę |
| [20 · Ekonomia](skills/game-director/references/economy.md) | Game Director |
| [20 · Misje i narracja](skills/game-director/references/quests.md) | Game Director |
| [20 · Otwarty świat](skills/game-level-design/references/world.md) | Level Design |
| [20 · Projekt poziomu](skills/game-level-design/references/layout.md) | Level Design |
| [20 · Pojazdy](skills/game-level-design/references/vehicles.md) | Level Design |
| [20 · Decyzje NPC](skills/game-npc-ai/references/behavior.md) | NPC AI |
| [20 · Kamera](skills/game-art-direction/references/camera.md) | Art Direction |
| [20 · Efekty i światło](skills/game-art-direction/references/lighting.md) | Art Direction |
| [20 · Dźwięk](skills/game-art-direction/references/audio.md) | Art Direction |
| [20 · Interfejs i dostępność](skills/game-art-direction/references/access.md) | Art Direction |
| [8 procedur pracy](skills/game-experience/references/iteration.md) | przejść od szkicu do prezentacji |

<details>
<summary><strong>Skopiuj brief do własnej gry</strong></summary>

```text
Gra i platforma:
Silnik, wersja i katalog gry:
Co gracz robi w pierwszej minucie:
Co przeszkadza i jak to odtworzyć:
Co musi pozostać bez zmian:
Tryb: projekt / audyt / wdrożenie
Po czym poznamy, że jest dobrze:
```

</details>

<details>
<summary><strong>Porównaj płynność dwóch wersji gry</strong></summary>

Zapisz czasy klatek z profilera do dwóch plików CSV z nagłówkiem `run,frame_ms` i takimi samymi nazwami prób.

```bash
python3 tools/frames.py examples/before.csv examples/after.csv
```

Dostaniesz medianę, P95 i najgorszą klatkę dla każdej próby. P95 to czas, w którym mieści się 95% klatek. Pliki w `examples` są syntetyczne i służą do nauki narzędzia.

</details>

<details>
<summary><strong>Uruchom testy repozytorium</strong></summary>

```bash
node --test
python3 tools/check.py
python3 -m unittest discover -s tests
```

`python3 tools/capture.py` nagrywa animacje od nowa. Wymaga pakietów playwright i Pillow.

</details>

---

Za darmo na [licencji MIT](LICENSE). Używaj, zmieniaj i sprzedawaj swoje gry, zachowaj tylko informację o autorze w kopiach tego kodu.

[Sześć światów](examples/worlds.md) · [Przykładowy projekt poziomu](examples/factory.md) · [Źródła](docs/research.md) · [Próby porównawcze](evals/README.md) · [Współpraca](CONTRIBUTING.md) · [Zaproponuj technikę](.github/ISSUE_TEMPLATE/technique.md)
