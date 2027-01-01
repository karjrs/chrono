# Chrono: specyfikacja pierwszej wersji

Aplikacja do ręcznego wpisywania, na co poszedł czas w ciągu dnia. Działa jak licznik kalorii, tylko dla godzin. To narzędzie, a nie strażnik: bez stopera, bez punktów, bez poganiania.

## Gdzie szukać wzoru

| Plik | Do czego |
| --- | --- |
| `Main.dc.html` | Cała aplikacja: układ ekranów i logika (przesuwanie dni, zakresy, wschód i zachód, walidacja) |
| `chrono-tokens.css` | Kolory, fonty, zaokrąglenia, jasny i ciemny motyw. Skopiuj bez zmian |
| `BottomSheet`, `UchwytArkusza` (strona „Bottom sheet") | Jedyny arkusz od dołu: ruch, gesty, wysokość, zamykanie. Zasady w części „Bottom sheet" |
| `PoraDnia` | Kropka godziny na łuku doby; animacje `chrono-blask`, `chrono-polysk` i kolory w `chrono-tokens.css` |
| Strona „Duży zegar" (pliki `Zeg…`), komponent `DuzyZegar` | Geometria łuków (`pt`, `arc`, `BIG`, `SKY`), gesty i stany. Zasady w części „Duży zegar" |
| `MalyZegar` | Mały zegar kategorii, stała `SMALL` |
| Strona „Kalendarz" (pliki `Kal…`), komponenty `Kalendarz`, `StopkaKalendarza`, `KomorkaDnia` | Wzór wyboru daty: poziomy, stany, przepływ. Zasady w części „Kalendarz: wybór daty" |
| Strona „Wybór godzin" (pliki `Godz…`), komponent `WyborGodzin` | Czas trwania albo godziny początku i końca, na tarczy zegara i na kółkach. Zasady w części „Wybór godzin: od–do" |
| Strona „Historia" (pliki `Hist…`), komponenty `DzienHistorii`, `KartaHistorii` | Lista wszystkich wpisów, szukanie, wybór kategorii i karta z sumą. Zasady w części „Historia" |
| Strona „Plan" (pliki `Plan…`), komponenty `WierszPlanu`, `UstawieniaPlanu`, `PasekDni` | Lista kategorii z tygodniem i arkusz ustawiania. Zasady w części „Plan: lista i ustawianie" |
| Strona „Mapa roku" (pliki `Mapa…`), komponenty `MapaMiesiecy`, `TarczaRoku` | Dni całego roku w podglądzie kategorii. Zasady w części „Mapa roku". Starszy `MapaRoku` z `DS10` to inny, niewdrażany wzór |
| Pozostałe komponenty (strona „Komponenty") | Jeden plik `.dc.html` to jeden komponent Reacta o tej samej nazwie i podobnych propsach |
| `DS01`–`DS08`, `DS12`, `DS13` | Design system pierwszej wersji: opisy, stany, ikony, podgląd kategorii i ruch |
| `DS09`–`DS11` | Komponenty przyszłych ekranów: raporty, siatka miesiąca, zaznaczanie kilku wpisów, cele, plan płatny, znajomi. Nie buduj ich w etapie 1, oprócz `PoleSzukania`, `PastylkaFiltra` i `BrakWynikow` z `DS10`, `KomorkaDnia` i `WykresSlupkowy` z `DS09`, `WyborDni`, `PrzelacznikSegmentowy` i `PasekPostepu` z `DS11` oraz `WyborIkony` i `WyborKoloru` z `DS10` |
| Własna strona komponentu („Duży zegar", „Kalendarz", „Wybór godzin", „Bottom sheet", „Historia", „Plan", „Mapa roku") | Ma ją każdy komponent, który wymaga większej uwagi: ekrany, budowa, stany i zasady w jednym miejscu. Najpierw przeczytaj ją, potem buduj. Nowy złożony komponent też dostaje własną stronę i własną część w tym pliku |
| Strona „Demo" (`PoraDniaPodglad`) | Ruchome pokazy do oglądania. Nie są częścią aplikacji |
| Strona „Dokumentacja" (pliki `Dok…`) | Założenia, zasady i decyzje opisane dla ludzi. Nie jest częścią aplikacji. Przy różnicy obowiązuje ten plik |
| Strona „Specyfikacja dla agenta" (pliki `Spec…`) | Ten plik w wersji do czytania na ekranie. Czytaj plik, nie tablice |
| Pozostałe tablice | Ten sam `Main` w konkretnym stanie, do porównania wyglądu |
| `icon.svg` | Ikona aplikacji |

Ten projekt jest tylko do czytania. Kod aplikacji powstaje w osobnym repozytorium, a plików projektu nie zmieniaj. Gdy wzór i ten plik się różnią, obowiązuje ten plik, a o różnicy powiedz właścicielowi.

Pliki `.dc.html` to wzór, a nie kod do importu. `{{nazwa}}` pochodzi z `renderVals()`, `<sc-if>` to warunek, `<sc-for>` to pętla, `<dc-import name="X">` to komponent X, `on-press` to prop `onPress`. Nie przenoś `support.js`, danych przykładowych (`TODAY`, `sample`), stanów pokazowych (`SHOWN`, `stan`) ani propsów, które tylko ustawiają tablicę: `pora`, `drag`, `przewin`, `szer`, `widok`, `siatka`, a w `WyborGodzin` `hold`.

## Marka

Nazwa: Chrono. Znak: `ZnakChrono`, ikona aplikacji: `icon.svg`. PNG 192, 512, maskable i 180 px wygeneruj z `icon.svg`. Nagłówki, liczby i nazwa: Outfit, reszta: Manrope.

## Technologia

Ustalona: Vite, React, TypeScript, PWA (`vite-plugin-pwa`), Dexie (IndexedDB), `lucide-react` tam, gdzie ikona wygląda tak samo, Vitest. Fonty Outfit i Manrope z paczek `@fontsource`, żeby działały bez internetu. Style: CSS Modules i zmienne z `chrono-tokens.css`.

## Etap 1: wersja do testów na telefonie

Wszystko lokalnie, bez serwera i bez konta. Wzorem są tablice ze strony „Aplikacja", poza grupami „Na później", oraz `Main` z propsem `wersja="{{ 1 }}"`.

0. **Pierwsze uruchomienie** (`Start`, `StartKategorie`, `StartSen`): dwa kroki, pokazują się raz. Krok 1: wybór kategorii i godzin, można dodać własną. Wyłączona kategoria jest ukryta, a nie usunięta. Krok 2: godziny snu (`WyborGodzin`), z których powstaje rutyna „Sen nocny" i plan Snu. Przełącznik „Dodawaj sen automatycznie" jest włączony na start. Gdy Sen jest wyłączony, kroku 2 nie ma. „Pomiń" w kroku 1 zostawia wartości domyślne i kończy, „Pomiń ten krok" w kroku 2 zachowuje wybór z kroku 1. Potem pusty dzień (`PierwszyDzien`) z podpowiedzią „Dotknij plusa i dodaj pierwszy wpis". Znika po pierwszym wpisie, osobnego samouczka nie ma.

1. **Przegląd:** duży zegar z łukiem doby, kategorie w kolejności priorytetów. Kategorie mają trzy widoki, z tytułem i kropkami jak w podglądzie (`NaglowekWidoku`): **Kategorie** to małe zegary (`KartaKategorii`), **Postęp** to paski do planu (`WierszPostepu`, `PrzegladPostep`), a **Ostatnie 7 dni** to wykresy z sumą i podpisami dni (`KartaWykresu`, `PrzegladWykresy`). W tych dwóch widokach każda kategoria ma osobny kafelek na całą szerokość, jeden pod drugim, co 10 px. W dłuższym okresie trzeci widok pokazuje dni, tygodnie albo miesiące. Zmienia je swipe po kategoriach albo dotknięcie kropek. Ostatnio wybrany widok zapamiętaj na urządzeniu. Z każdego widoku dotknięcie kategorii otwiera podgląd, a zegar wyrasta z jej ikony albo małego zegara.
   **Podgląd kategorii** (`KategoriaDzien`, `KategoriaWykres`, `KategoriaLiczby`, `KategoriaTydzien`, `KategoriaRok`): dotknięty mały zegar rośnie do dużego, a duży zmniejsza się, wlatuje w strzałkę cofania po lewej stronie headera i zostaje wokół niej jako pierścień. Strzałka wraca do wszystkich kategorii. Pod spodem: nazwa, opis, ile zostało do planu i priorytet (`NazwaKategorii`), dane w trzech widokach (w roku w pięciu) i plan. **Widoki danych** (`NaglowekWidoku`): lista (wpisy dnia albo najczęstsze czynności), wykres i podsumowanie (średnia, tydzień oglądanego dnia). W roku za listą są jeszcze mapa miesięcy i tarcza roku, patrz „Mapa roku". Zmienia je swipe po danych albo dotknięcie kropek obok tytułu. Podgląd otwiera się zawsze na liście, a wybrany widok zostaje przy zmianie dnia i kategorii. Edycję kategorii otwiera wiersz „Edytuj kategorię" na dole, pod planem, a także dotknięcie środka zegara albo nazwy. Przy samej nazwie nie ma ikony, jest w rzędzie kropek pod nią. Działa dla dnia, tygodnia, miesiąca i roku. Swipe na dacie i zegarze zmienia dzień, tydzień, miesiąc albo rok, tak jak w Przeglądzie, a kategoria zostaje. Swipe na nazwie i opisie przechodzi do następnej kategorii w kolejności z Planu (`order`), w pętli, z pominięciem ukrytych, a okres zostaje. Escape wraca.
2. **Zmiana dnia:** swipe i strzałki przy dacie. Nie da się wejść w przyszłość.
3. **Zakres z ikony na dużym zegarze:** dzień, tydzień, miesiąc, rok. **Kalendarz z daty nad zegarem** (`Kalendarz`): konkretny dzień, tydzień, miesiąc albo rok. „Przegląd" w menu wraca do dzisiejszego dnia.
4. **Okno dodawania** (`DodawanieStale`, `Dodawanie`): na górze przełącznik „Rutyny" i „Inny wpis". Rutyny to krótka lista, a w podglądzie kategorii tylko jej rutyny (`RutynyKategorii`), „Inny wpis" to formularz: nazwa, podpowiedzi, kategoria, dzień, długość albo godziny od–do (zależnie od typu kategorii), notatka. Dodawanie i edycja, także przeniesienie wpisu na inny dzień.
5. **Historia** (`Wpisy`, strona „Historia"): wszystkie wpisy od najnowszego, podzielone na dni, z szukaniem i wyborem jednej albo kilku kategorii. Przy włączonym filtrze u góry stoi karta z sumą. Starsze dni dochodzą przy przewijaniu. Zasady w części „Historia".
6. **Plan** (`Plan`, `PlanDni`, `PlanUkryte`): na górze data i duży zegar jak w Przeglądzie, tu z zaplanowanymi godzinami, niżej kategorie w kolejności priorytetów: godziny i stały tydzień. Dotknięcie kategorii otwiera arkusz z ustawieniami. Zasady w części „Plan: lista i ustawianie". Ukryte kategorie są na dole, pod nimi przycisk „Dodaj kategorię".
   **Własne kategorie** (`NowaKategoria`, `UsuwanieKategorii`, `PlanWlasne`, `WlasneKategorie`, `KategoriaWlasna`, `FormularzWlasne`): dodawanie, edycja i usuwanie, szczegóły w Regułach.
7. **Rutyny** (`StaleWpisy`, `StalePuste`, `StalyNowy`, `StalyEdycja`): czwarta zakładka. Lista rutyn, kolejność, dodawanie do dzisiaj i automatyczne dodawanie w wybrane dni.
8. **Ustawienia (koło zębate po prawej stronie headera):** Wygląd i kalendarz (motyw, pierwszy dzień tygodnia, kolory kategorii w kalendarzu, miejsce), Twoje dane (CSV, kopia zapasowa, wczytanie kopii, usunięcie wpisów), Pomoc, Zainstaluj na telefonie.
9. **Stany:** pusty dzień, ładowanie, błąd formularza, dzień ponad 24 h (`Ponad24`), toasty, nieudany zapis (`BladZapisu`), zły plik kopii (`ZlaKopia`), brak zgody na lokalizację (`BezLokalizacji`), nowa wersja (`Aktualizacja`).
10. **PWA:** instalacja na telefonie i pełne działanie offline.

Kategorie są danymi użytkownika w bazie, a nie stałymi w kodzie. Sześć na start wstawia pierwsze uruchomienie.

W etapie 1 ukryj: Znajomych, Powitanie, kartę logowania, Profil, wylogowanie, Powiadomienia, Prywatność, adres kontaktowy oraz odpowiedź o synchronizacji w Pomocy. Nie pokazuj przycisków, które nic nie robią. Nowy użytkownik zaczyna z pustym dniem, bez przykładowych wpisów i bez rutyn.

## Etap 2: konto

Nadal PWA. Potrzebne: projekt Supabase (propozycja), domena z HTTPS i konta deweloperskie, które zakłada właściciel aplikacji.

**Ekrany:** `Powitanie`, `Rejestracja`, `Skrzynka`, `LinkWygasl`, `Logowanie`, `ZleHaslo`, `NoweHaslo`, `UstawHaslo`, `Profil`. W prototypie niczego nie wysyłają, a przycisk „Mam link, idę dalej" udaje kliknięcie linku z e-maila. W aplikacji go nie ma: przenosi sam link.

**Zasady**

- Konto jest opcjonalne. „Zacznij bez konta" zostaje na zawsze.
- Przy pierwszym logowaniu lokalne wpisy trafiają na konto, nic nie ginie. Wylogowanie zostawia dane na telefonie.
- Hasła obsługuje dostawca, aplikacja nigdy ich nie zapisuje.
- W przeglądarce tylko klucz publiczny (`sb_publishable_…`). Klucz tajny i sekrety dostawców nigdy nie trafiają do kodu ani do gita.
- Row Level Security na każdej tabeli: użytkownik czyta i zmienia tylko swoje wiersze. Sprawdź to testem z dwoma kontami.
- Komunikat po resecie hasła jest taki sam, gdy konto nie istnieje.
- Rejestracja na zajęty e-mail pokazuje ten sam ekran „Sprawdź skrzynkę", a informacja, że konto już istnieje, idzie w wiadomości. Ekran nie zdradza, kto ma konto.
- Błąd logowania (`ZleHaslo`) nie mówi, czy zły jest e-mail, czy hasło.
- Ten sam potwierdzony e-mail z różnych sposobów logowania to jedno konto.
- Zmiana hasła w Profilu wymaga obecnego hasła. Konto założone przez Google, Apple albo Facebooka nie ma tego pola i ustawia hasło linkiem z e-maila.
- Zdjęcie bierzemy z Google i Facebooka. Apple go nie przekazuje, wtedy jest inicjał.
- Synchronizacja: wygrywa zapis z późniejszym `updatedAt`, a usunięte rekordy przesyłają `deletedAt`.
- Nie da się odłączyć ostatniego sposobu logowania.
- Zmiana e-maila wymaga potwierdzenia linkiem.
- Usunięcie konta kasuje dane na serwerze. Wymaga funkcji po stronie serwera.

**Dostawcy, w tej kolejności**

1. E-mail i hasło.
2. Google.
3. Facebook: przed udostępnieniem wymaga polityki prywatności oraz adresu z instrukcją usunięcia danych albo callbacku.
4. Apple: wymaga konta Apple Developer. W logowaniu przez WWW sekret trzeba odnawiać co 6 miesięcy, inaczej logowanie przestanie działać. Ustaw przypomnienie.

Przyciski w projekcie są tekstowe. W aplikacji użyj oficjalnych przycisków według wytycznych każdego dostawcy.

**Przed udostępnieniem innym:** polityka prywatności i regulamin. Teksty na ekranie Prywatność to szkic do sprawdzenia, `[ADRES E-MAIL]` do uzupełnienia.

## Etap 3: później

- Powiadomienia (ekran `Powiadomienia`): domyślnie wyłączone, wymagają serwera web push. Na iPhonie działają od iOS 16.4 i tylko po dodaniu aplikacji do ekranu początkowego. O zgodę pytaj dopiero po włączeniu przełącznika.
- Znajomi (`ZnajomiLista`, `Znajomy`, `ZnajomiPokazuje`, `ZnajomiZapros`): wymagają konta. Zaproszenie linkiem dla jednej osoby na 7 dni. Domyślnie nic nie jest widoczne. Znajomy widzi tylko sumę tygodnia i plan udostępnionych kategorii, nigdy nazw wpisów ani notatek. Pilnuje tego serwer, nie sam ekran. Usunięcie znajomego od razu odbiera dostęp obu stronom. Porównanie idzie po polu `kind`, nie po nazwie kategorii. Do zaprojektowania: wyszukiwanie, opis i statystyki w profilu, skrót do „Co pokazuję" w ustawieniach konta oraz ranking. Ranking tylko między osobami, które go włączą.
- Integracje z Garminem i Stravą: ekranów jeszcze nie ma. Wymagają konta i serwera, bo klucze nie mogą leżeć w aplikacji. Przed startem sprawdź aktualne warunki dostępu obu serwisów. Pobrany wpis trzyma źródło i identyfikator, żeby nie dodał się dwa razy.
- Aplikacja w sklepach, jeśli PWA się sprawdzi.

## Dane

```ts
type CategoryId = string;   // na start: 'sen' | 'praca' | 'rozwoj' | 'sport' | 'regen' | 'obow', własne: crypto.randomUUID()

type ColorId = 'sliwka' | 'bursztyn' | 'lawenda' | 'koral' | 'szalwia' | 'piasek' | 'roz' | 'blekit' | 'oliwka' | 'grafit';

// na start: sen, praca, nauka, ruch, odpoczynek, dom. Własna kategoria dostaje 'inne'
type Kind = 'sen' | 'praca' | 'nauka' | 'ruch' | 'odpoczynek' | 'dom' | 'inne';

type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;   // 1 to poniedziałek

interface Category {
  id: CategoryId;
  name: string;               // 1–14 znaków, bez powtórzeń, wielkość liter bez znaczenia
  icon: string;               // nazwa z komponentu Ikona, każda najwyżej raz
  color: ColorId;             // każdy najwyżej raz
  about?: string;             // opis, tylko kategorie na start
  ideas?: string[];           // podpowiedzi nazw, tylko kategorie na start
  kind: Kind;                 // rodzaj do porównań ze znajomymi, w etapie 1 bez pola w formularzu
  createdAt: number;          // kolejność łuków na głównym zegarze
  updatedAt: number;
  deletedAt?: number;
}

interface Entry {
  id: string;          // crypto.randomUUID()
  date: string;        // lokalny dzień, 'RRRR-MM-DD'
  category: CategoryId;
  name: string;
  minutes: number;     // 1–1440, dla od–do cała długość
  from?: number;       // tylko od–do: minuta początku, przy from > to dnia poprzedniego
  to?: number;         // tylko od–do: minuta końca w dniu date
  note: string;
  savedId?: string;    // rutyna, z której powstał automatycznie
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;  // usunięty: ukryty wszędzie, zostaje w bazie
}

interface Plan {       // szablon tygodnia, nowy rekord przy zmianie
  id: string;
  category: CategoryId;
  from: string;        // obowiązuje od tego dnia, 'RRRR-MM-DD'
  minutes: number;     // 15–1440, krok 15
  days: Weekday[];     // co najmniej jeden dzień
  updatedAt: number;
}

interface Settings {
  order: CategoryId[];                       // priorytety
  entryType: Record<CategoryId, 'czas' | 'od-do'>;
  theme: 'system' | 'light' | 'dark' | 'dynamic';   // dynamic: ciemny od zachodu do wschodu
  historyPercent: boolean;                   // karta w Historii: wartość albo procent
  weekStart: 0 | 1;
  gridView: 0 | 1 | 2;                       // widok kategorii w Przeglądzie: zegary, postęp, wykresy
  calendarRings: 'categories' | 'single';    // kółka w kalendarzu, domyślnie 'categories'
  draft?: Partial<Entry> & { noteOpen: boolean };   // niedokończony nowy wpis, najwyżej jeden
  startDone: boolean;                        // ekran startowy już był
  savedAsked: string[];                      // o te nazwy już zapytaliśmy: kategoria/nazwa
  place: { mode: 'city'; city: string }      // domyślnie Warszawa
       | { mode: 'device'; lat: number; lon: number };
  hidden: CategoryId[];                      // zawsze zostaje co najmniej jedna widoczna
}

interface SavedEntry {   // rutyna
  id: string;
  order: number;
  category: CategoryId;
  name: string;
  minutes: number;
  from?: number;
  to?: number;
  auto?: { days: Weekday[]; since: string; doneTo: string };   // od kiedy i do którego dnia uzupełnione
  updatedAt: number;
  deletedAt?: number;
}
```

Indeks wpisów po `date` i po `[savedId+date]`, planu po `[category+from]`. Data to zawsze lokalny dzień, nigdy `toISOString()`, bo wieczorem w Polsce dałoby to zły dzień.

| Kategoria | Plan | Dni |
| --- | --- | --- |
| Sen | 8 h | codziennie |
| Praca | 8 h | pn–pt |
| Rozwój | 1 h 30 min | pn–pt |
| Sport | 1 h | wt, cz, so, nd |
| Regeneracja | 1 h 30 min | codziennie |
| Obowiązki | 1 h 30 min | codziennie |

Ustawienia domyślne: motyw systemowy, tydzień od poniedziałku, kolory kategorii w kalendarzu włączone, małe zegary w Przeglądzie, wartość na karcie w Historii.

Tylko w pamięci, bez zapisu: wybrany widok w podglądzie kategorii, historia zakładek razem z filtrem Historii i przełącznik w oknie dodawania.

## Reguły

- **Kategoria i wpis** to dwa poziomy i nigdy nie wyglądają tak samo:
  - **Kategoria** (np. Sport) odpowiada na pytanie „na co idzie czas". Ma kolor, ikonę, plan i priorytet. Tworzy się ją w Planie albo przy zmianie kategorii rutyny, a edytuje także z podglądu. Wszędzie ma pełne, kolorowe kółko z ikoną.
  - **Wpis** (np. Bieganie, 45 min) to zapisany czas. Zawsze należy do jednej kategorii. Tworzy się go plusem, a ogląda w Historii. Nie ma własnego koloru.
  - **Rutyna** to szablon wpisu. Mieszka w zakładce Rutyny i też należy do kategorii.
- **Formularz** ma podpisane pola w tej kolejności: „Nazwa wpisu" z podpowiedziami, „Kategoria", dzień, czas i „Notatka". Tak samo przy edycji, a w rutynie bez dnia i notatki. Nowy wpis ma na start pierwszą podpowiedź wybranej kategorii. Zmiana kategorii podmienia nazwę tylko wtedy, gdy pole jest puste albo stoi w nim podpowiedź poprzedniej kategorii. Nazwa wpisana ręcznie zostaje. Zostaje też wybrany czas trwania i dzień, a godziny od–do ustawiają się na podpowiedź nowej kategorii. Gdy typ kategorii jest inny, zmienia się pole czasu. Zamiast pola notatki stoi na końcu przycisk „Dodaj notatkę". Dotknięty zmienia się w `PoleNotatki`, 96 px. Gdy wpis ma już notatkę, pole jest od razu otwarte. Gdy brakuje czasu, formularz przewija się do tego pola. Nazwa może zostać pusta, wtedy wpis nazywa się „Bez nazwy". Nigdy nie wpisuj tam nazwy kategorii.
- **Słowa:** zawsze „kategoria" i „wpis", nigdy „aktywność".
- **Plan** to szablon tygodnia: godziny i dni osobno dla każdej kategorii. Nie ma planu na konkretną datę, więc edycja zawsze zmienia cały szablon. Nawigacja na górze wybiera dzień, a duży zegar pokazuje, co jest na niego zaplanowane: łuki kategorii, suma i podpis „zaplanowane" (od 24 h „plan na całą dobę" i ciemna tarcza). Liczy się z obecnego szablonu, także dla minionych dat, i zmienia się od razu przy każdej zmianie godzin, dni albo ukryciu kategorii. Ile wpisano, pokazują Przegląd i Historia.
- **Górna sekcja Planu:** `NawigacjaDaty` i `DuzyZegar`, ułożone jak w Przeglądzie. Zegar pokazuje zaplanowany czas. Dotknięcie daty otwiera `Kalendarz`. W przyszłe dni można wejść tylko w Planie.
- **Kalendarz** otwiera się z daty nad zegarem w Przeglądzie, podglądzie kategorii i Planie, a w Historii z przycisku obok szukania. Wszystkie zasady są w części „Kalendarz: wybór daty".
- **Dzień w Planie:** strzałki przy dacie i swipe zmieniają dzień. Przesuwa się sam zegar, lista stoi. Na dotknięcie reagują ikona i łuki, patrz „Duży zegar".
- **Plan okresu:** suma planu z dni okresu, w których kategoria jest zaplanowana.
- **Zmiana planu** działa od dzisiaj. Zapisz nowy rekord `Plan` z `from`, a druga zmiana tego samego dnia nadpisuje go. Każdy dzień liczy się z planu, który wtedy obowiązywał. Dni sprzed pierwszego rekordu kategorii liczą się z tego pierwszego rekordu, żeby wpis dodany wstecz też miał plan.
- **Dzień bez planu:** kategoria nie ma tego dnia karty. Pod kartami stoi „Bez planu na ten dzień: Praca, Rozwój". Gdy ma wpis, karta jest, z podpisem „ekstra", a jej skala to zwykły plan dnia.
- **Cel przy wpisie od–do:** do planu, średniej, wykresu i małego zegara cały wpis liczy się w dniu zakończenia. Noc 23:00–7:00 daje więc od rana 8 h z 8 h. O północy dzieli się na dużym zegarze, w kółkach kalendarza i w Historii.
- **Średnia:** suma podzielona przez liczbę dni od pierwszego wpisu w aplikacji, najwyżej 30, z podpisem „Średnio, 12 dni". Porównanie z wcześniejszymi 30 dniami dopiero po 60 dniach.
- **Kafelek tygodnia** pokazuje tydzień, do którego należy oglądany dzień: „Ten tydzień" albo „Tydzień od 7 gru".
- **Dzień nowego wpisu:** w widoku dnia oglądany dzień. W tygodniu, miesiącu i roku dzisiaj, a dla minionego okresu jego ostatni dzień. W Planie, Historii i Rutynach dzisiaj. Gdy to nie dzisiaj, okno i toast mówią, który to dzień.
- **Miesiąc i rok** pokazują pełne godziny. Poniżej godziny zostają minuty. Cały widok roku liczy w dniach od pełnej doby w górę: duży i małe zegary, postęp, wykresy, plan, „Jeszcze… do planu” i „Na co poszło najwięcej”. Dzień to 24 h, nie dzień roboczy. Do 10 dni z jednym miejscem po przecinku („2,5 dnia”), potem całe („257 dni z 365 dni”). Poniżej doby zostają godziny. W podsumowaniu średnia dzienna i „Ten tydzień” zostają w godzinach, bo dotyczą dnia i tygodnia.
- **Miejsce:** domyślnie Warszawa, do zmiany w Wygląd i kalendarz: lista miast (`CITIES`) albo lokalizacja telefonu. O zgodę pytaj dopiero po włączeniu przełącznika, nigdy przy starcie. Zapisz współrzędne zaokrąglone do 0,1 stopnia, tylko na telefonie. Odczytaj je ponownie przy otwarciu aplikacji, najwyżej raz dziennie. Po odmowie przełącznik wraca, a zostaje ostatnie miasto. Gdy słońce nie wschodzi albo nie zachodzi (daleka północ), pokaż cały pasek jako noc albo dzień.
- **Duży zegar** ma własną część „Duży zegar": gesty, ikona, łuki, kropka godziny i pełna doba.
- **Mały zegar** zapełnia się do 100% i dalej się nie przepełnia.
- **Bez limitu doby:** kilka rzeczy można robić naraz i każda liczy się w całości, więc dzień i plan mogą mieć ponad 24 h. Żadnych ostrzeżeń ani blokad. Podpis zegara do 24 h to „z 24 h", od 24 h „cała doba". Zegar jest wtedy pełny, a kategorie dzielą go proporcjonalnie (`cap = max(okres, suma)`). Tak samo w tygodniu, miesiącu i roku. Wpisy się nie łączą i nic nie jest odejmowane.
- **Typ kategorii:** `czas` (sama długość, domyślnie) albo `od-do` (godzina początku i końca, na start tylko Sen). Zmienia się w Planie, w arkuszu kategorii: „Wpisuję: Długość / Od–do" (`PlanTyp`). Formularz pyta tylko o pola swojego typu: długość i dzień albo godziny w jednym polu i dzień zakończenia (`WpisOdDo`, `PoleOdDo`). Zmiana typu nie rusza starych wpisów, a edycja otwiera wpis w tym typie, w którym powstał. Godziny podpowiadają się z ostatniego wpisu tej kategorii, dla snu na początek 23:00–7:00.
- **Własne kategorie:** najwyżej 10 razem z ukrytymi (`MAX_CATS`), bo tyle jest kolorów. Ekran `NowaKategoria`: podgląd zegara na żywo, nazwa, kolor (`WyborKoloru`), ikona (`WyborIkony`), sposób wpisywania, plan i dni (`WyborDni`). Wymagana jest tylko nazwa. Reszta ma wartości na start: pierwszy wolny kolor i ikona, długość, 1 h, codziennie. Kolory i ikony zajęte przez inne kategorie są nieaktywne, a czytnik ekranu mówi, przez którą. Błędy: „Wpisz nazwę.", „Masz już kategorię o tej nazwie.". Przy limicie toast „Masz już 10 kategorii. Usuń którąś, żeby dodać nową". Nowa kategoria trafia na koniec kolejności. Kategorie na start edytuje się i usuwa tak samo.
- **Kolor kategorii w kodzie:** paleta to `--c-*`. Na głównym elemencie aplikacji ustaw dla każdej kategorii `--cat-<id>`, `--ink-<id>`, `--goal-<id>`, `--goal-on-<id>` i `--accent-<id>` (wzór w `look`). Śliwka jest ciemna, więc jej `--goal-*` i `--accent-*` mają własne wartości z końcówką `-sliwka`. Komponenty dostają `cat` (kolor) i osobno `icon`.
- **Tekst na kolorze kategorii** (`--ink-<id>`) zawsze wylicza funkcja `inkOn(tło)`: liczy kontrast WCAG tła z ciemnym `#211E36` i z białym `#FFFFFF` i bierze większy. Nie wpisuj go ręcznie dla żadnego koloru. Licz osobno dla jasnego i ciemnego motywu, bo śliwka ma w nich inny odcień. Dotyczy tekstu, ikon i łuku na wybranym dniu. Dziś biały dostaje tylko śliwka w jasnym motywie, a najniższy kontrast to 4,8 (lawenda). Nowy kolor w palecie musi mieć co najmniej 4,5.
- **Zaznaczenie w kolorze kategorii:** gdy wybór dotyczy jednej kategorii, zaznaczone elementy mają `--cat-<id>` i `--ink-<id>` zamiast `--sel`:
  - wybrana kategoria w formularzu (`WyborKategorii`) i w filtrach Historii (`PastylkaFiltra`), każda w swoim kolorze,
  - dni tygodnia i „Długość / Od–do" w arkuszu planu, w rutynie i przy tworzeniu kategorii, gdzie kolor zmienia się razem z wybranym,
  - włącznik „Dodawaj automatycznie" i „Dodawaj sen automatycznie", z gałką w kolorze `--card`,
  - wybrana ikona w edycji kategorii,
  - wybrany dzień, miesiąc i rok oraz pas tygodnia w kalendarzu, gdy pokazuje jedną kategorię,
  - plus w dolnym menu, w podglądzie kategorii i w Historii z jedną wybraną, bo dodaje wtedy do niej. Kolor zmienia się w 0,3 s.
- **Bez koloru kategorii** zostają: główne przyciski „Dodaj", „Zapisz" i „Gotowe" (`--action`), zakładki w dolnym menu, przełącznik „Rutyny / Inny wpis" poza podglądem, pozostałe ustawienia i kalendarz ze wszystkimi kategoriami (`--sel`).
- **Usuwanie kategorii** (`UsunKategorie`): z ekranu edycji. Gdy ma wpisy, do wyboru jest ukrycie (wyróżnione), przeniesienie wpisów i rutyn do innej kategorii albo usunięcie razem z nimi. Bez wpisów samo potwierdzenie. Wszystko w jednej transakcji. Ostatniej widocznej kategorii nie da się usunąć ani ukryć.
- **Podpowiedzi nazw:** najwyżej trzy. Najpierw ostatnio użyte nazwy z 30 dni, potem przykładowe z `ideas`. Własna kategoria bez wpisów nie podpowiada nic.
- **Wpis przez północ** (`OdDoWieczor`, `OdDoRano`): gdy „od" jest późniejsze niż „do" albo równe, wpis zaczął się dzień wcześniej. Nie pytaj o datę początku. Zapisz go raz, w dniu zakończenia, z `from` i `to` w minutach. Dziel dopiero przy liczeniu i wyświetlaniu: pierwszy dzień dostaje `1440 − from`, drugi `to`. Widać go w obu dniach, z dopiskiem „od 23:00" i „do 7:00". Edycja i usunięcie dowolnej części dotyczą całego wpisu. Równe godziny to pełna doba, 24 h, czyli długość `(to − from + 1440) % 1440 || 1440`. W noc zmiany czasu licz prawdziwą długość. Rutyna może mieć `from` i `to`, wtedy sen dodaje się jednym dotknięciem.
- **Cel osiągnięty** (`CeleOsiagniete`, `CelKategorii`): gdy czas kategorii jest równy planowi albo większy, tarcza jej zegara, małego i dużego w podglądzie, wypełnia się jasnym odcieniem tej kategorii: `color-mix(kolor kategorii --goal, --card)`, dla snu `--goal-sen`. Duży zegar w podglądzie stoi na kolorowym tle, więc ma mocniejsze `--goal-on` i `--goal-on-sen`. Drugi tekst na tarczy ma kolor `--ink`. Po przekroczeniu nic więcej się nie zmienia. Granat `--done` jest zarezerwowany dla pełnej doby.
- **Czas zero:** błąd „Wybierz, ile to trwało." Jeden wpis najwyżej 24 h.
- **Zapis czasu:** „1 h 10 min", „45 min", „8 h". Nigdy samo „1 h 10".
- **Strzałki** są tylko przy dacie i zawsze zmieniają czas. Prawa jest wygaszona, gdy dalej jest przyszłość, poza Planem. Przy dużym zegarze strzałek nie ma, zostaje swipe, który wszędzie zmienia to samo co strzałki. Dla klawiatury i czytnika ekranu dodaj w podglądzie dwa przyciski widoczne dopiero po fokusie: „Poprzednia kategoria" i „Następna kategoria".
- **Płynne wartości** (`glide` w komponentach z liczbami): 500 ms, zwalnia pod koniec. Czas rośnie albo maleje co minutę, jak przy prawdziwym dodawaniu: z 6 h 45 min przez 7 h 00 min do 8 h 10 min. Żeby napis nie skakał, cyfry mają równą szerokość (`font-variant-numeric: tabular-nums`), a w ruchu minuty są zawsze dwucyfrowe. Gdy przybywa albo ubywa znak, godziny i minuty przesuwają się łagodnie (220 ms). Od 100 h pełne godziny liczą się co godzinę. Startuje od tego, co widać, więc kolejny swipe w trakcie nie robi skoku. Działa tylko, gdy ta sama rzecz dostaje nową wartość. Inna kategoria na tym samym miejscu pokazuje się od razu gotowa. Duży zegar innego dnia wjeżdża, licząc od wartości poprzedniego dnia (`lift`), we wszystkich zakładkach. Przy `prefers-reduced-motion` wartości zmieniają się od razu. Nic nie miga.
- **Ton podpisów czasu** (`planNote`, `status` w `about`): napis mówi, co już jest, a nie czego brakuje. Bez słów „brakło", „poza planem", „za dużo", „przekroczono" i bez czerwieni, także gdy czasu jest więcej niż w planie.
  - Mały zegar, pasek i środek dużego zegara: „z 8 h" przed planem, „gotowe" dokładnie przy planie, „ekstra" od pierwszej minuty ponad plan i w dniu bez planu, „bez planu", gdy nic nie wpisano.
  - Podgląd, trwający okres: „Jeszcze 2 h 20 min do planu", „Gotowe", „Gotowe i 1 h ekstra", „Czas ekstra".
  - Podgląd, miniony okres: „94% planu" zamiast brakującego czasu, a bez czasu „Bez wpisów".
  - Podsumowanie: „wcześniej 5 h 20 min" zamiast „15 min mniej niż wcześniej", bez strzałki w dół.
- **Kropki kategorii** (`KropkiKategorii`): tylko w podglądzie kategorii, w rzędzie między nazwą a opisem. Jedna kropka to jedna widoczna kategoria, w kolejności z Planu, 6 px, odstęp 7 px, kolor oglądanej kategorii zmieszany z `--bg`. Na miejscu oglądanej kategorii zamiast kropki stoi jej ikona: pełne koło 26 px w kolorze kategorii, takie samo jak w Planie i Historii. Rząd ma zawsze 26 px wysokości. Należą do nazwy, bo to ją się przesuwa: przy swipe jadą razem z nią, a przy zmianie dnia stoją. Nie są przyciskami i są ukryte dla czytnika ekranu. Przy jednej kategorii zostaje sama ikona.
- **Header** (`HeaderAplikacji`): przyklejony na górze jak dolne menu, treść przewija się pod nim, a pod krawędzią ma 12 px zanikania (`HeaderPrzewiniety`). Tło bierze z ekranu, więc w podglądzie ma kolor kategorii. Tak samo przyklejony jest pasek z tytułem na ekranach ustawień, konta i formularza kategorii (`.chrono-gora`). Po lewej miejsce na cofanie, na środku logo, po prawej konto. Strzałka po lewej jest na każdej zakładce i wraca do poprzedniej. W podglądzie kategorii wraca najpierw do wszystkich zegarów, a wokół niej jest wtedy pierścień 44 px (linia 5 px) z kolorami kategorii oglądanego okresu (`ring`), a na ekranach ustawień i konta o jeden ekran. Lewa strona jest pusta tylko w Przeglądzie zaraz po otwarciu aplikacji. Poza Przeglądem w miejscu logo stoi tytuł zakładki, 20 px jak logo. **Historia zakładek:** do 20 kroków, w pamięci, bez zapisu. Cofnięcie zdejmuje krok, więc strzałka nie krąży między dwiema zakładkami. Bez historii wraca do Przeglądu. Przegląd wraca z tym samym okresem i otwartą kategorią, a dzień wybrany w Planie zostaje. Historia wraca z tym samym szukaniem, kategoriami, dniem początkowym i miejscem na liście. Systemowy przycisk „wstecz" robi to samo. Stany konta: ikona osoby bez logowania, inicjał, zdjęcie z Google albo Facebooka. Gdy zdjęcie się nie wczyta, pokaż inicjał. W etapie 1 zamiast konta koło zębate.
- **Data i zakres** (`NawigacjaDaty`) stoją nad dużym zegarem, tak samo na ekranie głównym i w podglądzie kategorii. Za tytułem stoi ikona kalendarza (18 px, `--muted`). Dotknięcie tytułu otwiera `Kalendarz`, a zakres zmienia ikona na dużym zegarze. Przy swipe data ze strzałkami zawsze stoi nieruchomo, w Przeglądzie, podglądzie i Planie: leży poza przesuwaną taśmą. Tekst zmienia się od razu po puszczeniu palca albo dotknięciu strzałki, a gdy swipe wraca, zostaje bez zmian. Swipe można zacząć także na dacie.
- **Kolor w podglądzie kategorii** (wzór w `accent`): warstwa pod treścią w kolorze kategorii, od góry ekranu, gaśnie pod nazwą. Nie przewija się z treścią, przy zmianie kategorii kolor przechodzi w 420 ms, na ekranie głównym jej nie ma. Drugorzędny tekst jest wtedy ciemniejszy (w ciemnym motywie jaśniejszy). Siła z `--accent`, dla snu `--accent-sen`, drugi tekst z `--muted-on`. 
- **Dolne menu:** Przegląd, Plan, plus, Historia, Rutyny (`MenuDolne`). Zawsze widoczne na dole, granatowe w jasnym motywie. Znajomi wrócą razem z kontami.
- **Zamiana zegarów:** 420 ms, `cubic-bezier(.22,.8,.3,1)`, tylko `transform` i `opacity`. Mały i duży zegar zamieniają się miejscami, a zegar całego dnia zmniejsza się, wlatuje w strzałkę cofania (`playGhost`, 480 ms, `cubic-bezier(.3,.5,.3,1)`) i zostaje wokół niej jako mały pierścień. Do rogu leci od początku ten sam pierścień, więc ani na chwilę nie znika, a cyfry gaszą się w locie (220 ms). Grubość linii przechodzi z 16 do 5 px, to jedyny wyjątek poza `transform` i `opacity`. Strzałka cofania pojawia się dopiero po zakończeniu lotu (od 480 ms, przez 160 ms). Jeśli była tam już wcześniej, łagodnie znika na czas lotu i wraca po nim. Przy powrocie z niej wyrasta. Każdy zegar rusza z miejsca drugiego (technika FLIP, wzór w `playFlip`). Szczegóły pojawiają się po 160 ms. Przy `prefers-reduced-motion` samo przenikanie. Po powrocie wraca pozycja przewinięcia.
- **Strefy swipe:** liczy się miejsce, w którym palec zaczął. Wzór: `axis` w `dragStart` i `go`.
  - **Data i duży zegar** (`date`): zawsze czas, na każdym ekranie. Rusza się wtedy tylko zegar. Karty, nazwa, opis, tytuły i kropki stoją. Po puszczeniu palca albo dotknięciu strzałki liczby pod zegarem przeliczają się do nowego dnia, a łuki, paski i słupki dojeżdżają do nowego poziomu. Nazwy i ikony są stałe. Gdy swipe wraca, nic się nie zmienia. Przenika tylko wymiana dnia bez wpisów na karty i odwrotnie.
  - **Nazwa, opis, stan planu i priorytet** (`cat`, tylko podgląd): kategoria. Przesuwa się tylko nazwa z opisem, a zegar i dane stoją. Po puszczeniu palca przelicza się do wyniku następnej kategorii i przechodzi w jej kolor, razem z tłem. Wykres i podsumowanie przeliczają się tak samo, razem z kolorem. Wpisy to inne pozycje, więc się nie przeliczają: stara lista gaśnie nad nową (260 ms, `swapData`), a wysokość karty przechodzi płynnie (300 ms).
  - **Dane i wszystko pod nimi** (`view`, podgląd i Przegląd): widok danych. Rusza się tylko karta z danymi, a jej wysokość przechodzi płynnie. Widoki nie są w pętli, na końcu stawiają opór jak data przy dzisiejszym dniu.
- **Swipe:** próg 28% szerokości albo szybki ruch, poniżej wraca. Pionowe przewijanie ma działać normalnie.
- **Ukryta kategoria** znika z formularza, a w Planie przechodzi na dół, do „Ukryte". Na zegarach zostaje w dniach, w których ma wpisy. Gdy była ostatnio wybrana, formularz otwiera się na pierwszej widocznej.
- **Kategoria idzie z użytkownikiem:** miejsce otwarte z podglądu kategorii od razu ją zna i nie każe wybierać jej drugi raz. Dziś tak działają kalendarz, rutyny, formularz wpisu, Plan i Historia. Historia z dokładnie jedną wybraną, widoczną kategorią działa pod tym względem jak jej podgląd. Każde nowe przejście z podglądu projektuj tak samo.
- **Dodawanie w podglądzie kategorii:** tylko plusem w menu. Gdy kategoria ma rutyny, otwierają się „Rutyny" z samymi rutynami tej kategorii, a przełącznik ma jej kolor. Gdy nie ma żadnej, otwiera się „Inny wpis" z tą kategorią. „Nowa rutyna" też zaczyna od niej. Tak samo działa plus w Historii z jedną wybraną kategorią. Bez wyboru, przy kilku albo przy ukrytej kategorii plus działa jak w pozostałych zakładkach.
- **Przełącznik w oknie dodawania:** plus otwiera „Rutyny", a gdy nie ma żadnych, od razu „Inny wpis". Podgląd kategorii ma własną zasadę, wyżej. Wybór nie jest pamiętany, a wpisane dane przetrwają przełączenie. Przy niedokończonym wpisie od razu otwiera się „Inny wpis". Przy edycji wpisu przełącznika nie ma.
- **Niedokończony wpis** (`Niedokonczony`): zamknięcie arkusza przed dodaniem niczego nie kasuje. Przy następnym otwarciu wraca cały formularz, z podpisem „Niedokończony wpis" i przyciskiem „Wyczyść".
  - Wpis jest niedokończony, gdy użytkownik coś zmienił: kategorię, nazwę, czas, dzień albo notatkę. Samo otwarcie i zamknięcie niczego nie zapisuje.
  - Znika po dodaniu, po „Wyczyść" i gdy plus zostanie dotknięty w podglądzie innej kategorii albo w Historii z inną jedną wybraną. W podglądzie tej samej kategorii i poza podglądem zostaje. Znika też, gdy jego kategoria została ukryta albo usunięta.
  - Dzień wraca tylko wtedy, gdy użytkownik sam go wybrał. Inaczej jest to dzień oglądany teraz.
  - Edycja istniejącego wpisu, rutyny i dodanie czegoś z listy rutyn go nie ruszają. Zmiany porzucone przy edycji nie są pamiętane.
  - Trzymaj jeden taki wpis na urządzeniu (`draft`), żeby przetrwał zamknięcie aplikacji.
- **Lista rutyn** (`SkrotyStale`): dotknięcie wiersza dodaje wpis i zamyka okno. Gdy oglądany jest inny dzień niż dzisiaj, nad listą stoi, do którego dnia trafi wpis. Pod listą „Nowa rutyna", po zapisaniu albo zamknięciu wraca się do listy. Bez rutyn widać krótkie wyjaśnienie (`FormularzBezStalych`).
- **Zakładka Rutyny** (`StaleWpisy`, `StalePuste`): plus dodaje do dzisiaj, dotknięcie nazwy otwiera edycję, dotknięcie kategorii otwiera arkusz „Zmień kategorię" (`ZmianaKategorii`): wybór zapisuje się od razu, dotyczy kolejnych wpisów i nie rusza już dodanych. Pod wyborem są dwa przyciski. „Edytuj" (`EdycjaZRutyn`) zamienia siatkę w wybór kategorii do edycji, a po zapisaniu albo cofnięciu wraca do okna zmiany. „Dodaj nową" otwiera formularz nowej kategorii, a po dodaniu od razu przypisuje ją rutynie i zamyka okno. Formularz jest ten sam co w Planie, więc nowa kategoria od razu ma tam swój wiersz. Usunięcie kategorii razem z wpisami usuwa jej rutyny i zamyka okno. Strzałki zmieniają kolejność (taka sama jest w formularzu). „Wstaw rutyny" wypełnia oglądany pusty dzień.
- **Automatyczne dodawanie:** rutyna może mieć `auto` z dniami tygodnia. Działa od jutra, nigdy wstecz.
  - Aplikacja działa bez serwera, więc wpisy powstają przy otwarciu i przy powrocie do niej. Uzupełnia wszystkie dni od `doneTo` do dzisiaj, w jednej transakcji.
  - Wpis od–do powstaje dopiero po godzinie końca, wpis z długością na początku dnia.
  - Przed dodaniem sprawdź `[savedId+date]` razem z usuniętymi. Dzięki temu nic nie dodaje się dwa razy, a usunięty wpis nie wraca.
  - W Historii ma dopisek „automatycznie". Poprawia się go i usuwa jak każdy inny.
  - Zmiana rutyny działa na kolejne dni. Wyłączenie albo usunięcie zostawia dodane wpisy.
  - Ręczne „plus" na tej samej rutynie dodaje kolejny wpis, bez `savedId`.
- **Tworzenie rutyny** (`StalyNowy`, `StalyEdycja`): ten sam formularz co dla wpisu, bez dnia i notatki, za to z przełącznikiem „Dodawaj automatycznie" i dniami. „Usuń" jest w edycji. Zmiana rutyny nie zmienia wpisów już dodanych.
- **Propozycja za trzecim razem** (`StalyPropozycja`): gdy ta sama kategoria i nazwa (bez rozróżniania wielkości liter) pojawia się trzeci raz w ciągu 30 dni i nie ma jej w rutynach, toast po dodaniu pyta „Zapisać jako rutynę?" z przyciskiem „Zapisz" przez 6 sekund. Dla danej nazwy pyta tylko raz, zapamiętaj to w `savedAsked`.
- **Kopia zapasowa:** jeden plik JSON z numerem wersji. Najpierw sprawdź plik, potem pokaż datę i liczbę wpisów i zapytaj, czy zastąpić dane. Zamiana w jednej transakcji: albo wszystko, albo nic.
- **Eksport CSV:** jeden wiersz na wpis, bez usuniętych, od najstarszego. Kolumny: data, kategoria, nazwa, minuty, od, do, notatka. Separator to średnik, bo tak otwiera go polski Excel, tekst w cudzysłowach, UTF-8 z BOM. Plik `chrono-RRRR-MM-DD.csv`.
- **Usuwanie wpisu:** od razu, bez pytania. Wpis dostaje `deletedAt` i znika z list i sum. Toast z „Cofnij" przez 6 sekund przywraca go na to samo miejsce. „Usuń wszystkie wpisy" kasuje je z bazy naprawdę. Pytanie zostaje tylko przy usuwaniu wszystkich danych, konta i przy zastępowaniu danych kopią.
- **Motyw:** Systemowy, Jasny, Ciemny albo Dynamiczny. Dynamiczny jest jasny od wschodu do zachodu słońca, a potem ciemny. Godziny liczy `sunTimes`, pora sprawdza się co minutę i po powrocie do aplikacji. Obok nazwy jest ikona z dymkiem (`MotywDynamiczny`): wyjaśnia zmianę i podaje dzisiejsze godziny. Dymek zamyka drugie dotknięcie, dotknięcie obok albo Escape.
- **Nieudany zapis:** formularz zostaje otwarty z wpisanym tekstem.
- **Nowa wersja:** włącza się sama przy następnym otwarciu. Informacja jest tylko w Ustawieniach, bez okienek.
- **Klawiatura:** aktywne pole przewija się nad przyklejony przycisk „Dodaj". Uwzględnij `visualViewport`.
- **Ikona Sportu** to hantel. Wszystkie ikony bierz z komponentu `Ikona`.
- **Trwałość danych:** po pierwszym wpisie wywołaj `navigator.storage.persist()`.
- **Teksty** przepisuj z projektu bez zmian.

## Duży zegar

Komponent `DuzyZegar`. Ten sam w Przeglądzie, podglądzie kategorii i Planie. W Historii go nie ma. Różni się tylko danymi.

### Co robi dotyk

| Gest | Przegląd | Podgląd kategorii | Plan |
| --- | --- | --- | --- |
| Swipe w bok | inny dzień albo okres | inny dzień albo okres | inny dzień |
| Ikona na dole | następny zakres | następny zakres | powrót do dziś |
| Łuk, krótko | podgląd kategorii | nic | arkusz kategorii |
| Łuk, przytrzymany | czas i nazwa kategorii | nic | czas i nazwa kategorii |
| Środek | nic | edycja kategorii | nic |

Data nad zegarem otwiera `Kalendarz`. Ma własną część niżej.

### Ikona na dole

- Pokazuje zakres: dzień `sun` albo `sen`, tydzień `week` (jeden pasek), miesiąc `month` (kropki dni), rok `year` (pełna kartka). W podglądzie kategorii ikony są te same, a koło ma kolor kategorii.
- Dotknięcie, pole 48 px: w Przeglądzie i w podglądzie następny zakres (dzień, tydzień, miesiąc, rok i od nowa). W podglądzie kategoria zostaje, a zakres widać w tytule nad zegarem. W Planie powrót do dziś, gdy oglądany jest inny dzień.
- Dopóki dzień, od którego zaczęto, leży w oglądanym okresie, powrót do dnia prowadzi do niego.
- Przy zmianie zakresu stara ikona przechodzi w nową (0,5 s), a dotknięta lekko się ugina.

### Łuki

- Skala to 24 h, 168 h, godziny miesiąca albo roku. Kolejność łuków jest stała: sześć kategorii na start (sen, praca, rozwój, sport, regeneracja, obowiązki), potem własne w kolejności dodania. Priorytet jej nie zmienia. Wcześniejszy łuk przykrywa początek następnego.
- W podglądzie kategorii jest jeden łuk w jej kolorze, a skalą jest jej plan.

### Od zera

- Zegar, który nie miał jeszcze wartości, zapełnia się od zera w 0,5 s: łuki rosną, a liczba rośnie razem z nimi.
- Dotyczy to otwarcia aplikacji, przejścia z pustego dnia na dzień z wpisami i pierwszego wpisu. Tak samo mały zegar, pasek postępu i wykres kategorii, której karta dopiero się pojawia (wzór w `growing`, właściwość `grow`).
- Zegar, który miał wartość, przelicza się od niej, a nie od zera. Powrót z podglądu kategorii i zmiana zakładki niczego nie ładują od nowa.
- Łuk doby jest od razu gotowy. Przy ograniczonym ruchu wszystko jest od razu gotowe.

### Przytrzymany i dotknięty łuk

- **Przytrzymany łuk:** przytrzymanie grubego łuku 250 ms pokazuje w środku czas i nazwę jego kategorii, a na dole jej ikonę w jej kolorze. Pozostałe łuki przygasają, a przytrzymany leży na wierzchu. Działa w każdym zakresie i w Planie, nie w podglądzie kategorii.
  - **Przejście:** wartość przelicza się od tego, co widać, do czasu kategorii w 0,5 s, tak jak przy zmianie dnia. Razem z nią stara ikona obraca się i gaśnie, a nowa się pojawia (320 ms), kolory przechodzą w 300 ms, a nazwa wjeżdża w miejsce podpisu (260 ms). Tak samo przy przejściu palca na następny łuk i przy powrocie do sumy po puszczeniu. Kolejna zmiana w trakcie zaczyna od bieżącej liczby.
  - Pole dotyku: 22 px od środka linii. Mały łuk łapie się z co najmniej 14 stopni, wygrywa najbliższy. Przytrzymany palec można przesuwać po zegarze, także bliżej środka. Nad pustą częścią zostaje ostatnia kategoria.
  - Ruch o więcej niż 8 px przed upływem 250 ms to zwykły swipe. Po przytrzymaniu dzień się nie przesuwa, a strona nie przewija. Na początku krótka wibracja 10 ms, gdy telefon ją ma.
  - Puszczenie wraca do sumy i niczego nie otwiera.
  - Przygaszony łuk to kryjący kolor: 20% kategorii i 80% `--track`. Nie używaj przezroczystości, bo zaokrąglone końce nakładają się i robią się ciemniejsze.
  - To skrót dla palca. Te same liczby są na kartach kategorii, więc czytnik ekranu niczego nie traci.
- **Dotknięty łuk:** krótkie dotknięcie, do 250 ms i bez ruchu, otwiera kategorię tego łuku. W Przeglądzie to jej podgląd, w tym samym okresie i z tą samą animacją co po dotknięciu karty. W Planie to jej arkusz. Pole dotyku jest takie samo jak przy przytrzymaniu, a dotknięcie pustej części też nic nie robi.

### Łuk doby i kropka godziny

- **Łuk doby:** cienki łuk wewnątrz grubego, promień 87 px (`SKY`). Północ na dole, południe na górze, z przerwą na ikonę. Pokazuje porę, a gruby łuk sumę godzin. Jest tylko w widoku dnia. Wschód i zachód liczy `sunTimes(data, miejsce)`.
- **Kropka godziny** (`PoraDnia`) jest tylko dziś. To świecąca kropka z połyskiem, bez rysunku słońca i księżyca. Porusza się tylko po łuku doby, więc nie nachodzi na gruby łuk ani na ikonę.
- **Kolory:** od wschodu do zachodu bursztynowa z ciepłą poświatą. W nocy w jasnym motywie srebrna ze srebrną poświatą, w ciemnym lawendowa z lawendową. Każdy motyw ma własne kolory i celowo ich nie ujednolicamy.
- **Pulsowanie:** poświata oddycha, a połysk co kilka sekund lekko się wzmacnia, między 50% a 75% siły, co 3,6 s. Nigdy nie gaśnie.
- **Zachód i wschód:** kolor kropki przechodzi w 0,7 s. Razem z nią ikona na dole zmienia się ze słońca w księżyc albo odwrotnie: stara obraca się, maleje i gaśnie, nowa robi to samo w drugą stronę.
- **Północ:** kropka nie przeskakuje przerwy w łuku. W 0,9 s chowa się za ikoną na dole i wychodzi po drugiej stronie.
- **Zmiana zakresu:** łuk doby i kropka łagodnie gasną albo się pojawiają, a suma i wypełnienie przeliczają się w 0,5 s.
- **Zmiana dnia:** przy swipe wjeżdża gotowy zegar. Po wybraniu dnia w kalendarzu zegar stoi i w 0,5 s przelicza sumę, wypełnienie oraz długość dnia i nocy.
- Przy ograniczonym ruchu w systemie animacje stoją. Całą dobę w ruchu pokazuje tablica na stronie „Demo".

### Pełna doba

- **Pełna doba** (`PelnaDoba`): gdy suma okresu osiągnie jego długość (24 h, 168 h i dalej), środek dużego zegara płynnie zmienia kolor na `--done` w czasie `--move`, a podpis na „cała doba", „cały tydzień", „cały miesiąc" albo „cały rok". Bez okienek, dźwięku i punktów. Tekst na tarczy ma wtedy kolor `--done-ink`.

### Testy dużego zegara

- Ikona cztery razy: dzień, tydzień, miesiąc, rok i znów ten sam dzień. Tak samo w podglądzie, a kategoria się nie zmienia.
- Przytrzymany łuk Pracy pokazuje czas Pracy, przesunięcie palca na następny łuk jego kategorię, a puszczenie sumę dnia. Dzień się nie zmienia.
- Szybki swipe zaczęty na łuku zmienia dzień i niczego nie otwiera.
- Dotknięty łuk Pracy otwiera podgląd Pracy, a w Planie jej arkusz. Pusta część zegara nie robi nic.
- Przytrzymany łuk Pracy: liczba przechodzi z 16 h 55 min do 5 h 40 min i po puszczeniu z powrotem, bez skoku.
- Pusty dzień, strzałka na dzień z wpisami: duży i małe zegary rosną od zera. Powrót z podglądu: małe zegary stoją.
- Kropka godziny nigdy nie nachodzi na gruby łuk ani na ikonę.

## Bottom sheet: zasada dla wszystkich okien

Każde okno z wyborem albo formularzem to arkusz od dołu. Jest jeden komponent: `BottomSheet`. Ruch, gesty, wysokość, tło i zamykanie są tylko w nim. Okno daje mu treść i nic z tego nie powtarza.

### Gdzie jest

| Okno | Tytuł | Chwyt | Tło | Dolna część |
| --- | --- | --- | --- | --- |
| Nowy wpis, lista rutyn | „Nowy wpis" | `head` | `bg` | nie ma |
| Nowy wpis, edycja, rutyna | „Nowy wpis", „Edycja wpisu", „Rutyna", „Nowa rutyna" | `head` | `bg` | „Dodaj" albo „Zapisz", przy edycji też „Usuń" |
| Dzień wpisu, w arkuszu formularza | „Wybierz dzień" | `head` | `bg` | `StopkaKalendarza` |
| Czas wpisu i rutyny, w arkuszu formularza | „Ile czasu?" | `head` | `bg` | „Gotowe", przy zerze nieaktywne |
| Godziny wpisu i rutyny od–do, w arkuszu formularza | „Wybierz godziny" | `head` | `bg` | „Gotowe" |
| Godziny snu na ekranie startowym | „Wybierz godziny" | `head` | `bg` | „Gotowe" |
| Ustawienia planu | nazwa kategorii, podpis „Plan tygodnia" | `head` | `bg` | nie ma |
| Zmień kategorię | „Zmień kategorię", podpis z nazwą rutyny | `all` | `bg` | „Edytuj" i „Dodaj nową" |
| Menu wpisu | nazwa wpisu, podpis z kategorią i czasem | `all` | `bg` | nie ma |
| Kalendarz | bez tytułu, nazwa tylko dla czytnika | `all` | `card` | `StopkaKalendarza` |
| Pytanie przed czymś nieodwracalnym (`Potwierdzenie`) | pytanie, np. „Usunąć wszystkie wpisy?" | `all` | `bg` | nie ma, „Anuluj" i przycisk akcji są w treści |
| Usuwanie kategorii (`UsunKategorie`) | „Usunąć kategorię Gitara?" | `all` | `bg` | nie ma |

### Właściwości

| Nazwa | Wartości | Do czego |
| --- | --- | --- |
| `open` | tak, nie | Otwiera i zamyka. Po zmianie na „nie" arkusz sam zjeżdża z ostatnią treścią, dopiero potem znika |
| `onClose` | funkcja | Prośba o zamknięcie po ściągnięciu, dotknięciu tła albo uchwytu. Okno decyduje, co to znaczy |
| `heading`, `sub` | tekst | Tytuł i podpis na środku, oba opcjonalne |
| `label` | tekst | Nazwa dla czytnika ekranu, gdy nie ma tytułu |
| `alert` | tak, nie | Dla pytań: rola `alertdialog` zamiast `dialog` |
| `tone` | `bg`, `card` | `bg` pod białe karty i pola, `card` dla samej treści |
| `grab` | `head`, `all` | Za co się ciągnie: uchwyt z tytułem, gdy treść się przewija, albo dowolne miejsce, gdy jest krótka |
| `max` | wysokość | Domyślnie ekran bez 20 px |
| `page` | nazwa | Która treść jest w środku, np. formularz albo kalendarz. Każda pamięta swoje przewinięcie |
| `children` | treść | Środek arkusza |
| `footer`, `hasFooter` | treść, tak, nie | Dolna część. We wzorze to element z `data-slot="footer"` |
| `under` | treść | To, co stoi pod arkuszem, czyli klawiatura. We wzorze `data-slot="under"`, w aplikacji zastępuje je `visualViewport` |

### Budowa od góry

- **Uchwyt** (`UchwytArkusza`): 40 × 5 px, `--line` z kryciem 60%, w polu 88 × 28 px. Jest przyciskiem „Zamknij".
- **Tytuł:** na środku, Outfit 600, 20 px. Podpis 14 px, `--muted`. Bez krzyżyka.
- **Treść:** margines 20 px po bokach.
- **Dolna część:** linia 1 px `--track` na całą szerokość, widoczna tylko wtedy, gdy pod przyciskami chowa się przewijana treść. Gdy wszystko się mieści albo lista jest na końcu, linii nie ma, ale odstępy zostają: 14 px nad nią, 12 px pod nią, 14 px na dole i `env(safe-area-inset-bottom)`.
- Gdy treść się przewija, uchwyt z tytułem jest przyklejony u góry, a dolna część na dole.
- Górne rogi 32 px. Za arkuszem przyciemnienie `rgba(33,30,54,.5)`. Zakrywa całą aplikację, razem z headerem i dolnym menu.

### Wysokość

- Taka jak treść, najwyżej ekran bez 20 px. Dalej treść się przewija.
- Każda zmiana treści zmienia wysokość płynnie w 260 ms, a dolna krawędź stoi. Liczy to sam arkusz (`ResizeObserver` na treści), okno nic nie robi.

### Ruch

| Co | Czas | Krzywa |
| --- | --- | --- |
| Wjazd | 320 ms, tło 260 ms | `cubic-bezier(.22,.8,.3,1)` |
| Zjazd razem z tłem | 240 ms | `cubic-bezier(.4,0,1,1)` |
| Zmiana wysokości | 260 ms | jak wjazd |
| Powrót po krótkim ściągnięciu | 220 ms | jak wjazd |

- Zjazd zaczyna się tam, gdzie był palec, i jest przy każdym zamknięciu, także po zapisaniu.
- `prefers-reduced-motion`: bez ruchu, arkusz pojawia się i znika od razu.

### Gesty

- Ściąganie zaczyna się po 8 px ruchu w dół. Arkusz jedzie za palcem, tło jaśnieje.
- Zamyka od 110 px albo przy ruchu szybszym niż 0,6 px/ms. Krótsze wraca na miejsce.
- Ruch w bok albo w górę należy do treści. Kalendarz zmienia nim miesiąc.
- Puszczenie palca po przeciągnięciu nie jest dotknięciem: przez 300 ms arkusz nie przyjmuje kliknięć.

### Zamykanie

- Działa tak samo po ściągnięciu, dotknięciu tła, dotknięciu uchwytu, klawiszu Escape i systemowym „wstecz".
- Okno może w odpowiedzi cofnąć tylko treść. „Nowa rutyna" otwarta z listy wraca do listy, a arkusz podjeżdża na miejsce i zmienia wysokość.
- Nie otwieraj arkusza na arkuszu. Dzień i godziny wpisu wybiera się w tym samym arkuszu: kalendarz albo wybór godzin zastępuje formularz, a zamknięcie wraca do formularza. Z menu wpisu do edycji: jeden zjeżdża, drugi w tym czasie wjeżdża.

### Dostępność arkusza

- `role="dialog"`, `aria-modal="true"`, nazwa taka jak tytuł albo `label`.
- Fokus po otwarciu trafia na element z `data-focus="1"` (wybrany dzień), a bez niego na sam arkusz. Nigdy na pole tekstowe, żeby nie wyskakiwała klawiatura telefonu.
- Tab krąży w środku. Escape działa jak dotknięcie tła. Po zamknięciu fokus wraca na element, który otworzył arkusz. Po zmianie treści fokus zostaje w arkuszu, a po powrocie trafia na element z `data-return="1"`: pole „Dzień", „Ile czasu?" albo „Godziny", zależnie od tego, które otworzyło.
- Aplikacja pod spodem jest wtedy `inert`. We wzorze tego nie ma.

### Wyjątki i na później

- Nie ma już okien na środku ekranu. Pytania też są arkuszami, a ściągnięcie, tło i Escape znaczą „Anuluj".
- Ustawienia i formularz kategorii to całe ekrany ze strzałką cofania, a nie okna.
- `MenuKontekstowe` jest tylko na przyszły szeroki ekran. Na telefonie menu wpisu to arkusz.
- Dymek przy motywie dynamicznym zostaje dymkiem, bo tylko wyjaśnia.
- Systemowe zostają na razie listy wyboru (`PoleListy`: miasto, pierwszy dzień tygodnia, kategoria przy przenoszeniu). Zastąpią je arkusze dopiero, gdy okaże się to potrzebne.

### Testy arkusza

- Ściągnięcie o 60 px wraca, o 160 px zamyka.
- „Rutyny" i „Inny wpis": wysokość zmienia się płynnie, dół stoi.
- „Nowa rutyna", ściągnięcie: wraca lista. Drugie ściągnięcie zamyka.
- Zapisanie wpisu: arkusz zjeżdża, nie znika.
- Kalendarz: ruch w bok zmienia miesiąc, a arkusz stoi. Ruch w dół zamyka.
- Pytanie „Usunąć wszystkie wpisy?": ściągnięcie niczego nie usuwa.
- Długi formularz: treść się przewija, tytuł i przycisk zostają na miejscu.

## Kalendarz: wybór daty

Wybór dnia, tygodnia, miesiąca albo roku w arkuszu od dołu. Arkusz, jego ruch, gesty i zamykanie opisuje część „Bottom sheet", tu jest sama treść. Otwiera go dotknięcie daty nad dużym zegarem, a w Historii przycisk obok szukania. Ikona na zegarze zmienia rodzaj okresu, kalendarz wybiera konkretny okres.

### Pojęcia

- **Poziom startu** (`level`): widok, z którego otwarto kalendarz. Dzień, tydzień, miesiąc albo rok, a w Historii i Planie zawsze dzień. Nie zmienia się do zamknięcia.
- **Widok kalendarza** (`view`): dni, miesiące albo lata. Dzień i tydzień startują od dni, miesiąc od miesięcy, rok od lat.
- **Wybór pośredni** (`pick`): rok albo miesiąc wybrany po drodze, zanim użytkownik dojdzie do poziomu startu.

### Przechodzenie między widokami

- Dotknięcie nazwy miesiąca u góry pokazuje 12 miesięcy. Dotknięcie roku pokazuje lata.
- Wybór roku pokazuje jego miesiące, a wybór miesiąca jego dni, dopóki poziom startu jest niższy.
- Wybór kończy się na poziomie startu: okres otwiera się w aplikacji, a arkusz się zamyka.

| Otwarty z | Zaczyna od | Kończy wybór | Po drodze można wybrać |
| --- | --- | --- | --- |
| dnia, Historii, Planu | dni | dzień | rok, miesiąc |
| tygodnia | dni | dzień, od którego liczy się 7 dni | rok, miesiąc |
| miesiąca | miesięcy | miesiąc | rok |
| roku | lat | rok | nic |
| pola „Dzień" w formularzu wpisu | dni | dzień | rok, miesiąc |

### Zamknięcie przed końcem

- Gdy jest wybór pośredni, aplikacja przechodzi do jego widoku. Kalendarz otwarty z dnia, wybrany tylko marzec, zamknięcie: widok miesiąca z marcem. Wybrany tylko rok: widok roku.
- Liczy się ostatni wybór. Strzałki po wyborze pośrednim przesuwają też wybór: po marcu strzałka w prawo daje kwiecień.
- Samo oglądanie strzałkami albo wejście do miesięcy i lat bez wybrania czegokolwiek niczego nie zmienia.
- Na dole arkusza stoi wtedy podpowiedź: „Zamknij, żeby zobaczyć cały marzec 2026."
- Historia i Plan nie mają widoku miesiąca ani roku, więc zamknięcie przed wybraniem dnia zostawia oglądany dzień. Podpowiedź brzmi „Wybierz dzień."

### Dzień w formularzu wpisu

- Pole „Dzień" (`PoleDaty`) to przycisk z nazwą dnia: „Dziś, 1 stycznia", „Środa, 30 grudnia 2026" (rok tylko inny niż obecny). Nie używaj systemowego `<input type="date">`.
- Kalendarz pojawia się w arkuszu formularza, zamiast niego. Otwiera się na dniu wpisu. Przyszłość jest nieaktywna. To samo dotyczy pola „Dzień zakończenia".
- Wybrany dzień wraca razem z formularzem, a reszta wpisanych danych zostaje. Zamknięcie bez wybrania dnia wraca do formularza bez zmian, także po wybraniu samego miesiąca.

### Tydzień

- Dotknięty dzień zaczyna zakres siedmiu dni. Środa 15 lipca daje 15–21 lipca, niezależnie od pierwszego dnia tygodnia w ustawieniach.
- Zakres to ciągły pas, przy jednym kolorze kółek `--sel`, a przy podziale na kategorie `--soft` z ciemnym kołem w każdym dniu. Jest wysoki na 38 px, z 6 px odstępu między wierszami, zaokrąglony na początku, na końcu i na brzegach wierszy.
- Strzałki i swipe przesuwają taki tydzień o 7 dni i zachowują jego pierwszy dzień (`wkFirst`). Nagłówek to „Tydzień", a pod nim daty.
- „Ten tydzień", zmiana zakresu ikoną, zmiana pierwszego dnia w ustawieniach i powrót do Przeglądu z menu przywracają zwykły tydzień.
- Zakres może sięgać w przyszłość, gdy zaczyna się najwyżej dzisiaj. Przyszłe dni są puste.

### Kółka

- Kółko wokół dnia, miesiąca i roku to część wpisana z całego okresu: z 24 h, z dni miesiąca, z dni roku. Liczy się jak duży zegar, z wpisów podzielonych o północy.
- **W podglądzie kategorii** kółka pokazują tylko tę kategorię, w jej kolorze (`--cat-*`) i względem jej planu na dany okres, tak jak jej zegar. Od planu w górę kółko jest pełne. W dniu bez planu skalą jest zwykły plan dnia. Wpis od–do liczy się w dniu zakończenia.
- **Podział na kategorie** (domyślnie): kółko składa się z części w kolorach kategorii, w tej samej kolejności co duży zegar. Działa dla dni, miesięcy i lat, także w formularzu wpisu. Gdy wpisów jest więcej niż czasu w okresie, części dzielą całe kółko proporcjonalnie.
- **Jeden kolor:** po wyłączeniu „Kolory kategorii w kalendarzu" w Wygląd i kalendarz (`calendarRings: 'single'`) kółko ma jeden kolor.
- **Otwarcie z wybraną kategorią:** `Kalendarz` przyjmuje `category`. Ustawia ją miejsce, które otwiera kalendarz, a użytkownik nie ma do tego przełącznika. Dziś robi to podgląd kategorii i Historia, gdy wybrana jest dokładnie jedna. Każde następne miejsce, które dotyczy jednej kategorii, też ma ją przekazać. Ustawienie kolorów wtedy nie działa, bo widać tylko tę kategorię.
- Dzień, miesiąc albo rok bez wpisów nie ma kółka, nawet pustego.
- W Planie kółek nie ma.
- Jeden kolor to `--done`, na zaznaczeniu `--selink`. Puste tło kółka to `--track`.

### Stany

- **Wybrany:** pełne koło `--sel`, tekst `--selink`. Gdy kalendarz pokazuje jedną kategorię, koło i pas tygodnia mają jej kolor, a tekst i łuk `--ink-<id>`. Przy podziale na kategorie koło mieści się wewnątrz kolorowego kółka, a pas tygodnia ma kolor `--soft`. To okres oglądany w aplikacji, a przy wyborze pośrednim wybrany miesiąc albo rok. Na niższym widoku nic nie jest wtedy zaznaczone.
- **Dzisiaj, ten miesiąc, ten rok:** pogrubione, tło `--soft`, gdy nie są wybrane.
- **Przyszłość:** nieaktywna, 40% krycia, a strzałka w prawo zatrzymuje się na bieżącym okresie. W Planie przyszłość jest dostępna bez ograniczeń.
- **Lata:** zawsze 12 na stronie, pierwsza strona kończy się na bieżącym roku (2016–2027). Strzałki i przesunięcie w bok zmieniają stronę o 12 lat. Nazwa u góry to zakres lat i nie jest przyciskiem.
- **Dni z sąsiednich miesięcy:** siatka ma zawsze sześć tygodni. Dni spoza miesiąca mają 50% krycia, z kółkiem, i można je wybrać. Pas tygodnia przechodzi przez nie bez przerwy, a wtedy mają pełne krycie.

### Budowa

- Komponenty: `Kalendarz` w środku arkusza, `StopkaKalendarza` w dolnej części. Arkusz ma `tone="card"` i `grab="all"`, bez tytułu.
- Nagłówek 44 px: strzałka, nazwa ze strzałką w dół (Outfit 600, 20 px), strzałka. Pod nim 12 px odstępu do siatki.
- Arkusz ma wysokość swojej treści. Dni: sześć wierszy po 44 px (pole dotyku), koło wybranego dnia 38 px, łuk o promieniu 14,5 px i linii 3 px, więc wysokość nie zmienia się między miesiącami. Miesiące i lata są niższe: trzy rzędy po cztery kółka 72 px z odstępem 12 px. Przejście między nimi jest płynne, 260 ms, dolna krawędź stoi.
- Nazwa dnia tygodnia ma 16 px i 8 px odstępu do numerów.
- Dolna część: po lewej podpowiedź (13 px, najwyżej dwie linie), po prawej przycisk powrotu. Duży zegar z ikoną zostaje widoczny nad arkuszem.
- Podpowiedź jest zawsze: „Wybierz dzień.", „Wybierz miesiąc.", „Wybierz rok.", w tygodniu „Wybierz pierwszy dzień tygodnia.", a po wyborze pośrednim „Zamknij, żeby zobaczyć…".
- Przycisk powrotu: „Dzisiaj", „Ten tydzień", „Ten miesiąc" albo „Ten rok", zależnie od poziomu startu. Sama ramka 2 px w kolorze `--ink`, wysokość 44 px. Działa z każdego widoku i od razu zamyka arkusz.

### Ruch i gesty

- Po ostatecznym wyborze aplikacja zmienia się od razu, zaznaczenie widać 200 ms, potem arkusz zjeżdża, a zegar się przelicza.
- Przesunięcie siatki w bok działa jak strzałki w każdym widoku: od 50 px zmienia miesiąc, rok albo 12 lat, krótsze wraca.
- Przejście do wyższego widoku oddala siatkę, do niższego przybliża, strzałki przesuwają ją o 28 px. Zawsze 240 ms.
- `prefers-reduced-motion`: bez ruchu i bez opóźnienia.

### Dostępność kalendarza

- `role="dialog"` z nazwą widoku: „Wybierz dzień", „Wybierz tydzień", „Wybierz miesiąc", „Wybierz rok". Fokus wchodzi na wybrany okres, Escape zamyka, fokus wraca na datę.
- Dzień ma pełną nazwę z czasem: „Środa, 15 lipca, 17 h 20 min" albo „bez wpisów", a w podglądzie kategorii „Sport 45 min". Zmiana nagłówka i podpowiedź są w `aria-live="polite"`.
- Strzałki klawiatury przechodzą po siatce, a na jej brzegu do sąsiedniego miesiąca, roku albo 12 lat. Page Up i Page Down zmieniają okres od razu. W siatce jest jeden przystanek Tab: wybrany dzień, potem dzisiaj, potem pierwszy dostępny.

### Testy kalendarza

- Dzień, rok 2026, marzec, zamknięcie: widok miesiąca, marzec 2026.
- Dzień, rok 2026, zamknięcie: widok roku 2026.
- Tydzień, 15 lipca: 15–21 lipca, strzałka w prawo: 22–28 lipca, ikona cztery razy: zwykły tydzień z tym samym dniem.
- Miesiąc, rok 2025, lipiec: lipiec 2025 i zamknięty arkusz, bez przechodzenia do dni.
- Oglądanie poprzednich miesięcy strzałkami i zamknięcie: nic się nie zmienia.
- Formularz wpisu, „Dzień", 20 grudnia: formularz wraca z 20 grudnia i z wpisaną nazwą i czasem.
- Formularz wpisu, „Dzień", sam miesiąc, Escape: formularz bez zmian. Drugi Escape zamyka arkusz.
- Podgląd Sportu, kalendarz: dni bez Sportu nie mają kółek. Tak samo Historia z wybranym samym Sportem, a przy dwóch kategoriach kółka są jak bez filtra.
- Części kółka dnia sumują się do czasu na dużym zegarze tego dnia, a wybrany dzień dalej pokazuje swój podział.
- Wyłączone kolory kategorii: wszystkie kółka mają jeden kolor, a podgląd kategorii dalej jej kolor.
- Historia, sam miesiąc, zamknięcie: ten sam dzień. Plan: 10 lutego przyszłego roku da się wybrać, w Historii nie.

## Wybór godzin: od–do

Komponent `WyborGodzin` ma dwa warianty. Tarcza i kółka pod nią ustawiają czas co 15 minut. Nie używaj systemowego `<input type="time">` ani pól z cyframi.

| | Jedna wartość | Dwie wartości |
| --- | --- | --- |
| Co ustawia | czas trwania, od 0 do 24 h | początek i koniec |
| Props | `min`, `cat`, `onChange(min)` | `from`, `to`, `dayFrom`, `dayTo`, `cat`, `onChange(from, to)` |
| Format | minuty, 0–1440 | godziny jako tekst „HH:MM", a w bazie minuty od północy. `dayFrom` i `dayTo` to gotowe nazwy dni albo nic |
| Tarcza | zero na dole, 3 po lewej, 6 na górze, 9 po prawej | jak zegar analogowy: 12 na górze, 3 po prawej |
| Pasek | zawsze od zera do uchwytu | od początku do końca |
| Uchwyty | jeden | dwa |
| Kółka | jedna para bez podpisów: godziny 0–24 i minuty | dwie pary bez podpisów: po lewej początek, po prawej koniec |
| Tytuł okna | „Ile czasu?" | „Wybierz godziny" |

### Gdzie jest

| Miejsce | Co robi |
| --- | --- |
| Pole „Ile czasu?" (`PoleCzasu`) we wpisie, edycji i rutynie | Jedna wartość, w tym samym arkuszu. Puste pole pokazuje „Wybierz czas" i zaczyna od zera |
| Formularz wpisu w kategorii od–do | Jedno pole „Godziny" (`PoleOdDo`) otwiera wybór obu godzin w tym samym arkuszu |
| Edycja wpisu od–do | Tak samo, z godzinami wpisu |
| Nowa rutyna i edycja rutyny od–do | Tak samo, bez nazw dni tygodnia, bo rutyna nie ma daty |
| Pierwsze uruchomienie, „O której zwykle śpisz?" | Własny `BottomSheet` nad ekranem |

Pole „Godziny" (`PoleOdDo`) wygląda jak „Ile czasu?": podpis 14 px, pod nim przycisk 50 px z ikoną zegara, zakresem „23:00–7:00", długością „8 h" po prawej w `--muted` i strzałką. Gdy zakres przechodzi przez północ, pod polem jest podział na dni, np. „Środa 1 h, czwartek 7 h". W rutynie i na ekranie startowym nie ma daty, więc nie ma też podziału. Nie dziel tego na dwa pola. `PoleGodziny` z jedną godziną zostaje dla powiadomień w etapie 3.

Gdzie go nie ma:

- **Plan** zostaje z plusem i minusem co 15 minut.
- **Kalendarz, motyw dynamiczny, rutyny automatyczne** nie pytają o godzinę. Wschód i zachód liczą się same.
- **Powiadomienia** (etap 3) dostaną porę dnia. Użyj wtedy samych kółek z jednej pary, bez tarczy.

### Budowa od góry

- **Odstęp** pod tytułem: 20 px do tarczy.
- **Tarcza:** 232 px, 12 godzin na okrążenie, 60 kresek. Kierunek jest zawsze zgodny ze wskazówkami, a miejsce zera zależy od wariantu (tabela wyżej).
- **Cyfry:** dwanaście, cztery główne (co trzecia) 14 px w `--ink`, a pozostałe 12 px w `--muted`. Przy wyborze krótszym niż 12 godzin są jak na zwykłym zegarze, 1–12.
- **Miejsce zera** (na dole przy jednej wartości, na górze przy dwóch): 0 stoi tam tylko wtedy, gdy wartość to dokładnie 0. Powyżej 0 jest 12, a powyżej 12 godzin 24. Przy dwóch wartościach zero widać tylko wtedy, gdy trzymasz początek ustawiony na 0:00. Północ w zakresie od 12 godzin to zawsze 24.
- **Od 12 godzin** wszystkie cyfry, duże i małe, pokazują poprawne wartości:
  - jedna wartość: 13–23, a na dole 12 przy równych 12 godzinach i 24 powyżej,
  - dwie wartości: prawdziwa godzina, przez którą zakres przeszedł w tym miejscu ostatnio. 8:00–22:30 daje od góry 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 11. Cyfra 11 zmieni się na 23, gdy koniec ją minie.
- **Trzymany początek** (dwie wartości): od chwycenia uchwytu początku do puszczenia cyfry pokazują jego połowę doby: 1–11, gdy początek jest przed 12:00, a 13–23, gdy później. Na górze jest 0, 12 albo 24, według miejsca zera. Początek 23:00 stoi wtedy przy cyfrze 23. Gdy w trakcie minie 12:00 albo 0:00, cyfry zmieniają się od razu. Po puszczeniu wracają zwykłe 1–12. Nie dotyczy to zakresu od 12 godzin, bo ten ma już prawdziwe godziny.
- **Zmiana cyfr** następuje od razu, na razie bez animacji.
- **Dłużej niż 12 godzin:** całe koło jest w jaśniejszym kolorze kategorii (45% z `--track`), a pełnym kolorem widać tylko to, co ponad 12 godzin.
- **Odcinek** w kolorze kategorii, linia 30 px, od początku do końca, a na końcach uchwyty 24 px w kolorze `--card`. Przy jednej wartości uchwyt jest tylko na końcu.
- **Środek:** długość, np. „8 h", i „przez północ", gdy odcinek ją przekracza. Przy 24 h „cała doba".
- **Kółka:** przy jednej wartości jedna para na środku, 200 px. Przy dwóch dwie pary obok siebie, na całą szerokość: po lewej początek, po prawej koniec. Nad kółkami nie ma podpisów w żadnym wariancie. Każda ma godziny i minuty, trzy wiersze po 44 px, w pętli. Godziny są co jedną, a minuty to tylko 00, 15, 30 i 45. Wybrany wiersz stoi na jasnym polu w kolorze `--card`. Nie ma przełączania, którą godzinę zmieniasz.
- **Inna minuta:** gdy otwierany wpis ma np. 40 min albo 9:20, ta minuta zostaje na liście między kwadransami i jest wybrana, więc samo otwarcie i „Gotowe" niczego nie zmienia. Po przesunięciu całego zakresu koniec zaokrągla się do kwadransa.
- **Dni pod kółkami** są tylko wtedy, gdy odcinek kończy się następnego dnia: pod początkiem np. „czwartek", pod końcem „piątek". Liczą się z dnia zakończenia i zmieniają na bieżąco. W rutynie i na ekranie startowym nie ma daty, więc jest tylko „następnego dnia" pod końcem. Wiersz ma zawsze 20 px, żeby okno nie skakało przy przeciąganiu. Dzień pojawia się w 0,25 s i zsuwa o 6 px w dół, a znika tą samą drogą. Przy ograniczonym ruchu bez animacji.
- **Dolna część:** „Gotowe".

### Gesty

- **Jedna wartość, dotknięcie tarczy:** ustawia czas od zera do tego miejsca, do 15 minut. Gdy tarcza pokazuje 13–24, dotknięcie liczy się z drugiego okrążenia. Bez podnoszenia palca można od razu przeciągać dalej.
- **Jedna wartość, przeciąganie:** zawsze zmienia koniec paska. Zero stoi w miejscu. Zakres to 0–24 h.
- **Dwie wartości, dotknięcie tarczy poza uchwytami:** wybiera początek. To pierwsza taka godzina dnia, czyli od 0:00 do 11:45. Długość zostaje, a koniec idzie za początkiem.
- **Dwie wartości, przeciąganie od tego miejsca:** rysuje nowy zakres. Początek stoi tam, gdzie dotknięto, a koniec idzie za palcem, najmniej 15 minut.
- **Uchwyt początku** przesuwa cały zakres: długość się nie zmienia, a koniec idzie za nim. Tak samo działają kółka „Początek".
- **Uchwyt końca** zmienia tylko koniec, więc i długość. Tak samo kółka „Koniec".
- Uchwyt łapie się z odległości do 35 minut na tarczy, wygrywa bliższy, a gdy leżą na sobie, koniec. Nie skacze pod palec, tylko rusza z miejsca.
- **Pełne okrążenie:** ruch sumuje się od dotknięcia, więc czas biegnie dalej: z 11:30 na 12:30, a z 23:30 na 0:30. Rano i wieczór rozróżniają kółka, zawsze w 24 godzinach.
- **Granice dwóch wartości:** uchwyt końca zatrzymuje się 15 minut za początkiem i na pełnej dobie. Nie przeskakuje na drugą stronę.
- **Pełna doba (24 h):** oba uchwyty leżą na sobie, całe koło ma pełny kolor kategorii, a w środku jest „24 h" i „cała doba". Ruch wstecz skraca zakres od końca.
- Środek tarczy, z cyframi, nic nie robi.
- **Kółko** kręci się palcem, z natywnym rozpędem i przyciąganiem (`scroll-snap`), rolką myszy i przeciąganiem myszą. Puszczone w ruchu obraca się dalej, zależnie od prędkości, i staje na pełnym wierszu. Puszczenie po przeciągnięciu nie wybiera liczby pod kursorem. Dotknięcie sąsiedniej liczby ją wybiera. Minuty nie zmieniają godziny po przejściu przez 59.
- **Obrót kółka:** gdy wartość zmienia tarcza, dotknięcie albo klawisz, kółko obraca się do niej w 0,26 s, krótszą drogą, więc z 23 na 0 o jeden wiersz. Nie przeskakuje od razu. Przy ograniczonym ruchu bez animacji.
- Tarcza i kółka pokazują zawsze to samo. Ruch jednego przestawia drugie od razu.
- Na tarczy arkusz się nie ściąga, a strona nie przewija (`touch-action: none`).

### Zapis i zamknięcie

- „Gotowe" wpisuje wartość albo obie godziny do formularza i wraca do niego. Na ekranie startowym zamyka arkusz.
- Ściągnięcie, tło, uchwyt arkusza, Escape i „wstecz" wracają bez zmian, tak jak w kalendarzu.
- Dwie takie same godziny, także ustawione na kółkach, to zawsze pełna doba. „Gotowe" jest więc zawsze aktywne. Przy jednej wartości jest nieaktywne tylko przy zerze.
- Zmiana godzin liczy się jako zmiana niedokończonego wpisu dopiero po „Gotowe".
- Dzień zakończenia się nie zmienia. Ma własne pole w formularzu.

### Dostępność i mały ekran

- Każda para kółek to `role="group"` z nazwą „Początek" albo „Koniec", słyszalną tylko w czytniku ekranu. Fokus po otwarciu trafia na godziny początku.
- Każde kółko to `role="spinbutton"` z nazwą, np. „Koniec, godzina". Strzałki zmieniają o 1, Page Up i Page Down o 6 godzin albo 30 minut. Sama tarcza jest ukryta dla czytnika, a długość jest w `aria-live="polite"`.
- Przy ograniczonym ruchu kółka zatrzymują się bez animacji.
- Ekran 320 px: układ jest ten sam. Gdy arkusz nie mieści się na wysokość, przewija się za tytuł i dni pod kółkami, a „Gotowe" zostaje na dole.
- Zegar zawsze 24-godzinny, niezależnie od ustawień telefonu.

### Testy wyboru godzin

- Sen 23:00–7:00, uchwyt „Koniec" na 6:30: długość 7 h 30 min, kółka 06 i 30.
- Uchwyt „Początek" o godzinę dalej: z 23:00–7:00 robi się 0:00–8:00, dalej 8 h, a dni pod kółkami znikają.
- Kółko godzin „Początek" z 23 na 22: 22:00–6:00, dalej 8 h.
- Uchwyt „Początek" z 23:00 przeciągnięty o półtorej godziny za dwunastkę: 0:30, a nie 12:30.
- Dotknięcie miejsca 9 przy zakresie 8 h: 9:00–17:00. Dotknięcie 9 i przeciągnięcie do 1: 9:00–13:00.
- 8:00–22:30: jasne całe koło, pełny kolor od 8 do 10:30, w środku 14 h 30 min, na górze 12, po prawej 15, na dole 18, po lewej 21.
- 23:00–7:00, chwycony początek: cyfry 13–23 i 24 na górze. Przeciągnięty na 0:30: 1–11 i 12 na górze, a na 0:00 na górze 0. Puszczony: 1–12.
- 23:00–7:00 i 9:20–16:45: zwykłe cyfry 1–12. Od 8:00 do 20:00 i dalej: prawdziwe godziny.
- Jedna wartość: dotknięcie 3 daje 3 h, przeciągnięcie dalej o całe okrążenie 15 h i cyfry 13–24. Na dole przy 0 stoi 0, przy 15 min 12, przy 12 h 12, przy 12 h 15 min 24. Cofnięcie przed zero zatrzymuje się na 0 i wyłącza „Gotowe". Kółko godzin na 24 ustawia minuty na 00.
- Kółko minut przy „Koniec" o jeden wiersz dalej: 7:15, a „Początek" bez zmian. Tarcza przestawia uchwyt na 7:15.
- Wpis 40 min: kółko minut ma 00, 15, 30, 40, 45 i stoi na 40.
- Ściągnięcie po zmianach: pole ma stare godziny. „Gotowe": nowy zakres i długość w polu, a podział na dni pod nim się przelicza.
- „Koniec" przeciągnięty do oporu: 24 h, dwie takie same godziny, pod kółkami dwa kolejne dni. Po zapisaniu 8:00–8:00 pierwszy dzień ma 16 h, a drugi 8 h. Z pełnej doby ruch wstecz o 15 minut daje 23 h 45 min.
- Rutyna 23:00–7:00: tylko „następnego dnia" pod końcem. Wpis 9:20–16:45: pod kółkami nic.
- Przeciąganie na tarczy nigdy nie ściąga arkusza.

## Historia

Trzecia zakładka, dawniej Dziennik. Przegląd mówi, ile czasu poszło na co. Historia mówi, co i kiedy. Pokazuje wszystkie wpisy, od najnowszego.

### Budowa

- W headerze tytuł „Historia". Nie ma tu daty ze strzałkami, dużego zegara ani swipe zmieniającego dzień.
- Na górze szukanie (`PoleSzukania`), obok przycisk kalendarza, pod nimi rząd kategorii (`PastylkaFiltra`) przewijany w bok, a przy włączonym filtrze karta z sumą (`KartaHistorii`). Ta część przewija się razem z listą.
- Niżej dni jeden pod drugim (`DzienHistorii`), dzisiejszy pierwszy. Dni bez wpisów są pominięte, oprócz dzisiejszego.

### Dzień

- **Nagłówek:** kółko z podziałem dnia na kategorie, „Dziś", „Wczoraj" albo dzień tygodnia, data i suma czasu. Rok tylko przy datach z innego roku, starszych niż 60 dni.
- Nagłówek jest przyklejony pod headerem, dopóki widać wpisy jego dnia.
- Dotknięcie nagłówka otwiera ten dzień w Przeglądzie. Strzałka w headerze wraca do Historii, w to samo miejsce.
- **Wpisy** w jednej karcie, od dodanego najpóźniej: ikona kategorii, nazwa, notatka w najwyżej dwóch liniach, czas i trzy kropki. Dopiski „do 7:00" i „automatycznie" stoją przed notatką.
- Dotknięcie wpisu otwiera edycję, trzy kropki menu: edytuj, powtórz dzisiaj, zapisz jako rutynę, usuń. Działa dla każdego dnia, także po „Cofnij".
- Wpis przez północ widać w obu dniach, tak jak wszędzie.

### Przewijanie

- Najpierw 7 dni z wpisami, a następne 7 dochodzi, gdy do końca listy zostaje 500 px. Bez przycisku i bez skoku.
- Na końcu stoi „To początek Twojej historii."
- Przy długiej historii trzymaj w drzewie tylko widoczne dni, a wpisy czytaj z bazy partiami po indeksie `date`. Wzór zna tylko rok wstecz.

### Szukanie i kategorie

- Szuka w nazwie, notatce i nazwie kategorii, bez różnicy między wielkimi i małymi literami i bez polskich znaków: „spor" znajduje Sport, a „ksiazka" książkę.
- Można wybrać kilka kategorii. Dotknięta przechodzi na początek rzędu, dostaje kolor swojej kategorii i krzyżyk, a rząd wraca do początku. Ponowne dotknięcie usuwa ją z filtra i odkłada na miejsce. Pastylki przesuwają się w 0,3 s.
- Od trzech wybranych pastylki pokazują samą ikonę i krzyżyk, żeby zmieściły się obok siebie. Nazwa zostaje dla czytnika ekranu.
- Pierwsza pastylka stoi w miejscu, gdy reszta się przewija. Bez wyboru to włączone „Wszystko", po wyborze jasne „Wyczyść", które usuwa wszystkie kategorie, ale zostawia szukany tekst.
- Niewybrane stoją w kolejności z Planu, ukryte na końcu.
- Szukanie i kategoria działają razem. Zostają tylko dni z pasującymi wpisami, a kółko i suma dnia liczą tylko te wpisy.
- Nad listą stoi wtedy karta z sumą z całej historii, patrz niżej. Bez filtra karty nie ma.
- Bez wyników (`BrakWynikow`): „Nie ma wpisów „basen”" i przycisk „Pokaż wszystko", który czyści szukanie i kategorie.
- Zmiana filtra wraca na górę listy. Wejście z menu zaczyna od pełnej listy, a powrót strzałką w headerze oddaje filtr i miejsce na liście.
- Historia otwarta z podglądu kategorii ma od razu włączoną tę kategorię.

### Karta z sumą

Komponent `KartaHistorii`. Widać ją, gdy wybrana jest kategoria albo coś jest wpisane w szukanie i są wyniki.

- **Zegar** ma łuk 300° jak duży zegar i 104 px. Łuk dzieli się na kolory kategorii z wyników, od tej z największą sumą.
- **Ikony** w środku są na kołach w kolorze kategorii (`ZnakKategorii`, `solid`), więc przy kilku kategoriach służą za legendę łuku. Jedna: koło 52 px ze znakiem 32 px. Dwie: po 32 px obok siebie. Trzy: po 26 px, dwie u góry i jedna pod nimi. Od czterech: u góry dwie z największą sumą, a na dole szare koło z liczbą pozostałych, na przykład „+3". Odstęp 4 px.
- **Dwie strony:** wartość i procent. Przełącza je swipe po karcie albo dotknięcie. Przesuwa się tylko liczba z opisem, zegar i dolny wiersz stoją. Kropki pokazują stronę. Aplikacja pamięta ostatni wybór w ustawieniach (`historyPercent`).
- **Dolny wiersz:** liczba wpisów i dzień ostatniego: „201 wpisów, ostatnio dziś". Lista od wybranego dnia ma „do 12 grudnia". Noc podzielona o północy to jeden wpis.

| Co włączone | Cały łuk to | Wartość | Procent |
| --- | --- | --- | --- |
| Jedna albo kilka kategorii | suma ich planów, każda od swojego początku | „z 208 h planu" | „planu, brakuje 35 h 25 min" |
| Szukanie, wyniki z jednej kategorii | czas tej kategorii | „z 510 h tej kategorii" | „czasu tej kategorii" |
| Szukanie i wybrane kategorie | czas wybranych kategorii | „z 1050 h tych kategorii" | „czasu tych kategorii" |
| Szukanie, wyniki z kilku kategorii | cały zapisany czas | „z 7200 h całego czasu" | „całego czasu" |
| Kategorie bez planu | cały zapisany czas | „z 7200 h całego czasu" | „całego czasu" |

- Początek kategorii to pierwszy dzień z wpisem w aplikacji, a dla kategorii dodanej później dzień jej dodania albo jej pierwszego wpisu, jeśli jest wcześniejszy. Dzięki temu nowa kategoria nie ma planu za miesiące, w których jej nie było. Wzór pokazuje tylko kategorie od początku.
- Równo z planem: „planu, gotowe". Ponad plan: łuk jest pełny, a opis brzmi „planu, 25 h ekstra".
- Czas porównania od 100 h pokazuj w pełnych godzinach. Poniżej 1% pisz „<1%".
- Gdy karta się pojawia, łuk i liczba rosną od zera w 0,5 s. Po zmianie filtra liczba przelicza się od poprzedniej. Przy ograniczonym ruchu od razu.
- Na wąskim ekranie zegar maleje do 88 px, liczba do 21 px, a opis może zająć dwie linie.

### Kalendarz w Historii

- Przycisk obok szukania otwiera `Kalendarz` na poziomie dnia. Lista zaczyna się wtedy od wybranego dnia, z podpisem „Od 12 grudnia" i przyciskiem „Wróć do dziś".
- Plus zawsze dodaje do dzisiaj, także wtedy. Dzień można zmienić w formularzu.

### Pusto

- Dzisiaj bez wpisów: nagłówek „Dziś" jest zawsze, z pustym kółkiem i „0 min". Pod nim informacja, że dzień jest pusty, z tymi samymi przyciskami co w Przeglądzie, a niżej wcześniejsze dni.
- Dotyczy to tylko dzisiaj i listy bez filtra. Inne dni bez wpisów są pominięte.

### Testy historii

- Wpis dodany przed chwilą jest pierwszy na liście.
- Usunięcie ostatniego dzisiejszego wpisu zostawia nagłówek „Dziś" z informacją o pustym dniu.
- Przewijanie do końca pokazuje każdy dzień raz i kończy się zdaniem o początku historii.
- Kategoria Sport: suma na karcie równa się sumie dni. „Wyczyść" przywraca pełną listę od góry.
- Sport i Praca razem: suma, plan i liczba wpisów równają się sumie obu osobno. Usunięcie Pracy zostawia sam Sport.
- Strona z procentem zostaje włączona po zmianie filtra i po ponownym otwarciu aplikacji.
- Edycja, usunięcie i cofnięcie wpisu sprzed tygodnia zmieniają właściwy dzień.
- Dotknięty nagłówek „Wczoraj" otwiera wczoraj w Przeglądzie, a strzałka wraca do Historii z tym samym filtrem i od tego samego dnia.
- Wybrana sama Praca, plus: tylko rutyny Pracy, a bez nich formularz z Pracą, oba z dzisiejszą datą. Lista od 12 grudnia, plus: też dzisiaj. Dwie kategorie, plus: zwykłe okno.
- Noc 23:00–7:00 zwiększa liczbę wpisów o jeden, choć widać ją w dwóch dniach.

## Plan: lista i ustawianie

Lista pokazuje plan, a zmienia się go w arkuszu. Dzięki temu lista się mieści, a plan tygodnia nie myli się z tym, co było naprawdę.

### Lista

- `WierszPlanu`, 94 px, cały jest jednym przyciskiem: znak kategorii, nazwa, godziny dziennie i strzałka, pod spodem `PasekDni`.
- Kolejność listy to priorytety. Numeru i strzałek na liście nie ma.
- **Stały tydzień:** zawsze siedem dni, od pierwszego dnia tygodnia z ustawień. To szablon, więc nie zmienia się razem z dniem oglądanym u góry.
- Kółko to część doby, którą zajmuje kategoria: 8 h to jedna trzecia kółka. Dzień bez planu ma samą nazwę, przygaszoną, bez kółka.
- Dla czytnika ekranu wiersz ma nazwę: „Sport, 1 h, wt, cz, so, nd, priorytet 4. Ustaw plan". Kółka są ukryte.
- Ukryte kategorie są pod listą, pod nimi „Dodaj kategorię".

### Arkusz

- `BottomSheet` z nazwą kategorii i podpisem „Plan tygodnia", w środku `UstawieniaPlanu`. Otwiera go wiersz listy, łuk na zegarze w Planie i wiersz „Plan" w podglądzie kategorii.
- **Godziny dziennie:** plus i minus po 15 minut, od 15 min do 24 h. Pod spodem dni słowami.
- **W które dni:** `WyborDni`. Zostaje co najmniej jeden dzień.
- **Priorytet:** „4 z 6" i dwie strzałki. Lista pod spodem zmienia się od razu. Pierwsza i ostatnia pozycja wygaszają swoją strzałkę.
- **Wpisuję:** Długość albo Od–do.
- **Edytuj kategorię** zamyka arkusz i otwiera formularz. **Ukryj kategorię** zamyka arkusz i pokazuje „Ukryto: Sport". Ostatniej widocznej nie da się ukryć.
- Wszystko zapisuje się od razu i działa od dzisiaj. Nie ma przycisku „Zapisz".

### Jak było, ostatnie 7 dni

- Osobna część na dole arkusza, za linią. Pokazuje wpisy, a nie plan, dlatego ma daty zamiast samych dni tygodnia, a ostatni dzień to „dziś".
- Kółko to czas względem planu z tego dnia, pełne od planu w górę. Dzień bez wpisu nie ma kółka. W dniu bez planu skalą jest zwykły plan dnia.
- Po prawej suma z siedmiu dni.
- Nie pokazuj tych kółek na liście, bo wyglądałyby jak plan.

### Testy planu

- Zmiana pierwszego dnia tygodnia przestawia kółka na liście i dni w arkuszu.
- Plus w arkuszu zmienia wiersz na liście, duży zegar w Planie i kółka tygodnia, ale nie wczorajszy dzień w „Jak było".
- Wiersz „Plan" w podglądzie Sportu otwiera Plan z arkuszem Sportu.
- Ekran 320 px: wszystkie dni i przełącznik mieszczą się bez przewijania w bok.

## Mapa roku: dni w podglądzie kategorii

Dwa widoki tych samych danych, tylko w podglądzie kategorii w zakresie roku. Mapy wszystkich kategorii naraz nie ma, bo za bardzo komplikowała widok.

### Miejsce

- W roku podgląd ma pięć widoków i pięć kropek: lista, mapa miesięcy, tarcza roku, wykres, podsumowanie. Zmienia je swipe po danych albo dotknięcie kropek.
- Dzień, tydzień i miesiąc mają trzy widoki, bez map. Po zmianie zakresu zostaje ten sam widok. Gdy była to mapa albo tarcza, otwiera się wykres.

### Kolor

- Jeden kwadrat to jeden dzień, w kolorze kategorii. Im więcej czasu względem planu z tego dnia, tym mocniejszy kolor.

| Poziom | Czas | Kolor |
| --- | --- | --- |
| 0 | brak wpisu | `--soft` |
| 1 | do połowy planu | 38% kategorii, reszta `--card` |
| 2 | od połowy do planu | 64% kategorii |
| 3 | plan albo więcej | 100% kategorii |
| przyszłość | jeszcze nie było | `--soft`, 45% krycia |

- W dniu bez planu skalą jest zwykły plan dnia. Wpis od–do liczy się w dniu zakończenia.
- Legenda „mniej, więcej" jest zawsze pod mapą.

### Mapa miesięcy

- `MapaMiesiecy`: 12 wierszy po 28–31 dni, tytuł „Dzień po dniu". Kolumna to dzień miesiąca, więc łatwo znaleźć datę. Kwadrat 7,6 × 14 px, odstęp 1,7 i 3,1 px.
- Pod spodem po lewej liczba dni z wpisem.

### Tarcza roku

- `TarczaRoku`, tytuł „Rok na tarczy". Rok biegnie zgodnie z ruchem wskazówek, styczeń zaczyna na górze.
- Promień to tydzień, a siedem pierścieni to dni tygodnia. Pierwszy dzień tygodnia z ustawień jest na zewnątrz.
- W środku liczba dni z wpisem.

### Budowa i dostępność

- Rysuj jako SVG: po jednej ścieżce na poziom, nie 365 elementów. Poziomy licz raz na kategorię i rok, od nowa dopiero po zmianie wpisów albo planu.
- Mapa skaluje się do szerokości karty. Dni nie są przyciskami, bo są za małe na palec. Dzień wybiera się w kalendarzu.
- Dla czytnika ekranu to jeden obraz: „Sport, 2026: 200 dni z wpisem".

### Testy mapy roku

- Rok przestępny ma 366 dni, a 29 lutego jest na mapie i na tarczy.
- Liczba dni jest taka sama na obu widokach.
- Bieżący rok: dni po dzisiejszym są jaśniejsze.
- Mapa otwarta w roku, zmiana na miesiąc: wykres. Powrót do roku: wykres.

## Otwarte decyzje i rzeczy na później

Nie rozstrzygaj ich samodzielnie. Gdy któraś blokuje pracę, zapytaj.

- **Miejsce wersji testowej:** adres z HTTPS, potrzebny dopiero w kroku 7.
- **Dzień nowego wpisu w Historii:** na razie zawsze dzisiaj. Do rozważenia: dzień wybrany w kalendarzu, gdy lista od niego się zaczyna.
- **Godziny popołudniowe na tarczy:** dziś dotknięcie tarczy z dwiema godzinami zawsze wybiera godzinę przed południem. Do rozważenia: ta z dwóch godzin, która jest bliżej obecnego początku. Zbuduj to jako osobną funkcję, żeby łatwo ją podmienić.
- **Koniec w przyszłości:** dziś można zapisać na dzisiaj godziny, które jeszcze nie minęły, bez żadnej informacji. Do rozważenia: spokojny napis pod kółkami, np. „za 1 h 17 min", bez blokady.
- **Wibracja przy skoku tarczy** co 15 minut: odłożona, nie dodawaj jej.

## Dostępność

Pole dotyku co najmniej 44 px. Widoczny fokus z klawiatury: reguła `:focus-visible` w `chrono-tokens.css`. Odstępy bierz ze zmiennych `--space-*`. Arkusze i dialogi: fokus do środka, Escape zamyka, fokus wraca. Toast jako `role="status"`. Kategoria zawsze z ikoną, nie samym kolorem. `prefers-reduced-motion` wyłącza przesuwanie. Uwzględnij `env(safe-area-inset-*)`. Rozmiary tekstu zapisz w `rem`, żeby działało powiększanie czcionki. Przy 200% nic nie może się ucinać. Wzór ma 390 px szerokości, układ ma działać od 320 px (`MalyEkran`), a na szerokim ekranie stać wyśrodkowany w kolumnie do 480 px.

## Kolejność pracy

1. Szkielet projektu, tokeny, fonty.
2. Czyste funkcje z testami: `fmt`, zakresy dat, plan okresu, podział nocy, długość i przesuwanie zakresu godzin, cyfry na tarczy wyboru, `inkOn`, łuki, `sunTimes`.
3. Baza i ustawienia.
4. Komponenty: najpierw `BottomSheet`, `DuzyZegar`, `Kalendarz` i `WyborGodzin`, bo korzysta z nich reszta.
5. Ekrany: pierwsze uruchomienie, Przegląd, podgląd kategorii z mapą roku, formularz, Historia, Plan, Rutyny, edytor kategorii, ustawienia.
6. Swipe, zakresy, stany, automatyczne rutyny.
7. PWA i test na telefonie. Instalacja i praca offline wymagają adresu z HTTPS. Przed tym krokiem zapytaj właściciela, gdzie opublikować wersję testową. Własna domena nie jest potrzebna.

Po każdym kroku uruchom testy i `npm run build`. Na etapie 1 się zatrzymaj: etap 2 wymaga kont i decyzji właściciela.

## Gotowe, gdy

- Nowy użytkownik przechodzi pierwsze uruchomienie, także przez „Pomiń", i trafia na pusty dzień. Kroki nie pokazują się drugi raz.
- Wpis dodany, zamknięta i ponownie otwarta aplikacja: wpis jest na miejscu.
- Działa w trybie samolotowym po pierwszym otwarciu.
- Suma dużego zegara dnia równa się sumie tego dnia w Historii.
- Historia przechodzi testy ze swojej części.
- Po nocy 23:00–7:00 mały zegar Snu pokazuje 8 h, a duży liczy dziś 7 h.
- Aplikacja nieotwierana trzy dni uzupełnia automatyczne wpisy z tych dni, każdy raz.
- Usunięty automatyczny wpis nie wraca po ponownym otwarciu.
- Zmiana planu nie zmienia zegarów z wczoraj.
- Każde okno z wyborem albo formularzem używa `BottomSheet` i przechodzi testy z części „Bottom sheet".
- Test `inkOn` dla całej palety w obu motywach: kontrast tekstu z tłem co najmniej 4,5.
- Kalendarz przechodzi wszystkie testy z części „Kalendarz: wybór daty", a wybór godzin testy ze swojej.
- Formularz wpisu: własna nazwa zostaje po zmianie kategorii, a podpowiedź „Sen nocny" zmienia się na „Skupienie" po wybraniu Pracy.
- Sobota nie pokazuje karty Pracy, gdy Praca jest zaplanowana pn–pt.
- Wpis dodany o 23:30 trafia na właściwy dzień.
- Zmiana czasu w marcu i październiku nie przesuwa dni.
- Odmowa zgody na lokalizację niczego nie psuje.
- Oba motywy zgadzają się z tablicami w projekcie.
- Eksport CSV otwiera się poprawnie z polskimi znakami (UTF-8 z BOM).
- Kopia zapasowa wczytana na czystej przeglądarce odtwarza kategorie, wpisy, plan, rutyny i ustawienia.
- Własna kategoria dodana, zmieniona i usunięta z przeniesieniem wpisów: suma dnia się nie zmienia.
- Sen 23:00–7:00 widać w obu dniach, a zmiana jednej części zmienia cały wpis.
- Zmiana kategorii rutyny nie zmienia już dodanych wpisów.
- Kategoria dodana z Rutyn jest od razu przypisana rutynie i widoczna w Planie.
- Cofnięcie z formularza kategorii otwartego w Rutynach wraca do okna „Zmień kategorię".
- Liczba kropek w podglądzie równa się liczbie widocznych kategorii, a ikona stoi na miejscu oglądanej i zmienia się po swipe.
- Zegar w Planie zmienia się od razu po plusie, minusie i zmianie dni.
- Przy swipe data i strzałki nie ruszają się z miejsca, w żadnej zakładce.
- Duży zegar, Plan i mapa roku przechodzą testy ze swoich części.
- Wpisana nazwa i czas, zamknięcie, plus: wszystko wraca. Plus w podglądzie innej kategorii: czysty formularz.
- Podgląd kategorii z rutyną, plus: tylko jej rutyny. Bez rutyny: formularz z tą kategorią.
- Swipe na zegarze w podglądzie zmienia dzień, a nazwa i opis nie ruszają się z miejsca. Swipe na nazwie zmienia kategorię i zostawia dzień. Swipe na danych zmienia tylko ich widok.
- Header zostaje na górze po przewinięciu każdego ekranu.
- Swipe na kategoriach w Przeglądzie zmienia tylko ich widok i nie otwiera podglądu.
- Plan 8 h: 7 h 55 min daje „z 8 h", 8 h „gotowe", a 8 h 5 min „ekstra".
- Przy zmianie kategorii w podglądzie duży zegar i sekcja z danymi nie ruszają się z miejsca.
- Przy zmianie dnia w Przeglądzie i podglądzie karty nie ruszają się z miejsca, a ich liczby zmieniają się razem z datą. Nic przy tym nie miga.
