import type { Category } from "@services/entries/types";

export type RangeDotsProps = {
  // Day, week, month, year, top to bottom.
  active: number;
  // In a category preview the active dot takes a darker shade of its colour.
  category?: Category;
};
