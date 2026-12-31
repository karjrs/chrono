export const THEMES = ["system", "light", "dark"] as const;

// Native names: each language is shown the way its speakers write it.
export const LANGUAGES = { pl: "Polski", en: "English" } as const;

// Monday or Sunday, as Date.getDay() numbers them.
export const WEEK_STARTS = [1, 0] as const;

// Entries can't be dated before this; the export asks for everything since.
export const EXPORT_FROM = "1900-01-01";
