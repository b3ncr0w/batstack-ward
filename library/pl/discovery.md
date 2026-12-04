# Wybór tego, co budować

Motyw: **zebrane tu metody są słabsze, niż twierdzą ich zwolennicy, i mocniejsze niż nic. Uczciwy
stan każdej z nich jest częścią materiału.**

## Jobs to be done

Ludzie sięgają po produkt, żeby posunąć się do przodu w jakiejś sytuacji. Badaj tę sytuację i
pożądany postęp, nie demografię.
*Tylko atrybucja:* spopularyzowane przez Claytona Christensena, *The Innovator's Solution*, 2003;
wcześniejsze są prace Tony'ego Ulwicka o pożądanych wynikach.
*Rodzaj:* praktyka.
*Przeinaczenie:* traktowane jak jedna metoda z jednym autorem. Pod tą nazwą działają co najmniej
trzy niezgodne ze sobą szkoły.
*Do czego:* opisanie, dla kogo jest produkt, przez okoliczność, a nie przez kategorię.

## Model Kano

Funkcje dzielą się na rodzaje: konieczne (brak powoduje niezadowolenie, obecność nie daje nic),
jednowymiarowe (więcej jest lepiej), atrakcyjne (brak jest w porządku, obecność zachwyca),
obojętne i odwrotne. Rodzaj ustala się, pytając o każdą funkcję dwa razy - raz o jej obecność, raz
o jej brak.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Kano_model - Noriaki Kano i inni, 1984.
*Rodzaj:* praktyka, metoda ankietowa.
*Przeinaczenie:* kategorie brane za cechy stałe. Funkcja atrakcyjna staje się funkcją konieczną,
gdy mają ją konkurenci - a to cała dynamika, dla której ten model istnieje.
*Do czego:* rozdzielenie tego, co zapobiega niezadowoleniu, od tego, co w ogóle przynosi korzyść.
To dwa różne budżety.

## Drzewa szans i rozwiązań

Zmapuj pożądany wynik na potrzeby klienta, które mogłyby go zmienić, potem na rozwiązania, potem na
założenia, na których każde rozwiązanie stoi - i testuj te założenia. Drzewo buduje się z ciągłych
rozmów, nie z jednej fazy badań.
*Źródło otwarte:* https://www.producttalk.org/opportunity-solution-tree/ - Teresa Torres, drzewa od
2016; *Continuous Discovery Habits*, 2021.
*Rodzaj:* praktyka.
*Przeinaczenie:* rysowane z wyobraźni. Drzewo zbudowane bez danych z rozmów to diagram opinii.
*Do czego:* zapobiega skokowi z pomysłu wprost do budowania, co jest najczęstszą porażką solo
dewelopera, który jest też jedynym użytkownikiem.

## Shape Up

Ustal **apetyt** - ile czasu warto na to poświęcić - zamiast szacować. **Ukształtuj** pracę, zanim
się na nią zobowiążesz. Czas jest stały, zakres elastyczny. Praca nieskończona zostaje anulowana
bezpiecznikiem, a nie przedłużona. **Hill chart** pokazuje, czy niewiadome zostały rozstrzygnięte,
nie ile zrobiono.
*Źródło otwarte:* https://basecamp.com/shapeup - Ryan Singer, Basecamp.
*Rodzaj:* praktyka.
*Przeinaczenie:* przyjmowane jako kalendarz, bez kształtowania - a kształtowanie jest tą częścią,
na której wszystko się opiera. Oraz hill charty czytane jak paski postępu: mówią o niepewności, nie
o ukończeniu.
*Do czego:* apetyt to idea, którą najłatwiej przenieść gdziekolwiek indziej - rozstrzygnięcie, ile
coś jest warte, przed dowiedzeniem się, ile by zajęło.

## Build, measure, learn - i argumenty przeciw

Uruchom najmniejszy eksperyment, który zmieniłby decyzję, zmierz wynik i wyciągnij wnioski, zanim
zbudujesz więcej. Opublikowana krytyka jest poważna: że pętla staje się celem samym w sobie, że
dowody na jej skuteczność są anekdotyczne, że przenosi myślenie z produkcji przemysłowej i dlatego
daje wyniki jedynie przyrostowe, i że źle pasuje tam, gdzie testowanie jest drogie.
*Tylko atrybucja:* Eric Ries, *The Lean Startup*, 2011; krytyka m.in. Ben Horowitz, Erin Griffith
oraz prace akademickie o pochodzeniu lean.
*Rodzaj:* praktyka, sporna.
*Do czego:* pytanie „co ten eksperyment zmieni w tym, co zrobię dalej?” warto zadawać także bez
przyjmowania całej pętli. Jeśli odpowiedź brzmi „nic”, eksperyment jest teatrem.

## Chodzący szkielet

Zbuduj najpierw najmniejszą działającą implementację od początku do końca - jedną prawdziwą ścieżkę
przez wszystkie warstwy, razem z budowaniem i wdrożeniem - a potem dodawaj głębokość.
*Tylko atrybucja:* Alistair Cockburn.
*Rodzaj:* praktyka.
*Przeinaczenie:* mylone z prototypem. Szkielet to kod produkcyjny, który zostaje; prototyp się
wyrzuca.
*Do czego:* to prawo Galla w formie operacyjnej i to, co w ogóle umożliwia pierwsze wydanie.

## Definicja ukończenia

Wypowiedziany, wspólny opis tego, co znaczy skończone - nie lista kroków w zgłoszeniu, lecz
standard, który zmiana musi spełnić, żeby się policzyła.
*Tylko atrybucja:* Scrum Guide.
*Rodzaj:* praktyka.
*Przeinaczenie:* zapisywane jako lista czynności. Użyteczna wersja nazywa stan produktu, nie
wykonane zadania.
*Do czego:* przy agencie przestaje to być formalnością procesu i zaczyna decydować o wyniku: agent
bez wypowiedzianego warunku ukończenia zatrzymuje się, gdy praca *wygląda* na skończoną. Zobacz
`agents.md`.

## Koszt opóźnienia przez czas trwania, czyli WSJF

Uszereguj pracę po koszcie opóźnienia podzielonym przez czas trwania. W popularnej wersji wejściami
są oceny względne, a sam koszt opóźnienia jest sumą trzech subiektywnych ocen.
*Tylko atrybucja:* Reinertsen dla kosztu opóźnienia; forma wagowa spopularyzowana przez SAFe.
*Rodzaj:* heurystyka, której główną wadą jest fałszywa precyzja.
*Przeinaczenie:* arytmetyka tworzy wrażenie rygoru, na które dane wejściowe nie pozwalają.
*Do czego:* porównanie dwóch kandydatów, gdy jeden jest wyraźnie wartościowszy, a drugi wyraźnie
tańszy. Przy czymkolwiek bardziej wyrównanym liczby są dekoracją.

## Mapowanie Wardleya

Nanieś komponenty, od których zależy produkt, według tego, jak widoczne są dla użytkownika i jak
dojrzałe - od świeżo wymyślonych do powszechnie dostępnych. Mapa obnaża założenia o tym, co
budować, a co kupić.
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
jego sedno brzmi: pełna niezawodność jest złym celem, bo płaci się za nią tempem zmian.
*Do czego:* zamienia pytanie „czy wypuścić to dzisiaj” z przeczucia w odczyt.
