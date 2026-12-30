---
name: game-assets-3d
description: Zdobywaj, twórz i sprawdzaj realistyczne modele 3D do gry. Używaj, gdy gra potrzebuje modeli, tekstur, nieba lub rekwizytów, gdy scena wygląda plastikowo, tanio albo jak zbiór szarych klocków, gdy trzeba pobrać darmowe assety CC0, zbudować model w Blenderze, a także gdy model jest za duży, obrócony, czarny lub gubi animacje. Find free CC0 models, textures and skies, build realistic props in Blender, light a Three.js scene, and check GLB, glTF or FBX scale, materials, collision and budgets.
---

# Realistyczne modele 3D

Realizm bierze się głównie ze skanów, światła i prawdziwej skali, a dopiero potem z liczby trójkątów. Dlatego najpierw szukaj gotowego skanu, a sam buduj to, czego nie ma lub co ma być znakiem rozpoznawczym gry.

`SKILL` oznacza folder tego skilla. Narzędzia potrzebują Node 22, a budowanie modeli Blendera. Kuźnię sprawdzono w wersjach 5.2 i 5.3.

## 1. Zapisz, czego potrzebujesz

Przed pobraniem czegokolwiek zrób krótką listę. Przy każdym modelu podaj rolę, prawdziwy wymiar w metrach i odległość, z jakiej ogląda go gracz. Wybierz jedno miejsce, jedną porę dnia i trzy główne kolory. Dwadzieścia ładnych modeli z różnych światów wygląda gorzej niż pięć z jednego.

| Rzecz | Droga |
|---|---|
| Beczka, półka, skała, lampa, podłoga, ściana, niebo | pobierz |
| Skrzynia z fabuły, maszyna, drzwi, pojazd gracza | zbuduj w Blenderze na skanowanych teksturach |
| Postać z animacją, twarz, zwierzę | znajdź gotowy model z licencją lub zapytaj użytkownika. Nie składaj jej z brył |

## 2. Pobierz darmowe assety

```bash
node SKILL/scripts/assets.mjs search "barrel" --type model --preview podglad
node SKILL/scripts/assets.mjs get polyhaven:Barrel_01 --res 1k --out assets
```

Szukaj po angielsku, jednym lub dwoma słowami. Typ to `model`, `texture` albo `hdri`, czyli zdjęcie nieba, które oświetla scenę. **Obejrzyj podgląd przed pobraniem**, bo sama nazwa niewiele mówi. Zacznij od 1k, a 2k bierz tylko dla rzeczy oglądanych z bliska.

Narzędzie korzysta wyłącznie z Poly Haven i ambientCG. Wszystko tam ma licencję CC0, więc wolno tego użyć także w grze komercyjnej. Autor i źródło trafiają do `assets.json` i `CREDITS.md`. Gdy zobaczysz `WRONG SCALE`, wczytaj model z podaną skalą.

Inne biblioteki i ich licencje opisuje [references/sources.md](references/sources.md). Otwórz ten plik, gdy tu niczego nie ma. Nie pobieraj modeli z niejasną licencją ani wyciągniętych z innych gier.

## 3. Zbuduj własny model

Napisz przepis i uruchom kuźnię. Przykład to `SKILL/assets/reactor-crate.py`. Skopiuj go do projektu i zmień.

```bash
blender -b --factory-startup -P SKILL/scripts/forge.py -- przepis.py --out assets/models/skrzynia/skrzynia.glb --textures assets/textures
```

Przepis korzysta z `box`, `cylinder`, `pipe`, `bolts`, `material`, `glow` i `finish`. Resztę robi kuźnia. Zaokrągla krawędzie, usuwa niewidoczne ściany, rozkłada UV i wypala wszystko do jednego materiału.

Buduj od ogółu do szczegółu:

1. **Bryła.** Dwa lub trzy duże kształty w prawdziwych wymiarach. Sylwetka ma być rozpoznawalna bez tekstur.
2. **Konstrukcja.** Dodaj to, co trzyma przedmiot razem. Rama, nóżki, zawiasy, uchwyt, śruby. Każda część potrzebuje powodu.
3. **Materiał.** Zacznij od pobranego skanu, nigdy od jednolitego koloru. `under` pokazuje metal pod farbą, `wear` odpryski na krawędziach, `dirt` brud w kątach, `streaks` zacieki.
4. **Jeden akcent.** Mała lampka albo etykieta, na której zatrzyma się oko.

Jak dobrać wartości i uniknąć plastikowego wyglądu, mówi [references/realism.md](references/realism.md). Przeczytaj go przed pierwszym przepisem i zawsze, gdy scena wygląda sztucznie.

## 4. Obejrzyj model w grze

Skopiuj `SKILL/assets/stage.mjs` i `SKILL/assets/viewer.html` do projektu. Pierwszy plik jest też dobrym początkiem sceny w Three.js. Ustawia światło z prawdziwego nieba, cień, filmowe kolory i ostre tekstury.

```bash
node SKILL/scripts/inspect-model.mjs assets/models/skrzynia/skrzynia.glb --height 0.88
node SKILL/../game-playtest/scripts/play.mjs . --page "viewer.html?model=assets/models/skrzynia/skrzynia.glb&sky=assets/hdris/NAZWA/NAZWA.hdr&floor=assets/textures/NAZWA&metres=3" --plan SKILL/assets/look.json --out podglad
```

Druga ścieżka prowadzi do skilla game-playtest obok tego folderu. **Otwórz `podglad/sheet.png` i naprawdę go obejrzyj.** Kontroler liczy trójkąty, ale nie zauważy, że w skrzyni brakuje przedniej ściany.

Odpowiedz na sześć pytań. Popraw najgorszą rzecz, zbuduj ponownie i porównaj z poprzednim obrazem.

- [ ] Czy bez tekstur widać, co to jest?
- [ ] Czy żadna ściana nie znika i nic nie wisi w powietrzu?
- [ ] Czy połysk zmienia się na powierzchni?
- [ ] Czy zużycie jest tam, gdzie ktoś dotyka, uderza albo gdzie spływa woda?
- [ ] Czy wielkość zgadza się z przedmiotem obok?
- [ ] Czy obok zeskanowanego modelu ten nie wygląda na obcy?

Skończ, gdy wszystkie odpowiedzi brzmią „tak”, albo po czterech rundach. Wtedy powiedz, co nadal odstaje.

## 5. Sprawdź model przed importem

Ta część dotyczy każdego modelu, także od użytkownika.

1. Zapisz autora, źródło, uprawnienia do wykorzystania, wersję, identyfikator obiektu i cel importu. Przy nieznanych prawach oznacz ograniczenie przed dystrybucją. Pracuj na kopii. Zachowaj oryginał, powiązania materiałów oraz identyfikatory używane w zapisach.
2. Rozpoznaj format i silnik. Dla glTF lub GLB uruchom lokalny Khronos glTF Validator, jeśli jest dostępny. Zachowaj raport błędów i ostrzeżeń. Sprawdź odwołania do zewnętrznych tekstur, wymagane rozszerzenia i obsługę dekodera w grze. Nie wysyłaj prywatnych plików do walidatorów online. Dla innych formatów sprawdź raport importera docelowego silnika.
3. W izolowanej scenie ustaw wzorzec długości. Zmierz obwiednię po zastosowaniu transformacji rodzica. Porównaj osie, kierunek przodu, punkt obrotu, normalne i znak skali. Przy geodanych sprawdź układ odniesienia oraz wysokość zera. Zapisz, które wymiary są szacunkowe.
4. Sprawdź UV, połysk i szwy w świetle bocznym. Dla standardowego glTF sprawdź sRGB dla koloru bazowego i emisji, liniowe próbkowanie dla danych normalnych, szorstkości i metaliczności. Sprawdź z bliska i z typowej odległości gry. Nie wnioskuj o pamięci GPU z rozmiaru GLB.
5. Przygotuj prosty collider i zachowaj otwory przejść. Włącz podgląd kolizji. Przejdź przez drzwi, wzdłuż ściany i po schodach. Sprawdź kamerę od tyłu. Dla modeli animowanych zachowaj szkielet, klipy i nazwy gniazd.
6. Zoptymalizuj najpierw jedną kopię. Porównaj sylwetkę kolejnych LOD, migotanie, koszt rysowania i zużycie pamięci. Zweryfikuj po kompresji na urządzeniu docelowym. Jeśli atlas lub łączenie siatek zrywa animacje, niezależne warianty albo culling, wycofaj tę operację.
7. Zwróć werdykt dla każdego modelu. Podaj wynik walidacji formatu, skali, kolizji i wydajności oddzielnie. Wymień blokery oraz próby niewykonane. Brak błędów formatu nie gwarantuje poprawnego importu.

## Werdykt

```text
Model i cel:   [plik, gdzie stoi w grze]
Format:        [błędy i ostrzeżenia walidatora albo „nie uruchomiono”]
Skala:         [zmierzony wymiar, wzorzec, różnica]
Kolizje:       [drzwi, ściana, schody, kamera]
Animacje:      [klipy przed i po]
Koszt:         [trójkąty, tekstury, wywołania rysowania]
Prawa:         [autor, licencja, czego brakuje]
Decyzja:       przyjąć / poprawić / odrzucić, z jednym powodem
```
