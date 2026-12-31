import type { Category, Entry } from "@services/entries/types";

export type TodayEntryFormProps = {
  date: string;
  // Picked when the form opens.
  category: Category;
  onSaved: (entry: Entry) => void;
};
