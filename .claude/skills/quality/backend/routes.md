# Backend: routes (Express 5, zod)

## Check

- **Validate every input at the top of the handler** with zod `.parse()`: body, query and params. Express 5 forwards the thrown `ZodError` to `errorHandler`, which answers `400 { errors: { field: [keys] } }`. No try/catch wrappers for async handlers: Express 5 forwards rejected promises.
- **Reject in validation what the database would reject** (unique ids in a list, a category id that does not exist, a date past tomorrow): bad input is a 400, never a 500. Schemas that depend on data are built from it (`entryFields(await loadCategoryIds())`).
- **Stable error keys** from `utils/consts/errors` (`nameRequired`, `entryNotFound`), never prose; a new key also goes to `frontend/src/i18n/{en,pl}/errors.json`.
- **Status codes**: 201 with the created row, 204 for delete, 404 `{ error }` for a missing row, 400 for input.
- **Idempotent writes**: a create with a client id answers a repeat with success (`onConflictDoNothing`, or return the existing row), because the phone replays queued changes.
- **Read-then-write in one transaction** when the write depends on what was read (settings row rewrites, delete with move). Reads for validation may stay outside.
- **Trust nothing from the phone that steers work**: dates, counts and ranges get limits (the fill's `today` is capped at the server's tomorrow).
- **Router per resource** in `routes/<resource>/` (`index.ts`, `schemas.ts`, `index.test.ts`), mounted under `/api/<resource>` in `app.ts`, `errorHandler` last.
- **Imports** with aliases and `.js` extensions (NodeNext).

## Red flags to grep

- `req.body.` or `req.query.` used before a `.parse(`.
- `res.status(500)` in a route (errors go through `errorHandler`).
- `await db.` inside `db.transaction(async (tx) =>` (must be `tx`).

## Good examples in the repo

- `routes/entries/`: parse first, `onConflictDoNothing` on create, soft delete, hard "delete all".
- `routes/categories/`: limits and taken names checked before the transaction, delete with move or cascade in one transaction.
- `routes/saved/` `/fill`: all owed days in one transaction, unique `(savedId, date)` so nothing doubles.
- `utils/middleware/errorHandler`: one place for 400 and 500 shapes.
