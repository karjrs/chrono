import type { Category, Entry } from "@services/entries/types";
import type { Saved } from "@services/saved/types";
import type { Settings } from "@services/settings/types";

export type EntrySheetFormProps = {
  date: string;
  category: Category;
  hidden?: Category[];
  entryType?: Settings["entryType"];
  weekStart?: Settings["weekStart"];
  entry?: Entry;
  // A routine's form: no day, no note.
  routine?: Saved | "new";
  onSaved: (entry: Entry, change: "added" | "saved") => void;
  onDelete: (entry: Entry) => void;
  onRoutine?: (name: string, change: "added" | "saved" | "deleted") => void;
};
