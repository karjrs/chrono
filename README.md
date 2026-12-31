# Chrono

Mobile-first PWA for tracking where your time goes: type in how long something took, by category, and see today's entries and total. No stopwatch.

## Structure

- `frontend/` — Next.js 16 PWA (port 3000), English and Polish (from the browser language, switchable), light and dark theme. `/api/*` is proxied to the backend.
- `backend/` — Express 5 + Drizzle + Postgres REST API (port 4000).

Conventions: see [`CLAUDE.md`](CLAUDE.md).

## Getting started

```bash
pnpm install && pnpm --dir frontend install && pnpm --dir backend install
cp .env.example backend/.env
pnpm db:up   # Postgres in Docker
pnpm dev     # frontend + backend
```

Open http://localhost:3000. On a phone in the same network, open `http://<your-ip>:3000` and use "Add to Home Screen". Service-worker features (offline, push) need HTTPS.

## API

| Method | Path | Body / query |
| --- | --- | --- |
| GET | `/api/health` | — |
| GET | `/api/entries` | `?from=YYYY-MM-DD&to=YYYY-MM-DD`: entries of those local days, both included |
| POST | `/api/entries` | `{ id?, date, category, name, minutes, note? }`; `id` (uuid) may come from the phone, and a repeated id returns the saved entry (200) instead of a duplicate; `category`: `sleep`, `work`, `growth`, `sport`, `recovery`, `chores`; `minutes` 1–1440 |
| PATCH | `/api/entries/:id` | any subset of the fields, e.g. `{ date }` to move it to another day |
| DELETE | `/api/entries/:id` | — |
| GET | `/api/settings` | — (returns `{ order, planMinutes, daysPerWeek, weekStart }`, the defaults until saved) |
| PATCH | `/api/settings` | any subset, e.g. `{ planMinutes: { sport: 75 } }`; merged into the stored settings |

Validation errors: `400 { errors: { field: [keys] } }`, other errors `{ error: key }`. Keys live in `backend/src/utils/consts/errors`.

## Scripts (root)

| Script | Description |
| --- | --- |
| `pnpm dev` | Frontend and backend dev servers |
| `pnpm db:up` | Start the dev Postgres (`docker-compose.yml`) |
| `pnpm build:frontend` / `pnpm build:backend` | Production build |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | Biome lint / `tsc` / Vitest, both packages |
| `pnpm check` | All three: what the pre-push hook and CI run |
| `pnpm test:e2e` | Playwright on a phone viewport (API mocked, no backend needed; first run: `pnpm --dir frontend exec playwright install chromium`) |
| `pnpm format` / `pnpm format:check` | Biome format |
| `pnpm release` / `pnpm release --dry-run` | Version bump + changelog from Conventional Commits |
| `pnpm push-force:soft` / `pnpm push-force:hard` | Push skipping the pre-push hook (hard also forces) |

Backend: `pnpm --dir backend db:generate` writes a migration after a `db/schema.ts` change, `db:migrate` applies it (the server also migrates on start), `db:seed` adds demo entries for today.

## Git hooks

- **pre-commit**: `lint-staged` → `biome check --write` on staged files.
- **pre-push**: `pnpm check`.

## Changelog

<!-- changelog:start -->
_No releases yet — versioning starts from the first real feature/fix commit after this point._
<!-- changelog:end -->
