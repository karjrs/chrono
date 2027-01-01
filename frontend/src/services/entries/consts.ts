export const ENTRIES_KEY = "entries";
// Set when the first run ends, cleared by the first entry: the empty day's hint.
export const FIRST_DAY_KEY = "chrono-first-day";

// Mutation keys: their options live in ./defaults, so a mutation queued
// offline still runs after the app is reopened.
export const CREATE_ENTRY_KEY = [ENTRIES_KEY, "create"];
export const UPDATE_ENTRY_KEY = [ENTRIES_KEY, "update"];
export const DELETE_ENTRY_KEY = [ENTRIES_KEY, "delete"];
export const DELETE_ALL_ENTRIES_KEY = [ENTRIES_KEY, "deleteAll"];
