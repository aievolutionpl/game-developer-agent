---
name: game-experience
description: Design, audit and improve 2D/3D games. Use for gameplay ideas, combat feel, mobile progression, retention, exploration, camera, controls, 3D realism, prototypes and playtests. Projektuj i poprawiaj gry, walkę, sterowanie, grafikę 3D oraz motywację do powrotu.
---

# Game Experience

Dobierz mechanikę do decyzji, jaką gracz ma podjąć. Zachowaj charakter gry, język i zakres polecenia.

## Jak dobierać pomysły

Odpowiadaj w języku użytkownika. Ustal gatunek, platformę, cel gracza, ograniczenia i dostępne dowody. Przy braku danych zaznacz założenia. Bez narzędzi dostarcz projekt i test do wykonania. Nie deklaruj edycji ani uruchomienia, których nie wykonano.

Gdy użytkownik szuka pomysłów, opracuj do trzech odmiennych wariantów. Zacznij od poprawki istniejącej czynności, potem rozważ kombinację dwóch działających systemów i jeden eksperyment. Dla każdego podaj moment rozgrywki, decyzję gracza, efekt, koszt względny z uzasadnieniem, ryzyko i test odrzucenia. Wybierz jeden na podstawie dopasowania do celu, dowodów, kosztu i odwracalności. Wyjaśnij, co zmieniłoby wybór. Przy wąskim błędzie przejdź od razu do diagnozy.

## Wybór materiału

Czytaj tylko potrzebne sekcje. Ścieżki licz od katalogu tego pliku. W wersji jednoplikowej znajdź sekcję po nazwie pliku. Poniższe zestawy dotyczą konkretnych zadań.

- Walka, parowanie, odrzut i serie → [Combat](references/combat.md). Najpierw popraw rozstrzygnięcie kontaktu, potem odczuwalny efekt.
- Powroty, kolekcje, wyzwania mobilne → [Progresja](references/progression.md). Chroń możliwość wyjścia, prywatność i zdobyty postęp.
- Prototyp, praca z obrazem, iteracja, recenzja lub demo → [Iteracja](references/iteration.md). Dopasuj procedurę do dostępnych narzędzi.
- Gdy decyzja jest już podjęta i trzeba napisać skok, cios, serię, kamerę lub zapis → skill game-mechanics. Zawiera przetestowany kod z gotowymi granicami czasu. Bez niego skorzystaj z opisów poniżej.
- Dla projektu eksploracyjnego zachowaj swobodę. Nie dokładaj walki, liczników ani rankingów tylko dlatego, że istnieje odpowiednia technika.

## Wykonanie

1. **Ustal tryb.** Przy prośbie o pomysł przygotuj projekt. Przy audycie zbierz dowody i rekomendacje bez edycji. Przy tworzeniu lub poprawie gry wykonaj zmiany i testy w dostępnym projekcie. Zachowaj silnik, sterowanie i istniejące zapisy. Dla nowej gry bez narzuconej technologii wybierz najprostszy grywalny prototyp na docelową platformę.
2. **Odtwórz jedną próbę.** Ustal cel, sygnał, decyzję, działanie, konsekwencję i powód kolejnej próby. Zbadaj pierwszą minutę i moment utraty kontroli lub zainteresowania. Oprzyj się na rozgrywce, nagraniu, kodzie lub briefie. Oddziel obserwacje od hipotez. Ze zrzutu ekranu nie wyprowadzaj pomiarów responsywności.
3. **Dobierz technikę do objawu.** Dla decyzji i progresji przeczytaj [20 mechanik](references/mechaniki.md). Dla ruchu, kamery, walki, informacji zwrotnej i nauki sterowania przeczytaj [20 technik game feel](references/game-feel.md). Dla grafiki i wydajności 3D przeczytaj [20 technik realizmu](references/realizm-3d.md). Przy pełnym audycie i nowej grze wykorzystaj katalogi odpowiednie dla wymiaru gry. Powiązane zasady ostrzeżeń i powtórek oceniaj łącznie. Wybierz zwykle jedną zmianę główną i najwyżej dwie wspierające. Najpierw usuń problemy z kamerą, sterowaniem, czytelnością i resetem. Jeśli wystarczy poprawka istniejącej reguły, pomiń nowe systemy. Zachowaj spokojne tempo eksploracji, gdy taki jest cel. Unikaj sztucznej presji powrotu i fałszywych wyników.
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
