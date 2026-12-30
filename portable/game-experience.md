Use these instructions for the user's requested task. Reply in the user's language. Only claim actions and tests actually performed. Reference sections follow the instructions.

# Game Experience

Dobierz mechanikę do decyzji, jaką gracz ma podjąć. Zachowaj charakter gry, język i zakres polecenia.

## Jak dobierać pomysły

Odpowiadaj w języku użytkownika. Ustal gatunek, platformę, cel gracza, ograniczenia i dostępne dowody. Przy braku danych zaznacz założenia. Bez narzędzi dostarcz projekt i test do wykonania. Nie deklaruj edycji ani uruchomienia, których nie wykonano.

Gdy użytkownik szuka pomysłów, opracuj do trzech odmiennych wariantów. Zacznij od poprawki istniejącej czynności, potem rozważ kombinację dwóch działających systemów i jeden eksperyment. Dla każdego podaj moment rozgrywki, decyzję gracza, efekt, koszt względny z uzasadnieniem, ryzyko i test odrzucenia. Wybierz jeden na podstawie dopasowania do celu, dowodów, kosztu i odwracalności. Wyjaśnij, co zmieniłoby wybór. Przy wąskim błędzie przejdź od razu do diagnozy.

## Wybór materiału

Czytaj tylko potrzebne sekcje. Ścieżki licz od katalogu tego pliku. W wersji jednoplikowej znajdź sekcję po nazwie pliku. Poniższe zestawy dotyczą konkretnych zadań.

- Walka, parowanie, odrzut i serie → Combat (combat.md). Najpierw popraw rozstrzygnięcie kontaktu, potem odczuwalny efekt.
- Powroty, kolekcje, wyzwania mobilne → Progresja (progression.md). Chroń możliwość wyjścia, prywatność i zdobyty postęp.
- Prototyp, praca z obrazem, iteracja, recenzja lub demo → Iteracja (iteration.md). Dopasuj procedurę do dostępnych narzędzi.
- Gdy decyzja jest już podjęta i trzeba napisać skok, cios, serię, kamerę lub zapis → skill game-mechanics. Zawiera przetestowany kod z gotowymi granicami czasu. Bez niego skorzystaj z opisów poniżej.
- Dla projektu eksploracyjnego zachowaj swobodę. Nie dokładaj walki, liczników ani rankingów tylko dlatego, że istnieje odpowiednia technika.

## Wykonanie

1. **Ustal tryb.** Przy prośbie o pomysł przygotuj projekt. Przy audycie zbierz dowody i rekomendacje bez edycji. Przy tworzeniu lub poprawie gry wykonaj zmiany i testy w dostępnym projekcie. Zachowaj silnik, sterowanie i istniejące zapisy. Dla nowej gry bez narzuconej technologii wybierz najprostszy grywalny prototyp na docelową platformę.
2. **Odtwórz jedną próbę.** Ustal cel, sygnał, decyzję, działanie, konsekwencję i powód kolejnej próby. Zbadaj pierwszą minutę i moment utraty kontroli lub zainteresowania. Oprzyj się na rozgrywce, nagraniu, kodzie lub briefie. Oddziel obserwacje od hipotez. Ze zrzutu ekranu nie wyprowadzaj pomiarów responsywności.
3. **Dobierz technikę do objawu.** Dla decyzji i progresji przeczytaj 20 mechanik (mechaniki.md). Dla ruchu, kamery, walki, informacji zwrotnej i nauki sterowania przeczytaj 20 technik game feel (game-feel.md). Dla grafiki i wydajności 3D przeczytaj 20 technik realizmu (realizm-3d.md). Przy pełnym audycie i nowej grze wykorzystaj katalogi odpowiednie dla wymiaru gry. Powiązane zasady ostrzeżeń i powtórek oceniaj łącznie. Wybierz zwykle jedną zmianę główną i najwyżej dwie wspierające. Najpierw usuń problemy z kamerą, sterowaniem, czytelnością i resetem. Jeśli wystarczy poprawka istniejącej reguły, pomiń nowe systemy. Zachowaj spokojne tempo eksploracji, gdy taki jest cel. Unikaj sztucznej presji powrotu i fałszywych wyników.
4. **Rozpisz zmianę.** Podaj bodziec, dostępne akcje, koszt, zmianę stanu, widoczny efekt i wyjście po błędzie. Określ parametr do strojenia i warunek odrzucenia zmiany. Gdy projektujesz początek, pokaż łatwą demonstrację, samodzielną decyzję i jej konsekwencję w konkretnych momentach.
5. **Wdrażaj małymi krokami.** Zbuduj cały krótki przebieg od wejścia do wyniku i powtórki. Oddziel symulację od prezentacji. Trzymaj parametry w jednym miejscu, mierz czas niezależnie od klatek, sprzątaj stan tymczasowy. Zapewnij czytelny sygnał również przy wyciszeniu i ograniczonym ruchu kamery. W 3D sprawdź widoczność z kamery gracza, przesłanianie celu i granice kolizji.
6. **Zweryfikuj.** Przy problemach ze sterowaniem rozdziel czas od wejścia do zmiany stanu i od zmiany stanu do widocznej reakcji. Zmieniaj jeden parametr naraz. Sprawdź granice okien czasowych przy 30, 60 i 120 FPS, gdy środowisko pozwala. Nie utożsamiaj symulacji z pomiarem urządzenia. Wybierz próby z katalogu. Porównaj ten sam scenariusz przed i po zmianie. Sprawdź sukces, błąd, ponowienie, pauzę i przypadek graniczny. Uruchom dostępne testy projektu i rozgrywkę, jeśli możliwa. Oddziel wynik automatyczny od wrażeń gracza. Nie przypisuj zmianom wzrostu zaangażowania bez danych.
7. **Oddaj wynik zgodnie z trybem.** W projekcie podaj przebieg i kryteria testu. W audycie uporządkuj problemy według wpływu i wskaż dowód, poprawkę oraz próbę kontrolną. Po wdrożeniu podaj jak zagrać, co zmieniono, wyniki i ograniczenia. Pisz krótko, bez pełnego katalogu, chyba że użytkownik go zamówił.

## Od prototypu do wydania

- **Prototyp.** Określ gracza, urządzenie, jedną decyzję i mierzalny warunek sukcesu. Użyj prostych brył. Sprawdź, czy nowy gracz rozpoznaje cel i umie powtórzyć próbę bez objaśniania przez autora.
- **Przekrój gry (vertical slice).** Doprowadź jeden krótki fragment do docelowej jakości. Połącz sterowanie, oprawę, dźwięk, pauzę i wynik. Ustal budżet wydajności dla docelowego urządzenia. Rozwijaj zawartość po sprawdzeniu tego fragmentu.
- **Produkcja.** Oddziel parametry od kodu. Ustal, kto może zmieniać stan wyniku i zapisu. Stosuj stabilne identyfikatory, wersjonuj zapis i sprawdź migrację na kopii. Dla zasobów udokumentuj pochodzenie i zakres użycia.
- **Kandydat do wydania.** Sprawdź czystą instalację poza edytorem, start bez starego zapisu, aktualizację, odzyskanie kontroli po utracie fokusu, czytelność na małym ekranie i opcje ograniczenia ruchu. Zapisz wersję, urządzenie, wyniki, znane ograniczenia i sposób powrotu do działającej wersji. Brak testu oznacz wprost. Nie publikuj bez polecenia.

Dobierz kryteria do gatunku. Dla platformówki sprawdź granicę lądowania. Dla strategii zweryfikuj, że zapis i wczytanie odtwarzają stan tury. Dla gry logicznej upewnij się, że po cofnięciu ruchu można wciąż ukończyć układ. Dla gry bez punktacji zachowaj możliwość samodzielnego wyznaczenia celu.

## combat.md

# Combat • Czytelność walki

Adaptacja [kart Jessiki Daniels](https://x.com/Jessica74087045/status/2138085409858994182). Numer odpowiada karcie. To zestaw decyzji i prób, nie lista efektów do jednoczesnego włączenia. Najpierw rozstrzygnij kontakt w symulacji, potem emituj informację o wyniku. Rozróżnij pudło, blok, parowanie i trafienie. Każde zdarzenie powiąż z atakiem, celem i krokiem symulacji. Dla ataku wielokrotnego dodaj identyfikator impulsu.

1. **Hit stop.** Wstrzymaj pozę uczestników po potwierdzeniu trafienia. Sprawdź 0 i 50 ms. Pudło nie zatrzymuje gry. Nie sumuj pauz dla tłumu.
2. **Anticipation.** Pokaż intencję zmianą sylwetki. Porównaj przygotowanie lekkiego i mocnego ciosu bez dźwięku, zachowując natychmiastową reakcję na przycisk.
3. **Follow-through.** Po kontakcie dokończ łuk i przejdź do neutralnej pozy. Sprawdź przejście do uniku bez przeskoku i drugiego trafienia.
4. **Impact flash.** Oznacz tylko trafiony cel. Zamiast błysku udostępnij kontur lub zmianę pozy. W serii przywróć pierwotny materiał i unikaj stroboskopu.
5. **Squash and stretch.** Gdy styl na to pozwala, ściśnij wyłącznie model wizualny w osi ciosu. Porównaj granice kolizji przed i po. Nie deformuj realistycznej anatomii.
6. **Screen shake.** Ogranicz krótki, gasnący wstrząs do mocnych zdarzeń. Daj opcję zera. Sprawdź odczyt celu przy kilku szybkich trafieniach.
7. **Camera kick.** Dodaj przesunięcie w kierunku impulsu w warstwie prezentacji. Sprawdź, że tor celowania i kolizja kamery pozostają te same po wyłączeniu efektu.
8. **Hit sparks.** Generuj cząstki w punkcie kontaktu, dobierz kierunek do normalnej i materiał do obiektu. Zmierz ich liczbę przy ataku obszarowym.
9. **Knockback.** Dobierz odrzut do celu i rodzaju ciosu. Przetestuj mur, narożnik oraz zasięg kolejnej akcji. Nie teleportuj przez przeszkody.
10. **Hitstun.** Ogranicz okres utraty sterowania. Zapewnij możliwość wyjścia z powtarzanego ogłuszenia. Sprawdź naprzemienne ciosy dwóch przeciwników.
11. **Attack trails.** Buduj smugę z próbek toru broni. Oczyść historię po przerwaniu i teleportacji. Sprawdź zgodność z faktycznym zasięgiem.
12. **Active frames.** Podziel ruch na przygotowanie, kontakt i powrót. Obrażenia rozstrzygaj w przedziale [start, koniec). Zlicz cel raz na impuls. Sprawdź granice i przejście kilku kroków między renderowanymi klatkami.
13. **Input buffer.** Przechowaj jedno świeże polecenie do najbliższego dozwolonego przejścia. Zużyj je raz, usuń po przerwaniu. Sprawdź, czy stary atak nie odpala się po odzyskaniu kontroli.
14. **Hitboxes.** Porównaj tor ataku z obszarem przyjmującym obrażenia. Obejrzyj środek, krawędź, pudło i szybkie przejście przez cienki cel. Rozważ sprawdzenie całego odcinka ruchu.
15. **Cancel windows.** Zapisz dozwolone przejścia dla pudła, bloku i trafienia. Sprawdź wejście tuż przed, wewnątrz i po oknie. Anuluj pozostałe zdarzenia starego ciosu.
16. **Layered audio.** Oddziel świst od kontaktu i akcentu ciężaru. Przy pudle odtwórz wyłącznie ruch. Sprawdź wariant wyciszony.
17. **Combo escalation.** Nadaj kolejnym ruchom odmienne funkcje i czytelny koniec. Zresetuj serię po przerwie. Sprawdź, czy pierwszy cios nadal ma sens samodzielnie.
18. **Enemy telegraphs.** Powiąż pozę z kierunkiem ataku i momentem decyzji. Sprawdź z kamery gracza, także przy przesłonięciu przez drugiego przeciwnika.
19. **Perfect parry.** Licz okno obrony względem czasu kontaktu. Odróżnij wynik od zwykłego bloku i daj krótką kontrę. Zbadaj obie granice, również przy różnych FPS.
20. **Finisher.** Zwolnij prezentację wyłącznie po potwierdzonym zakończeniu. Sprawdź wyjście przez pauzę, restart i zmianę sceny. Zawsze przywróć wcześniejszą skalę czasu.

## Najmniejsza próba

Jedno uderzenie, nieruchomy cel, ściana. Najpierw wyłącz efekty. Rozegraj pudło, trafienie, blok i anulowanie. Jeśli obrażenia liczą się dwa razy, napraw 12 i 15 przed dodaniem efektów. Potem włącz po jednym sygnale. Porównaj dziennik trafień przy 30 i 120 FPS. Nie wymagaj identycznego obrazu, wymagaj identycznego wyniku symulacji przy tych samych wejściach.

## game-feel.md

# Game feel. Od objawu do testu

Numeracja odpowiada [20 kartom Jessiki Daniels](https://x.com/Jessica74087045/status/2137682677822079089). Wartości początkowe dostrój do gatunku i urządzenia. Testy i przykład kamery są rozwinięciem tych wskazówek.

## Ruch i kamera

1. **Spóźniony skok (coyote time).** Po zejściu z krawędzi zachowaj prawo do skoku przez próbne 100 ms. Zużyj je przy każdym skoku z ziemi. Odnów dopiero na podłożu. Sprawdź 90 i 110 ms oraz drugie naciśnięcie po wybiciu.
2. **Zbyt wczesne wejście (input buffering).** Zapamiętaj moment wciśnięcia na ok. 100 ms. Po lądowaniu wykonaj świeże żądanie raz. Usuń je po użyciu, utracie kontroli i restarcie. Sprawdź naciśnięcia 60 i 140 ms przed kontaktem oraz przytrzymanie. Przy połączeniu z pkt 1 nadaj jednemu wejściu tylko jeden skutek.
3. **Ciężar trafienia (hit stop).** Po potwierdzonym kontakcie zatrzymaj na próbę pozę uczestników na 50 ms, potem zastosuj odrzut. Zachowaj obsługę wejść i interfejsu. Sprawdź pudło, serię i brak kumulacji pauz. W sieci zachowaj ciągłość symulacji.
4. **Obszar otrzymywania obrażeń (hurtbox).** Wyłącz ozdobne krawędzie sylwetki. Nałóż obrys diagnostyczny. Porównaj muśnięcie peleryny i trafienie w tułów. Zachowaj osobną kolizję ruchu.
5. **Szybsze opadanie.** Ustal wysokość wybicia. Po przekroczeniu wierzchołka spróbuj grawitacji ×1,5. Sprawdź najdłuższą lukę i najmniejszą platformę, bo zmieni się zasięg poziomy.
6. **Regulowana wysokość skoku.** Wybij od razu, przy puszczeniu zmniejsz tylko dodatnią prędkość wznoszenia w osi skierowanej w górę. Porównaj krótkie dotknięcie pod sufitem, przytrzymanie do półki i puszczenie podczas opadania.
7. **Wyprzedzenie kamery.** Wyznacz ograniczone przesunięcie z utrzymanego kierunku i prędkości. Filtruj drgania, wygładzaj względem czasu, wyzeruj przy zatrzymaniu. Przetestuj szybki zwrot, ścianę i ręczny obrót. W trybie swobodnego kadrowania oddaj kontrolę graczowi.
8. **Przerywanie animacji.** Wyodrębnij przygotowanie, kontakt i powrót. Dopuść unik w ustalonej części powrotu. Wyłącz poprzednie obrażenia i zdarzenia animacji. Sprawdź anulowanie przed i po dopuszczalnej granicy oraz wielokrotne wejście.

## Czytelność i uczciwość

9. **Sygnalizacja ataku.** Rozwiń zasadę 9 z katalogu mechanik. Każdemu kierunkowi przypisz odrębną sylwetkę. Po zakończeniu zapowiedzi zachowaj kierunek ciosu. Zweryfikuj czytelność z typowego oddalenia kamery bez audio.
10. **Niewrażliwość podczas uniku.** Powiąż ochronę z widoczną fazą ruchu. Przywróć podatność przy wyjściu z uniku. Sprawdź utrzymujące się zagrożenie tuż przed, w trakcie i po oknie.
11. **Asysta celowania.** W małym stożku wybierz jednoznacznie najbliższy osi widoczny cel w zasięgu. Przy remisie, przeszkodzie lub wyłączonej asyście zachowaj tor. Pokaż rzeczywisty przebieg strzału. Sprawdź dwa nakładające się cele.
12. **Ostatnia szansa.** Jeśli pasuje do zasad, raz na starcie bojowe ocal gracza z 1 HP gdy przed śmiertelnym ciosem miał zdrowie powyżej ustalonego progu. Zasygnalizuj zużycie i daj czas na reakcję. Sprawdź serię oraz brak odnowienia po drobnym leczeniu.
13. **Ślad obrażeń.** Pokaż aktualne zdrowie natychmiast. Wygaszaj jedynie tło wskazujące poprzedni poziom. Sprawdź kolejne trafienie w trakcie animacji, leczenie i zero HP.
14. **Limit równoczesnych ataków.** Przed przygotowaniem ciosu rezerwuj miejsce w grupie, próbnie dwa miejsca na sześciu przeciwników. Pozostałym daj zadanie ruchowe. Zwalniaj miejsce także po przerwaniu, śmierci i usunięciu obiektu. Sprawdź brak blokady kolejki.
15. **Zagrożenie poza kadrem.** Przed rozpoczęciem ataku sprawdź widoczność zapowiedzi lub dodaj wskaźnik na brzegu ekranu z sygnałem kierunkowym. Pozwól przeciwnikom zmieniać pozycje. Sprawdź obrót kamery w połowie ataku i patrzenie w ścianę.
16. **Przyciąganie znajdziek.** Przyciągaj łagodnie w niewielkim promieniu po sprawdzeniu przeszkód i wysokości. Przyznaj nagrodę atomowo jeden raz. Sprawdź obiekt za murem, na piętrze i szybki przelot obok. Dla miejsc na mapie sprawdź też właściwy tryb podróży.

## Rytm, dźwięk i nauka

17. **Odnowienie zrywu.** Pokazuj dostępny ładunek i przywracaj go przy rzeczywistym lądowaniu. Przetestuj dwie luki z wąską platformą pośrodku i otarcie o pionową ścianę.
18. **Warstwy dźwięku.** Zsynchronizuj krótki impuls z kontaktem, dodaj ciężar niższym brzmieniem i dostosuj pogłos do otoczenia. Porównaj serię w tunelu i na otwartej przestrzeni. Ogranicz nakładanie wybrzmień, zachowaj czytelność innych sygnałów.
19. **Punkt powrotu.** Rozwiń zasadę 14 z katalogu mechanik. Wznawiaj tuż przed pierwszą decyzją. Razem odtwórz fazę platform, stan przeciwników i umiejętności gracza. W pięciu próbach zmierz także czas od porażki do kolejnej decyzji, wliczając dojście. Wyklucz obrażenia przed odzyskaniem sterowania.
20. **Pokaż, sprawdź, zmień warunek.** Naucz jednej czynności bez ryzyka. Powtórz ją bez podpowiedzi. Potem zmień tylko jeden warunek, zachowując sterowanie. Sprawdź, czy gracz może wywnioskować przyczynę błędu.

## Próba kamery w platformówce

Porównaj skok z wyprzedzeniem kamery i bez niego. Zmierz czas od zobaczenia miejsca lądowania do ostatniego momentu wybicia. Zawróć na krawędzi. Odrzuć ustawienie, jeśli kamera oscyluje, ukrywa platformę albo wywołuje niepotrzebne przesunięcie po zatrzymaniu. Powtórz przy ograniczonym ruchu kamery.

## iteration.md

# Od pomysłu do dowodu

Osiem procedur inspirowanych [wpisem wluha](https://x.com/cryptowluha/status/2136446577828856049). Wybieraj według zadania. Nie zakładaj dostępności konkretnego modelu, czasu pracy, ekranu, sieci ani innych agentów.

1. **Pierwsza wersja.** Ustal jedną czynność, przeszkodę i stan końcowy. Zbuduj scenę z prostych brył. Wypróbuj sukces, błąd i ponowienie. Zapisz jak uruchomić grę. Przy braku kodu opisz najmniejszy eksperyment.
2. **Referencja.** Wyodrębnij z dostarczonego zdjęcia proporcje, kierunek światła, materiały i kadr. Oddziel pomiar od domysłu. Wybierz dwie cechy i porównaj własną scenę w tym samym ujęciu. Bez obrazu poproś o niego tylko wtedy, gdy jest konieczny.
3. **Oględziny.** Zbierz kadr początkowy i krótki ruch. Napraw największą przeszkodę w odczytaniu sceny. Powtórz identyczny kadr. Zakończ po osiągnięciu celu lub ustalonym limicie prób. Cofnij nieudaną własną zmianę, chroniąc pracę użytkownika.
4. **Zagraj od początku.** Użyj dostępnych kontrolek jak gracz, przejdź do celu, przetestuj skrajne wejście, pauzę i restart. Dla błędu zapisz sekwencję i ponów ją po poprawce. Test logiki, analizę kodu i sesję interaktywną raportuj oddzielnie.
5. **Jakość wizualna.** Zamień ogólne „upiększ” na sprawdzalny problem. Na przykład latarnia ginie w mgle. Zmień kontrast lub gęstość mgły i porównaj dystans rozpoznania przy tej samej ekspozycji oraz koszt klatki.
6. **Świeże spojrzenie.** Przy dostępnej i dozwolonej niezależnej ocenie przekaż tylko brief, materiał i kryteria. W innym razie wykonaj osobny przegląd własny i tak go nazwij. Uszereguj do trzech problemów według wpływu na czynność gracza.
7. **Ograniczona iteracja.** Dla większej poprawki ustal budżet, granice edycji i warunek zatrzymania. Domyślnie wykonaj najwyżej dwie rundy na hipotezę. Po każdej zachowaj wynik oraz stan do wznowienia. Zatrzymaj się przy braku poprawy. Nie obiecuj pracy w tle i nie uruchamiaj płatnych usług ani publikacji bez upoważnienia.
8. **Krótkie demo.** Gdy zamówiono pokaz, przedstaw dwie lub trzy obserwowalne zmiany. Zacznij od stanu wyjściowego, pokaż działanie, potem efekt. Oznacz makietę i nagranie z gry oddzielnie. Bez możliwości nagrania oddaj scenariusz z listą potrzebnych kadrów.

## mechaniki.md

# 20 mechanik i prób kontrolnych

Inspiracja i numeracja według [karuzeli Aia](https://x.com/Aiazujeta/status/2138135417413054674). Traktuj parametry jako hipotezy do strojenia. Próby kontrolne są rozszerzeniem warsztatowym.

## Decyzje i rytm ruchu

1. **Ryzyko i nagroda.** Pokaż cel, koszt i zysk przed rozwidleniem. Porównaj przejścia obiema trasami. Bezpieczna musi wystarczyć do ukończenia, a trudna powinna dawać odczuwalną przewagę przy dobrej grze.
2. **Zabezpiecz wynik lub graj dalej.** Rozdziel pulę tymczasową od zapisanej. Pozwól ją zachować przed kolejną próbą. Przegraj po wypłacie i sprawdź, czy znika tylko nowa pula. Wyklucz stawki pieniężne.
3. **Seria.** Odnawiaj czas i podnoś mnożnik po każdym poprawnym zdarzeniu. Zacznij od 2 s, pokaż wygasanie. Sprawdź trafienia tuż przed i po granicy oraz zatrzymanie czasu na pauzie.
4. **Precyzja w czasie.** Nagródź zwykłą akcję i daj premię za perfekcyjną. Przetestuj okno 100 ms mierzone zegarem symulacji. Porównaj wczesne, celne i późne wejście przy różnych FPS. Zapewnij opcję poszerzenia okna.

### Jak wdrożyć pierwsze cztery mechaniki

Cztery plansze [DailyAIObserver](https://x.com/DailyAIObserver/status/2138249692953927884) podpisane przez [Gognę](https://x.com/gognaa/status/2137959034422776174) rozwijają te same decyzje. Poniżej przykładowe parametry i testy, które można dostosować do gatunku. Najpierw wdrażaj jedną regułę.

| Reguła | Przykład w grze | Warunek odrzucenia |
|---|---|---|
| Ryzyko i nagroda | Dolny pomost daje 1 ogniwo. Na górnym widać 3 ogniwa i ruchomą przeszkodę. Obie drogi prowadzą do tej samej bramy. | Nie widać zagrożenia przed wyborem lub dolna trasa nigdy nie wystarcza do ukończenia rundy. |
| Zabezpiecz wynik | Masz 40 zapisanych punktów i 20 tymczasowych. W terminalu przenieś 20 do zapisu albo kontynuuj. Rozliczaj tylko raz dla danego identyfikatora transakcji. | Porażka przed zapisem pozostawia inną wartość niż 40, po zapisie inną niż 60 albo dwa kliknięcia wypłacają 80. |
| Seria | Zdarzenie w chwili 0 otwiera serię. Następne przed upływem 2000 ms zwiększa mnożnik do limitu i odnawia czas. Od 2000 ms zacznij od ×1. | Niezależne próby przy 1999 i 2000 ms dają taki sam mnożnik. Pauza lub duplikat zdarzenia zmienia wynik. |
| Precyzja | Zwykła poprawna akcja daje 1 punkt. Premia daje łącznie 3, gdy bezwzględna różnica czasu wejścia i sygnału wynosi najwyżej 50 ms. | Przy odchyleniu ±50 ms brakuje premii lub przy ±51 ms nadal ją widać. Sprawdź znak różnicy i ustawienia dostępności. |

## Strategie

5. **Jedna z trzech opcji.** Zatrzymaj bezpiecznie akcję, pokaż trzy odmienne zmiany sposobu gry. Spróbuj wybrać dwie naraz. Sprawdź, czy każda ma sytuację, w której daje przewagę.
6. **Synergia.** Połącz cechy przedmiotów, np. mokre podłoże i impuls przewodzący. Sprawdź A, B, A+B i B+A oraz limit powtórzeń reakcji.
7. **Kontry.** Zaprojektuj trzy czytelne typy z przewagami w cyklu. Daj słabszemu szansę manewru. Rozegraj każdą parę i starcie mieszane. Szukaj dominującej strategii.
8. **Wspólny zasób.** Zasil dwie ważne czynności z jednej puli, np. naprawę i napęd. Przetestuj oba wydatki w tej samej klatce, pustą pulę i odzyskanie kontroli bez zasobów.

## Napięcie i uczciwość

9. **Zapowiedź zagrożenia.** Oddziel ostrzeżenie, kontakt i odsłonięcie przeciwnika. Pokaż kierunek kształtem i ruchem. Sprawdź unik bez dźwięku i zgodność obszaru obrażeń z animacją.
10. **Chwilowa przewaga.** Po presji odwróć role na krótki czas. Uprzedź o końcu. Sprawdź wygaśnięcie podczas kolizji i reset po restarcie.
11. **Szansa na powrót.** Zależnie od straty zaoferuj okazję wymagającą umiejętności. Wygaszaj ją przy wyrównaniu. Przetestuj celowe zostawanie z tyłu i brak ukrytej kary dla lidera.
12. **Malejąca strefa.** Pokaż następną granicę i czas dojścia przed zmianą. Dla każdego etapu sprawdź dostępność drogi z najdalszego dozwolonego punktu przy bazowej prędkości.
13. **Odległość do sukcesu.** Po porażce pokaż jeden prawdziwy pomiar względem celu i rekordu. Sprawdź wczesną porażkę, prawie ukończoną próbę i rekord. Nie zawyżaj postępu.
14. **Szybka ponowna próba.** Przywróć kontrolę jednym wejściem, celuj w czas poniżej sekundy w krótkich grach. Zmierz od wejścia do sterowania. Po pięciu resetach sprawdź zegary, kolizje, nasłuchy i zachowanie rekordu.

## Odkrywanie i powroty

15. **Niespodzianka.** Zapewnij użyteczną podstawę i czasem dodatkową odmianę nagrody. Przy losowaniu określ limit oczekiwania. Sprawdź najdłuższą serię bez bonusu. Unikaj presji zakupowej.
16. **Duch własnego rekordu.** Zapisuj czas i transformacje najlepszego poprawnego przejazdu. Interpoluj po czasie, wyłącz kolizje, pozwól ukryć ducha. Sprawdź pauzę, zmianę FPS i niezgodną wersję trasy.
17. **Ukryty skrót.** Zasugeruj przejście detalem otoczenia. Wynagródź spostrzegawczość i wykonanie. Zmierz zysk czasu i sprawdź powrót po błędzie oraz kolejność checkpointów.
18. **Napięcie i odpoczynek.** Rozpisz na osi czasu presję, ciszę i następną próbę. Sprawdź, czy po trudnym fragmencie gracz ma bezpieczne miejsce na ocenę sytuacji.
19. **Narzędzie otwierające świat.** Wcześnie pokaż niedostępny cel. Później daj umiejętność przydatną też poza nim i poprowadź z powrotem. Sprawdź przejście przed zdobyciem, po zdobyciu i po wczytaniu zapisu.
20. **Współdziałające systemy.** Zapisz reguły dla właściwości świata, np. wiatr wpływa na żagle i dym. Sprawdź tę samą regułę w dwóch miejscach i interakcję z kolejną regułą. Ogranicz zapętlone reakcje.

## progression.md

# Progresja i dobrowolne powroty

Krytyczna adaptacja [kart Jacoba Rodriego](https://x.com/jacobrodri_/status/2138278370404094235). Numery według oznaczeń ilustracji. Poniższe warianty zastępują presję zakupową lub społeczną regułami, które gracz rozumie i może pominąć. Stosuj także poza mobile.

1. **Ryzyko.** Pokaż koszt i korzyść przed wyborem. Porównaj dwie drogi do tego samego celu. Zachowaj wykonalną ścieżkę podstawową.
2. **Blisko celu.** Wskaż prawdziwy brak, np. jeden punkt widokowy. Sprawdź zgodność z zapisem. Nie fabrykuj wyniku ani okazji do płatnego ratunku.
3. **Niespodzianka.** Gwarantuj użyteczny postęp. Losowo urozmaicaj kosmetykę, ujawnij reguły. Sprawdź najgorszą możliwą serię.
4. **Seria zwycięstw.** Dodaj opcjonalny bonus za powtarzalny sukces. Jedna porażka nie zabiera zdobytej kolekcji. Sprawdź grę bez premii.
5. **Przerwa.** Zaproponuj zapis po krótkim etapie. Pozwól grać dalej bez kupowania żyć. Sprawdź wznowienie bez utraty stanu.
6. **Zadanie w tle.** Pozwól wybrać czas i odebrać wynik po powrocie. Sprawdź spóźniony odbiór, zmianę czasu i brak podwójnej wypłaty.
7. **Regularność.** Pokaż liczbę dni aktywności lub rekord osobisty. Po tygodniu przerwy pokaż ostatni cel i zachowaj postęp.
8. **Rewanż.** Zaproponuj dobrowolne wyzwanie przeciw wynikowi drugiej osoby. Odmowa nie obniża wyniku i nie wysyła ponagleń.
9. **Gwarancja.** Określ jawny limit prób i deterministyczną drogę do nagrody. Przetestuj ostatnią próbę, zapis i powrót.
10. **Album.** Pokaż brakujące miejsca poprzez sylwetki i tropy. Pozwól wyłączyć podpowiedzi. Sprawdź duplikaty i brak spoilerów.
11. **Rotacja.** Opisz prawdziwy harmonogram powrotu wyzwania i dostęp do archiwum. Sprawdź koniec wydarzenia w trakcie gry.
12. **Ścieżki nagród.** Wyraźnie rozdziel dostępne, zdobyte i wymagające dodatkowego dostępu. Nie przedstawiaj zablokowanej nagrody jako własności gracza.
13. **Ponowienie.** Pozwól jednym wejściem wrócić do decyzji lub wyjść. Po pięciu próbach sprawdź sterowanie i stan zapisu.
14. **Łączenie akcji.** Nagródź świadome połączenie kilku celów w jednym ruchu. Pokaż dlaczego. Przetestuj próg o jeden poniżej i dokładnie na granicy.
15. **Wybór specjalizacji.** Pokaż trzy różne style działania, jeśli dają istotny wybór. Sprawdź, czy każda opcja ma sytuację przewagi.
16. **Synergia.** Łącz narzędzia działające też osobno. Sprawdź kolejność zdobywania, efekt i jego opis po wczytaniu.
17. **Cel grupowy.** Sumuj dobrowolne wkłady. Nie wskazuj winnych. Sprawdź mniejszą grupę i brak jednego uczestnika.
18. **Najbliższy wynik.** Pokaż własny rekord lub wynik osoby, która wyraziła zgodę. Zapewnij tryb bez rankingu. Sprawdź pierwszą sesję offline.
19. **Chwila przewagi.** Zapowiedz koniec czasowej zdolności. Zweryfikuj, czy po wygaśnięciu gracz ma bezpieczny ruch.
20. **Opieka.** Daj postaci pozytywną reakcję na wizytę. Nie karz za nieobecność. Po długiej przerwie pokaż przyjazne wznowienie.

## Przykład w grze logicznej

Po ułożeniu obwodu odblokuj opcjonalną próbę z mniejszą liczbą przewodów. Pokaż własne rozwiązanie obok najlepszego wyniku. Pozwól powrócić do wcześniejszej planszy bez utraty odblokowanych etapów. Sprawdź przerwę w połowie układania, cofnięcie ruchu i ponowne wczytanie zapisu.

## realizm-3d.md

# Realizm 3D w ruchu

Kolejność według [20 kart wluha](https://x.com/cryptowluha/status/2138267182588911958). Poniższe próby i warianty wydajnościowe to własne propozycje. Wybierz efekt po objawie. Najpierw zweryfikuj skalę świata, ekspozycję i kierunek światła. Porównaj tę samą trasę oraz nieruchomy kadr przy ustalonej pogodzie i porze. Zmieniaj jeden parametr na próbę.

1. **Mokra droga.** Maską wilgoci zmniejsz szorstkość, przyciemnij asfalt i zostaw nierówności poza kałużami. Sprawdź latarnie pod małym kątem i przejście do suchego stanu.
2. **Pokrycie terenu.** Rozłóż instancje traw, kamieni i liści w skupiskach według podłoża. Wyklucz drogi. Z lotu ogranicz detale i sprawdź zanikanie bez skoków.
3. **Głębokość wody.** Wyznacz grubość warstwy wody nad dnem, tłum kolor wraz z głębokością i ogranicz pianę do styków. Gdy brak bufora głębi, użyj wysokości dna. Sprawdź pływ niski i wysoki, kadłuby i brak piany na odsłoniętym piasku.
4. **Oczy.** Rozdziel tęczówkę i błyszczącą powierzchnię, uwzględnij cień powieki. Przy obrocie głowy refleks ma reagować na światło.
5. **Perspektywa powietrzna.** Zmniejszaj kontrast z dystansem w kierunku barwy horyzontu. Przy locie zachowaj sylwetki punktów orientacyjnych i czytelność lądowania.
6. **Niskie słońce.** Przetestuj boczne światło o świcie i długie cienie. Przy geolokalizacji zachowaj pozycję wynikającą z symulacji. Sprawdź drgania cieni w ruchu.
7. **Światło przez cienkie materiały.** Dodaj transmisję na liściach lub cienkiej tkaninie. Ogranicz ją maską grubości. Obejdź obiekt pod światło i od strony oświetlonej.
8. **Zużycie.** Umieszczaj odpryski na krawędziach, brud przy ziemi i zacieki pod odpływami. Porównaj kilka kopii modelu pod kątem identycznych śladów.
9. **Metal.** Zapewnij odbicie nieba lub lokalnego otoczenia, rozmyte zgodnie z szorstkością. Przejedź spod dachu na zewnątrz i sprawdź przejście między sondami.
10. **Emisja.** Rozdziel świecenie powierzchni, poświatę obrazu i oświetlenie sąsiadów. Ogranicz liczbę aktywnych świateł. Sprawdź tekst szyldu nocą i w dzień.
11. **Skala.** Użyj znanego wymiaru drzwi, łodzi lub człowieka jako odniesienia. Sprawdź wysokość kamery i pole widzenia, zanim zmienisz geometrię.
12. **Kontrast temperatur.** Zestaw światło lamp z chłodnym niebem. Porównaj neutralną powierzchnię i kolory sygnałów po korekcji barwnej.
13. **Smugi światła.** Ogranicz rozpraszanie do wilgoci lub pyłu. Sprawdź przesłanianie i smużenie w ruchu. W słabszym profilu wyłącz wolumetrię.
14. **Cień kontaktowy.** Podkreśl styk z podłożem krótkim cieniem lub lokalną okluzją. Sprawdź, czy ruchomy obiekt nie zostawia plamy i czy rogi nie mają czarnych obwódek.
15. **Głębia ostrości.** W fotografii ustaw ostrość na wybranym celu. W sterowaniu pozostaw czytelną trasę. Sprawdź przedni plan, włosy i ostrość interfejsu po powrocie.
16. **Ślady.** Twórz odciski tylko przy kontakcie z odpowiednim podłożem. Ogranicz liczbę śladów i czas życia. Sprawdź przejście z piasku na skałę i zmywanie przez przypływ.
17. **Powtarzalne tekstury.** Zróżnicuj makroskalę i lokalne zabrudzenia. Zachowaj kierunek fug i oznaczeń. Sprawdź wzór z góry i szwy między sektorami.
18. **Wnętrza za szybami.** Zróżnicuj głębię, zasłony i oświetlenie przez mapowanie wnętrz. Przejdź wzdłuż fasady. Wyklucz okna faktycznie dostępnych pomieszczeń.
19. **Prędkość.** Ogranicz rozmycie ruchu do tła w szybkich przejazdach. Zapewnij wyłącznik i profil ograniczonego ruchu. Sprawdź hamowanie, znaki oraz HUD.
20. **Krawędzie.** Dopasuj szerokość fazy do materiału i skali. Daleko zastąp detal geometrii normalnymi. Sprawdź refleks pod kątem i zmianę poziomu detalu.

## Próba kontrolna w hali produkcyjnej

Zablokuj ekspozycję i odtwórz przejazd kamery obok metalowych maszyn. Najpierw sprawdź odbicia na obudowach, potem emisję paneli i kontakt podstawy z podłożem. Wyłączaj pojedyncze efekty. Upewnij się, że zmiana nie ukrywa krawędzi ruchomego pomostu.

Dla każdego wariantu zapisz urządzenie, rozdzielczość, ustawienia, czas rozgrzewki i trzy powtórzenia tej samej trasy. Porównaj medianę i P95 czasu klatki w ms, pamięć oraz artefakty. Gdy koszt przekracza budżet projektu, obniż koszt efektu lub cofnij go. Przy braku pomiaru oznacz wynik jako hipotezę.
