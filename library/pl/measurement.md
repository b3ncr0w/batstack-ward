# Mierzenie produktu i praktyki

Motyw: **każda liczba tutaj psuje się w chwili, gdy staje się celem; użyteczne są te, które się
obserwuje, a nie te, za które się nagradza.**

## Metryki DORA

Niewielki zestaw liczb opisujących, jak zmiana przechodzi od napisania do działania i co się dzieje,
gdy się zepsuje. Wniosek, który się z nich wyciąga, brzmi: szybciej i rzadziej psuć to nie są
przeciwieństwa - komu wychodzi jedno, temu zwykle wychodzi i drugie.
*Do czego:* obserwowanie własnego trendu na jednej usłudze. Raport z 2025 roku o pracy z AI opisuje
AI jako wzmacniacz - przepustowość się poprawia, niestabilność dalej rośnie - czyli ten sam kształt
co wszystko w `agents.md`.
*Przeinaczenie:* używane jako cele albo do porównywania zespołu z branżowymi widełkami. Program
mówi wprost, żeby tego nie robić i żeby wdrażać po jednej metryce naraz.
*Reguła:* cztery, obecnie pięć: czas od zmiany do wdrożenia, częstość wdrożeń, czas przywrócenia po
nieudanym wdrożeniu, odsetek nieudanych zmian i odsetek wdrożeń wymagających poprawy. Program
ustalił, że przepustowość i stabilność rosną razem, a nie że jedna rośnie kosztem drugiej.
*Rodzaj:* badanie ankietowe: korelacyjne i oparte na samoopisie.
*Źródło otwarte:* https://dora.dev/guides/dora-metrics/

## SPACE

Cokolwiek liczy jedną rzecz o tygodniu pracy dewelopera, liczy w końcu to, co się łatwo liczy - a
praca dryfuje w tamtą stronę. Rama istnieje po to, żeby to powiedzieć wprost, a nie po to, by
zastąpić jedną liczbę kilkoma.
*Do czego:* nie ocenia się tygodnia pracy liczbą commitów, liczbą linii ani niczym innym, co da się
zliczyć w oderwaniu od reszty.
*Przeinaczenie:* traktowane jak pięć pól do wypełnienia. Zostało opublikowane jako ostrzeżenie.
*Reguła:* produktywności dewelopera nie da się uchwycić jedną metryką ani jednym wymiarem. Rama
nazywa kilka - satysfakcję, wyniki, aktywność, komunikację i sprawność - a jej celem jest
zatrzymanie pomiaru jednoliczbowego, nie dostarczenie panelu z metrykami.
*Rodzaj:* praktyka, słownik pomiarowy.
*Źródło otwarte:*
https://www.microsoft.com/en-us/research/publication/the-space-of-developer-productivity-theres-more-to-it-than-you-think/
- 2021.

## Prawo Goodharta i prawo Campbella

Liczba, która tylko opisuje, pozostaje uczciwa. Od chwili, gdy cokolwiek od niej zależy, zachowania
układają się wokół niej i przestaje opisywać to, co opisywała wcześniej.
*Do czego:* wybieraj liczby do obserwowania i nigdy do nagradzania - nawet gdy nagrodzić można
tylko samego siebie.
*Przeinaczenie:* hasło niemal zawsze przypisuje się niewłaściwej osobie - drobiazg, który pokazuje,
jak mało z tej literatury czyta się u źródła.
*Reguła:* Goodhart: prawidłowość statystyczna rozpada się, gdy zostanie użyta do sterowania.
Campbell: im bardziej wskaźnik służy decyzjom, tym bardziej jest skażony. Słynne brzmienie - „gdy
miara staje się celem, przestaje być dobrą miarą” - to parafraza Marilyn Strathern, nie zdanie
Goodharta.
*Rodzaj:* obserwacja.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Goodhart%27s_law - Goodhart 1975, Strathern 1997.

## Prawo Conwaya i manewr odwrotny

System kończy ukształtowany jak grupa, która go zbudowała, bo tam, gdzie ludzie rzadko rozmawiają,
części rzadko do siebie pasują. Zmiana tego, kto z kim rozmawia, zmienia ten kształt - i to jest
ten manewr.
*Do czego:* solo deweloper ma dokładnie jedną strukturę komunikacji, co przewiduje monolit z
granicami tam, gdzie kończy się uwaga. Rysowanie granic modułów po tym, co mieści się w jednej
głowie, nie jest więc kompromisem - to właśnie ta przewidziana odpowiedź.
*Przeinaczenie:* cytowane jako prawo natury. Conway ujął to jako konsekwencję sposobu, w jaki dzieli
się pracę projektową.
*Reguła:* organizacje wytwarzają rozwiązania, które odwzorowują ich własną strukturę komunikacji.
Manewr odwrotny to świadome ułożenie organizacji tak, by wytworzyła pożądaną architekturę.
*Rodzaj:* obserwacja, z późniejszym częściowym poparciem empirycznym.
*Źródło otwarte:* https://www.melconway.com/Home/Committees_Paper.html - Melvin Conway, 1968.

## Prawo Brooksa i „No Silver Bullet”

Pomoc, która przychodzi późno, musi zostać wdrożona przez tych, którzy już są spóźnieni, a części
pracy nie da się podzielić w ogóle. Obok stoi głębsza teza: większość trudności w oprogramowaniu
siedzi w samym problemie, a nie w narzędziach - więc żadne narzędzie większości z niej nie zdejmie.
*Do czego:* ciąć zakres, a nie dodawać pomoc na końcu. A podział na złożoność istotową i
przypadkową to właściwa rama na to, co agent faktycznie usuwa: usuwa przypadkową - pisanie,
boilerplate, szukanie - a istotowej nie dotyka. Dlatego `agents.md` raportuje, że produkcja rośnie
znacznie szybciej niż to, co faktycznie zostaje wypuszczone.
*Przeinaczenie:* czytane jako zawsze prawdziwe. Późniejsze prace znajdują opóźnienie tylko przy
niektórych ograniczeniach zadania.
*Reguła:* dodanie ludzi do spóźnionego projektu opóźnia go jeszcze bardziej - przez czas potrzebny
na wprowadzenie nowych osób, narzut komunikacyjny i pracę, której nie da się podzielić. Osobno:
złożoność w oprogramowaniu jest w większości **istotowa**, a nie przypadkowa, więc żadne
pojedyncze usprawnienie nie daje skoku o rząd wielkości.
*Rodzaj:* heurystyka, zdaniem samego autora, który nazwał to prawo skandalicznym uproszczeniem.
*Źródło otwarte:* https://en.wikipedia.org/wiki/No_Silver_Bullet - 1975 i 1986.

## Zespół na dwie pizze

Każda osoba dodana do grupy dokłada połączenie z każdą już obecną, więc rozmawianie rośnie znacznie
szybciej niż sama grupa. Mały zespół nie jest kwestią gustu - to jest to, co nie pozwala rozmowie
zjeść pracy.
*Do czego:* dla jednej osoby tylko jako przypomnienie, że pierwszy etat najpierw kosztuje
koordynację, a dopiero potem zaczyna cokolwiek dodawać - i po to jest `skill/team.md`.
*Przeinaczenie:* traktowane jak empiryczne optimum wielkości zespołu. To obrazowa reguła
praktyczna.
*Reguła:* trzymaj zespół dość mały, żeby nakarmiły go dwie pizze. Mechanizmem pod spodem jest to,
że liczba kanałów komunikacji rośnie jak kwadrat liczby osób.
*Rodzaj:* heurystyka.
*Tylko atrybucja:* przypisywane Jeffowi Bezosowi; arytmetyka kanałów to Brooks, 1975.

## Bus factor

Część tego, czego projekt potrzebuje, istnieje wyłącznie w czyjejś głowie, a liczba głów, które
musiałyby odejść, zanim projekt stanie, jest prawie zawsze niższa, niż ktokolwiek zakłada.
*Do czego:* bus factor solo dewelopera wynosi jeden, na stałe. Zmienia to tylko zapisanie tego, co
nie istnieje nigdzie indziej - i na tym opiera się plik decyzji w `skill/deciding.md`, a w tej
bazie nic więcej.
*Przeinaczenie:* liczone z liczby commitów, jakby commity były wiedzą.
*Reguła:* najmniejsza liczba osób, których odejście zatrzymałoby projekt. Jeden pomiar 133
projektów open source pokazał, że około dwie trzecie miały bus factor nie większy niż dwa.
*Rodzaj:* obserwacja z dołączoną miarą empiryczną.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Truck_factor - pomiar Avelino i inni, 2016.

## Team Topologies i obciążenie poznawcze

Tym, co ogranicza zakres odpowiedzialności zespołu, nie są dostępne godziny, lecz to, ile systemu
da się naraz utrzymać w głowie. Odpowiedzialność rozciągnięta poza tę granicę daje coś, czego nikt
nie rozumie w całości.
*Do czego:* wersja dla jednej osoby brzmi: limitem nie jest czas, lecz to, ile systemu da się
jednocześnie utrzymać w głowie. Agent podnosi wynik, nie podnosząc tego limitu ani o trochę - i to
jest centralny fakt `agents.md`.
*Reguła:* organizuj się wokół tego, co zespół potrafi utrzymać w głowie, i traktuj obciążenie
poznawcze jako wiążący limit tego, za ile zespół może odpowiadać.
*Rodzaj:* praktyka.
*Tylko atrybucja:* Matthew Skelton i Manuel Pais, 2019.
