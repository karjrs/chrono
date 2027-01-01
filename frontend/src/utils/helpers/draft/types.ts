import type { EntryFormValues } from "@forms/entries/types";

export type EntryDraft = EntryFormValues & {
  noteOpen: boolean;
  // The day comes back only when it was picked; else it is the day on screen.
  dayPicked: boolean;
};
