# Od linku do porady

1. Dodaj zgłoszenie z autorem, linkiem, problemem gracza i przykładem. Źródło niedostępne pozostaw jako pomysł. Nie kopiuj cudzych grafik ani kodu o nieustalonej licencji.
2. Wyszukaj ten sam objaw w katalogach. Rozwiń pasującą poradę o różnicę lub przypadek graniczny. Osobny skill utwórz dla samodzielnego procesu z własnym wejściem i wynikiem.
3. Opisz własnymi słowami warunki, zmianę, koszt, przeciwwskazanie, prostszy wariant i test porównawczy. Wskaż źródło oraz oddziel własne hipotezy.
4. Stosuj trzy statusy. **Pomysł** czeka na analizę. **Do próby** zawiera procedurę i test, to domyślny status katalogów. **Sprawdzone w projekcie** wymaga sceny, wersji, urządzenia, warunków i wyników przed oraz po. Nie przenoś wyniku na inne silniki bez próby.
5. Uzupełnij indeks README i uruchom `python3 tools/check.py`. W katalogach references dodawaj kolejne numery bez luk i link do źródła. Dla każdego skilla dodaj scenariusz w evals oraz odnośnik w AGENTS.md. Aktualizacja repozytorium oraz osobistego skilla to osobne operacje. Porównaj obie wersje przed przeniesieniem zmian.

Po edycji Game Experience wygeneruj nowy dokument poleceniem `python3 tools/portable.py game-experience candidate.md`. Porównaj go z portable/game-experience.md. Po weryfikacji zastąp wersję w portable i usuń plik roboczy. Uruchom `python3 -m unittest discover -s tests -v`. Test snapshot sprawdza, czy tekst zawiera aktualne instrukcje i katalogi. Dla zgodności z lokalną kontrolą stosuj w nagłówku dwa proste pola YAML bez wielowierszowych wartości.
