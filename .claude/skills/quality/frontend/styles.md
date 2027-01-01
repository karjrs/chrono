# Frontend: styles (Tailwind 4, tokens, themes)

## Check

- **Semantic tokens only**: `bg-card`, `text-muted-foreground`, `stroke-track`, `bg-toast`. Never a raw palette colour (`bg-orange-500`) or a hex in a class. Category colours come from `var(--cat-${id})` and friends (`--ink-`, `--goal-`, `--goal-on-`, `--wash-`) in an inline style.
- **Every colour token has a value in both `:root` and `.dark`** in `globals.css`, and is a plain value, not a `var()` alias of another token (Turbopack dropped those). A new design value becomes a token in `@theme`, not a bracket.
- **No bracket values** for sizes, spacing, font sizes, radii, shadows: use the scale (`h-22`, `gap-0.75`), the `rem` text tokens (`text-note`, `text-body`, `text-figure`), `rounded-card|row|tile|field`, `shadow-card|lift|thumb`. Brackets only for percentages, `env()`, grid templates; inside `calc()` use `--spacing(n)`.
- **Text sizes in `rem`** so font zoom works. Known open issue: the spacing scale is `rem` too, so at 200% fixed-size parts (clocks, week rings, bottom nav) overflow; do not make it worse, and flag new fixed-size parts.
- **Phone first**: designed at 390 px, must work at 320 px (check with `shot`, `SHOT_WIDTH=320`), column `max-w-md` / `max-w-120`, touch targets at least 44 px (`size-11`), `env(safe-area-inset-*)` on edges.
- **Container queries** (`@container`, `@xs:`) when a card must adapt to its own width (History card), not media queries.
- **Dark theme** looks checked, not assumed: `shot` with `SHOT_DARK=1`.
- **Focus** visible on every interactive element: `focus-visible:ring-3 focus-visible:ring-ring/50` as in the rest of the repo.

## Red flags to grep

- `-\[\d+px\]`, `text-\[`, `#[0-9a-f]{3,6}` inside `className`.
- `style={{ color: "` with a literal colour.
- A new `--` variable in `:root` without its `.dark` twin.

## Good examples in the repo

- `app/globals.css`: palette (`--c-plum`…) separate from semantic tokens, both themes side by side, `@theme inline` mapping.
- `components/entries/card/`: `@container` with `@xs:` sizes for a narrow screen.
- `components/common/inputs/segmented/`: tinted with the category colour through variables, not per-category classes.
