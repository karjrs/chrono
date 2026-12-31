import type { Category, Entry } from "@services/entries/types";
import type { Saved } from "@services/saved/types";

export type EntrySheetFormProps = {
  date: string;
  category: Category;
  hidden?: Category[];
  saved?: Saved[];
  entry?: Entry;
  onSaved: (entry: Entry, change: "added" | "saved") => void;
  onDelete: (entry: Entry) => void;
};
