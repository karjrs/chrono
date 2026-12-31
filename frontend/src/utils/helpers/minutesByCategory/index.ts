import type { Category, Entry } from "@services/entries/types";

export const minutesByCategory = (
  entries: Pick<Entry, "category" | "minutes">[],
  categories: Category[],
) =>
  categories.map((category) =>
    entries.reduce(
      (sum, entry) => sum + (entry.category === category ? entry.minutes : 0),
      0,
    ),
  );
