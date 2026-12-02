# Mierzenie produktu i praktyki

Motyw: **każda liczba tutaj psuje się w momencie, w którym staje się celem, a użyteczne są te, które
się obserwuje, a nie nagradza.**

## Metryki DORA

Cztery, obecnie pięć: czas od zmiany do wdrożenia, częstość wdrożeń, czas przywrócenia po nieudanym
wdrożeniu, odsetek nieudanych zmian i odsetek zmian naprawczych. Ustaleniem programu jest to, że
przepustowość i stabilność rosną razem, a nie wymieniają się.
*Źródło otwarte:* https://dora.dev/guides/dora-metrics/
*Rodzaj:* badanie, ankietowe, korelacyjne, na samoopisie.
*Przeinaczenie:* używane jako cele albo do porównywania zespołu z branżowym widełkami. Program mówi
wprost, żeby tego nie robić, i żeby wdrażać jedną metrykę na raz.
*Do czego:* obserwowanie własnego trendu na jednej usłudze. Raport z 2025 o pracy z AI opisuje AI
jako wzmacniacz - przepustowość się poprawia, niestabilność dalej rośnie - czyli ten sam kształt co
wszystko w `agents.md`.

## SPACE

Produktywności dewelopera nie da się uchwycić jedną metryką ani jednym wymiarem. Rama nazywa kilka -
satysfakcję, wyniki, aktywność, komunikację i sprawność - a jej celem jest zatrzymanie pomiaru
jednoliczbowego, nie dostarczenie pulpitu.
*Źródło otwarte:*
https://www.microsoft.com/en-us/research/publication/the-space-of-developer-productivity-theres-more-to-it-than-you-think/
- 2021.
*Rodzaj:* praktyka, słownik pomiarowy.
*Przeinaczenie:* traktowane jak pięć pól do wypełnienia. Zostało opublikowane jako ostrzeżenie.
*Do czego:* nieocenianie tygodnia po commitach, liniach ani niczym innym liczalnym osobno.

## Prawo Goodharta i prawo Campbella

Goodhart: prawidłowość statystyczna rozpada się, gdy zostanie użyta do sterowania. Campbell: im
bardziej wskaźnik służy decyzjom, tym bardziej jest skażony. Słynne brzmienie - „gdy miara staje się
celem, przestaje być dobrą miarą" - to parafraza Marilyn Strathern, nie zdanie Goodharta.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Goodhart%27s_law - Goodhart 1975, Strathern 1997.
*Rodzaj:* obserwacja.
*Przeinaczenie:* hasło jest niemal zawsze przypisywane nie tej osobie - drobiazg, który pokazuje,
jak mało z tej literatury jest czytane u źródła.
*Do czego:* wybieraj liczby do obserwowania i nigdy do nagradzania - także wtedy, gdy jedyną osobą
do nagrodzenia jest się samemu.

## Prawo Conwaya i manewr odwrotny

Organizacje wytwarzają projekty, które kopiują ich własną strukturę komunikacji. Manewr odwrotny to
świadome ułożenie organizacji tak, by wytworzyła pożądaną architekturę.
*Źródło otwarte:* https://www.melconway.com/Home/Committees_Paper.html - Melvin Conway, 1968.
*Rodzaj:* obserwacja, z późniejszym częściowym poparciem empirycznym.
*Przeinaczenie:* cytowane jako prawo natury. Conway ujął to jako konsekwencję sposobu, w jaki dzieli
się pracę projektową.
*Do czego:* solo deweloper ma dokładnie jedną strukturę komunikacji, co przewiduje monolit z
granicami tam, gdzie pęka uwaga. Rysowanie granic modułów po tym, co mieści się w jednej głowie, nie
jest więc kompromisem - jest tą przewidywaną odpowiedzią.

## Prawo Brooksa i „No Silver Bullet"

Dodanie ludzi do spóźnionego projektu opóźnia go bardziej - przez wdrażanie, narzut komunikacyjny i
pracę, której nie da się podzielić. Osobno: złożoność w oprogramowaniu jest w większości
**istotowa**, nie przypadkowa, więc żadne pojedyncze usprawnienie nie daje skoku o rząd wielkości.
*Źródło otwarte:* https://en.wikipedia.org/wiki/No_Silver_Bullet - 1975 i 1986.
*Rodzaj:* heurystyka, według własnego autora - nazwał to prawo skandalicznym uproszczeniem.
*Przeinaczenie:* brane jako zawsze prawdziwe. Późniejsze prace znajdują opóźnienie tylko przy
niektórych ograniczeniach zadania.
*Do czego:* ciąć zakres, a nie dodawać pomoc na końcu. A podział na złożoność istotową i przypadkową
to właściwa rama na to, co agent faktycznie usuwa: usuwa przypadkową - pisanie, boilerplate,
szukanie - a istotowej nie dotyka. Dlatego `agents.md` raportuje, że produkcja rośnie znacznie
bardziej niż to, co dojeżdża.

## Zespół na dwie pizze

Trzymaj zespół dość mały, żeby nakarmiły go dwie pizze. Mechanizmem pod spodem jest to, że liczba
kanałów komunikacji rośnie jak kwadrat liczby osób.
*Tylko atrybucja:* przypisywane Jeffowi Bezosowi; arytmetyka kanałów to Brooks, 1975.
*Rodzaj:* heurystyka.
*Przeinaczenie:* traktowane jak empiryczne optimum wielkości zespołu. To obrazowa reguła praktyczna.
*Do czego:* dla jednej osoby tylko jako przypomnienie, że pierwszy etat najpierw kosztuje
koordynację, a dopiero potem dodaje wynik - i po to jest `skill/team.md`.

## Bus factor

Najmniejsza liczba osób, których odejście zatrzymałoby projekt. Jeden pomiar 133 projektów otwartych
pokazał, że około dwie trzecie miały bus factor nie większy niż dwa.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Truck_factor - pomiar Avelino i inni, 2016.
*Rodzaj:* obserwacja z dołączoną miarą empiryczną.
*Przeinaczenie:* liczone z liczby commitów, jakby commity były wiedzą.
*Do czego:* bus factor solo dewelopera wynosi jeden, na stałe. Zmienia to tylko zapisanie tego, co
nie istnieje nigdzie indziej - i to jest cały argument za plikiem decyzji w `skill/deciding.md`, i
nic poza tym w tej bazie.

## Team Topologies i obciążenie poznawcze

Organizuj się wokół tego, co zespół potrafi utrzymać w głowie, i traktuj obciążenie poznawcze jako
wiążący limit tego, ile zespół może posiadać.
*Tylko atrybucja:* Matthew Skelton i Manuel Pais, 2019.
*Rodzaj:* praktyka.
*Do czego:* wersja dla jednej osoby brzmi: limitem nie jest czas, a to, ile systemu da się utrzymać
jednocześnie. Agent podnosi wynik, nie podnosząc tego limitu ani o trochę - i to jest centralny fakt
`agents.md`.
