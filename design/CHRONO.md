# Chrono: specyfikacja pierwszej wersji

Aplikacja do ręcznego wpisywania, na co poszedł czas w ciągu dnia. Działa jak licznik kalorii, tylko dla godzin. To narzędzie, a nie strażnik: bez stopera, bez punktów, bez poganiania.

## Gdzie szukać wzoru

| Plik | Do czego |
| --- | --- |
| `Main.dc.html` | Cała aplikacja: układ ekranów i logika (przesuwanie dni, zakresy, wschód i zachód, walidacja) |
| `chrono-tokens.css` | Kolory, fonty, zaokrąglenia, jasny i ciemny motyw. Skopiuj bez zmian |
| `DuzyZegar`, `MalyZegar` | Geometria łuków: funkcje `pt` i `arc`, stałe `BIG`, `SKY`, `SMALL` |
| Pozostałe komponenty (strona „Komponenty") | Jeden plik `.dc.html` to jeden komponent Reacta o tej samej nazwie i podobnych propsach |
| `DS01`–`DS08` | Design system: opisy i stany |
| Pozostałe tablice | Ten sam `Main` w konkretnym stanie, do porównania wyglądu |
| `icon.svg` | Ikona aplikacji |

Pliki `.dc.html` to wzór, a nie kod do importu. `{{nazwa}}` pochodzi z `renderVals()`, `<sc-if>` to warunek, `<sc-for>` to pętla, `<dc-import name="X">` to komponent X, `on-press` to prop `onPress`. Nie przenoś `support.js`, danych przykładowych (`TODAY`, `sample`), stanów pokazowych (`SHOWN`, `stan`) ani propsów `pora` i `drag`.

## Technologia

Propozycja, do zmiany przed startem: Vite, React, TypeScript, PWA (`vite-plugin-pwa`), Dexie (IndexedDB), `lucide-react` tam, gdzie ikona wygląda tak samo, Vitest. Fonty Outfit i Manrope z paczek `@fontsource`, żeby działały bez internetu. Style: CSS Modules i zmienne z `chrono-tokens.css`.

## Etap 1: wersja do testów na telefonie

Wszystko lokalnie, bez serwera i bez konta.

1. **Dziś:** duży zegar, pasek doby, karty kategorii w kolejności priorytetów.
2. **Zmiana dnia:** swipe i strzałki. Nie da się wejść w przyszłość.
3. **Zakres z nagłówka:** dzień, tydzień, miesiąc, rok. „Dziś" w menu wraca do dzisiejszego dnia.
4. **Formularz:** kategoria, nazwa, podpowiedzi, godziny i minuty, dzień, notatka. Dodawanie i edycja, także przeniesienie wpisu na inny dzień.
5. **Wpisy:** lista dnia, zmiana dnia, menu wpisu (edytuj, powtórz dzisiaj, usuń z potwierdzeniem).
6. **Plan:** godziny i priorytet każdej kategorii.
7. **Ustawienia (ekran Konto):** motyw, dni w tygodniu dla kategorii, pierwszy dzień tygodnia, eksport do CSV.
8. **Stany:** pusty dzień, ładowanie, błąd formularza, ponad 24 godziny, toasty.
9. **PWA:** instalacja na telefonie i pełne działanie offline.

W etapie 1 ukryj: kartę logowania, wylogowanie, usuwanie konta, wieczorne przypomnienie, Prywatność i Pomoc. Nie pokazuj przycisków, które nic nie robią. Nowy użytkownik zaczyna z pustym dniem, bez przykładowych wpisów.

## Etap 2: wymaga decyzji i serwera

- Logowanie, rejestracja, nowe hasło, Google i Apple, synchronizacja, usuwanie konta. Ekrany są gotowe w projekcie. Trzeba wybrać dostawcę, np. Supabase. Hasła obsługuje dostawca, aplikacja nigdy ich nie zapisuje.
- Przy pierwszym logowaniu lokalne wpisy trafiają na konto, nic nie ginie.
- Wieczorne przypomnienie: PWA nie zaplanuje go pewnie bez serwera powiadomień.
- Treść polityki prywatności i regulaminu przed udostępnieniem innym.
- Własne kategorie.

## Dane

```ts
type CategoryId = 'sen' | 'praca' | 'rozwoj' | 'sport' | 'regen' | 'obow';

interface Entry {
  id: string;          // crypto.randomUUID()
  date: string;        // lokalny dzień, 'RRRR-MM-DD'
  category: CategoryId;
  name: string;
  minutes: number;     // 1–1440
  note: string;
  createdAt: number;
  updatedAt: number;
}

interface Settings {
  order: CategoryId[];                       // priorytety
  planMinutes: Record<CategoryId, number>;   // 15–1440, krok 15
  daysPerWeek: Record<CategoryId, number>;   // 1–7
  theme: 'system' | 'light' | 'dark';
  weekStart: 0 | 1;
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
- **Duży zegar:** 24 h, 168 h, godziny miesiąca albo roku. Kolejność łuków jest stała: sen, praca, rozwój, sport, regeneracja, obowiązki. Wcześniejszy łuk przykrywa początek następnego.
- **Pasek doby:** tylko w widoku dnia. Kropka i ikona słońca albo księżyca tylko dziś. Wschód i zachód liczy `sunTimes`, na razie dla Warszawy.
- **Mały zegar** zapełnia się do 100% i dalej się nie przepełnia.
- **Dzień ponad 24 h:** komunikat, bez blokady. **Plan ponad 24 h:** komunikat w Planie.
- **Czas zero:** błąd „Wpisz, ile to trwało." Godziny do 24, minuty do 59, razem najwyżej 24 h.
- **Zapis czasu:** „1 h 10 min", „45 min", „8 h". Nigdy samo „1 h 10".
- **Swipe:** próg 28% szerokości albo szybki ruch, poniżej wraca. Pionowe przewijanie ma działać normalnie.
- **Teksty** przepisuj z projektu bez zmian.

## Dostępność

Pole dotyku co najmniej 44 px. Arkusze i dialogi: fokus do środka, Escape zamyka, fokus wraca. Toast jako `role="status"`. Kategoria zawsze z ikoną, nie samym kolorem. `prefers-reduced-motion` wyłącza przesuwanie. Uwzględnij `env(safe-area-inset-*)`. Wzór ma 390 px szerokości, układ ma działać od 320 px, a na szerokim ekranie stać wyśrodkowany w kolumnie do 480 px.

## Kolejność pracy

1. Szkielet projektu, tokeny, fonty.
2. Czyste funkcje z testami: `fmt`, zakresy dat, plan okresu, łuki, `sunTimes`.
3. Baza i ustawienia.
4. Komponenty.
5. Ekrany: Dziś, formularz, Wpisy, Plan, Ustawienia.
6. Swipe, zakresy, stany.
7. PWA i test na telefonie.

Po każdym kroku uruchom testy i `npm run build`.

## Gotowe, gdy

- Wpis dodany, zamknięta i ponownie otwarta aplikacja: wpis jest na miejscu.
- Działa w trybie samolotowym po pierwszym otwarciu.
- Suma dużego zegara równa się sumie małych.
- Wpis dodany o 23:30 trafia na właściwy dzień.
- Zmiana czasu w marcu i październiku nie przesuwa dni.
- Oba motywy zgadzają się z tablicami w projekcie.
- Eksport CSV otwiera się poprawnie z polskimi znakami (UTF-8 z BOM).
