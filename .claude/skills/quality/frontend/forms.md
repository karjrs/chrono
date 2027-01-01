# Frontend: forms

## Check

- **Logic outside the component**: `forms/<resource>/` holds `schema.ts` (zod), `consts.ts` (defaults), `types.ts`, `index.ts` (`useXForm` with `zodResolver`). The component only renders fields.
- **The zod schema mirrors the backend one by hand** (same limits, same error keys). A limit changed on one side only is a bug: grep both.
- **Error messages are keys** (`nameRequired`), translated at render with `useErrorMessage()`; unknown keys fall back to `unexpected`. A new key goes into `errors.json` in both locales and into the backend consts.
- **Server errors map to fields** through `getFieldErrors()` and `setError(field, { message: key })`; anything else shows `unexpected` and the form stays open with what was typed (the spec's failed-save rule).
- **Fields**: visible `<label>` (`Field`, `FieldLabel`), `aria-invalid` and `FieldError` (`role="alert"`) on error, `inputMode="numeric"` on time fields, no system date input (the day field opens the calendar in the same sheet).
- **Focus never lands on a text field when a sheet opens** (the phone keyboard would pop up).
- **Drafts**: only a new entry the user changed is kept (`utils/helpers/draft`); editing never touches it.
- **Offline submit** does not wait for the network: `mutate` and close, the change is queued and already on screen.

## Good examples in the repo

- `forms/entries/` with `components/entrySheet/form/`: duration or from–to by category type, midnight split text, draft restore, offline branch.
- `forms/category/` with `components/categorySheet/form/`: taken colours and icons disabled with the reason for screen readers.
- `components/entrySheet/form/index.test.tsx`: the pattern for form tests (intl provider, fresh query client, stubbed fetch).
