# Przepływ: jak praca przechodzi przez system

Motyw: **ilość pracy otwartej jednocześnie to jedyna z opisanych tu zmiennych, nad którą jedna
osoba ma pełną kontrolę - i prawie wszystko inne z niej wynika.**

## Prawo Little'a

W systemie stabilnym średnia liczba elementów w nim równa się tempu ich napływu pomnożonemu przez
średni czas, jaki każdy z nich w nim spędza. Przełożone na pracę: **czas cyklu = praca w toku /
przepustowość.**
*Źródło otwarte:* https://en.wikipedia.org/wiki/Little%27s_law - John Little, 1961.
*Rodzaj:* twierdzenie. Nie zakłada niczego o tym, jak praca napływa ani w jakiej kolejności jest
obsługiwana.
*Przeinaczenie:* stosowane do systemu, który nie jest stabilny - takiego, w którym praca napływa
szybciej, niż wychodzi, a kolejka rośnie bez ograniczenia. Albo stosowane z niespójną definicją
tego, co się zlicza.
*Do czego:* gdy przepustowość jest w przybliżeniu stała, jedyną dźwignią dostępną pojedynczej
osobie jest zmniejszenie tego, co otwarte.

## Wzór Kingmana

W kolejce z jednym stanowiskiem obsługi średni czas oczekiwania rośnie z grubsza jak obciążenie /
(1 - obciążenie), przemnożony przez miarę zmienności pracy. Gdy obciążenie zbliża się do pełnego,
czas oczekiwania nie rośnie - eksploduje.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Kingman%27s_formula - 1961.
*Rodzaj:* twierdzenie, w postaci przybliżenia dla dużego natężenia ruchu.
*Przeinaczenie:* cytowane jako dokładne prawo rządzące zespołami i jako źródło reguły „80%
obciążenia”, której w nim nie ma.
*Do czego:* zaplanowanie sobie pełnego obciążenia to decyzja, po której wszystko jest spóźnione.
Praca zmienna wymaga luzu - tym większego, im bardziej jest zmienna.

## Koszt opóźnienia, rozmiar partii i kolejki

Trzy idee z jednej książki. **Koszt opóźnienia:** policz, ile kosztuje tydzień opóźnienia, i
większość sporów o priorytety rozstrzyga się sama. **Rozmiar partii:** koszt całkowity ma kształt
litery U - duża partia niesie koszt trzymania, mała koszt transakcyjny - a oprogramowanie zepchnęło
koszt transakcyjny tak nisko, że mała partia prawie zawsze wygrywa. **Kolejki:** kolejka to
niewidzialny zapas, więc mierz i ograniczaj kolejkę, a nie obciążenie.
*Tylko atrybucja:* Donald Reinertsen, *The Principles of Product Development Flow*, 2009.
*Rodzaj:* praktyka, oparta na twierdzeniach teorii kolejek.
*Przeinaczenie:* traktowane jak potwierdzone empirycznie badanie. To rama ekonomiczna z liczbami
ilustracyjnymi.
*Do czego:* o tym, co robić dalej, decyduje koszt opóźnienia, a nie to, co jest prawie skończone.

## Teoria ograniczeń

O przepustowości całego systemu decyduje jedno wąskie gardło. Poprawienie czegokolwiek innego nie
zmienia nic, dopóki gardło nie przesunie się w inne miejsce.
*Tylko atrybucja:* Eliyahu Goldratt, *The Goal*, 1984.
*Rodzaj:* praktyka.
*Przeinaczenie:* używane jako usprawiedliwienie trwałego ignorowania wszystkiego innego. Po
naprawie gardło się przesuwa i następne jest już w innym miejscu.
*Do czego:* u jednej osoby pracującej z agentem wąskim gardłem jest prawie zawsze czytanie i
ocenianie tego, co wróciło. Inwestowanie w szybkość generowania nic tu nie daje.

## Prawo Amdahla

Przyspieszenie uzyskane przez zrównoleglenie zadania ogranicza ta jego część, która musi pozostać
szeregowa. Zadanie szeregowe w 20% nie przyspieszy więcej niż pięciokrotnie, niezależnie od liczby
wykonawców.
*Tylko atrybucja:* Gene Amdahl, 1967.
*Rodzaj:* twierdzenie.
*Przeinaczenie:* stosowane do pracy, która wcale nie jest podzielna - czyli do większości zmian w
jednej bazie kodu.
*Do czego:* przed uruchomieniem kilku agentów warto zapytać, jaka część pracy jest naprawdę
niezależna. Jeśli niewielka, zrównoleglenie daje mało, a kosztuje koordynację.

## Praca na gałęzi głównej i ciągłe dostarczanie

Krótko żyjące gałęzie oraz małe, często scalane partie wiążą się z wyższą sprawnością dostarczania.
Mechanizmem jest rozmiar partii: długa gałąź **jest** dużą partią.
*Tylko atrybucja:* Humble i Farley, *Continuous Delivery*, 2010; Forsgren, Humble i Kim,
*Accelerate*, 2018.
*Rodzaj:* badanie ankietowe, korelacyjne.
*Przeinaczenie:* czytane jako „nigdy nie rozgałęziać” albo jako dowód, że praca na gałęzi głównej
powoduje wyższą sprawność. To korelacja znaleziona w danych ankietowych.
*Do czego:* wiek gałęzi to najczystszy dostępny wskaźnik tego, ile jest na szali, gdy kierunek się
zmieni.

## Flagi funkcji

Flaga rozdziela wdrożenie od udostępnienia: wyślij kod wyłączony, włącz go później. Stronę kosztową
zwykle się pomija - każda flaga jest zapasem, każda podwaja liczbę możliwych stanów, a flaga,
której nikt nie wycofa, zostaje trwałym balastem.
*Źródło otwarte:* https://martinfowler.com/articles/feature-toggles.html - Pete Hodgson, 2017.
*Rodzaj:* praktyka.
*Przeinaczenie:* liczone wyłącznie jako zmniejszenie ryzyka. Sam artykuł przywołuje ostrzegawczy
przypadek: firmę zniszczoną w kilka minut przez nieaktualny kod ukryty za flagą.
*Do czego:* każda flaga dostaje właściciela i datę wygaśnięcia w chwili powstania - albo nie
powstaje.

## Co to znaczy dla jednej osoby pracującej z agentem

Agent podnosi przepustowość, nie zdolność przeglądu. Prawo Little'a mówi wtedy, że mała musi
pozostać ilość pracy otwartej jednocześnie - i dlatego baza ogranicza liczbę wątków na obszar, a
nie to, ile agent pisze.
