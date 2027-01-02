# Frontend: tests

## What needs a test

- Logic with branches, time math (days, weeks, DST, midnight split, sun times), validation, form error flows, offline and undo behaviour: a unit test next to the code.
- A user flow across components (add, edit, swipe, calendar, undo, draft): one Playwright spec per flow in `e2e/`.
- Plain markup: no test. A visual change: a look with `shot`, not a snapshot test.

## Check

- **Queries by role and label** (`getByRole("button", { name })`, `getByLabel`), text from the `en` catalogs imported in the spec, never hard-coded English that drifts from the catalog.
- **Native scrolling** (the time picker's scroll-snap wheels) does not run in jsdom: drive it by keyboard on the `spinbutton` (unit tests, `turn` / `setLength` in e2e); the finger feel is a phone check.
- **Fresh providers per test**: `NextIntlClientProvider` with the real messages, a new `QueryClient`, `fetch` stubbed with `vi.stubGlobal`.
- **Time is fixed** when the result depends on it (`vi.useFakeTimers` + `setSystemTime`, Playwright `page.clock.setFixedTime`); never rely on today's date unless the test builds its data with `localDay()`.
- **Each test fails for the bug it guards**: break the code for a moment if unsure.
- **Wait for state, not time**: `expect(...).toBeVisible()` and URL asserts, no `waitForTimeout` in committed specs (only in the throwaway `zz-shot`).
- **Flaky = a bug** in the test or the app (see the History scroll-restore fix): find the race, do not add retries.
- **Narrow screens**: flows that lay out in a row get a 320 px case (`page.setViewportSize`) that asserts each item's `scrollWidth <= clientWidth`; a screenshot misses a 1 px overflow.

## Known traps

- The "Add entry" and Sleep-first traps: see CLAUDE.md (Tests).
- Three clocks exist at once on Today (the tape): pick the centre one by its accessible name.
- The backend is mocked by `e2e/mockApi.ts`; a new endpoint needs a route there.
- A click on the bottom nav that times out: the Next dev badge ("N Issues") may cover the Overview link. The issues are console errors (a duplicate `key` from symmetric geometry was one): read them with `page.on("console")` and fix the cause.
- Tests that read today's overview: Work and Growth have no plan at weekends in `mockApi.ts`; use a category planned every day (Sleep, Recovery, Chores).
- Screen-reader labels use `aloud` (plain spaces), visible full and decimal times a hard space: a regex on visible text needs `\s`, not a space.

## Good examples in the repo

- `utils/helpers/localDate/index.test.ts`, `sunTimes`, `period`: pure time math with edge cases (DST, polar day).
- `e2e/calendar.spec.ts`: the spec's calendar tests one by one.
- `e2e/offline.spec.ts`: queued changes survive a reload.
