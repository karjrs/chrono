# Chrono — project conventions

Mobile-first PWA for tracking where your time goes. Proof of concept: features are added one at a time, so keep each change small and working.

Stack: pnpm, `frontend/` (Next.js 16 App Router, React, Tailwind 4, shadcn/ui primitives, next-intl, next-themes, TanStack Query, react-hook-form + zod) and `backend/` (Express 5, TypeScript, zod, Drizzle + Postgres). Tooling: Biome, Vitest, Playwright, Husky + lint-staged. Conventions carried over from Aurela.

Work order, and which skill to use when (`spec-rollout`, `quality`, `shot`, `retro`): the `workflow` skill in `.claude/skills/`.

Next.js here is newer than most training data: before using a Next API, read its guide in `frontend/node_modules/next/dist/docs/`.

## Design

`design/` is the design export (claude.ai Design artifact "Dashboard pomiaru czasu dnia", https://claude.ai/artifact/Dpxsh7GMCFTQcYw6PEcCQb). A reference only: never edit, import or ship it.

- `design/AURELA.md`: product spec (screens, data, rules, accessibility). The product is called Aurela (the repo and packages stay `chrono`). Where it names a different stack (Vite, Dexie, `useLiveQuery`, CSS Modules, `src/logic`) or its own repo setup ("How to start", its `CLAUDE.md` text, npm scripts), this file wins. `design/RENAMED.md` maps the old Polish names to the English ones.
- `design/aurela-tokens.css` → `frontend/src/app/globals.css`, with shadcn names; the category colours are a palette (`--c-plum`, `--c-amber`…), each category stores one.
- `design/<Name>.dc.html` = one React component (same name, similar props); `DS01`–`DS13` = design-system pages (`DS09`–`DS11` are future screens, not stage 1, except `DayCell` from `DS09` and `IconPicker` and `ColorPicker` from `DS10`); `Doc…` pages = the spec for people, `Spec…` pages = `AURELA.md` on screen (read the file); `Main.dc.html` = the whole app. In them `{{x}}` comes from `renderVals()`, `<sc-if>`/`<sc-for>` are if/loop, `<dc-import name="X">` is component X, `on-press` is `onPress`. Don't port `support.js`, sample data (`TODAY`, `sample`), demo state (`SHOWN`, `preset`) or the board-only props (`clock`, `drag`, `scrollTo`, `screenWidth`, `view`, `grid`).
- UI text is copied from the design word for word (`pl`), with an `en` translation.
- The design's text is in Polish, its names are English since 2027-01-02. Every name taken from it (components, props, ids, keys, files, folders, CSS classes, tokens, comments, test data) is translated to English (`CategoryCard`, `sleep`, `plum`; CSS classes follow our Tailwind names, `aurela-glow` → `animate-glow`). Polish stays only in `i18n/pl/*.json`, in tests of the Polish text, and in proper names (cities).

## Quality gate

- `pnpm check` = lint + typecheck + unit tests for both packages. Run it before saying work is done; it also runs on `pre-push`. UI changes also run `pnpm test:e2e` (CI runs it after `check`).
- `pre-commit` runs `biome check --write` on staged files (lint-staged).
- Biome is installed once, at the root; `frontend/biome.json` and `backend/biome.json` only `"extends": "//"`. Don't hand-format or hand-sort imports.
- Lint preset is Biome `recommended`. Turn a rule off only with a comment saying why.
- Conventional Commits (`feat(frontend): …`, `fix(backend): …`, `test: …`, `refactor: …`); `pnpm release` bumps the version and writes the changelog in `README.md` from them.
- Bypassing hooks (`pnpm push-force:soft`) is a last resort.

## Code style

- Smallest complete change: reuse an existing component, hook or helper before writing a new one; no abstractions, options or "for later" code nobody asked for.
- Comments only for the *why* the code can't show; no design-file pointers or summaries of what the code does. A known shortcut gets `// shortcut: <limit>, <when to upgrade>`.
- Named exports with arrow functions: `export const Name = ({ … }: NameProps) => …`. Default exports only where Next requires them (`page.tsx`, `layout.tsx`, `manifest.ts`, configs).
- Props types are named `<ComponentName>Props` and live in `types.ts`. Always `type`, never `interface`; `import type` for type-only imports.
- `"use client"` only where needed.
- Build UI from `components/common` primitives before native elements: `ui/` `Button` (`default`, `secondary`, `ghost`, `destructive`, `card`, `soft`; sizes `default`, `icon`, `icon-lg`), `Badge`, `Alert`, `Skeleton`, `BottomSheet` (every window and question is one; its sticky bottom part is `BottomSheetFooter`; the category form is a full screen, a plain Radix `Dialog`), `Toaster` (call `toast.success()` from `sonner`), `Separator`; `inputs/` `Input`, `Textarea`, `NativeSelect`, `RadioGroup`, `Segmented` (two or three options in a pill), `Switch`, `Suggestions`; `forms/` `Field`/`FieldSet`/`FieldLegend`/`FieldLabel`/`FieldError`, `Label`. Category UI (`CategoryMark`, `CategoryPill`, `CategoryPicker`, icons and colours) is in `components/category/`, the clocks (`ClockBig` with the day band, `ClockSmall`) in `components/clock/`, the − value + control is `inputs/` `Stepper`; add new ones with the shadcn CLI (`components.json`), into the same `common/{ui,inputs,forms}/<name>/` layout. They use the shadcn style `export { Name }` and theme tokens (`bg-primary`, `text-muted-foreground`, `bg-card`, `text-destructive`, …) from `globals.css`, never raw palette colours.
- Class names are merged with `cn()` (`@utils/helpers/cn`); components that take `className` pass it last.
- No hand-typed values in classes:
  - sizes, spacing, positions, line heights: the scale (`h-22`, `gap-0.75`, `leading-5.75`; 1 step = 4 px), never `h-[88px]`; inside `calc()` / `max()` / grid templates use `--spacing(n)`, not px;
  - font sizes: `rem` tokens from `globals.css` (`text-2xs` 11, `text-note` 13, `text-body` 15, `text-unit` 19, `text-title` 28, `text-clock` 40, plus Tailwind's `text-xs`…), never `text-[15px]` (px blocks font zoom);
  - radii: `rounded-full` when it is half the height, else `rounded-field` / `row` / `card` / `tile` or Tailwind's; shadows: `shadow-card` / `lift` / `thumb`, `ring-*`; numbers Tailwind takes as-is (`duration-420`, `border-7`, `underline-offset-3`) without brackets;
  - a new design value becomes a token in `@theme`, not a bracket. Brackets stay for percentages, `env()` and grid templates.
- Icons: `lucide-react`.
- Mobile first: design for a ~390 px phone, `max-w-md` column, touch targets ≥ 44 px, respect `env(safe-area-inset-*)`. Larger screens come later.
- Accessibility: buttons have `type`, inputs have a visible `<label>`, icon-only buttons have `aria-label`, decorative glyphs `aria-hidden`, errors `role="alert"`.
- No hardcoded UI text: every string comes from next-intl (`useTranslations("<namespace>.<section>")`), in both `en` and `pl`.
- Theme: light, dark, system and dynamic (dark from sunset to sunrise, `dynamicTheme`) via next-themes (`.dark` on `<html>`); every colour is a token with a value in both `:root` and `.dark` in `globals.css`. `@theme inline` emits no `--color-*` variables: inline styles read the raw tokens (`var(--cat-${id})`, `var(--foreground)`), and a token is a value, not a `var()` alias of another one (Turbopack dropped `--cat-sleep: var(--sleep)`).
- Dates and times: `new Intl.DateTimeFormat(useLocale(), …)`, never next-intl's `useFormatter` (no global time zone, it logs errors).
- Every fire-and-forget `mutate()` gets `onError` with a toast (`errors.unexpected`), or a failure vanishes silently after the optimistic update; `mutateAsync` in a form shows the error in the form instead.
- A new field on a persisted type (settings, entries…) is read with a default (see `services/settings/index.ts`): phones hold the old shape in localStorage until the refetch. Never bust the cache for it, that drops the queued offline changes.
- An effect that calls a browser API (geolocation, storage, network) has dependencies and a guard against repeats: screens re-render every minute.

## File layout

One folder per unit, its name in camelCase:

```
<name>/
  index.ts(x)  # the component / hook / helper / router
  types.ts     # its types (props etc.)
  consts.ts    # its constants
  index.test.ts(x)  # colocated test
```

Sub-parts of a component are nested folders (`entrySheet/form/`), named `<Parent><Child>` (`EntrySheetForm`) and composed in the parent's `index.tsx`.

### Frontend `src/`

| Folder | Holds |
| --- | --- |
| `app/` | `[locale]/` holds the routes: `layout.tsx` (html, fonts, metadata, `generateStaticParams`), `providers.tsx` (ThemeProvider, NextIntlClientProvider, QueryClient), one folder per route. `manifest.ts`, `apple-icon.png`, `globals.css` (theme tokens) sit in `app/`. Never name a folder `pages`. |
| `components/common/{ui,inputs,forms}/<name>/` | Generic, resource-agnostic primitives (shadcn). `common/page/types.ts`: `PageProps` (`params: Promise<{ locale }>`). |
| `components/header/` | Logo and the account link (`/account`). |
| `components/<screen>/` | Screen UI, e.g. `today/` (`clock/` the big clock of one period, `stats/` the numbers under it, `categoryCard/`, `progressRow/`, `chartCard/` the three category views switched by `viewHeading/` (dots; the view is kept on the phone), `heading/` the date that opens the calendar, `preview/` the category preview with its list / `chart/` / `tile/` views, in a year also `map/` (month rows and the year dial), its view kept in memory only, `skeleton/`; the range and the open category are in the URL, `?range=week&offset=-1&cat=work` (`&first=3`: a week picked in the calendar from that weekday); a swipe's `data-zone` says what it changes: time, category or view), `entries/` (History: every entry newest first, a year back; `search/`, `filter/` the category pills, `card/` the sum of the results, `day/`, `none/`, `row/` (also in the preview), `menu/`; its filter is in the URL, `?q=run&cat=sport&from=2026-12-12`; back by the header arrow it also gets its loaded days and scroll back), `plan/` (the week template: `row/` one button per category with `week/` the rings of its fixed week, `sheet/` its settings with `days/` and the last 7 days; `?cat=sport` opens that sheet), `routines/` (Routines: `row/`, `category/` the change-category sheet), `account/` (Settings: `row/`, `section/`, `back/` and one folder per panel: `look/` theme (with the dynamic one), time format, `numbers/` the numbers under the clock, background parts, language, week start, sun place, `data/` CSV export, JSON backup save / load, delete all entries, `help/`, `install/`), `start/` (first run in two steps: categories and plan, then `sleep/` the night routine; shown by `today/` until `settings.startDone`). Shared across screens: `entrySheet/` (the add / edit sheet with its form, `routines/` list and toasts; a screen holds its `EntrySheetState`, `only` inside one category shows only its routines), `categorySheet/` (new / edit category: `form/` with `colors/` and `icons/`, `delete/` hide / move / delete), `bottomNav/` (one item per existing screen), `dayTop/` (the day heading with arrows over a clock, its date opens the calendar), `calendar/` (`Calendar` the day / month / year picker with `cell/` and `footer/`, `sheet/` in its own bottom sheet; the entry form shows it in its own sheet), `timePicker/` (`TimePicker` a duration or a start and end by 15 minutes: `dial/`, `wheel/` the looping wheels, `field/` the "Ile czasu?" / "Godziny" field that opens it; the entry form shows it in its own sheet, the Start in a sheet of its own), `emptyDay/`, `category/` (also `CATEGORY_ICONS`, `CATEGORY_COLORS`), `categoryStyles/` (each category's colour variables from its data), `clock/` (`big/` always 350 px wide, `small/`, `day/`, `hourDot/`, `rangeDots/`, `tape/` the swipe strip: the clock between the days beside it, drawn ready, in the Overview and the Plan; up and down on its face change the range), `sky/` (`SkyScene`: the landscape behind the big clock, `part` sky standing still and land scrolling with the clock; colours from `skyVars` on the screen's `main`, the header holds a copy of the sky), `autoFill/` (fills automatic routines on open), `dynamicTheme/` (light by day, dark after sunset), `serviceWorker/` (registers `public/sw.js`), `queuedErrors/` (toast when a change queued offline fails later). |
| `forms/<resource>/` | Form logic split from the component: `schema.ts` (zod, error keys as messages), `consts.ts` (defaults), `types.ts`, `index.ts` (`useXForm`, react-hook-form + `zodResolver`). The zod schema mirrors the backend one by hand. |
| `hooks/<domain>/<useName>/` | One hook per folder: `time/useNow` (ticks every minute), `time/useTimeText` (durations in the format from Settings; screen-reader labels wrap their text in `aloud`), `entries/useGaugeNumbers` (the numbers under the overview clock as text), `time/useDayLabel` ("Today, December 31"), `time/useRangeLabel` (heading and sub of a day / week / month / year), `errors/useErrorMessage`, `entries/useRemoveEntry` (delete at once, toast with Undo for 6 s), `entries/useAddSaved` (saved entries into a day), `entries/useEntryActions` (the entry menu's repeat and keep), `entries/useSpanText` ("23:00–7:00"), `entries/usePeriodTotals` (what the Overview counts for one period), `entries/useAskRoutine` (the third-time "keep as a routine?" toast), `time/useDaysText` ("Mon–Fri"), `time/useSharedDay` (the Plan's day, kept between tabs), `time/useBarLabel`, `categories/useCategoryInfo` (category ids in the clock's order, name, icon), `place/usePlace` (city or phone location for the sun times, kept only in localStorage), `app/useNewVersion` (compares with `/version.json`, shown only in Settings), `app/useTabBack` (the header arrow's previous tab), `app/useStoredView` (a view kept in localStorage), `motion/useGlide` (numbers glide to a new value in 0.5 s). |
| `i18n/` | `routing.ts` (`en`/`pl`, `localePrefix: "never"`: the locale comes from the `NEXT_LOCALE` cookie or `Accept-Language`, never the URL), `navigation.ts`, `request.ts`, `consts.ts` (`NAMESPACES`), `<locale>/<namespace>.json`: `common`, `errors`, `header`, `entrySheet`, one per screen (`today`, `entries`, `plan`, `routines`, `account`, `start`), `category` (the category sheet). `src/proxy.ts` is the next-intl middleware. |
| `services/<resource>/` | One TanStack Query hook per file: `index.ts` (list), `create.ts`, `update.ts`, `delete.ts`, plus `types.ts`, `consts.ts` (query and mutation keys). A mutation hook only names its `mutationKey`; its options live in `defaults.ts` (`set<Resource>MutationDefaults`, registered in `providers.tsx`): optimistic update, rollback, invalidate, one `scope` so queued changes run in order. |
| `utils/helpers/<name>/` | Small helpers (`api`, `cn`, `getFieldErrors`, `generateStaticParams`, `localDate`, `formatMinutes` (with `aloud`), `round15` (and `down15`), `sky` (`skyAt`, `skyVars`), `gaugeNumbers` (and `pickSlot`), `period`, `periodPlan`, `wholeHours`, `arc`, `sunTimes` (with `CITIES`), `minutesByCategory`, `toCsv` (semicolons, for a Polish Excel), `draft` (the one unfinished new entry, in localStorage), `readBackup`, `calendar` (month grid, ring totals), `history` (search, days, card base), `categoryStats`, `categoryVars`, `span` (from–to entries, split at midnight, at most 24 h), `timeRange` (the time picker's math: length, moving the range, dial gestures and digits), `inkOn` (text colour on a category colour, checked against the palette tokens in its test), `planNote`, `suggestNames`, `calm` (reduced motion)). |
| `utils/types/` | Cross-cutting types (`Children`). |

- The browser calls the backend only through `api()` (`@utils/helpers/api`), which hits `/api/*`; `next.config.ts` rewrites that to `BACKEND_URL` (default `http://localhost:4000`). Same origin, so no CORS.
- Offline: the query cache and paused mutations are saved in localStorage (`PersistQueryClientProvider`) and resumed on start; `public/sw.js` (production only) caches the pages and every `/_next/static` chunk, never `/api`. A new entry gets its id on the phone (`crypto.randomUUID()`), so it can be edited or deleted before it syncs; the backend ignores a repeated create. A new screen goes into `PAGES` in `sw.js`.
- Anything that depends on the current time or the user's timezone renders client-only (`next/dynamic` with `ssr: false`, see `app/page.tsx`): the server's clock and zone are not the phone's.
- Error flow: `api()` throws `ApiError` with the backend body; a form passes it to `getFieldErrors()` and `setError(field, { message: key })`, then renders `useErrorMessage()(key)`, the text from the `errors` namespace (unknown key → `unexpected`). Anything else shows `unexpected`.
- Import `Link`, `useRouter`, `usePathname` from `@i18n/navigation`, never `next/link` or `next/navigation`, or locale handling breaks. `useSearchParams` is the exception: next-intl has none, so it comes from `next/navigation`.
- Imports across top-level folders use aliases (`@app/*`, `@components/*`, `@forms/*`, `@hooks/*`, `@i18n/*`, `@services/*`, `@utils/*`; `@root/*` fallback); within a folder, relative imports.

### Backend `src/`

| Folder | Holds |
| --- | --- |
| `app.ts` | Express app: `helmet`, `express.json()`, routers under `/api/<resource>`, `errorHandler` last. |
| `index.ts` | Env check, migrations on start, listen, graceful shutdown. |
| `db/` | `schema.ts` (Drizzle tables: `categories`, `entries` (soft delete, `saved_id`), `saved_entries` (routines, `auto`), `plans` (week templates from a day on), `settings`), `index.ts` (`db`), `fixtures.ts` + `seed.ts` (`pnpm --dir backend db:seed`). |
| `routes/<resource>/` | `index.ts` (Router), `schemas.ts` (zod), `index.test.ts`. |
| `utils/middleware/<name>/` | Express middleware, e.g. `errorHandler`. |
| `utils/consts/errors/` | Stable error keys. |
| `utils/consts/settings/` | `Settings` and `DEFAULT_SETTINGS` (one row for now), mirrored in `frontend/src/services/settings/types.ts`. |

- Validate every input (body, query, params) with zod `.parse()` at the top of the handler, including what the database would reject (unique ids in a list), so bad input is a 400, never a 500. Express 5 forwards the thrown `ZodError` to `errorHandler`, which answers `400 { errors: { field: [keys] } }`. Other errors: `{ error: key }` (404 `entryNotFound`, 500 `unexpected`).
- Categories are data (`GET /api/categories`, ordered by `createdAt`): the migration inserts the six on the start (`sleep`, `work`…, `name` null, so the app shows the `common.categories` translation), new ones get a UUID. Read them through `useCategoryInfo`, never a list in code; colour a category with `var(--cat-${id})` (also `--ink-`, `--goal-`, `--goal-on-`, `--wash-`) in an inline style; `categoryStyles` defines them from each category's stored colour. A selection inside one category (a checked tile, pill, day, switch) takes its colour through `pickVars(id)` on a container and `bg-pick` / `text-pick-foreground` / `bg-pick-on` on the element, which fall back to `--sel` / `--primary` outside it; never hard-code `--sel` there. Up to 10 (one per colour); `POST/PATCH/DELETE /api/categories` (delete moves or deletes the entries and routines in one transaction). Schemas that take a category id are built from the ids loaded in the handler (`entryFields(await loadCategoryIds())`).
- Error messages are stable camelCase keys from `utils/consts/errors` (`nameRequired`), never prose. Adding a key means adding it to `frontend/src/i18n/{en,pl}/errors.json` too.
- An entry is minutes on a local day: `date` is Postgres `date`, sent as `YYYY-MM-DD` and made on the phone with `toLocalDate()`, never `toISOString()` (the UTC day is wrong late in the evening). Other timestamps are `timestamptz`, sent as ISO strings.
- Schema change: edit `db/schema.ts`, then `pnpm --dir backend db:generate` (commit the SQL in `drizzle/`). Migrations run on server start and in tests. Rename the generated file to say what it does (`0015_category_kind.sql`) and change its `tag` in `drizzle/meta/_journal.json` to match; values for existing rows go as an `UPDATE` in the same migration. A new column that backups carry gets a default in the backup schema, so older files still load.
- Imports use aliases (`@db/*`, `@routes/*`, `@utils/*`, `@root/*`) with `.js` extensions (NodeNext).

## Tests

- Vitest, colocated. Backend tests hit the real Express app with supertest against an in-memory Postgres (PGlite, `vitest.setup.ts`), wiped before each test.
- Frontend component tests use Testing Library + `userEvent`, wrap in `NextIntlClientProvider` (messages imported from `@i18n/en/*.json`) and a fresh `QueryClientProvider`, and stub `fetch` with `vi.stubGlobal` (see `entrySheet/form/index.test.tsx`).
- E2E: Playwright in `frontend/e2e/`, one spec per user flow, on a phone viewport (Pixel 7). The backend is mocked with `page.route` (`e2e/mockApi.ts`, filters entries by day), and selectors read their text from the `en` catalogs.
- Test non-trivial logic (branches, time math, validation, routes, form error flows). No tests for plain markup.
- E2E traps: "Add entry" is both the empty day's button and the bottom nav's plus (`.first()` or scope to `main`); the form opens on Sleep, a from–to category without a duration field, so pick another category before setting the time. Times are set on the time picker's wheels with `setLength` / `turn` from `e2e/mockApi.ts` (keys, not typing). Before reading positions inside a sheet (dial points, drags), wait for `getAnimations({ subtree: true })` to finish: the sheet is still growing to its new page.
- To look at a screen (320 px, dark, 200% text), use the `shot` skill; its temporary `e2e/zz-shot.spec.ts` is never committed.
- Biome printing only "Found 1 warning": rerun as `rtk bypass npx biome check <path>` to see it. Its `noFocusedTests` flags any call named `fit(` or `fdescribe(`, app code too: name such helpers otherwise.
