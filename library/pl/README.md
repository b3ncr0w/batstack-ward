# Biblioteka

Materiał do czytania dla człowieka. Nic tutaj nie jest wczytywane przez agenta i nic tutaj nie jest
regułą - reguły są w `skill/`. To tło, z którego wyrosły, oraz ta ich część, którą warto znać nawet
tam, gdzie niczego nie zmieniła.

| Plik | Co zawiera |
| --- | --- |
| `flow.md` | jak praca przechodzi przez system i dlaczego kontroluje się to, co otwarte |
| `decisions.md` | odwracalność, migracje i te idee o zmianie, które nadal się opłacają |
| `discovery.md` | wybór tego, co budować, i uczciwy stan metod, które do tego służą |
| `measurement.md` | mierzenie produktu i praktyki oraz to, jak pomiar psuje to, co mierzy |
| `agents.md` | co faktycznie wiadomo o wytwarzaniu oprogramowania z agentem AI |

Wersja angielska każdego pliku leży w `library/en/`.

## Jak zbudowana jest pozycja

Każda pozycja idzie od strony prostej do dokładnej. Najpierw to, co mówi zwykłymi słowami, potem do
czego służy, potem sposób, w jaki zwykle się ją przeinacza - a dopiero po tym reguła w brzmieniu
źródła, jej rodzaj i to, skąd pochodzi.

Dokładne sformułowanie stoi na końcu celowo. To w nim siedzą założenia, wzór i ścisły zakres - i
właśnie dlatego czyta się je trudno, a właśnie dlatego to do niego się wraca, gdy sama idea jest
już zrozumiana.

## Jak oznaczone jest źródło

Dwa znaczniki, bo różnica między nimi ma znaczenie, a jej ukrycie byłoby dokładnie tym błędem,
przeciwko któremu zbudowana jest ta baza.

- **źródło otwarte** - źródło pierwotne albo jego autorytatywny opis został przeczytany przy
  pisaniu, a twierdzenie zostało z nim zestawione.
- **tylko atrybucja** - idea i jej autor są ustalone, ale konkretny lokalizator nie został otwarty.
  Brzmienie należy traktować jako parafrazę i otworzyć źródło, zanim się je zacytuje.

Oraz rodzaj, który mówi, do czego danej idei wolno użyć:

| Rodzaj | Czym jest |
| --- | --- |
| twierdzenie | prawdziwe przez wyprowadzenie, w granicach podanych założeń |
| badanie | opiera się na pomiarze; jego siła jest podana przy nim |
| praktyka | działająca konwencja, bez roszczenia do dowodu |
| heurystyka | reguła praktyczna: użyteczna, nie prawdziwa |
| obserwacja | wzorzec nazwany, nie zmierzony |

Najczęstszy błąd w całej tej dziedzinie to cytowanie heurystyki jako twierdzenia. Dlatego każda
pozycja niesie także to, jak zwykle się ją przeinacza, a nie tylko to, co mówi.
