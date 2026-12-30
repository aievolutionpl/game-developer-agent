# Dlaczego scena wygląda sztucznie

Zacznij od góry. Pierwsze pozycje dają najwięcej przy najmniejszej pracy.

## Światło

1. **Brak nieba.** Sam kolor otoczenia daje płaski plastik, a metal robi się czarny. Użyj zdjęcia HDRI jako źródła światła. Wybierz takie, które pasuje do miejsca, bo odbija się w każdej powierzchni.
2. **Światło z każdej strony.** Jedna lampa główna z cieniem, z boku i lekko z góry. Niebo słabsze, około 0,2 do 0,5. Gdy cień prawie nie różni się od podłogi, zmniejsz światło nieba, a nie dodawaj lamp.
3. **Wszystko tak samo ciepłe.** Ciepłe światło główne i chłodne z tyłu oddzielają przedmiot od tła.
4. **Neonowe prześwietlenia.** Włącz filmowe mapowanie kolorów, na przykład AgX. Jasne miejsca przechodzą wtedy w biel, a nie w żółć. AgX lekko odbarwia, więc jasne kolory farby ustaw ciemniej, niż podpowiada intuicja.

## Materiał

5. **Jednolity połysk.** To najczęstsza przyczyna plastiku. Prawdziwa powierzchnia jest gdzieś wytarta, a gdzieś tłusta. Zawsze używaj mapy szorstkości.
6. **Pół metalu.** Metaliczność to 0 albo 1. Farba na stali ma 0, odprysk ma 1. Brud i rdza mają 0.
7. **Za jasne i za czyste kolory.** Rzadko schodź poniżej 0,03 i powyżej 0,8 w wartościach liniowych. Węgiel ma około 0,02 do 0,04, świeży śnieg około 0,8 do 0,9.
8. **Zła wielkość wzoru.** Strona tekstury podaje, ile metrów pokrywa jedno powtórzenie. Wpisz tę liczbę w `metres`. Rysa długa na pół metra zdradza makietę.
9. **Widoczne powtórzenia.** Ustaw `variation`, obróć kopie, zasłoń łączenia przedmiotami. Dla dużej podłogi weź teksturę 3 m, a nie 1 m.
10. **Normalne jako kolor.** Tylko kolor i świecenie są w sRGB. Mapy normalnych, szorstkości i metaliczności wczytuj jako dane liniowe.

## Kształt

11. **Krawędzie jak żyletka.** Zaokrąglij wszystko. Blacha 2 do 5 mm, drewno 3 do 8 mm, odlew 5 do 15 mm. Większe wartości dają poduszkę.
12. **Zużycie wszędzie tak samo.** Najpierw krawędzie i narożniki, potem okolice uchwytu i dół. `wear` od 0,4 do 0,8 wystarcza. Jeśli odpryski widać z odległości gry, jest ich za dużo.
13. **Przedmiot bez budowy.** Zapytaj, jak go otworzyć, podnieść i naprawić. Odpowiedzi to zawiasy, uchwyty i śruby.
14. **Wszystko prosto i osobno.** Obróć rzeczy o kilka stopni, postaw jedną na drugiej, zostaw ślad używania. Prawdziwe miejsca mają grupy i puste przestrzenie.

## Koszt

15. **Tekstura większa niż potrzeba.** Nieskompresowana 2048 na 2048 z pomniejszeniami zajmuje na karcie około 21 MB, a 4096 około 85 MB. Rozmiar pliku GLB tego nie pokaże. Rekwizyt zwykle mieści się w 1024.
16. **Każda kopia rysowana osobno.** Wczytaj model raz i powielaj. Przy dziesiątkach sztuk użyj instancji.

## Ustalone wartości do startu w kuźni

| Powierzchnia | Ustawienia |
|---|---|
| Stara farba na stali | `wear=0.75, dirt=0.9, streaks=0.5, metal=0, gloss=0.14` |
| Ciemna rama malowana proszkowo | `wear=0.8, dirt=0.8, streaks=0.35, metal=0, gloss=0.1` |
| Goła stal | bez `under`, `dirt=0.6, streaks=0.1, metal=1` |
| Nowy sprzęt | `wear=0.15, dirt=0.2, streaks=0, gloss=0.2` |

To punkty startowe sprawdzone na jednej skrzyni, a nie normy. Oceniaj obraz.

Źródła: [Filament, opis materiałów PBR](https://google.github.io/filament/Filament.md.html), [wartości zmierzonych materiałów](https://physicallybased.info/), [specyfikacja glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [wypalanie w Blenderze](https://docs.blender.org/manual/en/latest/render/cycles/baking.html), [światło i obraz w Godot](https://docs.godotengine.org/en/stable/tutorials/3d/environment_and_post_processing.html).
