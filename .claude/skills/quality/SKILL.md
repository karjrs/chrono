---
name: quality
description: Use in the Chrono repo to check code quality - before a commit, after a feature, when the user asks for a review of a change, a folder or an area ("sprawdź jakość", "zrób review", "czy to jest porządnie zrobione"), or when writing new code in an area and wanting its rules. Split into frontend (components, hooks, styles, data, forms, i18n and a11y, tests) and backend (routes, database, security, tests) checklists, each with the repo's own good examples. In this repo prefer it to a generic review skill.
---

# quality: code quality checklists for Chrono

CLAUDE.md is the law (layout, naming, tokens, commands). These files add what to look for in a review, why, and where the repo already does it well, so a fix copies a house pattern instead of inventing one. Reply in Polish, in the PANEL.md format.

## Pick the files

Read only the files for the area the change touches:

| Change touches | Read |
| --- | --- |
| `components/**` | [frontend/components.md](frontend/components.md), [frontend/styles.md](frontend/styles.md), [frontend/i18n-a11y.md](frontend/i18n-a11y.md) |
| `hooks/**`, any `useEffect` | [frontend/hooks.md](frontend/hooks.md) |
| `services/**`, `providers.tsx`, offline | [frontend/data.md](frontend/data.md) |
| `forms/**`, a sheet with a form | [frontend/forms.md](frontend/forms.md) |
| `globals.css`, class names | [frontend/styles.md](frontend/styles.md) |
| `i18n/**`, UI text, ARIA | [frontend/i18n-a11y.md](frontend/i18n-a11y.md) |
| `*.test.ts(x)`, `e2e/**` | [frontend/tests.md](frontend/tests.md) |
| `backend/src/routes/**` | [backend/routes.md](backend/routes.md), [backend/security.md](backend/security.md) |
| `backend/src/db/**`, `drizzle/**` | [backend/database.md](backend/database.md) |
| `backend/**/*.test.ts` | [backend/tests.md](backend/tests.md) |

A whole-repo review reads all of them, but goes deep only where a mistake costs the most: data writes, offline queue, time math, input validation.

## Run

1. Read the diff (`git diff`, `git diff main...`) or the named folder, then the code around it: callers, the hook or service it uses, its test.
2. Walk the checklist of each picked file. A finding needs a concrete case ("on a phone whose clock is 2030, this adds years of entries"). No case, no finding; no style taste.
3. Tools: `pnpm check` (lint, types, unit), `cd frontend && npx playwright test` for UI, the `shot` skill for the look (320 px, dark, 200%), `pnpm build:frontend` before saying it is done.
4. Report: numbered, most serious first, each with `file:line`, the problem in one or two plain sentences, the smallest fix (name the house pattern to copy), and what happens if skipped. Then one line on what is already good in the change, and what was not checked.
5. Fix only when the user says so.

## Sources of the rules

Beyond CLAUDE.md and the project's history, the checklists follow: react.dev ("You Might Not Need an Effect", `useEffectEvent`), the Next.js server and client boundary guide (read it in `frontend/node_modules/next/dist/docs/`), TanStack Query docs and TkDodo's blog, Tailwind v4 theme docs, the Express production security and performance guides, Drizzle docs. When one of them changes, update the file it feeds, not this one.
