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
