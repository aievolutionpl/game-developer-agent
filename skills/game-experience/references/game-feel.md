# Game feel. Od objawu do testu

Numeracja odpowiada [20 kartom Jessiki Daniels](https://x.com/Jessica74087045/status/2137682677822079089). Wartości początkowe dostrój do gatunku i urządzenia. Testy i przykład Jersey są rozwinięciem tych wskazówek.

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

## Przykład zastosowania w Jersey 3D

Na zakręcie w porcie porównaj tę samą trasę z wyprzedzeniem kamery i bez. Zmierz czas od pierwszej czytelnej widoczności rozwidlenia do skrętu. Odrzuć zmianę, jeśli kamera wchodzi w fasadę, oscyluje po zawróceniu lub poprawia ręczny kadr. Przy przejściu spacer → fotografia → lot usuń poprzedni offset i oczekujące wejścia, zachowaj kierunek patrzenia. Sprawdź powrót również przy ograniczonym ruchu kamery.

Przykładowa misja fotograficzna według pkt 20. Najpierw pokaż przykładowy kadr portu. Potem poproś o samodzielne ujęcie drugiego nabrzeża. W trzeciej próbie zmień wyłącznie stan symulowanego pływu. Pozwól odtworzyć warunki bez czekania. Przy ocenie sprawdzaj widoczność obiektu, aby zdjęcie zza ściany nie zostało zaliczone.
