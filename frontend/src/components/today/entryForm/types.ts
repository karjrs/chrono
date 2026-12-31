import type { Category, Entry } from "@services/entries/types";

export type TodayEntryFormProps = {
  // Day of a new entry.
  date: string;
  // Picked when a new entry's form opens.
  category: Category;
  // When given, the form edits this entry.
  entry?: Entry;
  onSaved: (entry: Entry, change: "added" | "saved") => void;
  onDeleted: (entry: Entry) => void;
};
