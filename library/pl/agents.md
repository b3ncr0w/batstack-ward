# Wytwarzanie oprogramowania z agentem AI: co faktycznie wiadomo

Czytaj stopnie. W tej dziedzinie dominują materiały producentów i preprinty, a różnica między tym, co
się twierdzi, a tym, co zmierzono, jest dość duża, żeby podejmować decyzje z niewłaściwej strony.

Każda pozycja tutaj jest też wpisem w `skill/evidence.md`, gdzie leżą lokalizatory. Ten plik jest
kształtem całego obrazu; tamten jest listą cytowań.

## Jeden fakt strukturalny

**Generowanie staniało, weryfikacja nie.** Wszystko, co zmierzono, jest z tym zgodne: produkcja
rośnie znacznie bardziej niż to, co dojeżdża, złożoność i ostrzeżenia analizy statycznej rosną,
przegląd jest pomijany, a nie zwalniany. Nic nie mierzy kosztu weryfikacji bezpośrednio, więc to
wnioskowanie - ale takie, które wspiera każdy pomiar i któremu żaden nie przeczy.

Co z tego wynika dla jednej osoby: **zdolność przeglądu jest ograniczeniem i jest jedynym wejściem,
którego nie da się zwiększyć.** Agent podnosi przepustowość. Nie podnosi tego, ile da się
przeczytać, ocenić i utrzymać w głowie. Każda decyzja projektowa w `skill/` wynika z tej jednej
asymetrii.

## Ustalone dość, by na tym decydować

- **Agent idzie za nieaktualnym plikiem instrukcji zamiast za żywym kodem.** Około dziewięć
  przebiegów na dziesięć w kontrolowanym porównaniu; jeden agent zauważył konflikt i i tak poszedł
  za plikiem. **Jedno zdanie mówiące, że kod ma pierwszeństwo, odwróciło to.** `preprint`, projekty
  syntetyczne - ale mechanizm jest pokazany, a poprawka darmowa.
- **Nieuwaga recenzenta jest główną przyczyną odrzucenia pracy napisanej przez agenta** - nie jej
  błędność. Dwa niezależne zespoły: jeden znalazł porzucenie jako największą kategorię odrzuceń,
  drugi, że około 80% takich zmian od osób bez wcześniejszego udziału w kodzie zostało scalone
  zupełnie bez przeglądu.
- **Złożoność i ostrzeżenia analizy statycznej rosną po przyjęciu narzędzia AI, a zysk prędkości
  gaśnie po około dwóch miesiącach.** Recenzowane, 806 repozytoriów wobec dopasowanych kontroli.
  Podwojenie złożoności wiązało się z dużym spadkiem tego, ile dopisywano później.
- **Produkcja rośnie znacznie bardziej niż to, co dojeżdża.** Ponad pół miliona deweloperów:
  commity wyraźnie w górę, wydania znacznie mniej.
- **Samoocena jest pobłażliwa.** Osobny oceniający jest lepszy i nadal pobłażliwy; wymaga
  kalibracji na przypadkach już ocenionych przez człowieka. `guidance`, jeden producent, przykłady
  robocze.
- **Agent bez checku do uruchomienia zatrzymuje się, gdy praca wygląda na skończoną.** To samo
  źródło, ten sam stopień - i to jest powód, dla którego definicja ukończenia przestaje być procesem
  i staje się mechanizmem.
- **Kod agenta jest poprawny funkcjonalnie znacznie częściej, niż jest bezpieczny.** Na recenzowanym
  benchmarku zbudowanym z prawdziwych podatnych commitów najlepszy agent był poprawny w około 57%
  przypadków i bezpieczny w około 12%. Podpowiedzi o podatności tej luki nie zamknęły.
- **Silne oparcie się na agencie przy uczeniu się czegoś nieznanego obniża rozumienie wyniku.**
  Badanie randomizowane, 52 głównie młodszych inżynierów, bez istotnej różnicy w czasie wykonania.
- **Odpowiedzialność człowieka to jedyny punkt, co do którego zgadza się każda opublikowana
  polityka.** Pięć dużych projektów: człowiek jest autorem i poświadczającym. Co do ujawniania nie
  zgadzają się wcale, a dwa zakazują kodu generowanego w całości.
- **Wytwór w całości maszynowy nie podlega prawu autorskiemu w Stanach Zjednoczonych.** Sąd Najwyższy
  odmówił rozpoznania tej kwestii w 2026. Nic nie rozstrzygnięto o tym, ile kierowania przez
  człowieka wystarcza, i nie znaleziono nic o prawie polskim ani europejskim.

## Naprawdę sporne

- **Czy cokolwiek z tego jest szybsze.** Badanie randomizowane z 2025 wykazało, że doświadczeni
  deweloperzy byli około 19% *wolniejsi*, wierząc, że byli 20% szybsi. Przebudowane badanie tej samej
  grupy z 2026 wskazuje na przyspieszenie i jest nieużywalne - zdaniem samych autorów - bo
  uczestnicy wycofywali zadania, których nie chcieli robić bez wsparcia. Samoopisywane zyski
  pozostają duże. Czystej liczby nie ma.
- **Czy pliki instrukcji pomagają.** Jedna ewaluacja: brak istotnego zysku w skuteczności i około
  jedna piąta więcej kosztu. Druga, mniejsza: wyraźnie krótszy czas działania i mniej tokenów
  wyjściowych. Mierzą różne rzeczy i żadna tego nie zamyka. Obie zgadzają się, że instrukcje są
  wykonywane.
- **Czy jakość spada.** Ustalenia o złożoności mówią, że tak. Jedyne badanie randomizowane o
  późniejszej utrzymywalności nie znalazło różnicy - i jest wcześniejsze niż agenci. Telemetria
  producentów raportuje ostre spadki bez grupy kontrolnej.
- **Czy wielu agentów się opłaca.** Producent raportuje około piętnastokrotność tokenów rozmowy i
  mówi, że kodowanie pasuje słabo, bo ma niewiele naprawdę równoległych części. Niezależne badanie
  znalazło duży zysk dla zadań rozkładalnych i dużą stratę dla szeregowych - na żadnym benchmarku
  kodowania.

## Zupełnie nieznane

Zapisane, bo to miejsca, gdzie opinie są najmocniejsze, a dowodów nie ma.

- czy checki, hooki albo wymagana suita poprawiają wynik agenta w prawdziwym repozytorium. **Cały
  argument tej bazy za bramami stoi na pierwszych zasadach plus jednej korelacji** - i to jest
  powiedziane, a nie ukryte
- czy przegląd przez agenta obniża liczbę defektów, które uciekły, po odjęciu własnego szumu
- odsetek defektów w kodzie agenta wobec kodu człowieka, z grupą kontrolną
- jak skaluje się zdolność przeglądu dla jednego recenzenta i jaki limit otwartej pracy jest
  bezpieczny
- czy solo deweloperowi pomaga to więcej czy mniej niż zespołowi. Żadne badanie go nie izoluje
- ile kosztuje przekazanie bazy kodu zbudowanej z agentem pierwszej zatrudnionej osobie. Żadnego
  badania ani relacji z pierwszej ręki

## Co z tego wziąć do praktyki

**1. Kod przebija każdy dokument - i trzeba to napisać.** Najtańsza interwencja w całej dziedzinie i
jedyna z pokazanym mechanizmem.

**2. Buduj to, co odmawia, a nie to, co przypomina.** Przypomnienie konkuruje o uwagę w każdej
sesji. Check działa bez nadzoru. Dowody na to, że przypomnienia działają, są sporne; dowody na to, że
nieprzejrzana praca jest scalana, nie są.

**3. Traktuj poprawność i bezpieczeństwo jako osobne wyniki.** Agent raportujący działającą funkcję
nie powiedział nic o drugim, a zmierzona luka jest duża.

**4. Nie wierz poczuciu szybkości, w żadną stronę.** Jedyny pomiar randomizowany wykazał, że to
poczucie myli się o około 40 punktów procentowych. Nie używaj szybkości jako argumentu za niczym ani
przeciw niczemu.

**5. Trzymaj otwarte małe.** Porzucenie jest głównym trybem porażki, a porzucenie dzieje się wtedy,
gdy otwarte jest więcej, niż da się przeczytać.

**6. Licz się z usuwaniem reguł.** Jeden producent raportuje wyrzucanie części swojego rusztowania w
miarę poprawy modeli. To jeden przypadek, niepowtórzony - ale reguła napisana na słabość, która już
nie istnieje, jest kosztem bez zwrotu, a pytaniem na przeglądzie jest „czy to jest jeszcze
potrzebne", nigdy „czy to jest jeszcze prawdziwe".
