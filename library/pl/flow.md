# Przepływ: jak porusza się praca

Motyw: **ilość pracy otwartej jednocześnie to jedyna zmienna tutaj, nad którą jedna osoba ma pełną
kontrolę - i prawie wszystko inne z niej wynika.**

## Prawo Little'a

W systemie stabilnym średnia liczba elementów w nim równa się tempu napływu razy średni czas, jaki
każdy w nim spędza. Przełożone na pracę: **czas cyklu = praca w toku / przepustowość.**
*Źródło otwarte:* https://en.wikipedia.org/wiki/Little%27s_law - John Little, 1961.
*Rodzaj:* twierdzenie. Bez żadnego założenia o tym, jak praca napływa ani w jakiej kolejności jest
obsługiwana.
*Przeinaczenie:* stosowane do systemu, który nie jest stabilny, gdzie praca napływa szybciej niż
wychodzi i kolejka rośnie bez ograniczenia; albo z niespójną definicją tego, co się liczy.
*Do czego:* przy w przybliżeniu stałej przepustowości jedyną dostępną samodzielnie dźwignią jest
zmniejszenie tego, co otwarte.

## Wzór Kingmana

Dla jednego stanowiska średnie oczekiwanie rośnie z grubsza jak obciążenie / (1 - obciążenie),
przeskalowane przez to, jak zmienna jest praca. Gdy obciążenie zbliża się do pełnego, czas
oczekiwania nie rośnie - wybucha.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Kingman%27s_formula - 1961.
*Rodzaj:* twierdzenie, jako przybliżenie przy dużym obciążeniu.
*Przeinaczenie:* cytowane jako dokładne prawo zespołów i jako źródło reguły „80% obciążenia",
której w nim nie ma.
*Do czego:* zaplanowanie siebie na pełne obciążenie to decyzja, która sprawia, że wszystko jest
spóźnione. Praca zmienna wymaga luzu - tym większego, im bardziej zmienna.

## Koszt opóźnienia, rozmiar partii i kolejki

Trzy idee z jednej książki. **Koszt opóźnienia:** policz, ile kosztuje tydzień opóźnienia, i
większość sporów o priorytety rozwiązuje się sama. **Rozmiar partii:** koszt całkowity ma kształt
litery U - duża partia niesie koszt trzymania, mała koszt transakcji - a oprogramowanie zepchnęło
koszt transakcji tak nisko, że mała prawie zawsze wygrywa. **Kolejki:** kolejka to niewidzialny
zapas, więc mierz i ograniczaj kolejkę, a nie obciążenie.
*Tylko atrybucja:* Donald Reinertsen, *The Principles of Product Development Flow*, 2009.
*Rodzaj:* praktyka, oparta na twierdzeniach teorii kolejek.
*Przeinaczenie:* traktowane jak zwalidowane badanie empiryczne. To rama ekonomiczna z liczbami
ilustracyjnymi.
*Do czego:* decyduj, co robić dalej, po tym, ile kosztuje opóźnienie, a nie po tym, co jest prawie
skończone.

## Teoria ograniczeń

Przepustowość systemu wyznacza jedno wąskie gardło. Poprawienie czegokolwiek innego nie zmienia
nic, dopóki gardło się nie przesunie.
*Tylko atrybucja:* Eliyahu Goldratt, *The Goal*, 1984.
*Rodzaj:* praktyka.
*Przeinaczenie:* używane do trwałego ignorowania wszystkiego innego; gardło przesuwa się po
naprawie i następne jest w nowym miejscu.
*Do czego:* dla jednej osoby z agentem wąskim gardłem jest prawie zawsze czytanie i ocenianie tego,
co wróciło. Wydatek na szybkość generowania nie kupuje nic.

## Prawo Amdahla

Przyspieszenie z równoleglenia jest ograniczone przez tę część, która musi pozostać szeregowa.
Zadanie w 20% szeregowe nie przyspieszy więcej niż pięciokrotnie, niezależnie od liczby wykonawców.
*Tylko atrybucja:* Gene Amdahl, 1967.
*Rodzaj:* twierdzenie.
*Przeinaczenie:* stosowane do pracy, która wcale nie jest podzielna - czyli do większości zmian w
jednej bazie kodu.
*Do czego:* przed uruchomieniem kilku agentów zapytaj, jaka część pracy jest naprawdę niezależna.
Jeśli mała, równoległość kupuje niewiele, a kosztuje koordynację.

## Praca na głównej gałęzi i continuous delivery

Krótko żyjące gałęzie oraz małe, często scalane partie wiążą się z wyższą sprawnością dostarczania.
Mechanizmem jest rozmiar partii: długa gałąź **jest** dużą partią.
*Tylko atrybucja:* Humble i Farley, *Continuous Delivery*, 2010; Forsgren, Humble i Kim,
*Accelerate*, 2018.
*Rodzaj:* badanie, ankietowe i korelacyjne.
*Przeinaczenie:* czytane jako „nigdy nie rozgałęziać" albo jako dowód, że praca na głównej gałęzi
powoduje sprawność. To korelacja znaleziona w danych ankietowych.
*Do czego:* wiek gałęzi to najczystszy dostępny wskaźnik tego, ile jest na szali, gdy kierunek się
zmieni.

## Flagi funkcji

Flaga rozdziela wdrożenie od udostępnienia: wypuść kod wyłączony, włącz go później. Stronę kosztową
zwykle się pomija - każda flaga jest zapasem, każda podwaja liczbę możliwych stanów, a flaga, której
nikt nie wycofa, jest trwałym balastem.
*Źródło otwarte:* https://martinfowler.com/articles/feature-toggles.html - Pete Hodgson, 2017.
*Rodzaj:* praktyka.
*Przeinaczenie:* liczone wyłącznie jako zmniejszenie ryzyka. Przykładem ostrzegawczym w samym
artykule jest firma zniszczona w kilka minut przez nieaktualny kod za flagą.
*Do czego:* każda flaga dostaje właściciela i datę wygaśnięcia w momencie powstania - albo nie
powstaje.

## Co to znaczy dla jednej osoby z agentem

Agent przesuwa przepustowość, nie zdolność przeglądu. Prawo Little'a mówi wtedy, że rzeczą, która
musi pozostać mała, jest to, co otwarte jednocześnie - dlatego baza ogranicza liczbę wątków na
obszar, a nie cokolwiek z tego, ile agent pisze.
