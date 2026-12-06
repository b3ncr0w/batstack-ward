# Przepływ: jak praca przechodzi przez system

Motyw: **ilość pracy otwartej jednocześnie to jedyna z opisanych tu zmiennych, nad którą jedna osoba
ma pełną kontrolę - i prawie wszystko inne z niej wynika.**

## Prawo Little'a

Praca otwarta, ale nieskończona, jest tym, co spowalnia wszystko. Im więcej jej naraz, tym dłużej
każdy kawałek wychodzi drugą stroną - nie dlatego, że ktokolwiek pracuje wolniej, ale dlatego, że
każdy kawałek większość życia spędza, czekając na uwagę zużywaną gdzie indziej.
*Do czego:* gdy przepustowość jest w przybliżeniu stała, jedyną dźwignią dostępną pojedynczej osobie
jest zmniejszenie tego, co otwarte.
*Przeinaczenie:* stosowane do systemu, który nie jest stabilny - takiego, w którym praca napływa
szybciej, niż wychodzi, a kolejka rośnie bez ograniczenia. Albo stosowane z niespójną definicją
tego, co się zlicza.
*Reguła:* w systemie stabilnym średnia liczba elementów w nim równa się tempu ich napływu
pomnożonemu przez średni czas, jaki każdy z nich w nim spędza. Przełożone na pracę: **czas cyklu =
praca w toku / przepustowość.**
*Rodzaj:* twierdzenie. Nie zakłada niczego o tym, jak praca napływa ani w jakiej kolejności jest
obsługiwana.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Little%27s_law - John Little, 1961.

## Wzór Kingmana

System zajęty prawie bez przerwy nie ma już zapasu, którym mógłby zamortyzować niespodziankę, więc
każda niespodzianka czeka, aż rozładuje się poprzednia. To ostatni skrawek wolnej mocy trzyma czas
oczekiwania w ryzach; jego zabranie nie spowalnia trochę, tylko spowalnia bez granicy.
*Do czego:* zaplanowanie sobie pełnego obciążenia to decyzja, po której wszystko jest spóźnione.
Praca zmienna wymaga luzu - tym większego, im bardziej jest zmienna.
*Przeinaczenie:* cytowane jako dokładne prawo rządzące zespołami i jako źródło reguły „80%
obciążenia”, której w nim nie ma.
*Reguła:* w kolejce z jednym stanowiskiem obsługi średni czas oczekiwania rośnie z grubsza jak
obciążenie / (1 - obciążenie), przemnożony przez miarę zmienności pracy. Gdy obciążenie zbliża się
do pełnego, czas oczekiwania nie rośnie - eksploduje.
*Rodzaj:* twierdzenie, w postaci przybliżenia dla dużego natężenia ruchu.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Kingman%27s_formula - 1961.

## Koszt opóźnienia, rozmiar partii i kolejki

Trzy idee z jednej książki, a każda wycenia coś, czego zwykle się nie wycenia: ile kosztuje
czekanie, ile kosztuje niesienie dużej partii i ile kosztuje kolejka, póki nikt jej nie liczy. Z
ceną większość sporów o to, co robić dalej, przestaje być sporem o gust.
*Do czego:* o tym, co robić dalej, decyduje koszt opóźnienia. To, jak bardzo coś jest skończone, nie
wchodzi w rachubę.
*Przeinaczenie:* traktowane jak potwierdzone empirycznie badanie. To rama ekonomiczna z liczbami
ilustracyjnymi.
*Reguła:* **koszt opóźnienia:** policz, ile kosztuje tydzień opóźnienia, i większość sporów o
priorytety rozstrzyga się sama. **Rozmiar partii:** koszt całkowity ma kształt litery U - duża
partia niesie koszt trzymania, mała koszt transakcyjny - a oprogramowanie zepchnęło koszt
transakcyjny tak nisko, że mała partia prawie zawsze wygrywa. **Kolejki:** kolejka to niewidzialny
zapas. Mierz ją i ograniczaj; obciążenie nic nie mówi o tym, co w niej stoi.
*Rodzaj:* praktyka, oparta na twierdzeniach teorii kolejek.
*Tylko atrybucja:* Donald Reinertsen, *The Principles of Product Development Flow*, 2009.

## Teoria ograniczeń

Każdy system ma jedno miejsce, które narzuca tempo całej reszcie. Wysiłek włożony gdziekolwiek
indziej wygląda jak postęp i nie zmienia nic, bo praca i tak musi przejść przez najwolniejszy punkt
po drodze na zewnątrz.
*Do czego:* u jednej osoby pracującej z agentem wąskim gardłem jest prawie zawsze czytanie i
ocenianie tego, co wróciło. Inwestowanie w szybkość generowania nic tu nie daje.
*Przeinaczenie:* używane jako usprawiedliwienie trwałego ignorowania wszystkiego innego. Po naprawie
gardło się przesuwa i następne jest już w innym miejscu.
*Reguła:* o przepustowości całego systemu decyduje jedno wąskie gardło. Poprawienie czegokolwiek
innego nie zmienia nic, dopóki gardło nie przesunie się w inne miejsce.
*Rodzaj:* praktyka.
*Tylko atrybucja:* Eliyahu Goldratt, *The Goal*, 1984.

## Prawo Amdahla

Rozdzielenie pracy na więcej wykonawców pomaga tylko tej części, która może dziać się równocześnie.
To, co musi iść po kolei, wyznacza podłogę pod całością, a ta podłoga zostaje osiągnięta szybko - od
tego miejsca każdy kolejny wykonawca wnosi koordynację i nic poza tym.
*Do czego:* przed uruchomieniem kilku agentów warto zapytać, jaka część pracy jest niezależna. Jeśli
niewielka, zrównoleglenie daje mało, a kosztuje koordynację.
*Przeinaczenie:* stosowane do pracy, która wcale nie jest podzielna - czyli do większości zmian w
jednej bazie kodu.
*Reguła:* przyspieszenie uzyskane przez zrównoleglenie zadania ogranicza ta jego część, która musi
pozostać szeregowa. Zadanie szeregowe w 20% nie przyspieszy więcej niż pięciokrotnie, niezależnie od
liczby wykonawców.
*Rodzaj:* twierdzenie.
*Tylko atrybucja:* Gene Amdahl, 1967.

## Praca na gałęzi głównej i ciągłe dostarczanie

Praca siedząca na własnej gałęzi to praca, której nikt inny nie widział, a im dłużej siedzi, tym
dalej odchodzi od niej reszta bazy kodu. Częste scalanie małych kawałków trzyma tę przepaść wąsko
- i dlatego ta praktyka jest w istocie rozmiarem partii pod inną nazwą.
*Do czego:* wiek gałęzi to najczystszy dostępny wskaźnik tego, ile jest na szali, gdy kierunek się
zmieni.
*Przeinaczenie:* czytane jako „nigdy nie rozgałęziać” albo jako dowód, że praca na gałęzi głównej
powoduje wyższą sprawność. To korelacja znaleziona w danych ankietowych.
*Reguła:* krótko żyjące gałęzie oraz małe, często scalane partie wiążą się z wyższą sprawnością
dostarczania. Mechanizmem jest rozmiar partii: długa gałąź **jest** dużą partią.
*Rodzaj:* badanie ankietowe, korelacyjne.
*Tylko atrybucja:* Humble i Farley, *Continuous Delivery*, 2010; Forsgren, Humble i Kim,
*Accelerate*, 2018.

## Flagi funkcji

Flaga pozwala kodowi dotrzeć na produkcję wyłączonym, więc decyzja o wdrożeniu przestaje być decyzją
o udostępnieniu. Łatwo przeoczyć drugą stronę: każda zostawiona flaga to trwałe rozwidlenie w tym,
jak system może się zachować, a kombinacje mnożą się szybciej, niż ktokolwiek je śledzi.
*Do czego:* każda flaga dostaje właściciela i datę wygaśnięcia w chwili powstania - albo nie
powstaje.
*Przeinaczenie:* liczone wyłącznie jako zmniejszenie ryzyka. Sam artykuł przywołuje ostrzegawczy
przypadek: firmę zniszczoną w kilka minut przez nieaktualny kod ukryty za flagą.
*Reguła:* flaga rozdziela wdrożenie od udostępnienia: wyślij kod wyłączony, włącz go później. Stronę
kosztową zwykle się pomija - każda flaga jest zapasem, każda podwaja liczbę możliwych stanów, a
flaga, której nikt nie wycofa, zostaje trwałym balastem.
*Rodzaj:* praktyka.
*Źródło otwarte:* https://martinfowler.com/articles/feature-toggles.html - Pete Hodgson, 2017.

## Co to znaczy dla jednej osoby pracującej z agentem

Agent podnosi przepustowość i zostawia zdolność przeglądu tam, gdzie była. Prawo Little'a mówi
wtedy, że mała musi pozostać ilość pracy otwartej jednocześnie. Dlatego baza ogranicza liczbę wątków
na obszar i nie ogranicza niczego w tym, ile agent pisze.
