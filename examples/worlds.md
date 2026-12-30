# Sześć światów na start

Sześć oryginalnych pomysłów na grę. Ilustracje to grafika koncepcyjna wygenerowana przez AI, pokazuje kierunek, a nie gotową grę. Każdy świat ma jedną decyzję, najmniejszą pierwszą scenę i test, który powie, czy pomysł działa. Wybierz jeden, skopiuj prompt i zacznij od prostych brył.

## Zegar i ostrze

![Zegar i ostrze. Pojedynek z kolosem z brązu, w którym obrona jest najlepszym atakiem.](../docs/images/world-duel.webp)

Pojedynek z kolosem z brązu, w którym obrona jest najlepszym atakiem.

- **Decyzja gracza.** Odbić cios w ostatniej chwili i dostać okno na kontrę, czy zablokować pewnie i stracić pozycję?
- **Pierwsza scena.** Jeden kolos na kwadratowym placu. Trzy różne zamachy, każdy z inną sylwetką. Parowanie otwiera go na 1,5 sekundy.
- **Test pomysłu.** Garda 109 ms przed kontaktem paruje, 110 ms przed kontaktem tylko blokuje.
- **Z zestawu.** `resolveContact`, `createAttack`, `createHitStop`. Więcej w katalogu [Walka](../skills/game-experience/references/combat.md).

```text
Użyj game-prototype. Zbuduj pierwszą scenę gry „Zegar i ostrze”.
Pomysł: Pojedynek z kolosem z brązu, w którym obrona jest najlepszym atakiem.
Decyzja gracza: Odbić cios w ostatniej chwili i dostać okno na kontrę, czy zablokować pewnie i stracić pozycję?
Scena: Jeden kolos na kwadratowym placu. Trzy różne zamachy, każdy z inną sylwetką. Parowanie otwiera go na 1,5 sekundy.
Użyj prostych brył i gotowych reguł z game-mechanics.
Skończ, gdy przejdzie ten test: Garda 109 ms przed kontaktem paruje, 110 ms przed kontaktem tylko blokuje.
```

## Uśpiona maszyna

![Uśpiona maszyna. Wędrówka przez dolinę, w której cel widać od pierwszej minuty, a drogę trzeba wymyślić.](../docs/images/world-explore.webp)

Wędrówka przez dolinę, w której cel widać od pierwszej minuty, a drogę trzeba wymyślić.

- **Decyzja gracza.** Iść grzbietem i widzieć więcej, czy rzeką i oszczędzić siły zwierzęcia?
- **Pierwsza scena.** Jedno wzgórze, dwa szlaki i maszyna widoczna z obu. Bez wrogów, liczników i mapy.
- **Test pomysłu.** Nowy gracz wskazuje cel palcem w ciągu 30 sekund, bez znacznika na ekranie.
- **Z zestawu.** `createLookAhead`, `damp`, `createSave`. Więcej w katalogu [Mechaniki](../skills/game-experience/references/mechaniki.md).

```text
Użyj game-prototype. Zbuduj pierwszą scenę gry „Uśpiona maszyna”.
Pomysł: Wędrówka przez dolinę, w której cel widać od pierwszej minuty, a drogę trzeba wymyślić.
Decyzja gracza: Iść grzbietem i widzieć więcej, czy rzeką i oszczędzić siły zwierzęcia?
Scena: Jedno wzgórze, dwa szlaki i maszyna widoczna z obu. Bez wrogów, liczników i mapy.
Użyj prostych brył i gotowych reguł z game-mechanics.
Skończ, gdy przejdzie ten test: Nowy gracz wskazuje cel palcem w ciągu 30 sekund, bez znacznika na ekranie.
```

## Mokra linia

![Mokra linia. Nocne rajdy, w których najszybszy tor jazdy jest też najbardziej śliski.](../docs/images/world-race.webp)

Nocne rajdy, w których najszybszy tor jazdy jest też najbardziej śliski.

- **Decyzja gracza.** Ściąć zakręt po kałuży i zyskać pół sekundy, czy pojechać szeroko i utrzymać przyczepność?
- **Pierwsza scena.** Jeden nawrót, jedna kałuża i duch poprzedniego przejazdu. Garaż i sieć później.
- **Test pomysłu.** Ten sam zapis wejść daje ten sam czas okrążenia przy 30, 60 i 144 FPS.
- **Z zestawu.** `createLoop`, `createGhost`, `timingGrade`. Więcej w katalogu [Game feel](../skills/game-experience/references/game-feel.md).

```text
Użyj game-prototype. Zbuduj pierwszą scenę gry „Mokra linia”.
Pomysł: Nocne rajdy, w których najszybszy tor jazdy jest też najbardziej śliski.
Decyzja gracza: Ściąć zakręt po kałuży i zyskać pół sekundy, czy pojechać szeroko i utrzymać przyczepność?
Scena: Jeden nawrót, jedna kałuża i duch poprzedniego przejazdu. Garaż i sieć później.
Użyj prostych brył i gotowych reguł z game-mechanics.
Skończ, gdy przejdzie ten test: Ten sam zapis wejść daje ten sam czas okrążenia przy 30, 60 i 144 FPS.
```

## Pęknięty kręgosłup

![Pęknięty kręgosłup. Spacer po wraku stacji, gdzie światło słońca jest zarazem paliwem i zagrożeniem.](../docs/images/world-station.webp)

Spacer po wraku stacji, gdzie światło słońca jest zarazem paliwem i zagrożeniem.

- **Decyzja gracza.** Naładować skafander w pełnym słońcu, czy zostać w cieniu i stracić tlen?
- **Pierwsza scena.** Dwadzieścia metrów poszycia, jedna granica światła i cienia, jedna śluza na końcu.
- **Test pomysłu.** Szybki odłamek nigdy nie przelatuje przez cienką płytę poszycia.
- **Z zestawu.** `createBank`, `sweep`, `createSave`. Więcej w katalogu [Realizm 3D](../skills/game-experience/references/realizm-3d.md).

```text
Użyj game-prototype. Zbuduj pierwszą scenę gry „Pęknięty kręgosłup”.
Pomysł: Spacer po wraku stacji, gdzie światło słońca jest zarazem paliwem i zagrożeniem.
Decyzja gracza: Naładować skafander w pełnym słońcu, czy zostać w cieniu i stracić tlen?
Scena: Dwadzieścia metrów poszycia, jedna granica światła i cienia, jedna śluza na końcu.
Użyj prostych brył i gotowych reguł z game-mechanics.
Skończ, gdy przejdzie ten test: Szybki odłamek nigdy nie przelatuje przez cienką płytę poszycia.
```

## Śnieg pamięta

![Śnieg pamięta. Skradanka, w której zdradzają cię nie strażnicy, lecz własne ślady.](../docs/images/world-stealth.webp)

Skradanka, w której zdradzają cię nie strażnicy, lecz własne ślady.

- **Decyzja gracza.** Biec prosto po świeżym śniegu, czy nadłożyć drogi po lodzie, który nie zostawia śladów?
- **Pierwsza scena.** Jedna uliczka, jedna krocząca latarnia i dwa rodzaje podłoża. Światło porusza się zawsze tak samo.
- **Test pomysłu.** Gracz po wpadce potrafi powiedzieć, który ślad go zdradził.
- **Z zestawu.** `createTokens`, `createRng`, `createBuffer`. Więcej w katalogu [Mechaniki](../skills/game-experience/references/mechaniki.md).

```text
Użyj game-prototype. Zbuduj pierwszą scenę gry „Śnieg pamięta”.
Pomysł: Skradanka, w której zdradzają cię nie strażnicy, lecz własne ślady.
Decyzja gracza: Biec prosto po świeżym śniegu, czy nadłożyć drogi po lodzie, który nie zostawia śladów?
Scena: Jedna uliczka, jedna krocząca latarnia i dwa rodzaje podłoża. Światło porusza się zawsze tak samo.
Użyj prostych brył i gotowych reguł z game-mechanics.
Skończ, gdy przejdzie ten test: Gracz po wpadce potrafi powiedzieć, który ślad go zdradził.
```

## Miasto na skorupie

![Miasto na skorupie. Budujesz miasto na grzbiecie żółwia, który sam wybiera, dokąd płynie.](../docs/images/world-strategy.webp)

Budujesz miasto na grzbiecie żółwia, który sam wybiera, dokąd płynie.

- **Decyzja gracza.** Dobudować młyn i nakarmić ludzi, czy zostawić ogród, dzięki któremu żółw omija sztormy?
- **Pierwsza scena.** Dziewięć pól, dwa budynki, trzy tury i jeden sztorm zapowiedziany z wyprzedzeniem.
- **Test pomysłu.** Zapis i wczytanie w środku tury daje identyczny stan miasta.
- **Z zestawu.** `createRng`, `createPity`, `createSave`. Więcej w katalogu [Progresja](../skills/game-experience/references/progression.md).

```text
Użyj game-prototype. Zbuduj pierwszą scenę gry „Miasto na skorupie”.
Pomysł: Budujesz miasto na grzbiecie żółwia, który sam wybiera, dokąd płynie.
Decyzja gracza: Dobudować młyn i nakarmić ludzi, czy zostawić ogród, dzięki któremu żółw omija sztormy?
Scena: Dziewięć pól, dwa budynki, trzy tury i jeden sztorm zapowiedziany z wyprzedzeniem.
Użyj prostych brył i gotowych reguł z game-mechanics.
Skończ, gdy przejdzie ten test: Zapis i wczytanie w środku tury daje identyczny stan miasta.
```
