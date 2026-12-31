import { CATEGORIES } from "@services/entries/consts";
import type { EntrySheetState } from "./types";

export const CLOSED_SHEET: EntrySheetState = {
  open: false,
  category: CATEGORIES[0],
};
