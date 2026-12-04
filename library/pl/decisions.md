# Decyzje i zmiana

Motyw: **kosztem decyzji nie jest sama decyzja, lecz to, co zostanie na niej zbudowane, zanim
ktokolwiek zapyta, jak stabilna była.**

## Drzwi jednokierunkowe i dwukierunkowe

Odwrócenie decyzji podjętej za drzwiami dwukierunkowymi kosztuje tyle, ile kosztowało jej podjęcie;
za jednokierunkowymi - nie. Decyzje odwracalne powinny padać szybko i należą do osoby, która
prowadzi daną pracę. Nieodwracalne warte są czasu.
*Tylko atrybucja:* Jeff Bezos, list do akcjonariuszy Amazona, około 2015-2016. Rok podaje się jako
2015 albo 2016 i nie został zweryfikowany.
*Rodzaj:* heurystyka.
*Przeinaczenie:* założenie, że większość decyzji jest dwukierunkowa, bez zbadania kosztu
odwrócenia. Odwracalność decyzja traci z czasem - przez zapisane dane, opublikowany interfejs,
umowę albo po prostu przez pracę nawarstwioną na niej.
*Do czego:* to, ile analizy należy się danemu wyborowi, wyznacza koszt jego odwrócenia, a nie to,
jak ważny się wydaje.

## Zmiana równoległa, czyli expand-contract

Żeby zmienić kształt bez skoordynowanego przełączenia: **expand** - dodaj nowy kształt obok
starego; **migruj** - przenieś każde wywołanie; **contract** - usuń stary. Każdy krok wypuszcza się
osobno.
*Źródło otwarte:* https://martinfowler.com/bliki/ParallelChange.html
*Rodzaj:* praktyka.
*Przeinaczenie:* pominięcie kroku contract, co zostawia dwie trwałe ścieżki i podwaja każdą
przyszłą zmianę w tym obszarze.
*Do czego:* tak jedne drzwi jednokierunkowe stają się dwojgiem drzwi dwukierunkowych. To
najbardziej użyteczna technika na tej stronie.

## Strangler fig

Zastępuj system fragment po fragmencie, za fasadą kierującą do starego albo nowego, zamiast
przepisywać całość i przełączać się na nią.
*Tylko atrybucja:* Martin Fowler, około 2004.
*Rodzaj:* praktyka.
*Przeinaczenie:* używane jako powód, żeby w ogóle zacząć przepisywanie. Ten wzorzec mówi, jak
przeżyć przepisywanie, które już jest konieczne.
*Do czego:* kiedy uczciwą odpowiedzią jest „to wymaga wymiany”, to jest kształt, który nie
zatrzymuje dostarczania na czas wymiany.

## Ogrodzenie Chestertona

Nie usuwaj czegoś, czego przeznaczenia nie znasz, dopóki go nie ustalisz.
*Tylko atrybucja:* G. K. Chesterton, *The Thing*, 1929.
*Rodzaj:* heurystyka.
*Przeinaczenie:* cytowane jako powód, by nigdy niczego nie usuwać. Wymaga zbadania, nie zachowania
- gdy powód jest znany i już nie obowiązuje, usunięcie jest właściwą odpowiedzią.
*Do czego:* dziwnie wyglądające zabezpieczenie w kodzie to znalezisko, nie bałagan. Najpierw
ustal, po co powstało.

## Prawo Galla

O złożonym systemie, który działa, zawsze okazuje się, że wyrósł z prostego systemu, który działał.
Złożony system zaprojektowany od zera zwykle nie działa i nie da się go doprowadzić do działania
łataniem.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Gall%27s_law - John Gall, 1975.
*Rodzaj:* obserwacja.
*Przeinaczenie:* podawane jako twierdzenie. Nazwę nadali inni, a treść jest wzorcem, nie dowodem.
*Do czego:* wypuść najmniejszą rzecz, która działa od początku do końca, a potem ją rozszerzaj. Zobacz
„chodzący szkielet” w `discovery.md`.

## YAGNI i reguła trzech

Nie buduj pod potrzebę, która jeszcze nie istnieje. Wprowadzaj abstrakcję przy trzecim powtórzeniu,
nie przy drugim.
*Tylko atrybucja:* YAGNI z Extreme Programming; reguła trzech przypisywana Donowi Robertsowi w
*Refactoring* Fowlera, 1999.
*Rodzaj:* heurystyka.
*Przeinaczenie:* używane do pominięcia projektowania, które teraz jest tanie, a później drogie.
Model danych i opublikowany interfejs to dokładnie te miejsca, gdzie wczesne zgadywanie się
opłaca, bo oba są drzwiami jednokierunkowymi.
*Do czego:* gdy kusi prymityw, którego nic jeszcze nie wywołuje, skopiuj kod jeszcze raz.

## Dług techniczny, tak jak był pomyślany

Świadome wypuszczenie kodu odzwierciedlającego niepełne zrozumienie, żeby uczyć się szybciej - pod
warunkiem, że zostanie zrefaktoryzowany, gdy zrozumienie przyjdzie. Odsetkami jest koszt
obchodzenia rozbieżności między kodem a tym, co już wiadomo.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Technical_debt - Ward Cunningham, 1992.
*Rodzaj:* praktyka i metafora.
*Przeinaczenie:* stosowane do dowolnego bałaganu albo do kodu napisanego z niewiedzy. Żadne z tego
nie jest pożyczką. Cunningham mówił wprost, że dług warto brać tylko wtedy, gdy się go spłaca.
*Do czego:* przed skrótem powiedz, co będzie znaczyło, że został spłacony, i kiedy. Jeśli tego
zdania nie da się napisać, to nie dług, tylko gorszy kod.

## Prawo Hyruma

Przy dostatecznej liczbie użytkowników każde obserwowalne zachowanie systemu stanie się czyjąś
zależnością, niezależnie od tego, co było obiecane.
*Źródło otwarte:* https://www.hyrumslaw.com/
*Rodzaj:* obserwacja.
*Przeinaczenie:* używane jako powód, by nigdy nic nie zmieniać. Dotyczy interfejsów z wieloma
niezależnymi użytkownikami, a większość kodu wewnętrznego taka nie jest.
*Do czego:* jak ostrożnie traktować format wyjścia, publiczny interfejs i wszystko, co parsuje inny
program.

## Prawa Lehmana o ewolucji oprogramowania

W praktyce liczą się dwa. **Ciągła zmiana:** system zanurzony w rzeczywistym użyciu musi być
dostosowywany, inaczej staje się stopniowo coraz mniej satysfakcjonujący. **Rosnąca złożoność:**
złożoność rośnie w trakcie ewolucji, chyba że świadomie przeznacza się pracę na jej zmniejszanie.
*Źródło otwarte:* https://en.wikipedia.org/wiki/Lehman%27s_laws_of_software_evolution - od 1974.
*Rodzaj:* obserwacja, z badań systemów przemysłowych.
*Przeinaczenie:* stosowane do całego oprogramowania. Prawa dotyczą systemów zanurzonych w
rzeczywistej działalności, która się pod nimi zmienia.
*Do czego:* planuj pracę strukturalną jako koszt stały. Żywy system, którego nikt nie upraszcza,
pogarsza się w przewidywalnym tempie - a `agents.md` ma zmierzoną wersję tego dla pracy z agentem.

## Efekt drugiego systemu

Drugi system projektanta bywa przeinżynierowany, upchany wszystkim, czego nie zmieszczono w
pierwszym.
*Tylko atrybucja:* Fred Brooks, *The Mythical Man-Month*, 1975.
*Rodzaj:* obserwacja.
*Przeinaczenie:* czytane jako prawo, że każde przepisanie kończy się porażką.
*Do czego:* bądź najbardziej nieufny wobec tego przepisania, które wydaje się najbardziej
ekscytujące.

## Pre-mortem

Przed startem założ, że się nie udało, i zapisz dlaczego. Ludzie wymyślają znacznie więcej
konkretnych ryzyk, gdy porażka jest podana jako fakt, a nie jako możliwość.
*Tylko atrybucja:* Gary Klein, *Harvard Business Review*, 2007.
*Rodzaj:* praktyka.
*Przeinaczenie:* prowadzone jak rejestr ryzyk. Wartość siedzi w gramatyce - „nie udało się, bo”, a
nie „może się nie udać, jeśli”.
*Do czego:* dziesięć minut przed drzwiami jednokierunkowymi.

## Krzywa kosztu zmiany i spór o nią

Klasyczna teza mówi, że im później defekt zostanie znaleziony, tym gwałtowniej rośnie koszt jego
naprawy, co uzasadnia ciężkie projektowanie z góry. Kontrteza mówi, że współczesna praktyka tę
krzywą spłaszcza, co uzasadnia decydowanie późno.
*Tylko atrybucja:* Barry Boehm, 1981; zakwestionowane przez Kenta Becka, 1999.
*Rodzaj:* badanie, sporne. Obie strony są cytowane znacznie pewniej, niż na to pozwalają dowody.
*Do czego:* świadomość samego sporu jest tu częścią użyteczną. Decyduj z góry tam, gdzie drzwi są
jednokierunkowe, a późno tam, gdzie nie są - zamiast zapisywać się do któregoś obozu.

## Głębokie moduły

Wybieraj mały interfejs zamiast dużego i schowaj złożoność za nim. Opakowanie, które odsłania tyle,
ile ukrywa, dodało warstwę i nie usunęło nic.
*Tylko atrybucja:* John Ousterhout, *A Philosophy of Software Design*, 2018.
*Rodzaj:* heurystyka.
*Do czego:* test tego, czy abstrakcja zasłużyła na swoje miejsce.
