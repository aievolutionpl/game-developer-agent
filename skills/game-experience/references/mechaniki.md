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
