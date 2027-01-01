import type { Category, DayEntry, Entry } from "@services/entries/types";

export type EntriesGroupProps = {
  category: Category;
  entries: DayEntry[];
  onEdit: (entry: Entry) => void;
  onMore: (entry: Entry) => void;
};
