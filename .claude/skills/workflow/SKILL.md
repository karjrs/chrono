---
name: workflow
description: Use at the start of any Chrono work session and whenever the user gives the next step ("co dalej?", "tak rób", "lecimy dalej", "zrób wszystko po kolei", a spec link, "zrób review", "commit i push"). The way work goes in this repo, from a request to a pushed commit, and which skill to use at each step (spec-rollout, quality, shot, retro, ponytail:ponytail-audit).
---

# workflow: how work goes in Chrono

Reply in Polish, in the PANEL.md format (gesture and button chips, a `&nbsp;` line, then **Opcje:**). CLAUDE.md is the law for code; this is the order of work.

## 1. Route the request

| The user says | Do |
| --- | --- |
| Sends a spec artifact link, "wdróż", "świeże dane", "co brakuje" | `spec-rollout`: diff the spec, gap list with evidence, open decisions as questions |
| "co dalej?" | Read the memory handoff (`spec-update-todo`), propose the next items, numbered |
| "retro", "co dopisać do skilli", end of a batch | `retro`: lessons to the right skill, CLAUDE.md or memory |
| "zrób review", "sprawdź jakość" of a change or area | `quality`: the checklists for the touched area |
| "code review całego repo", "audyt" | `ponytail:ponytail-audit`: one report, no code changes |
| "jak to wygląda", a visual change to check | `shot`: screenshots at 390 / 320 px, dark, 200% |
| "tak rób", "rób wszystko po kolei" | The item loop below, over the list just agreed |
| "commit i push na maina" | Section 4 |

Never decide alone: the spec's open decisions, architecture (server-side search, auth, px vs rem), a rule of CLAUDE.md in the way. Ask with options and carry on with the items that do not depend on it.

## 2. Item loop (one item at a time, in the agreed order)

1. Read the code the item touches and its callers; grep for an existing component, hook or helper to reuse. A new component or hook: read the `quality` checklist of its area first, not only at review.
2. Smallest complete change; names in English, UI text from the spec word for word with both locales; comments only for the why.
3. Test: unit for logic, e2e for a flow; update the tests the change breaks (selectors from the `en` catalogs).
4. Quick gate on the touched files: `npx tsc --noEmit -p .`, `npx biome check --write <paths>`, the related specs (`npx playwright test e2e/<flow>.spec.ts`). Biome "Found N warning" counts as a failure: `pnpm check` and pre-push pass with warnings.
5. Visual change: `shot`, read the PNG.
6. One short line to the user on what is done, then the next item. No commit per item: the user merges at the end.

An item that turns into a decision: stop it, note why, go on; ask at the end.

## 3. End of a batch

1. Full gate: `pnpm check`, `cd frontend && npx playwright test`, `pnpm build:frontend`. Report the counts.
2. Remove temporary files (`frontend/e2e/zz-shot.spec.ts`, scratch scripts).
3. `quality` on the batch's diff when it touched data writes, the offline queue, time math or validation.
4. Update the memory handoff (`spec-update-todo`): done (with commit range once pushed), open decisions, new findings.
5. `retro`: propose what the batch taught to the right skill, CLAUDE.md or memory; apply only after the user's OK.
6. Report: one line per item with how it was verified; what could not be verified and why (gestures, real phone, boards that do not render); the open decisions; **Opcje**.

## 4. Commit and push (only when asked)

- The user pushes straight to `main`, no PR, unless they say otherwise.
- Split by area into Conventional Commits (`feat(backend): …`, `feat(frontend): …`, `fix: …`, `docs: …`, `test: …`), each ending with the attribution line from the system reminder.
- `git add` named paths only; never `.claude/settings.local.json`, secrets or scratch files.
- `pre-commit` formats staged files (lint-staged, Biome); `pre-push` runs `pnpm check`. A failing hook is fixed, never bypassed.
- After the push: `git log --oneline` of the new commits, update the memory handoff with the range.

## 5. Tool quirks seen here

- A Bash call may be rewritten by the `rtk` hook; if auto mode asks to resend, send the exact rewritten command once.
- The shell is zsh: quote globs (`--include='*.tsx'`). No `jq` or PIL here: use `python3` with the standard library.
- E2E traps and migration steps: see CLAUDE.md (Tests, Backend) and `quality`.
