# Chrono: specyfikacja pierwszej wersji

Aplikacja do ręcznego wpisywania, na co poszedł czas w ciągu dnia. Działa jak licznik kalorii, tylko dla godzin. To narzędzie, a nie strażnik: bez stopera, bez punktów, bez poganiania.

## Gdzie szukać wzoru

| Plik | Do czego |
| --- | --- |
| `Main.dc.html` | Cała aplikacja: układ ekranów i logika (przesuwanie dni, zakresy, wschód i zachód, walidacja) |
| `chrono-tokens.css` | Kolory, fonty, zaokrąglenia, jasny i ciemny motyw. Skopiuj bez zmian |
| `PoraDnia` | Kropka godziny na łuku doby; animacje `chrono-blask`, `chrono-polysk` i kolory w `chrono-tokens.css` |
| `DuzyZegar`, `MalyZegar` | Geometria łuków: funkcje `pt` i `arc`, stałe `BIG`, `SKY`, `SMALL` |
| Strona „Kalendarz" (pliki `Kal…`), komponenty `Kalendarz`, `KomorkaDnia` | W pracy, jeszcze nie w eksporcie (część „Kalendarz: wybór daty") |
| Pozostałe komponenty (strona „Komponenty") | Jeden plik `.dc.html` to jeden komponent Reacta o tej samej nazwie i podobnych propsach |
| `DS01`–`DS08`, `DS12`, `DS13` | Design system pierwszej wersji: opisy, stany, ikony, podgląd kategorii i ruch |
| `DS09`–`DS11` | Komponenty przyszłych ekranów: raporty, kalendarz, historia, cele, plan płatny, znajomi. Nie buduj ich w etapie 1, oprócz `KomorkaDnia` z `DS09` oraz `WyborIkony` i `WyborKoloru` z `DS10` |
| Strona „Demo" (`PoraDniaPodglad`) | Ruchome pokazy do oglądania. Nie są częścią aplikacji |
| Strona „Dokumentacja" (pliki `Dok…`) | Założenia, zasady i decyzje opisane dla ludzi. Nie jest częścią aplikacji. Przy różnicy obowiązuje ten plik |
| Strona „Specyfikacja dla agenta" (pliki `Spec…`) | Ten plik w wersji do czytania na ekranie. Czytaj plik, nie tablice |
| Pozostałe tablice | Ten sam `Main` w konkretnym stanie, do porównania wyglądu |
| `icon.svg` | Ikona aplikacji |

Pliki `.dc.html` to wzór, a nie kod do importu. `{{nazwa}}` pochodzi z `renderVals()`, `<sc-if>` to warunek, `<sc-for>` to pętla, `<dc-import name="X">` to komponent X, `on-press` to prop `onPress`. Nie przenoś `support.js`, danych przykładowych (`TODAY`, `sample`), stanów pokazowych (`SHOWN`, `stan`) ani propsów `pora`, `drag` i `przewin`.

## Marka

Nazwa: Chrono. Znak: `ZnakChrono`, ikona aplikacji: `icon.svg`. PNG 192, 512, maskable i 180 px wygeneruj z `icon.svg`. Nagłówki, liczby i nazwa: Outfit, reszta: Manrope.

## Technologia

Ustalona: Vite, React, TypeScript, PWA (`vite-plugin-pwa`), Dexie (IndexedDB), `lucide-react` tam, gdzie ikona wygląda tak samo, Vitest. Fonty Outfit i Manrope z paczek `@fontsource`, żeby działały bez internetu. Style: CSS Modules i zmienne z `chrono-tokens.css`.

## Etap 1: wersja do testów na telefonie

Wszystko lokalnie, bez serwera i bez konta. Wzorem są tablice ze strony „Aplikacja", poza grupami „Na później", oraz `Main` z propsem `wersja="{{ 1 }}"`.

0. **Pierwsze uruchomienie** (`Start`, `StartKategorie`, `StartSen`): dwa kroki, pokazują się raz. Krok 1: wybór kategorii i godzin, można dodać własną. Wyłączona kategoria jest ukryta, a nie usunięta. Krok 2: godziny snu, z których powstaje rutyna „Sen nocny" i plan Snu. Przełącznik „Dodawaj sen automatycznie" jest włączony na start. Gdy Sen jest wyłączony, kroku 2 nie ma. „Pomiń" w kroku 1 zostawia wartości domyślne i kończy, „Pomiń ten krok" w kroku 2 zachowuje wybór z kroku 1. Potem pusty dzień (`PierwszyDzien`) z podpowiedzią „Dotknij plusa i dodaj pierwszy wpis". Znika po pierwszym wpisie, osobnego samouczka nie ma.

1. **Przegląd:** duży zegar, pasek doby, kategorie w kolejności priorytetów. Kategorie mają trzy widoki, z tytułem i kropkami jak w podglądzie (`NaglowekWidoku`): **Kategorie** to małe zegary (`KartaKategorii`), **Postęp** to paski do planu (`WierszPostepu`, `PrzegladPostep`), a **Ostatnie 7 dni** to wykresy z sumą i podpisami dni (`KartaWykresu`, `PrzegladWykresy`). W tych dwóch widokach każda kategoria ma osobny kafelek na całą szerokość, jeden pod drugim, co 10 px. W dłuższym okresie trzeci widok pokazuje dni, tygodnie albo miesiące. Zmienia je swipe po kategoriach albo dotknięcie kropek. Ostatnio wybrany widok zapamiętaj na urządzeniu. Z każdego widoku dotknięcie kategorii otwiera podgląd, a zegar wyrasta z jej ikony albo małego zegara.
   **Podgląd kategorii** (`KategoriaDzien`, `KategoriaWykres`, `KategoriaLiczby`, `KategoriaTydzien`, `KategoriaRok`): dotknięty mały zegar rośnie do dużego, a duży zmniejsza się, wlatuje w strzałkę cofania po lewej stronie headera i zostaje wokół niej jako pierścień. Strzałka wraca do wszystkich kategorii. Pod spodem: nazwa, opis, ile zostało do planu i priorytet (`NazwaKategorii`), dane w trzech widokach i plan. **Widoki danych** (`NaglowekWidoku`): lista (wpisy dnia albo najczęstsze czynności), wykres i podsumowanie (średnia, tydzień oglądanego dnia). Zmienia je swipe po danych albo dotknięcie trzech kropek obok tytułu. Podgląd otwiera się zawsze na liście, a wybrany widok zostaje przy zmianie dnia i kategorii. Edycję kategorii otwiera wiersz „Edytuj kategorię" na dole, pod planem, a także dotknięcie środka zegara albo nazwy. Przy nazwie nie ma ikony. Działa dla dnia, tygodnia, miesiąca i roku. Swipe na dacie i zegarze zmienia dzień, tydzień, miesiąc albo rok, tak jak w Przeglądzie, a kategoria zostaje. Swipe na nazwie i opisie przechodzi do następnej kategorii w kolejności z Planu (`order`), w pętli, z pominięciem ukrytych, a okres zostaje. Escape wraca.
2. **Zmiana dnia:** swipe i strzałki przy dacie. Nie da się wejść w przyszłość.
3. **Zakres z ikony na dużym zegarze:** dzień, tydzień, miesiąc, rok. **Kalendarz z daty nad zegarem** (`Kalendarz`): konkretny dzień, tydzień, miesiąc albo rok. „Przegląd" w menu wraca do dzisiejszego dnia.
4. **Okno dodawania** (`DodawanieStale`, `Dodawanie`): na górze przełącznik „Rutyny" i „Inny wpis". Rutyny to krótka lista, „Inny wpis" to formularz: kategoria, nazwa, podpowiedzi, długość albo godziny od–do (zależnie od typu kategorii), dzień, notatka. Dodawanie i edycja, także przeniesienie wpisu na inny dzień.
5. **Dziennik** (`Wpisy`, `DziennikPusty`): na górze data i duży zegar dnia, takie same jak w Przeglądzie, ze strzałkami przy dacie i swipe, dotknięcie daty otwiera `Kalendarz`, niżej wpisy pogrupowane według kategorii (`GrupaWpisow`), menu wpisu (edytuj, powtórz dzisiaj, usuń z możliwością cofnięcia).
6. **Plan** (`Plan`, `PlanDni`, `PlanUkryte`): na górze ta sama nawigacja i ten sam duży zegar co w Dzienniku, tu z zaplanowanymi godzinami, niżej godziny i priorytet każdej kategorii. Dotknięcie nazwy rozwija dni planu (`WyborDni`), typ kategorii i ukrywanie oraz „Edytuj", naraz otwarta jest jedna. Ukryte kategorie są na dole, pod nimi przycisk „Dodaj kategorię".
   **Własne kategorie** (`NowaKategoria`, `UsuwanieKategorii`, `PlanWlasne`, `WlasneKategorie`, `KategoriaWlasna`, `FormularzWlasne`): dodawanie, edycja i usuwanie, szczegóły w Regułach.
7. **Rutyny** (`StaleWpisy`, `StalePuste`, `StalyNowy`, `StalyEdycja`): czwarta zakładka. Lista rutyn, kolejność, dodawanie do dzisiaj i automatyczne dodawanie w wybrane dni.
8. **Ustawienia (koło zębate po prawej stronie headera):** Wygląd i kalendarz, Twoje dane (CSV, kopia zapasowa, wczytanie kopii, usunięcie wpisów), Pomoc, Zainstaluj na telefonie.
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
  weekStart: 0 | 1;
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

Ustawienia domyślne: motyw systemowy, tydzień od poniedziałku.

## Reguły

- **Kategoria i wpis** to dwa poziomy i nigdy nie wyglądają tak samo:
  - **Kategoria** (np. Sport) odpowiada na pytanie „na co idzie czas". Ma kolor, ikonę, plan i priorytet. Tworzy się ją i zmienia tylko w Planie. Wszędzie ma pełne, kolorowe kółko z ikoną.
  - **Wpis** (np. Bieganie, 45 min) to zapisany czas. Zawsze należy do jednej kategorii. Tworzy się go plusem, a ogląda w Dzienniku. Nie ma własnego koloru.
  - **Rutyna** to szablon wpisu. Mieszka w zakładce Rutyny i też należy do kategorii.
- **Dziennik grupuje wpisy** (`GrupaWpisow`): nagłówkiem jest kategoria, pod nią leżą jej wpisy w kolejności dodania. Kategorie idą w kolejności z Planu, bez wpisów się nie pokazują. Suma w nagłówku pojawia się od dwóch wpisów.
- **Formularz** ma podpisane pola: „Kategoria", „Nazwa wpisu", czas i dzień. Nazwa może zostać pusta, wtedy wpis nazywa się „Bez nazwy". Nigdy nie wpisuj tam nazwy kategorii.
- **Słowa:** zawsze „kategoria" i „wpis", nigdy „aktywność".
- **Plan** to szablon tygodnia: godziny i dni osobno dla każdej kategorii. Nie ma planu na konkretną datę, więc edycja zawsze zmienia cały szablon. Nawigacja na górze wybiera dzień, a duży zegar pokazuje, co jest na niego zaplanowane: łuki kategorii, suma i podpis „zaplanowane" (od 24 h „plan na całą dobę" i ciemna tarcza). Liczy się z obecnego szablonu, także dla minionych dat, i zmienia się od razu przy każdej zmianie godzin, dni albo ukryciu kategorii. Ile wpisano, pokazują Przegląd i Dziennik.
- **Wspólna górna sekcja:** w Dzienniku i Planie jest zawsze taka sama, zbuduj ją jako jeden komponent. Każda zmiana dotyczy obu zakładek. Ma `NawigacjaDaty` i `DuzyZegar`, ułożone jak w Przeglądzie. Różni się tylko treść zegara: w Dzienniku wpisany czas, w Planie zaplanowany. Dotknięcie daty otwiera `Kalendarz`. Wybrany dzień jest wspólny dla obu zakładek. W przyszłe dni można wejść tylko w Planie, a po przejściu do Dziennika wraca wtedy dzisiaj.
- **Kalendarz** otwiera się z daty nad zegarem w Przeglądzie, podglądzie kategorii, Dzienniku i Planie. Wszystkie zasady są w części „Kalendarz: wybór daty".
- **Dzień w Dzienniku i Planie:** Strzałki przy dacie i swipe zmieniają dzień. Przesuwa się sam zegar. Lista w Dzienniku zmienia się od razu po puszczeniu palca: wpis o tej samej nazwie i suma kategorii przeliczają czas (`CzasWpisu`), nowe wpisy pojawiają się, a stare gasną (`swapLog`, 200–260 ms). Wysokość grup przechodzi płynnie (300 ms). Tu zegar nie reaguje na dotknięcie.
- **Plan okresu:** suma planu z dni okresu, w których kategoria jest zaplanowana.
- **Zmiana planu** działa od dzisiaj. Zapisz nowy rekord `Plan` z `from`, a druga zmiana tego samego dnia nadpisuje go. Każdy dzień liczy się z planu, który wtedy obowiązywał.
- **Dzień bez planu:** kategoria nie ma tego dnia karty. Pod kartami stoi „Bez planu na ten dzień: Praca, Rozwój". Gdy ma wpis, karta jest, z podpisem „ekstra", a jej skala to zwykły plan dnia.
- **Cel przy wpisie od–do:** do planu, średniej, wykresu i małego zegara cały wpis liczy się w dniu zakończenia. Noc 23:00–7:00 daje więc od rana 8 h z 8 h. O północy dzieli się tylko na dużym zegarze i w Dzienniku.
- **Średnia:** suma podzielona przez liczbę dni od pierwszego wpisu w aplikacji, najwyżej 30, z podpisem „Średnio, 12 dni". Porównanie z wcześniejszymi 30 dniami dopiero po 60 dniach.
- **Kafelek tygodnia** pokazuje tydzień, do którego należy oglądany dzień: „Ten tydzień" albo „Tydzień od 7 gru".
- **Dzień nowego wpisu:** w dniu i w Dzienniku oglądany dzień. W tygodniu, miesiącu i roku dzisiaj, a dla minionego okresu jego ostatni dzień. W Planie i Rutynach dzisiaj. Gdy to nie dzisiaj, okno i toast mówią, który to dzień.
- **Miesiąc i rok** pokazują pełne godziny. Poniżej godziny zostają minuty. Cały widok roku liczy w dniach od pełnej doby w górę: duży i małe zegary, postęp, wykresy, plan, „Jeszcze… do planu” i „Na co poszło najwięcej”. Dzień to 24 h, nie dzień roboczy. Do 10 dni z jednym miejscem po przecinku („2,5 dnia”), potem całe („257 dni z 365 dni”). Poniżej doby zostają godziny. W podsumowaniu średnia dzienna i „Ten tydzień” zostają w godzinach, bo dotyczą dnia i tygodnia.
- **Ikona na dużym zegarze** pokazuje zakres: dzień `sun` albo `sen`, tydzień `week` (jeden pasek), miesiąc `month` (kropki dni), rok `year` (pełna kartka). W podglądzie to ikona kategorii. Dotknięcie, pole 48 px: w Przeglądzie następny zakres (dzień, tydzień, miesiąc, rok i od nowa), w Dzienniku i Planie powrót do dziś, gdy oglądany jest inny dzień. Dopóki dzień, od którego zaczęto, leży w oglądanym okresie, powrót do dnia prowadzi do niego.
- **Duży zegar:** 24 h, 168 h, godziny miesiąca albo roku. Kolejność łuków jest stała: sześć kategorii na start (sen, praca, rozwój, sport, regeneracja, obowiązki), potem własne w kolejności dodania. Priorytet jej nie zmienia. Wcześniejszy łuk przykrywa początek następnego.
- **Tarcza doby:** cienki łuk wewnątrz dużego zegara, północ na dole, południe na górze, z przerwą na ikonę. Gruby łuk na zewnątrz to suma godzin, a nie pora. Tylko w widoku dnia. Znacznik godziny (`PoraDnia`) i ikona słońca albo księżyca tylko dziś. To błyszcząca kropka bez rysunku: od wschodu do zachodu bursztynowa z ciepłą poświatą, w nocy w jasnym motywie srebrna ze srebrną poświatą, w ciemnym lawendowa z lawendową. Każdy motyw ma własne kolory słońca i księżyca, celowo ich nie ujednolicamy; kolor przechodzi w 0,7 s. Razem z nią ikona na dole zegara zmienia się ze słońca w księżyc i odwrotnie: stara obraca się, maleje i gaśnie, nowa robi to samo w drugą stronę. Tak samo, w 0,5 s, przechodzi w ikonę nowego zakresu; łuk doby i kropka wtedy łagodnie gasną, a suma i wypełnienie dużego zegara się przeliczają. Przy przesunięciu dnia wjeżdża gotowy zegar. Po wybraniu dnia w kalendarzu zegar stoi i w 0,5 s przelicza sumę, wypełnienie oraz długość dnia i nocy na łuku doby. Poświata oddycha, a połysk co kilka sekund lekko się wzmacnia; oba tylko między 50% a 75% siły, bez wygaszania. Przy ograniczonym ruchu w systemie animacje stoją. Znacznik porusza się tylko po łuku o promieniu 87 px (`SKY`), więc nie nachodzi na gruby łuk ani na ikonę. O północy nie przeskakuje przerwy w łuku: w 0,9 s chowa się za ikoną na dole i wychodzi po drugiej stronie. Od południa do południa następnego dnia pokazuje to tablica „Pora dnia przez całą dobę” na stronie „Demo”. Wschód i zachód liczy `sunTimes(data, miejsce)`.
- **Miejsce:** domyślnie Warszawa, do zmiany w Wygląd i kalendarz: lista miast (`CITIES`) albo lokalizacja telefonu. O zgodę pytaj dopiero po włączeniu przełącznika, nigdy przy starcie. Zapisz współrzędne zaokrąglone do 0,1 stopnia, tylko na telefonie. Odczytaj je ponownie przy otwarciu aplikacji, najwyżej raz dziennie. Po odmowie przełącznik wraca, a zostaje ostatnie miasto. Gdy słońce nie wschodzi albo nie zachodzi (daleka północ), pokaż cały pasek jako noc albo dzień.
- **Mały zegar** zapełnia się do 100% i dalej się nie przepełnia.
- **Bez limitu doby:** kilka rzeczy można robić naraz i każda liczy się w całości, więc dzień i plan mogą mieć ponad 24 h. Żadnych ostrzeżeń ani blokad. Podpis zegara do 24 h to „z 24 h", od 24 h „cała doba". Zegar jest wtedy pełny, a kategorie dzielą go proporcjonalnie (`cap = max(okres, suma)`). Tak samo w tygodniu, miesiącu i roku. Wpisy się nie łączą i nic nie jest odejmowane.
- **Typ kategorii:** `czas` (sama długość, domyślnie) albo `od-do` (godzina początku i końca, na start tylko Sen). Zmienia się w Planie, w rozwiniętym wierszu: „Wpisuję: Długość / Od–do" (`PlanTyp`). Formularz pyta tylko o pola swojego typu: długość i dzień albo „Od", „Do" i dzień zakończenia (`WpisOdDo`, `PoleOdDo`). Zmiana typu nie rusza starych wpisów, a edycja otwiera wpis w tym typie, w którym powstał. Godziny podpowiadają się z ostatniego wpisu tej kategorii, dla snu na początek 23:00–7:00.
- **Własne kategorie:** najwyżej 10 razem z ukrytymi (`MAX_CATS`), bo tyle jest kolorów. Ekran `NowaKategoria`: podgląd zegara na żywo, nazwa, kolor (`WyborKoloru`), ikona (`WyborIkony`), sposób wpisywania, plan i dni (`WyborDni`). Wymagana jest tylko nazwa. Reszta ma wartości na start: pierwszy wolny kolor i ikona, długość, 1 h, codziennie. Kolory i ikony zajęte przez inne kategorie są nieaktywne, a czytnik ekranu mówi, przez którą. Błędy: „Wpisz nazwę.", „Masz już kategorię o tej nazwie.". Przy limicie toast „Masz już 10 kategorii. Usuń którąś, żeby dodać nową". Nowa kategoria trafia na koniec kolejności. Kategorie na start edytuje się i usuwa tak samo.
- **Kolor kategorii w kodzie:** paleta to `--c-*`. Na głównym elemencie aplikacji ustaw dla każdej kategorii `--cat-<id>`, `--ink-<id>`, `--goal-<id>`, `--goal-on-<id>` i `--accent-<id>` (wzór w `look`). Śliwka jest ciemna, więc ma własne wartości z końcówką `-sliwka` i jasną ikonę. Komponenty dostają `cat` (kolor) i osobno `icon`.
- **Usuwanie kategorii** (`UsunKategorie`): z ekranu edycji. Gdy ma wpisy, do wyboru jest ukrycie (wyróżnione), przeniesienie wpisów i rutyn do innej kategorii albo usunięcie razem z nimi. Bez wpisów samo potwierdzenie. Wszystko w jednej transakcji. Ostatniej widocznej kategorii nie da się usunąć ani ukryć.
- **Podpowiedzi nazw:** najwyżej trzy. Najpierw ostatnio użyte nazwy z 30 dni, potem przykładowe z `ideas`. Własna kategoria bez wpisów nie podpowiada nic.
- **Wpis przez północ** (`OdDoWieczor`, `OdDoRano`): gdy „od" jest późniejsze niż „do", wpis zaczął się dzień wcześniej. Nie pytaj o datę początku. Zapisz go raz, w dniu zakończenia, z `from` i `to` w minutach. Dziel dopiero przy liczeniu i wyświetlaniu: pierwszy dzień dostaje `1440 − from`, drugi `to`. Widać go w obu dniach, z dopiskiem „od 23:00" i „do 7:00". Edycja i usunięcie dowolnej części dotyczą całego wpisu. Równe godziny to błąd. W noc zmiany czasu licz prawdziwą długość. Rutyna może mieć `from` i `to`, wtedy sen dodaje się jednym dotknięciem.
- **Pełna doba** (`PelnaDoba`): gdy suma okresu osiągnie jego długość (24 h, 168 h i dalej), środek dużego zegara płynnie zmienia kolor na `--done` w czasie `--move`, a podpis na „cała doba", „cały tydzień", „cały miesiąc" albo „cały rok". Bez okienek, dźwięku i punktów. Tekst na tarczy ma wtedy kolor `--done-ink`.
- **Cel osiągnięty** (`CeleOsiagniete`, `CelKategorii`): gdy czas kategorii jest równy planowi albo większy, tarcza jej zegara, małego i dużego w podglądzie, wypełnia się jasnym odcieniem tej kategorii: `color-mix(kolor kategorii --goal, --card)`, dla snu `--goal-sen`. Duży zegar w podglądzie stoi na kolorowym tle, więc ma mocniejsze `--goal-on` i `--goal-on-sen`. Drugi tekst na tarczy ma kolor `--ink`. Po przekroczeniu nic więcej się nie zmienia. Granat `--done` jest zarezerwowany dla pełnej doby.
- **Czas zero:** błąd „Wpisz, ile to trwało." Godziny do 24, minuty do 59, jeden wpis najwyżej 24 h.
- **Zapis czasu:** „1 h 10 min", „45 min", „8 h". Nigdy samo „1 h 10".
- **Strzałki** są tylko przy dacie i zawsze zmieniają czas. Prawa jest wygaszona, gdy dalej jest przyszłość, poza Planem. Przy dużym zegarze strzałek nie ma, zostaje swipe, który wszędzie zmienia to samo co strzałki. Dla klawiatury i czytnika ekranu dodaj w podglądzie dwa przyciski widoczne dopiero po fokusie: „Poprzednia kategoria" i „Następna kategoria".
- **Płynne wartości** (`glide` w komponentach z liczbami): 500 ms, zwalnia pod koniec. Czas rośnie albo maleje co minutę, jak przy prawdziwym dodawaniu: z 6 h 45 min przez 7 h 00 min do 8 h 10 min. Żeby napis nie skakał, cyfry mają równą szerokość (`font-variant-numeric: tabular-nums`), a w ruchu minuty są zawsze dwucyfrowe. Gdy przybywa albo ubywa znak, godziny i minuty przesuwają się łagodnie (220 ms). Od 100 h pełne godziny liczą się co godzinę. Startuje od tego, co widać, więc kolejny swipe w trakcie nie robi skoku. Działa tylko, gdy ta sama rzecz dostaje nową wartość. Inna kategoria na tym samym miejscu pokazuje się od razu gotowa. Duży zegar innego dnia wjeżdża, licząc od wartości poprzedniego dnia (`lift`), we wszystkich zakładkach. Przy `prefers-reduced-motion` wartości zmieniają się od razu. Nic nie miga.
- **Ton podpisów czasu** (`planNote`, `status` w `about`): napis mówi, co już jest, a nie czego brakuje. Bez słów „brakło", „poza planem", „za dużo", „przekroczono" i bez czerwieni, także gdy czasu jest więcej niż w planie.
  - Mały zegar, pasek i środek dużego zegara: „z 8 h" przed planem, „gotowe" dokładnie przy planie, „ekstra" od pierwszej minuty ponad plan i w dniu bez planu, „bez planu", gdy nic nie wpisano.
  - Podgląd, trwający okres: „Jeszcze 2 h 20 min do planu", „Gotowe", „Gotowe i 1 h ekstra", „Czas ekstra".
  - Podgląd, miniony okres: „94% planu" zamiast brakującego czasu, a bez czasu „Bez wpisów".
  - Podsumowanie: „wcześniej 5 h 20 min" zamiast „15 min mniej niż wcześniej", bez strzałki w dół.
- **Kropki kategorii** (`KropkiKategorii`): tylko w podglądzie kategorii, w rzędzie między nazwą a opisem. Jedna kropka to jedna widoczna kategoria, w kolejności z Planu, 6 px, co 7 px. Wszystkie mają kolor oglądanej kategorii: bieżąca zmieszana z `--ink`, pozostałe z `--bg`. Należą do nazwy, bo to ją się przesuwa, więc przy zmianie dnia stoją. Nie są przyciskami i są ukryte dla czytnika ekranu. Przy jednej kategorii ich nie ma.
- **Header** (`HeaderAplikacji`): przyklejony na górze jak dolne menu, treść przewija się pod nim, a pod krawędzią ma 12 px zanikania (`HeaderPrzewiniety`). Tło bierze z ekranu, więc w podglądzie ma kolor kategorii. Tak samo przyklejony jest pasek z tytułem na ekranach ustawień, konta i formularza kategorii (`.chrono-gora`). po lewej miejsce na cofanie, na środku logo, po prawej konto. Strzałka po lewej jest na każdej zakładce i wraca do poprzedniej. W podglądzie kategorii wraca najpierw do wszystkich zegarów, a wokół niej jest wtedy pierścień 44 px (linia 5 px) z kolorami kategorii oglądanego okresu (`ring`), a na ekranach ustawień i konta o jeden ekran. Lewa strona jest pusta tylko w Przeglądzie zaraz po otwarciu aplikacji. Poza Przeglądem w miejscu logo stoi tytuł zakładki, 20 px jak logo. **Historia zakładek:** do 20 kroków, w pamięci, bez zapisu. Cofnięcie zdejmuje krok, więc strzałka nie krąży między dwiema zakładkami. Bez historii wraca do Przeglądu. Przegląd wraca z tym samym okresem i otwartą kategorią, a dzień wybrany w Dzienniku i Planie zostaje. Systemowy przycisk „wstecz" robi to samo. Stany konta: ikona osoby bez logowania, inicjał, zdjęcie z Google albo Facebooka. Gdy zdjęcie się nie wczyta, pokaż inicjał. W etapie 1 zamiast konta koło zębate.
- **Data i zakres** (`NawigacjaDaty`) stoją nad dużym zegarem, tak samo na ekranie głównym i w podglądzie kategorii. Za tytułem stoi ikona kalendarza (18 px, `--muted`). Dotknięcie tytułu otwiera `Kalendarz`, a zakres zmienia ikona na dużym zegarze. Przy swipe data ze strzałkami zawsze stoi nieruchomo, w Przeglądzie, podglądzie, Dzienniku i Planie: leży poza przesuwaną taśmą. Tekst zmienia się od razu po puszczeniu palca albo dotknięciu strzałki, a gdy swipe wraca, zostaje bez zmian. Swipe można zacząć także na dacie.
- **Kolor w podglądzie kategorii** (wzór w `accent`): warstwa pod treścią w kolorze kategorii, od góry ekranu, gaśnie pod nazwą. Nie przewija się z treścią, przy zmianie kategorii kolor przechodzi w 420 ms, na ekranie głównym jej nie ma. Drugorzędny tekst jest wtedy ciemniejszy (w ciemnym motywie jaśniejszy). Siła z `--accent`, dla snu `--accent-sen`, drugi tekst z `--muted-on`. 
- **Dolne menu:** Przegląd, Dziennik, plus, Plan, Rutyny (`MenuDolne`). Zawsze widoczne na dole, granatowe w jasnym motywie. Znajomi wrócą razem z kontami.
- **Zamiana zegarów:** 420 ms, `cubic-bezier(.22,.8,.3,1)`, tylko `transform` i `opacity`. Mały i duży zegar zamieniają się miejscami, a zegar całego dnia zmniejsza się, wlatuje w strzałkę cofania (`playGhost`, 480 ms, `cubic-bezier(.3,.5,.3,1)`) i zostaje wokół niej jako mały pierścień. Do rogu leci od początku ten sam pierścień, więc ani na chwilę nie znika, a cyfry gaszą się w locie (220 ms). Grubość linii przechodzi z 16 do 5 px, to jedyny wyjątek poza `transform` i `opacity`. Strzałka cofania pojawia się dopiero po zakończeniu lotu (od 480 ms, przez 160 ms). Jeśli była tam już wcześniej, łagodnie znika na czas lotu i wraca po nim. Przy powrocie z niej wyrasta. Każdy zegar rusza z miejsca drugiego (technika FLIP, wzór w `playFlip`). Szczegóły pojawiają się po 160 ms. Przy `prefers-reduced-motion` samo przenikanie. Po powrocie wraca pozycja przewinięcia.
- **Strefy swipe:** liczy się miejsce, w którym palec zaczął. Wzór: `axis` w `dragStart` i `go`.
  - **Data i duży zegar** (`date`): zawsze czas, na każdym ekranie. Rusza się wtedy tylko zegar. Karty, nazwa, opis, tytuły i kropki stoją. Po puszczeniu palca albo dotknięciu strzałki liczby pod zegarem przeliczają się do nowego dnia, a łuki, paski i słupki dojeżdżają do nowego poziomu. Nazwy i ikony są stałe. Gdy swipe wraca, nic się nie zmienia. Przenika tylko wymiana dnia bez wpisów na karty i odwrotnie.
  - **Nazwa, opis, stan planu i priorytet** (`cat`, tylko podgląd): kategoria. Przesuwa się tylko nazwa z opisem, a zegar i dane stoją. Po puszczeniu palca przelicza się do wyniku następnej kategorii i przechodzi w jej kolor, razem z tłem. Wykres i podsumowanie przeliczają się tak samo, razem z kolorem. Wpisy to inne pozycje, więc się nie przeliczają: stara lista gaśnie nad nową (260 ms, `swapData`), a wysokość karty przechodzi płynnie (300 ms).
  - **Dane i wszystko pod nimi** (`view`, podgląd i Przegląd): widok danych. Rusza się tylko karta z danymi, a jej wysokość przechodzi płynnie. Widoki nie są w pętli, na końcu stawiają opór jak data przy dzisiejszym dniu.
- **Swipe:** próg 28% szerokości albo szybki ruch, poniżej wraca. Pionowe przewijanie ma działać normalnie.
- **Ukryta kategoria** znika z formularza, a w Planie przechodzi na dół, do „Ukryte". Na zegarach zostaje w dniach, w których ma wpisy. Gdy była ostatnio wybrana, formularz otwiera się na pierwszej widocznej.
- **Dodawanie w podglądzie kategorii:** tylko plusem w menu, formularz otwiera się z tą kategorią.
- **Przełącznik w oknie dodawania:** plus otwiera „Rutyny", a gdy nie ma żadnych albo jesteś w podglądzie kategorii, od razu „Inny wpis". Wybór nie jest pamiętany, a wpisane dane przetrwają przełączenie. Przy edycji wpisu przełącznika nie ma.
- **Lista rutyn** (`SkrotyStale`): dotknięcie wiersza dodaje wpis i zamyka okno. Gdy oglądany jest inny dzień niż dzisiaj, nad listą stoi, do którego dnia trafi wpis. Pod listą „Nowa rutyna", po zapisaniu albo zamknięciu wraca się do listy. Bez rutyn widać krótkie wyjaśnienie (`FormularzBezStalych`).
- **Zakładka Rutyny** (`StaleWpisy`, `StalePuste`): plus dodaje do dzisiaj, dotknięcie nazwy otwiera edycję, dotknięcie kategorii otwiera arkusz „Zmień kategorię" (`ZmianaKategorii`): wybór zapisuje się od razu, dotyczy kolejnych wpisów i nie rusza już dodanych. Pod wyborem są dwa przyciski. „Edytuj" (`EdycjaZRutyn`) zamienia siatkę w wybór kategorii do edycji, a po zapisaniu albo cofnięciu wraca do okna zmiany. „Dodaj nową" otwiera formularz nowej kategorii, a po dodaniu od razu przypisuje ją rutynie i zamyka okno. Formularz jest ten sam co w Planie, więc nowa kategoria od razu ma tam swój wiersz. Usunięcie kategorii razem z wpisami usuwa jej rutyny i zamyka okno. Strzałki zmieniają kolejność (taka sama jest w formularzu). „Wstaw rutyny" wypełnia oglądany pusty dzień.
- **Automatyczne dodawanie:** rutyna może mieć `auto` z dniami tygodnia. Działa od jutra, nigdy wstecz.
  - Aplikacja działa bez serwera, więc wpisy powstają przy otwarciu i przy powrocie do niej. Uzupełnia wszystkie dni od `doneTo` do dzisiaj, w jednej transakcji.
  - Wpis od–do powstaje dopiero po godzinie końca, wpis z długością na początku dnia.
  - Przed dodaniem sprawdź `[savedId+date]` razem z usuniętymi. Dzięki temu nic nie dodaje się dwa razy, a usunięty wpis nie wraca.
  - W Dzienniku ma dopisek „automatycznie". Poprawia się go i usuwa jak każdy inny.
  - Zmiana rutyny działa na kolejne dni. Wyłączenie albo usunięcie zostawia dodane wpisy.
  - Ręczne „plus" na tej samej rutynie dodaje kolejny wpis, bez `savedId`.
- **Tworzenie rutyny** (`StalyNowy`, `StalyEdycja`): ten sam formularz co dla wpisu, bez dnia i notatki, za to z przełącznikiem „Dodawaj automatycznie" i dniami. „Usuń" jest w edycji. Zmiana rutyny nie zmienia wpisów już dodanych.
- **Propozycja za trzecim razem** (`StalyPropozycja`): gdy ta sama kategoria i nazwa (bez rozróżniania wielkości liter) pojawia się trzeci raz w ciągu 30 dni i nie ma jej w rutynach, toast po dodaniu pyta „Zapisać jako rutynę?" z przyciskiem „Zapisz" przez 6 sekund. Dla danej nazwy pyta tylko raz, zapamiętaj to w `savedAsked`.
- **Kopia zapasowa:** jeden plik JSON z numerem wersji. Najpierw sprawdź plik, potem pokaż datę i liczbę wpisów i zapytaj, czy zastąpić dane. Zamiana w jednej transakcji: albo wszystko, albo nic.
- **Usuwanie wpisu:** od razu, bez pytania. Wpis dostaje `deletedAt` i znika z list i sum. Toast z „Cofnij" przez 6 sekund przywraca go na to samo miejsce. „Usuń wszystkie wpisy" kasuje je z bazy naprawdę. Pytanie zostaje tylko przy usuwaniu wszystkich danych, konta i przy zastępowaniu danych kopią.
- **Motyw:** Systemowy, Jasny, Ciemny albo Dynamiczny. Dynamiczny jest jasny od wschodu do zachodu słońca, a potem ciemny. Godziny liczy `sunTimes`, pora sprawdza się co minutę i po powrocie do aplikacji. Obok nazwy jest ikona z dymkiem (`MotywDynamiczny`): wyjaśnia zmianę i podaje dzisiejsze godziny. Dymek zamyka drugie dotknięcie, dotknięcie obok albo Escape.
- **Nieudany zapis:** formularz zostaje otwarty z wpisanym tekstem.
- **Nowa wersja:** włącza się sama przy następnym otwarciu. Informacja jest tylko w Ustawieniach, bez okienek.
- **Klawiatura:** aktywne pole przewija się nad przyklejony przycisk „Dodaj". Pola czasu mają `inputmode="numeric"`. Uwzględnij `visualViewport`.
- **Trwałość danych:** po pierwszym wpisie wywołaj `navigator.storage.persist()`.
- **Teksty** przepisuj z projektu bez zmian.

## Kalendarz: wybór daty

W pracy w designie, jeszcze nie w eksporcie. Nie buduj go. Do czasu jego wejścia zostaje obecny wybór zakresu (`Zakres`, `ZakresCzasu`).

## Dostępność

Pole dotyku co najmniej 44 px. Widoczny fokus z klawiatury: reguła `:focus-visible` w `chrono-tokens.css`. Odstępy bierz ze zmiennych `--space-*`. Arkusze i dialogi: fokus do środka, Escape zamyka, fokus wraca. Toast jako `role="status"`. Kategoria zawsze z ikoną, nie samym kolorem. `prefers-reduced-motion` wyłącza przesuwanie. Uwzględnij `env(safe-area-inset-*)`. Rozmiary tekstu zapisz w `rem`, żeby działało powiększanie czcionki. Przy 200% nic nie może się ucinać. Wzór ma 390 px szerokości, układ ma działać od 320 px (`MalyEkran`), a na szerokim ekranie stać wyśrodkowany w kolumnie do 480 px.

## Kolejność pracy

1. Szkielet projektu, tokeny, fonty.
2. Czyste funkcje z testami: `fmt`, zakresy dat, plan okresu, łuki, `sunTimes`.
3. Baza i ustawienia.
4. Komponenty.
5. Ekrany: Przegląd, podgląd kategorii, formularz, Dziennik, Plan, edytor kategorii, ustawienia.
6. Swipe, zakresy, stany.
7. PWA i test na telefonie.

Po każdym kroku uruchom testy i `npm run build`.

## Gotowe, gdy

- Wpis dodany, zamknięta i ponownie otwarta aplikacja: wpis jest na miejscu.
- Działa w trybie samolotowym po pierwszym otwarciu.
- Suma dużego zegara równa się sumie wpisów w Dzienniku.
- Po nocy 23:00–7:00 mały zegar Snu pokazuje 8 h, a duży liczy dziś 7 h.
- Aplikacja nieotwierana trzy dni uzupełnia automatyczne wpisy z tych dni, każdy raz.
- Usunięty automatyczny wpis nie wraca po ponownym otwarciu.
- Zmiana planu nie zmienia zegarów z wczoraj.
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
- Liczba kropek w podglądzie równa się liczbie widocznych kategorii, a ciemniejsza zmienia się po swipe.
- Zegar w Planie zmienia się od razu po plusie, minusie i zmianie dni.
- Przy swipe data i strzałki nie ruszają się z miejsca, w żadnej zakładce.
- Swipe na zegarze w podglądzie zmienia dzień, a nazwa i opis nie ruszają się z miejsca. Swipe na nazwie zmienia kategorię i zostawia dzień. Swipe na danych zmienia tylko ich widok.
- Header zostaje na górze po przewinięciu każdego ekranu.
- Swipe na kategoriach w Przeglądzie zmienia tylko ich widok i nie otwiera podglądu.
- Plan 8 h: 7 h 55 min daje „z 8 h", 8 h „gotowe", a 8 h 5 min „ekstra".
- Przy zmianie kategorii w podglądzie duży zegar i sekcja z danymi nie ruszają się z miejsca.
- Przy zmianie dnia w Przeglądzie i podglądzie karty nie ruszają się z miejsca, a ich liczby zmieniają się razem z datą. Nic przy tym nie miga.
