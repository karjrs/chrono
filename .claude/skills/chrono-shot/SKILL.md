---
name: chrono-shot
description: Use in the Chrono repo to see a screen without a phone - after a UI change, to check a layout at 320 px, in the dark theme or at 200% font size, to compare with a design board, or when the user asks "jak to wygląda", "zrób zrzut", "sprawdź wygląd". Screenshots from Playwright with the mocked API, plus a check for cut text.
---

# chrono-shot: screenshots of Chrono screens

Chrono is a phone PWA; the e2e setup (`frontend/e2e/mockApi.ts`, Pixel 7) already renders every screen with fake data. This skill reuses it for screenshots. Nothing it creates stays in the repo.

## Steps

1. Copy the template: `cp .claude/skills/chrono-shot/shot.spec.ts frontend/e2e/zz-shot.spec.ts`.
2. Edit the copy only if needed:
   - `SCREENS`: name and URL (`/?cat=work` a preview, `/?range=week`, `/plan?cat=sport` a sheet, `/entries?q=run`).
   - Seed entries / routines for the state you want (empty day: no entries).
   - For a state behind a tap (a sheet, a menu, a tooltip), click before the shot: selectors take their text from `src/i18n/en/*.json`, as in the other specs.
3. Run from `frontend/`, the PNGs go to the session scratchpad:
   ```
   SHOT_DIR=<scratchpad>/shots [SHOT_DARK=1] [SHOT_WIDTH=320] [SHOT_ZOOM=200%] npx playwright test e2e/zz-shot.spec.ts
   ```
   Make the folder first (`mkdir -p`). The console prints per screen `ok` or the cut elements and a page wider than the screen.
4. Read the PNGs with the Read tool and look: overlaps, text touching, clipped numbers, colours in the dark theme.
5. Delete the copy: `rm frontend/e2e/zz-shot.spec.ts`. Never commit it.

## Reading the result

- The clock tape (`data-zone=tape`) overflows on purpose (three panels); the template skips it.
- `truncate` on entry names and notes is a design choice at 100%; at 200% the spec says nothing may be cut, so report it.
- The round "N" bottom left is the Next dev indicator, not the app.
- Full-page shots put the fixed bottom nav in the middle of the image; use the default viewport shot unless the page must be seen whole.
- Report what you saw in Polish, with the screen and the element, and the file path of the PNG.
