# Chrono: specyfikacja pierwszej wersji

Aplikacja do ręcznego wpisywania, na co poszedł czas w ciągu dnia. Działa jak licznik kalorii, tylko dla godzin. To narzędzie, a nie strażnik: bez stopera, bez punktów, bez poganiania.

## Gdzie szukać wzoru

| Plik | Do czego |
| --- | --- |
| `Main.dc.html` | Cała aplikacja: układ ekranów i logika (przesuwanie dni, zakresy, wschód i zachód, walidacja) |
| `chrono-tokens.css` | Kolory, fonty, zaokrąglenia, jasny i ciemny motyw. Skopiuj bez zmian |
| `DuzyZegar`, `MalyZegar` | Geometria łuków: funkcje `pt` i `arc`, stałe `BIG`, `SKY`, `SMALL` |
| Pozostałe komponenty (strona „Komponenty") | Jeden plik `.dc.html` to jeden komponent Reacta o tej samej nazwie i podobnych propsach |
| `DS01`–`DS08`, `DS12`, `DS13` | Design system pierwszej wersji: opisy, stany, ikony, podgląd kategorii i ruch |
| `DS09`–`DS11` | Komponenty przyszłych ekranów: raporty, kalendarz, historia, cele, plan płatny, znajomi. Nie buduj ich w etapie 1, oprócz `WyborIkony` i `WyborKoloru` z `DS10` |
| Strona „Dokumentacja" (pliki `Dok…`) | Założenia, zasady i decyzje opisane dla ludzi. Nie jest częścią aplikacji. Przy różnicy obowiązuje ten plik |
| Strona „Specyfikacja dla agenta" (pliki `Spec…`) | Ten plik w wersji do czytania na ekranie. Czytaj plik, nie tablice |
| Pozostałe tablice | Ten sam `Main` w konkretnym stanie, do porównania wyglądu |
| `icon.svg` | Ikona aplikacji |

Pliki `.dc.html` to wzór, a nie kod do importu. `{{nazwa}}` pochodzi z `renderVals()`, `<sc-if>` to warunek, `<sc-for>` to pętla, `<dc-import name="X">` to komponent X, `on-press` to prop `onPress`. Nie przenoś `support.js`, danych przykładowych (`TODAY`, `sample`), stanów pokazowych (`SHOWN`, `stan`) ani propsów `pora` i `drag`.

## Marka

Nazwa: Chrono. Znak: `ZnakChrono`, ikona aplikacji: `icon.svg`. PNG 192, 512, maskable i 180 px wygeneruj z `icon.svg`. Nagłówki, liczby i nazwa: Outfit, reszta: Manrope.

## Technologia

Ustalona: Vite, React, TypeScript, PWA (`vite-plugin-pwa`), Dexie (IndexedDB), `lucide-react` tam, gdzie ikona wygląda tak samo, Vitest. Fonty Outfit i Manrope z paczek `@fontsource`, żeby działały bez internetu. Style: CSS Modules i zmienne z `chrono-tokens.css`.

## Etap 1: wersja do testów na telefonie

Wszystko lokalnie, bez serwera i bez konta. Wzorem są tablice z wiersza „Pierwsza wersja, bez kont" oraz `Main` z propsem `wersja="{{ 1 }}"`.

0. **Pierwsze uruchomienie** (`Start`): plan z wartościami domyślnymi. „Gotowe" zapisuje, „Pomiń" zostawia domyślne. Pokazuje się raz. Potem pusty dzień (`PierwszyDzien`).

1. **Przegląd:** duży zegar, pasek doby, karty kategorii w kolejności priorytetów.
   **Podgląd kategorii** (`KategoriaDzien`, `KategoriaTydzien`, `KategoriaRok`): dotknięty mały zegar rośnie do dużego, a duży zmniejsza się i znika w strzałce cofania po lewej stronie headera. Strzałka wraca do wszystkich kategorii. Pod spodem: nazwa, opis, ile zostało do planu i priorytet (`NazwaKategorii`), wpisy albo najczęstsze czynności, wykres, średnia z 30 dni, ten tydzień i plan. Działa dla dnia, tygodnia, miesiąca i roku. Swipe i strzałki przy dużym zegarze przechodzą tu do następnej kategorii w kolejności z Planu (`order`), w pętli, z pominięciem ukrytych. Dzień, tydzień, miesiąc albo rok zmieniają małe strzałki przy dacie. Escape wraca.
2. **Zmiana dnia:** swipe i strzałki. Nie da się wejść w przyszłość.
3. **Zakres z daty nad zegarem:** dzień, tydzień, miesiąc, rok. „Przegląd" w menu wraca do dzisiejszego dnia.
4. **Formularz:** na górze stałe wpisy (`SkrotyStale`), pod nimi kategoria, nazwa, podpowiedzi, długość albo godziny od–do (zależnie od typu kategorii), dzień, notatka. Dodawanie i edycja, także przeniesienie wpisu na inny dzień.
5. **Dziennik** (`Wpisy`, `DziennikPusty`): pasek siedmiu dni (`PasekDni`), strzałki zmieniają tydzień, pod datą suma dnia, lista wpisów, menu wpisu (edytuj, powtórz dzisiaj, usuń z możliwością cofnięcia).
6. **Plan** (`Plan`, `PlanDni`, `PlanUkryte`, `PlanDuzo`): na górze zaplanowana doba (`PasekDoby`), niżej godziny i priorytet każdej kategorii. Dotknięcie nazwy rozwija dni w tygodniu, typ kategorii i ukrywanie oraz „Edytuj", naraz otwarta jest jedna. Ukryte kategorie są na dole, pod nimi przycisk „Dodaj kategorię".
   **Własne kategorie** (`NowaKategoria`, `UsuwanieKategorii`, `PlanWlasne`, `WlasneKategorie`, `KategoriaWlasna`, `FormularzWlasne`): dodawanie, edycja i usuwanie, szczegóły w Regułach.
7. **Ustawienia (koło zębate po prawej stronie headera):** Stałe wpisy, Wygląd i kalendarz, Twoje dane (CSV, kopia zapasowa, wczytanie kopii, usunięcie wpisów), Pomoc, Zainstaluj na telefonie.
8. **Stany:** pusty dzień, ładowanie, błąd formularza, dzień i plan ponad 24 h (`Ponad24`, `PlanDuzo`), toasty, nieudany zapis (`BladZapisu`), zły plik kopii (`ZlaKopia`), brak zgody na lokalizację (`BezLokalizacji`), nowa wersja (`Aktualizacja`).
9. **PWA:** instalacja na telefonie i pełne działanie offline.

Kategorie są danymi użytkownika w bazie, a nie stałymi w kodzie. Sześć na start wstawia pierwsze uruchomienie.

W etapie 1 ukryj: Powitanie, kartę logowania, Profil, wylogowanie, Powiadomienia, Prywatność, adres kontaktowy oraz odpowiedź o synchronizacji w Pomocy. Nie pokazuj przycisków, które nic nie robią. Nowy użytkownik zaczyna z pustym dniem, bez przykładowych wpisów i bez stałych wpisów.

## Etap 2: konto

Nadal PWA. Potrzebne: projekt Supabase (propozycja), domena z HTTPS i konta deweloperskie, które zakłada właściciel aplikacji.

**Ekrany:** `Powitanie`, `Rejestracja`, `Skrzynka`, `Logowanie`, `NoweHaslo`, `UstawHaslo`, `Profil`. W prototypie niczego nie wysyłają, a przycisk „Mam link, idę dalej" udaje kliknięcie linku z e-maila. W aplikacji go nie ma: przenosi sam link.

**Zasady**

- Konto jest opcjonalne. „Zacznij bez konta" zostaje na zawsze.
- Przy pierwszym logowaniu lokalne wpisy trafiają na konto, nic nie ginie. Wylogowanie zostawia dane na telefonie.
- Hasła obsługuje dostawca, aplikacja nigdy ich nie zapisuje.
- W przeglądarce tylko klucz publiczny (`sb_publishable_…`). Klucz tajny i sekrety dostawców nigdy nie trafiają do kodu ani do gita.
- Row Level Security na każdej tabeli: użytkownik czyta i zmienia tylko swoje wiersze. Sprawdź to testem z dwoma kontami.
- Komunikat po resecie hasła jest taki sam, gdy konto nie istnieje.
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
- Znajomi (`ZnajomiLista`, `Znajomy`, `ZnajomiPokazuje`, `ZnajomiZapros`): wymagają konta. Zaproszenie linkiem dla jednej osoby na 7 dni. Domyślnie nic nie jest widoczne. Znajomy widzi tylko sumę tygodnia i plan udostępnionych kategorii, nigdy nazw wpisów ani notatek. Pilnuje tego serwer, nie sam ekran. Usunięcie znajomego od razu odbiera dostęp obu stronom. Bez rankingów i punktów.
- Integracje z Garminem i Stravą: ekranów jeszcze nie ma. Wymagają konta i serwera, bo klucze nie mogą leżeć w aplikacji. Przed startem sprawdź aktualne warunki dostępu obu serwisów. Pobrany wpis trzyma źródło i identyfikator, żeby nie dodał się dwa razy.
- Aplikacja w sklepach, jeśli PWA się sprawdzi.

## Dane

```ts
type CategoryId = string;   // na start: 'sen' | 'praca' | 'rozwoj' | 'sport' | 'regen' | 'obow', własne: crypto.randomUUID()

type ColorId = 'sliwka' | 'bursztyn' | 'lawenda' | 'koral' | 'szalwia' | 'piasek' | 'roz' | 'blekit' | 'oliwka' | 'grafit';

interface Category {
  id: CategoryId;
  name: string;               // 1–14 znaków, bez powtórzeń, wielkość liter bez znaczenia
  icon: string;               // nazwa z komponentu Ikona, każda najwyżej raz
  color: ColorId;             // każdy najwyżej raz
  about?: string;             // opis, tylko kategorie na start
  ideas?: string[];           // podpowiedzi nazw, tylko kategorie na start
  createdAt: number;          // kolejność łuków na głównym zegarze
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
  createdAt: number;
  updatedAt: number;
}

interface Settings {
  order: CategoryId[];                       // priorytety
  planMinutes: Record<CategoryId, number>;   // 15–1440, krok 15
  daysPerWeek: Record<CategoryId, number>;   // 1–7
  entryType: Record<CategoryId, 'czas' | 'od-do'>;
  theme: 'system' | 'light' | 'dark';
  weekStart: 0 | 1;
  startDone: boolean;                        // ekran startowy już był
  place: { mode: 'city'; city: string }      // domyślnie Warszawa
       | { mode: 'device'; lat: number; lon: number };
  hidden: CategoryId[];                      // zawsze zostaje co najmniej jedna widoczna
}

interface SavedEntry {   // stały wpis
  id: string;
  category: CategoryId;
  name: string;
  minutes: number;
  from?: number;
  to?: number;
}
```

Indeks po `date`. Data to zawsze lokalny dzień, nigdy `toISOString()`, bo wieczorem w Polsce dałoby to zły dzień.

| Kategoria | Plan | Dni w tygodniu |
| --- | --- | --- |
| Sen | 8 h | 7 |
| Praca | 8 h | 5 |
| Rozwój | 1 h 30 min | 5 |
| Sport | 1 h | 4 |
| Regeneracja | 1 h 30 min | 7 |
| Obowiązki | 1 h 30 min | 7 |

Ustawienia domyślne: motyw systemowy, tydzień od poniedziałku.

## Reguły

- **Plan okresu:** dzień `plan`, tydzień `plan × dni`, miesiąc i rok `plan × dni / 7 × liczba dni okresu`.
- **Miesiąc i rok** pokazują pełne godziny. Poniżej godziny zostają minuty.
- **Duży zegar:** 24 h, 168 h, godziny miesiąca albo roku. Kolejność łuków jest stała: sześć kategorii na start (sen, praca, rozwój, sport, regeneracja, obowiązki), potem własne w kolejności dodania. Priorytet jej nie zmienia. Wcześniejszy łuk przykrywa początek następnego.
- **Pasek doby:** tylko w widoku dnia. Kropka i ikona słońca albo księżyca tylko dziś. Wschód i zachód liczy `sunTimes(data, miejsce)`.
- **Miejsce:** domyślnie Warszawa, do zmiany w Wygląd i kalendarz: lista miast (`CITIES`) albo lokalizacja telefonu. O zgodę pytaj dopiero po włączeniu przełącznika, nigdy przy starcie. Zapisz współrzędne zaokrąglone do 0,1 stopnia, tylko na telefonie. Odczytaj je ponownie przy otwarciu aplikacji, najwyżej raz dziennie. Po odmowie przełącznik wraca, a zostaje ostatnie miasto. Gdy słońce nie wschodzi albo nie zachodzi (daleka północ), pokaż cały pasek jako noc albo dzień.
- **Mały zegar** zapełnia się do 100% i dalej się nie przepełnia.
- **Bez limitu doby:** kilka rzeczy można robić naraz i każda liczy się w całości, więc dzień i plan mogą mieć ponad 24 h. Żadnych ostrzeżeń ani blokad. Podpis zegara do 24 h to „z 24 h", od 24 h „cała doba". Zegar i `PasekDoby` są wtedy pełne, a kategorie dzielą je proporcjonalnie (`cap = max(okres, suma)`). Tak samo w tygodniu, miesiącu i roku. Wpisy się nie łączą i nic nie jest odejmowane.
- **Typ kategorii:** `czas` (sama długość, domyślnie) albo `od-do` (godzina początku i końca, na start tylko Sen). Zmienia się w Planie, w rozwiniętym wierszu: „Wpisuję: Długość / Od–do" (`PlanTyp`). Formularz pyta tylko o pola swojego typu: długość i dzień albo „Od", „Do" i dzień zakończenia (`WpisOdDo`, `PoleOdDo`). Zmiana typu nie rusza starych wpisów, a edycja otwiera wpis w tym typie, w którym powstał. Godziny podpowiadają się z ostatniego wpisu tej kategorii, dla snu na początek 23:00–7:00.
- **Własne kategorie:** najwyżej 10 razem z ukrytymi (`MAX_CATS`), bo tyle jest kolorów. Ekran `NowaKategoria`: podgląd zegara na żywo, nazwa, kolor (`WyborKoloru`), ikona (`WyborIkony`), sposób wpisywania, plan i dni w tygodniu. Wymagana jest tylko nazwa. Reszta ma wartości na start: pierwszy wolny kolor i ikona, długość, 1 h, 7 dni. Kolory i ikony zajęte przez inne kategorie są nieaktywne, a czytnik ekranu mówi, przez którą. Błędy: „Wpisz nazwę.", „Masz już kategorię o tej nazwie.". Przy limicie toast „Masz już 10 kategorii. Usuń którąś, żeby dodać nową". Nowa kategoria trafia na koniec kolejności. Kategorie na start edytuje się i usuwa tak samo.
- **Kolor kategorii w kodzie:** paleta to `--c-*`. Na głównym elemencie aplikacji ustaw dla każdej kategorii `--cat-<id>`, `--ink-<id>`, `--goal-<id>`, `--goal-on-<id>` i `--accent-<id>` (wzór w `look`). Śliwka jest ciemna, więc ma własne wartości z końcówką `-sliwka` i jasną ikonę. Komponenty dostają `cat` (kolor) i osobno `icon`.
- **Usuwanie kategorii** (`UsunKategorie`): z ekranu edycji. Gdy ma wpisy, do wyboru jest ukrycie (wyróżnione), przeniesienie wpisów i stałych wpisów do innej kategorii albo usunięcie razem z nimi. Bez wpisów samo potwierdzenie. Wszystko w jednej transakcji. Ostatniej widocznej kategorii nie da się usunąć ani ukryć.
- **Podpowiedzi nazw** dla własnej kategorii to trzy ostatnio użyte nazwy z 30 dni, a zanim powstaną, nazwa kategorii.
- **Wpis przez północ** (`OdDoWieczor`, `OdDoRano`): gdy „od" jest późniejsze niż „do", wpis zaczął się dzień wcześniej. Nie pytaj o datę początku. Zapisz go raz, w dniu zakończenia, z `from` i `to` w minutach. Dziel dopiero przy liczeniu i wyświetlaniu: pierwszy dzień dostaje `1440 − from`, drugi `to`. Widać go w obu dniach, z dopiskiem „od 23:00" i „do 7:00". Edycja i usunięcie dowolnej części dotyczą całego wpisu. Równe godziny to błąd. W noc zmiany czasu licz prawdziwą długość. Stały wpis może mieć `from` i `to`, wtedy sen dodaje się jednym dotknięciem.
- **Pełna doba** (`PelnaDoba`): gdy suma okresu osiągnie jego długość (24 h, 168 h i dalej), środek dużego zegara płynnie zmienia kolor na `--done` w czasie `--move`, a podpis na „cała doba", „cały tydzień", „cały miesiąc" albo „cały rok". Bez okienek, dźwięku i punktów. Tekst na tarczy ma wtedy kolor `--done-ink`. W `PasekDni` pełny dzień ma po prostu pełne kółko.
- **Cel osiągnięty** (`CeleOsiagniete`, `CelKategorii`): gdy czas kategorii jest równy planowi albo większy, tarcza jej zegara, małego i dużego w podglądzie, wypełnia się jasnym odcieniem tej kategorii: `color-mix(kolor kategorii --goal, --card)`, dla snu `--goal-sen`. Duży zegar w podglądzie stoi na kolorowym tle, więc ma mocniejsze `--goal-on` i `--goal-on-sen`. Drugi tekst na tarczy ma kolor `--ink`. Po przekroczeniu nic więcej się nie zmienia. Granat `--done` jest zarezerwowany dla pełnej doby.
- **Czas zero:** błąd „Wpisz, ile to trwało." Godziny do 24, minuty do 59, jeden wpis najwyżej 24 h.
- **Zapis czasu:** „1 h 10 min", „45 min", „8 h". Nigdy samo „1 h 10".
- **Strzałki przy dużym zegarze** stoją nieruchomo nad przesuwaną treścią, w tym samym miejscu dla dnia, tygodnia, miesiąca i roku.
- **Header** (`HeaderAplikacji`): po lewej miejsce na cofanie, na środku logo, po prawej konto. Lewa strona jest pusta, gdy nie ma dokąd wracać. W podglądzie kategorii i na ekranach ustawień i konta stoi tam zwykła strzałka. Poza Przeglądem w miejscu logo stoi tytuł zakładki. Stany konta: ikona osoby bez logowania, inicjał, zdjęcie z Google, Apple albo Facebooka. Gdy zdjęcie się nie wczyta, pokaż inicjał. W etapie 1 zamiast konta koło zębate.
- **Data i zakres** (`NawigacjaDaty`) stoją nad dużym zegarem, tak samo na ekranie głównym i w podglądzie kategorii. Wybór zakresu otwiera się w tym samym miejscu.
- **Kolor w podglądzie kategorii** (wzór w `accent`): warstwa pod treścią w kolorze kategorii, od góry ekranu, gaśnie pod nazwą. Przewija się z treścią, przy zmianie kategorii kolor przechodzi w 420 ms, na ekranie głównym jej nie ma. Drugorzędny tekst jest wtedy ciemniejszy (w ciemnym motywie jaśniejszy). Siła z `--accent`, dla snu `--accent-sen`, drugi tekst z `--muted-on`. 
- **Dolne menu:** Przegląd, Dziennik, plus, Plan, Znajomi (`MenuDolne`). Zawsze widoczne na dole. Znajomi to na razie ekran „Wkrótce".
- **Zamiana zegarów:** 420 ms, `cubic-bezier(.22,.8,.3,1)`, tylko `transform` i `opacity`. Mały i duży zegar zamieniają się miejscami, a zegar całego dnia wlatuje w strzałkę cofania (`playGhost`) i przy powrocie z niej wyrasta. Każdy zegar rusza z miejsca drugiego (technika FLIP, wzór w `playFlip`). Szczegóły pojawiają się po 160 ms. Przy `prefers-reduced-motion` samo przenikanie. Po powrocie wraca pozycja przewinięcia.
- **Pasek dni:** tydzień zaczyna się w dniu z ustawień. Kółko to suma wpisów z 24 h. Dni w przyszłości są nieaktywne. Zmiana tygodnia zostawia ten sam dzień tygodnia, ale nigdy nie wchodzi w przyszłość.
- **Swipe:** próg 28% szerokości albo szybki ruch, poniżej wraca. Pionowe przewijanie ma działać normalnie.
- **Ukryta kategoria** znika z formularza, a w Planie przechodzi na dół, do „Ukryte". Na zegarach zostaje w dniach, w których ma wpisy.
- **Dodawanie w podglądzie kategorii:** tylko plusem w menu, formularz otwiera się z tą kategorią.
- **Stałe wpisy w formularzu:** dotknięcie dodaje wpis do dnia ustawionego w formularzu i zamyka go. Widać je tylko przy dodawaniu i tylko gdy są zapisane.
- **Stałe wpisy w ustawieniach:** plus dodaje do dzisiaj, „Wstaw stałe wpisy" wypełnia oglądany pusty dzień.
- **Kopia zapasowa:** jeden plik JSON z numerem wersji. Najpierw sprawdź plik, potem pokaż datę i liczbę wpisów i zapytaj, czy zastąpić dane. Zamiana w jednej transakcji: albo wszystko, albo nic.
- **Usuwanie wpisu:** od razu, bez pytania. Toast z „Cofnij" przez 6 sekund przywraca wpis na to samo miejsce. Pytanie zostaje tylko przy usuwaniu wszystkich danych, konta i przy zastępowaniu danych kopią.
- **Nieudany zapis:** formularz zostaje otwarty z wpisanym tekstem.
- **Nowa wersja:** włącza się sama przy następnym otwarciu. Informacja jest tylko w Ustawieniach, bez okienek.
- **Klawiatura:** aktywne pole przewija się nad przyklejony przycisk „Dodaj". Pola czasu mają `inputmode="numeric"`. Uwzględnij `visualViewport`.
- **Trwałość danych:** po pierwszym wpisie wywołaj `navigator.storage.persist()`.
- **Teksty** przepisuj z projektu bez zmian.

## Dostępność

Pole dotyku co najmniej 44 px. Widoczny fokus z klawiatury: reguła `:focus-visible` w `chrono-tokens.css`. Odstępy bierz ze zmiennych `--space-*`. Arkusze i dialogi: fokus do środka, Escape zamyka, fokus wraca. Toast jako `role="status"`. Kategoria zawsze z ikoną, nie samym kolorem. `prefers-reduced-motion` wyłącza przesuwanie. Uwzględnij `env(safe-area-inset-*)`. Rozmiary tekstu zapisz w `rem`, żeby działało powiększanie czcionki. Przy 200% nic nie może się ucinać. Wzór ma 390 px szerokości, układ ma działać od 320 px (`MalyEkran`: strzałki schodzą niżej, obok ikony zegara), a na szerokim ekranie stać wyśrodkowany w kolumnie do 480 px.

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
- Suma dużego zegara równa się sumie małych.
- Wpis dodany o 23:30 trafia na właściwy dzień.
- Zmiana czasu w marcu i październiku nie przesuwa dni.
- Odmowa zgody na lokalizację niczego nie psuje.
- Oba motywy zgadzają się z tablicami w projekcie.
- Eksport CSV otwiera się poprawnie z polskimi znakami (UTF-8 z BOM).
- Kopia zapasowa wczytana na czystej przeglądarce odtwarza kategorie, wpisy, plan, stałe wpisy i ustawienia.
- Własna kategoria dodana, zmieniona i usunięta z przeniesieniem wpisów: suma dnia się nie zmienia.
- Sen 23:00–7:00 widać w obu dniach, a zmiana jednej części zmienia cały wpis.
