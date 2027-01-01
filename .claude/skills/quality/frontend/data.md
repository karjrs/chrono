# Frontend: data (TanStack Query, offline, API)

## Check

- **All server state goes through TanStack Query hooks in `services/<resource>/`**; components never call `api()` or `fetch` directly. Local-only state (draft, place, views) lives in localStorage helpers, never in the query cache.
- **Query keys are hierarchical arrays** starting with the resource key (`[ENTRIES_KEY, from, to]`), and contain every variable the fetch uses. Invalidation targets the prefix (`{ queryKey: [ENTRIES_KEY] }`).
- **Mutation options live in `defaults.ts`** (`setXMutationDefaults`), the hook only names its `mutationKey`: a mutation queued offline must still know its `mutationFn` after the app restarts.
- **Optimistic updates**: `cancelQueries` first, snapshot, immutable `setQueryData`, roll back from the snapshot in `onError`, invalidate in `onSettled` (not `onSuccess`).
- **Order**: changes that touch the same server row share one `scope` id (categories and settings share `SETTINGS_KEY`, because the server rewrites the settings row on category changes). Parallel mutations on the same data are a bug.
- **Idempotent creates**: the id is made on the phone (`crypto.randomUUID()`), so a replayed create is harmless; the backend must answer a repeat with success.
- **Errors**: fire-and-forget `mutate()` has `onError` with `toast.error(errors.unexpected)`; `mutateAsync` in a form shows the error in the form (`getFieldErrors`).
- **New field on a persisted type is read with a default** (`services/settings/index.ts`): phones hold the old shape in localStorage until the refetch. Never bust the persisted cache for it, it drops the queued offline changes.
- **Dates**: an entry's `date` is a local day from `toLocalDate()`; timestamps are ISO strings.
- **Offline**: paused mutations resume on start (`providers.tsx`); the service worker never caches `/api`; a new screen goes into `PAGES` in `public/sw.js`.

## Red flags to grep

- `fetch(` or `api(` in `components/`.
- `useMutation({ mutationFn` in a hook (options outside `defaults.ts`).
- `invalidateQueries()` with no key in a hot path (refetches everything).
- `queryClient.setQueryData(key, (old) => { old.push` (mutating the cache).

## Good examples in the repo

- `services/entries/defaults.ts` + `applyChange/`: optimistic create, update, delete with rollback in one shared helper.
- `services/settings/index.ts`: defaults for every newer field.
- `components/queuedErrors/`: a toast when a change queued offline fails later.
- `utils/helpers/api`: one place that turns a backend error body into `ApiError`.
