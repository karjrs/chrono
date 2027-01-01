import type { Category, Entry } from "@services/entries/types";
import { SUGGESTIONS } from "./consts";

export const suggestNames = (
  entries: Pick<Entry, "date" | "category" | "name" | "createdAt">[],
  category: Category,
  ideas: string[],
) => {
  const recent = entries
    .filter((entry) => entry.category === category && entry.name)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    )
    .map((entry) => entry.name);
  return [...new Set([...recent, ...ideas])].slice(0, SUGGESTIONS);
};
