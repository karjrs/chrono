import type { Category, Entry } from "@services/entries/types";

export type EntrySheetState = {
  open: boolean;
  category: Category;
  entry?: Entry;
};

export type EntrySheetProps = {
  state: EntrySheetState;
  onStateChange: (state: EntrySheetState) => void;
  date: string;
};
