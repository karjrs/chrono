import type { EntrySheetState } from "./types";

export const CLOSED_SHEET: EntrySheetState = {
  open: false,
  // Empty: the form takes the first category it shows.
  category: "",
};
