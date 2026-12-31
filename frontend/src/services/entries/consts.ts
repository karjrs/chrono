export const ENTRIES_KEY = "entries";

// Mutation keys: their options live in ./defaults, so a mutation queued
// offline still runs after the app is reopened.
export const CREATE_ENTRY_KEY = [ENTRIES_KEY, "create"];
export const UPDATE_ENTRY_KEY = [ENTRIES_KEY, "update"];
export const DELETE_ENTRY_KEY = [ENTRIES_KEY, "delete"];
export const DELETE_ALL_ENTRIES_KEY = [ENTRIES_KEY, "deleteAll"];

// Mirrors backend/src/utils/consts/categories; the order is fixed.
export const CATEGORIES = [
  "sleep",
  "work",
  "growth",
  "sport",
  "recovery",
  "chores",
] as const;
