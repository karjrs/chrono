# Frontend: components

## Check

- **Reuse first.** A new button, input, sheet, pill, clock or stepper is a bug when `components/common` or `components/category|clock` already has it. Grep before accepting a new one.
- **One sheet.** Every window or question is a `BottomSheet` (its footer is `BottomSheetFooter`); only the category form is a full-screen Radix `Dialog`. No sheet on a sheet: swap the content (`page` prop) instead.
- **`"use client"` only where needed.** Push it down to the smallest interactive piece; a file with no state, effect or handler does not need it. Time- or zone-dependent screens render client-only through `next/dynamic` with `ssr: false` in a client page (see `app/[locale]/entries/page.tsx`), never from a Server Component.
- **Props.** Named `<ComponentName>Props` in `types.ts`, `type` not `interface`, `className` last through `cn()`. No boolean pile-up: three flags that only make sense together are a variant or two components.
- **Derived values are computed in render**, not mirrored into state with an effect. Expensive derivations over a year of entries get `useMemo` keyed on the data (the year map levels do).
- **Keys.** Stable ids, never an index, unless the list never reorders (then a `biome-ignore` with the reason, as in `today/chartCard`).
- **Same thing in a new place shows up ready**: a component keyed by category (`key={category}`) so glide and grow never animate between two different categories.
- **Motion.** Only `transform` and `opacity` animate (height changes of sheets and cards are the spec's exceptions). Every animation has a `motion-reduce:` or `calm()` path.
- **Split by job**, not by length: a sub-part that has its own state or its own test becomes `parent/child/` named `<Parent><Child>`.

## Red flags to grep

- `useEffect(() => set` in a component: derived state or an event handler in disguise.
- `next/link`, `next/navigation` (except `useSearchParams`): locale breaks; use `@i18n/navigation`.
- `new Date().toISOString().slice(0, 10)`: wrong day late in the evening; use `toLocalDate()`.
- A fire-and-forget `.mutate(` without `onError`.

## Good examples in the repo

- `components/common/ui/bottomSheet/`: one component owns motion, gestures, focus, keyboard (`visualViewport`), Android back (`CloseWatcher`), scroll per page.
- `components/clock/big/`: gestures, hold, glide and midnight wrap in one place; callers only pass data.
- `components/clock/tape/`: the swipe strip reused by Today and Plan instead of two copies.
- `components/today/` with `hooks/entries/usePeriodTotals`: the screen composes, the hook counts.
- `components/categoryStyles/`: category colours defined once as CSS variables from data.
