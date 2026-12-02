# Wybór tego, co budować

Motyw: **metody tutaj są słabsze, niż twierdzą ich zwolennicy, i mocniejsze niż nic. Uczciwy stan
każdej z nich jest częścią materiału.**

## Jobs to be done

Ludzie sięgają po produkt, żeby zrobić postęp w jakiejś sytuacji. Badaj sytuację i pożądany postęp,
nie demografię.
*Tylko atrybucja:* spopularyzowane przez Claytona Christensena, *The Innovator's Solution*, 2003;
prace Tony'ego Ulwicka o wynikach są wcześniejsze.
*Rodzaj:* praktyka.
*Przeinaczenie:* traktowane jak jedna metoda z jednym autorem. Pod tą nazwą działają co najmniej
trzy niezgodne szkoły.
*Do czego:* opisanie, dla kogo jest produkt, przez okoliczność, a nie przez kategorię.

## Model Kano

Funkcje dzielą się na rodzaje: konieczne (brak powoduje niezadowolenie, obecność nie daje nic),
jednowymiarowe (więcej jest lepiej), atrakcyjne (brak jest w porządku, obecność zachwyca),
obojętne i odwrotne. Rodzaj ustala się, pytając o każdą funkcję dwa razy - raz gdy jest, raz gdy
jej nie ma.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Kano_model - Noriaki Kano i inni, 1984.
*Rodzaj:* praktyka, metoda ankietowa.
*Przeinaczenie:* kategorie brane jako cechy stałe. Funkcja atrakcyjna staje się konieczną, gdy mają
ją konkurenci - a to cała dynamika, dla której model istnieje.
*Do czego:* rozdzielenie tego, co zapobiega niezadowoleniu, od tego, co cokolwiek zarabia. To dwa
różne budżety.

## Drzewa szans i rozwiązań

Zmapuj pożądany wynik na potrzeby klienta, które mogłyby nim ruszyć, potem na rozwiązania, potem na
założenia, na których każde rozwiązanie stoi - i testuj założenia. Budowane z ciągłych rozmów, nie
z jednej fazy badań.
*Źródło otwarte:* https://www.producttalk.org/opportunity-solution-tree/ - Teresa Torres, drzewa od
2016; *Continuous Discovery Habits*, 2021.
*Rodzaj:* praktyka.
*Przeinaczenie:* rysowane z wyobraźni. Drzewo zbudowane bez danych z rozmów to diagram opinii.
*Do czego:* zapobiega skokowi z pomysłu wprost do budowania, co jest najczęstszą porażką solo
dewelopera, który jest też jedynym użytkownikiem.

## Shape Up

Ustal **apetyt** - ile czasu warto wydać - zamiast szacować. **Ukształtuj** pracę, zanim się na nią
zobowiążesz. Czas jest stały, zakres elastyczny. Praca nieskończona jest anulowana bezpiecznikiem, a
nie przedłużana. **Hill chart** pokazuje, czy niewiadome zostały rozstrzygnięte, nie ile zrobiono.
*Źródło otwarte:* https://basecamp.com/shapeup - Ryan Singer, Basecamp.
*Rodzaj:* praktyka.
*Przeinaczenie:* przyjmowane jako kalendarz bez kształtowania, a kształtowanie jest tą częścią,
która pracuje. I hill charty czytane jak paski postępu - one mówią o niepewności, nie o ukończeniu.
*Do czego:* apetyt to najlepiej przenoszalna idea tutaj: rozstrzygnięcie, ile coś jest warte, przed
dowiedzeniem się, ile by zajęło.

## Build, measure, learn - i argumenty przeciw

Uruchom najmniejszy eksperyment, który zmieniłby decyzję, zmierz i naucz się przed dalszym
budowaniem. Opublikowana krytyka jest poważna: że pętla staje się celem samym w sobie, że jej
poparcie jest anekdotyczne, że importuje myślenie produkcyjne i dlatego daje wyniki przyrostowe, i
że źle pasuje tam, gdzie testowanie jest drogie.
*Tylko atrybucja:* Eric Ries, *The Lean Startup*, 2011; krytyka m.in. Ben Horowitz, Erin Griffith
oraz prace akademickie o pochodzeniu lean.
*Rodzaj:* praktyka, sporna.
*Do czego:* pytanie „co ten eksperyment zmieni w tym, co zrobię dalej?" warto zadawać także bez
przyjmowania pętli. Jeśli odpowiedź jest „nic", eksperyment jest teatrem.

## Szkielet chodzący

Zbuduj najpierw malutką implementację od końca do końca - jedną prawdziwą ścieżkę przez wszystkie
warstwy, razem z budowaniem i wdrożeniem - a potem dodawaj głębokość.
*Tylko atrybucja:* Alistair Cockburn.
*Rodzaj:* praktyka.
*Przeinaczenie:* mylone z prototypem. Szkielet to kod produkcyjny, który zostaje; prototyp się
wyrzuca.
*Do czego:* to prawo Galla w formie operacyjnej i to, co w ogóle umożliwia pierwsze wydanie.

## Definicja ukończenia

Wypowiedziany, wspólny opis tego, co znaczy skończone - nie lista kroków w zgłoszeniu, a standard,
który zmiana musi spełnić, żeby się liczyła.
*Tylko atrybucja:* Scrum Guide.
*Rodzaj:* praktyka.
*Przeinaczenie:* zapisywane jako lista czynności. Użyteczna wersja nazywa stan produktu, nie
wykonane zadania.
*Do czego:* przy agencie przestaje to być procesem i staje się nośne: agent bez wypowiedzianego
warunku ukończenia zatrzymuje się, gdy praca *wygląda* na skończoną. Zobacz `agents.md`.

## Koszt opóźnienia przez czas trwania, czyli WSJF

Uszereguj pracę po koszcie opóźnienia podzielonym przez czas trwania. W popularnej wersji wejściami
są oceny względne, a sam koszt opóźnienia jest sumą trzech subiektywnych zgadnięć.
*Tylko atrybucja:* Reinertsen dla kosztu opóźnienia; forma wagowa spopularyzowana przez SAFe.
*Rodzaj:* heurystyka, której główną wadą jest fałszywa precyzja.
*Do czego:* porównanie dwóch kandydatów, gdy jeden jest wyraźnie wartościowszy, a drugi wyraźnie
tańszy. Przy czymkolwiek bliższym liczby są dekoracją.

## Mapowanie Wardleya

Nanieś komponenty, od których zależy produkt, według tego, jak widoczne są dla użytkownika i jak
dojrzałe - od świeżo wymyślonych do towarowych. Mapa obnaża założenia o tym, co budować, a co kupić.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Wardley_map - Simon Wardley, od 2005.
*Rodzaj:* praktyka. Dowody skuteczności są ograniczone, a główny zarzut brzmi, że mapa zamienia
założenia w pozorne fakty.
*Do czego:* budować czy kupić - dla solo dewelopera decyzja o największej dźwigni.

## Budżet błędu

Ustal cel niezawodności, a różnicę między celem a stanem faktycznym traktuj jako budżet na zmianę.
Wydawaj go na wypuszczanie; gdy się skończy, przestań wypuszczać i naprawiaj.
*Tylko atrybucja:* książka *Site Reliability Engineering* Google, 2016.
*Rodzaj:* praktyka.
*Przeinaczenie:* traktowane jako cel niezawodnościowy. To mechanizm decydowania o tempie wydań, a
jego sedno brzmi: pełna niezawodność jest złym celem, bo ma cenę w zmianie.
*Do czego:* zamienia „czy wypuścić to dzisiaj" z przeczucia w odczyt.
