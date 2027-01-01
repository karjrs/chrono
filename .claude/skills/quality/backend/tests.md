# Backend: tests

## Check

- **Every route has a colocated `index.test.ts`** that hits the real app with supertest against in-memory Postgres (PGlite), wiped before each test. No mocking of the database.
- **Cover per route**: the happy path with the stored result read back, each 400 case (bad input, taken name, limit), 404, and the rule the route exists for (idempotent repeat, transaction all-or-nothing, no doubled auto entries, a deleted one never returns).
- **Data writes are checked by reading back** through the API (`GET` after `POST`), not by trusting the response.
- **Dates**: fixed strings (`"2027-01-02"`); a rule that depends on the server clock (the fill cap) uses a date far away (`2099`) so the test never goes stale.
- **Migrations are tested by running**: the setup migrates the empty database; a data migration (like `kind`) gets an assertion on the seeded rows.
- **One test, one rule**, named as the rule ("refuses a today the server has not reached").

## Good examples in the repo

- `routes/saved/index.test.ts`: owed days added once, never back, a deleted one stays away; from–to only after its end; the future cap.
- `routes/backup/index.test.ts`: round-trip over other data, a bad file keeps the data, an old file without plans.
- `routes/categories/index.test.ts`: order, kinds, taken names, move or delete on delete, last visible category, repeated create.
