import type { Category, Entry } from "@services/entries/types";

export type EntrySheetState = {
  open: boolean;
  // A new entry's category; reopening keeps the last one used.
  category: Category;
  // When set, the sheet edits this entry.
  entry?: Entry;
};

export type EntrySheetProps = {
  state: EntrySheetState;
  onStateChange: (state: EntrySheetState) => void;
  // The screen's day: new entries go there, toasts name any other day.
  date: string;
};
