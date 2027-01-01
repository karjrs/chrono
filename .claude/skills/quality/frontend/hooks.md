# Frontend: hooks and effects

## Check

- **An effect is only for talking to something outside React**: the browser (storage, geolocation, `visualViewport`, `CloseWatcher`, timers, events), the DOM for animation. Not for derived data, not to react to a user action (do that in the handler), not to reset state on a prop change (use a `key`).
- **Every effect has correct dependencies and a cleanup** (remove listeners, clear timers, `destroy()` watchers, cancel `requestAnimationFrame`). Biome's `useExhaustiveDependencies` is on; do not silence it, restructure instead (a ref updated in a layout effect, or the value read inside the effect).
- **Screens re-render every minute** (`useNow`): an effect calling a browser API needs a guard against repeats (a ref with the last run, a per-day key) or it fires 60 times an hour.
- **Non-reactive logic inside an effect** (the latest callback from props) goes through a ref updated in `useLayoutEffect` (the BottomSheet's `askNow`) or, where React 19.2's `useEffectEvent` fits, that. Never add the callback to the deps just to silence the rule.
- **Return to the app**: anything time-based listens to `visibilitychange` (`useNow` does), because `setInterval` is throttled in the background.
- **One hook, one job, one folder** (`hooks/<domain>/<useName>/`), named after what it gives back. A hook used by one component stays in it until a second user appears.
- **Reduced motion**: animation hooks return the final value at once when `calm()`.
- **SSR safety**: `window`, `localStorage`, `navigator` only inside effects, event handlers, lazy `useState` initialisers of client-only screens, or behind the `ssr: false` boundary.

## Red flags to grep

- `useEffect` with `[]` that reads props or state.
- `setInterval` without `clearInterval` in the cleanup.
- `// biome-ignore lint/correctness/useExhaustiveDependencies` without a reason.
- `localStorage.getItem` at module top level.

## Good examples in the repo

- `hooks/place/usePlace`: geolocation once a day, guarded by a ref and the stored day; denial keeps the last city.
- `hooks/motion/useGlide` + `useGrow`: one animation model for every number, starting from what is on screen, off under reduced motion.
- `hooks/time/useNow`: minute tick plus refresh on return, with a test.
- `hooks/entries/useRemoveEntry`: delete at once, undo toast for 6 s, no confirm dialog.
- `hooks/app/useStoredView`: a view kept in localStorage with a default.
