# Backend: security and production

## Check

- **Input**: zod on every input (routes.md), body size limits (`express.json()` default, larger only for `/api/backup`), no user input in raw SQL.
- **Headers**: `helmet()` first (it also removes `X-Powered-By`).
- **Access (open)**: there is no auth yet. Before the backend is reachable on a public address, it needs a check in front of every `/api` route or a host that lets only the owner in; the choice waits for the HTTPS host decision. Flag any step toward public deploy that skips it.
- **Secrets** only in env (`DATABASE_URL`, later keys), never in code, tests or commits; `.env` stays ignored. The env is checked at start (`index.ts`).
- **Errors**: `errorHandler` answers `{ error: "unexpected" }` for 500 and logs the error on the server; stack traces never go to the client.
- **Behind a proxy** (when deployed): `app.set("trust proxy", 1)` if anything reads the client IP or protocol (rate limits, secure cookies).
- **Production**: `NODE_ENV=production`, graceful shutdown (already in `index.ts`), no sync I/O in handlers, compression at the proxy.
- **Dependencies**: `pnpm audit` before a release; stay on maintained majors (Express 5, current Drizzle, zod 4).
- **Same origin**: the browser reaches the API only through Next's `/api/*` rewrite, so there is no CORS to configure; do not add permissive CORS.
- **Destructive endpoints** (`DELETE /api/entries`, backup `PUT`) are confirmed in the UI with a question sheet, and are the first to protect when auth comes.

## Good examples in the repo

- `app.ts`: helmet, a bigger JSON limit only on `/api/backup`, routers, error handler last.
- `index.ts`: env check, migrations on start, graceful shutdown.
