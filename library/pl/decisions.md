# Decyzje i zmiana

Motyw: **kosztem decyzji nie jest sama decyzja, lecz to, co zostanie na niej zbudowane, zanim
ktokolwiek zapyta, jak stabilna była.**

## Drzwi jednokierunkowe i dwukierunkowe

Część decyzji da się cofnąć mniej więcej tym samym kosztem, jakim się je podjęło, a części nie.
Traktowanie obu rodzajów tak samo sprawia, że te tanie idą wolno, a te drogie w pośpiechu.
*Do czego:* to, ile analizy należy się danemu wyborowi, wyznacza koszt jego odwrócenia, a nie to,
jak ważny się wydaje.
*Przeinaczenie:* założenie, że większość decyzji jest dwukierunkowa, bez zbadania kosztu
odwrócenia. Odwracalność decyzja traci z czasem - przez zapisane dane, opublikowany interfejs,
umowę albo po prostu przez pracę nawarstwioną na niej.
*Reguła:* odwrócenie decyzji podjętej za drzwiami dwukierunkowymi kosztuje tyle, ile kosztowało
jej podjęcie; za jednokierunkowymi - nie. Decyzje odwracalne powinny padać szybko i należą do
osoby, która prowadzi daną pracę. Nieodwracalne warte są czasu.
*Rodzaj:* heurystyka.
*Tylko atrybucja:* Jeff Bezos, list do akcjonariuszy Amazona, połowa lat 2010. Rok podaje się jako
2015 albo 2016 i nie został zweryfikowany.

## Zmiana równoległa, czyli expand-contract

Kształtu używanego w wielu miejscach nie da się wymienić jednym ruchem bez zatrzymania wszystkiego,
co go dotyka. Prowadzenie starego i nowego obok siebie przez jakiś czas zamienia jedno ryzykowne
przełączenie w trzy małe kroki, z których każdy wypuszcza się i ocenia osobno.
*Do czego:* tak jedne drzwi jednokierunkowe stają się dwojgiem drzwi dwukierunkowych. To
najbardziej użyteczna technika na tej stronie.
*Przeinaczenie:* pominięcie kroku contract, co zostawia dwie trwałe ścieżki i podwaja każdą
przyszłą zmianę w tym obszarze.
*Reguła:* żeby zmienić kształt bez skoordynowanego przełączenia: **expand** - dodaj nowy kształt
obok starego; **migruj** - przenieś każde wywołanie; **contract** - usuń stary. Każdy krok
wypuszcza się osobno.
*Rodzaj:* praktyka.
*Źródło otwarte:* https://martinfowler.com/bliki/ParallelChange.html

## Strangler fig

Systemu zbyt dużego, by przepisać go w jednym podejściu, wciąż da się wymienić, o ile coś przed nim
rozstrzyga, żądanie po żądaniu, czy odpowiada stara część, czy nowa. Stary system kurczy się, aż
nie zostaje z niego nic do przełączenia.
*Do czego:* kiedy uczciwą odpowiedzią jest „to wymaga wymiany”, to jest kształt, który nie
zatrzymuje dostarczania na czas wymiany.
*Przeinaczenie:* używane jako powód, żeby w ogóle zacząć przepisywanie. Ten wzorzec mówi, jak
przeżyć przepisywanie, które już jest konieczne.
*Reguła:* zastępuj system fragment po fragmencie, za fasadą kierującą do starego albo nowego,
zamiast przepisywać całość i przełączać się na nią.
*Rodzaj:* praktyka.
*Tylko atrybucja:* Martin Fowler, około 2004.

## Ogrodzenie Chestertona

Coś dziwnego w systemie to zwykle naprawa problemu, którego nikt już nie pamięta. Usunięcie tego
wygląda jak porządkowanie, a jest otwarciem z powrotem tego, co było domknięte.
*Do czego:* dziwnie wyglądające zabezpieczenie w kodzie to znalezisko, nie bałagan. Najpierw
ustal, po co powstało.
*Przeinaczenie:* cytowane jako powód, by nigdy niczego nie usuwać. Wymaga zbadania, nie zachowania
- gdy powód jest znany i już nie obowiązuje, usunięcie jest właściwą odpowiedzią.
*Reguła:* nie usuwaj czegoś, czego przeznaczenia nie znasz, dopóki go nie ustalisz.
*Rodzaj:* heurystyka.
*Tylko atrybucja:* G. K. Chesterton, *The Thing*, 1929.

## Prawo Galla

Systemy, które działają, doszły do tego, wyrastając z mniejszych systemów, które też działały.
Zaprojektowanie od razu wersji skończonej i złożonej pomija jedyny proces, jaki kiedykolwiek taką
wersję wytworzył.
*Do czego:* wypuść najmniejszą rzecz, która działa od początku do końca, a potem ją rozszerzaj. Zobacz
„chodzący szkielet” w `discovery.md`.
*Przeinaczenie:* podawane jako twierdzenie. Nazwę nadali inni, a treść jest wzorcem, nie dowodem.
*Reguła:* o złożonym systemie, który działa, zawsze okazuje się, że wyrósł z prostego systemu,
który działał. Złożony system zaprojektowany od zera zwykle nie działa i nie da się go doprowadzić
do działania łataniem.
*Rodzaj:* obserwacja.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Gall%27s_law - John Gall, 1975.

## YAGNI i reguła trzech

Większość domysłów o tym, co będzie potrzebne później, okazuje się chybiona, a kod napisany pod nie
trzeba i tak utrzymywać. Odczekanie, aż to samo zostanie napisane po raz trzeci, sprawia, że
wspólna wersja powstaje na przypadkach, które naprawdę wystąpiły.
*Do czego:* gdy kusi prymityw, którego nic jeszcze nie wywołuje, skopiuj kod jeszcze raz.
*Przeinaczenie:* używane do pominięcia projektowania, które teraz jest tanie, a później drogie.
Model danych i opublikowany interfejs to dokładnie te miejsca, gdzie wczesne zgadywanie się
opłaca, bo oba są drzwiami jednokierunkowymi.
*Reguła:* nie buduj pod potrzebę, która jeszcze nie istnieje. Wprowadzaj abstrakcję przy trzecim
powtórzeniu, nie przy drugim.
*Rodzaj:* heurystyka.
*Tylko atrybucja:* YAGNI z Extreme Programming; reguła trzech przypisywana Donowi Robertsowi w
*Refactoring* Fowlera, 1999.

## Dług techniczny, tak jak był pomyślany

Słowo wzięto z pożyczania. Wypuszcza się coś świadomie uproszczonego, żeby szybciej się czegoś
nauczyć, i spłaca, gdy nauka już przyszła. W międzyczasie płaci się dodatkowym wysiłkiem
obchodzenia modelu, o którym wiadomo, że jest błędny.
*Do czego:* przed skrótem powiedz, co będzie znaczyło, że został spłacony, i kiedy. Jeśli tego
zdania nie da się napisać, to nie dług, tylko gorszy kod.
*Przeinaczenie:* stosowane do dowolnego bałaganu albo do kodu napisanego z niewiedzy. Żadne z tego
nie jest pożyczką. Cunningham mówił wprost, że dług warto brać tylko wtedy, gdy się go spłaca.
*Reguła:* świadome wypuszczenie kodu odzwierciedlającego niepełne zrozumienie, żeby uczyć się
szybciej - pod warunkiem, że zostanie zrefaktoryzowany, gdy zrozumienie przyjdzie. Odsetkami jest
koszt obchodzenia rozbieżności między kodem a tym, co już wiadomo.
*Rodzaj:* praktyka i metafora.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Technical_debt - Ward Cunningham, 1992.

## Prawo Hyruma

Cokolwiek system faktycznie robi, ktoś już na tym polega - łącznie z tym, czego nikt nie zamierzał
obiecywać. Udokumentowany kontrakt opisuje intencje; prawdziwym kontraktem jest wszystko, co widać
z zewnątrz.
*Do czego:* jak ostrożnie traktować format wyjścia, publiczny interfejs i wszystko, co parsuje inny
program.
*Przeinaczenie:* używane jako powód, by nigdy nic nie zmieniać. Dotyczy interfejsów z wieloma
niezależnymi użytkownikami, a większość kodu wewnętrznego taka nie jest.
*Reguła:* przy dostatecznej liczbie użytkowników każde obserwowalne zachowanie systemu stanie się
czyjąś zależnością, niezależnie od tego, co było obiecane.
*Rodzaj:* obserwacja.
*Źródło otwarte:* https://www.hyrumslaw.com/

## Prawa Lehmana o ewolucji oprogramowania

W praktyce liczą się dwa. System, który jest używany, musi się ciągle zmieniać, bo świat, w którym
siedzi, też się zmienia. A każda zmiana raczej dokłada strukturę, niż ją zdejmuje, więc bez
świadomego wysiłku rzecz robi się coraz trudniejsza w obsłudze, w stałym i przewidywalnym tempie.
*Do czego:* planuj pracę strukturalną jako koszt stały. Żywy system, którego nikt nie upraszcza,
pogarsza się w przewidywalnym tempie - a `agents.md` ma zmierzoną wersję tego dla pracy z agentem.
*Przeinaczenie:* stosowane do całego oprogramowania. Prawa dotyczą systemów zanurzonych w
rzeczywistej działalności, która się pod nimi zmienia.
*Reguła:* **ciągła zmiana:** system zanurzony w rzeczywistym użyciu musi być dostosowywany, inaczej
staje się stopniowo coraz mniej satysfakcjonujący. **Rosnąca złożoność:** złożoność rośnie w
trakcie ewolucji, chyba że świadomie przeznacza się pracę na jej zmniejszanie.
*Rodzaj:* obserwacja, z badań systemów przemysłowych.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Lehman%27s_laws_of_software_evolution - od 1974.

## Efekt drugiego systemu

Wersja budowana po pierwszej jest miejscem, w którym wreszcie mieści się wszystko, co z pierwszej
wycięto. To, co sprawiło, że pierwsza działała, było ograniczeniem - a druga powstaje już bez
niego.
*Do czego:* bądź najbardziej nieufny wobec tego przepisania, które wydaje się najbardziej
ekscytujące.
*Przeinaczenie:* czytane jako prawo, że każde przepisanie kończy się porażką.
*Reguła:* drugi system projektanta bywa przeinżynierowany, upchany wszystkim, czego nie zmieszczono
w pierwszym.
*Rodzaj:* obserwacja.
*Tylko atrybucja:* Fred Brooks, *The Mythical Man-Month*, 1975.

## Pre-mortem

Zapytani, co może pójść nie tak, ludzie wymieniają kilka mglistych ryzyk. Postawieni przed
stwierdzeniem, że już poszło nie tak, i zapytani dlaczego, ci sami ludzie podają konkretne,
sprawdzalne przyczyny. Różnica siedzi wyłącznie w sposobie postawienia pytania.
*Do czego:* dziesięć minut przed drzwiami jednokierunkowymi.
*Przeinaczenie:* prowadzone jak rejestr ryzyk. Wartość siedzi w gramatyce - „nie udało się, bo”, a
nie „może się nie udać, jeśli”.
*Reguła:* przed startem założ, że się nie udało, i zapisz dlaczego. Ludzie wymyślają znacznie
więcej konkretnych ryzyk, gdy porażka jest podana jako fakt, a nie jako możliwość.
*Rodzaj:* praktyka.
*Tylko atrybucja:* Gary Klein, *Harvard Business Review*, 2007.

## Krzywa kosztu zmiany i spór o nią

To, czy pomyłka robi się gwałtownie droższa, im później zostanie znaleziona, jest jednym z
najstarszych sporów w tej dziedzinie - i obie strony cytują go jako rozstrzygnięty. Nie jest
rozstrzygnięty, a przyjęcie którejkolwiek strony za dowiedzioną kończy się praktyką, która albo
planuje wszystko, albo nie planuje nic.
*Do czego:* świadomość samego sporu jest tu częścią użyteczną. Decyduj z góry tam, gdzie drzwi są
jednokierunkowe, a późno tam, gdzie nie są - zamiast zapisywać się do któregoś obozu.
*Reguła:* klasyczna teza mówi, że im później defekt zostanie znaleziony, tym gwałtowniej rośnie
koszt jego naprawy, co uzasadnia ciężkie projektowanie z góry. Kontrteza mówi, że współczesna
praktyka tę krzywą spłaszcza, co uzasadnia decydowanie późno.
*Rodzaj:* badanie, sporne. Obie strony są cytowane znacznie pewniej, niż na to pozwalają dowody.
*Tylko atrybucja:* Barry Boehm, 1981; zakwestionowane przez Kenta Becka, 1999.

## Głębokie moduły

Kawałek kodu zasługuje na swoje miejsce tym, o ilu rzeczach pozwala wywołującemu przestać myśleć.
Coś, co trzeba zrozumieć w całości, zanim da się tego użyć, przeniosło pracę, a nie ją zdjęło.
*Do czego:* test tego, czy abstrakcja zasłużyła na swoje miejsce.
*Reguła:* wybieraj mały interfejs zamiast dużego i schowaj złożoność za nim. Opakowanie, które
odsłania tyle, ile ukrywa, dodało warstwę i nie usunęło nic.
*Rodzaj:* heurystyka.
*Tylko atrybucja:* John Ousterhout, *A Philosophy of Software Design*, 2018.
