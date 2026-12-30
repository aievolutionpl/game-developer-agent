---
name: game-assets-3d
description: Sprawdzaj modele 3D przed importem do gry. Używaj, gdy model jest za duży, obrócony, czarny, przenika przez ściany albo gubi animacje, oraz przy GLB, glTF, FBX, materiałach PBR, kolizjach, LOD i budżecie tekstur. Review 3D game assets for scale, materials, collision, rigs and texture budgets.
---

# Od modelu źródłowego do sceny testowej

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
