---
name: game-performance
description: Diagnozuj przycięcia gry, skoki czasu klatki, rosnącą pamięć i streaming. Używaj przy spadkach FPS, porównywaniu wersji, strojeniu LOD lub optymalizacji scen 3D, także gdy użytkownik mówi tylko, że gra tnie albo laguje. Diagnose stutter, low FPS, frame time spikes, memory growth and loading hitches.
---

# Znajdź koszt jednej zmiany

1. Ustal platformę, kompilację, rozdzielczość, limit FPS, synchronizację, skalowanie dynamiczne i stan zasilania. Zapisz docelowy czas klatki jako 1000 / docelowe FPS. Poproś o brakujące dane tylko wtedy, gdy uniemożliwiają pomiar. Przy samym opisie oddaj plan pomiaru.
2. Odtwórz objaw. Osobno zmierz zimny start, przejście granicy sektora i ruch po rozgrzanej trasie. Zachowaj identyczny przebieg kamery, ruch NPC i warunki pogodowe. Nie mieszaj pomiarów z edytora i docelowej kompilacji.
3. Zarejestruj ślad z narzędzia silnika. Oznacz najdroższe klatki. Poniższe próby wybierają kierunek dalszych pomiarów, same nie dowodzą przyczyny.

| Objaw | Jedna próba | Sprawdź w profilerze |
|---|---|---|
| Spadek przy wodzie | Obniż rozdzielczość odbić bez zmiany okna | czas GPU dodatkowego renderowania |
| Tłum kosztuje nawet poza kadrem | Zatrzymaj aktualizacje AI w kopii sceny | czas skryptów i fizyki na CPU |
| Skok przy wjeździe do miasta | Powtórz tę samą trasę po załadowaniu | odczyt, dekompresję, kompilację shaderów i wysyłkę na GPU |
| Widok całej mapy | Zmień tylko próg LOD odległej zabudowy | liczbę trójkątów, wywołania rysowania i skoki jakości |
| Pamięć rośnie po powrocie | Powtórz cykl wejścia i wyjścia pięć razy | referencje do usuniętych obiektów, tekstury i pule |

4. Wprowadź jedną odwracalną zmianę. W mieście sprawdź pomijanie zasłoniętych brył, w otwartym terenie zacznij od odległości detalu. Nie dziel obiektów wyłącznie według materiału, jeśli jedna widoczna część wymusza renderowanie całej sceny.
5. Zbierz co najmniej trzy pary przebiegów A/B, zmieniaj kolejność startową. Na każdy przebieg zachowaj tę samą długość trasy i pełną serię czasów klatek w ms. Porównaj mediany, P95 i najgorsze skoki. Raportuj osobno pamięć i jakość obrazu. Użyj narzędzia tools/frames.py z repozytorium, jeśli jest dostępne. Bez niego oblicz P95 przez zaokrąglenie 0,95 × liczba próbek w górę i użycie tej pozycji w posortowanej próbie, licząc od 1.
6. Zachowaj zmianę, jeśli osiąga cel bez utraty czytelności. Jeżeli wynik mieści się w rozrzucie powtórzeń, zaznacz niepewność. Przywróć przełączniki diagnostyczne. Nie obiecuj wzrostu FPS bez danych.

## Zanim zmierzysz

Sprawdź, czy gra nie przyspiesza razem z monitorem. Jeśli wynik rozgrywki zależy od FPS, najpierw napraw krok symulacji według game-mechanics. Inaczej porównujesz dwie różne gry.

## Raport

```text
Budżet klatki:    [ms przy docelowym FPS]
Trasa i warunki:  [identyczne dla A i B]
Mediana / P95 / maks.:  [A i B, po trzy próby]
Najdroższy element:     [z profilera, CPU albo GPU]
Zmiana i jej koszt:     [co zyskujesz, co widać gorzej]
Pewność:                [poza rozrzutem prób czy w nim]
```
