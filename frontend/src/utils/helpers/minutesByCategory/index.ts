import { CATEGORIES } from "@services/entries/consts";
import type { Entry } from "@services/entries/types";

// Minutes per category in CATEGORIES order. The big clock and the small ones
// both read this, so their totals always agree.
export const minutesByCategory = (
  entries: Pick<Entry, "category" | "minutes">[],
) =>
  CATEGORIES.map((category) =>
    entries.reduce(
      (sum, entry) => sum + (entry.category === category ? entry.minutes : 0),
      0,
    ),
  );
