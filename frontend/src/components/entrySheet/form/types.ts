import type { Category, Entry } from "@services/entries/types";
import type { Saved } from "@services/saved/types";
import type { Settings } from "@services/settings/types";
import type { EntryDraft } from "@utils/helpers/draft/types";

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
  // The day is picked in a calendar in place of the form, in the same sheet.
  picking?: boolean;
  onPicking?: (on: boolean) => void;
  // A new entry left unfinished: it fills the form, and every change is kept.
  draft?: EntryDraft;
  onDraft?: (draft: EntryDraft) => void;
};
