import type { Category, Entry } from "@services/entries/types";
import type { Saved } from "@services/saved/types";

export type EntrySheetState = {
  open: boolean;
  category: Category;
  entry?: Entry;
  // The routine form, opened from the Routines tab.
  routine?: Saved | "new";
  // Opened inside one category (its preview, History filtered to it): only
  // its routines, else straight to the form.
  only?: boolean;
};

export type EntrySheetProps = {
  state: EntrySheetState;
  onStateChange: (state: EntrySheetState) => void;
  date: string;
};
