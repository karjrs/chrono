export const SAVED_KEY = "saved";

// Mutation keys: their options live in ./defaults, so a change queued offline
// still runs after the app is reopened.
export const CREATE_SAVED_KEY = [SAVED_KEY, "create"];
export const UPDATE_SAVED_KEY = [SAVED_KEY, "update"];
export const DELETE_SAVED_KEY = [SAVED_KEY, "delete"];
