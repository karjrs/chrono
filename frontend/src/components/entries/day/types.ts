import type { Category, DayEntry } from "@services/entries/types";

export type EntriesDayProps = {
  title: string;
  sub: string;
  minutes: number;
  // The ring: each category's share of the day.
  parts: { category: Category; share: number }[];
  entries: DayEntry[];
  onOpen: () => void;
  onEdit: (entry: DayEntry) => void;
  onMore: (entry: DayEntry) => void;
};
