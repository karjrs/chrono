# Backend: database (Drizzle, Postgres, migrations)

## Check

- **Schema change = `db/schema.ts` + `pnpm --dir backend db:generate`**; commit the SQL. Rename the generated file to say what it does and fix its `tag` in `drizzle/meta/_journal.json`. Data for existing rows: an `UPDATE` in the same migration. Never edit a migration that already ran anywhere; add a new one.
- **New column**: `notNull()` with a `default()` so old rows and old clients keep working; the backup schema gets the same default so older backup files still load; the frontend reads it with a default (see data.md).
- **Types**: a local day is `date` (sent as `YYYY-MM-DD`), other timestamps `timestamptz` (ISO strings). Minutes are integers.
- **Transactions**: related writes in one `db.transaction`, every query inside on `tx`. A replace-everything write (backup restore) deletes and inserts in one transaction: all or nothing.
- **Indexes** for every column filtered or joined often, and unique indexes for rules the app relies on (`(saved_id, date)` stops doubled auto entries, `(category, from)` one plan per day). A new query filtering on another column: check `EXPLAIN` on realistic data or add the index.
- **Soft delete where undo or sync needs it** (`deleted_at` on entries), and every list query filters it out. A unique index that must also see deleted rows includes them (auto entries must not come back).
- **One `db` client** for the process (`db/index.ts`), never per request.
- **No foreign keys today** (categories are data the phone also knows): a delete that orphans rows must clean them in the same transaction (categories delete, backup restore).
- **Seed and fixtures** (`db/fixtures.ts`, `db:seed`) follow the schema change.

## Red flags to grep

- `sql\`` with string interpolation of user input (use parameters).
- A `select` over `entries` without `isNull(deletedAt)` (unless it means deleted ones too).
- `.returning()` missing where the route answers with the row.

## Good examples in the repo

- `drizzle/0015_category_kind.sql`: new column with default plus data `UPDATE` in one migration.
- `db/schema.ts`: `entries_date_idx`, unique `(saved_id, date)`, unique `plans (category, from)`.
- `routes/backup/`: versioned file, validated fully, replaced in one transaction.
